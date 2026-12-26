/* barAngel Wonder AI - app shell: home, feed, technology, universe, kingdom, player, more menu */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const liked = () => { try { return JSON.parse(localStorage.getItem('bw_liked') || '[]'); } catch (e) { return []; } };
  const SITE = {
    title: 'barAngel TECHNOLOGY', sub: 'Visionary, Inventor, Researcher, Engineer, Entrepreneur, Technological Pioneer',
    tagline: 'Exploring Possibilities. Engineering the Future.', vision: '', mission: '', motto: '', foundation: '', philosophy: '', process: []
  };

  /* ---------- helpers other files use ---------- */
  BW.ask = (prompt, opt = {}) => { BW.go('wonder'); setTimeout(() => BW.chat && BW.chat.open(Object.assign({ prompt, send: true }, opt)), 60); };
  BW.share = async (title, text) => {
    const url = location.origin + location.pathname;
    try { if (navigator.share) { await navigator.share({ title, text, url }); return; } } catch (e) { return; }
    try { await navigator.clipboard.writeText(`${title}\n${text || ''}\n${url}`); BW.toast('Link copied'); } catch (e) { BW.toast('Sharing is not available here'); }
  };

  /* ---------- YouTube player (right panel / popup) ---------- */
  BW.player = {
    play(id, title) {
      const html = `<h3 class="gold" style="font-size:1rem;margin-bottom:8px">${esc(title || 'Now playing')}</h3>
        <iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>
        <div class="btns"><a class="btn sm" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${esc(id)}">Open on YouTube</a>
        <button class="btn sm" id="pl-ask">Ask Wonder about this</button></div>
        <p class="mut" style="margin-top:10px;font-size:.8rem">Videos play from YouTube. To keep a video, use the download options on the YouTube app itself (YouTube Premium) - this app does not rip YouTube files.</p>`;
      if (BW.cur === 'wonder' && $('#watch-body')) {
        $('#watch-body').innerHTML = html;
        BW.wonderTab && BW.wonderTab('watch');
      } else {
        BW.sheet(html, { full: true, onClose() { /* stops playback */ } });
      }
      setTimeout(() => { const b = $('#pl-ask'); if (b) b.onclick = () => BW.ask(`Explain what this YouTube video is probably about and what I can learn from it: https://www.youtube.com/watch?v=${id}`); }, 0);
    }
  };

  /* ---------- HOME ---------- */
  BW.views.home = {
    async show() {
      const el = $('#v-home');
      const site = Object.assign({}, SITE, await BW.data('site', {}));
      const feed = await BW.data('feed', []);
      const tiles = [
        ['technology', 'settings', 'Engineering Centre', 'Design, calculate, simulate and build'],
        ['university', 'cap', 'Virtual University', 'Structured courses, lessons and assessments'],
        ['workshops', 'wrench', 'Practical Workshops', 'Hands-on builds, repair and fabrication'],
        ['workspace', 'search', 'Research Workspace', 'Investigate ideas, compare sources and plan projects'],
        ['wonder', 'spark', 'Wonder AI', 'Ask, learn, explain and create'],
        ['library', 'book', 'Learning Library', 'Books, courses, study notes and technical references'],
        ['academy', 'film', 'Video Academy', 'Ordered video courses and illustrated books'],
        ['aispace', 'spark', 'AI Space', 'Free AIs, images and movie maker'],
        ['movies', 'film', 'Free Movies', 'Search and watch free films'],
        ['freecourses', 'cap', 'Free Courses', 'Open courses from trusted providers'],
        ['mediahub', 'film', 'Media Hub', 'Engineering videos, demonstrations and documentaries'],
        ['studio', 'image', 'Creation Studio', 'Visual concepts, diagrams and video creation'],
        ['explore', 'compass', 'Explore', 'Discover technology, science and new ideas'],
        ['agents', 'robot', 'AI Research Agents', 'Specialist assistants and research workflows']
      ];
      el.innerHTML = `
        <div id="bannerbox"></div>
        <div class="hero">
          ${BW.img('home-hero', 'barAngel Shamayim Universe', 'hero-img')}
          <div class="hero-in">
            <div class="kick">${esc(site.title)}</div>
            <h1 class="gold">barAngel</h1>
            <p class="sub">${esc(site.sub)}</p>
            <p class="tag">${esc(site.tagline)}</p>
            <div class="btns">
              <button class="btn gold" data-go="wonder">${BW.icon('spark', 18)} Chat With Wonder AI</button>
              <button class="btn" data-go="technology">Explore Technology</button>
              <button class="btn" data-go="universe">Enter Universe</button>
            </div>
          </div>
        </div>
        <nav class="home-dash" aria-label="Explore barAngel Learning & Technology">
          <div class="tiles">${tiles.map(t => `<button class="tile" data-go="${t[0]}">${BW.icon(t[1], 24)}<b>${t[2]}</b><small class="mut">${t[3]}</small></button>`).join('')}</div>
        </nav>
        <img class="home-poster" src="assets/brand/shamayim-universe.jpg" alt="barAngel Shamayim Universe" loading="lazy">
        <section class="card" style="margin:14px 0;padding:16px">
          <span class="badge">LEARNING QUICK ACCESS</span>
          <h2 class="gold" style="margin:6px 0">Find a course or video</h2>
          <p class="mut">Go straight to structured lessons, the AI Academy or practical videos organised by engineering subject and workshop skill.</p>
          <div class="btns" style="flex-wrap:wrap">
            <button class="btn gold" data-go="university">All courses</button><button class="btn" data-go="mediahub/courses">Course pathways</button>
            <button class="btn" data-go="university/ArtificialIntelligence">AI & Computing Academy</button>
            <button class="btn" data-go="mediahub">Video library</button>
          </div>
          <div class="chipbar" style="flex-wrap:wrap;overflow:visible;margin-top:10px">
            <button class="chip" data-ba-video-search="mechanical engineering machine design workshop practical lessons">Mechanical engineering videos</button>
            <button class="chip" data-ba-video-search="automotive engine cooling power transmission gearbox repair">Automotive & engines</button>
            <button class="chip" data-ba-video-search="machining lathe milling CNC manufacturing demonstrations">Machining & CNC</button>
            <button class="chip" data-ba-video-search="welding fabrication metalworking workshop demonstrations">Welding & fabrication</button>
            <button class="chip" data-ba-video-search="mechatronics robotics sensors actuators practical projects">Mechatronics & robotics</button>
            <button class="chip" data-ba-video-search="Python programming artificial intelligence machine learning full course">Python & AI videos</button>
            <button class="chip" data-ba-video-search="industrial manufacturing production processes factory demonstrations">Manufacturing</button>
            <button class="chip" data-ba-video-search="thermodynamics fluid mechanics pumps turbines heat transfer lessons">Thermodynamics & fluids</button>
          </div>
        </section>
        <div class="motto">${esc(site.motto)}</div>
        <section class="ba-home-learning"><header><span>LEARN · EXPLORE · BUILD</span><h2>Start with Engineering</h2><p>Move from first principles to practical projects. Study the idea, understand the science, calculate the design, then build and test.</p></header><div class="ba-home-paths"><button class="ba-home-path" data-go="university"><b>01 · STRUCTURED COURSES</b><strong>Learn the foundations</strong><small>Mechanical, electrical, civil, computing, mathematics and wider STEM.</small><span>Explore courses →</span></button><button class="ba-home-path" data-go="technology"><b>02 · ENGINEERING LABORATORY</b><strong>Design and simulate</strong><small>CAD, Python, mechanical systems, fluids, thermal science and electronics.</small><span>Enter engineering centre →</span></button><button class="ba-home-path" data-go="workshops"><b>03 · PRACTICAL PROJECTS</b><strong>Make ideas real</strong><small>Repair, fabrication, machines, prototypes and guided builds.</small><span>Explore workshops →</span></button><button class="ba-home-path" data-go="mediahub"><b>04 · WATCH AND UNDERSTAND</b><strong>See technology in action</strong><small>Practical demonstrations, animated explainers and engineering documentaries.</small><span>Open Media Hub →</span></button></div></section>
        <h2>Latest Engineering & STEM</h2>
        <div id="home-feed"></div>
        <div class="btns"><button class="btn" data-go="feed">Open full feed</button></div>
        <h2>Vision</h2>
        <div class="card vision">
          <p><b>Vision.</b> ${esc(site.vision)}</p>
          <p><b>Mission.</b> ${esc(site.mission)}</p>
          <p><b>Foundation.</b> ${esc(site.foundation)}</p>
          <p><b>Philosophy.</b> ${esc(site.philosophy)}</p>
          <div class="chipbar" style="flex-wrap:wrap;overflow:visible">${(site.process || []).map((p, i) => `<span class="chip">${i + 1}. ${esc(p)}</span>`).join('')}</div>
        </div>
        <footer class="foot">© barAngel Technology · ${esc(site.tagline)}<a id="admindot2" href="admin.html" title="Admin"></a></footer>`;
      const dot = $('#admindot2'); if (dot) { dot.id = 'admindot'; }
      renderPosts($('#home-feed'), feed.filter(p => !String(p.tag || '').toLowerCase().includes('devotional') && p.id !== 'rhapsody-daily').slice(0, 3));
      BW.paintIcons(el);
      backendBanner();
    }
  };

  function backendBanner() {
    const box = $('#bannerbox'); if (!box) return;
    if (!BW.backend()) {
      box.innerHTML = `<div class="banner"><b>Connect the AI engine.</b> The app is ready, but the backend address is not set yet. Paste it below (it looks like <i>https://your-app.onrender.com</i>).
        <div class="row" style="margin-top:8px"><input id="bb-url" placeholder="https://…" inputmode="url"><button class="btn gold sm" id="bb-save">Save</button></div></div>`;
      $('#bb-save').onclick = () => {
        const v = $('#bb-url').value.trim().replace(/\/+$/, '');
        if (!/^https?:\/\//.test(v)) return BW.toast('Start with https://');
        localStorage.setItem('bw_backend', v); BW.toast('Saved'); backendBanner(); BW.views.home.show();
      };
    } else box.innerHTML = '';
  }

  /* ---------- FEED ---------- */
  function rhapsodyDailyPost() {
    return { id: 'rhapsody-daily', type: 'article', tag: 'DAILY DEVOTIONAL', title: 'Rhapsody of Realities — Today’s Reading', text: 'Read the current daily devotional from the official Rhapsody reader. The publisher page includes its own PDF and app download options where available.', source: 'https://read.rhapsodyofrealities.org/' };
  }
  function postHTML(p, i) {
    const yt = p.yt || (p.type === 'video' && p.id);
    const thumb = p.yt ? `https://img.youtube.com/vi/${esc(p.yt)}/hqdefault.jpg` : null;
    const L = liked().includes(p.id);
    const media = p.type === 'article' && !p.slot && !p.image ? '' :
      `<div class="pm">${thumb ? `<img loading="lazy" src="${thumb}" alt="">` : (p.image ? `<img loading="lazy" src="${esc(p.image)}" alt="">` : BW.img(p.slot || 'wonder-ai', p.title))}${p.yt ? `<button class="playbtn" data-yt="${esc(p.yt)}" data-t="${esc(p.title)}" aria-label="Play">${BW.icon('play', 26)}</button>` : ''}</div>`;
    return `<article class="post" data-i="${i}">${media}<div class="pb">
      <span class="badge">${esc(p.tag || p.type || 'post')}</span><h3>${esc(p.title)}</h3><p class="mut">${esc(p.text || '')}</p>
      <div class="pa">
        <button class="btn sm" data-a="like">${L ? '♥ Liked' : '♡ Like'}</button>
        <button class="btn sm" data-a="share">Share</button>
        <button class="btn sm pur" data-a="ask">Open in Wonder AI</button>
        ${p.id === 'rhapsody-daily' ? '<button class="btn sm gold" data-a="read-rhapsody">Read today’s devotional</button>' : ''}
        ${p.type === 'image' || p.prompt ? '<button class="btn sm" data-a="similar">Generate Similar</button>' : ''}
        ${p.yt ? '<button class="btn sm" data-a="video">Generate Video</button>' : (p.prompt ? '<button class="btn sm" data-a="video">Generate Video</button>' : '')}
      </div></div></article>`;
  }
  function renderPosts(box, posts) {
    box.innerHTML = posts.map(postHTML).join('') || '<p class="mut">Nothing here yet.</p>';
    box._posts = posts; wirePosts(box);
  }
  function wirePosts(box) {
    box.onclick = e => {
      const pb = e.target.closest('.playbtn'); if (pb) return BW.player.play(pb.dataset.yt, pb.dataset.t);
      const b = e.target.closest('[data-a]'); if (!b) return;
      const art = b.closest('.post'), p = box._posts[+art.dataset.i], a = b.dataset.a;
      const prompt = p.prompt || p.title + '. ' + (p.text || '');
      if (a === 'like') {
        const l = liked(), k = l.indexOf(p.id);
        if (k >= 0) l.splice(k, 1); else l.push(p.id);
        localStorage.setItem('bw_liked', JSON.stringify(l)); b.textContent = k >= 0 ? '♡ Like' : '♥ Liked';
      } else if (a === 'share') BW.share(p.title, p.text);
      else if (a === 'ask') BW.ask(`Tell me more about: ${p.title}. ${p.text || ''}`);
      else if (a === 'read-rhapsody') { if (BW.browser) BW.browser.open('https://read.rhapsodyofrealities.org/', 'Rhapsody of Realities — Daily Reading'); else window.open('https://read.rhapsodyofrealities.org/', '_blank', 'noopener'); }
      else if (a === 'similar') { BW.go('studio'); setTimeout(() => BW.studio && BW.studio.open({ tab: 'image', prompt }), 60); }
      else if (a === 'video') { BW.go('studio'); setTimeout(() => BW.studio && BW.studio.open({ tab: 'video', prompt }), 60); }
    };
  }
  BW.views.feed = {
    async show() {
      const el = $('#v-feed');
      if (el._built) return; el._built = 1;
      const all = [rhapsodyDailyPost(), ...(await BW.data('feed', []))];
      el.innerHTML = `<h2 class="gold" style="margin-top:0">Feed</h2><div id="feed-list"></div><div id="feed-end" class="mut" style="text-align:center;padding:20px"></div>`;
      const list = $('#feed-list'); list._posts = all; wirePosts(list);
      let n = 0; const step = 5;
      const more = () => {
        if (n >= all.length) { $('#feed-end').textContent = all.length ? 'You are all caught up.' : 'No posts yet - the owner adds them in Admin.'; return; }
        list.insertAdjacentHTML('beforeend', all.slice(n, n + step).map((p, k) => postHTML(p, n + k)).join('')); n += step;
      };
      more();
      if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => { if (es[0].isIntersecting && n < all.length) more(); else if (n >= all.length) io.disconnect(); }, { rootMargin: '300px' });
        io.observe($('#feed-end'));
      } else while (n < all.length) more();
    }
  };

  function openTechDetails(r) {
    const escList = (items, cls='') => (items || []).map(x => '<li class="'+cls+'">'+esc(x)+'</li>').join('');
    const section = (title, items) => items && items.length ? '<section class="ba-tech-detail-section"><h3>'+title+'</h3><ul class="ba-tech-detail-list">'+escList(items)+'</ul></section>' : '';
    // Use the shared image component so detail views inherit the same catalogue and
    // branded fallback as the Technology cards instead of disappearing on a failed URL.
    const image = BW.img(r.slot || 'tech-ai', r.title, 'ba-tech-detail-image');
    const bots = [
      ['innovation-scout','Innovation & Research Scout','Research the field, frontier developments, evidence and technical opportunities.'],
      ['engineer-tutor','Engineer Tutor','First principles, engineering science, calculations, modelling and design.'],
      ['technologist-tutor','Technologist Tutor','Applied systems, technology selection, integration, testing and optimisation.'],
      ['technician-tutor','Technician Tutor','Components, tools, operation, inspection, troubleshooting and maintenance.'],
      ['resource-scout','Learning & Resource Scout','Courses, books, standards, open papers, demonstrations and project resources.']
    ];
    const prompt = 'Research '+r.title+' for barAngel Technology. Start from first principles, explain the main systems, compare established solutions, identify current research and technical challenges, and propose practical opportunities relevant to African needs. Clearly distinguish established evidence from emerging research and original concepts. Include trustworthy sources and dates.';
    const html = '<div class="ba-tech-detail-view">'+image+
      '<div class="kick">barAngel Technology · Research field</div><h2 class="gold">'+esc(r.title)+'</h2><p class="mut">'+esc(r.text || '')+'</p>'+
      '<div class="chipbar" style="flex-wrap:wrap;overflow:visible">'+(r.points||[]).map(p=>'<span class="chip">'+esc(p)+'</span>').join('')+'</div>'+
      '<section class="ba-tech-detail-section"><h3>Field overview</h3><p>'+esc(r.overview || r.detail || '')+'</p></section>'+
      section('Core systems and technologies',r.systems)+
      section('Research frontiers',r.research)+
      section('Engineering challenges',r.challenges)+
      section('Practical project directions',r.projects)+
      '<section class="ba-tech-detail-section"><h3>Reference image library</h3><p class="mut">Pull real, licensed reference images for this field. Source, artist and license information stay attached to each result.</p><button class="btn gold sm" type="button" data-tech-pull-images>Pull reference images</button><div class="ba-tech-visual-results" data-tech-visual-results aria-live="polite"></div></section>'+
      '<section class="ba-tech-detail-section"><h3>African applications and opportunities</h3><p>'+esc(r.africa || 'Investigate local needs, skills, infrastructure, climate, affordability and maintenance capacity before selecting a solution.')+'</p></section>'+
      section('Suggested learning pathway',r.pathway)+
      '<section class="ba-tech-detail-section"><h3>Explore with barAngel AI</h3><p class="mut">Choose a specialist bot. Each one opens a focused research workspace with this technology field as its context.</p><div class="ba-tech-bot-grid">'+bots.map(([id,name,desc])=>'<button class="ba-tech-bot" data-tech-bot-open="'+id+'"><b>'+name+'</b><small>'+desc+'</small><span>Open bot →</span></button>').join('')+'</div></section>'+
      '<section class="ba-tech-detail-section"><h3>Research openers</h3><div class="btns"><button class="btn gold sm" data-tech-open-action="research">Explore this field</button><button class="btn sm" data-tech-open-action="frontier">Frontier research</button><button class="btn sm" data-tech-open-action="project">Develop an invention</button></div></section>'+
      '</div>';
    const o = BW.sheet(html);
    o.addEventListener('click', async e => {
      const botButton=e.target.closest('[data-tech-bot-open]');
      const actionButton=e.target.closest('[data-tech-open-action]');
      const imageButton=e.target.closest('[data-tech-pull-images]');
      if(imageButton){
        const holder=o.querySelector('[data-tech-visual-results]');
        imageButton.disabled=true;
        imageButton.textContent='Searching licensed references…';
        holder.innerHTML='<p class="mut">Searching Wikimedia Commons for relevant reference images…</p>';
        try{
          const category=encodeURIComponent(r.visual_category||'engineering');
          const data=await BW.api('/api/barangel/visuals?category='+category,{timeout:45000});
          const rows=data.results||[];
          holder.innerHTML=rows.length?'<div class="ba-tech-visual-grid">'+rows.map(item=>
            '<a class="ba-tech-visual-card" href="'+esc(item.url||'#')+'" target="_blank" rel="noopener noreferrer">'+
            '<img src="'+esc(item.thumb||'')+'" alt="'+esc(item.title||'Reference image')+'" loading="lazy" onerror="this.style.display=\'none\'">'+
            '<span><b>'+esc(item.title||'Reference image')+'</b><small>'+esc(item.license||'License not listed')+
            (item.artist?' · '+esc(item.artist):'')+'</small></span></a>'
          ).join('')+'</div>':'<p class="mut">No reference images were returned for this category. Try a more specific search in Research.</p>';
        }catch(err){
          holder.innerHTML='<p class="mut">Image retrieval could not complete: '+esc(err.message||'backend unavailable')+'. Try again when the backend is online.</p>';
        }finally{
          imageButton.disabled=false;
          imageButton.textContent='Pull reference images';
        }
        return;
      }
      if(!botButton && !actionButton)return;
      const botMap={
        'innovation-scout':['innovation-scout',prompt],
        'engineer-tutor':['engineer-tutor','Teach '+r.title+' from first principles at engineer level. Include governing principles, equations where relevant, worked examples, design decisions, calculations, assumptions and verification.'],
        'technologist-tutor':['technologist-tutor','Teach '+r.title+' at technologist level. Focus on selecting, applying, integrating, commissioning, testing, maintaining and improving real systems.'],
        'technician-tutor':['technician-tutor','Teach '+r.title+' at technician level. Explain components, tools, operating principles, inspection, safe troubleshooting, maintenance and documentation.'],
        'resource-scout':['resource-scout','Find high-quality courses, textbooks, open educational resources, standards, research papers, demonstrations and practical projects for '+r.title+'. Give links and explain relevance.']
      };
      let bot,topic;
      if(botButton){[bot,topic]=botMap[botButton.dataset.techBotOpen]||botMap['innovation-scout'];}
      else {
        const action=actionButton.dataset.techOpenAction;
        if(action==='frontier'){bot='innovation-scout';topic=prompt+' Focus on recent research, prototypes, unresolved technical questions and emerging approaches.';}
        else if(action==='project'){bot='engineer-tutor';topic='Help develop a practical, safe and measurable engineering project in '+r.title+'. Define the problem, user, requirements, constraints, calculations, alternatives, materials, design, validation plan and likely costs.';}
        else {bot='innovation-scout';topic=prompt;}
      }
      o.close();
      if(BW.researchWorkspace && BW.researchWorkspace.openBot) BW.researchWorkspace.openBot(topic,bot,'barAngel Technology');
      else BW.ask(topic,{mode:'research'});
    });
  }


  // Resolve Technology Centre imagery through the owner's private Image Vault first,
  // then the shared online visual-media resolver. Bundled art remains the immediate fallback.
  const TECH_VISUAL_QUERIES = {
    'tech-mechanical': 'power transmission gearbox gears clutch shaft engineering diagram',
    'tech-automotive': 'automotive engine four stroke cycle engine components cooling lubrication',
    'tech-materials': 'welding brazing fabrication metal workshop welding process diagram',
    'tech-energy': 'renewable energy battery generator solar electrical engineering',
    'tech-robotics': 'robotics mechatronics sensors actuators engineering laboratory',
    'tech-electrical': 'electrical engineering motors generators circuits power electronics',
    'tech-water': 'water pump hydraulic fluid engineering systems',
    'tech-agriculture': 'agricultural machinery irrigation mechanisation',
    'tech-construction': 'civil engineering construction structural materials',
    'tech-consumer': 'consumer product design engineering appliances'
  };
  function hydrateTechnologyVisuals(root, rows) {
    const resolver = window.BAUniversityVisualMedia;
    if (!root || !resolver || typeof resolver.findImage !== 'function') return;
    root.querySelectorAll('.ba-tech-card').forEach((card, index) => {
      const record = rows[index], img = card.querySelector('img.ba-tech-image');
      if (!record || !img || img.dataset.baVisualResolved) return;
      const query = TECH_VISUAL_QUERIES[record.slot] || (record.title + ' engineering technology workshop');
      Promise.resolve(resolver.findImage(query)).then(asset => {
        const url = asset && /^https:\/\//i.test(String(asset.url || '')) ? asset.url : '';
        if (!url || !img.isConnected || img.dataset.baVisualResolved) return;
        img.src = url;
        img.dataset.baVisualResolved = '1';
        const body = card.querySelector('.cb');
        if (!body || body.querySelector('.ba-tech-visual-credit')) return;
        const label = [asset.provider || 'Online image', asset.creator || '', asset.license || ''].filter(Boolean).join(' · ');
        const credit = document.createElement(asset.source && /^https:\/\//i.test(String(asset.source)) ? 'a' : 'span');
        credit.className = 'ba-tech-visual-credit';
        credit.textContent = label || 'Visual reference';
        if (credit.tagName === 'A') {
          credit.href = asset.source;
          credit.target = '_blank';
          credit.rel = 'noopener noreferrer';
          credit.setAttribute('aria-label', 'Open image source and licence details');
        }
        body.insertBefore(credit, body.firstChild);
      }).catch(() => {
        // Keep the bundled BW.img fallback when a private or online image is unavailable.
      });
    });
  }

  /* ---------- TECHNOLOGY (12 pillars) ---------- */
  BW.views.technology = {
    async show() {
      const el=$('#v-technology'); if(el._built)return;
      const [loadedRows,atlas,visuals]=await Promise.all([
        BW.data('technology',[]),
        BW.data('barangel_projects',{projects:[]}),
        BW.data('visual_library',{categories:[]})
      ]);
      const rows=(Array.isArray(loadedRows)&&loadedRows.length)?loadedRows:[
        {title:'Mechanical Systems & Machine Design',text:'Mechanisms, structures, shafts, bearings, gears and design methods.',overview:'Study how forces, motion, materials and geometry combine in machines.',points:['Statics','Dynamics','Machine elements','Design'],systems:['Linkages and mechanisms','Shafts, bearings and gears','Fasteners and joints'],pathway:['Engineering mathematics','Engineering drawing','Mechanics of materials','Machine design','CAD modelling']},
        {title:'Engines & Automotive Engineering',text:'Internal-combustion engines, electric drivetrains, cooling, lubrication and diagnostics.',overview:'Understand energy conversion, engine subsystems and vehicle power flow.',points:['Engine cycles','Cooling','Lubrication','Power transmission'],systems:['Petrol and diesel engines','Electric motors and drivetrains','Cooling and lubrication','Transmission and final drive'],pathway:['Thermodynamics','Fluid mechanics','Engine components','Power transmission','Diagnostics']},
        {title:'Thermodynamics & Heat Transfer',text:'Energy, work, heat, cycles, conduction, convection and radiation.',overview:'Build foundations for engines, refrigeration, power plants and thermal systems.',points:['First law','Second law','Heat engines','Heat exchangers'],systems:['Energy balances','Power and refrigeration cycles','Heat exchangers'],pathway:['Basic physics','First law','Second law','Heat transfer','Thermal analysis']},
        {title:'Fluid Mechanics & Hydraulic Systems',text:'Pressure, flow, continuity, Bernoulli principles, pumps and turbines.',overview:'Connect fluid properties and conservation laws to real systems.',points:['Pressure','Flow','Pumps','Hydraulics'],systems:['Pipe flow','Pumps and turbines','Hydraulic actuators','Water distribution'],pathway:['Fluid properties','Hydrostatics','Continuity','Bernoulli equation','Pipe losses']},
        {title:'CAD, CAD/CAM & Digital Manufacturing',text:'2D drawings, parametric 3D models, assemblies, CAM and CNC foundations.',overview:'Move from a design brief to a dimensioned drawing, editable model and manufacturable part.',points:['FreeCAD','OpenSCAD','CAD drawings','CAM'],systems:['Sketches and constraints','Parametric features','Assemblies and drawings'],pathway:['Engineering drawing','Sketch constraints','3D features','Assemblies','CAM fundamentals']},
        {title:'Materials, Welding & Fabrication',text:'Material properties, joining processes, workshop practice and quality inspection.',overview:'Select materials and processes based on function, cost, performance and safe practice.',points:['Metals','Welding','Machining','Quality'],systems:['Ferrous and non-ferrous materials','Welding process families','Machining operations','Inspection'],pathway:['Material properties','Workshop measurement','Joining processes','Machining','Inspection']},
        {title:'Electrical, Electronics & Power',text:'Circuits, motors, generators, power electronics, batteries and renewable energy.',overview:'Learn how electrical energy is generated, converted, stored and controlled.',points:['Circuits','Motors','Generators','Batteries'],systems:['DC and AC circuits','Electric machines','Power converters','Energy storage'],pathway:['Electrical quantities','Circuit laws','Electromagnetism','Motors and generators','Power electronics']},
        {title:'Robotics, Control & Mechatronics',text:'Sensors, actuators, feedback, embedded systems and robotic mechanisms.',overview:'Integrate mechanical, electrical and computational subsystems into useful machines.',points:['Sensors','Control','Actuators','Robotics'],systems:['Sensors and signal conditioning','Motors and actuators','Feedback control','Robot kinematics'],pathway:['Mechanics','Electronics','Programming','Sensors','Control systems']},
        {title:'Python, AI & Computing',text:'Programming, data, machine learning, computer vision and AI systems.',overview:'Use computational thinking to automate calculations and analyse data.',points:['Python','Data','Machine learning','Computer vision'],systems:['Programming fundamentals','Data processing','Machine learning workflows'],pathway:['Python basics','Functions and classes','Data structures','Numerical computing','Machine learning']},
        {title:'Energy, Water & African Innovation',text:'Renewable power, storage, water systems, agriculture and locally maintainable technology.',overview:'Develop evidence-led solutions around real needs, affordability, skills and maintainability.',points:['Solar','Storage','Water','Agriculture'],systems:['Solar and hybrid power','Battery systems','Pumps and water treatment','Agricultural machinery'],pathway:['Energy fundamentals','Solar systems','Storage','Water technology','Agricultural mechanisation']}
      ];
      const projects=atlas.projects||[];
      const visualCategories=visuals.categories||[];
      el.innerHTML = '<header class="ba-tech-page-head"><span class="kick">BARANGEL · ENGINEERING & TECHNOLOGY</span><h1 class="gold">Technology & Innovation Centre</h1><p class="mut">Explore each field through visual guides, core systems, research frontiers, practical projects and specialist learning assistants.</p><nav class="ba-tech-launch" aria-label="Technology destinations"><button type="button" data-go="workshops"><span data-i="wrench" data-s="16"></span> Practical workshops</button><button type="button" data-go="university"><span data-i="cap" data-s="16"></span> Structured courses</button><button type="button" data-go="mediahub"><span data-i="film" data-s="16"></span> Videos & documentaries</button><button type="button" data-go="library"><span data-i="book" data-s="16"></span> Research library</button><button type="button" data-go="agents"><span data-i="robot" data-s="16"></span> AI research agents</button></nav></header>' + rows.map((r,i)=>
        '<article class="chan ba-tech-card" data-i="'+i+'">' + (r.slot ? '<button class="ba-tech-media" type="button" data-tech-open="'+i+'" aria-label="Open '+esc(r.title)+' research">'+BW.img(r.slot,r.title,'ba-tech-image')+'<span>Explore field · Open visual guide</span></button>' : '<div class="ba-tech-media ba-tech-media-empty"><span>Visual guide is being prepared</span></div>') + '<div class="cb"><h3>'+esc(r.title)+'</h3><p class="mut">'+esc(r.text)+'</p><div class="more">'+(r.detail?'<p class="mut ba-tech-detail">'+esc(r.detail)+'</p>':'')+'<div class="chipbar" style="flex-wrap:wrap;overflow:visible">'+(r.points||[]).map(p=>'<span class="chip">'+esc(p)+'</span>').join('')+'</div><div class="btns"><button class="btn sm pur" data-tech-bot="innovation-scout"><span data-i="spark" data-s="15"></span> Explore with barAngel AI</button><button class="btn sm" data-tech-bot="engineer-tutor"><span data-i="settings" data-s="15"></span> Engineer</button><button class="btn sm" data-tech-bot="technologist-tutor"><span data-i="cpu" data-s="15"></span> Technologist</button><button class="btn sm" data-tech-bot="technician-tutor"><span data-i="wrench" data-s="15"></span> Technician</button><button class="btn sm" data-tech-bot="resource-scout"><span data-i="image" data-s="15"></span> Images & resources</button></div></div></div></article>').join('')+
      '<section class="ba-project-atlas"><h2 class="gold">barAngel Project Atlas</h2><p class="mut">Canonical projects and research directions from the barAngel archive. Status labels distinguish vision, concepts, research and implemented software.</p><div class="ba-project-grid">'+projects.map((p,i)=>
        '<article class="chan ba-project-card" data-project-index="'+i+'"><div class="cb"><div class="chipbar"><span class="chip">'+esc(p.status||'PROJECT')+'</span><span class="chip">'+esc(p.id||'')+'</span></div><h3>'+esc(p.title||'Project')+'</h3><p class="mut">'+esc(p.summary||'')+'</p><div class="btns"><button class="btn sm pur" data-project-action="ask">Continue project</button><button class="btn sm" data-project-action="visual">Create concept visual</button></div></div></article>'
      ).join('')+'</div></section>';
      BW.paintIcons(el);
      el._built=1;
      // Delay one tick so the later-loaded Library and visual resolver modules are ready.
      setTimeout(() => hydrateTechnologyVisuals(el, rows), 1200);
      el.onclick=e=>{
        const projectAction=e.target.closest('[data-project-action]');
        if(projectAction){
          const card=projectAction.closest('[data-project-index]');
          const p=projects[+(card&&card.dataset.projectIndex)];
          if(!p)return;
          if(projectAction.dataset.projectAction==='visual'){
            const categoryMap={ai:'robotics',education:'university',mechanical:'engineering'};
            const category=categoryMap[p.category]||p.category||'engineering';
            const ref=visualCategories.find(v=>v.id===category);
            const visualPrompt=(ref&&ref.generation_prompt)||'Create an original, photorealistic African-rooted engineering concept visual.';
            BW.go('studio');
            setTimeout(()=>BW.studio&&BW.studio.open({tab:'image',prompt:visualPrompt+' Project: '+p.title+'. Context: '+p.summary+'. Keep unvalidated systems clearly in concept-art territory.'}),60);
          }else{
            const topic='Continue the canonical barAngel project '+p.id+': '+p.title+'. Status: '+p.status+'. Summary: '+p.summary+'. Workstreams: '+(p.workstreams||[]).join('; ')+'. Next evidence and tasks: '+(p.next_evidence||[]).join('; ')+'. Preserve its existing direction, distinguish concepts from validated results, and propose the next practical step.';
            BW.ask(topic,{mode:'research'});
          }
          return;
        }
        const c=e.target.closest('.ba-tech-card');if(!c)return;
        const r=rows[+c.dataset.i],img=e.target.closest('[data-tech-open]');if(img){openTechDetails(r);return;}
        const b=e.target.closest('[data-tech-bot]');if(!b){c.classList.toggle('open');return;}
        const topic=r.title+'. '+r.text+' Key topics: '+(r.points||[]).join(', ')+'. Connect this subject to barAngel Technology, practical African innovation, research, design and testing. Include image references and educational resources.';
        if(BW.researchWorkspace&&BW.researchWorkspace.openBot)BW.researchWorkspace.openBot(topic,b.dataset.techBot,'barAngel Technology');else BW.ask('Research this barAngel Technology subject: '+topic,{mode:'engineer'});
      };
      el.onkeydown=e=>{const img=e.target.closest('[data-tech-open]');if(img&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const card=img.closest('.ba-tech-card');if(card)openTechDetails(rows[+card.dataset.i]);}};
    }
  };

  /* ---------- UNIVERSE ---------- */
  BW.views.universe = {
    async show() {
      const el = $('#v-universe'); if (el._built) return; el._built = 1;
      let rows = await BW.data('universe', []);
      if(!Array.isArray(rows)||!rows.length) rows=[
        {title:'SHAMAYIM Mobility & SHAMAYIM R1',text:'A research and concept stream for future mobility, hybrid energy, vehicle systems and responsible prototyping.',prompt:'Develop a clearly labelled concept study for SHAMAYIM R1. Separate established engineering from speculative ideas.'},
        {title:'barAngel Energy Systems',text:'Generation, conversion, storage, microgrids, batteries and resilient energy access.',prompt:'Build a first-principles learning and research pathway for hybrid energy systems.'},
        {title:'African Advanced Manufacturing',text:'Fabrication, machining, automation, materials, tooling and locally maintainable production.',prompt:'Research practical advanced manufacturing opportunities for African workshops and small industries.'},
        {title:'Water & Environmental Technology',text:'Pumping, treatment, harvesting, monitoring and responsible water infrastructure.',prompt:'Explain water engineering systems and identify practical project opportunities.'},
        {title:'Robotics & Intelligent Machines',text:'Mechatronics, sensors, actuators, control systems, machine vision and automation.',prompt:'Create a staged robotics learning path from mechanics and electronics to control.'},
        {title:'barAngel Virtual University',text:'A connected learning world for engineering, AI, invention, research and practical skills.',prompt:'Design an integrated barAngel University learning journey across engineering and AI.'},
        {title:'African Future Systems & Design',text:'African-rooted future design grounded in real engineering, usefulness and human benefit.',prompt:'Develop an African-rooted technology concept with engineering constraints and validation stages.'}
      ];
      el.innerHTML = '<h2 class="gold" style="margin-top:0">barAngel Universe</h2><p class="mut">A connected world of learning, engineering research, creative concepts and practical development. Open a field to study it, explore references or develop a project.</p><div class="ba-universe-launch"><button type="button" data-go="university">Virtual University</button><button type="button" data-go="workshops">Workshops & Labs</button><button type="button" data-go="technology">Engineering Fields</button><button type="button" data-go="agents">AI Council</button><button type="button" data-go="worlds">Story Worlds</button></div><div class="grid">' + rows.map((r, i) => '<div class="ucard" data-i="'+i+'">'+(r.slot?BW.img(r.slot,r.title):'<div class="ba-universe-art">✦ BARANGEL · '+esc(r.title)+'</div>')+'<div class="ui"><h3>'+esc(r.title)+'</h3><small class="mut">'+esc(r.text)+'</small><div class="btns" style="margin-top:8px"><button class="btn sm" data-a="img">Generate Image</button><button class="btn sm" data-a="vid">Generate Video</button><button class="btn sm pur" data-a="ask">Ask Wonder</button></div></div></div>').join('') + '</div>';
      el.onclick = e => {
        const go=e.target.closest('[data-go]');if(go){BW.go(go.dataset.go);return;}
        const a = e.target.closest('[data-a]'), c = e.target.closest('.ucard'); if (!a || !c) return;
        const r = rows[+c.dataset.i];
        if (a.dataset.a === 'ask') BW.ask((r.prompt||'Explore the story and engineering ideas behind '+r.title)+' Context: '+r.text+' Clearly distinguish established engineering from creative concepts.', { mode: 'creative' });
        else { BW.go('studio'); setTimeout(() => BW.studio && BW.studio.open({ tab: a.dataset.a === 'img' ? 'image' : 'video', prompt: r.prompt || r.title }), 60); }
      };
    }
  };

  /* ---------- KINGDOM ---------- */
  BW.views.kingdom = {
    async show() {
      const el = $('#v-kingdom'); if (el._built) return; el._built = 1;
      let rows = await BW.data('kingdom', []);
      if (!Array.isArray(rows) || !rows.length) rows = [
        {title:'barAngel University & Research Institute',icon:'cap',text:'Engineering education, open research, practical learning and invention.'},
        {title:'African Engineering & Manufacturing Works',icon:'gear',text:'Design, fabrication, maintenance, quality and locally maintainable production.'},
        {title:'Energy & Storage Systems',icon:'bolt',text:'Solar, wind, micro-hydro, storage, power electronics and resilient microgrids.'},
        {title:'Mobility & Automotive Technology',icon:'tower',text:'Vehicle systems, engines, electric mobility, diagnostics and transport research.'},
        {title:'Agriculture & Food Technology',icon:'leaf',text:'Mechanisation, irrigation, processing, storage and productive agricultural systems.'},
        {title:'Water & Environmental Systems',icon:'globe',text:'Water access, pumping, treatment, monitoring and responsible infrastructure.'},
        {title:'AI, Robotics & Digital Systems',icon:'robot',text:'Software, embedded systems, automation, robotics and digital engineering.'},
        {title:'Materials & Advanced Manufacturing Centre',icon:'gear',text:'Materials research, machining, additive manufacturing and product development.'},
        {title:'SHAMAYIM Knowledge & Creative Universe',icon:'spark',text:'Bible study, African knowledge, philosophy, storytelling and creative research.'},
        {title:'Community Innovation & Enterprise',icon:'users',text:'Practical projects, skills development, entrepreneurship and service to communities.'}
      ];
      el.innerHTML = `<h2 class="gold" style="margin-top:0">barAngel Kingdom</h2><p class="mut" style="margin-bottom:12px">The institutions and industries this vision builds toward. These are long-term vision pillars, not claims that the institutions already exist.</p><div class="grid">` +
        rows.map((r, i) => `<button class="tile" data-i="${i}">${BW.icon(r.icon || 'spark', 26)}<b>${esc(r.title)}</b><small class="mut">${esc(r.text || 'Explore the vision and plan practical first steps.')}</small></button>`).join('') + '</div>';
      el.onclick = e => { const t = e.target.closest('.tile'); if (t) BW.ask(`Help me think through building: "${rows[+t.dataset.i].title}". Give a vision, first three practical steps, and what to study.`, { mode: 'engineer' }); };
    }
  };

  /* ---------- MORE menu + native PWA installation ---------- */
  let installEvt = null;
  let appInstalled = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true || localStorage.getItem('ba_pwa_installed') === '1';
  let installButton = null;
  window.addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    installEvt = e;
    if (installButton && installButton.isConnected) {
      installButton.disabled = false;
      installButton.innerHTML = BW.icon('download',22) + '<b>Install Wonder AI</b>';
    }
  });
  window.addEventListener('appinstalled', () => {
    appInstalled = true; installEvt = null;
    if (installButton && installButton.isConnected) {
      installButton.disabled = true;
      installButton.innerHTML = BW.icon('check',22) + '<b>App installed</b>';
    }
    BW.toast('Wonder AI installed successfully');
  });

  function openDesktopInstallers() {
    const releases='https://github.com/wandabarangel-max/barangel-wonder/releases/latest';
    const archive='https://github.com/wandabarangel-max/barangel-wonder/archive/refs/heads/main.zip';
    BW.sheet('<h3 class="gold">Download barAngel Wonder AI</h3><p>Get the complete current project, including the website frontend, app assets, configuration templates and backend source:</p><div class="btns"><a class="btn gold" href="'+archive+'" target="_blank" rel="noopener">Download complete project (.zip)</a><a class="btn" href="'+releases+'" target="_blank" rel="noopener">Check desktop installers</a></div><p class="mut">The ZIP is the complete GitHub source snapshot. Prebuilt Windows or Linux installers are available only when published on the Releases page. For automatic updates, use the installed web app: it checks for new site versions and refreshes the app shell when an update activates. AI and cloud services still require internet access.</p>',{full:true});
  }

  function installFallback() {
    const ua=navigator.userAgent||'', android=/Android/i.test(ua), ios=/iPhone|iPad|iPod/i.test(ua);
    if (!android && !ios) {
      openDesktopInstallers();
      return;
    }
    const steps=android
      ? '<ol><li>Open this site directly in Chrome (not inside another app).</li><li>Tap the browser menu.</li><li>Choose <b>Install app</b> or <b>Add to Home screen</b>, then confirm.</li></ol>'
      : '<ol><li>Open this site in Safari.</li><li>Tap Share.</li><li>Choose <b>Add to Home Screen</b>, then tap Add.</li></ol>';
    const archive='https://github.com/wandabarangel-max/barangel-wonder/archive/refs/heads/main.zip';
    BW.sheet('<h3 class="gold">Add Wonder AI to your device</h3><p>On mobile, the operating system only allows the browser to create the installed app shortcut after you confirm.</p>'+steps+'<p class="mut">The installed app uses the complete live website and receives site updates automatically when a new service-worker version is published. AI and cloud services require internet access.</p><a class="btn gold" href="'+archive+'" target="_blank" rel="noopener">Download complete project (.zip)</a>',{full:true});
  }

  // Navigation is owned by barangel-royal-navigation.js. Do not create a second More sheet.

  /* ---------- boot ---------- */
  BW.boot = async function () {
    BW.paintIcons();
    // Load image metadata in the background. Rendering the first route must not
    // wait for a remote catalogue or a sleeping backend.
    BW.data('images', {}).then(images => {
      BW.images = Object.assign({}, BW.images || {}, images || {});
    }).catch(() => {});
    // Main navigation click routing is handled once by the royal navigation controller.
    $('#topsearch').addEventListener('submit', e => {
      e.preventDefault(); const q = $('#tsq').value.trim(); if (!q) return;
      BW.go('explore'); setTimeout(() => BW.explore && BW.explore.search(q), 60);
    });
    // owner shortcut: tap the logo 5 times quickly to open Admin
    let taps = 0, tt; $('#logo').addEventListener('click', () => { taps++; clearTimeout(tt); tt = setTimeout(() => taps = 0, 1500); if (taps >= 5) location.href = 'admin.html'; });
    // small admin dot in the top bar (as in the design brief)
    const d = document.createElement('a'); d.href = 'admin.html'; d.title = 'Admin'; d.setAttribute('aria-label', 'Admin');
    d.style.cssText = 'width:9px;height:9px;border-radius:50%;background:#c9a227;opacity:.55;flex:none'; $('#topbar').appendChild(d);
    if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !window.__BA_NATIVE_APP__) {
      let hadController = !!navigator.serviceWorker.controller, refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (hadController && !refreshing) { refreshing = true; location.reload(); }
        hadController = true;
      });
      navigator.serviceWorker.register('service-worker.js', { updateViaCache: 'none' }).then(reg => {
        reg.update().catch(() => {});
        document.addEventListener('visibilitychange', () => {
          if (document.visibilityState === 'visible') reg.update().catch(() => {});
        });
      }).catch(() => {});
    }
    BW.route();
  };
})();
