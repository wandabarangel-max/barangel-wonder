/* barAngel Media Network: dependable video/image discovery, saved references and course-to-media triggers. */
(function(){
 'use strict';
 const BW=window.BW,$=BW&&BW.$,esc=BW&&BW.esc;
 if(!BW||!$)return;
 const STORE='ba_media_saved_v2';
 const TOPICS=[
  ['Mechanical engineering','mechanical engineering mechanisms machine design workshop practice'],
  ['Automotive & engines','automotive engine technology cooling lubrication power transmission gearbox'],
  ['Thermodynamics & fluid mechanics','thermodynamics fluid mechanics pumps turbines heat transfer'],
  ['Electrical & energy','electrical circuits motors generators batteries solar energy'],
  ['CAD & manufacturing','AutoCAD FreeCAD engineering drawing CAD CAM manufacturing'],
  ['Python & AI','Python programming artificial intelligence machine learning robotics'],
  ['African innovation','African engineering innovation agriculture water energy manufacturing']
 ];
 const saved=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'[]')}catch(_){return[]}};
 const persist=x=>{try{localStorage.setItem(STORE,JSON.stringify(x.slice(0,250)))}catch(_){BW.toast('Saved media storage is full. Export or remove older references.')}};
 const safe=u=>{try{const x=new URL(String(u||''));return /^https?:$/.test(x.protocol)?x.href:''}catch(_){return''}};
 const ytId=x=>{if(x.id&&/^[\w-]{11}$/.test(x.id))return x.id;const u=safe(x.url);if(!u)return'';try{const p=new URL(u);if(p.hostname.includes('youtu.be'))return p.pathname.slice(1,12);if(p.hostname.includes('youtube.com'))return p.searchParams.get('v')||''}catch(_){}return''};
 const add=(x)=>{const rows=saved();if(!rows.some(y=>y.url===x.url)){rows.unshift({...x,savedAt:new Date().toISOString()});persist(rows);BW.toast('Saved to your barAngel Media Library')}else BW.toast('Already saved')};
 function renderSaved(root){const box=$('#ba-media-saved',root);if(!box)return;const rows=saved();box.innerHTML=rows.length?rows.map((x,i)=>'<article><div><b>'+esc(x.title)+'</b><div class="ba-media-note">'+esc(x.topic||x.kind||'Media reference')+'</div></div><div class="ba-media-card-actions">'+(x.videoId?'<button class="btn gold sm" data-ba-media-saved-play="'+i+'">Play</button>':'')+'<a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open ↗</a><button class="btn sm" data-ba-media-remove="'+i+'">Remove</button></div></article>').join(''):'<div class="ba-media-empty">Your saved media references will appear here. Save a lesson or image to keep it in your personal library on this device.</div>'}
 function build(root){
  if(!root||root.querySelector('#ba-media-network'))return;
  const section=document.createElement('section');section.id='ba-media-network';section.className='ba-media-network';
  section.innerHTML='<div class="ba-media-network-head"><div><span class="ba-media-network-kicker">BARANGEL MEDIA & LEARNING ARCHIVE</span><h2>Watch, explore and save</h2><p>Discover online video lessons, course lectures, engineering demonstrations, Bible study media and visual references. Open and play supported videos here, or continue at the original publisher.</p></div><span class="badge">CONNECTED MEDIA</span></div><div class="ba-media-tabs" role="tablist"><button type="button" class="on" data-ba-media-tab="videos">Videos & courses</button><button type="button" data-ba-media-tab="images">Online images</button><button type="button" data-ba-media-tab="channels">Channels</button><button type="button" data-ba-media-tab="saved">Saved media</button></div><div id="ba-media-panel"></div>';
  root.appendChild(section);section.addEventListener('click',onClick);showTab(section,'videos');
 }
 function showTab(section,tab){
  const panel=$('#ba-media-panel',section);if(!panel)return;
  section.querySelectorAll('[data-ba-media-tab]').forEach(b=>b.classList.toggle('on',b.dataset.baMediaTab===tab));
  if(tab==='videos'){panel.innerHTML='<form class="ba-media-search" id="ba-media-video-form"><input id="ba-media-video-query" type="search" placeholder="Search videos: e.g. fluid mechanics lectures, engine cooling, AutoCAD…" required><button class="btn gold">Find video lessons</button></form><div class="ba-media-card-grid" id="ba-media-video-results"></div><p class="ba-media-note">Search uses the barAngel content service when available. If it is unavailable, a direct YouTube search remains available. Some videos may be restricted by their publishers or region.</p><h3>Free online course libraries</h3><div class="ba-media-card-grid">'+[['MIT OpenCourseWare','University lectures and course materials','https://ocw.mit.edu/'],['NPTEL','Engineering and science courses','https://nptel.ac.in/'],['OpenLearn','Free courses and learning materials','https://www.open.edu/openlearn/'],['Khan Academy','Maths, science and computing foundations','https://www.khanacademy.org/'],['Engineering LibreTexts','Open engineering learning texts','https://eng.libretexts.org/'],['freeCodeCamp','Programming and computing courses','https://www.freecodecamp.org/learn/']].map(x=>'<article class="ba-media-card"><h3>'+esc(x[0])+'</h3><p>'+esc(x[1])+'</p><div class="ba-media-card-actions"><a class="btn gold sm" href="'+x[2]+'" target="_blank" rel="noopener noreferrer">Open course library ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(x[2])+'" data-ba-media-title="'+esc(x[0])+'" data-ba-media-topic="Online course library">Save</button></div></article>').join('')+'</div>';$('#ba-media-video-form',panel).onsubmit=e=>{e.preventDefault();searchVideos($('#ba-media-video-query',panel).value.trim(),panel)};return}
  if(tab==='images'){panel.innerHTML='<form class="ba-media-search" id="ba-media-image-form"><input id="ba-media-image-query" type="search" placeholder="Search open images: turbines, engines, African architecture, diagrams…" required><button class="btn gold">Find images</button></form><div class="ba-media-card-grid" id="ba-media-image-results"></div><p class="ba-media-note">Image results are from Wikimedia Commons. Open each item to inspect its source and licence before reuse.</p>';$('#ba-media-image-form',panel).onsubmit=e=>{e.preventDefault();searchImages($('#ba-media-image-query',panel).value.trim(),panel)};return}
  if(tab==='channels'){panel.innerHTML='<div class="ba-media-card-grid" id="ba-media-channel-results"><div class="ba-media-empty">Loading approved channels…</div></div>';BW.data('barangel_channels',[]).then(rows=>{const list=(Array.isArray(rows)?rows:[]).filter(x=>x&&x.approved===true&&safe(x.url));$('#ba-media-channel-results',panel).innerHTML=list.map(x=>{const id=ytId(x);return '<article class="ba-media-card">'+(id?'<img class="ba-media-thumb" loading="lazy" src="https://img.youtube.com/vi/'+esc(id)+'/mqdefault.jpg" alt="">':'')+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.description||'')+'</p><div class="ba-media-card-actions">'+(x.embed_url?'<button class="btn gold sm" data-ba-media-play-url="'+esc(x.embed_url)+'" data-ba-media-title="'+esc(x.title)+'">Play playlist</button>':'')+'<a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open channel ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc(x.category||'Channel')+'">Save</button></div></article>'}).join('')||'<div class="ba-media-empty">No approved channels are available right now.</div>'}).catch(()=>{$('#ba-media-channel-results',panel).innerHTML='<div class="ba-media-empty">Channel catalogue could not load. Try again when the connection is available.</div>'});return}
  renderSaved(section);panel.innerHTML='<h3>Saved videos, images and courses</h3><div class="ba-media-saved" id="ba-media-saved"></div>';renderSaved(section);
 }
 async function searchVideos(q,panel){
  const box=$('#ba-media-video-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching video lessons…</div>';
  try{
   const data=await BW.api('/api/content/search?q='+encodeURIComponent(q+' lecture tutorial demonstration course')+'&src=video',{timeout:90000});
   const rows=Object.values(data.results||{}).flat().filter(x=>x&&ytId(x)).slice(0,24);
   box.innerHTML=rows.length?rows.map((x,i)=>{const id=ytId(x);return '<article class="ba-media-card"><img class="ba-media-thumb" loading="lazy" src="'+esc(x.thumb||('https://img.youtube.com/vi/'+id+'/mqdefault.jpg'))+'" alt=""><h3>'+esc(x.title||'Video lesson')+'</h3><p>'+esc(x.snippet||q)+'</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-play="'+esc(id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'">Play here</button><button class="btn sm" data-ba-media-save-video="'+esc(id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(q)+'">Save lesson</button><button class="btn sm" data-ba-media-tutor="'+esc(id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(q)+'">Study with AI tutor</button><a class="btn sm" href="https://www.youtube.com/watch?v='+id+'" target="_blank" rel="noopener noreferrer">YouTube ↗</a></div></article>'}).join(''):'<div class="ba-media-empty">No playable video results were returned. Try a shorter topic or open the YouTube search below.</div>';
  }catch(err){box.innerHTML='<div class="ba-media-empty">The video search service is unavailable right now. You can still search the topic directly on YouTube.</div>'}
  box.insertAdjacentHTML('beforeend','<article class="ba-media-card"><h3>Search YouTube for: '+esc(q)+'</h3><p>Open the live YouTube results for this exact learning topic.</p><div class="ba-media-card-actions"><a class="btn gold sm" href="https://www.youtube.com/results?search_query='+encodeURIComponent(q)+'" target="_blank" rel="noopener noreferrer">Open YouTube search ↗</a></div></article>');
 }
 async function searchImages(q,panel){
  const box=$('#ba-media-image-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching Wikimedia Commons…</div>';
  try{const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit=18&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=720&format=json&origin=*';const res=await fetch(url,{headers:{Accept:'application/json'}});if(!res.ok)throw new Error('Image search unavailable');const data=await res.json();const rows=Object.values(data.query?.pages||{}).filter(x=>x.imageinfo?.[0]?.thumburl).slice(0,18);box.innerHTML=rows.length?rows.map(x=>{const info=x.imageinfo[0],src=info.thumburl,original=info.descriptionurl||info.url;return '<article class="ba-media-card"><img class="ba-media-thumb" loading="lazy" src="'+esc(src)+'" alt="'+esc(x.title)+'"><h3>'+esc(x.title.replace(/^File:/,''))+'</h3><p>Wikimedia Commons · check the original licence and attribution.</p><div class="ba-media-card-actions"><a class="btn gold sm" href="'+esc(original)+'" target="_blank" rel="noopener noreferrer">View source & licence ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(original)+'" data-ba-media-title="'+esc(x.title.replace(/^File:/,''))+'" data-ba-media-topic="Wikimedia Commons image">Save reference</button></div></article>'}).join(''):'<div class="ba-media-empty">No image results found. Try another phrase.</div>'}catch(e){box.innerHTML='<div class="ba-media-empty">Online image search could not connect. You can still browse Wikimedia Commons directly: <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">open Commons ↗</a></div>'}
 }
 function onClick(e){
  const tab=e.target.closest('[data-ba-media-tab]');if(tab){showTab(tab.closest('.ba-media-network'),tab.dataset.baMediaTab);return}
  const play=e.target.closest('[data-ba-media-play]');if(play){if(BW.player)BW.player.play(play.dataset.baMediaPlay,play.dataset.baMediaTitle);else window.open('https://www.youtube.com/watch?v='+encodeURIComponent(play.dataset.baMediaPlay),'_blank','noopener');return}
  const playlist=e.target.closest('[data-ba-media-play-url]');if(playlist){const panel=playlist.closest('#ba-media-panel');panel.innerHTML='<div class="ba-media-card"><h3>'+esc(playlist.dataset.baMediaTitle)+'</h3><iframe class="ba-media-frame" src="'+esc(playlist.dataset.baMediaPlayUrl)+'" title="'+esc(playlist.dataset.baMediaTitle)+'" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><button class="btn sm" data-ba-media-tab="channels">← Back to channels</button></div>';return}
  const sv=e.target.closest('[data-ba-media-save-video]');if(sv){add({kind:'video',title:sv.dataset.baMediaTitle,topic:sv.dataset.baMediaTopic,videoId:sv.dataset.baMediaSaveVideo,url:'https://www.youtube.com/watch?v='+sv.dataset.baMediaSaveVideo});return}
  const tutor=e.target.closest('[data-ba-media-tutor]');if(tutor){BW.ask('Help me study this online video lesson. First try to obtain or verify a transcript using available connected research tools. Never pretend to have watched it if you cannot access the transcript. If a transcript is available, explain the lesson in order, identify important terms and equations, and make questions. If not, state that clearly and build only a metadata-based study guide. Topic: '+tutor.dataset.baMediaTopic+'\nTitle: '+tutor.dataset.baMediaTitle+'\nURL: https://www.youtube.com/watch?v='+tutor.dataset.baMediaTutor,{mode:'study',agent:{id:'ba-media-tutor',name:'barAngel Media Study Tutor'}});return}
  const save=e.target.closest('[data-ba-media-save-url]');if(save){add({kind:'resource',title:save.dataset.baMediaTitle,url:save.dataset.baMediaSaveUrl,topic:save.dataset.baMediaTopic});return}
  const remove=e.target.closest('[data-ba-media-remove]');if(remove){const rows=saved();rows.splice(+remove.dataset.baMediaRemove,1);persist(rows);renderSaved(remove.closest('.ba-media-network'));return}
  const savedPlay=e.target.closest('[data-ba-media-saved-play]');if(savedPlay){const item=saved()[+savedPlay.dataset.baMediaSavedPlay];if(item&&item.videoId&&BW.player)BW.player.play(item.videoId,item.title)}
 }
 function decorateStudyTriggers(){
  document.querySelectorAll('#v-university .ba-lesson-card,#v-workshops .ba-lesson-card').forEach(card=>{
   if(card.querySelector('[data-ba-video-search]'))return;
   const title=card.querySelector('h3')?.textContent?.trim()||'Engineering study';
   const detail=card.querySelector('b')?.textContent?.trim()||'';
   const b=document.createElement('button');b.type='button';b.className='ba-video-search';b.dataset.baVideoSearch=encodeURIComponent(title+' '+detail);b.textContent='Watch related lessons & videos ↗';card.appendChild(b);
  });
 }
 function openTopic(q){const root=$('#v-mediahub');if(!root)return;BW.go('mediahub');setTimeout(()=>{const section=$('#ba-media-network');if(!section)return;showTab(section,'videos');const input=$('#ba-media-video-query',section);if(input){input.value=q;searchVideos(q,$('#ba-media-panel',section));}},0)}
 document.addEventListener('click',e=>{const b=e.target.closest('[data-ba-video-search]');if(!b)return;e.preventDefault();e.stopPropagation();let q='';try{q=decodeURIComponent(b.dataset.baVideoSearch||'')}catch(_){q=b.dataset.baVideoSearch||''}openTopic(q||'engineering video lessons')},true);
 // Media Hub is a first-class route. Previously this module only decorated a view
 // if another script had already created it; no script did, leaving the page blank.
 BW.views.mediahub = {
  init() {},
  show() {
   const root = $('#v-mediahub');
   if (!root) return;
   root.innerHTML = '<header class="ba-media-page-head"><span class="ba-media-network-kicker">BARANGEL · SHAMAYIM MEDIA</span><h1>Media & Live Channels</h1><p>Watch learning videos, explore visual references, and open official LoveWorld and barAngel channels. External broadcasters may restrict in-app playback, so every channel keeps its official source link.</p></header>';
   build(root);
  }
 };
 const oldUni=BW.views.university&&BW.views.university.show;
 if(BW.views.university&&oldUni)BW.views.university.show=function(...args){oldUni.apply(this,args);decorateStudyTriggers();setTimeout(decorateStudyTriggers,80);};
 const oldWork=BW.views.workshops&&BW.views.workshops.show;
 if(BW.views.workshops&&oldWork)BW.views.workshops.show=function(...args){oldWork.apply(this,args);decorateStudyTriggers();setTimeout(decorateStudyTriggers,80);};
 document.addEventListener('DOMContentLoaded',()=>{const root=$('#v-university');if(root)new MutationObserver(decorateStudyTriggers).observe(root,{childList:true,subtree:true})},{once:true});
 window.BA_MEDIA_NETWORK={searchVideos,searchImages,openTopic,refresh:decorateStudyTriggers};
})();
