# Wonder AI Engine, Model and Agent Hub

## Purpose

The Android app is the primary control surface for the barAngel AI ecosystem. It must retain the existing Wonder AI website engines and add a secure, extensible route for provider APIs, on-device models, specialist agents and tool-enabled engineering environments.

This document defines the integration contract. It does not claim that providers, local inference or agents are already connected merely because they are listed here.

## 1. One AI gateway, multiple runtimes

All AI requests should pass through a shared provider-routing contract:

- Existing Wonder AI server routes remain the default compatibility path. The current chat client calls `/api/chat` and `/api/chat/stream`; media generation uses the existing `BW.gen` services.
- Provider adapters are registered behind a common interface: `id`, `displayName`, `kind`, `capabilities`, `healthCheck`, `generate`, `stream`, and `configurationStatus`.
- Routing policy selects an eligible provider by task, availability, user preference, privacy mode, cost limit and fallback order.
- Keep provider-specific request formats inside adapters. Study, chat, research, code and agent tools should not each implement their own provider logic.
- Preserve existing model/provider defaults until the new router has passed regression tests.

Initial provider categories: existing server-managed providers, OpenAI-compatible endpoints, Ollama-compatible endpoints, local GGUF inference, and future Android-native runtimes. A provider appears as available only after a real health check succeeds.

## 2. API and provider manager

The app should provide an API Manager with:

- Add, edit, test, enable, disable and remove provider connections.
- Endpoint URL, provider type, model identifier, optional headers and capability selection.
- Connection test showing latency, model identity and supported features when the endpoint exposes them.
- Per-task routing preferences and ordered fallbacks.
- Clear status: configured, connected, authentication failed, unreachable, unsupported or rate-limited.
- Import/export of non-secret provider configuration. Never export secrets by default.

Security requirements:

- Never commit provider keys, tokens, private certificates or service-role credentials.
- Never place secret keys in `config.js`, HTML, JavaScript bundles, APK resources or local model manifests.
- Cloud provider secrets belong on the server in protected environment variables or a dedicated secrets manager.
- User-owned third-party keys entered on Android must be stored using Android Keystore-backed encrypted storage through a native secure-storage adapter. Do not use localStorage, IndexedDB or plain preferences for secrets.
- Use HTTPS only, validate endpoint schemes, reject cleartext HTTP except explicit localhost development mode, and warn before connecting to private-network endpoints.
- Redact credentials from logs, errors, telemetry and diagnostic exports.
- Use scoped server endpoints and user authentication; never ship Supabase service-role keys in the client.

## 3. Local model library

The Model Library should support a curated catalogue and user-imported models:

- Model name, publisher, source URL, exact version/revision, file size, architecture, format, quantisation, context window, licence, checksum and hardware notes.
- Supported formats/runtimes are declared by adapters; do not imply every GGUF, ONNX, TFLite or ExecuTorch model can run in every runtime.
- Download to app-private storage with resumable transfer, free-space check, checksum verification and cancellation.
- Explicit confirmation before large downloads; no silent removal of user models.
- Install, validate, select as default, unload, export metadata and delete.
- Show memory and storage estimates separately. File size is not a RAM estimate.
- Provide an honest compatibility status: compatible candidate, storage constrained, unsupported format, runtime missing, or device benchmark required.
- Keep at least 2 GB storage headroom on the initial low-memory handset profile unless the user explicitly changes the policy.
- Never automatically download a model at first launch.

## 4. barAngel model research programme

Build our own model family as a staged research programme, not a claim that a foundation model can be trained on a handset:

1. Data governance: create source records, permissions/licences, provenance, quality labels and removal procedures for every training/evaluation dataset.
2. Domain corpus: curate mechanical engineering, manufacturing, energy systems, mathematics, computing, AI, African innovation, Bible study and Shamayim learning materials. Keep factual claims, interpretations, hypotheses and frontier proposals labelled distinctly.
3. Evaluation: build benchmark sets for explanations, calculations, units, code, source-grounding, safety, faith-text handling, multilingual ability and hallucination resistance.
4. Baselines: compare open-weight base models and adapters on capable hardware before choosing a foundation model.
5. Fine-tuning: use parameter-efficient methods where suitable; record dataset and model licences and training configuration.
6. Deployment: quantise and package compatible variants for workstation, server and Android runtimes. Publish checksums and model cards.
7. Feedback: accept opt-in corrections and evaluated examples; do not train automatically on private chats or documents.

The handset is for inference, data review, small experiments and evaluation. Training a capable foundation model requires a suitable workstation or hosted accelerator.

## 5. Specialist agent workshop

Agents are versioned configurations over the shared gateway, not independent hard-coded chatbots. Each agent declares:

- Identity, role, instructions, allowed providers and model preferences.
- Tool allowlist, read/write permissions, network policy and approval requirements.
- Knowledge sources and citations/provenance requirements.
- Input/output schemas, timeout, budget and audit log.
- Test cases and evaluation results.

Initial agent families:

- Mechanical design and manufacturing tutor.
- Thermodynamics, fluid mechanics and powertrain analyst.
- CAD/CAM/CAE and workshop assistant.
- Energy, batteries, generators and power systems researcher.
- Python, software and AI laboratory assistant.
- University tutor, examiner and revision coach.
- Media and resource discovery curator.
- Shamayim/Bible study companion.
- Research librarian and project coordinator.
- Wonder website content administrator.

Agents must not receive unrestricted shell, account, file or device access. Any action that writes, publishes, spends money, changes account settings or deletes data requires explicit user approval. Use sandboxed tools for code and simulation.

## 6. Engineering labs, virtual environments and games

The agent workshop should connect to a tool registry for:

- Formula/calculation and unit-checking tools.
- Interactive thermodynamics, fluid, mechanics, electrical and control-system simulations.
- CAD/3D scene creation and preview.
- Python notebooks and code execution in a sandbox.
- Virtual workshop procedures, assembly tasks and safety scenarios.
- Game-based challenges, progression and assessment.

A simulation result must identify assumptions, units, model limitations and whether it is an educational approximation or validated engineering analysis. Agents may explain and propose experiments; they must not label unverified designs as certified or safe for real-world construction.

## 7. Integration with existing Wonder AI

The current website already uses the shared `BW` client, `/api/chat`, `/api/chat/stream`, and `BW.gen` media actions. Keep these working as the first compatibility adapter.

Existing modes must remain available: General, Study/Exam, Engineer, Research/Frontier, Faith/Bible, Creative/Film, Code, Money (education), Write, Build Website and Draw (SVG).

Do not replace the current provider selection or chat flow until all existing modes, streaming, image/video generation, attachments, history and citations pass regression tests on both web and Android. Provider failures must have clear fallback and error states.

## 8. Delivery phases

- Phase A: document and test the current provider routes and capabilities; no behaviour change.
- Phase B: implement a shared provider registry and API Manager with secure credential handling.
- Phase C: add local model catalogue, download verification and runtime adapter.
- Phase D: add agent registry, permissions and sandboxed tool execution.
- Phase E: connect University, engineering labs, Shamayim, Universe and games to tested specialist agents.
- Phase F: evaluate the barAngel model family and release workstation/server/mobile variants.

Each phase needs automated tests, a feature parity check and an installable APK before it is called complete.
