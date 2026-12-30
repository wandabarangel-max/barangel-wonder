# WonderFlow — AI workflow language proposal

WonderFlow is the proposed declarative language for describing AI agents, model routes, tools, data pipelines and evaluations inside Wonder AI. It is separate from Blood: Blood is a general-purpose language; WonderFlow describes AI workflows.

## Design principles
- Explicit model/provider and budget constraints.
- Tools must be registered and permissioned; no hidden browser, shell or file access.
- Inputs and outputs have declared types.
- Workflow steps are auditable, traceable and retryable.
- Human approval is required for external actions and purchases.
- Model fallback is explicit, not silent.
- No API keys or credentials in source files.

## Proposed syntax

    workflow MechanicalResearch {
      input topic: Text
      model researcher = route("free-chat")
      tool web = approved_search

      step sources = web.search(topic)
      step analysis = researcher.summarize(sources)
      output report: Markdown = analysis
    }

    agent EngineeringTutor {
      model = route("free-chat")
      tools = [approved_search, course_library]
      policy = "cite_sources"
      memory = "user_workspace"
    }

## Runtime roadmap
1. Formal grammar and parser.
2. Typed intermediate representation.
3. Capability and permission checker.
4. Workflow scheduler and trace store.
5. Provider adapters for connected models.
6. Evaluation harness and safe human approval gates.

This is a language specification proposal only. No WonderFlow execution engine is claimed in this release. The name can be changed before implementation if the owner chooses a different language name.
