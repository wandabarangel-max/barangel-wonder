/* barAngel directional navigation controller.
   Handles the fixed bottom navigation on phones, the fixed side rail on desktop,
   and scrollable learning/media panes. Both navigation bars hide while moving down
   and return when moving up or when the scroll position reaches the top. */
(function(){
 'use strict';
 const top=document.getElementById('topbar');
 const nav=document.getElementById('nav');
 if(!top||!nav||window.__BA_DIRECTIONAL_NAV__)return;
 window.__BA_DIRECTIONAL_NAV__=true;
 const positions=new WeakMap();
 let lastWindow=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
 let hidden=false,raf=false;
 const threshold=5,topEdge=18;
 function setHidden(value){
  hidden=!!value;
  document.body.classList.toggle('ba-topbar-hidden',hidden);
 }
 function update(y,previous,setPrevious){
  const delta=y-previous;
  if(y<=topEdge)setHidden(false);
  else if(delta>threshold)setHidden(true);
  else if(delta< -threshold)setHidden(false);
  setPrevious(y);
 }
 function windowScroll(){
  if(raf)return;raf=true;
  requestAnimationFrame(()=>{
   const y=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
   update(y,lastWindow,v=>lastWindow=v);raf=false;
  });
 }
 function nestedScroll(e){
  const target=e.target;
  if(!target||target===document||target===document.documentElement||target===document.body)return;
  if(top.contains(target)||nav.contains(target))return;
  if(typeof target.scrollTop!=='number'||target.scrollHeight<=target.clientHeight+4)return;
  const y=Math.max(0,target.scrollTop);
  // A scroll event arrives after scrollTop has changed. Starting the baseline at
  // zero (rather than the already-updated value) lets the first gesture register.
  const previous=positions.has(target)?positions.get(target):0;
  update(y,previous,v=>positions.set(target,v));
 }
 function reveal(){
  setHidden(false);
  lastWindow=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
 }
 window.addEventListener('scroll',windowScroll,{passive:true});
 document.addEventListener('scroll',nestedScroll,{passive:true,capture:true});
 window.addEventListener('pageshow',reveal);
 window.addEventListener('hashchange',reveal);
 window.addEventListener('resize',reveal,{passive:true});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reveal();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')reveal();});
 window.BA_TOPBAR={reveal,show:reveal,hide:()=>setHidden(true),isHidden:()=>hidden};
})();