# GitHub AI and free public API library

Wonder AI's Workspace → GitHub AI & APIs tab links to public repositories and includes a live search endpoint backed by GitHub's public REST API. The search route is unauthenticated, cached for ten minutes per query, rate-limited by Wonder, and returns repository metadata only. It does not clone or execute third-party code.

## Open-source AI building blocks

| Repository | Purpose | Notes |
|---|---|---|
| https://github.com/ollama/ollama | Local model runner and local HTTP API | Runs on the owner's computer; model weights consume storage and RAM. |
| https://github.com/ggml-org/llama.cpp | Quantised local inference | Useful for CPU and edge-device research. |
| https://github.com/huggingface/transformers | Model architectures and tokenizers | Check each model's own licence and weights terms. |
| https://github.com/vllm-project/vllm | High-throughput model serving | Typically requires a capable Linux/GPU environment. |
| https://github.com/BerriAI/litellm | Unified model API gateway | Can simplify provider routing; hosting and upstream API use still have costs/quotas. |
| https://github.com/langchain-ai/langgraph | Stateful agent orchestration | Framework code is not a hosted model API. |
| https://github.com/run-llama/llama_index | Retrieval and knowledge-base tooling | Useful for RAG and document workflows. |
| https://github.com/modelcontextprotocol/servers | MCP tool-server examples | Review each server and permissions before connecting. |
| https://github.com/github/github-mcp-server | GitHub tools for AI agents | Requires an appropriately scoped GitHub connection. |
| https://github.com/Comfy-Org/ComfyUI | Visual model workflow engine | Local compute and model licences apply. |
| https://github.com/openai/whisper | Speech recognition research and software | Model execution requires local or hosted compute. |
| https://github.com/open-webui/open-webui | Self-hosted model interface | A separate interface; not a free hosted inference quota. |

## Free/public API discovery repositories

- https://github.com/public-apis/public-apis — community list of public APIs (MIT licence).
- https://github.com/public-api-lists/public-api-lists — searchable public API catalogue and JSON API (MIT licence).
- https://github.com/ripienaar/free-for-dev — catalogue of developer services with free tiers.

A repository's public visibility does not mean every service it lists is free, reliable, or unrestricted. Check terms, quotas, authentication, licence and data policies before connecting.

## Public data APIs already used by Wonder

- Wikipedia / MediaWiki search.
- OpenAlex scholarly works.
- Internet Archive collections.
- DuckDuckGo Instant Answers.
- Wikimedia Commons image search with licence/artist metadata.
- YouTube search through a best-effort public Piped fallback; official YouTube API remains optional.
- GitHub public repository search via `GET /api/github/repos?q=...`.

## Useful public APIs to evaluate next

- Crossref DOI metadata: https://api.crossref.org/swagger-ui/index.html
- arXiv paper search: https://info.arxiv.org/help/api/index.html
- Open Library books: https://openlibrary.org/developers/api
- Open-Meteo weather: https://open-meteo.com/en/docs
- Hugging Face Hub API: https://huggingface.co/docs/hub/api

These are documented candidates; they are not represented as live Wonder endpoints until separately implemented and tested.

## GitHub Models status

GitHub Models' playground, catalogue, inference API and BYOK service were retired on 30 July 2026. Wonder therefore uses GitHub's public repository API for code discovery, not the retired GitHub Models inference API. See the official [GitHub retirement notice](https://github.blog/changelog/2026-07-30-github-models-is-now-retired/).

## Safety and operations

- Public GitHub search has unauthenticated rate limits; Wonder caches successful results for ten minutes and has its own request limit.
- The search endpoint returns metadata and links only. It never runs downloaded repository code.
- Open-source code does not imply free hosting, free model inference, or permission to use model weights commercially.
- Provider keys belong in private backend environment settings or authenticated Admin API Manager, never in public JavaScript or repository files.
