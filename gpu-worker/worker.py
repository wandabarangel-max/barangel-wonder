#!/usr/bin/env python3
"""Wonder AI remote GPU worker for Kaggle / Colab."""
from __future__ import annotations
import json, os, platform, tempfile, time, threading
from pathlib import Path
import requests

BRIDGE = os.environ.get("WONDER_GPU_BRIDGE_URL", "https://rtmunrftfusleufjitqs.supabase.co/functions/v1/wonder-gpu-bridge").rstrip("/")
TOKEN = os.environ.get("WONDER_GPU_WORKER_TOKEN", "")
MODEL_ID = os.environ.get("WONDER_VIDEO_MODEL", "Wan-AI/Wan2.1-T2V-1.3B-Diffusers")
MODEL_CACHE = Path(os.environ.get("HF_HOME", "/kaggle/working/.cache/huggingface"))
POLL_SECONDS = max(5, int(os.environ.get("WONDER_GPU_POLL_SECONDS", "10")))
_pipeline = None

def get_token():
    global TOKEN
    if TOKEN: return TOKEN
    try:
        from kaggle_secrets import UserSecretsClient
        TOKEN = UserSecretsClient().get_secret("WONDER_GPU_WORKER_TOKEN")
    except Exception:
        try:
            from google.colab import userdata
            TOKEN = userdata.get("WONDER_GPU_WORKER_TOKEN")
        except Exception: TOKEN = ""
    if not TOKEN: raise RuntimeError("Add WONDER_GPU_WORKER_TOKEN to Kaggle Secrets or Colab Secrets.")
    return TOKEN

def call(action, **payload):
    r = requests.post(BRIDGE, json={"action": action, **payload},
        headers={"Authorization": "Bearer " + get_token(), "Content-Type": "application/json"}, timeout=60)
    r.raise_for_status()
    data = r.json()
    if not data.get("ok"): raise RuntimeError(data.get("error", "Wonder GPU bridge request failed."))
    return data

def hardware_info():
    info = {"platform": platform.platform(), "python": platform.python_version()}
    try:
        import torch
        info["cuda_available"] = torch.cuda.is_available()
        if torch.cuda.is_available():
            info["gpu_name"] = torch.cuda.get_device_name(0)
            info["gpu_memory_gb"] = round(torch.cuda.get_device_properties(0).total_memory / (1024**3), 1)
    except Exception as e: info["torch_error"] = str(e)[:180]
    return info

def load_wan():
    global _pipeline
    if _pipeline is not None: return _pipeline
    import torch
    from diffusers import AutoencoderKLWan, WanPipeline
    MODEL_CACHE.mkdir(parents=True, exist_ok=True)
    os.environ["HF_HOME"] = str(MODEL_CACHE)
    vae = AutoencoderKLWan.from_pretrained(MODEL_ID, subfolder="vae", torch_dtype=torch.float32)
    pipe = WanPipeline.from_pretrained(MODEL_ID, vae=vae, torch_dtype=torch.float16)
    if torch.cuda.is_available():
        pipe.enable_model_cpu_offload()
        if hasattr(pipe, "enable_vae_tiling"): pipe.enable_vae_tiling()
        if hasattr(pipe, "enable_vae_slicing"): pipe.enable_vae_slicing()
    else: raise RuntimeError("No CUDA GPU is active. In Kaggle choose Settings → Accelerator → GPU.")
    _pipeline = pipe
    return _pipeline

def generate_video(job, workdir):
    prompt = str(job.get("prompt") or "").strip()
    if not prompt: raise RuntimeError("The video job has no prompt.")
    params = job.get("params") or {}
    width = max(480, min(int(params.get("width", 832)), 832))
    height = max(320, min(int(params.get("height", 480)), 480))
    frames = max(41, min(int(params.get("num_frames", 81)), 81))
    import torch
    from diffusers.utils import export_to_video
    pipe = load_wan()
    generator = torch.Generator(device="cuda").manual_seed(int(params.get("seed", 42)))
    negative = str(params.get("negative_prompt") or "low quality, blurry, distorted motion, flicker, text overlays, watermark")
    result = pipe(prompt=prompt, negative_prompt=negative, height=height, width=width,
        num_frames=frames, guidance_scale=float(params.get("guidance_scale", 5.0)), generator=generator)
    output = Path(workdir) / "wonder-output.mp4"
    export_to_video(result.frames[0], str(output), fps=max(8, min(int(params.get("fps", 15)), 24)))
    if not output.exists() or output.stat().st_size < 10_000: raise RuntimeError("Wan did not produce a valid MP4.")
    return output

def upload_result(job, file_path):
    signed = call("upload_url", job_id=job["id"], file_name="output.mp4", content_type="video/mp4")
    endpoint = signed["upload_endpoint"] + "?token=" + signed["token"]
    with open(file_path, "rb") as stream:
        r = requests.put(endpoint, data=stream, headers={"Content-Type": "video/mp4"}, timeout=900)
    r.raise_for_status()
    call("complete", job_id=job["id"], result_path=signed["path"], media_type="video/mp4",
        model_id=MODEL_ID, result={"model": MODEL_ID, "width": 832, "height": 480, "format": "mp4"})
    print("Completed job", job["id"], "→", signed["path"])

def run_job(job):
    print("Claimed", job["id"], job.get("job_type"), job.get("model_id"))
    stop = threading.Event()
    capabilities = {"video": ["Wan2.1-T2V-1.3B"], "framework": "diffusers", **hardware_info()}
    def renew_lease():
        while not stop.wait(60):
            try: call("heartbeat", busy=True, job_id=job["id"], capabilities=capabilities)
            except Exception as exc: print("Lease heartbeat:", str(exc)[:180])
    thread = threading.Thread(target=renew_lease, daemon=True)
    thread.start()
    try:
        if job.get("job_type") != "video_generation":
            raise RuntimeError("This worker currently executes Wan video_generation jobs only.")
        with tempfile.TemporaryDirectory(prefix="wonder-gpu-") as folder:
            upload_result(job, generate_video(job, folder))
    except Exception as exc:
        try: call("fail", job_id=job["id"], error=str(exc)[:900])
        except Exception as bridge_error: print("Could not report failure:", bridge_error)
        print("Job failed:", str(exc)[:1000])
    finally:
        stop.set()
        thread.join(timeout=2)

def main():
    print("Wonder GPU worker starting")
    info = hardware_info()
    print(json.dumps(info, indent=2))
    if not info.get("cuda_available"): raise SystemExit("GPU not detected. Enable GPU accelerator before running.")
    capabilities = {"video": ["Wan2.1-T2V-1.3B"], "framework": "diffusers", **info}
    call("heartbeat", capabilities=capabilities)
    print("Connected. Waiting for Wonder jobs. Stop this cell to disconnect.")
    while True:
        try:
            call("heartbeat", busy=False, capabilities=capabilities)
            job = call("claim").get("job")
            if job:
                call("heartbeat", busy=True, capabilities=capabilities)
                run_job(job)
            else: time.sleep(POLL_SECONDS)
        except KeyboardInterrupt: break
        except Exception as exc:
            print("Bridge retry:", str(exc)[:300])
            time.sleep(15)
    print("Wonder GPU worker stopped.")

if __name__ == "__main__": main()
