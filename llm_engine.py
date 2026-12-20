"""Provider-independent Wonder LLM orchestration facade.

The model is replaceable. Personality, retrieval, agent selection, tools and memory
remain Wonder-owned code. Current inference delegates to configured adapters in chat.py.
"""
from __future__ import annotations

def available_backends():
    import apis
    return [{"id": r.get("id"), "name": r.get("name"), "model": r.get("model"),
             "type": r.get("type"), "ready": bool(apis.ready(r))}
            for r in apis.registry() if r.get("type") == "chat"]

def generate(messages, mode="general", agent=None, images=None, web=False, memory_context="",
             max_tokens=1800, temperature=0.65):
    import chat
    return chat.route_chat(messages, mode=mode, agent=agent, images=images, web=web,
                           memory_context=memory_context, max_tokens=max_tokens,
                           temperature=temperature)

def architecture_status():
    return {
      "orchestration": "barAngel-owned Python modules",
      "personality": "barangel_core.py + owner knowledge pack",
      "agents": "agent_engine.py",
      "retrieval": "source_engine.py, search.py and Learning Network",
      "inference": "replaceable adapters in apis.py / chat.py",
      "local_model_runtime": "Ollama-compatible endpoint is catalogued; local runtime must be installed and reachable",
      "independent_foundation_model": False,
      "note": "Wonder owns the orchestration and identity code; foundation-model weights and training are separate research and compute projects."
    }
