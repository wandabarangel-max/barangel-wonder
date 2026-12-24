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

## Original native code
- NativeWorkshop3DView.kt: original OpenGL ES 2.0 schematic crank-slider renderer.
- wonder_native_bridge.cpp: original C++17 Android NDK JNI kinematics adapter.
- WonderLocalDatabase.kt: Android SQLite persistence adapter following the Wonder Core data contract.

## Planned, not yet integrated
- llama.cpp: candidate MIT-licensed GGUF inference runtime. No llama.cpp source or binary is currently packaged.
- FreeCAD, Blender, OpenModelica and Project Chrono remain external desktop authoring/simulation tools or research links, not bundled Android applications.

## Release obligations
Generate and review a complete dependency license inventory for the exact Gradle and Cargo lockfiles used by each release. Include required notices for every distributed dependency and inspect enabled features. Do not infer a dependency's license from Rapier or Filament.
