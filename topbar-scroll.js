/* barAngel top navigation: hide on downward scroll, reveal on upward scroll. */
(function(){
  'use strict';
  const bar=document.getElementById('topbar');
  if(!bar)return;
  const positions=new WeakMap();
  let windowY=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
  let ticking=false;
  const threshold=5,revealAtTop=18;
  function apply(y,last,setLast){
    const delta=y-last;
    if(y<=revealAtTop)document.body.classList.remove('ba-topbar-hidden');
    else if(delta>threshold)document.body.classList.add('ba-topbar-hidden');
    else if(delta < -threshold)document.body.classList.remove('ba-topbar-hidden');
    setLast(y);
  }
  function onWindowScroll(){
    if(ticking)return;ticking=true;
    window.requestAnimationFrame(function(){
      const y=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
      apply(y,windowY,v=>windowY=v);ticking=false;
    });
  }
  function onCapturedScroll(event){
    const target=event.target;
    if(!target||target===document||target===document.documentElement||target===document.body||target===bar||bar.contains(target))return;
    if(typeof target.scrollTop!=='number'||target.scrollHeight<=target.clientHeight+2)return;
    const previous=positions.has(target)?positions.get(target):target.scrollTop;
    apply(Math.max(0,target.scrollTop),previous,v=>positions.set(target,v));
  }
  window.addEventListener('scroll',onWindowScroll,{passive:true});
  document.addEventListener('scroll',onCapturedScroll,{passive:true,capture:true});
  window.addEventListener('pageshow',function(){windowY=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);document.body.classList.remove('ba-topbar-hidden');});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')document.body.classList.remove('ba-topbar-hidden');});
  window.addEventListener('hashchange',function(){if((window.scrollY||0)<=revealAtTop)document.body.classList.remove('ba-topbar-hidden');});
})();