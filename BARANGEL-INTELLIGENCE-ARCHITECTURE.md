# barAngel Wonder AI — Independent Intelligence Architecture

## Canonical barAngel identity

The canonical source is `data/barangel_knowledge.json`. It defines barAngel the King as the royal founder persona and servant-leadership archetype within the BARANGEL SHAMAYIM creative universe, not a claim of governmental or hereditary sovereignty. It connects barAngel (vision), SHAMAYIM (God-centred foundation), Wonder AI (developing intelligence) and the digital universe (experience environment). The canonical visual direction is African-rooted Afro-royal cinematic realism using metallic gold, deep sapphire, jasper, onyx and ivory—not default English/European monarchy aesthetics. The companion human-readable atlas is `docs/BARANGEL-CANON-AND-PROJECT-ATLAS.md`; the repository resource inventory is `docs/BARANGEL-RESOURCE-MAP.md`.

## What Wonder owns

Wonder's differentiating intelligence is implemented as its own software layer:

- \`barangel_core.py\`: loads the owner-authored identity, SHAMAYIM foundation, project atlas and truth-status rules.
- \`prompts.py\`: personality and operating-mode contract used for every model request.
- \`agent_engine.py\`: specialist agent registry, including Chief Architect, Research Intelligence, Engineering Design, Software Architect, Model & LLM Researcher, Knowledge Librarian, Virtual University Faculty, African Innovation Scout, Creative Director and Evidence & Quality Reviewer.
- \`llm_engine.py\`: provider-independent generation facade. The current implementation routes through the configured provider adapters in \`apis.py\` and \`chat.py\`.
- \`search.py\` and the Learning Network: source discovery and resource memory.

The Admin dashboard's **Wonder Core** tab reports readiness and lets the owner manage custom agents. Admin → Pages now exposes \`barangel_knowledge.json\` and \`barangel_projects.json\` so the owner can update the canonical personality and project context.

## API control centre

Admin → API Manager contains the built-in chat, image, video and speech provider records. Providers are independently enabled, tested and ordered. The new adapter choices include ModelScope image and video adapters. Admin → Integrations contains Metricool and Gmail connection flows. Other service readiness (GitHub, web search and YouTube) appears in Wonder Core.

Never place provider credentials, OAuth refresh tokens, vault keys or passwords in public frontend files or public GitHub commits. API Manager credentials are sent to the authenticated backend; use persistent backend storage or private environment secrets.

## What "independent AI" means

There are several separable layers:

1. **Owned personality and policy** — Wonder's identity, response style, truth discipline and engineering method.
2. **Owned knowledge and memory** — barAngel documents, project atlas, source metadata and owner-approved learning memory.
3. **Owned agents and tools** — specialist roles, planning, retrieval, tool calling, validation and workflows.
4. **Owned model gateway** — interchangeable adapters for hosted APIs and local inference.
5. **Foundation model** — the neural-network weights that generate language. At present, Wonder calls external or local models; it does not yet own a trained foundation model.

The first four layers can be developed as barAngel software now. For local inference, install Ollama or llama.cpp on an Ubuntu computer and configure an OpenAI-compatible endpoint. The existing Ollama provider entry is a starting adapter, not proof that a local model is installed.

Training a new foundation model from scratch is a separate research programme requiring licensed datasets, evaluation, substantial compute, model training and safety testing. A practical path is to start with open-weight models, benchmark them against barAngel tasks, then build retrieval and fine-tuning workflows where the model licence permits.

## Validation

Before deployment, test:
- Python syntax and Flask route registration.
- Core status and agent registry endpoints under Admin authentication.
- Custom agent save/reload after backend restart.
- Prompt assembly with and without a custom agent.
- Every provider's health and actual generation separately.
- Source provenance and licence metadata.
- Local model endpoint connectivity and fallback behaviour.

A green configuration status means a credential is present; it does not guarantee a successful model generation.
