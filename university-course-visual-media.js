/* barAngel course visual identity + organised practical media workspace. */
(function(){
 'use strict';
 const BW=window.BW;
 const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const safe=u=>{try{const x=new URL(String(u||''));return x.protocol==='https:'?x.href:'';}catch(_){return'';}};
 const visualCacheKey='barangel_course_visual_cache_v1';
 function visualImage(query){
  const key=String(query||'').toLowerCase();
  let cache={};try{cache=JSON.parse(localStorage.getItem(visualCacheKey)||'{}')}catch(_){}
  const remember=v=>{if(!v||!v.url)return null;cache[key]=v;try{localStorage.setItem(visualCacheKey,JSON.stringify(cache))}catch(_){}return v;};
  const commons=()=>fetch('https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(query)+'&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=960&format=json&origin=*',{headers:{Accept:'application/json'}})
   .then(r=>{if(!r.ok)throw new Error('Commons image search unavailable');return r.json()})
   .then(d=>{const p=Object.values(d.query?.pages||{}).find(x=>x.imageinfo?.[0]?.thumburl);if(!p)return null;const i=p.imageinfo[0],m=i.extmetadata||{};return remember({url:safe(i.thumburl),source:safe(i.descriptionurl||i.url),creator:String(m.Artist?.value||m.Credit?.value||'').replace(/<[^>]*>/g,'').slice(0,140),license:String(m.LicenseShortName?.value||m.UsageTerms?.value||'Check licence').replace(/<[^>]*>/g,'').slice(0,90),licenseUrl:safe(m.LicenseUrl?.value||''),provider:'Wikimedia Commons'});});
  const openverse=()=>fetch('https://api.openverse.org/v1/images/?q='+encodeURIComponent(query)+'&page_size=8&mature=false',{headers:{Accept:'application/json'}})
   .then(r=>{if(!r.ok)throw new Error('Openverse image search unavailable');return r.json()})
   .then(d=>{const x=(d.results||[]).find(z=>safe(z.thumbnail||z.url)&&safe(z.foreign_landing_url));if(!x)return null;return remember({url:safe(x.thumbnail||x.url),source:safe(x.foreign_landing_url),creator:String(x.creator||'').slice(0,140),license:String(x.license||'Check licence').toUpperCase()+(x.license_version?' '+x.license_version:''),licenseUrl:safe(x.license_url||''),provider:'Openverse',attribution:String(x.attribution||'').replace(/<[^>]*>/g,'').slice(0,220)});});
  const remote=()=>commons().then(v=>v||openverse()).catch(()=>openverse().catch(()=>null));
  const curated=window.WONDER_MEDIA_EXPERIENCE&&typeof window.WONDER_MEDIA_EXPERIENCE.findImage==='function'
   ?()=>Promise.resolve(window.WONDER_MEDIA_EXPERIENCE.findImage(query)).catch(()=>null):()=>Promise.resolve(null);
  const vault=window.BAImageVault&&typeof window.BAImageVault.find==='function'
   ?()=>Promise.resolve(window.BAImageVault.find(query)).catch(()=>null):()=>Promise.resolve(null);
  return vault().then(v=>v||((cache[key]&&safe(cache[key].url))?cache[key]:null)||curated()).then(v=>v||remote());
 }
 function generatedCourseArt(title){
  const t=String(title||'').toLowerCase();
  if(/weld|fabricat|forge|metalwork/.test(t))return 'assets/practical/weld.svg';
  if(/gearbox|transmission|gear train|gear ratio|differential|clutch|driveshaft|power transmission/.test(t))return 'assets/practical/gears.svg';
  if(/engine|automotive|piston|combustion|vehicle/.test(t))return 'assets/practical/engine.svg';
  if(/gear|mechanism/.test(t))return 'assets/practical/gears.svg';
  if(/fluid|pump|hydraulic|water/.test(t))return 'assets/practical/pump.svg';
  if(/solar|battery|energy|generator|electrical/.test(t))return 'assets/practical/solar.svg';
  if(/artificial intelligence|machine learning|python|computer|robot/.test(t))return 'assets/practical/ai.svg';
  if(/shamayim|mobility|multipurpose machine/.test(t))return 'assets/practical/shamayim.svg';
  if(/carpentry|wood|joinery/.test(t))return 'assets/practical/wood.svg';
  if(/agri|farm|tractor|irrigation/.test(t))return 'assets/practical/agri.svg';
  if(/foundry|casting/.test(t))return 'assets/practical/foundry.svg';
  if(/masonry|civil|construction/.test(t))return 'assets/practical/masonry.svg';
  if(/ceramic|pottery/.test(t))return 'assets/practical/ceramics.svg';
  return '';
 }
 function imageQuery(title){
  const t=String(title||'').toLowerCase();
  if(/weld|fabricat|forge|metal/.test(t))return 'welding metal fabrication workshop welder';
  if(/gearbox|transmission|gear train|gear ratio|differential|clutch|driveshaft|power transmission/.test(t))return 'automotive drivetrain gearbox differential cutaway';
  if(/four.stroke|piston|combustion|engine cycle/.test(t))return 'four stroke engine piston cylinder valve cutaway diagram';
  if(/engine|automotive|vehicle/.test(t))return 'automotive engine teardown workshop engine components';
  if(/fluid|pump|hydraulic|turbine/.test(t))return 'hydraulic pump fluid machinery';
  if(/solar|battery|energy|generator|electrical/.test(t))return 'solar energy electrical installation';
  if(/ai|artificial intelligence|machine learning|python|computer|robot/.test(t))return 'robotics computer engineering laboratory';
  if(/carpentry|wood|joinery/.test(t))return 'carpentry woodworking workshop';
  if(/agri|farm|tractor|irrigation/.test(t))return 'agricultural machinery irrigation';
  if(/foundry|casting/.test(t))return 'foundry metal casting workshop';
  return String(title||'engineering practical workshop')+' engineering practical workshop';
 }
 const PALETTES={Engineer:['#f4c95d','#4c2b76'],Technologist:['#f0b84b','#174c69'],Technician:['#e8b95b','#315c49'],Civil:['#e2b35b','#48546c'],Electrical:['#ffe06a','#183e78'],Chemical:['#b8d9f2','#4c2b76'],Computer:['#9ed7e8','#273c78'],ArtificialIntelligence:['#b9a4ff','#29204e'],Mechatronics:['#f0c76b','#176b72'],Science:['#c4a8ff','#284b76'],Mathematics:['#f4d77a','#4d397c'],Agriculture:['#c7d989','#285c43'],BuiltEnvironment:['#f0c47a','#6a4531'],Research:['#d8c5ff','#34466e'],Industrial:['#e0a35a','#26394d'],Energy:['#f3ca65','#234c6b'],Craft:['#d99c65','#593b2d'],AfricanTechnology:['#d9b76e','#28513f'],BibleStudies:['#e7d19a','#3d315a'],Nations:['#d4b56e','#243d56']};
 const MOTIFS=[
  ['⚙','◉','╱','⌁'],['⌘','⌬','⌁','◈'],['⛭','⚒','▥','⌁'],['⌂','▤','╱','▦'],['ϟ','⌁','◉','╱'],['⚗','◉','⌁','◇'],['⌘','▦','⌁','◈'],['⚙','⌁','◉','⟲'],['⚛','◉','⌁','◇'],['∑','π','△','∞'],['❧','⌁','◉','◇'],['⌂','▦','╱','◇'],['⌬','◉','∞','⌁'],['⚙','▥','⌁','⛭'],['☼','ϟ','◉','⌁'],['⚒','⌂','◇','⌁'],['◈','⚙','❧','⌁'],['✧','▤','◉','⌂'],['◈','⌂','◎','⌁']
 ];
 function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
 function cover(title,track){
  const h=hash(track+'|'+title),p=PALETTES[track]||PALETTES.Engineer,m=MOTIFS[Object.keys(PALETTES).indexOf(track)]||MOTIFS[0],n=h%4,mark=m[n],short=title.length>44?title.slice(0,41)+'…':title;
  const lines=Array.from({length:8},(_,i)=>'<path d="M '+(30+i*43)+' 18 L '+(5+i*43)+' 158" stroke="'+p[0]+'" opacity=".11" stroke-width="1"/>').join('');
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 270"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#0a0b14"/><stop offset="1" stop-color="'+p[1]+'"/></linearGradient><radialGradient id="r"><stop stop-color="'+p[0]+'" stop-opacity=".36"/><stop offset="1" stop-color="'+p[0]+'" stop-opacity="0"/></radialGradient></defs><rect width="720" height="270" fill="url(#g)"/><circle cx="560" cy="120" r="190" fill="url(#r)"/>'+lines+'<g fill="none" stroke="'+p[0]+'" stroke-opacity=".58"><circle cx="565" cy="128" r="83" stroke-width="2"/><circle cx="565" cy="128" r="61" stroke-width="1" stroke-dasharray="5 8"/><path d="M565 34V222M471 128H659M498 61L632 195M632 61L498 195" stroke-width="1.4"/></g><g fill="'+p[0]+'" font-family="sans-serif" text-anchor="middle"><text x="565" y="158" font-size="82" font-weight="700">'+mark+'</text><text x="565" y="237" font-size="12" letter-spacing="4">BARANGEL • '+esc(track.toUpperCase())+'</text></g><g fill="#f8edcf" font-family="Arial,sans-serif"><text x="34" y="52" font-size="12" letter-spacing="4" fill="'+p[0]+'">VIRTUAL UNIVERSITY / COURSE</text><text x="34" y="116" font-size="29" font-weight="700">'+esc(short)+'</text><text x="34" y="151" font-size="13" fill="#c6bfd0">LEARN · BUILD · TEST · CREATE</text><path d="M34 177H310" stroke="'+p[0]+'" stroke-width="2" opacity=".7"/><text x="34" y="207" font-size="11" letter-spacing="2" fill="#d8c994">AFRO-TECH KNOWLEDGE SYSTEM</text></g></svg>';
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
 }
 const LIBS={
  'Study files':[
   ['OpenStax textbooks','https://openstax.org/subjects'],['MIT course notes & assignments','https://ocw.mit.edu/'],['Engineering LibreTexts','https://eng.libretexts.org/'],['African Virtual University OER','https://oer.avu.org/'],['Internet Archive books','https://archive.org/details/texts']
  ],
  'Simulations':[
   ['PhET interactive simulations','https://phet.colorado.edu/'],['GeoGebra','https://www.geogebra.org/'],['Falstad circuit simulator','https://falstad.com/circuit/'],['Tinkercad Circuits & 3D','https://www.tinkercad.com/'],['Wokwi electronics simulator','https://wokwi.com/'],['NASA Eyes','https://eyes.nasa.gov/'],['OpenModelica','https://openmodelica.org/']
  ],
  'Hands-on':[
   ['Open Source Ecology machine builds','https://www.opensourceecology.org/'],['Practical Action knowledge centre','https://practicalaction.org/knowledge-centre/'],['Hackaday build projects','https://hackaday.com/'],['Instructables engineering projects','https://www.instructables.com/'],['GitHub course projects','https://github.com/search?q=engineering+projects&type=repositories'],['GrabCAD engineering models','https://grabcad.com/library'],['Onshape learning centre','https://learn.onshape.com/']
  ]
 };
 function libraryCards(category,query){
  const q=encodeURIComponent(query);
  const items=(LIBS[category]||[]).map(x=>'<a class="ba-cm-resource" href="'+x[1]+'" target="_blank" rel="noopener noreferrer"><span class="ba-cm-resource-art" data-cm-art="'+esc(x[0]+' '+query)+'"></span><b>'+esc(x[0])+'</b><span>Open resource ↗</span></a>');
  if(category==='Videos')items.push(...[['YouTube practical videos','https://www.youtube.com/results?search_query='+q],['PeerTube videos','https://peertube.tv/search?search='+q],['Internet Archive films','https://archive.org/search?query='+q],['Vimeo videos','https://vimeo.com/search?q='+q],['Dailymotion videos','https://www.dailymotion.com/search/'+q+'/videos'],['TikTok public search','https://www.tiktok.com/search?q='+q],['Instagram public search','https://www.instagram.com/explore/search/keyword/?q='+q]].map(x=>'<a class="ba-cm-resource" href="'+x[1]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><span>Open platform ↗</span></a>'));
  if(category==='Images')items.push(...[['Wikimedia Commons images','https://commons.wikimedia.org/w/index.php?search='+q+'&title=Special:MediaSearch&type=image'],['NASA image library','https://images.nasa.gov/search?q='+q],['Openverse openly licensed media','https://openverse.org/search/image?q='+q]].map(x=>'<a class="ba-cm-resource" href="'+x[1]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><span>Explore images ↗</span></a>'));
  if(category==='Research')items.push(...[['OpenAlex papers','https://openalex.org/'],['arXiv papers','https://arxiv.org/search/?query='+q+'&searchtype=all'],['DOAJ open journals','https://doaj.org/search/articles/'+q],['Crossref publications','https://search.crossref.org/?q='+q]].map(x=>'<a class="ba-cm-resource" href="'+x[1]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><span>Find research ↗</span></a>'));
  return '<div class="ba-cm-grid">'+items.join('')+'</div>';
 }
 function hydrateVisualPlaceholders(root){
  if(!root)return;
  root.querySelectorAll('[data-cm-art]').forEach(el=>{
   if(el.dataset.cmArtLoaded)return;el.dataset.cmArtLoaded='1';
   visualImage(imageQuery(el.dataset.cmArt)).then(v=>{
    if(!v||!el.isConnected)return;
    if(el.tagName==='IMG'){el.src=v.url;el.alt=el.dataset.cmArt+' visual';}
    else{const img=document.createElement('img');img.loading='lazy';img.src=v.url;img.alt=el.dataset.cmArt+' visual';img.title=[v.license,v.source].filter(Boolean).join(' · ');el.replaceChildren(img);}
   });
  });
 }
 function initCourseVisuals(){
  const root=document.querySelector('#v-university'),list=root&&root.querySelector('#u-list');if(!list)return;
  list.querySelectorAll('.ba-lesson-card').forEach(card=>{
   const title=card.querySelector('.mi b')?.textContent?.replace(/^\\d+\\.\\s*/,'').trim();if(!title)return;
   const track=root.dataset.track||'Engineer',image=card.querySelector('.ba-lesson-image');
   if(image){
    image.style.backgroundImage='url("'+(generatedCourseArt(title)||cover(title,track))+'")';image.classList.add('ba-course-art');image.setAttribute('role','img');image.setAttribute('aria-label',title+' course visual');
    if(!image.dataset.baOnlineArt){image.dataset.baOnlineArt='1';visualImage(imageQuery(title)).then(v=>{if(v&&image.isConnected){image.style.backgroundImage='linear-gradient(90deg,rgba(5,8,15,.28),rgba(5,8,15,.06)),url("'+v.url.replace(/"/g,'%22')+'")';image.dataset.imageSource=v.source||'';image.dataset.imageLicense=v.license||'';image.title=[v.creator,v.license,v.provider].filter(Boolean).join(' · ');let credit=image.querySelector('.ba-course-image-credit');if(!credit){credit=document.createElement('a');credit.className='ba-course-image-credit';credit.target='_blank';credit.rel='noopener noreferrer';image.appendChild(credit);}credit.href=v.source||'#';credit.textContent=[v.creator,v.provider,v.license].filter(Boolean).join(' · ')||'Image source · View rights';credit.setAttribute('aria-label','Image credit and licence details for '+title);}if(v&&v.review_note&&image.isConnected){let review=image.querySelector('.ba-course-image-review');if(!review){review=document.createElement('span');review.className='ba-course-image-review';image.appendChild(review);}review.textContent=v.review_note;}});}
   }
  });
 }
 function renderItems(items,category,slot){
  const selected=(items||[]).filter(x=>{
   const kind=String(x.kind||'').toLowerCase(),src=String(x.source||'').toLowerCase(),url=String(x.url||'').toLowerCase();
   if(category==='Videos')return kind==='video'||kind==='movies'||/video|youtube|peertube|vimeo|dailymotion|instagram|tiktok/.test(src)||/youtube|youtu\.be|peertube|vimeo|dailymotion|tiktok|instagram/.test(url);
   if(category==='Images')return kind==='image'||src==='images';
   if(category==='Study files')return /research|course|resource|web/.test(kind)||/openalex|arxiv|crossref|doaj|openstax|libretexts|mit\.edu|oercommons/.test(url);
   if(category==='Simulations')return /simulation|simulator|interactive/.test((x.title||'')+' '+(x.snippet||''));
   if(category==='Hands-on')return /project|build|fabricat|workshop|practical|prototype|maker/.test((x.title||'')+' '+(x.snippet||''));
   return /research/.test(kind);
  });
  if(!selected.length){slot.innerHTML='<div class="ba-cm-empty">No indexed '+esc(category.toLowerCase())+' were returned for this query yet. Use the curated study servers below or broaden the search.</div>'+libraryCards(category,slot.dataset.query||'engineering');return;}
  slot.innerHTML='<div class="ba-cm-grid">'+selected.slice(0,30).map((x,i)=>{
   const url=safe(x.url),thumb=safe(x.thumb||x.thumbnail||x.image_url),embed=safe(x.embed_url);
   const canEmbed=!!(BW.universalPlayer&&typeof BW.universalPlayer.embedFor==='function'&&BW.universalPlayer.embedFor(x))||(embed&&(/^https:\/\/(www\.)?(youtube-nocookie\.com|archive\.org|peertube\.tv|tube\.tchncs\.de|diode\.zone)\//.test(embed)||/^https:\/\/player\.vimeo\.com\/video\/\d+/.test(embed)||/^https:\/\/www\.dailymotion\.com\/embed\/video\/[A-Za-z0-9]+/.test(embed)));
   const mediaKind=String(x.kind||'').toLowerCase();
   const video=mediaKind==='video'||mediaKind==='movies';
   return '<article class="ba-cm-item"'+(video?' data-wme-video-poster="1"':'')+'>'+(thumb?'<img loading="lazy" src="'+thumb+'" alt="">':'<div class="ba-cm-symbol" data-cm-art="'+esc(x.title||slot.dataset.query||category)+'">'+(video?'▶':category==='Images'?'▧':'✧')+'</div>')+'<div class="ba-cm-item-copy"><small>'+esc(x.source||'Study resource')+(x.owner_approved?' · APPROVED':'')+'</small><b>'+esc(x.title||'Learning resource')+'</b><p>'+esc(x.snippet||'')+'</p><div class="ba-cm-actions">'+(canEmbed?'<button type="button" data-cm-play="'+i+'">Play here</button>':'')+(url?'<button type="button" data-cm-browser="'+esc(url)+'" data-cm-title="'+esc(x.title||'Course video')+'">Open in Wonder Browser</button><a href="'+url+'" target="_blank" rel="noopener noreferrer">Publisher source ↗</a>':'')+'</div>'+(canEmbed?'<div class="ba-cm-play-slot" data-cm-slot="'+i+'"></div>':'')+'</div></article>';
  }).join('')+'</div>';
  slot._cmItems=selected;
  slot.addEventListener('click',function(e){const browser=e.target.closest('[data-cm-browser]');if(browser){if(BW.browser&&BW.browser.open)BW.browser.open(browser.dataset.cmBrowser,browser.dataset.cmTitle||'Course video');return;}const b=e.target.closest('[data-cm-play]');if(!b)return;const item=slot._cmItems[+b.dataset.cmPlay];if(!item)return;if(BW.universalPlayer&&BW.universalPlayer.open){BW.universalPlayer.open(item);b.textContent='Player opened';return;}const target=slot.querySelector('[data-cm-slot="'+b.dataset.cmPlay+'"]');if(!target)return;const u=safe(item.embed_url);if(!u)return;target.innerHTML='<iframe title="'+esc(item.title||'Study video')+'" src="'+u+'" loading="lazy" allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';b.textContent='Playing';},{once:false});
 }
 function setupWorkspace(panel){
  if(!panel||panel.dataset.courseMediaReady)return;panel.dataset.courseMediaReady='1';
  const hero=panel.querySelector('.ba-cw-hero'),title=hero?.querySelector('h2')?.textContent||'Engineering course',trackLabel=hero?.querySelector('.badge')?.textContent?.split('·').pop()?.trim()||'Engineer',track=Object.keys(PALETTES).find(k=>k.toUpperCase()===trackLabel.toUpperCase())||'Engineer';
  if(hero&&!panel.querySelector('[data-cm-course-cover]')){const img=generatedCourseArt(title)||cover(title,track);hero.style.backgroundImage='linear-gradient(0deg,#08090de0,transparent 78%),url("'+img+'")';hero.dataset.courseCover='barangel-generated-library';visualImage(imageQuery(title)).then(v=>{if(v&&hero.isConnected){hero.style.backgroundImage='linear-gradient(0deg,#08090de0,transparent 78%),url("'+v.url.replace(/"/g,'%22')+'")';hero.dataset.imageSource=v.source||'';hero.dataset.imageLicense=v.license||'';}});}
  const section=document.createElement('section');section.className='ba-cw-section ba-course-media-library';section.innerHTML='<span class="badge">COURSE MEDIA & PRACTICAL LEARNING</span><h3>Course learning studio</h3><p>One workspace for video lessons, visual references, study files, interactive simulations, practical builds and research. Search across the federated resource network; original publishers retain control of their media.</p><form class="ba-cm-search"><input type="search" name="q" value="'+esc(title+' '+track+' practical tutorial demonstration')+'" placeholder="Search this course across study servers…" required><button class="btn gold">Find course resources</button></form><div class="ba-cm-tabs">'+['Overview','Videos','Images','Study files','Simulations','Hands-on','Research'].map((x,i)=>'<button type="button" data-cm-tab="'+x+'" class="'+(i===0?'on':'')+'">'+x+'</button>').join('')+'</div><div class="ba-cm-status" aria-live="polite">Choose a collection or search the web to populate this course library.</div><div class="ba-cm-results">'+libraryCards('Videos',title+' '+track)+'</div>';
  if(hero)hero.insertAdjacentElement('afterend',section);else panel.prepend(section);
  hydrateVisualPlaceholders(section);
  const tabs=section.querySelector('.ba-cm-tabs'),results=section.querySelector('.ba-cm-results'),status=section.querySelector('.ba-cm-status'),form=section.querySelector('.ba-cm-search'),input=form.querySelector('input');
  let allItems=[];
  const cacheKey='ba_course_media_cache_v1:'+encodeURIComponent(title+'|'+track);
  try{const cached=JSON.parse(localStorage.getItem(cacheKey)||'[]');if(Array.isArray(cached))allItems=cached.filter(x=>x&&safe(x.url)).slice(0,120);}catch(_){}
  function setTab(name){tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.cmTab===name));if(name==='Overview'){results.innerHTML='<div class="ba-cm-overview">'+['Videos','Images','Study files','Simulations','Hands-on','Research'].map(k=>'<button type="button" data-cm-tab="'+k+'"><b>'+esc(k)+'</b><span>Explore '+esc(k.toLowerCase())+' for this course ↗</span></button>').join('')+'</div>';return;}renderItems(allItems,name,results);if(!allItems.length){results.innerHTML=libraryCards(name,input.value||title);hydrateVisualPlaceholders(results);}}
  tabs.addEventListener('click',e=>{const b=e.target.closest('[data-cm-tab]');if(b)setTab(b.dataset.cmTab);});
  results.addEventListener('click',e=>{const b=e.target.closest('[data-cm-tab]');if(b)setTab(b.dataset.cmTab);});
  form.addEventListener('submit',async e=>{e.preventDefault();const q=input.value.trim();if(q.length<2)return;status.textContent='Wonder Resource Scout is searching open courses, videos, images, research, GitHub projects and study servers…';results.innerHTML='<div class="ba-cm-empty">Searching public resource indexes…</div>';try{const data=await window.BW.api('/api/search?q='+encodeURIComponent(q)+'&src=all',{timeout:90000});allItems=Array.isArray(data.ranked_results)?data.ranked_results:Object.values(data.results||{}).flat();allItems=allItems.filter(x=>safe(x.url));try{localStorage.setItem(cacheKey,JSON.stringify(allItems.slice(0,120)));}catch(_){}status.textContent='Found '+allItems.length+' indexed resources across '+Object.keys(data.results||{}).length+' source collections. Search errors: '+Object.keys(data.errors||{}).length+'. Open resources at their original publishers.';setTab('Videos');}catch(err){status.textContent='Search could not complete: '+(window.BW.explain?window.BW.explain(err):err.message);results.innerHTML=libraryCards('Videos',q);}});
  if(allItems.length){status.textContent='Loaded '+allItems.length+' cached course resources. Use Pull latest course data to refresh.';setTab('Videos');}
  else{setTab('Videos');form.requestSubmit();}
 }
 function watch(){
  initCourseVisuals();
  document.querySelectorAll('.ba-course-workspace').forEach(panel=>setupWorkspace(panel));
 }
 document.addEventListener('click',function(e){
  const pull=e.target.closest('[data-cw-action="pull"]');if(!pull)return;
  const panel=pull.closest('.ba-course-workspace');if(!panel)return;
  e.preventDefault();e.stopPropagation();e.stopImmediatePropagation();
  const form=panel.querySelector('.ba-cm-search');if(form)form.requestSubmit();
 },true);
 const obs=new MutationObserver(watch);
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{obs.observe(document.body,{childList:true,subtree:true});watch();},{once:true});else{obs.observe(document.body,{childList:true,subtree:true});watch();}
 const original=window.BW&&BW.views&&BW.views.university&&BW.views.university.show;
 if(original&&BW.views.university)BW.views.university.show=function(){original.apply(this,arguments);setTimeout(watch,0);};
 window.BAUniversityVisualMedia={cover,refresh:watch,findImage:visualImage};
})();