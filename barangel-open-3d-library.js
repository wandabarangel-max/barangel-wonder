/* Additive open-source 3D engineering library for the existing Inventor Laboratory. */
(function(){
'use strict';
const BW=window.BW;
if(!BW||!BW.views||!BW.views.workshops)return;
const esc=BW.esc||((v)=>String(v));
const DATA_URL='data/open_3d_engineering_catalog.json';
let catalogue=null;
function safeUrl(value){try{const u=new URL(value,location.href);return u.protocol==='https:'?u.href:'#';}catch(_){return '#';}}
function card(item){
 return '<article class="ba3dl-card"><div class="ba3dl-card-top"><span>'+esc(item.category)+'</span><b>'+esc(item.license)+'</b></div><h4>'+esc(item.name)+'</h4><p>'+esc(item.role)+'</p><dl><dt>Languages</dt><dd>'+esc((item.languages||[]).join(' · '))+'</dd><dt>Platforms</dt><dd>'+esc((item.platforms||[]).join(' · '))+'</dd></dl><p class="ba3dl-integration">'+esc(item.integration)+'</p><div class="ba3dl-links"><a href="'+safeUrl(item.upstream)+'" target="_blank" rel="noopener noreferrer">Source repository ↗</a><a href="'+safeUrl(item.docs)+'" target="_blank" rel="noopener noreferrer">Documentation ↗</a></div></article>';
}
function renderList(panel,data,query,category){
 const target=panel.querySelector('#ba3dl-results');if(!target)return;
 const q=(query||'').trim().toLowerCase();
 const rows=(data.resources||[]).filter(x=>(!category||category==='all'||x.category===category)&&(!q||[x.name,x.category,x.role,x.license,x.integration].join(' ').toLowerCase().includes(q)));
 target.innerHTML=rows.length?rows.map(card).join(''):'<p class="ba3dl-empty">No matching tools. Try another search or category.</p>';
 panel.querySelector('#ba3dl-count').textContent=rows.length+' resources';
}
function panelMarkup(){
 return '<section class="bail-panel ba3dl-panel" data-bail-panel="3dsoftware" hidden><span class="bail-eyebrow">OPEN-SOURCE ENGINEERING · 3D / CAD / PHYSICS</span><h3>3D software, simulation engines & source code library</h3><p>Explore the actual upstream repositories, read their documentation and choose code that fits the right part of Wonder AI. The library distinguishes Android candidates from desktop research tools.</p><div class="ba3dl-notice"><b>Reuse rule:</b> open source does not mean license-free. Pin the exact version, preserve notices, inspect third-party dependencies and record every modification before copying or compiling code.</div><div class="ba3dl-filters"><input id="ba3dl-search" type="search" placeholder="Search physics, CAD, Android, rendering…"><select id="ba3dl-category"><option value="all">All categories</option></select><b id="ba3dl-count">Loading catalogue…</b></div><div id="ba3dl-results" class="ba3dl-grid"><p>Loading the curated engineering catalogue…</p></div><section class="ba3dl-projects"><h4>Practical 3D workshop project packs</h4><p>Structured machine learning sequences: components, inspection points, teardown, rebuild, fault diagnosis and verification.</p><div id="ba3dl-project-results"><p>Loading project packs…</p></div></section><details class="ba3dl-pipeline"><summary>How Wonder AI will use these tools</summary><ol><li>Native Android 3D viewport: evaluate Google Filament with a small GLB asset.</li><li>Rust simulation: evaluate Rapier for rigid bodies, joints and mechanism experiments.</li><li>Engineering asset exchange: glTF/GLB for runtime scenes, STEP for CAD, STL for mesh/printing.</li><li>Desktop/remote tools: FreeCAD, Blender, OpenModelica, Chrono and heavier solvers remain external or optional workflows.</li><li>Workshop lessons: engine teardown, generator assembly, gearbox, pump, agricultural machinery and craft equipment.</li></ol></details><p class="ba3dl-foot">This catalogue is a research and integration guide—not a claim that every upstream program is installed or already running inside the phone app. Simulation results must be validated before real-world engineering use.</p></section>';
}
async function loadProjects(panel){
 const target=panel.querySelector('#ba3dl-project-results');if(!target)return;
 try{
  const response=await fetch(new URL('data/3d_workshop_projects.json',document.baseURI),{cache:'no-cache'});
  if(!response.ok)throw new Error('HTTP '+response.status);
  const pack=await response.json();
  target.innerHTML=(pack.projects||[]).map(project=>{
   const parts=(project.components||[]).map(x=>'<li><b>'+esc(x.name)+'</b> — '+esc(x.function)+'</li>').join('');
   const strip=(items)=>'<ol>'+((items||[]).map(x=>'<li>'+esc(x)+'</li>').join(''))+'</ol>';
   const faults=(project.fault_scenarios||[]).map(x=>'<p><b>'+esc(x.symptom)+'</b><br>'+esc((x.possible_causes||[]).join(' · '))+'</p>').join('');
   return '<details class="ba3dl-project"><summary>'+esc(project.title)+' <span>'+esc(project.domain)+'</span></summary><div class="ba3dl-project-visual"><img src="'+esc(project.image||'assets/practical/engine.svg')+'" alt="'+esc(project.title)+' visual reference" loading="lazy"></div><p>'+esc(project.objective)+'</p><h5>Component plan ('+(project.components||[]).length+')</h5><ul>'+parts+'</ul><h5>Disassembly sequence</h5>'+strip(project.disassembly_steps)+'<h5>Assembly & verification</h5>'+strip(project.assembly_steps)+'<h5>Fault diagnosis scenarios</h5>'+faults+'<p class="ba3dl-integration">'+esc(project.simulation_scope)+'</p></details>';
  }).join('');
 }catch(error){target.innerHTML='<p class="ba3dl-empty">Project packs could not load: '+esc(error.message)+'</p>';}
}
async function load(panel){
 const target=panel.querySelector('#ba3dl-results');if(!target)return;
 if(!catalogue){
  try{const response=await fetch(new URL(DATA_URL,document.baseURI),{cache:'no-cache'});if(!response.ok)throw new Error('HTTP '+response.status);catalogue=await response.json();}
  catch(error){target.innerHTML='<p class="ba3dl-empty">The catalogue could not load. Check the connection and reload this section. ('+esc(error.message)+')</p>';panel.querySelector('#ba3dl-count').textContent='Catalogue unavailable';return;}
 }
 const select=panel.querySelector('#ba3dl-category');
 if(select.options.length===1){[...new Set(catalogue.resources.map(x=>x.category))].sort().forEach(name=>{const o=document.createElement('option');o.value=name;o.textContent=name;select.appendChild(o);});}
 renderList(panel,catalogue,panel.querySelector('#ba3dl-search').value,select.value);
 await loadProjects(panel);
}
function attach(){
 const lab=document.querySelector('#ba-inventor-lab');if(!lab||lab.dataset.open3dReady)return;
 const nav=lab.querySelector('.bail-nav');if(!nav)return;
 lab.dataset.open3dReady='1';
 const button=document.createElement('button');button.type='button';button.dataset.bailTab='3dsoftware';button.textContent='3D software library';
 nav.appendChild(button);
 const ecosystem=lab.querySelector('[data-bail-panel="ecosystem"]');
 const holder=document.createElement('div');holder.innerHTML=panelMarkup();const panel=holder.firstElementChild;
 if(ecosystem)ecosystem.insertAdjacentElement('afterend',panel);else lab.appendChild(panel);
 button.addEventListener('click',()=>{nav.querySelectorAll('[data-bail-tab]').forEach(x=>x.classList.toggle('active',x===button));lab.querySelectorAll('[data-bail-panel]').forEach(x=>x.hidden=x!==panel);load(panel);});
 panel.querySelector('#ba3dl-search').addEventListener('input',()=>catalogue&&renderList(panel,catalogue,panel.querySelector('#ba3dl-search').value,panel.querySelector('#ba3dl-category').value));
 panel.querySelector('#ba3dl-category').addEventListener('change',()=>catalogue&&renderList(panel,catalogue,panel.querySelector('#ba3dl-search').value,panel.querySelector('#ba3dl-category').value));
}
const previous=BW.views.workshops.show;
BW.views.workshops.show=function(){if(previous)previous.apply(this,arguments);attach();};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach);else attach();
window.BA_OPEN_3D_LIBRARY={open:()=>{BW.go('workshops');setTimeout(()=>{attach();const b=document.querySelector('#ba-inventor-lab [data-bail-tab="3dsoftware"]');if(b)b.click();},0);},catalogueUrl:DATA_URL};
})();