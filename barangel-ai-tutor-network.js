/* barAngel AI Tutor Network + Virtual University simulated classrooms.
   Adds contextual, step-by-step tutors to learning environments without replacing Wonder AI. */
(function(){
 'use strict';
 const BW=window.BW;if(!BW||window.__BA_TUTOR_NETWORK__)return;window.__BA_TUTOR_NETWORK__=true;
 const esc=BW.esc||((s)=>String(s??''));
 const steps=[
  ['Orientation','Define the topic, the practical purpose, expected outcomes and the learner’s starting point.'],
  ['Foundations','Explain the essential vocabulary, units, principles and prerequisites in plain language.'],
  ['How it works','Build the explanation in a logical sequence, using labelled diagrams or a visual description.'],
  ['Worked example','Solve one representative example carefully, showing assumptions, equations, units and checks.'],
  ['Practical application','Connect the concept to engineering practice, technology, maintenance, design or craft.'],
  ['Guided practice','Give the learner a small task, scaffold the reasoning and reveal hints progressively.'],
  ['Assessment & mastery','Ask questions, diagnose misunderstandings, give feedback and recommend the next lesson.']
 ];
 const trackTopics={
  Engineer:['Engineering mathematics','Mechanics and machine systems','Engineering drawing and CAD','Materials and strength','Fluid mechanics','Thermodynamics and heat transfer','Machine design','Energy systems'],
  Technologist:['Measurement and workshop practice','Welding and fabrication theory','Machining and manufacturing','Hydraulics and pneumatics','Diagnostics and testing','Python and technical computing'],
  Craftsman:['Materials and properties','Tools, measurement and workmanship','Technical drawing and interpretation','Fabrication planning','Joining and finishing principles','Quality inspection and repair'],
  'Bible & Craft Heritage':['Bezalel: master artisan, designer and teacher (Exodus 31; 35)','Tubal-Cain: early bronze and iron toolmaker (Genesis 4:22)','Carpentry and building crafts (Matthew 13:55; Mark 6:3)','Bronze work and skilled metal crafts (1 Kings 7:13-14)','Stonework and masonry in biblical building projects','Textile, weaving and design crafts (Exodus 35:25-35)','Tentmaking and practical trades (Acts 18:3)'],
  Mechatronics:['Sensors and instrumentation','Actuators and drives','Control systems','Embedded computing','Robotics and integration'],
  Energy:['Energy fundamentals','Solar and renewable systems','Electrical machines','Energy storage','Efficiency and microgrids']
 };
 function launchTutor(topic,context,role){
  const prompt='You are a patient, rigorous barAngel Virtual University AI tutor. Teach the learner as a developing '+(role||'engineering student')+'. Topic: '+topic+'. Learning environment: '+context+'. Teach step by step from first principles, never assume prior knowledge. First ask a single short diagnostic question only if essential; otherwise begin with lesson 1. Use this sequence: (1) learning outcomes and prerequisites, (2) simple explanation and precise definitions, (3) labelled diagram/visual description, (4) governing principles and derivations, (5) worked example with SI units and checks, (6) practical engineering/craft application, (7) guided exercise, (8) short assessment with feedback, (9) recap and next lesson. Keep lessons in manageable stages and wait for the learner’s response between major stages. Distinguish established engineering evidence, assumptions, cultural knowledge and faith reflection. Never invent standards, sources, data or accreditation. Prioritise constructive, safe learning and African problem-solving. The learner’s goal is mastery as an engineer, technologist or craftsman.';
  if(BW.researchWorkspace&&typeof BW.researchWorkspace.openBot==='function'){BW.researchWorkspace.openBot(prompt,'engineer-tutor','barAngel AI Tutor · '+topic);return;}
  if(BW.chat&&typeof BW.chat.open==='function'){BW.chat.open({name:'AI Tutor · '+topic,mode:'study',prompt,send:true});return;}
  if(typeof BW.ask==='function'){BW.ask(prompt,{mode:'study'});return;}
  BW.toast('Wonder AI tutor is loading. Open Wonder AI and try again.');
 }
 function titleFor(node){
  const h=node.querySelector('h1,h2,h3,h4,[data-title]');return (h&&h.textContent.trim())||node.getAttribute('data-ba-topic')||'Engineering fundamentals';
 }
 function addTutor(node,kind){
  if(!node||node.dataset.baTutorEntry==='1'||node.querySelector('.ba-tutor-entry'))return;
  node.dataset.baTutorEntry='1';
  const topic=titleFor(node);
  const btn=document.createElement('button');btn.type='button';btn.className='ba-tutor-entry';btn.innerHTML='<span>✦</span> Learn step by step with AI Tutor';
  btn.dataset.baTutorTopic=topic;btn.dataset.baTutorKind=kind;
  const target=node.querySelector('.bail-actions,.baec-toolbar,.ba-workshop-tabs');
  if(target)target.insertAdjacentElement('afterend',btn);else node.appendChild(btn);
 }
 function injectContextTutors(){
  document.querySelectorAll('#ba-inventor-lab .bail-panel, #ba-inventor-lab .bail-quest, #v-workshops .ba-lab, #v-workshops .ba-env-shelf, #v-workshops .ba-3d-wrap, #v-workshops .baec-panel, #v-workshops .baec-sim-grid, #v-university .mod, #v-university .ba-course-workspace, #v-university [data-course-card]').forEach(n=>addTutor(n,n.closest('#v-university')?'Virtual University':'Engineering laboratory'));
 }
 function buildClassroom(){
  const host=document.getElementById('v-university');if(!host||host.querySelector('#ba-virtual-classroom'))return;
  const el=document.createElement('section');el.id='ba-virtual-classroom';el.className='ba-vclass';
  el.innerHTML='<div class="ba-vclass-hero"><div><span class="ba-vclass-kicker">BARANGEL VIRTUAL UNIVERSITY · LIVE LEARNING ENVIRONMENT</span><h2>THE SIMULATED ENGINEERING CLASSROOM</h2><p>Enter a guided lesson with an AI instructor, a visual whiteboard, worked examples, practical assignments and mastery checks. Designed for engineering students, technologists and craftsmen.</p><div class="ba-vclass-pills"><span>FIRST PRINCIPLES</span><span>STEP-BY-STEP</span><span>AFRICAN ENGINEERING</span><span>CRAFT & DESIGN</span></div></div><div class="ba-vclass-seal">BA<small>VIRTUAL<br>UNIVERSITY</small></div></div>'+
  '<div class="ba-vclass-layout"><aside class="ba-vclass-people"><div class="ba-vclass-person instructor"><b>✦ AI INSTRUCTOR</b><strong>Wonder Faculty</strong><small>Explains · demonstrates · assesses</small></div><div class="ba-vclass-person learner"><b>◈ LEARNER DESK</b><strong>Your learning station</strong><small>Ask · practise · submit answers</small></div><div class="ba-vclass-note"><b>Future classroom expansion</b><p>AI student agents and multi-agent training seats are reserved for a later phase. This version focuses on the human learner and a reliable AI tutor.</p></div></aside>'+
  '<div class="ba-vclass-main"><div class="ba-vclass-controls"><label>Learning pathway<select id="ba-vclass-track"><option>Engineer</option><option>Technologist</option><option>Craftsman</option><option>Bible &amp; Craft Heritage</option><option>Mechatronics</option><option>Energy</option></select></label><label>Lesson topic<select id="ba-vclass-topic"></select></label></div>'+
  '<div class="ba-vclass-board"><div class="ba-vclass-boardhead"><span>CLASSROOM WHITEBOARD</span><b id="ba-vclass-count">STAGE 1 / 7</b></div><h3 id="ba-vclass-stage">Orientation</h3><p id="ba-vclass-desc"></p><div class="ba-vclass-chalk" id="ba-vclass-chalk">Define the problem → identify what is known → learn the principle → apply → verify.</div><div class="ba-vclass-progress"><span id="ba-vclass-progress"></span></div></div>'+
  '<div class="ba-vclass-actions"><button type="button" id="ba-vclass-prev">← Previous stage</button><button type="button" class="primary" id="ba-vclass-next">Next stage →</button><button type="button" class="gold" id="ba-vclass-teach">Start with AI Tutor ✦</button></div>'+
  '<div class="ba-vclass-task"><div><b>CLASS EXERCISE</b><p id="ba-vclass-exercise">Write what you already know about the selected topic and one question you want answered.</p></div><textarea id="ba-vclass-answer" rows="3" placeholder="Your notes, calculations or answer…"></textarea><button type="button" id="ba-vclass-review">Review my answer with AI</button></div></div></div>';
  host.insertBefore(el,host.firstChild);
  const track=el.querySelector('#ba-vclass-track'),topic=el.querySelector('#ba-vclass-topic');
  const stage=el.querySelector('#ba-vclass-stage'),desc=el.querySelector('#ba-vclass-desc'),chalk=el.querySelector('#ba-vclass-chalk'),count=el.querySelector('#ba-vclass-count'),progress=el.querySelector('#ba-vclass-progress');
  let index=0;
  function fillTopics(){topic.innerHTML=(trackTopics[track.value]||trackTopics.Engineer).map(t=>'<option>'+esc(t)+'</option>').join('');index=0;paint();}
  function paint(){const s=steps[index];stage.textContent=s[0];desc.textContent=s[1];count.textContent='STAGE '+(index+1)+' / '+steps.length;progress.style.width=((index+1)/steps.length*100)+'%';chalk.textContent=['What is this topic? What problem does it solve? What will mastery look like?','Define every new term. List known quantities, units and assumptions.','Draw the system. Identify inputs, process, outputs and interactions.','State the governing equation, substitute values, calculate and check dimensions.','Where is this used in a workshop, machine, vehicle, farm, energy system or product?','Try a small design, calculation or diagnosis. Show your reasoning.','Explain the principle in your own words and solve a fresh question.'][index];el.querySelector('#ba-vclass-exercise').textContent=['Write what you already know and one question you want answered.','Define three key terms and their units where applicable.','Describe or sketch the system and label its main parts.','Attempt a worked example; state assumptions and units.','Name a practical application and explain why the principle matters.','Complete a short task and show each step.','Summarise the lesson and answer one new assessment question.'][index];el.querySelector('#ba-vclass-prev').disabled=index===0;el.querySelector('#ba-vclass-next').textContent=index===steps.length-1?'Review this stage':'Next stage →';}
  track.addEventListener('change',fillTopics);topic.addEventListener('change',()=>{index=0;paint();});
  el.querySelector('#ba-vclass-prev').onclick=()=>{index=Math.max(0,index-1);paint();};
  el.querySelector('#ba-vclass-next').onclick=()=>{if(index===steps.length-1){launchTutor(topic.value,'Virtual classroom mastery review','engineering student');return;}index++;paint();};
  el.querySelector('#ba-vclass-teach').onclick=()=>launchTutor(topic.value+' — '+steps[index][0],'Virtual University simulated classroom, stage '+(index+1)+': '+steps[index][1],'engineering student / technologist / craftsman');
  el.querySelector('#ba-vclass-review').onclick=()=>{const answer=el.querySelector('#ba-vclass-answer').value.trim();if(!answer){BW.toast('Write your attempt first so the tutor can review it.');return;}launchTutor('Review my classroom response on '+topic.value+'. Current stage: '+steps[index][0]+'. My answer: '+answer+'. Give constructive feedback, identify correct reasoning and gaps, then guide me to improve it.','Virtual classroom assessment','engineering student');};
  fillTopics();
 }
 function bind(){
  document.addEventListener('click',e=>{const b=e.target.closest('[data-ba-tutor-topic]');if(!b)return;launchTutor(b.dataset.baTutorTopic,b.dataset.baTutorKind||'Learning environment','engineering student / technologist / craftsman');});
  let queued=false;
  const observer=new MutationObserver(()=>{
   if(queued)return;queued=true;
   requestAnimationFrame(()=>{queued=false;buildClassroom();injectContextTutors();});
  });
  ['#v-workshops','#v-university'].forEach(selector=>{const root=document.querySelector(selector);if(root)observer.observe(root,{childList:true,subtree:true});});
  buildClassroom();injectContextTutors();
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',bind,{once:true});else bind();
 window.BA_TUTOR_NETWORK={launchTutor,buildClassroom,injectContextTutors};
})();