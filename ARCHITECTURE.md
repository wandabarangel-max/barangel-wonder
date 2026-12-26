# Wonder AI: structure and architecture

## How it connects
```mermaid
flowchart LR
  P[Phone or computer] --> W[Screens: HTML, CSS, JavaScript]
  W -->|/api/...| V[Vercel: api/index.py to app.py]
  V --> C[chat.py]
  V --> I[image.py]
  V --> M[video.py and video_serverless.py]
  C & I & M --> R[apis.py: provider list and fallback]
  R --> X[AI providers]
  W --> S[Supabase: sign-in, data, storage]
  G[GitHub main] -->|deploys| V
  G -->|deploys| Pg[GitHub Pages screens]
```

## Where things live
| Part | Files |
|---|---|
| Page shell and settings | `index.html`, `config.js`, `core.js` |
| Home, Technology, Universe, Kingdom, Feed | `app.js` |
| Chat | `chat.js`, `chat.py`, `prompts.py` |
| Image and video | `gen.js`, `studio.js`, `image.py`, `video.py` |
| University | `university*.js`, `data/university*.json` |
| Agents | `agents.js`, `agent_engine.py`, `agent_control.py` |
| Media | `barangel-media-network.js`, `wonder-media-*.js` |
| Sign-in and admin | `supabase-client.js`, `auth.py`, `admin.html` |
| Content data | `data/` |
| Database rules | `supabase/schema.sql` |
| Tests | `tests/` |
| Android (Capacitor on `main`) | `mobile/` |

## Main API routes
| Route | Does |
|---|---|
| `GET /api/health`, `GET /api/status` | Is it running, which providers have keys |
| `POST /api/chat`, `/api/chat/stream` | Chat |
| `POST /api/image` | Make or edit an image |
| `POST /api/video`, `GET /api/job/<id>` | Start a video, check on it |
| `POST /api/stt` | Voice to text |

## Pattern for a new feature
Backend, in `app.py`:
```python
@app.post("/api/summary")
@auth.rate("summary", 20, 60)
def api_summary():
    text = str((request.get_json(silent=True) or {}).get("text") or "").strip()[:6000]
    if not text:
        return fail("Paste some text first.")
    try:
        res = chat.route_chat([{"role": "user", "content": "Summarise:\n" + text}])
    except apis.AllFailed:
        return fail("No AI provider answered. Try again.", 502)
    return jsonify(ok=True, summary=res["reply"])
```
Screen, in JavaScript:
```javascript
const j = await BW.api('/api/summary', { body: { text } });
output.textContent = j.summary;
```
This is an example to copy, not a feature already in the app. Add a test in `tests/` with every new route.
