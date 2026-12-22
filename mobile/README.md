# barAngel Wonder AI — Android project

This folder contains the Capacitor application layer. The existing website remains the canonical frontend; the Android bundle is assembled from the same root website files for every CI build.

## Architecture

- Android application ID: `com.barangel.wonderai`
- Native shell: Capacitor 9
- Web experience: copied from the repository root into `mobile/www`
- AI/API backend: the existing Vercel production API configured in root `config.js`
- Accounts and cross-device data: the existing Supabase project and browser client in root `config.js` and `supabase-client.js`
- Windows/Linux: existing Electron app and `.github/workflows/desktop-installers.yml` remain separate and unchanged.

No Supabase service-role key or server secret is included in the Android bundle. The browser uses only the public publishable key with Supabase Row Level Security.

## Build locally

Requirements: Node.js 24+, Android Studio, Android SDK Platform API 26 or later, and a physical Android device or emulator.

From the repository root:

```bash
cd mobile
npm install
npm run sync:web
npx cap add android
npx cap sync android
npx cap open android
```

Build an installable debug APK in Android Studio, or from a terminal:

```bash
cd android
./gradlew assembleDebug
```

The APK is written to `mobile/android/app/build/outputs/apk/debug/`.

## GitHub Actions

The Android workflow builds on pull requests to main, pushes to main when app/web source files change, and manual dispatch. It uploads:
- a debug APK for direct device testing;
- a release APK and AAB (unsigned until release signing is configured);
- the generated Android Studio project source.

The release AAB must be signed with a protected Android upload key before Play Store distribution. Signing secrets are deliberately not created or committed by this setup.

## API origin / CORS

The Android WebView uses the secure `https://localhost` origin. The Vercel Flask API must allow that origin. Set the Vercel project environment variable `ALLOWED_ORIGINS` to include:

`https://localhost,http://localhost:8000,http://127.0.0.1:8000,http://localhost:5500,http://127.0.0.1:5500,https://wandabarangel-max.github.io,https://barangel-wonder.vercel.app`

Keep the existing GitHub Pages and Vercel origins in that list. Redeploy the Vercel project after changing the variable. The Supabase Data API uses the existing public browser configuration and its own RLS policies.

## Scope and safeguards

This project does not change the website deployment, Supabase schema, or desktop application. It does not activate Cloudflare. Native Android output is built independently by GitHub Actions; no production release is automatically published.
