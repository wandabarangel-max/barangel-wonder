/* barAngel Intelligence Workspace R2
 * One coordinated workspace around research, browsing, learning, library,
 * specialist agents, model discovery and educational media.
 */
(function(){
  const BW=window.BW,$=BW.$,esc=BW.esc;
  const sources=[
    ['all','All sources'],['wiki','Wikipedia'],['papers','Research papers'],
    ['archive','Internet Archive'],['ddg','Open web'],['web','Brave Search'],['video','YouTube']
  ];
  let active='research', lastQuery='';
  const MODELS=[
    {name:'Hugging Face Hub',kind:'Open model catalogue',url:'https://huggingface.co/models',detail:'Discover open-weight models, model cards, tasks, licenses and hosted inference options.'},
    {name:'OpenRouter',kind:'Multi-provider API gateway',url:'https://openrouter.ai/models',detail:'Browse many hosted models through a common API. Provider access, free tiers and pricing vary.'},
    {name:'Ollama Library',kind:'Local model catalogue',url:'https://ollama.com/library',detail:'Explore models that can later be installed on an Ubuntu computer. Local inference requires suitable hardware and storage.'},
    {name:'Cloudflare Workers AI',kind:'Hosted inference',url:'https://developers.cloudflare.com/workers-ai/',detail:'Hosted model inference with account limits and model availability.'},
    {name:'Hugging Face Inference Providers',kind:'Hosted inference',url:'https://huggingface.co/docs/inference-providers/index',detail:'Connect supported models through hosted inference APIs.'},
    {name:'GitHub Models',kind:'Model experimentation',url:'https://github.com/marketplace/models',detail:'Explore models and developer workflows available through GitHub.'}
  ];
  const CONNECTORS=[
    {name:'Model Context Protocol (MCP)',kind:'Tool connection standard',url:'https://modelcontextprotocol.io/',detail:'Standard for exposing tools and resources to AI clients. A server must still be installed and authorised.'},
    {name:'Composio',kind:'App integrations',url:'https://composio.dev/',detail:'Managed tool integrations for AI agents; plans and app permissions vary.'},
    {name:'Pipedream',kind:'API workflows',url:'https://pipedream.com/apps',detail:'Connect services through triggers and actions with scoped credentials.'},
    {name:'n8n',kind:'Automation',url:'https://n8n.io/integrations/',detail:'Large integration catalogue with self-hosted workflow options.'},
    {name:'Zapier',kind:'App automation',url:'https://zapier.com/apps',detail:'Connect supported apps through authorised workflows.'},
    {name:'Make',kind:'Visual automation',url:'https://www.make.com/en/integrations',detail:'Visual scenarios for supported applications.'},
    {name:'GitHub',kind:'Code and repositories',url:'https://github.com/',detail:'Repository and issue access requires OAuth or a scoped token.'},
    {name:'Google Drive',kind:'Files and documents',url:'https://drive.google.com/',detail:'File access requires Google authorisation and suitable scopes.'},
    {name:'Notion',kind:'Knowledge workspace',url:'https://www.notion.so/',detail:'Page and database access requires an authorised integration.'},
    {name:'OpenAI Platform',kind:'AI API',url:'https://platform.openai.com/docs/',detail:'API access is separate from a ChatGPT subscription; API billing may apply.'},
    {name:'Google AI Studio',kind:'Gemini API',url:'https://aistudio.google.com/',detail:'Gemini API keys and quotas are managed separately.'},
    {name:'OpenRouter',kind:'Multi-model gateway',url:'https://openrouter.ai/',detail:'One API interface for many model providers; pricing and free quotas vary.'}
  ];
  const LIBRARY=[
    {name:'MIT OpenCourseWare',topic:'Courses and lecture materials',url:'https://ocw.mit.edu/'},
    {name:'OpenLearn',topic:'Free courses and learning materials',url:'https://www.open.edu/openlearn/'},
    {name:'OpenStax',topic:'Open textbooks',url:'https://openstax.org/'},
    {name:'Internet Archive',topic:'Books, media and public collections',url:'https://archive.org/'},
    {name:'OpenAlex',topic:'Scholarly works and research discovery',url:'https://openalex.org/'},
    {name:'NASA Open Data',topic:'Science and engineering datasets',url:'https://data.nasa.gov/'},
    {name:'Hugging Face Datasets',topic:'Open datasets for AI and research',url:'https://huggingface.co/datasets'},
    {name:'Wikimedia Commons',topic:'Openly licensed educational media',url:'https://commons.wikimedia.org/'}
  ];
  const validUrl=s=>{try{const u=new URL(s);return ['https:','http:'].includes(u.protocol)?u.href:'#'}catch(_){return '#'}};
  function card(title,sub,tag,href,label='Open resource'){
    return `<article class="iw-card"><span class="badge">${esc(tag)}</span><h3>${esc(title)}</h3><p>${esc(sub)}</p><a class="btn sm" href="${validUrl(href)}" target="_blank" rel="noopener noreferrer">${esc(label)} ↗</a></article>`;
  }
  function render(root){
    root.innerHTML=`
      <header class="iw-hero">
        <span class="badge">BARANGEL TECHNOLOGY · INTELLIGENCE NETWORK</span>
        <h1 class="gold">Wonder Workspace</h1>
        <p>One command centre for discovering knowledge, researching the world, learning engineering, exploring AI models and turning ideas into practical work.</p>
        <form id="iw-search" class="iw-search"><input id="iw-q" type="search" placeholder="Research a question, technology, course, paper or video…" autocomplete="off"><button class="btn gold" type="submit">Discover</button></form>
        <div class="iw-source-row" id="iw-source-row">${sources.map((s,i)=>`<button type="button" data-source="${s[0]}" class="${i===0?'on':''}">${esc(s[1])}</button>`).join('')}</div>
      </header>
      <nav class="iw-nav" aria-label="Workspace tools">
        <button data-iw="research" class="on">Research</button><button data-iw="browser">Browser</button><button data-iw="library">Knowledge Library</button><button data-iw="learn">Learning Studio</button><button data-iw="agents">Agents</button><button data-iw="models">Model Exchange</button><button data-iw="connectors">Connector Hub</button><button data-iw="watch">Watch</button>
      </nav>
      <div id="iw-panel" class="iw-panel"></div>
      <div class="iw-footer"><b>barAngel method</b><span>IMAGINE → DISCOVER → RESEARCH → LEARN → DESIGN → BUILD → TEST → INVENT</span></div>`;
    root.querySelector('#iw-search').onsubmit=e=>{e.preventDefault();const q=$('#iw-q',root).value.trim();if(q)search(q,root);};
    root.querySelector('#iw-source-row').onclick=e=>{const b=e.target.closest('[data-source]');if(!b)return;root.querySelectorAll('[data-source]').forEach(x=>x.classList.toggle('on',x===b));if(lastQuery)search(lastQuery,root);};
    root.querySelector('.iw-nav').onclick=e=>{const b=e.target.closest('[data-iw]');if(b)tab(b.dataset.iw,root);};
    tab(active,root);
  }
  function tab(name,root){
    active=name;root.querySelectorAll('[data-iw]').forEach(b=>b.classList.toggle('on',b.dataset.iw===name));
    const panel=$('#iw-panel',root);
    if(name==='research')panel.innerHTML=`<div class="iw-section-head"><div><h2>Research desk</h2><p>Search public knowledge sources together, then send useful findings to a specialist agent.</p></div><span class="badge">MULTI-SOURCE</span></div><div id="iw-results"><p class="iw-empty">Enter a research question above to begin. Try “solar-powered irrigation for small farms” or “internal combustion engine thermodynamics”.</p></div>`;
    if(name==='browser')panel.innerHTML=`<div class="iw-section-head"><div><h2>Web browser & page reader</h2><p>Read supported public webpages and send their extracted text to Wonder AI for analysis.</p></div></div><form id="iw-read" class="iw-inline"><input id="iw-url" type="url" placeholder="https://example.org/article" required><button class="btn gold">Read page</button></form><div id="iw-page-result" class="iw-results"></div><div class="iw-note">The reader is designed for public webpages. It blocks private network addresses and rechecks redirects. It does not bypass logins, paywalls, CAPTCHAs or access controls.</div>`;
    if(name==='library')panel.innerHTML=`<div class="iw-section-head"><div><h2>Knowledge library network</h2><p>Open courseware, textbooks, datasets, research indexes and educational media. Check each item's license and download terms.</p></div></div><div class="iw-grid">${LIBRARY.map(x=>card(x.name,x.topic,'OPEN RESOURCE',x.url)).join('')}</div><div class="iw-section-head"><div><h2>My research library</h2><p>Reports you save in this browser, with source references for later study.</p></div><button class="btn sm" data-library-export>Export library</button></div><div id="iw-saved-library" class="iw-results"></div><div class="iw-note">Saved reports are currently stored in this browser on this device. Cloud-synchronised accounts and file storage are a later backend milestone. Check source licenses before downloading or reusing materials.</div>`;
    if(name==='learn')panel.innerHTML=`<div class="iw-section-head"><div><h2>Learning studio</h2><p>Turn a subject into a complete learning path using the connected Wonder AI tutor.</p></div></div><div class="iw-grid"><article class="iw-card iw-feature"><span class="badge">BARANGEL UNIVERSITY</span><h3>Engineering from first principles</h3><p>Big picture first, then fundamentals, demonstrations, calculations, design challenges and exam practice.</p><button class="btn gold sm" data-learn="Create a complete, structured mechanical engineering learning pathway from beginner foundations to advanced engineering technology. Include thermodynamics, fluid mechanics, materials, manufacturing, CAD, mechatronics, energy systems and practical projects. Separate core curriculum from research enrichment.">Build my engineering pathway</button></article><article class="iw-card"><h3>Study a specific topic</h3><p>Choose a subject and let a specialist tutor develop lessons and exercises.</p><input id="iw-topic" placeholder="e.g. Fluid mechanics"><button class="btn sm" data-topic>Start topic</button></article><article class="iw-card"><h3>Analyse learning material</h3><p>Ask Wonder to explain a paper, course outline or notes you have found.</p><button class="btn sm" data-learn="Help me analyse a learning resource I provide. Explain its level, prerequisites, key concepts, practical value and how it fits into a barAngel University learning path.">Analyse a resource</button></article></div>`;
    if(name==='agents')panel.innerHTML=`<div class="iw-section-head"><div><h2>Specialist agent council</h2><p>Open purpose-built agents with defined roles and methods.</p></div></div><div class="iw-grid"><article class="iw-card"><h3>Research Navigator</h3><p>Evidence, sources, comparisons and research briefs.</p><button class="btn sm" data-agent="ba-research">Open agent</button></article><article class="iw-card"><h3>Engineering Architect</h3><p>Requirements, first-principles calculations and design review.</p><button class="btn sm" data-agent="ba-engineer">Open agent</button></article><article class="iw-card"><h3>Virtual University Tutor</h3><p>Lessons, worked examples and revision.</p><button class="btn sm" data-agent="ba-tutor">Open agent</button></article><article class="iw-card"><h3>Software Builder</h3><p>Architecture, code, testing and deployment.</p><button class="btn sm" data-agent="ba-code">Open agent</button></article><article class="iw-card"><h3>Knowledge Librarian</h3><p>Open courses, datasets, papers and licensing.</p><button class="btn sm" data-agent="ba-library">Open agent</button></article><article class="iw-card"><h3>Learning Media Producer</h3><p>Educational scripts, demonstrations and storyboards.</p><button class="btn sm" data-agent="ba-media">Open agent</button></article><article class="iw-card"><h3>Question Batch Lab</h3><p>Process up to 120 questions sequentially through a configured online model.</p><button class="btn sm" data-go-agents>Open batch lab</button></article></div>`;
    if(name==='models')panel.innerHTML=`<div class="iw-section-head"><div><h2>Model Exchange</h2><p>Discover models and inference platforms. Wonder AI can connect compatible models when you supply a provider API endpoint and credentials in the secure backend Admin → API Manager.</p></div><span class="badge">MULTI-PROVIDER</span></div><div class="iw-grid">${MODELS.map(x=>card(x.name,x.detail,x.kind,x.url,'Explore models')).join('')}</div><div class="iw-note"><b>Integration reality:</b> a model appearing in a catalogue does not mean it can be called freely. Access may require an account, API key, license acceptance, compute credits or local hardware. Never put provider secrets in browser code.</div><div class="btns"><a class="btn gold" href="admin.html" target="_blank" rel="noopener">Open API Manager</a><button class="btn" data-brains>View connected brains</button></div>`;
    if(name==='connectors')panel.innerHTML=`<div class="iw-section-head"><div><h2>Connector Hub</h2><p>Discover app connectors, agent tool standards and automation networks for authorised integration.</p></div><span class="badge">INTEGRATION DIRECTORY</span></div><div class="iw-note"><b>Connection status:</b> these are discovery links, not authenticated connections. Each requires a supported API, OAuth consent or MCP server configuration. Wonder AI must verify access before marking any service connected. Do not paste secrets into chat.</div><div class="iw-grid">${CONNECTORS.map(x=>card(x.name,x.detail,x.kind,x.url,'Open connector')).join('')}</div><div class="iw-section-head"><div><h2>Safe connection workflow</h2><p>Choose a service → create a least-privilege credential → store it in backend secrets or an OAuth flow → test read-only access → enable permitted write actions with audit logs.</p></div></div><div class="btns"><a class="btn gold" href="admin.html" target="_blank" rel="noopener">Open API Manager</a><button class="btn" data-brains>View connected AI providers</button></div>`;
    if(name==='watch')panel.innerHTML=`<div class="iw-section-head"><div><h2>Educational media centre</h2><p>Discover videos and open them inside Wonder AI's player.</p></div></div><form id="iw-video" class="iw-inline"><input id="iw-vq" type="search" placeholder="Search engineering, AI, manufacturing, energy…"><button class="btn gold">Find lessons</button></form><div id="iw-video-results" class="iw-results"></div><div class="iw-note">Playback is embedded from YouTube. Download only where the publisher or platform explicitly permits it; this app does not rip protected streams.</div>`;
    panel.onclick=e=>{
      const a=e.target.closest('[data-learn]');if(a){BW.ask(a.dataset.learn,{mode:'study'});return;}
      if(e.target.closest('[data-topic]')){const q=$('#iw-topic',panel).value.trim();if(q)BW.ask('Teach me '+q+' from first principles in the barAngel University style. Start with the big picture, then foundations, examples, calculations, diagrams to draw, practice and recap.',{mode:'study'});return;}
      const agent=e.target.closest('[data-agent]');if(agent){const profiles={ 'ba-research':'Research Navigator','ba-engineer':'Engineering Architect','ba-tutor':'Virtual University Tutor','ba-code':'Software Builder','ba-library':'Knowledge Librarian','ba-media':'Learning Media Producer'};const id=agent.dataset.agent;BW.ask('You are the '+profiles[id]+'. Introduce your specialist method and ask what project or question I want to work on.',{agent:{id,name:profiles[id]},mode:id==='ba-engineer'?'engineer':id==='ba-tutor'?'study':'research'});return;}
      if(e.target.closest('[data-go-agents]')){BW.go('agents');return;}
      if(e.target.closest('[data-brains]')){const b=$('#ch-brains');if(b)b.click();else BW.toast('Open Wonder AI chat to view connected brains.');}
      const play=e.target.closest('[data-play]');if(play)BW.player.play(play.dataset.play,play.dataset.title);
      const ask=e.target.closest('[data-ask]');if(ask)BW.ask('Analyse this research result, explain its importance and limitations, and suggest follow-up research: '+ask.dataset.ask,{mode:'research'});
      const read=e.target.closest('[data-read]');if(read)readPage(read.dataset.read,panel);
    };
    if(name==='browser')$('#iw-read',panel).onsubmit=e=>{e.preventDefault();readPage($('#iw-url',panel).value.trim(),panel);};
    if(name==='library'){renderSavedLibrary(root);panel.onclick=e=>{const open=e.target.closest('[data-open-report]');if(open){const item=savedReports().find(x=>x.id===Number(open.dataset.openReport));if(item)BW.ask('Review and expand this saved research report. Keep its source citations and distinguish evidence from inference.\\n\\n'+item.report,{mode:'research'});return;}const del=e.target.closest('[data-delete-report]');if(del){localStorage.setItem(LIB_KEY,JSON.stringify(savedReports().filter(x=>x.id!==Number(del.dataset.deleteReport))));renderSavedLibrary(root);return;}if(e.target.closest('[data-library-export]')){const blob=new Blob([JSON.stringify(savedReports(),null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='barangel-research-library.json';a.click();URL.revokeObjectURL(a.href);}};}
    if(name==='watch')$('#iw-video',panel).onsubmit=e=>{e.preventDefault();search($('#iw-vq',panel).value.trim(),root,'video','#iw-video-results');};
  }

  const LIB_KEY='barangel_wonder_research_library_v1';
  function savedReports(){try{return JSON.parse(localStorage.getItem(LIB_KEY)||'[]')}catch(_){return[]}}
  function saveReport(item){const list=savedReports();list.unshift(item);localStorage.setItem(LIB_KEY,JSON.stringify(list.slice(0,100))); }
  async function synthesise(q,source,box){
    const btn=$('#iw-synthesise',box);if(btn){btn.disabled=true;btn.textContent='✦ AI is researching…';}
    let status=document.createElement('p');status.className='iw-empty';status.textContent='Wonder AI is searching sources and synthesising a cited brief…';box.prepend(status);
    try{
      const result=await BW.api('/api/research',{method:'POST',body:{query:q,source},timeout:180000});
      const item={id:Date.now(),query:result.query,report:result.report,provider:result.provider,model:result.model,references:result.references||[],generated_at:result.generated_at};
      saveReport(item);
      status.className='iw-research-report';status.innerHTML='<div class="iw-section-head"><div><span class="badge">AI-SYNTHESISED RESEARCH</span><h2>'+esc(result.query)+'</h2><p>Generated by '+esc(result.provider||'Wonder AI')+' · '+esc(result.model||'connected model')+' · '+(result.evidence_count||0)+' references</p></div><button class="btn sm" id="iw-save-copy">Copy report</button></div><div class="iw-report-body">'+formatReport(item.report)+'</div><h3>Sources used</h3><ol class="iw-citations">'+item.references.map(r=>'<li><a href="'+validUrl(r.url)+'" target="_blank" rel="noopener noreferrer">'+esc(r.title)+'</a> <span>('+esc(r.source)+')</span></li>').join('')+'</ol>';
      $('#iw-save-copy',status).onclick=()=>{navigator.clipboard?.writeText(item.report+'\n\nSources:\n'+item.references.map(r=>'['+r.id+'] '+r.title+' '+r.url).join('\n'));BW.toast('Research report copied.');};
    }catch(err){status.textContent='AI synthesis could not complete: '+BW.explain(err);if(btn){btn.disabled=false;btn.textContent='Retry AI synthesis';}}
  }
  function formatReport(s){return '<pre class="iw-report-text">'+esc(s||'No report returned.')+'</pre>';}
  function renderSavedLibrary(root){
    const box=$('#iw-saved-library',root);if(!box)return;const items=savedReports();
    if(!items.length){box.innerHTML='<p class="iw-empty">No saved research reports yet. Run a search and choose “Synthesise with Wonder AI”.</p>';return;}
    box.innerHTML=items.map(x=>'<article class="iw-result"><div class="iw-result-main"><span class="badge">'+esc(x.provider||'Wonder AI')+'</span><h3>'+esc(x.query)+'</h3><p>'+esc((x.report||'').slice(0,380))+'…</p><div class="iw-result-actions"><button class="btn sm" data-open-report="'+x.id+'">Open report</button><button class="btn sm" data-delete-report="'+x.id+'">Delete</button></div></div></article>').join('');
  }
\n  async function search(q,root,forcedSource,target){
    if(!q)return;lastQuery=q;const source=forcedSource||root.querySelector('[data-source].on')?.dataset.source||'all';
    const box=target?$(target,root):$('#iw-results',root);if(!box)return;
    box.innerHTML='<div class="iw-empty"><span class="spin"></span> Searching selected knowledge sources…</div>';
    try{
      const data=await BW.api('/api/search?q='+encodeURIComponent(q)+'&src='+encodeURIComponent(source),{timeout:90000});
      const rows=Object.values(data.results||{}).flat();
      if(!rows.length){box.innerHTML='<p class="iw-empty">No results returned. Try a broader query or another source.</p>';return;}
      box.innerHTML='<div class="iw-research-actions"><button class="btn gold" id="iw-synthesise">✦ Synthesise with Wonder AI</button><span class="iw-note-inline">AI will compare the discovered evidence and produce a cited research brief.</span></div>'+rows.map(r=>{
        const title=esc(r.title||'Untitled result'),snippet=esc(r.snippet||''),url=validUrl(r.url||''),src=esc(r.source||'resource');
        const video=r.source==='youtube'&&r.id;
        return `<article class="iw-result"><div class="iw-result-main"><span class="badge">${src}</span><h3>${title}</h3><p>${snippet}</p><div class="iw-result-actions">${video?`<button class="btn gold sm" data-play="${esc(r.id)}" data-title="${title}">Play here</button>`:''}<a class="btn sm" href="${url}" target="_blank" rel="noopener noreferrer">Open source ↗</a>${r.download?`<a class="btn sm" href="${validUrl(r.download)}" target="_blank" rel="noopener noreferrer">Open collection files ↗</a>`:''}<button class="btn sm" data-read="${esc(url)}">Read page</button><button class="btn sm" data-ask="${esc((r.title||'')+'. '+(r.snippet||'')+' '+(r.url||''))}">Ask Wonder</button></div></div>${video&&r.thumb?`<button class="iw-thumb" data-play="${esc(r.id)}" data-title="${title}"><img loading="lazy" src="${validUrl(r.thumb)}" alt=""><span>▶</span></button>`:''}</article>`;
      }).join('');
      const synth=$('#iw-synthesise',box);if(synth)synth.onclick=()=>synthesise(q,source,box);
    }catch(err){box.innerHTML='<p class="iw-empty">'+esc(BW.explain(err))+'</p>';}
  }
  async function readPage(url,panel){
    const box=$('#iw-page-result',panel);if(!box)return;
    box.innerHTML='<p class="iw-empty">Reading and extracting page text…</p>';
    try{
      const page=await BW.api('/api/browse',{method:'POST',body:{url},timeout:45000});
      box.innerHTML=`<article class="iw-result"><span class="badge">PAGE EXTRACTED</span><h3>${esc(page.title||url)}</h3><p>${esc(page.description||'')}</p><p>${esc((page.text||'').slice(0,1800))}${(page.text||'').length>1800?'…':''}</p><div class="iw-result-actions"><a class="btn sm" href="${validUrl(page.url||url)}" target="_blank" rel="noopener">Original page ↗</a><button class="btn gold sm" id="iw-analyse-page">Analyse with Wonder</button></div></article>`;
      $('#iw-analyse-page',box).onclick=()=>BW.ask('Analyse this page. Summarise its claims, evidence, limitations, useful facts and relevance to barAngel learning and engineering. Clearly identify uncertainty.\n\nTitle: '+page.title+'\nURL: '+page.url+'\n\n'+page.text,{mode:'research'});
    }catch(err){box.innerHTML='<p class="iw-empty">'+esc(BW.explain(err))+'</p>';}
  }
  BW.views.workspace={init(){},show(){render($('#v-workspace'));}};
})();