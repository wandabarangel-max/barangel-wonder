/* barAngel Virtual University - multidisciplinary tracks, AI faculty, guided lessons and SM-2 flashcards */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  // Legacy title alias retained for older course links: Python programming for AI and automation.
  const TRACKS = {
    Engineer: ['Mathematics for engineers', 'Physics and mechanics', 'Engineering drawing and CAD', 'Materials science', 'Strength of materials', 'Fluid mechanics', 'Thermodynamics', 'Heat transfer', 'Machine design', 'Manufacturing processes', 'Electrical circuits', 'Electronics and power', 'Control systems', 'Robotics and mechatronics', 'Automotive systems', 'Energy systems and batteries', 'Renewable energy engineering', 'Water and environmental engineering', 'Engineering project management', 'Research methods and innovation', 'Engineering mechanics and machine theory', 'Machine elements: shafts, bearings, gears and couplings', 'Mechanical design and failure analysis', 'Vibration, balancing and condition monitoring', 'Heat engines, turbines and compressors', 'Pumps, fans and fluid machinery', 'CAD, CAE, FEM and design validation', 'Manufacturing systems and design for manufacture', 'Vehicle dynamics and powertrain engineering', 'Generator and electric machine design'],
    Technologist: ['Workshop safety and measurement', 'Welding and fabrication', 'Machining and CNC', 'Hydraulics and pneumatics', 'Engine systems', 'Diagnostics and testing', 'Computing fundamentals', 'Python programming', 'Artificial intelligence basics', 'Data and spreadsheets', 'Applied mechanical design and CAD assemblies', 'Manufacturing process planning and quality control', 'Metrology, tolerances and precision inspection', 'Industrial hydraulics and pneumatics', 'Automotive service technology and diagnostics', 'Generator, motor and pump testing', 'CNC process planning and CAM', 'Workshop leadership and production optimisation'],
    Technician: ['Basic tools and fasteners', 'Vehicle maintenance', 'Electrical wiring basics', 'Cooling and lubrication', 'Brakes and suspension', 'Fuel and ignition systems', 'Solar system installation', 'Financial literacy for small business', 'Online income and digital skills', 'Entrepreneurship and barAngel Technology', 'Mechanical installation and commissioning', 'Bearing, seal and lubrication maintenance', 'Shaft alignment and machine balancing', 'Pump, compressor and engine servicing', 'Welding inspection and fabrication repair', 'Automotive electrical fault finding', 'Hydraulic and pneumatic troubleshooting', 'Workshop measurement and technical reporting'],
    Civil: ['Engineering surveying and geomatics', 'Construction materials and testing', 'Structural analysis fundamentals', 'Reinforced concrete design principles', 'Steel structures fundamentals', 'Geotechnical engineering and soil mechanics', 'Highway and transportation engineering', 'Water supply and sanitation engineering', 'Hydrology and drainage', 'Construction planning and site management', 'Building services and sustainability', 'GIS and infrastructure mapping'],
    Electrical: ['Circuit theory and network analysis', 'Electrical machines and transformers', 'Power generation and distribution', 'Power electronics and converters', 'Electrical measurements and instrumentation', 'Electrical installation design', 'Protection systems and switchgear', 'Renewable power systems', 'Electric drives and motor control', 'Embedded systems fundamentals', 'Digital electronics and logic design', 'Electrical safety and standards'],
    Chemical: ['Chemical process principles', 'Material and energy balances', 'Fluid flow in process systems', 'Heat and mass transfer', 'Reaction engineering fundamentals', 'Separation processes', 'Process control and instrumentation', 'Industrial chemistry and materials', 'Process safety and environmental management', 'Biochemical engineering introduction'],
    Computer: ['Computer systems and architecture', 'Programming with Python', 'Algorithms and data structures', 'Web development fundamentals', 'Databases and SQL', 'Computer networks and internet systems', 'Operating systems and Linux', 'Cybersecurity fundamentals', 'Software engineering and testing', 'Cloud computing concepts', 'Artificial intelligence and machine learning', 'Data science and visualisation', 'Computer vision and image processing', 'Internet of Things and edge computing'],
    Programming: ['Programming Foundations and Computational Thinking', 'Python for AI and Automation', 'C and C++ Systems Programming', 'Rust Systems Programming', 'JavaScript and Web Engineering', 'Kotlin and Android Development', 'Databases, APIs and Backend Engineering', 'Linux, Git and Open-Source Development'],
    ArtificialIntelligence: ['Artificial intelligence foundations and intelligent systems', 'AI from Scratch: Foundations of Artificial Intelligence', 'Python for AI and Automation', 'Data handling, NumPy and visualisation', 'Mathematics for machine learning', 'Mathematics for Artificial Intelligence', 'Classical machine learning and model selection', 'Machine Learning and Deep Learning', 'Neural networks and deep learning', 'Computer vision and image understanding', 'Computer Vision and Multimodal AI', 'Natural language processing and language models', 'Large language models, retrieval and fine-tuning', 'Large Language Models and Generative AI', 'AI Engineering and Deployment', 'AI agents, tools and multi-step workflows', 'AI Agents and Multi-Agent Systems', 'Model evaluation, reliability, safety and bias', 'Deploying efficient AI on cloud and low-resource devices', 'AI for robotics, manufacturing and African problem-solving', 'Independent AI research, experiments and reproducibility'],
    Mechatronics: ['Sensors and transducers', 'Actuators and electric drives', 'Microcontrollers and embedded C', 'PLC programming and automation', 'Feedback and control systems', 'Robotics kinematics fundamentals', 'Robot perception and machine vision', 'Industrial automation systems', 'Digital twins and simulation', 'System integration and prototyping'],
    Science: ['General physics and measurement', 'Classical mechanics', 'Electricity and magnetism', 'Waves, optics and modern physics', 'General chemistry and atomic structure', 'Organic chemistry fundamentals', 'Inorganic chemistry and materials', 'Biology and cell systems', 'Human physiology and biomedical science', 'Earth science and geology', 'Climate and environmental science', 'Scientific method and laboratory practice'],
    Mathematics: ['Algebra and functions', 'Trigonometry and geometry', 'Calculus I: limits and differentiation', 'Calculus II: integration', 'Differential equations', 'Linear algebra and matrices', 'Probability and statistics', 'Numerical methods and computation', 'Discrete mathematics and logic', 'Operations research and optimisation'],
    Agriculture: ['Soil science and fertility', 'Crop science and plant systems', 'Agricultural machinery and mechanisation', 'Irrigation and water management', 'Post-harvest engineering and storage', 'Food processing fundamentals', 'Precision agriculture and sensors', 'Agricultural renewable energy', 'Farm structures and environmental control', 'Agri-business and value addition'],
    BuiltEnvironment: ['Architecture and building science', 'Building information modelling (BIM)', 'Urban planning and infrastructure', 'Quantity surveying fundamentals', 'Building services engineering', 'Sustainable construction and materials', 'Landscape and environmental design'],
    AI: ['AI from Scratch: Foundations of Artificial Intelligence', 'Python for AI and Automation', 'Mathematics for Artificial Intelligence', 'Machine Learning and Deep Learning', 'Large Language Models and Generative AI', 'AI Engineering and Deployment', 'Computer Vision and Multimodal AI', 'AI Agents and Multi-Agent Systems', 'Responsible AI, Evaluation and Safety'],
    Programming: ['Programming Foundations and Computational Thinking', 'Python Programming: Beginner to Advanced', 'C and C++ Systems Programming', 'Rust Systems Programming', 'JavaScript and Web Engineering', 'Kotlin and Android Development', 'Databases, APIs and Backend Engineering', 'Linux, Git and Open-Source Development'],
    Research: ['Engineering research methods', 'Technical writing and documentation', 'Experimental design and uncertainty', 'Data analysis with Python', 'Project planning and budgeting', 'Intellectual property and responsible innovation', 'Entrepreneurship and product development'],
    Industrial: ['Industrial maintenance engineering', 'Bearings, seals and lubrication systems', 'Pumps, compressors and fluid machinery', 'Industrial drives and motor systems', 'Condition monitoring and vibration analysis', 'Preventive and predictive maintenance', 'Production systems and lean manufacturing', 'Quality control and metrology', 'CNC machining and toolpath planning', 'Industrial safety and risk assessment', 'Plant utilities and compressed air', 'Reliability engineering and failure analysis'],
    Energy: ['Electrical power generation fundamentals', 'Solar photovoltaic system design', 'Battery chemistry and energy storage', 'Inverters, converters and power electronics', 'Microgrids and distributed energy', 'Hydropower and water turbines', 'Wind energy systems', 'Thermal energy recovery and cogeneration', 'Hydrogen systems and fuel cells', 'Energy efficiency and auditing', 'Grid integration and protection', 'Energy project design and commissioning'],
    Craft: ['Carpentry, joinery and timber structures', 'Traditional and modern metalworking', 'Blacksmithing and forge practice', 'Masonry, stonework and building craft', 'Welding joints and fabrication practice', 'Leatherwork and product construction', 'Textile craft and machine sewing', 'Ceramics, kilns and material forming', 'Tool making, sharpening and repair', 'Furniture design and workshop production', 'Small-scale foundry and casting', 'Craft enterprise and product finishing', 'Precision fitting and hand scraping', 'Machine-shop craft: turning, milling and grinding', 'Sheet-metal development and forming', 'Pattern making, moulding and metal casting', 'Forge work, blacksmithing and heat treatment', 'Welding procedure and distortion control', 'Woodworking joints, fixtures and machine guards', 'Toolmaking, sharpening and repair', 'Prototype construction and product restoration'],
    AfricanTechnology: ['African indigenous engineering and invention', 'Traditional water harvesting and irrigation', 'Local materials and sustainable construction', 'Agricultural tools and mechanisation', 'Food preservation and processing technologies', 'African metalworking and manufacturing heritage', 'Appropriate technology for rural communities', 'Community energy and micro-enterprise systems', 'Repair culture and local manufacturing', 'African transport and mobility history'],
    BibleStudies: ['Biblical worldview and the study of creation', 'Ancient construction materials and methods', 'Tabernacle design, dimensions and craftsmanship', 'Temple architecture and historical context', 'Biblical agriculture, water and land stewardship', 'Ships, navigation and ancient maritime craft', 'Metallurgy, textiles and artisan skills in Scripture', 'Bible geography, archaeology and historical interpretation', 'Wisdom, stewardship and ethical invention', 'Faith, observation and responsible technical inquiry'],
    Nations: ['World geography and regional systems', 'African nations: history, cultures and state formation', 'Country case studies: economy, infrastructure and energy', 'Global trade, transport and supply chains', 'Natural resources and industrial development', 'Urban planning and public infrastructure', 'Water, sanitation and public health systems', 'Development economics and poverty reduction', 'Comparative civilizations and historical knowledge', 'National innovation systems and technology policy']
  };
  const FACULTY = [['Dr. Ada', 'Mathematics and physics', 'study'], ['Prof. Kasozi', 'Mechanical and thermodynamics', 'engineer'], ['Eng. Nakato', 'Automotive and electrical', 'engineer'], ['Mx. Tesla Lab', 'Energy and frontier ideas (labelled)', 'research'], ['Coach Mbale', 'Workshop and practical skills', 'study'], ['Sister Grace', 'Ethics, faith and wisdom', 'faith']];
  const KEY = 'bw_uni';
  let P; try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { P = {}; }
  // Older builds marked a lesson complete as soon as its chat opened. Preserve those
  // records as started, but do not continue reporting them as completed.
  if (P.done && Object.keys(P.done).length) {
    P.started = Object.assign({}, P.done, P.started || {});
    delete P.done;
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (_) {}
  }
  const save = () => localStorage.setItem(KEY, JSON.stringify(P));
  const modules = () => Object.entries(TRACKS).flatMap(([t, arr]) => arr.map((title, i) => ({ id: t + (i + 1), track: t, title })));
  const ALL = modules();

  /* ---------- SM-2 flashcards ---------- */
  function sm2(card, q) {
    let { ef = 2.5, n = 0, ival = 0 } = card;
    if (q < 3) { n = 0; ival = 1; } else { n++; ival = n === 1 ? 1 : n === 2 ? 6 : Math.round(ival * ef); }
    ef = Math.max(1.3, ef + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));
    return { ef, n, ival, due: Date.now() + ival * 864e5 };
  }
  async function cards() { return (await BW.db.all('flash')).sort((a, b) => a.due - b.due); }
  async function makeCards(moduleTitle) {
    const txt = await BW.gen.text(`Make 8 flashcards for the university module "${moduleTitle}". Return JSON array: [{"front":"question","back":"short accepted answer"}]. Use accepted, syllabus-standard facts.`, { mode: 'study', max: 1400 });
    const arr = BW.parseJSON(txt);
    for (const c of arr.slice(0, 10)) await BW.db.put('flash', { id: BW.uid(), module: moduleTitle, front: c.front, back: c.back, ef: 2.5, n: 0, ival: 0, due: Date.now() });
    return arr.length;
  }

  function hydrateCourseImages(root, track) {
    const media = window.BAUniversityVisualMedia;
    if (!media || typeof media.findImage !== 'function' || !root) return;
    const cards = Array.from(root.querySelectorAll('.ba-lesson-card')).filter(card => !card.dataset.visualImageChecked);
    const load = card => {
      if (card.dataset.visualImageChecked) return;
      card.dataset.visualImageChecked = '1';
      const title = card.querySelector('.mi b')?.textContent?.replace(/^\\d+\\.\\s*/, '').trim() || 'Engineering course';
      const image = card.querySelector('.ba-lesson-image');
      if (!image) return;
      Promise.resolve(media.findImage(title + ' ' + track + ' practical engineering course')).then(result => {
        if (!result || !result.url || !image.isConnected) return;
        let url = '';
        try { const parsed = new URL(result.url); if (parsed.protocol === 'https:') url = parsed.href; } catch (_) {}
        if (!url) return;
        image.style.backgroundImage = 'linear-gradient(0deg,rgba(5,7,12,.48),transparent 70%),url("' + url.replace(/"/g, '%22') + '")';
        image.setAttribute('aria-label', title + ' course image');
        if (result.source && !image.querySelector('.ba-image-credit')) {
          let source = '';
          try { const parsed = new URL(result.source); if (parsed.protocol === 'https:') source = parsed.href; } catch (_) {}
          if (source) {
            const credit = document.createElement('a');
            credit.className = 'ba-image-credit';
            credit.href = source;
            credit.target = '_blank';
            credit.rel = 'noopener noreferrer';
            credit.textContent = [result.creator || result.provider || 'Image source', result.license || 'Check licence'].filter(Boolean).join(' · ');
            credit.title = 'Open original image source and verify its reuse licence';
            image.appendChild(credit);
          }
        }
      }).catch(() => {});
    };
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) { observer.unobserve(entry.target); load(entry.target); }
      }), { rootMargin: '220px' });
      cards.forEach(card => observer.observe(card));
    } else cards.slice(0, 6).forEach(load);
  }

  function home(sub) {
    const root = $('#v-university');
    const started = P.started || {};
    const startedN = Object.keys(started).length;
    root.innerHTML = `<h2 class="gold" style="margin-top:0">barAngel Virtual University</h2>
      <div class="banner">Lessons run in Wonder AI's study mode: one concept, one example, one task, then three quiz questions. Accepted knowledge first; frontier ideas are labelled.</div>
      <div class="kv card" style="margin-bottom:12px"><span>Lessons started</span><b>${startedN} / ${ALL.length}</b><span>Flashcards due today</span><b id="u-due">…</b></div>
      <section class="card" style="margin:12px 0"><span class="badge">THREE-TIER ENGINEERING AI FACULTY</span><h3 class="gold">Choose your engineering study level</h3><p class="mut">The same subject can be studied at three levels, each with a different depth and practical outcome.</p><div class="grid">
        <article class="card"><h3>Engineer AI</h3><p class="mut">Theory, mathematics, modelling, design, simulation and validation.</p><button class="btn sm gold" data-tier-bot="Engineer">Open Engineer tutor</button></article>
        <article class="card"><h3>Technologist AI</h3><p class="mut">Applied design, integration, production, diagnostics, testing and optimisation.</p><button class="btn sm gold" data-tier-bot="Technologist">Open Technologist tutor</button></article>
        <article class="card"><h3>Technician AI</h3><p class="mut">Components, tools, operation, inspection, maintenance and fault diagnosis.</p><button class="btn sm gold" data-tier-bot="Technician">Open Technician tutor</button></article>
      </div></section>
      <div class="btns" style="margin:0 0 6px"><button class="btn gold" id="u-next">Continue learning</button><button class="btn" id="u-cards">Flashcards</button><button class="btn" id="u-fac">Faculty</button><button class="btn" id="u-resources">Open libraries</button><button class="btn gold" id="u-video-studio">Video Learning Studio</button><button class="btn gold" id="u-ai-academy">AI Academy</button><button class="btn" id="u-ai-directory">AI directory</button><button class="btn" id="u-mechanical">Mechanical & craft school</button></div>
      <div class="tabs" id="u-tabs">${Object.keys(TRACKS).map((t, i) => `<button data-t="${t}" class="${i === 0 ? 'on' : ''}">${t === 'ArtificialIntelligence' ? 'Artificial Intelligence' : t}</button>`).join('')}</div>
      <div id="u-list"></div>`;
    cards().then(c => { const due = c.filter(x => x.due <= Date.now()).length; const el = $('#u-due'); if (el) el.textContent = due; });
    const show = t => {
      root.dataset.track = t;
      $$tabs(root, t);
      const levelName = t === 'ArtificialIntelligence' ? 'Artificial Intelligence' : t.replace(/([a-z])([A-Z])/g, '$1 $2');
      const levelArt = BW.posterArt ? BW.posterArt(levelName) : 'barangel-lab.jpg';
      $('#u-list', root).innerHTML = `<figure class="bap-level"><img src="${levelArt}" alt=""><figcaption><b>${esc(levelName)}</b><small>${TRACKS[t].length} modules</small></figcaption></figure>` + TRACKS[t].map((title, i) => {
        const id = t + (i + 1), d = started[id];
        const art = ({Engineer:'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',Technologist:'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80',Technician:'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=900&q=80',Craft:'barangel-lab.jpg',Industrial:'tech-automotive.jpg',Energy:'tech-ai.jpg',AfricanTechnology:'hero-tech.jpg',BibleStudies:'barangel-lab.jpg',Civil:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',Electrical:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',Chemical:'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',Computer:'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',Programming:'tech-ai.jpg',ArtificialIntelligence:'tech-ai.jpg',Mechatronics:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',Science:'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',Mathematics:'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=900&q=80',Agriculture:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',BuiltEnvironment:'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=80',Research:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80'})[t];
        return `<article class="mod ba-lesson-card"><div class="ba-lesson-image" style="background-image:url('${art}'),url('${levelArt}')"><span>${t==='Engineer'?'ENGINEERING':t.toUpperCase()}</span></div><div class="ba-lesson-copy"><span class="tick-dot ${d ? 'ok' : ''}"></span><div class="mi"><b>${String(i + 1).padStart(2, '0')}. ${esc(title)}</b><small class="mut">${d ? 'Started · continue learning' : 'Ready to study'}</small></div><div class="ba-lesson-actions"><button class="btn sm gold" data-lesson="${id}">${d ? 'Continue lesson' : 'Start lesson'}</button><button class="btn sm" data-cards="${id}">Flashcards</button><button class="btn sm" data-video-studio="${esc(title)}" data-video-track="${esc(t)}">Video studio</button><a class="btn sm" href="${videoSearchUrl(title + " " + t)}" target="_blank" rel="noopener noreferrer">Videos</a></div></div></article>`;
      }).join('');
      hydrateCourseImages(root, t);
      root.dataset.track = t;
    };
    show(TRACKS[sub] ? sub : 'Engineer');
    root.onclick = async e => {
      const tb = e.target.closest('#u-tabs [data-t]'); if (tb) return show(tb.dataset.t);
      const tier = e.target.closest('[data-tier-bot]');
      if (tier) {
        const level = tier.dataset.tierBot;
        const guidance = level === 'Engineer' ? 'Emphasise first principles, derivations, equations, modelling, assumptions, dimensional checks, design and validation.' : level === 'Technologist' ? 'Emphasise applied engineering, system integration, CAD/CAM, manufacturing, instrumentation, diagnostics, testing and optimisation.' : 'Emphasise component identification, tools, operating principles, inspection, maintenance, repair, fault diagnosis and safe supervised practice.';
        const topic = 'Act as the barAngel Virtual University ' + level + ' Engineering Study Tutor. Teach my chosen subject at ' + level + ' level. ' + guidance + ' Ask which subject I want to study, then teach from the big picture with labelled diagrams, worked examples and questions.';
        if (BW.researchWorkspace) return BW.researchWorkspace.openBot(topic, level === 'Engineer' ? 'engineer-tutor' : level === 'Technologist' ? 'technologist-tutor' : 'technician-tutor', 'barAngel Virtual University · ' + level);
        return BW.chat.open({name: level + ' Engineering Tutor',mode:'study',prompt:topic,send:true});
      }
      const video = e.target.closest('[data-video-studio]');
      if (video) return videoLearningLibrary(video.dataset.videoStudio + ' ' + video.dataset.videoTrack);
      const l = e.target.closest('[data-lesson]');
      if (l) return lesson(ALL.find(m => m.id === l.dataset.lesson));
      const c = e.target.closest('[data-cards]');
      if (c) { const m = ALL.find(x => x.id === c.dataset.cards); c.disabled = true; c.textContent = '…'; try { const n = await makeCards(m.title); BW.toast(n + ' cards added'); } catch (err) { BW.toast(BW.explain(err)); } c.disabled = false; c.textContent = 'Cards'; }
    };
    $('#u-next').onclick = () => {
      const next = ALL.find(m => !started[m.id]) || ALL[0];
      lesson(next);
    };
    $('#u-cards').onclick = flashcards;
    $('#u-fac').onclick = faculty;
    $('#u-resources').onclick = resources;
    $('#u-video-studio').onclick = () => videoLearningLibrary();
    $('#u-ai-academy').onclick = () => show('ArtificialIntelligence');
    $('#u-ai-directory').onclick = aiDirectory;
    $('#u-mechanical').onclick = mechanicalSchool;
  }
  function $$tabs(root, t) { root.querySelectorAll('#u-tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }

  async function lesson(m) {
    if (!m) return;
    const level = m.track || 'Engineer';
    const tierGuidance = level === 'Engineer' ? 'Use first principles, mathematical derivations, SI units, dimensional analysis, modelling, design calculations and validation.' : level === 'Technologist' ? 'Focus on applying theory to systems, CAD/CAM, manufacturing, instrumentation, diagnostics, process control, testing and optimisation.' : (level === 'ArtificialIntelligence' || level === 'Programming') ? 'Focus on programming fundamentals, Python, algorithms, data preparation, model architectures, testing, version control, deployment, reproducibility, privacy and secure engineering. Explain compute and dataset limits clearly.' : level === 'Craft' ? 'Focus on material behaviour, tool selection, marking out, hand skills, joinery, fitting, shaping, forming, joining, finishing, workmanship, inspection and repair.' : 'Focus on identifying parts and tools, operating principles, inspection, maintenance, repair, measurements, fault diagnosis and supervised safe practice.';
    const prompt = 'Start a complete barAngel Virtual University lesson on "' + m.title + '" at ' + level + ' level. ' + tierGuidance + ' Teach from the big picture and assume I may be new to the topic. Use clear definitions, labelled diagrams or visual descriptions, formulas with every symbol and SI unit explained, worked examples, real applications, common mistakes and a short recap. For every mechanical or craft process, teach the real-world sequence step by step: tools, materials, setup, operation, inspection, common defects, repair, testing and safe shutdown. Where useful, include a visual storyboard, animation plan, 3D/CAD assembly breakdown, simulation experiment, sourced image/video search terms and an offline practical exercise. Give separate Engineer, Technologist, Technician and Craftsman perspectives where relevant. Never invent manufacturer torque values, service limits or safety specifications; identify the exact source needed. Separate core engineering knowledge from advanced enrichment. End with three questions and one practical learning task.';
    let loaded = false;
    try {
      if (BW.researchWorkspace) loaded = await BW.researchWorkspace.openBot(prompt, level === 'Engineer' ? 'engineer-tutor' : level === 'Technologist' ? 'technologist-tutor' : 'technician-tutor', 'barAngel Virtual University · ' + level);
      else { await BW.chat.open({ name: 'Lesson: ' + m.title, mode: 'study', prompt, send: true }); loaded = true; }
    } catch (err) { BW.toast(BW.explain(err)); return; }
    if (!loaded) { BW.toast('The lesson could not load. Your course progress was not changed. Retry when the study service is available.'); return; }
    P.started = P.started || {}; P.started[m.id] = P.started[m.id] || Date.now(); save();
  }

  async function flashcards() {
    const all = await cards();
    const due = all.filter(c => c.due <= Date.now());
    if (!all.length) { BW.sheet(`<h3>Flashcards</h3><p class="mut">No cards yet. Open a module and tap Cards to generate them.</p>`); return; }
    let i = 0, queue = due.length ? due : all, flipped = false;
    const o = BW.sheet(`<h3>Flashcards</h3><p class="mut" id="fc-n"></p><div class="fcard" id="fc"></div>
      <p class="mut" style="margin:10px 0 6px;font-size:.82rem">How well did you know it?</p>
      <div class="btns"><button class="btn sm" data-q="0">Again</button><button class="btn sm" data-q="3">Hard</button><button class="btn sm" data-q="4">Good</button><button class="btn sm gold" data-q="5">Easy</button></div>`);
    const draw = () => {
      if (i >= queue.length) { $('#fc', o).innerHTML = 'Session complete. Come back later for more.'; $('#fc-n', o).textContent = ''; return; }
      const c = queue[i]; flipped = false;
      $('#fc-n', o).textContent = `${i + 1} of ${queue.length} · ${c.module}`;
      $('#fc', o).innerHTML = `<div>${esc(c.front)}<br><small class="mut">tap to reveal</small></div>`;
    };
    $('#fc', o).onclick = () => { const c = queue[i]; if (!c) return; if (!flipped) { flipped = true; $('#fc', o).innerHTML = `<div>${esc(c.back)}</div>`; } };
    o.addEventListener('click', async e => {
      const b = e.target.closest('[data-q]'); if (!b || i >= queue.length) return;
      const c = queue[i]; const upd = Object.assign({}, c, sm2(c, +b.dataset.q));
      await BW.db.put('flash', upd); i++; draw();
    });
    draw();
  }

  function videoSearchUrl(query) {
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(String(query || '').trim() + ' English tutorial practical demonstration');
  }
  function videoResourceLinks(title, topics) {
    const q = [title, ...(topics || []).slice(0, 4)].join(' ');
    return [['Video lessons', q], ['Practical demonstrations', q + ' workshop practical demonstration'], ['Full course / playlist', q + ' complete course playlist']].map(x => '<a class="btn sm" href="' + videoSearchUrl(x[1]) + '" target="_blank" rel="noopener noreferrer">' + x[0] + '</a>').join('');
  }
  async function mechanicalSchool() {
    let catalogue;
    try {
      const response = await fetch('/data/mechanical_engineering_craft_school.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      catalogue = await response.json();
    } catch (error) {
      BW.toast('Mechanical course library could not load. Check your connection and retry.');
      return;
    }
    const tracks = (catalogue.tracks || []).map(t => `<article class="card"><b>${esc(t.title)}</b><p class="mut">${esc(t.focus)}</p></article>`).join('');
    const domains = (catalogue.domains || []).map((d, i) => `<article class="mod ba-lesson-card"><div class="ba-lesson-image" role="img" aria-label="${esc(d.title)} course visual"><span>MECHANICAL · ${String(i + 1).padStart(2, '0')}</span></div><div class="ba-lesson-copy"><div class="mi"><b>${esc(d.title)}</b><small class="mut">${esc(d.practice || 'Applied engineering study')}</small></div><button class="btn sm gold" data-mech-domain="${esc(d.id)}">Explore topics</button></div></article>`).join('');
    const skills = (catalogue.craft_skills || []).map(s => `<span class="badge">${esc(s)}</span>`).join(' ');
    const projects = (catalogue.project_ladder || []).map(p => `<article class="card"><b>${esc(p.title)}</b><small class="mut">${esc(p.level)}</small><ul>${(p.deliverables || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('');
    const sheet = BW.sheet(`<section class="ba-curriculum"><span class="badge">BARANGEL · PRACTICAL ENGINEERING</span><h2 class="gold">${esc(catalogue.title)}</h2><p class="mut">${esc(catalogue.philosophy)}</p><h3>Four learning pathways</h3><div class="grid">${tracks}</div><h3>Mechanical engineering domains</h3><div class="grid">${domains}</div><h3>Craftsmanship skills</h3><div class="list">${skills}</div><h3>Project ladder</h3><div class="grid">${projects}</div><p class="mut">${esc(catalogue.safety_policy)}</p></section>`);
    hydrateCourseImages(sheet, 'Mechanical Engineering Technology');
    sheet.addEventListener('click', e => {
      const button = e.target.closest('[data-mech-domain]');
      if (!button) return;
      const domain = (catalogue.domains || []).find(d => d.id === button.dataset.mechDomain);
      if (!domain) return;
      const detail = BW.sheet(`<h3 class="gold">${esc(domain.title)}</h3><p>${esc(domain.practice || '')}</p><h4>Topics to master</h4><ul>${(domain.topics || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul><h4>Video learning resources</h4><p class="mut">Open topic-specific English video searches for demonstrations, full courses and workshop sessions. Check instructor quality, accuracy and safety before following procedures.</p><div class="btns">${videoResourceLinks(domain.title, domain.topics)}</div><p class="mut">Use the Engineer, Technologist, Technician or Craftsman tutor to turn this domain into a complete visual lesson and practical task.</p><button class="btn gold" id="mech-study">Start guided lesson</button>`);
      detail.querySelector('#mech-study').onclick = () => {
        detail.close();
        BW.ask('Teach the complete mechanical engineering and craftsmanship domain: ' + domain.title + '. Include all these topics: ' + (domain.topics || []).join('; ') + '. Explain from first principles, then show the real process, tools, materials, measurements, defects, repairs, tests, labelled diagrams, 3D/CAD ideas, simulations, video/image search terms and a safe practical project. Give Engineer, Technologist, Technician and Craftsman perspectives.', { mode: 'study' });
      };
    });
  }

  function videoSearchUrl(query) {
    return 'https://www.youtube.com/results?search_query=' + encodeURIComponent(String(query || '').trim() + ' English tutorial practical demonstration');
  }
  function videoResourceLinks(title, topics) {
    const q = [title, ...(topics || []).slice(0, 4)].join(' ');
    return [['Video lessons', q], ['Practical demonstrations', q + ' workshop practical demonstration'], ['Full course / playlist', q + ' complete course playlist']].map(x => '<a class="btn sm" href="' + videoSearchUrl(x[1]) + '" target="_blank" rel="noopener noreferrer">' + x[0] + '</a>').join('');
  }
  async function mechanicalSchool() {
    let catalogue;
    try {
      const response = await fetch('/data/mechanical_engineering_craft_school.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      catalogue = await response.json();
    } catch (error) {
      BW.toast('Mechanical course library could not load. Check your connection and retry.');
      return;
    }
    const tracks = (catalogue.tracks || []).map(t => `<article class="card"><b>${esc(t.title)}</b><p class="mut">${esc(t.focus)}</p></article>`).join('');
    const domains = (catalogue.domains || []).map((d, i) => `<article class="mod ba-lesson-card"><div class="ba-lesson-image" role="img" aria-label="${esc(d.title)} course visual"><span>MECHANICAL · ${String(i + 1).padStart(2, '0')}</span></div><div class="ba-lesson-copy"><div class="mi"><b>${esc(d.title)}</b><small class="mut">${esc(d.practice || 'Applied engineering study')}</small></div><button class="btn sm gold" data-mech-domain="${esc(d.id)}">Explore topics</button></div></article>`).join('');
    const skills = (catalogue.craft_skills || []).map(s => `<span class="badge">${esc(s)}</span>`).join(' ');
    const projects = (catalogue.project_ladder || []).map(p => `<article class="card"><b>${esc(p.title)}</b><small class="mut">${esc(p.level)}</small><ul>${(p.deliverables || []).map(x => `<li>${esc(x)}</li>`).join('')}</ul></article>`).join('');
    const sheet = BW.sheet(`<section class="ba-curriculum"><span class="badge">BARANGEL · PRACTICAL ENGINEERING</span><h2 class="gold">${esc(catalogue.title)}</h2><p class="mut">${esc(catalogue.philosophy)}</p><h3>Four learning pathways</h3><div class="grid">${tracks}</div><h3>Mechanical engineering domains</h3><div class="grid">${domains}</div><h3>Craftsmanship skills</h3><div class="list">${skills}</div><h3>Project ladder</h3><div class="grid">${projects}</div><p class="mut">${esc(catalogue.safety_policy)}</p></section>`);
    hydrateCourseImages(sheet, 'Mechanical Engineering Technology');
    sheet.addEventListener('click', e => {
      const button = e.target.closest('[data-mech-domain]');
      if (!button) return;
      const domain = (catalogue.domains || []).find(d => d.id === button.dataset.mechDomain);
      if (!domain) return;
      const detail = BW.sheet(`<h3 class="gold">${esc(domain.title)}</h3><p>${esc(domain.practice || '')}</p><h4>Topics to master</h4><ul>${(domain.topics || []).map(t => `<li>${esc(t)}</li>`).join('')}</ul><h4>Video learning resources</h4><p class="mut">Open topic-specific English video searches for demonstrations, full courses and workshop sessions. Check instructor quality, accuracy and safety before following procedures.</p><div class="btns">${videoResourceLinks(domain.title, domain.topics)}</div><p class="mut">Use the Engineer, Technologist, Technician or Craftsman tutor to turn this domain into a complete visual lesson and practical task.</p><button class="btn gold" id="mech-study">Start guided lesson</button>`);
      detail.querySelector('#mech-study').onclick = () => {
        detail.close();
        BW.ask('Teach the complete mechanical engineering and craftsmanship domain: ' + domain.title + '. Include all these topics: ' + (domain.topics || []).join('; ') + '. Explain from first principles, then show the real process, tools, materials, measurements, defects, repairs, tests, labelled diagrams, 3D/CAD ideas, simulations, video/image search terms and a safe practical project. Give Engineer, Technologist, Technician and Craftsman perspectives.', { mode: 'study' });
      };
    });
  }

  function videoLearningLibrary(initialQuery = '') {
    const topics = [
      ['AI & machine learning','AI from scratch, neural networks, machine learning projects and model evaluation','artificial intelligence machine learning from scratch practical project'],
      ['Python & automation','Python fundamentals, scripting, data, automation and engineering tools','Python programming automation engineering projects full course'],
      ['AI engineering & agents','LLMs, transformers, RAG, fine-tuning, evaluation and agent workflows','LLM engineering RAG AI agents practical tutorial'],
      ['Linux, Rust & systems','Linux, Git, C, C++, Rust, memory, systems and open-source workflows','Linux C C++ Rust systems programming full course'],
      ['Welding & fabrication','SMAW/stick, MIG, TIG, joints, fit-up, distortion, inspection and workshop practice','welding metal fabrication MIG TIG stick practical workshop'],
      ['Machining & CNC','Lathe, milling, drilling, grinding, metrology, CNC setup and toolpaths','manual machining lathe milling CNC setup practical'],
      ['Automotive mechanics','Engine systems, transmission, brakes, suspension, service and repair','automotive mechanic technician engine repair training'],
      ['Automotive diagnostics','Scan tools, wiring diagrams, sensors, oscilloscope testing and fault-finding','automotive diagnostics electrical fault finding oscilloscope'],
      ['Mechatronics & robotics','Sensors, actuators, PLCs, pneumatics, hydraulics, robot arms and integration','mechatronics robotics PLC sensors actuators practical'],
      ['Manufacturing engineering','Casting, forging, forming, machining, assembly, quality and lean production','manufacturing processes casting forging quality control'],
      ['AutoCAD','2D drafting, 3D modelling, layers, dimensions and engineering drawings','AutoCAD official learning 2D 3D engineering drawing'],
      ['SOLIDWORKS','Part modelling, assemblies, drawings, sheet metal, weldments and simulation','SOLIDWORKS official tutorials part assembly drawing simulation'],
      ['Autodesk Fusion','Parametric CAD, CAM toolpaths, machining setup and simulation','Autodesk Fusion CAD CAM manufacturing simulation tutorial'],
      ['FreeCAD','Parametric parts, assemblies, technical drawings and FEM workflows','FreeCAD official tutorial parametric CAD assembly FEM'],
      ['Blender 3D','Hard-surface modelling, product visualisation, animation and technical renders','Blender 3D hard surface product modelling tutorial'],
      ['CATIA, NX, Creo & Inventor','Professional surface, solid, assembly and manufacturing design','CATIA Siemens NX PTC Creo Inventor CAD tutorials'],
      ['CAE, FEA & CFD','Stress, thermal, modal, fluid-flow and mesh interpretation','engineering FEA CFD simulation beginner practical tutorial'],
      ['Electrical & electronics','Circuit design, motors, power electronics, wiring and instrumentation','electrical electronics engineering practical tutorials'],
      ['Energy & power systems','Generators, solar, batteries, inverters, turbines and energy storage','power generation solar battery generator engineering tutorial'],
      ['Carpentry & craft','Joinery, woodworking machines, furniture, toolmaking and finishing','woodworking joinery furniture making workshop tutorial'],
      ['African technology & appropriate design','Local materials, repair culture, agricultural machinery and community inventions','African engineering innovation appropriate technology workshop']
    ];
    const channels = [
      ['Haas Automation','CNC machining, tooling, workholding and shop demonstrations'],
      ['NYC CNC','CNC machining, CAM workflows and manufacturing practice'],
      ['This Old Tony','Machining, fabrication, mechanisms and workshop builds'],
      ['The Engineering Mindset','Electrical, mechanical, HVAC and system explainers'],
      ['RealPars','Industrial automation, PLCs, instrumentation and control'],
      ['Autodesk','Official CAD, CAM and design software learning'],
      ['SOLIDWORKS','Official product modelling, assemblies and simulation learning'],
      ['FreeCAD','Open-source CAD workflows and community tutorials'],
      ['Blender','Official 3D creation software learning and demonstrations'],
      ['WeberAuto','Automotive hybrid and electric vehicle systems education'],
      ['ScannerDanner','Automotive electrical diagnostics and troubleshooting']
    ];
    const q = String(initialQuery || '').trim();
    const sheet = BW.sheet(`<section class="ba-video-studio"><span class="badge">BARANGEL UNIVERSITY · VIDEO LEARNING</span><h2 class="gold">Video Learning Studio</h2><p class="mut">Find English-language lessons, complete courses and real workshop demonstrations. Searches open YouTube results; review the instructor, equipment, safety practices and software version before following a procedure.</p><label for="ba-video-query">Search a skill, machine, software or lesson</label><input id="ba-video-query" type="search" value="${esc(q)}" placeholder="e.g. engine overhaul, CNC turning, SolidWorks assembly"><div class="btns"><button class="btn sm gold" id="ba-video-search">Search videos</button><button class="btn sm" id="ba-video-practical">Practical demonstrations</button><button class="btn sm" id="ba-video-course">Full courses & playlists</button></div><h3>Learning pathways</h3><div class="grid" id="ba-video-topics">${topics.map((x,i)=>'<article class="card" data-video-card="'+i+'"><b>'+esc(x[0])+'</b><p class="mut">'+esc(x[1])+'</p><div class="btns"><a class="btn sm gold" href="'+videoSearchUrl(x[2])+'" target="_blank" rel="noopener noreferrer">Find lessons</a><a class="btn sm" href="'+videoSearchUrl(x[2]+' practical demonstration workshop')+'" target="_blank" rel="noopener noreferrer">Watch practice</a></div></article>').join('')}</div><h3>Useful specialist channels to explore</h3><div class="list">${channels.map(x=>'<a class="item" href="'+videoSearchUrl('channel '+x[0]+' '+x[1])+'" target="_blank" rel="noopener noreferrer"><b>'+esc(x[0])+'</b><small class="mut">'+esc(x[1])+'</small></a>').join('')}</div><p class="mut">The channel links are discovery searches, not endorsements or a claim that every video has been individually reviewed. Prefer official software channels for version-specific workflows.</p></section>`);
    const input = sheet.querySelector('#ba-video-query');
    const search = suffix => {
      const value = input.value.trim();
      if (!value) { BW.toast('Enter a topic to search.'); input.focus(); return; }
      window.open(videoSearchUrl(value + ' ' + suffix), '_blank', 'noopener');
    };
    sheet.querySelector('#ba-video-search').onclick = () => search('English tutorial');
    sheet.querySelector('#ba-video-practical').onclick = () => search('English practical demonstration workshop');
    sheet.querySelector('#ba-video-course').onclick = () => search('English complete course playlist');
    input.addEventListener('input', () => {
      const value = input.value.toLowerCase().trim();
      sheet.querySelectorAll('[data-video-card]').forEach(card => {
        card.hidden = !!value && !card.textContent.toLowerCase().includes(value);
      });
    });
  }

  function resources() {
    const items = [
      ['MIT OpenCourseWare','Engineering and science courses','https://ocw.mit.edu/'],
      ['OpenStax','Free open textbooks','https://openstax.org/'],
      ['OpenLearn','Free courses and learning materials','https://www.open.edu/openlearn/'],
      ['NPTEL','Engineering lectures and courses','https://nptel.ac.in/'],
      ['FreeCAD','Open-source parametric 3D CAD, assemblies and drawings','https://www.freecad.org/'],
      ['OpenModelica','Open-source physical system modelling and simulation','https://openmodelica.org/'],
      ['Project Chrono','Open-source vehicle dynamics and multibody simulation','https://projectchrono.org/'],
      ['OpenMechanical','MIT-licensed parametric mechanical component library for FreeCAD','https://github.com/pu2smj/OpenMechanical'],
      ['PlanarMechanics','BSD-licensed Modelica mechanisms, wheels and gearbox examples','https://github.com/dzimmer/PlanarMechanics'],
      ['CfdOF','FreeCAD workbench connecting CAD models to OpenFOAM CFD','https://github.com/jaheyns/CfdOF'],
      ['LibreTexts Engineering','Open engineering textbooks','https://eng.libretexts.org/'],
      ['Engineering LibreTexts','Engineering reference library','https://eng.libretexts.org/'],
      ['NASA Open Data','Science and engineering datasets','https://data.nasa.gov/'],
      ['OpenAlex','Research paper discovery','https://openalex.org/'],
      ['Internet Archive','Books and public media collections','https://archive.org/'],
      ['Wikimedia Commons','Openly licensed educational images','https://commons.wikimedia.org/'],
      ['YouTube Learning','Video lessons, demonstrations and documentary-style explainers','https://www.youtube.com/'],
      ['Khan Academy','Free lessons and practice across mathematics and STEM','https://www.khanacademy.org/'],
      ['LearnersTV','University-level engineering, mathematics and science video lectures','https://learnerstv.org/'],
      ['iBiology','Free research-led biology lectures, animations and science films','https://www.ibiology.org/'],
      ['PBS LearningMedia','Educational videos and classroom media','https://www.pbslearningmedia.org/'],
      ['VideoLectures.NET','Academic lectures, talks and conference recordings','https://videolectures.net/'],
      ['Science Communication Lab','Cinematic science films and educational explainers','https://www.sci-comm.org/'],
      ['Academic Earth','University lecture collections','https://academicearth.org/'],
      ['Open Yale Courses','Free open university courses and lectures','https://oyc.yale.edu/'],
      ['Hugging Face Datasets','Open datasets for AI and research','https://huggingface.co/datasets']
    ];
    const sheet=BW.sheet(`<h3>barAngel University · Open Knowledge Network</h3><p class="mut">A curated starting directory for courses, textbooks, datasets, research and educational media. Availability and reuse rights vary; check each source's terms.</p><h4>Topic-specific video discovery</h4><div class="grid">${[['AI from scratch and machine learning','artificial intelligence from scratch machine learning neural networks Python course'],['Python programming','Python programming beginner to advanced practical projects'],['AI engineering and LLMs','LLM engineering transformers RAG fine tuning AI agents tutorial'],['Linux and software engineering','Linux programming Git software engineering full course'],['Welding and metal fabrication','welding fabrication MIG TIG SMAW metalwork practical tutorial'],['Machining and CNC','lathe milling CNC machining setup operation tutorial'],['Automotive technician and mechanics','automotive engine diagnostics repair technician training'],['Mechatronics and robotics','mechatronics PLC hydraulics pneumatics robotics tutorial'],['Manufacturing and industrial engineering','manufacturing processes casting forging machining quality control'],['AutoCAD','Autodesk AutoCAD 2D 3D drafting official beginner tutorial'],['SOLIDWORKS','SOLIDWORKS part assembly drawing simulation tutorial'],['Fusion CAD CAM CAE','Autodesk Fusion CAD CAM manufacturing simulation tutorial'],['FreeCAD','FreeCAD parametric CAD assembly FEM tutorial'],['Blender 3D','Blender hard surface modelling product visualization tutorial'],['CATIA NX Creo Inventor Onshape','CATIA Siemens NX PTC Creo Autodesk Inventor Onshape CAD tutorial'],['CAE FEA CFD','finite element analysis FEA CFD thermal simulation engineering tutorial']].map(x=>'<article class="card"><b>'+esc(x[0])+'</b><p class="mut">English video lessons and practical demonstrations</p><a class="btn sm gold" href="'+videoSearchUrl(x[1])+'" target="_blank" rel="noopener noreferrer">Find videos</a></article>').join('')}</div><div class="list">${items.map(x=>`<a class="item" href="${x[2]}" target="_blank" rel="noopener noreferrer"><b>${esc(x[0])}</b><small class="mut">${esc(x[1])}</small></a>`).join('')}</div><div class="btns"><button class="btn gold" id="u-resource-plan">Build a study plan from these libraries</button><button class="btn" id="u-resource-search">Research a topic</button></div>`);
    sheet.addEventListener('click',e=>{if(e.target.closest('#u-resource-plan')){sheet.close();BW.ask('Build a barAngel University study plan using free, openly available courses, textbooks, datasets and educational videos. Prioritise mechanical engineering, AI, robotics, energy, manufacturing and African innovation. Include direct source links, prerequisites, practical projects and licensing cautions.',{mode:'study'});}if(e.target.closest('#u-resource-search')){sheet.close();BW.go('workspace');}});
  }

  function aiDirectory() {
    const tools = [
      ['ChatGPT','General assistant · learning, analysis and creation','https://chatgpt.com/','GENERAL'],
      ['Claude','Writing, reasoning and long-document analysis','https://claude.ai/','GENERAL'],
      ['Google Gemini','Multimodal assistant and Google ecosystem','https://gemini.google.com/','GENERAL'],
      ['Microsoft Copilot','General assistant and Microsoft productivity','https://copilot.microsoft.com/','GENERAL'],
      ['GitHub Copilot','AI coding assistant for software development','https://github.com/features/copilot','CODING'],
      ['Praxiom AI','LoveWorld-linked thinking partner for research, writing and Bible study','https://praxiomai.io/','LOVEWORLD'],
      ['LoveWorld App Store','Official app-store route for LoveWorld digital tools','https://web.lwappstore.com/','LOVEWORLD'],
      ['Perplexity','Web research and source-linked answers','https://www.perplexity.ai/','RESEARCH'],
      ['Google NotebookLM','Research assistant grounded in your own sources','https://notebooklm.google.com/','RESEARCH'],
      ['Google AI Studio','Experiment with Gemini models and prototypes','https://aistudio.google.com/','DEVELOP'],
      ['Hugging Face','Explore AI models, datasets and demos','https://huggingface.co/','DEVELOP'],
      ['DeepSeek','General AI assistant and reasoning tools','https://chat.deepseek.com/','GENERAL'],
      ['Mistral Le Chat','General assistant from Mistral AI','https://chat.mistral.ai/','GENERAL'],
      ['Meta AI','General assistant from Meta','https://www.meta.ai/','GENERAL'],
      ['Grok','General assistant from xAI','https://grok.com/','GENERAL'],
      ['Qwen Chat','General assistant and multimodal models','https://chat.qwen.ai/','GENERAL'],
      ['Kimi','AI assistant for research and long-context tasks','https://www.kimi.com/','GENERAL'],
      ['Poe','Multi-model assistant platform','https://poe.com/','GENERAL'],
      ['Cursor','AI-assisted code editor','https://www.cursor.com/','CODING'],
      ['Replit','Online coding workspace with AI tools','https://replit.com/','CODING'],
      ['Vercel v0','AI-assisted interface and frontend prototyping','https://v0.dev/','CODING'],
      ['OpenRouter','Model discovery and API routing platform','https://openrouter.ai/','DEVELOP'],
      ['Khan Academy Khanmigo','AI-supported learning tools','https://www.khanacademy.org/khan-labs','LEARNING']
    ];
    const sheet = BW.sheet(`<div class="ba-ai-head"><span class="badge">BARANGEL AI NETWORK</span><h2>Explore the AI ecosystem</h2><p class="mut">A curated launchpad for independent AI services. These are external websites, not all connected to Wonder. Availability, account requirements and free limits vary by provider.</p><input id="ba-ai-filter" type="search" placeholder="Search AI tools or categories"></div><div class="ba-ai-grid" id="ba-ai-grid">${tools.map((x,i)=>`<a class="ba-ai-card" href="${x[2]}" target="_blank" rel="noopener noreferrer" data-ai="${esc((x[0]+' '+x[1]+' '+x[3]).toLowerCase())}"><div class="ba-ai-symbol">${esc(x[0].split(/\s+/).map(y=>y[0]).slice(0,2).join(''))}</div><div><small>${esc(x[3])}</small><b>${esc(x[0])}</b><p>${esc(x[1])}</p><span>Open official site ↗</span></div></a>`).join('')}</div><p class="mut ba-ai-foot">Safety note: use official domains, review privacy settings before uploading personal or school files, and verify important answers with trusted sources.</p>`);
    const filter = sheet.querySelector('#ba-ai-filter');
    filter.addEventListener('input',()=>{const q=filter.value.toLowerCase().trim();sheet.querySelectorAll('[data-ai]').forEach(el=>el.hidden=!el.dataset.ai.includes(q));});
  }

  function faculty() {
    BW.sheet(`<h3>AI Faculty</h3><p class="mut" style="margin-bottom:10px">Each professor is a Wonder AI agent with its own teaching style.</p><div class="list">${FACULTY.map(f => `<button class="item" data-f="${f[2]}" data-n="${esc(f[0])}" data-d="${esc(f[1])}"><b>${esc(f[0])}</b><small class="mut">${esc(f[1])}</small></button>`).join('')}</div>`, {}).addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      BW.chat.open({ name: b.dataset.n, mode: b.dataset.f, agent: { id: 'fac-' + b.dataset.n.replace(/\W/g, ''), name: b.dataset.n, role: b.dataset.d, prompt: 'You are a patient university professor. Teach step by step, check understanding, and give the student one task.' } });
    });
  }

  BW.university = {
    markStartedByTitle(title, track) {
      const key = String(title || '').trim().toLowerCase();
      const module = ALL.find(item => item.title.toLowerCase() === key && (!track || item.track === track));
      if (!module) return false;
      P.started = P.started || {};
      P.started[module.id] = P.started[module.id] || Date.now();
      save();
      return true;
    }
  };

  BW.views.university = { show: home };
})();
