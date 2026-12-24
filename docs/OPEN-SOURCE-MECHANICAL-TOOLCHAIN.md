# barAngel Mechanical Engineering Open-Source Toolchain

This is an integration plan for the Wonder AI native application and barAngel Virtual University. External repositories are references and optional tool integrations, not code copied wholesale into this repository.

## Design rule

Use a layered approach:
1. The Android app presents lessons, visual explainers, guided assembly steps, calculators, progress and compact interactive simulations.
2. Rust owns offline catalogues, engineering calculation services, project state, media metadata and validated model/simulation inputs.
3. Desktop or optional remote compute handles workloads too heavy for a 4 GB Android phone: detailed CAD, meshing, CFD, FEM, multibody dynamics and high-fidelity Modelica simulation.
4. Results return to the app as versioned, documented artefacts with units, assumptions, source files, solver version, mesh quality and validation evidence.

Do not claim a 2D teaching animation is a physical solver. Every activity identifies whether it is a visual explanation, simplified calculator, interactive kinematic model, or validated numerical simulation.

## Candidate projects and integration boundaries

| Project | Main role | Licence / reuse notes | Wonder integration |
|---|---|---|---|
| OpenMechanical | Parametric standard mechanical components for FreeCAD | Project description/search metadata says MIT, but a root LICENSE file was not found during this review; verify the upstream licence before copying or redistributing code | Study data-driven component definitions and provide compatible component packs / STEP exports |
| OpenModelica | Equation-based multi-domain system modelling | AGPLv3 and OSMC Public License; assess distribution obligations before bundling | Model engines, thermal loops, pumps, generator dynamics and control systems; use FMI/SSP interfaces where appropriate |
| PlanarMechanics | Planar multibody models, joints, force elements, wheels and gearboxes | BSD-3-Clause | Use as reference for mechanism and vehicle subsystem lessons and validated sample models |
| Project Chrono | Vehicle dynamics, multibody and contact simulation | BSD-3-Clause | Optional desktop/remote simulation adapter for suspension, tyres, driveline and vehicle dynamics |
| CfdOF / OpenFOAM | CFD workflow around CAD and OpenFOAM solvers | CfdOF LGPL-3.0; OpenFOAM has its own GPL terms | Optional desktop/remote fluid simulation for pumps, ducts, cooling and aerodynamics; keep licence boundaries clear |
| FreeCAD | Parametric CAD, assemblies, drawings and FEM ecosystem | Check the exact FreeCAD release and each workbench/dependency licence | Primary CAD companion and file exchange route (STEP, STL, FCStd, drawings) |

## Source and licence checks

Before copying, vendoring, compiling or redistributing any code:
- Inspect the exact repository LICENSE file and third-party dependency licences. If a repository has no accessible licence file, treat its code as not cleared for reuse until the owner confirms terms.
- Pin the upstream repository URL, commit hash, release and checksum.
- Preserve notices, attribution, copyright and required source-offer obligations.
- Keep GPL/AGPL components as separate optional integrations unless distribution obligations have been reviewed.
- Never scrape or redistribute images, videos, manufacturer drawings or standards without reuse rights.
- Record each media item's author, source URL, licence and attribution.
- Prefer interoperable file formats and documented APIs over copying large source trees.

## Engineering learning sequence

For every machine or craft:
1. Context and purpose.
2. System overview and energy/material/information flows.
3. Component identification and exploded assembly.
4. Materials, manufacturing and joining methods.
5. Governing equations, units and assumptions.
6. CAD model and bill of materials.
7. Kinematics, stress, heat, fluid or electrical simulation as appropriate.
8. Failure modes and diagnosis.
9. Workshop process plan, tooling, guarding and risk assessment.
10. Inspection, measurement, testing and validation.
11. Maintenance, repairability and lifecycle improvements.
12. Practical project, portfolio evidence and assessment.

## Android constraints

The target Android device has 4 GB RAM. Keep the native app responsive:
- Prefer low-poly GLB/glTF assets, level-of-detail variants and compressed textures.
- Load only the active assembly; stream optional high-detail packs.
- Use short animation sequences and deterministic simplified simulations on device.
- Do not attempt desktop-grade CFD/FEM or full FreeCAD/OpenFOAM toolchains on the phone.
- Offer desktop/remote companion execution with clear network, privacy, compute and cost indicators.
- Keep lesson text, diagrams, lightweight calculators and saved progress available offline.

## Current implementation status

- Native Kotlin University screen: mechanical craft catalogue, topic browser, project ladder and two interactive workshop calculators are being added.
- Rust: catalogue is embedded through `include_str!` and exposed to Android through JNI.
- Website: the same curriculum JSON is published as a static data resource; the existing University view links to it without replacing the main navigation.
- Not yet complete: real 3D exploded assemblies, physics solvers, CAD editing on Android, remote job orchestration, simulation result validation and persistent assessment records.
