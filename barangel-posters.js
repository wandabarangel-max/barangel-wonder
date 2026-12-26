/* Posters and labels for every card that has no picture of its own. */
(function(){
'use strict';
const BW=window.BW;if(!BW)return;
const C='assets/cinema/',B='assets/brand/';
const RULES=[
  [/thermo|fluid|heat|steam|refriger|hydraul|pump/i,B+'thermal-sciences.jpg'],
  [/auto|vehicle|engine|motor ?vehicle|garage|car\b/i,'tech-automotive.jpg'],
  [/transmission|gear|machine|mechanic|machining|manufactur|weld|fabricat|cnc|lathe/i,B+'power-transmission-atlas.jpg'],
  [/electr|energy|power|solar|battery|circuit/i,B+'power-path.jpg'],
  [/\bai\b|artificial|computer|program|python|software|data|agent|robot|mechatron/i,B+'matter-to-ai.jpg'],
  [/agri|farm|food|water/i,C+'agritech.jpg'],
  [/africa|kingdom|univers|world|space|history|bible|faith|scripture/i,C+'kingdom-web.jpg']
];
const POOL=[C+'shamayim.jpg',B+'shamayim-universe.jpg',C+'gate-engineering.jpg','barangel-lab.jpg','tech-ai.jpg',B+'matter-to-ai.jpg',B+'power-path.jpg'];
const CARDS='.agent-card,#v-kingdom .tile,.ba-world-card,.card,.ba-op-card,.ba-media-card,.ba-content-card,.ba-article-card,.ba-ai-card,.ba-project-card,.ba-api-card,.bapu-card,.iw-card,.wm-card';
const SKIP='#v-wonder,#v-account,#v-money,#v-connect,#v-contact,#v-movies,#v-home,.sheet,[role=dialog]';
const OWN='img,video,iframe,canvas,input,textarea,select,form,table,.bap-poster,.ba-lesson-image,.hb-cover,[style*="background-image"]';
const hash=s=>{let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h};
const artFor=t=>{const r=RULES.find(x=>x[0].test(t));return r?r[1]:POOL[hash(t)%POOL.length]};
BW.posterArt=artFor;
function decorate(root){
  root.querySelectorAll(CARDS).forEach(card=>{
    if(card.dataset.bap||card.closest(SKIP))return;
    if(card.querySelector(OWN)||card.querySelector(CARDS)||card.parentElement.closest('[data-bap="1"]'))return;
    const head=card.querySelector('h2,h3,h4,b,strong');if(!head)return;
    const title=head.textContent.trim();if(!title)return;
    const view=card.closest('.view');
    const label=(card.querySelector('.badge,.tag')||{}).textContent||(view?view.id.replace('v-',''):'barAngel');
    const fig=document.createElement('span');fig.className='bap-poster';fig.setAttribute('aria-hidden','true');
    const yt=/(?:youtu\.be\/|[?&]v=|\/embed\/)([\w-]{11})(?![\w-])/.exec(card.outerHTML);
    const local='url("'+artFor(title+' '+card.textContent.slice(0,120))+'")';
    fig.style.backgroundImage=yt?'url("https://i.ytimg.com/vi/'+yt[1]+'/hqdefault.jpg"),'+local:local;
    const tag=document.createElement('i');tag.textContent=label.trim().slice(0,28);fig.appendChild(tag);
    card.dataset.bap='1';card.prepend(fig);
  });
}
let queued=false;
const run=()=>{queued=false;document.querySelectorAll('.view.on,.view.active').forEach(decorate);const v=document.getElementById('v-'+BW.cur);if(v)decorate(v)};
const queue=()=>{if(!queued){queued=true;setTimeout(run,120)}};
new MutationObserver(queue).observe(document.body,{childList:true,subtree:true});
window.addEventListener('hashchange',queue);queue();
})();
