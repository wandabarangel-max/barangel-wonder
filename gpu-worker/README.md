# Wonder AI GPU worker (Kaggle / Colab)

This is the first remote GPU worker for Wonder AI. It runs the official Wan2.1 T2V 1.3B Diffusers model (Apache-2.0) at 480p. The model card reports 8.19 GB minimum VRAM; a 16 GB NVIDIA T4 is a practical starting point. Speed depends on GPU and runtime.

## Connect a worker
1. Sign in to Wonder AI and open barAngel Forge → GPU & models.
2. Select Register a GPU worker. Copy the one-time token; it is shown only once.
3. Open Kaggle Notebooks, create a notebook, and choose GPU under Settings → Accelerator.
4. Open Add-ons → Secrets and add WONDER_GPU_WORKER_TOKEN with the copied token.
5. Add WONDER_GPU_BRIDGE_URL with https://rtmunrftfusleufjitqs.supabase.co/functions/v1/wonder-gpu-bridge
6. Upload gpu-worker/worker.py or use notebooks/Wonder_GPU_Worker_Kaggle.ipynb.
7. Run the notebook. The first job downloads the model; later jobs in the same runtime reuse its cache.
8. Return to Forge and refresh worker status, then submit a GPU video job.

## Free compute and limits
Kaggle free GPU availability, quotas and session limits are controlled by Kaggle. Wonder does not reserve or guarantee free GPU time. This worker does not create a paid Hugging Face Job, RunPod pod, Modal GPU or other billable resource.

## Storage
Completed MP4 files upload to the existing private wonder-files Supabase bucket using a one-use signed upload URL. The path is scoped to the signed-in Wonder account and job. The website requests a temporary signed playback URL after completion. No service-role key is placed in the notebook.

## Supported job
- video_generation: Wan2.1 T2V 1.3B, 480p, up to 81 frames.
- llm_inference: Qwen2.5 0.5B Instruct text generation, up to 768 new tokens.

Other queue types are reserved for future executors; they are not advertised as installed yet.

## Troubleshooting
- GPU not detected: enable Kaggle GPU accelerator and restart the session.
- Worker authentication failed: re-register in Forge and replace the Kaggle secret.
- No jobs: confirm the worker is Online and that the job belongs to the same Wonder account.
- Out of memory: keep 832x480 and 81 frames or fewer; the worker uses model CPU offload.
- WanPipeline import errors: rerun the install cell and restart the notebook kernel.

Never paste the one-time worker token into a public notebook, GitHub repository, screenshot or chat message.


## Model cache and persistent storage

The base Wan and Qwen weights are pulled from their official Hugging Face Hub repositories. Hugging Face Hub is the persistent model registry; the default Kaggle cache is session-local and may be downloaded again after a new session. To keep a local cache across sessions, set HF_HOME to a writable persistent mount before starting worker.py (for example, a mounted Google Drive directory in Colab). Generated videos and LLM response artifacts are stored persistently in the existing private Wonder Storage bucket.


## Google Colab option

Use notebooks/Wonder_GPU_Worker_Colab.ipynb. Add WONDER_GPU_WORKER_TOKEN to Colab Secrets, select a GPU runtime if available, and run the notebook. It mounts Google Drive and sets HF_HOME to MyDrive/wonder-hf-cache so downloaded model weights can persist between sessions. Colab GPU availability and free quotas vary.
