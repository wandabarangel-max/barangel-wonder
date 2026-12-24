# Native Wonder Core — Third-Party Notices

## Rapier 3D physics engine
- Package: rapier3d
- Version pinned in Cargo.toml: 0.22.0
- Upstream: https://github.com/dimforge/rapier/tree/v0.22.0
- License: Apache License 2.0
- Use: Rust rigid-body gravity, collider contact and collision-response demonstration.
- Source is fetched by Cargo from crates.io; it is not copied into this repository.
- Full license: native/licenses/RAPIER-APACHE-2.0.txt and Android assets/licenses/RAPIER-APACHE-2.0.txt.
- Wonder's gear-pair and crank-slider equations are original barAngel/Wonder Core code.

## Filament real-time renderer and glTF loader
- Package: com.google.android.filament:filament-utils-android
- Version pinned in native/android/app/build.gradle.kts: 1.77.2
- Upstream: https://github.com/google/filament/tree/v1.77.2
- License: Apache License 2.0
- Use: Android physically based rendering utilities and glTF 2.0 GLB model loading.
- Distribution: Maven Central AAR dependencies; upstream source is not copied into this repository.
- Full license: native/android/app/src/main/assets/licenses/FILAMENT-APACHE-2.0.txt.

## llama.cpp inference runtime
- Version pinned in native/android/app/src/main/cpp/CMakeLists.txt: v1.2.0
- Upstream: https://github.com/ggml-org/llama.cpp/tree/v1.2.0
- License: MIT
- Use: CPU GGUF model loading, tokenisation, sampling and local text generation through C++ JNI.
- Source is fetched by CMake FetchContent at Android build time; no moving branch is used.
- Full license: native/android/app/src/main/assets/licenses/LLAMA-CPP-MIT.txt.

## ggml tensor and CPU backend
- Upstream submodule of llama.cpp v1.2.0
- License: MIT
- Use: tensor operations and CPU kernels required by llama.cpp.
- Full license: native/android/app/src/main/assets/licenses/GGML-MIT.txt.

## Original native code
- NativeWorkshop3DView.kt: original OpenGL ES 2.0 schematic crank-slider renderer.
- wonder_native_bridge.cpp: original C++17 Android NDK JNI kinematics adapter.
- llama_runtime.cpp: original JNI integration around the upstream llama.cpp API.
- WonderLocalDatabase.kt: Android SQLite persistence adapter following the Wonder Core data contract.

## Planned, not yet integrated
- Project-specific engine, gearbox, generator, pump and agricultural-machine GLB asset packs are not yet bundled. Users can import their own GLB 2.0 assets.
- FreeCAD, Blender, OpenModelica and Project Chrono remain external desktop authoring/simulation tools or research links, not bundled Android applications.

## Release obligations
Generate and review a complete licence inventory for the exact Cargo.lock, Gradle dependency graph and llama.cpp/ggml revision used by each release. Include required notices for every distributed dependency and inspect enabled features. Do not infer a dependency's licence from Rapier, Filament or llama.cpp.

## SmolLM2 135M Instruct model weights
- Base model: HuggingFaceTB/SmolLM2-135M-Instruct
- Licence declared by upstream model card: Apache License 2.0
- GGUF source: backpack-run/SmolLM2-135M-Instruct-GGUF
- Pinned revision: c6bd4cde2422fa874953b15ac830fabfae34abcf
- Full Apache licence and model attribution are bundled in the Android app assets/licenses directory.
- The model weights are downloaded by the user after consent; they are not embedded in the APK.
