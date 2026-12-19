# Wonder AI media providers and barAngel visual library

## Architecture

Wonder keeps the browser, Flask backend and hosted model providers separate. Provider tokens stay on the backend (Render environment variables or the protected Admin API Manager), never in browser JavaScript or repository files.

### Image route

1. Cloudflare Workers AI FLUX.2 Klein 4B (cf-image-klein) — fast generation and multi-reference editing through the multipart REST API.
2. Cloudflare FLUX.1 Schnell (cf-image) — fallback.
3. ModelScope Z-Image-Turbo (modelscope-image) — hosted open-weight text-to-image route.
4. Existing configured providers remain available as additional fallbacks.

The ModelScope Z-Image adapter uses its asynchronous image-generation task endpoint and validates/downloads the resulting image. It is text-to-image only; Cloudflare Klein remains the reference-editing route.

### Video route

ModelScope Wan 2.2 is added as a hosted asynchronous route:
- Text-to-video: muse/Wan2.2-T2V-A14B-FP8
- Image-to-video: muse/Wan2.2-I2V-A14B-FP8

The backend submits a task, polls its status, downloads the completed video, checks that it is a video file, and serves it through Wonder's temporary media endpoint. Existing Z.AI, Agnes, fal.ai, Replicate and Pollinations routes remain configured as fallbacks.

## Free-use reality

- Cloudflare Workers AI currently documents 10,000 Neurons/day in the free Workers allocation. This is a shared daily allowance, not a promise of unlimited image generation. Some models may have different access requirements.
- ModelScope announces free daily inference allowances, but individual model cards list Magicube costs. Z-Image-Turbo currently lists 1 Magicube per image call; the Wan 2.2 video model cards list about 17 Magicubes per video call. Check the live account balance and model access before production use.
- Wan 2.2 is Apache-2.0 open source. Local inference is not free in compute terms: the official TI2V-5B guide specifies at least 24 GB VRAM for its 720p single-GPU example. A 15 GB T4 is not a reliable target for this production path.
- Hugging Face ZeroGPU is useful for manual demos and experiments, but free accounts have a limited daily quota and queueing. Hugging Face Inference Providers do not include monthly credits for Free accounts.
- Do not describe any of these services as unlimited or guaranteed to remain free.

## Required account configuration

Add the following environment variable in Render (do not paste tokens into GitHub or a chat):

- MODELSCOPE_TOKEN: ModelScope SDK/API token. Use the international ModelScope endpoint configured in the provider record (https://api-inference.modelscope.ai). Keep the account and token region consistent.
- Existing Cloudflare image route requires CF_ACCOUNT_ID and CF_KEY (the account ID is not a secret; the API token is).

After saving environment variables, restart/redeploy the Render service. The provider registry migration adds the new image/video records to older saved API configurations without overwriting the owner's existing provider settings.

## Visual research library

Canonical project information is structured in:
- data/barangel_knowledge.json: core identity and canon.
- data/barangel_projects.json: project index, status labels, workstreams and evidence needed.
- data/visual_library.json: visual categories, Wikimedia Commons search phrases, cinematic generation briefs and reference-image policy.
- data/media_models.json: model, task, license, hosted-cost notes and source links.
- data/technology.json: technology subjects linked to a visual category.

The backend endpoint GET /api/barangel/visuals?category=energy searches Wikimedia Commons on demand and returns thumbnail URLs plus source, license and attribution metadata. A custom query can be supplied with GET /api/barangel/visuals?q=hybrid+vehicle+powertrain. Each item must be reviewed for its specific reuse license.

The founder visual policy is deliberately strict: only use a founder reference image the user has supplied and approved. Never invent or infer the founder's facial appearance. Factual engineering reference images and fictional cinematic concept art must remain clearly distinguished.

## Smoke-test sequence after adding the token

1. Open Wonder Admin -> API Manager and confirm ModelScope Image and ModelScope Video appear as configured.
2. Generate one Z-Image-Turbo image with a simple prompt.
3. Generate one short Wan 2.2 text-to-video clip (3 seconds).
4. Upload/use one reference image and test Wan 2.2 image-to-video.
5. Confirm the result is saved to the Wonder gallery and that the provider's usage counter increments.
6. If a provider fails, retain the error category and move to the next configured provider; do not retry endlessly or hide quota errors.

Code tests mock provider responses. They validate request flow and media checks but do not spend credits or prove a live account has available quota.
