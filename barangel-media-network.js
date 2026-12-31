/* barAngel Media Network: dependable video/image discovery, saved references and course-to-media triggers. */
/* Release candidate: media-first playable lessons, populated reading shelves, and direct lab/game routes. */
(function(){
 'use strict';
 const BW=window.BW,$=BW&&BW.$,esc=BW&&BW.esc;
 if(!BW||!$)return;
 const STORE='ba_media_saved_v2';
 const TOPICS=[
  ['Mechanical engineering','mechanical engineering mechanisms machine design workshop practice'],
  ['Automotive & engines','automotive engine technology cooling lubrication power transmission gearbox'],
  ['Thermodynamics & fluid mechanics','thermodynamics fluid mechanics pumps turbines heat transfer'],
  ['Electrical & energy','electrical circuits motors generators batteries solar energy power systems'],
  ['CAD & manufacturing','AutoCAD FreeCAD engineering drawing CAD CAM machining manufacturing'],
  ['Welding & fabrication','welding fabrication workshop skills demonstrations metal joining safety training'],
  ['Robotics & mechatronics','robotics mechatronics sensors actuators control systems practical projects'],
  ['Python & AI','Python programming artificial intelligence machine learning robotics'],
  ['Mathematics & foundations','engineering mathematics algebra calculus statistics physics chemistry foundational science lessons'],
  ['Hands-on builds','hands on engineering workshop project build fabrication assembly testing'],
  ['Animated explainers','animated engineering explainer mechanism engine thermodynamics fluid simulation'],
  ['Complete build projects','engineering project from design to prototype CAD fabrication testing documentary'],
  ['African technology & knowledge','African engineering history indigenous technology agriculture water systems craft knowledge'],
  ['African civilizations & kingdoms','ancient African civilizations kingdoms Nubia Kush Aksum Mali Songhai Benin Great Zimbabwe Ghana Carthage Kongo Dahomey Swahili coast trade history archaeology'],
  ['African philosophy & thought','African philosophy Ubuntu Maat communal ethics Pan-African thinkers oral traditions African intellectual history'],
  ['African industrial design & aesthetics','African industrial design Ubuntu design philosophy sustainable product design craft aesthetics architecture'],
  ['African intellectual traditions & science','African mathematics astronomy medicine agriculture metallurgy architecture knowledge systems oral scholarship'],
  ['African history & primary sources','African history archaeology primary sources oral histories archives civilizations kingdoms trade technologies'],
  ['Philosophy of technology & invention','philosophy of technology ethics design human-centred innovation African technology futures'],
  ['Research papers & open libraries','open access engineering research papers scholarly articles African journals digital libraries'],
  ['African crafts & material culture','African craft weaving kente adire pottery bronze casting lost wax metallurgy blacksmithing architecture traditional making'],
  ['African engineering & mobility','African engineering innovation electric motorcycles solar transport engines water pumps agricultural machinery manufacturing'],
  ['Engines & motors visual lessons','four stroke petrol diesel engine cutaway electric motor DC AC induction motor generator gearbox transmission mechanics'],

  ['Biology & life sciences','biology genetics ecology life sciences documentary course'],
  ['Earth, water & space sciences','geology earth science hydrology astronomy space science documentary'],
  ['Craft, invention & maker knowledge','traditional craft techniques historical inventions maker projects workshop documentary'],
  ['Documentaries','engineering documentary industrial manufacturing invention history'],
  ['Independent research & disputed claims','independent research free energy devices ambient energy harvesting experimental evidence replication energy technology invention claims analysis'],
  ['Bible, design & ancient engineering','biblical engineering ancient construction materials architecture archaeology Bible history'],
  ['Engine teardown & rebuilds','step by step engine teardown rebuild overhaul workshop practical tutorial'],
  ['Gearboxes, clutches & differentials','manual gearbox transmission clutch differential repair disassembly practical demonstration'],
  ['Brakes, suspension & steering','automotive brakes suspension steering diagnosis repair hands on workshop'],
  ['Vehicle electrical diagnostics','automotive electrical wiring starter alternator sensors fault diagnosis practical course'],
  ['Hydraulics & pneumatics','hydraulic pneumatic systems cylinders valves pumps practical workshop demonstration'],
  ['Lathe, milling & CNC','metal lathe milling machine CNC machining setup cutting tools practical tutorial'],
  ['Welding processes','SMAW stick MIG TIG welding joints fabrication practical demonstrations'],
  ['Foundry & metal casting','sand casting foundry pattern making melting pouring metal workshop practical'],
  ['Woodworking & joinery','carpentry woodworking joinery furniture making hand tools practical lessons'],
  ['Blacksmithing & forging','blacksmithing forging heat treatment tool making metal craft demonstrations'],
  ['Water pumps & irrigation','water pump repair design irrigation systems hydraulic ram pump practical build'],
  ['Solar PV & inverters','solar photovoltaic installation inverter wiring system sizing practical course'],
  ['Batteries & energy storage','battery construction chemistry testing charging battery management systems practical'],
  ['Electric motors & generators','electric motor winding generator construction alternator repair practical tutorial'],
  ['Refrigeration & air conditioning','refrigeration air conditioning HVAC compressor diagnosis servicing practical course'],
  ['Bearings & industrial maintenance','bearing fitting alignment lubrication vibration analysis preventive maintenance workshop'],
  ['Agricultural machinery & processing','agricultural machinery fabrication repair irrigation milling crop processing practical'],
  ['Construction & masonry craft','masonry bricklaying stonework concrete construction building techniques demonstration'],
  ['Textiles, leather & ceramics','textile craft leatherwork pottery ceramics kiln making traditional practical skills'],
  ['African engineering heritage','African indigenous engineering metallurgy water management architecture craft documentary'],
  ['Bible-era materials & craftsmanship','Bible history ancient metallurgy carpentry stone masonry textile craftsmanship construction'],
  ['Nations & civilizations','world geography African nations country histories civilizations culture infrastructure economy development energy transport trade'],
  ['Engine diagnostics & testing','automotive engine diagnostics compression test leak down test scan tool fault finding workshop practical tutorial'],
  ['Fuel injection & engine management','petrol diesel fuel injection common rail ECU sensors ignition timing diagnostics practical course'],
  ['Electric vehicles & hybrid powertrains','electric vehicle motor inverter battery BMS hybrid drivetrain teardown repair course'],
  ['Industrial automation & PLC','PLC programming ladder logic industrial sensors actuators control panels automation workshop'],
  ['Electronics & embedded systems','electronics circuit design soldering Arduino microcontrollers embedded systems practical projects'],
  ['3D printing & additive manufacturing','3D printing FDM resin slicing CAD additive manufacturing workshop tutorial'],
  ['Metallurgy & heat treatment','metallurgy steel microstructure heat treatment quenching tempering hardness testing practical course'],
  ['Machine design & mechanisms','machine design gears linkages bearings shafts couplings mechanisms design calculation tutorial'],
  ['CAD CAM CAE & simulation','FreeCAD CAD CAM CAE finite element analysis simulation engineering practical course'],
  ['Energy experiments & measurement','energy harvesting measurement experiments generators batteries solar power independent replication'],
  ['Water treatment & sanitation','water treatment filtration sanitation water quality testing practical engineering course'],
  ['Food processing machinery','food processing equipment milling drying pressing packaging machinery fabrication project'],
  ['Construction materials & testing','concrete materials testing aggregates bricks soil compaction construction practical course'],
  ['Technical self-tutor lessons','engineering self study tutorial lesson worked examples step by step practice questions'],
  ['Machine animation & cutaways','animated mechanical systems engine gearbox pump turbine cutaway working principle explainer']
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
  ['African civilizations & history','African kingdoms empires Nubia Kush Aksum Mali Songhai Benin Great Zimbabwe Ghana Carthage Kongo Dahomey Swahili coast history documentaries'],
  ['African philosophy & wisdom','African philosophy Ubuntu Maat ethics Pan-African thought African philosophers oral traditions lectures'],
  ['African industrial design','African industrial design Ubuntu philosophy sustainable product design architecture craft aesthetics'],
  ['African science & intellectual heritage','African mathematics astronomy medicine metallurgy agriculture architecture indigenous knowledge history'],
  ['African archives & primary sources','African history archives oral history archaeology primary sources research libraries'],
  ['Philosophy of technology','philosophy of technology ethics invention human-centred design African technology futures'],
  ['Open research & engineering books','open access engineering books scholarly articles research papers African journals digital libraries'],
  ['African crafts & making','African blacksmithing bronze casting lost wax weaving Kente Adire pottery leatherwork traditional crafts'],
  ['African engineering & invention','African engineers electric motorcycles solar energy machines agricultural technology water systems manufacturing'],
  ['Engines & motors','four stroke engine petrol diesel engine systems DC AC electric motors generators working principle 3D animation lessons'],

  ['Animated explainers','animated engineering science technology explainers mechanisms simulations'],
  ['Complete build projects','engineering project from design to prototype CAD fabrication testing documentary'],
  ['Nations & civilizations','world geography African nations country studies history economy infrastructure energy trade'],
  ['Automotive diagnostics','automotive engine diagnostics fault finding compression test fuel injection practical course'],
  ['Electric vehicles','electric vehicle motors batteries inverters hybrid powertrain practical course'],
  ['Industrial automation','PLC industrial automation sensors actuators robotics manufacturing tutorials'],
  ['Electronics & embedded','electronics circuits Arduino microcontrollers embedded systems projects'],
  ['Machining & CNC','lathe milling CNC programming CAM workshop practical course'],
  ['Materials & metallurgy','materials science metallurgy heat treatment testing failure analysis course'],
  ['Water & agricultural systems','water pumps irrigation agricultural machinery practical projects'],
  ['3D printing','3D printing additive manufacturing CAD slicing workshop tutorials'],
  ['Engineering project studio','engineering invention design prototype fabrication testing complete projects'],
  ['Documentary & history','engineering technology documentary industrial history African invention'],
  ['Self-tutor and revision','engineering self tutor lessons worked examples quizzes revision course']
 ];

 const saved=()=>{try{return JSON.parse(localStorage.getItem(STORE)||'[]')}catch(_){return[]}};
 const persist=x=>{try{localStorage.setItem(STORE,JSON.stringify(x.slice(0,250)))}catch(_){BW.toast('Saved media storage is full. Export or remove older references.')}};
 const safe=u=>{try{const x=new URL(String(u||''));return /^https?:$/.test(x.protocol)?x.href:''}catch(_){return''}};
 const ytId=x=>{if(x.source==='youtube'&&x.id&&/^[\w-]{11}$/.test(x.id))return x.id;const u=safe(x.url);if(!u)return'';try{const p=new URL(u);if(p.hostname.includes('youtu.be'))return p.pathname.slice(1,12);if(p.hostname.includes('youtube.com'))return p.searchParams.get('v')||''}catch(_){}return''};
 const isVideoResult=x=>{const kind=String(x.kind||'').toLowerCase(),platform=String(x.platform||'').toLowerCase(),title=String(x.title||'').toLowerCase(),url=safe(x.url||'');if(/search page for/.test(title)||/\/(?:search)(?:\/|\?)/i.test(url))return false;if(kind==='video')return true;if(kind==='social'&&platform==='instagram')return /instagram\.com\/(?:p|reel|tv)\//i.test(url);if(kind==='social'&&platform==='tiktok')return /tiktok\.com\/@[^/]+\/video\//i.test(url);if(kind==='social'&&platform==='telegram')return /(?:t\.me|telegram\.me)\/(?:s\/)?[A-Za-z0-9_]+\/[0-9]+/i.test(url);return false};
 const add=(x)=>{const rows=saved();if(!rows.some(y=>y.url===x.url)){rows.unshift({...x,savedAt:new Date().toISOString()});persist(rows);if(BW.library&&typeof BW.library.add==='function'){const libraryRows=typeof BW.library.all==='function'?BW.library.all():[];if(!libraryRows.some(item=>item.url===x.url)){const label=[x.kind||'',x.topic||''].join(' ');const type=x.videoId?'video':/book/i.test(label)?'book':/article|paper|research/i.test(label)?'article':'other';BW.library.add({type,title:x.title||'Saved media',url:x.url,creator:x.source||x.provider||'barAngel Media',collection:'barAngel Media & Learning',notes:x.topic||x.kind||'Saved from Media Hub'});}}BW.toast('Saved to your barAngel Media Library and My Library')}else BW.toast('Already saved')};
 function renderSaved(root){const box=$('#ba-media-saved',root);if(!box)return;const rows=saved();box.innerHTML=rows.length?rows.map((x,i)=>'<article><div><b>'+esc(x.title)+'</b><div class="ba-media-note">'+esc(x.topic||x.kind||'Media reference')+'</div></div><div class="ba-media-card-actions">'+(x.videoId?'<button class="btn gold sm" data-ba-media-saved-play="'+i+'">Play</button>':'')+'<a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Open ↗</a><button class="btn sm" data-ba-media-remove="'+i+'">Remove</button></div></article>').join(''):'<div class="ba-media-empty">Your saved media references will appear here. Save a lesson or image to keep it in your personal library on this device.</div>'}
 function build(root){
  if(!root||root.querySelector('#ba-media-network'))return;
  const section=document.createElement('section');section.id='ba-media-network';section.className='ba-media-network';
  section.innerHTML='<div class="ba-media-network-head"><div><span class="ba-media-network-kicker">BARANGEL ENGINEERING & LEARNING MEDIA</span><h2>Watch, explore and build</h2><p>Discover practical engineering lessons, full course lectures, hands-on builds, animated explainers, manufacturing demonstrations and technology documentaries. Open and play supported videos here, or continue at the original publisher.</p></div><span class="badge">CONNECTED MEDIA</span></div><div class="ba-media-tabs" role="tablist"><button type="button" class="on" data-ba-media-tab="videos">Videos</button><button type="button" data-ba-media-tab="social">Social learning</button><button type="button" data-ba-media-tab="courses">Courses</button><button type="button" data-ba-media-tab="gallery">Gallery</button><button type="button" data-ba-media-tab="books">Books</button><button type="button" data-ba-media-tab="articles">Articles & research</button><button type="button" data-ba-media-tab="learning">Learning library</button><button type="button" data-ba-media-tab="images">Visuals</button><button type="button" data-ba-media-tab="projects">Guided projects</button><button type="button" data-ba-media-tab="channels">Sources</button><button type="button" data-ba-media-tab="saved">Saved media</button></div><div id="ba-media-panel"></div>';
  root.appendChild(section);section.addEventListener('click',onClick);showTab(section,'videos');
 }
 function resourceCards(rows){
  return rows.map(x=>'<article class="ba-media-card">'+(x.thumb?'<img class="ba-media-thumb" loading="lazy" src="'+esc(x.thumb)+'" alt="'+esc(x.title)+'">':'')+'<div class="ba-media-resource-type">'+esc(x.category||x.kind||'Learning resource')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.description||'')+'</p><div class="ba-media-resource-meta">'+esc(x.access||'')+' · '+esc(x.provider||'')+'</div><div class="ba-media-card-actions">'+(x.videoId&&/^[\\w-]{11}$/.test(x.videoId)?'<button type="button" class="btn gold sm" data-ba-media-play="'+esc(x.videoId)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc((x.topics||[]).join(' '))+'">Play inside Wonder</button>':'<button class="btn gold sm" data-ba-media-open-site="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Open inside Wonder</button>')+'<button class="btn sm" data-ba-media-open-browser="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Wonder Browser</button><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc(x.category||'Learning resource')+'">Save</button></div></article>').join('');
 }
 async function openEmbeddedSite(panel,url,title,backTab='learning'){
  const u=safe(url);if(!panel||!u)return;
  // Do not trap readers in a blank cross-origin iframe. Extract readable page
  // content through the approved backend reader, and always provide a direct source.
  panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">WONDER READER · '+esc(title||'Learning resource')+'</span><h3>'+esc(title||'Learning resource')+'</h3></div><button class="btn sm" data-ba-media-tab="'+esc(backTab)+'">← Back</button></div><div class="ba-media-empty" id="ba-reader-status">Opening and extracting readable study content…</div><div class="ba-media-card-actions"><a class="btn gold sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Open original publisher ↗</a><button class="btn sm" data-ba-media-open-browser="'+esc(u)+'" data-ba-media-title="'+esc(title||'Learning resource')+'">Open in Wonder Browser</button></div>';
  const status=$('#ba-reader-status',panel);if(!status)return;
  try{
   const data=await BW.api('/api/browse',{method:'POST',body:{url:u},timeout:25000});
   if(!panel.contains(status))return;
   const text=String(data.text||'').trim();
   if(!text){status.textContent='The publisher did not provide readable page text. Use the original publisher link above.';return;}
   status.outerHTML='<article class="ba-media-reader"><div class="ba-media-resource-type">READABLE PAGE · '+esc(data.title||title||'Study resource')+'</div>'+(data.description?'<p>'+esc(data.description)+'</p>':'')+'<div class="ba-media-reader-text">'+esc(text.slice(0,18000)).replace(/\n{2,}/g,'</p><p>').replace(/\n/g,' ')+'</div>'+(data.truncated?'<p class="ba-media-note">The extracted page was shortened. Open the publisher for the complete material.</p>':'')+'</article>';
  }catch(error){
   if(!panel.contains(status))return;
   status.textContent='This publisher does not allow Wonder to extract this page, or the reader service is unavailable. The original source link above remains available; this is not an embedded page, so it will not keep spinning.';
  }
 }
 function playInline(id,title,panel,topic){
  if(!panel||!(/^[\w-]{11}$/.test(id||'')))return;
  const url='https://www.youtube.com/watch?v='+id;
  panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">NOW PLAYING · BARANGEL STUDY MEDIA</span><h3>'+esc(title||'Video lesson')+'</h3></div><button class="btn sm" data-ba-media-tab="videos">← Back to videos</button></div><iframe class="ba-media-frame ba-media-video-frame" src="https://www.youtube-nocookie.com/embed/'+encodeURIComponent(id)+'?autoplay=1&rel=0" title="'+esc(title||'Video lesson')+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-tutor="'+esc(id)+'" data-ba-media-title="'+esc(title||'Video lesson')+'" data-ba-media-topic="'+esc(topic||'')+'">Study with Wonder AI</button><a class="btn sm" href="'+url+'" target="_blank" rel="noopener noreferrer">Original video ↗</a></div><p class="ba-media-note">Playback is embedded from YouTube. Availability depends on the publisher, region and YouTube embed settings.</p>';
 }
 function svgText(v){return String(v||'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function makeTopicThumbnail(title,description,topic){
  const raw=(String(title||'Engineering lesson')+' '+String(description||'')+' '+String(topic||'')).toLowerCase();
  let family='MECHANICAL SYSTEMS',accent='#70d7ed',shape='';
  if(/weld|fabricat|forge|metal|lathe|mill|machin|foundry/.test(raw)){family='WORKSHOP · FABRICATION';accent='#f2a45b';shape='<path d="M710 175h250l-45 95H755z M800 270l-85 170h250l-50-170" fill="none" stroke="'+accent+'" stroke-width="15"/><path d="M835 90l35 65-35 65-35-65z" fill="'+accent+'" opacity=".8"/><path d="M870 155l90-60m-90 60l80 95m-80-95l-30 150" stroke="#fff0c0" stroke-width="5"/>';}
  else if(/automotive|gearbox|vehicle|piston|brake|clutch|transmission|engine(?!ering)/.test(raw)){family='AUTOMOTIVE · POWERTRAIN';accent='#f0bd62';shape='<g fill="none" stroke="'+accent+'" stroke-width="13"><rect x="690" y="150" width="270" height="245" rx="24"/><path d="M735 150v-70h65v70m80 0V80h65v70M730 395v65m190-65v65"/><circle cx="825" cy="270" r="78"/><path d="M825 192v-60m0 216v-60m-78-18h-60m216 0h-60"/><path d="M825 192l45 78-45 78-45-78z"/></g>';}
  else if(/circuit|electrical|motor|generator|battery|solar|power|inverter/.test(raw)){family='ELECTRICAL · ENERGY';accent='#70d7ed';shape='<g fill="none" stroke="'+accent+'" stroke-width="12"><rect x="720" y="125" width="210" height="300" rx="25"/><path d="M785 125v-35h80v35m-80 300v35h80v-35M825 180l-55 100h60l-35 95 100-130h-65l35-65z"/></g><circle cx="825" cy="270" r="185" fill="none" stroke="'+accent+'" stroke-dasharray="12 18" stroke-width="4"/>';}
  else if(/cad|freecad|autocad|design|3d model|drawing/.test(raw)){family='CAD · PRODUCT DESIGN';accent='#b4a2ff';shape='<g fill="none" stroke="'+accent+'" stroke-width="9"><path d="M680 200l150-85 150 85-150 88zM680 200v175l150 90V288m150-88v175l-150 90"/><path d="M750 160l150 90m-75-135v175"/></g>';}
  else if(/fluid|pump|hydraulic|pneumatic|turbine|irrigation/.test(raw)){family='FLUIDS · MACHINE SYSTEMS';accent='#70d7ed';shape='<g fill="none" stroke="'+accent+'" stroke-width="12"><path d="M650 185h130q80 0 80 80t80 80h90"/><path d="M650 355h100q70 0 70-70t70-70h200"/><circle cx="830" cy="270" r="75"/><path d="M830 195v150m-75-75h150m-128-53l106 106m0-106L777 323"/></g>';}
  else if(/robot|arduino|sensor|mechatronic|(^|[^a-z])ai([^a-z]|$)|python|code|program/.test(raw)){family='ROBOTICS · COMPUTING';accent='#b4a2ff';shape='<g fill="none" stroke="'+accent+'" stroke-width="12"><rect x="740" y="165" width="180" height="205" rx="35"/><path d="M830 165V95m-70 70v-45m140 45v-45M740 240h-75v95h75m180-95h75v95h-75"/><circle cx="790" cy="245" r="17" fill="'+accent+'"/><circle cx="870" cy="245" r="17" fill="'+accent+'"/><path d="M790 310h80"/></g>';}
  else if(/thermo|heat|cooling|refrigerat|combust|thermal/.test(raw)){family='THERMAL · ENERGY';accent='#f0a36b';shape='<g fill="none" stroke="'+accent+'" stroke-width="12"><path d="M735 390V175q0-65 65-65t65 65v215a95 95 0 1 1-130 0z"/><path d="M800 200v210"/><circle cx="800" cy="405" r="48" fill="'+accent+'"/><path d="M915 165q-45 55 0 95t0 95m70-190q-45 55 0 95t0 95" stroke="#70d7ed"/></g>';}
  else {family='ENGINEERING · TECHNOLOGY';shape='<g fill="none" stroke="'+accent+'" stroke-width="12"><circle cx="825" cy="270" r="155"/><circle cx="825" cy="270" r="95" stroke-dasharray="18 12"/><circle cx="825" cy="270" r="35"/><path d="M825 75v75m0 240v75M630 270h75m240 0h75M687 132l55 55m166 166 55 55m0-276-55 55m-166 166-55 55"/></g>';}
  const clean=String(title||'Engineering lesson').replace(/\s+/g,' ').trim().slice(0,58);
  const desc=String(description||topic||'Practical demonstration · simulation · workshop').replace(/\s+/g,' ').trim().slice(0,75);
  const svg='<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720" viewBox="0 0 1280 720"><defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#071321"/><stop offset=".6" stop-color="#142c43"/><stop offset="1" stop-color="#21172e"/></linearGradient><linearGradient id="shine"><stop stop-color="#ffe6a0"/><stop offset="1" stop-color="#bd8432"/></linearGradient><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#a9c7dc" stroke-opacity=".12"/></pattern></defs><rect width="1280" height="720" fill="url(#bg)"/><rect width="1280" height="720" fill="url(#grid)"/><path d="M600 0L1280 0 1280 720 760 720z" fill="#08111e" opacity=".35"/><g opacity=".95">'+shape+'</g><path d="M70 78h380" stroke="url(#shine)" stroke-width="5"/><text x="70" y="122" fill="#e9c873" font-family="Arial,sans-serif" font-size="23" font-weight="700" letter-spacing="6">BARANGEL · SHAMAYIM</text><text x="70" y="450" fill="#fff0c8" font-family="Arial,sans-serif" font-size="52" font-weight="800">'+svgText(clean)+'</text><text x="72" y="510" fill="'+accent+'" font-family="Arial,sans-serif" font-size="23" font-weight="700" letter-spacing="3">'+family+'</text><text x="72" y="565" fill="#c5d2df" font-family="Arial,sans-serif" font-size="20">'+svgText(desc)+'</text><rect x="70" y="620" width="290" height="45" rx="22" fill="#d9b968"/><text x="215" y="650" text-anchor="middle" fill="#121827" font-family="Arial,sans-serif" font-size="18" font-weight="800" letter-spacing="2">PRACTICAL · VISUAL · BUILD</text></svg>';
  return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
 }
 function bindGeneratedThumbnailFallbacks(box){
  box.querySelectorAll('img.ba-media-thumb[data-ba-generated-title]').forEach(img=>{
   if(img.dataset.baFallbackBound)return;img.dataset.baFallbackBound='1';
   img.addEventListener('error',function(){
    if(img.dataset.baFallbackUsed)return;img.dataset.baFallbackUsed='1';
    img.src=makeTopicThumbnail(img.dataset.baGeneratedTitle,img.dataset.baGeneratedDescription,img.dataset.baGeneratedTopic);
    img.classList.add('ba-media-thumb-generated');
   });
  });
 }
 function scoreVideo(item,query){
  const title=String(item.title||'').toLowerCase(),desc=String(item.snippet||item.channel_name||'').toLowerCase(),q=String(query||'').toLowerCase();
  const words=q.split(/[^a-z0-9]+/).filter(w=>w.length>2);
  const relevance=words.reduce((n,w)=>n+(title.includes(w)?4:desc.includes(w)?2:0),0);
  const practical=/hands?[- ]on|workshop|demonstrat|step[- ]by[- ]step|build|fabricat|repair|teardown|assembly|installation|experiment|project|machining|welding|testing|field work|real world/.test(title+' '+desc);
  const simulation=/simulation|simulated|3d animation|animated|animation|visualization|virtual lab/.test(title+' '+desc);
  return relevance+(practical?7:0)+(simulation?3:0)+(item.channel_name?1:0);
 }

 function renderVideoRows(rows,box,query,page=1){
  const unique=[],seen=new Set();
  rows.forEach(x=>{
   const id=ytId(x),url=safe(x.url||''),declared=safe(x.embed_url||'');
   let embed=declared;
   if(!embed&&BW.universalPlayer&&typeof BW.universalPlayer.embedFor==='function'){
    try{embed=safe(BW.universalPlayer.embedFor(x));}catch(_){}
   }
   const kind=String(x.kind||'').toLowerCase();
   if(!id&&!embed&&!isVideoResult(x))return;
   const key=id||embed||url;if(!key||seen.has(key))return;seen.add(key);
   unique.push({...x,id,embed_url:embed,score:scoreVideo(x,query)+(typeof x.score==='number'?Math.min(x.score,10):0)});
  });
  unique.sort((a,b)=>b.score-a.score);
  box._baMediaRows=unique;box._baMediaQuery=query;box._baMediaPage=page;
  const visible=unique.slice(0,page*24);
  box.innerHTML=visible.length?visible.map(x=>{
   const isYT=!!x.id,embed=safe(x.embed_url||''),url=safe(x.url||'');
   const play=isYT
    ? '<button class="btn gold sm" data-ba-media-play="'+esc(x.id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Play inside Wonder</button>'
    : embed
     ? '<button class="btn gold sm" data-ba-media-play-url="'+esc(embed)+'" data-ba-media-source-url="'+esc(url||embed)+'" data-ba-media-source="'+esc(x.source||x.platform||'')+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'">Play inside Wonder</button>'
     : '<button class="btn gold sm" data-ba-media-open-browser="'+esc(url)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'">Open original video</button>';
   const thumb=safe(x.thumb||x.thumbnail||x.image_url)||(isYT?'https://i.ytimg.com/vi/'+x.id+'/hqdefault.jpg':'');
   const art=thumb||makeTopicThumbnail(x.title,x.snippet,query);
   return '<article class="ba-media-card"><img class="ba-media-thumb'+(thumb?'':' ba-media-thumb-generated')+'" loading="lazy" src="'+esc(art)+'" data-ba-generated-title="'+esc(x.title||'Video lesson')+'" data-ba-generated-description="'+esc(x.snippet||'')+'" data-ba-generated-topic="'+esc(query||'')+'" alt="Custom engineering thumbnail for '+esc(x.title||'Video lesson')+'">'+'<div class="ba-media-resource-type">'+esc(String(x.source||'video').replace(/_/g,' '))+'</div><h3>'+esc(x.title||'Video lesson')+'</h3><p>'+esc(x.snippet||x.channel_name||query||'Educational video resource')+'</p><div class="ba-media-card-actions">'+play+(url?'<button class="btn sm" data-ba-media-open-browser="'+esc(url)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'">Open in Wonder Browser</button>':'')+'<button class="btn sm" data-ba-media-study-url="'+esc(url||embed)+'" data-ba-media-study-title="'+esc(x.title||'Video lesson')+'" data-ba-media-study-topic="'+esc(query||'')+'" data-ba-media-study-source="'+esc(x.source||x.platform||'')+'">Study with Wonder AI</button>'+(url?'<a class="btn sm" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Publisher source ↗</a>':'')+(isYT?'<button class="btn sm" data-ba-media-save-video="'+esc(x.id)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Save lesson</button>':'<button class="btn sm" data-ba-media-save-url="'+esc(url||embed)+'" data-ba-media-title="'+esc(x.title||'Video lesson')+'" data-ba-media-topic="'+esc(query||'')+'">Save</button>')+'</div>'+(x.rights_note?'<p class="ba-media-note">'+esc(x.rights_note)+'</p>':'')+'</article>';
  }).join(''):'<div class="ba-media-empty">No matching educational videos were returned by the connected sources. Try another topic or refresh the discovery catalogue.</div>';
  bindGeneratedThumbnailFallbacks(box);
  box.insertAdjacentHTML('afterbegin','<p class="ba-media-note">Distinct video records in this discovery set: <b>'+unique.length+'</b> · barAngel collection goal: <b>1,000+</b>. This is a live discovery target, not a claim that 1,000 videos have already been verified. Existing videos remain in the previous cache and are merged into the expanded collection.</p>');
  if(visible.length<unique.length)box.insertAdjacentHTML('beforeend','<div class="ba-media-load-more"><button type="button" class="btn gold" data-ba-media-more>Load more videos ('+visible.length+' of '+unique.length+')</button></div>');
  else if(unique.length)box.insertAdjacentHTML('beforeend','<p class="ba-media-note">Showing all '+unique.length+' matching video resources from the current discovery results.</p>');
 }
 async function discoverRecommendations(section,force=false){
  const box=$('#ba-media-recommendations',section);if(!box)return;
  const keys=['ba_media_discovery_cache_v5','ba_media_discovery_cache_v4','ba_media_discovery_cache_v3'];
  let cached=[],legacy=[];
  try{cached=JSON.parse(localStorage.getItem(keys[0])||'[]')}catch(_){}
  try{legacy=JSON.parse(localStorage.getItem(keys[1])||'[]')}catch(_){}
  try{const older=JSON.parse(localStorage.getItem(keys[2])||'[]');if(Array.isArray(older))cached=[...(Array.isArray(cached)?cached:[]),...older];}catch(_){}
  const prior=[...(Array.isArray(legacy)?legacy:[]),...(Array.isArray(cached)?cached:[])];
  const compactRows=(rows)=>{
   const unique=[],seen=new Set();
   rows.forEach(x=>{
    if(!x||typeof x!=='object')return;
    const id=ytId(x),embed=safe(x.embed_url||''),url=safe(x.url||'');
    if(!id&&!embed&&!isVideoResult(x))return;
    const key=id||embed||url;if(!key||seen.has(key))return;seen.add(key);
    unique.push({...x,id,embed_url:embed,score:scoreVideo(x,x._topic||x.title)});
   });
   unique.sort((a,b)=>b.score-a.score);
   return unique;
  };
  const existing=compactRows(prior);
  // First paint from every legacy cache before making a network request.
  // Never leave the gallery as a text-only loading screen when prior videos exist.
  if(existing.length)renderVideoRows(existing,box,'barAngel preserved video library');
  else box.innerHTML='<div class="ba-media-empty">Loading the first playable engineering lessons…</div>';
  const newest=(()=>{try{return JSON.parse(localStorage.getItem(keys[0])||'[]')}catch(_){return[]}})();
  const fresh=Array.isArray(newest)&&newest.length&&Date.now()-Number(newest[0]._cachedAt||0)<6*60*60*1000;
  if(!force&&fresh&&existing.length>=12)return;
  // Small fast-start batch. The previous implementation waited for every one of
  // 56+ topic searches before showing the first card, so users saw only words.
  const quick=[
   ['Mechanical engineering','mechanical engineering practical workshop machine design mechanism build tutorial'],
   ['Automotive & engines','automotive engine teardown rebuild cooling lubrication gearbox practical tutorial'],
   ['Welding & manufacturing','welding fabrication machining CNC manufacturing hands-on workshop tutorial'],
   ['Fluid mechanics & energy','fluid mechanics pumps turbines thermodynamics energy systems animated lesson'],
   ['AI, Python & robotics','Python AI robotics mechatronics practical complete course tutorial'],
   ['African technology & craft','African engineering innovation traditional craft machinery water technology documentary']
  ];
  const all=existing.slice();
  try{
   for(let i=0;i<quick.length;i+=3){
    const batch=await Promise.all(quick.slice(i,i+3).map(async t=>{
     const data=await BW.api('/api/content/search?q='+encodeURIComponent(t[1])+'&src=all',{timeout:25000}).catch(()=>({results:{}}));
     return Object.values(data.results||{}).flat().map(x=>({...x,_topic:t[0]}));
    }));
    batch.forEach(rows=>all.push(...rows));
    const unique=compactRows(all);
    if(unique.length)renderVideoRows(unique,box,'barAngel engineering and technology media');
    else if(!existing.length)box.innerHTML='<div class="ba-media-empty">The video index returned no playable records yet. Try a subject search below or open the curated course pathways.</div>';
    const saved=unique.slice(0,1200).map(x=>({
     id:x.id||'',title:String(x.title||'').slice(0,240),url:safe(x.url||''),source:x.source||'',kind:x.kind||'video',
     platform:x.platform||'',embed_url:safe(x.embed_url||''),thumb:safe(x.thumb||x.thumbnail||x.image_url||''),
     snippet:String(x.snippet||x.description||'').slice(0,420),channel_name:String(x.channel_name||'').slice(0,120),
     _topic:String(x._topic||'').slice(0,100),score:Number(x.score||0),_cachedAt:Date.now()
    }));
    try{localStorage.setItem(keys[0],JSON.stringify(saved));}catch(_){try{localStorage.setItem(keys[0],JSON.stringify(saved.slice(0,500)));}catch(__){}}
   }
  }catch(_){
   if(!existing.length)box.innerHTML='<div class="ba-media-empty">Video discovery is offline. Previously saved videos and publisher course links remain available. Reconnect and refresh to search live sources.</div>';
  }
 }
 function showTab(section,tab){
  const panel=$('#ba-media-panel',section);if(!panel)return;
  section.querySelectorAll('[data-ba-media-tab]').forEach(b=>b.classList.toggle('on',b.dataset.baMediaTab===tab));
  if(tab==='social'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL · SOCIAL LEARNING</span><h3>Educational feeds only</h3><p>Search public engineering, science, technology, craft and learning posts. Play official embeds inside Wonder where the publisher permits it.</p></div></div><form class="ba-media-search" id="ba-social-search-form"><input id="ba-social-query" type="search" placeholder="Search lessons, builds, engineering, AI…" required><select id="ba-social-source" aria-label="Social platform"><option value="social">All feeds</option><option value="tiktok">TikTok</option><option value="instagram">Instagram</option><option value="telegram">Telegram public channels</option></select><button class="btn gold">Search feeds</button></form><div class="ba-media-format-row"><button class="ba-media-format-chip" data-ba-social-topic="mechanical engineering practical workshop">Mechanical</button><button class="ba-media-format-chip" data-ba-social-topic="robotics electronics Arduino tutorial">Robotics</button><button class="ba-media-format-chip" data-ba-social-topic="welding fabrication machining tutorial">Fabrication</button><button class="ba-media-format-chip" data-ba-social-topic="AI Python coding tutorial">AI & code</button><button class="ba-media-format-chip" data-ba-social-topic="African technology innovation engineering">African innovation</button><button class="ba-media-format-chip" data-ba-social-topic="LoveWorld Pastor Chris messages sermons teachings">LoveWorld</button><button class="ba-media-format-chip" data-ba-social-topic="Pastor Chris Oyakhilome latest messages">Pastor Chris</button><button class="ba-media-format-chip" data-ba-social-topic="Rhapsody of Realities daily devotional">Rhapsody</button></div><div id="ba-social-results" class="ba-media-card-grid"><div class="ba-media-empty">Search to load public educational posts.</div></div><p class="ba-media-note">Only public, indexed posts are searched. TikTok and Instagram may require sign-in or block embeds. Telegram results are public channel posts only; private chats and private channels are not accessed. No third-party media is downloaded or rehosted.</p>';
   $('#ba-social-search-form',panel).onsubmit=e=>{e.preventDefault();searchSocial($('#ba-social-query',panel).value.trim(),$('#ba-social-source',panel).value,panel)};
   return;
  }
  if(tab==='courses'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL VIRTUAL UNIVERSITY · CANON</span><h3>Ordered courses, books, lectures and practical pathways</h3><p>Twenty structured pathways and 120 ordered modules. Every course card has an illustrated cover, ordered modules, a video-series action, a self-tutor and free publisher resources.</p><div class="ba-media-first-screen-links"><button type="button" data-ba-media-tab="videos">Watch video lessons</button><button type="button" data-ba-media-tab="books">Browse textbooks</button><button type="button" data-ba-media-tab="articles">Read research</button></div></div><span class="badge">20 PATHWAYS</span></div><div class="ba-course-catalog-tools"><input id="ba-course-catalog-search" type="search" placeholder="Find a course, skill or project…"><div id="ba-course-catalog-filters" class="ba-media-format-row"></div></div><div id="ba-course-catalog-grid" class="ba-course-catalog-grid"><div class="ba-media-empty">Loading the barAngel course atlas…</div></div>';
   fetch('data/barangel_course_catalog.json?catalog=1',{cache:'no-cache'}).then(r=>{if(!r.ok)throw new Error('Course catalogue unavailable');return r.json();}).then(data=>{
    const grid=$('#ba-course-catalog-grid',panel),filters=$('#ba-course-catalog-filters',panel),search=$('#ba-course-catalog-search',panel);
    if(!grid)return;
    const rows=Array.isArray(data.courses)?data.courses:[];let active='All';
    const cats=['All',...new Set(rows.map(x=>x.category).filter(Boolean))];
    filters.innerHTML=cats.map((x,i)=>'<button type="button" class="ba-media-format-chip '+(i===0?'on':'')+'" data-ba-course-filter="'+esc(x)+'">'+esc(x)+'</button>').join('');
    const draw=()=>{
     const q=(search.value||'').toLowerCase().trim();
     const shown=rows.filter(c=>(active==='All'||c.category===active)&&(!q||[c.title,c.category,c.level,c.description,...(c.modules||[]).map(m=>m.title)].join(' ').toLowerCase().includes(q)));
     grid.innerHTML=shown.length?shown.map(c=>'<article class="ba-course-catalog-card" data-course-category="'+esc(c.category)+'"><img src="'+esc(c.thumbnail||'assets/practical/technology.svg')+'" loading="lazy" alt="'+esc(c.title)+' course thumbnail"><div class="ba-course-catalog-body"><div class="ba-media-resource-type">'+esc(c.category)+' · '+esc(c.level)+'</div><h3>'+esc(c.title)+'</h3><p>'+esc(c.description)+'</p><details><summary>Ordered modules ('+(c.modules||[]).length+')</summary><ol class="ba-course-module-list">'+(c.modules||[]).map(m=>'<li><span>'+esc(m.title)+'</span><button type="button" class="btn sm" data-ba-course-video="'+esc(m.videoQuery||c.videoQuery)+'">Find videos</button></li>').join('')+'</ol></details><div class="ba-course-catalog-actions"><button type="button" class="btn gold sm" data-ba-course-videos="'+esc(c.videoQuery)+'">Course video series</button><button type="button" class="btn sm" data-ba-course-tutor="'+esc(c.id)+'">Self-tutor</button><button type="button" class="btn sm" data-ba-course-source="'+esc(c.resources?.[0]?.url||'')+'" data-ba-course-source-title="'+esc(c.resources?.[0]?.title||'Free course source')+'">Free course / book</button></div></div></article>').join(''):'<div class="ba-media-empty">No courses match this filter. Try another category or search term.</div>';
    };
    draw();search.oninput=draw;
    filters.onclick=e=>{const b=e.target.closest('[data-ba-course-filter]');if(!b)return;active=b.dataset.baCourseFilter;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));draw();};
    panel._baCourseRows=rows;
   }).catch(()=>{$('#ba-course-catalog-grid',panel).innerHTML='<div class="ba-media-empty">The course atlas could not load. Your original University curriculum remains available.</div>';});
   return;
  }
  if(tab==='videos'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL STUDY-FIRST MEDIA</span><h3>Watch real lessons. Study complete courses. Read original sources.</h3><p>Playable lessons appear first. Choose Play inside Wonder to watch supported videos here; open the publisher when a platform blocks embedding.</p></div><button class="btn gold sm" data-ba-media-refresh>Refresh videos</button></div><section class="ba-media-first-screen"><div class="ba-media-first-screen-head"><div><span class="ba-media-network-kicker">START WATCHING</span><h3>Playable engineering & technology lessons</h3></div><button type="button" class="btn sm" data-ba-media-tab="courses">Browse all courses →</button></div><div class="ba-media-card-grid" id="ba-media-curated-videos"><div class="ba-media-empty">Loading playable lessons from the bundled library…</div></div><div class="ba-media-first-screen-links"><button type="button" data-ba-media-tab="books">Books & textbooks</button><button type="button" data-ba-media-tab="articles">Articles & research</button><button type="button" data-ba-media-tab="learning">Open learning library</button><button type="button" data-ba-media-go="workshops">Virtual labs & simulations</button><button type="button" data-ba-media-go="worlds">Engineering games</button></div></section><div class="ba-media-pathway-grid">'+SUBJECT_PATHS.map(x=>'<button type="button" class="ba-media-pathway" data-ba-media-topic="'+esc(x[1])+'"><b>'+esc(x[0])+'</b><small>Find lessons, animations & practical videos</small></button>').join('')+'</div><div class="ba-media-format-section"><b>Choose video learning format</b><div class="ba-media-format-row"><button type="button" class="ba-media-format-chip" data-ba-media-format="full course lecture series university lessons syllabus">Full course lectures</button><button type="button" class="ba-media-format-chip" data-ba-media-format="hands-on workshop practical demonstration tools setup safety">Practical workshop</button><button type="button" class="ba-media-format-chip" data-ba-media-format="step by step tutorial how to repair assemble machine">Step-by-step tutorials</button><button type="button" class="ba-media-format-chip" data-ba-media-format="engineering technology documentary factory history invention">Documentaries</button><button type="button" class="ba-media-format-chip" data-ba-media-format="animated explainer 3D cutaway simulation visual lesson">Animated courses</button><button type="button" class="ba-media-format-chip" data-ba-media-format="self tutor guided lesson worked examples quiz revision">Self-tutor lessons</button><button type="button" class="ba-media-format-chip" data-ba-media-format="complete engineering build project design prototype fabricate test">Build projects</button></div></div><div class="ba-media-card-grid ba-media-study-sources"><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · UNIVERSITY LECTURES</div><h3>MIT OpenCourseWare</h3><p>University lecture videos, notes, assignments and exams. A strong first choice for focused study without a social-video feed.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://ocw.mit.edu/" data-ba-media-title="MIT OpenCourseWare">Open courses</button><a class="btn sm" href="https://www.youtube.com/@mitocw" target="_blank" rel="noopener noreferrer">Video channel ↗</a></div></article><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · ENGINEERING COURSES</div><h3>NPTEL / IIT courses</h3><p>Structured engineering courses with lectures and learning materials. Use the course site as the first stop.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://nptel.ac.in/courses" data-ba-media-title="NPTEL Courses">Open courses</button></div></article><article class="ba-media-card"><div class="ba-media-resource-type">PRIORITY · OPEN UNIVERSITY</div><h3>OpenLearn</h3><p>Free Open University learning materials across engineering, science, mathematics and technology.</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="https://www.open.edu/openlearn/science-maths-technology" data-ba-media-title="OpenLearn Science Maths and Technology">Open courses</button></div></article></div><div class="ba-media-card-grid" id="ba-media-recommendations"><div class="ba-media-empty">Loading previous discoveries and new recommendations…</div></div><form class="ba-media-search" id="ba-media-video-form"><input id="ba-media-video-query" type="search" placeholder="Search: fluid mechanics, engine cooling, CAD, Python…" required><button class="btn gold">Find video lessons</button></form><div class="ba-media-card-grid" id="ba-media-video-results"></div><p class="ba-media-note">Ad limitation: Wonder adds no ads to these cards or its own player interface. YouTube and other external publishers control adverts inside their players; Wonder cannot reliably remove or block those. Use the university course links above when you want to avoid ad-supported video platforms.</p>';
   $('#ba-media-video-form',panel).onsubmit=e=>{e.preventDefault();searchVideos($('#ba-media-video-query',panel).value.trim(),panel)};
   BW.data('learning_resources',[]).then(rows=>{
    const box=$('#ba-media-curated-videos',panel);if(!box)return;
    const videos=(Array.isArray(rows)?rows:[]).filter(x=>/video/i.test(String(x.kind||''))&&ytId({url:x.url})).sort((a,b)=>String(a.category||'').localeCompare(String(b.category||'')));
    box.innerHTML=videos.length?videos.map(x=>{
     const id=ytId({url:x.url});
     return '<article class="ba-media-card"><img class="ba-media-thumb" loading="lazy" src="https://i.ytimg.com/vi/'+esc(id)+'/hqdefault.jpg" alt="'+esc(x.title)+' video thumbnail"><div class="ba-media-resource-type">CURATED · '+esc(x.kind)+'</div><h3>'+esc(x.title)+'</h3><p>'+esc((x.topics||[]).join(' · '))+'</p><div class="ba-media-card-actions"><button type="button" class="btn gold sm" data-ba-media-play="'+esc(id)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc((x.topics||[]).join(' '))+'">Play inside Wonder</button><a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Publisher source ↗</a><button class="btn sm" data-ba-media-save-video="'+esc(id)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc((x.topics||[]).join(' '))+'">Save lesson</button></div></article>';
    }).join(''):'<div class="ba-media-empty">No direct video records are currently in the curated seed list. Use the live subject discovery below.</div>';
   }).catch(()=>{const box=$('#ba-media-curated-videos',panel);if(box)box.innerHTML='<div class="ba-media-empty">Curated video list could not load. Try the live video search below.</div>';});
   discoverRecommendations(section);return;
  }

  if(tab==='gallery'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL VISUAL KNOWLEDGE GALLERY</span><h3>Videos, demonstrations, diagrams & visual references</h3><p>A cross-sector gallery for engineering, STEM, AI, computing, craft, agriculture, health sciences, architecture, energy, Bible studies and African innovation. Search real media sources; every item links back to its publisher.</p></div></div><div class="ba-gallery-section"><h4>Explore video collections</h4><div class="ba-media-pathway-grid">'+[['Engineering & machines','mechanical engineering machine design workshop practical demonstration'],['Vehicles & mobility','automotive engineering car systems engine transmission vehicle design'],['Energy & power','energy generation storage batteries solar wind hydropower generators'],['AI & computing','artificial intelligence Python robotics computer science practical course'],['Agriculture & food systems','agricultural engineering irrigation food processing machinery'],['Architecture & construction','architecture structures construction materials civil engineering'],['Science animations','physics chemistry biology science animated explainer'],['African craft & innovation','African indigenous technology craft traditional engineering documentary'],['Bible & ancient world','Bible history ancient engineering architecture archaeology study'],['Nations & civilizations','world geography African nations country history infrastructure development energy trade']].map(x=>'<button class="ba-media-pathway" type="button" data-ba-gallery-video="'+esc(x[1])+'"><b>'+esc(x[0])+'</b><small>Open video collection</small></button>').join('')+'</div><div id="ba-gallery-video-results" class="ba-media-card-grid"><div class="ba-media-empty">Choose a collection to load videos, or search below.</div></div><form class="ba-media-search" id="ba-gallery-video-form"><input id="ba-gallery-video-query" type="search" placeholder="Search videos across subjects and skills…" required><button class="btn gold">Search videos</button></form></div><div class="ba-gallery-section"><h4>Explore image collections</h4><div class="ba-media-pathway-grid">'+[['Machines & mechanisms','engineering machines mechanisms gears turbines'],['Automotive systems','automotive engine gearbox vehicle components'],['Energy technology','solar panels batteries generators wind turbines'],['Electronics & robotics','electronics circuit boards robots sensors'],['Biology & medicine','biology anatomy cells medical science diagrams'],['Agriculture & water','agricultural machinery irrigation water systems'],['Architecture & heritage','African architecture traditional craft buildings'],['Space & earth','astronomy geology earth science space'],['Nations & infrastructure','world map African countries cities transport energy infrastructure']].map(x=>'<button class="ba-media-pathway" type="button" data-ba-gallery-image="'+esc(x[1])+'"><b>'+esc(x[0])+'</b><small>Open image collection</small></button>').join('')+'</div><div id="ba-gallery-image-results" class="ba-media-card-grid"><div class="ba-media-empty">Choose an image collection to load visual references.</div></div><form class="ba-media-search" id="ba-gallery-image-form"><input id="ba-gallery-image-query" type="search" placeholder="Search educational images, diagrams and photographs…" required><button class="btn gold">Search images</button></form></div><p class="ba-media-note">Images are discovered through Wikimedia Commons. Check each source page for creator, licence and attribution before reuse. Video availability depends on the source publisher.</p>';
   $('#ba-gallery-video-form',panel).onsubmit=e=>{e.preventDefault();searchVideos($('#ba-gallery-video-query',panel).value.trim(),panel.querySelector('#ba-gallery-video-results'));};
   $('#ba-gallery-image-form',panel).onsubmit=e=>{e.preventDefault();searchImages($('#ba-gallery-image-query',panel).value.trim(),panel.querySelector('#ba-gallery-image-results'));};
   const galleryVideoBox=panel.querySelector('#ba-gallery-video-results');
   let cachedGalleryVideos=[];for(const key of ['ba_media_discovery_cache_v5','ba_media_discovery_cache_v4','ba_media_discovery_cache_v3']){try{const rows=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(rows))cachedGalleryVideos.push(...rows)}catch(_){}}
   const uniqueGallery=(()=>{const seen=new Set();return cachedGalleryVideos.filter(x=>{const id=ytId(x),url=safe(x.url||''),key=id||safe(x.embed_url||'')||url;if(!key||seen.has(key)||(!id&&!isVideoResult(x)&&!safe(x.embed_url||'')))return false;seen.add(key);return true;})})();
   if(uniqueGallery.length)renderVideoRows(uniqueGallery,galleryVideoBox,'barAngel study gallery');
   else searchVideos('mechanical engineering practical workshop automotive energy manufacturing craft tutorials',panel,galleryVideoBox);
   searchImages('engineering machines gears turbines automotive engines energy systems African architecture',panel,panel.querySelector('#ba-gallery-image-results'));
   // Reuse the same federated discovery cache and fast-start path as the Videos tab.
   discoverRecommendations(section);
   return;
  }
  if(tab==='books'){
   const books=[['OpenStax Calculus, Volume 1','Mathematics','A free, openly licensed calculus textbook for university foundations.','https://openstax.org/details/books/calculus-volume-1'],['OpenStax University Physics, Volume 1','Physics','University-level mechanics, waves and related physics foundations.','https://openstax.org/details/books/university-physics-volume-1'],['OpenStax University Physics, Volume 2','Physics','Electricity, magnetism, optics and related university physics topics.','https://openstax.org/details/books/university-physics-volume-2'],['OpenStax University Physics, Volume 3','Physics','Modern physics and additional university physics topics.','https://openstax.org/details/books/university-physics-volume-3'],['OpenStax Chemistry 2e','Science','Open general chemistry textbook and supporting learning material.','https://openstax.org/details/books/chemistry-2e'],['OpenStax Biology 2e','Science','Open biology textbook for life-science foundations.','https://openstax.org/details/books/biology-2e'],['OpenStax College Physics 2e','Physics','Algebra-based college physics textbook.','https://openstax.org/details/books/college-physics-2e'],['OpenStax Introduction to Business','All disciplines','Open textbook covering organisations, management, entrepreneurship and markets.','https://openstax.org/details/books/introduction-business'],['OpenStax — Engineering','Engineering & STEM','Open textbooks and foundational study material across mathematics, science and applied subjects.','https://openstax.org/subjects'],['Engineering LibreTexts','Mechanical & applied engineering','Open engineering textbooks and reference chapters covering mechanics, materials, thermodynamics, fluids and design.','https://eng.libretexts.org/'],['Open Textbook Library','All disciplines','A broad catalogue of peer-reviewed open textbooks across science, business, humanities and technology.','https://open.umn.edu/opentextbooks'],['MIT OpenCourseWare — Texts & notes','Engineering & technology','Course notes, reading lists, assignments and supporting study material from MIT courses.','https://ocw.mit.edu/'],['NPTEL course materials','Engineering & science','Structured university course materials, lecture series and references from IIT/NPTEL.','https://nptel.ac.in/courses'],['OpenStax Calculus','Mathematics','Open calculus textbook for university-level mathematics foundations.','https://openstax.org/details/books/calculus-volume-1'],['OpenStax University Physics','Physics','University physics textbook covering mechanics, waves, thermodynamics and more.','https://openstax.org/details/books/university-physics-volume-1'],['OpenStax Chemistry 2e','Chemistry','Open general chemistry textbook and supporting learning material.','https://openstax.org/details/books/chemistry-2e'],['OpenStax Biology 2e','Biology & life sciences','Open biology textbook for life-science foundations.','https://openstax.org/details/books/biology-2e'],['OpenStax Introduction to Business','Business & enterprise','Open business textbook covering organisations, management, entrepreneurship and markets.','https://openstax.org/details/books/introduction-business'],['Project Gutenberg','Literature & history','Public-domain books and historical texts; verify edition and historical context.','https://www.gutenberg.org/'],['Internet Archive Books','History, craft & culture','A large digital lending and archival catalogue; borrowing and access conditions vary by title.','https://archive.org/details/texts'],['Wikisource','Public-domain reference','A free library of public-domain and freely licensed source texts and historical documents.','https://wikisource.org/'],['Directory of Open Access Books','Research & scholarship','Peer-reviewed open-access academic books across many disciplines.','https://www.doabooks.org/'],['LoveWorld Publishing','Christian books & devotionals','Official LoveWorld publications, Rhapsody of Realities and Christian study materials.','https://loveworldpublishing.com/'],['Rhapsody of Realities','Bible study & devotionals','Official daily devotional and related Bible-study publications.','https://loveworldpublishing.com/?sl=en'],
  ['The History of African Development — Open Textbook','History & culture','Open African university textbook covering production systems, trade, institutions, technology and development.','https://aehnetwork.org/textbook/'],
  ['African Digital Library · UNISA','History & culture','African e-book and digital-resource library; registration and eligibility conditions may apply.','https://www.unisa.ac.za/sites/corporate/default/Library/African-Digital-Library/About'],
  ['African Studies Centre Leiden — Film Collection','History & culture','African film and documentary research archive; public borrowing and online access vary by title.','https://www.ascleiden.nl/content/films'],
  ['African Mind, Culture, and Technology','Philosophy & design','2024 scholarly book on African philosophy of technology, indigenous innovation and human-centred design; full access may be paid or institutional.','https://link.springer.com/book/10.1007/978-3-031-62979-2'],
  ['African Industrial Design Practice: Ubuntu Perspectives','Philosophy & design','2024 book exploring African industrial design and Ubuntu philosophy; chapter licences vary.','https://doi.org/10.4324/9781003270249'],
  ['Handbook of African Philosophy','Philosophy & design','Scholarly reference on African philosophy, ethics, epistemology and communitarian thought; publisher access may be restricted.','https://link.springer.com/referencework/10.1007/978-3-030-77898-9'],
  ['University of Lagos — Engineering OER','Engineering & STEM','Open engineering textbooks, computational code, simulation datasets and design handbooks.','https://library.unilag.edu.ng/oer-engineering.html'],
  ['Routledge — Open Access Engineering Books','Engineering & STEM','Open-access engineering books across mechanical, civil, electrical, materials and industrial disciplines.','https://www.routledge.com/go/open-access-books-engineering'],
  ['Open Textbook Library — Engineering','Engineering & STEM','Open engineering textbooks; check each title for review information and licence.','https://open.umn.edu/opentextbooks/subjects/engineering'],
  ['African Journals Online','Research libraries','African-published scholarly journals across engineering, science, humanities and development; access varies by journal.','https://www.ajol.info/'],
  ['Directory of Open Access Books','Research libraries','Search peer-reviewed open-access scholarly books across engineering, philosophy, history and African studies.','https://www.doabooks.org/'],
  ['Directory of Open Access Journals','Research libraries','Search open-access scholarly journals and research articles.','https://doaj.org/']];
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL BOOKS & READING ROOM</span><h3>Books, textbooks, manuals & research publications</h3><p>Explore open textbooks, technical references, public-domain archives, academic books and Christian publications. Access and licensing vary by title; follow the publisher or archive terms.</p></div></div><form class="ba-media-search" id="ba-books-filter"><input id="ba-books-query" type="search" placeholder="Filter books by subject, title or publisher…"><button class="btn gold">Find books</button></form><div class="ba-media-filter-row" id="ba-books-categories"><button class="btn gold sm" data-book-category="all">All books</button><button class="btn sm" data-book-category="Engineering & STEM">Engineering & STEM</button><button class="btn sm" data-book-category="Mathematics">Mathematics</button><button class="btn sm" data-book-category="Science">Science</button><button class="btn sm" data-book-category="All disciplines">All disciplines</button><button class="btn sm" data-book-category="History & culture">History & culture</button><button class="btn sm" data-book-category="Christian study">Christian study</button><button class="btn sm" data-book-category="African knowledge & civilization">African knowledge</button><button class="btn sm" data-book-category="Philosophy & design">Philosophy & design</button><button class="btn sm" data-book-category="Research libraries">Research libraries</button></div><div class="ba-media-card-grid" id="ba-books-grid"></div><p class="ba-media-note">This reading room links to legitimate publisher, open-access and archival catalogues. It does not host unauthorised copies of copyrighted books.</p>';
   const grid=$('#ba-books-grid',panel);const renderBooks=(category='all',q='')=>{const uniqueBooks=[...new Map(books.map(x=>[x[0],x])).values()];const rows=uniqueBooks.filter(x=>(category==='all'||(category==='Engineering & STEM'&&/Engineering|Mechanical|Physics/.test(x[1]))||(category==='Mathematics'&&x[1]==='Mathematics')||(category==='Science'&&/Physics|Chemistry|Biology/.test(x[1]))||(category==='All disciplines'&&x[1]==='All disciplines')||(category==='History & culture'&&/Literature|History|Public-domain|Research/.test(x[1]))||(category==='Christian study'&&/Christian|Bible/.test(x[1]))||(category==='African knowledge & civilization'&&/African|History/.test(x[0]+' '+x[1]))||(category==='Philosophy & design'&&/Philosophy|Ubuntu|Design/.test(x[0]+' '+x[1]))||(category==='Research libraries'&&/Library|Journal|Research|Archive|Open Access/.test(x[0]+' '+x[1])))&&(!q||x.join(' ').toLowerCase().includes(q.toLowerCase())));grid.innerHTML=rows.map(x=>'<article class="ba-media-card ba-book-card"><div class="ba-media-resource-type">'+esc(x[1])+'</div><h3>'+esc(x[0])+'</h3><p>'+esc(x[2])+'</p><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="'+esc(x[3])+'" data-ba-media-title="'+esc(x[0])+'">Read in Wonder</button><button class="btn sm" data-ba-media-save-url="'+esc(x[3])+'" data-ba-media-title="'+esc(x[0])+'" data-ba-media-topic="Book / library">Save</button><a class="btn sm" href="'+esc(x[3])+'" target="_blank" rel="noopener noreferrer">Publisher ↗</a></div></article>').join('')||'<div class="ba-media-empty">No matching books. Try another subject or clear the filter.</div>';};renderBooks();$('#ba-books-filter',panel).onsubmit=e=>{e.preventDefault();renderBooks('all',$('#ba-books-query',panel).value.trim());};$('#ba-books-categories',panel).onclick=e=>{const b=e.target.closest('[data-book-category]');if(!b)return;panel.querySelectorAll('[data-book-category]').forEach(x=>x.classList.toggle('gold',x===b));renderBooks(b.dataset.bookCategory,$('#ba-books-query',panel).value.trim());};return;
  }
  if(tab==='projects'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">FROM CONCEPT TO WORKING SYSTEM</span><h3>Guided engineering project pathways</h3><p>Each pathway connects theory, design, CAD, calculations, simulation, project evidence and supervised workshop milestones. Physical fabrication and testing belong in qualified, properly equipped learning environments.</p></div></div><div class="ba-media-card-grid" id="ba-media-project-courses"><div class="ba-media-empty">Loading guided project pathways…</div></div>';
   BW.data('barangel_project_courses',[]).then(rows=>{const box=$('#ba-media-project-courses',panel);if(!box)return;box.innerHTML=(Array.isArray(rows)?rows:[]).map(x=>'<article class="ba-media-card"><div class="ba-media-resource-type">'+esc(x.level||'Guided project')+'</div><h3>'+esc(x.title)+'</h3><p>'+esc(x.summary||'')+'</p><div class="ba-media-resource-meta">'+esc((x.stages||[]).length)+' learning stages · '+esc(x.domains||'Engineering')+'</div><details><summary>View project stages</summary><ol>'+((x.stages||[]).map(s=>'<li><b>'+esc(s.title)+'</b><p>'+esc(s.outcome||'')+'</p><span>'+esc(s.mode||'Study')+'</span></li>').join(''))+'</ol></details><div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-project-search="'+esc(x.search_query||x.title)+'">Find practical media</button></div></article>').join('')||'<div class="ba-media-empty">Project pathways are not available yet.</div>';}).catch(()=>{$('#ba-media-project-courses',panel).innerHTML='<div class="ba-media-empty">Project pathways could not load while offline. Reconnect and retry.</div>'});return;
  }
  if(tab==='articles'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL RESEARCH & TECHNICAL READING</span><h3>Articles, papers, technical reports and research</h3><p>Start with published barAngel, engineering and LoveWorld reading resources below; search open scholarly indexes for more.</p></div></div><div class="ba-media-first-screen-head"><h3>Featured reading</h3><span class="ba-media-note">Publisher-linked articles and research portals</span></div><div id="ba-articles-featured" class="ba-media-card-grid"><div class="ba-media-empty">Loading featured articles and reading resources…</div></div><form class="ba-media-search" id="ba-articles-form"><input id="ba-articles-query" type="search" placeholder="Search: battery storage, engine efficiency, fluid mechanics, African innovation…" required><button class="btn gold">Search research</button></form><div class="ba-media-format-row"><button class="ba-media-format-chip" data-ba-article-topic="mechanical engineering design">Mechanical engineering</button><button class="ba-media-format-chip" data-ba-article-topic="automotive powertrain combustion">Automotive</button><button class="ba-media-format-chip" data-ba-article-topic="renewable energy storage batteries">Energy</button><button class="ba-media-format-chip" data-ba-article-topic="artificial intelligence robotics">AI & robotics</button><button class="ba-media-format-chip" data-ba-article-topic="African appropriate technology water agriculture">African technology</button><button class="ba-media-format-chip" data-ba-article-topic="African civilizations kingdoms Kush Nubia Aksum Mali Great Zimbabwe ironworking architecture">African civilizations</button><button class="ba-media-format-chip" data-ba-article-topic="African philosophy Ubuntu ethics technology design">African philosophy</button><button class="ba-media-format-chip" data-ba-article-topic="African craft metallurgy iron smelting weaving bronze casting">Craft & metallurgy</button></div><div id="ba-articles-results" class="ba-media-card-grid"><div class="ba-media-empty">Search a subject to load research articles and papers.</div></div><p class="ba-media-note">Sources include scholarly indexes and open research repositories. Check publication date, methods, author credentials, licensing and evidence quality before relying on a claim.</p>';
   BW.data('barangel_articles',[]).then(rows=>{const box=$('#ba-articles-featured',panel);if(!box)return;const list=(Array.isArray(rows)?rows:[]).filter(x=>x&&x.approved===true&&safe(x.url));box.innerHTML=list.length?list.map(x=>'<article class="ba-media-card"><div class="ba-media-resource-type">'+esc(x.category||'Article')+' · '+esc(x.source||'Publisher')+'</div><h3>'+esc(x.title||'Reading resource')+'</h3><p>'+esc(x.summary||'Open the original publisher for the complete article.')+'</p>'+(x.body?'<details class="ba-media-article-full"><summary>Read full barAngel article</summary><div>'+esc(x.body).replace(/\\n/g,'<br>')+'</div></details>':'')+'<div class="ba-media-card-actions"><button class="btn gold sm" data-ba-media-open-site="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title||'Reading resource')+'">Read in Wonder</button><a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Publisher ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title||'Article')+'" data-ba-media-topic="Article">Save</button></div></article>').join(''):'<div class="ba-media-empty">No featured articles are currently available. Search the research indexes below.</div>';}).catch(()=>{const box=$('#ba-articles-featured',panel);if(box)box.innerHTML='<div class="ba-media-empty">Featured reading is offline. Use the research search below.</div>';});
   const runArticles=async q=>{const box=$('#ba-articles-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching open research indexes…</div>';try{const data=await BW.api('/api/content/search?q='+encodeURIComponent(q)+'&src=papers',{timeout:35000});const rows=Object.values(data.results||{}).flat().filter(x=>safe(x.url));box.innerHTML=rows.length?rows.slice(0,24).map(x=>'<article class="ba-media-card"><div class="ba-media-resource-type">'+esc(x.source||'Research source')+'</div><h3>'+esc(x.title||'Research record')+'</h3><p>'+esc(x.snippet||x.description||'Open the publisher record for abstract, authors, methods and full text availability.')+'</p><div class="ba-media-card-actions"><a class="btn gold sm" href="'+esc(safe(x.url))+'" target="_blank" rel="noopener noreferrer">Read source ↗</a><button class="btn sm" data-ba-media-save-url="'+esc(safe(x.url))+'" data-ba-media-title="'+esc(x.title||'Research record')+'" data-ba-media-topic="Research article">Save</button></div></article>').join(''):'<div class="ba-media-empty">No papers were returned. Try a broader search or another research topic.</div>';}catch(_){box.innerHTML='<div class="ba-media-empty">Research search is unavailable right now. Open the free research libraries in the Learning Library.</div>';}}; 
   $('#ba-articles-form',panel).onsubmit=e=>{e.preventDefault();runArticles($('#ba-articles-query',panel).value.trim());};
   panel.addEventListener('click',e=>{const b=e.target.closest('[data-ba-article-topic]');if(!b)return;$('#ba-articles-query',panel).value=b.dataset.baArticleTopic;runArticles(b.dataset.baArticleTopic);});
   return;
  }
  if(tab==='learning'){
   panel.innerHTML='<div class="ba-media-feed-head"><div><span class="ba-media-network-kicker">BARANGEL OPEN KNOWLEDGE ARCHIVE</span><h3>Engineering leads. Every field of knowledge is welcome.</h3><p>Explore free courses, textbooks, craft archives, AI labs, historical technologies, Bible-world studies and independent research. Compare explanations, inspect original sources and test claims rather than accepting a headline.</p></div></div><div class="ba-media-filter-row" id="ba-media-discipline-filters"><button class="btn gold sm" data-ba-media-discipline="all">All subjects</button><button class="btn sm" data-ba-media-discipline="Engineering & Craft">Engineering & craft</button><button class="btn sm" data-ba-media-discipline="STEM foundations">STEM foundations</button><button class="btn sm" data-ba-media-discipline="AI & Computing">AI & computing</button><button class="btn sm" data-ba-media-discipline="Life & Earth Sciences">Life & earth</button><button class="btn sm" data-ba-media-discipline="Bible & Engineering">Bible & engineering</button><button class="btn sm" data-ba-media-discipline="Independent Research & Claims">Independent research</button><button class="btn sm" data-ba-media-discipline="African & Craft Knowledge">African history, philosophy & craft</button></div><div class="ba-media-card-grid" id="ba-media-learning-resources"><div class="ba-media-empty">Loading expanded learning catalogue…</div></div>';
   BW.data('learning_resources',[]).then(rows=>{
    const box=$('#ba-media-learning-resources',panel);if(!box)return;
    let all=Array.isArray(rows)?rows.slice():[],current='all';
    const render=discipline=>{current=discipline;const selected=discipline==='all'?all:all.filter(x=>x.discipline===discipline);box.innerHTML=resourceCards(selected)||'<div class="ba-media-empty">No resources in this subject yet. Explore another subject or search the wider catalogue.</div>';};
    const filters=$('#ba-media-discipline-filters',panel);
    filters?.addEventListener('click',e=>{const b=e.target.closest('[data-ba-media-discipline]');if(!b)return;filters.querySelectorAll('button').forEach(x=>x.classList.toggle('gold',x===b));render(b.dataset.baMediaDiscipline);});
    render('all');
    // Enrich the already-visible bundled catalogue in the background. If the
    // cloud is offline, cached public resources are merged without blocking the page.
    (async()=>{
     let shared=[];
     try{
      if(BW.supabase&&typeof BW.supabase.resources==='function'){
       const records=await Promise.race([BW.supabase.resources(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('catalogue timeout')),6500))]);
       shared=(Array.isArray(records)?records:[]).filter(x=>safe(x.url)).map(x=>({id:'shared-'+x.id,title:x.title,category:x.category,discipline:x.category,description:x.description||'',url:safe(x.url),access:x.access||'Free access',provider:'Shared barAngel resource catalogue',license_note:x.license_note||'Check publisher terms'}));
       try{localStorage.setItem('ba_shared_resource_catalog_v1',JSON.stringify(shared));}catch(_){}
      }
     }catch(_){try{const cached=JSON.parse(localStorage.getItem('ba_shared_resource_catalog_v1')||'[]');if(Array.isArray(cached))shared=cached;}catch(__){}}
     const seen=new Set(all.map(x=>safe(x.url)).filter(Boolean));
     all=all.concat(shared.filter(x=>!seen.has(x.url)));
     render(current);
    })();
   }).catch(()=>{$('#ba-media-learning-resources').innerHTML='<div class="ba-media-empty">The bundled learning catalogue could not be loaded. Reconnect and refresh the app.</div>'});
   return;
  }
  if(tab==='images'){panel.innerHTML='<form class="ba-media-search" id="ba-media-image-form"><input id="ba-media-image-query" type="search" placeholder="Search open images: turbines, engines, African architecture, diagrams…" required><button class="btn gold">Find images</button></form><div class="ba-media-card-grid" id="ba-media-image-results"></div><p class="ba-media-note">Image results are from Wikimedia Commons. Open each item to inspect its source and licence before reuse.</p>';$('#ba-media-image-form',panel).onsubmit=e=>{e.preventDefault();searchImages($('#ba-media-image-query',panel).value.trim(),panel)};return}
  if(tab==='channels'){
   panel.innerHTML='<div class="ba-media-card-grid" id="ba-media-channel-results"><div class="ba-media-empty">Loading approved channels…</div></div>';
   const loadChannels=async()=>{let rows=await BW.data('barangel_channels',[]);if(!Array.isArray(rows)||!rows.length){try{const response=await fetch('data/barangel_channels.json?media='+Date.now(),{cache:'no-store'});if(response.ok)rows=await response.json();}catch(_){rows=[];}}return Array.isArray(rows)?rows:[];};
   loadChannels().then(rows=>{const list=rows.filter(x=>x&&x.approved===true&&safe(x.url));const box=$('#ba-media-channel-results',panel);if(!box)return;const card=x=>{const id=ytId(x),embed=safe(x.embed_url||'');const playable=!!embed;const action=embed?'<button class="btn gold sm" data-ba-media-play-url="'+esc(embed)+'" data-ba-media-source-url="'+esc(x.url)+'" data-ba-media-source="'+esc(x.platform||'')+'" data-ba-media-title="'+esc(x.title)+'">Play published playlist</button>':'<button class="btn gold sm" data-ba-media-open-browser="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Open channel</button>';return '<article class="ba-media-card">'+(id?'<img class="ba-media-thumb" loading="lazy" src="https://img.youtube.com/vi/'+esc(id)+'/mqdefault.jpg" alt="">':'')+'<h3>'+esc(x.title)+'</h3><p>'+esc(x.description||'')+'</p><div class="ba-media-card-actions">'+action+'<button class="btn sm" data-ba-media-open-browser="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'">Wonder Browser</button><button class="btn sm" data-ba-media-save-url="'+esc(x.url)+'" data-ba-media-title="'+esc(x.title)+'" data-ba-media-topic="'+esc(x.category||'Channel')+'">Save</button></div>'+(playable?'<p class="ba-media-note">This opens the publisher&#39;s configured playlist inside Wonder. Use the original channel link to choose live or on-demand programmes; publisher restrictions may still apply.</p>':'<p class="ba-media-note">This is a channel or publisher portal, not a direct video stream. Open it to choose its live programme or on-demand video.</p>')+'</article>';};const own=list.filter(x=>x.source_type==='barAngel first-party'),other=list.filter(x=>x.source_type!=='barAngel first-party');box.innerHTML=(own.length?'<section class="ba-media-channel-group"><h3>My barAngel Official Channels</h3><p class="ba-media-note">Your YouTube, Instagram and TikTok profile links are kept together here.</p><div class="ba-media-card-grid">'+own.map(card).join('')+'</div></section>':'')+'<section class="ba-media-channel-group"><h3>Approved Learning & Broadcast Sources</h3><div class="ba-media-card-grid">'+other.map(card).join('')+'</div></section>'||'<div class="ba-media-empty">The catalogue is temporarily unavailable. Open the learning video library or try again online.</div>'}).catch(()=>{$('#ba-media-channel-results',panel).innerHTML='<div class="ba-media-empty">Channel catalogue could not load. Try again when the connection is available.</div>'});return;
  }
  renderSaved(section);panel.innerHTML='<h3>Saved videos, images and courses</h3><div class="ba-media-saved" id="ba-media-saved"></div>';renderSaved(section);
 }
 async function searchSocial(q,source,panel){
  const box=$('#ba-social-results',panel);if(!box||!q)return;
  box.innerHTML='<div class="ba-media-empty">Searching public educational posts across '+esc(source==='social'?'TikTok, Instagram and Telegram':source)+'…</div>';
  const faithQuery=/\b(loveworld|love world|pastor chris|chris oyakhilome|rhapsody|christian|jesus|bible|sermon|gospel|faith|ministry|church|worship|prayer)\b/i.test(q);
  const education=faithQuery?' LoveWorld Pastor Chris Chris Oyakhilome messages sermons teachings Rhapsody of Realities Christian ministry':' educational engineering science technology tutorial lesson course lecture workshop practical project';
  const excluded=/\b(casino|betting|gambling|adult|dating|giveaway|crypto pump)\b/i;
  const relevant=/\b(education|educational|engineering|science|technology|tutorial|lesson|course|lecture|workshop|learning|robotics|mechanical|python|fabrication|manufacturing|electronics|physics|chemistry|mathematics|innovation|agriculture|coding|design|build|project|loveworld|love world|pastor chris|chris oyakhilome|rhapsody|christian|jesus|bible|sermon|gospel|faith|ministry|church|worship|prayer|teaching|message)\b/i;
  try{
   const data=await BW.api('/api/content/search?q='+encodeURIComponent(q+education)+'&src='+encodeURIComponent(source),{timeout:60000});
   const rows=Object.values(data.results||{}).flat().filter(x=>{
    const platform=String(x.platform||'').toLowerCase(),text=String(x.title||'')+' '+String(x.snippet||'');
    return ['instagram','tiktok','telegram'].includes(platform)&&x.kind==='social'&&!excluded.test(text)&&(relevant.test(text)||q.split(/\s+/).some(w=>w.length>3&&text.toLowerCase().includes(w.toLowerCase())));
   });
   renderVideoRows(rows,box,q);
   const searchLinks='<div class="ba-media-first-screen-links"><a class="btn sm" href="https://www.tiktok.com/search?q='+encodeURIComponent(q+' education tutorial')+'" target="_blank" rel="noopener noreferrer">TikTok search ↗</a><a class="btn sm" href="https://www.instagram.com/explore/search/keyword/?q='+encodeURIComponent(q+' education')+'" target="_blank" rel="noopener noreferrer">Instagram search ↗</a><a class="btn sm" href="https://www.google.com/search?q='+encodeURIComponent('site:t.me/s '+q+' education tutorial')+'" target="_blank" rel="noopener noreferrer">Telegram public search ↗</a></div>';
   box.insertAdjacentHTML('beforeend',searchLinks);
   if(!rows.length)box.insertAdjacentHTML('afterbegin','<div class="ba-media-empty">No indexed individual posts matched this search yet. Use the official platform search links below; results depend on each platform’s public indexing and availability.</div>');
  }catch(err){box.innerHTML='<div class="ba-media-empty">Social search is temporarily unavailable. Try again or use the official platform search links.</div>';}
 }
 async function searchVideos(q,panel,target){
  const box=target||$('#ba-media-video-results',panel);if(!box||!q)return;box.innerHTML='<div class="ba-media-empty">Searching connected educational video sources…</div>';
  try{
   const data=await BW.api('/api/content/search?q='+encodeURIComponent(q+' hands-on practical project build animation documentary course')+'&src=all',{timeout:90000});
   const rows=Object.values(data.results||{}).flat();
   renderVideoRows(rows,box,q);
  }catch(err){box.innerHTML='<div class="ba-media-empty">The multi-source video search service is unavailable. Your curated learning resources remain available; try again when connected.</div>'}
 }
 async function searchImages(q,panel,target){
  const box=target||$('#ba-media-image-results',panel);if(!box||!q)return;
  box.innerHTML='<div class="ba-media-empty">Searching Openverse and Wikimedia Commons for licensed visual references…</div>';
  const render=rows=>{
   box.innerHTML=rows.length?rows.slice(0,18).map(x=>{
    const thumb=safe(x.thumb||x.thumbnail||x.image_url),original=safe(x.url||x.source_url);
    if(!thumb)return '';
    const title=x.title||'Open image reference',license=x.license||x.license_version||'Check source licence',creator=x.attribution||x.creator||'';
    return '<article class="ba-media-card"><img class="ba-media-thumb" loading="lazy" src="'+esc(thumb)+'" alt="'+esc(title)+'" title="'+esc([license,creator,original].filter(Boolean).join(' · '))+'"><h3>'+esc(title)+'</h3><p>'+esc(x.provider||x.source||'Open image index')+' · '+esc(license)+(creator?' · '+esc(creator):'')+'</p><div class="ba-media-card-actions">'+(original?'<a class="btn gold sm" href="'+esc(original)+'" target="_blank" rel="noopener noreferrer">View source & licence ↗</a>':'')+(original?'<button class="btn sm" data-ba-media-save-url="'+esc(original)+'" data-ba-media-title="'+esc(title)+'" data-ba-media-topic="Image reference">Save reference</button>':'')+'</div></article>';
   }).join(''):'<div class="ba-media-empty">No image results found. Try another phrase.</div>';
  };
  try{
   const data=await BW.api('/api/content/search?q='+encodeURIComponent(q)+'&src=images',{timeout:35000});
   const rows=Object.values(data.results||{}).flat().filter(x=>x&&(x.thumb||x.thumbnail||x.image_url));
   if(rows.length){render(rows);return;}
  }catch(_){}
  try{
   const url='https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch='+encodeURIComponent(q)+'&gsrnamespace=6&gsrlimit=18&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=720&format=json&origin=*';
   const res=await fetch(url,{headers:{Accept:'application/json'}});if(!res.ok)throw new Error('Image search unavailable');
   const data=await res.json();
   const rows=Object.values(data.query?.pages||{}).filter(x=>x.imageinfo?.[0]?.thumburl).map(x=>{const info=x.imageinfo[0],meta=info.extmetadata||{};return{title:x.title.replace(/^File:/,''),thumb:info.thumburl,url:info.descriptionurl||info.url,provider:'Wikimedia Commons',license:meta.LicenseShortName?.value||'Check source licence',attribution:meta.Artist?.value||''}});
   render(rows);
  }catch(_){box.innerHTML='<div class="ba-media-empty">Online image search could not connect. You can still browse <a href="https://commons.wikimedia.org/" target="_blank" rel="noopener">Wikimedia Commons ↗</a> or <a href="https://openverse.org/" target="_blank" rel="noopener">Openverse ↗</a>.</div>';}
 }
 function onClick(e){
  const go=e.target.closest('[data-ba-media-go]');if(go){BW.go(go.dataset.baMediaGo);return}
  const tab=e.target.closest('[data-ba-media-tab]');if(tab){showTab(tab.closest('.ba-media-network'),tab.dataset.baMediaTab);return}
  const socialTopic=e.target.closest('[data-ba-social-topic]');if(socialTopic){const panel=socialTopic.closest('#ba-media-panel');const input=$('#ba-social-query',panel);if(input)input.value=socialTopic.dataset.baSocialTopic;searchSocial(socialTopic.dataset.baSocialTopic,$('#ba-social-source',panel).value,panel);return}
  const topic=e.target.closest('[data-ba-media-topic]');if(topic){const panel=topic.closest('#ba-media-panel');const input=$('#ba-media-video-query',panel);if(input)input.value=topic.dataset.baMediaTopic;searchVideos(topic.dataset.baMediaTopic,panel);$('#ba-media-video-results',panel)?.scrollIntoView({behavior:'smooth',block:'start'});return}
  const format=e.target.closest('[data-ba-media-format]');if(format){const panel=format.closest('#ba-media-panel'),input=$('#ba-media-video-query',panel);const base=(input&&input.value.trim())||'engineering technology course';if(input)input.value=base+' '+format.dataset.baMediaFormat;searchVideos(base+' '+format.dataset.baMediaFormat,panel);return}
  const courseVideo=e.target.closest('[data-ba-course-video],[data-ba-course-videos]');
  if(courseVideo){const q=courseVideo.dataset.baCourseVideo||courseVideo.dataset.baCourseVideos;const section=courseVideo.closest('.ba-media-network');showTab(section,'videos');const p=$('#ba-media-panel',section),input=$('#ba-media-video-query',p);if(input)input.value=q;searchVideos(q,p);return}
  const courseTutor=e.target.closest('[data-ba-course-tutor]');
  if(courseTutor){const rows=courseTutor.closest('#ba-media-panel')._baCourseRows||[];const c=rows.find(x=>x.id===courseTutor.dataset.baCourseTutor);if(c)BW.ask('You are the barAngel Virtual University course self-tutor. Teach the course in order, from first principles, with definitions, diagrams, formulas and SI units, worked examples, workshop tasks, project checkpoints, quizzes and a final assessment. Distinguish verified source material from your explanations; do not claim to have watched a video or read a book unless its content is available. Course: '+c.title+'\\nCategory: '+c.category+'\\nModules: '+c.modules.map(x=>x.title).join(' → ')+'\\nFree source links: '+c.resources.map(x=>x.title+' '+x.url).join(' | '),{mode:'study',agent:{id:'barangel-course-self-tutor',name:'barAngel Course Self-Tutor'}});return}
  const courseSource=e.target.closest('[data-ba-course-source]');
  if(courseSource){if(BW.browser)BW.browser.open(courseSource.dataset.baCourseSource,courseSource.dataset.baCourseSourceTitle);else window.open(courseSource.dataset.baCourseSource,'_blank','noopener');return}
  const galleryVideo=e.target.closest('[data-ba-gallery-video]');if(galleryVideo){const panel=galleryVideo.closest('#ba-media-panel'),box=panel.querySelector('#ba-gallery-video-results');panel.querySelector('#ba-gallery-video-query').value=galleryVideo.dataset.baGalleryVideo;searchVideos(galleryVideo.dataset.baGalleryVideo,box);return}
  const galleryImage=e.target.closest('[data-ba-gallery-image]');if(galleryImage){const panel=galleryImage.closest('#ba-media-panel'),box=panel.querySelector('#ba-gallery-image-results');panel.querySelector('#ba-gallery-image-query').value=galleryImage.dataset.baGalleryImage;searchImages(galleryImage.dataset.baGalleryImage,box);return}
  const projectSearch=e.target.closest('[data-ba-media-project-search]');if(projectSearch){openTopic(projectSearch.dataset.baMediaProjectSearch);return}
  const refresh=e.target.closest('[data-ba-media-refresh]');if(refresh){discoverRecommendations(refresh.closest('.ba-media-network'),true);return}
  const more=e.target.closest('[data-ba-media-more]');if(more){const box=more.parentElement.parentElement;renderVideoRows(box._baMediaRows||[],box,box._baMediaQuery||'',(box._baMediaPage||1)+1);return}
  const study=e.target.closest('[data-ba-media-study-url]');if(study){BW.ask('You are the barAngel Study Tutor. Study this resource through the barAngel knowledge approach: practical skill, first principles, transparent reasoning, biblical and historical context where relevant, and open comparison of different explanations. First try to obtain or verify a transcript or readable source text. Never claim to have watched or read material you cannot access. If a transcript/text is available, teach it in sequence with key terms, tools, equations, step-by-step process, practical application, limitations and a short knowledge check. If not, clearly label the response metadata-based and do not invent lesson contents. Topic: '+study.dataset.baMediaStudyTopic+'\nTitle: '+study.dataset.baMediaStudyTitle+'\nSource: '+study.dataset.baMediaStudySource+'\nURL: '+study.dataset.baMediaStudyUrl,{mode:'study',agent:{id:'ba-media-study-tutor',name:'barAngel Study Tutor'}});return}
  const play=e.target.closest('[data-ba-media-play]');if(play){playInline(play.dataset.baMediaPlay,play.dataset.baMediaTitle,play.closest('#ba-media-panel'),play.dataset.baMediaTopic);return}
  const playlist=e.target.closest('[data-ba-media-play-url]');if(playlist){const panel=playlist.closest('#ba-media-panel');panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">BARANGEL CHANNEL PLAYER</span><h3>'+esc(playlist.dataset.baMediaTitle)+'</h3></div><button class="btn sm" data-ba-media-tab="channels">← Back to channels</button></div><iframe class="ba-media-frame" src="'+esc(playlist.dataset.baMediaPlayUrl)+'" title="'+esc(playlist.dataset.baMediaTitle)+'" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><p class="ba-media-note">If this broadcaster blocks embedded playback, open it in Wonder Browser or its official website.</p>';return};
  const channelPlay=e.target.closest('[data-ba-media-play-channel]');if(channelPlay){const url=safe(channelPlay.dataset.baMediaPlayChannel);if(!url)return;if(BW.universalPlayer){BW.universalPlayer.open({url:url,title:channelPlay.dataset.baMediaTitle||'Video channel',source:'youtube'});return;}const panel=channelPlay.closest('#ba-media-panel');if(!panel)return;panel.innerHTML='<div class="ba-media-player-head"><div><span class="ba-media-network-kicker">BARANGEL CHANNEL PLAYER</span><h3>'+esc(channelPlay.dataset.baMediaTitle)+'</h3></div><button class="btn sm" data-ba-media-tab="channels">← Back to channels</button></div><iframe class="ba-media-frame" src="'+esc(url)+'" title="'+esc(channelPlay.dataset.baMediaTitle)+' live channel" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe><div class="ba-media-embed-fallback"><b>Trying the channel live destination.</b><p>If the channel is not live or the publisher blocks embedding, use the direct channel link.</p><div class="ba-media-card-actions"><a class="btn gold sm" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">Open live channel ↗</a><button class="btn sm" data-ba-media-open-browser="'+esc(url)+'" data-ba-media-title="'+esc(channelPlay.dataset.baMediaTitle)+'">Open in Wonder Browser</button></div></div>';return}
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
  show(sub) {
   const root = $('#v-mediahub');
   if (!root) return;
   root.innerHTML = '<header class="ba-media-page-head"><span class="ba-media-network-kicker">BARANGEL · SHAMAYIM MEDIA</span><h1>Media & Live Channels</h1><p>Watch learning videos, explore visual references, and open official LoveWorld and barAngel channels. External broadcasters may restrict in-app playback, so every channel keeps its official source link.</p></header>';
   build(root);
   if(sub==='courses')showTab($('#ba-media-network',root),'courses');
  }
 };

 // Channels is a separate first-class destination in the parent architecture.
 // Reuse the existing approved-channel catalogue and playback actions rather than
 // creating a second, drifting channel implementation.
 BW.views.channels = {
  init() {},
  show() {
   const root = $('#v-channels');
   if (!root) return;
   root.innerHTML = '<header class="ba-media-page-head"><span class="ba-media-network-kicker">BARANGEL · APPROVED SOURCES</span><h1>Channels & Learning Sources</h1><p>Browse approved broadcasters, engineering channels and learning publishers. Play supported media here or open the original source when a provider restricts embedding.</p></header>';
   build(root);
   const section = $('#ba-media-network', root);
   if (section) showTab(section, 'channels');
  }
 };
 const oldUni=BW.views.university&&BW.views.university.show;
 if(BW.views.university&&oldUni)BW.views.university.show=function(...args){oldUni.apply(this,args);decorateStudyTriggers();setTimeout(decorateStudyTriggers,80);};
 const oldWork=BW.views.workshops&&BW.views.workshops.show;
 if(BW.views.workshops&&oldWork)BW.views.workshops.show=function(...args){oldWork.apply(this,args);decorateStudyTriggers();setTimeout(decorateStudyTriggers,80);};
 document.addEventListener('DOMContentLoaded',()=>{const root=$('#v-university');if(root)new MutationObserver(decorateStudyTriggers).observe(root,{childList:true,subtree:true})},{once:true});
 window.BA_MEDIA_NETWORK={searchVideos,searchImages,openTopic,refresh:decorateStudyTriggers};
})();
