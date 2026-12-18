# Free and low-cost AI connections

Wonder AI uses a server-side provider registry in `apis.py`. Chat requests try enabled, configured providers in order and fall back when one fails. Add credentials only in the backend host's secret/environment settings or through the authenticated Admin API Manager. Never place keys in frontend JavaScript, GitHub Pages, screenshots, or commits.

## Providers already represented in the registry

| Provider | Purpose in Wonder AI | Account / key notes |
|---|---|---|
| Groq | Chat and speech-to-text | Has a developer free tier with model-specific limits; check your account's live limits. |
| Google Gemini API | Chat and vision | Free usage availability and quotas depend on model and region. |
| OpenRouter | Chat | Use `openrouter/free` to route to currently available free models. Free-model limits and availability change. |
| Cloudflare Workers AI | Chat, image and speech-to-text | Free allocation is limited; current pricing documentation lists 10,000 Neurons/day on Workers Free. |
| Z.AI | Chat, vision, image and video | Check the current developer plan, model availability and quotas before relying on it. |
| Qwen / Alibaba Cloud Model Studio | Chat and vision | Free trial quotas and model access vary by region and account. |
| NVIDIA NIM | Chat | Developer access is for prototyping; endpoint/model availability and limits vary. |
| Cerebras | Chat | Current developer offer advertises starter credits; do not treat this as permanently free. |
| fal.ai | Image and video | Trial credits may be available; usage can become paid. |
| Replicate | Image and video | Check account pricing and credits; not a guaranteed free service. |
| Pollinations | Keyless text and image fallback | Community service; availability, model selection and rate limits can change. |

## Official links

- Groq Console and API docs: https://console.groq.com/docs
- Gemini API: https://ai.google.dev/gemini-api/docs
- OpenRouter free models: https://openrouter.ai/collections/free-models
- OpenRouter API docs: https://openrouter.ai/docs
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/
- Cloudflare model catalog: https://developers.cloudflare.com/workers-ai/models/
- Z.AI developer platform: https://docs.z.ai/
- Alibaba Cloud Model Studio: https://www.alibabacloud.com/help/en/model-studio/
- NVIDIA API catalog: https://build.nvidia.com/explore/discover
- Cerebras Inference: https://inference.cerebras.ai/
- fal.ai docs: https://fal.ai/docs
- Replicate docs: https://replicate.com/docs
- Pollinations API: https://pollinations.ai/

## Recommended setup order

1. Configure one primary chat provider and one independent backup.
2. Configure a separate vision-capable provider for image questions.
3. Configure speech-to-text only if voice notes are needed.
4. Add image and video providers separately; these services often have different quotas from chat.
5. Use Admin → API Manager → Test to verify each configured provider.
6. Monitor provider usage and disable any provider that unexpectedly requires payment.

## Important limits

- "Free" means subject to provider quotas, model availability, account eligibility and changing terms; it does not mean unlimited.
- Some providers require a payment method even when a limited free quota exists.
- Never promise continuous availability from free APIs. Keep graceful errors and provider fallback.
- Do not paste a provider key into a public issue, chat screenshot, browser code, or repository file.
- The frontend must call Wonder AI's backend. The backend alone should hold provider credentials.
- Before public launch, add per-user quotas, abuse protection, request logging with secrets redacted, and a clear privacy notice.

Last reviewed: 18 December 2026. Verify provider terms and quotas before deployment; provider plans change frequently.
