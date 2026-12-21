/* barAngel scroll-aware navigation: hide on downward scroll, reveal on upward scroll or at top. */
(function(){
 'use strict';
 const bar=document.getElementById('topbar'),nav=document.getElementById('nav');
 if(!bar||!nav)return;
 const lastPositions=new WeakMap();
 let lastY=Math.max(0,window.scrollY||document.documentElement.scrollTop||0),ticking=false;
 const threshold=7,revealAtTop=20;
 function hidden(v){document.body.classList.toggle('ba-topbar-hidden',!!v);}
 function evaluate(y,last,setLast){const delta=y-last;if(y<=revealAtTop)hidden(false);else if(delta>threshold)hidden(true);else if(delta< -threshold)hidden(false);setLast(y);}
 function onWindowScroll(){if(ticking)return;ticking=true;window.requestAnimationFrame(()=>{const y=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);evaluate(y,lastY,v=>lastY=v);ticking=false;});}
 function onNestedScroll(e){const target=e.target;if(!target||target===document||target===document.documentElement||target===document.body||bar.contains(target)||nav.contains(target))return;if(typeof target.scrollTop!=='number'||target.scrollHeight<=target.clientHeight+4)return;const previous=lastPositions.has(target)?lastPositions.get(target):target.scrollTop;evaluate(Math.max(0,target.scrollTop),previous,v=>lastPositions.set(target,v));}
 function reveal(){hidden(false);lastY=Math.max(0,window.scrollY||document.documentElement.scrollTop||0);}
 window.addEventListener('scroll',onWindowScroll,{passive:true});
 document.addEventListener('scroll',onNestedScroll,{passive:true,capture:true});
 window.addEventListener('pageshow',reveal);window.addEventListener('hashchange',reveal);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)reveal();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')reveal();});
 window.BA_TOPBAR={reveal};
})();