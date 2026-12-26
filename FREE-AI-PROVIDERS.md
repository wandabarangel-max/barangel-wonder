# Free and low-cost AI connections

Wonder AI is a multi-provider client. It calls providers from the backend, never directly from public browser JavaScript. The router tries enabled, configured providers in order and falls back when one fails. Add keys only to backend environment settings or authenticated Admin -> API Manager. Never commit keys.

## Chat and reasoning providers

| Provider | Wonder AI integration | Free-access reality |
|---|---|---|
| Groq | Chat + Whisper transcription | Free developer limits vary by model and account. |
| Google Gemini API | Chat + vision | Selected models have a free tier; inspect AI Studio quotas and data-use terms. |
| OpenRouter | Dynamic free-model router | Use openrouter/free; free models can disappear, change or be rate-limited. |
| Cloudflare Workers AI | Chat + image + speech | 10,000 Neurons/day on Workers Free; model eligibility differs. |
| Z.AI | Chat + vision + image + video | Model availability and zero-cost quota depend on the current account plan. |
| Alibaba Qwen | Chat + vision | Trial quota and model access vary by region/account. |
| NVIDIA NIM | Chat | Developer/prototyping access varies by model and account. |
| Cerebras | Chat | Treat trial credits and free quota as temporary unless your account confirms otherwise. |
| Mistral | Chat | Optional paid API connection. Mistral's official usage page says Free mode does not include API usage; prepaid credits or an API-enabled plan are required. |
| SambaNova Cloud | Chat | Check current account access, model catalogue and pricing; do not assume the API is free. |
| Cohere | Chat via OpenAI-compatible endpoint | Trial key is free but limited; production use may be paid. |
| Pollinations | Text, image, audio and video model gateway | Current API key required; check balance, Quest credits, model prices and quotas. |
| Ollama | Local chat | Runs on your own computer; no hosted API key, but uses local RAM/CPU/GPU. |

## Video generation engines added to Wonder Studio

- **fal.ai Kling 4.5** — text-to-video and image-to-video, with up to 45 seconds per generation. Requires the owner's FAL key and is billed per output second; this is not a free unlimited API. Wonder exposes it as a selectable fallback provider.
- **fal.ai Google Veo 3.1 Fast** — short 4/6/8-second video shots with native audio support. Requires the owner's FAL key and paid usage; no guaranteed free production quota.
- **Movie Hub runtimes** — 20-second films use two generated shots; 60-second films use six shots. Kling 4.5 can generate the requested 10-second shots. Shorter providers may produce shorter final films; Wonder must report actual runtime rather than promise exact duration.

Official model documentation:
- Kling 4.5: https://fal.ai/kling-4.5
- Kling 4.5 API schema: https://fal.ai/models/kling/v4.5-preview/image-to-video/api
- Veo 3.1: https://fal.ai/models/fal-ai/veo3.1
- Google Veo duration limits: https://docs.cloud.google.com/gemini/platform/models/veo/3-1-generate

## Image and video generation

The Studio already contains Image, Video and Movie Hub workflows. Movie Hub can draft a film concept, break it into scenes, generate storyboard images, create clips and play a scene reel.

Video providers supported by the backend:
- Z.AI video generation
- Agnes video generation
- fal.ai queued video generation
- Replicate video predictions
- Pollinations synchronous MP4 generation (new)

Pollinations video requires an API key and available balance/credits; it is not guaranteed free. fal.ai and Replicate may offer introductory credits, but later usage can be billed. Check the provider dashboard before generating multiple scenes.

## Keys to configure

Set these in backend host secrets/environment settings, or use Admin -> API Manager after logging in:
- Chat: GROQ_KEY, GEMINI_KEY, OPENROUTER_KEY, MISTRAL_KEY, SAMBANOVA_KEY, COHERE_KEY, CEREBRAS_KEY, ZAI_KEY, QWEN_KEY, CF_KEY + CF_ACCOUNT_ID
- Image/video: POLLINATIONS_KEY, FAL_KEY, REPLICATE_KEY, AGNES_KEY, ZAI_KEY, CF_KEY + CF_ACCOUNT_ID

Provider registry defaults appear automatically on a fresh install. If an existing Admin API registry is already saved, new defaults may not overwrite it; add providers in Admin -> API Manager.

## Backend: do not depend on Render

The Flask backend is portable. The same repository can run on Render, Docker-compatible hosts, or your own Ubuntu computer. Keep provider keys on whichever backend is running.

### Option A — Ubuntu / local Docker

1. Install Docker Engine and Docker Compose on Ubuntu.
2. Clone this repository.
3. Copy .env.example to .env and fill only the keys you actually use.
4. Run: docker compose up -d --build
5. Open http://localhost:8000/api/health. In Wonder AI, open More -> Connect and set http://localhost:8000 (same device/browser only; for remote devices use a secure HTTPS address).

Docker Compose mounts a persistent runtime folder for API keys, provider settings and uploaded files. Protect that folder and the .env file.

### Option B — Cloudflare Worker companion

The included `cloudflare/` service hosts Workers AI inference and R2/D1 storage. It is a second cloud component, not a replacement for every Flask endpoint. See `cloudflare/README.md` for setup. The Workers AI Free allocation is limited to 10,000 Neurons/day; check the current official pricing page before relying on a model.

### Option C — Render

Keep using the existing render.yaml Blueprint. Add secrets in Render Environment settings and trigger a deploy after syncing the Blueprint. Render is one deployment target, not the only supported target.

## Important deployment facts

- A static GitHub Pages frontend cannot securely hold provider API keys. Requests must go through a backend.
- Free backend hosts may sleep, restart, impose bandwidth limits or lose ephemeral disk. The local Docker volume is persistent; remote free-host persistence depends on the host.
- Background video tasks currently live in process memory. Run one backend worker (the included Gunicorn command uses one worker) or move job state to a durable queue/database before horizontal scaling.
- Never publish an admin password, API key, or .env file in GitHub.
- Free-tier quotas, model names and pricing change. Provider dashboards are the source of truth.

## Official documentation

- Groq: https://console.groq.com/docs
- Gemini: https://ai.google.dev/gemini-api/docs
- OpenRouter: https://openrouter.ai/docs
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Z.AI: https://docs.z.ai/
- Alibaba Model Studio: https://www.alibabacloud.com/help/en/model-studio/
- NVIDIA API catalog: https://build.nvidia.com/explore/discover
- Mistral: https://docs.mistral.ai/
- SambaNova: https://docs.sambanova.ai/
- Cohere compatibility API: https://docs.cohere.com/docs/compatibility-api
- Pollinations: https://gen.pollinations.ai/docs
- fal.ai: https://fal.ai/docs
- Replicate: https://replicate.com/docs
- Ollama: https://ollama.com/

Last reviewed: 18 December 2026.


For official provider key pages and the Admin bulk-import JSON example, see [`PROVIDER-KEY-SETUP.md`](PROVIDER-KEY-SETUP.md). Current Hugging Face documentation says Docker/Gradio Spaces compute requires a paid plan; do not assume a free CPU Docker Space is available. See https://huggingface.co/docs/hub/spaces-overview.


## GitHub open-source AI and public API repositories

Wonder Workspace → GitHub AI & APIs contains curated links to open-source model runtimes, model libraries, agent frameworks, API gateways, speech tools and public API directories. It also searches GitHub's public repository API through `GET /api/github/repos?q=...`; no GitHub token is required for public search. This is repository discovery, not hosted inference. Public code can be free while model hosting, compute and upstream API calls still have limits or costs.

**GitHub Models is retired:** GitHub retired its Models playground, catalogue and inference API on 30 July 2026. Wonder does not depend on that service; it uses GitHub's public repository API instead. See https://github.blog/changelog/2026-07-30-github-models-is-now-retired/.

## Additional image engines and free-credit video studios

- **Google Nano Banana 2.1 through fal.ai** — now available as an optional Wonder image provider for text-to-image and reference editing. It supports aspect-ratio selection and resolutions up to 4K. Usage is billed per image/tokens; configure a private `FAL_KEY`.
- **PixVerse** — its Basic web plan currently lists 60 initial credits and 30 daily credits, with 540p watermarked output. Its API access is separate from the consumer free-credit website. [Official plan](https://app.pixverse.ai/subscribe)
- **Google Flow** — Google currently lists 50 Flow credits per day for non-subscribers, but access may be restricted at peak hours and by supported regions. [Official credit rules](https://support.google.com/flow/answer/16526234)
- **Pika** — the free account exposes the product but includes no monthly generation credits; video generation requires purchased credits. [Official pricing](https://pika.art/pricing)
- **Runway** and **Kling AI** — external creative studios. Free/trial access and API access are separate; do not assume the web free tier can be called from Wonder.

Only providers with a supported, documented API adapter can generate inside Wonder. External websites are listed as launch links rather than being scraped or embedded as if they were free APIs. Availability and free-credit allowances change, so check the official account page before planning a production.

