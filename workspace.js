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

  const GH_REPOS=[
    ['ollama/ollama','Local model runner with a simple local API','Local inference'],
    ['ggml-org/llama.cpp','Portable, quantised inference across CPUs and supported accelerators','Local inference'],
    ['huggingface/transformers','Model architectures, tokenizers and pretrained model tooling','Model library'],
    ['vllm-project/vllm','High-throughput model serving with OpenAI-compatible APIs','Model serving'],
    ['BerriAI/litellm','Unified gateway for routing across model providers','API gateway'],
    ['langchain-ai/langgraph','Stateful, controllable agent workflows','Agents'],
    ['run-llama/llama_index','Data ingestion, indexing and retrieval for LLM applications','RAG'],
    ['modelcontextprotocol/servers','Reference MCP servers for connecting AI to tools and data','Tool connectors'],
    ['github/github-mcp-server','GitHub tools exposed through the Model Context Protocol','GitHub tools'],
    ['Comfy-Org/ComfyUI','Node-based open-source image and media workflow engine; build and connect local workflows','Image & video workflows'],
    ['Wan-Video/Wan2.1','Open video-generation model and inference code; check model licence and hardware needs','Open video generation'],
    ['Lightricks/LTX-Video','Open video-generation model and tooling for local research and experimentation','Open video generation'],
    ['Open-Sora/Open-Sora','Open research implementation for text-to-video generation','Open video research'],
    ['blender/blender','Open-source 3D creation suite for modelling, animation, rendering and simulation','3D & animation'],
    ['FreeCAD/FreeCAD','Parametric 3D CAD modeller for mechanical design and engineering','CAD & mechanical design'],
    ['openscad/openscad','Programmable solid CAD using code and parametric models','CAD & code design'],
    ['LibreCAD/LibreCAD','Open-source 2D CAD drafting application','2D CAD'],
    ['OpenFOAM/OpenFOAM-dev','Open-source computational fluid dynamics toolkit','CAE & CFD'],
    ['Open-Cascade-SAS/OCCT','Open CASCADE geometry kernel for CAD, CAM and CAE applications','CAD kernel'],
    ['KiCad/kicad-source-mirror','Open-source electronic design automation for schematics and PCB layout','Electronics CAD'],
    ['ONLYOFFICE/DocumentServer','Open-source document, spreadsheet and presentation editing platform','Documents & office'],
    ['openai/whisper','Open-source speech recognition model and code','Speech'],
    ['open-webui/open-webui','Self-hosted interface for local and hosted models','AI interface'],
    ['public-apis/public-apis','Community catalogue of free public APIs','API directory'],
    ['public-api-lists/public-api-lists','Searchable catalogue of public APIs with a JSON API','API directory'],
    ['ripienaar/free-for-dev','Maintained list of developer services with free tiers','Free services'],
    ['li3500764/opencat','Self-hostable multi-model AI workspace with agents, RAG, memory and image tasks. Repository licence metadata is not declared; verify before adoption.','AI workspace · licence check'],
    ['muhtalhakhan/open-agent','Provider-agnostic agent runtime with browser, computer, file and MCP tools. Review permissions before enabling computer actions.','Agent runtime'],
    ['regnull/openbot','Self-hosted persistent team of AI bots with tools, memory and workflows','Multi-agent platform'],
    ['tangency-labs/fieldcraft','Open engineering modeller for structures, heat transfer and fluids; Apache-2.0','CAE · FEA · CFD'],
    ['storytold/cadcraft','Open-source Rust CAD/drafting application with automation interfaces; Apache-2.0','CAD · drafting'],
    ['ghbalf/freecad-ai','Experimental AI assistant workbench for FreeCAD; LGPL-2.1','AI-assisted CAD'],
    ['Mapped-Assembly/Open-CAD','Modular programmable CAD toolkit and agent platform; inspect current licence and maturity','AI CAD toolkit'],
    ['OpenModelica/OpenModelica','Modelica-based modelling and simulation environment; verify the applicable licence for your use','System simulation'],
    ['gazebosim/gz-sim','Open-source robotics and physical-world simulation; Apache-2.0','Robotics simulation'],
    ['cyberbotics/webots','Robot simulator for mobile robots and sensors; Apache-2.0','Robotics simulation'],
    ['google-deepmind/mujoco','Physics engine for articulated systems and robotics; Apache-2.0','Physics simulation'],
    ['projectchrono/chrono','Multibody dynamics and multiphysics simulation library; BSD-3-Clause','Multiphysics simulation'],
    ['godotengine/godot','Open-source 2D/3D engine for interactive virtual labs and digital environments; MIT','Virtual environments'],
    ['Acly/krita-ai-diffusion','AI image-generation and editing workflow inside Krita; GPL-3.0','AI creative tools']
  ];

  const SIMULATORS=[
    {name:'FieldCraft',topic:'Structural mechanics, heat transfer, meshing and CFD research modeller · Apache-2.0',url:'https://github.com/tangency-labs/fieldcraft'},
    {name:'OpenModelica',topic:'Modelica-based system modelling for dynamic physical systems; verify licence details',url:'https://github.com/OpenModelica/OpenModelica'},
    {name:'Gazebo Sim',topic:'Robotics simulation with sensors, environments and physics · Apache-2.0',url:'https://github.com/gazebosim/gz-sim'},
    {name:'Webots',topic:'Robot simulation for education, prototyping and control experiments · Apache-2.0',url:'https://github.com/cyberbotics/webots'},
    {name:'MuJoCo',topic:'Physics simulation for articulated mechanisms, robotics and control · Apache-2.0',url:'https://github.com/google-deepmind/mujoco'},
    {name:'Project Chrono',topic:'Multibody dynamics and multiphysics simulation library · BSD-3-Clause',url:'https://github.com/projectchrono/chrono'},
    {name:'OpenFOAM',topic:'Computational fluid dynamics for flow and heat-transfer studies; check distribution and licence terms',url:'https://github.com/OpenFOAM/OpenFOAM-dev'},
    {name:'Blender',topic:'3D modelling, animation, rendering and visualisation for engineering concepts',url:'https://github.com/blender/blender'},
    {name:'Godot Engine',topic:'Build interactive virtual workshops, training scenes and digital-twin interfaces · MIT',url:'https://github.com/godotengine/godot'}
  ];
  const CREATION_TOOLS=[
    {name:'ComfyUI',topic:'Node-based image and video-generation workflows; GPL-3.0. Models have separate licences.',url:'https://github.com/Comfy-Org/ComfyUI'},
    {name:'OpenCat',topic:'Self-hosted multi-model AI workspace with agent orchestration, RAG, memory and async image tasks. Repository licence needs verification.',url:'https://github.com/li3500764/opencat'},
    {name:'Open WebUI',topic:'Self-hosted interface for local and hosted model providers',url:'https://github.com/open-webui/open-webui'},
    {name:'Ollama',topic:'Run supported open-weight models locally and expose a local model API',url:'https://github.com/ollama/ollama'},
    {name:'Krita AI Diffusion',topic:'AI-assisted image generation, inpainting and outpainting in Krita · GPL-3.0',url:'https://github.com/Acly/krita-ai-diffusion'},
    {name:'Blender',topic:'Create 3D assets, animations, scenes and rendered concept films',url:'https://github.com/blender/blender'},
    {name:'Wan 2.1',topic:'Open video-generation research and model tooling; check model-specific terms and hardware',url:'https://github.com/Wan-Video/Wan2.1'},
    {name:'LTX-Video',topic:'Video-generation model and workflows; check model-specific terms and hardware',url:'https://github.com/Lightricks/LTX-Video'},
    {name:'Open-Sora',topic:'Open research implementation for text-to-video generation',url:'https://github.com/hpcaitech/Open-Sora'}
  ];

  const PUBLIC_API_LINKS=[
    ['OpenAlex','Scholarly works and authors','https://docs.openalex.org/','Connected'],
    ['Wikipedia / MediaWiki','Public encyclopedia search','https://www.mediawiki.org/wiki/API:Main_page','Connected'],
    ['Internet Archive','Books, media and collection search','https://archive.org/developers/','Connected'],
    ['Wikimedia Commons','Images with attribution and licence metadata','https://www.mediawiki.org/wiki/API:Imageinfo','Connected'],
    ['DuckDuckGo Instant Answers','Public instant-answer endpoint','https://duckduckgo.com/api','Connected'],
    ['YouTube via public Piped instances','Best-effort public video search fallback','https://docs.piped.video/docs/api-documentation/','Connected fallback'],
    ['Crossref','Public scholarly DOI metadata API','https://api.crossref.org/swagger-ui/index.html','Available to connect'],
    ['arXiv','Public research-paper API','https://info.arxiv.org/help/api/index.html','Available to connect'],
    ['Open Library','Public books and editions API','https://openlibrary.org/developers/api','Available to connect'],
    ['Open-Meteo','Public weather API with free non-commercial access','https://open-meteo.com/en/docs','Available to connect'],
    ['GitHub REST API','Public repository and source metadata','https://docs.github.com/en/rest','Connected here']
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
        <button data-iw="research" class="on">Research</button><button data-iw="browser">Browser</button><button data-iw="library">Knowledge Library</button><button data-iw="learn">Learning Studio</button><button data-iw="agents">Agents</button><button data-iw="models">Model Exchange</button><button data-iw="github">GitHub AI & APIs</button><button data-iw="simulators">Virtual Labs</button><button data-iw="creation">AI Creation</button><button data-iw="watch">Watch</button>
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

    if(name==='github')panel.innerHTML=`<div class="iw-section-head"><div><h2>GitHub AI & Free Public API Library</h2><p>Explore open-source AI building blocks, model runtimes, agent workspaces, CAD/CAM, simulation engines, creative tools and public APIs. Every repository is a project link, not an installed integration; verify licences, maturity, model terms and compute requirements.</p></div><span class="badge">OPEN ECOSYSTEM</span></div><form id="iw-gh-form" class="iw-inline"><input id="iw-gh-q" type="search" placeholder="Search GitHub repositories: OpenCat, CADCraft, FieldCraft, agents, simulation, AI media…" value="topic:large-language-models"><button class="btn gold">Search GitHub</button></form><div class="iw-source-row" id="iw-gh-shortcuts"><button type="button" data-gh-q="topic:large-language-models">LLMs</button><button type="button" data-gh-q="topic:ai-agents">AI agents</button><button type="button" data-gh-q="topic:inference">Inference</button><button type="button" data-gh-q="topic:retrieval-augmented-generation">RAG</button><button type="button" data-gh-q="topic:computer-vision">Vision</button><button type="button" data-gh-q="topic:text-to-video">Video generation</button><button type="button" data-gh-q="CAD parametric mechanical design">CAD / CAM</button><button type="button" data-gh-q="computational fluid dynamics open source">CAE / CFD</button><button type="button" data-gh-q="open source office document editor">Office & documents</button><button type="button" data-gh-q="topic:public-api">Public APIs</button></div><div id="iw-gh-results"><h3>Curated open-source repositories</h3><div class="iw-grid">${GH_REPOS.map(x=>card(x[0],x[1],x[2],'https://github.com/'+x[0],'View repository')).join('')}</div></div><div class="iw-section-head"><div><h2>Public APIs for Wonder's knowledge network</h2><p>Some sources are already used by Wonder's search engine. Others are documented candidates, not yet connected to production routes.</p></div></div><div class="iw-grid">${PUBLIC_API_LINKS.map(x=>card(x[0],x[1],x[3],x[2],'API documentation')).join('')}</div><div class="iw-note"><b>Important:</b> GitHub Models' hosted inference service was retired on 30 July 2026. This library uses public repositories and GitHub's public repository API instead; it does not claim GitHub provides a free hosted model API. Open-source model licences, hardware needs and each hosted provider's quotas must be checked separately.</div>`;
    if(name==='simulators')panel.innerHTML=`<div class="iw-section-head"><div><h2>Virtual Labs & Simulation Environments</h2><p>Explore open engineering simulators for mechanisms, robotics, structures, fluids, heat transfer and interactive digital environments.</p></div><span class="badge">ENGINEERING LAB</span></div><div class="iw-note"><b>How this works:</b> these are upstream tools, not software secretly running inside the Vercel website. Install and run desktop simulators on a suitable PC, or connect a separately hosted simulation service later. Start with small validated models; compare results with hand calculations, reference cases and experimental data. Hardware, platform support and licence terms vary.</div><div class="iw-grid">${SIMULATORS.map(x=>card(x.name,x.topic,'VIRTUAL LAB',x.url,'Open project')).join('')}</div><div class="iw-section-head"><div><h2>barAngel engineering workflow</h2><p>Use the lab as part of a complete design process, not as a substitute for engineering verification.</p></div></div><ol class="iw-lab-steps"><li>Define the physical problem, assumptions and boundary conditions.</li><li>Build a simple model and estimate the result by hand.</li><li>Run the simulation and record mesh, solver, timestep and convergence settings.</li><li>Compare against theory, trusted benchmarks or measurements.</li><li>Save source files, plots, units, limitations and revision notes with the project.</li></ol>`;
    if(name==='creation')panel.innerHTML=`<div class="iw-section-head"><div><h2>AI Creation Environment</h2><p>A discovery and orchestration shelf for creating images, video, 3D scenes, agents and research workflows.</p></div><span class="badge">CREATE · COMPOSE · BUILD</span></div><div class="iw-note"><b>Provider independence:</b> Wonder AI remains the barAngel interface and coordinator. These projects are optional tools that can be connected through adapters or run locally; they are not all installed in this website. Keep model weights, code and generated assets under your control, and check each model's separate licence.</div><div class="iw-grid">${CREATION_TOOLS.map(x=>card(x.name,x.topic,'CREATION TOOL',x.url,'Explore tool')).join('')}</div><div class="iw-section-head"><div><h2>Creation pipeline</h2><p>Connect the tools through repeatable stages.</p></div></div><ol class="iw-lab-steps"><li>Idea and brief — Wonder AI converts the concept into a clear creative specification.</li><li>Research — collect references, rights and technical constraints.</li><li>Generate — use a selected local or hosted image, video, 3D or agent tool.</li><li>Refine — edit layers, timelines, geometry, prompts and scene components.</li><li>Review — check provenance, licences, accuracy and safety.</li><li>Publish — save outputs, prompts, model details and source files to the project library.</li></ol>`;
    if(name==='watch')panel.innerHTML=`<div class="iw-section-head"><div><h2>Educational media centre</h2><p>Discover videos and open them inside Wonder AI's player.</p></div></div><form id="iw-video" class="iw-inline"><input id="iw-vq" type="search" placeholder="Search engineering, AI, manufacturing, energy…"><button class="btn gold">Find lessons</button></form><div id="iw-video-results" class="iw-results"></div><div class="iw-note">Playback is embedded from YouTube. Download only where the publisher or platform explicitly permits it; this app does not rip protected streams.</div>`;
    panel.onclick=e=>{
      if(e.target.closest('[data-gh-curated]')){githubCurated(panel);return;}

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
    if(name==='github'){
      $('#iw-gh-form',panel).onsubmit=e=>{e.preventDefault();githubRepoSearch($('#iw-gh-q',panel).value.trim(),panel);};
      $('#iw-gh-shortcuts',panel).onclick=e=>{const b=e.target.closest('[data-gh-q]');if(!b)return;$('#iw-gh-q',panel).value=b.dataset.ghQ;githubRepoSearch(b.dataset.ghQ,panel);};
    }
    if(name==='watch')$('#iw-video',panel).onsubmit=e=>{e.preventDefault();search($('#iw-vq',panel).value.trim(),root,'video','#iw-video-results');};
  }


  function githubCurated(panel){
    const box=$('#iw-gh-results',panel);if(!box)return;
    box.innerHTML='<h3>Curated open-source repositories</h3><div class="iw-grid">'+GH_REPOS.map(x=>card(x[0],x[1],x[2],'https://github.com/'+x[0],'View repository')).join('')+'</div>';
  }
  async function githubRepoSearch(query,panel){
    const box=$('#iw-gh-results',panel);if(!box||!query)return;
    box.innerHTML='<p class="iw-empty"><span class="spin"></span> Searching GitHub public repositories…</p>';
    try{
      const data=await BW.api('/api/github/repos?q='+encodeURIComponent(query),{timeout:20000});
      const rows=data.results||[];
      if(!rows.length){box.innerHTML='<p class="iw-empty">No repositories found. Try a broader query.</p>';return;}
      box.innerHTML='<div class="iw-section-head"><div><h3>Live GitHub results</h3><p>'+rows.length+' repositories · public GitHub API · '+(data.cached?'cached result':'fresh search')+'</p></div><button class="btn sm" data-gh-curated>Back to curated list</button></div><div class="iw-grid">'+rows.map(r=>card(r.name,(r.description||'No description')+' · ★ '+Number(r.stars||0).toLocaleString()+' · '+(r.language||'Unknown language')+' · Licence: '+(r.license||'not specified'),r.archived?'ARCHIVED':'GITHUB REPOSITORY',r.url,'View repository')).join('')+'</div>';
    }catch(err){box.innerHTML='<p class="iw-empty">'+esc(BW.explain(err))+'</p><p class="iw-note">The curated repository links remain available above in the GitHub AI & APIs library.</p>';}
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