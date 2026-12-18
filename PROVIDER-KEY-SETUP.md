# Wonder AI provider keys and fast setup

Wonder AI accepts provider API keys that you create in your own provider accounts. There is no legitimate universal source of unlimited free keys. Do not use shared, leaked, scraped, or "bulk API key" lists: they are unsafe, unreliable, and may expose your conversations or result in revoked credentials.

## Recommended starting providers

| Provider | Official key page | Endpoint / model configured in Wonder AI | Free-access note |
|---|---|---|---|
| Groq | https://console.groq.com/keys | `https://api.groq.com/openai/v1` · `openai/gpt-oss-120b` | Free tier is rate-limited by model and organization. Check the live limits page. |
| Google AI Studio | https://aistudio.google.com/app/apikey | `https://generativelanguage.googleapis.com/v1beta/openai` · choose a model currently enabled for your account | Some Gemini models have a free tier; availability and quotas vary by region/model. |
| OpenRouter | https://openrouter.ai/keys | `https://openrouter.ai/api/v1` · `openrouter/free` | The Free plan lists free-model access with a daily request cap; model availability can change. |
| Cloudflare Workers AI | https://dash.cloudflare.com/ | Use the Wonder AI Cloud Worker deployment guide | Workers AI currently includes 10,000 Neurons/day on the Free plan; account and model restrictions apply. |

Official usage references:
- Groq rate limits: https://console.groq.com/docs/rate-limits
- Gemini API setup and billing: https://ai.google.dev/gemini-api/docs/get-started
- OpenRouter pricing and free-plan limits: https://openrouter.ai/pricing/
- Cloudflare Workers AI pricing: https://developers.cloudflare.com/workers-ai/platform/pricing/

## Fastest setup inside Wonder AI

1. Open your deployed Wonder AI site.
2. Open `admin.html` on the same site.
3. Sign in with your owner account.
4. Open **API Manager**.
5. Choose **+ Add API** for one provider, or **Bulk import** for several.
6. Paste the provider's own key, base URL and exact model ID.
7. Save the provider.
8. Press **Test** and confirm it returns a response.
9. Keep working providers above slower or less reliable fallbacks.

The bulk importer accepts a JSON array of up to 30 provider definitions. Example (replace the placeholder with a key you created yourself; never commit a real key to GitHub):

```json
[
  {
    "id": "groq-chat",
    "name": "Groq",
    "type": "chat",
    "adapter": "openai_chat",
    "base_url": "https://api.groq.com/openai/v1",
    "model": "openai/gpt-oss-120b",
    "key_env": "GROQ_KEY",
    "api_key": "PASTE_YOUR_OWN_GROQ_KEY"
  },
  {
    "id": "openrouter-chat",
    "name": "OpenRouter Free",
    "type": "chat",
    "adapter": "openai_chat",
    "base_url": "https://openrouter.ai/api/v1",
    "model": "openrouter/free",
    "key_env": "OPENROUTER_KEY",
    "api_key": "PASTE_YOUR_OWN_OPENROUTER_KEY"
  }
]
```

## Critical: where keys are stored

- Keys entered in Admin -> API Manager are stored in the backend runtime folder. They are not written to public frontend code or GitHub.
- Some free hosts use ephemeral storage. A redeploy, restart, or sleeping-host reset can erase runtime-stored keys and API configuration.
- For durable deployment, put provider keys in your backend host's **Environment / Secrets** settings instead. The repository's `render.yaml` already declares the supported environment variable names.
- Never paste API keys into a public issue, pull request, source file, screenshot, or chat.
- Use provider usage dashboards and set spending controls wherever offered. A free account can still have strict quotas, and some APIs require paid billing for higher tiers.

## Better backend reliability: honest deployment choices

Wonder AI has two complementary cloud components:
1. **Flask application backend** — chat routing, research, search, admin, image/video jobs and other app endpoints. The included Render Blueprint is the simplest hosted deployment. A free web service can sleep and has ephemeral local storage.
2. **Wonder AI Cloudflare Worker** — hosted Workers AI inference plus R2/D1 storage. It is a companion service; it does not currently replace every Flask route.

There is no verified, permanently free, always-on host for the complete Flask application with durable disk and unlimited compute. Do not treat a free plan as unlimited or guaranteed uptime. Hugging Face's current documentation says Docker/Gradio Spaces compute requires a paid plan; free Static Spaces do not run this Flask backend. See https://huggingface.co/docs/hub/spaces-overview.

For a more resilient setup, use the Flask backend plus the Cloudflare Worker as a second AI/storage service, and configure multiple chat providers in the router. The app can then fall back between configured model providers when one returns an error. Cloudflare account setup and deployment still require the account owner's action.
