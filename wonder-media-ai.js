/* Wonder AI model and agent discovery bridge — public catalogues, no manual API hunting. */
(function () {
  'use strict';
  const BW=window.BW;
  if(!BW||!BW.views)return;
  const OWNER_KEY='bw_learning_owner_v1';
  const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const safe=u=>{try{const x=new URL(String(u||''));return x.protocol==='https:'?x.href:'';}catch(_){return'';}};
  function ownerId(){
    let id=localStorage.getItem(OWNER_KEY);
    if(!id){id=crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0;return(c==='x'?r:(r&3|8)).toString(16)});localStorage.setItem(OWNER_KEY,id);}
    return id;
  }
  const localTools=[
    {name:'Ollama',url:'https://ollama.com/',desc:'Run supported open-weight models locally on a compatible computer.'},
    {name:'Jan',url:'https://jan.ai/',desc:'Open-source desktop AI assistant with local-model support.'},
    {name:'Open WebUI',url:'https://openwebui.com/',desc:'Self-hosted interface for connecting supported model backends.'},
    {name:'Dify',url:'https://dify.ai/',desc:'Build AI applications and workflows with connected model providers.'},
    {name:'Flowise',url:'https://flowiseai.com/',desc:'Visual builder for LLM workflows and agent pipelines.'},
    {name:'Hugging Face',url:'https://huggingface.co/models',desc:'Public catalogue of open models, datasets and Spaces.'},
    {name:'GitHub AI repositories',url:'https://github.com/topics/ai-agents',desc:'Open-source agent frameworks, MCP servers and AI tools.'}
  ];
  async function discover(query,box){
    box.innerHTML='<div class="wm-loading">Wonder AI Scout is searching GitHub projects, Hugging Face models and Ollama model listings…</div>';
    try{
      const sources=['github','huggingface','ollama'];
      const responses=await Promise.all(sources.map(src=>BW.api('/api/search?q='+encodeURIComponent(query)+'&src='+src,{timeout:60000}).catch(()=>({results:{}}))));
      let rows=responses.flatMap(d=>Object.values(d.results||{}).flat()).filter(x=>safe(x.url));
      rows.sort((a,b)=>(Number(b.stars||b.downloads||0)-Number(a.stars||a.downloads||0)));
      box._wmaItems=rows;
      box.innerHTML='<div class="wm-results-head"><b>'+rows.length+' AI projects and model records</b><span>Public catalogues · no API key required for discovery</span></div>'+
        (rows.length?'<div class="wm-grid">'+rows.slice(0,45).map((x,i)=>'<article class="wm-card"><div class="wm-card-meta"><span>'+esc(x.source)+'</span><span>'+esc(x.kind||'AI resource')+'</span></div><h3>'+esc(x.title)+'</h3><p>'+esc(x.snippet||'')+'</p><small>'+esc(x.language||x.pipeline_tag||'')+(x.stars!=null?' · '+Number(x.stars).toLocaleString()+' GitHub stars':'')+(x.downloads!=null?' · '+Number(x.downloads).toLocaleString()+' downloads':'')+'</small><div class="wm-card-actions"><a class="wm-btn wm-primary" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open project / model ↗</a><button class="wm-btn" data-wma-save="'+i+'">Save to library</button><button class="wm-btn" data-wma-study="'+i+'">Study this tool</button></div></article>').join('')+'</div>':'<div class="wm-empty">No matching public AI records were returned. Try a broader query or open one of the curated tool directories below.</div>');
    }catch(e){box.innerHTML='<div class="wm-empty">AI catalogue search is temporarily unavailable. The public tool directories below remain accessible.</div>';}
  }
  async function studyTool(item,box){
    box.insertAdjacentHTML('beforeend','<div class="wm-loading">Resource Scout is preparing a study guide for '+esc(item.title)+'…</div>');
    try{
      const data=await BW.api('/api/learning/bot',{method:'POST',body:{owner:ownerId(),bot:'resource-scout',topic:item.title+' '+(item.snippet||'')+' '+item.url,channel:'AI Models & Agents'},timeout:180000});
      const resources=Array.isArray(data.resources)?data.resources:[];
      if(BW.learning&&BW.learning.save)resources.forEach(x=>BW.learning.save(x,'AI Models & Agents'));
      box.insertAdjacentHTML('beforeend','<section class="wm-agent-result"><h3>'+esc(data.name||'AI Resource Scout')+'</h3><div class="wm-agent-answer">'+esc(data.answer||'No study guidance returned.')+'</div><h4>Resources collected</h4><ul>'+resources.slice(0,12).map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.title||x.url)+'</a></li>').join('')+'</ul></section>');
    }catch(e){box.insertAdjacentHTML('beforeend','<div class="wm-empty">Could not start the study agent: '+esc(BW.explain?BW.explain(e):e.message)+'</div>');}
  }
  function attach(){
    const root=document.querySelector('#v-mediahub'),nav=root&&root.querySelector('.wm-tabs'),panel=root&&root.querySelector('#wm-panel');
    if(!nav||!panel||nav.querySelector('[data-wma-tab]'))return;
    const button=document.createElement('button');button.type='button';button.dataset.wmaTab='ai';button.textContent='AI models & agents';nav.appendChild(button);
    button.addEventListener('click',()=>{
      nav.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===button));
      panel.innerHTML='<div class="wm-section-head"><div><small>OPEN MODEL & AGENT DISCOVERY</small><h2>Find other AIs for Wonder</h2><p>Discover open-source AI assistants, Python agent frameworks, MCP servers and model families from GitHub, Hugging Face and Ollama. Discovery is public and keyless; running a hosted model can still require its own account, access token, hardware or usage quota.</p></div></div><form id="wma-form" class="wm-search"><input id="wma-query" type="search" value="open source AI agents for education and engineering" placeholder="Search AI models, Python agents, MCP servers…" required><button class="wm-btn wm-primary">Discover AI tools</button></form><div class="wm-agent-buttons"><button type="button" data-wma-preset="Python AI agents and MCP servers">Python agents & MCP</button><button type="button" data-wma-preset="small language models for local inference">Small local models</button><button type="button" data-wma-preset="engineering education AI tutor models">Engineering AI tutors</button><button type="button" data-wma-preset="open source multimodal AI assistants">Multimodal assistants</button></div><div id="wma-results"></div><h3 class="wm-subhead">Useful AI environments</h3><div class="wm-grid">'+localTools.map(x=>'<article class="wm-card"><h3>'+esc(x.name)+'</h3><p>'+esc(x.desc)+'</p><div class="wm-card-actions"><a class="wm-btn wm-primary" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open official site ↗</a></div></article>').join('')+'</div><div class="wm-empty">Wonder will only label an outside AI as connected after its endpoint has been configured and successfully tested. Public model discovery does not mean inference access is automatically available.</div>';
      const form=panel.querySelector('#wma-form'),input=panel.querySelector('#wma-query'),results=panel.querySelector('#wma-results');
      form.onsubmit=e=>{e.preventDefault();discover(input.value.trim(),results);};
      panel.querySelectorAll('[data-wma-preset]').forEach(x=>x.onclick=()=>{input.value=x.dataset.wmaPreset;discover(input.value,results);});
      results.addEventListener('click',e=>{
        const save=e.target.closest('[data-wma-save]');
        if(save){const item=results._wmaItems?.[Number(save.dataset.wmaSave)];if(item&&BW.learning&&BW.learning.save)BW.learning.save(item,'AI Models & Agents');if(BW.toast)BW.toast('AI resource saved to your learning library');return;}
        const study=e.target.closest('[data-wma-study]');
        if(study){const item=results._wmaItems?.[Number(study.dataset.wmaStudy)];if(item)studyTool(item,results);return;}
      });
      discover(input.value,results);
    });
  }
  const prior=BW.views.mediahub&&BW.views.mediahub.show;
  if(prior)BW.views.mediahub.show=function(){prior.call(this);setTimeout(attach,0);};
  document.addEventListener('click',e=>{if(e.target.closest('[data-wm-tab]'))setTimeout(attach,0);});
  window.WONDER_AI_DISCOVERY={discover};
})();