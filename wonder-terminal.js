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
      <form id="wt-browser-form" class="wt-command"><span>find&gt;</span><input id="wt-browser-input" type="search" autocomplete="off" placeholder="Find anything… e.g. design a low-cost water pump for rural farms"><button class="btn gold">Search</button></form>
      <div class="wt-browser-tools"><label for="wt-browser-source">Sources</label><select id="wt-browser-source"><option value="all">All public sources</option><option value="papers">Research papers</option><option value="wiki">Wikipedia</option><option value="archive">Internet Archive</option><option value="video">Videos</option><option value="web">Open web</option><option value="github">GitHub / code</option><option value="huggingface">AI models</option><option value="oer">Open courses</option><option value="social">Public social learning posts</option></select><span id="wt-search-status">Natural-language search enabled</span></div>
      <div class="wt-shortcuts"><button type="button" data-wbcmd="mechanical engineering design resources">Mechanical engineering</button><button type="button" data-wbcmd="thermodynamics heat transfer practical lessons">Thermodynamics</button><button type="button" data-wbcmd="robotics AI open source projects">AI & robotics</button><button type="button" data-wbcmd="African engineering innovation water energy agriculture">African innovation</button><button type="button" data-wbclear>Clear</button></div>
      <div id="wt-browser-output" class="wt-output wt-browser-output" aria-live="polite"><div class="wt-line wt-system">Type a word, phrase, question or full sentence. You do not need to type a command. Example: <b>How can I build a small efficient water pump using locally available materials?</b></div></div>
      <div class="wt-note">Search combines Wonder's connected public indexes. Agent-assisted research can analyse results and create a cited brief. Publisher access, private content, sign-ins and embedding rules remain controlled by each source.</div>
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
    [/\\b(engine|motor|combustion|powertrain)\\b/i,['internal combustion','engine design','power transmission','thermal efficiency']],
    [/\\b(pump|water|irrigation)\\b/i,['fluid mechanics','pump design','hydraulics','water systems']],
    [/\\b(energy|generator|battery|solar|hydrogen)\\b/i,['energy systems','power generation','energy storage','thermodynamics']],
    [/\\b(weld|fabricat|machin|manufactur)\\b/i,['manufacturing','materials engineering','workshop practice','fabrication']],
    [/\\b(robot|automation|mechatronic)\\b/i,['robotics','control systems','mechatronics','sensors']],
    [/\\b(cad|solidworks|freecad|design)\\b/i,['CAD','mechanical design','engineering drawings','simulation']],
    [/\\b(ai|machine learning|python|agent)\\b/i,['artificial intelligence','Python','AI agents','open-source software']]
  ];
  function interpretQuery(raw){
    const clean=String(raw||'').trim().replace(/^(please\\s+)?(search|find|look\\s+up|browse|google)\\s+(for\\s+)?/i,'').replace(/\\s+/g,' ');
    const tokens=(clean.toLowerCase().match(/[a-z0-9][a-z0-9+.#-]*/g)||[]).filter(x=>x.length>1&&!STOPWORDS.has(x));
    const terms=[];for(const t of tokens){if(!terms.includes(t))terms.push(t);}
    const expansions=[];for(const [pattern,words] of TOPIC_TERMS){if(pattern.test(clean)){for(const word of words)if(!expansions.includes(word))expansions.push(word);}}
    const focused=terms.slice(0,12).join(' ');
    return {query:clean,keywords:focused||clean,expansions:expansions.slice(0,8)};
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
    const match=cmd.match(/^(help|clear|back|open|read|search|find|research|ask)\\b(?:\\s+([\\s\\S]*))?$/i);
    const verb=match?match[1].toLowerCase():'search';const arg=match?(match[2]||'').trim():cmd;
    if(verb==='help'){line(out,'system','<b>Search and browser commands</b><br><code>any words or sentence</code> — search the internet and learning indexes<br><code>search &lt;question&gt;</code> / <code>find &lt;topic&gt;</code> — federated search<br><code>research &lt;question&gt;</code> — search, then ask the Wonder research agent for a cited brief<br><code>read &lt;https-url&gt;</code> — extract an approved public page<br><code>open &lt;https-url&gt;</code> — open the original page<br><code>back</code> — reopen the previous page<br><code>clear</code> — clear output');return;}
    if(verb==='clear'){out.innerHTML='';return;}
    if(verb==='back'){const url=state.browserHistory.pop();if(url){window.open(url,'_blank','noopener,noreferrer');line(out,'system','Reopened '+esc(url));}else line(out,'error','No previous browser URL in this session.');return;}
    if(verb==='open'||verb==='read'){
      try{const u=new URL(arg);if(u.protocol!=='https:')throw new Error('Only HTTPS URLs are supported.');state.browserHistory.push(u.href);
        if(verb==='open'){const w=window.open(u.href,'_blank','noopener,noreferrer');line(out,'result',w?'Opened original page: <a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.href)+'</a>':'Popup blocked. Use this link: <a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.href)+'</a>');return;}
        line(out,'system','Reading page through Wonder approved-source reader…');const page=await api('/api/browse',{method:'POST',body:{url:u.href},timeout:45000});line(out,'result','<b>'+esc(page.title||page.url)+'</b><p>'+esc(page.description||'')+'</p><pre>'+esc((page.text||'').slice(0,9000))+'</pre><a href="'+esc(page.url||u.href)+'" target="_blank" rel="noopener noreferrer">Open original page ↗</a><button type="button" data-wb-analyse>Analyse this page with Wonder AI</button>');const b=out.querySelector('[data-wb-analyse]');if(b)b.onclick=()=>browserAgent('chat','Analyse this page for barAngel learning and engineering. Identify evidence, limitations and practical next steps.\\n'+page.title+'\\n'+page.text.slice(0,10000),panel);
      }catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    if(verb==='ask'){browserAgent('chat',arg,panel);return;}
    if(!arg){line(out,'error','Enter a search topic or question.');return;}
    const interpreted=interpretQuery(arg);const source=panel.querySelector('#wt-browser-source')?.value||'all';
    const status=panel.querySelector('#wt-search-status');if(status)status.textContent='Interpreting: '+interpreted.keywords;
    line(out,'user','find&gt; '+esc(interpreted.query));
    const pending=line(out,'system','Interpreting your request and searching '+esc(source==='all'?'all connected public sources':source)+'…');
    try{
      const data=await api('/api/search?q='+encodeURIComponent(interpreted.query)+'&src='+encodeURIComponent(source),{timeout:90000});
      let rows=Array.isArray(data.ranked_results)?data.ranked_results:Object.values(data.results||{}).flat();
      const seen=new Set();rows=rows.filter(r=>{const u=String(r.url||'').split('#')[0];if(!u||seen.has(u))return false;seen.add(u);return true;}).slice(0,30);
      pending.remove();
      if(!rows.length){line(out,'system','No results returned. Try a shorter phrase, a technical synonym, or another source filter.');return;}
      const summary='<b>'+rows.length+' results</b> · '+esc(data.source_count||Object.keys(data.results||{}).length)+' source groups checked'+(Object.keys(data.errors||{}).length?' · '+Object.keys(data.errors).length+' source groups unavailable':'');
      line(out,'system',summary+'<p>Search concepts: '+esc(interpreted.keywords)+(interpreted.expansions.length?'<br>Related barAngel topics: '+esc(interpreted.expansions.join(' · ')):'')+'</p><div class="wt-agent-actions"><button type="button" data-wb-research>✦ Ask Research Agent to analyse these results</button><button type="button" data-wb-broaden>Search related concepts</button></div>');
      const resultLine=line(out,'result',rows.map((r,i)=>'<article><div class="wt-result-meta">'+esc(r.source||'public source')+(r.kind?' · '+esc(r.kind):'')+'</div><b>'+esc(r.title||'Untitled result')+'</b><p>'+esc(r.snippet||'No description supplied by source.')+'</p><div class="wt-result-actions"><a href="'+esc(r.url||'#')+'" target="_blank" rel="noopener noreferrer">Open source ↗</a><button type="button" data-wbread="'+esc(r.url||'')+'">Read in Wonder</button><button type="button" data-wb-ask="'+esc((r.title||'')+' '+(r.snippet||'')+' '+(r.url||''))+'">Ask AI about this</button></div></article>').join(''));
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
  function mountBrowser(panel){const form=panel.querySelector('#wt-browser-form');if(!form||form.dataset.bound)return;form.dataset.bound='1';form.onsubmit=e=>{e.preventDefault();const input=panel.querySelector('#wt-browser-input');browserCommand(input.value,panel);input.value='';};panel.querySelectorAll('[data-wbcmd]').forEach(b=>b.onclick=()=>browserCommand(b.dataset.wbcmd,panel));panel.querySelector('[data-wbclear]').onclick=()=>{panel.querySelector('#wt-browser-output').innerHTML='';};}
  function mount(panel){const form=panel.querySelector('#wt-ai-form');if(!form||form.dataset.bound)return;form.dataset.bound='1';form.onsubmit=e=>{e.preventDefault();const input=panel.querySelector('#wt-ai-input');aiCommand(input.value,panel);input.value='';};panel.querySelectorAll('[data-aicmd]').forEach(b=>b.onclick=()=>{if(b.dataset.aicmd==='clear'){panel.querySelector('#wt-ai-output').innerHTML='';return;}aiCommand(b.dataset.aicmd,panel);});}
  window.WonderTerminal={browserPanel,terminalPanel,mountBrowser,mount};
})();