/* Wonder Core Admin: barAngel personality, project canon, agent registry and API inventory. */
(function () {
  const BW=window.BW, $=BW.$, esc=BW.esc;
  let cachedAgents=[];
  function install(){
    const tabs=$("#a-tabs",$("#a-root")); if(!tabs||$("#a-wonder-core-tab",tabs)) return;
    const b=document.createElement("button"); b.id="a-wonder-core-tab"; b.dataset.wonderCoreAdmin="1"; b.textContent="Wonder Core"; tabs.appendChild(b);
  }
  async function render(){
    const body=$("#a-body"); if(!body) return;
    body.innerHTML='<div class="banner"><b>barAngel Intelligence Core.</b> Wonder-owned personality rules, project knowledge, specialist agents and replaceable model adapters. The orchestration code is ours; foundation-model weights remain separately supplied by open models or providers.</div><div id="wc-status" class="mut">Loading core status…</div><div id="wc-inventory"></div><section class="card"><h3 class="gold">Personality & project canon</h3><p class="mut">The canonical identity, SHAMAYIM foundation, universe architecture, engineering mission and project-status labels are stored in owner-editable JSON files. Edit them in Admin → Pages → barangel_knowledge or barangel_projects. Keep concepts, research targets and validated results distinctly labelled.</p><div class="btns"><button class="btn gold" id="wc-edit-knowledge">Edit personality & knowledge</button><button class="btn" id="wc-edit-projects">Edit project atlas</button></div></section><section class="card"><h3 class="gold">Specialist agent registry</h3><p class="mut">Built-in agents are defined in our Python code. Custom agent definitions can be edited here and saved to the backend registry.</p><div id="wc-agent-list"></div><label class="f">Custom agents JSON</label><textarea id="wc-agents-json" rows="12" spellcheck="false" style="font-family:monospace;font-size:.8rem"></textarea><div class="btns"><button class="btn gold" id="wc-save-agents">Save custom agents</button><button class="btn" id="wc-reset-agents">Clear custom agents</button></div><div id="wc-agent-result" class="mut"></div></section><section class="card"><h3 class="gold">Independent LLM roadmap</h3><ol><li>Own personality, project memory, agent definitions and tool orchestration — implemented in Wonder code.</li><li>Own source retrieval, provenance, ranking and citations — build on the existing Learning Network and research endpoints.</li><li>Provider adapters — keep API providers interchangeable and configure them in Admin → API Manager.</li><li>Local inference — connect Ollama or llama.cpp on an Ubuntu computer, then test small quantized models against the same API contract.</li><li>Independent model research — evaluate open-weight models, datasets, training methods, hardware and licensing before attempting fine-tuning or pretraining.</li></ol><p class="mut">A fully independent foundation model is a separate, compute-intensive research project. We can own the software system before owning model weights.</p></section>';
    $("#wc-edit-knowledge").onclick=()=>{const b=BW.$$('#a-tabs [data-t]').find(x=>x.dataset.t==="pages");if(b){b.click();setTimeout(()=>{const c=BW.$$('#a-body [data-p]').find(x=>x.dataset.p==="barangel_knowledge");if(c)c.click();},100);}};
    $("#wc-edit-projects").onclick=()=>{const b=BW.$$('#a-tabs [data-t]').find(x=>x.dataset.t==="pages");if(b){b.click();setTimeout(()=>{const c=BW.$$('#a-body [data-p]').find(x=>x.dataset.p==="barangel_projects");if(c)c.click();},100);}};
    $("#wc-save-agents").onclick=saveAgents;
    $("#wc-reset-agents").onclick=()=>{if(!confirm("Clear all custom agents? Built-in barAngel agents remain."))return;$("#wc-agents-json").value="[]";saveAgents();};
    await loadStatus(); await loadAgents();
  }
  async function loadStatus(){
    const box=$("#wc-status"), inventory=$("#wc-inventory");
    try{
      const s=await BW.api("/api/admin/core/status");
      box.innerHTML='<div class="kv"><span>Project records</span><b>'+s.project_count+'</b><span>Specialist agents</span><b>'+s.agent_count+'</b><span>Chat model adapters</span><b>'+s.providers.length+'</b><span>Core architecture</span><b class="ok">Loaded</b></div>';
      const groups={};(s.providers||[]).forEach(p=>(groups[p.type]??=[]).push(p));
      const providers=Object.entries(groups).map(([kind,rows])=>'<div class="card"><h4>'+esc(kind.toUpperCase())+' · '+rows.length+' providers</h4>'+rows.map(p=>'<p><b>'+esc(p.name)+'</b> · '+esc(p.model)+' · <span class="'+(p.ready?'ok':'mut')+'">'+(p.ready?'ready':'not configured')+'</span></p>').join("")+'</div>').join("");
      const serviceRows=Object.entries(s.services||{}).map(([k,v])=>'<span>'+esc(k.replaceAll("_"," "))+'</span><b class="'+(v?'ok':'mut')+'">'+(v?'configured':'not configured')+'</b>').join("");
      inventory.innerHTML='<h3 class="gold">API & service inventory</h3><p class="mut">Every configured chat/image/video/speech provider appears in Admin → API Manager. Add, edit, enable, test and reorder providers there. This panel shows readiness only and never reveals secret values.</p>'+providers+'<div class="card"><h4>Other service connections</h4><div class="kv">'+serviceRows+'</div><p class="mut">Search, YouTube, GitHub, Gmail and Metricool are separate service integrations, not chat LLM providers.</p></div><div class="card"><h4>LLM architecture</h4><p>'+esc(s.architecture.note)+'</p><p class="mut">Inference: '+esc(s.architecture.inference)+' · Agents: '+esc(s.architecture.agents)+' · Retrieval: '+esc(s.architecture.retrieval)+'</p></div>';
    }catch(e){box.textContent="Core status unavailable: "+BW.explain(e);}
  }
  async function loadAgents(){
    try{
      const r=await BW.api("/api/admin/core/agents");cachedAgents=r.agents||[];
      const builtins=cachedAgents.filter(a=>!String(a.id).startsWith("custom-"));
      const custom=cachedAgents.filter(a=>String(a.id).startsWith("custom-"));
      $("#wc-agent-list").innerHTML='<p><b>'+builtins.length+' built-in agents</b>: '+builtins.map(a=>esc(a.name)).join(", ")+'</p><p><b>'+custom.length+' custom agents</b></p>';
      $("#wc-agents-json").value=JSON.stringify(custom,null,2);
    }catch(e){$("#wc-agent-list").textContent="Agent registry unavailable: "+BW.explain(e);}
  }
  async function saveAgents(){
    const out=$("#wc-agent-result");
    try{
      const rows=JSON.parse($("#wc-agents-json").value);
      if(!Array.isArray(rows))throw new Error("Expected a JSON array.");
      const r=await BW.api("/api/admin/core/agents",{method:"PUT",body:{agents:rows}});
      out.textContent="Saved "+r.saved+" custom agents. "+(r.persisted?"Encrypted? No — agent prompts are project configuration and were published as repository JSON.":"Saved to backend runtime; GitHub publishing is not configured.");
      await loadAgents();
    }catch(e){out.textContent="Could not save agents: "+(e.message||BW.explain(e));}
  }
  document.addEventListener("click",e=>{
    const tab=e.target.closest("[data-wonder-core-admin]");if(!tab)return;
    e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();install();
    BW.$$("#a-tabs button").forEach(x=>x.classList.toggle("on",x===tab));render();
  },true);
  new MutationObserver(install).observe($("#a-root")||document.body,{childList:true,subtree:true});
  document.addEventListener("DOMContentLoaded",install);install();
})();