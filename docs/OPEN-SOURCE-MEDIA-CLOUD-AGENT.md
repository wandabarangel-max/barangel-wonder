# Open-source media providers and cloud agent plan

Updated: 26 December 2026

## What is already wired into Wonder

Wonder already has a replaceable provider registry in `apis.py`, a cloud LLM route, a specialist-agent registry in `agent_engine.py`, and an LLM facade in `llm_engine.py`.

Current image routes include Cloudflare FLUX.2 Klein / FLUX.1 Schnell, ModelScope Z-Image-Turbo, Z.AI CogView, and optional fal.ai / Replicate / Pollinations routes. Current video routes include ModelScope Wan 2.2, Z.AI CogVideoX Flash, fal.ai LTX / Kling / Veo, Replicate Wan, and Pollinations Wan. These are selectable in Admin → API Manager; an entry is not live until its credentials are configured and a real request succeeds.

The existing Cloudflare Worker AI service is the first cloud LLM target. It currently exposes a Llama 3.1 8B Instruct model behind the Wonder Cloud endpoint. The free Workers AI allocation is 10,000 Neurons per day, shared across eligible models; it is a quota, not unlimited compute. See https://developers.cloudflare.com/workers-ai/platform/pricing/.

## New research links surfaced in AI Space

### Hosted Chinese / Asia-origin services

- [ModelScope AIGC](https://modelscope.cn/aigc/home) — image and video creation workspace. Its current public resource guide describes daily MagicPoints and says video generations consume roughly 8–28 points depending on the task. That makes it a limited free-credit route, not a free unlimited render server. [Quota guide](https://modelscope.cn/posts/1409)
- [ModelScope API Inference](https://modelscope.cn/models?filter=inference_type&page=2&tabKey=task) — OpenAI-compatible API for models marked as API-Inference. The platform advertises free experimental calls for eligible models; limits are dynamic and model-specific. [API guide](https://modelscope.cn/posts/440104)
- [BigModel / Zhipu](https://open.bigmodel.cn/) — API portal for CogView and CogVideoX models. [Community MCP connector](https://modelscope.cn/mcp/servers/seostar/image-video-generation-mcp) exposes image and video task calls; the connector's existence does not guarantee that every model call is free.
- [SkyReels V3 source](https://github.com/SkyworkAI/SkyReels-V2) — open video model code/weights and an announced API launch through [apifree.ai](https://apifree.ai/). Verify actual API availability, account quota, region and price before adding it as a production provider.
- [Tongyi Z-Image](https://github.com/Tongyi-MAI/Z-Image) — Apache-2.0 open-weight image generation; the ModelScope hosted path is already represented in Wonder's image provider registry.

### Open video models and GPU servers

- [Wan 2.2](https://github.com/Wan-Video/Wan2.2) — Alibaba open-weight T2V/I2V/S2V model family. Wonder already has a ModelScope Wan route; self-hosting still needs a compatible NVIDIA GPU and storage.
- [HunyuanVideo 1.5](https://github.com/Tencent-Hunyuan/HunyuanVideo-1.5) — 8.3B-parameter T2V/I2V model. Its official guide reports a 14GB minimum GPU memory with offloading. Review the Tencent Hunyuan community licence before commercial or redistributed use.
- [LongCat-Video](https://github.com/meituan-longcat/LongCat-Video) — 13.6B unified T2V/I2V/video-continuation model; useful research for longer sequences, but it is not a zero-cost hosted API.
- [FreeVideo](https://github.com/FlashML-org/FreeVideo) — ComfyUI workspace with an HTTP agent API and MCP interface. It can chain shots, inspect results, edit images and assemble a sequence, but generation runs on a GPU you control.
- [Comfy-Org Comfy MCP](https://github.com/Comfy-Org/comfy-mcp) — MCP bridge for submitting workflows, monitoring jobs, collecting outputs and discovering installed nodes/models.
- [Pixelle MCP](https://github.com/ATH-MaaS/Pixelle-MCP) — Chinese/English multimodal AIGC agent framework supporting local ComfyUI and cloud workflow services.
- [ComfyUI MCP by artokun](https://github.com/artokun/comfyui-mcp) — agent control for image, video and audio across local, LAN, VPS and cloud ComfyUI.
- [Qwen-Agent](https://github.com/QwenLM/Qwen-Agent) — tool-calling and agent framework suitable for a specialist model agent.

### Image demo pools

- [FLUX.1 Schnell public Space](https://huggingface.co/spaces/black-forest-labs/FLUX.1-schnell) — currently discoverable public demo; shared GPU queue and daily quota apply.
- [Hugging Face image Spaces](https://huggingface.co/spaces?category=image-generation) — broad community demo directory.
- [ModelScope models](https://modelscope.cn/models) — Chinese-origin model catalogue; check each model's licence and API-Inference badge.

## Cloud LLM and full-agent architecture

1. **Cloud brain:** keep the existing Cloudflare Workers AI / Wonder Cloud endpoint as the first serverless LLM. The Worker invokes a hosted model; it does not store or permanently install foundation-model weights in the Worker filesystem.
2. **Fallback brain:** add ModelScope API-Inference as a selectable OpenAI-compatible chat backend after choosing a model explicitly marked API-Inference in the owner's account. Keep its token server-side.
3. **Agent orchestration:** retain Wonder-owned `agent_engine.py` specialist roles and `llm_engine.py` provider-independent routing. A chief architect delegates to research, model, creative, engineering, software and quality agents; tool calls should pass through a permissioned backend tool registry.
4. **Media execution:** agent creates a shot plan and workflow JSON; Wonder's video router sends jobs to ModelScope/Z.AI hosted routes or a ComfyUI/FreeVideo server. Jobs return tickets; Wonder polls, validates output duration/type, and assembles clips.
5. **Provider health and cost:** keep per-provider readiness, last error, daily quota/cost note, maximum duration, supported tasks and fallback order visible in Admin. Do not label a provider "free" solely because its weights or source code are open.

## What cannot honestly be installed for free in the current cloud space

- A persistent high-VRAM video model such as Wan 2.2, HunyuanVideo or LongCat cannot run inside a normal Cloudflare Worker. Workers AI is hosted inference, not a GPU VM for arbitrary model weights.
- Hugging Face ZeroGPU is useful for experiments and public demos. Current documentation gives free accounts a small daily GPU allowance (5 minutes/day) and queues; it is not a dependable always-on production video server. [ZeroGPU docs](https://huggingface.co/docs/hub/en/spaces-zerogpu)
- Hugging Face Jobs with T4/L4/A100/H200 compute are paid compute. CPU Spaces can host lightweight services but are not practical for large video diffusion.
- Open weights do not remove GPU, electricity, storage, bandwidth or licence costs.

## Safe next deployment sequence

1. In Wonder Admin → API Manager, configure the existing ModelScope token for the Wan 2.2 and Z-Image routes, and a Z.AI key if CogVideoX Flash is enabled for the account. Never paste secrets into a public repository or chat.
2. Use the lowest-cost shortest generation as a live smoke test. Check response, output URL, duration, queue status and actual credit consumption.
3. Add ModelScope API-Inference as an LLM fallback only after confirming a model's API-Inference badge and free quota in the account.
4. If a GPU host becomes available, deploy FreeVideo/ComfyUI behind an authenticated HTTPS endpoint; connect Wonder through a dedicated adapter and job queue. Do not expose an unauthenticated ComfyUI port publicly.
5. Keep a local quantized LLM option for development; use a small Qwen model through llama.cpp/Ollama on a user-controlled machine, not as a pretend always-on cloud GPU.

## Important status

This change adds research and launch links to the Wonder AI Space. It does not claim that the new external websites are embedded APIs, does not create a paid GPU resource, and does not deploy a new production Cloudflare Worker. Live generation remains dependent on account credentials, provider quotas, and successful smoke tests.
