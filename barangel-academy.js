/* barAngel Video Academy: playlists in lesson order, real thumbnails from the YouTube player, and a book shelf. */
(function(){
'use strict';
const BW=window.BW; if(!BW||!BW.views) return;
const esc=BW.esc;
const store={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(_){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(_){}}};
let data=null,player=null,current=null,pos=0,apiReady=null,token=0;
const root=()=>document.getElementById('v-academy');
const art=t=>'assets/practical/'+t.art+'.svg';
const ids=c=>store.get('ba_ac_ids_'+c.list,[]);
const done=c=>store.get('ba_ac_done_'+c.list,[]);
const total=c=>ids(c).length||c.count||0;
const thumb=id=>'https://i.ytimg.com/vi/'+id+'/mqdefault.jpg';
const find=list=>{for(const t of data.tracks)for(const c of t.courses)if(c.list===list)return{t,c};return null};

async function load(){ if(!data) data=await BW.data('academy',{tracks:[],books:[]}); return data; }

function card(t,c,n){
  const i=ids(c),d=done(c).length,all=total(c);
  return '<button type="button" class="ac-course" data-ac-open="'+esc(c.list)+'"><span class="ac-shot" style="background-image:url(\''+(i[0]?thumb(i[0]):art(t))+'\')"><b>'+n+'</b></span><span class="ac-meta"><strong>'+esc(c.title)+'</strong><small>'+esc(c.by)+'</small><small>'+(all?all+' videos':'Full playlist')+(d?' · '+d+' watched':'')+'</small></span></button>';
}
function cover(b){
  const t=data.tracks.find(x=>x.id===b.track)||data.tracks[0];
  return '<a class="ac-book" href="'+esc(b.url)+'" target="_blank" rel="noopener noreferrer"><span class="ac-cover ac-'+esc(t.id)+'"><img src="'+art(t)+'" alt="" loading="lazy"><em>'+esc(b.title)+'</em></span><small>'+esc(b.by)+' · read free ↗</small></a>';
}
function home(){
  stop();
  const count=data.tracks.reduce((a,t)=>a+t.courses.length,0),known=data.tracks.reduce((a,t)=>a+t.courses.reduce((s,c)=>s+total(c),0),0);
  root().innerHTML='<div class="ac"><header class="ac-head"><span>BARANGEL VIDEO ACADEMY</span><h1>Learn in order, craft by craft</h1><p>'+count+' courses · '+known+' videos counted so far. Lesson totals fill in as you open each course.</p><input id="ac-filter" type="search" placeholder="Find a course: welding, fluids, CAD…" aria-label="Filter courses"></header>'+
  '<nav class="ac-chips">'+data.tracks.map(t=>'<button type="button" data-ac-jump="'+t.id+'">'+esc(t.name)+'</button>').join('')+'<button type="button" data-ac-jump="sheets">Study sheets</button><button type="button" data-ac-jump="books">Books</button></nav>'+
  data.tracks.map(t=>'<section class="ac-track" id="ac-t-'+t.id+'"><h2>'+esc(t.name)+'</h2><div class="ac-grid">'+t.courses.map((c,i)=>card(t,c,i+1)).join('')+'</div></section>').join('')+
  '<section class="ac-track" id="ac-t-sheets"><h2>barAngel visual study sheets</h2><p class="ac-note">Tap to enlarge. Check formulas against your lecture notes.</p><div class="ac-grid">'+(data.sheets||[]).map(s=>'<a class="ac-course" href="'+esc(s.image)+'" target="_blank" rel="noopener"><img class="ac-sheet" src="'+esc(s.image)+'" alt="'+esc(s.title)+'" loading="lazy"><span class="ac-meta"><strong>'+esc(s.title)+'</strong></span></a>').join('')+'</div></section>'+
  '<section class="ac-track" id="ac-t-books"><h2>Illustrated book shelf</h2><div class="ac-books">'+data.books.map(cover).join('')+'</div></section></div>';
}
function youtubeApi(){
  if(window.YT&&window.YT.Player) return Promise.resolve();
  if(!apiReady) apiReady=new Promise((ok,no)=>{
    const prev=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{if(prev)prev();ok()};
    const s=document.createElement('script');s.src='https://www.youtube.com/iframe_api';
    s.onerror=()=>{apiReady=null;s.remove();no(new Error('YouTube unreachable'))};
    document.head.appendChild(s);
    setTimeout(()=>{if(!(window.YT&&window.YT.Player)){apiReady=null;no(new Error('YouTube timed out'))}},12000);
  });
  return apiReady;
}
function stop(){token++;if(player){try{player.destroy()}catch(_){}player=null}current=null}
function lessons(){
  const box=document.getElementById('ac-lessons');if(!box||!current)return;
  const {t,c}=current,i=ids(c),d=new Set(done(c)),all=i.length||c.count||0;
  if(!all){box.innerHTML='<p class="ac-note">The lesson list appears when the player loads. You can also use the playlist button inside the video.</p>';return}
  let h='';
  for(let n=0;n<all;n++) h+='<button type="button" class="ac-lesson'+(n===pos?' on':'')+(d.has(n)?' seen':'')+'" data-ac-play="'+n+'"><span class="ac-shot" style="background-image:url(\''+(i[n]?thumb(i[n]):art(t))+'\')"><b>'+(n+1)+'</b></span><small>Lesson '+(n+1)+(d.has(n)?' ✓':'')+'</small></button>';
  box.innerHTML=h;
}
function sync(){
  if(!player||!current||!player.getPlaylist)return;
  const list=player.getPlaylist()||[];
  let changed=false;
  if(list.length&&list.length!==ids(current.c).length){store.set('ba_ac_ids_'+current.c.list,list);changed=true}
  const n=player.getPlaylistIndex?player.getPlaylistIndex():-1;
  if(n>=0&&n!==pos){pos=n;store.set('ba_ac_pos_'+current.c.list,n);changed=true}
  const title=(player.getVideoData&&player.getVideoData()||{}).title,el=document.getElementById('ac-now');
  if(el)el.textContent='Lesson '+(pos+1)+(title?' · '+title:'');
  if(changed)lessons();
}
function fallback(c){
  const box=document.getElementById('ac-player');if(!box)return;
  box.innerHTML='<iframe title="'+esc(c.title)+'" src="https://www.youtube.com/embed/videoseries?list='+encodeURIComponent(c.list)+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>';
}
function open(list){
  const hit=find(list);if(!hit){home();return}
  stop();current=hit;let skips=0;const mine=token,{t,c}=hit;pos=store.get('ba_ac_pos_'+list,0);
  root().innerHTML='<div class="ac"><button type="button" class="ac-back" data-ac-home>← All courses</button><div class="ac-player" id="ac-player"><div id="ac-yt"></div></div><h2 id="ac-now">Lesson '+(pos+1)+'</h2><p class="ac-note"><b>'+esc(c.title)+'</b> · '+esc(c.by)+' · '+esc(t.name)+'</p>'+
  '<div class="ac-actions"><button type="button" data-ac-step="-1">‹ Previous</button><button type="button" data-ac-done>Mark watched ✓</button><button type="button" data-ac-step="1">Next ›</button></div>'+
  '<div class="ac-actions"><a href="https://www.youtube.com/playlist?list='+encodeURIComponent(list)+'" target="_blank" rel="noopener noreferrer">Open on YouTube ↗</a><button type="button" data-ac-tutor>Ask Wonder about this lesson</button></div><div class="ac-lessons" id="ac-lessons"></div></div>';
  window.scrollTo(0,0);lessons();
  youtubeApi().then(()=>{
    if(mine!==token)return;
    player=new window.YT.Player('ac-yt',{width:'100%',height:'100%',playerVars:{listType:'playlist',list,index:pos,playsinline:1,rel:0},
      events:{onReady:()=>{sync();setTimeout(sync,1500)},onStateChange:ev=>{if(ev.data===1)skips=0;sync()},
        onError:ev=>{
          // Skip a removed or blocked lesson, at most three in a row.
          // 100 removed, 101/150 embedding blocked. Other codes are player faults: stay put.
          if([100,101,150].includes(ev&&ev.data)&&skips<3&&pos+1<total(c)){skips++;const bad=pos+1;play(pos+1);if(BW.toast)BW.toast('Lesson '+bad+' is unavailable, moved to the next one.');return}
          const el=document.getElementById('ac-now');if(el)el.textContent='This lesson is not available here. Choose another, or Open on YouTube.'}}});
  }).catch(()=>{if(mine===token)fallback(c)});
}
function play(n){
  if(!current)return;const all=total(current.c);
  if(n<0||(all&&n>=all))return;
  pos=n;store.set('ba_ac_pos_'+current.c.list,n);
  if(player&&player.playVideoAt)player.playVideoAt(n);
  lessons();window.scrollTo(0,0);
}
document.addEventListener('click',e=>{
  const at=s=>e.target.closest(s);let b;
  if((b=at('[data-ac-open]')))BW.go('academy',b.dataset.acOpen);
  else if(at('[data-ac-home]'))BW.go('academy');
  else if((b=at('[data-ac-jump]'))){const el=document.getElementById('ac-t-'+b.dataset.acJump);if(el)el.scrollIntoView({behavior:'smooth'})}
  else if((b=at('[data-ac-play]')))play(Number(b.dataset.acPlay));
  else if((b=at('[data-ac-step]')))play(pos+Number(b.dataset.acStep));
  else if(at('[data-ac-done]')&&current){const d=new Set(done(current.c));d.add(pos);store.set('ba_ac_done_'+current.c.list,[...d]);lessons()}
  else if(at('[data-ac-tutor]')&&current&&BW.ask)BW.ask('Tutor me on lesson '+(pos+1)+' of the course "'+current.c.title+'" by '+current.c.by+'. '+((document.getElementById('ac-now')||{}).textContent||'')+'. Explain the key ideas with one worked example, then quiz me with 3 questions.');
});
document.addEventListener('input',e=>{
  if(e.target.id!=='ac-filter')return;const q=e.target.value.trim().toLowerCase();
  root().querySelectorAll('.ac-track').forEach(s=>{
    const head=s.querySelector('h2').textContent.toLowerCase();let any=false;
    s.querySelectorAll('.ac-course,.ac-book').forEach(c=>{const ok=!q||(head+' '+c.textContent.toLowerCase()).includes(q);c.hidden=!ok;any=any||ok});
    s.hidden=!any;
  });
});
window.addEventListener('hashchange',()=>{if(!location.hash.startsWith('#academy'))stop()});
window.addEventListener('popstate',()=>{if(!location.hash.startsWith('#academy'))stop()});
document.addEventListener('click',e=>{if(current&&e.target.closest('#nav [data-v], [data-go]'))setTimeout(()=>{if(!location.hash.startsWith('#academy'))stop()},0)});
BW.views.academy={show:async sub=>{await load();if(sub)open(sub);else home()}};

/* Put the Academy at the top of the Media Hub without replacing what is there. */
const media=BW.views.mediahub;
function banner(){
  const el=document.getElementById('v-mediahub');if(!el||el.querySelector('.ac-banner'))return;
  el.insertAdjacentHTML('afterbegin','<button type="button" class="ac-banner" data-go="academy"><b>▶ Video Academy</b><span>Ordered courses by craft, lesson thumbnails and the book shelf</span></button>');
}
if(media){const show=media.show;media.show=function(){const r=show.apply(this,arguments);banner();if(r&&r.then)r.then(banner);return r}}
if(location.hash.startsWith('#academy')||location.hash.startsWith('#mediahub'))BW.route();
})();
