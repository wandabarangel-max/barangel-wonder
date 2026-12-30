"""Kaggle GPU worker for Wonder AI.

Runs as a private, single-process inference service inside a Kaggle GPU notebook.
The notebook exposes it through a temporary Cloudflare Quick Tunnel. Only callers
holding the random bearer token printed by the notebook can submit or inspect jobs.
"""
from __future__ import annotations

import os
import time
import uuid
import secrets
import threading
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

import torch
from fastapi import FastAPI, Header, HTTPException
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

ROOT = Path(os.environ.get("WONDER_GPU_WORKDIR", "/kaggle/working/wonder-gpu"))
OUT = ROOT / "outputs"
OUT.mkdir(parents=True, exist_ok=True)
TOKEN = os.environ.get("KAGGLE_WORKER_TOKEN", "")
MODEL_ID = os.environ.get("WONDER_VIDEO_MODEL", "Wan-AI/Wan2.1-T2V-1.3B-Diffusers")
PUBLIC_BASE_URL = os.environ.get("PUBLIC_BASE_URL", "").rstrip("/")
MAX_DURATION = int(os.environ.get("WONDER_MAX_VIDEO_SECONDS", "5"))
JOBS: dict[str, dict] = {}
LOCK = threading.Lock()
POOL = ThreadPoolExecutor(max_workers=1)
PIPE = None
PIPE_LOCK = threading.Lock()

app = FastAPI(title="Wonder AI Kaggle GPU Worker", version="1.0.0")


class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=5, max_length=1500)
    duration: int = Field(default=4, ge=3, le=8)
    width: int = Field(default=832, ge=320, le=1024)
    height: int = Field(default=480, ge=320, le=1024)


def authorize(value: str | None):
    if not TOKEN:
        raise HTTPException(503, "Worker token is not configured.")
    if not value or value != "Bearer " + TOKEN:
        raise HTTPException(401, "Invalid worker token.")


def get_pipeline():
    global PIPE
    with PIPE_LOCK:
        if PIPE is not None:
            return PIPE
        if not torch.cuda.is_available():
            raise RuntimeError("No CUDA GPU is attached. In Kaggle choose Settings -> Accelerator -> GPU.")
        props = torch.cuda.get_device_properties(0)
        free_gb = props.total_memory / (1024 ** 3)
        if free_gb < 12:
            raise RuntimeError(f"GPU has {free_gb:.1f} GB VRAM; Wan 1.3B needs a larger GPU. Select a T4/P100-class GPU with sufficient memory.")
        from diffusers import AutoencoderKLWan, WanPipeline
        dtype = torch.float16
        os.environ.setdefault("HF_HOME", "/kaggle/working/huggingface-cache")
        vae = AutoencoderKLWan.from_pretrained(MODEL_ID, subfolder="vae", torch_dtype=torch.float32)
        pipe = WanPipeline.from_pretrained(MODEL_ID, vae=vae, torch_dtype=dtype)
        pipe.enable_model_cpu_offload()
        try:
            pipe.vae.enable_slicing()
            pipe.vae.enable_tiling()
        except Exception:
            pass
        PIPE = pipe
        return PIPE


def run_job(job_id: str, req: GenerateRequest):
    with LOCK:
        JOBS[job_id]["status"] = "running"
        JOBS[job_id]["started_at"] = time.time()
    try:
        from diffusers.utils import export_to_video
        pipe = get_pipeline()
        # Wan frame counts should be 4n+1. Keep the first free-worker preset short.
        frames = min(49, max(17, (int(req.duration) * 8 // 4) * 4 + 1))
        width = max(320, min(1024, int(req.width) // 16 * 16))
        height = max(320, min(1024, int(req.height) // 16 * 16))
        result = pipe(
            prompt=req.prompt,
            height=height,
            width=width,
            num_frames=frames,
            num_inference_steps=20,
            guidance_scale=5.0,
        )
        images = result.frames[0]
        output = OUT / f"{job_id}.mp4"
        export_to_video(images, str(output), fps=8)
        if not output.exists() or output.stat().st_size < 20_000:
            raise RuntimeError("Model returned no usable MP4 file.")
        with LOCK:
            JOBS[job_id].update(status="completed", output_path=str(output),
                                bytes=output.stat().st_size, completed_at=time.time())
    except Exception as exc:
        with LOCK:
            JOBS[job_id].update(status="failed", error=str(exc)[:500],
                                completed_at=time.time())


@app.get("/v1/health")
def health():
    gpu = torch.cuda.get_device_name(0) if torch.cuda.is_available() else None
    return {"ok": True, "worker": "kaggle-wan-1.3b", "gpu": gpu,
            "model": MODEL_ID, "max_duration": MAX_DURATION,
            "queue_depth": sum(1 for j in JOBS.values() if j["status"] in ("queued", "running"))}


@app.post("/v1/generate")
def generate(req: GenerateRequest, authorization: str | None = Header(default=None)):
    authorize(authorization)
    if not torch.cuda.is_available():
        raise HTTPException(503, "No Kaggle GPU is active. Enable GPU accelerator in notebook settings.")
    if req.duration > MAX_DURATION:
        raise HTTPException(400, f"This worker currently supports up to {MAX_DURATION} seconds per shot.")
    if sum(1 for j in JOBS.values() if j["status"] in ("queued", "running")) >= 1:
        raise HTTPException(429, "GPU worker is busy. Retry after the current generation completes.")
    job_id = uuid.uuid4().hex[:16]
    with LOCK:
        JOBS[job_id] = {"id": job_id, "status": "queued", "created_at": time.time(),
                        "media_token": secrets.token_urlsafe(24)}
    POOL.submit(run_job, job_id, req)
    return {"id": job_id, "status": "queued"}


@app.get("/v1/jobs/{job_id}")
def job_status(job_id: str, authorization: str | None = Header(default=None)):
    authorize(authorization)
    with LOCK:
        job = JOBS.get(job_id)
        if not job:
            raise HTTPException(404, "Unknown worker job.")
        result = {k: v for k, v in job.items() if k != "output_path"}
    if job.get("status") == "completed":
        result["output_url"] = f"{PUBLIC_BASE_URL}/v1/media/{job_id}?access={job.get('media_token', '')}"
    return result


@app.get("/v1/media/{job_id}")
def media(job_id: str, access: str = ""):
    with LOCK:
        job = JOBS.get(job_id)
        valid = bool(job and access and secrets.compare_digest(access, job.get("media_token", "")))
        path = job.get("output_path") if valid and job and job.get("status") == "completed" else None
    if not path or not Path(path).is_file():
        raise HTTPException(404, "Video is not ready.")
    return FileResponse(path, media_type="video/mp4", filename=f"wonder-{job_id}.mp4")


@app.get("/")
def root():
    return {"ok": True, "service": "Wonder AI Kaggle GPU Worker", "docs": "/docs"}
