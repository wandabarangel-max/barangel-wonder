/* barAngel Virtual University - 34 modules, AI faculty, lessons run in Wonder AI chat, SM-2 flashcards */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const TRACKS = {
    Engineer: ['Mathematics for engineers', 'Physics and mechanics', 'Engineering drawing and CAD', 'Materials science', 'Strength of materials', 'Fluid mechanics', 'Thermodynamics', 'Heat transfer', 'Machine design', 'Manufacturing processes', 'Electrical circuits', 'Electronics and power', 'Control systems', 'Robotics and mechatronics', 'Automotive systems', 'Energy systems and batteries', 'Renewable energy engineering', 'Water and environmental engineering', 'Engineering project management', 'Research methods and innovation'],
    Technologist: ['Workshop safety and measurement', 'Welding and fabrication', 'Machining and CNC', 'Hydraulics and pneumatics', 'Engine systems', 'Diagnostics and testing', 'Computing fundamentals', 'Python programming', 'Artificial intelligence basics', 'Data and spreadsheets'],
    Technician: ['Basic tools and fasteners', 'Vehicle maintenance', 'Electrical wiring basics', 'Cooling and lubrication', 'Brakes and suspension', 'Fuel and ignition systems', 'Solar system installation', 'Financial literacy for small business', 'Online income and digital skills', 'Entrepreneurship and barAngel Technology'],
    Civil: ['Engineering surveying and geomatics', 'Construction materials and testing', 'Structural analysis fundamentals', 'Reinforced concrete design principles', 'Steel structures fundamentals', 'Geotechnical engineering and soil mechanics', 'Highway and transportation engineering', 'Water supply and sanitation engineering', 'Hydrology and drainage', 'Construction planning and site management', 'Building services and sustainability', 'GIS and infrastructure mapping'],
    Electrical: ['Circuit theory and network analysis', 'Electrical machines and transformers', 'Power generation and distribution', 'Power electronics and converters', 'Electrical measurements and instrumentation', 'Electrical installation design', 'Protection systems and switchgear', 'Renewable power systems', 'Electric drives and motor control', 'Embedded systems fundamentals', 'Digital electronics and logic design', 'Electrical safety and standards'],
    Chemical: ['Chemical process principles', 'Material and energy balances', 'Fluid flow in process systems', 'Heat and mass transfer', 'Reaction engineering fundamentals', 'Separation processes', 'Process control and instrumentation', 'Industrial chemistry and materials', 'Process safety and environmental management', 'Biochemical engineering introduction'],
    Computer: ['Computer systems and architecture', 'Programming with Python', 'Algorithms and data structures', 'Web development fundamentals', 'Databases and SQL', 'Computer networks and internet systems', 'Operating systems and Linux', 'Cybersecurity fundamentals', 'Software engineering and testing', 'Cloud computing concepts', 'Artificial intelligence and machine learning', 'Data science and visualisation', 'Computer vision and image processing', 'Internet of Things and edge computing'],
    Mechatronics: ['Sensors and transducers', 'Actuators and electric drives', 'Microcontrollers and embedded C', 'PLC programming and automation', 'Feedback and control systems', 'Robotics kinematics fundamentals', 'Robot perception and machine vision', 'Industrial automation systems', 'Digital twins and simulation', 'System integration and prototyping'],
    Science: ['General physics and measurement', 'Classical mechanics', 'Electricity and magnetism', 'Waves, optics and modern physics', 'General chemistry and atomic structure', 'Organic chemistry fundamentals', 'Inorganic chemistry and materials', 'Biology and cell systems', 'Human physiology and biomedical science', 'Earth science and geology', 'Climate and environmental science', 'Scientific method and laboratory practice'],
    Mathematics: ['Algebra and functions', 'Trigonometry and geometry', 'Calculus I: limits and differentiation', 'Calculus II: integration', 'Differential equations', 'Linear algebra and matrices', 'Probability and statistics', 'Numerical methods and computation', 'Discrete mathematics and logic', 'Operations research and optimisation'],
    Agriculture: ['Soil science and fertility', 'Crop science and plant systems', 'Agricultural machinery and mechanisation', 'Irrigation and water management', 'Post-harvest engineering and storage', 'Food processing fundamentals', 'Precision agriculture and sensors', 'Agricultural renewable energy', 'Farm structures and environmental control', 'Agri-business and value addition'],
    BuiltEnvironment: ['Architecture and building science', 'Building information modelling (BIM)', 'Urban planning and infrastructure', 'Quantity surveying fundamentals', 'Building services engineering', 'Sustainable construction and materials', 'Landscape and environmental design'],
    Research: ['Engineering research methods', 'Technical writing and documentation', 'Experimental design and uncertainty', 'Data analysis with Python', 'Project planning and budgeting', 'Intellectual property and responsible innovation', 'Entrepreneurship and product development'],
    Industrial: ['Industrial maintenance engineering', 'Bearings, seals and lubrication systems', 'Pumps, compressors and fluid machinery', 'Industrial drives and motor systems', 'Condition monitoring and vibration analysis', 'Preventive and predictive maintenance', 'Production systems and lean manufacturing', 'Quality control and metrology', 'CNC machining and toolpath planning', 'Industrial safety and risk assessment', 'Plant utilities and compressed air', 'Reliability engineering and failure analysis'],
    Energy: ['Electrical power generation fundamentals', 'Solar photovoltaic system design', 'Battery chemistry and energy storage', 'Inverters, converters and power electronics', 'Microgrids and distributed energy', 'Hydropower and water turbines', 'Wind energy systems', 'Thermal energy recovery and cogeneration', 'Hydrogen systems and fuel cells', 'Energy efficiency and auditing', 'Grid integration and protection', 'Energy project design and commissioning'],
    Craft: ['Carpentry, joinery and timber structures', 'Traditional and modern metalworking', 'Blacksmithing and forge practice', 'Masonry, stonework and building craft', 'Welding joints and fabrication practice', 'Leatherwork and product construction', 'Textile craft and machine sewing', 'Ceramics, kilns and material forming', 'Tool making, sharpening and repair', 'Furniture design and workshop production', 'Small-scale foundry and casting', 'Craft enterprise and product finishing'],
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

  // Extended practical course catalogue: detailed African craft and Bible-inspired
  // pathways are loaded from data, keeping the main University module list lightweight.
  let practicalCatalogPromise;
  const practicalCatalog = () => {
    if (!practicalCatalogPromise) practicalCatalogPromise = fetch('data/barangel_craft_bible_courses.json')
      .then(response => response.ok ? response.json() : null).catch(() => null);
    return practicalCatalogPromise;
  };
  const practicalCourse = async id => {
    const data = await practicalCatalog();
    return data?.courses?.find(course => course.track + (TRACKS[course.track]?.indexOf(course.title) + 1) === id) ||
      data?.courses?.find(course => course.track + (TRACKS[course.track]?.findIndex(title => title === course.title) + 1) === id) || null;
  };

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

  function home() {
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
      <div class="btns" style="margin:0 0 6px"><button class="btn gold" id="u-next">Continue learning</button><button class="btn" id="u-cards">Flashcards</button><button class="btn" id="u-fac">Faculty</button><button class="btn" id="u-resources">Open libraries</button><button class="btn" id="u-ai-directory">AI directory</button></div>
      <div class="tabs" id="u-tabs">${Object.keys(TRACKS).map((t, i) => `<button data-t="${t}" class="${i === 0 ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="u-list"></div>`;
    cards().then(c => { const due = c.filter(x => x.due <= Date.now()).length; const el = $('#u-due'); if (el) el.textContent = due; });
    const show = t => {
      root.dataset.track = t;
      $tabs(root, t);
      $('#u-list', root).innerHTML = TRACKS[t].map((title, i) => {
        const id = t + (i + 1), d = started[id];
        const art = ({Engineer:'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=900&q=80',Technologist:'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=900&q=80',Technician:'https://images.unsplash.com/photo-1581092580497-e0d23cbdf1dc?auto=format&fit=crop&w=900&q=80',Civil:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=900&q=80',Electrical:'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=900&q=80',Chemical:'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',Computer:'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=900&q=80',Mechatronics:'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?auto=format&fit=crop&w=900&q=80',Science:'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=900&q=80',Mathematics:'https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&w=900&q=80',Agriculture:'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80',BuiltEnvironment:'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=900&q=80',Research:'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=900&q=80'})[t];
        return `<article class="mod ba-lesson-card"><div class="ba-lesson-image" style="background-image:url('${art}')"><span>${t==='Engineer'?'ENGINEERING':t.toUpperCase()}</span></div><div class="ba-lesson-copy"><span class="tick-dot ${d ? 'ok' : ''}"></span><div class="mi"><b>${String(i + 1).padStart(2, '0')}. ${esc(title)}</b><small class="mut">${d ? 'Started · continue learning' : 'Ready to study'}</small></div><div class="ba-lesson-actions"><button class="btn sm gold" data-lesson="${id}">${d ? 'Continue lesson' : 'Start lesson'}</button><button class="btn sm" data-cards="${id}">Flashcards</button>${['Craft','BibleStudies'].includes(t) ? '<button class="btn sm" data-course-media="' + id + '">Course & videos</button>' : ''}</div></div></article>`;
      }).join('');
      hydrateCourseImages(root, t);
      root.dataset.track = t;
    };
    show('Engineer');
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
      const courseMedia = e.target.closest('[data-course-media]');
      if (courseMedia) {
        const course = await practicalCourse(courseMedia.dataset.courseMedia);
        if (!course) { BW.toast('The detailed practical course is not available offline yet.'); return; }
        const links = (course.video_queries || []).map(query => '<a class="item" href="https://www.youtube.com/results?search_query=' + encodeURIComponent(query) + '" target="_blank" rel="noopener noreferrer"><b>Find demonstration videos</b><small class="mut">' + esc(query) + '</small></a>').join('');
        const modules = (course.modules || []).map((item, index) => '<div class="item"><b>' + String(index + 1).padStart(2, '0') + '. ' + esc(item) + '</b></div>').join('');
        const projects = (course.practical || []).map(item => '<li>' + esc(item) + '</li>').join('');
        const scriptures = (course.scripture || []).length ? '<p class="mut"><b>Scripture study:</b> ' + esc(course.scripture.join(' · ')) + '</p>' : '';
        BW.sheet('<span class="badge">PRACTICAL COURSE PATHWAY</span><h3>' + esc(course.title) + '</h3><p class="mut">' + esc(course.outcome || '') + '</p>' + scriptures + '<h4>Learning sequence</h4><div class="list">' + modules + '</div><h4>Hands-on projects</h4><ul>' + projects + '</ul><h4>Video discovery</h4><p class="mut">Searches are specific to this course and open video results—not channel information pages. Check the creator, safety and source before following a demonstration.</p><div class="list">' + links + '</div>');
        return;
      }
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
    $('#u-ai-directory').onclick = aiDirectory;
  }
  function $$tabs(root, t) { root.querySelectorAll('#u-tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }

  async function lesson(m) {
    if (!m) return;
    const level = m.track || 'Engineer';
    const tierGuidance = level === 'Engineer' ? 'Use first principles, mathematical derivations, SI units, dimensional analysis, modelling, design calculations and validation.' : level === 'Technologist' ? 'Focus on applying theory to systems, CAD/CAM, manufacturing, instrumentation, diagnostics, process control, testing and optimisation.' : 'Focus on identifying parts and tools, operating principles, inspection, maintenance, repair, measurements, fault diagnosis and supervised safe practice.';
    const extended = ['Craft','BibleStudies'].includes(level) ? await practicalCourse(m.id) : null;
    const outline = extended ? '\\nDetailed course sequence (teach progressively, do not skip beginner foundations):\\n' + (extended.modules || []).map((x,i) => (i+1) + '. ' + x).join('\\n') + '\\nHands-on project ideas: ' + (extended.practical || []).join('; ') + (extended.scripture?.length ? '\\nScripture references for contextual study: ' + extended.scripture.join(', ') : '') + '\\nVideo discovery phrases: ' + (extended.video_queries || []).join('; ') : '';
    const craftGuidance = extended ? ' This is a from-scratch practical craft pathway. Explain tools and materials before use, demonstrate each hand movement in clear stages, include labelled visual descriptions, measurements, practice drills, a simple project, inspection criteria, maintenance and an enterprise connection. Include workshop risk controls and require qualified supervision for hot work, powered machinery, kilns, electrical work or structural construction. For Bible-inspired study, distinguish what the Scripture explicitly says from historical reconstruction and modern engineering interpretation.' : '';
    const prompt = 'Start a complete barAngel Virtual University lesson on "' + m.title + '" at ' + level + ' level. ' + tierGuidance + ' Teach from the big picture and assume I may be new to the topic. Use clear definitions, labelled diagrams or visual descriptions, formulas with every symbol and SI unit explained, worked examples, real applications, common mistakes and a short recap. Separate core engineering knowledge from advanced enrichment. End with three questions and one practical learning task.' + craftGuidance + outline + ' Use only real, verifiable video links if available; never invent video URLs or pretend a search page is a playable video.';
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

  function resources() {
    const items = [
      ['MIT OpenCourseWare','Engineering and science courses','https://ocw.mit.edu/'],
      ['OpenStax','Free open textbooks','https://openstax.org/'],
      ['OpenLearn','Free courses and learning materials','https://www.open.edu/openlearn/'],
      ['NPTEL','Engineering lectures and courses','https://nptel.ac.in/'],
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
    const sheet=BW.sheet(`<h3>barAngel University · Open Knowledge Network</h3><p class="mut">A curated starting directory for courses, textbooks, datasets, research and educational media. Availability and reuse rights vary; check each source's terms.</p><div class="list">${items.map(x=>`<a class="item" href="${x[2]}" target="_blank" rel="noopener noreferrer"><b>${esc(x[0])}</b><small class="mut">${esc(x[1])}</small></a>`).join('')}</div><div class="btns"><button class="btn gold" id="u-resource-plan">Build a study plan from these libraries</button><button class="btn" id="u-resource-search">Research a topic</button></div>`);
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

  BW.views.university = { show: home };
})();
