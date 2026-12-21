/* barAngel Wonder AI — interactive experience layer */
(function(){
  'use strict';
  const BW=window.BW;
  if(!BW||!BW.$)return;
  const $=BW.$;
  const destinations=[
    ['home','Home','home'],['wonder','Wonder AI','spark'],['workspace','Intelligence','search'],['workshops','Workshops','wrench'],['mediahub','Learning Media','play'],['studio','Studio','image'],
    ['university','University','cap'],['explore','Explore','globe'],['agents','AI Council','robot'],['worlds','Story Worlds','film'],['technology','Technology','gear'],
    ['universe','Universe','globe'],['kingdom','Kingdom','tower'],['movie','Movie Hub','film'],['connect','Connect','link']
  ];
  function installMenu(){
    if($('#ba-menu-overlay'))return;
    const groups=[
      {name:'CORE',items:[['home','Home','home'],['wonder','Wonder AI','spark'],['workspace','Intelligence Workspace','search'],['agents','AI Council & Agents','robot'],['worlds','Story Worlds & Games','film']]},
      {name:'UNIVERSITY & LEARNING',items:[['university','Virtual University','cap'],['workshops','Interactive Workshops','wrench'],['mediahub','Learning Media','play'],['explore','Explore & Resources','globe']]},
      {name:'ENGINEERING & CREATION',items:[['technology','Technology Fields','gear'],['workshops','CAD & CADCraft Lab','wrench'],['university','Engine Systems & Study','cap'],['universe','barAngel Universe','globe'],['studio','Creation Studio','image'],['movie','Movie Hub','film'],['worlds','Story Worlds & Games','film']]},
      {name:'BARANGEL WORLD',items:[['kingdom','Kingdom','tower'],['feed','Community Feed','play'],['connect','Connect','link']]}
    ];
    const overlay=document.createElement('div');overlay.id='ba-menu-overlay';overlay.className='ba-menu-overlay';overlay.hidden=true;
    overlay.innerHTML='<section class="ba-menu-panel" role="dialog" aria-modal="true" aria-label="barAngel navigation"><header><div><small>BARANGEL WONDER AI</small><h2>Navigation</h2></div><button type="button" data-menu-close aria-label="Close navigation">×</button></header>'+groups.map(g=>'<section class="ba-menu-group"><h3>'+g.name+'</h3><div>'+g.items.map(i=>'<button type="button" data-menu-destination="'+i[0]+'">'+(BW.icon?BW.icon(i[2],19):'')+'<span>'+i[1]+'</span><b>›</b></button>').join('')+'</div></section>').join('')+'<footer><button type="button" data-menu-install>Install Wonder AI</button><button type="button" data-menu-share>Share on WhatsApp</button><a href="https://www.meta.ai/" target="_blank" rel="noopener noreferrer">Open Meta AI ↗</a><span>Explore · Learn · Research · Create</span></footer></section>';
    document.body.appendChild(overlay);const trigger=$('#ba-menu-button');
    const close=()=>{overlay.hidden=true;trigger&&trigger.setAttribute('aria-expanded','false');};
    trigger&&trigger.addEventListener('click',()=>{overlay.hidden=!overlay.hidden;trigger.setAttribute('aria-expanded',String(!overlay.hidden));});
    overlay.addEventListener('click',e=>{if(e.target===overlay||e.target.closest('[data-menu-close]')){close();return;}const b=e.target.closest('[data-menu-destination]');if(b){const id=b.dataset.menuDestination;close();BW.go(id);return;}if(e.target.closest('[data-menu-install]')){close();localStorage.removeItem('ba_install_dismissed');installDialogShown=false;showInstallDialog();return;}if(e.target.closest('[data-menu-share]')){close();BW.shareWhatsApp('Explore barAngel Wonder AI — engineering, AI, Virtual University, workshops, open-source labs and story worlds: '+location.origin+location.pathname);}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!overlay.hidden)close();});
  }

  // Share is always user-initiated. WhatsApp opens a draft; it never sends automatically.
  BW.shareWhatsApp=function(message){
    const text=String(message||'Explore barAngel Wonder AI: '+location.href).slice(0,3500);
    window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer');
  };
  BW.shareMetaAI=function(prompt){
    const text=String(prompt||'Help me explore this barAngel engineering or learning idea: '+location.href).slice(0,3500);
    try{const w=window.open('https://www.meta.ai/','_blank','noopener,noreferrer');if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>BW.toast('Prompt copied. Paste it into Meta AI.'),()=>BW.toast('Meta AI opened. Copy your prompt from the share panel.'));else BW.toast('Meta AI opened. Copy your prompt from the share panel.');return w;}catch(e){BW.toast('Open Meta AI and paste your prompt.');}
  };
  function installRail(){
    if($('#ba-workspace-rail'))return;
    const rail=document.createElement('nav');rail.id='ba-workspace-rail';rail.setAttribute('aria-label','Workspace navigation');
    rail.innerHTML='<span class="ba-rail-label">BARANGEL • LIVE SYSTEM</span>'+destinations.map(([id,label,icon])=>'<button type="button" data-destination="'+id+'" title="Open '+label+'">'+(BW.icon?BW.icon(icon,15):'')+'<span>'+label+'</span></button>').join('');
    const top=$('#topbar');if(top)top.insertAdjacentElement('afterend',rail);
    rail.addEventListener('click',e=>{const b=e.target.closest('[data-destination]');if(!b)return;BW.go(b.dataset.destination);});
    syncRail();
  }
  function syncRail(){const current=(location.hash||'#home').replace(/^#\/?/,'').split('/')[0];document.querySelectorAll('#ba-workspace-rail [data-destination]').forEach(b=>{const active=b.dataset.destination===current;b.classList.toggle('active',active);if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});}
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
  BW.go=function(name,sub){const result=originalGo.call(BW,name,sub);if(name==='wonder')enterChat();else leaveChat();requestAnimationFrame(syncRail);return result;};
  window.addEventListener('hashchange',()=>{if(location.hash.replace(/^#\/?/,'').split('/')[0]==='wonder')enterChat();else leaveChat();syncRail();});
  function enhanceHome(){
    const root=$('#v-home');if(!root||root.dataset.baEnhanced==='1')return;
    root.dataset.baEnhanced='1';
    const intro=document.createElement('div');intro.className='ba-home-intro';
    intro.innerHTML='<section class="ba-command"><h3>Start with an idea</h3><p>Ask Wonder AI, launch a research task, or begin creating from one place.</p><form id="ba-home-prompt"><input id="ba-home-query" type="text" maxlength="3000" placeholder="What would you like to explore or create?" aria-label="Ask Wonder AI"><button class="btn gold" type="submit">Ask Wonder ↗</button></form><div class="chipbar" style="margin-top:9px"><button class="chip" type="button" data-prompt="Help me research and develop a practical engineering invention.">Invent</button><button class="chip" type="button" data-prompt="Teach me a difficult subject from first principles with examples.">Learn</button><button class="chip" type="button" data-prompt="Help me research this topic and compare reliable sources.">Research</button><button class="chip" type="button" data-prompt="Help me write and format a professional document.">Write</button></div></section><aside class="ba-status"><strong>One connected creative workspace</strong><span>Chat · Research · Learning · Image and video creation · Projects · Knowledge library</span><span>Designed to work across mobile and desktop, with the same shared AI backend.</span><button type="button" class="btn sm" data-destination="workspace">Open Intelligence Workspace →</button></aside>';
    const hero=root.querySelector('.hero');if(hero)hero.insertAdjacentElement('afterend',intro);else root.prepend(intro);
    const form=$('#ba-home-prompt',intro);
    form.addEventListener('submit',e=>{e.preventDefault();const q=$('#ba-home-query',intro).value.trim();if(q)BW.ask(q);});
    const control=document.createElement('section');control.className='ba-command-deck';control.innerHTML='<div class="ba-deck-heading"><div><span class="ba-eyebrow">THE BARANGEL ENGINE</span><h2>Imagine. Research. Build. Refine.</h2><p>One connected launchpad for Wonder AI, the independent development engine, learning and the SHAMAYIM vision.</p></div><span class="ba-live-mark"><i></i> APP INTERFACE LIVE</span></div><div class="ba-deck-grid"><button class="ba-deck-card ba-deck-primary" data-destination="agents"><span class="ba-deck-icon">'+(BW.icon?BW.icon('robot',25):'')+'</span><b>Independent Development Engine</b><small>Coordinate specialist bots, plan projects, design systems and turn ideas into tested work.</small><em>Open AI Council ↗</em></button><button class="ba-deck-card" data-destination="workspace"><span class="ba-deck-icon">'+(BW.icon?BW.icon('search',25):'')+'</span><b>Research & Open-Source Lab</b><small>Search GitHub projects, public APIs, models, papers and technical resources.</small><em>Explore the lab ↗</em></button><button class="ba-deck-card" data-destination="studio"><span class="ba-deck-icon">'+(BW.icon?BW.icon('film',25):'')+'</span><b>Creation Studio</b><small>Develop visual concepts, storyboards, images and video workflows.</small><em>Enter studio ↗</em></button><button class="ba-deck-card" data-destination="technology"><span class="ba-deck-icon">'+(BW.icon?BW.icon('gear',25):'')+'</span><b>barAngel Technology</b><small>Explore engineering, energy, mobility, robotics, computing and invention.</small><em>Explore technology ↗</em></button></div><div class="ba-study-desk"><div><span class="ba-eyebrow">KNOWLEDGE & STUDY DESK</span><h3>Bring your learning material</h3><p>Paste notes or a passage, or enter a YouTube lesson link. Ask Wonder to explain, summarise, make revision notes or quiz you.</p></div><form id="ba-study-form"><textarea id="ba-study-text" rows="3" maxlength="12000" placeholder="Paste a passage, book excerpt, notes or a question here…"></textarea><div class="ba-study-actions"><input id="ba-study-video" type="url" placeholder="Optional YouTube lesson URL (https://youtu.be/…)" aria-label="YouTube lesson URL"><button class="btn gold" type="submit">Study with Wonder ↗</button></div><small class="mut">For full books, upload a file in Wonder AI chat when supported and work through it chapter by chapter. Respect copyright and use material you have permission to share.</small></form></div><div class="ba-principles"><span>FIRST PRINCIPLES</span><span>AFRICAN INNOVATION</span><span>OPEN TECHNOLOGY</span><span>PROTOTYPE & TEST</span><span>HUMAN BENEFIT</span></div>';
    intro.insertAdjacentElement('afterend',control);
    $('#ba-study-form',control).addEventListener('submit',e=>{e.preventDefault();const text=$('#ba-study-text',control).value.trim(),video=$('#ba-study-video',control).value.trim();if(!text&&!video){BW.toast('Paste study material or add a YouTube link first.');return;}if(video&&!/^https?:\/\/(www\.)?(youtube\.com|youtu\.be)\//i.test(video)){BW.toast('Please enter a valid YouTube URL.');return;}const prompt='Act as my barAngel study tutor. Teach from first principles, use clear structured notes, define terms, explain examples, identify key ideas, then create practice questions with answers. '+(text?'Study material:\n'+text:'')+(video?'\nYouTube lesson to analyse as a study resource: '+video+'\nUse available source/search tools where possible; do not pretend to have watched content you cannot access.':'');BW.ask(prompt,{mode:'study'});});
    intro.addEventListener('click',e=>{const p=e.target.closest('[data-prompt]');if(p){BW.ask(p.dataset.prompt);return;}const d=e.target.closest('[data-destination]');if(d)BW.go(d.dataset.destination);});
    control.addEventListener('click',e=>{const d=e.target.closest('[data-destination]');if(d)BW.go(d.dataset.destination);});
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
  let palette=null;
  function openPalette(){if(palette){palette.remove();palette=null;return;}palette=document.createElement('div');palette.className='ba-command-palette';palette.innerHTML='<div class="ba-palette-panel"><div class="ba-palette-head"><b>barAngel Quick Launch</b><button type="button" data-close aria-label="Close">×</button></div><input id="ba-palette-search" type="search" placeholder="Find a workspace or ask Wonder AI…" autocomplete="off"><div class="ba-palette-results">'+destinations.map(([id,label,icon])=>'<button type="button" data-destination="'+id+'">'+(BW.icon?BW.icon(icon,18):'')+'<span>'+label+'</span><small>Open</small></button>').join('')+'</div><small>Shortcut: Ctrl / Cmd + K · Esc to close</small></div>';document.body.appendChild(palette);const input=$('#ba-palette-search',palette);input.focus();input.addEventListener('input',()=>{const q=input.value.toLowerCase();palette.querySelectorAll('[data-destination]').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(q));});palette.addEventListener('click',e=>{if(e.target===palette||e.target.closest('[data-close]')){palette.remove();palette=null;return;}const b=e.target.closest('[data-destination]');if(b){const id=b.dataset.destination;palette.remove();palette=null;BW.go(id);}});}
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&palette){palette.remove();palette=null;return;}
    if(e.key==='Escape'&&document.body.classList.contains('wonder-expanded')){leaveChat();BW.go('home');}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPalette();}
    if((e.ctrlKey||e.metaKey)&&e.key==='/'){e.preventDefault();BW.go('wonder');setTimeout(()=>$('#inp')?.focus(),80);}
  });
    installRail();installMenu();patchHome();
  // First-visit PWA installation invitation. Native prompt is used when supported;
  // otherwise the dialog explains the browser's manual install route.
  let deferredInstall=null, installDialogShown=false;
  const installed=()=>window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;});
  window.addEventListener('appinstalled',()=>{deferredInstall=null;localStorage.setItem('ba_pwa_installed','1');document.querySelector('#ba-install-dialog')?.remove();});
  function showInstallDialog(){
    if(installed()||localStorage.getItem('ba_install_dismissed')||localStorage.getItem('ba_pwa_installed')||installDialogShown)return;
    installDialogShown=true;
    const d=document.createElement('div');d.id='ba-install-dialog';d.className='ba-install-overlay';
    d.innerHTML='<section class="ba-install-card" role="dialog" aria-modal="true" aria-labelledby="ba-install-title"><button type="button" class="ba-install-close" aria-label="Close install invitation">×</button><span class="ba-install-kicker">BARANGEL WONDER AI · APP EXPERIENCE</span><h2 id="ba-install-title">Take Wonder with you.</h2><p>Install the barAngel Wonder AI app for a dedicated home-screen experience, faster access and offline app-shell support.</p><div class="ba-install-benefits"><span>✦ University & workshops</span><span>✦ AI Council & creative studio</span><span>✦ Mobile and desktop layout</span></div><button type="button" class="btn gold" id="ba-install-now">Install Wonder AI</button><button type="button" class="ba-install-later" id="ba-install-later">Continue on website</button><small id="ba-install-help">If your browser does not offer automatic installation, use its menu and choose “Install app” or “Add to Home screen”.</small></section>';
    document.body.appendChild(d);
    const close=()=>{d.remove();localStorage.setItem('ba_install_dismissed','1');};
    d.querySelector('.ba-install-close').onclick=close;d.querySelector('#ba-install-later').onclick=close;
    d.querySelector('#ba-install-now').onclick=async()=>{
      if(deferredInstall){deferredInstall.prompt();const choice=await deferredInstall.userChoice;deferredInstall=null;if(choice?.outcome==='accepted'){d.remove();return;}}
      d.querySelector('#ba-install-help').textContent='On Android: open the browser menu (⋮) and select Install app or Add to Home screen. On desktop Chrome/Edge: use the install icon in the address bar or browser menu. On iPhone/iPad Safari: Share → Add to Home Screen.';
    };
  }
  window.addEventListener('load',()=>setTimeout(showInstallDialog,1800),{once:true});
  document.addEventListener('click',e=>{if(e.target.closest('[data-ba-show-install]')){localStorage.removeItem('ba_install_dismissed');installDialogShown=false;showInstallDialog();}});

  const observer=new MutationObserver(()=>{if(!$('#ba-workspace-rail'))installRail();if(!$('#ba-menu-overlay'))installMenu();if(BW.views?.home&&!BW.views.home._baWrapped)patchHome();});
  observer.observe(document.body,{childList:true,subtree:true});
  if(location.hash.replace(/^#\/?/,'').split('/')[0]==='wonder')enterChat();
})();
