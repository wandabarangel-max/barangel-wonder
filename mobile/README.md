# Wonder AI by barAngel — Android

## Product rule

The Android application packages the **complete existing Wonder AI website** as local app assets inside a Capacitor Android shell. It must retain the original homepage, visual identity, routes, departments, media, course content, chat workspace and navigation. Do not replace the website with a reduced native dashboard.

The native bridge adds Android capabilities to the existing experience. Native Kotlin/Rust/C++ modules are added behind this experience as integrations; they must not replace or hide the original website UI.

## What the app bundles

- The root `index.html` and its referenced JavaScript, CSS, fonts, icons and images.
- Existing University, Technology, Engineering, AI Lab, Kingdom, SHAMAYIM, Cinematic/Digital Universe, media and library pages.
- Local JSON course/catalogue data and locally available learning resources.
- The bundled Three.js runtime and existing 3D experiences.
- A native media manifest for local image/video gallery indexing.

The sync script copies the current repository web experience into `mobile/www` at build time. This avoids maintaining a separate, reduced Android website.

## Native Android capabilities

- Connectivity status and network-change events.
- Android file saving and sharing through the system share sheet.
- Native media library and user-owned file import.
- Device information and Device Laboratory entry points.
- External HTTPS links opened in a system browser tab.
- Android back-button and Supabase authentication deep-link handling.
- Bundled Three.js and local media indexing.

## Online and offline behaviour

Available offline after installation: the bundled app shell, local pages/assets/catalogues, local browser storage, downloaded files and content already stored on the device.

Requires connectivity: hosted AI/model APIs, image/video generation, cloud agents, Supabase cloud sync/auth, online research and search, external video platforms and remote media streams.

Offline-first records must not be discarded when connectivity returns. Do not clear app storage as a routine repair.

## Build locally

Requirements: Node.js 24+, Java 21, Android Studio/SDK, Android NDK as needed by native modules.

```bash
cd mobile
npm install
npm run sync:web
npm run audit:web
npx cap add android
node scripts/configure-android.mjs
npx cap sync android
cd android
./gradlew assembleDebug
```

The debug APK is written to `mobile/android/app/build/outputs/apk/debug/`.

## Release and testing

GitHub Actions builds debug APK, release APK and AAB, verifies the package identity and publishes downloadable build artifacts for trusted branch pushes. A release artifact is not considered device-verified until it has been installed and exercised on a physical Android phone.

## Device-specific note

The intended first device test is the user's Infinix X6515. The build must detect supported ABIs and available memory before enabling local GGUF inference. Do not promise offline model compatibility until the exact device ABI, model checksum, memory headroom and inference path have been tested.
