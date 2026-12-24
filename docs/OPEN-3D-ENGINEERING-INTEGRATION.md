# Wonder AI / barAngel — Open 3D Engineering Integration Plan

**Revision:** 2026-12-24  
**Scope:** additive research and integration plan for the existing website and native Android application.

## Preserve what already works

The existing website already has a dependency-free WebGL workshop with gear-pair, stepped-shaft, block and bracket geometry, orbit/zoom controls, and ideal gear kinematics. The Inventor Laboratory already provides project creation, CADCraft starter OpenSCAD generation, a local 3D concept preview, engineering quests and an open-tools directory.

This revision adds a separate searchable 3D software library. It does not replace the existing workshop, change the main navigation, rewrite the application shell, or remove existing learning routes.

## Recommended engineering stack

| Layer | Candidate | Intended role | Current status |
|---|---|---|---|
| Native Android rendering | Google Filament | Kotlin/Android 3D viewport, lighting, materials and glTF scenes | Candidate; requires build spike |
| Rust physics | Rapier | Rigid bodies, collision, joints and mechanism experiments | Candidate; requires Cargo/NDK benchmark |
| Web visualisation | Three.js | Lightweight browser-based 3D learning scenes | Reference; existing WebGL stays as fallback |
| Full interactive worlds | Godot | Standalone simulation scenes, learning games and assembly challenges | Candidate; separate module, not bundled into first app |
| Advanced physics alternative | Jolt or Bullet | Compare only if Rapier does not meet measured needs | Research alternatives |
| Mechanical system simulation | Project Chrono / OpenModelica | Desktop or remote vehicle, multibody and dynamic system studies | External/remote research workflow |
| CAD authoring | FreeCAD / OpenSCAD | Parametric models, drawings and editable source | External authoring tools |
| Visual asset authoring | Blender | Models, animation and exploded assembly scenes | External authoring tool; export optimized GLB |

Do not ship multiple competing physics engines or complete desktop CAD suites in the first phone build. Select components after a measurable prototype and device-memory test.

## Asset pipeline

- Runtime scene format: glTF 2.0 / GLB.
- Engineering exchange: STEP for CAD solids and assemblies.
- Mesh/printing: STL where appropriate.
- Keep source CAD, editable source and optimized runtime mesh as separate artifacts.
- Every asset needs: source, creator, license, revision, checksum, units, coordinate system and attribution.
- Use level-of-detail meshes, compressed textures and on-demand packs on the 4 GB Android target.
- Preserve assembly structure and component names for exploded views and interactive teardown.

## First practical 3D learning packs

1. Four-stroke engine: block, head, piston, rings, connecting rod, crankshaft, valves, camshaft, timing drive, oil and cooling paths.
2. Generator/alternator: housing, rotor, stator, windings, bearings, rectifier and regulator.
3. Gearbox and differential: shafts, gears, synchronisers, bearings, selector and final drive.
4. Water pump: casing, impeller, shaft, seals, bearings and flow path.
5. Workshop machines: lathe, milling machine, drill press, welding joints, fixtures and guards.
6. African agricultural machinery: irrigation pump, grain mill, sheller, thresher and locally repairable mechanisms.

Each assembly lesson should support selectable components, exploded/collapsed views, labels, inspection prompts, fault scenarios, repair steps, reassembly and a verification checklist.

## License and source governance

The catalogue records upstream repositories and license families as a research aid. Before copying any code:
1. Pin a specific upstream release/commit.
2. Read the exact LICENSE file and all third-party notices at that revision.
3. Check licenses for submodules, fonts, icons, textures, models and sample assets independently.
4. Preserve copyright notices and required license texts.
5. Record the upstream URL, commit, license, local changes and integration owner in a third-party notices file.
6. Keep GPL-derived components isolated where their distribution obligations require it; obtain a proper legal review for complex combinations.

A repository being public does not automatically grant permission to copy, redistribute or relicense its code.

## Acceptance tests before claiming a feature works

- Android 12 device build and install; arm64 and armeabi-v7a tested.
- 3D viewport opens a bundled small GLB, supports touch orbit/pinch zoom and returns cleanly to the app.
- Model load failure has a visible fallback and does not crash the app.
- Rust physics tests compare gear ratios, crank-slider kinematics and selected simple cases against hand calculations.
- Scene loading is bounded by memory budgets; large packs are optional downloads.
- License manifest and asset attribution are present in the APK and repository.
- Vehicle teardown and generator assembly have actual selectable components—not just a static render.

## Source projects

- Filament: https://github.com/google/filament
- Rapier: https://github.com/dimforge/rapier
- Three.js: https://github.com/mrdoob/three.js
- Babylon.js: https://github.com/BabylonJS/Babylon.js
- Godot: https://github.com/godotengine/godot
- Jolt Physics: https://github.com/jrouwe/JoltPhysics
- Bullet: https://github.com/bulletphysics/bullet3
- Project Chrono: https://github.com/projectchrono/chrono
- MuJoCo: https://github.com/google-deepmind/mujoco
- FreeCAD: https://github.com/FreeCAD/FreeCAD
- OpenSCAD: https://github.com/openscad/openscad
- Blender: https://github.com/blender/blender
- Assimp: https://github.com/assimp/assimp

The website library is a directory and learning entry point. It does not claim these projects have already been installed into the Android APK.
