(function(){
'use strict';
const BW=window.BW;if(!BW||!BW.views||!BW.views.workspace)return;
const $=s=>document.querySelector(s),esc=BW.esc;
const oldShow=BW.views.workspace.show;
const channels=[['YouTube','https://www.youtube.com/channel/UCw4Z3WORwen6IkGXq_Xv8aw'],['TikTok','https://www.tiktok.com/@barangel.7'],['Instagram','https://www.instagram.com/bar_angel_fire/']];
const topics=[['Mechanical','mechanical engineering mechanisms thermodynamics fluid mechanics workshop lessons'],['Electrical','electrical engineering circuits electronics motors generators lessons'],['AI & Python','Python programming artificial intelligence machine learning software tutorials'],['CAD & 3D','FreeCAD Blender CAD parametric mechanical design tutorials'],['Simulation & robotics','engineering simulation CFD FEA robotics digital twin tutorials'],['African innovation','African engineering agriculture energy water manufacturing innovation'],['barAngel universe','African futurism engineering technology concept design educational']];
const key='ba_edu_video_references_v1',get=()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch(_){return[]}},put=x=>localStorage.setItem(key,JSON.stringify(x.slice(0,250)));
function watch(platform='youtube'){const configs={youtube:{label:'YouTube',url:'https://www.youtube.com/channel/UCw4Z3WORwen6IkGXq_Xv8aw',embed:'https://www.youtube.com/embed/videoseries?list=UUw4Z3WORwen6IkGXq_Xv8aw',note:'Official barAngel YouTube uploads. Use the video search below to discover additional engineering lessons.'},tiktok:{label:'TikTok',url:'https://www.tiktok.com/@barangel.7',embed:'https://www.tiktok.com/embed/@barangel.7',note:'Official barAngel TikTok profile. TikTok may block embedded playback in some browsers; the profile link remains available.'},instagram:{label:'Instagram',url:'https://www.instagram.com/bar_angel_fire/',embed:'https://www.instagram.com/bar_angel_fire/embed/',note:'Official barAngel Instagram profile. Instagram may require sign-in or block embedded viewing; use the profile link if the preview does not load.'}};const c=configs[platform]||configs.youtube;return '<div class="iw-section-head"><div><h2>barAngel Learning Media Hub</h2><p>Educational media, project updates and learning references across barAngel channels.</p></div><span class="badge">LEARNING MEDIA</span></div><div class="ba-media-tabs" role="tablist" aria-label="Learning media platforms">'+Object.keys(configs).map(k=>'<button type="button" role="tab" aria-selected="'+(k===platform)+'" class="'+(k===platform?'on':'')+'" data-media="'+k+'">'+configs[k].label+'</button>').join('')+'</div><section class="ba-media-view"><div class="iw-section-head"><div><h3>'+c.label+' · barAngel channel</h3><p>'+c.note+'</p></div><a class="btn gold sm" target="_blank" rel="noopener noreferrer" href="'+c.url+'">Open official '+c.label+' ↗</a></div><div class="ba-social-embed"><iframe title="barAngel '+c.label+' channel preview" src="'+c.embed+'" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe></div><p class="iw-note">Preview availability depends on the platform, account visibility, browser privacy settings and regional access. Wonder does not claim a live API connection to these platforms.</p></section><h2 class="gold">Learning pathways</h2><div class="iw-grid">'+topics.map((t,i)=>'<article class="iw-card"><span class="badge">VIDEO CURRICULUM</span><h3>'+t[0]+'</h3><p>Find educational videos and practical project references.</p><button class="btn gold sm" data-topic="'+i+'">Explore lessons</button></article>').join('')+'</div><form id="ba-vform" class="iw-inline"><input id="ba-vquery" placeholder="Search educational videos and project walkthroughs"><button class="btn gold">Find lessons</button></form><div id="ba-vresults" class="iw-results"></div><h2 class="gold">Saved video references</h2><button class="btn sm" data-export>Export references</button><div id="ba-vsaved" class="iw-results"></div>'}
function workshops(){return `<div class="iw-section-head"><div><h2>barAngel University · Interactive Workshops</h2><p>Physical mechanics, electrical systems, Python programming and a virtual 3D workshop.</p></div><div class="ba-game-controls"><button class="btn gold" id="ba-game" aria-pressed="false">⚡ Game mode: Off</button><button class="btn sm" id="ba-game-next" hidden>Next mission →</button></div></div><div class="ba-3d-wrap"><div class="ba-3d-scene" id="ba-scene"><canvas id="ba-workshop-canvas" aria-label="Interactive three-dimensional barAngel engineering workshop"></canvas><div class="ba-scene-label">3D WORKSHOP · DRAG TO ORBIT · PINCH/SCROLL TO ZOOM</div></div><p id="ba-3d-status" class="ba-3d-status" role="status">Loading interactive 3D workshop…</p></div><div class="ba-workshop-tabs"><button class="on" data-lab="mechanics">Physical mechanics</button><button data-lab="electrical">Electrical lab</button><button data-lab="python">Python classes</button></div><section class="ba-env-shelf"><div class="iw-section-head"><div><h3>Engineering environments</h3><p>Launch real browser-based CAD and simulation tools, or open desktop engineering suites.</p></div><span class="badge">LINKED TOOLS</span></div><div class="ba-env-grid"><a class="iw-card" href="https://openjscad.xyz/" target="_blank" rel="noopener noreferrer"><b>JSCAD · Browser CAD</b><p>Parametric 2D/3D design in the browser; export models.</p><span class="btn sm">Launch CAD ↗</span></a><a class="iw-card" href="https://ochafik.com/openscad2/" target="_blank" rel="noopener noreferrer"><b>OpenSCAD Playground</b><p>WebAssembly-based OpenSCAD editor and 3D preview.</p><span class="btn sm">Launch CAD ↗</span></a><a class="iw-card" href="https://circuitjs1.falstad.com/circuit/" target="_blank" rel="noopener noreferrer"><b>CircuitJS · Electronics</b><p>Interactive circuit building, live current/voltage simulation and scopes.</p><span class="btn sm">Launch circuit lab ↗</span></a><a class="iw-card" href="https://phet.colorado.edu/en/simulations/filter?subjects=physics&type=html" target="_blank" rel="noopener noreferrer"><b>PhET · Physics</b><p>Research-based interactive physics and science simulations.</p><span class="btn sm">Explore simulations ↗</span></a><a class="iw-card" href="https://www.freecad.org/" target="_blank" rel="noopener noreferrer"><b>FreeCAD · Desktop CAD</b><p>Open-source parametric mechanical design for PC installation.</p><span class="btn sm">Open project ↗</span></a><a class="iw-card" href="https://www.blender.org/" target="_blank" rel="noopener noreferrer"><b>Blender · 3D creation</b><p>Open-source 3D modelling, animation and visualisation suite.</p><span class="btn sm">Open project ↗</span></a><a class="iw-card" href="https://www.openfoam.com/" target="_blank" rel="noopener noreferrer"><b>OpenFOAM · CFD</b><p>Open-source computational fluid dynamics environment for desktop systems.</p><span class="btn sm">Open project ↗</span></a></div><p class="iw-note">Browser labs launch as separate web apps because many upstream projects block iframe embedding. Desktop suites open their official project pages; they are not installed on the Vercel server.</p></section><section class="ba-lab" id="ba-lab-mechanics"><h3>Lever and torque simulator</h3><p>Explore turning moment in a simplified static model.</p><label>Force <b id="ba-fv">50 N</b></label><input id="ba-f" type="range" min="5" max="200" value="50"><label>Lever arm <b id="ba-av">0.40 m</b></label><input id="ba-a" type="range" min="5" max="100" value="40"><div class="ba-output"><div class="ba-lever"><span id="ba-bar"></span><i></i></div><b>Torque = Force × perpendicular distance</b><strong id="ba-torque">20.0 N·m</strong><span id="ba-mnote">Adjust force and distance.</span></div><button class="btn sm" data-tutor="mechanics">Ask Engineering Architect</button></section><section class="ba-lab" id="ba-lab-electrical" hidden><h3>Ohm's law simulator</h3><p>Ideal low-voltage DC resistor model for learning, not a wiring guide.</p><label>Voltage <b id="ba-vv">12 V</b></label><input id="ba-v" type="range" min="1" max="48" value="12"><label>Resistance <b id="ba-rv">6 Ω</b></label><input id="ba-r" type="range" min="1" max="100" value="6"><div class="ba-output"><b>I = V ÷ R</b><strong id="ba-i">2.00 A</strong><span id="ba-p">Power: 24.0 W</span></div><button class="btn sm" data-tutor="electrical">Ask Electrical Tutor</button></section><section class="ba-lab" id="ba-lab-python" hidden><h3>Python programming classroom</h3><p>Variables, functions, loops, lists, classes and engineering calculations. Runs in a browser worker using Pyodide when CDN access is available.</p><div class="ba-code-actions"><button class="btn sm" data-example="basics">Basics</button><button class="btn sm" data-example="class">Classes</button><button class="btn sm" data-example="engineering">Engineering</button><button class="btn gold sm" id="ba-run">Run Python</button></div><textarea id="ba-code" spellcheck="false">class Motor:
    def __init__(self, voltage, resistance):
        self.voltage = voltage
        self.resistance = resistance

    def current(self):
        return self.voltage / self.resistance

motor = Motor(12, 6)
print("Current:", motor.current(), "A")</textarea><pre id="ba-output" class="ba-python-out">Output appears here.</pre><div class="iw-note">Runs in an isolated browser worker; it cannot directly access your computer files. Never paste secrets into code examples.</div></section><div class="iw-note"><b>Important:</b> these are working educational browser models, not full FreeCAD, Blender, OpenFOAM or professional CAE installations. Full desktop software needs WebAssembly/WebGL builds or a separately hosted runtime.</div>`}
function bindWorkshop(p){
  const q=id=>p.querySelector('#'+id);
  p.querySelectorAll('[data-lab]').forEach(b=>b.onclick=()=>{
    p.querySelectorAll('[data-lab]').forEach(x=>x.classList.toggle('on',x===b));
    p.querySelectorAll('.ba-lab').forEach(x=>x.hidden=x.id!=='ba-lab-'+b.dataset.lab);
  });
  const m=()=>{
    const f=+q('ba-f').value,a=+q('ba-a').value/100,t=f*a;
    q('ba-fv').textContent=f+' N';q('ba-av').textContent=a.toFixed(2)+' m';
    q('ba-torque').textContent=t.toFixed(1)+' N·m';
    q('ba-mnote').textContent='Static ideal model: torque = force × perpendicular distance.';
    q('ba-bar').style.transform='rotate('+Math.min(30,t/4)+'deg)';
  };
  ['ba-f','ba-a'].forEach(id=>q(id).oninput=m);m();
  const el=()=>{
    const v=+q('ba-v').value,r=+q('ba-r').value,i=v/r;
    q('ba-vv').textContent=v+' V';q('ba-rv').textContent=r+' Ω';
    q('ba-i').textContent=i.toFixed(2)+' A';q('ba-p').textContent='Power: '+(v*i).toFixed(1)+' W';
  };
  ['ba-v','ba-r'].forEach(id=>q(id).oninput=el);el();
  const missions=[
    {text:'Mission 1: set torque to 30 N·m. Find a force and lever arm combination that achieves it.',target:30},
    {text:'Mission 2: keep voltage at 12 V. Adjust resistance until current is 2 A.',target:2},
    {text:'Mission 3: use the Python class example to calculate motor current and explain the result.',target:0}
  ];
  let mission=0;
  q('ba-game').onclick=()=>{
    const on=q('ba-game').getAttribute('aria-pressed')!=='true';
    q('ba-game').setAttribute('aria-pressed',String(on));
    if(on){mission=0;q('ba-game').textContent='⚡ Game mode: On · Mission 1';q('ba-game-next').hidden=false;BW.toast(missions[mission].text);}
    else{q('ba-game').textContent='⚡ Game mode: Off';q('ba-game-next').hidden=true;}
  };
  q('ba-game-next').onclick=()=>{mission=(mission+1)%missions.length;q('ba-game').textContent='⚡ Game mode: On · Mission '+(mission+1);BW.toast(missions[mission].text);};

  p.querySelectorAll('[data-tutor]').forEach(b=>b.onclick=()=>BW.ask(
    'Teach this '+b.dataset.tutor+' lab from first principles with equations, SI units, worked examples and limitations.',
    {mode:'study',agent:{id:'ba-engineer',name:'Engineering Architect'}}
  ));
  const examples={
    basics:'voltage = 12\nresistance = 6\nprint("Current:", voltage / resistance, "A")',
    class:'class Motor:\n    def __init__(self, voltage, resistance):\n        self.voltage = voltage\n        self.resistance = resistance\n    def current(self):\n        return self.voltage / self.resistance\nmotor = Motor(12, 6)\nprint(motor.current(), "A")',
    engineering:'mass = 12\nacceleration = 2.5\nprint("Force:", mass * acceleration, "N")\nprint("Kinetic energy:", 0.5 * mass * 4**2, "J")'
  };
  p.querySelectorAll('[data-example]').forEach(b=>b.onclick=()=>q('ba-code').value=examples[b.dataset.example]);
  q('ba-run').onclick=()=>{
    const out=q('ba-output');out.textContent='Starting isolated Python runtime… first launch may take a little longer.';
    try{
      const src="import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';\n"+
        "let ready=loadPyodide();\n"+
        "self.onmessage=async(e)=>{try{const py=await ready;let output='';py.setStdout({batched:s=>output+=s+String.fromCharCode(10)});py.setStderr({batched:s=>output+=s+'\\n'});await py.runPythonAsync(e.data);self.postMessage({ok:true,output:output||'Code ran successfully.'});}catch(err){self.postMessage({ok:false,error:String(err)});}};";
      const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));
      const worker=new Worker(url,{type:'module'});
      const timer=setTimeout(()=>{worker.terminate();URL.revokeObjectURL(url);out.textContent='Python timed out. Check your connection and try a smaller example.';},60000);
      worker.onmessage=e=>{clearTimeout(timer);worker.terminate();URL.revokeObjectURL(url);out.textContent=e.data.ok?e.data.output:'Python error: '+e.data.error;};
      worker.onerror=e=>{clearTimeout(timer);worker.terminate();URL.revokeObjectURL(url);out.textContent='Python runtime could not start: '+e.message;};
      worker.postMessage(q('ba-code').value);
    }catch(e){out.textContent='Python runtime unavailable: '+e.message;}
  };
  initWorkshop3D(p);
}
function initWorkshop3D(p){
  const canvas=p.querySelector('#ba-workshop-canvas'),status=p.querySelector('#ba-3d-status'),host=p.querySelector('#ba-scene');
  if(!canvas||!host)return;
  (async()=>{
    try{
      const THREE=window.BA_NATIVE?.loadThree ? await window.BA_NATIVE.loadThree() : await import('https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js');
      const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
      renderer.setSize(host.clientWidth,host.clientHeight,false);
      renderer.shadowMap.enabled=true;
      const scene=new THREE.Scene();scene.background=new THREE.Color(0x100b18);
      const camera=new THREE.PerspectiveCamera(42,host.clientWidth/host.clientHeight,0.1,100);
      camera.position.set(7,5,9);camera.lookAt(0,1,0);
      scene.add(new THREE.HemisphereLight(0xb9a4ff,0x302014,2));
      const key=new THREE.DirectionalLight(0xffd879,3);key.position.set(5,8,5);key.castShadow=true;scene.add(key);
      const floor=new THREE.Mesh(new THREE.PlaneGeometry(16,12),new THREE.MeshStandardMaterial({color:0x24182d,roughness:.88}));
      floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
      const grid=new THREE.GridHelper(16,32,0x9c793d,0x49344f);grid.position.y=.012;scene.add(grid);
      const gold=new THREE.MeshStandardMaterial({color:0xb9954c,metalness:.7,roughness:.3});
      const dark=new THREE.MeshStandardMaterial({color:0x343440,metalness:.55,roughness:.42});
      const purple=new THREE.MeshStandardMaterial({color:0x4b285d,metalness:.25,roughness:.65});
      const group=new THREE.Group();scene.add(group);
      const box=(w,h,d,x,y,z,mat)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh;};
      box(6,.22,2.2,0,1.1,0,gold);box(5.7,.16,2,0,.91,0,dark);
      for(const x of [-2.6,2.6])for(const z of [-.85,.85])box(.16,.9,.16,x,.45,z,dark);
      box(1.5,1.45,1.1,-.6,1.95,0,purple);
      box(1.05,.35,1.35,-.6,2.85,0,gold);
      const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,1.8,24),gold);shaft.rotation.z=Math.PI/2;shaft.position.set(-.6,2.25,.7);group.add(shaft);
      for(let i=0;i<10;i++){const a=i*Math.PI/5;const tooth=box(.22,.22,.22,-.6+Math.cos(a)*.52,2.25+Math.sin(a)*.52,.72,gold);}
      box(.85,.9,.85,1.45,1.62,-.25,dark);box(.95,.18,.95,1.45,2.16,-.25,gold);
      const monitor=box(1.3,.85,.12,2.15,2.15,-.7,purple);
      const wall=box(9,4,.18,0,2,-3.5,dark);wall.castShadow=false;
      const label=new THREE.Mesh(new THREE.BoxGeometry(4,.7,.08),gold);label.position.set(0,3.35,-3.35);group.add(label);
      let dragging=false,lastX=0,lastY=0,rotY=0,rotX=0,zoom=1;
      canvas.addEventListener('pointerdown',e=>{dragging=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
      canvas.addEventListener('pointermove',e=>{if(!dragging)return;rotY+=(e.clientX-lastX)*.009;rotX+=(e.clientY-lastY)*.005;lastX=e.clientX;lastY=e.clientY;group.rotation.y=rotY;group.rotation.x=Math.max(-.18,Math.min(.18,rotX));renderer.render(scene,camera);});
      canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
      canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.7,Math.min(1.5,zoom+e.deltaY*.001));camera.position.set(7*zoom,5*zoom,9*zoom);camera.lookAt(0,1,0);renderer.render(scene,camera);},{passive:false});
      const resize=()=>{const w=Math.max(1,host.clientWidth),h=Math.max(1,host.clientHeight);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera);};
      const ro=new ResizeObserver(resize);ro.observe(host);
      const render=()=>renderer.render(scene,camera);render();
      status.textContent='Interactive 3D workshop ready. Drag the scene to orbit it.';
    }catch(error){canvas.hidden=true;status.textContent='3D preview unavailable in this browser. The engineering lessons and external CAD/simulation tools remain available.';}
  })();
}
async function findVideos(query,p){let box=p.querySelector('#ba-vresults');box.innerHTML='<p class="iw-empty">Searching educational videos…</p>';try{let d=await BW.api('/api/content/search?q='+encodeURIComponent(query+' educational tutorial lecture demonstration')+'&src=video',{timeout:90000}),rows=Object.values(d.results||{}).flat().filter(x=>x&&x.id);box.innerHTML=rows.length?rows.map(v=>'<article class="iw-result"><div class="iw-result-main"><span class="badge">VIDEO LESSON CANDIDATE</span><h3>'+esc(v.title||'Video')+'</h3><p>'+esc(v.snippet||'')+'</p><div class="iw-result-actions"><button class="btn gold sm" data-play="'+esc(v.id)+'" data-title="'+esc(v.title||'Lesson')+'">Watch here</button><button class="btn sm" data-save="'+esc(v.id)+'" data-title="'+esc(v.title||'Lesson')+'" data-topic="'+esc(query)+'">Save reference</button><button class="btn pur sm" data-agent="'+esc(v.id)+'" data-title="'+esc(v.title||'Lesson')+'" data-topic="'+esc(query)+'">Review with AI tutor</button><a class="btn sm" href="https://www.youtube.com/watch?v='+encodeURIComponent(v.id)+'" target="_blank" rel="noopener">YouTube ↗</a></div></div><img class="iw-thumb-img" loading="lazy" src="'+(v.thumb||'https://img.youtube.com/vi/'+encodeURIComponent(v.id)+'/mqdefault.jpg')+'" alt=""></article>').join(''):'<p class="iw-empty">No results returned. Try a broader learning topic.</p>'}catch(e){box.innerHTML='<p class="iw-empty">'+esc(BW.explain(e))+'</p>'}}
function renderSaved(p){let box=p.querySelector('#ba-vsaved'),rows=get();box.innerHTML=rows.length?rows.map((v,i)=>'<article class="iw-result"><div class="iw-result-main"><h3>'+esc(v.title)+'</h3><p>'+esc(v.topic||'Study reference')+'</p><button class="btn sm" data-ref="'+i+'">Ask AI tutor</button> <button class="btn sm" data-del="'+i+'">Remove</button></div></article>').join(''):'<p class="iw-empty">No saved video references yet.</p>'}
function bindWatch(p){p.querySelector('#ba-vform').onsubmit=e=>{e.preventDefault();findVideos(p.querySelector('#ba-vquery').value.trim(),p)};p.querySelectorAll('[data-media]').forEach(b=>b.onclick=()=>{p.innerHTML=watch(b.dataset.media);bindWatch(p)});p.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>{let t=topics[+b.dataset.topic];p.querySelector('#ba-vquery').value=t[1];findVideos(t[1],p)});renderSaved(p);if(p.dataset.baWatchBound)return;p.dataset.baWatchBound='1';p.addEventListener('click',e=>{let b=e.target.closest('[data-play]');if(b){BW.player.play(b.dataset.play,b.dataset.title);return}b=e.target.closest('[data-save]');if(b){let a=get();if(!a.some(v=>v.id===b.dataset.save))a.unshift({id:b.dataset.save,title:b.dataset.title,topic:b.dataset.topic});put(a);renderSaved(p);return}b=e.target.closest('[data-agent]');if(b){BW.ask('Review this educational video for barAngel University. Check transcript availability before making claims; never pretend to have watched it. If transcript exists, summarise it with timestamps. Otherwise explain limits and make a study guide from metadata only. Topic: '+b.dataset.topic+' Title: '+b.dataset.title+' URL: https://www.youtube.com/watch?v='+b.dataset.agent,{mode:'study',agent:{id:'ba-tutor',name:'Virtual University Tutor'}});return}b=e.target.closest('[data-ref]');if(b){let v=get()[+b.dataset.ref];BW.ask('Review this saved video reference. Check transcript availability first; create a study outline, quiz and follow-up research. '+v.title+' https://www.youtube.com/watch?v='+v.id,{mode:'study',agent:{id:'ba-tutor',name:'Virtual University Tutor'}});return}b=e.target.closest('[data-del]');if(b){let a=get();a.splice(+b.dataset.del,1);put(a);renderSaved(p);return}if(e.target.closest('[data-export]')){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(get(),null,2)],{type:'application/json'}));a.download='barangel-video-references.json';a.click();URL.revokeObjectURL(a.href)}})}
function add(root){let nav=root.querySelector('.iw-nav');if(!nav||nav.dataset.baReady)return;nav.dataset.baReady='1';const tabs=[['workshops','University Workshops'],['youtube','YouTube'],['tiktok','TikTok'],['instagram','Instagram']];tabs.forEach(([id,label])=>{let b=document.createElement('button');b.type='button';b.textContent=id==='workshops'?label:label+' Feed';b.dataset.baTab=id;nav.append(b)});nav.addEventListener('click',e=>{let b=e.target.closest('[data-ba-tab]');if(!b)return;e.preventDefault();e.stopImmediatePropagation();nav.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));let panel=root.querySelector('#iw-panel');panel.innerHTML=b.dataset.baTab==='workshops'?workshops():watch(b.dataset.baTab);if(b.dataset.baTab==='workshops')bindWorkshop(panel);else bindWatch(panel)},{capture:true})}
BW.views.workshops={init(){},async show(){
 const root=$('#v-workshops');if(!root)return;
 root.innerHTML=workshops();bindWorkshop(root);
 // Restore the guided project pathways alongside the newer interactive labs.
 // The canonical project-course data is shared with the rest of Wonder AI.
 let courses=await BW.data('barangel_project_courses',[]);
 if(!Array.isArray(courses)||!courses.length){
  courses=[{id:'vehicle-systems-design',title:'Design a Car from First Principles',level:'Advanced guided engineering pathway',domains:'Automotive · Mechanical · Electrical · CAD · Manufacturing',summary:'Study vehicle requirements, architecture, digital design, simulation, manufacturing planning and verification.',stages:[{title:'Requirements and vehicle architecture',outcome:'Define intended use, constraints, performance targets and system boundaries.'},{title:'Digital prototype and verification',outcome:'Build a CAD-level digital model, review interfaces and document assumptions.'}]}];
 }
 const shelf=document.createElement('section');shelf.className='ba-project-pathways';
 shelf.innerHTML='<header class="ba-op-page-head"><span>BARANGEL · BUILD FROM FIRST PRINCIPLES</span><h2>Guided Engineering Project Pathways</h2><p>Choose a real project pathway. Each one is broken into staged research, design, calculation, simulation, supervised practice and verification.</p></header><div class="ba-op-grid">'+courses.map(p=>'<article class="ba-op-card"><div class="ba-project-image" data-ba-project-visual="'+esc(p.id||'')+'"></div><span>'+esc(p.level||'Guided project')+'</span><h2>'+esc(p.title||'Engineering project')+'</h2><p>'+esc(p.summary||'')+'</p><small>'+esc(p.domains||'')+'</small><details><summary>View project stages ('+(p.stages||[]).length+')</summary><ol>'+(p.stages||[]).map(st=>'<li><b>'+esc(st.title||'Stage')+'</b><p>'+esc(st.outcome||'')+'</p><small>'+esc(st.mode||'')+'</small></li>').join('')+'</ol></details><div class="ba-op-actions"><button class="btn gold" type="button" data-ba-project-start="'+esc(p.id||'')+'">Start with Wonder AI</button></div></article>').join('')+'</div>';
 root.appendChild(shelf);
 shelf.querySelectorAll('[data-ba-project-visual]').forEach(el=>{const p=courses.find(x=>String(x.id)===el.dataset.baProjectVisual);if(!p||!window.BAUniversityVisualMedia)return;el.style.backgroundImage='url("'+window.BAUniversityVisualMedia.cover(p.title,'Engineer')+'")';window.BAUniversityVisualMedia.findImage(p.search_query||p.title+' engineering project workshop').then(v=>{if(v&&el.isConnected){el.style.backgroundImage='linear-gradient(90deg,rgba(5,8,15,.22),rgba(5,8,15,.04)),url("'+v.url.replace(/"/g,'%22')+'")';el.title=[v.creator,v.license,v.provider].filter(Boolean).join(' · ');}});});
 if(!root.dataset.baProjectPathwaysBound){
  root.dataset.baProjectPathwaysBound='1';
  root.addEventListener('click',e=>{
   const b=e.target.closest('[data-ba-project-start]');if(!b)return;
   const p=courses.find(x=>String(x.id)===b.dataset.baProjectStart);if(!p)return;
   const stages=(p.stages||[]).map((st,i)=>(i+1)+'. '+st.title+' — '+st.outcome+(st.mode?' [Learning mode: '+st.mode+']':'')).join('\n');
   BW.ask('Act as my barAngel engineering project mentor. Guide me through this project from first principles, one stage at a time. Project: '+p.title+'. Level: '+p.level+'. Domains: '+p.domains+'. Summary: '+p.summary+'. Stages:\n'+stages+'\nStart with the first stage. Give clear learning objectives, diagrams or visual references where useful, assumptions, calculations, design decisions, practical tasks, safety considerations and evidence to record. Distinguish concept work from validated results.',{mode:'research'});
  });
 }
 }};BW.views.mediahub={init(){},show(){const root=$('#v-mediahub');root.innerHTML=watch('youtube');bindWatch(root)}};
function addLessonShelf(root,kind){
 root.querySelector('.ba-learning-shelf')?.remove();
 const isUni=kind==='university',isMedia=kind==='media';
 const items=isUni?[
  ['Engineering foundations','Units, dimensions, forces and energy','Start with physical quantities, SI units, dimensional consistency and conservation of energy.'],
  ['Mechanical systems','Machines, mechanisms and power transmission','Trace energy through a system; identify input, conversion, transmission and output.'],
  ['Engines & automotive','Engine cycles, cooling, lubrication and vehicle power flow','Study engine subsystems, thermodynamic cycles, power transmission and diagnostics.'],
  ['Thermal and fluid systems','Thermodynamics, heat transfer and fluid mechanics','Connect pressure, temperature, flow, work and energy using engineering models.'],
  ['Electrical & energy systems','Circuits, motors, generators, batteries and solar','Understand electrical quantities, energy conversion, storage and system integration.'],
  ['CAD, CADCraft research & manufacturing','Engineering drawing, parametric CAD, assemblies and CAM','Learn FreeCAD and OpenSCAD workflows; use the CAD research agent to verify emerging CADCraft tools before relying on them.'],
  ['Materials, welding & fabrication','Material selection, joining, machining and inspection','Connect material properties to manufacturing processes and quality checks.'],
  ['Python, AI & robotics','Programming, sensors, control and machine intelligence','Build small engineering programs and understand integrated mechatronic systems.']
 ]:[
  ['Mechanical engineering','Mechanisms, machine design, materials and workshop practice','Mechanical engineering fundamentals and worked examples.','mechanical engineering mechanisms machine design lecture'],
  ['Engines & automotive systems','Engine components, cycles, cooling, lubrication and transmission','Study engine architecture and vehicle power flow with diagrams and calculations.','automotive engine technology cooling lubrication power transmission'],
  ['Thermodynamics & fluid mechanics','Energy, heat, pressure, flow, pumps and turbines','Learn core laws and apply them to thermal and hydraulic systems.','thermodynamics fluid mechanics pumps turbines lectures'],
  ['Electrical and electronics','Circuits, motors, generators, batteries and power','Electrical principles, circuit theory and demonstrations.','electrical engineering basics circuits motors generators'],
  ['CAD, CAD/CAM & CADCraft research','FreeCAD, OpenSCAD, technical drawings and digital manufacturing','Launch established CAD tools; ask the research agent to verify CADCraft identity, access and licensing before use.','FreeCAD OpenSCAD mechanical CAD engineering drawing tutorial'],
  ['Python and AI','Programming, machine learning and engineering computing','Python foundations, AI concepts and beginner projects.','Python programming artificial intelligence beginner engineering'],
  ['Simulation and robotics','CFD, FEA, control and robotics','Understand simulation workflows and robotics fundamentals.','OpenFOAM CFD finite element robotics simulation tutorial'],
  ['African innovation','Energy, water, agriculture and manufacturing','Engineering solutions designed around local needs and maintainability.','African engineering innovation energy water agriculture']
 ];
 const section=document.createElement('section');section.className='ba-learning-shelf';
 section.innerHTML=(isUni?'<nav class="ba-university-launch" aria-label="University quick access"><button type="button" data-destination="workshops">⚙ Interactive Workshops</button><button type="button" data-destination="mediahub">▶ Learning Media</button><button type="button" data-destination="agents">✦ AI Faculty & Agents</button><button type="button" data-destination="library">▣ Library & Browser</button><button type="button" data-destination="channels">◉ Channels & TV</button></nav>':'')+'<div class="ba-shelf-head"><div><span class="ba-shelf-kicker">BARANGEL LEARNING NETWORK</span><h2>'+(isUni?'Start learning now':'Curated learning pathways')+'</h2><p>'+(isUni?'Each lesson opens a specialist tutor with a clear learning objective, worked examples and a short knowledge check.':'Start with a guided pathway, open trusted learning libraries, or ask a specialist bot to build a lesson.')+'</p></div><span class="ba-shelf-live">● READY TO LEARN</span></div><div class="ba-lesson-grid">'+items.map((x,i)=>'<article class="ba-lesson-card"><span class="ba-lesson-no">0'+(i+1)+'</span><h3>'+x[0]+'</h3><b>'+x[1]+'</b><p>'+x[2]+'</p><button type="button" class="btn gold sm" data-ba-lesson="'+i+'">Open lesson & tutor ↗</button><button type="button" class="ba-video-search" data-ba-video-search="'+encodeURIComponent(x[1])+'">Find lessons in Wonder Browser ↗</button></article>').join('')+'</div><div class="ba-resource-strip"><a href="https://ocw.mit.edu/" target="_blank" rel="noopener">MIT OpenCourseWare ↗</a><a href="https://openstax.org/" target="_blank" rel="noopener">OpenStax textbooks ↗</a><a href="https://eng.libretexts.org/" target="_blank" rel="noopener">Engineering LibreTexts ↗</a><a href="https://nptel.ac.in/" target="_blank" rel="noopener">NPTEL courses ↗</a><a href="https://www.open.edu/openlearn/" target="_blank" rel="noopener">OpenLearn ↗</a><a href="https://www.youtube.com/" target="_blank" rel="noopener">YouTube lessons ↗</a><a href="https://www.freecodecamp.org/learn/" target="_blank" rel="noopener">freeCodeCamp ↗</a></div><div class="ba-agent-dock"><div><span class="ba-shelf-kicker">SPECIALIST AGENTS</span><h3>'+(isUni?'Your University AI Faculty':'Ask a learning agent')+'</h3><p>Use the Engineering Architect, University Tutor or Research Guide for step-by-step teaching and project guidance.</p></div><button class="btn gold" type="button" data-ba-agent="architect">Launch Engineering Architect ↗</button><button class="btn" type="button" data-ba-agent="research">Launch Research Guide ↗</button></div>';
 root.appendChild(section);
 section.addEventListener('click',e=>{
  const destination=e.target.closest('[data-destination]');if(destination){BW.go(destination.dataset.destination);return;}
  const lesson=e.target.closest('[data-ba-lesson]');
  if(lesson){const x=items[+lesson.dataset.baLesson];BW.ask('Teach a complete barAngel University lesson on '+x[0]+': '+x[1]+'. '+x[2]+' Start from first principles. Define terms, explain the physical meaning, show equations with SI units, give two worked examples, identify common mistakes, then ask three questions and set one small practical task. Be accurate and label assumptions.',{mode:'study',agent:{id:'ba-university-tutor',name:'barAngel University Tutor'}});return;}
  const agent=e.target.closest('[data-ba-agent]');if(agent){const prompt=agent.dataset.baAgent==='architect'?'Act as the barAngel Engineering Architect. Help plan, analyse and validate practical engineering systems using first principles, calculations, safety and testing.':'Act as the barAngel Research Guide. Find reliable open learning resources, compare evidence, explain limitations and build a structured learning path.';BW.ask(prompt,{mode:'study',agent:{id:'ba-'+agent.dataset.baAgent,name:agent.dataset.baAgent==='architect'?'Engineering Architect':'Research Guide'}});}
 });
}

async function addOpenSourceShelf(root){
 root.querySelector('.ba-open-source-shelf')?.remove();
 const [projects,apis]=await Promise.all([BW.data('open_source_labs',[]),BW.data('free_api_catalog',[])]);
 const groups=[...new Set(projects.map(x=>x.group))];
 const html=groups.map(g=>'<section class="ba-project-group"><h3>'+esc(g)+'</h3><div class="ba-project-grid">'+projects.filter(x=>x.group===g).map(x=>'<article class="ba-project-card"><span class="ba-project-label">OPEN SOURCE PROJECT</span><h4>'+esc(x.name)+'</h4><p>'+esc(x.use)+'</p><small>'+esc(x.integration)+'</small><div class="ba-project-actions"><button type="button" data-project-open="'+esc(x.name)+'">Open in Wonder Browser</button><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Repository ↗</a><button type="button" data-project-ask="'+esc(x.name)+'">Ask Wonder to study it</button></div></article>').join('')+'</div></section>').join('');
 const apiHtml=apis.map(x=>'<article class="ba-api-card"><h4>'+esc(x.name)+'</h4><p>'+esc(x.status)+'</p><small>'+esc(x.note)+'</small><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">Official docs / details ↗</a></article>').join('');
 const section=document.createElement('section');section.className='ba-open-source-shelf';
 section.innerHTML='<header class="ba-shelf-head"><div><span class="ba-shelf-kicker">BARANGEL OPEN TECHNOLOGY LIBRARY</span><h2>Open-source projects & virtual laboratories</h2><p>Explore real projects, understand what each does, then launch its official repository or ask a Wonder research agent to prepare an installation and learning plan. Heavy desktop applications run locally, not inside the website.</p></div><span class="ba-shelf-live">● CATALOGUE READY</span></header><div class="ba-open-source-actions"><a class="btn" href="https://github.com/search?q=CADCraft&type=repositories" target="_blank" rel="noopener">Research CADCraft ↗</a><a class="btn" href="https://github.com/search?q=FieldCraft+simulation&type=repositories" target="_blank" rel="noopener">Research FieldCraft ↗</a></div>'+html+'<section class="ba-api-section"><span class="ba-shelf-kicker">FREE & FREE-TIER API DIRECTORY</span><h2>AI providers and public APIs</h2><p>Free access is quota-limited and can change. Wonder must keep all API keys on the backend; never paste keys into public website code.</p><div class="ba-api-grid">'+apiHtml+'</div></section><section class="ba-local-lab"><span class="ba-shelf-kicker">UBUNTU · LOCAL ENVIRONMENT</span><h2>barAngel Engineering Lab setup</h2><p>New isolated Python environment and optional simulation packages are included in the repository. They install on your Ubuntu computer only when you run the scripts.</p><pre><code>bash scripts/setup-ubuntu-lab.sh\nsource .venv/bin/activate\njupyter lab</code></pre><p>Optional simulation packages: <code>bash scripts/setup-ubuntu-lab.sh --simulation</code></p><p>Optional desktop apps: <code>bash scripts/install-ubuntu-desktop-tools.sh</code></p><a href="https://github.com/wandabarangel-max/barangel-wonder/tree/main/scripts" target="_blank" rel="noopener">View setup scripts ↗</a></section>';
 root.appendChild(section);
 section.addEventListener('click',e=>{
  const openProject=e.target.closest('[data-project-open]');if(openProject){const item=projects.find(x=>x.name===openProject.dataset.projectOpen);if(item&&BW.browser)BW.browser.open(item.url,item.name);return;}
  const ask=e.target.closest('[data-project-ask]');if(ask){BW.ask('Research the open-source project '+ask.dataset.project+' for barAngel. Explain its architecture, capabilities, verified licence, system requirements, installation steps for Ubuntu, integration possibilities and risks. Do not claim it is installed or connected until tested. Link official documentation.',{mode:'research',agent:{id:'ba-open-source-librarian',name:'Open-source Engineering Librarian'}});return;}
  });
}

const oldWorkshopShow=BW.views.workshops.show;
BW.views.workshops.show=function(){oldWorkshopShow.call(this);addLessonShelf($('#v-workshops'),'workshop');addOpenSourceShelf($('#v-workshops'));};
const oldMediaShow=BW.views.mediahub.show;
BW.views.mediahub.show=function(){oldMediaShow.call(this);addLessonShelf($('#v-mediahub'),'media');const r=$('#v-mediahub');if(r&&!r.querySelector('[data-open-approved-content]')){const b=document.createElement('section');b.className='ba-learning-shelf';b.innerHTML='<div class="ba-shelf-head"><div><span class="ba-shelf-kicker">BARANGEL APPROVED MEDIA NETWORK</span><h2>Channels, LoveWorld TV, Bible & publications</h2><p>Open the owner-curated directory of study channels, ministry broadcasts, Bible resources and barAngel originals.</p></div><button class="btn gold" data-open-approved-content>Open Channels & Content ↗</button></div>';r.appendChild(b);b.querySelector('button').onclick=()=>BW.go('channels');}};
if(BW.views.university&&BW.views.university.show){
 const oldUniversityShow=BW.views.university.show;
 BW.views.university.show=function(...args){oldUniversityShow.apply(this,args);addLessonShelf($('#v-university'),'university');addOpenSourceShelf($('#v-university'));};
}

})();
