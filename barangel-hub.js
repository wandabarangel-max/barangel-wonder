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
const load=async()=>data||(data=await BW.data('hub',{ai:{ask:[],agents:[],image:[],video:[],movie:[]},courses:[],original:[],study:[],texts:[],lw_videos:[],lw_links:[],themes:[]}));
const toast=m=>BW.toast&&BW.toast(m);
async function copy(t){try{await navigator.clipboard.writeText(t);return true}catch(_){return false}}
const imageUrl=(p,w,h,seed)=>'https://image.pollinations.ai/prompt/'+encodeURIComponent(p.slice(0,900))+'?width='+w+'&height='+h+'&seed='+seed;
function loadImage(src){return new Promise((ok,no)=>{const i=new Image();i.crossOrigin='anonymous';const t=setTimeout(()=>no(new Error('timeout')),90000);i.onload=()=>{clearTimeout(t);ok(i)};i.onerror=()=>{clearTimeout(t);no(new Error('load'))};i.src=src})}

/* ---------- AI Space ---------- */
function aiSpace(){
  const p=sget('ba_prompt');
  const agents=[
    ['general','Wonder General','general','Answer clearly and directly.'],
    ['research','Research Navigator','research','Investigate systematically, separate evidence from interpretation, identify uncertainty and cite sources when available.'],
    ['engineer','Engineering Architect','engineer','Use first principles, SI units, dimensional checks, calculations, design trade-offs and safe validation steps.'],
    ['study','Virtual University Tutor','study','Teach from the big picture to foundations, with practical examples, worked steps, recap and knowledge checks.'],
    ['code','Software Builder','code','Act as a careful software engineer. Inspect context, produce runnable code, tests and security notes; never claim unrun tests passed.'],
    ['creative','Creative Producer','creative','Develop original, coherent creative work with cinematic African-futurist visual direction.'],
    ['faith','Bible Study Assistant','faith','Handle Bible study respectfully, distinguish scripture from interpretation and provide references where possible.']
  ];
  $('v-aispace').innerHTML='<div class="hb hb-engine">'+hubNav('aispace')+
    '<header class="hb-head"><span>BARANGEL · WONDER ENGINE</span><h1>One engine. Many connected AIs.</h1><p>Give Wonder one task. The shared engine routes it to compatible connected models, retries available providers when one fails, and returns the result here. No provider-directory buttons and no leaving Wonder to generate.</p></header>'+
    '<section class="we-console" aria-label="Wonder unified AI workspace">'+
      '<div class="we-top"><div><span class="we-kicker">UNIFIED CREATION & INTELLIGENCE</span><h2>What shall Wonder do?</h2></div><span class="we-status"><i></i> Shared engine</span></div>'+
      '<label class="we-label" for="we-task">Task</label><div class="we-task-grid">'+
        '<label class="we-task"><input type="radio" name="we-task" value="chat" checked><span>✦</span><b>Think & research</b><small>Ask, reason, plan, compare</small></label>'+
        '<label class="we-task"><input type="radio" name="we-task" value="image"><span>▧</span><b>Create image</b><small>Text-to-image generation</small></label>'+
        '<label class="we-task"><input type="radio" name="we-task" value="video"><span>▶</span><b>Create video</b><small>Text or image-to-video</small></label>'+
      '</div>'+
      '<label class="we-label" for="we-agent">Specialist agent</label><select id="we-agent">'+agents.map(a=>'<option value="'+a[0]+'">'+a[1]+'</option>').join('')+'</select>'+
      '<label class="we-label" for="we-prompt">Your instruction</label><textarea id="we-prompt" rows="5" placeholder="Describe what you want Wonder to think through, research or create…">'+esc(p)+'</textarea>'+
      '<div class="we-options" id="we-image-options" hidden><label class="we-label" for="we-shape">Image format</label><select id="we-shape"><option value="16:9">Landscape · 16:9</option><option value="1:1">Square · 1:1</option><option value="9:16">Portrait · 9:16</option></select></div>'+
      '<div class="we-options" id="we-video-options" hidden><label class="we-label" for="we-reference">Starting image (optional)</label><input id="we-reference" type="file" accept="image/*"><label class="we-label" for="we-duration">Video duration</label><select id="we-duration"><option value="5">5 seconds</option><option value="8">8 seconds</option><option value="10">10 seconds</option><option value="15">15 seconds</option><option value="20">20 seconds</option><option value="30">30 seconds</option></select></div>'+
      '<div class="we-actions"><button type="button" class="hb-btn we-run" data-hb-unified-run>Run in Wonder <span>→</span></button><span class="we-hint">Uses connected providers configured in Wonder Admin.</span></div>'+
      '<p class="hb-note" id="we-status" aria-live="polite">Wonder automatically selects an available provider for the task.</p>'+
      '<div id="we-output" class="we-output" aria-live="polite"></div>'+
      '<details class="we-advanced"><summary>Engine connections & provider status</summary><p>Provider credentials stay in Wonder’s secure backend configuration. Open Admin → API Manager to connect, enable or disable providers. The engine uses capability matching and fallback; a website link is not treated as an API integration.</p><button type="button" class="hb-btn" data-go="connect">Open connection settings</button></details>'+
    '</section><section class="we-agents"><h2>Specialist agents</h2><p>Choose an agent above; each agent runs through the same Wonder engine and connected provider network.</p><div class="we-agent-list">'+agents.slice(1).map(a=>'<button type="button" data-we-agent="'+a[0]+'"><b>'+a[1]+'</b><small>'+a[3]+'</small></button>').join('')+'</div></section></div>';
}
async function runUnifiedTask(){
  const prompt=$('we-prompt').value.trim(),status=$('we-status'),out=$('we-output'),btn=document.querySelector('[data-hb-unified-run]');
  if(!prompt){toast('Write an instruction first');return}
  const task=document.querySelector('input[name="we-task"]:checked').value;
  const profile={
    general:['general','Answer clearly and directly.'],
    research:['research','Investigate systematically, separate evidence from interpretation, identify uncertainty and cite sources when available.'],
    engineer:['engineer','Use first principles, SI units, dimensional checks, calculations, design trade-offs and safe validation steps.'],
    study:['study','Teach from foundations with practical examples, worked steps, recap and knowledge checks.'],
    code:['code','Produce runnable code, tests and security notes; never claim unrun tests passed.'],
    creative:['creative','Create original work with coherent cinematic African-futurist direction.'],
    faith:['faith','Handle Bible study respectfully, distinguish scripture from interpretation and provide references.']
  }[$('we-agent').value]||['general','Answer clearly.'];
  const agent={id:'wonder-'+profile[0],name:profile[0],role:'Wonder specialist agent',mode:profile[0],prompt:profile[1]};
  btn.disabled=true;out.innerHTML='';status.textContent='Wonder is routing your task to a compatible connected AI…';
  try{
    if(task==='chat'){
      const answer=await BW.gen.text(prompt,{mode:profile[0],agent,max:2200});
      out.innerHTML='<article class="we-answer"><div class="we-answer-head">WONDER ENGINE · RESPONSE</div><div class="md">'+(BW.md?BW.md(answer):esc(answer).replace(/\n/g,'<br>'))+'</div></article>';
      status.textContent='Task completed inside Wonder.';
    }else if(task==='image'){
      const result=await BW.gen.image({prompt,aspect:$('we-shape').value});
      const url=URL.createObjectURL(result.blob),img=document.createElement('img');img.className='we-media';img.alt=prompt;img.src=url;out.appendChild(img);
      const meta=document.createElement('p');meta.className='hb-note';meta.textContent='Generated inside Wonder · '+(result.provider||'Connected image provider')+(result.model?' · '+result.model:'');out.appendChild(meta);
      const save=document.createElement('button');save.className='hb-btn';save.textContent='Save to Wonder Gallery';save.onclick=async()=>{await BW.gen.saveGallery({blob:result.blob,kind:'image',prompt,provider:result.provider});toast('Saved to Wonder Gallery')};out.appendChild(save);
      status.textContent='Image generation completed.';
    }else{
      let image=null;const file=$('we-reference').files[0];if(file){const shrunk=await BW.shrink(file,1024,.85);image=await BW.blobToDataURL(shrunk)}
      const result=await BW.gen.video({prompt,image,duration:Number($('we-duration').value)||5,onProgress:j=>{status.textContent='Wonder is creating video · '+(j.provider||'AI provider')+' · '+(j.status||'running')+' · '+(j.elapsed||0)+'s'}});
      const url=URL.createObjectURL(result.blob),video=document.createElement('video');video.className='we-media';video.controls=true;video.playsInline=true;video.src=url;out.appendChild(video);
      const meta=document.createElement('p');meta.className='hb-note';meta.textContent='Generated inside Wonder · '+(result.provider||'Connected video provider');out.appendChild(meta);
      const save=document.createElement('button');save.className='hb-btn';save.textContent='Save to Wonder Gallery';save.onclick=async()=>{await BW.gen.saveGallery({blob:result.blob,kind:'video',prompt,provider:result.provider});toast('Saved to Wonder Gallery')};out.appendChild(save);
      const dl=document.createElement('a');dl.className='hb-btn';dl.href=url;dl.download='barangel-wonder-video.'+(result.blob.type.includes('mp4')?'mp4':'webm');dl.textContent='Download video';out.appendChild(dl);
      status.textContent='Video generation completed.';
    }
  }catch(error){status.textContent='Wonder could not complete this task: '+(error.message||String(error));}
  finally{btn.disabled=false}
}
async function makeImage(){
  const p=$('hb-ip').value.trim(); if(!p){toast('Describe the image first');return}
  const shape=$('hb-shape').value,aspect=shape==='1024x576'?'16:9':shape==='576x1024'?'9:16':'1:1',out=$('hb-img'),btn=document.querySelector('[data-hb-image]');
  if(btn)btn.disabled=true;
  out.innerHTML='<p class="hb-note">Wonder is selecting an available image provider and generating…</p>';
  try{
    const result=await BW.gen.image({prompt:p,aspect});
    const url=URL.createObjectURL(result.blob),img=new Image();img.alt=p;img.className='hb-result';img.src=url;
    out.innerHTML='';out.appendChild(img);
    out.insertAdjacentHTML('beforeend','<p class="hb-note">Generated by '+esc(result.provider||'Wonder AI provider')+' · '+esc(result.model||'')+'</p>');
    const save=document.createElement('button');save.className='hb-btn';save.textContent='Save to Wonder Gallery';save.onclick=async()=>{await BW.gen.saveGallery({blob:result.blob,kind:'image',prompt:p,provider:result.provider});toast('Saved to Wonder Gallery')};out.appendChild(save);
  }catch(e){out.innerHTML='<p class="hb-note">Image generation failed: '+esc(e.message)+'. Check Admin → API Manager for ready image providers.</p>'}
  finally{if(btn)btn.disabled=false}
}
async function makeAIVideo(){
  if(busy)return;
  const p=$('hb-vp').value.trim(),out=$('hb-video-out'),status=$('hb-vst'),btn=document.querySelector('[data-hb-video]');
  if(!p){toast('Describe the video first');return}
  let image=null;
  const file=$('hb-vimage').files[0];
  if(file){const b=await BW.shrink(file,1024,.85);image=await BW.blobToDataURL(b)}
  const duration=Number($('hb-vduration').value)||5;
  busy=true;if(btn)btn.disabled=true;out.innerHTML='';status.textContent='Starting Wonder video generation…';
  try{
    const result=await BW.gen.video({prompt:p,image,duration,onProgress:j=>{status.textContent='Generating video… '+(j.provider||'Provider')+' · '+(j.status||'running')+' · '+(j.elapsed||0)+'s elapsed'}});
    const url=URL.createObjectURL(result.blob),video=document.createElement('video');video.className='hb-result';video.controls=true;video.playsInline=true;video.src=url;
    out.appendChild(video);
    const meta=document.createElement('p');meta.className='hb-note';meta.textContent='Generated by '+(result.provider||'Wonder AI provider');out.appendChild(meta);
    const save=document.createElement('button');save.className='hb-btn';save.textContent='Save movie to Wonder Gallery';save.onclick=async()=>{await BW.gen.saveGallery({blob:result.blob,kind:'video',prompt:p,provider:result.provider});toast('Saved to Wonder Gallery')};out.appendChild(save);
    const dl=document.createElement('a');dl.className='hb-btn';dl.href=url;dl.download='barangel-wonder-movie.'+(result.blob.type.includes('mp4')?'mp4':'webm');dl.textContent='Download movie';out.appendChild(dl);
    status.textContent='Video completed successfully.';
  }catch(e){status.textContent='Video generation failed: '+e.message+' Check Admin → API Manager for ready text-to-video or image-to-video providers.'}
  finally{busy=false;if(btn)btn.disabled=false}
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
let cine=null,reelTimer=null;
/* Blender films: ask the video host for each film's own thumbnail; the artwork stays if it cannot. */
function blenderThumbs(){
  const host='https://video.blender.org';
  document.querySelectorAll('#v-movies img[data-blender]').forEach(async img=>{
    try{
      const v=await (await fetch(host+'/api/v1/videos/'+encodeURIComponent(img.dataset.blender))).json();
      const big=(v.thumbnails||[]).slice().sort((a,b)=>b.width-a.width)[0];
      const path=(big&&big.fileUrl)||v.previewPath||v.thumbnailPath;
      if(path)img.src=new URL(path,host).href;
    }catch(_){}
  });
}
async function movies(sub){
  cine=cine||await BW.data('cinema',{rows:[],reel:[]});
  clearInterval(reelTimer);
  cinemaFilter='all';
  const found=/^watch:([\w.\-]+)$/.exec(sub||'');
  const posterFor=(m,category)=>{
    /* A real picture for titles without their own poster: barAngel artwork matched to the subject. */
    const text=[m.title,m.genre,category].join(' ').toLowerCase(),A='assets/cinema/',B='assets/brand/';
    const sets=[[/farm|agricultur|seed|forest|soil|food|harvest|climate|environment|tree/,[A+'agritech.jpg',A+'review-blue.jpg',A+'hero-home.jpg']],
      [/african|uganda|kenya|ghana|sierra|niger|kingdom|colonial|history|tuko|apocalypse|civilization/,[A+'kingdom-web.jpg',A+'queen.jpg',A+'review.jpg']],
      [/tech|innovation|digital|mobility|artificial intelligence|\bai\b/,[ 'tech-ai.jpg',B+'power-path.jpg',B+'thermal-sciences.jpg']],
      [/electri|energy|power|tesla|brain|bio|nerve/,[B+'power-path.jpg',B+'thermal-sciences.jpg','tech-ai.jpg']],
      [/engin|machine|craft|metal|iron|making/,[B+'power-transmission-atlas.jpg','barangel-lab.jpg','tech-automotive.jpg']],
      [/anima|blender|film|cinema|story/,[A+'hero-home.jpg',A+'queen.jpg',A+'shamayim.jpg',A+'agritech.jpg',A+'review.jpg']],
      [/faith|christ|heaven|jesus|death|earth|geodesy|world/,[A+'kingdom-web.jpg',A+'shamayim.jpg',A+'agritech.jpg']],
      [/documentary|documentaries/,[A+'review-blue.jpg',A+'review.jpg',A+'hero-home.jpg']]];
    const pool=(sets.find(x=>x[0].test(text))||[0,[A+'review-blue.jpg',A+'hero-home.jpg',A+'agritech.jpg']])[1];
    let n=0;for(const ch of String(m.title))n=(n*31+ch.charCodeAt(0))>>>0;
    return pool[n%pool.length];
  };
  const card=(m,r,i,category)=>{
    const fallback=posterFor(m,category);
    const art=String(m.poster||m.art||(m.yt?'https://i.ytimg.com/vi/'+encodeURIComponent(m.yt)+'/hqdefault.jpg':'')||fallback).replace('/maxresdefault.','/hqdefault.');
    const film=/^https:/.test(art)&&!art.includes('ytimg.com');
    const kind=String(m.genre||category||'').toLowerCase();
    const playable=m.yt||m.list||m.blender||m.concept;
    const search=[m.title,m.note,m.genre,category,m.year].join(' ').toLowerCase();
    return '<button type="button" class="cn-card" data-hb-play="'+r+':'+i+'" data-cn-kind="'+esc(kind)+'" data-cn-search="'+esc(search)+'"><span class="cn-shot'+(film?' cn-film':'')+'"><img loading="lazy"'+(m.blender&&art===fallback?' data-blender="'+esc(m.blender)+'"':'')+' alt="'+esc(m.title)+' film poster or trailer thumbnail" src="'+esc(art)+'" data-thumb="'+esc(m.yt?'https://i.ytimg.com/vi/'+encodeURIComponent(m.yt)+'/hqdefault.jpg':'')+'" data-fallback="'+esc(fallback)+'"><i aria-hidden="true">'+(playable?'▶':'↗')+'</i></span><em class="cn-tag">'+esc(playable?(m.concept?'barAngel original':m.yt?((m.kind==='full_documentary'||m.availability==='full film')?'Watch film':'Play trailer'):'Watch in app'):'Publisher page')+'</em><strong>'+esc(m.title)+'</strong><small>'+esc(m.note)+'</small></button>';
  };
  $('v-movies').innerHTML='<div class="hb cn">'+
  '<header class="cn-hero" style="background-image:url(\'assets/cinema/shamayim.jpg\')"><div><span>BARANGEL CINEMA & KNOWLEDGE</span><h1>Watch. Learn. Imagine.</h1><p>African stories, civilizations, engineering, crafts, philosophy and original barAngel worlds — curated in one playable library.</p></div></header>'+
  '<details class="cn-toolbar"><summary class="cn-toolbar-summary"><strong>Browse the cinema library</strong><span>Search and filter · tap to open</span></summary><div class="cn-toolbar-body"><label class="cn-search-label" for="cn-search">Search the library</label><input id="cn-search" type="search" placeholder="Films, kingdoms, engines, craft, philosophy…" autocomplete="off"><div class="cn-filterbar" aria-label="Filter the library"><button type="button" data-cn-filter="all" aria-pressed="true">Everything</button><button type="button" data-cn-filter="african" aria-pressed="false">African cinema</button><button type="button" data-cn-filter="animation" aria-pressed="false">Animation</button><button type="button" data-cn-filter="documentary" aria-pressed="false">Documentaries</button><button type="button" data-cn-filter="history" aria-pressed="false">Civilizations & history</button><button type="button" data-cn-filter="engineering" aria-pressed="false">Engineering & motors</button><button type="button" data-cn-filter="crafts" aria-pressed="false">African crafts</button><button type="button" data-cn-filter="philosophy" aria-pressed="false">Philosophy</button><button type="button" data-cn-filter="originals" aria-pressed="false">barAngel originals</button></div></div></details>'+
  '<div id="hb-player" class="cn-player" aria-live="polite"></div>'+
  '<nav class="hb-chips cn-quick-links" aria-label="More cinema resources"><button type="button" data-hb-jump="cn-civilizations">Civilization atlas</button><button type="button" data-hb-jump="cn-discover">Film libraries</button><button type="button" data-hb-jump="cn-classes">Filmmaking classes</button><button type="button" data-hb-jump="cn-library">Archive library</button></nav>'+
  cine.rows.map((r,i)=>'<section class="cn-shelf" id="cn-'+i+'"><div class="cn-shelf-head"><h2>'+esc(r.name)+'</h2><span>'+r.items.length+' titles</span></div><div class="cn-row">'+r.items.map((m,j)=>card(m,i,j,r.name)).join('')+'</div></section>').join('')+
  '<section id="cn-civilizations" class="cn-civilization-atlas"><div class="cn-shelf-head"><h2>African Civilization Atlas</h2><span>'+(cine.civilizations||[]).length+' historical powers and city networks</span></div><p class="hb-note">Explore influential African states, kingdoms and trading cities across different centuries. They were not one empire or one era: each had its own institutions, technologies, trade networks and historical context.</p><div class="cn-civilization-grid">'+(cine.civilizations||[]).map(x=>'<details class="cn-civ"><summary><strong>'+esc(x.name)+'</strong><small>'+esc(x.region)+' · '+esc(x.period)+'</small></summary><p>'+esc(x.strengths)+'</p><small class="cn-civ-note">'+esc(x.note)+'</small></details>').join('')+'</div></section>'+
  '<section id="cn-discover"><h2>Official film libraries</h2><p class="hb-note">Find African cinema, documentaries, faith films and archival collections from their official publishers. Availability, language and viewing rights vary by title and country.</p>'+links(cine.sources||[])+'</section>'+
  '<section id="cn-classes"><h2>Cinema and filmmaking classes</h2><p class="hb-note">Learn how films are researched, written, animated, edited and produced.</p>'+links(cine.classes||[])+'</section>'+
  '<section class="cn-policy"><h2>barAngel viewing standard</h2><p>'+esc((cine.policy||{}).standard||'Curated, family-respectful viewing.')+'</p><p class="hb-note">'+esc((cine.policy||{}).review_note||'Check the publisher description before viewing.')+'</p></section>'+
  '<section id="cn-library"><h2>Film library</h2><p class="hb-note">Older films and cartoons from the Internet Archive. Search results are screened using available title and catalogue metadata; unclear records are hidden.</p><form id="hb-find"><input id="hb-mq" type="search" aria-label="Search films" placeholder="Title or subject"><button class="hb-btn">Search</button></form><div class="hb-chips">'+SHELVES.map((s,i)=>'<button type="button" data-hb-shelf="'+i+'">'+s[0]+'</button>').join('')+'</div><div id="hb-films" aria-live="polite"></div></section>'+
  '<p class="hb-note">Videos belong to their publishers and can be removed by them. Blender films are by Blender Studio, openly licensed (CC BY).</p>'+hubNav('movies')+'</div>';
  document.querySelectorAll('#v-movies .cn-shot img[data-fallback]').forEach(img=>img.addEventListener('error',()=>{if(img.dataset.thumb){const thumb=img.dataset.thumb;img.dataset.thumb='';img.src=thumb;return;}if(img.dataset.fallback){img.src=img.dataset.fallback;img.removeAttribute('data-fallback');}},{once:false}));
  blenderThumbs();
  if(found)watch(found[1]);
  films('');
}
function show(src,title,note,source,fallback){
  clearInterval(reelTimer);
  const p=$('hb-player');
  const sourceLink=source?'<a class="hb-btn" href="'+esc(source)+'" target="_blank" rel="noopener noreferrer">Official film page ↗</a>':'';
  const fallbackLink=fallback?'<a class="hb-btn" href="'+esc(fallback)+'" target="_blank" rel="noopener noreferrer">Open video at publisher ↗</a>':'';
  const synopsis=(cine&&cine.rows||[]).flatMap(r=>r.items||[]).find(m=>m.title===title);
  const fullFilmLink=synopsis&&synopsis.watchUrl?'<a class="hb-btn" href="'+esc(synopsis.watchUrl)+'" target="_blank" rel="noopener noreferrer">Watch full film / streaming page ↗</a>':'';
  const direct=/\.(mp4|webm|ogg|m4v)(?:$|[?#])/i.test(src);
  const player=direct?'<video controls playsinline preload="metadata" src="'+esc(src)+'"></video>':'<iframe title="'+esc(title)+'" src="'+esc(src)+'" loading="eager" allow="autoplay; encrypted-media; picture-in-picture; fullscreen; web-share" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
  p.innerHTML='<div class="cn-player-frame">'+player+'</div><div class="cn-now"><strong>'+esc(title)+'</strong><small>'+esc(note||'')+'</small>'+(synopsis&&synopsis.synopsis?'<p class="cn-synopsis">'+esc(synopsis.synopsis)+'</p>':'')+fallbackLink+sourceLink+fullFilmLink+'<button type="button" class="hb-btn" data-hb-about="'+esc(title)+'">Ask Wonder about it</button><button type="button" class="hb-btn" data-hb-close>Close</button><p class="cn-playback-help">If the embedded player stays blank, use the publisher link above. Some publishers restrict embedded playback or regional access.</p></div>';
  const media=p.querySelector('video');if(media)media.addEventListener('error',()=>{const help=p.querySelector('.cn-playback-help');if(help)help.textContent='This media file could not be played in the current browser. Open the publisher source instead.';});
  p.scrollIntoView({behavior:'smooth',block:'start'});
}
function play(key){
  const [r,i]=key.split(':').map(Number),m=cine.rows[r].items[i];
  if(m.concept){const p=$('hb-player');clearInterval(reelTimer);p.innerHTML='<article class="cn-concept"><img src="'+esc(m.art||'assets/cinema/shamayim.jpg')+'" alt=""><span>BARANGEL ORIGINAL · IN DEVELOPMENT</span><h2>'+esc(m.title)+'</h2><p>'+esc(m.synopsis||m.note)+'</p><small>This is an original story concept, not a completed or released film.</small><button type="button" class="hb-btn" data-hb-about="Develop the screenplay, characters, scene plan and production brief for the barAngel original film: '+esc(m.title)+'. Keep the lead as a fictional barAngel character and mark all generated scenes as concept artwork until approved.">Develop with Wonder</button><button type="button" class="hb-btn" data-hb-close>Close</button></article>';p.scrollIntoView({behavior:'smooth',block:'start'});return;}
  const src=m.yt?'https://www.youtube-nocookie.com/embed/'+encodeURIComponent(m.yt)+'?rel=0&playsinline=1':m.list?'https://www.youtube-nocookie.com/embed/videoseries?list='+encodeURIComponent(m.list)+'&playsinline=1':m.blender?'https://video.blender.org/videos/embed/'+encodeURIComponent(m.blender):'';
  const fallback=m.yt?'https://www.youtube.com/watch?v='+encodeURIComponent(m.yt):m.list?'https://www.youtube.com/playlist?list='+encodeURIComponent(m.list):m.blender?(m.url||m.source||'https://video.blender.org/'):(m.source||m.watchUrl||'');
  if(src){show(src,m.title,m.note,m.source,fallback);return;}
  /* Route non-YouTube catalogue records through the same in-app player used by Wonder Media. */
  if(BW.universalPlayer&&typeof BW.universalPlayer.open==='function'&&BW.universalPlayer.embedFor(m)){
    BW.universalPlayer.open({...m,topic:m.genre||'Cinema & learning'});return;
  }
  if(m.url||m.embed_url){
    if(BW.browser&&typeof BW.browser.open==='function'){BW.browser.open(m.url||m.embed_url,m.title||'Cinema source');return;}
  }
  BW.toast&&BW.toast('This title has no verified playable source yet.');
}
function watch(id){const title=id.replace(/[_-]+/g,' ');const page='https://archive.org/details/'+encodeURIComponent(id);show('https://archive.org/embed/'+encodeURIComponent(id),title,'Internet Archive',page,page)}
function trailer(){
  clearInterval(reelTimer);
  const p=$('hb-player'),reel=cine.reel;if(!reel.length)return;let i=0;
  const frame=()=>{const [img,h,t]=reel[i];p.innerHTML='<figure class="cn-reel"><img src="'+esc(img)+'" alt=""><figcaption><b>'+esc(h)+'</b><span>'+esc(t)+'</span></figcaption></figure><div class="cn-now"><button type="button" class="hb-btn" data-hb-close>Close trailer</button></div>'};
  frame();p.scrollIntoView({behavior:'smooth'});
  reelTimer=setInterval(()=>{if(!p.isConnected||!p.querySelector('.cn-reel'))return clearInterval(reelTimer);i=(i+1)%reel.length;frame()},4000);
}
async function films(q){
  const out=$('hb-films'),mine=++movieToken;if(!out)return;
  out.innerHTML='<p class="hb-note">Loading films…</p>';
  const words=q.replace(/[^\p{L}\p{N} ']/gu,' ').trim();
  const blocked=/\b(adult|erotic|nudity|nude|porn\w*|sex\w*|striptease|prostitut\w*)\b/i;
  const positive=/\b(family|animation|animated|cartoon|documentary|history|historical|science|nature|education|educational|engineering|technology|biography|adventure|comedy|travel|religion|christian|space|industry|agriculture|wildlife|children|public domain|silent film|invention)\b/i;
  const query='mediatype:(movies) AND '+SHELVES[shelf][1]+(words?' AND ('+words.split(/\s+/).map(w=>'"'+w+'"').join(' AND ')+')':'')+' AND NOT subject:(adult OR erotic OR nudity OR nude OR porn OR pornography OR sex OR striptease) AND NOT title:(adult OR erotic OR nude OR porn OR sexual)';
  try{
    const safeDocs=[];
    for(let page=1;page<=5&&safeDocs.length<24;page++){
      const r=await fetch('https://archive.org/advancedsearch.php?q='+encodeURIComponent(query)+'&fl[]=identifier&fl[]=title&fl[]=year&fl[]=description&fl[]=subject&fl[]=collection&sort[]=downloads+desc&rows=60&page='+page+'&output=json');
      const batch=(await r.json()).response.docs||[];
      safeDocs.push(...batch.filter(d=>{const meta=[d.title,d.description,...(Array.isArray(d.subject)?d.subject:[d.subject||'']),...(Array.isArray(d.collection)?d.collection:[d.collection||''])].join(' ');return !blocked.test(meta)&&positive.test(meta)}));
      if(mine!==movieToken||!out.isConnected)return;
      if(batch.length<60)break;
    }
    const docs=safeDocs.slice(0,24);
    out.innerHTML=docs.length?'<div class="hb-grid">'+docs.map(d=>'<button type="button" class="hb-card" data-hb-watch="'+esc(d.identifier)+'"><img class="hb-poster" loading="lazy" alt="" src="https://archive.org/services/img/'+encodeURIComponent(d.identifier)+'"><strong>'+esc(d.title||d.identifier)+'</strong><small>'+esc(d.year||'')+' · screened catalogue metadata</small></button>').join('')+'</div>':'<p class="hb-note">No suitable titles found in this shelf. The gallery hides items with adult-content flags or insufficient descriptive metadata; try another shelf or a more specific subject.</p>';
  }catch(_){if(mine===movieToken)out.innerHTML='<p class="hb-note">The film library did not answer. Tap a shelf to try again.</p>'}
}

/* One row that links every part of Wonder together. */
function hubNav(here){
  return '<nav class="hb-chips" aria-label="Wonder sections">'+[['wonder','Wonder AI'],['aispace','Wonder Engine'],['movies','Cinema'],['academy','Video Academy'],['freecourses','Free Courses'],['university','University'],['faith','Bible study'],['quiz','Quiz & IQ'],['tracks','Study tracks'],['codelab','Code Lab'],['games','Games']].map(x=>'<button type="button" data-go="'+x[0]+'"'+(x[0]===here?' aria-current="page"':'')+'>'+x[1]+'</button>').join('')+'</nav>';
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

document.addEventListener('change',e=>{
  if(e.target.name==='we-task'){
    const task=e.target.value;
    const image=$('we-image-options'),video=$('we-video-options');
    if(image)image.hidden=task!=='image';
    if(video)video.hidden=task!=='video';
    const run=document.querySelector('[data-hb-unified-run]');
    if(run)run.textContent=task==='image'?'Generate image in Wonder →':task==='video'?'Generate video in Wonder →':'Run in Wonder →';
  }
});
let cinemaFilter='all';
function applyCinemaFilters(){
  const q=String($('cn-search')&&$('cn-search').value||'').trim().toLowerCase();
  const tests={
    african:/african|nigeria|kenya|sudan|uganda|senegal|benin|malawi|burundi|ethiopia|nubia|songhai|zimbabwe|ghana|west africa/,
    animation:/animation|animated|family/,
    documentary:/documentary|documentaries/,
    history:/history|kingdom|civilization|nubia|songhai|benin|ethiopia|zimbabwe/,
    engineering:/engineering|engine|motor|technology|electric|mechanic|invention|automotive/,
    crafts:/craft|metal|bronze|blacksmith|textile|weav|forg|casting/,
    philosophy:/philosophy|ubuntu|wisdom|thought/,
    originals:/barangel originals|original story|in development/
  };
  document.querySelectorAll('#v-movies .cn-card').forEach(card=>{
    const hay=(card.dataset.cnKind+' '+card.dataset.cnSearch).toLowerCase();
    const matchesText=!q||hay.includes(q);
    const test=tests[cinemaFilter];
    card.hidden=!(matchesText&&(!test||test.test(hay)));
  });
  document.querySelectorAll('#v-movies .cn-shelf').forEach(s=>{
    s.hidden=!s.querySelector('.cn-card:not([hidden])');
  });
}
document.addEventListener('input',e=>{if(e.target.id==='cn-search')applyCinemaFilters()});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-cn-filter]');if(!b)return;
  cinemaFilter=b.dataset.cnFilter||'all';
  document.querySelectorAll('#v-movies [data-cn-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
  applyCinemaFilters();
});
document.addEventListener('submit',e=>{if(e.target.id==='hb-find'){e.preventDefault();films($('hb-mq').value)}});
document.addEventListener('submit',e=>{if(e.target.id==='hb-read'){e.preventDefault();read()}});
document.addEventListener('click',async e=>{
  const at=s=>e.target.closest(s);let b;
  if(at('[data-hb-unified-run]')){runUnifiedTask();
  }else if((b=at('[data-we-agent]'))){const select=$('we-agent');if(select)select.value=b.dataset.weAgent;const prompt=$('we-prompt');if(prompt)prompt.focus();
  }else if((b=at('[data-hb-watch]')))watch(b.dataset.hbWatch);
  else if((b=at('[data-hb-play]')))play(b.dataset.hbPlay);
  else if(at('[data-hb-trailer]'))trailer();
  else if(at('[data-hb-close]')){clearInterval(reelTimer);$('hb-player').innerHTML=''}
  else if((b=at('[data-hb-shelf]'))){shelf=Number(b.dataset.hbShelf);films($('hb-mq').value)}
  else if((b=at('[data-hb-about]'))){if(BW.ask)BW.ask(b.dataset.hbAbout.startsWith('Develop the screenplay')?b.dataset.hbAbout:'Tell me about the film or documentary "'+b.dataset.hbAbout+'" and what an engineering student can learn from it. Say if you are not sure which one it is.')}
  else if((b=at('[data-hb-jump]'))){const el=$(b.dataset.hbJump);if(el)el.scrollIntoView({behavior:'smooth'})}
  else if(at('[data-hb-image]'))makeImage();
  else if(at('[data-hb-video]'))makeAIVideo();
  else if(at('[data-hb-movie]'))makeMovie();
  else if(at('[data-hb-judge]')){
    const list=['hb-a1','hb-a2','hb-a3'].map(i=>$(i).value.trim()).filter(Boolean);
    if(list.length<2){toast('Paste at least two answers');return}
    if(BW.ask)BW.ask('Compare these AI answers to the question "'+$('hb-q').value.trim()+'". Say where they agree, where they disagree, which claims need checking, then give one best answer.\n\n'+list.map((t,i)=>'ANSWER '+(i+1)+':\n'+t.slice(0,2500)).join('\n\n'));
  }else if((b=at('[data-hb-free]'))){const q=$('s-p');if(q)sset('ba_prompt',q.value);BW.go('aispace')}
});

/* ---------- Quiz and IQ-style practice ---------- */
let quizData=null;
async function quiz(){
  quizData=quizData||await BW.data('quiz',{categories:[]});
  if(!(quizData.categories||[]).length){quizData=null;delete BW.cache.quiz}
  const root=$('v-quiz'),cats=(quizData&&quizData.categories)||[];
  const best=n=>{try{return localStorage.getItem('bw_quiz_'+n)}catch(_){return null}};
  const head='<div class="hb">'+hubNav('quiz')+'<header class="hb-head"><span>BARANGEL · SHARPEN YOUR MIND</span><h1>Quiz & reasoning practice</h1><p>Every answer is explained. The reasoning set is practice only, not a certified IQ test.</p></header>';
  const menu=()=>{root.innerHTML=head+(cats.length?'<div class="hb-grid">'+cats.map((c,i)=>'<button type="button" class="hb-card" data-quiz="'+i+'"><strong>'+esc(c.name)+'</strong><small>'+c.questions.length+' questions'+(best(c.name)?' · best '+esc(best(c.name)):'')+'</small></button>').join('')+'</div>':'<p class="hb-note">Questions could not be loaded. Check your connection and reopen this page.</p>')+'</div>'};
  root.onclick=e=>{
    const pick=e.target.closest('[data-quiz]');if(!pick)return;
    const c=cats[+pick.dataset.quiz];let n=0,score=0;
    const ask=()=>{
      const q=c.questions[n];
      root.innerHTML=head+'<p class="hb-note">'+esc(c.name)+' · question '+(n+1)+' of '+c.questions.length+'</p><h2>'+esc(q.q)+'</h2><div class="hb-grid">'+q.options.map((o,i)=>'<button type="button" class="hb-card" data-opt="'+i+'">'+esc(o)+'</button>').join('')+'</div><div id="qz-why" aria-live="polite"></div></div>';
      root.querySelectorAll('[data-opt]').forEach(b=>b.onclick=()=>{
        const right=+b.dataset.opt===q.answer;if(right)score++;
        root.querySelectorAll('[data-opt]').forEach(x=>x.disabled=true);
        $('qz-why').innerHTML='<p><strong>'+(right?'Correct.':'Not quite. Answer: '+esc(q.options[q.answer])+'.')+'</strong> '+esc(q.why)+'</p><button type="button" class="hb-btn" id="qz-next">'+(n+1<c.questions.length?'Next question':'See score')+'</button>';
        $('qz-next').onclick=()=>{n++;n<c.questions.length?ask():done()};
      });
    };
    const done=()=>{
      const result=score+'/'+c.questions.length;
      if(score>=(parseInt(best(c.name),10)||0)){try{localStorage.setItem('bw_quiz_'+c.name,result)}catch(_){}}
      root.innerHTML=head+'<h2>'+esc(c.name)+': '+result+'</h2><button type="button" class="hb-btn" id="qz-back">Choose another set</button></div>';
      $('qz-back').onclick=menu;
    };
    ask();
  };
  menu();
}

/* ---------- Study tracks ---------- */
let trackData=null;
async function tracks(sub){
  trackData=trackData||await BW.data('tracks',{tracks:[]});
  const root=$('v-tracks'),list=(trackData&&trackData.tracks)||[];
  if(!list.length){trackData=null;delete BW.cache.tracks}
  const seen=id=>{try{return JSON.parse(localStorage.getItem('bw_track_'+id)||'[]')}catch(_){return []}};
  const t=list.find(x=>x.id===sub);
  const head=(k,h1,p)=>'<div class="hb">'+hubNav('tracks')+'<header class="hb-head"><span>'+k+'</span><h1>'+esc(h1)+'</h1><p>'+esc(p)+'</p></header>';
  if(!t){
    const go=(to,icon,name,note)=>'<button type="button" class="hb-card" data-go="'+to+'"><b class="tk-ic">'+icon+'</b><strong>'+name+'</strong><small>'+note+'</small></button>';
    root.innerHTML=head('BARANGEL · LEARN AND BUILD','Study tracks','Short lessons with a check after each, videos and a tutor.')+
      (list.length?'<div class="hb-grid">'+list.map(x=>'<button type="button" class="hb-card" data-track="'+x.id+'"><b class="tk-ic">'+x.icon+'</b><strong>'+esc(x.name)+'</strong><small>'+esc(x.blurb)+' · '+seen(x.id).length+'/'+x.lessons.length+' done</small></button>').join('')+'</div>':'<p class="hb-note">Lessons could not be loaded. Check your connection and reopen this page.</p>')+
      '<h2>Practise and explore</h2><div class="hb-grid">'+go('codelab','⌨️','Code Lab','Write a page and preview it')+go('games','🎮','Games','Drive and gear challenge')+go('quiz','🧠','Quiz & IQ','Explained answers')+go('universe','🌌','barAngel Universe','Stories and worlds')+go('kingdom','🏛️','barAngel Kingdom','Institutions and systems')+'</div></div>';
  }else{
    const done=seen(t.id);
    root.innerHTML=head('STUDY TRACK',t.name,t.blurb)+'<button type="button" class="hb-btn" data-go="tracks">← All tracks</button>'+
      t.lessons.map((l,i)=>'<details class="tk-lesson"'+(i===0?' open':'')+'><summary>'+(done.includes(i)?'✓ ':'')+(i+1)+'. '+esc(l.t)+'</summary><p>'+esc(l.body)+'</p><p><strong>Check: </strong>'+esc(l.check)+'</p><details><summary>Show answer</summary><p>'+esc(l.answer)+'</p></details><button type="button" class="hb-btn" data-done="'+i+'">Mark done</button></details>').join('')+
      '<div><button type="button" class="hb-btn" data-videos>Find videos</button><button type="button" class="hb-btn" data-tutor>Ask the tutor</button>'+(t.links||[]).map(k=>ext(k[1],esc(k[0])+' ↗','hb-btn')).join('')+'</div></div>';
  }
  root.onclick=e=>{
    let b;
    if((b=e.target.closest('[data-track]')))BW.go('tracks',b.dataset.track);
    else if((b=e.target.closest('[data-done]'))&&t){const d=new Set(seen(t.id));d.add(+b.dataset.done);try{localStorage.setItem('bw_track_'+t.id,JSON.stringify([...d]))}catch(_){}b.textContent='Done ✓'}
    else if(e.target.closest('[data-videos]')&&t){if(BW.browser)BW.browser.search(t.video)}
    else if(e.target.closest('[data-tutor]')&&t&&BW.ask)BW.ask('Tutor me in '+t.name+', starting with "'+t.lessons[0].t+'". Teach step by step with a worked example, then ask me questions.');
  };
}

/* ---------- Code lab: runs in a sandboxed frame, on this device ---------- */
const STARTER='<h2 style="color:#0a7">Hello from barAngel</h2>\n<p>Gear ratio 80:20 = <b id="r"></b></p>\n<button onclick="console.log(\'clicked\')">Click me</button>\n<script>\ndocument.getElementById("r").textContent = 80 / 20;\nconsole.log("page ready");\n<\/script>';
const PROJECTS=[
['Ohm\'s law calculator','<h3>Ohm\'s law</h3>\nVolts <input id="v" type="number" value="12"> Ohms <input id="r" type="number" value="4">\n<button onclick="run()">Calculate</button><p id="o"></p>\n<script>\nfunction run(){ document.getElementById("o").textContent = (v.value / r.value) + " A"; }\nrun();\n<\/script>'],
['Spinning gear (canvas)','<canvas id="c" width="300" height="300"></canvas>\n<script>\nconst x = c.getContext("2d"); let a = 0;\nfunction draw(){\n  x.clearRect(0,0,300,300); x.save(); x.translate(150,150); x.rotate(a += 0.01);\n  x.fillStyle = "#b8860b";\n  for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.fillRect(-10,-120,20,30); }\n  x.beginPath(); x.arc(0,0,95,0,7); x.fill(); x.restore();\n  requestAnimationFrame(draw);\n}\ndraw();\n<\/script>'],
['Reynolds number','<h3>Flow in a pipe</h3>\n<script>\nconst density = 1000, speed = 0.5, diameter = 0.05, viscosity = 0.001;\nconst re = density * speed * diameter / viscosity;\nconst flow = re < 2300 ? "laminar" : re > 4000 ? "turbulent" : "transitional";\ndocument.body.append("Re = " + re.toFixed(0) + " : " + flow);\nconsole.log(re);\n<\/script>'],
['Loops and arrays','<pre id="o"></pre>\n<script>\nconst rpm = [600, 900, 1200, 1800];\nfor (const n of rpm) o.textContent += n + " rpm = " + (n * 2 * Math.PI / 60).toFixed(1) + " rad/s\\n";\n<\/script>']
];
function codelab(){
  const root=$('v-codelab');
  if(root.querySelector('#cl-code'))return;
  let saved='';try{saved=localStorage.getItem('bw_codelab')||''}catch(_){}
  root.innerHTML='<div class="hb">'+hubNav('codelab')+'<header class="hb-head"><span>BARANGEL · BUILD IT</span><h1>Code Lab</h1><p>HTML, CSS and JavaScript. It runs on your device, separated from the rest of Wonder.</p></header><textarea id="cl-code" rows="12" spellcheck="false" autocapitalize="off" aria-label="Code"></textarea><button type="button" class="hb-btn" id="cl-run">▶ Run</button><button type="button" class="hb-btn" id="cl-reset">Reset</button><button type="button" class="hb-btn" id="cl-ask">Explain my code</button><iframe id="cl-out" title="Preview" sandbox="allow-scripts"></iframe><pre id="cl-log" aria-live="polite"></pre></div>';
  const code=$('cl-code'),out=$('cl-out'),log=$('cl-log');
  code.value=saved||STARTER;
  code.insertAdjacentHTML('beforebegin','<div class="cl-projects">'+PROJECTS.map((p,i)=>'<button type="button" class="hb-btn" data-project="'+i+'">'+esc(p[0])+'</button>').join('')+'</div>');
  root.querySelectorAll('[data-project]').forEach(b=>b.onclick=()=>{const known=[STARTER,...PROJECTS.map(p=>p[1])];if(code.value.trim()&&!known.includes(code.value)&&!confirm('Replace your code with this project?'))return;code.value=PROJECTS[+b.dataset.project][1];$('cl-run').click()});
  const hook='<script>(()=>{const s=m=>parent.postMessage({clab:String(m)},"*");console.log=(...a)=>s(a.join(" "));console.error=console.log;window.onerror=(m,u,l)=>{s("Line "+l+": "+m)}})();<\/script>\n';
  $('cl-run').onclick=()=>{log.textContent='';out.srcdoc=hook+code.value;try{localStorage.setItem('bw_codelab',code.value)}catch(_){}};
  $('cl-reset').onclick=()=>{code.value=STARTER;$('cl-run').click()};
  $('cl-ask').onclick=()=>BW.ask&&BW.ask('Explain this code line by line and point out any bugs:\n```\n'+code.value.slice(0,6000)+'\n```',{mode:'code'});
  // Leaving the lab unloads the preview so its timers and sound stop.
  new MutationObserver(()=>{if(!root.classList.contains('on'))out.removeAttribute('srcdoc')}).observe(root,{attributes:true,attributeFilter:['class']});
  window.addEventListener('message',e=>{if(e.source===out.contentWindow&&e.data&&typeof e.data.clab==='string')log.textContent=(log.textContent+e.data.clab+'\n').slice(-3000)});
}

/* ---------- Games ---------- */
const rnd=a=>a[Math.floor(Math.random()*a.length)];
const DRILLS=[
  ()=>{const i=rnd([2,3,4,5]),r=rnd([4,6,10,12]);return{q:'A '+r+' Ω resistor carries '+i+' A. What voltage is across it, in volts?',a:i*r}},
  ()=>{const f=rnd([20,50,80,100]),d=rnd([0.2,0.5,1.5,2]);return{q:'A force of '+f+' N acts '+d+' m from a pivot, at right angles. Torque in N·m?',a:f*d}},
  ()=>{const f=rnd([100,200,600,900]),m=rnd([0.01,0.02,0.05]);return{q:f+' N presses on '+m+' m². Pressure in Pa?',a:Math.round(f/m)}},
  ()=>{const n=3+Math.floor(Math.random()*28);return{q:'Write '+n+' in binary.',a:n.toString(2),text:true}},
  ()=>{const re=rnd([800,1500,6000,20000]);return{q:'Pipe flow has Re = '+re+'. Type laminar or turbulent.',a:re<2300?'laminar':'turbulent',text:true}}
];
function drills(root){
  root.querySelector('.hb').insertAdjacentHTML('beforeend','<h2>Workshop Quick-Fire</h2><p id="qf-q"></p><input id="qf-a" autocomplete="off" autocapitalize="off" aria-label="Your answer"> <button type="button" class="hb-btn" id="qf-go">Answer</button><p id="qf-r" role="status"></p>');
  let now,score=0,total=0;
  const next=()=>{now=rnd(DRILLS)();$('qf-q').textContent=now.q;$('qf-a').value=''};
  const check=()=>{const v=$('qf-a').value.trim().toLowerCase();if(!v)return;const ok=now.text?v.replace(/^0+(?=[01])/,'')===String(now.a):Math.abs(Number(v)-now.a)<1e-6;total++;score+=ok?1:0;$('qf-r').textContent=(ok?'Correct. ':'Answer: '+now.a+'. ')+'Score '+score+'/'+total;next()};
  $('qf-go').onclick=check;$('qf-a').onkeydown=e=>{if(e.key==='Enter')check()};
  next();
}
let gameFrame=0;
function games(){
  const root=$('v-games');cancelAnimationFrame(gameFrame);
  root.innerHTML='<div class="hb">'+hubNav('games')+'<header class="hb-head"><span>BARANGEL · PLAY</span><h1>Games</h1><p>Drive the night road, or test your gear maths.</p></header><h2>Kingdom Drive</h2><canvas id="gm-road" width="360" height="420" aria-label="Driving game"></canvas><div><button type="button" class="hb-btn" data-lane="-1">◀ Left</button><button type="button" class="hb-btn" id="gm-start">Start</button><button type="button" class="hb-btn" data-lane="1">Right ▶</button></div><h2>Gear challenge</h2><p id="gm-q"></p><input id="gm-a" type="number" inputmode="numeric" aria-label="Output speed in rpm" placeholder="Output rpm"><button type="button" class="hb-btn" id="gm-check">Check</button><p id="gm-r" aria-live="polite"></p></div>';
  let ans=0,streak=0;
  const next=()=>{const pick=a=>a[Math.floor(Math.random()*a.length)],d=pick([20,30,40]),k=pick([2,3,4]),n=pick([600,900,1200,1800]);ans=n/k;$('gm-q').textContent='A '+d+'-tooth gear turns at '+n+' rpm and drives a '+d*k+'-tooth gear. Output rpm?';$('gm-a').value=''};
  $('gm-check').onclick=()=>{const right=Number($('gm-a').value)===ans;streak=right?streak+1:0;$('gm-r').textContent=(right?'Correct. ':'Not quite, it was '+ans+' rpm. ')+'Streak: '+streak;next()};
  next();
  const c=$('gm-road'),x=c.getContext('2d'),W=c.width,H=c.height,top=130;
  let lane=0,pos=0,cars=[],score=0,run=false,last=0,best=0;
  try{best=+localStorage.getItem('bw_drive_best')||0}catch(_){}
  const project=(l,z)=>{const p=1/(1+z*5);return{x:W/2+l*115*p,y:top+(H-top-30)*p,s:p}};
  const car=(l,z,col)=>{const q=project(l,z),w=70*q.s,h=42*q.s;x.fillStyle='rgba(0,0,0,.45)';x.fillRect(q.x-w/2,q.y-4*q.s,w,10*q.s);x.fillStyle=col;x.fillRect(q.x-w/2,q.y-h*.6,w,h*.6);x.fillRect(q.x-w*.32,q.y-h,w*.64,h*.45);x.fillStyle='#ff4a3d';x.fillRect(q.x-w*.42,q.y-h*.4,w*.16,h*.14);x.fillRect(q.x+w*.26,q.y-h*.4,w*.16,h*.14)};
  const draw=()=>{
    const sky=x.createLinearGradient(0,0,0,top+40);sky.addColorStop(0,'#040b1d');sky.addColorStop(1,'#0e5a6b');x.fillStyle=sky;x.fillRect(0,0,W,H);
    x.fillStyle='#f6c95a';x.beginPath();x.arc(280,55,22,0,7);x.fill();
    x.fillStyle='#0b1a2b';for(let i=0;i<12;i++)x.fillRect(i*32,top-20-((i*37)%55),26,90);
    x.fillStyle='#0d3324';x.fillRect(0,top+10,W,H);
    x.fillStyle='#1d222b';x.beginPath();x.moveTo(W/2-22,top+10);x.lineTo(W/2+22,top+10);x.lineTo(W+20,H);x.lineTo(-20,H);x.fill();
    x.fillStyle='#f6c95a';for(let i=0;i<9;i++){const z=((i/9-pos)%1+1)%1*2;[-.5,.5].forEach(l=>{const q=project(l,z);x.fillRect(q.x-2*q.s,q.y,4*q.s,26*q.s)})}
    cars.slice().sort((a,b)=>b.z-a.z).forEach(o=>car(o.l,o.z,o.col));
    car(lane,0,'#f6c95a');
    x.fillStyle='#fff';x.font='700 15px system-ui';x.fillText('Score '+Math.floor(score)+'   Best '+best,12,24);
    if(!run)x.fillText(score?'Crash! Tap Start to drive again':'Tap Start to drive',70,H/2);
  };
  const step=t=>{
    if(!c.isConnected||!root.classList.contains('on')){run=false;return}
    const dt=Math.min((t-last)/1000||0,.05);last=t;const speed=.55+score/600;
    pos+=dt*speed;score+=dt*10;
    cars.forEach(o=>o.z-=dt*speed);
    if(!cars.length||cars[cars.length-1].z<1.2)cars.push({l:Math.floor(Math.random()*3)-1,z:2,col:['#2fb7c9','#2bb673','#e8eef5'][Math.floor(Math.random()*3)]});
    if(cars.some(o=>o.l===lane&&o.z<.05&&o.z>-.03)){run=false;best=Math.max(best,Math.floor(score));try{localStorage.setItem('bw_drive_best',best)}catch(_){}}
    cars=cars.filter(o=>o.z>-.1);draw();
    if(run)gameFrame=requestAnimationFrame(step);
  };
  const move=d=>{lane=Math.max(-1,Math.min(1,lane+d));if(!run)draw()};
  root.querySelectorAll('[data-lane]').forEach(b=>b.onclick=()=>move(+b.dataset.lane));
  c.onclick=e=>move(e.offsetX<c.clientWidth/2?-1:1);
  root.onkeydown=e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)};
  $('gm-start').onclick=()=>{cancelAnimationFrame(gameFrame);lane=0;cars=[];score=0;run=true;last=performance.now();gameFrame=requestAnimationFrame(step)};
  draw();
  drills(root);
}

const view=fn=>({show:async sub=>{await load();await fn(sub)}});
BW.views.aispace=view(aiSpace);
BW.views.freecourses=view(freeCourses);
BW.views.faith=view(faith);
BW.views.movies=view(movies);
BW.views.quiz=view(quiz);
BW.views.tracks=view(tracks);
BW.views.codelab=view(codelab);
BW.views.games=view(games);
/* Stop playback when leaving the cinema. */
if($('v-movies'))new MutationObserver(leaveCinema).observe($('v-movies'),{attributes:true,attributeFilter:['class']});
function leaveCinema(){const p=$('hb-player');if(p&&p.firstChild&&!$('v-movies').classList.contains('on')){clearInterval(reelTimer);p.innerHTML=''}}
/* Doorways from the existing media pages. */
['mediahub'].forEach(name=>{const v=BW.views[name];if(!v)return;const show=v.show;v.show=function(){const r=show.apply(this,arguments);const add=()=>{const el=$('v-'+name);if(el&&!el.querySelector('.hb-banner'))el.insertAdjacentHTML('beforeend','<button type="button" class="hb-banner" data-go="movies"><b>Free Movies ▶</b><span>Search and watch public-domain films and cartoons</span></button>')};setTimeout(add,60);if(r&&r.then)r.then(add);return r}});

/* A small doorway on the University page; its courses are left as they are. */
const uni=BW.views.university;
if(uni){const show=uni.show;uni.show=function(){const r=show.apply(this,arguments);const add=()=>{const el=$('v-university');if(el&&!el.querySelector('.hb-banner'))el.insertAdjacentHTML('beforeend','<button type="button" class="hb-banner" data-go="freecourses"><b>More free courses ↗</b><span>MIT OpenCourseWare, NPTEL, Saylor and others</span></button>')};setTimeout(add,60);return r}}
if(/^#(aispace|freecourses|faith|university|movies)/.test(location.hash))BW.route();
})();
