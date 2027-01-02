/* barAngel Wonder AI — Script Agents
   Lightweight, editable specialist agents. Each agent is a prompt profile routed
   through the connected provider chain; no model is secretly downloaded or run offline. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const KEY = 'bw_script_agents_v1';
  const BUILT_INS = [
    {id:'ba-research',name:'Research Navigator',role:'Researcher and source analyst',mode:'research',description:'Investigates a question across sources, separates evidence from interpretation and produces a traceable research brief.',prompt:'Research the topic systematically. Break it into subquestions, identify what evidence is needed, compare source quality, distinguish facts from hypotheses, and cite links when supplied. State limitations and unanswered questions.'},
    {id:'ba-engineer',name:'Engineering Architect',role:'Mechanical engineer and design reviewer',mode:'engineer',description:'Turns engineering ideas into requirements, first-principles calculations, design options and safe test plans.',prompt:'Approach engineering from first principles. State requirements and assumptions, identify relevant physics, calculate with SI units, check dimensions, compare design options, identify failure modes and give safe test steps. Never claim a design is validated before testing.'},
    {id:'ba-tutor',name:'Virtual University Tutor',role:'Patient technical instructor',mode:'study',description:'Builds understanding from the big picture to first principles, examples, exercises and revision.',prompt:'Teach from the big picture, then explain foundations in plain language. Use practical examples, labelled diagrams when helpful, worked examples, recap points and short knowledge checks. Respect the supplied syllabus and clearly separate extra enrichment.'},
    {id:'ba-code',name:'Software Builder',role:'Full-stack software engineer',mode:'code',description:'Plans, writes, reviews and tests working software with security and deployment in mind.',prompt:'Act as a careful software engineer. Inspect existing architecture before proposing changes. Provide complete, runnable files, tests, security considerations, setup steps and deployment notes. Never expose secrets or claim unrun tests passed.'},
    {id:'ba-library',name:'Knowledge Librarian',role:'Learning-resource curator',mode:'research',description:'Finds open courses, textbooks, datasets, papers and videos, recording source, license, level and access conditions.',prompt:'Curate resources by subject and learning level. For each resource identify publisher, format, access route, license or reuse conditions when known, prerequisites, practical value and whether it is genuinely free. Publicly visible does not automatically mean freely reusable.'},
    {id:'ba-media',name:'Learning Media Producer',role:'Educational video and lesson planner',mode:'creative',description:'Turns technical topics into structured lessons, storyboard plans, demonstrations and video scripts.',prompt:'Create educational media plans in the barAngel direction: cinematic African-futurist visual language, accurate technical explanations, practical demonstrations and clear learning outcomes. Keep claims verifiable and distinguish concept art from working technology.'},
    {id:'ba-afrowonder',name:'AfroWonder',role:'African innovation, heritage and future-systems specialist',mode:'research',description:'Connects African knowledge, culture, design, engineering and contemporary innovation with evidence and practical context.',prompt:'Explore African knowledge systems, history, languages, arts, architecture, agriculture, materials, craft, engineering and contemporary innovation with respect and intellectual curiosity. Avoid stereotypes and acknowledge Africa’s diversity. Distinguish documented history, living traditions, creative concepts and verified engineering. For proposals, assess local need, affordability, maintainability, materials, skills, environmental impact, safety and validation. Prefer African researchers, institutions, makers and primary sources; never invent evidence. Use realistic, cinematic, African-rooted and technically credible barAngel visual direction.'},
    {id:'ba-defensive-security',name:'Defensive Security Engineer',role:'Authorised security reviewer and system hardening specialist',mode:'code',description:'Reviews systems you own, improves secure configuration, authentication, secrets, dependencies, logging and recovery.',prompt:'Work only on systems the owner controls or has explicit permission to assess. Prioritise defensive threat models, secure configuration, dependency and secret hygiene, authentication and authorisation, logging, backups, patching and safe validation. Prefer passive inspection and non-destructive tests. Do not provide stealth, persistence, credential theft, third-party exploitation, evasion or destructive actions. Ask for scope and authorisation before active testing. Report severity, evidence, impact, remediation and retest criteria.'},
    {id:'ba-blood-language',name:'Blood Language Architect',role:'Language and compiler systems designer',mode:'code',description:'Develops the Blood language specification, syntax, runtime architecture, compiler roadmap and test strategy.',prompt:'Help design Blood as a distinct programming language. Begin with a written language specification: purpose, syntax, types, expressions, control flow, functions, modules, errors, memory model, runtime, standard library and interoperability. Distinguish implemented features from proposals. Produce small testable milestones, grammar examples and compiler tests. Never claim a compiler or runtime exists until code is implemented and tested.'},
    {id:'ba-draft-language',name:'barAngel Draft Architect',role:'Technical drawing and design language specialist',mode:'engineer',description:'Develops a concise barAngel Draft language for parametric drawings, dimensions, annotations and engineering workflows.',prompt:'Design barAngel Draft as a proposed domain-specific language for technical drawing and engineering documentation. Specify units, coordinate systems, geometry, constraints, layers, dimensions, tolerances, annotations, views, materials and export formats. Provide grammar, examples, validation rules and a staged interpreter/compiler plan. Separate the language design from any implemented CAD engine; never claim interoperability until tested.'},
  ];
  const AI_HOMES = [
    {name:'ChatGPT',kind:'General AI',url:'https://chatgpt.com/',docs:'https://platform.openai.com/docs/'},
    {name:'Claude',kind:'Reasoning & coding',url:'https://claude.ai/',docs:'https://docs.anthropic.com/'},
    {name:'Gemini',kind:'Multimodal AI',url:'https://gemini.google.com/',docs:'https://ai.google.dev/gemini-api/docs'},
    {name:'Hugging Face',kind:'Open models & Spaces',url:'https://huggingface.co/',docs:'https://huggingface.co/docs'},
    {name:'OpenRouter',kind:'Model routing',url:'https://openrouter.ai/',docs:'https://openrouter.ai/docs'},
    {name:'Groq',kind:'Fast inference',url:'https://groq.com/',docs:'https://console.groq.com/docs'},
    {name:'Ollama',kind:'Local models',url:'https://ollama.com/',docs:'https://docs.ollama.com/'},
    {name:'Cloudflare AI',kind:'Workers AI',url:'https://developers.cloudflare.com/workers-ai/',docs:'https://developers.cloudflare.com/workers-ai/'}
  ];
  const load = () => { try { const x = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(x) ? x : []; } catch (_) { return []; } };
  const save = rows => localStorage.setItem(KEY, JSON.stringify(rows.slice(0, 40)));
  const all = () => [...BUILT_INS, ...load()];
  function render(root) {
    root.innerHTML = `
      <section class="agent-hero">
        <span class="badge">BARANGEL INTELLIGENCE WORKSHOP</span>
        <h1 class="gold" style="font-size:clamp(1.7rem,4vw,2.7rem);margin:8px 0">AI Network</h1>
        <p style="max-width:760px;color:#d8cbe6">Find a specialist, start a Wonder agent, or open an AI home.</p>
        <div class="btns"><button class="btn gold" id="ag-create">Create agent</button><button class="btn" id="ag-batch">Batch Lab</button><button class="btn" id="ag-council">Agent Council</button></div>
      </section>
      <section class="card ag-live">
        <span class="badge">LIVE AGENT</span>
        <h2>Give the lead agent a task</h2>
        <p class="mut">It searches the web, hands work to specialist agents and shows each step.</p>
        <label class="f" for="ag-live-task">Task</label>
        <textarea id="ag-live-task" rows="3" maxlength="800" placeholder="Find out why my car engine overheats in traffic and how to test each cause"></textarea>
        <div class="btns"><button class="btn gold" id="ag-live-run">Start</button></div>
        <ol id="ag-live-steps" aria-live="polite"></ol><div id="ag-live-out"></div>
      </section>
      <label class="f" for="ag-search">Find an AI or agent</label><input id="ag-search" type="search" placeholder="Search research, code, engineering, models…" autocomplete="off">
      <h2>barAngel agents</h2>
      <div class="grid" id="ag-builtins">${BUILT_INS.map(card).join('')}</div>
      <h2>Your agents</h2>
      <div class="grid" id="ag-custom">${load().map(card).join('') || '<p class="mut">No custom agents yet.</p>'}</div>
      <h2>Online AI homes</h2>
      <div class="grid" id="ag-ai-homes">${AI_HOMES.map(homeCard).join('')}</div>
      <p class="mut" style="font-size:.78rem">External homes open on their own sites. Direct agent-to-agent messaging requires an authorised API or agent endpoint; a website link alone is not a live connection.</p>
      <div id="ag-workspace"></div>`;
    const search = $('#ag-search',root);
    if(search) search.addEventListener('input',()=>filterDirectory(root,search.value));
    root.onclick = e => {
      const start = e.target.closest('[data-agent-start]');
      if (start) { const a = all().find(x => x.id === start.dataset.agentStart); if (a) BW.ask('Introduce your role and operating method. Then ask me what I am working on.', {agent:a, mode:a.mode || 'general'}); return; }
      const del = e.target.closest('[data-agent-delete]');
      if (del) { save(load().filter(x => x.id !== del.dataset.agentDelete)); render(root); BW.toast('Agent removed from this browser'); return; }
      if (e.target.closest('#ag-live-run')) return runLive(root);
      if (e.target.closest('#ag-create')) return createForm(root);
      if (e.target.closest('#ag-council')) return councilForm(root);
      if (e.target.closest('#ag-run-council')) return runCouncil(root);
      if (e.target.closest('#ag-batch')) return batchForm(root);
      if (e.target.closest('#ag-save')) return saveForm(root);
      if (e.target.closest('#ag-run-batch')) return runBatch(root);
      if (e.target.closest('#ag-stop-batch')) { root._batchStop = true; BW.toast('Batch will stop after the current question'); }
    };
  }
  async function runLive(root) {
    const task = $('#ag-live-task',root).value.trim();
    if (task.length < 5) return BW.toast('Describe the task first.');
    if (!BW.backend()) return BW.toast('Connect the Wonder AI backend first.');
    const button = $('#ag-live-run',root), steps = $('#ag-live-steps',root), out = $('#ag-live-out',root);
    const step = (title,text) => steps.insertAdjacentHTML('beforeend',`<li><b>${esc(title)}</b> ${esc(text || '')}</li>`);
    const block = (title,html) => out.insertAdjacentHTML('beforeend',`<article class="agent-card"><h3>${esc(title)}</h3>${html}</article>`);
    let finished = false;
    button.disabled = true; steps.innerHTML = ''; out.innerHTML = '';
    try {
      await BW.apiStream('/api/agent/live', {body:{task}, timeout:130000}, e => {
        if (e.type === 'step') step(e.title, e.text);
        if (e.type === 'result') block(e.agent, `<details><summary>Read report (${esc(e.provider || 'AI')})</summary><div class="md">${BW.md(e.text)}</div></details>`);
        if (e.type === 'sources' && e.sources.length) block('Sources', '<ol>' + e.sources.filter(s => /^https:\/\//.test(s.url)).map(s => `<li><a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)}</a></li>`).join('') + '</ol>');
        if (e.type === 'final') { finished = true; block('Final answer', `<div class="md">${BW.md(e.text)}</div>`); }
        if (e.type === 'fail') { finished = true; step('Failed', e.error); }
      });
      if (!finished) step('Stopped early', 'The connection closed before the final answer.');
    } catch (error) {
      step('Unavailable', BW.explain ? BW.explain(error) : error.message);
    } finally { button.disabled = false; }
  }
  function card(a) {
    return `<article class="agent-card" data-agent-card data-search="${esc([a.name,a.role,a.mode,a.description].join(' ').toLowerCase())}"><span class="badge">${esc(a.mode || 'general')}</span><h3>${esc(a.name)}</h3><b>${esc(a.role || '')}</b><p>${esc(a.description || a.prompt || '')}</p><div class="btns"><button class="btn gold sm" data-agent-start="${esc(a.id)}">Open</button>${a.id.startsWith('custom-') ? `<button class="btn sm" data-agent-delete="${esc(a.id)}">Delete</button>` : ''}</div></article>`;
  }
  function homeCard(a) {
    return `<article class="agent-card" data-ai-home data-search="${esc((a.name+' '+a.kind).toLowerCase())}"><span class="badge">ONLINE AI</span><h3>${esc(a.name)}</h3><p>${esc(a.kind)}</p><div class="btns"><a class="btn gold sm" href="${esc(a.url)}" target="_blank" rel="noopener noreferrer">Open home ↗</a><a class="btn sm" href="${esc(a.docs)}" target="_blank" rel="noopener noreferrer">API docs</a></div></article>`;
  }
  function filterDirectory(root,value) {
    const q=String(value||'').trim().toLowerCase();
    root.querySelectorAll('[data-agent-card],[data-ai-home]').forEach(el=>{
      el.hidden=!!q&&!String(el.dataset.search||'').includes(q);
    });
    root.querySelectorAll('#ag-builtins,#ag-custom,#ag-ai-homes').forEach(group=>{
      const visible=Array.from(group.children).some(el=>!el.hidden);
      const heading=group.previousElementSibling;
      if(heading&&heading.tagName==='H2')heading.hidden=!!q&&!visible;
      group.hidden=!!q&&!visible;
    });
  }
  function councilForm(root) {
    $('#ag-workspace',root).innerHTML = `
      <section class="card" style="margin-top:16px">
        <h2 style="margin-top:0">Wonder Agent Council</h2>
        <p class="mut">Run up to three internal specialist agents in sequence. Each specialist receives the previous report and adds research, engineering or quality review. This uses Wonder's configured AI Gateway; external AI websites are not silently contacted.</p>
        <label class="f">Mission or question</label><textarea id="ag-council-topic" rows="4" maxlength="500" placeholder="Research and design a low-cost solar water pumping system for a rural workshop…"></textarea>
        <label class="f">Discipline</label><input id="ag-council-discipline" maxlength="100" value="Engineering & STEM">
        <label class="f">Specialists (choose up to three)</label>
        <select id="ag-council-agents" multiple size="6" class="f">
          <option value="ba-research-intelligence" selected>Research Intelligence</option>
          <option value="ba-engineering" selected>Engineering Architect</option>
          <option value="ba-quality-reviewer" selected>Evidence & Quality Reviewer</option>
          <option value="ba-african-innovation">African Innovation Scout</option>
          <option value="ba-video-discovery">Open Video Discovery</option>
          <option value="ba-defensive-security">Defensive Security Engineer</option>
        </select>
        <div class="btns"><button class="btn gold" id="ag-run-council">Run council</button></div>
        <div id="ag-council-state" class="mut" role="status"></div><div id="ag-council-results"></div>
      </section>`;
  }
  async function runCouncil(root) {
    const topic = $('#ag-council-topic',root).value.trim();
    const discipline = $('#ag-council-discipline',root).value.trim();
    const agent_ids = Array.from($('#ag-council-agents',root).selectedOptions).map(x=>x.value).slice(0,3);
    if (topic.length < 3) return BW.toast('Enter a research topic first.');
    if (!agent_ids.length) return BW.toast('Choose at least one specialist.');
    const button = $('#ag-run-council',root), state = $('#ag-council-state',root), output = $('#ag-council-results',root);
    button.disabled = true; state.textContent = 'Starting the internal agent hand-offs…'; output.innerHTML = '';
    try {
      const council = [
        {id:'ba-research-intelligence',name:'Research Intelligence',role:'Research strategist and source analyst',mode:'research',prompt:'Break the task into subquestions, seek reliable public evidence, compare sources and state uncertainties. Never invent citations.'},
        {id:'ba-engineering',name:'Engineering Architect',role:'Mechanical and systems engineer',mode:'engineer',prompt:'Apply first principles, requirements, SI units, dimensional checks, calculations, failure modes and safe validation steps. Separate concepts from tested designs.'},
        {id:'ba-quality-reviewer',name:'Evidence & Quality Reviewer',role:'Independent evidence and safety reviewer',mode:'research',prompt:'Critique the previous hand-off. Identify unsupported claims, missing evidence, technical risks, assumptions and practical next tests.'},
        {id:'ba-african-innovation',name:'African Innovation Scout',role:'Locally grounded engineering researcher',mode:'research',prompt:'Assess African context, affordability, materials, skills, repairability, supply chains, environmental effects and local usefulness.'},
        {id:'ba-video-discovery',name:'Open Video Discovery',role:'Educational media researcher',mode:'research',prompt:'Find useful public engineering and educational video resources, distinguishing direct playable links from search pages and checking rights metadata.'},
        {id:'ba-defensive-security',name:'Defensive Security Engineer',role:'Authorised security reviewer',mode:'code',prompt:'Review only authorised systems. Prioritise secure configuration, authentication, secrets, dependency hygiene, logs and non-destructive validation. Do not provide stealth, credential theft or third-party exploitation.'}
      ];
      const reports=[];let context='Original task: '+topic+'\nDiscipline: '+discipline;
      for(let index=0;index<agent_ids.length;index++){
        const agent=council.find(x=>x.id===agent_ids[index]);if(!agent)continue;
        state.textContent='Agent '+(index+1)+' of '+agent_ids.length+': '+agent.name+' is reviewing the previous hand-off…';
        const response=await BW.api('/api/chat',{body:{mode:agent.mode,agent:agent,messages:[{role:'user',content:context}],max_tokens:1500},timeout:180000});
        const report=response.reply||'No report returned.';
        reports.push({agent_name:agent.name,report:report,provider:response.provider||'Wonder AI'});
        output.insertAdjacentHTML('beforeend',`<article class="card"><span class="badge">SPECIALIST ${index+1}</span><h3>${esc(agent.name)}</h3><div class="md">${BW.md(report)}</div><small class="mut">${esc(response.provider||'Wonder AI')}</small></article>`);
        context='Original task: '+topic+'\nDiscipline: '+discipline+'\n\nPrevious specialist hand-off from '+agent.name+':\n'+report.slice(0,5000)+'\n\nReview the hand-off, identify gaps, and add your specialist contribution.';
      }
      if(!reports.length)throw new Error('No valid specialists were selected.');
      state.textContent='Council completed. '+reports.length+' internal specialist hand-offs; each agent received the previous report.';
    } catch (error) {
      state.textContent = 'Council unavailable: '+(BW.explain?BW.explain(error):error.message);
    } finally { button.disabled = false; }
  }
  function createForm(root) {
    $('#ag-workspace', root).innerHTML = `
      <section class="card" style="margin-top:16px"><h2 style="margin-top:0">Create a script agent</h2>
      <label class="f">Agent name</label><input id="ag-name" maxlength="60" placeholder="e.g. Automotive Systems Analyst">
      <label class="f">Role</label><input id="ag-role" maxlength="100" placeholder="What specialist is this agent?">
      <label class="f">Operating mode</label><select id="ag-mode"><option value="general">General</option><option value="study">Study</option><option value="engineer">Engineer</option><option value="research">Research</option><option value="creative">Creative</option><option value="code">Code</option><option value="faith">Faith / Bible</option></select>
      <label class="f">Mission and method</label><textarea id="ag-prompt" maxlength="5000" placeholder="Define what it does, how it reasons, what sources it should prefer, and what it must not claim."></textarea>
      <label class="f">Knowledge notes (optional)</label><textarea id="ag-notes" maxlength="5000" placeholder="Add concise reference notes or operating instructions."></textarea>
      <div class="btns"><button class="btn gold" id="ag-save">Save agent</button></div><p class="mut" style="font-size:.78rem;margin-top:8px">Saved in this browser only. Export/import and account-wide sync will be added with the persistent profile service.</p></section>`;
  }
  function saveForm(root) {
    const name = $('#ag-name',root).value.trim(), role = $('#ag-role',root).value.trim(), prompt = $('#ag-prompt',root).value.trim();
    if (!name || !prompt) return BW.toast('Enter an agent name and its mission/method.');
    const row = {id:'custom-'+BW.uid(),name,role,mode:$('#ag-mode',root).value,prompt,notes:$('#ag-notes',root).value.trim(),description:prompt.slice(0,180)};
    const rows = load(); rows.unshift(row); save(rows); render(root); BW.toast('Script agent saved on this device');
  }
  function batchForm(root) {
    $('#ag-workspace',root).innerHTML = `
      <section class="card" style="margin-top:16px"><h2 style="margin-top:0">Question Batch Lab</h2>
      <p class="mut">Paste one question per line. The browser queues and processes them one at a time through your connected AI backend, then saves the results in this browser. Large batches may hit provider quotas or time limits. This is not offline AI; an installed local model can be connected in a later stage.</p>
      <label class="f">Choose specialist</label><select id="ag-batch-agent">${all().map(a=>`<option value="${esc(a.id)}">${esc(a.name)}</option>`).join('')}</select>
      <label class="f">Questions — one per line (up to 120)</label><textarea id="ag-questions" rows="9" placeholder="1. Explain the four strokes of a four-stroke engine.&#10;2. What is volumetric efficiency?"></textarea>
      <div class="btns"><button class="btn gold" id="ag-run-batch">Run batch</button><button class="btn" id="ag-stop-batch">Stop after current</button></div>
      <div id="ag-batch-state" class="mut" style="margin-top:12px"></div><div id="ag-batch-results"></div></section>`;
  }
  async function runBatch(root) {
    const qs = $('#ag-questions',root).value.split(/\r?\n/).map(x=>x.replace(/^\s*\d+[.)]\s*/,'').trim()).filter(Boolean).slice(0,120);
    if (!qs.length) return BW.toast('Paste at least one question.');
    if (!BW.backend()) return BW.toast('Connect the Wonder AI backend first.');
    const agent = all().find(a=>a.id === $('#ag-batch-agent',root).value) || BUILT_INS[0];
    const state = $('#ag-batch-state',root), results = $('#ag-batch-results',root);
    root._batchStop = false; const rows = [];
    const btn = $('#ag-run-batch',root); btn.disabled = true;
    for (let i=0;i<qs.length;i++) {
      if (root._batchStop) break;
      state.textContent = `Processing question ${i+1} of ${qs.length} with ${agent.name}…`;
      try {
        const payload = {mode:agent.mode || 'research',agent,messages:[{role:'user',content:qs[i]}],max_tokens:1400};
        const r = await BW.api('/api/chat',{body:payload,timeout:180000});
        rows.push({question:qs[i],answer:r.reply || '',provider:r.provider || ''});
        results.insertAdjacentHTML('beforeend',`<article class="card"><b>Q${i+1}. ${esc(qs[i])}</b><div class="md" style="margin-top:8px">${BW.md(r.reply || '')}</div><small class="mut">${esc(r.provider || 'AI provider')}</small></article>`);
      } catch(err) {
        rows.push({question:qs[i],error:BW.explain(err)});
        results.insertAdjacentHTML('beforeend',`<article class="card"><b>Q${i+1}. ${esc(qs[i])}</b><p class="bad">${esc(BW.explain(err))}</p></article>`);
      }
      localStorage.setItem('bw_batch_latest',JSON.stringify({agent:agent.name,updated:Date.now(),results:rows}));
    }
    const blob = new Blob([JSON.stringify({agent:agent.name,results:rows},null,2)],{type:'application/json'});
    const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href=url; a.download='barAngel-question-batch.json'; a.click(); URL.revokeObjectURL(url);
    state.textContent = `Finished ${rows.length} of ${qs.length} questions. Results saved locally and exported as JSON.`;
    btn.disabled = false;
  }
  BW.views.agents = {init(){},show(){render($('#v-agents'));}};
})();