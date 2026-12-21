/* barAngel header motion. The lower/side navigation stays visible at all times. */
(function(){
 'use strict';
 const top=document.getElementById('topbar');
 if(!top||window.__BA_HEADER_MOTION__)return;
 window.__BA_HEADER_MOTION__=true;
 let last=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);
 let raf=false,hidden=false;
 const threshold=6,topEdge=18;
 function setHidden(value){hidden=!!value;document.body.classList.toggle('ba-header-hidden',hidden);}
 function reveal(){setHidden(false);last=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);}
 window.addEventListener('scroll',()=>{
  if(raf)return;raf=true;
  requestAnimationFrame(()=>{
   const y=Math.max(0,window.scrollY||document.documentElement.scrollTop||0),delta=y-last;
   if(y<=topEdge)setHidden(false);else if(delta>threshold)setHidden(true);else if(delta< -threshold)setHidden(false);
   last=y;raf=false;
  });
 },{passive:true});
 ['pageshow','hashchange','resize'].forEach(name=>window.addEventListener(name,reveal,{passive:true}));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reveal();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')reveal();});
 window.BA_TOPBAR={reveal,show:reveal,hide:()=>setHidden(true),isHidden:()=>hidden};
})();