# BARANGEL RESOURCE MAP
Version: 1.0
Purpose: identify existing project knowledge resources and where Wonder AI should load them from.

## Canonical runtime resources

| Resource | Purpose | Current role |
|---|---|---|
| `data/barangel_knowledge.json` | Identity, SHAMAYIM, King persona, five pillars, technology, Kingdom, University, truth protocol | Canonical AI context; loaded by prompts and barAngel core |
| `data/barangel_projects.json` | Structured project atlas and status labels | Project status and agent context |
| `data/technology.json` | Technology domains, learning and research pathways | Technology page content |
| `data/kingdom.json` | Kingdom institutions and industry pillars | Kingdom page content |
| `data/universe.json` | Cinematic and digital-world concepts | Universe page content |
| `data/visual_library.json` | Visual categories and source-search terms | Visual discovery reference |
| `data/media_models.json` | Image/video model options and limits | Media capability context |
| `data/barangel_channels.json` | Owner-approved channels | Curated media directory |
| `data/barangel_articles.json` | Owner-approved publications | Curated reading directory |

## Runtime integration

- `barangel_core.py` loads canonical knowledge and project atlas and composes a personality/system contract.
- `prompts.py` injects canonical knowledge, project index, visual reference catalogue, media model options and owner-approved channels/publications into Wonder AI prompts.
- `agent_engine.py` supplies built-in specialist agents and custom agent loading.
- `BARANGEL-INTELLIGENCE-ARCHITECTURE.md` documents the owned identity, knowledge, agent, retrieval and model-gateway layers.
- `README.md` describes the website, Android, backend, University, media, Admin and local Ubuntu lab.

## Existing specialist roles

The current agent registry includes Chief Architect, Research Intelligence, Engineering Design, Software Architect, Model & LLM Researcher, Knowledge Librarian, Virtual University Faculty, African Innovation Scout, AfroWonder, SHAMAYIM Creative Director and Evidence & Quality Reviewer. The Kingdom Architect role is being added to translate the royal founder vision into useful, measurable institutions and programmes.

## Research and learning resources

- University content: `university.js`, curriculum and lesson data, study bots and flashcard logic.
- Technology: `data/technology.json`, engineering centre and inventor-lab modules.
- Media: Media Hub, channels, video playback, resource scout and visual discovery modules.
- AI: `apis.py`, `chat.py`, `llm_engine.py`, `agent_engine.py`, `prompts.py` and the Admin API Manager.
- Workshops: Three.js workshop, Ubuntu engineering setup scripts, Python examples and simulation catalogue.
- Kingdom and Universe: `data/kingdom.json`, `data/universe.json` and their existing page modules.
- Android: `mobile/` packages the shared frontend; native capabilities are extended through the Capacitor bridge.
- Desktop: `desktop/` and the installer workflows provide a separate desktop distribution path.

## Resource ingestion rules

1. Search for a resource before adding a duplicate.
2. Prefer original publishers, official documentation, open textbooks, research papers and primary sources.
3. Record source title, creator/publisher, URL, date, licence and topic tags.
4. Distinguish open access from open licence and from public visibility.
5. Store metadata and links where redistribution is not permitted; do not copy restricted books, videos or articles.
6. Use owner approval for public channels, articles, image slots and shared catalogue publishing.
7. Keep uploaded project material private until the owner explicitly publishes it.
8. Label each item as owner canon, external source, research note, concept, software implementation or validated result.
9. Do not place credentials, passwords, personal secrets or private account records in the knowledge corpus.
10. Do not generate new decorative images as a substitute for sourcing real educational and engineering resources.

## Known gaps

- A canonical source inventory is present, but not every prior conversation attachment or every external resource has been ingested.
- Existing chat context is not automatically a licence to redistribute copyrighted media.
- User Library assets must be explicitly imported into the Wonder image/resource vault before the website can use them.
- Provider/API entries must pass real connection tests before being labelled connected.
- A model listed in a catalogue is not installed or benchmarked until that is verified on the target device.
- A documented agent role is not an active deployed agent until its execution path, tools, permissions and tests are implemented.
