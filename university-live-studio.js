/* barAngel Live Lesson Studio: AI-authored, paced slides and educational video discovery. */
(function(){
  const BW=window.BW, esc=BW.esc;
  const SOURCES=[
    ['YouTube','Educational explainers, demonstrations and full lectures','https://www.youtube.com/results?search_query='],
    ['MIT OpenCourseWare','University lectures and course videos','https://ocw.mit.edu/search/?q='],
    ['NPTEL','Engineering and science lecture courses','https://nptel.ac.in/courses'],
    ['LearnersTV','Engineering, mathematics, physics, chemistry and computing lectures','https://learnerstv.org/?s='],
    ['iBiology','Research-led biology lectures, animations and science films','https://www.ibiology.org/?s='],
    ['Khan Academy','Free STEM lessons and worked explanations','https://www.khanacademy.org/search?page_search_query='],
    ['Open Yale Courses','Open university courses and recorded lectures','https://oyc.yale.edu/'],
    ['Academic Earth','University lecture collections','https://academicearth.org/'],
    ['PBS LearningMedia','Educational films and classroom videos','https://www.pbslearningmedia.org/search/?q='],
    ['Internet Archive','Publicly accessible educational films and recorded media; check rights','https://archive.org/search?query='],
    ['Science Communication Lab','Cinematic science films and explainers','https://www.sci-comm.org/'],
    ['VideoLectures.NET','Academic talks, lectures and conference recordings','https://videolectures.net/']
  ];
  function open(){
    const panel=BW.sheet('<div class="ba-live-studio"><span class="badge">BARANGEL LIVE CLASSROOM</span><h2 class="gold">AI Live Lesson Studio</h2><p class="mut">Generate a visual lesson one slide at a time. Reveal each slide at your own pace, present full-screen, and search trusted educational video libraries for a related documentary, animation or lecture.</p><label class="mut" for="ba-live-topic">What should Wonder teach?</label><input id="ba-live-topic" placeholder="e.g. How a four-stroke engine works" style="width:100%;margin:8px 0;padding:12px;border-radius:10px"><div class="btns"><button class="btn gold" id="ba-live-create">Create live slides</button><button class="btn" id="ba-live-example">Use sample topic</button></div><div id="ba-live-status" class="mut" aria-live="polite"></div><div id="ba-live-stage"></div><section class="ba-video-library"><h3>Free educational video libraries</h3><p class="mut">Search these services for topic-matched lectures, demonstrations and documentary-style explainers. Access and reuse rights vary by video.</p><div class="ba-video-grid">'+SOURCES.map(function(s){return '<a class="ba-video-source" href="'+s[2]+'" target="_blank" rel="noopener noreferrer"><b>'+esc(s[0])+'</b><small>'+esc(s[1])+'</small><span>Explore ↗</span></a>';}).join('')+'</div></section></div>');
    const input=panel.querySelector('#ba-live-topic'), status=panel.querySelector('#ba-live-status'), stage=panel.querySelector('#ba-live-stage');
    panel.querySelector('#ba-live-example').onclick=function(){input.value='How a four-stroke petrol engine works';};
    panel.querySelector('#ba-live-create').onclick=async function(){
      const topic=input.value.trim(); if(!topic){status.textContent='Enter a lesson topic first.';input.focus();return;}
      status.textContent='Wonder is preparing the lesson sequence…';stage.innerHTML='';
      const prompt='Create a visual teaching presentation about "'+topic+'" for barAngel Virtual University. Return ONLY valid JSON with shape {"title":"...","level":"...","learning_goals":["..."],"slides":[{"heading":"...","bullets":["..."],"visual":"clear diagram or scene description","speaker_notes":"...","key_term":"..."}],"video_search_terms":["..."]}. Make 7 to 10 slides in logical sequence: title and big picture, foundations, how it works, visual analogy, worked example or case study, real applications, recap and check-understanding. One idea per slide, concise bullets, accurate units/equations only when relevant. No invented citations. Age-appropriate safe education.';
      try{
        const raw=await BW.gen.text(prompt,{mode:'study',max:4200});
        let data=BW.parseJSON(raw); if(Array.isArray(data))data=data[0];
        if(!data||!Array.isArray(data.slides)||!data.slides.length)throw new Error('No usable slide sequence was returned. Try a more specific topic.');
        data.slides=data.slides.slice(0,12);let index=0;
        function render(){
          const slide=data.slides[index];
          const query=encodeURIComponent((data.video_search_terms||[topic])[0]||topic);
          stage.innerHTML='<div class="ba-slide-top"><span class="badge">LIVE PRESENTATION · '+(index+1)+' / '+data.slides.length+'</span><span class="mut">'+esc(data.level||'University lesson')+'</span></div><article class="ba-live-slide"><div class="ba-slide-kicker">BARANGEL VIRTUAL UNIVERSITY</div><h2>'+esc(slide.heading||data.title)+'</h2><ul>'+(slide.bullets||[]).slice(0,5).map(function(x){return '<li>'+esc(x)+'</li>';}).join('')+'</ul><div class="ba-slide-visual"><span>VISUAL EXPLANATION</span><p>'+esc(slide.visual||'Connect the key ideas and explain the process step by step.')+'</p><button class="btn sm gold" id="ba-slide-image">Generate original slide visual</button><div id="ba-slide-image-result" aria-live="polite"></div></div>'+(slide.key_term?'<p class="ba-slide-key"><b>KEY IDEA</b> · '+esc(slide.key_term)+'</p>':'')+'<details class="ba-speaker-notes"><summary>Teacher notes / explain this slide</summary><p>'+esc(slide.speaker_notes||'Explain the main idea and ask the learner to describe it in their own words.')+'</p></details></article><div class="ba-slide-controls"><button class="btn" id="ba-slide-prev" '+(index===0?'disabled':'')+'>← Previous</button><button class="btn gold" id="ba-slide-next">'+(index===data.slides.length-1?'Finish':'Next slide →')+'</button><button class="btn" id="ba-slide-full">Present full screen</button></div><div class="ba-slide-progress"><span style="width:'+Math.round((index+1)/data.slides.length*100)+'%"></span></div><div class="ba-slide-video"><h3>Related video research</h3><p class="mut">Search for a matching documentary, animation, demonstration or lecture. Review the video and its source before using it.</p><div class="btns"><a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://www.youtube.com/results?search_query='+query+'">YouTube search ↗</a><a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://ocw.mit.edu/search/?q='+query+'">MIT OCW search ↗</a><a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://learnerstv.org/?s='+query+'">LearnersTV search ↗</a><a class="btn sm" target="_blank" rel="noopener noreferrer" href="https://www.ibiology.org/?s='+query+'">iBiology search ↗</a></div></div>';
          stage.querySelector('#ba-slide-prev').onclick=function(){if(index>0){index--;render();}};
          stage.querySelector('#ba-slide-next').onclick=function(){if(index<data.slides.length-1){index++;render();}else status.textContent='Presentation complete. Review any slide or create another lesson.';};
          stage.querySelector('#ba-slide-full').onclick=function(){const el=stage.querySelector('.ba-live-slide');if(el&&el.requestFullscreen)el.requestFullscreen().catch(function(){status.textContent='Full-screen mode is not available in this browser.';});};
          stage.querySelector('#ba-slide-image').onclick=async function(){const btn=this,slot=stage.querySelector('#ba-slide-image-result');btn.disabled=true;btn.textContent='Creating visual…';slot.textContent='Wonder is generating an original teaching visual.';try{const brief='Create an original, technically accurate educational slide visual for barAngel Virtual University. Topic: '+topic+'. Slide: '+(slide.heading||data.title)+'. Visual brief: '+(slide.visual||'Explain the central concept with a clear diagram')+'. Style: clean professional engineering textbook infographic, deep black background, restrained metallic gold and royal violet accents, crisp high-contrast labels, uncluttered composition, correct component relationships, 16:9 landscape. Prefer clear schematic or labelled cutaway when appropriate. Avoid invented measurements, fake text blocks and decorative clutter.';const result=await BW.gen.image({prompt:brief,aspect:'16:9'});const url=URL.createObjectURL(result.blob);slot.innerHTML='<img alt="AI-generated lesson visual" style="display:block;width:100%;border-radius:12px;margin-top:10px" src="'+url+'"><small class="mut">Original AI visual · '+esc(result.provider||'Wonder image service')+'</small>';try{await BW.gen.saveGallery({blob:result.blob,kind:'image',prompt:brief,provider:result.provider});}catch(_){}btn.textContent='Generate another visual';}catch(err){slot.textContent='Visual generation unavailable: '+BW.explain(err);btn.textContent='Retry visual generation';}finally{btn.disabled=false;}};
        }
        status.textContent=data.slides.length+' slides ready · '+((data.learning_goals||[]).length)+' learning goals';render();
      }catch(e){status.textContent='Could not create slides: '+BW.explain(e);}
    };
  }
  function attach(){
    const root=document.querySelector('#v-university');
    if(!root||root.dataset.liveStudioReady)return;
    const observer=new MutationObserver(function(){
      if(!root.querySelector('#u-live-studio')){
        const bar=root.querySelector('.btns');
        if(bar){const b=document.createElement('button');b.className='btn gold';b.id='u-live-studio';b.textContent='Live lesson studio';b.onclick=open;bar.appendChild(b);}
      }
    });
    function ensure(){if(!root.querySelector('#u-live-studio')){const bar=root.querySelector('.btns');if(bar){const b=document.createElement('button');b.className='btn gold';b.id='u-live-studio';b.textContent='Live lesson studio';b.onclick=open;bar.appendChild(b);}}}\n    observer.observe(root,{childList:true,subtree:true});ensure();root.dataset.liveStudioReady='1';
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach);else attach();
  const original=BW.views&&BW.views.university&&BW.views.university.show;
  if(original&&BW.views.university){BW.views.university.show=function(){original.apply(this,arguments);setTimeout(attach,0);};}
})();