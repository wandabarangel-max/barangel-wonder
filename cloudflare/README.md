# Wonder AI Cloud (Cloudflare + Supabase Storage)

This optional cloud service gives Wonder AI a hosted text LLM and file storage. Cloudflare Workers AI runs the models, D1 indexes file metadata, and **Supabase Storage stores images, audio, video, PDFs and other supported files**. R2 is not used.

## Free-tier target (check provider dashboards before launch)

- Workers: the Cloudflare Workers Free request allowance applies.
- Workers AI: the free daily neuron allowance is limited; inference can stop when it is exhausted.
- D1 Free: the free database allowance applies to metadata.
- Supabase Storage Free: currently includes 1 GB file storage and 5 GB egress. Free Supabase projects can pause after a week of inactivity.
- These are quotas, not unlimited hosting. Large media generation and video rendering should remain on specialist providers.

## 1. Create the Supabase storage project

1. Open [Supabase](https://supabase.com/) and create a Free project (no paid upgrade is needed for the Free plan).
2. In Storage, create a **private** bucket named `wonder-files`.
3. In Project Settings -> API, copy the Project URL and the **service_role** key. Keep the service_role key private; never put it in frontend code, GitHub files, screenshots or chat.
4. Store the Project URL as a Worker variable named `SUPABASE_URL`.
5. Store the service_role key as a Worker secret:
   `wrangler secret put SUPABASE_SERVICE_ROLE_KEY`
6. If the provider requires an adult account owner in your region, have a parent or guardian manage the account. Do not bypass age or identity checks.

## Owner-managed AI provider keys

Wonder AI users do not enter provider keys. The project owner configures shared provider credentials as Cloudflare Worker secrets; they are never committed to Git or sent to the browser.

Optional OpenAI-compatible routes:
- Groq: `wrangler secret put GROQ_API_KEY`
- OpenRouter: `wrangler secret put OPENROUTER_API_KEY`

The default route order is Groq, then OpenRouter, then the built-in Workers AI binding. Groq and OpenRouter are attempted only when their owner-managed secrets exist. A rate-limit (429), provider outage (5xx), or network failure moves to the next configured route. Invalid credentials and other client errors are returned instead of silently masking a configuration problem.

Non-secret defaults are in `wrangler.toml`: `PROVIDER_ORDER`, `GROQ_MODEL`, and `OPENROUTER_MODEL`. Change these values to adjust routing. The health endpoint reports only whether a provider is configured; it never returns a key.

Free API quotas are provider-controlled and can change. A free endpoint is not unlimited capacity. Do not send confidential or sensitive data to a provider unless its current data-use terms are suitable.

## 2. Configure and deploy the Cloudflare Worker

1. Install Node.js LTS and Wrangler:
   `npm install --global wrangler`
2. Authenticate on the account owner's device:
   `wrangler login`
3. From the repository root, enter `cloudflare`.
4. The Cloudflare account ID, Workers AI binding, D1 database ID and bucket name are already configured in `wrangler.toml`. No R2 bucket is required.
5. Create the D1 metadata table if it has not already been applied:
   `wrangler d1 execute barangel-wonder --remote --file=schema.sql`
6. Store a long random service token as a Worker secret:
   `wrangler secret put WONDER_CLOUD_TOKEN`
7. Set the Supabase project URL:
   `wrangler secret put SUPABASE_URL`
8. Deploy:
   `wrangler deploy`
9. Check the URL printed by Wrangler:
   `curl https://YOUR-WORKER.YOUR-SUBDOMAIN.workers.dev/health`

Do not send any API keys or secrets through chat. The service role key and Wonder service token must remain server-side.

## Direct application architecture

The GitHub Pages frontend sends application API traffic to the Cloudflare Worker at:

`https://barangel-wonder.wandabarangel.workers.dev`

The frontend no longer uses Render or Hugging Face as backend fallbacks. Legacy backend URLs saved in browser storage are ignored by the direct-backend policy.

The Worker calls configured model providers directly. Provider credentials belong in Cloudflare Worker secrets, not GitHub source files, GitHub Pages JavaScript, or browser storage. GitHub stores and versions the application code and can run deployment workflows; it is not a secure runtime for private API keys in a static website.

The current Worker exposes `/health`, `/v1/chat/completions`, and authenticated storage routes. The existing Flask Admin API contract has not yet been fully ported to Worker routes; do not treat Admin/API Manager parity as complete until those endpoints are implemented and tested.

## Authenticated storage API

All storage operations require the Wonder service token:
- `PUT /v1/storage/<key>` uploads file bytes to the private Supabase bucket.
- `GET /v1/storage/<key>` downloads the file through the Worker.
- `DELETE /v1/storage/<key>` deletes the file.
- `GET /v1/storage?prefix=gallery/` lists up to 100 D1 metadata records.

Allowed content types: image, video, audio, PDF and text. Maximum object size is 25 MB. Use namespaced keys such as `gallery/owner/file.webp`. The browser never receives the Supabase service_role key.

When configured on the Flask backend, Admin image uploads and generated Wonder AI gallery media can be backed up through the authenticated Worker API. The browser retains its local IndexedDB copy as well. Gallery backup keys are scoped to a random browser owner ID; they are not a multi-user account system.

## Security and operations

- The Supabase service_role key bypasses normal row-level security; keep it only in Worker secrets.
- The Wonder service token is server-to-server only. Never expose it to browser JavaScript.
- Keep the Supabase bucket private; downloads pass through the authenticated Worker.
- Monitor Supabase storage and egress quotas. Free projects may pause after a week of inactivity.
- The service currently uses a single shared Wonder service token, not multi-user accounts. Do not store private user records until proper user authentication and per-user authorization are implemented.
