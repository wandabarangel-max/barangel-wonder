# Wonder AI Android product contract

## Product identity

The Android application is the primary barAngel Wonder AI experience, not a reduced companion page. It must preserve the existing website's working capabilities while adding native Android advantages. The website remains a supported access point and must not be broken by app-only changes.

## Required product spaces

The app's navigation and search must expose these connected spaces as one environment:

- Wonder AI: general assistant, specialist tutors, study modes, chat history, research and creation.
- barAngel University: structured engineering-first curriculum, STEM and AI courses, lessons, worked examples, visual explanations, assessments, revision, projects and tutor network.
- Shamayim: faith-centred learning and creation space, Bible study and the user's Shamayim identity and architecture.
- barAngel Universe: interactive worlds, creation, games, simulations and exploration.
- barAngel Technology: engineering centre, inventor laboratory, practical workshops, CAD/3D, technical research and prototypes.
- Learning Library: books, references, saved resources, notes, documents and offline reading.
- Media Hub: searchable learning videos, channels, demonstrations, documentaries and embedded playback.
- Creation Studio: image/video/design tools and project assets.
- Research Workspace and agent network: source discovery, evidence comparison, project planning and specialist workflows.
- Device Laboratory: Android health, diagnostics, storage, backups, ADB/recovery guidance and optional permissioned root repair.
- Account, sync, settings, privacy and device diagnostics.

Existing view IDs, routes, content stores, backend integrations and user data are compatibility surfaces. Do not rename or remove them as part of the app conversion.

## App-first improvements

1. Local app shell and native navigation must launch without a network connection.
2. Native connectivity state must be visible and accurate.
3. Saved lessons, notes, chat history, projects and downloaded resources should remain accessible offline where the underlying module supports local storage.
4. Local model management must be optional and storage-aware; cloud AI remains available online.
5. Native downloads, exports and sharing should use Android file/share interfaces.
6. Video resources should open in the embedded player when supported, not merely open a channel information page.
7. Search should span courses, videos, library resources, research and projects, with clear source and playback/open actions.
8. An app command centre should provide a single search and launch surface across all spaces, without duplicating or replacing their existing implementations.
9. The AI Engine & Agent Hub must preserve existing website AI modes and media-generation routes, while adding secure provider/API management, local model management, agent creation and controlled tool integrations. See `docs/WONDER-AI-ENGINE-AND-AGENT-HUB.md`.
10. API keys must never be bundled in the app or website source; use server-managed secrets or Android Keystore-backed storage for user-owned keys.
11. The barAngel model programme must support licensed data curation, provenance, evaluation, fine-tuning on suitable hardware and tested quantised mobile releases.
12. Android back, keyboard, screen size, accessibility and safe-area behaviour must be tested on a physical device.
13. Device Laboratory root functions are optional and must follow the safeguards in docs/WONDER-ANDROID-DEVICE-REPAIR-AND-ROOT-LAB.md. No hidden rooting, exploit-based privilege escalation or arbitrary web-to-root shell execution.
14. App-only enhancements must not leak into or regress the website experience.

## Release gates

- Build and install a signed, correctly branded APK.
- Confirm every required navigation destination renders.
- Confirm chat, study modes, course lessons, media playback, library, workshop, simulations, creation tools and account flows.
- Confirm offline launch and access to previously saved content.
- Confirm online resource discovery and cloud services when connected.
- Confirm no broken links, blank views, missing icons or face/asset glitches.
- Compare the Android app against the website feature-by-feature; mark each feature as pass, partial, blocked or not yet tested.
- Confirm standard device diagnostics work without root; test root-only functions only on a dedicated, authorised rooted test device.
- Never claim full parity or a successful physical install based only on source inspection or CI.

## Delivery principle

Keep the current website as the shared content and service foundation, then progressively move high-value experiences into native Android components where that improves reliability, offline access, performance or usability. Do not perform a destructive rewrite.
