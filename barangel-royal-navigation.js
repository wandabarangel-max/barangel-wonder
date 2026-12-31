/* barAngel connected navigation drawer — one route map for mobile and desktop */
(function(){
  'use strict';
  const BW=window.BW;
  if(!BW||window.__baRoyalNavInstalled)return;
  window.__baRoyalNavInstalled=true;
  const groups=[
    {name:'Discover',items:[['home','Home','Your barAngel home'],['wonder','Wonder AI','Chat, reason and ask'],['explore','Explore','Discover knowledge and resources'],['movies','Cinema & Documentaries','African films, history and engineering stories'],['mediahub','Media Library','Videos, articles, books and learning media'],['feed','Live Feed','Latest updates']]},
    {name:'Create & Build',items:[['studio','Creation Studio','Create images and video'],['aispace','Wonder Engine','One workspace for connected AI models and specialist agents'],['technology','Technology & Engineering','Machines, energy and invention'],['workshops','Workshops & Labs','Practical experiments and simulations'],['agents','AI Agents','Specialist assistants']]},
    {name:'Learn & Research',items:[['university','Virtual University','Structured courses and study'],['tracks','Study Tracks','Engineering, craft, business, Blood and security'],['codelab','Code Lab','Write code and preview it'],['games','Games','Drive and gear challenge'],['quiz','Quiz & IQ Practice','Test yourself with explained answers'],['academy','Video Academy','Ordered video lessons'],['freecourses','Free Courses','Open learning pathways'],['workspace','Research Workspace','Projects, notes and investigations'],['library','Library & Browser','Books and reference material'],['channels','Channels & Publications','Curated learning sources']]},
    {name:'Civilizations & Worlds',items:[['universe','SHAMAYIM Universe','Afro-futurist worlds and stories'],['worlds','Story Worlds','Interactive experiences'],['kingdom','barAngel Kingdom','Institutions and systems'],['faith','Bible & Sacred Texts','Scripture and study resources']]},
    {name:'Account & Support',items:[['money','Enterprise','Business and project planning'],['connect','Connections & Integrations','Connected services and provider settings'],['account','Account','Sign-in and cross-device sync'],['contact','Contact barAngel','Project enquiries and support']]}
  ];
  function close(){
    const d=document.getElementById('ba-nav-drawer');
    if(d){d.classList.remove('open');d.setAttribute('aria-hidden','true');}
    document.body.classList.remove('ba-nav-open');
    const b=document.getElementById('ba-menu-button');if(b)b.setAttribute('aria-expanded','false');
  }
  function paintActive(){
    const current=String(BW.cur||location.hash.replace(/^#\/?/, '').split('/')[0]||'home');
    document.querySelectorAll('.ba-nav-link').forEach(a=>{const on=a.dataset.baGo===current;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  }
  function open(){
    let d=document.getElementById('ba-nav-drawer');
    if(!d){
      d=document.createElement('div');d.id='ba-nav-drawer';d.setAttribute('aria-hidden','false');
      d.innerHTML='<button class="ba-nav-scrim" data-ba-close aria-label="Close navigation"></button><aside class="ba-nav-panel" role="dialog" aria-modal="true" aria-label="barAngel navigation"><div class="ba-nav-brand"><div><span>barAngel</span><small>WONDER AI · SHAMAYIM</small></div><button class="ba-nav-close" data-ba-close aria-label="Close">×</button></div><div class="ba-nav-groups">'+groups.map(g=>'<section><h3>'+g.name+'</h3><div>'+g.items.map(i=>'<button class="ba-nav-link" data-ba-go="'+i[0]+'"><span class="ba-nav-mark"></span><span><b>'+i[1]+'</b><small>'+i[2]+'</small></span><i>›</i></button>').join('')+'</div></section>').join('')+'</div><div class="ba-nav-foot"><button type="button" class="ba-nav-forge" data-ba-forge>Open engineering tools</button><br><a href="https://barangel-forge.vercel.app" target="_blank" rel="noopener noreferrer" data-external>Separate Forge workspace ↗</a><br>FROM IMAGINATION TO INNOVATION</div></aside>';
      document.body.appendChild(d);
      const find=document.createElement('input');find.type='search';find.className='ar-find';find.placeholder='Find a section…';find.setAttribute('aria-label','Find a section');
      d.querySelector('.ba-nav-groups').before(find);
      find.addEventListener('input',()=>{const q=find.value.trim().toLowerCase();d.querySelectorAll('.ba-nav-groups section').forEach(s=>{let any=false;s.querySelectorAll('.ba-nav-link').forEach(l=>{const ok=!q||l.textContent.toLowerCase().includes(q);l.style.display=ok?'':'none';any=any||ok});s.style.display=any?'':'none'})});
      d.addEventListener('click',e=>{
        if(e.target.closest('[data-ba-close]')){close();return;}\n        if(e.target.closest('[data-ba-forge]')){close();if(window.BW&&window.BW.integratedForge)window.BW.integratedForge.open();else if(BW.toast)BW.toast('Engineering tools are still loading.');return;}
        const link=e.target.closest('.ba-nav-link[data-ba-go]');
        if(link){
          e.preventDefault();
          const destination=String(link.dataset.baGo||'').trim();
          close();
          if(destination==='account' && !document.getElementById('v-account')) {
            if(BW.supabase && typeof BW.supabase.openAccount==='function') BW.supabase.openAccount();
            else if(BW.toast) BW.toast('Account service is still loading. Please try again.');
            e.stopImmediatePropagation();
            e.stopPropagation();
            return;
          }
          if(destination && document.getElementById('v-'+destination)) {
            document.body.classList.remove('ba-topbar-hidden','ba-header-hidden');
            if(window.BA_TOPBAR)window.BA_TOPBAR.reveal();
            // Route directly through the central router and verify the requested
            // destination remains selected. This guards against stale wrappers or
            // cached navigation handlers silently returning users to Home.
            try {
              if (typeof BW.go === 'function') BW.go(destination);
              else {
                const targetHash = '#' + destination;
                if (location.hash !== targetHash) history.pushState(null, '', targetHash);
                if (typeof BW.route === 'function') BW.route();
              }
            } catch (navigationError) {
              const targetHash = '#' + destination;
              if (location.hash !== targetHash) history.pushState(null, '', targetHash);
              if (typeof BW.route === 'function') BW.route();
            }
            const targetHash = '#' + destination;
            if (location.hash !== targetHash) history.pushState(null, '', targetHash);
            if (typeof BW.route === 'function') BW.route();
            paintActive();
          } else if(destination) { BW.toast && BW.toast('This section is not available yet.'); }
          e.stopImmediatePropagation();
          e.stopPropagation();
        }
      });
    }
    d.classList.add('open');d.setAttribute('aria-hidden','false');document.body.classList.add('ba-nav-open');paintActive();
    const b=document.getElementById('ba-menu-button');if(b)b.setAttribute('aria-expanded','true');
    const first=d.querySelector('.ba-nav-link');if(first)first.focus();
  }
  function bind(){
    const b=document.getElementById('ba-menu-button');
    if(b){b.setAttribute('aria-controls','ba-nav-drawer');b.setAttribute('aria-expanded','false');b.addEventListener('click',open);}
    const more=document.querySelector('#nav [data-v="more"]');
    if(more){more.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();open();},true);more.setAttribute('aria-label','Open all barAngel sections');}
    document.addEventListener('keydown',e=>{if(e.key==='Escape'){close();const trigger=document.getElementById('ba-menu-button');if(trigger)trigger.focus();}});
  }
  document.addEventListener('click',e=>{
    const tab=e.target.closest('#nav [data-v]');
    if(!tab)return;
    e.preventDefault();e.stopImmediatePropagation();
    const target=tab.dataset.v;
    document.body.classList.remove('ba-topbar-hidden');
    if(target==='more'){open();return;}
    if(document.getElementById('v-'+target)){
      const targetHash='#'+target;
      try { if(typeof BW.go==='function') BW.go(target); }
      catch(navigationError) { /* recover below through the central route dispatcher */ }
      if(location.hash!==targetHash)history.pushState(null,'',targetHash);
      if(typeof BW.route==='function')BW.route();
      paintActive();
    } else if(BW.toast)BW.toast('That section is not available yet.');
  },true);
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
  window.addEventListener('hashchange',paintActive);
  window.BA_NAV={open,close,groups,paintActive};
})();