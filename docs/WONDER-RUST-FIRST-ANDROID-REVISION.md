# Wonder AI — Rust-First Full Android App Revision

Status: implementation direction approved for development; not a claim of completion.
Scope: Android application only. The production website is not to be edited or deployed by this work.

## Product definition

Wonder AI is the complete application and the central home. Its spaces are connected destinations inside one app, not separate apps or disconnected prototypes:

1. Wonder AI intelligence, chat, research and agents
2. barAngel Virtual University
3. Technology and Invention Centre
4. Workshops, practical crafts and engineering laboratories
5. AI Research Laboratory
6. Research Centre
7. barAngel Kingdom
8. Cinematic Universe
9. Digital Universe
10. Media and Creation Studio
11. Knowledge and Media Library
12. SHAMAYIM

The five barAngel pillars, LIVE / CREATION / CINEMATIC modes, the invention lifecycle and the complete multidisciplinary curriculum remain product-level requirements. Mechanical Engineering is important, but the University must not be reduced to Mechanical Engineering.

## Architecture correction: Rust is the application engine

The previous 2.1 MB APK is a native Android proof-of-build: a Kotlin Views navigation shell with a Rust JNI library. It is not the full app, and its placeholder destinations must not be described as completed features.

The revised architecture is Rust-first:

- **Rust application layer:** owns application state, navigation model, domain services, content catalogue, offline search, learning progress, project data, calculations, capability policy, model registry, provider routing, permissions policy, media metadata and persistence interfaces.
- **Rust UI layer:** deliver the actual app interface from Rust using a Rust-native UI framework after a small Android integration spike validates rendering, accessibility, text input, media playback and Android packaging. Do not keep the present Kotlin Views screen as the long-term application UI.
- **Kotlin/Android adapter:** a deliberately thin platform boundary for Android activity lifecycle, system file picker, permissions, notifications, share sheet, audio/video surfaces and OS integrations that require Android APIs. It must not become a second application/business-logic layer.
- **JNI boundary:** small, versioned calls between the Android host and Rust. Prefer a stable command/event interface over many ad-hoc JNI functions.
- **Local persistence:** SQLite with migrations for user profiles, notes, lesson progress, project work, downloaded-pack registry, media metadata and search index. Files and large media stay in app-private storage rather than being placed in SQLite.
- **Online services:** provider adapters for existing Wonder AI endpoints and user-added API providers. Keys are stored using Android Keystore-backed secure storage; never hard-code secrets in the APK or repository.

## Canonical data and media strategy

The first Rust content registry now embeds the current canonical JSON libraries at compile time:

- `data/barangel_knowledge.json`
- `data/university_curriculum.json`
- `data/barangel_project_courses.json`

These are real source datasets, not invented sample records. The registry also defines the 12 connected app spaces and basic offline search. This is the first data-bearing Rust layer; it does not yet mean every course has complete lesson media or that all website assets have been imported.

Next content stages:

1. Inventory existing repository images, diagrams, course data, videos, audio and documents; preserve source attribution and licence information.
2. Create versioned content-pack manifests with stable IDs, file sizes, SHA-256 checksums, media type, language, source, licence, dependencies and minimum app version.
3. Bundle the core knowledge and a useful starter set of compressed images/diagrams with the APK.
4. Download larger course packs, video collections, audio, 3D assets and optional offline model weights on demand, with pause/resume, storage checks, checksum validation, delete/re-download and Wi-Fi-only controls.
5. Provide an import flow for the user's own images, videos, PDFs, CAD files and other documents. Imported media is private by default and can be attached to lessons, projects and the creation studio.
6. Index content locally so the library remains searchable offline.

Media must be genuinely playable or viewable, not just decorative thumbnails or dead links. Never bundle or download media without respecting its licence and source conditions. ChatGPT Library assets cannot be silently read by an independent Android app; the user must explicitly export/share or select them.

## Honest APK size and device policy

Android has no 50 MB minimum installation size. A tiny APK is not proof of a complete product. Conversely, padding an APK to pass an arbitrary size threshold is not engineering.

The release target is a useful, content-bearing app. The APK/AAB will grow as actual Rust UI code, fonts, icons, diagrams, images, bundled learning data, media codecs and native libraries are included. The initial distribution should contain the app, core offline knowledge and a representative visual starter library. Larger video libraries and local AI models should be optional packs.

For a 4 GB RAM Android phone:
- Keep the base application responsive and avoid loading all media into memory.
- Stream video/audio and generate image thumbnails.
- Download content packs only after free-space checks.
- Treat on-device model sizes as a separate decision from APK size; show RAM/storage estimates and allow the user to choose compatible models.
- Preserve online AI access and offline knowledge even when no local model is installed.

## Implementation milestones and acceptance tests

### R1 — Rust application foundation
- Rust owns the 12-space registry and the application state/navigation contract.
- Embed and search the three canonical JSON libraries.
- Add typed content-pack manifest and validation.
- Add automated tests for all destinations, data presence, search, invalid manifests and offline behaviour.

### R2 — Real Rust-driven Android interface
- Replace the Kotlin placeholder list with the Rust-driven UI.
- Implement the visual home, cards, persistent navigation, search, library and destination routing.
- Use the sapphire / gold / ivory Afro-futurist SHAMAYIM design direction; keep text readable and controls touch-friendly.
- Every visible destination must open a functional first screen, not an empty placeholder.

### R3 — Data, media and personal library
- Import real existing course and knowledge content.
- Add bundled visual starter assets and the user-controlled media import/gallery.
- Add offline database, search, bookmarks, notes and learning progress.
- Test image, audio, video and document viewing on-device.

### R4 — Working product spaces
- University lessons, tutors, projects and assessments.
- Engineering calculators, design notebooks, CAD/3D and simulation integrations.
- Practical craft/workshop lessons, safety material and project records.
- AI research lab, model manager, agent builder and provider/API settings.
- Kingdom, Cinematic and Digital Universe connected to shared projects and media.

### R5 — Release validation
- CI builds Rust and Android packages for supported ABIs.
- Unit, integration and packaging tests pass.
- Install and test on Android 12 / Infinix X6515 class hardware.
- Verify offline launch, navigation, search, import, playback, storage behaviour and crash-free basic use.
- Report APK/AAB size, included content, excluded optional packs, test results and known limitations.
- Do not call it complete or release-ready until these acceptance checks pass.

## Immediate next engineering work

1. Expand the Rust content layer into typed catalogue, pack manifest, search and persistence modules.
2. Prototype and validate the Rust UI framework on Android before committing to a UI stack.
3. Replace the Kotlin placeholder home only after the Rust UI spike builds and runs.
4. Build a real asset inventory and produce a measured starter media pack.
5. Run CI and inspect the resulting APK contents and size.

## Code learning notes

- `include_str!(...)` is a Rust compile-time macro: it reads a text file during compilation and embeds that text in the app binary.
- `pub mod content;` exposes the content module to the rest of the Rust crate.
- `struct` defines a data record; `enum` defines a closed set of choices such as resource types.
- `search_embedded()` currently performs a simple case-insensitive search over embedded JSON. It is a working first step, not a replacement for the planned SQLite full-text index.
- The Android Kotlin adapter remains necessary for OS-specific integration, but it must not own the app's main logic or content model.
