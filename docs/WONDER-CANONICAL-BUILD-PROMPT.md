# WONDER AI BY barAngel — Canonical Build Prompt & Continuity Contract

**Revision:** 2026-12-24  
**Purpose:** Preserve the complete product direction across future conversations, code sessions, website work and Android builds. This document consolidates the project decisions and non-regression requirements; it is not a replacement for the full source conversations, canon archive or current implementation.

## 1. Product identity and purpose

Build **Wonder AI by barAngel** as one connected intelligence, learning, engineering, research, media, creation and digital-world environment.

- **barAngel** is the originating vision and identity.
- **SHAMAYIM** is the God-centred foundation: faith, wisdom, excellence, stewardship and creative purpose.
- **Wonder AI** is the central application and intelligence workspace.
- The five connected pillars remain: barAngel Technology, barAngel Kingdom, barAngel Cinematic Universe, barAngel Virtual University and barAngel Digital Universe.
- The experience modes remain LIVE, CREATION and CINEMATIC.
- Keep the full product scope inside one integrated experience. University, engineering, workshops, AI Lab, research, Kingdom, cinematic worlds, digital tools, media and library are connected spaces—not unrelated mini-apps.

## 2. Non-regression rules

1. Never remove or silently replace a working feature, route, data source, design improvement, media area, AI route or user workflow.
2. Prefer additive, isolated modules, feature flags and versioned data. Preserve existing IDs, entry points and contracts.
3. Do not rewrite the application shell or main navigation just to add a feature.
4. Before editing a shared file, inspect its current content and callers; make the smallest safe change.
5. Check all pages, buttons, navigation, forms, tabs, search, media and external links affected by a change.
6. Do not claim a feature is working because a file exists. Build it, test it and state the exact test evidence.
7. Keep native Android changes isolated from the website. Website changes are additive and must preserve existing routes and visual behaviour.
8. Keep PR #168 open until the owner explicitly approves merging. Never merge on the owner's behalf.

## 3. Public website experience

- The public experience should lead with engineering, practical technology, STEM, learning, useful research, media and compelling visual content.
- Bible/LoveWorld is foundational to the owner's worldview and remains part of the ecosystem, but does not need to dominate the homepage entry sequence.
- Every destination should have meaningful content, visual navigation, useful next actions and working routes. No empty pages, dead buttons or placeholder-only sections.
- Preserve the current royal Afro-futurist identity: sapphire/navy, gold and ivory; realistic African-rooted engineering and craft; cinematic, professional, readable layouts.
- Avoid dark overlays that obscure imagery, visual glitches, missing icons, static navigation defects and layouts that break on mobile.
- Use meaningful images, labelled diagrams, thumbnails, infographics, videos and interactive media. Text should support the visuals, not bury them.
- Let the owner add their own images, videos, documents and learning materials; preserve source and licence metadata for external assets.
- Expand data and learning content by adding versioned JSON resources and isolated modules. Do not replace the existing University, Media Hub, workshops, invention lab, library, AI or navigation systems.

## 4. Native Android application

- Build a genuine Android application, not a WebView wrapper around the existing website.
- Target the user's Android 12 Infinix X6515 with 4 GB RAM; keep base installation and runtime memory conservative.
- Rust owns domain logic, application state, navigation, offline search, engineering calculations, simulation policies, model/resource management and shared data contracts.
- Kotlin is the Android adapter for screens, lifecycle, secure storage, permissions, notifications, file/media selection and platform integration.
- Keep the JNI boundary narrow and versioned.
- The Android app must ultimately exceed the website in offline capability, local intelligence, device integration, personal workspace, engineering simulations and practical learning.
- Preserve Wonder AI as the central app identity. Do not split the University, AI Lab, workshops, Kingdom or media into unrelated standalone apps.
- Bundle useful, real content and media; do not artificially inflate the APK. Large media and model packs may be separately downloadable and checksummed.

## 5. Core AI requirements

These are core requirements, not optional ideas:
1. Download and run a small offline model, with a target around 100 MB for the first phone-compatible model.
2. Allow users to add API providers and keys securely. Keep secrets encrypted using Android Keystore and never write keys into source control or plain preferences.
3. Build an AI Research Laboratory for datasets, model exploration, training/fine-tuning plans, evaluation, agents and deployment workflows.
4. Keep offline knowledge and study available without a network connection.
5. Do not label a model ready merely because its file downloaded. Verify checksum, load it successfully and confirm inference before showing READY.
6. Be honest about compute limits: a 4 GB phone is for small inference and learning; larger training can use a capable PC or optional remote compute.

## 6. University, engineering and craft standard

The Virtual University includes Engineer, Technologist, Technician and Master Craftsmanship pathways across mechanical, electrical, electronics, civil, structural, chemical, computer, mechatronics, robotics, AI, energy, materials, manufacturing, automotive, agricultural, water, architecture, aerospace and other useful disciplines.

Every serious course should grow toward:
- first-principles explanations and plain-language definitions;
- labelled diagrams, visual references and worked examples;
- equations, SI units, assumptions and dimensional checks;
- practical workshop activities and tool/material selection;
- CAD/CAM/CAE, simulation and experiments where appropriate;
- fault diagnosis, inspection, repair and verification;
- projects, assessments, revision aids and documented outcomes.

African technology, indigenous engineering, local materials, repair culture, craft, architecture, agriculture, manufacturing and innovation must be substantive parts of the curriculum. Bezalel-inspired craftsmanship and biblical wisdom belong in the learning environment. Distinguish scripture, interpretation, historical evidence, cultural knowledge, measured engineering evidence, hypotheses and fictional concepts rather than pretending they are interchangeable.

## 7. Engineering and invention workflow

Use the full invention lifecycle:

**Imagine → Research → Discover → Conceptualise → Design → Calculate → Simulate → Experiment → Prototype → Manufacture → Test → Improve → Commercialise.**

The workshop should grow beyond demonstrations into useful virtual environments:
- vehicle component-by-component teardown, inspection, fault diagnosis, repair, reassembly and testing;
- generator and electrical-machine design from components and first principles;
- engines, gearboxes, differentials, pumps, agricultural machines and workshop equipment;
- welding, machining, fitting, carpentry, materials, metrology and fabrication;
- 3D models with selectable components, exploded views, assembly steps, fault scenarios and assessment.

Clearly distinguish a 2D/3D visual demonstrator from a validated engineering solver. No simulation should be presented as a certified design tool without appropriate validation.

## 8. Open-source software and code reuse

- Research and reuse suitable open-source software, code, libraries, sample projects and learning resources.
- Prefer small, modular, device-appropriate components over bundling complete desktop suites into a 4 GB phone.
- Evaluate native rendering (for example Filament), Rust physics (for example Rapier), browser rendering (Three.js/Babylon.js), full interactive worlds (Godot), CAD authoring (FreeCAD/OpenSCAD), asset creation (Blender), and advanced simulation (Chrono/OpenModelica) for their correct roles.
- Before reuse, pin a release/commit; inspect the exact licence and every dependency/asset notice; preserve attribution and licence texts; record local modifications; and check Android compatibility.
- Do not copy public code without permission or assume every file in a repository has the same licence.

## 9. Media and visual identity

- Prefer real, useful images and generated visual assets already approved by the owner. Reuse existing project assets and user-supplied images where appropriate.
- The owner particularly values a previously generated image; do not replace it with a newly generated image without a clear request. Search available project assets and prior context first when that image is needed.
- Preserve the earlier approved website-inspired design artifact: “barAngel Wonder AI Android Command Centre”. Its reference implementation is mobile/src/native-app-home.js and its design record is docs/WONDER-ANDROID-APP-DESIGN-v1.md on the native feature branch. Preserve its sapphire-and-gold visual hierarchy, SHAMAYIM/barAngel hero, Wonder AI central entry, image-led command-centre destinations, invention journey and persistent bottom navigation. Treat it as a visual reference; do not reintroduce the old Capacitor/WebView architecture into the native Rust/Kotlin app.
- The exact separate generated image the owner praised has not yet been uniquely identified. Do not guess which image it was or replace it; preserve existing approved assets until the exact reference can be recovered.
- Keep imagery African-rooted, realistic, royal and technologically advanced—not generic stock imagery that erases African people, design or knowledge.
- Maintain consistent founder identity only from owner-approved references. Do not invent physical attributes.

## 10. Backend and delivery preferences

- Prefer the established GitHub, Vercel and Supabase workflow. Keep Cloudflare out of the deployment path unless explicitly requested.
- Protect the working production website. Do not use a risky broad rewrite or switch hosting architecture without approval.
- Use Git branches and pull requests for native app work. Keep changes reviewable and never merge without explicit approval.
- If deployment limits or external service failures block publication, report the actual state and do not claim that a pushed commit is live.
- Report commit, branch, workflow, build result, artifact size, checksum, install/test status and known limitations.
- Keep the website and Android app as related but independently deployable products.

## 11. Required working style for every continuation

1. Re-read this contract, the barAngel canon/atlas, resource map, relevant parent prompts and recent project conversations before a major scope decision.
2. Inspect the current repository and existing implementation before editing.
3. State what is already working and what must not regress.
4. Make real code and data changes—not just architectural descriptions.
5. Show concise code snippets and explain the language and purpose.
6. Visualise the relevant screen or interaction. Label a mock-up as a layout preview, never as a real screenshot.
7. Run the appropriate tests and inspect failures; fix actual issues rather than guessing.
8. Keep a clear distinction between implemented, scaffolded, planned and externally linked functionality.
9. Preserve all prior accepted improvements and keep building in small, verifiable layers.

## 12. Current technical direction (2026-12-24)

### Website
- Main branch contains the additive searchable open 3D engineering software library, five structured teardown/rebuild project packs, the mechanical engineering & craft school, and course-image fallbacks.
- The literal escaped newline in the 3D stylesheet links has been corrected in main.
- GitHub Pages and Vercel remain independently deployable. Vercel's free daily deployment API quota has returned HTTP 402; do not claim the latest main commit is live on Vercel until a deployment is verified.
- Preserve the working website. Continue with additive fixes and verify the production asset paths after each deployment.

### Native Android application
- Native branch: feature/wonder-native-core-v1, PR #168 remains open and unmerged.
- Kotlin owns Android UI and OS adapters; Rust owns domain rules, offline catalogues, calculations, Rapier simulation and the storage contract; C++17/NDK owns JNI engineering kernels and the pinned llama.cpp runtime; Python owns dataset validation and PC/GPU training tools.
- Native OpenGL ES 2.0 provides a schematic crank-slider scene with touch rotation, crank-angle and exploded-view controls. C++ returns ideal slider-crank position, velocity and acceleration for the displayed angle.
- Filament 1.77.2 is linked for interactive glTF/GLB 2.0 viewing. Android CI generates five original schematic machine GLBs (crank-slider, gearbox, synchronous generator, centrifugal pump and African grain mill). Users can also import their own GLB files up to 50 MB. These are teaching models, not manufacturing CAD.
- SQLite version 2 stores University lesson progress and notes, workshop progress, research notes and conversations locally. API keys remain encrypted with Android Keystore.
- Remote OpenAI-compatible chat uses saved provider profiles and the encrypted key vault. A local chat path is connected to llama.cpp v1.2.0 CPU inference.
- The first offline model is SmolLM2 135M Instruct Q4_K_M, 105,453,984 bytes, pinned to a fixed Hugging Face revision and SHA-256 dd18a11b8634d1684448986b8c166f75319f52082d759654aaa8fe5bd2f057e3. Download, exact size/hash verification, load, local generation and unload controls are implemented in source.
- Python tools include content validation, JSONL dataset auditing, an example engineering dataset and a LoRA fine-tuning starter. Training runs on a capable Ubuntu/Linux or GPU host, not the 4 GB Android phone. The Python sources and example data are bundled into the Android build for offline reference.
- The latest integrated Android build must pass CI before these source additions are described as compiled. Even after CI passes, physical installation, local inference speed/RAM, GLB rendering, persistence and Android 12 lifecycle must be tested on the owner's Infinix phone.
- The application is not yet release-ready. Token streaming, advanced agent workflows, full vehicle CAD assemblies, validated machine physics, complete media packs, cloud synchronisation, release signing and physical-device acceptance tests remain.

### Delivery rules
- Never pad APK size. Include useful runtime libraries, source assets, course data and licensed model assets; report the actual APK size.
- Distinguish source-implemented, CI-built, installed, and physically tested functionality.
- Keep PR #168 unmerged until conflicts, review findings and current CI are resolved. Obtain approval before merging.
- Keep all website and native changes additive where possible, preserve previous accepted work, and report the exact commit, build, artifact checksum, deployment and limitations.
