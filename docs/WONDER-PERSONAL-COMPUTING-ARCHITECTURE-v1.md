# Wonder AI Personal Computing Environment — Build Architecture v1

**Product:** Wonder AI by barAngel  
**Foundation:** SHAMAYIM · barAngel Technology · Kingdom · Cinematic Universe · Virtual University  
**Build principle:** preserve the existing web product and progressively add native capabilities behind shared contracts.

## Product outcome

Wonder becomes a unified personal computing environment with one workspace and multiple execution environments:
- **Online:** hosted Wonder AI, research, cloud agents, media discovery, synchronisation and remote collaboration.
- **Offline:** installed app shell, downloaded knowledge, notes, course packs, saved media metadata, local projects, calculators, 3D workshop and an optional local AI model.
- **Hybrid:** local-first actions that synchronise when the user reconnects, with conflict handling and clear status.

## Existing assets to preserve

The current repository already contains the Capacitor Android shell, Electron desktop packaging, PWA, Flask/Vercel API, Supabase identity/storage, barAngel knowledge pack, agent definitions, University, media, Technology, 3D workshop and Ubuntu engineering lab. These remain the product baseline. This programme extends them; it does not replace them.

## System architecture

```mermaid
flowchart TB
  UX[Wonder Experience: Android / Web / Desktop] --> SHELL[Unified Workspace Shell]
  SHELL --> NAV[Navigation + Workspace Manager]
  SHELL --> LOCAL[Local Data + Offline Queue]
  SHELL --> CORE[Rust Wonder Core]
  SHELL --> AI[Wonder Intelligence Router]
  CORE --> SYS[Android/Desktop Native Adapters]
  CORE --> FILES[File + Project Index]
  CORE --> DEVICE[Permissioned Device Diagnostics]
  AI --> LOCALAI[Local Model Runtime]
  AI --> CLOUD[Cloud Model Gateway]
  AI --> AGENTS[barAngel Specialist Agents]
  LOCALAI --> MODELS[Model Catalogue + Download Manager]
  LOCALAI --> EVAL[Model Benchmarks + Evaluation]
  CLOUD --> API[Vercel API + Provider Adapters]
  AGENTS --> KNOW[barAngel Knowledge + User Library]
  SHELL --> LABS[Python / Rust / CAD / 3D / Games / Simulators]
  LABS --> PROJECTS[Project Workspace + Version History]
  LOCAL --> SYNC[Conflict-aware Sync]
  SYNC --> SUPA[Supabase]
  SHELL --> MEDIA[Visual Library + Media + Browser]
  MEDIA --> SOURCES[Open media / learning / research sources]
```

## Language and runtime choices

| Layer | Primary technology | Reason |
|---|---|---|
| Android app | Kotlin + Jetpack Compose (new native surfaces) | Native permissions, lifecycle, notifications, storage and device integrations |
| Existing shared web UI | TypeScript + current HTML/CSS/JS | Preserve and reuse the live Wonder experience |
| Native shared engine | Rust | Small, fast, memory-safe core; offline state and file/model management |
| AI orchestration and training | Python | Model tooling, evaluation, datasets, notebooks and engineering workflows |
| Experimental AI systems | Mojo | Research track only until ecosystem and Android deployment are mature |
| Local model inference | llama.cpp / GGUF first; ONNX Runtime or ExecuTorch for selected models | CPU-friendly quantised inference and future hardware acceleration |
| 3D and games | Three.js now; Godot for richer native games; Blender for creation | Reuse current 3D workshop and connect a real game engine |
| Backend | Existing Python Flask/Vercel + Supabase | Keep current production services and provider independence |

## Local AI plan

1. Build a model catalogue with model family, parameter count, quantisation, file size, context length, runtime, licence, source and device requirements.
2. Add a user-approved downloader with pause/resume, checksum verification, available-storage checks and delete/export controls.
3. Integrate a local inference runtime behind a stable LocalModelProvider interface. Start with llama.cpp/GGUF for broad CPU compatibility.
4. Benchmark on the actual phone: load time, tokens/sec, peak memory, battery/thermal behaviour, context stability and crash rate.
5. Add offline RAG over the user's selected barAngel knowledge and downloaded documents. Cite local document/page references.
6. Fine-tune a small model on a PC/workstation when suitable hardware is available, then quantise and test the exported model on the phone.

**Important:** model inference and training are different. A phone may run a small quantised model, but training a useful foundation model from scratch on a low-memory phone is not a realistic first milestone. Use the phone for inference, data curation, evaluation and small experiments; use a PC or rented/borrowed accelerator for heavier fine-tuning. Keep the training pipeline reproducible and dataset/licence-aware.

### Model size planning

- 0.5B–1.5B quantised: first phone experiments; still depends on RAM, runtime and context size.
- 2B–4B quantised: possible on some devices, but memory and speed vary substantially.
- 7B and above: generally workstation-class or constrained mobile experiments, not a default target.

These are investigation bands, not promises for the user's handset. Device RAM, chipset, Android version and free storage must be measured before selecting a model.

## Virtual computer and creation environment

One workspace should expose:
- Terminal and project file browser with an explicit sandbox root.
- Python runner, notebooks and package/environment manager.
- Rust playground/build runner and templates.
- HTML/TypeScript editor and local preview.
- Git project history and patch review.
- CAD/3D hand-off to FreeCAD, Blender, OpenSCAD and browser-based tools.
- Physics, circuits, robotics and fluid/thermal simulations.
- Godot game projects, assets and playable previews.
- Document reader, PDF notes, research citations and visual library.
- Local agent tasks and cloud agent tasks, clearly labelled by where they execute.

On Android, code execution must be sandboxed in app-private storage. Do not expose arbitrary shell commands as privileged host commands. Desktop Ubuntu can offer a more complete Linux terminal and native tools.

## Android system integration and root boundary

Normal app capabilities should work without root:
- storage usage and app-private files;
- battery/network/device information exposed by Android APIs;
- app permissions and notification settings;
- export/backup and restore of Wonder data;
- opening Android settings pages with user confirmation;
- app-level diagnostics and safe cleanup of Wonder-owned cache.

Root is not an ordinary app permission. Standard Android apps cannot silently gain root or repair arbitrary system partitions. Some devices are locked, and rooting can erase data, weaken security, break banking/DRM apps, void warranty or brick the phone. Therefore:
- Never attempt hidden rooting, exploit chains, bootloader unlocking or unattended system modifications.
- If the owner has a legitimately rooted test device, a separate advanced bridge may run only after explicit per-action approval, show the exact command and impact, create backups where possible, and keep an audit log.
- Prefer Android Debug Bridge, recovery tools and manufacturer-supported repair paths for device maintenance.
- Never promise that Wonder can repair every phone or bypass manufacturer restrictions.

## Device Laboratory: diagnostics, repair and optional root

The Android app includes a dedicated Device Laboratory for the owner's own phone or devices they are authorised to service. Standard diagnostics and Wonder-owned data backup work without root. ADB/recovery assistance requires owner-initiated pairing. Root-only features are available only when the device is already legitimately rooted and its root manager grants permission.

The root bridge must be a separate native Kotlin service, not a JavaScript shell. It accepts structured allowlisted operations only; it must never execute arbitrary commands from a webpage, AI response, downloaded resource or agent. Every root task shows the exact command, target, impact, risk and rollback plan, then requires explicit approval. It records command outcome and supports cancellation where safe. Device/build mismatch blocks repair recipes. Start with detection and read-only probes on dedicated test hardware before adding reversible repair actions. No hidden rooting, exploit chains, automatic bootloader changes, silent partition writes or access-control bypasses. Full design and acceptance criteria: docs/WONDER-ANDROID-DEVICE-REPAIR-AND-ROOT-LAB.md.

## Open-source integration shortlist

These are candidates to evaluate and bind through adapters; they are not automatically installed or endorsed. Confirm current licence, maintenance, Android support, model/data terms and security before shipping.

### AI and local inference
- llama.cpp — https://github.com/ggml-org/llama.cpp
- Ollama — https://github.com/ollama/ollama (best as a PC/local server companion, not the Android runtime itself)
- MLC LLM — https://github.com/mlc-ai/mlc-llm
- ExecuTorch — https://github.com/pytorch/executorch
- ONNX Runtime — https://github.com/microsoft/onnxruntime
- Hugging Face Transformers — https://github.com/huggingface/transformers
- LiteLLM — https://github.com/BerriAI/litellm
- Open WebUI — https://github.com/open-webui/open-webui
- ComfyUI — https://github.com/comfyanonymous/ComfyUI

### Agent and tool connections
- LangGraph — https://github.com/langchain-ai/langgraph
- LlamaIndex — https://github.com/run-llama/llama_index
- Model Context Protocol — https://github.com/modelcontextprotocol
- n8n — https://github.com/n8n-io/n8n
- Dify — https://github.com/langgenius/dify

### Coding and virtual computer
- code-server — https://github.com/coder/code-server (desktop/server companion)
- JupyterLab — https://github.com/jupyterlab/jupyterlab
- Pyodide — https://github.com/pyodide/pyodide (browser Python; current project already uses this path)
- Rust Analyzer — https://github.com/rust-lang/rust-analyzer
- Git — https://github.com/git/git
- Syncthing — https://github.com/syncthing/syncthing (optional peer sync; evaluate Android background limits)

### 3D, CAD, simulation and games
- Godot — https://github.com/godotengine/godot
- Blender — https://github.com/blender/blender
- FreeCAD — https://github.com/FreeCAD/FreeCAD
- OpenSCAD — https://github.com/openscad/openscad
- KiCad — https://github.com/KiCad/kicad-source-mirror
- OpenModelica — https://github.com/OpenModelica
- MuJoCo — https://github.com/google-deepmind/mujoco
- Webots — https://github.com/cyberbotics/webots
- Gazebo — https://github.com/gazebosim/gz-sim
- Project Chrono — https://github.com/projectchrono/chrono
- OpenFOAM — https://github.com/OpenFOAM/OpenFOAM-dev

### Documents and knowledge
- KOReader — https://github.com/koreader/koreader
- Kiwix — https://github.com/kiwix/kiwix-android
- Nextcloud — https://github.com/nextcloud
- Paperless-ngx — https://github.com/paperless-ngx/paperless-ngx
- Immich — https://github.com/immich-app/immich

## Build phases and acceptance gates

### Phase 1 — Core foundations (this branch)
- Rust core crate with online/offline capability state.
- Model manifest validation.
- Architecture and security contract.
- Automated Rust tests in CI.
- No changes to production navigation or existing feature behaviour.

### Phase 2 — Native Android shell
- Kotlin module and typed bridge to Rust.
- Native diagnostics screen and permission explanations.
- Persistent offline job queue and storage manager.
- Android build pipeline and physical-device smoke tests.

### Phase 3 — Local AI
- Runtime adapter, model catalogue and verified download flow.
- One small licensed open-weight model selected after handset benchmarking.
- Offline chat and local knowledge retrieval.
- Transparent online/local routing and clear fallback.

### Phase 4 — Virtual computer
- Sandboxed Python/Rust/HTML project workspaces.
- File manager, editor, terminal boundaries, notebooks and Git.
- Desktop Ubuntu companion for full CAD/CAE and heavy workloads.

### Phase 5 — Creation and simulation
- Godot game workspace, Blender/FreeCAD/OpenSCAD integrations.
- More 3D machine and engineering simulations.
- Reusable project formats and export/import.

### Phase 6 — Training and independent intelligence
- Dataset curation and licence checks.
- Baseline evaluation suite for barAngel tasks.
- Fine-tuning experiments on capable hardware.
- Quantisation, mobile benchmarking and model versioning.
- Distinct model weights from Wonder-owned identity, knowledge, agents and tools.

## Non-regression and security gates

- Existing web/PWA/Android/Electron functionality remains intact.
- New features are behind capability checks and explicit user actions.
- No secrets in client code or Git.
- No model download without licence, source, checksum and size metadata.
- No arbitrary host shell access from web content.
- No root requirement for normal operation.
- Offline data is not silently overwritten by stale cloud data.
- Tests cover airplane mode, low storage, interrupted downloads, denied permissions, corrupted model files and app restart.
- Every capability reports one of: ready, needs network, needs setup, unsupported or permission required.
