# barAngel Independent Development Engine

## Purpose

The Independent Development Engine is the barAngel-owned orchestration layer for research, engineering, learning, software development, media creation and SHAMAYIM projects. It must preserve the barAngel identity and must not become dependent on one hosted AI provider, one external agent, or one framework.

## Existing source map

| Area | Source files | Responsibility |
|---|---|---|
| Application shell and navigation | `index.html`, `app.js`, `core.js`, `style.css` | Views, navigation, shared helpers, icons and application shell |
| Wonder AI chat | `chat.js`, `chat.py`, `prompts.py`, `llm_engine.py` | Chat experience, prompt construction and model/provider routing |
| Specialist bots | `agents.js`, `agent_engine.py`, `research-workspace.js` | Frontend agent profiles, backend agent registry and specialist workspaces |
| Research and knowledge | `workspace.js`, `source_engine.py`, `search.py`, `learning_memory.py`, `data/barangel_knowledge.json` | Multi-source research, learning, memory and the canonical barAngel knowledge pack |
| Images and video | `studio.js`, `gen.js`, `image.py`, `video.py`, `media.py`, `data/visual_library.json` | Creative studio, generation adapters and visual reference policy |
| Technology and projects | `technology.json`, `data/technology.json`, `data/barangel_projects.json` | Engineering fields, research directions and project atlas |
| Universe and Kingdom | `universe.json`, `data/universe.json`, `kingdom.json`, `data/site.json` | SHAMAYIM concepts, world-building and barAngel institutions |
| Administration and integrations | `admin.html`, `admin.js`, `ai-admin.js`, `integrations.py`, `integrations-admin.js`, `apis.py` | Provider settings, integration controls and administrative APIs |
| Deployment | `api/index.py`, `vercel.json`, `requirements.txt` | Vercel Python entry point and production configuration |

## Core design rules

1. **Provider independence:** route through adapters and a configurable provider registry. A provider outage must not disable the application shell, local knowledge tools or other providers.
2. **Internal specialist roles:** Chief Architect, Research Intelligence, Engineering Design, Software Architect, Model Research, Knowledge Librarian, Virtual University Faculty, African Innovation Scout, AfroWonder, SHAMAYIM Creative Director and Evidence & Quality Reviewer are internal role definitions. External APIs may supply model inference but do not own these roles.
3. **Evidence discipline:** separate established facts, design proposals, assumptions and unvalidated concepts. Keep citations and source licences with research outputs.
4. **Learning first:** support pasted notes, user-provided documents, course outlines, papers and YouTube lesson references. Explain from first principles, then produce examples, exercises and revision questions. Never claim to have watched or read material that was not actually retrieved.
5. **Engineering workflow:** problem → requirements → first-principles analysis → concepts → calculations → CAD/CAE → prototype → test → review → iteration. Include safety, cost, maintainability and local context.
6. **Open-source reuse:** prefer permissively licensed, actively maintained repositories. Verify each project's licence, model weights, dependencies, hardware requirements and commercial-use conditions before integrating or distributing it. A public GitHub repository is not automatically a free hosted API.
7. **SHAMAYIM canon:** preserve the user's African-rooted, cinematic, realistic and God-centred creative direction. Mark speculative technology and fictional world-building as concepts, not validated engineering.

## Open-source ecosystem

The Workspace → GitHub AI & APIs catalogue includes discoverable projects for:
- Local AI runtimes and model-serving: Ollama, llama.cpp, Transformers, vLLM and LiteLLM.
- Agents and knowledge retrieval: LangGraph, LlamaIndex and MCP reference servers.
- Image and video workflows: ComfyUI, Wan2.1, LTX-Video and Open-Sora.
- CAD, 3D and engineering: Blender, FreeCAD, OpenSCAD, LibreCAD, Open CASCADE, OpenFOAM and KiCad.
- Documents and productivity: ONLYOFFICE DocumentServer.
- Public API discovery: public-apis and free-for-dev.

The catalogue links to upstream repositories and supports live public GitHub search. It does not silently clone, host or execute third-party code on Vercel. Large AI models and CAD/CAE toolchains should be installed on a suitable local PC or workstation, with licences and hardware requirements checked first.

## Next engineering milestones

- Add a secure, explicit project workspace for source files, tasks, test results and design decisions.
- Add user-controlled document ingestion with extracted text, page references and source metadata.
- Add a local agent runtime for Ubuntu and Android companion workflows, independent of hosted provider uptime.
- Add provider health checks, per-provider timeouts, retry/fallback policy and transparent capability reporting.
- Add reproducible integration tests for chat, uploads, research, agent routing, media generation and mobile navigation.
- Add CAD/CAE hand-off workflows that export interoperable files and keep source projects under the user's control.

## Important deployment boundary

The production web app is a lightweight orchestration and user-interface layer. It should not attempt to bundle every large open-source AI model, video model, CAD suite or desktop application into a Vercel deployment. Use the web app for coordination and remote APIs; use a separately installed local runtime or workstation for heavy compute and desktop engineering tools.
