# Free video generation in Wonder AI

## Live-tested ZeroGPU route

- **LTX Video Distilled (text-to-video):** https://huggingface.co/spaces/Lightricks/ltx-video-distilled
- Space API endpoint: `/text_to_video` on its Gradio queue API. The adapter uses a short 2-second, 704×512 test preset and polls the returned event until the MP4 URL is ready.
- This route was exercised successfully with a real prompt and returned an MP4 file from the public Space. It is configured as the first free candidate in Wonder AI.
- **Important:** Hugging Face ZeroGPU is shared free quota, not unlimited compute. See https://huggingface.co/docs/hub/main/en/spaces-zerogpu for current quotas and queue policies.

# Wonder AI — Free video generation

Wonder AI now has a free-first video route using open-source models hosted on Hugging Face ZeroGPU.

## Connected engines

1. **T2V-Turbo-v2** — primary text-to-video route, hosted in the public [TIGER-Lab ZeroGPU Space](https://huggingface.co/spaces/TIGER-Lab/T2V-Turbo-V2). The Space uses the Gradio queue API and returns an MP4 file.
2. **Latte-1** — secondary text-to-video route, hosted in the public [Latte-1 ZeroGPU Space](https://huggingface.co/spaces/maxin-cn/Latte-1). This uses the Space's `gen_video` endpoint.
3. **Z.AI CogVideoX Flash** — optional free-tier fallback when its account access is available.

The model code/weights are published under Apache-2.0 for the linked model repositories. The Hugging Face ZeroGPU compute is free but quota-limited.

## Daily GPU quota

Hugging Face documents these ZeroGPU allowances:
- Unauthenticated requests: 2 GPU minutes per day.
- Free authenticated account: 5 GPU minutes per day.
- The allowance is shared across ZeroGPU Spaces; adding a second Space does not multiply the quota.
- Queue availability and actual generation time vary.

The T2V-Turbo route is configured for a short 4-second clip. Latte-1 is configured for a very short 16-frame shot. Movie Hub can stitch generated scenes into a longer sequence.

## Enable the authenticated free quota

1. Sign in to [Hugging Face](https://huggingface.co).
2. Create a **read** access token at [Hugging Face token settings](https://huggingface.co/settings/tokens).
3. In [Vercel → Wonder AI → Environment Variables](https://vercel.com/wandabarangel-maxs-projects/barangel-wonder/settings/environment-variables), add:
   - Name: `HF_TOKEN`
   - Value: your Hugging Face read token
   - Environments: Production and Preview
4. Save the variable and redeploy the latest production deployment.
5. Do not paste the token into chat, GitHub, notebook output, or a source file.

The public Spaces can be called without a token, but unauthenticated requests receive the smaller shared quota.

## Cost protection

Wonder AI does **not** automatically spend paid video-provider credits when the free routes are unavailable. Paid fallbacks are blocked unless the backend environment variable `ALLOW_PAID_VIDEO=true` is deliberately set. Leave it unset for free-only generation.

## GPU worker expansion

Kaggle documents up to 30 free GPU hours per week (subject to availability and session limits). This is a promising next worker target for longer Wan 2.1 jobs. It is a notebook runtime, not a permanent production server; the worker must be started by the owner and connected through an authenticated job-polling channel. Cloudflare Quick Tunnels are temporary development tunnels and do not support SSE, so a polling protocol or a stable named tunnel is required rather than assuming a notebook URL is permanent.

## Added 31 December 2026
- **Image-to-video on LTX ZeroGPU:** the server uploads the photo to the Space and calls `/image_to_video`. Tested with mocks only; test once on the live site.
- **Camera Motion Maker (Studio > Video):** records camera moves over a photo in the browser. Free, no provider. It is not AI generation.
- Seedance and Higgsfield are commercial products. Neither has a free open-source copy of its model.
