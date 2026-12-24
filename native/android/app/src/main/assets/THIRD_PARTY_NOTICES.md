# Native Wonder Core — Third-Party Notices

## Rapier 3D physics engine

- Package: rapier3d
- Version pinned in Cargo.toml: 0.22.0
- Upstream: https://github.com/dimforge/rapier/tree/v0.22.0
- License: Apache License 2.0
- Local use: rigid-body gravity, collider contact and collision-response demonstration in native engineering workshops.
- Upstream source is fetched by Cargo from crates.io; it is not copied into this repository.
- Full upstream license text is retained at native/licenses/RAPIER-APACHE-2.0.txt.
- Local Wonder code that calls Rapier is in native/wonder-core/src/simulation.rs. The gear-pair and crank-slider equations in that file are original barAngel/Wonder Core code, not copied from Rapier.

## Release obligations

The Rapier crate depends on additional third-party packages. Before distributing a release APK, generate and review a complete dependency license inventory for the exact Cargo.lock used by the build. Include required notices for every distributed dependency and inspect any optional features that are enabled. Do not infer the license of a dependency from Rapier's own Apache-2.0 license.

No upstream Filament, Godot, FreeCAD, Blender, Chrono or other 3D project source has been copied into the Android application yet. They remain candidates or external authoring/simulation tools in the research catalogue.
