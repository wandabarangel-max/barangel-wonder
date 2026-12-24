# Wonder AI Native Android

This is the native Android implementation track. It is separate from the current Capacitor packaging path while Kotlin/Rust is built and verified. The production website is not changed.

## Stack
- Kotlin + Android SDK: lifecycle, native UI, navigation, permissions, notifications, media and device integration.
- Rust (native/wonder-core): portable core rules and JNI boundary.
- JNI: narrow Kotlin-to-Rust interface.
- AI provider layer: authenticated backend/provider adapters; never ship provider secrets in the APK.
- Local AI: a separately installed model runtime selected after device RAM/storage/runtime checks.

## Honest status
- Kotlin native application shell: initial source scaffold.
- Rust core: existing offline capability and model-manifest validation.
- Kotlin/JNI bridge: initial status-call scaffold; requires Android NDK build to produce libwonder_core.so.
- Full native parity with the website: not complete.
- Production website: untouched.
- Existing mobile/ Capacitor app: interim implementation, not the finished native app.

## Build direction
Install Rust, Android NDK and cargo-ndk. Add Android Rust targets, then build the Rust library for arm64-v8a, armeabi-v7a and x86_64. Package libwonder_core.so under app/src/main/jniLibs/<abi>/ and build the Kotlin app in Android Studio.

## Rules
1. Native UI must not depend on WebView or website HTML.
2. Implement vertical slices: native screen + domain model + Rust/service boundary + persistence + tests.
3. Preserve all Wonder AI spaces: AI, Virtual University, technology/invention, research, workshops/labs, AI lab, Kingdom, Cinematic and Digital Universes, media, library and creation.
4. Share domain contracts; do not duplicate business logic across Kotlin and Rust.
5. Never claim JNI works until the native library is built and exercised on emulator/device.
