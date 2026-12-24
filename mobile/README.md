# barAngel Wonder AI — Android

## Implementation status — important distinction

The current `mobile/` build is an **interim Capacitor application**: its UI runtime is bundled web technology inside Android WebView, with selected Capacitor native plugins. It is not yet the intended fully native Kotlin + Rust application. The native implementation is now being started separately under `native/android/`, with shared Rust core code under `native/wonder-core/`. Do not label an APK from the current Capacitor workflow as the completed Kotlin/Rust app.

The target product is a native Android application whose screens and navigation are implemented in Kotlin and whose shared domain/core logic is implemented in Rust through JNI. The website remains an untouched source of existing feature behaviour, content, media and design reference; its HTML/JavaScript is not the native app UI.

## Online and offline behaviour

Works offline after installation:
- App shell, navigation, styles, scripts, icons and bundled JSON catalogues.
- Locally stored chat history, study progress, flashcards, saved references, projects and interactive-world progress, where the existing feature stores those records in IndexedDB or localStorage.
- The interactive 3D workshop using the bundled Three.js runtime.
- Previously downloaded or locally stored work.

Requires internet:
- Wonder AI model responses, image/video generation, hosted agents and research APIs.
- Supabase authentication, cloud backup/synchronisation and storage.
- YouTube, TikTok, Instagram, external browser websites and remote video streams.
- Online catalogue refreshes, web search, remote courses and hosted simulation tools.
- The browser-based Python runtime on first use, because Pyodide is loaded from its upstream CDN.

Offline changes remain on the device. When connectivity returns, the existing Supabase client retries synchronisation. The client merges cloud-only and device-only records and prefers the newer timestamp when the same IndexedDB record exists on both. Do not clear app storage if you want to preserve offline work.

The Android build intentionally does not register the website service worker. Its app shell is bundled locally by Capacitor; this avoids depending on a service-worker cache to start the native app. The PWA service worker remains enabled for the website and browser-installed PWA.

## Dedicated Android experience

The Android app has its own mobile command-centre home with direct entry to Wonder AI, barAngel University, Engineering Centre, Workshops & Labs, Research Centre, AI Research Lab, Creation Studio, SHAMAYIM Universe, barAngel Kingdom, Media Library and Device Laboratory. It presents the barAngel story, mission, SHAMAYIM foundation and the engineering invention process. This app-only home is injected by `mobile/src/native-app-home.js`; it does not replace or rewrite the website home page.

The app reuses existing University curricula, practical project guides, engineering lab modules, research resources, media and AI routes as bundled app resources. The website remains unchanged. See `docs/WONDER-ANDROID-APP-DESIGN-v1.md` for the mobile architecture and visual system.

## Native integration

- Browser: external HTTPS links open in an Android system browser tab; embedded YouTube playback remains embedded in Wonder.
- Network: native connectivity status is shown in the app.
- Files: generated/downloaded files are written to the app Documents area and can be shared through Android's native share sheet.
- 3D: Three.js is bundled locally for the interactive workshop.
- Existing WebGL/canvas, IndexedDB and localStorage functionality remains in the app WebView.

## Shared services

- API: the existing Vercel deployment and routes configured in root config.js.
- Identity and cross-device data: the existing Supabase project, bundled Supabase JavaScript SDK, public publishable key, auth and RLS-protected tables.
- Windows/Linux: existing Electron app and desktop installer workflow remain independent and unchanged.
- Cloudflare is not part of the active Android or website runtime.

No Supabase service-role key or provider secret is shipped in the Android app. The Android magic-link callback is com.barangel.wonderai://auth/callback; add this exact value to Supabase Dashboard → Authentication → URL Configuration → Additional Redirect URLs before testing email sign-in. The website continues to use its own HTTPS redirect.

## Build locally

Requirements: Node.js 24+, Android Studio, Android SDK, and an Android device or emulator.

From the repository root:

    cd mobile
    npm install
    npm run sync:web
    npm run audit:web
    npx cap add android
    node scripts/configure-android.mjs
    npx cap sync android
    npx cap open android

Build a debug APK in Android Studio or run:

    cd android
    ./gradlew assembleDebug

The APK is written to mobile/android/app/build/outputs/apk/debug/.

## Release signing

CI produces a debug APK and unsigned release APK/AAB. A distributable Play Store release needs an Android upload key stored as protected GitHub Actions secrets and a signing step. No signing credentials are committed by this project.
