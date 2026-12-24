# Wonder AI by barAngel — Preservation-First Release Contract

This document is the release contract for consolidating Wonder AI. It is derived from the user's master vision, repeated corrections, and previously working product areas. It is a preservation and quality gate, not permission to replace the product with a smaller redesign.

## Release principles
1. Preserve previously working features, content, accounts, data, routes, assets, and visual identity unless the owner explicitly approves removal.
2. Treat the latest production deployment and known-good historical commits as recovery references. Never assume the newest branch is the best release.
3. Implement features in the correct existing product area; do not create duplicate pages or competing versions of the same tool.
4. No dead controls, fake connected badges, empty placeholder pages, decorative-only buttons, or links that do not perform their advertised action.
5. Do not silently discard user data, course progress, saved media, channel catalogues, API settings, or provider connections.
6. Keep secrets server-side and preserve authenticated owner-only publishing and integration configuration.
7. Test the complete app after each related change, including the Android/PWA shell and offline cache.

## Canonical product map
- Wonder AI Intelligence: full-screen conversational assistant, streaming, readable history, attachments, voice, research, specialist agents and reliable model/provider routing.
- Wonder Studio and Movie Hub: image generation/editing, reference-aware correction, video generation, storyboard/clip workflows, clear provider status and useful failure reporting.
- barAngel University: Engineer, Technologist and Technician tracks; degree-level and beyond research; ordered lessons, practical video courses, books, diagrams, worked examples, projects, assessments, specialist tutors and persistent progress.
- Engineering and Invention: workshops and labs for mechanical/electrical engineering, automotive, machining, welding/fabrication, manufacturing, CAD/CAM/CAE, mechatronics, robotics, energy, batteries, EVs, water, agriculture, electronics, Python and AI.
- Channels & Content: approved YouTube channels, barAngel's own YouTube/Instagram/TikTok profiles, LoveWorld, Rhapsody of Realities, Bible study, documentaries, tutorials, self-tutors and public educational resources. Preserve the canonical catalogue and working inline player.
- Research Workspace, Library, Browser, Explore, Agents, Council, Bots, GitHub/API library and Ubuntu Engineering Lab.
- SHAMAYIM, barAngel Technology, Universe, Kingdom, Story Worlds and the LIVE / CREATION / CINEMATIC modes.
- Admin and Integrations: owner-only content publishing, page/feed/catalogue editing, API management, encrypted Metricool/Gmail configuration and service diagnostics.
- Installable Android PWA and desktop app; preserve the Capacitor Android and Electron projects and their independent build workflows.

## Social and media preservation contract
The approved catalogue data/barangel_channels.json is canonical public channel data. These first-party profiles must remain approved and reachable:
- YouTube: https://www.youtube.com/channel/UCw4Z3WORwen6IkGXq_Xv8aw
- Instagram: https://www.instagram.com/bar_angel_fire/
- TikTok: https://www.tiktok.com/@barangel.7

Do not confuse three different capabilities:
- Public profile/channel viewing in Channels & Content.
- Metricool backend integration for account/profile checks, Instagram analytics, TikTok analytics and scheduled posts. This requires encrypted owner-configured credentials.
- Direct platform developer APIs, which may require separate approvals and are not implied by the existence of a public profile or Metricool account.

Never display a connected/working status unless the relevant live check succeeds. Equally, do not label an implemented backend integration as wholly planned; distinguish implemented capability from whether credentials are configured.

## Architecture and hosting boundaries
- Vercel is the primary production website and API host.
- Supabase is used for authenticated cross-device data and storage.
- GitHub is the source repository and release history.
- Cloudflare, Render and Hugging Face are optional or separately tested services; do not make them mandatory dependencies without an explicit architecture decision.
- The Android app uses the same website frontend through Capacitor; desktop packaging remains separate.
- Never expose provider secrets, admin credentials, OAuth refresh tokens or service-role keys in browser code, public JSON, logs or commits.

## Mandatory regression gates
### Navigation and interaction
- Every visible navigation destination has a real page and registered route.
- Every visible button, tab, menu item, form, card action and back action has a working handler.
- Header scroll behavior must not hide primary navigation or workspace controls.
- Chat remains full-screen and readable on mobile, with composer, attachment, send, history and return navigation intact.

### Media and channels
- All approved first-party social profiles remain in the catalogue.
- Existing approved channels, LoveWorld sources and educational channels are not deleted during course expansion.
- Search, thumbnail fallback, inline playback, fullscreen, HLS, Vimeo, Dailymotion, PeerTube and external-site fallback remain functional where supported.
- Video failures are reported clearly; a failed image/provider request must not masquerade as successful playback or generation.

### University and learning
- All curriculum tracks, course IDs, lesson routes, video resources, books, practical labs, tutors, assessments and progress persistence remain available.
- Course title matching, track selection, lesson completion and resource discovery must be regression-tested.
- No video/resource expansion may replace or erase earlier working material.

### AI and integrations
- Chat, image, video, voice, search and agent workflows must expose truthful provider readiness and useful error states.
- Reference-image correction must preserve the current prompt and workflow selection.
- Metricool and Gmail routes must remain owner-authenticated; integration secrets remain encrypted and server-side.
- Offline cache must include the assets and catalogues required by the current shell, with cache version updated when assets change.

### Release process
- Work on a feature branch from a recorded production baseline.
- Review changed files and diffs for accidental deletion or replacement.
- Run Python unit/smoke tests, Python compilation, JavaScript syntax checks, Cloudflare worker tests, route/asset tests and Android asset/build checks where applicable.
- Test critical user journeys on the deployed preview, not just source-level assertions.
- Merge/deploy only after checks pass. Keep the previous production deployment available for rollback.

## Current repair priorities
1. Reconcile Channels & Content with the existing first-party profile catalogue and Metricool integration; remove misleading status labels.
2. Fix verified course matching, progress, thumbnail and reference-image state defects from existing review findings.
3. Audit all route/button bindings and player/provider error handling.
4. Verify Vercel/Supabase production configuration and keep Cloudflare/Render optional.
5. Execute end-to-end smoke tests for desktop, Android/mobile and offline behavior.