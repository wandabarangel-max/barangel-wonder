# Wonder AI Native Application — Engineering Stack and Build Contract

## Product boundary

Wonder AI is one integrated Android application. University, Technology & Invention,
Workshops, AI Research Lab, Research Centre, Kingdom, Cinematic Universe, Digital
Universe, Media Studio, Knowledge Library and SHAMAYIM are destinations inside it.
The website remains an independent companion and must not be used as a WebView shell
for the native application.

## Language responsibilities

| Language | Application responsibility | Current implementation |
|---|---|---|
| Rust | Domain rules, offline content, course catalogue, model/provider policy, engineering calculations, Rapier simulation, storage contract | native/wonder-core |
| Kotlin | Android UI, lifecycle, secure API-key vault, provider requests, local SQLite adapter, media and document import, Filament viewer | native/android/app/src/main/java |
| C++17 | Android NDK numerical kernels and low-level native integration through JNI | native/android/app/src/main/cpp |
| Python | Dataset audit, content validation, model evaluation and optional LoRA training on a capable Linux/GPU host | ai-lab/python and tools |
| OpenGL ES 2.0 | Lightweight native schematic 3D workshop scene for 4 GB phones | NativeWorkshop3DView.kt |
| Filament | Physically based Android rendering and imported glTF/GLB 2.0 assets | Maven dependency 1.77.2 |

## Native 3D pipeline

1. The OpenGL ES scene shows a crank-slider mechanism with touch rotation, crank-angle
   and exploded-view controls.
2. The C++ JNI kernel calculates ideal slider-crank piston position, velocity and
   acceleration for the displayed angle and a stated constant RPM assumption.
3. The Rust core provides the Rapier rigid-body experiment and other domain calculations.
4. Filament loads user-selected GLB 2.0 files into an interactive SurfaceView. The
   import flow validates the GLB header/version and stores the file in app-private
   storage, with a 50 MB import limit.
5. Project-specific engine, gearbox, generator, pump and agricultural-machine GLB
   assets, component picking, exploded assembly constraints and physics coupling
   remain future work. The schematic crank-slider is not a complete car CAD model.

## Local persistence

The Kotlin SQLite adapter uses the wonder_ai.db database and version 2 schema.
It stores:
- University lesson completion and notes;
- automotive workshop stage progress;
- research notebook entries;
- projects and media metadata;
- conversations and user/assistant messages.

The Rust storage contract is in native/wonder-core/src/storage.rs.
Large media and model binaries belong in app-private files, not database blobs.
API secrets are encrypted separately with Android Keystore AES-GCM.

## AI runtime boundary

- Remote OpenAI-compatible chat is implemented through saved provider profiles and
  encrypted keys. Conversation context is loaded from local SQLite and bounded to
  the latest 16 messages.
- The first offline GGUF candidate is 105,453,984 bytes (about 100.6 MiB), pinned to a fixed Hugging Face revision and verified against SHA-256 dd18a11b8634d1684448986b8c166f75319f52082d759654aaa8fe5bd2f057e3. Download, checksum verification and C++ inference loading are connected.
- llama.cpp v1.2.0 is now pinned in CMake and linked into the C++ Android NDK library.
  The JNI layer loads GGUF, allocates a bounded 1024-token CPU context and generates
  text with a bounded sampling loop. Kotlin exposes verify → load → offline chat → unload.
  CI compilation and real-device inference/memory tests are still required before this
  can be called stable on the target handset.
- Python LoRA training is a workstation/GPU workflow. It does not execute on the
  4 GB Android phone and does not automatically upload training data.
- Agent orchestration, tools and memory must use explicit permissions and auditable
  storage. Provider keys must never be placed in HTML localStorage or model prompts.

## Python research tools

- tools/validate_wonder_content.py validates the embedded University, workshop,
  craft, project-course and open-source resource catalogues.
- ai-lab/python/dataset_audit.py screens JSONL data for malformed rows, duplicates,
  empty records and possible credentials.
- ai-lab/python/train_lora.py is an optional LoRA training starter. Audit data and
  confirm permissions before training. Evaluate adapters and quantise/export them
  separately before considering mobile inference.

## Reproducible Android build

The native workflow:
1. Installs Android SDK/NDK and CMake.
2. Runs Rust unit tests.
3. Compiles the Python research tools and validates canonical content.
4. Builds Rust JNI libraries for arm64-v8a, armeabi-v7a and x86_64.
5. Uses Gradle/CMake to compile Kotlin, C++17 and the Filament dependency.
6. Assembles a debug APK and uploads it as a GitHub Actions artifact.

A successful CI APK is not the same as a release-signed APK or a physical-device
acceptance test. Before calling the app ready, test installation, launch, offline
content, secure provider setup, AI response/history, model download/checksum,
Filament GLB import/render, SQLite persistence, Android 12 lifecycle and memory
behaviour on the actual target phone.

## Open-source notices

Rapier 0.22.0 and Filament 1.67.0 are Apache-2.0 dependencies. llama.cpp v1.2.0 and ggml are MIT-licensed. Their full licences are bundled in the app's assets. Generate a complete licence inventory from the exact Cargo and Gradle dependency graph and pinned CMake source before release.

## Current honest readiness boundary

The app now has a native Android shell, Rust/JNI core, C++ NDK kinematics and pinned
llama.cpp runtime, OpenGL ES schematic 3D scene, Filament GLB import/viewer, SQLite
persistence, remote and local chat paths, offline curriculum and Python AI research
tools. The complete product is not ready until the current Android build passes,
local inference is verified on the actual handset, streaming, full machine GLB assets,
agent workflows, robust synchronization, release signing and physical-device
acceptance tests are completed.
