import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";

const URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const db = createClient(URL, SERVICE, { auth: { persistSession: false, autoRefreshToken: false } });
const BUCKET = "wonder-files";
const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };

function reply(data: unknown, status = 200, origin = "") {
  const headers: Record<string, string> = { ...JSON_HEADERS, "vary": "Origin" };
  if (origin && allowedOrigin(origin)) {
    headers["access-control-allow-origin"] = origin;
    headers["access-control-allow-headers"] = "authorization, apikey, content-type, x-client-info";
    headers["access-control-allow-methods"] = "POST, OPTIONS";
    headers["access-control-max-age"] = "86400";
  }
  return new Response(status === 204 ? null : JSON.stringify(data), { status, headers });
}
function allowedOrigin(origin: string) {
  return origin === "https://barangel-wonder.vercel.app" ||
    origin === "https://wandabarangel-max.github.io" ||
    /^https:\/\/barangel-wonder-[a-z0-9-]+-wandabarangel-maxs-projects\.vercel\.app$/.test(origin) ||
    /^https:\/\/barangel-wonder-git-[a-z0-9-]+-wandabarangel-maxs-projects\.vercel\.app$/.test(origin) ||
    origin === "http://localhost:8000" || origin === "http://127.0.0.1:8000";
}
function bearer(req: Request) {
  return (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "").trim();
}
async function hash(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2, "0")).join("");
}
async function userFor(req: Request) {
  const token = bearer(req);
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  return error ? null : data.user || null;
}
async function workerFor(req: Request) {
  const token = bearer(req);
  if (!token || token.length < 40) return null;
  const tokenHash = await hash(token);
  const { data: credential, error } = await db.from("wonder_gpu_worker_credentials")
    .select("worker_id").eq("token_hash", tokenHash).maybeSingle();
  if (error || !credential) return null;
  const { data: worker, error: workerError } = await db.from("wonder_gpu_workers")
    .select("*").eq("id", credential.worker_id).maybeSingle();
  if (workerError || !worker) return null;
  await db.from("wonder_gpu_worker_credentials").update({ last_used_at: new Date().toISOString() })
    .eq("worker_id", worker.id);
  return worker;
}
function validJobType(value: string) {
  return ["video_generation", "llm_inference"].includes(value);
}
function validFileName(value: string) {
  return /^[A-Za-z0-9][A-Za-z0-9._-]{0,79}$/.test(value);
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return reply({ ok: true }, 204, origin);
  if (req.method !== "POST") return reply({ ok: false, error: "POST required." }, 405, origin);
  if (origin && !allowedOrigin(origin)) return reply({ ok: false, error: "Origin not allowed." }, 403, origin);
  let body: Record<string, unknown>;
  try {
    const raw = await req.text();
    if (raw.length > 64_000) return reply({ ok: false, error: "Request too large." }, 413, origin);
    body = JSON.parse(raw);
  } catch {
    return reply({ ok: false, error: "Invalid JSON." }, 400, origin);
  }
  const action = String(body.action || "");

  if (action === "register_worker" || action === "list_workers" || action === "enqueue" ||
      action === "get_job" || action === "cancel_job" || action === "revoke_worker") {
    const user = await userFor(req);
    if (!user) return reply({ ok: false, error: "Sign in to your Wonder account first." }, 401, origin);

    if (action === "register_worker") {
      const displayName = String(body.display_name || "Wonder GPU worker").slice(0, 80);
      const platform = String(body.platform || "kaggle").slice(0, 40);
      const workerToken = crypto.randomUUID().replace(/-/g, "") + crypto.randomUUID().replace(/-/g, "");
      const workerId = crypto.randomUUID();
      const { error: insertError } = await db.from("wonder_gpu_workers").insert({
        id: workerId, owner_id: user.id, display_name: displayName, platform,
        status: "offline", capabilities: body.capabilities && typeof body.capabilities === "object" ? body.capabilities : {}
      });
      if (insertError) return reply({ ok: false, error: "Could not register worker: " + insertError.message }, 500, origin);
      const { error: tokenError } = await db.from("wonder_gpu_worker_credentials").insert({
        worker_id: workerId, token_hash: await hash(workerToken)
      });
      if (tokenError) {
        await db.from("wonder_gpu_workers").delete().eq("id", workerId);
        return reply({ ok: false, error: "Could not issue worker credential." }, 500, origin);
      }
      return reply({ ok: true, worker_id: workerId, token: workerToken,
        note: "Copy this token once into Kaggle Secrets as WONDER_GPU_WORKER_TOKEN. It cannot be shown again." }, 200, origin);
    }

    if (action === "list_workers") {
      const { data, error } = await db.from("wonder_gpu_workers")
        .select("id,display_name,platform,status,capabilities,last_seen,created_at")
        .eq("owner_id", user.id).order("created_at", { ascending: false });
      if (error) return reply({ ok: false, error: error.message }, 500, origin);
      const now = Date.now();
      const workers = (data || []).map((worker: Record<string, unknown>) => {
        const last = worker.last_seen ? Date.parse(String(worker.last_seen)) : 0;
        return { ...worker, status: last && now - last < 90000 ? worker.status : "offline" };
      });
      return reply({ ok: true, workers }, 200, origin);
    }

    if (action === "revoke_worker") {
      const workerId = String(body.worker_id || "");
      const { data: owned } = await db.from("wonder_gpu_workers").select("id")
        .eq("id", workerId).eq("owner_id", user.id).maybeSingle();
      if (!owned) return reply({ ok: false, error: "Worker not found." }, 404, origin);
      const { error: credentialError } = await db.from("wonder_gpu_worker_credentials").delete().eq("worker_id", workerId);
      if (credentialError) return reply({ ok: false, error: credentialError.message }, 500, origin);
      await db.from("wonder_gpu_workers").update({ status: "offline", updated_at: new Date().toISOString() }).eq("id", workerId);
      return reply({ ok: true, revoked: workerId }, 200, origin);
    }

    if (action === "enqueue") {
      const jobType = String(body.job_type || "");
      const prompt = String(body.prompt || "").slice(0, 2000);
      const modelId = String(body.model_id || "").slice(0, 160);
      const params = body.params && typeof body.params === "object" && !Array.isArray(body.params) ? body.params : {};
      if (!validJobType(jobType)) return reply({ ok: false, error: "No executor is installed for this GPU job type yet." }, 400, origin);
      if (!prompt.trim()) return reply({ ok: false, error: "A prompt is required." }, 400, origin);
      const expectedModel = jobType === "video_generation" ? "Wan-AI/Wan2.1-T2V-1.3B-Diffusers" : "Qwen/Qwen2.5-0.5B-Instruct";
      if (modelId !== expectedModel) return reply({ ok: false, error: "This worker queue currently supports " + expectedModel + " for this task." }, 400, origin);
      const { data, error } = await db.from("wonder_gpu_jobs").insert({
        owner_id: user.id, job_type: jobType, prompt, model_id: modelId, params
      }).select("id,status,created_at").single();
      if (error) return reply({ ok: false, error: error.message }, 500, origin);
      return reply({ ok: true, job: data }, 200, origin);
    }

    if (action === "get_job") {
      const id = String(body.job_id || "");
      const { data, error } = await db.from("wonder_gpu_jobs")
        .select("id,job_type,prompt,model_id,params,status,result_path,result,error,attempts,created_at,started_at,completed_at")
        .eq("id", id).eq("owner_id", user.id).maybeSingle();
      if (error || !data) return reply({ ok: false, error: "Job not found." }, 404, origin);
      let url = null;
      if (data.result_path) {
        const { data: signed } = await db.storage.from(BUCKET).createSignedUrl(data.result_path, 3600);
        url = signed?.signedUrl || null;
      }
      return reply({ ok: true, job: data, url }, 200, origin);
    }

    if (action === "cancel_job") {
      const id = String(body.job_id || "");
      const { data, error } = await db.from("wonder_gpu_jobs")
        .update({ status: "cancelled", updated_at: new Date().toISOString() })
        .eq("id", id).eq("owner_id", user.id).eq("status", "queued")
        .select("id,status").maybeSingle();
      if (error || !data) return reply({ ok: false, error: "Only queued jobs can be cancelled." }, 409, origin);
      return reply({ ok: true, job: data }, 200, origin);
    }
  }

  const worker = await workerFor(req);
  if (!worker) return reply({ ok: false, error: "Worker authentication failed. Re-register this worker if its token was lost." }, 401, origin);

  if (action === "heartbeat") {
    const capabilities = body.capabilities && typeof body.capabilities === "object" ? body.capabilities : {};
    const busy = Boolean(body.busy);
    const now = new Date().toISOString();
    const { error } = await db.from("wonder_gpu_workers").update({
      status: busy ? "busy" : "online", capabilities, last_seen: now, updated_at: now
    }).eq("id", worker.id);
    if (error) return reply({ ok: false, error: error.message }, 500, origin);
    const jobId = String(body.job_id || "");
    if (jobId) {
      const { error: leaseError } = await db.from("wonder_gpu_jobs").update({
        lease_until: new Date(Date.now() + 15 * 60 * 1000).toISOString(), updated_at: now
      }).eq("id", jobId).eq("assigned_worker_id", worker.id).eq("status", "running");
      if (leaseError) return reply({ ok: false, error: leaseError.message }, 500, origin);
    }
    return reply({ ok: true, worker_id: worker.id, status: busy ? "busy" : "online" }, 200, origin);
  }

  if (action === "claim") {
    const { data, error } = await db.rpc("claim_wonder_gpu_job", {
      p_worker_id: worker.id, p_owner_id: worker.owner_id
    });
    if (error) return reply({ ok: false, error: error.message }, 500, origin);
    const job = Array.isArray(data) ? data[0] || null : data || null;
    await db.from("wonder_gpu_workers").update({
      status: job ? "busy" : "online", last_seen: new Date().toISOString(), updated_at: new Date().toISOString()
    }).eq("id", worker.id);
    return reply({ ok: true, job }, 200, origin);
  }

  if (action === "upload_url") {
    const jobId = String(body.job_id || "");
    const fileName = String(body.file_name || "output.mp4");
    const contentType = String(body.content_type || "video/mp4");
    if (!validFileName(fileName)) return reply({ ok: false, error: "Invalid output filename." }, 400, origin);
    if (!["video/mp4", "application/json", "image/png", "application/octet-stream"].includes(contentType))
      return reply({ ok: false, error: "Unsupported artifact content type." }, 400, origin);
    const { data: job } = await db.from("wonder_gpu_jobs").select("id,owner_id,assigned_worker_id,status")
      .eq("id", jobId).eq("assigned_worker_id", worker.id).eq("status", "running").maybeSingle();
    if (!job) return reply({ ok: false, error: "This worker does not own the running job." }, 403, origin);
    const path = job.owner_id + "/gpu/jobs/" + job.id + "/" + fileName;
    const { data, error } = await db.storage.from(BUCKET).createSignedUploadUrl(path);
    if (error || !data?.token) return reply({ ok: false, error: "Could not create a signed upload URL." }, 500, origin);
    return reply({ ok: true, bucket: BUCKET, path, token: data.token, signed_url: data.signedUrl,
      upload_endpoint: URL + "/storage/v1/object/upload/sign/" + BUCKET + "/" + path }, 200, origin);
  }

  if (action === "complete") {
    const jobId = String(body.job_id || "");
    const path = String(body.result_path || "");
    const mediaType = String(body.media_type || "video/mp4").slice(0, 100);
    const expectedPrefix = worker.owner_id + "/gpu/jobs/" + jobId + "/";
    if (!path.startsWith(expectedPrefix) || path.length > 500)
      return reply({ ok: false, error: "Result path is outside this worker's job folder." }, 400, origin);
    const { data: job } = await db.from("wonder_gpu_jobs").select("id,owner_id,assigned_worker_id,status")
      .eq("id", jobId).eq("assigned_worker_id", worker.id).eq("status", "running").maybeSingle();
    if (!job) return reply({ ok: false, error: "This worker does not own the running job." }, 403, origin);
    const { error: artifactError } = await db.from("wonder_gpu_artifacts").insert({
      owner_id: worker.owner_id, job_id: jobId, model_id: String(body.model_id || "").slice(0, 160),
      storage_path: path, media_type: mediaType, metadata: body.metadata || {}
    });
    if (artifactError) return reply({ ok: false, error: artifactError.message }, 500, origin);
    const { error } = await db.from("wonder_gpu_jobs").update({
      status: "completed", result_path: path,
      result: body.result && typeof body.result === "object" ? body.result : {},
      completed_at: new Date().toISOString(), lease_until: null, updated_at: new Date().toISOString()
    }).eq("id", jobId).eq("assigned_worker_id", worker.id);
    if (error) return reply({ ok: false, error: error.message }, 500, origin);
    await db.from("wonder_gpu_workers").update({ status: "online", last_seen: new Date().toISOString() }).eq("id", worker.id);
    return reply({ ok: true, job_id: jobId, result_path: path }, 200, origin);
  }

  if (action === "fail") {
    const jobId = String(body.job_id || "");
    const message = String(body.error || "Worker could not complete this job.").slice(0, 1000);
    const { error } = await db.from("wonder_gpu_jobs").update({
      status: "failed", error: message, lease_until: null, updated_at: new Date().toISOString()
    }).eq("id", jobId).eq("assigned_worker_id", worker.id).eq("status", "running");
    if (error) return reply({ ok: false, error: error.message }, 500, origin);
    await db.from("wonder_gpu_workers").update({ status: "online", last_seen: new Date().toISOString() }).eq("id", worker.id);
    return reply({ ok: true }, 200, origin);
  }

  return reply({ ok: false, error: "Unknown GPU bridge action." }, 400, origin);
});
