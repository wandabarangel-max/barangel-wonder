# barAngel Wonder AI — Independent Intelligence Architecture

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


## Target layered architecture (L2–L6)

The L2–L6 system is an architectural map across the existing Wonder modules, not a second application or a parallel Flask server. Existing public APIs and frontend contracts remain the compatibility boundary while internal services are progressively connected.

### Layer responsibilities and current module ownership

| Layer | Responsibility | Existing implementation / integration point |
|---|---|---|
| L2 — Knowledge acquisition | Federated discovery, read-only retrieval, source normalisation, provenance, deduplication and source-quality labels | `wonder_resource_engine.py`, `search.py`, `source_engine.py`, Learning Network; the hardened reference collector in `scripts/barangel_wonder.py` supplies the explicit source-policy pattern |
| L3 — Planning and agents | Intent decomposition, agent selection, task plans, tool selection and workflow state | `agent_engine.py`, `barangel_core.py`, `prompts.py`, `agent_control.py` |
| L4 — Execution and model gateway | Provider selection/fallback, tool execution, code and engineering tasks, media task submission | `llm_engine.py`, `apis.py`, `chat.py`, `image.py`, `video.py`, `blood.py` |
| L5 — Knowledge, study and memory | Persistent learning resources, owner-approved notes, curriculum, revision and retrieval | Learning Network routes, `learning_memory.py` (where present), University modules and storage adapters |
| L6 — Application gateway and operations | Stable HTTP API, authentication, rate limits, health, diagnostics, job lifecycle and observability | `app.py`, `api/index.py`, `auth.py`, `store.py`, deployment configuration |

### Request flow

A user request should follow one observable path:

1. **Gateway:** validate request shape, identity/owner context, size and rate limit.
2. **Planner:** classify the task and choose a specialist agent or direct path.
3. **Acquire context:** use L2 discovery only when required; normalise each result through the shared source record contract and retain URL, publisher, date, licence and retrieval time when available.
4. **Execute:** call the L4 model/tool adapter. Provider selection and fallback stay centralised; agents must not contain provider-specific HTTP calls.
5. **Validate:** check the result against task requirements, source provenance and output type. Mark unverified claims and failed operations explicitly.
6. **Persist:** save only appropriate owner-approved resources, study progress or explicitly requested memory through L5.
7. **Respond:** return a stable response envelope with result, sources, task state and actionable errors.

### Stable internal contracts

- **Source record:** `title`, `url`, `snippet`, `source`, `publisher`, `author`, `published_at`, `retrieved_at`, `licence`, `evidence_type`. Missing metadata remains null or unknown; never fabricate it.
- **Task record:** `id`, `kind`, `status` (`queued`, `running`, `succeeded`, `failed`, `cancelled`), `created_at`, `updated_at`, `input_ref`, `result_ref`, `error`, `provider`. A queued media task is not a completed render.
- **Provider adapter:** capability declaration, readiness check, submit/generate method, normalised result, bounded timeout and provider-specific error mapping.
- **API response:** `ok`, `data` or `error`, plus optional `sources`, `task` and `meta`. Existing endpoint payloads must remain backward compatible during migration.

### Architectural improvements and boundaries

- Keep one Flask application and one Vercel entrypoint. Do not create competing servers or duplicate chat, search, memory or provider registries.
- Keep business logic in service modules; Flask routes should validate input, call a service and serialise its result.
- Keep provider-specific details behind adapters in the existing provider registry. A model being configured is not proof that it can generate successfully.
- Use a shared source normaliser and deduplication policy. Preserve original URLs and rights metadata; discovery does not imply permission to download, embed or republish.
- Keep source access read-only by default. The L2 reference collector's exact-host HTTPS checks are a policy baseline, but its host list must not silently be imposed on existing federated APIs that have their own documented endpoints. Each connector must declare its own permitted hosts and redirect policy.
- Separate short request/response work from long-running media and GPU jobs. Use an external durable queue and worker when available; in-memory queues are development-only and cannot promise execution across serverless cold starts.
- Store durable user data in a persistent database/object store. Treat `/tmp` and process memory as disposable caches, not durable memory.
- Keep secrets server-side. Admin write operations require authentication and authorisation; public read-only discovery can remain available under bounded quotas.
- Add correlation IDs, structured task states and provider diagnostics without returning credentials or raw secret-bearing headers.
- Keep frontend routes stable. Introduce new service contracts behind existing endpoints, then migrate one feature at a time with regression tests.

### Deployment topology

```text
Wonder Web / Android
        |
        v
Vercel Flask Gateway (api/index.py -> app.py)
        |
        +--> Planner / Specialist Agents
        |         |
        |         +--> L2 Source & Research Services
        |         +--> L4 Model / Tool / Media Adapters
        |         |
        |         v
        +--> L5 Learning & Memory Services
        |
        +--> Durable task store / external GPU workers (optional)
        |
        +--> Supabase or other configured persistent storage
```

Vercel remains the primary web/API deployment. GPU workers, external model hosts and storage services are optional integrations and must pass authenticated health checks before being treated as active. A notebook being linked to GitHub does not itself make it a running worker; the worker must expose a reachable service, authenticate requests and report actual hardware/model readiness.

### Migration and acceptance gates

1. **Baseline and compatibility:** capture current route contracts and run existing Python, frontend and deployment checks before changing internals.
2. **L2 integration:** route source discovery through the shared source contract; test allowed providers, redirect handling, deduplication, timeouts and source metadata.
3. **L3 planning:** add deterministic task plans and agent selection behind existing chat/agent interfaces; test ambiguous and multi-step requests.
4. **L4 execution:** unify model/tool adapters and fallback reporting; test each configured provider separately. Never return a fabricated success when all providers fail.
5. **L5 persistence:** connect resources, study progress and memory to durable owner-scoped storage; test restart and cross-session retrieval.
6. **L6 operations:** add task status, correlation IDs and health diagnostics; test serverless cold starts and external worker outages.
7. **Release:** merge only after CI passes, verify Vercel production deployment and smoke-test the existing home page, navigation, chat, study, media and generation entry points.

A layer is **integrated** only when a real application path calls it and an automated test exercises that path. A design document, standalone self-test or configured API key alone does not qualify as a working integration.
