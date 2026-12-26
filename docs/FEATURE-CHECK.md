# Wonder AI Feature Check — 26 December 2026

## Scope and honesty

This is a source-to-route map for the core user workflows. It is **not** a claim that every workflow has been manually verified on a phone or that every external API key is configured. The pull request CI tests exercise mocked provider responses; real generation still requires the owner's configured provider credentials and a live preview test.

## Core workflows

| Feature | User-facing entry point | Frontend source | Backend route / service | Current evidence and remaining check |
|---|---|---|---|---|
| Chat | Wonder AI chat | `chat.js` | `POST /api/chat`, streaming `POST /api/chat/stream` | Backend smoke tests cover empty input and stream format. Verify a real response with a configured provider. |
| Voice input | Microphone / voice-note control in chat | `chat.js` | `POST /api/stt` | Route is wired. Verify microphone permission, supported audio formats and a real STT provider. |
| Image generation | Studio → Image | `studio.js`, `gen.js` | `POST /api/image` → `image.py` provider router | Provider fallback and output validation are tested with mocked replies. Real generation requires a ready image provider. |
| Image correction/editing | Studio → Correct & improve | `studio.js`, `gen.js` | `POST /api/image` with a reference image | Existing providers remain; new Nano Banana 2.1 generation and reference-edit adapter is added. Verify FAL key and public temporary-image URL on preview. |
| Video generation | Studio → Video | `studio.js`, `gen.js` | `POST /api/video`, then `GET /api/job/<ticket>` or `GET /api/job/<id>` | Duration is now passed through and actual output length is measured in Studio. Requests longer than 8s prioritize providers with declared long-clip support: Kling 4.5 (3–45s), Pollinations Wan 2.2 Fast (fixed 5s), then shorter engines such as Veo 3.1 Fast and ModelScope (up to 8s). Verify with a real low-cost clip. |
| Short-film production | Studio → Movie Hub | `studio.js` | Video job routes plus `POST /api/media/compose` for MP4 assembly | 20s target uses 2 shots; 60s target uses 6 shots. Actual generated clip lengths are measured and shown; providers with shorter limits may produce a shorter film. Long requests prioritise Kling when its key is configured. The video endpoint is rate-limited to 6 requests/hour, so a six-scene film uses the full hourly allowance. |
| Film gallery | Media → Movies / Cinema | `barangel-hub.js`, `data/cinema.json`, `barangel-pure.css` | Public cinema JSON and publisher-hosted playback | Poster fallback, official film-library links, documentary sources and barAngel story concepts are included. Verify playback/region availability title by title. |
| Sign-in / account | Account panel | `supabase-client.js` | Supabase Auth SDK (client-side) | Verify email OTP, confirmation redirect, sign-out and session restoration on the live site. |
| Saved image/video work | Studio gallery | `gen.js` | `POST /api/cloud/gallery`, `GET /api/cloud/gallery` | Cloud gallery requires configured storage/Supabase. Verify upload, reload and access control. |
| Research and web reading | Intelligence / Research workspace | `workspace.js` | `GET /api/search`, `POST /api/research`, `POST /api/browse` | Routes are wired. Verify provider keys, source attribution and error states. |
| Admin provider manager | Admin → API Manager | `app.js` and admin UI modules | `GET/POST /api/admin/apis`, provider test/toggle routes | New video and image engines are added without overwriting saved owner settings. Verify FAL key entry and test action. |

## New media engines

- `fal-kling-45`: text-to-video and image-to-video, 3–45 seconds per take; requires the owner's FAL key and is paid per generated second.
- `fal-veo-31-fast`: short video shots up to 8 seconds; requires the owner's FAL key and is paid per generated second.
- `fal-nano-banana-21`: text-to-image using Nano Banana 2.1 and reference editing through the documented Gemini 3.1 Flash Image Preview edit endpoint; requires the owner's FAL key and is paid per image/tokens.
- External sites such as PixVerse, Vidu, Google Flow, Kling AI, Hailuo, Runway and Pika are shown as external studios. Their consumer free credits are **not** treated as public APIs or automatically embedded in Wonder.

## Release checks

- Static source and JSON tests: run by GitHub Actions on the pull request.
- Real provider generation: not claimed until a configured key has been tested.
- Mobile and desktop browser walkthrough: still required on the Vercel preview.
- Production deployment: not performed by this change. Keep the pull request isolated until checks and owner review are complete.
