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
