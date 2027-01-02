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
    <section class="wt-shell">
      <header class="wt-head"><div><span class="badge">BARANGEL BROWSER</span><h2>Browser Terminal</h2><p>Search, open and read public learning sources from one command workspace.</p></div><span class="wt-state">READER READY</span></header>
      <form id="wt-browser-form" class="wt-command"><span>web&gt;</span><input id="wt-browser-input" autocomplete="off" placeholder="open https://…  |  search thermodynamics  |  help"><button class="btn gold">Run</button></form>
      <div class="wt-shortcuts"><button type="button" data-wbcmd="help">help</button><button type="button" data-wbcmd="search mechanical engineering">search</button><button type="button" data-wbcmd="open https://archive.org">open Archive</button><button type="button" data-wbcmd="back">back</button><button type="button" data-wbclear>Clear</button></div>
      <div id="wt-browser-output" class="wt-output" aria-live="polite"><div class="wt-line wt-system">Browser terminal ready. Type <b>help</b> for commands. Page reading uses Wonder's approved-source policy; opening a source launches its original page in a new tab.</div></div>
      <div class="wt-note">This is a browser workspace, not a remote desktop. It cannot bypass sign-ins, paywalls, CAPTCHAs or publisher restrictions. If a source is not approved for page extraction, you can still open its public URL directly.</div>
    </section>`;}
  function terminalPanel(){return `
    <section class="wt-shell">
      <header class="wt-head"><div><span class="badge">BARANGEL INTELLIGENCE</span><h2>AI Terminal</h2><p>Run Wonder AI requests, research tasks and inspect connected model availability.</p></div><span class="wt-state">MODEL ROUTER</span></header>
      <div class="wt-shortcuts"><button type="button" data-aicmd="help">help</button><button type="button" data-aicmd="models">models</button><button type="button" data-aicmd="research mechanical engineering innovation in Africa">research</button><button type="button" data-aicmd="clear">clear</button></div>
      <div id="wt-ai-output" class="wt-output wt-ai-output" aria-live="polite"><div class="wt-line wt-system">Wonder AI terminal ready. Try <b>ask</b>, <b>research</b>, <b>models</b> or <b>help</b>.</div></div>
      <form id="wt-ai-form" class="wt-command"><span>ai&gt;</span><input id="wt-ai-input" autocomplete="off" placeholder="ask Explain how a four-stroke engine works…"><button class="btn gold">Execute</button></form>
      <div class="wt-note">The AI terminal routes through the same configured Wonder model providers as chat. Python, shell and arbitrary machine commands are not enabled here; a future compute sandbox can be connected without exposing the website server.</div>
    </section>`;}
  async function browserCommand(raw,panel){
    const out=panel.querySelector('#wt-browser-output');const input=panel.querySelector('#wt-browser-input');
    const cmd=raw.trim();if(!cmd)return;line(out,'user','web&gt; '+esc(cmd));
    const [verb,...rest]=cmd.split(/\s+/);const arg=rest.join(' ');
    if(verb==='help'){line(out,'system','<b>Commands</b><br><code>search &lt;query&gt;</code> — search Wonder knowledge sources<br><code>open &lt;https-url&gt;</code> — open the original page in a new tab<br><code>read &lt;https-url&gt;</code> — extract a page using approved-source reader<br><code>back</code> — reopen previous URL<br><code>clear</code> — clear terminal output');return;}
    if(verb==='clear'){out.innerHTML='';return;}
    if(verb==='back'){const url=state.browserHistory.pop();if(url){window.open(url,'_blank','noopener,noreferrer');line(out,'system','Reopened '+esc(url));}else line(out,'error','No previous browser URL in this session.');return;}
    if(verb==='open'){
      try{const u=new URL(arg);if(u.protocol!=='https:')throw new Error('Only HTTPS URLs are supported.');state.browserHistory.push(u.href);window.open(u.href,'_blank','noopener,noreferrer');line(out,'system','Opened original page in a new tab: <a href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.href)+'</a>');}
      catch(e){line(out,'error',esc(e.message||'Enter a valid HTTPS URL.'));}return;
    }
    if(verb==='read'){
      try{const u=new URL(arg);if(u.protocol!=='https:')throw new Error('Only HTTPS URLs are supported.');line(out,'system','Reading page through Wonder approved-source reader…');const page=await api('/api/browse',{method:'POST',body:{url:u.href},timeout:45000});state.browserHistory.push(page.url||u.href);line(out,'result','<b>'+esc(page.title||page.url)+'</b><p>'+esc(page.description||'')+'</p><pre>'+esc((page.text||'').slice(0,9000))+'</pre><a href="'+esc(page.url||u.href)+'" target="_blank" rel="noopener noreferrer">Open original page ↗</a>');}
      catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    if(verb==='search'){
      if(!arg){line(out,'error','Enter a search query.');return;}line(out,'system','Searching Wonder sources…');
      try{const data=await api('/api/search?q='+encodeURIComponent(arg)+'&src=all',{timeout:90000});const rows=Object.values(data.results||{}).flat().slice(0,15);if(!rows.length){line(out,'system','No results found. Try a broader query.');return;}line(out,'result',rows.map(r=>'<article><b>'+esc(r.title||'Untitled')+'</b><p>'+esc(r.snippet||'')+'</p><a href="'+esc(r.url||'#')+'" target="_blank" rel="noopener noreferrer">Open source ↗</a> <button type="button" data-wbread="'+esc(r.url||'')+'">Read in Wonder</button></article>').join(''));out.querySelectorAll('[data-wbread]').forEach(b=>b.onclick=()=>browserCommand('read '+b.dataset.wbread,panel));}
      catch(e){line(out,'error',esc(BW.explain(e)));}return;
    }
    line(out,'error','Unknown browser command. Type help.');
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