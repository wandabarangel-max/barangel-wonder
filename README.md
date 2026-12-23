---
title: barAngel Wonder AI Backend
emoji: 🧠
colorFrom: purple
colorTo: blue
sdk: docker
pinned: false
---

# barAngel Wonder AI

Exploring Possibilities. Engineering the Future.

A free, installable AI app (PWA) with:
- **Wonder AI**: WhatsApp-style chat with text, image, voice and video messages; text-to-image, image-to-image, text-to-video, image-to-video; Draw (SVG), Build Website (HTML), Write, Web search.
- **Browse + Watch panes**: Live Web Search (optional Brave API), Wikipedia, OpenAlex scholar, Internet Archive, DuckDuckGo, YouTube, plus a safe Read Page action that extracts public HTTPS pages for Wonder AI to analyse.
- **Studio** and **Movie Hub** (script → storyboard → clips → reel).
- **Story Worlds & Games**: four interactive, progress-saving engineering adventures with branching choices, knowledge points and AI review.
- **Open Technology Library**: 18 open-source AI, CAD, simulation, robotics, visualisation and game-development projects, plus a free/free-tier API directory.
- **Ubuntu Engineering Lab**: isolated Python virtual-environment setup, JupyterLab, engineering calculation examples and optional simulation libraries; desktop tools install locally, not on Vercel.
- **Channels & Content**: owner-approved study channels, LoveWorld TV and publications, Bible study resources, barAngel originals and official barAngel social profiles. Shared catalogue edits require authenticated Admin access.
- **barAngel University**: 40 modules across Engineer, Technologist and Technician tracks, three dedicated engineering study bots, lessons, SM-2 flashcards and AI faculty.
- **Agents**: built-in agents, custom agent builder, Council (several agents, one verdict), Bots.
- **Content governance**: owner-maintained approved-source catalogue, allowlisted search results for Wonder research and browser search, clear distinction between biblical perspective, engineering evidence, interpretation and frontier ideas. Public visitors can read the shared directory but cannot publish edits.
- **GitHub AI & APIs**: curated open-source AI repositories, public API directories, and live GitHub repository search through a cached, rate-limited public API endpoint.
- **Explore**: search, and a Scripture Lab (gematria, equal-skip letter search with shuffled control).
- **Money** (education and live public prices) and **Connect** (backend status, planned platforms).
- **Admin** (`admin.html`): image uploads into slots, feed editor, page JSON editor, API Manager (add, edit, on/off, reorder, test, usage), password change.

## Folder layout

```
index.html  style.css  app.js  chat.js  studio.js  university.js  agents.js  explore.js  hub.js  core.js  gen.js  config.js
admin.html  admin.js  manifest.json  service-worker.js
mobile/     Capacitor Android application, native bridge, offline asset audit and Android build scripts
desktop/    Electron desktop applications and Windows/Linux installer pipeline
data/       site.json, technology.json, universe.json, kingdom.json, feed.json, images.json
images/     barAngel images (uploads from Admin land here too)
icons/      app icons
app.py, apis.py, chat.py, image.py, video.py, search.py, prompts.py, auth.py, store.py
            Flask API modules live at the repository root; .env.example documents server secrets.
render.yaml (Render blueprint)
cloudflare/ (Workers AI + R2 object storage + D1 metadata service)
```



See [BARANGEL-INTELLIGENCE-ARCHITECTURE.md](BARANGEL-INTELLIGENCE-ARCHITECTURE.md) for the Wonder-owned personality, knowledge, agent and LLM orchestration roadmap. See [BARANGEL-INTELLIGENCE-ARCHITECTURE.md](BARANGEL-INTELLIGENCE-ARCHITECTURE.md) for the Wonder-owned personality, knowledge, agent and LLM orchestration roadmap; [docs/BARANGEL-CANON-AND-PROJECT-ATLAS.md](docs/BARANGEL-CANON-AND-PROJECT-ATLAS.md) for the canonical barAngel the King identity, SHAMAYIM universe, Kingdom, design language and project principles; and [docs/BARANGEL-RESOURCE-MAP.md](docs/BARANGEL-RESOURCE-MAP.md) for the repository resource inventory and integration status. See [docs/LEARN-WONDER-BUILDING-WITH-BARANGEL.md](docs/LEARN-WONDER-BUILDING-WITH-BARANGEL.md) for the practical programming, AI engineering, Android and engineering-lab learning path built around this codebase. Admin → Wonder Core exposes its status and custom agent editor; Admin → Pages exposes the canonical barAngel knowledge and project atlas.

## Deployment architecture

### Primary production deployment — Vercel

The primary production app is deployed from the `main` branch of `wandabarangel-max/barangel-wonder` to:

- https://barangel-wonder.vercel.app

The Vercel Python Function at `api/index.py` serves the existing Flask application through the `/api/*` rewrite in `vercel.json`. The frontend now selects its same-origin Vercel API when hosted on Vercel. The GitHub Pages mirror and Android app use the production Vercel API. Supabase provides authenticated cross-device data and storage. Cloudflare, Render and Hugging Face are not part of the active production backend chain.

Keep provider credentials in Vercel Environment Variables. The backend uses `GITHUB_TOKEN`, `GITHUB_REPO` and `GITHUB_BRANCH` for authenticated owner publishing; public GitHub repository search does not require a token. The app's `/api/health`, `/api/status` and `/api/github/repos` endpoints support connection checks. Never place API keys, tokens, passwords or service-role credentials in browser JavaScript, public JSON, commits or chat messages.

The Vercel Git integration must deploy the latest `main` commit before these routing changes are considered live. A successful GitHub Pages deployment does not itself update Vercel.

### Optional static mirror

GitHub Pages can host a static mirror of the frontend at:

https://wandabarangel-max.github.io/barangel-wonder/

The production Vercel deployment remains the primary app and API host.

### Optional external services

Additional backends or storage services are optional integrations only. Do not configure Cloudflare, Render or Hugging Face as mandatory dependencies just to make the Vercel app run. Any extra service must pass its own health check before it is added to the live provider chain.


## Android application

The Android target lives in mobile/ and uses Capacitor to package the same website frontend rather than maintaining a reduced mobile copy. It bundles the local app shell, data catalogues, Three.js for the interactive workshop, Supabase JavaScript SDK and native bridges for network status, external browser links and file sharing. The app can open and use previously bundled or locally saved material offline; hosted AI, cloud sync, web research, YouTube and other external websites require connectivity. See mobile/README.md for exact offline boundaries and the one-time Supabase redirect URL setting.

The GitHub Actions workflow .github/workflows/android-build.yml audits local assets and builds Android APK/AAB artifacts. The existing Electron desktop app and .github/workflows/desktop-installers.yml continue to build Windows and Linux installers independently.

## Local Ubuntu engineering environment

The repository includes an isolated local engineering environment. It does not install development libraries into Vercel's serverless runtime or alter Ubuntu's system Python.

From the repository root:

```bash
bash scripts/setup-ubuntu-lab.sh
source .venv/bin/activate
jupyter lab
```

Optional simulation libraries:

```bash
bash scripts/setup-ubuntu-lab.sh --simulation
```

Optional desktop CAD and visualisation applications (large downloads):

```bash
bash scripts/install-ubuntu-desktop-tools.sh
```

The optional local Python environment uses NumPy, SciPy, SymPy, pandas, Matplotlib, Pint, python-control, JupyterLab and ipywidgets. Simulation extras include PyBullet, MuJoCo and meshio. Desktop applications are installed separately through Ubuntu packages. Check hardware, disk space, package availability and each project's licence before installing large models or simulators.

## Open-source engineering and AI projects

The Workshops and University learning areas include a catalogue of open-source projects for AI workflows, local models, CAD, computational fluid dynamics, robotics, multi-domain simulation, 3D visualisation and game development. The catalogue links to upstream repositories rather than copying their source code into Wonder. Before integrating or redistributing any component, verify its current licence, dependencies, security notices and attribution requirements.

CADCraft and FieldCraft are surfaced as research searches until their exact project identities and official repositories are confirmed.

## Free and free-tier APIs

The Workshops and University areas include a curated API directory. Free quotas, model access, regional availability, account requirements and data-use terms can change. A directory entry is not a promise of unlimited free service. Provider credentials belong in server-side environment settings and must never be exposed in the public frontend.

Vercel AI Gateway currently documents a limited monthly free credit for eligible models; check its live pricing and model availability before relying on it. Other providers may offer changing free tiers or trial access. Review the official provider terms before connecting them.

## barAngel Knowledge Pack and three-tier study faculty

Wonder AI loads `data/barangel_knowledge.json` into its system context. The curated pack contains the barAngel identity and mission, SHAMAYIM and Universe canon, Kingdom pillars, technology domains and project-status labels, the engineering development method, University learning standards, and the three Engineer / Technologist / Technician learning tiers. It is owner-provided project context, not an external factual source. Concepts such as SHAMAYIM R1 and BAIE-001 are labelled as concepts or research directions rather than completed inventions.

The Virtual University includes three specialist engineering study bots. Engineer Tutor focuses on theory, mathematics, modelling, design and validation; Technologist Tutor focuses on applied systems, integration, manufacturing and optimisation; Technician Tutor focuses on components, inspection, maintenance, repair and fault diagnosis. University lessons open in the dedicated research workspace when available.

Admin → Images supports selecting multiple images or a folder, compressing and uploading them one at a time with visible progress and per-file results. Each upload receives a filename-derived slot that can be assigned to a page or card in the content editor.

## Shared barAngel Intelligence Core

Ordinary Wonder AI text chat now retrieves a compact context from the same Learning Network profile used by the specialist bots. This context can include saved bot notes and saved resource links, so research gathered in Explore can inform later chat and study sessions.

Chat does **not** silently store every conversation. To save a useful exchange, explicitly say **"Remember this"**, **"Remember that"**, or **"Save this to my barAngel memory"**. The app then stores the prompt and response as a note under the Wonder AI memory profile. Later chat requests can retrieve recent notes. The streaming and non-streaming chat paths both support this flow.

The browser profile identifier is a random device-local UUID, not a login credential. It is a convenience key for the current single-user prototype, not secure account authentication. Do not store passwords, API keys, financial details or other sensitive information in bot memory. A production multi-user release needs authenticated account-bound ownership and access controls before treating saved memory as private.

## barAngel Learning Network: persistent study bots and resource memory

The Explore screen includes ten curated study channels spanning mechanical engineering, automotive systems, fabrication, thermodynamics and fluid mechanics, robotics, AI/Python, energy, African innovation, water technology and Christian/Biblical studies. The Resource Scout can collect public YouTube search results and Wikimedia Commons image references into the Learning Library and Learning Network feed. Videos open in YouTube's player; the library saves their links and metadata, not ripped video files. Image results save their source links, thumbnails and available license metadata, not a copy of every original image.

The backend now provides a persistent learning service:
- `GET /api/learning/library?owner=<local-profile-id>` — retrieve saved resources and bot memory.
- `POST /api/learning/library` — save a resource record.
- `DELETE /api/learning/library/<library-id>?owner=<local-profile-id>` — remove a saved resource.
- `GET /api/learning/memory?owner=<local-profile-id>&bot=<bot-id>` — recall saved bot notes.
- `POST /api/learning/bot` — search public sources, retrieve the bot's earlier notes, run a specialist AI task, save discovered resources, and store a concise memory note.

The bot council includes Resource Scout, Study Tutor, Source Analyst, barAngel Innovation Scout and Bible Researcher. The bots use the configured external AI providers; they are specialist workflows, not five independently trained foundation models. Their learning algorithm is retrieval-based: save curated resources and durable notes, recall relevant notes on later tasks, and update notes after new research. It does not change the model's neural-network weights or learn autonomously in the background.

**Persistence requirement:** resource records and bot notes are stored in `runtime/learning.sqlite3`. On Render or Hugging Face, attach a persistent disk/volume and set `LEARNING_DB_PATH` to a file inside that mounted volume (for example `/var/data/learning.sqlite3`), and ensure the service user can write to it. Without persistent storage, the browser copy remains on that device, but server-side memory can be lost when an ephemeral container is replaced. The generated local profile ID is a device-level identifier, not an authenticated account; do not treat this endpoint as private multi-user account storage until account authentication and access controls are added.

**Bible and copyright:** Bible Researcher can discover and compare public Bible resources and study references. It does not copy an entire copyrighted translation into the app. Prefer public-domain texts or sources whose terms permit the intended use; distinguish the biblical text from interpretation and historical claims.

## Step 4 - Admin

Open `https://wandabarangel-max.github.io/barangel-wonder/admin.html`.
- Username: `barAngel`. Password: the one you chose (it is stored only as a hash).
- **Images**: upload a photo to any slot (e.g. `hero-tech`, `afro-supercar`). It appears in the app.
- **Feed / Pages**: add posts, or edit the site text as JSON, then Save.
- **API Manager**: each type (chat, image, video, stt) tries its providers top to bottom, skipping any that are off or have no key. Use **Test** to check a provider and its model name. Model names change over time, so edit them here if one fails. Add more free APIs with **+ Add API**.
- **Settings**: change the password.

## AI provider integrations

Cloudflare resources in `cloudflare/README.md` are optional experiments only; Vercel remains the primary backend and does not depend on Cloudflare. See [`FREE-AI-PROVIDERS.md`](FREE-AI-PROVIDERS.md) for the provider catalogue and [`PROVIDER-KEY-SETUP.md`](PROVIDER-KEY-SETUP.md) for official key pages, secure setup, and the new Admin bulk-import format. Movie Hub can build a multi-scene storyboard and reel; individual AI video clips may require trial credits or paid balance. OpenRouter chat now uses its dynamic `openrouter/free` router, so model availability can change without a code edit.

## Honest limits

- Dark web, WhatsApp, Telegram, Gmail, TikTok, brokers, and online GPU are shown as **Planned**. Each needs an official API approval or a paid account.
- YouTube videos play in the app. Downloading YouTube videos is not included (it breaks YouTube's terms). Internet Archive results have direct downloads.
- Money is education only. The app does not place trades or guarantee returns.
- Bible-cosmology and frontier ideas are labelled as such in Research and Faith modes. Mainstream evidence is shown alongside them.
- Free AI engines have daily limits. Some optional providers are trial-credit or paid services, not permanently free. When one fails, the next one in the API Manager is used.

## Local test

```bash
pip install -r requirements.txt && python app.py                     # API on :8000
# In a second terminal, from the repository root:
python3 -m http.server 8080                                           # open http://localhost:8080
```
Then set the backend to `http://localhost:8000` in More → Connect.
