/* barAngel Library + Wonder Browser — editable resources and learning-first web research */
(function(){
 'use strict';
 const BW=window.BW,$=BW.$,esc=BW.esc;if(!BW||!$)return;
 const KEY='bw_barangel_library_v1',IMAGE_KEY='bw_barangel_image_vault_v1',TYPES=[['story','Stories'],['book','Books'],['article','Articles'],['publication','Publications'],['course','Courses'],['project','Projects'],['platform','Platforms'],['video','Videos'],['other','Other']];
 let items=load(),imageItems=loadImages(),links=[],activeTab='library',filter='all',query='',pendingReader=null,pendingSearch='';
 function load(){try{const x=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(x)?x.filter(v=>v&&v.id&&v.title):[];}catch(_){return[];}}
 function persist(){try{localStorage.setItem(KEY,JSON.stringify(items));}catch(_){BW.toast('Library storage is full. Export your library and remove large entries.');}}
 function loadImages(){try{const x=JSON.parse(localStorage.getItem(IMAGE_KEY)||'[]');return Array.isArray(x)?x.filter(v=>v&&v.path&&v.title):[];}catch(_){return[];}}
 function persistImages(){try{localStorage.setItem(IMAGE_KEY,JSON.stringify(imageItems));}catch(_){BW.toast('Image index is full. Remove unused image entries or export the index.');}}
 window.BAImageVault={
  all:()=>imageItems.slice(),
  find:async(query)=>{
   const tokens=String(query||'').toLowerCase().split(/[^a-z0-9]+/).filter(w=>w.length>2&&!['the','and','for','with','from','image','photo','visual','diagram','study'].includes(w));
   if(!tokens.length||!imageItems.length||!BW.supabase||typeof BW.supabase.signedFileUrl!=='function')return null;
   const ranked=imageItems.map(item=>{
    const title=String(item.title||'').toLowerCase(),tags=String(item.tags||'').toLowerCase(),category=String(item.category||'').toLowerCase();
    let score=0;
    tokens.forEach(word=>{if(title.includes(word))score+=6;if(tags.includes(word))score+=3;if(category.includes(word))score+=2;});
    const phrase=tokens.join(' ');if(title.includes(phrase))score+=12;
    if(/transmission|gearbox|differential|clutch|driveshaft/.test(phrase)&&/transmission|gearbox|differential|drivetrain/.test(title+' '+tags))score+=8;
    if(/engine|piston|combustion|automotive/.test(phrase)&&/engine|piston|automotive|motor/.test(title+' '+tags))score+=8;
    if(/weld|braz|fabricat/.test(phrase)&&/weld|braz|fabricat/.test(title+' '+tags))score+=8;
    return {item,score};
   }).sort((a,b)=>b.score-a.score);
   const hit=ranked[0]&&ranked[0].score>=6?ranked[0].item:null;
   if(!hit)return null;
   let review_note='';
   if(/automotive engine technology study guide/i.test(hit.title||''))review_note='Technical note: this guide presents a general SI four-stroke intake. A CI diesel normally inducts air only and injects fuel near the end of compression; use the separate SI/CI comparison for that distinction. Verify timing, oil pressure and service intervals against the exact engine manual.';
   else if(/automotive power transmission study guide|power transmission systems infographic|power transmission atlas/i.test(hit.title||''))review_note='Formula check: for the common reduction-ratio convention, i = n_in/n_out = z_out/z_in. n_out/n_in is the inverse speed ratio. State the convention before substituting values.';
   else if(/welding and brazing study guide/i.test(hit.title||''))review_note='Terminology and safety check: use “oxy-fuel welding” rather than “oxygen welding”. Cylinder-fire response must follow local emergency procedures and trained supervision; do not treat this poster as an emergency-response instruction. Confirm whether a condenser repair is approved for the actual refrigerant system and pressure rating.';
   try{return{url:await BW.supabase.signedFileUrl(hit.path,86400),source:'Your barAngel Image Vault',license:'User supplied',provider:'Your Library',creator:'barAngel Library',title:hit.title,review_note};}catch(_){return null;}
  }
 };
 function cleanUrl(raw){try{const u=new URL(String(raw||''));return /^https?:$/.test(u.protocol)?u.href:'';}catch(_){return'';}}
 function label(k){return(TYPES.find(x=>x[0]===k)||TYPES[8])[1];}
 function id(){return (window.crypto&&window.crypto.randomUUID)?window.crypto.randomUUID():'ba-'+Date.now()+'-'+Math.random().toString(36).slice(2);}
 function add(data){const item={id:data.id||id(),type:TYPES.some(x=>x[0]===data.type)?data.type:'other',title:String(data.title||'Untitled').trim().slice(0,160),url:cleanUrl(data.url),collection:String(data.collection||'My Library').trim().slice(0,80)||'My Library',creator:String(data.creator||'').trim().slice(0,120),notes:String(data.notes||'').trim().slice(0,2500),createdAt:data.createdAt||new Date().toISOString(),updatedAt:new Date().toISOString()};if(!item.title)return null;const n=items.findIndex(x=>x.id===item.id);if(n>=0)items[n]=item;else items.unshift(item);persist();return item;}
 function open(url,title){const u=cleanUrl(url);if(!u){BW.toast('Enter a valid http or https address.');return;}pendingReader={url:u,title:title||u};pendingSearch='';BW.go('library','browser');}
 BW.library={add,all:()=>items.slice(),open,remove:key=>{items=items.filter(x=>x.id!==key);persist();renderLibrary();}};
 BW.browser={launch:()=>{pendingReader=null;pendingSearch='';BW.go('library','browser');},open,search:q=>{pendingReader=null;pendingSearch=String(q||'');BW.go('library','browser');}};
 /* ---------- keep videos and reading material inside Wonder ---------- */
 const NEEDS_OWN_TAB=/(^|\.)(chatgpt\.com|claude\.ai|gemini\.google\.com|chat\.deepseek\.com|chat\.qwen\.ai|chat\.mistral\.ai|copilot\.microsoft\.com|accounts\.google\.com|colab\.research\.google\.com|kaggle\.com|github\.com|wa\.me|whatsapp\.com|t\.me)$/i;
 function embedUrl(u){
  const h=u.hostname.replace(/^(www|m)\./,''),path=u.pathname;let m;
  if(h==='youtube.com'||h==='youtu.be'||h==='youtube-nocookie.com'){
   const id=h==='youtu.be'?path.slice(1):(u.searchParams.get('v')||((path.match(/^\/(?:shorts|embed|live)\/([\w-]{11})/)||[])[1]));
   const at=String(u.searchParams.get('t')||u.searchParams.get('start')||'').match(/^(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?$/);
   const start=at?(+at[1]||0)*3600+(+at[2]||0)*60+(+at[3]||0):0;
   if(id&&/^[\w-]{11}$/.test(id))return 'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0'+(start?'&start='+start:'');
   const list=u.searchParams.get('list');
   return list?'https://www.youtube.com/embed/videoseries?list='+encodeURIComponent(list):'';
  }
  if(h==='vimeo.com'&&(m=path.match(/^\/(\d+)/)))return 'https://player.vimeo.com/video/'+m[1];
  if(h==='dailymotion.com'&&(m=path.match(/^\/video\/([a-z0-9]+)/i)))return 'https://www.dailymotion.com/embed/video/'+m[1];
  if(h==='archive.org'&&(m=path.match(/^\/details\/([^/]+)/)))return 'https://archive.org/embed/'+m[1];
  if(h==='player.vimeo.com'&&path.startsWith('/video/'))return u.href;
  if((h==='dailymotion.com'||h==='archive.org')&&path.startsWith('/embed/'))return u.href;
  return '';
 }
 document.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.shiftKey)return;
  const a=e.target.closest&&e.target.closest('a[target="_blank"][href]');
  // Links inside the reader or a popup are the deliberate way out to the original site.
  if(!a||a.hasAttribute('download')||a.closest('#v-library,.overlay,[data-external]'))return;
  let u;try{u=new URL(a.href,location.href);}catch(_){return;}
  if(!/^https?:$/.test(u.protocol)||u.origin===location.origin||NEEDS_OWN_TAB.test(u.hostname))return;
  const title=(a.querySelector('strong,b,h3,h4')||a).textContent.trim().slice(0,120)||u.hostname;
  // Links that say they lead to the source keep doing that.
  if(/original|open on |publisher|official site|source site/i.test(a.textContent))return;
  const frame=embedUrl(u),file=/\.(mp4|webm|m4v)$/i.test(u.pathname);
  e.preventDefault();
  if(!frame&&!file){open(u.href,title);return;}
  const media=file?'<video src="'+esc(u.href)+'" controls autoplay playsinline style="width:100%;border-radius:12px"></video>'
   :'<iframe src="'+esc(frame)+'" title="'+esc(title)+'" style="width:100%;aspect-ratio:16/9;border:0;border-radius:12px" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
  BW.sheet('<h3 class="gold">'+esc(title)+'</h3>'+media+'<p><a class="btn sm" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">Original site ↗</a></p>');
 });
 function init(){
  render();
  BW.data('barangel_links',[]).then(data=>{
   links=Array.isArray(data)?data.slice():[];
   if(activeTab==='discover')tab('discover');
   const updateStats=()=>{const stat=document.querySelector('.ba-library-stats');if(stat){const count=stat.querySelector('b:last-child');if(count)count.innerHTML=links.length+'<small>CURATED LINKS</small>';}}
   updateStats();
   // Public Supabase catalogue enriches the bundled directory asynchronously;
   // the local directory is visible immediately and remains usable offline.
   (async()=>{
    let shared=[];
    try{
     if(BW.supabase&&typeof BW.supabase.resources==='function'){
      const rows=await Promise.race([BW.supabase.resources(),new Promise((_,reject)=>setTimeout(()=>reject(new Error('catalogue timeout')),6500))]);
      shared=(Array.isArray(rows)?rows:[]).filter(x=>cleanUrl(x.url)).map(x=>({id:'supabase-'+x.id,name:x.title,group:x.category||'Shared learning resources',url:cleanUrl(x.url),description:[x.description,x.access||'Free access',x.license_note].filter(Boolean).join(' · '),source:'Supabase public resource catalogue'}));
      try{localStorage.setItem('ba_shared_resource_catalog_v1',JSON.stringify(shared));}catch(_){}
     }
    }catch(_){try{const cached=JSON.parse(localStorage.getItem('ba_shared_resource_catalog_v1')||'[]');if(Array.isArray(cached))shared=cached;}catch(__){}}
    const seen=new Set(links.map(x=>cleanUrl(x.url)).filter(Boolean));
    links=links.concat(shared.filter(x=>!seen.has(x.url)));
    const priority=x=>/engineering|mechanical|automotive|electrical|energy|cad|manufactur|program|ai|robot|stem|science|course|simulation/i.test(x.group+' '+x.name)?0:/bible|loveworld|scripture/i.test(x.group+' '+x.name)?2:1;
    links.sort((a,b)=>priority(a)-priority(b));
    if(activeTab==='discover')tab('discover');
    updateStats();
   })();
  }).catch(()=>{links=[];});
 }
 function render(){const root=$('#v-library');if(!root)return;root.innerHTML='<header class="ba-library-hero"><span class="ba-library-kicker">BARANGEL KNOWLEDGE NETWORK</span><h1>Library & Wonder Browser</h1><p>Your personal saved items live on this device. Shared Channels & Content is owner-approved and read-only to visitors. Browse approved stories, books, articles, publications, courses and projects.</p><div class="ba-library-stats"><b>'+items.length+'<small>YOUR SAVED ITEMS</small></b><b>'+new Set(items.map(x=>x.collection)).size+'<small>COLLECTIONS</small></b><b>'+links.length+'<small>CURATED LINKS</small></b></div></header><nav class="ba-library-tabs"><button data-tab="library">My Library</button><button type="button" data-open-channels>Channels & TV</button><button data-tab="browser">Wonder Browser</button><button data-tab="discover">Discover</button><button data-tab="images">Image Vault</button></nav><section id="ba-library-panel"></section>';root.querySelector('.ba-library-tabs').onclick=e=>{if(e.target.closest('[data-open-channels]')){BW.go('channels');return;}const b=e.target.closest('[data-tab]');if(b)tab(b.dataset.tab);};tab(activeTab);}
 function tab(name){activeTab=name;const root=$('#v-library');if(!root)return;root.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('on',b.dataset.tab===name));const p=$('#ba-library-panel');if(name==='library')renderLibrary(p);else if(name==='browser')renderBrowser(p);else if(name==='images')renderImageVault(p);else renderDiscover(p);}
 function renderLibrary(p){if(!p)return;const rows=items.filter(x=>(filter==='all'||x.type===filter)&&(!query||[x.title,x.collection,x.creator,x.notes].join(' ').toLowerCase().includes(query.toLowerCase())));p.innerHTML='<div class="ba-library-tools"><input id="ba-library-search" type="search" placeholder="Search your library…" value="'+esc(query)+'"><select id="ba-library-filter"><option value="all">All types</option>'+TYPES.map(x=>'<option value="'+x[0]+'" '+(filter===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select><button class="btn gold" id="ba-library-add">＋ Add resource</button><button class="btn" id="ba-library-export">Export JSON</button><button class="btn" id="ba-library-import">Import JSON</button><input type="file" id="ba-library-file" accept="application/json,.json" hidden></div><div id="ba-library-form-slot"></div><div class="ba-library-grid">'+(rows.length?rows.map(x=>'<article class="ba-library-card"><div class="ba-library-card-top"><span>'+esc(label(x.type))+'</span><small>'+esc(x.collection)+'</small></div><h3>'+esc(x.title)+'</h3>'+(x.creator?'<p>By '+esc(x.creator)+'</p>':'')+(x.notes?'<p>'+esc(x.notes)+'</p>':'')+'<div class="ba-library-card-actions">'+(x.url?'<button class="btn gold sm" data-open-item="'+esc(x.id)+'">Open in Wonder</button>':'')+'<button class="btn sm" data-edit-item="'+esc(x.id)+'">Edit</button><button class="btn sm danger" data-delete-item="'+esc(x.id)+'">Remove</button></div></article>').join(''):'<div class="ba-library-empty"><h3>Your library is ready</h3><p>Add stories, books, articles, publications, courses, projects or websites. You control their names, types, collections and notes.</p><button class="btn gold" id="ba-library-add-empty">Add your first resource</button></div>')+'</div>';
  $('#ba-library-search',p).oninput=e=>{query=e.target.value;renderLibrary(p);const el=$('#ba-library-search',p);el.focus();el.setSelectionRange(query.length,query.length);};$('#ba-library-filter',p).onchange=e=>{filter=e.target.value;renderLibrary(p);};
  $('#ba-library-add',p).onclick=()=>form(p);$('#ba-library-add-empty',p)?.addEventListener('click',()=>form(p));
  $('#ba-library-export',p).onclick=()=>{const a=document.createElement('a'),u=URL.createObjectURL(new Blob([JSON.stringify({format:'barAngel-library-v1',items},null,2)],{type:'application/json'}));a.href=u;a.download='barangel-library.json';a.click();URL.revokeObjectURL(u);};
  $('#ba-library-import',p).onclick=()=>$('#ba-library-file',p).click();$('#ba-library-file',p).onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text()),list=Array.isArray(d)?d:d.items;if(!Array.isArray(list))throw Error();list.slice(0,500).forEach(add);renderLibrary(p);BW.toast('Library import complete');}catch(_){BW.toast('Could not import that JSON file.');}};
  p.onclick=e=>{const o=e.target.closest('[data-open-item]');if(o){const x=items.find(y=>y.id===o.dataset.openItem);if(x)open(x.url,x.title);return;}const ed=e.target.closest('[data-edit-item]');if(ed){form(p,items.find(y=>y.id===ed.dataset.editItem));return;}const rm=e.target.closest('[data-delete-item]');if(rm){const x=items.find(y=>y.id===rm.dataset.deleteItem);if(x&&confirm('Remove "'+x.title+'" from your library?')){items=items.filter(y=>y.id!==x.id);persist();renderLibrary(p);}}};
 }
 function renderImageVault(p){
  if(!p)return;
  p.innerHTML='<section class="ba-image-vault"><header><span class="ba-library-kicker">BARANGEL · VISUAL ASSET COLLECTION</span><h2>Image Vault</h2><p>Import images you own or are allowed to reuse. To bring an image from ChatGPT Library, save it to your device first, then select it here. Imported images are stored in your signed-in private Wonder account and can be reused on course and project cards.</p></header><div class="ba-image-vault-form"><label>Visual label<input id="ba-image-title" maxlength="120" placeholder="e.g. Welding and Brazing Study Guide"></label><label>Tags / subjects<input id="ba-image-tags" maxlength="240" placeholder="welding, fabrication, metalwork, workshop"></label><label>Image files<input id="ba-image-files" type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple></label><button class="btn gold" id="ba-image-upload" type="button">Upload selected images</button><small id="ba-image-status">Private account storage · JPG, PNG, WebP or AVIF · up to 8 MB per image.</small></div><div class="ba-image-vault-grid" id="ba-image-vault-grid"></div></section>';
  const status=$('#ba-image-status',p),files=$('#ba-image-files',p);
  $('#ba-image-upload',p).onclick=async()=>{
   const chosen=Array.from(files.files||[]);if(!chosen.length){status.textContent='Choose at least one image.';return;}
   if(!BW.supabase||!BW.supabase.user||typeof BW.supabase.uploadFile!=='function'){status.textContent='Sign in with your Wonder account first. Your images will be private to your account.';return;}
   const base=String($('#ba-image-title',p).value||'').trim(),tags=String($('#ba-image-tags',p).value||'').trim();let done=0;
   for(const file of chosen){
    if(!/^image\/(jpeg|png|webp|avif)$/.test(file.type)||file.size>8*1024*1024){status.textContent='Skipped '+file.name+': use JPG, PNG, WebP or AVIF under 8 MB.';continue;}
    try{const safeName=file.name.replace(/[^a-z0-9._-]/gi,'-').slice(-100),path='barangel-images/'+Date.now()+'-'+safeName;await BW.supabase.uploadFile(file,path);imageItems.unshift({id:id(),title:(base||file.name).slice(0,120),tags,category:tags.split(',')[0]||'general',path,createdAt:new Date().toISOString()});done++;}catch(e){status.textContent='Upload failed: '+String(e.message||e).slice(0,180);}
   }
   persistImages();status.textContent=done+' image(s) uploaded to your private Wonder account.';files.value='';renderImageVault(p);
  };
  const grid=$('#ba-image-vault-grid',p);
  if(!imageItems.length){grid.innerHTML='<div class="ba-library-empty"><h3>No imported images yet</h3><p>Bring your ChatGPT Library study guides, engineering diagrams, workshop photos and your own approved visual assets into Wonder here.</p></div>';return;}
  grid.innerHTML=imageItems.map(x=>'<article class="ba-image-vault-card" data-image-id="'+esc(x.id)+'"><div class="ba-image-vault-preview" data-image-path="'+esc(x.path)+'"></div><b>'+esc(x.title)+'</b><small>'+esc(x.tags||x.category||'Image asset')+'</small><span>Stored in private account</span></article>').join('');
  grid.querySelectorAll('[data-image-path]').forEach(async(el)=>{try{const url=await BW.supabase.signedFileUrl(el.dataset.imagePath,86400);const img=document.createElement('img');img.src=url;img.alt=el.closest('article').querySelector('b').textContent;img.loading='lazy';el.appendChild(img);}catch(_){el.textContent='Sign in to view this private image.';}});
 }
 function form(p,item){const slot=$('#ba-library-form-slot',p);slot.innerHTML='<form class="ba-library-form" id="ba-resource-form"><div class="ba-form-head"><h3>'+(item?'Edit resource':'Add to your library')+'</h3><button type="button" class="btn sm" id="ba-form-close">Close</button></div><div class="ba-form-grid"><label>Type<select name="type">'+TYPES.map(x=>'<option value="'+x[0]+'" '+((item?.type||'article')===x[0]?'selected':'')+'>'+x[1]+'</option>').join('')+'</select></label><label>Title / name<input name="title" required maxlength="160" value="'+esc(item?.title||'')+'" placeholder="Name this resource"></label><label>Author / creator<input name="creator" maxlength="120" value="'+esc(item?.creator||'')+'"></label><label>Collection name<input name="collection" maxlength="80" value="'+esc(item?.collection||'My Library')+'"></label><label class="wide">Website URL<input name="url" type="url" value="'+esc(item?.url||'')+'" placeholder="https://…"></label><label class="wide">Notes / description<textarea name="notes" rows="3" maxlength="2500">'+esc(item?.notes||'')+'</textarea></label></div><div class="btns"><button class="btn gold" type="submit">Save resource</button><button class="btn" type="button" id="ba-form-cancel">Cancel</button></div></form>';const close=()=>slot.innerHTML='';$('#ba-form-close',slot).onclick=$('#ba-form-cancel',slot).onclick=close;$('#ba-resource-form',slot).onsubmit=e=>{e.preventDefault();add(Object.assign({},item||{},Object.fromEntries(new FormData(e.currentTarget).entries())));renderLibrary(p);BW.toast('Saved to your barAngel Library');};}
 function renderBrowser(p){p.innerHTML='<section class="ba-browser-shell"><div class="ba-browser-intro"><span class="ba-library-kicker">RESEARCH · LEARN · DISCOVER</span><h2>Wonder Browser</h2><p>Search educational sources, read approved pages inside Wonder, save useful resources and hand research to specialist learning agents. When a publisher blocks in-app reading, open its original page.</p></div><form id="ba-browser-form" class="ba-browser-search"><input id="ba-browser-q" type="search" placeholder="Search engineering, books, papers, tutorials, LoveWorld…" required><button class="btn gold">Search</button></form><div class="ba-browser-address"><input id="ba-browser-url" type="url" placeholder="Paste an approved public HTTPS source address"><button class="btn" id="ba-browser-go" type="button">Open address</button></div><div class="ba-browser-shortcuts"><button type="button" data-query="mechanical engineering open textbooks and worked examples">Engineering learning</button><button type="button" data-query="African engineering innovation and appropriate technology">African innovation</button><button type="button" data-query="AI Python robotics open source tutorials">AI & robotics</button><button type="button" data-query="LoveWorld official books messages Rhapsody of Realities">LoveWorld resources</button></div><div class="ba-browser-agentbar"><b>Wonder Browser agents</b><button type="button" class="btn gold sm" data-browser-agent="resource-scout">Resource Scout</button><button type="button" class="btn sm" data-browser-agent="course-tutor">Course Self-Tutor</button><button type="button" class="btn sm" data-browser-agent="video-scout">Video Scout</button></div><div id="ba-browser-content"><div class="ba-browser-welcome"><h3>A browser shaped around learning</h3><p>Search public learning indexes, then open publisher pages or read owner-approved sources inside Wonder. New trusted sources are added to the approved learning directory.</p></div></div></section>';$('#ba-browser-form',p).onsubmit=e=>{e.preventDefault();search($('#ba-browser-q',p).value.trim());};$('#ba-browser-go',p).onclick=()=>open($('#ba-browser-url',p).value,'');p.querySelectorAll('[data-query]').forEach(b=>b.onclick=()=>{$('#ba-browser-q',p).value=b.dataset.query;search(b.dataset.query);});p.querySelector('.ba-browser-agentbar').onclick=e=>{const b=e.target.closest('[data-browser-agent]');if(b)runBrowserAgent(b.dataset.browserAgent,$('#ba-browser-q',p).value.trim()||'engineering technology and practical projects',$('#ba-browser-content',p));};}
 function runBrowserAgent(kind,topic,box){
  const q=String(topic||'').trim()||'engineering technology';
  if(kind==='resource-scout'){
   if(window.WONDER_MEDIA_TV&&typeof window.WONDER_MEDIA_TV.runAgent==='function'){window.WONDER_MEDIA_TV.runAgent('resource-scout',q,box);return;}
   BW.ask('Act as the barAngel Resource Scout. Find free, credible books, courses, video lectures, research papers and practical projects for this topic. Return an ordered source list with direct URLs, access and licence notes, prerequisites and limitations. Do not fabricate links or claim you watched content. Topic: '+q,{mode:'research',agent:{id:'browser-resource-scout',name:'Wonder Browser Resource Scout'}});return;
  }
  if(kind==='course-tutor'){
   BW.ask('Act as the barAngel Virtual University self-tutor. Build an ordered course for this topic with prerequisites, modules, learning outcomes, first-principles explanations, worked examples, workshop tasks, projects, quizzes and a final assessment. Add free book/course/video sources with direct links; do not invent references. Topic: '+q,{mode:'study',agent:{id:'browser-course-self-tutor',name:'Wonder Browser Course Self-Tutor'}});return;
  }
  if(kind==='video-scout'){
   BW.go('mediahub');
   setTimeout(()=>{const root=document.querySelector('#v-mediahub');const tab=root&&root.querySelector('[data-ba-media-tab="videos"]');if(tab)tab.click();setTimeout(()=>{const input=root&&root.querySelector('#ba-media-video-query');const form=root&&root.querySelector('#ba-media-video-form');if(input){input.value=q+' practical tutorial full course documentary animated project';form&&form.requestSubmit();}},80);},80);
  }
 }
 async function search(q){const box=$('#ba-browser-content');if(!box||!q)return;box.innerHTML='<div class="ba-browser-loading">Searching learning sources…</div>';try{const d=await BW.api('/api/content/search?q='+encodeURIComponent(q)+'&src=all',{timeout:60000}),groups=d.results||{},rows=[];Object.keys(groups).forEach(k=>(groups[k]||[]).forEach(r=>{if(r&&cleanUrl(r.url))rows.push(r);}));box.innerHTML='<div class="ba-browser-result-head"><h3>Search results</h3><span>'+rows.length+' results</span></div><div class="ba-browser-agentbar"><b>Ask an agent about these results</b><button type="button" class="btn gold sm" data-browser-agent="resource-scout">Resource Scout</button><button type="button" class="btn sm" data-browser-agent="course-tutor">Build self-study course</button><button type="button" class="btn sm" data-browser-agent="video-scout">Find related videos</button></div>'+(rows.length?'<div class="ba-browser-results">'+rows.slice(0,40).map((r,i)=>'<article class="ba-browser-result"><span>'+esc(r.source||'Web resource')+'</span><h4>'+esc(r.title||r.url)+'</h4><p>'+esc(r.snippet||'')+'</p><div class="btns"><button class="btn gold sm" data-reader="'+i+'">Read in Wonder</button><button class="btn sm" data-save-result="'+i+'">Save</button><a class="btn sm" href="'+esc(cleanUrl(r.url))+'" target="_blank" rel="noopener noreferrer">Original site ↗</a></div></article>').join('')+'</div>':'<p class="ba-library-empty">No results returned. Try a broader search or paste a direct address.</p>');box._results=rows;box.onclick=e=>{const agent=e.target.closest('[data-browser-agent]');if(agent){runBrowserAgent(agent.dataset.browserAgent,$('#ba-browser-q')?.value||q,box);return;}const rd=e.target.closest('[data-reader]');if(rd){const x=box._results[+rd.dataset.reader];if(x){if(x.source==='youtube'&&x.id&&BW.player){BW.player.play(x.id,x.title||'Approved lesson');return;}showReader(x.url,x.title);}return;}const sv=e.target.closest('[data-save-result]');if(sv){const x=box._results[+sv.dataset.saveResult];if(x){add({type:x.source==='youtube'?'video':'article',title:x.title,url:x.url,notes:x.snippet||'',collection:'Wonder Browser'});BW.toast('Saved to your library');}}};}catch(e){box.innerHTML='<div class="ba-library-empty"><h3>Search unavailable</h3><p>'+esc(BW.explain(e))+'</p><p>Try later or paste a direct URL.</p></div>';}}
 async function showReader(url,title){const u=cleanUrl(url),box=$('#ba-browser-content');if(!u||!box)return;box.innerHTML='<div class="ba-reader"><div class="ba-reader-toolbar"><button class="btn sm" id="ba-reader-back">← Back</button><b>'+esc(title||u)+'</b><a class="btn sm" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Original site ↗</a><button class="btn sm" id="ba-reader-save">Save</button></div><div class="ba-reader-body">Loading readable page content…</div></div>';$('#ba-reader-back',box).onclick=()=>{const q=$('#ba-browser-q');if(q&&q.value)search(q.value);else renderBrowser($('#ba-library-panel'));};$('#ba-reader-save',box).onclick=()=>{add({type:'article',title:title||u,url:u,collection:'Wonder Browser'});BW.toast('Saved to your library');};try{const page=await BW.api('/api/browse',{method:'POST',body:{url:u},timeout:30000}),body=$('.ba-reader-body',box);if(!body)return;body.innerHTML='<h2>'+esc(page.title||title||u)+'</h2>'+(page.description?'<p class="ba-reader-description">'+esc(page.description)+'</p>':'')+'<p class="ba-reader-source">Source: <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(u)+'</a></p><article class="ba-reader-text">'+esc(page.text||'No readable text was extracted. Open the original site to continue.')+'</article><div class="btns"><button class="btn gold" id="ba-reader-ask">Study with Wonder AI</button><a class="btn" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Continue on original site ↗</a></div>';$('#ba-reader-ask',box).onclick=()=>BW.ask('Teach and analyse this source for barAngel learning. Summarise its ideas, define terms, explain facts, identify limitations and connect it to my studies. Do not invent content. Cite title and URL.\n\nTitle: '+(page.title||title)+'\nURL: '+u+'\n\nExtracted text:\n'+String(page.text||'').slice(0,16000),{mode:'study'});}catch(e){const body=$('.ba-reader-body',box);if(body)body.innerHTML='<p>'+esc(BW.explain(e))+'</p><p>This site may block automated reading. You can still open it directly.</p><a class="btn gold" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">Open original site ↗</a>';}}
 function renderDiscover(p){const groups=[...new Set(links.map(x=>x.group))];p.innerHTML='<div class="ba-discover-intro"><h2 class="gold">Curated barAngel destinations</h2><p>External websites are clearly labelled. Save a destination to your own library or open it in Wonder Browser.</p></div>'+groups.map(g=>'<section><h3 class="ba-library-kicker">'+esc(g)+'</h3><div class="ba-discover-grid">'+links.filter(x=>x.group===g).map(x=>'<article class="ba-discover-card"><h3>'+esc(x.name)+'</h3><p>'+esc(x.description)+'</p><div class="btns"><button class="btn gold sm" data-discover-open="'+esc(x.url)+'" data-discover-title="'+esc(x.name)+'">Open in Wonder</button><button class="btn sm" data-discover-save="'+esc(x.name)+'">Save</button><a class="btn sm" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">External site ↗</a></div></article>').join('')+'</div></section>').join('');p.onclick=e=>{const o=e.target.closest('[data-discover-open]');if(o){open(o.dataset.discoverOpen,o.dataset.discoverTitle);return;}const s=e.target.closest('[data-discover-save]');if(s){const x=links.find(y=>y.name===s.dataset.discoverSave);if(x){add({type:'platform',title:x.name,url:x.url,collection:x.group,notes:x.description});BW.toast('Saved to your library');}}};}
 BW.views.library={init(){},show(sub){init();if(sub==='browser'){tab('browser');if(pendingReader){const item=pendingReader;pendingReader=null;showReader(item.url,item.title);}else if(pendingSearch){const q=pendingSearch;pendingSearch='';const input=$('#ba-browser-q');if(input)input.value=q;search(q);}}}};
})();
