# Wonder AI — Master architecture and recovery contract

**Baseline:** `main` at `b6c3f2b071440be7bba7eb8e8b362771ba0ba166` (22 December 2026).  
**Recovery branch:** `recovery/master-architecture-page-audit-2026-12-22`.  
**Rule:** repair the existing application in place; do not replace working modules with a parallel mock-up.

## Product hierarchy

Wonder AI by barAngel is one connected learning, knowledge, media, creation and engineering platform. Public presentation leads with engineering, STEM, practical builds, study resources and compelling visual media. Bible/LoveWorld resources remain foundational and available, but are not the default hero or first public section.

## Runtime architecture

```mermaid
flowchart TB
  U[Visitor / Learner / Founder] --> X[Responsive Experience + Router]
  X --> P[Home & Command Centre]
  X --> T[Technology & Engineering Centre]
  X --> V[Virtual University]
  X --> M[Media Hub / Wonder TV / Channels]
  X --> L[Library & Research]
  X --> C[Studio / Creation]
  X --> W[Kingdom / Worlds]
  X --> A[Wonder AI / Agent Workspace]
  X --> E[Explore / Enterprise / Account / Contact]

  P --> S[Shared Application Services]
  T --> S
  V --> S
  M --> S
  L --> S
  C --> S
  W --> S
  A --> S
  E --> S

  S --> R[Route Registry + Page Contracts]
  S --> I[Image Catalogue + Resolver + Fallback]
  S --> Q[Search / Discovery / Content Catalogue]
  S --> VP[Unified Player + Provider Adapters]
  S --> ID[Identity / Permissions / User Progress]
  S --> OFF[Offline Cache / PWA]
  S --> OBS[Errors / Analytics / Audit]

  S --> D[Domain Engines]
  D --> ENG[Engineering + Invention Lifecycle]
  D --> UNI[Courses + Lessons + Tutors + Assessments]
  D --> MED[Videos + Live Channels + Documentaries]
  D --> RES[Research + Sources + Citations]
  D --> SIM[3D Workshops + CAD + Physics + Python]
  D --> AG[Research / Course / Media / Admin Agents]

  D --> DATA[Supabase: Auth + PostgreSQL + Storage]
  D --> G[GitHub: Source + Version History]
  D --> H[Vercel: Web + API Deployment]
  D --> EXT[Free/Open Media + Model + Tool Providers]

  DATA --> QA[Trust, Quality & Release Gates]
  G --> QA
  H --> QA
  EXT --> QA
  QA --> TEST[Mobile/Desktop Route, Image, Action, Playback & API Tests]
```

## Shared contracts

1. **Navigation:** one canonical route registry; every visible tile, button, breadcrumb and back action resolves to a registered route or an explicit external destination.
2. **Images:** every image uses a canonical slot or verified HTTPS source, descriptive alt text, aspect ratio, loading strategy, visible fallback and source/licence metadata when externally sourced. No image may silently remove its card or collapse the layout.
3. **Content:** pages load local bundled defaults first, then optional remote updates. Empty remote responses never erase useful local content. No fabricated course, channel, video, source or project status.
4. **Playback:** one player adapter handles supported providers. A Play action plays the selected item; it must not open a channel information page instead. When embedding is blocked, show a clear open-at-publisher action.
5. **Agents:** specialist agents share the same project/course/resource context and source catalogue. Publishing, account changes and external actions require owner approval and audit history.
6. **Offline:** cached shell, course data and viewed images remain available offline; network-dependent AI, search, live streams and cloud sync show honest connectivity state.
7. **Security:** secrets stay server-side; public catalogues never contain API keys, passwords or service-role credentials.

## Page-by-page implementation order

| Order | Page / system | Required visible experience | Acceptance gate |
|---|---|---|---|
| 0 | Shared shell | responsive navigation, route registry, image resolver, player, errors | no dead routes, no blank view |
| 1 | Home / command centre | visual hero, image-led destinations, featured engineering, status | every tile navigates; hero has fallback |
| 2 | Technology | image-led divisions, detail pages, projects, research, specialist bots | every division has image + working actions |
| 3 | Engineering Centre | Python, mechanical, fluid, thermal, electrical, materials, manufacturing, CAD/3D | simulations calculate; tool links open |
| 4 | Workshops / Inventor Lab / 3D | guided builds, CAD, physics, machine simulations, saved projects | interactive controls and save/reopen verified |
| 5 | Virtual University | tracks, course catalogue, lessons, tutors, assessments, course media | every course opens complete learning workspace |
| 6 | Media Hub / Wonder TV / Channels | video-first discovery, channel cards, multi-source playback | Play plays chosen content; provider fallback honest |
| 7 | Library / Research | books, documents, citations, image gallery, source metadata | links and citations resolve |
| 8 | Wonder AI / Agents | chat, browser, research, course and admin agents | backend status reflects actual calls |
| 9 | Studio / Creation | image, diagram, video, project and asset workflows | generated output is retained and viewable |
| 10 | Kingdom / Worlds | districts, maps, LIVE / CREATION / CINEMATIC | navigation and interaction are explicit |
| 11 | Explore / Enterprise | curated discovery, calculators, tools | searches and calculations return usable results |
| 12 | Account / Contact / Admin | OTP, profile, preferences, owner publishing | auth and permissions verified |

## Recovery defects confirmed from source inspection

- `core.js` had a small hard-coded `BW.images` map while `data/images.json` contains the canonical Technology and brand image slots. `BW.slot()` did not consult that JSON catalogue. As a result, slots such as `tech-mechanical` resolved to guessed filenames instead of their catalogue mappings.
- Technology detail images used a separate raw `<img>` with `onerror="this.remove()"`, so a failed image vanished rather than receiving the shared branded fallback.
- These two defects have been repaired on this branch: the shared resolver now mirrors the canonical catalogue, and Technology detail views use `BW.img()`.

## Release gates — no percentage inflation

A page is **implemented** only when its content is present, its primary actions work, its images resolve or show a fallback, and it is connected to its declared data/services. A page is **verified** only after browser tests at mobile and desktop widths, with console/network errors inspected. A deployment being READY is not a functional test.

- Gate A: static syntax and JSON validation.
- Gate B: every internal route loads and has non-empty meaningful content.
- Gate C: every button/link has a tested outcome.
- Gate D: all image slots resolve or show the branded fallback.
- Gate E: video playback and external provider fallback tested.
- Gate F: AI/API/Supabase connectivity tested with real health/generation calls.
- Gate G: offline cache, install flow and update behavior tested.
- Gate H: Vercel preview deployed and smoke-tested before any production promotion.

## Non-regression policy

- Never delete or replace a working feature merely to simplify a page.
- Make small, reviewable commits on this recovery branch.
- Compare each change against the current production baseline and prior improvements.
- Preserve the Android wrapper until the website release passes; rebuild Android only from the verified website release.
- Record every defect, fix, test result and remaining limitation in this document or its linked audit log.


## Parent-prompt constraints recovered from the project history

These requirements take precedence over convenience refactors:

- Preserve every existing working implementation. Repair and enhance page-by-page; do not replace the app with a simplified parallel shell.
- The complete experience has 20 named spaces: Home, Wonder AI, Intelligence Workspace, Workshops & Labs, Media Hub, Story Worlds, Library, Channels, Creation Studio, Movie Hub, University, Explore, AI Agents, SHAMAYIM Universe, Technology, Kingdom, Live Feed, Money, Connect and Contact. Some route names in the current implementation differ; map them explicitly rather than dropping a destination.
- Wonder AI is intended as a long-term multipurpose, multimodal, research-and-engineering intelligence platform with specialist sub-agents, orchestration, memory, provider failover, web/media/library connectivity, learning, creation and practical work. Do not represent unfinished capabilities as already operational.
- Research must accommodate Bible-informed, African, ancient-history, alternative-paradigm and non-mainstream inquiry. Keep claims, source quality, interpretation, hypotheses and experimentally validated results clearly distinguished; do not suppress a subject merely because it is unconventional.
- Keep engineering and practical learning prominent: workshops, 3D labs, virtual environments, CAD, simulations, hands-on builds and guided projects must be real destinations, not decorative labels.
- Media must support more than one source/provider. A Play control must play the selected video when permitted; where a provider blocks embedding, explain and provide the publisher link instead of opening an unrelated channel information page.
- Android is a priority, but maintain the website and the intended Windows/Linux desktop pathways. Preserve online/offline use without breaking external websites, YouTube, browser workspaces, 3D labs or shared Supabase connectivity.
- Vercel + GitHub are the primary web deployment path; Supabase is the shared account/database/storage service. The website must remain useful without Cloudflare. Do not make Cloudflare a required dependency.
- Keep free/open-source options as the default where practical. External provider limits and costs must be disclosed rather than hidden.
- Do not blindly merge PR #135 or its ZIP catalogues. Review changes against the active architecture and working implementation first. Preserve the local-content-first and empty-backend protection work associated with PR #136.
- Do not remove any previously working improvement during repair. Every change must have a small scope, a recorded reason, and a non-regression check.

## Complete navigation inventory to map against the current routes

| Parent-prompt destination | Canonical route | Route owner / registration |
|---|---|---|
| Home | `home` | `app.js` |
| Wonder AI | `wonder` | `chat.js` |
| Intelligence Workspace | `workspace` | `workspace.js` |
| Workshops & Labs | `workshops` | `barangel-operational-pages.js` |
| Media Hub | `mediahub` | `barangel-media-network.js` |
| Story Worlds | `worlds` | `barangel-worlds.js` |
| Library | `library` | `barangel-library.js` |
| Channels | `channels` | `barangel-media-network.js` (dedicated route; shares approved catalogue and source actions) |
| Creation Studio | `studio` | `studio.js` |
| Movie Hub | `movie` | `studio.js` |
| University | `university` | `university.js` |
| Explore | `explore` | `explore.js` |
| AI Agents | `agents` | `agents.js` |
| SHAMAYIM Universe | `universe` | `app.js` |
| Technology | `technology` | `app.js` |
| Kingdom | `kingdom` | `app.js` |
| Live Feed | `feed` | `app.js` |
| Money | `money` | `barangel-operational-pages.js` |
| Connect | `connect` | `hub.js` |
| Contact | `contact` | `contact.js` |

Static source audit confirms a registered page handler for all 20 canonical routes. This is a registration check, not yet a browser-level navigation test.

Any additional routes such as `account` remain valid extensions and must not displace the 20 parent-prompt destinations.


## Workshops composition audit

The current script order registers the operational Workshops page before the interactive-labs module. The later module owns the final route, so the operational route is not the active page. The recovery branch now keeps the interactive workshop renderer and adds a guided project pathway shelf from the canonical project-course catalogue. This is a deliberate composition rather than a route replacement: the 3D scene, mechanics/electrical/Python labs and browser-tool links remain in place, while staged project briefs are available alongside them. Browser-level verification is still pending.


## Visual assets and private user image ownership

The University and guided Workshops project cards use a shared image resolution order: (1) private user-imported Image Vault assets whose title/tags match the subject, (2) locally cached open-web results, (3) the existing Wonder media image connector, (4) Wikimedia Commons and (5) Openverse. If no remote image is available, the locally generated barAngel visual remains in place. Reused open-web images retain source and licence metadata with a visible credit link. No third-party image is silently represented as barAngel-owned artwork.

The Library includes a private Image Vault importer backed by the existing Supabase `wonder-files` private bucket. Images are uploaded under the authenticated user's folder and served with expiring signed URLs. This preserves user ownership and avoids making personal images public. To import an image from ChatGPT Library, the user saves it to their device and uploads it through the Image Vault; the website cannot directly read private ChatGPT Library files. The imported image can then be reused on matching University and project cards. The existing local image fallback remains available offline.
