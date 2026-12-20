/* barAngel Wonder AI — interactive experience layer */
(function(){
  'use strict';
  const BW=window.BW;
  if(!BW||!BW.$)return;
  const $=BW.$;
  const destinations=[
    ['home','Home'],['wonder','Wonder AI'],['workspace','Workspace'],['studio','Studio'],
    ['university','University'],['explore','Explore'],['agents','Agents'],['universe','Universe'],
    ['technology','Technology'],['movie','Movie Hub']
  ];
  function installRail(){
    if($('#ba-workspace-rail'))return;
    const rail=document.createElement('nav');rail.id='ba-workspace-rail';rail.setAttribute('aria-label','Workspace navigation');
    rail.innerHTML='<span class="ba-rail-label">BARANGEL WORKSPACE</span>'+destinations.map(([id,label])=>'<button type="button" data-destination="'+id+'">'+label+'</button>').join('');
    const top=$('#topbar');if(top)top.insertAdjacentElement('afterend',rail);
    rail.addEventListener('click',e=>{const b=e.target.closest('[data-destination]');if(!b)return;BW.go(b.dataset.destination);});
  }
  function enterChat(){
    document.body.classList.add('wonder-expanded');
    const head=$('#v-wonder .chat-head');
    if(head&&!$('#ba-chat-close')){
      const close=document.createElement('button');close.id='ba-chat-close';close.type='button';close.title='Exit full-screen chat';close.setAttribute('aria-label','Exit full-screen chat');close.textContent='×';
      head.insertBefore(close,head.firstChild);
      close.addEventListener('click',()=>{document.body.classList.remove('wonder-expanded');BW.go('home');});
    }
  }
  function leaveChat(){document.body.classList.remove('wonder-expanded');}
  const originalGo=BW.go;
  BW.go=function(name,sub){const result=originalGo.call(BW,name,sub);if(name==='wonder')enterChat();else leaveChat();return result;};
  window.addEventListener('hashchange',()=>{if(location.hash.replace(/^#\/?/,'').split('/')[0]==='wonder')enterChat();else leaveChat();});
  function enhanceHome(){
    const root=$('#v-home');if(!root||root.dataset.baEnhanced==='1')return;
    root.dataset.baEnhanced='1';
    const intro=document.createElement('div');intro.className='ba-home-intro';
    intro.innerHTML='<section class="ba-command"><h3>Start with an idea</h3><p>Ask Wonder AI, launch a research task, or begin creating from one place.</p><form id="ba-home-prompt"><input id="ba-home-query" type="text" maxlength="3000" placeholder="What would you like to explore or create?" aria-label="Ask Wonder AI"><button class="btn gold" type="submit">Ask Wonder ↗</button></form><div class="chipbar" style="margin-top:9px"><button class="chip" type="button" data-prompt="Help me research and develop a practical engineering invention.">Invent</button><button class="chip" type="button" data-prompt="Teach me a difficult subject from first principles with examples.">Learn</button><button class="chip" type="button" data-prompt="Help me research this topic and compare reliable sources.">Research</button><button class="chip" type="button" data-prompt="Help me write and format a professional document.">Write</button></div></section><aside class="ba-status"><strong>One connected creative workspace</strong><span>Chat · Research · Learning · Image and video creation · Projects · Knowledge library</span><span>Designed to work across mobile and desktop, with the same shared AI backend.</span><button type="button" class="btn sm" data-destination="workspace">Open Intelligence Workspace →</button></aside>';
    const hero=root.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',intro);else root.prepend(intro);
    const form=$('#ba-home-prompt',intro);
    form.addEventListener('submit',e=>{e.preventDefault();const q=$('#ba-home-query',intro).value.trim();if(q)BW.ask(q);});
    intro.addEventListener('click',e=>{const p=e.target.closest('[data-prompt]');if(p){BW.ask(p.dataset.prompt);return;}const d=e.target.closest('[data-destination]');if(d)BW.go(d.dataset.destination);});
  }
  function addHomeShortcuts(){
    const root=$('#v-home');if(!root)return;
    root.querySelectorAll('.tile[data-go]').forEach(tile=>{tile.setAttribute('aria-label','Open '+(tile.querySelector('b')?.textContent||'workspace'));});
    root.querySelectorAll('.hero .btn[data-go]').forEach(b=>b.setAttribute('aria-label',b.textContent.trim()));
  }
  function patchHome(){
    if(!BW.views||!BW.views.home||BW.views.home._baWrapped)return;
    const show=BW.views.home.show;
    BW.views.home.show=async function(...args){await show.apply(this,args);enhanceHome();addHomeShortcuts();};
    BW.views.home._baWrapped=true;
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&document.body.classList.contains('wonder-expanded')){leaveChat();BW.go('home');}
    if((e.ctrlKey||e.metaKey)&&e.key==='/'){e.preventDefault();BW.go('wonder');setTimeout(()=>$('#inp')?.focus(),80);}
  });
  document.addEventListener('click',e=>{
    const dest=e.target.closest('[data-destination]');if(dest&&dest.closest('#ba-workspace-rail')){BW.go(dest.dataset.destination);}
  });
  installRail();patchHome();
  const observer=new MutationObserver(()=>{if(!$('#ba-workspace-rail'))installRail();if(BW.views?.home&&!BW.views.home._baWrapped)patchHome();});
  observer.observe(document.body,{childList:true,subtree:true});
  if(location.hash.replace(/^#\/?/,'').split('/')[0]==='wonder')enterChat();
})();
