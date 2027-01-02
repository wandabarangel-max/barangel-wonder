/* barAngel Wonder Browser + AI Terminal
 * Browser terminal uses existing allowlisted /api/browse and federated /api/search.
 * AI terminal uses the existing provider router /api/chat and /api/research.
 * No arbitrary shell or server-side command execution is exposed.
 */
(function(){
  'use strict';
  const esc = window.BW && BW.esc ? BW.esc : (s)=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const api = (path,opts={}) => BW.api(path,opts);
  const state={browserHistory:[],aiHistory:[]};
  function line(box,kind,html){const el=document.createElement('div');el.className='wt-line wt-'+kind;el.innerHTML=html;box.appendChild(el);box.scrollTop=box.scrollHeight;return el;}
  function browserPanel(){return `
    <section class="wt-shell wt-browser-shell">
      <header class="wt-head"><div><span class="badge">BARANGEL INTELLIGENT BROWSER</span><h2>Wonder Search & Browser</h2><p>Ask in ordinary language. Wonder interprets the topic, searches public sources and connects findings to barAngel learning and engineering.</p></div><span class="wt-state">LIVE SEARCH</span></header>
      <form id="wt-browser-form" class="wt-command"><span>find&gt;</span><input id="wt-browser-input" type="search" autocomplete="off" placeholder="Search the world… ask a question or describe what you need"><button class="btn gold">Search</button></form>
      <div class="wt-browser-tools"><label for="wt-browser-mode">Engine</label><select id="wt-browser-mode"><option value="all">Super Search · all resource types</option><option value="web">Websites & web pages</option><option value="videos">Videos · multiple platforms</option><option value="images">Images & diagrams</option><option value="pdf">PDFs</option><option value="documents">Books & documents</option><option value="papers">Research papers</option><option value="apps">Apps & software</option><option value="github">Code & projects</option><option value="huggingface">AI models</option><option value="ollama">Local AI models</option><option value="oer">Courses & learning</option><option value="ai">AI research agent</option></select><span id="wt-search-status">Natural-language query understanding ready</span></div>
      <div class="wt-shortcuts"><button type="button" data-wbcmd="mechanical engineering design resources">Mechanical engineering</button><button type="button" data-wbcmd="thermodynamics heat transfer practical lessons">Thermodynamics</button><button type="button" data-wbcmd="robotics AI open source projects">AI & robotics</button><button type="button" data-wbcmd="African engineering innovation water energy agriculture">African innovation</button><button type="button" data-wbclear>Clear</button></div>
      <div id="wt-browser-output" class="wt-output wt-browser-output" aria-live="polite"><div class="wt-line wt-system">Super Search is ready. Enter a word, sentence or detailed question. Wonder extracts key concepts, expands engineering synonyms and searches the selected indexes.</div></div>
      <section class="wt-webdesk" aria-label="Wonder in-site browser"><div class="wt-webdesk-top"><b>WONDER WEB WINDOWS</b><div class="wt-webdesk-actions"><button type="button" data-wb-home>Home</button><button type="button" data-wb-external>Open external browser</button></div></div><div class="wt-window-tabs" id="wt-window-tabs"><span class="wt-window-empty">No pages open yet. Choose “Open inside Wonder” on a search result.</span></div><form id="wt-address-form" class="wt-address"><span>https://</span><input id="wt-address" type="url" placeholder="Enter a public HTTPS website address"><button class="btn sm">Go</button></form><div class="wt-window-stage" id="wt-window-stage"><div class="wt-window-welcome"><b>Wonder Browser Window</b><p>Open public websites here as in-site windows. Some sites block embedding; use Open in external browser when that happens.</p></div></div></section>
      <div class="wt-note">Wonder can open supported websites in in-site windows and launch pages in your connected device browser. Some publishers prohibit embedding or require sign-in; those pages open externally instead. Wonder does not bypass access controls.</div>
    </section>`;}
  function terminalPanel(){return `
    <section class="wt-shell">
      <header class="wt-head"><div><span class="badge">BARANGEL INTELLIGENCE</span><h2>AI Terminal</h2><p>Run Wonder AI requests, research tasks and inspect connected model availability.</p></div><span class="wt-state">MODEL ROUTER</span></header>
      <div class="wt-shortcuts"><button type="button" data-aicmd="help">help</button><button type="button" data-aicmd="models">models</button><button type="button" data-aicmd="research mechanical engineering innovation in Africa">research</button><button type="button" data-aicmd="clear">clear</button></div>
      <div id="wt-ai-output" class="wt-output wt-ai-output" aria-live="polite"><div class="wt-line wt-system">Wonder AI terminal ready. Try <b>ask</b>, <b>research</b>, <b>models</b> or <b>help</b>.</div></div>
      <form id="wt-ai-form" class="wt-command"><span>ai&gt;</span><input id="wt-ai-input" autocomplete="off" placeholder="ask Explain how a four-stroke engine works…"><button class="btn gold">Execute</button></form>
      <div class="wt-note">The AI terminal routes through the same configured Wonder model providers as chat. Python, shell and arbitrary machine commands are not enabled here; a future compute sandbox can be connected without exposing the website server.</div>
    </section>`;}
  const STOPWORDS=new Set('a an and are as at be by can do for from how i in into is it me of on or our the their this to using we what when where which who with would'.split(' '));
  const TOPIC_TERMS=[
    [/\b(engine|motor|combustion|powertrain)\b/i,['internal combustion','engine design','power transmission','thermal efficiency']],
    [/\b(pump|water|irrigation)\b/i,['fluid mechanics','pump design','hydraulics','water systems']],
    [/\b(energy|generator|battery|solar|hydrogen)\b/i,['energy systems','power generation','energy storage','thermodynamics']],
    [/\b(weld|fabricat|machin|manufactur)\b/i,['manufacturing','materials engineering','workshop practice','fabrication']],
    [/\b(robot|automation|mechatronic)\b/i,['robotics','control systems','mechatronics','sensors']],
    [/\b(cad|solidworks|freecad|design)\b/i,['CAD','mechanical design','engineering drawings','simulation']],
    [/\b(ai|machine learning|python|agent)\b/i,['artificial intelligence','Python','AI agents','open-source software']]
  ];
  function interpretQuery(raw){
    const clean=String(raw||'').trim().replace(/^(please\s+)?(search|find|look\s+up|browse|google)\s+(for\s+)?/i,'').replace(/\s+/g,' ');
    const tokens=(clean.toLowerCase().match(/[a-z0-9][a-z0-9+.#-]*/g)||[]).filter(x=>x.length>1&&!STOPWORDS.has(x));
    const terms=[];for(const t of tokens){if(!terms.includes(t))terms.push(t);}
    const expansions=[];for(const [pattern,words] of TOPIC_TERMS){if(pattern.test(clean)){for(const word of words)if(!expansions.includes(word))expansions.push(word);}}
    const focused=terms.slice(0,12).join(' ');
    return {query:clean,keywords:focused||clean,expansions:expansions.slice(0,8)};
  }
  function buildSearchCode(parsed,mode){
    const phrase=String(parsed.query||'').trim().replace(/[<>]/g,' ').replace(/\s+/g,' ');
    const tokens=(phrase.toLowerCase().match(/[a-z0-9][a-z0-9+.#-]*/g)||[]).filter(t=>t.length>1&&!STOPWORDS.has(t));
    const unique=[...new Set(tokens)].slice(0,14);
    const related=(parsed.expansions||[]).slice(0,5);
    const core=unique.join(' ');
    const expanded=[core,...related].filter(Boolean).join(' ');
    const rules={pdf:{src:'web',query:expanded+' filetype:pdf'},documents:{src:'archive',query:expanded+' (book OR manual OR document OR pdf)'},web:{src:'web',query:expanded},videos:{src:'videos',query:expanded+' tutorial documentary lecture'},images:{src:'images',query:expanded},ai:{src:'huggingface',query:expanded+' model'},apps:{src:'github',query:expanded+' application software'},all:{src:'all',query:expanded}};
    const chosen=rules[mode]||{src:mode,query:expanded};
    return { ...chosen, code:{tokens:unique,related_terms:related,source_index:chosen.src,query:chosen.query,filters:mode==='pdf'?['PDF filetype']:mode==='videos'?['video platforms']:mode==='images'?['image catalogues']:[]} };
  }
  function resourceCard(r){
    const url=String(r.url||'');let thumb=String(r.thumb||r.image_url||'');
    if(!/^https:\/\//i.test(thumb))thumb='';
    const kind=String(r.kind||'resource').toLowerCase();
    const media=thumb?'<a class="wt-media-preview" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer"><img loading="lazy" src="'+esc(thumb)+'" alt="'+esc(r.title||'Resource preview')+'" referrerpolicy="no-referrer"></a>':'';
    const video=kind==='video'&&r.embed_url?'<a class="wt-video-open" href="'+esc(r.embed_url)+'" target="_blank" rel="noopener noreferrer">▶ Open video player</a>':'';
    return '<article class="wt-resource-card '+(thumb?'has-media':'')+'">'+media+'<div class="wt-resource-copy"><div class="wt-result-meta">'+esc(r.source||'public source')+' · '+esc(kind)+(r.license?' · '+esc(r.license):'')+'</div><b>'+esc(r.title||'Untitled result')+'</b><p>'+esc(r.snippet||'No description supplied by source.')+'</p>'+video+'<div class="wt-result-actions"><a href="'+esc(url||'#')+'" target="_blank" rel="noopener noreferrer">Open source ↗</a><button type="button" data-wb-inside="'+esc(url)+'" data-wb-title="'+esc(r.title||'')+'">Open inside Wonder</button><button type="button" data-wbread="'+esc(url)+'">Read text</button><button type="button" data-wb-ask="'+esc((r.title||'')+' '+(r.snippet||'')+' '+url)+'">Ask AI</button></div></div></article>';
  }
  const webWindows=[];
  let activeWebWindow=-1;
  function safeWebUrl(raw){try{const u=new URL(raw);if(u.protocol!=='https:')throw new Error('Only public HTTPS websites can be opened.');return u.href;}catch(e){throw new Error(e.message||'Enter a valid HTTPS URL.');}}
  function renderWebWindows(panel){
    const tabs=panel.querySelector('#wt-window-tabs'),stage=panel.querySelector('#wt-window-stage');if(!tabs||!stage)return;
    tabs.innerHTML=webWindows.length?webWindows.map((w,i)=>'<button type="button" class="'+(i===activeWebWindow?'on':'')+'" data-wb-tab="'+i+'">'+esc(w.title||new URL(w.url).hostname)+' <span data-wb-close="'+i+'">×</span></button>').join(''):'<span class="wt-window-empty">No pages open yet. Choose “Open inside Wonder” on a search result.</span>';
    tabs.querySelectorAll('[data-wb-tab]').forEach(b=>b.onclick=e=>{if(e.target.hasAttribute('data-wb-close')){const i=Number(e.target.dataset.wbClose);webWindows.splice(i,1);activeWebWindow=Math.min(activeWebWindow,webWindows.length-1);renderWebWindows(panel);return;}activeWebWindow=Number(b.dataset.wbTab);renderWebWindows(panel);});
    stage.innerHTML='';
    if(activeWebWindow<0||!webWindows[activeWebWindow]){stage.innerHTML='<div class="wt-window-welcome"><b>Wonder Browser Window</b><p>Open a public website to browse inside Wonder.</p></div>';return;}
    const w=webWindows[activeWebWindow];const bar=document.createElement('div');bar.className='wt-window-toolbar';bar.innerHTML='<span>'+esc(w.url)+'</span><button type="button" data-wb-popout>Open externally ↗</button>';stage.appendChild(bar);
    const frame=document.createElement('iframe');frame.className='wt-webframe';frame.title=w.title||'Wonder browser page';frame.referrerPolicy='strict-origin-when-cross-origin';frame.loading='lazy';frame.sandbox='allow-forms allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox';frame.src=w.url;stage.appendChild(frame);
    stage.querySelector('[data-wb-popout]').onclick=()=>window.open(w.url,'_blank','noopener,noreferrer');
    frame.addEventListener('error',()=>{line(panel.querySelector('#wt-browser-output'),'system','This website does not permit an embedded view. Use Open externally.');});
  }
  function openInWonder(raw,panel,title){
    try{const url=safeWebUrl(raw);let i=webWindows.findIndex(x=>x.url===url);if(i<0){webWindows.push({url,title:title||new URL(url).hostname});i=webWindows.length-1;}activeWebWindow=i;renderWebWindows(panel);const address=panel.querySelector('#wt-address');if(address)address.value=url;return true;}catch(e){line(panel.querySelector('#wt-browser-output'),'error',esc(e.message));return false;}
  }
  async function browserAgent(mode,prompt,panel){
    const out=panel.querySelector('#wt-browser-output');
    const pending=line(out,'system',mode==='research'?'Wonder Research Agent is comparing sources and preparing a cited brief…':'Wonder AI is analysing the selected source…');
    try{
      if(mode==='research'){
        const data=await api('/api/research',{method:'POST',body:{query:prompt,source:'all'},timeout:180000});
        pending.className='wt-line wt-result';
        pending.innerHTML='<b>'+esc(data.query||prompt)+'</b><pre>'+esc(data.report||'No research report returned.')+'</pre><small>'+esc(data.provider||'Wonder')+' · '+esc(data.model||'')+' · '+(data.evidence_count||0)+' references</small><ol>'+((data.references||[]).map(x=>'<li><a href="'+esc(x.url||'#')+'" target="_blank" rel="noopener noreferrer">'+esc(x.title||'Source')+'</a></li>').join(''))+'</ol>';
      }else{
        const data=await api('/api/chat',{method:'POST',body:{messages:[{role:'user',content:prompt}],mode:'research',max_tokens:1400},timeout:180000});
        pending.className='wt-line wt-result';pending.innerHTML='<b>Wonder AI</b><pre>'+esc(data.reply||'No reply returned.')+'</pre><small>'+esc(data.provider||'Provider')+' · '+esc(data.model||'')+'</small>';
      }
    }catch(e){pending.className='wt-line wt-error';pending.textContent=BW.explain(e);}
  }
  async function browserCommand(raw,panel){
    const out=panel.querySelector('#wt-browser-output');const input=panel.querySelector('#wt-browser-input');
    const cmd=String(raw||'').trim();if(!cmd)return;
    const match=cmd.match(/^(help|clear|back|open|read|search|find|research|ask)\b(?:\s+([\s\S]*))?$/i);
    const verb=match?match[1].toLowerCase():'search';const arg=match?(match[2]||'').trim():cmd;
    if(verb==='help'){line(out,'system','<b>Search and browser commands</b><br><code>any words or sentence</code> — search the internet and learning indexes<br><code>search &lt;question&gt;</code> / <code>find &lt;topic&gt;</code> — federated search<br><code>research &lt;question&gt;</code> — search, then ask the Wonder research agent for a cited brief<br><code>read &lt;https-url&gt;</code> — extract an approved public page<br><code>open &lt;https-url&gt;</code> — open the original page<br><code>back</code> — reopen the previous page<br><code>clear</code> — clear output');return;}
    if(verb==='clear'){out.innerHTML='';return;}
    if(verb==='back'){const url=state.browserHistory.pop();if(url){window.open(url,'_blank','noopener,noreferrer');line(out,'system','Reopened '+esc(url));}else line(out,'error','No previous browser URL in this session.');return;}
    if(verb==='open'||verb==='read'){
      try{const u=new URL(arg);if(u.protocol!=='https:')throw new Error('Only HTTPS URLs are supported.');state.browserHistory.push(u.href);
        if(verb==='open'){openInWonder(u.href,panel,u.hostname);line(out,'result','Opened inside Wonder: <a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.href)+'</a> <button type="button" data-wb-open-external>Open externally ↗</button>');out.querySelector('[data-wb-open-external]')?.addEventListener('click',()=>window.open(u.href,'_blank','noopener,noreferrer'));return;}
        line(out,'system','Reading page through Wonder approved-source reader…');const page=await api('/api/browse',{method:'POST',body:{url:u.href},timeout:45000});line(out,'result','<b>'+esc(page.title||page.url)+'</b><p>'+esc(page.description||'')+'</p><pre>'+esc((page.text||'').slice(0,9000))+'</pre><a href="'+esc(page.url||u.href)+'" target="_blank" rel="noopener noreferrer">Open original page ↗</a><button type="button" data-wb-analyse>Analyse this page with Wonder AI</button>');const b=out.querySelector('[data-wb-analyse]');if(b)b.onclick=()=>browserAgent('chat','Analyse this page for barAngel learning and engineering. Identify evidence, limitations and practical next steps.\n'+page.title+'\n'+page.text.slice(0,10000),panel);
      }catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    if(verb==='ask'){browserAgent('chat',arg,panel);return;}
    if(!arg){line(out,'error','Enter a search topic or question.');return;}
    const interpreted=interpretQuery(arg);const mode=panel.querySelector('#wt-browser-mode')?.value||'all';const searchPlan=buildSearchCode(interpreted,mode);const source=mode==='ai'?'all':searchPlan.src;
    const status=panel.querySelector('#wt-search-status');if(status)status.textContent='Interpreting: '+interpreted.keywords;
    line(out,'user','find&gt; '+esc(interpreted.query));
    if(mode==='ai'){browserAgent('research',interpreted.query+'\\nSearch code: '+searchPlan.query+'\\nExtracted terms: '+searchPlan.code.tokens.join(', ')+'\\nRelated concepts: '+interpreted.expansions.join(', '),panel);return;}
    const pending=line(out,'system','Interpreting your request and searching '+esc(source==='all'?'all connected public indexes':source)+'…');
    try{
      const data=await api('/api/search?q='+encodeURIComponent(searchPlan.query)+'&src='+encodeURIComponent(source),{timeout:90000});
      let rows=Array.isArray(data.ranked_results)?data.ranked_results:Object.values(data.results||{}).flat();
      const seen=new Set();rows=rows.filter(r=>{const u=String(r.url||'').split('#')[0];if(!u||seen.has(u))return false;seen.add(u);return true;}).slice(0,30);
      pending.remove();
      if(!rows.length){line(out,'system','No results returned. Try a shorter phrase, a technical synonym, or another source filter.');return;}
      const summary='<b>'+rows.length+' results</b> · '+esc(data.source_count||Object.keys(data.results||{}).length)+' source groups checked'+(Object.keys(data.errors||{}).length?' · '+Object.keys(data.errors).length+' source groups unavailable':'');
      line(out,'system',summary+'<p><b>Search code generated:</b> '+esc(searchPlan.query)+'<br>Extracted terms: '+esc(searchPlan.code.tokens.join(' · '))+(interpreted.expansions.length?'<br>Related concepts: '+esc(interpreted.expansions.join(' · ')):'')+'</p><div class="wt-agent-actions"><button type="button" data-wb-research>✦ Ask Research Agent to analyse these results</button><button type="button" data-wb-broaden>Search related concepts</button></div>');
      const resultLine=line(out,'result',rows.map(resourceCard).join(''));
      resultLine.querySelectorAll('[data-wb-inside]').forEach(b=>b.onclick=()=>openInWonder(b.dataset.wbInside,panel,b.dataset.wbTitle));
      resultLine.querySelectorAll('[data-wbread]').forEach(b=>b.onclick=()=>browserCommand('read '+b.dataset.wbread,panel));
      resultLine.querySelectorAll('[data-wb-ask]').forEach(b=>b.onclick=()=>browserAgent('chat','Explain this source, assess its relevance and identify what should be verified: '+b.dataset.wbAsk,panel));
      out.querySelector('[data-wb-research]').onclick=()=>browserAgent('research',interpreted.query,panel);
      out.querySelector('[data-wb-broaden]').onclick=()=>browserCommand('search '+[interpreted.query,...interpreted.expansions].join(' '),panel);
    }catch(e){pending.className='wt-line wt-error';pending.textContent=BW.explain(e);}
  }
  async function aiCommand(raw,panel){
    const out=panel.querySelector('#wt-ai-output');const input=panel.querySelector('#wt-ai-input');const cmd=raw.trim();if(!cmd)return;line(out,'user','ai&gt; '+esc(cmd));
    const [verb,...rest]=cmd.split(/\s+/);const arg=rest.join(' ');
    if(verb==='help'){line(out,'system','<b>Commands</b><br><code>ask &lt;prompt&gt;</code> — ask Wonder AI<br><code>research &lt;question&gt;</code> — search sources and synthesise a cited brief<br><code>models</code> — show configured provider readiness<br><code>clear</code> — clear terminal output<br><br>Plain text is treated as an <code>ask</code> request.');return;}
    if(verb==='clear'){out.innerHTML='';return;}
    if(verb==='models'){
      try{const data=await api('/api/status');const providers=data.providers||{};line(out,'result',Object.entries(providers).map(([type,rows])=>'<b>'+esc(type)+'</b><ul>'+rows.map(x=>'<li>'+esc(x.name||x.id)+' — '+(x.ready?'READY':'not ready')+' · '+esc(x.model||'model unspecified')+'</li>').join('')+'</ul>').join('')||'No provider records returned.');}
      catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    if(verb==='research'){
      if(!arg){line(out,'error','Enter a research question.');return;}line(out,'system','Searching sources and preparing a cited brief…');
      try{const data=await api('/api/research',{method:'POST',body:{query:arg,source:'all'},timeout:180000});line(out,'result','<b>'+esc(data.query)+'</b><pre>'+esc(data.report||'No report returned.')+'</pre><p>Provider: '+esc(data.provider||'Wonder')+' · '+esc(data.model||'')+' · '+(data.evidence_count||0)+' references</p><ol>'+((data.references||[]).map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title)+'</a></li>').join(''))+'</ol>');}
      catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    const prompt=verb==='ask'?arg:cmd;
    if(!prompt){line(out,'error','Enter a question or instruction.');return;}
    const pending=line(out,'system','Wonder is thinking…');
    try{const data=await api('/api/chat',{method:'POST',body:{messages:[{role:'user',content:prompt}],mode:'general',max_tokens:1800},timeout:180000});pending.className='wt-line wt-result';pending.innerHTML='<b>Wonder AI</b><pre>'+esc(data.reply||'No reply returned.')+'</pre><small>'+esc(data.provider||'Provider')+' · '+esc(data.model||'')+'</small>';}
    catch(e){pending.className='wt-line wt-error';pending.textContent=BW.explain(e);}
  }
  function mountBrowser(panel){const form=panel.querySelector('#wt-browser-form');if(!form||form.dataset.bound)return;form.dataset.bound='1';form.onsubmit=e=>{e.preventDefault();const input=panel.querySelector('#wt-browser-input');browserCommand(input.value,panel);input.value='';};panel.querySelectorAll('[data-wbcmd]').forEach(b=>b.onclick=()=>browserCommand(b.dataset.wbcmd,panel));panel.querySelector('[data-wbclear]').onclick=()=>{panel.querySelector('#wt-browser-output').innerHTML='';};const addr=panel.querySelector('#wt-address-form');if(addr)addr.onsubmit=e=>{e.preventDefault();let v=panel.querySelector('#wt-address').value.trim();if(v&&!/^https:\/\//i.test(v))v='https://'+v;openInWonder(v,panel);};panel.querySelector('[data-wb-home]')?.addEventListener('click',()=>{activeWebWindow=-1;renderWebWindows(panel);});panel.querySelector('[data-wb-external]')?.addEventListener('click',()=>{const w=webWindows[activeWebWindow];if(w)window.open(w.url,'_blank','noopener,noreferrer');else line(panel.querySelector('#wt-browser-output'),'system','Open a page first.');});renderWebWindows(panel);}
  function mount(panel){const form=panel.querySelector('#wt-ai-form');if(!form||form.dataset.bound)return;form.dataset.bound='1';form.onsubmit=e=>{e.preventDefault();const input=panel.querySelector('#wt-ai-input');aiCommand(input.value,panel);input.value='';};panel.querySelectorAll('[data-aicmd]').forEach(b=>b.onclick=()=>{if(b.dataset.aicmd==='clear'){panel.querySelector('#wt-ai-output').innerHTML='';return;}aiCommand(b.dataset.aicmd,panel);});}
  window.WonderTerminal={browserPanel,terminalPanel,mountBrowser,mount};
})();