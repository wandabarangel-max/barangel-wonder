# Wonder AI Native Android — Implementation Milestone 02

This document records the current native Android implementation, not a promise
that every product area is complete.

## Application architecture

- **Kotlin Android layer:** native screens, lifecycle, navigation, file storage,
  HTTPS media/model downloads and Android UI controls.
- **Rust core:** canonical knowledge and course data, model policy, workspace
  state, provider routing, media metadata and SQLite schema foundations.
- **JNI:** narrow Kotlin-to-Rust bridge. The University course list is now
  serialized from Rust and rendered in native Kotlin screens.
- **Native resources:** existing barAngel visual assets are bundled under
  `native/android/app/src/main/res/drawable-nodpi`.
- **Private storage:** downloaded photographs and model files live in the app's
  private files directory. Model files are not accepted until SHA-256 passes.

## Native features added in this milestone

1. Persistent five-destination bottom navigation.
2. Existing Wonder AI, barAngel laboratory, technology and automotive artwork.
3. Four-source African engineering photo shelf with creator/licence labels.
4. Image download/cache for the visual shelf.
5. Four working formula calculators: electrical power, torque, hydraulic
   pressure and ideal gear output speed.
6. Rust-backed offline University course catalogue and native course pathway.
7. A 54,610,000-byte estimated African engineering offline photo pack.
8. A pinned 105,486,746-byte SmolLM2 135M Instruct Q4_K_M model catalogue entry
   and a SHA-256-verifying downloader.

## Media pack and storage target

The African Engineering Field Library contains four full-resolution images:
welding instruction in Tanzania, solar installation in Nigeria, solar-powered
irrigation, and structural engineering in Uganda. The published source sizes
sum to approximately 54.61 MB (decimal). The pack is an explicit in-app
download, not APK padding. The user is shown the data/storage cost before
download. Files are cached in app-private storage and an attribution text file
is written beside them.

The app APK itself has not yet been verified at 50 MB. After the user downloads
the media pack, the installed app plus its private content data will exceed
50 MB. The separate local model adds approximately another 100.6 MiB after
download.

## First offline model

- Model: SmolLM2 135M Instruct, GGUF Q4_K_M
- Download: approximately 100.6 MiB
- Licence: Apache-2.0
- Pinned revision: `c6bd4cde2422fa874953b15ac830fabfae34abcf`
- SHA-256: `dd18a11b8634d1684448986b8c166f75319f52082d759654aaa8fe5bd2f057e3`
- Estimated memory: approximately 1.14 GB; real RAM usage must be measured on
  the target phone.
- **Not yet implemented:** llama.cpp Android runtime loading and actual local
  inference. A verified file must not be shown as a running model.

## Still under development

- llama.cpp Android integration and on-device generation.
- Secure API key storage with Android Keystore and actual provider HTTP calls.
- SQLite migration execution, persistent notes and progress.
- Functional CAD, 3D, physics and workshop simulation surfaces.
- Full native lesson content, assessments, project records and media packs.
- Physical-device installation, offline test and performance profiling.

## Size policy

Do not inflate APKs with random bytes. The 50 MB+ goal must come from genuine
course resources, diagrams, high-resolution photographs, videos and useful
offline content. Keep the model and large optional media packs separately
downloadable where that protects low-storage devices and mobile data.
