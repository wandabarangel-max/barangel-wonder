/* barAngel top navigation: hide on downward scroll, reveal on upward scroll. */
(function(){
  'use strict';
  const bar=document.getElementById('topbar');
  if(!bar)return;
  let lastY=Math.max(0,window.scrollY||0);
  let ticking=false;
  const threshold=7;
  const revealAtTop=18;
  function update(){
    const y=Math.max(0,window.scrollY||0);
    const delta=y-lastY;
    if(y<=revealAtTop){
      document.body.classList.remove('ba-topbar-hidden');
    }else if(delta>threshold){
      document.body.classList.add('ba-topbar-hidden');
    }else if(delta < -threshold){
      document.body.classList.remove('ba-topbar-hidden');
    }
    lastY=y;
    ticking=false;
  }
  window.addEventListener('scroll',function(){
    if(!ticking){ticking=true;window.requestAnimationFrame(update);}
  },{passive:true});
  window.addEventListener('pageshow',function(){lastY=Math.max(0,window.scrollY||0);document.body.classList.remove('ba-topbar-hidden');});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape')document.body.classList.remove('ba-topbar-hidden');
  });
})();
