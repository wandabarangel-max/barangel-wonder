# barAngel Wonder AI — feature update

The main README documents the app's PWA, Flask backend, provider fallback, content tools, and deployment. This note describes the new owner and public interfaces.

## AI Admin and provider brains

- Sign in at `admin.html` and open **AI Admin** to choose a content dataset, ask Wonder AI to draft a replacement JSON document, review/edit the draft, validate it, and explicitly publish it.
- Draft generation uses the same server-side AI provider fallback as Wonder AI chat. The enabled chat-provider order remains controlled in **Admin → API Manager**. API keys are not placed in browser storage by this feature.
- **Brains** in the Wonder AI chat header shows the configured backend chat providers, readiness and fallback order. The API Manager supports adding custom OpenAI-compatible providers, including services such as OpenAI/ChatGPT, Cloudflare Workers AI and compatible hosted models. Provider availability, costs and free quotas depend on each service and account.

## Technology, workshops, Universe and Explore

- The Technology page now presents the documented app architecture and barAngel design method, technology channels, image slots and practical workshop prompts.
- Add the provided founder, agriculture and workshop photographs through **Admin → Images → Other image** using the slots `tech-founder`, `tech-agriculture`, and `tech-workshop`. The committed image map uses existing project images until those photographs are uploaded.
- Universe entries are active concept cards. Image and video actions open the existing Studio workflows; concept art is not represented as a completed product.
- Explore includes **Fresh Websites**, a brief-to-website workflow that opens the existing Wonder AI site builder. Generated HTML is previewable/downloadable from chat and is not published automatically.

To add a provider: sign in to Admin, open **API Manager**, add its server-side endpoint, model, adapter and key, then test it and enable it. Never paste a secret into a public webpage or commit it to GitHub. Not every vendor offers a free API tier.
