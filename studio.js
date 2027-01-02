/* barAngel Wonder AI - Studio (image, video, image-to-image) and Movie Hub (script -> storyboard -> clips -> reel) */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const ASPECTS = ['1:1', '16:9', '9:16', '4:3'];
  const S = { tab: 'image', aspect: '1:1', ref: null, refs: [], imagePrompt: '', imageWorkflow: 'team', busy: false, plan: null, scenes: [], idea: '', n: 3, runtime: 20, allowPaid: false, imageStyle: localStorage.getItem('bw_image_style') || 'cinematic' };

  function refBox(id) {
    return `<label class="f">Reference image (optional)</label>
      <label class="drop" id="${id}-drop">${S.ref ? `<img src="${S.ref.url}" alt="">` : '<span>Tap to add a photo for image-to-image or image-to-video</span>'}<input type="file" accept="image/*" hidden id="${id}-file"></label>
      ${S.ref ? `<div class="btns"><button class="btn sm" id="${id}-clear">Remove reference</button></div>` : ''}`;
  }
  async function setRef(file) {
    const b = await BW.shrink(file, 1024, .85), data = await BW.blobToDataURL(b);
    S.ref = { url: data, data };
  }
  function bindRef(root, id, rerender) {
    const f = $('#' + id + '-file', root); if (!f) return;
    f.addEventListener('change', async e => { if (e.target.files[0]) { await setRef(e.target.files[0]); rerender(); } });
    const c = $('#' + id + '-clear', root); if (c) c.onclick = () => { S.ref = null; rerender(); };
  }
  function multiRefBox() {
    return `<label class="f">Reference images (up to 4)</label>
      <label class="drop" id="s-multi-drop"><span>＋ Add multiple photos · people, objects, clothing, products or scenes</span><input type="file" accept="image/*" multiple hidden id="s-multi-file"></label>
      <div id="s-multi-preview" class="iw-gallery">${S.refs.map((r,i)=>'<div class="iw-gallery-item"><img src="'+r.url+'" alt="Reference '+(i+1)+'"><small>Reference '+(i+1)+'</small><button type="button" class="btn sm" data-ref-remove="'+i+'">Remove</button></div>').join('')}</div>
      <p class="mut">Wonder will analyse the uploaded references together and build one combined visual brief. Example: combine two people from separate photos into one scene.</p>`;
  }
  async function addRefs(files) {
    const chosen=Array.from(files||[]).filter(f=>f.type&&f.type.startsWith('image/')).slice(0,Math.max(0,4-S.refs.length));
    for(const file of chosen){const blob=await BW.shrink(file,900,.82);S.refs.push({url:await BW.blobToDataURL(blob),name:file.name});}
  }
  async function makeReferenceSheet() {
    if(!S.refs.length)return null;
    const tile=512,cols=2,rows=Math.ceil(S.refs.length/2),canvas=document.createElement('canvas');
    canvas.width=tile*cols;canvas.height=tile*rows;
    const ctx=canvas.getContext('2d');ctx.fillStyle='#101018';ctx.fillRect(0,0,canvas.width,canvas.height);
    for(let i=0;i<S.refs.length;i++){
      const img=await createImageBitmap(await (await fetch(S.refs[i].url)).blob());
      const x=(i%cols)*tile,y=Math.floor(i/cols)*tile,scale=Math.min((tile-28)/img.width,(tile-54)/img.height);
      const w=img.width*scale,h=img.height*scale;
      ctx.fillStyle='#171522';ctx.fillRect(x+8,y+8,tile-16,tile-16);
      ctx.drawImage(img,x+(tile-w)/2,y+30+(tile-54-h)/2,w,h);
      ctx.fillStyle='#ffd700';ctx.font='bold 20px sans-serif';ctx.fillText('REFERENCE '+(i+1),x+18,y+27);
      img.close();
    }
    return canvas.toDataURL('image/jpeg',.88);
  }
  async function visualBlueprint(raw, style, sheet) {
    const fallback={prompt:raw,visual_intent:'Direct prompt fallback',continuity_anchor:'',avoid:''};
    if(!sheet)return fallback;
    const agent={id:'ba-visual-blueprint-architect',name:'Visual Blueprint Architect',role:'Multimodal reference analyst and scene-structure designer'};
    const instruction='Inspect the attached numbered reference contact sheet as one set of source images. Identify each visible person/object by reference number, describe stable visible traits without guessing identity, then create a single production-ready scene that follows the user request. If asked to combine people, preserve each person separately and do not blend faces or swap clothing; state where each person belongs in the composition. Build a structured visual blueprint with subjects, placement, pose, wardrobe, environment, camera, lighting, depth, colour palette, material details, and continuity constraints. Return ONLY JSON: {"prompt":"...","visual_intent":"...","continuity_anchor":"...","avoid":"...","blueprint":{"subjects":[],"composition":"","camera":"","lighting":"","environment":"","palette":[],"continuity":[]}}. User request: '+raw+'\\nStyle: '+style;
    try{
      const j=await BW.api('/api/chat',{body:{messages:[{role:'user',content:instruction}],images:[sheet],mode:'creative',agent,max_tokens:1500},timeout:90000});
      const parsed=BW.parseJSON(j.reply||'');
      return {prompt:String(parsed.prompt||raw),visual_intent:String(parsed.visual_intent||''),continuity_anchor:String(parsed.continuity_anchor||''),avoid:String(parsed.avoid||''),blueprint:parsed.blueprint||null,analysisSucceeded:true};
    }catch(error){return {...fallback,analysisSucceeded:false,fallbackReason:'Reference analysis was unavailable. The image will be generated from your prompt and supplied references without claiming a verified blueprint.'};}
  }
  function ratio() { return `<div class="chipbar">${ASPECTS.map(a => `<button class="chip ${a === S.aspect ? 'on' : ''}" data-ar="${a}">${a}</button>`).join('')}</div>`; }

  function resultHTML(kind, mediaId, provider) {
    return `<div class="out" data-r="${kind}"><small class="mut">${esc(provider || '')}</small><div data-m></div>
      <div class="btns"><button class="btn sm" data-dl>Download</button>${kind === "image" ? '<button class="btn sm gold" data-improve>✦ Correct & improve</button><button class="btn sm" data-edit>✎ Add writing / Publish</button>' : ""}<button class="btn sm" data-anim>Animate</button><button class="btn sm pur" data-ask>Ask Wonder</button></div></div>`;
  }
  async function openImageImprover(box, sourceBlob, originalPrompt, provider) {
    const sourceUrl=await BW.blobToDataURL(sourceBlob);
    const sheet=BW.sheet(`<div class="iw-publish-editor">
      <span class="iw-kicker">barAngel IMAGE IMPROVEMENT LAB</span><h3 class="gold">Correct and improve this image</h3>
      <p class="mut">This tool runs only when you open it. Describe what is wrong and what the corrected image should look like.</p>
      <img src="${sourceUrl}" alt="Image to improve" style="width:100%;max-height:260px;object-fit:contain;border-radius:12px">
      <label class="f" for="iw-correction">Your correction</label>
      <textarea id="iw-correction" rows="4" placeholder="Example: The two people look merged. Keep each face distinct, put the woman on the left and the man on the right, and correct the hand positions."></textarea>
      <div class="btns"><button class="btn gold" id="iw-correct-run">Calculate errors & improve image</button></div>
      <div id="iw-correct-status" class="mut">No automatic changes are made until you press the button.</div>
      <div id="iw-correct-result"></div>
    </div>`,{full:true});
    const run=$('#iw-correct-run',sheet),status=$('#iw-correct-status',sheet),result=$('#iw-correct-result',sheet);
    run.onclick=async()=>{
      const correction=$('#iw-correction',sheet).value.trim();
      if(!correction)return BW.toast('Describe at least one correction first.');
      run.disabled=true;status.innerHTML='<span class="spin"></span> Comparing your correction with the current image…';
      try{
        const analysisPrompt='You are the Visual Error Analyst. Compare this generated image with the original production prompt and the user correction. Identify concrete visual mismatches, prioritise them, and create a precise image-edit instruction that preserves all correct regions and changes only what is necessary. Estimate a discrepancy score from 0 (no visible mismatch) to 100 (major mismatch); this is a model estimate, not an objective measurement. Return ONLY JSON: {"discrepancy_score":0,"errors":[{"issue":"","severity":"low|medium|high","fix":""}],"edit_prompt":"","preserve":[]}\\nOriginal prompt: '+originalPrompt+'\\nUser correction: '+correction;
        let analysis={discrepancy_score:null,errors:[],edit_prompt:correction,preserve:[]};
        try{
          const a=await BW.api('/api/chat',{body:{messages:[{role:'user',content:analysisPrompt}],images:[sourceUrl],mode:'creative',agent:{id:'ba-visual-error-analyst',name:'Visual Error Analyst',role:'Compare image with user correction and calculate visual discrepancies'},max_tokens:1200},timeout:90000});
          const parsed=BW.parseJSON(a.reply||'');analysis={...analysis,...parsed};
        }catch(_){}
        status.textContent='Estimated visual discrepancy: '+(Number.isFinite(Number(analysis.discrepancy_score))?analysis.discrepancy_score+'/100':'not available')+'. Applying targeted corrections…';
        const editPrompt='Edit the supplied image. Preserve all correct content, composition and subject identity. Apply only these corrections: '+String(analysis.edit_prompt||correction)+'\\nPreserve: '+(Array.isArray(analysis.preserve)?analysis.preserve.join('; '):'all correct details')+'\\nOriginal creative intent: '+originalPrompt;
        const improved=await BW.gen.image({prompt:editPrompt,aspect:S.aspect,image:sourceUrl});
        const previous=box.querySelector('[data-m]');
        const nextUrl=URL.createObjectURL(improved.blob);
        if(previous)previous.innerHTML='<img src="'+nextUrl+'" alt="Improved image">';
        const download=box.querySelector('[data-dl]');if(download)download.onclick=()=>BW.download(improved.blob,'barangel-improved-'+Date.now()+'.'+BW.ext(improved.blob));
        const feedback={at:Date.now(),correction,score:Number.isFinite(Number(analysis.discrepancy_score))?Number(analysis.discrepancy_score):null,issues:Array.isArray(analysis.errors)?analysis.errors:[],prompt:originalPrompt,provider:improved.provider||provider};
        try{const history=JSON.parse(localStorage.getItem('bw_visual_corrections_v1')||'[]');history.push(feedback);localStorage.setItem('bw_visual_corrections_v1',JSON.stringify(history.slice(-30)));}catch(_){}
        await BW.gen.saveGallery({blob:improved.blob,kind:'image',prompt:editPrompt,provider:(improved.provider||provider)+' · User-corrected'});
        result.innerHTML='<div class="banner"><b>Improved image created</b><p class="mut">Estimated discrepancy: '+(feedback.score===null?'not available':feedback.score+'/100')+'. Your correction has been saved locally as feedback for future improvement suggestions; it does not retrain the external model.</p><ul>'+feedback.issues.map(x=>'<li>'+esc(x.issue||x.fix||'Visual issue')+'</li>').join('')+'</ul><img src="'+nextUrl+'" alt="Improved result" style="width:100%;max-height:320px;object-fit:contain"></div>';
        status.textContent='Correction applied. Review the new image and open this tool again if another adjustment is needed.';
        BW.toast('Improved image saved to your gallery.');
      }catch(e){status.textContent='Could not complete the improvement: '+BW.explain(e);}
      finally{run.disabled=false;}
    };
  }
  function openVisualLearningLab() {
    let history=[];try{history=JSON.parse(localStorage.getItem('bw_visual_corrections_v1')||'[]');if(!Array.isArray(history))history=[];}catch(_){}
    const scores=history.map(x=>Number(x.score)).filter(Number.isFinite);
    const avg=scores.length?scores.reduce((a,b)=>a+b,0)/scores.length:null;
    const categories={};history.forEach(x=>(x.issues||[]).forEach(e=>{const k=String(e.issue||e.fix||'Other visual issue').trim().slice(0,90);if(k)categories[k]=(categories[k]||0)+1;}));
    const recurring=Object.entries(categories).sort((a,b)=>b[1]-a[1]).slice(0,5);
    const rows=history.slice().reverse().map((x,i)=>'<article class="iw-panel"><div class="iw-side-head"><b>Correction '+(history.length-i)+'</b><span class="mut">'+new Date(x.at||Date.now()).toLocaleString()+'</span></div><p>'+esc(x.correction||'No correction text')+'</p><p class="mut">Estimated discrepancy: '+(Number.isFinite(Number(x.score))?esc(x.score+'/100'):'not recorded')+' · '+esc(x.provider||'Provider not recorded')+'</p>'+(x.issues||[]).map(e=>'<small class="mut">• '+esc(e.issue||e.fix||'Visual issue')+'</small>').join('<br>')+'</article>').join('');
    const sheet=BW.sheet(`<div class="iw-publish-editor"><span class="iw-kicker">barAngel VISUAL LEARNING LAB</span><h3 class="gold">Correction history & quality insights</h3><p class="mut">This dedicated workspace opens only when selected. It reviews your saved correction feedback; it does not run during ordinary image generation.</p><div class="iw-grid"><div class="iw-panel"><b>${history.length}</b><p class="mut">Corrections saved</p></div><div class="iw-panel"><b>${avg===null?'—':avg.toFixed(1)+'/100'}</b><p class="mut">Average estimated discrepancy</p></div><div class="iw-panel"><b>${scores.length}</b><p class="mut">Scored corrections</p></div></div><section class="iw-panel"><h4>Recurring issues</h4>${recurring.length?'<ol>'+recurring.map(([k,n])=>'<li>'+esc(k)+' <span class="mut">· '+n+' times</span></li>').join('')+'</ol>':'<p class="mut">No issue patterns recorded yet. Use Correct & Improve on an image to start building your feedback history.</p>'}</section><section class="iw-panel"><div class="iw-side-head"><h4>Correction log</h4><button class="btn sm" id="iw-clear-learning">Clear history</button></div>${rows||'<p class="mut">Your correction history will appear here.</p>'}</section><p class="mut">Scores are AI estimates, not objective image-quality measurements. History is stored locally in this browser on this device and is not shared with model providers unless you submit it as part of a future request.</p></div>`,{full:true});
    const clear=sheet.querySelector('#iw-clear-learning');if(clear)clear.onclick=()=>{if(!confirm('Clear all locally saved visual correction history?'))return;localStorage.removeItem('bw_visual_corrections_v1');BW.toast('Visual correction history cleared.');openVisualLearningLab();};
  }

  async function showResult(box, blob, kind, prompt, provider) {
    const url = URL.createObjectURL(blob);
    const m = box.querySelector('[data-m]');
    m.innerHTML = kind === 'image' ? `<img src="${url}" alt="">` : `<video src="${url}" controls playsinline autoplay loop></video>`;
    box.querySelector('[data-dl]').onclick = () => BW.download(blob, 'barangel-' + Date.now() + '.' + BW.ext(blob));
    const improve=box.querySelector('[data-improve]');
    if(improve)improve.onclick=()=>openImageImprover(box,blob,prompt,provider);
    const edit = box.querySelector('[data-edit]');
    if (edit) edit.onclick = () => imagePublisher(blob, prompt, provider);
    box.querySelector('[data-ask]').onclick = () => BW.ask(`Help me improve this ${kind} prompt and suggest a next step: ${prompt}`);
    const an = box.querySelector('[data-anim]');
    if (an) an.onclick = async () => { S.ref = { url, data: await BW.blobToDataURL(await BW.shrink(blob, 1024)) }; S.tab = 'video'; render(); };
    await BW.gen.saveGallery({ blob, kind, prompt, provider });
  }

  async function imagePublisher(sourceBlob, prompt, provider) {
    let editedBlob = sourceBlob;
    const sheet = BW.sheet(`<div class="iw-publish-editor">
      <span class="iw-kicker">barAngel IMAGE PUBLISHER</span><h3 class="gold">Finish your image</h3>
      <div class="iw-publish-preview"><canvas id="iw-publish-canvas" aria-label="Image preview with optional text"></canvas></div>
      <label class="f" for="iw-overlay-text">Writing on image (optional)</label>
      <textarea id="iw-overlay-text" rows="2" placeholder="Add a title, quote, message or leave blank"></textarea>
      <div class="iw-grid">
        <label class="f">Text position<select id="iw-overlay-position"><option value="bottom">Bottom</option><option value="top">Top</option><option value="center">Centre</option></select></label>
        <label class="f">Text colour<select id="iw-overlay-color"><option value="#ffffff">White</option><option value="#ffd700">Gold</option><option value="#00d9ff">Electric blue</option><option value="#111111">Black</option></select></label>
      </div>
      <label class="f" for="iw-publish-caption">Publication caption (optional)</label>
      <textarea id="iw-publish-caption" rows="2" placeholder="Write a caption to accompany the image when sharing"></textarea>
      <div class="btns"><button class="btn sm" id="iw-preview-text">Update preview</button><button class="btn sm" id="iw-clear-text">Use original image</button></div>
      <div class="btns"><button class="btn gold" id="iw-publish-share">Publish / Share image</button><button class="btn" id="iw-publish-download">Download image</button></div>
      <p class="mut" id="iw-publish-status">Your image stays unchanged unless you add writing. Publishing opens your device's share options when supported.</p>
    </div>`, {full:true});
    const canvas = $('#iw-publish-canvas', sheet), ctx = canvas.getContext('2d');
    const image = await createImageBitmap(sourceBlob);
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    canvas.width = Math.round(image.width * scale); canvas.height = Math.round(image.height * scale);
    const draw = async (withText = true) => {
      ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const text = withText ? $('#iw-overlay-text',sheet).value.trim() : '';
      if (text) {
        const size=Math.max(22,Math.round(canvas.width*.052)), lineHeight=size*1.24, maxWidth=canvas.width*.86;
        ctx.font='700 '+size+'px Manrope, Arial, sans-serif';
        const words=text.split(/\s+/), lines=[]; let line='';
        for(const word of words){const test=line?line+' '+word:word;if(ctx.measureText(test).width>maxWidth&&line){lines.push(line);line=word;}else line=test;}
        if(line)lines.push(line);
        const blockH=lines.length*lineHeight,pad=Math.round(canvas.width*.055),pos=$('#iw-overlay-position',sheet).value;
        const y=pos==='top'?pad+lineHeight:pos==='center'?(canvas.height-blockH)/2+lineHeight:canvas.height-pad-blockH+lineHeight;
        ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';ctx.shadowColor='rgba(0,0,0,.8)';ctx.shadowBlur=size*.24;
        ctx.lineWidth=Math.max(3,size*.13);ctx.strokeStyle='rgba(0,0,0,.72)';ctx.fillStyle=$('#iw-overlay-color',sheet).value;
        lines.forEach((line,i)=>{const yy=y+i*lineHeight;ctx.strokeText(line,canvas.width/2,yy,maxWidth);ctx.fillText(line,canvas.width/2,yy,maxWidth);});
        ctx.shadowBlur=0;
      }
      editedBlob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!editedBlob)throw new Error('Could not render this image. Try again.');
    };
    const update=async()=>{try{await draw(true);$('#iw-publish-status',sheet).textContent='Preview updated. Download or share the finished image.';}catch(e){$('#iw-publish-status',sheet).textContent=e.message;}};
    $('#iw-preview-text',sheet).onclick=update;
    $('#iw-clear-text',sheet).onclick=async()=>{$('#iw-overlay-text',sheet).value='';await draw(false);$('#iw-publish-status',sheet).textContent='Original image restored in the preview.';};
    $('#iw-overlay-text',sheet).oninput=update;$('#iw-overlay-position',sheet).onchange=update;$('#iw-overlay-color',sheet).onchange=update;
    $('#iw-publish-download',sheet).onclick=async()=>{await update();BW.download(editedBlob,'barangel-image-'+Date.now()+'.png');BW.toast('Image saved to your device');};
    $('#iw-publish-share',sheet).onclick=async()=>{
      const file=new File([editedBlob],'barangel-image.png',{type:'image/png'}),caption=$('#iw-publish-caption',sheet).value.trim();
      try{
        if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){
          // Invoke share immediately within the click gesture; awaiting canvas work first can lose permission.
          const sharing=navigator.share({files:[file],title:'barAngel creation',text:caption||prompt.slice(0,240)});
          await sharing;
          $('#iw-publish-status',sheet).textContent='Share options opened. Choose where you want to publish the image.';
        }else{
          BW.download(editedBlob,'barangel-image-'+Date.now()+'.png');
          if(caption&&navigator.clipboard?.writeText)await navigator.clipboard.writeText(caption);
          $('#iw-publish-status',sheet).textContent='Image downloaded. Attach it to your preferred publishing app.'+(caption?' Caption copied where clipboard access is available.':'');
        }
      }catch(e){
        if(e.name==='AbortError')$('#iw-publish-status',sheet).textContent='Sharing cancelled. Your image is still available to download.';
        else{BW.download(editedBlob,'barangel-image-'+Date.now()+'.png');$('#iw-publish-status',sheet).textContent='Could not open sharing here, so the image was downloaded instead.';}
      }
    };
    await draw(false);
  }

  /* ---------- coordinated creative agents ---------- */
  const CREATIVE_AGENTS = {
    image: {id:'ba-image-creative-director',name:'Image Creative Director',role:'Visual designer and image-prompt architect',mode:'creative',
      prompt:'You are the Image Creative Director in Wonder AI. Turn the user brief into one precise production-ready image prompt. Preserve the requested subject and intent. Choose the visual approach, camera/viewpoint, composition, materials, lighting, environment and detail level. For engineering visuals prioritise physically plausible geometry, correct component relationships and clear educational layout; never invent technical labels or specifications. For barAngel/Shamayim creative work use cinematic African-rooted design, refined gold and sapphire accents, realistic materials and Afro-futurist architecture when relevant. Return ONLY valid JSON: {"prompt":"...","visual_intent":"...","continuity_anchor":"...","avoid":"..."}.'},
    video: {id:'ba-motion-director',name:'Motion Director',role:'Storyboard, camera and motion specialist',mode:'creative',
      prompt:'You are the Motion Director in Wonder AI. Convert the brief into a coherent short-video production plan. Specify a visually strong first frame, subject action, camera movement, environment motion, pacing, lighting and ending. Keep motion physically plausible and avoid abrupt unrelated scene changes. Preserve identity, object shape, clothing, logos and key geometry from a supplied reference image. For engineering explainers, animate the actual mechanism clearly and do not add impossible moving parts. Use cinematic African-rooted barAngel/Shamayim direction where relevant. Return ONLY valid JSON: {"first_frame_prompt":"...","motion_prompt":"...","visual_intent":"...","continuity_anchor":"...","avoid":"..."}.'}
  };
  async function creativeBrief(kind, raw, style, hasReference) {
    const direct = String(raw || '').trim();
    if (!direct) throw new Error('Describe the creation first.');
    const agent = CREATIVE_AGENTS[kind];
    const request = agent.prompt + '\n\nProduction style: ' + String(style || 'cinematic realism')
      + '\nReference image supplied: ' + (hasReference ? 'yes; preserve its defining subject and identity' : 'no')
      + '\nUser brief: ' + direct;
    try {
      const answer = await BW.gen.text(request, {mode:'creative',max:900,agent});
      const parsed = BW.parseJSON(answer);
      if (kind === 'image') return {prompt:String(parsed.prompt || direct),visual_intent:String(parsed.visual_intent || ''),continuity_anchor:String(parsed.continuity_anchor || ''),avoid:String(parsed.avoid || '')};
      return {first_frame_prompt:String(parsed.first_frame_prompt || direct),motion_prompt:String(parsed.motion_prompt || direct),visual_intent:String(parsed.visual_intent || ''),continuity_anchor:String(parsed.continuity_anchor || ''),avoid:String(parsed.avoid || '')};
    } catch (_) {
      return kind === 'image' ? {prompt:direct,visual_intent:'Direct prompt fallback',continuity_anchor:'',avoid:''}
        : {first_frame_prompt:direct,motion_prompt:direct,visual_intent:'Direct prompt fallback',continuity_anchor:'',avoid:''};
    }
  }
  function teamMode(root) { const el=$('#s-team-mode',root); return !el || el.value !== 'direct'; }

  /* ---------- image ---------- */
  function imageTab(root) {
    root.innerHTML = `<div class="iw-banner"><div><span class="iw-kicker">barAngel CREATION WORKSPACE</span><h3>Image Studio</h3><p>Develop visual concepts, product renders, engineering illustrations and cinematic scenes.</p></div><span class="iw-engine-mark">IMAGE</span></div>
      <div class="iw-layout"><section class="iw-panel"><label class="f">Describe what you want to create</label><textarea id="s-p" rows="5" placeholder="Describe the subject, environment, composition, lighting, materials and visual details…">${esc(S.imagePrompt || '')}</textarea>
      <label class="f">Clip duration</label><select id="s-duration"><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="20">20 seconds</option><option value="30">30 seconds</option><option value="45">45 seconds (supported engines only)</option></select><label class="f">Creative workflow</label><select id="s-team-mode"><option value="team" ${S.imageWorkflow !== 'direct' ? 'selected' : ''}>Coordinated AI team (recommended)</option><option value="direct" ${S.imageWorkflow === 'direct' ? 'selected' : ''}>Direct prompt to media model</option></select><label class="f">Visual direction</label><select id="s-style"><option value="cinematic" ${S.imageStyle==='cinematic'?'selected':''}>Cinematic realism</option><option value="photoreal" ${S.imageStyle==='photoreal'?'selected':''}>Photorealistic</option><option value="technical" ${S.imageStyle==='technical'?'selected':''}>Technical illustration</option><option value="blueprint" ${S.imageStyle==='blueprint'?'selected':''}>Engineering blueprint</option><option value="product" ${S.imageStyle==='product'?'selected':''}>Product render</option><option value="afrofuturist" ${S.imageStyle==='afrofuturist'?'selected':''}>African futurist</option><option value="concept" ${S.imageStyle==='concept'?'selected':''}>Concept art</option></select>
      ${multiRefBox()}<label class="f">Image proportions</label>${ratio()}
      <div class="btns"><button class="btn sm pur" id="s-visual-lab">✦ Visual Learning Lab</button><button class="btn gold" id="s-go">${BW.icon('image', 18)} ${S.refs.length ? 'Combine references & generate' : 'Generate image'}</button><button class="btn sm" id="s-prompt-help">Improve prompt with Wonder AI</button></div>
      <p class="mut iw-hint">Generation uses image providers configured on the Wonder AI backend. This status checks configuration only; a provider is confirmed working only after a generation request succeeds.</p></section>
      <aside class="iw-side"><section class="iw-panel"><div class="iw-side-head"><h4>Image engine</h4><button class="btn sm" id="s-engine-refresh">Refresh</button></div><div id="s-engine-state" class="mut">Checking configured providers…</div><div class="btns"><a class="btn sm" href="admin.html">Admin · API Manager</a></div></section>
      <section class="iw-panel"><h4>Creation guide</h4><p class="mut">A strong prompt describes the subject, purpose, environment, camera or viewpoint, materials, lighting and desired level of detail.</p><div class="iw-presets"><button data-preset="technical">Mechanical assembly cutaway, clean technical illustration, labelled components, white studio background.</button><button data-preset="blueprint">Precision engineering blueprint, orthographic views, dimension lines, dark drafting surface.</button><button data-preset="product">Premium product visualisation, realistic materials, controlled studio lighting, three-quarter view.</button><button data-preset="afrofuturist">African futurist design language, refined traditional geometric patterns, advanced technology, cinematic realism.</button></div></section></aside></div>
      <section class="iw-panel iw-result-panel"><div class="iw-side-head"><h4>Creation output</h4><span class="mut">Your current generation appears here</span></div><div id="s-out"><p class="mut">Your image will appear here after generation.</p></div></section>
      <section class="iw-panel"><div class="iw-side-head"><h4>Recent image creations</h4><button class="btn sm" id="s-gallery-refresh">Refresh</button></div><div id="s-gallery" class="iw-gallery"><p class="mut">Loading local gallery…</p></div></section>`;
    const prompt=$('#s-p',root),workflow=$('#s-team-mode',root),style=$('#s-style',root);
    prompt.oninput=()=>{S.imagePrompt=prompt.value;};
    workflow.value=S.imageWorkflow||'team';workflow.onchange=()=>{S.imageWorkflow=workflow.value;};
    style.onchange=()=>{S.imageStyle=style.value;localStorage.setItem('bw_image_style',S.imageStyle);};
    root.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>{prompt.value=b.dataset.preset==='technical'?'Mechanical assembly cutaway, clean technical illustration, labelled components, white studio background.':b.dataset.preset==='blueprint'?'Precision engineering blueprint, orthographic views, dimension lines, dark drafting surface.':b.dataset.preset==='product'?'Premium product visualisation, realistic materials, controlled studio lighting, three-quarter view.':'African futurist design language, refined traditional geometric patterns, advanced technology, cinematic realism.';S.imagePrompt=prompt.value;});
    $('#s-prompt-help',root).onclick=()=>{const p=$('#s-p',root).value.trim();if(!p)return BW.toast('Write a short image idea first');BW.ask('Improve this image-generation prompt. Preserve the intended subject and concept, then make it more specific about composition, viewpoint, materials, lighting and visual quality. Return only the improved prompt.\\n\\n'+p,{mode:'creative'});};
    $('#s-visual-lab',root).onclick=openVisualLearningLab;
    $('#s-engine-refresh',root).onclick=()=>refreshImageEngine(root);
    $('#s-gallery-refresh',root).onclick=()=>refreshImageGallery(root);
    refreshImageEngine(root); refreshImageGallery(root);
  }
  async function refreshImageEngine(root) {
    const box=$('#s-engine-state',root); if(!box)return; box.textContent='Checking backend image providers…';
    try {
      const j=await BW.api('/api/status',{timeout:20000}), rows=(j.providers&&j.providers.image)||[];
      if(!rows.length){box.innerHTML='<p class="mut">No image provider is listed. Configure one in Admin → API Manager.</p>';return;}
      const ready=rows.filter(p=>p.ready&&p.enabled).length;
      box.innerHTML='<p class="mut">'+ready+'/'+rows.length+' image engines ready. '+(ready?'Ready providers are available for generation.':'Connect an API key or cloud account in Admin → API Manager; enabled does not mean credentials are configured.')+'</p><div class="btns"><a class="btn sm" href="admin.html">Connect image APIs · API Manager</a></div>'+rows.map(p=>'<div class="iw-provider"><span class="iw-provider-dot '+(p.ready&&p.enabled?'ready':'')+'"></span><span><b>'+esc(p.name)+'</b><small class="mut">'+esc(p.model||'Image model')+' · '+(p.capabilities||[]).join(' + ')+' · '+(p.enabled?'enabled':'disabled')+'</small></span><strong class="'+(p.ready&&p.enabled?'ok':'mut')+'">'+(p.ready&&p.enabled?'Ready':(p.enabled?'Needs setup':'Disabled'))+'</strong></div>').join('');
    } catch(e) { box.innerHTML='<p class="mut">Backend status is unavailable. Check More → Connect and the backend connection.</p>'; }
  }
  async function refreshImageGallery(root) {
    const box=$('#s-gallery',root); if(!box)return;
    try {
      const rows=(await BW.db.all('gallery')).filter(x=>x.kind==='image').sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,8);
      if(!rows.length){box.innerHTML='<p class="mut">No saved images yet. Generated and imported images will appear here.</p>';return;}
      const cards=[];
      for(const r of rows){const blob=await BW.mediaBlob(r.mediaId);if(blob)cards.push('<button class="iw-gallery-item" data-gallery-id="'+esc(r.mediaId)+'" title="'+esc(r.prompt||'Saved image')+'"><img loading="lazy" src="'+URL.createObjectURL(blob)+'" alt="'+esc(r.prompt||'Saved image')+'"><small>'+esc((r.prompt||'Image').slice(0,56))+'</small></button>');}
      box.innerHTML=cards.join('')||'<p class="mut">No local image files could be loaded.</p>';
      box.onclick=e=>{const b=e.target.closest('[data-gallery-id]');if(!b)return;BW.mediaBlob(b.dataset.galleryId).then(blob=>{if(!blob)return;const url=URL.createObjectURL(blob);BW.sheet('<img class="iw-gallery-large" src="'+url+'" alt="Saved image"><p class="mut">Saved in this browser\'s local gallery.</p>');});};
    } catch(e){box.innerHTML='<p class="mut">The local gallery could not be read on this device.</p>';}
  }
  async function imageGo(root) {
    const raw = $('#s-p', root).value.trim(); if (!raw) return BW.toast('Describe the image first');
    S.prompt = raw; S.imagePrompt=raw; S.imageWorkflow=$('#s-team-mode',root).value||'team'; S.imageStyle=$('#s-style',root).value; localStorage.setItem('bw_image_style',S.imageStyle);
    const useTeam=S.imageWorkflow!=='direct';
    const stylePrompts={cinematic:'Cinematic realism, controlled dramatic lighting, detailed composition.',photoreal:'Photorealistic, physically plausible materials, natural lighting, high detail.',technical:'Accurate technical illustration, clear component separation, legible educational composition.',blueprint:'Engineering blueprint style, precise drafting lines, orthographic clarity, technical annotations.',product:'Professional industrial product render, realistic materials, studio lighting, clean background.',afrofuturist:'African futurist visual language, refined African design references, advanced technology, cinematic realism.',concept:'High-quality concept art, coherent visual design, rich environmental detail.'};
    const out = $('#s-out', root);
    out.innerHTML = '<div class="card"><span class="spin"></span> ' + (useTeam ? 'Image Creative Director is preparing the brief…' : 'Preparing direct image request…') + '</div>';
    try {
      let referenceSheet=null;
      try { referenceSheet=await makeReferenceSheet(); }
      catch(error){throw new Error('A reference image could not be read. Remove that image and upload it again. '+(error&&error.message?error.message:''));}
      const brief = useTeam ? (referenceSheet ? await visualBlueprint(raw,S.imageStyle,referenceSheet) : await creativeBrief('image',raw,S.imageStyle,false)) : {prompt:raw,visual_intent:'Direct generation',continuity_anchor:'',avoid:'',analysisSucceeded:true};
      const blueprintPrompt=brief.blueprint?'\\nVisual blueprint: '+JSON.stringify(brief.blueprint):'';
      const prompt=(stylePrompts[S.imageStyle]||'')+' '+brief.prompt+(brief.continuity_anchor?' Preserve continuity: '+brief.continuity_anchor:'')+(brief.avoid?' Avoid: '+brief.avoid:'')+blueprintPrompt;
      const state=out.querySelector('.card'); if(state)state.innerHTML='<span class="spin"></span> Visual Blueprint Architect → image model is constructing the combined scene…';
      const r = await BW.gen.image({ prompt, aspect: S.aspect, image: referenceSheet });
      out.innerHTML = '<div class="card">' + resultHTML('image', null, r.provider) + '</div><p class="mut">Workflow: ' + esc(useTeam?(referenceSheet?(brief.analysisSucceeded===false?'Direct prompt fallback · reference analysis unavailable':'Visual Blueprint Architect → reference-aware image model'):'Image Creative Director → image generation model'):'Direct prompt → image generation model') + ' · ' + esc(brief.visual_intent||'') + '</p>'+(brief.analysisSucceeded===false?'<p class="banner">'+esc(brief.fallbackReason||'Reference analysis was unavailable; the original prompt was used.')+'</p>':'');
      await showResult(out.querySelector('.card'), r.blob, 'image', prompt, r.provider);
      refreshImageGallery(root);
    } catch (e) { out.innerHTML = '<div class="banner bad">' + esc(BW.explain(e)) + '<p><button class="btn sm gold" data-hb-free>Try the free no-key generator</button></p></div>'; }
  }

  /* ---------- video ---------- */
  function videoTab(root) {
    root.innerHTML = `<div class="iw-banner"><div><span class="iw-kicker">barAngel CREATION WORKSPACE</span><h3>Video Studio</h3><p>Create motion from a text description or a reference image.</p></div><span class="iw-engine-mark">VIDEO</span></div>
      <section class="iw-panel"><label class="f">Describe the video</label><textarea id="s-p" rows="3" placeholder="Describe the camera movement, subject motion, environment and mood…">${esc(S.prompt || '')}</textarea><label class="f">Clip duration</label><select id="s-duration"><option value="5">5 seconds</option><option value="10">10 seconds</option><option value="20">20 seconds</option><option value="30">30 seconds</option><option value="45">45 seconds (supported engines only)</option></select><label class="f">Creative workflow</label><select id="s-team-mode"><option value="direct" selected>Direct text-to-video (recommended for first test)</option><option value="team">Coordinated AI team · keyframe then image-to-video</option></select><label class="iw-paid-choice"><input type="checkbox" id="s-allow-paid"> Allow paid provider fallback if free providers fail</label><p class="mut iw-hint">Paid providers may charge per second or per generation. Keep this off to use only eligible free routes.</p><p class="mut iw-hint">Direct text-only mode avoids image storage. If you attach a reference image, most image-to-video providers need public image hosting; the LTX upload route can accept a direct image. Coordinated mode creates a keyframe and needs a compatible image-to-video provider. Start with a 5-second text-only test, then try reference images.</p>
      ${refBox('s-vid')}<div class="btns"><button class="btn gold" id="s-go">${BW.icon('film', 18)} ${S.ref ? 'Image to video' : 'Text to video'}</button><button class="btn sm" id="s-video-refresh">Check video engines</button></div>
      <p class="mut" style="font-size:.8rem;margin-top:8px">Video generation depends on a configured provider and can take several minutes. Keep this screen open while the job runs.</p><div id="s-video-engine" class="mut">Checking available video providers…</div><div class="iw-panel"><b>External video studios with free-credit or trial access</b><p class="mut">These open their own websites; they are not silently treated as free APIs inside Wonder. Credits and country availability vary.</p><p><a href="https://app.pixverse.ai/" target="_blank" rel="noopener">PixVerse · daily free credits</a> · <a href="https://www.vidu.com/" target="_blank" rel="noopener">Vidu · free tier</a> · <a href="https://hailuoai.video/" target="_blank" rel="noopener">Hailuo · trial credits</a> · <a href="https://labs.google/fx/tools/flow" target="_blank" rel="noopener">Google Flow · 50 daily credits where supported</a> · <a href="https://kling.ai/" target="_blank" rel="noopener">Kling AI Studio</a> · <a href="https://runwayml.com/" target="_blank" rel="noopener">Runway</a> · <a href="https://pika.art/" target="_blank" rel="noopener">Pika · credits required to generate</a></p></div></section><div id="s-out"></div>`;
    root.insertAdjacentHTML('beforeend',motionPanel());$('#mo-go',root).onclick=()=>makeMotion(root);
    const paidToggle=$('#s-allow-paid',root);if(paidToggle){paidToggle.checked=!!S.allowPaid;paidToggle.onchange=()=>{S.allowPaid=paidToggle.checked;};}refreshVideoEngine(root);$('#s-video-refresh',root).onclick=()=>refreshVideoEngine(root);
  }
  /* Free camera moves on a still photo, rendered and recorded on this device. */
  const MOVES = {
    'push':['Push in',k=>({z:1+.35*k})], 'pull':['Pull out',k=>({z:1.35-.35*k})],
    'left':['Pan left',k=>({z:1.25,x:.5-k})], 'right':['Pan right',k=>({z:1.25,x:k-.5})],
    'up':['Crane up',k=>({z:1.25,y:.5-k})], 'orbit':['Orbit sway',k=>({z:1.22,x:Math.sin(k*6.283)*.4,r:Math.sin(k*6.283)*.02})],
    'hand':['Handheld',k=>({z:1.12,x:Math.sin(k*47)*.12,y:Math.cos(k*31)*.12})], 'crash':['Crash zoom',k=>({z:1+.9*Math.pow(k,4)})]
  };
  function motionFrame(ctx, img, move, k, caption) {
    const W = ctx.canvas.width, H = ctx.canvas.height, m = MOVES[move][1](k), z = Math.max(W / img.width, H / img.height) * m.z;
    const w = img.width * z, h = img.height * z;
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.translate(W / 2 + (m.x || 0) * (w - W), H / 2 + (m.y || 0) * (h - H)); ctx.rotate(m.r || 0); ctx.drawImage(img, -w / 2, -h / 2, w, h); ctx.restore();
    if (caption) { ctx.font = '700 ' + Math.round(W * .045) + 'px system-ui'; ctx.textAlign = 'center'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.strokeText(caption, W / 2, H * .9, W * .92); ctx.fillStyle = '#fff'; ctx.fillText(caption, W / 2, H * .9, W * .92); }
  }
  let motionUrl = '';
  async function makeMotion(root) {
    const file = $('#mo-file', root).files[0], out = $('#mo-out', root), button = $('#mo-go', root);
    if (!file) return BW.toast('Choose a photo first');
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) { out.textContent = 'This browser cannot record video. Try Chrome.'; return; }
    button.disabled = true;
    try {
      const img = await createImageBitmap(file), canvas = document.createElement('canvas');
      const [W, H] = $('#mo-shape', root).value.split('x').map(Number); canvas.width = W; canvas.height = H; canvas.style.cssText = 'width:100%;max-height:60vh;object-fit:contain';
      out.innerHTML = '<p class="mut">Recording… keep this screen open.</p>'; out.appendChild(canvas);
      const ctx = canvas.getContext('2d'), move = $('#mo-move', root).value, caption = $('#mo-text', root).value.trim(), ms = Number($('#mo-secs', root).value) * 1000;
      motionFrame(ctx, img, move, 0, caption);
      const type = ['video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(t => MediaRecorder.isTypeSupported(t)) || '';
      const rec = new MediaRecorder(canvas.captureStream(30), type ? { mimeType: type, videoBitsPerSecond: 6e6 } : undefined), parts = [];
      rec.ondataavailable = e => { if (e.data.size) parts.push(e.data); };
      const stopped = new Promise(ok => { rec.onstop = ok; });
      rec.start();
      await new Promise(ok => { const t0 = performance.now(); (function tick() { const k = Math.min(1, (performance.now() - t0) / ms); motionFrame(ctx, img, move, k, caption); if (k < 1 && canvas.isConnected) requestAnimationFrame(tick); else ok(); })(); });
      rec.stop(); await stopped;
      if (!canvas.isConnected) return;
      if (motionUrl) URL.revokeObjectURL(motionUrl);
      const blob = new Blob(parts, { type: rec.mimeType || 'video/webm' }), url = motionUrl = URL.createObjectURL(blob), ext = blob.type.includes('mp4') ? 'mp4' : 'webm';
      out.innerHTML = '<video controls playsinline loop autoplay muted style="width:100%;max-height:60vh" src="' + url + '"></video><div class="btns"><a class="btn gold" download="barangel-motion.' + ext + '" href="' + url + '">Download video</a></div>';
    } catch (e) { out.textContent = 'Could not make the video: ' + e.message; }
    finally { button.disabled = false; }
  }
  const FREE_VIDEO = [
    ['LTX Video (Hugging Face)', 'https://huggingface.co/spaces/Lightricks/ltx-video-distilled', 'Open model. Text or photo to video. Shared free daily GPU quota.'],
    ['Wan 2.2 Spaces', 'https://huggingface.co/spaces?search=wan+2.2+video', 'Open model on community Spaces. Queues and daily limits.'],
    ['Open-Higgsfield (code)', 'https://github.com/synvia-corp/Open-Higgsfield', 'Open-source studio. The models it calls need your own paid keys or your own GPU.'],
    ['ComfyUI (code)', 'https://github.com/comfyanonymous/ComfyUI', 'Runs Wan and LTX on your own or a rented GPU.'],
    ['Dreamina (Seedance)', 'https://dreamina.capcut.com/', 'Seedance is not open source. Free tier with limits.']
  ];
  function motionPanel() {
    return '<section class="iw-panel"><h3 class="gold">Camera Motion Maker · free, on your phone</h3><p class="mut">Moves a camera over your photo and saves a video. No key, no quota. It does not invent new movement in the picture; use the AI engines above for that.</p>' +
      '<label class="f">Photo</label><input type="file" accept="image/*" id="mo-file">' +
      '<label class="f">Camera move</label><select id="mo-move">' + Object.keys(MOVES).map(k => '<option value="' + k + '">' + MOVES[k][0] + '</option>').join('') + '</select>' +
      '<label class="f">Shape</label><select id="mo-shape"><option value="720x1280">Tall 9:16</option><option value="1280x720">Wide 16:9</option><option value="1080x1080">Square</option></select>' +
      '<label class="f">Seconds</label><select id="mo-secs"><option>4</option><option selected>6</option><option>10</option></select>' +
      '<label class="f">Caption (optional)</label><input id="mo-text" maxlength="60">' +
      '<div class="btns"><button type="button" class="btn gold" id="mo-go">Make motion video</button></div><div id="mo-out"></div></section>' +
      '<section class="iw-panel"><h3 class="gold">Free and open video tools</h3>' + FREE_VIDEO.map(x => '<p><a class="btn sm" target="_blank" rel="noopener noreferrer" href="' + x[1] + '">' + x[0] + ' ↗</a> <span class="mut">' + x[2] + '</span></p>').join('') + '</section>';
  }
  async function refreshVideoEngine(root) {
    const box=$('#s-video-engine',root);if(!box)return;box.textContent='Checking backend video providers…';
    try{
      const j=await BW.api('/api/status',{timeout:25000}),rows=(j.providers&&j.providers.video)||[];
      if(!rows.length){box.innerHTML='<p class="mut">No video provider is listed by the backend. Check the backend connection and deployment.</p>';return;}
      const ready=rows.filter(p=>p.ready&&p.enabled).length;
      box.innerHTML='<p class="mut">'+ready+'/'+rows.length+' video providers have their required configuration. A configured key does not guarantee quota or successful generation; Wonder automatically tries another eligible provider when a job fails.</p>'+rows.map(p=>'<div class="iw-provider"><span class="iw-provider-dot '+(p.ready&&p.enabled?'ready':'')+'"></span><span><b>'+esc(p.name)+'</b><small class="mut">'+esc(p.model||'Video model')+' · '+(p.capabilities||[]).join(' + ')+(p.max_duration?' · up to '+p.max_duration+'s':'')+(p.note?' · '+esc(p.note):'')+' · '+(p.enabled?'enabled':'disabled')+'</small></span><strong class="'+(p.ready&&p.enabled?'ok':'mut')+'">'+(p.ready&&p.enabled?'Configured':(p.enabled?'Needs API key':'Disabled'))+'</strong></div>').join('')+'<p class="mut">Image-to-video requires a compatible provider. Text-to-video may work even when image-to-video is unavailable.</p><div class="btns"><a class="btn sm" href="admin.html">Connect more APIs · API Manager</a></div>';
    }catch(e){box.innerHTML='<p class="mut">Cannot reach video status. '+esc(BW.explain(e))+'</p>';}
  }
  async function measuredDuration(blob) {
    const url = URL.createObjectURL(blob);
    return new Promise(resolve => {
      const video = document.createElement('video'); video.preload = 'metadata';
      video.onloadedmetadata = () => { const duration = Number.isFinite(video.duration) ? video.duration : 0; URL.revokeObjectURL(url); resolve(duration); };
      video.onerror = () => { URL.revokeObjectURL(url); resolve(0); };
      video.src = url;
    });
  }
  async function videoGo(root) {
    const prompt = $('#s-p', root).value.trim(); if (!prompt && !S.ref) return BW.toast('Describe the video or add an image');
    S.prompt = prompt; const out = $('#s-out', root);
    out.innerHTML = '<div class="card"><div class="prog"><i id="s-bar" style="width:8%"></i></div><p id="s-st" class="mut" style="margin-top:8px"><span class="spin"></span> Starting the creative team…</p></div>';
    try {
      const coordinated=teamMode(root);
      const brief=coordinated?await creativeBrief('video',prompt,'cinematic motion',!!S.ref):{first_frame_prompt:prompt,motion_prompt:prompt,visual_intent:'Direct generation',continuity_anchor:'',avoid:''};
      let reference=S.ref?S.ref.data:null;
      if(coordinated&&!reference){
        const st=$('#s-st',out);if(st)st.textContent='Motion Director → generating a first-frame key image…';
        const keyframe=await BW.gen.image({prompt:brief.first_frame_prompt+' Cinematic video opening frame, coherent composition, clear subject silhouette, 16:9 film still.',aspect:'16:9'});
        reference=await BW.blobToDataURL(await BW.shrink(keyframe.blob,1024));
        await BW.gen.saveGallery({blob:keyframe.blob,kind:'image',prompt:brief.first_frame_prompt,provider:keyframe.provider+' · Motion Director keyframe'});
      }
      const finalPrompt=brief.motion_prompt+(brief.continuity_anchor?' Continuity: '+brief.continuity_anchor:'')+(brief.avoid?' Avoid: '+brief.avoid:'');
      const st=$('#s-st',out);if(st)st.textContent='Video generation model is animating the approved keyframe…';
      const requestedDuration = Number($('#s-duration',root)?.value||5), allowPaid=!!$('#s-allow-paid',root)?.checked;S.allowPaid=allowPaid;
      const r = await BW.gen.video({ prompt:finalPrompt, image:reference, duration:requestedDuration, allowPaid, onProgress: j => { const st=$('#s-st',out);if(st)st.innerHTML='<span class="spin"></span> '+esc(j.status||'working')+' · '+esc(j.provider||'Selecting provider')+(j.elapsed?' · '+Math.floor(j.elapsed/60)+'m '+(j.elapsed%60)+'s':'');const bar=$('#s-bar',out);if(bar)bar.style.width=j.status==='done'?'100%':(j.status==='queued'?'18%':'55%'); } });
      const actualDuration = await measuredDuration(r.blob);
      out.innerHTML = '<div class="card">' + resultHTML('video', null, r.provider) + '</div><p class="mut">Requested: ' + requestedDuration + 's · Actual clip: ' + (actualDuration ? actualDuration.toFixed(1)+'s' : 'not measurable') + ' · Workflow: ' + esc(coordinated?'Motion Director → image keyframe → image-to-video model':'Direct prompt → video model') + ' · ' + esc(brief.visual_intent||'') + '</p>';
      await showResult(out.querySelector('.card'), r.blob, 'video', finalPrompt, r.provider);
    } catch (e) { out.innerHTML = '<div class="banner bad"><b>Video generation did not complete.</b><p>' + esc(BW.explain(e)) + '</p><p class="mut">Check the Video Studio engine list and Admin → API Manager. “Ready” confirms a key is present, not that the provider API works. Start with Direct text-to-video at 5 seconds. Most image-to-video providers on Vercel need Wonder Cloud storage for a public reference-image URL; the LTX direct-upload route is an exception.</p><button class="btn sm" id="s-video-retry">Retry video</button> <button class="btn sm gold" data-hb-free>Use the free movie maker</button></div>';const retry=$('#s-video-retry',out);if(retry)retry.onclick=()=>videoGo(root); }
  }

  /* ---------- movie hub ---------- */
  function movieTab(root) {
    const hasSaved = !!localStorage.getItem('bw_movie_project_v1');
    root.innerHTML = `<div class="banner">Build a film scene by scene: plan the story, optionally create storyboards, generate short clips directly from scene prompts, preview the reel and export your movie. Storyboards are optional; direct video generation works without image-cloud storage. Your project can be resumed on this device.</div>
      <label class="f">Your story idea</label><textarea id="m-idea" rows="3" placeholder="In Mbale, a young engineer builds a robot that helps farmers">${esc(S.idea || '')}</textarea>
      <label class="f">Target film length</label><select id="m-runtime"><option value="20">20-second short film · 2 scenes</option><option value="60">60-second short film · 6 scenes</option></select><p class="mut">Each scene is generated as a separate shot and assembled into one film. Final length depends on the connected engine and is measured after generation. Cost warning: if Kling 4.5 is enabled, its current 1080p list price is about $0.246/second — roughly $4.92 for a 20-second film or $14.76 for a 60-second film. It is optional; use the external free-credit studios or disable paid providers if you do not want paid generation. The video API currently allows six requests per hour; a six-scene film uses the full allowance, and retries also count.</p>
      <label class="iw-paid-choice"><input type="checkbox" id="m-allow-paid"> Allow paid provider fallback if free engines fail</label><p class="mut iw-hint">Paid generation can incur provider charges. Leave unchecked to use only eligible free providers.</p><div class="btns"><button class="btn gold" id="m-plan">Plan the film</button><button class="btn" id="m-resume" ${hasSaved ? '' : 'disabled'}>Resume saved film</button></div><div id="m-out"></div>`;
    const paidToggle=$('#m-allow-paid',root);if(paidToggle){paidToggle.checked=!!S.allowPaid;paidToggle.onchange=()=>{S.allowPaid=paidToggle.checked;};}$('#m-resume', root).onclick = () => resumeMovieProject(root);
  }
  async function moviePlan(root) {
    const idea = $('#m-idea', root).value.trim(); if (!idea) return BW.toast('Write your story idea');
    S.idea = idea; S.runtime = Number($('#m-runtime', root)?.value || S.runtime || 20); const n = S.runtime >= 60 ? 6 : 2; S.n = n; const out = $('#m-out', root);
    out.innerHTML = `<div class="card"><span class="spin"></span> Writing the plan…</div>`;
    try {
      const txt = await BW.gen.text(`Create a production-ready barAngel edutainment short film. Idea: ${idea}\nTarget runtime: ${S.runtime} seconds. Return JSON exactly: {"title":"","logline":"","style":"","scenes":[{"title":"","narration":"","image_prompt":"","video_prompt":""}]} with exactly ${n} scenes. Each scene should target 10 seconds. The final film length must be measured from the generated clips and shown honestly; never claim the target runtime if the actual output is shorter. Keep the same fictional barAngel lead character, African-inspired wardrobe, face, proportions, colour palette and key props consistent across every scene. Blend an exciting story with a real educational idea or practical lesson. Give each scene a clear action, camera direction, sound cue and continuity note.`, { mode: 'json', max: 4200 });
      const plan = BW.parseJSON(txt);
      S.plan = plan; S.scenes = plan.scenes.slice(0, n).map(s => ({ ...s, img: null, vid: null, imgMediaId: null, vidMediaId: null }));
      saveMovieProject(); renderBoard(out);
    } catch (e) { out.innerHTML = `<div class="banner bad">${esc(BW.explain(e))}</div>`; }
  }
  function saveMovieProject() {
    if (!S.plan || !S.scenes.length) return;
    const project = {
      version: 2, savedAt: Date.now(), idea: S.idea, count: S.n || S.scenes.length, runtime: S.runtime || 20,
      plan: S.plan,
      scenes: S.scenes.map(s => ({
        title: s.title, narration: s.narration, image_prompt: s.image_prompt, video_prompt: s.video_prompt,
        imgMediaId: s.imgMediaId || null, vidMediaId: s.vidMediaId || null, vidUrl: s.vidUrl || null, durationSec: Number(s.durationSec)||0
      }))
    };
    try { localStorage.setItem('bw_movie_project_v1', JSON.stringify(project)); }
    catch (_) { BW.toast('Project details could not be saved on this device. Media remains in your gallery.'); }
  }

  async function resumeMovieProject(root) {
    const out = $('#m-out', root);
    out.innerHTML = '<div class="card"><span class="spin"></span> Restoring your saved film and scene media…</div>';
    try {
      const raw = localStorage.getItem('bw_movie_project_v1');
      if (!raw) throw new Error('No saved movie project was found on this device.');
      const project = JSON.parse(raw);
      if (!project || ![1, 2].includes(project.version) || !project.plan || !Array.isArray(project.scenes)) {
        throw new Error('The saved movie project is not in a supported format.');
      }
      S.idea = project.idea || ''; S.n = project.count || project.scenes.length; S.runtime = project.runtime || (S.n >= 6 ? 60 : 20); S.plan = project.plan;
      S.scenes = [];
      for (const item of project.scenes) {
        const scene = { ...item, img: null, vid: null };
        if (scene.imgMediaId) {
          const blob = await BW.mediaBlob(scene.imgMediaId);
          if (blob) scene.img = await BW.blobToDataURL(blob);
        }
        if (scene.vidMediaId) {
          const blob = await BW.mediaBlob(scene.vidMediaId);
          if (blob) scene.vid = URL.createObjectURL(blob);
        }
        S.scenes.push(scene);
      }
      $('#m-idea', root).value = S.idea;
      renderBoard(out);
      BW.toast('Saved film restored. Continue creating your scenes.');
    } catch (e) {
      out.innerHTML = '<div class="banner bad">' + esc(BW.explain(e)) + '</div>';
    }
  }

  function renderBoard(out) {
    out.innerHTML = `<div class="card"><h3 class="gold">${esc(S.plan.title || 'Untitled film')}</h3><p class="mut">${esc(S.plan.logline || '')}</p><small class="mut">Target: ${S.runtime || 20}s · generated so far: ${S.scenes.reduce((sum,scene)=>sum+(Number(scene.durationSec)||0),0).toFixed(1)}s · ${esc(S.plan.style || '')}</small></div>
      ${S.scenes.map((s, i) => `<div class="scene" data-s="${i}"><b>Scene ${i + 1}: ${esc(s.title || '')}</b><p class="mut" style="font-size:.85rem;margin:4px 0">${esc(s.narration || '')}</p>
        <div class="btns" style="margin-top:4px"><button class="btn sm" data-a="img">${s.img ? 'Redraw storyboard' : 'Draw storyboard'}</button><button class="btn sm" data-a="vid">${s.vid ? 'Remake clip' : 'Make clip'}</button></div>
        <small class="mut">${s.durationSec ? 'Generated clip: '+s.durationSec.toFixed(1)+'s' : ''}</small><small class="mut">${s.durationSec ? 'Generated clip: '+s.durationSec.toFixed(1)+'s' : ''}</small><div class="th">${s.img ? `<img src="${s.img}" alt="">` : ''}${s.vid ? `<video src="${s.vid}" controls playsinline></video>` : ''}</div></div>`).join('')}
      <div class="btns"><button class="btn gold" id="m-all">Draw all storyboards</button><button class="btn pur" id="m-reel" ${S.scenes.some(s => s.vid) ? '' : 'disabled'}>Play reel</button><button class="btn" id="m-export" ${S.scenes.some(s => s.vid) ? '' : 'disabled'}>Export WebM</button><button class="btn gold" id="m-export-mp4" ${S.scenes.filter(s => s.vid).length >= 2 ? "" : "disabled"}>Export MP4</button></div><div id="m-reelbox"></div>`;
    out.onclick = async e => {
      const b = e.target.closest('[data-a]'); const sc = e.target.closest('[data-s]');
      if (b && sc) { const i = +sc.dataset.s; if (b.dataset.a === 'img') await drawScene(i, out); else await clipScene(i, out); }
      if (e.target.id === 'm-all') { for (let i = 0; i < S.scenes.length; i++) await drawScene(i, out); }
      if (e.target.id === 'm-reel') playReel(out);
      if (e.target.id === 'm-export') exportMovie(out);
      if (e.target.id === 'm-export-mp4') exportMovieMp4(out);
    };
  }
  async function drawScene(i, out) {
    const s = S.scenes[i]; BW.toast('Drawing scene ' + (i + 1) + '…');
    try {
      const prompt = `${S.plan.style || ''}. ${s.image_prompt}`;
      const r = await BW.gen.image({ prompt, aspect: '16:9' });
      const saved = await BW.gen.saveGallery({ blob: r.blob, kind: 'image', prompt, provider: r.provider });
      s.imgMediaId = saved.mediaId; s.img = await BW.blobToDataURL(r.blob);
      saveMovieProject(); renderBoard(out);
    } catch (e) { BW.toast(BW.explain(e)); }
  }
  async function clipScene(i, out) {
    const s = S.scenes[i];
    const prompt = [S.plan.style || '', s.video_prompt || s.image_prompt || s.narration || s.title,
      'Cinematic scene. Preserve the lead character, wardrobe, props, lighting and visual continuity established in the film plan.'].filter(Boolean).join(' ');
    BW.toast('Generating scene ' + (i + 1) + ' of ' + S.scenes.length + '…');
    try {
      // Direct text-to-video keeps Movie Hub usable on Vercel without requiring
      // optional image-reference cloud storage. Storyboard images remain optional.
      const r = await BW.gen.video({ prompt, duration: 10, allowPaid: !!S.allowPaid });
      const saved = await BW.gen.saveGallery({ blob: r.blob, kind: 'video', prompt, provider: r.provider });
      const previewUrl = URL.createObjectURL(r.blob);
      s.durationSec = await new Promise(resolve => { const v = document.createElement('video'); v.preload = 'metadata'; v.onloadedmetadata = () => { const d = Number.isFinite(v.duration) ? v.duration : 0; URL.revokeObjectURL(previewUrl); resolve(d); }; v.onerror = () => { URL.revokeObjectURL(previewUrl); resolve(0); }; v.src = previewUrl; });
      s.vidMediaId = saved.mediaId; s.vidUrl = r.url || null; s.vid = URL.createObjectURL(r.blob);
      saveMovieProject(); renderBoard(out);
    } catch (e) { BW.toast(BW.explain(e)); }
  }
  function playReel(out) {
    const clips = S.scenes.filter(s => s.vid); if (!clips.length) return;
    const box = $('#m-reelbox', out); let k = 0;
    box.innerHTML = `<div class="card"><video id="reel" controls playsinline style="width:100%;border-radius:12px"></video><p class="mut" id="reel-t" style="margin-top:6px"></p></div>`;
    const v = $('#reel', box);
    const go = () => { v.src = clips[k].vid; $('#reel-t', box).textContent = `Scene ${S.scenes.indexOf(clips[k]) + 1} of ${S.scenes.length}`; v.play().catch(() => { }); };
    v.onended = () => { k++; if (k < clips.length) go(); else $('#reel-t', box).textContent = 'End of reel'; };
    go();
  }

  async function exportMovieMp4(out) {
    const clips = S.scenes.filter(scene => scene.vid);
    if (clips.length < 2) return BW.toast('Create at least two scene clips first.');
    const box = $('#m-reelbox', out);
    box.innerHTML = '<div class="card"><b class="gold">Preparing MP4 export…</b><p id="m-mp4-status" class="mut">Preparing scene clips.</p></div>';
    const status = $('#m-mp4-status', box);
    try {
      let result = null, lastError = null;
      for (const host of BW.backends()) {
        try {
          const clipUrls = clips.map(scene => scene.vidUrl).filter(Boolean);
          if (clipUrls.length !== clips.length) {
            throw new Error('One or more saved clips do not have a hosted source URL. Recreate those clips, or use Export WebM on this device.');
          }
          // Send small URL references instead of uploading video bytes through
          // Vercel Functions (4.5 MB request limit on this Hobby project).
          const response = await fetch(host + '/api/media/compose', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ clip_urls: clipUrls })
          });
          if (!response.ok) { let detail = ''; try { detail = (await response.json()).error || ''; } catch (_) {} throw new Error(detail || 'The movie export service is unavailable.'); }
          result = await response.blob(); break;
        } catch (error) { lastError = error; }
      }
      if (!result || !result.size) throw (lastError || new Error('No movie export backend is connected.'));
      const title = (S.plan.title || 'barAngel-movie').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 60);
      await BW.gen.saveGallery({ blob: result, kind: 'video', prompt: 'MP4 movie: ' + (S.plan.title || 'Untitled film'), provider: 'Wonder Studio FFmpeg' });
      BW.download(result, title + '.mp4');
      status.textContent = 'MP4 movie exported and saved to your Wonder AI gallery.';
      BW.toast('MP4 export complete');
    } catch (error) { status.textContent = BW.explain(error); BW.toast('MP4 export could not finish'); }
  }
  async function exportMovie(out) {
    const clips = S.scenes.filter(scene => scene.vid);
    if (!clips.length) return BW.toast('Create at least one scene clip first.');
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      return BW.toast('Movie export needs a browser with MediaRecorder and canvas capture support.');
    }
    const box = $('#m-reelbox', out);
    box.innerHTML = '<div class="card"><b class="gold">Assembling movie…</b><p id="m-export-status" class="mut">Preparing the scene sequence.</p><video id="m-export-preview" controls playsinline style="width:100%;max-height:240px;border-radius:10px;margin-top:8px"></video></div>';
    const status = $('#m-export-status', box), preview = $('#m-export-preview', box);
    const canvas = document.createElement('canvas'); canvas.width = 1280; canvas.height = 720;
    const ctx = canvas.getContext('2d');
    const stream = canvas.captureStream(30);
    let audioContext, audioDestination, mediaSource;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        audioContext = new AudioCtx();
        audioDestination = audioContext.createMediaStreamDestination();
        mediaSource = audioContext.createMediaElementSource(preview);
        mediaSource.connect(audioContext.destination);
        mediaSource.connect(audioDestination);
        audioDestination.stream.getAudioTracks().forEach(track => stream.addTrack(track));
        await audioContext.resume();
      }
      const mime = MediaRecorder.isTypeSupported('video/webm;codecs=vp9,opus') ? 'video/webm;codecs=vp9,opus'
        : (MediaRecorder.isTypeSupported('video/webm;codecs=vp8,opus') ? 'video/webm;codecs=vp8,opus' : 'video/webm');
      const recorder = new MediaRecorder(stream, { mimeType: mime });
      const chunks = [];
      recorder.ondataavailable = event => { if (event.data && event.data.size) chunks.push(event.data); };
      const stopped = new Promise(resolve => { recorder.onstop = resolve; });
      recorder.start(1000);
      for (let i = 0; i < clips.length; i++) {
        status.textContent = 'Recording scene ' + (i + 1) + ' of ' + clips.length + '…';
        preview.src = clips[i].vid;
        await new Promise((resolve, reject) => {
          preview.onloadeddata = resolve; preview.onerror = () => reject(new Error('Could not load scene ' + (i + 1)));
          preview.load();
        });
        await preview.play();
        await new Promise(resolve => {
          const draw = () => {
            if (preview.videoWidth && preview.videoHeight) {
              const scale = Math.max(canvas.width / preview.videoWidth, canvas.height / preview.videoHeight);
              const w = preview.videoWidth * scale, h = preview.videoHeight * scale;
              ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
              ctx.drawImage(preview, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
            }
            if (!preview.ended && !preview.paused) requestAnimationFrame(draw);
          };
          preview.onended = resolve; draw();
        });
      }
      recorder.stop();
      await stopped;
      const blob = new Blob(chunks, { type: mime });
      if (!blob.size) throw new Error('The browser did not record a movie file.');
      const title = (S.plan.title || 'barAngel-movie').replace(/[^a-z0-9-_]+/gi, '-').slice(0, 60);
      await BW.gen.saveGallery({ blob, kind: 'video', prompt: 'Compiled movie: ' + (S.plan.title || 'Untitled film'), provider: 'Wonder AI Movie Hub' });
      BW.download(blob, title + '.webm');
      status.textContent = 'Movie exported successfully. It is also saved in your Wonder AI gallery.';
      BW.toast('Movie export complete');
    } catch (e) {
      status.textContent = BW.explain(e);
      BW.toast('Movie export could not finish');
    } finally {
      if (audioContext) audioContext.close().catch(() => {});
      stream.getTracks().forEach(track => track.stop());
    }
  }

  function assetTab(root) {
    root.innerHTML = `<div class="banner"><b>barAngel Asset Library</b><br>Import project images, videos and audio into this device's private Studio gallery. Desktop browsers can select a whole folder; Android can select multiple files.</div>
      <label class="f">Select project folder (supported desktop browsers)</label><input id="asset-folder" type="file" webkitdirectory directory multiple accept="image/*,video/*,audio/*">
      <label class="f">Or select files (Android and desktop)</label><input id="asset-files" type="file" multiple accept="image/*,video/*,audio/*">
      <div class="btns"><button class="btn gold" id="asset-import" disabled>Import selected media</button><button class="btn" id="asset-clear">Clear selection</button></div>
      <p id="asset-summary" class="mut">No files selected.</p><div id="asset-preview" class="grid"></div>
      <div class="iw-note">Files are stored locally in this browser. Folder names and media types are used for initial organisation. Visual recognition tags require an enabled vision model; this importer does not pretend filenames are visual analysis. Cloud backup can be enabled separately.</div>`;
    const folder = $('#asset-folder',root), files = $('#asset-files',root), preview = $('#asset-preview',root); let selected = [];
    const refresh = () => { const m = new Map(); [...(folder.files||[]),...(files.files||[])].forEach(f=>m.set((f.webkitRelativePath||f.name)+':'+f.size,f)); selected=[...m.values()]; $('#asset-import',root).disabled=!selected.length;
      const counts=selected.reduce((a,f)=>{const k=f.type.startsWith('image/')?'Images':f.type.startsWith('video/')?'Videos':f.type.startsWith('audio/')?'Audio':'Other';a[k]=(a[k]||0)+1;return a;},{});
      $('#asset-summary',root).textContent=selected.length+' selected · '+Object.entries(counts).map(([k,v])=>k+': '+v).join(' · ');
      preview.innerHTML=selected.slice(0,48).map(f=>`<article class="iw-card"><div class="asset-thumb">${f.type.startsWith('image/')?`<img src="${URL.createObjectURL(f)}" alt="">`:f.type.startsWith('video/')?'VIDEO':'AUDIO'}</div><b>${esc(f.name)}</b><small class="mut">${esc(f.webkitRelativePath||f.type)}</small></article>`).join('')+(selected.length>48?'<p class="mut">Preview limited to 48 files; all selected files will import.</p>':'');
    };
    folder.onchange=refresh; files.onchange=refresh; $('#asset-clear',root).onclick=()=>{folder.value='';files.value='';selected=[];refresh();};
    $('#asset-import',root).onclick=async()=>{const btn=$('#asset-import',root);btn.disabled=true;let count=0,failed=0;for(let i=0;i<selected.length;i++){const f=selected[i];try{const kind=f.type.startsWith('image/')?'image':f.type.startsWith('video/')?'video':f.type.startsWith('audio/')?'audio':null;if(!kind)continue;const mediaId=await BW.saveMedia(f);await BW.db.put('gallery',{id:BW.uid(),kind,mediaId,prompt:'Imported asset · '+(f.webkitRelativePath||f.name),provider:'Local Asset Library',ts:Date.now(),filename:f.name,folder:f.webkitRelativePath||''});count++;}catch(_){failed++;}btn.textContent='Importing '+(i+1)+' / '+selected.length;}btn.textContent='Import selected media';btn.disabled=false;$('#asset-summary',root).textContent='Imported '+count+' files.'+(failed?' '+failed+' could not be imported.':'');BW.toast('Imported '+count+' media files');};
  }
  function audioTab(root) {
    root.innerHTML = `<div class="banner"><b>Sound Workshop</b><br>Local audio preview and basic trimming. This is a browser-based starter editor, not yet a multitrack DAW.</div><label class="f">Choose an audio file</label><input id="audio-file" type="file" accept="audio/*"><audio id="audio-preview" controls style="width:100%;margin:12px 0"></audio><div class="iw-grid"><label class="f">Start (seconds)<input id="audio-start" type="number" min="0" step="0.1" value="0"></label><label class="f">End (seconds)<input id="audio-end" type="number" min="0" step="0.1" value="0"></label></div><div class="btns"><button class="btn gold" id="audio-trim" disabled>Trim and export WAV</button></div><p id="audio-status" class="mut">Select a file to begin.</p>`;
    let file=null, buffer=null; const input=$('#audio-file',root), player=$('#audio-preview',root);
    input.onchange=async()=>{file=input.files[0];if(!file)return;player.src=URL.createObjectURL(file);try{const C=window.AudioContext||window.webkitAudioContext;if(!C)throw Error('Web Audio is not supported in this browser.');const ctx=new C();buffer=await ctx.decodeAudioData(await file.arrayBuffer());await ctx.close();$('#audio-end',root).value=buffer.duration.toFixed(2);$('#audio-status',root).textContent='Loaded '+buffer.duration.toFixed(2)+' seconds · '+buffer.numberOfChannels+' channel(s)';$('#audio-trim',root).disabled=false;}catch(e){buffer=null;$('#audio-status',root).textContent='Could not decode this audio format: '+e.message;$('#audio-trim',root).disabled=true;}};
    $('#audio-trim',root).onclick=()=>{if(!buffer)return;const start=Math.max(0,Number($('#audio-start',root).value)||0),end=Math.min(buffer.duration,Number($('#audio-end',root).value)||buffer.duration);if(end<=start)return BW.toast('End time must be after start time');const rate=buffer.sampleRate,from=Math.floor(start*rate),to=Math.floor(end*rate),frames=to-from,channels=buffer.numberOfChannels;const wav=new ArrayBuffer(44+frames*channels*2),v=new DataView(wav);const str=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i));};str(0,'RIFF');v.setUint32(4,36+frames*channels*2,true);str(8,'WAVE');str(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);v.setUint32(24,rate,true);v.setUint32(28,rate*channels*2,true);v.setUint16(32,channels*2,true);v.setUint16(34,16,true);str(36,'data');v.setUint32(40,frames*channels*2,true);let p=44;for(let i=0;i<frames;i++)for(let ch=0;ch<channels;ch++){const x=Math.max(-1,Math.min(1,buffer.getChannelData(ch)[from+i]));v.setInt16(p,x<0?x*32768:x*32767,true);p+=2;}const blob=new Blob([wav],{type:'audio/wav'});BW.download(blob,'barangel-audio-trim.wav');$('#audio-status',root).textContent='Trimmed WAV exported · '+(end-start).toFixed(2)+' seconds';};
  }
  /* ---------- Studio view ---------- */
  function render() {
    const root = $('#v-studio');
    const tabs = [['image', 'Image'], ['video', 'Video'], ['movie', 'Movie Hub'], ['assets', 'Asset Library'], ['audio', 'Sound']];
    root.innerHTML = `<h2 class="gold" style="margin-top:0">Studio</h2><div class="tabs">${tabs.map(t => `<button data-t="${t[0]}" class="${S.tab === t[0] ? 'on' : ''}">${t[1]}</button>`).join('')}</div><div id="st-body"></div>`;
    const body = $('#st-body', root);
    if (S.tab === 'image') { imageTab(body); $('#s-go', body).onclick = () => imageGo(body); const multi=$('#s-multi-file',body); multi.onchange=async e=>{try{await addRefs(e.target.files);render();}catch(error){BW.toast('Could not add that reference image: '+(error.message||error));}}; $('#s-multi-preview',body).onclick=e=>{const b=e.target.closest('[data-ref-remove]');if(b){S.imagePrompt=$('#s-p',body)?.value||S.imagePrompt;S.imageWorkflow=$('#s-team-mode',body)?.value||S.imageWorkflow;S.refs.splice(Number(b.dataset.refRemove),1);render();}}; }
    if (S.tab === 'video') { videoTab(body); $('#s-go', body).onclick = () => videoGo(body); bindRef(body, 's-vid', render); }
    if (S.tab === 'movie') { movieTab(body); body.insertAdjacentHTML('afterbegin', '<button type="button" class="hb-banner" data-go="movies"><b>Free Movies ▶</b><span>Search and watch films, or play barAngel originals</span></button>'); $('#m-plan', body).onclick = () => moviePlan(body); $('#m-runtime',body).value=String(S.runtime||20); $('#m-runtime',body).onchange=()=>{S.runtime=Number($('#m-runtime',body).value)||20;S.n=S.runtime>=60?6:2;}; }
    if (S.tab === 'assets') assetTab(body);
    if (S.tab === 'audio') audioTab(body);
    $$t(root);
    if (S.tab !== 'movie') body.querySelectorAll('[data-ar]').forEach(b => b.onclick = () => { S.aspect = b.dataset.ar; render(); });
    BW.paintIcons(root);
  }
  function $$t(root) { root.querySelectorAll('.tabs [data-t]').forEach(b => b.onclick = () => { S.tab = b.dataset.t; render(); }); }

  BW.studio = {
    open(o = {}) {
      if (o.tab) S.tab = o.tab; if (o.prompt !== undefined) S.prompt = o.prompt;
      if (o.image) S.ref = { url: o.image, data: o.image };
      BW.go('studio');
    }
  };
  BW.views.studio = { show() { render(); } };
  BW.views.movie = { show() { S.tab = 'movie'; setTimeout(() => BW.go('studio'), 0); } };
  // movie hub also reachable from More: route 'movie' -> studio tab
  const origRoute = BW.route;
  // the router shows #v-movie; redirect there to studio instead
  window.addEventListener('hashchange', () => { if (location.hash === '#movie') { S.tab = 'movie'; BW.go('studio'); } });
})();
