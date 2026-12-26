# Wonder AI video provider research and integration register

Updated: 2026-12-26

## What "free" means here

Wonder must not label an open-weight model as a free hosted API. Open weights mean the model can be self-hosted under its license; inference still consumes a GPU, electricity, storage and bandwidth. Hosted studios may offer free credits, trial credits, or daily limits that can change. API access is separate from a consumer website account.

The AI Space directory now contains 50 video entries. The entries are deliberately classified so the UI does not imply that all 50 are free APIs.

## Current Wonder backend routes

The shared video job router in `video.py` already handles asynchronous jobs, polling, provider fallback, and both text-to-video and image-to-video where supported. Provider credentials remain server-side.

- **Z.AI CogVideoX Flash** — direct API adapter already present; account access/quota must be checked.
- **Agnes Video** — direct async API adapter already present; published free-tier video RPM is limited and quotas can change.
- **ModelScope Wan 2.2** — direct async API adapter already present; model inference consumes Magicubes/credits; not unlimited free.
- **Pollinations Video** — adapter exists, but current Gen API requires a key and available balance/credits; do not describe as guaranteed free.
- **fal.ai / Replicate** — adapters exist but are paid or trial-credit routes; do not classify as free.
- **BigModel CogVideoX Flash** — optional provider record added using the existing CogVideoX async adapter. It is not marked as proven working until a BigModel key is configured and a real T2V and I2V smoke test passes. The public free allowance is not a published stable quota.

No provider secret is stored in Git. Add `BIGMODEL_KEY` only in the deployment's server-side environment/API Manager. Never expose it in browser JavaScript.

## 50 directory entries: how to use them

The AI Space video directory groups hosted studios, model repositories, self-hostable servers, and social research sources. Hosted studios are **not** automatically integrated into Wonder's backend: a public web page is not an API. The social links are discovery feeds only.

### Hosted studios and services

Google Flow — https://labs.google/flow — 50 daily credits for eligible non-subscribers, but supported-region and peak-time restrictions apply.

PixVerse — https://pixverse.ai/ — limited daily credits; account and commercial-use restrictions apply.

Luma Dream Machine — https://lumalabs.ai/dream-machine — limited access/credits; verify current plan.

FreeGen Video — https://freegen.video/ — advertised free clips; verify availability and terms at use.

Dreamina / CapCut — https://dreamina.capcut.com/ — China-origin; daily credits vary by account/region.

Kling AI — https://klingai.com/ — China-origin; free credits may be offered; API access separate.

Hailuo AI / MiniMax — https://hailuoai.video/ — China-origin; limited web credits may be available.

Vidu — https://www.vidu.com/ — China-origin; login bonuses/credits vary.

Adobe Firefly Video — https://firefly.adobe.com/ — limited free generative credits may include video.

Runway — https://runwayml.com/ — trial credits, ongoing API is paid.

Pika — https://pika.art/ — free access/credit rules change.

Canva AI Video — https://www.canva.com/ai-video-generator/ — free editor with limited AI features.

InVideo AI — https://invideo.io/ai/ — free plan restrictions/watermarks.

VEED — https://www.veed.io/tools/ai-video — browser editor with limits.

Kapwing — https://www.kapwing.com/ai/video-generator — browser workflow with limits.

FlexClip — https://www.flexclip.com/tools/ai-video-generator/ — limited free editor/generator.

Pollo AI — https://pollo.ai/ — credits vary; API separate.

Higgsfield — https://higgsfield.ai/ — selected free model access varies.

Aragon AI — https://www.aragon.ai/ — trial access; not a free API guarantee.

FreeVideoGenerator MCP — https://freevideogenerator.app/api/mcp — hosted proprietary MCP; quote credits before use.

BytePlus ModelArk / Seedance — https://www.byteplus.com/en/product/modelark — Chinese API; model activation may require balance or purchased quota, so not counted as free.

SkyReels V3 — https://github.com/SkyworkAI/SkyReels-V2 — open weights; API announced at https://apifree.ai/, but free credits not verified.

### Open models and self-hosted generation servers

Wan 2.1/2.2 — https://github.com/Wan-Video/Wan2.2

CogVideoX — https://github.com/zai-org/CogVideo

Tencent HunyuanVideo — https://github.com/Tencent-Hunyuan/HunyuanVideo

Tencent HunyuanVideo-I2V — https://github.com/Tencent-Hunyuan/HunyuanVideo-I2V

Meituan LongCat-Video — https://github.com/meituan-longcat/LongCat-Video

Lightricks LTX-Video — https://github.com/Lightricks/LTX-Video

Lightricks LTX-2 — https://github.com/Lightricks/LTX-2

Genmo Mochi 1 — https://github.com/genmoai/mochi

Open-Sora — https://github.com/hpcaitech/Open-Sora

Pyramid Flow — https://github.com/jy0205/Pyramid-Flow

SandAI MAGI-1 — https://github.com/SandAI-org/MAGI-1

AnimateDiff — https://github.com/guoyww/AnimateDiff

FramePack — https://github.com/lllyasviel/FramePack

WanGP local server — https://github.com/DeepBeepMeep/WanGP

ComfyUI server — https://github.com/comfyanonymous/ComfyUI

FreeVideo (FlashML) — https://github.com/FlashML-org/FreeVideo

ComfyUI MCP — https://github.com/Comfy-Org/comfy-mcp

Pixelle MCP — https://github.com/ATH-MaaS/Pixelle-MCP

These are free software/model routes only to the extent allowed by their licenses. They need operator-supplied compute. Some model weights are tens of gigabytes and are not realistic to host inside a Cloudflare Worker or on a 4 GB Android phone. A separately managed GPU server is required for most full-size models.

### Social discovery channels (not APIs)

- YouTube search: https://www.youtube.com/results?search_query=open+source+AI+video+generation+Wan+Hunyuan+ComfyUI
- TikTok search: https://www.tiktok.com/search?q=AI%20video%20generator%20Wan%20ComfyUI
- Instagram hashtag: https://www.instagram.com/explore/tags/aivideogenerator/

Use social media to discover tutorials, model releases and creator demonstrations. Verify API endpoints, licenses, free quotas and security against the official provider/repository documentation before adding an executable provider.

## Official/primary evidence used

- Google Flow eligibility and free daily credits: https://support.google.com/flow/answer/16353333
- Google Flow credits and peak-hour limits: https://support.google.com/flow/answer/16526234
- Hugging Face video inference: https://huggingface.co/docs/inference-providers/guides/text-to-video (requires provider credits; not a free basic-tier backend guarantee)
- SkyReels V3 announcement and open model weights: https://github.com/SkyworkAI/SkyReels-V2
- CogVideoX model and Colab inference notebooks: https://github.com/zai-org/CogVideo
- HunyuanVideo open weights and inference: https://github.com/Tencent-Hunyuan/HunyuanVideo
- WanGP local server and supported models: https://github.com/DeepBeepMeep/WanGP
- FreeVideo HTTP/MCP self-hosted server: https://github.com/FlashML-org/FreeVideo
- ComfyUI MCP: https://github.com/Comfy-Org/comfy-mcp
- BytePlus video API requirements: https://docs.byteplus.com/en/docs/ModelArk/create-video-generation-task-api

## Next engineering steps before claiming full integration

1. Add BigModel credentials in the server environment and test T2V + I2V against a real key; if its response/poll schema differs, implement a dedicated adapter rather than forcing compatibility.
2. Add an authenticated ComfyUI/FreeVideo connector with URL allowlisting, token auth, upload staging, async task polling, and media import. Do not expose a public unauthenticated ComfyUI instance.
3. Add model capability metadata (T2V/I2V/V2V, duration, aspect ratio, audio, max size, free quota type, key required) and use it to choose a compatible provider.
4. Keep consumer websites as clearly labelled external launch links until their official APIs permit integration. Do not automate browser sessions or scrape private endpoints.
5. Run actual smoke tests with credentials, validate downloaded MP4/WebM MIME and duration, and only then show a provider as connected/ready.

## Social-media research protocol

For YouTube, Instagram and TikTok, monitor public official channels and creators for new open models and demos. A post is a lead, not proof. Record the model/repo, license, API docs, hosted pricing/free quota, GPU needs, date checked, and test result before promoting it into the backend provider registry.
