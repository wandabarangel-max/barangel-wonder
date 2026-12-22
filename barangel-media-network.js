/* barAngel Media Network: dependable video/image discovery, saved references and course-to-media triggers. */
(function(){
 'use strict';
 const BW=window.BW,$=BW&&BW.$,esc=BW&&BW.esc;
 if(!BW||!$)return;
 const STORE='ba_media_saved_v2';
 const TOPICS=[
  ['Mathematics & foundations','mathematics algebra calculus statistics physics chemistry foundational science lessons'],['Biology & life sciences','biology genetics ecology life sciences documentary course'],['Earth, water & space sciences','geology earth science hydrology astronomy space science documentary'],['Artificial intelligence','artificial intelligence machine learning deep learning neural networks practical course'],['Computer science & data','computer science algorithms Python data science programming course'],['Craft, invention & maker knowledge','traditional craft techniques historical inventions maker projects workshop documentary'],['African technology & knowledge','African engineering history indigenous technology agriculture water systems craft knowledge'],['Bible, design & ancient engineering','biblical engineering ancient construction materials architecture archaeology Bible history'],['Independent research & disputed claims','independent research free energy devices over-unity ambient energy harvesting experimental evidence replication energy technology invention claims analysis'],
  ['Mechanical engineering','mechanical engineering mechanisms machine design workshop practice'],
  ['Automotive & engines','automotive engine technology cooling lubrication power transmission gearbox'],
  ['Thermodynamics & fluid mechanics','thermodynamics fluid mechanics pumps turbines heat transfer'],
  ['Electrical & energy','electrical circuits motors generators batteries solar energy'],
  ['CAD & manufacturing','AutoCAD FreeCAD engineering drawing CAD CAM manufacturing'],
  ['Python & AI','Python programming artificial intelligence machine learning robotics'],
  ['African innovation','African engineering innovation agriculture water energy manufacturing'],['Hands-on builds','hands on engineering workshop project build fabrication assembly testing'],['Animated explainers','animated engineering explainer mechanism engine thermodynamics fluid simulation'],['Documentaries','engineering documentary industrial manufacturing invention history'],['Automotive projects','car design vehicle systems chassis powertrain CAD engineering project']
 ];

 const SUBJECT_PATHS=[
  ['Mechanical engineering','mechanical engineering full course lectures machine design mechanisms workshop practical demonstrations'],
  ['Automotive & engines','automotive engineering engine technology engine cooling lubrication transmission practical course'],
  ['Fluid mechanics','fluid mechanics full course fluid flow pumps turbines practical demonstrations animation'],
  ['Thermodynamics','engineering thermodynamics full course heat transfer engines cycles animated explainers'],
  ['Electrical & energy','electrical engineering circuits motors generators batteries renewable energy practical course'],
  ['CAD & manufacturing','FreeCAD AutoCAD CAD CAM engineering drawing machining manufacturing practical tutorials'],
  ['Welding & fabrication','welding fabrication workshop skills demonstrations metal joining safety training course'],
  ['Python & computing','Python programming full course practical projects beginner computer science'],
  ['Artificial intelligence','artificial intelligence machine learning neural networks practical course animated explainers'],
  ['Robotics & mechatronics','robotics mechatronics sensors actuators Arduino control systems practical projects'],
  ['Mathematics','engineering mathematics algebra calculus statistics worked examples full course'],
  ['Physics & chemistry','physics chemistry STEM foundations animated explainers practical demonstrations'],
  ['Biology & life sciences','biology life sciences genetics ecology full course animation documentary'],
  ['African technology & craft','African indigenous technology craft engineering traditional making practical documentary'],
  ['Animated explainers','animated engineering science technology explainers mechanisms simulations'],
  ['Complete build projects','engineering project from design to prototype CAD fabrication testing documentary']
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
  section.innerHTML='<div class="ba-media-network-head"><div><span class="ba-media-network-kicker">BARANGEL MEDIA & LEARNING ARCHIVE</span><h2>Watch, explore and save</h2><p>Discover online video lessons, course lectures, engineering demonstrations, Bible study media and visual references. Open and play supported videos here, or continue at the original publisher.</p></div><span class="badge">CONNECTED MEDIA</span></div><div class="ba-media-tabs" role="tablist"><button type="button" class="on" data-ba-media-tab="videos">Videos</button><button type="button" data-ba-media-tab="learning">Learning library</button><button type="button" data-ba-media-tab="images">Visuals</button><button type="button" data-ba-media-tab="projects">Guided projects</button><button type="button" data-ba-media-tab="channels">Sources</button><button type="button" data-ba-media-tab="saved">Saved media</button></div><div id="ba-media-panel"></div>';
  root.appendChild(section);section.addEventListener('click',onClick);showTab(section,'videos');
 }
 function resourceCards(rows){
  return rows.map(x=>'<article class="ba-media-card"><div class="ba-media-resource-type">'+esc(x.category||x.kind||'Learning resource')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.description||'')+'</p><div class="ba-media-resource-meta">'+esc(x.access||'')+' · '+esc(x.provider||'')+'</div><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Open inside Wonder</button><button class="btn sm" data-ba-media-open-browser="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Wonder Browser</button><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc(x.category||'Learning resource')+'">Save</button></div></article>').join('');
 }
 function openEmbeddedSite(panel,url,title,backTab='learning'){
  const u=safe(url);if(!panel||!u)return;
  panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">WONDER IN-APP VIEWER</span><h3>'+esc(title||'Learning resource')+'</h3></div><button class="btn sm" data-ba-media-tab="'+esc(backTab)+'">← Back</button></div><iframe class="ba-media-frame ba-media-site-frame" src="'+esc(u)+'" title="'+esc(title||'Learning resource')+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><div class="ba-media-embed-fallback"><b>If the publisher permits embedding, its page appears above.</b><p>Some publishers block embedded pages. If the frame is blank or refuses to load, open the same page in Wonder Browser or the original website.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-browser="'+esc(u)+'" data-ba-media-title="'+esc(title||'Learning resource')+'">Open in Wonder Browser</button><a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Original website ↗</a></div></div>';
 }
 function playInline(id,title,panel,topic){
  if(!panel||!(/^[\w-]{11}$/.test(id||'')))return;
  const url='https://www.youtube.com/watch?v='+id;
  panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">NOW PLAYING · BARANGEL STUDY MEDIA</span><h3>'+esc(title||'Video lesson')+'</h3></div><button class="btn sm" data-ba-media-tab="videos">← Back to videos</button></div><iframe class="ba-media-frame ba-media-video-frame" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0" title="'+esc(title||'Video lesson')+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-tutor="'+esc(id)+'" data-ba-media-title="'+esc(title||'Video lesson')+'" data-ba-media-topic="'+esc(topic||'')+'">Study with Wonder AI</button><a class="btn sm" href="'+url+'" target="_blank" rel="noopener noreferrer">Original video ↗</a></div><p class="ba-media-note">Playback is embedded from YouTube. Availability depends on the publisher, region and YouTube embed settings.</p>';
 }
 function scoreVideo(item,query){
  const title=String(item.title||'').toLowerCase(),desc=String(item.snippet||item.channel_name||'').toLowerCase(),q=String(query||'').toLowerCase();
  const words=q.split(/[^a-z0-9]+/).filter(w=>w.length>2);
  return words.reduce((n,w)=>n+(title.includes(w)?4:desc.includes(w)?2:0),0)+(item.channel_name?1:0);
 }

 function renderVideoRows(rows,box,query){
  const unique=[],seen=new Set();
  rows.forEach(x=>{
   const id=ytId(x),url=safe(x.url||''),embed=safe(x.embed_url||'');
   if(!id&&!embed)return;
   const key=id||url||embed;if(!key||seen.has(key))return;seen.add(key);
   unique.push({...x,id,embed_url:embed,score:(typeof x.score==='number'?x.score:scoreVideo(x,query))});
  });
  unique.sort((a,b)=>b.score-a.score);
  box.innerHTML=unique.length?unique.slice(0,24).map(x=>{
   const isYT=!!x.id;
   const play=isYT
    ? '<button class="btn gold sm" data-ba-media-play="'+esc(x.id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Play</button>'
    : '<button class="btn gold sm" data-ba-media-play-url="'+esc(x.embed_url)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'">Play</button>';
   const thumb=x.thumb||(isYT?'https://img.youtube.com/vi/'+x.id+'/mqdefault.jpg':'');
   return '<article class="ba-media-card">'+(thumb?'<img class="ba-media-thumb" loading="lazy" src="'+esc(thumb)+'" alt="">':'')+'<div class="ba-media-resource-type">'+esc(String(x.source||'video').replace(/_/g,' '))+'</div><h3>'+esc(x.title||'Video lesson')+'</h3><p>'+esc(x.snippet||x.channel_name||query||'Approved learning media')+'</p><div class="ba-media-card-actions">'+play+'<a class="btn sm" href="'+esc(x.url||x.embed_url)+'" target="_blank" rel="noopener noreferrer">Source ↗</a>'+(isYT?'<button class="btn sm" data-ba-media-save-video="'+esc(x.id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Save lesson</button>':'<button class="btn sm" data-ba-media-save-url="'+esc(x.url||x.embed_url)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Save</button>')+'</div>'+(x.rights_note?'<p class="ba-media-note">'+esc(x.rights_note)+'</p>':'')+'</article>';
  }).join(''):'<div class="ba-media-empty">No matching videos were found across connected sources. Try another topic or browse guided projects and course libraries.</div>';
 }
 async function discoverRecommendations(section,force=false){
  const box=$('#ba-media-recommendations',section);if(!box)return;
  const key='ba_media_discovery_cache_v2',ttl=6*60*60*1000;
  let cached=[];try{cached=JSON.parse(localStorage.getItem(key)||'[]')}catch(_){}
  if(!force&&Array.isArray(cached)&&cached.length&&Date.now()-Number(cached[0]._cachedAt||0)<ttl){
   renderVideoRows(cached,box,'barAngel study preferences');return;
  }
  box.innerHTML='<div class="ba-media-empty">Discovery Agent is checking approved educational video sources…</div>';
  const queries=TOPICS;
  try{
   const results=await Promise.all(queries.map(async t=>{
    const data=await BW.api('/api/content/search?q='+encodeURIComponent(t[1]+' lecture tutorial course engineering')+'&src=all',{timeout:60000});
    return Object.values(data.results||{}).flat().map(x=>({...x,_topic:t[0]}));
   }));
   const merged=results.flat(),unique=[],seen=new Set();
   merged.forEach(x=>{const id=ytId(x);if(id&&!seen.has(id)){seen.add(id);unique.push({...x,id,score:scoreVideo(x,x._topic),_cachedAt:Date.now()});}});
   unique.sort((a,b)=>scoreVideo(b,b._topic)-scoreVideo(a,a._topic));
   try{localStorage.setItem(key,JSON.stringify(unique.slice(0,36)))}catch(_){}
   renderVideoRows(unique,box,'barAngel engineering learning');
  }catch(_){
   box.innerHTML='<div class="ba-media-empty">The Discovery Agent could not reach the approved video search service. Your saved resources and course library remain available; use Refresh when connected.</div>';
  }
 }
 function showTab(section,tab){
  const panel=$('#ba-media-panel',section);if(!panel)return;
  section.querySelectorAll('[data-ba-media-tab]').forEach(b=>b.classList.toggle('on',b.dataset.baMediaTab===tab));
  if(tab==='videos'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL STUDY-FIRST MEDIA</span><h3>Ready-to-play lessons by subject, course and skill</h3><p>Choose a subject or practical skill to load matching video lessons, animated explainers, complete courses and project demonstrations from connected learning sources. Results open in the built-in player when the publisher permits embedding.</p></div><button class="btn gold sm" data-ba-media-refresh>Refresh recommendations</button></div><div class="ba-media-pathway-grid">'+SUBJECT_PATHS.map(x=>'<button type="button" class="ba-media-pathway" data-ba-media-topic="'+esc(x[1])+'"><b>'+esc(x[0])+'</b><small>Find lessons, animations & practical videos</small></button>').join('')+'</div><div class="ba-media-card-grid ba-media-study-sources"><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · UNIVERSITY LECTURES</div><h3>MIT OpenCourseWare</h3><p>University lecture videos, notes, assignments and exams. A strong first choice for focused study without a social-video feed.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://ocw.mit.edu/" data-ba-media-title="MIT OpenCourseWare">Open courses</button><a class="btn sm" href="https://www.youtube.com/@mitocw" target="_blank" rel="noopener noreferrer">Video channel ↗</a></div></article><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · ENGINEERING COURSES</div><h3>NPTEL / IIT courses</h3><p>Structured engineering courses with lectures and learning materials. Use the course site as the first stop.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://nptel.ac.in/courses" data-ba-media-title="NPTEL Courses">Open courses</button></div></article><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · OPEN UNIVERSITY</div><h3>OpenLearn</h3><p>Free Open University learning materials across engineering, science, mathematics and technology.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://www.open.edu/openlearn/science-maths-technology" data-ba-media-title="OpenLearn Science Maths and Technology">Open courses</button></div></article></div><div class="ba-media-card-grid" id="ba-media-recommendations"><div class="ba-media-empty">Preparing approved video recommendations…</div></div><form class="ba-media-search" id="ba-media-video-form"><input id="ba-media-video-query" type="search" placeholder="Search: fluid mechanics, engine cooling, CAD, Python…" required><button class="btn gold">Find video lessons</button></form><div class="ba-media-card-grid" id="ba-media-video-results"></div><p class="ba-media-note">Ad limitation: Wonder adds no ads to these cards or its own player interface. YouTube and other external publishers control adverts inside their players; Wonder cannot reliably remove or block those. Use the university course links above when you want to avoid ad-supported video platforms.</p>';
   $('#ba-media-video-form',panel).onsubmit=e=>{e.preventDefault();searchVideos($('#ba-media-video-query',panel).value.trim(),panel)};
   discoverRecommendations(section);return;
  }

  if(tab==='projects'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">FROM CONCEPT TO WORKING SYSTEM</span><h3>Guided engineering project pathways</h3><p>Each pathway connects theory, design, CAD, calculations, simulation, project evidence and supervised workshop milestones. Physical fabrication and testing belong in qualified, properly equipped learning environments.</p></div></div><div class="ba-media-card-grid" id="ba-media-project-courses"><div class="ba-media-empty">Loading guided project pathways…</div></div>';
   BW.data('barangel_project_courses',[]).then(rows=>{const box=$('#ba-media-project-courses',panel);if(!box)return;box.innerHTML=(Array.isArray(rows)?rows:[]).map(x=>'<article class="ba-media-card"><div class="ba-media-resource-type">'+esc(x.level||'Guided project')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary||'')+'</p><div class="ba-media-resource-meta">'+esc((x.stages||[]).length)+' learning stages · '+esc(x.domains||'Engineering')+'</div><details><summary>View project stages</summary><ol>'+((x.stages||[]).map(s=>'<li><b>'+esc(s.title)+'</b><p>'+esc(s.outcome||'')+'</p><span>'+esc(s.mode||'Study')+'</span></li>').join(''))+'</ol></details><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-project-search="'+esc(x.search_query||x.title)+'">Find practical media</button></div></article>').join('')||'<div class="ba-media-empty">Project pathways are not available yet.</div>';}).catch(()=>{$('#ba-media-project-courses',panel).innerHTML='<div class="ba-media-empty">Project pathways could not load while offline. Reconnect and retry.</div>'});return;
  }
  if(tab==='learning'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL OPEN KNOWLEDGE ARCHIVE</span><h3>Engineering leads. Every field of knowledge is welcome.</h3><p>Explore free courses, textbooks, craft archives, AI labs, historical technologies, Bible-world studies and independent research. Compare explanations, inspect original sources and test claims rather than accepting a headline.</p></div></div><div class="ba-media-filter-row" id="ba-media-discipline-filters"><button class="btn gold sm" data-ba-media-discipline="all">All subjects</button><button class="btn sm" data-ba-media-discipline="Engineering & Craft">Engineering & craft</button><button class="btn sm" data-ba-media-discipline="STEM foundations">STEM foundations</button><button class="btn sm" data-ba-media-discipline="AI & Computing">AI & computing</button><button class="btn sm" data-ba-media-discipline="Life & Earth Sciences">Life & earth</button><button class="btn sm" data-ba-media-discipline="African & Craft Knowledge">African & craft knowledge</button><button class="btn sm" data-ba-media-discipline="Bible & Engineering">Bible & engineering</button><button class="btn sm" data-ba-media-discipline="Independent Research & Claims">Independent research</button></div><div class="ba-media-card-grid" id="ba-media-learning-resources"><div class="ba-media-empty">Loading expanded learning catalogue…</div></div>';
   BW.data('learning_resources',[]).then(rows=>{const box=$('#ba-media-learning-resources',panel);if(!box)return;const all=Array.isArray(rows)?rows:[];const render=discipline=>{box.innerHTML=resourceCards(discipline==='all'?all:all.filter(x=>x.discipline===discipline));};render('all');const filters=$('#ba-media-discipline-filters',panel);filters?.addEventListener('click',e=>{const b=e.target.closest('[data-ba-media-discipline]');if(!b)return;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('gold',x===b));render(b.dataset.baMediaDiscipline);});}).catch(()=>{$('#ba-media-learning-resources').innerHTML='<div class="ba-media-empty">The bundled learning catalogue could not be loaded. Reconnect and refresh the app.</div>'});return;
  }
  if(tab==='images'){panel.innerHTML='<form class="ba-media-search" id="ba-media-image-form"><input id="ba-media-image-query" type="search" placeholder="Search open images: turbines, engines, African architecture, diagrams…" required><button class="btn gold">Find images</button></form><div class="ba-media-card-grid" id="ba-media-image-results"></div><p class="ba-media-note">Image results are from Wikimedia Commons. Open each item to inspect its source and licence before reuse.</p>';$('#ba-media-image-form',panel).onsubmit=e=>{e.preventDefault();searchImages($('#ba-media-image-query',panel).value.trim(),panel)};return}
  if(tab==='channels'){
   panel.innerHTML='<div class="ba-media-card-grid" id="ba-media-channel-results"><div class="ba-media-empty">Loading approved channels…</div></div>';
   const loadChannels=async()=>{let rows=await BW.data('barangel_channels',[]);if(!Array.isArray(rows)||!rows.length){try{const response=await fetch('data/barangel_channels.json?media='+Date.now(),{cache:'no-store'});if(response.ok)rows=await response.json();}catch(_){rows=[];}}return Array.isArray(rows)?rows:[];};
   loadChannels().then(rows=>{const list=rows.filter(x=>x&&x.approved===true&&safe(x.url));const box=$('#ba-media-channel-results',panel);if(!box)return;box.innerHTML=list.map(x=>{const id=ytId(x);return '<article class="ba-media-card">'+(id?'<img class="ba-media-thumb" loading="lazy" src="https://img.youtube.com/vi/'+esc(id)+'/mqdefault.jpg" alt="">':'')+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.description||'')+'</p><div class="ba-media-card-actions">'+(x.embed_url?'<button class="btn gold sm" data-ba-media-play-url="'+esc(x.embed_url)+'" data-ba-media-title="'+esc(x.title)+'">Play</button>':'<button class="btn gold sm" data-ba-media-open-site="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Open inside Wonder</button>')+'<button class="btn sm" data-ba-media-open-browser="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Wonder Browser</button><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc(x.category||'Channel')+'">Save</button></div></article>'}).join('')||'<div class="ba-media-empty">The catalogue is temporarily unavailable. Open the learning video library or try again online.</div>'}).catch(()=>{$('#ba-media-channel-results',panel).innerHTML='<div class="ba-media-empty">Channel catalogue could not load. Try again when the connection is available.</div>'});return;
  }
  renderSaved(section);panel.innerHTML='<h3>Saved videos, images and courses</h3><div class="ba-media-saved" id="ba-media-saved"></div>';renderSaved(section);
 }
 async function searchVideos(q,panel){
  const box=$('#ba-media-video-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching approved video lessons…</div>';
  try{
   const data=await BW.api('/api/content/search?q='+encodeURIComponent(q+' hands-on practical project build animation documentary course')+'&src=all',{timeout:90000});
   const rows=Object.values(data.results||{}).flat();
   renderVideoRows(rows,box,q);
  }catch(err){box.innerHTML='<div class="ba-media-empty">The approved video search service is unavailable. Your curated learning resources remain available; try again when connected.</div>'}
 }
 async function searchImages(q,panel){
  const box=$('#ba-media-image-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching Wikimedia Commons…</div>';
  try{const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit=18&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=720&format=json&origin=*';const res=await fetch(url,{headers:{Accept:'application/json'}});if(!res.ok)throw new Error('Image search unavailable');const data=await res.json();const rows=Object.values(data.query?.pages||{}).filter(x=>x.imageinfo?.[0]?.thumburl).slice(0,18);box.innerHTML=rows.length?rows.map(x=>{const info=x.imageinfo[0],src=info.thumburl,original=info.descriptionurl||info.url;return '<article class="ba-media-card"><img class="ba-media-thumb" loading="lazy" src="'+esc(src)+'" alt="'+esc(x.title)+'"><h3>'+esc(x.title.replace(/^File:/,''))+'</h3><p>Wikimedia Commons · check the original licence and attribution.</p><div class="ba-media-card-actions"><a class="btn gold sm" href="'+esc(original)+'" target="_blank" rel="noopener noreferrer">View source & licence ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(original)+'" data-ba-media-title="'+esc(x.title.replace(/^File:/,''))+'" data-ba-media-topic="Wikimedia Commons image">Save reference</button></div></article>'}).join(''):'<div class="ba-media-empty">No image results found. Try another phrase.</div>'}catch(e){box.innerHTML='<div class="ba-media-empty">Online image search could not connect. You can still browse Wikimedia Commons directly: <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">open Commons ↗</a></div>'}
 }
 function onClick(e){
  const tab=e.target.closest('[data-ba-media-tab]');if(tab){showTab(tab.closest('.ba-media-network'),tab.dataset.baMediaTab);return}
  const topic=e.target.closest('[data-ba-media-topic]');if(topic){const panel=topic.closest('#ba-media-panel');const input=$('#ba-media-video-query',panel);if(input)input.value=topic.dataset.baMediaTopic;searchVideos(topic.dataset.baMediaTopic,panel);$('#ba-media-video-results',panel)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  const projectSearch=e.target.closest('[data-ba-media-project-search]');if(projectSearch){openTopic(projectSearch.dataset.baMediaProjectSearch);return}
  const refresh=e.target.closest('[data-ba-media-refresh]');if(refresh){discoverRecommendations(refresh.closest('.ba-media-network'),true);return}
  const play=e.target.closest('[data-ba-media-play]');if(play){playInline(play.dataset.baMediaPlay,play.dataset.baMediaTitle,play.closest('#ba-media-panel'),play.dataset.baMediaTopic);return}
  const playlist=e.target.closest('[data-ba-media-play-url]');if(playlist){const panel=playlist.closest('#ba-media-panel');panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">BARANGEL CHANNEL PLAYER</span><h3>'+esc(playlist.dataset.baMediaTitle)+'</h3></div><button class="btn sm" data-ba-media-tab="channels">← Back to channels</button></div><iframe class="ba-media-frame" src="'+esc(playlist.dataset.baMediaPlayUrl)+'" title="'+esc(playlist.dataset.baMediaTitle)+'" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><p class="ba-media-note">If this broadcaster blocks embedded playback, open it in Wonder Browser or its official website.</p>';return}
  const site=e.target.closest('[data-ba-media-open-site]');if(site){openEmbeddedSite(site.closest('#ba-media-panel'),site.dataset.baMediaOpenSite,site.dataset.baMediaTitle,site.closest('#ba-media-channel-results')?'channels':'learning');return}
  const browser=e.target.closest('[data-ba-media-open-browser]');if(browser){if(BW.browser)BW.browser.open(browser.dataset.baMediaOpenBrowser,browser.dataset.baMediaTitle);else openEmbeddedSite(browser.closest('#ba-media-panel'),browser.dataset.baMediaOpenBrowser,browser.dataset.baMediaTitle);return}
  const sv=e.target.closest('[data-ba-media-save-video]');if(sv){add({kind:'video',title:sv.dataset.baMediaTitle,topic:sv.dataset.baMediaTopic,videoId:sv.dataset.baMediaSaveVideo,url:'https://www.youtube.com/watch?v='+sv.dataset.baMediaSaveVideo});return}
  const tutor=e.target.closest('[data-ba-media-tutor]');if(tutor){BW.ask('Help me study this online video lesson. First try to obtain or verify a transcript using available connected research tools. Never pretend to have watched it if you cannot access the transcript. If a transcript is available, explain the lesson in order, identify important terms and equations, and make questions. If not, state that clearly and build only a metadata-based study guide. Topic: '+tutor.dataset.baMediaTopic+'\nTitle: '+tutor.dataset.baMediaTitle+'\nURL: https://www.youtube.com/watch?v='+tutor.dataset.baMediaTutor,{mode:'study',agent:{id:'ba-media-tutor',name:'barAngel Media Study Tutor'}});return}
  const save=e.target.closest('[data-ba-media-save-url]');if(save){add({kind:'resource',title:save.dataset.baMediaTitle,url:save.dataset.baMediaSaveUrl,topic:save.dataset.baMediaTopic});return}
  const remove=e.target.closest('[data-ba-media-remove]');if(remove){const rows=saved();rows.splice(+remove.dataset.baMediaRemove,1);persist(rows);renderSaved(remove.closest('.ba-media-network'));return}
  const savedPlay=e.target.closest('[data-ba-media-saved-play]');if(savedPlay){const item=saved()[+savedPlay.dataset.baMediaSavedPlay];if(item&&item.videoId)playInline(item.videoId,item.title,savedPlay.closest('#ba-media-panel'),item.topic)}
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
