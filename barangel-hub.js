/* barAngel Hub: AI Space, Free Courses, and Bible & Sacred Texts. Additive views only. */
(function(){
'use strict';
const BW=window.BW; if(!BW||!BW.views) return;
const esc=BW.esc, $=id=>document.getElementById(id);
const sget=k=>{try{return sessionStorage.getItem(k)||''}catch(_){return ''}};
const sset=(k,v)=>{try{sessionStorage.setItem(k,v)}catch(_){}};
const ext=(u,inner,cls)=>'<a class="'+cls+'" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+inner+'</a>';
const links=a=>'<div class="hb-grid">'+a.map(x=>ext(x.url,'<strong>'+esc(x.name)+' ↗</strong><small>'+esc(x.note)+'</small>','hb-card')).join('')+'</div>';
let data=null;
const load=async()=>data||(data=await BW.data('hub',{ai:{ask:[],agents:[],image:[],video:[],movie:[]},courses:[],original:[],study:[],texts:[],lw_videos:[],lw_links:[],movie_sites:[],picks:[],themes:[]}));
const toast=m=>BW.toast&&BW.toast(m);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){return false}}
const imageUrl=(p,w,h,seed)=>'https://image.pollinations.ai/prompt/'+encodeURIComponent(p.slice(0,900))+'?width='+w+'&height='+h+'&seed='+seed;
function loadImage(src){return new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>no(new Error('timeout')),90000);i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);no(new Error('load'))};i.src=src})}

/* ---------- AI Space ---------- */
function aiSpace(){
  const a=data.ai,p=sget('ba_prompt');
  $('v-aispace').innerHTML='<div class="hb">'+hubNav('aispace')+'<header class="hb-head"><span>BARANGEL AI SPACE</span><h1>One question, many AIs</h1><p>Free websites, no API key. Free limits and sign-in rules belong to each provider and can change.</p></header>'+
  '<nav class="hb-chips">'+[['council','Ask many AIs'],['make','Free image'],['film','Movie maker'],['agents','Agents'],['tools','Generators']].map(x=>'<button type="button" data-hb-jump="hb-'+x[0]+'">'+x[1]+'</button>').join('')+'</nav>'+
  '<section id="hb-council"><h2>AI council</h2><textarea id="hb-q" rows="4" aria-label="Your question" placeholder="Write your question once…">'+esc(p)+'</textarea><p class="hb-note">Tap an AI: your question is copied and the site opens. If its box is empty, paste.</p><div class="hb-grid">'+a.ask.map((x,i)=>'<button type="button" class="hb-card" data-hb-ask="'+i+'"><strong>'+esc(x.name)+' ↗</strong><small>'+esc(x.note)+'</small></button>').join('')+'</div>'+
  '<details><summary>Bring the answers back and compare</summary><textarea id="hb-a1" rows="3" aria-label="First answer" placeholder="Answer 1"></textarea><textarea id="hb-a2" rows="3" aria-label="Second answer" placeholder="Answer 2"></textarea><textarea id="hb-a3" rows="3" aria-label="Third answer" placeholder="Answer 3 (optional)"></textarea><button type="button" class="hb-btn" data-hb-judge>Ask Wonder to compare them</button></details></section>'+
  '<section id="hb-make"><h2>Free image (no key)</h2><textarea id="hb-ip" rows="2" aria-label="Image description" placeholder="A lathe in a bright Ugandan workshop, photorealistic">'+esc(p)+'</textarea><select id="hb-shape" aria-label="Shape"><option value="1024x576">Wide</option><option value="1024x1024">Square</option><option value="576x1024">Tall</option></select><button type="button" class="hb-btn" data-hb-image>Generate</button><div id="hb-img" aria-live="polite"></div><p class="hb-note">Uses the public Pollinations service. It is rate limited, may add a watermark and may stop without notice.</p></section>'+
  '<section id="hb-film"><h2>barAngel movie maker</h2><p class="hb-note">One scene per line. Add your own photos, or leave them out to generate a picture per scene. This makes a moving slideshow with captions, not AI motion video.</p><textarea id="hb-scenes" rows="5" aria-label="Scenes" placeholder="Sunrise over Mbale and Mount Elgon&#10;A student opens the workshop&#10;Sparks fly from a welding torch"></textarea><label class="hb-file">Your photos (optional)<input id="hb-photos" type="file" accept="image/*" multiple></label><select id="hb-ratio" aria-label="Video shape"><option value="1280x720">Wide 16:9</option><option value="720x1280">Tall 9:16</option></select><button type="button" class="hb-btn" data-hb-movie>Make video</button><p id="hb-mst" class="hb-note" aria-live="polite"></p><div id="hb-movie"></div></section>'+
  '<section id="hb-agents"><h2>Free AI agents and AI spaces</h2>'+links(a.agents)+'</section>'+
  '<section id="hb-tools"><h2>Image generators</h2>'+links(a.image)+'<h2>Video generators</h2>'+links(a.video)+'<h2>Movie editors</h2>'+links(a.movie)+'</section></div>';
}
async function makeImage(){
  const p=$('hb-ip').value.trim(); if(!p){toast('Describe the image first');return}
  const [w,h]=$('hb-shape').value.split('x').map(Number),out=$('hb-img'),url=imageUrl(p,w,h,Date.now()%100000);
  out.innerHTML='<p class="hb-note">Creating… this can take up to a minute.</p>';
  const img=new Image();img.alt=p;img.className='hb-result';
  img.onload=()=>{out.innerHTML='';out.appendChild(img);out.insertAdjacentHTML('beforeend',ext(url,'Open full image ↗','hb-btn'))};
  img.onerror=()=>{out.innerHTML='<p class="hb-note">The free service did not answer. Wait a minute and retry, or use a generator below.</p>'};
  img.src=url;
}
function drawFrame(ctx,W,H,img,text,k,i){
  ctx.fillStyle='#0b0b14';ctx.fillRect(0,0,W,H);
  if(img){const z=Math.max(W/img.width,H/img.height)*(1.04+0.1*(i%2?1-k:k)),w=img.width*z,h=img.height*z;ctx.drawImage(img,(W-w)/2,(H-h)/2,w,h)}
  const size=Math.round(Math.min(W,H)*0.05);ctx.font='600 '+size+'px system-ui,sans-serif';ctx.textAlign='center';
  const lines=[];let line='';
  text.split(/\s+/).forEach(word=>{const t=line?line+' '+word:word;if(ctx.measureText(t).width>W*0.86&&line){lines.push(line);line=word}else line=t});
  if(line)lines.push(line);
  const lh=size*1.35,top=H-lines.length*lh-size*1.6;
  ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(0,top-size*.6,W,lines.length*lh+size);
  ctx.fillStyle='#fff';lines.forEach((l,n)=>ctx.fillText(l,W/2,top+n*lh+size*.6));
  ctx.globalAlpha=Math.max(0,1-k*8,(k-0.875)*8);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
}
let busy=false;
async function makeMovie(){
  if(busy)return;
  const scenes=$('hb-scenes').value.split('\n').map(s=>s.trim()).filter(Boolean).slice(0,12);
  const files=[...$('hb-photos').files].slice(0,12);
  const count=Math.max(scenes.length,files.length); if(!count){toast('Write at least one scene');return}
  const status=$('hb-mst'),box=$('hb-movie');
  if(!window.MediaRecorder||!HTMLCanvasElement.prototype.captureStream){status.textContent='This browser cannot record video. Try Chrome.';return}
  busy=true;box.innerHTML='';
  try{
    const [W,H]=$('hb-ratio').value.split('x').map(Number),imgs=[];let missed=0;
    for(let i=0;i<count;i++){
      status.textContent='Preparing scene '+(i+1)+' of '+count+'…';
      let url='';
      try{
        if(files[i]){url=URL.createObjectURL(files[i]);imgs.push(await loadImage(url))}
        else imgs.push(await loadImage(imageUrl(scenes[i],W,H,i+7)));
      }catch(_){imgs.push(null);missed++}finally{if(url)URL.revokeObjectURL(url)}
    }
    const c=document.createElement('canvas');c.width=W;c.height=H;c.className='hb-result';box.appendChild(c);
    const ctx=c.getContext('2d');drawFrame(ctx,W,H,imgs[0],scenes[0]||'',0.5,0);
    const type=['video/mp4','video/webm;codecs=vp9','video/webm'].find(t=>MediaRecorder.isTypeSupported(t))||'';
    const rec=new MediaRecorder(c.captureStream(30),type?{mimeType:type,videoBitsPerSecond:5e6}:undefined),parts=[];
    rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};
    const done=new Promise(ok=>rec.onstop=ok);
    status.textContent='Recording… keep this screen open ('+count*4+' seconds).';
    rec.start();
    await new Promise(ok=>{const start=performance.now();(function tick(){
      const t=(performance.now()-start)/4000,i=Math.floor(t);
      if(i>=count||!c.isConnected)return ok();
      drawFrame(ctx,W,H,imgs[i],scenes[i]||'',t-i,i);requestAnimationFrame(tick);
    })()});
    rec.stop();await done;
    const blob=new Blob(parts,{type:rec.mimeType||'video/webm'}),url=URL.createObjectURL(blob),x=blob.type.includes('mp4')?'mp4':'webm';
    box.innerHTML='<video class="hb-result" controls playsinline src="'+url+'"></video><a class="hb-btn" download="barangel-movie.'+x+'" href="'+url+'">Download video</a>';
    status.textContent=missed?'Done. '+missed+' picture(s) could not be generated, so those scenes show captions only.':'Done.';
  }catch(e){status.textContent='Could not make the video: '+e.message}
  finally{busy=false}
}

/* ---------- Free courses ---------- */
function freeCourses(){
  $('v-freecourses').innerHTML='<div class="hb">'+hubNav('freecourses')+'<header class="hb-head"><span>FREE COURSES</span><h1>Study more, pay nothing to start</h1><p>Outside providers. Some charge for certificates.</p></header><div class="hb-grid hb-covers">'+
  data.courses.map(c=>ext(c.url,'<span class="hb-cover" style="background-image:url(\''+esc(c.art)+'\')"><b>'+esc(c.tag)+'</b></span><strong>'+esc(c.name)+' ↗</strong><small>'+esc(c.note)+'</small>','hb-card')).join('')+'</div></div>';
}

/* ---------- Free movies (Internet Archive public-domain and archive collections) ---------- */
const SHELVES=[['Classics','collection:(feature_films) AND licenseurl:(*publicdomain*)'],['Cartoons','collection:(classic_cartoons)'],['Silent films','collection:(silent_films)'],['Documentaries','collection:(prelinger)']];
let shelf=0,movieToken=0;
function movies(sub){
  const found=/^watch:([\w.\-]+)$/.exec(sub||'');
  $('v-movies').innerHTML='<div class="hb">'+hubNav('movies')+'<header class="hb-head"><span>FREE MOVIES</span><h1>Search and watch</h1><p>Plays films from the Internet Archive. Check an item\'s rights before reusing it.</p></header><div id="hb-player"></div><section><h2>barAngel picks</h2><p class="hb-note">Openly licensed Blender films chosen for courage, craft and wonder.</p><div class="hb-grid">'+(data.picks||[]).map((m,i)=>'<button type="button" class="hb-card hb-pick" data-hb-pick="'+i+'"><span class="hb-art" aria-hidden="true">▶</span><strong>'+esc(m.title)+'</strong><small>'+esc(m.tag)+'</small></button>').join('')+'</div></section><section><h2>barAngel originals</h2><p class="hb-note">African Wonder: The Liberation Saga and more from barAngel. Videos from the barAngel channel.</p><div class="hb-videos"><figure><iframe loading="lazy" title="barAngel channel videos" src="https://www.youtube.com/embed/videoseries?list=UUw4Z3WORwen6IkGXq_Xv8aw" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></figure></div></section><h2>Search the film library</h2><div class="hb-chips">'+(data.themes||[]).map(t=>'<button type="button" data-hb-theme="'+esc(t[1])+'">'+esc(t[0])+'</button>').join('')+'</div><form id="hb-find"><input id="hb-mq" type="search" aria-label="Search films" placeholder="Title, actor or subject"><button class="hb-btn">Search</button></form><div class="hb-chips">'+SHELVES.map((s,i)=>'<button type="button" data-hb-shelf="'+i+'">'+s[0]+'</button>').join('')+'</div><div id="hb-films" aria-live="polite"></div><section><h2>More free movie sites</h2>'+links(data.movie_sites||[])+'</section></div>';
  if(found)watch(found[1]);
  films('');
}
function watch(id){
  const u=encodeURIComponent(id);
  $('hb-player').innerHTML='<div class="hb-videos"><figure><iframe title="Film player" src="https://archive.org/embed/'+u+'" allow="fullscreen" allowfullscreen></iframe><figcaption>'+ext('https://archive.org/details/'+u,'Details and rights ↗','hb-btn')+'<button type="button" class="hb-btn" data-hb-about="'+esc(id)+'">Ask Wonder about it</button></figcaption></figure></div>';
  window.scrollTo(0,0);
}
async function films(q){
  const out=$('hb-films'),mine=++movieToken;if(!out)return;
  out.innerHTML='<p class="hb-note">Loading films…</p>';
  const words=q.replace(/[^\p{L}\p{N} ']/gu,' ').trim();
  const query='mediatype:(movies) AND '+SHELVES[shelf][1]+(words?' AND ('+words.split(/\s+/).map(w=>'"'+w+'"').join(' AND ')+')':'')+' AND NOT subject:(adult OR erotic OR nudity OR sex)';
  try{
    const r=await fetch('https://archive.org/advancedsearch.php?q='+encodeURIComponent(query)+'&fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads+desc&rows=24&output=json');
    const docs=(await r.json()).response.docs;
    if(mine!==movieToken||!out.isConnected)return;
    out.innerHTML=docs.length?'<div class="hb-grid">'+docs.map(d=>'<button type="button" class="hb-card" data-hb-watch="'+esc(d.identifier)+'"><img class="hb-poster" loading="lazy" alt="" src="https://archive.org/services/img/'+encodeURIComponent(d.identifier)+'"><strong>'+esc(d.title||d.identifier)+'</strong><small>'+esc(d.year||'')+'</small></button>').join('')+'</div>':'<p class="hb-note">Nothing found on this shelf. Try another word or shelf.</p>';
  }catch(_){if(mine===movieToken)out.innerHTML='<p class="hb-note">The film library did not answer. '+ext('https://archive.org/details/feature_films','Browse it on archive.org ↗','hb-link')+'</p>'}
}

/* One row that links every part of Wonder together. */
function hubNav(here){
  return '<nav class="hb-chips" aria-label="Wonder sections">'+[['wonder','Wonder AI'],['aispace','AI Space'],['movies','Free Movies'],['movie','Movie Hub'],['academy','Video Academy'],['freecourses','Free Courses'],['university','University'],['faith','Bible']].map(x=>'<button type="button" data-go="'+x[0]+'"'+(x[0]===here?' aria-current="page"':'')+'>'+x[1]+'</button>').join('')+'</nav>';
}

/* ---------- Bible & sacred texts (LoveWorld study is one optional tab) ---------- */
let tab='bible';
async function faith(sub){
  tab=['bible','original','texts','loveworld'].includes(sub)?sub:'bible';
  let body='';
  if(tab==='bible') body='<section><h2>Read a passage</h2><form id="hb-read"><input id="hb-ref" value="John 1:1-14" aria-label="Bible reference"><select id="hb-ver" aria-label="Translation"><option value="web">World English Bible</option><option value="kjv">King James Version</option></select><button class="hb-btn">Read</button></form><div id="hb-passage" aria-live="polite"></div></section><section><h2>Study resources</h2>'+links(data.study)+'</section>';
  if(tab==='original') body='<section><h2>Original languages</h2><figure class="hb-verse"><p lang="he" dir="rtl">בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים אֵ֥ת הַשָּׁמַ֖יִם וְאֵ֥ת הָאָֽרֶץ׃</p><figcaption>Genesis 1:1, Hebrew</figcaption></figure><figure class="hb-verse"><p lang="el">Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.</p><figcaption>John 1:1, Greek</figcaption></figure>'+links(data.original)+'</section>';
  if(tab==='texts') body='<section><h2>Sacred and historical texts</h2><p class="hb-note">Collections from several traditions, provided for study. They are not the same as the Bible.</p>'+links(data.texts)+'</section>';
  if(tab==='loveworld'){
    const lw=await BW.data('loveworld_courses',{courses:[]});
    body='<section><h2>LoveWorld · Pastor Chris study</h2><div class="hb-videos">'+data.lw_videos.map(v=>'<figure><iframe loading="lazy" title="'+esc(v.title)+'" src="https://www.youtube.com/embed/videoseries?list='+encodeURIComponent(v.list)+'" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe><figcaption>'+esc(v.title)+'<small>'+esc(v.by)+'</small></figcaption></figure>').join('')+'</div><h2>Study pathways</h2><p class="hb-note">barAngel study guides, not formal LoveWorld courses.</p>'+(lw.courses||[]).map(c=>'<details><summary>'+esc(c.title)+'</summary><p>'+esc(c.focus)+'</p><ul>'+(c.topics||[]).map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul>'+(c.official_url?ext(c.official_url,esc(c.source_label||'Source')+' ↗','hb-btn'):'')+'</details>').join('')+'<h2>Ministry websites</h2>'+links(data.lw_links)+'</section>';
  }
  $('v-faith').innerHTML='<div class="hb">'+hubNav('faith')+'<header class="hb-head"><span>WORD AND STUDY</span><h1>Bible and sacred texts</h1></header><nav class="hb-chips">'+[['bible','Bible'],['original','Original languages'],['texts','Sacred texts'],['loveworld','LoveWorld study']].map(t=>'<button type="button" data-go="faith/'+t[0]+'"'+(t[0]===tab?' aria-current="page"':'')+'>'+t[1]+'</button>').join('')+'</nav>'+body+'</div>';
  if(tab==='bible')read();
}
async function read(){
  const out=$('hb-passage'),ref=$('hb-ref').value.trim();if(!ref)return;
  out.innerHTML='<p class="hb-note">Opening…</p>';
  try{
    const r=await fetch('https://bible-api.com/'+encodeURIComponent(ref)+'?translation='+$('hb-ver').value);
    const j=await r.json();if(!j.verses)throw new Error();
    out.innerHTML='<h3>'+esc(j.reference)+'</h3><p class="hb-text">'+j.verses.map(v=>'<sup>'+v.verse+'</sup> '+esc(v.text.trim())).join(' ')+'</p>';
  }catch(_){out.innerHTML='<p class="hb-note">Could not open that passage here. '+ext('https://www.biblegateway.com/passage/?search='+encodeURIComponent(ref),'Open it on Bible Gateway ↗','hb-link')+'</p>'}
}

document.addEventListener('submit',e=>{if(e.target.id==='hb-find'){e.preventDefault();films($('hb-mq').value)}});
document.addEventListener('submit',e=>{if(e.target.id==='hb-read'){e.preventDefault();read()}});
document.addEventListener('click',async e=>{
  const at=s=>e.target.closest(s);let b;
  if((b=at('[data-hb-ask]'))){
    const q=$('hb-q').value.trim(),x=data.ai.ask[Number(b.dataset.hbAsk)];
    const w=window.open(q&&x.q?x.q+encodeURIComponent(q.slice(0,1500)):x.url,'_blank');if(w)w.opener=null;
    if(q){sset('ba_prompt',q);if(await copy(q))toast('Question copied')}
  }else if((b=at('[data-hb-watch]')))watch(b.dataset.hbWatch);
  else if((b=at('[data-hb-pick]'))){const m=data.picks[Number(b.dataset.hbPick)],u='https://video.blender.org/';$('hb-player').innerHTML='<div class="hb-videos"><figure><iframe title="'+esc(m.title)+'" src="'+u+'videos/embed/'+m.id+'" allow="fullscreen" allowfullscreen></iframe><figcaption>'+esc(m.title)+' · Blender Studio<br>'+ext(u+'w/'+m.id,'Watch page and licence ↗','hb-btn')+'</figcaption></figure></div>';$('hb-player').scrollIntoView({behavior:'smooth'})}
  else if((b=at('[data-hb-theme]'))){$('hb-mq').value=b.dataset.hbTheme;films(b.dataset.hbTheme);$('hb-films').scrollIntoView({behavior:'smooth'})}
  else if((b=at('[data-hb-shelf]'))){shelf=Number(b.dataset.hbShelf);films($('hb-mq').value)}
  else if((b=at('[data-hb-about]'))){if(BW.ask)BW.ask('Tell me about the film with Internet Archive identifier "'+b.dataset.hbAbout+'". Say if you are not sure which film it is.')}
  else if((b=at('[data-hb-jump]'))){const el=$(b.dataset.hbJump);if(el)el.scrollIntoView({behavior:'smooth'})}
  else if(at('[data-hb-image]'))makeImage();
  else if(at('[data-hb-movie]'))makeMovie();
  else if(at('[data-hb-judge]')){
    const list=['hb-a1','hb-a2','hb-a3'].map(i=>$(i).value.trim()).filter(Boolean);
    if(list.length<2){toast('Paste at least two answers');return}
    if(BW.ask)BW.ask('Compare these AI answers to the question "'+$('hb-q').value.trim()+'". Say where they agree, where they disagree, which claims need checking, then give one best answer.\n\n'+list.map((t,i)=>'ANSWER '+(i+1)+':\n'+t.slice(0,2500)).join('\n\n'));
  }else if((b=at('[data-hb-free]'))){const q=$('s-p');if(q)sset('ba_prompt',q.value);BW.go('aispace')}
});

const view=fn=>({show:async sub=>{await load();await fn(sub)}});
BW.views.aispace=view(aiSpace);
BW.views.freecourses=view(freeCourses);
BW.views.faith=view(faith);
BW.views.movies=view(movies);
/* Doorways from the existing media pages. */
['mediahub'].forEach(name=>{const v=BW.views[name];if(!v)return;const show=v.show;v.show=function(){const r=show.apply(this,arguments);const add=()=>{const el=$('v-'+name);if(el&&!el.querySelector('.hb-banner'))el.insertAdjacentHTML('beforeend','<button type="button" class="hb-banner" data-go="movies"><b>Free Movies ▶</b><span>Search and watch public-domain films and cartoons</span></button>')};setTimeout(add,60);if(r&&r.then)r.then(add);return r}});

/* A small doorway on the University page; its courses are left as they are. */
const uni=BW.views.university;
if(uni){const show=uni.show;uni.show=function(){const r=show.apply(this,arguments);const add=()=>{const el=$('v-university');if(el&&!el.querySelector('.hb-banner'))el.insertAdjacentHTML('beforeend','<button type="button" class="hb-banner" data-go="freecourses"><b>More free courses ↗</b><span>MIT OpenCourseWare, NPTEL, Saylor and others</span></button>')};setTimeout(add,60);return r}}
if(/^#(aispace|freecourses|faith|university|movies)/.test(location.hash))BW.route();
})();
