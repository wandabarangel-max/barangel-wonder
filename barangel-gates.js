/* Image gates on Home, drawn from the barAngel app artwork. */
(function(){
'use strict';
const BW=window.BW;if(!BW||!BW.views||!BW.views.home)return;
const gates=[['wonder','wonder','Wonder AI'],['university','university','barAngel University'],['engineering','technology','Engineering Centre'],['workshops','workshops','Workshops and Labs'],['research','workspace','Research Centre'],['ailab','aispace','AI Research Lab'],['cinema','movies','Cinematic Universe'],['universe','universe','Digital Universe'],['kingdom','kingdom','barAngel Kingdom'],['media','mediahub','Media Library'],['library','library','Knowledge Library'],['devices','studio','Device Laboratory and Studio']];
function add(){
  const root=document.getElementById('v-home');if(!root||root.querySelector('.pg'))return;
  const dash=root.querySelector('.home-dash');if(!dash)return;
  const box=document.createElement('div');box.className='pg';
  box.innerHTML='<img class="pg-banner" src="assets/cinema/queen.jpg" alt="Wonder AI by barAngel, Shamayim Foundation"><div class="pg-grid">'+gates.map(g=>'<button type="button" class="pg-gate" data-go="'+g[1]+'" aria-label="'+g[2]+'"><img src="assets/cinema/gate-'+g[0]+'.jpg" alt="'+g[2]+'"></button>').join('')+'</div><div class="pg-quick">'+[['movies','🎬 Movies'],['aispace','✨ AI Space'],['academy','▶ Video Academy'],['freecourses','🎓 Free Courses'],['faith','📖 Bible']].map(q=>'<button type="button" data-go="'+q[0]+'">'+q[1]+'</button>').join('')+'</div>';
  const all=document.createElement('details');all.className='pg-all';all.innerHTML='<summary>All sections</summary>';
  dash.before(box,all);all.appendChild(dash);
}
const show=BW.views.home.show;
BW.views.home.show=function(){const r=show.apply(this,arguments);add();if(r&&r.then)r.then(add);return r};
if(BW.cur==='home'||!location.hash||location.hash==='#home')add();
})();
