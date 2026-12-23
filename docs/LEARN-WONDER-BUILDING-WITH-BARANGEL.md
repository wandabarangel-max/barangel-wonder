# Learn Programming and AI by Building Wonder AI

This is the practical learning path for the project owner and contributors. It is deliberately attached to the real Wonder AI codebase: every lesson should produce or explain a working project improvement. The development agent may move faster than the learner; explanations and checkpoints remain available without slowing engineering execution.

## Learning contract

- Build the real product; do not create toy replacements that drift from production.
- Explain important files, functions, data flow, dependencies, tests and design trade-offs.
- Teach from first principles, then move to advanced implementation.
- Separate code that is already running from planned architecture.
- Use small, reviewable commits and run relevant tests after changes.
- Never paste API secrets into source code, public chat, or Git commits.
- The learner may ask for a deeper explanation of any file or concept without stopping parallel implementation work.

## The Wonder AI code map

| Area | Main files | What to learn |
|---|---|---|
| Web experience | `index.html`, root CSS and JS modules | HTML structure, CSS layout, events, navigation and state |
| AI provider gateway | `apis.py`, `chat.py`, `llm_engine.py` | HTTP, adapters, retries, routing, model contracts and errors |
| Identity and prompt context | `barangel_core.py`, `prompts.py`, `data/barangel_knowledge.json` | system prompts, structured knowledge, retrieval and provenance |
| Specialist agents | `agent_engine.py`, `agents.js` | roles, tool permissions, planning, orchestration and validation |
| Knowledge and resources | `search.py`, `data/`, Learning Network | indexing, metadata, source quality and licence handling |
| Backend | `api/`, `store.py`, `supabase-client.js` | APIs, persistence, authentication, access control and sync |
| Android | `mobile/`, Capacitor bridge | native/web boundary, Android packaging, lifecycle and permissions |
| Native core | `native/wonder-core/` | Rust types, capability state, validation and cross-platform logic |
| Engineering labs | workshop, inventor-lab, simulation and CAD modules | interactive 3D, simulation, numerical methods and engineering workflows |

## Track 1 — Programming foundations

### Module 1: How a computer programme works
- Inputs, processing, state, outputs and side effects.
- Files, folders, source code, dependencies, compilers and runtimes.
- How a browser loads the Wonder application.
- Practical task: trace a button from its HTML element to its JavaScript handler and resulting view.

### Module 2: HTML, CSS and JavaScript
- Semantic HTML, DOM, selectors, events and accessibility.
- Layout, responsive design, CSS variables and component boundaries.
- JavaScript functions, objects, arrays, promises, async/await and error handling.
- Practical task: add a small, accessible UI improvement to an existing Wonder page without changing the website's mobile/desktop behaviour.

### Module 3: Python and backend services
- Types, functions, modules, exceptions, files and JSON.
- HTTP requests, REST APIs, Flask routes and validation.
- Databases, SQL, authentication and row-level security.
- Practical task: trace a Wonder chat request from the UI to the backend and back.

### Module 4: Git and software quality
- Repository, branch, commit, pull request, merge and rollback.
- Diffs, code review, regression testing and CI.
- Practical task: create a branch, make a small change, run tests and inspect the resulting diff.

## Track 2 — AI engineering

### Module 5: What an AI model is
- Tokens, tokenisation, embeddings, context windows and inference.
- Parameters, layers, attention and transformer architecture.
- Training, fine-tuning, quantisation, evaluation and inference are different operations.
- Practical task: compare two model manifests and explain size, licence, quantisation, context and target hardware.

### Module 6: Model APIs and provider-independent routing
- API endpoint, request schema, authentication, response schema and rate limits.
- Why provider adapters exist and how fallbacks should work.
- Server-side secrets, key rotation, abuse limits and cost controls.
- Practical task: add a provider through the existing authenticated Admin API Manager, test it, and verify fallback without exposing the key to the Android client.

### Module 7: Retrieval and knowledge systems
- Documents, chunks, metadata, embeddings, vector search and reranking.
- Source attribution, conflicting sources, freshness and licences.
- Owner canon versus external research versus unverified assistant proposals.
- Practical task: add a barAngel resource with source, licence, date and topic tags, then retrieve it in a relevant assistant workflow.

### Module 8: AI agents
- Agent role, instructions, tools, state, planning, execution and evaluation.
- Least privilege, human approval and audit trails.
- Specialist routing and multi-agent coordination.
- Practical task: extend a specialist agent with a bounded task and tests.

### Module 9: Building and evaluating barAngel models
- Open-weight model selection and licence review.
- Dataset curation, deduplication, contamination checks and evaluation sets.
- Retrieval-augmented generation, supervised fine-tuning and preference optimisation.
- Training compute, checkpointing, experiment tracking and quantisation.
- Practical task: establish a baseline benchmark before fine-tuning. Do not claim a barAngel foundation model exists until trained weights and reproducible evaluations are produced.

## Track 3 — Android and local intelligence

### Module 10: Android app architecture
- Android app lifecycle, activities, WebView, native bridge and permissions.
- Capacitor plugins, Kotlin, Gradle, APK and AAB.
- Device storage, network changes, background work and battery constraints.
- Practical task: build the app, inspect the APK identity and verify the installed app on a physical device.

### Module 11: Local AI
- GGUF, llama.cpp, model files, quantisation and context memory.
- Download integrity, checksums, resumable downloads and private app storage.
- Device RAM, free storage, thermal limits, battery and tokens/second.
- Practical task: benchmark a small model on the actual target phone before making it a default.

### Module 12: Hybrid intelligence
- Local-first data and offline queues.
- Cloud model routing, local model fallback and sync conflict handling.
- Clear user indication of online/offline capability.
- Practical task: save a study item offline, restart the app, reconnect and verify safe sync.

## Track 4 — Engineering, simulation and creation

### Module 13: Python for engineering
- Numerical calculations, units, plotting, data handling and reproducible notebooks.
- Practical task: build a checked engineering calculator with input validation and unit tests.

### Module 14: CAD, 3D and simulation
- Coordinate systems, geometry, meshes, constraints, kinematics and physics.
- CAD versus visualisation versus simulation versus validated engineering analysis.
- Practical task: model and simulate a simple mechanism, state assumptions and compare results with hand calculations.

### Module 15: Mechanical engineering workshop
- Materials, manufacturing, welding, machining, tolerances and measurement.
- Risk assessment, guarding, electrical safety and test planning.
- Practical task: create a workshop procedure and a test record for a small mechanism.

### Module 16: Robotics and mechatronics
- Sensors, actuators, microcontrollers, feedback, control loops and communication.
- Practical task: design a sensor-to-actuator workflow and test it in simulation before hardware.

## Working method

For each meaningful change, provide:
1. **Objective:** what user-visible or engineering problem is being solved.
2. **Concept:** the programming or AI principle behind the change.
3. **Code map:** files and functions changed, and why.
4. **Implementation:** the actual code change.
5. **Verification:** tests, build output and what they prove.
6. **Limitations:** what remains unimplemented or unverified.
7. **Study checkpoint:** a short explanation, example or optional challenge.

The project can progress at engineering speed. Study checkpoints are concise by default and can be expanded on request. Never delay a critical build or fix merely to wait for a lesson response.

## Current baseline for this learning path

The repository already has a shared web experience, a Capacitor Android shell, a Python backend and API registry, a canonical barAngel knowledge pack, a specialist agent registry, a Rust core foundation, University and engineering learning modules, and CI workflows. Some capabilities are documented or partially implemented rather than fully operational. The next step is to inspect, build and test each capability before marking it complete.
