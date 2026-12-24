# Wonder AI Android App — Product and Interface Design v1

## Product boundary
The Android app is the active product under development. The production website is frozen for this work: no website redesign, content rewrite, route change, or deployment is included. Android-only interface and native integration code belongs under `mobile/`. The app may bundle existing website resources and learning modules as read-only source assets, then provide an app-specific experience around them.

## Identity
- **Wonder AI:** central intelligence, chat, research, creative tools, model/provider management and specialist agents.
- **barAngel:** founder vision, story, technology, inventions, projects, enterprise and service.
- **barAngel University:** multi-disciplinary learning, with Mechanical Engineering receiving the deepest practical sequence.
- **SHAMAYIM:** faith and values foundation, biblical learning, wisdom, creativity and stewardship.
- **Device Laboratory:** Android health, diagnostics, backups, ADB guidance and optional permissioned root diagnostics.

## Main app destinations
1. Wonder AI
2. barAngel University
3. Engineering Centre
4. Workshops and Labs
5. Research Centre
6. AI Research Lab
7. Creation Studio
8. SHAMAYIM Universe
9. barAngel Kingdom
10. Learning Media
11. Knowledge Library
12. Device Laboratory

The native home screen provides direct navigation to these destinations and preserves the existing feature modules behind them.

## Home screen hierarchy
- Hero: SHAMAYIM foundation, barAngel vision and direct Wonder AI / University actions.
- Command centre: 12 destination cards.
- Engineering disciplines: Mechanical, Electrical/Electronics, Civil/Built Environment, Computer Science/AI, Mechatronics/Robotics, Energy/Agriculture/Science.
- Invention method: Imagine → Research → Discover → Conceptualise → Design → Calculate → Simulate → Experiment → Prototype → Manufacture → Test → Improve.
- barAngel story: beginning, vision, mission and SHAMAYIM foundation.
- Persistent bottom navigation inherited from the app shell, restyled for Android safe areas.

## Visual system
- Deep sapphire/navy surfaces, warm gold highlights, ivory text and subtle metallic borders.
- African-rooted futuristic identity; avoid generic European royal motifs.
- High information density without tiny controls; touch targets, safe-area spacing and responsive grids.
- Motion is restrained and respects reduced-motion settings.
- No remote hero assets are required for the initial shell; use bundled brand assets and CSS rendering so the home opens offline.

## Technical architecture
- HTML/CSS/JavaScript: Android home presentation and existing bundled learning modules.
- TypeScript: Capacitor configuration and typed boundaries where appropriate.
- Java/Kotlin: Android plugins, lifecycle, permissions, device information and root capability broker.
- Rust: portable, memory-safe core services and model/resource policy.
- Python: AI agent orchestration, research and model experimentation on supported backend/desktop environments.
- SQL: structured project, user and learning data.

## App-only build path
1. `mobile/src/native-app-home.js` renders the Android-only home experience.
2. `mobile/src/native-bridge.js` connects native Android capabilities and app navigation.
3. `mobile/scripts/sync-web.mjs` bundles the current reusable resources into the Android package and includes the native app modules.
4. `mobile/scripts/configure-android.mjs` generates Android-specific native integration and branded launcher assets.
5. Capacitor/Gradle creates APK and AAB outputs.

## Preservation and acceptance
- No production website files are changed by app-only UI work.
- Website service-worker behaviour remains independent; Android uses its bundled app shell.
- Existing AI, courses, saved work, media and project modules must remain reachable.
- Native app home links must route only to existing registered destinations.
- Offline launch must show the native app home without requiring remote images.
- CI must bundle the native app module and complete Android build before a build is called successful.
- Physical installation and route-by-route device testing are required before release claims.

## Media and personal gallery

The Android app builds a read-only media index from image and video files already present in the website bundle. `mobile/scripts/sync-web.mjs` generates `native-media-manifest.json` after copying the website resources. The app's native media gallery displays these bundled assets without changing the website source.

The personal gallery accepts image and video files selected by the user through the Android system file picker. Files are stored as Blob records in the app-private IndexedDB database `WonderMediaVault`, not uploaded to a server. The first version limits individual imports to 100 MB, checks available browser storage quota where supported, and lets the user remove imported files. The user remains in control of imports and deletion.

ChatGPT Library and other app-private media cannot be silently read by a separate Android app. To use an image from those sources, the user must first save/share it to the phone or select an exported file through the gallery picker. A future explicit account connector could provide an authorised import flow.

## Language learning notes

- **JavaScript:** behaviour and interactions. A function is a named set of steps; an event listener runs those steps after a tap or file selection.
- **CSS:** visual appearance. A selector such as `#ba-native-media` targets the gallery panel; `display:none` hides it until opened.
- **HTML:** interface structure, including buttons, search and media cards.
- **TypeScript:** typed app configuration and safer contracts between app modules.
- **Java:** native Android plugin implementation, permissions and system-level integration.
- **Rust:** portable, memory-safe core logic and resource policies.
- **Python:** model experiments, AI agents, data processing and research tools.
- **SQL:** structured relational data and queries.
