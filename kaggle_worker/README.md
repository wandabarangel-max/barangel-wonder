# Wonder AI Kaggle GPU Worker

This folder contains an opt-in GPU worker that lets Wonder AI send video-generation jobs to a Kaggle GPU notebook running the open Wan 2.1 T2V 1.3B Diffusers model.

## What it does

- Runs a small authenticated FastAPI service inside the Kaggle notebook.
- Accepts a text prompt, submits one job at a time, and reports queued/running/completed/failed status.
- Generates a short MP4 on the notebook GPU and returns a per-job signed media URL.
- Uses a Cloudflare Quick Tunnel so Wonder's backend can reach the notebook.
- Never places the worker bearer token in browser JavaScript. The MP4 URL uses a separate per-job access token.

## Setup

1. Open [Wonder AI Kaggle GPU Worker notebook](https://www.kaggle.com/code).
2. In Kaggle Notebook Settings, select **GPU** as the accelerator and enable **Internet**.
3. Run every notebook cell in order. Wait for the tunnel and worker health check.
4. Copy the printed `KAGGLE_WORKER_URL` and `KAGGLE_WORKER_TOKEN`.
5. In the backend host's encrypted environment variables, set both values:
   - `KAGGLE_WORKER_URL` = the HTTPS `trycloudflare.com` URL.
   - `KAGGLE_WORKER_TOKEN` = the private random token printed by the notebook.
6. Restart/redeploy the backend. The API registry automatically migrates the new **Kaggle Wan 2.1 (your free GPU worker)** provider into older saved registries.
7. Open Wonder AI → Video Studio and submit a short text-to-video prompt. The Kaggle worker is tried before public ZeroGPU demos when configured and ready.

## Google Colab alternative

The same worker can also run on a Colab GPU runtime:

- Open [Wonder AI Colab GPU Worker notebook](https://colab.research.google.com/github/wandabarangel-max/barangel-wonder/blob/main/kaggle_worker/Wonder_AI_Colab_GPU_Worker.ipynb).
- Select Runtime → Change runtime type → GPU (T4 when available), then run all cells.
- Copy the printed `COLAB_WORKER_URL` and `COLAB_WORKER_TOKEN` into backend environment variables.
- Colab free GPU access and session duration are dynamic and not guaranteed. See the [official Colab FAQ](https://research.google.com/colaboratory/faq.html).

Wonder tries a configured Kaggle worker first, then a configured Colab worker, then public Hugging Face ZeroGPU providers.

## Important limits

- Kaggle's free GPU quota is currently up to 30 hours per week in the documented standard case; actual GPU availability and quota can vary. See [Kaggle GPU usage](https://www.kaggle.com/docs/efficient-gpu-usage).
- This is an interactive notebook worker, not a permanent hosted server. The notebook must remain running; stopping or idling out the session stops generation.
- A Cloudflare Quick Tunnel URL is temporary and changes when the notebook is restarted. Update `KAGGLE_WORKER_URL` and restart the backend after a new session.
- The first request downloads the Wan model weights and can take several minutes. The cache is session-local and may need to download again after a fresh session.
- The first preset is text-to-video only, one job at a time, up to five seconds per shot, 832×480 landscape. It requires a GPU with at least 12 GB VRAM; a 16 GB T4/P100-class GPU is the intended target. If Kaggle assigns less VRAM, the worker returns an actionable error rather than silently falling back to a paid API.
- This worker uses the user's Kaggle quota. It is not unlimited or guaranteed to be available at every moment.

## Security

- Keep `KAGGLE_WORKER_TOKEN` private. Do not paste it into GitHub, notebook outputs shared publicly, or frontend code.
- The worker health endpoint exposes only GPU/model metadata. Generation and job-status endpoints require bearer authentication.
- Completed media uses a random per-job URL token, not the worker's bearer token.
- Stop the Kaggle session when finished to stop consuming GPU quota.

## API contract

- `GET /v1/health` — public health check.
- `POST /v1/generate` — bearer-authenticated JSON `{prompt, duration, width, height}`.
- `GET /v1/jobs/{id}` — bearer-authenticated job state and output URL.
- `GET /v1/media/{id}?access=...` — per-job signed MP4 download/playback.

The Wonder adapter uses asynchronous submit-and-poll; Vercel requests do not remain open for the full model inference.
