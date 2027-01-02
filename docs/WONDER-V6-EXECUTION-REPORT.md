# Wonder v6 standalone runtime — execution and integration record

Date: 2027-01-02

## What was executed

The owner-supplied `barangel_wonder.py` was compiled and executed in an isolated temporary working directory. Its scaffold command was run there, not against the existing production website.

- Built-in self-test: **40 checks passed** after fixing one intent-priority defect.
- Specification command: emitted the seven-layer L0–L6 architecture.
- Prompt command: emitted all 20 specialist system prompts.
- Heartbeat command: executed once and returned `NOTHING / IDLE` because no work was due.
- Routing exercise: all 16 intent routes were exercised with a deterministic local test double; all returned epistemes footers.
- Specialist exercise: all 20 direct specialist prompt definitions were loaded and route-validated.
- Local HTTP smoke test: health and public shell returned HTTP 200; protected endpoints rejected missing bearer tokens; authenticated W-machine returned 7 for 3+4; gate, media-plan, study, audit and ledger endpoints responded; media dispatch remained `AWAITING_CONFIRM` without confirmation.

## Defect found and corrected

The original intent keyword order routed `explain this scripture passage` to the generic `learn` specialist before reaching the scripture keyword. Scripture/prayer/doctrine terms now precede generic teaching/explanation terms. A regression check was added, increasing the built-in test count from 39 to 40.

## Important runtime boundaries

- The AI waterfall was **not** verified against live Groq, Gemini, Cloudflare, OpenRouter or Ollama credentials. Prompt execution tests used a deterministic local test double. Provider keys were not embedded in source.
- The 90-second planner wall-clock and 40,000-token ceiling are declared, but this version does not fully enforce a shared end-to-end token budget across provider calls. Provider calls can each use their own timeout.
- The media router records confirmed jobs in a local queue; it does not itself run a GPU worker or render a video.
- The local standard-library HTTP server is a standalone reference runtime, not the existing Flask/Vercel production backend. It must not replace the current app entry point, frontend shell, requirements, workflows, or locked source allowlists.
- The included browser shell stores an optional bearer token in browser local storage. Do not deploy that shell as the production client without a security review and a safer authentication flow.
- Public deployment requires HTTPS/reverse-proxy protection and a strong `WONDER_TOKEN`; the built-in server is not a TLS server.

## Safe use

Run the standalone self-test from the repository root:

```bash
python scripts/barangel_wonder.py selftest
```

Print the architecture and specialist prompts:

```bash
python scripts/barangel_wonder.py spec
python scripts/barangel_wonder.py prompts
```

The reference script is preserved under `scripts/` for controlled testing. It is not wired into the live Flask/Vercel request path. Production integration should be a separate reviewed patch that reuses existing Wonder AI authentication, provider routing, storage, and frontend.
