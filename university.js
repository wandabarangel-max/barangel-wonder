/* barAngel Virtual University - 34 modules, AI faculty, lessons run in Wonder AI chat, SM-2 flashcards */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const TRACKS = {
    Engineer: ['Mathematics for engineers', 'Physics and mechanics', 'Engineering drawing and CAD', 'Materials science', 'Strength of materials', 'Fluid mechanics', 'Thermodynamics', 'Heat transfer', 'Machine design', 'Manufacturing processes', 'Electrical circuits', 'Electronics and power', 'Control systems', 'Robotics and mechatronics', 'Automotive systems', 'Energy systems and batteries', 'Renewable energy engineering', 'Water and environmental engineering', 'Engineering project management', 'Research methods and innovation'],
    Technologist: ['Workshop safety and measurement', 'Welding and fabrication', 'Machining and CNC', 'Hydraulics and pneumatics', 'Engine systems', 'Diagnostics and testing', 'Computing fundamentals', 'Python programming', 'Artificial intelligence basics', 'Data and spreadsheets'],
    Technician: ['Basic tools and fasteners', 'Vehicle maintenance', 'Electrical wiring basics', 'Cooling and lubrication', 'Brakes and suspension', 'Fuel and ignition systems', 'Solar system installation', 'Financial literacy for small business', 'Online income and digital skills', 'Entrepreneurship and barAngel Technology']
  };
  const FACULTY = [['Dr. Ada', 'Mathematics and physics', 'study'], ['Prof. Kasozi', 'Mechanical and thermodynamics', 'engineer'], ['Eng. Nakato', 'Automotive and electrical', 'engineer'], ['Mx. Tesla Lab', 'Energy and frontier ideas (labelled)', 'research'], ['Coach Mbale', 'Workshop and practical skills', 'study'], ['Sister Grace', 'Ethics, faith and wisdom', 'faith']];
  const KEY = 'bw_uni';
  let P; try { P = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { P = {}; }
  const save = () => localStorage.setItem(KEY, JSON.stringify(P));
  const modules = () => Object.entries(TRACKS).flatMap(([t, arr]) => arr.map((title, i) => ({ id: t[0] + (i + 1), track: t, title })));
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

  function home() {
    const root = $('#v-university');
    const done = P.done || {};
    const doneN = Object.keys(done).length;
    root.innerHTML = `<h2 class="gold" style="margin-top:0">barAngel Virtual University</h2>
      <div class="banner">Lessons run in Wonder AI's study mode: one concept, one example, one task, then three quiz questions. Accepted knowledge first; frontier ideas are labelled.</div>
      <div class="kv card" style="margin-bottom:12px"><span>Modules completed</span><b>${doneN} / ${ALL.length}</b><span>Flashcards due today</span><b id="u-due">…</b></div>
      <section class="card" style="margin:12px 0"><span class="badge">THREE-TIER ENGINEERING AI FACULTY</span><h3 class="gold">Choose your engineering study level</h3><p class="mut">The same subject can be studied at three levels, each with a different depth and practical outcome.</p><div class="grid">
        <article class="card"><h3>Engineer AI</h3><p class="mut">Theory, mathematics, modelling, design, simulation and validation.</p><button class="btn sm gold" data-tier-bot="Engineer">Open Engineer tutor</button></article>
        <article class="card"><h3>Technologist AI</h3><p class="mut">Applied design, integration, production, diagnostics, testing and optimisation.</p><button class="btn sm gold" data-tier-bot="Technologist">Open Technologist tutor</button></article>
        <article class="card"><h3>Technician AI</h3><p class="mut">Components, tools, operation, inspection, maintenance and fault diagnosis.</p><button class="btn sm gold" data-tier-bot="Technician">Open Technician tutor</button></article>
      </div></section>
      <div class="btns" style="margin:0 0 6px"><button class="btn gold" id="u-next">Continue learning</button><button class="btn" id="u-cards">Flashcards</button><button class="btn" id="u-fac">Faculty</button><button class="btn" id="u-resources">Open libraries</button></div>
      <div class="tabs" id="u-tabs">${Object.keys(TRACKS).map((t, i) => `<button data-t="${t}" class="${i === 0 ? 'on' : ''}">${t}</button>`).join('')}</div>
      <div id="u-list"></div>`;
    cards().then(c => { const due = c.filter(x => x.due <= Date.now()).length; const el = $('#u-due'); if (el) el.textContent = due; });
    const show = t => {
      $$tabs(root, t);
      $('#u-list', root).innerHTML = TRACKS[t].map((title, i) => {
        const id = t[0] + (i + 1), d = done[id];
        return `<div class="mod"><span class="tick-dot ${d ? 'ok' : ''}"></span><div class="mi"><b>${String(i + 1).padStart(2, '0')}. ${esc(title)}</b><small class="mut">${d ? 'Completed' : 'Not started'}</small></div>
          <button class="btn sm" data-lesson="${id}">${d ? 'Review' : 'Start'}</button><button class="btn sm" data-cards="${id}">Cards</button></div>`;
      }).join('');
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
      const l = e.target.closest('[data-lesson]');
      if (l) return lesson(ALL.find(m => m.id === l.dataset.lesson));
      const c = e.target.closest('[data-cards]');
      if (c) { const m = ALL.find(x => x.id === c.dataset.cards); c.disabled = true; c.textContent = '…'; try { const n = await makeCards(m.title); BW.toast(n + ' cards added'); } catch (err) { BW.toast(BW.explain(err)); } c.disabled = false; c.textContent = 'Cards'; }
    };
    $('#u-next').onclick = () => {
      const next = ALL.find(m => !done[m.id]) || ALL[0];
      lesson(next);
    };
    $('#u-cards').onclick = flashcards;
    $('#u-fac').onclick = faculty;
    $('#u-resources').onclick = resources;
  }
  function $$tabs(root, t) { root.querySelectorAll('#u-tabs [data-t]').forEach(b => b.classList.toggle('on', b.dataset.t === t)); }

  function lesson(m) {
    if (!m) return;
    const level = m.track || 'Engineer';
    const tierGuidance = level === 'Engineer' ? 'Use first principles, mathematical derivations, SI units, dimensional analysis, modelling, design calculations and validation.' : level === 'Technologist' ? 'Focus on applying theory to systems, CAD/CAM, manufacturing, instrumentation, diagnostics, process control, testing and optimisation.' : 'Focus on identifying parts and tools, operating principles, inspection, maintenance, repair, measurements, fault diagnosis and supervised safe practice.';
    const prompt = 'Start a complete barAngel Virtual University lesson on "' + m.title + '" at ' + level + ' level. ' + tierGuidance + ' Teach from the big picture and assume I may be new to the topic. Use clear definitions, labelled diagrams or visual descriptions, formulas with every symbol and SI unit explained, worked examples, real applications, common mistakes and a short recap. Separate core engineering knowledge from advanced enrichment. End with three questions and one practical learning task.';
    if (BW.researchWorkspace) BW.researchWorkspace.openBot(prompt, level === 'Engineer' ? 'engineer-tutor' : level === 'Technologist' ? 'technologist-tutor' : 'technician-tutor', 'barAngel Virtual University · ' + level);
    else BW.chat.open({ name: 'Lesson: ' + m.title, mode: 'study', prompt, send: true });
    P.done = P.done || {}; P.done[m.id] = P.done[m.id] || Date.now(); save();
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
      ['YouTube Learning','Video lessons from educators','https://www.youtube.com/'],
      ['Hugging Face Datasets','Open datasets for AI and research','https://huggingface.co/datasets']
    ];
    const sheet=BW.sheet(`<h3>barAngel University · Open Knowledge Network</h3><p class="mut">A curated starting directory for courses, textbooks, datasets, research and educational media. Availability and reuse rights vary; check each source's terms.</p><div class="list">${items.map(x=>`<a class="item" href="${x[2]}" target="_blank" rel="noopener noreferrer"><b>${esc(x[0])}</b><small class="mut">${esc(x[1])}</small></a>`).join('')}</div><div class="btns"><button class="btn gold" id="u-resource-plan">Build a study plan from these libraries</button><button class="btn" id="u-resource-search">Research a topic</button></div>`);
    sheet.addEventListener('click',e=>{if(e.target.closest('#u-resource-plan')){sheet.close();BW.ask('Build a barAngel University study plan using free, openly available courses, textbooks, datasets and educational videos. Prioritise mechanical engineering, AI, robotics, energy, manufacturing and African innovation. Include direct source links, prerequisites, practical projects and licensing cautions.',{mode:'study'});}if(e.target.closest('#u-resource-search')){sheet.close();BW.go('workspace');}});
  }

  function faculty() {
    BW.sheet(`<h3>AI Faculty</h3><p class="mut" style="margin-bottom:10px">Each professor is a Wonder AI agent with its own teaching style.</p><div class="list">${FACULTY.map(f => `<button class="item" data-f="${f[2]}" data-n="${esc(f[0])}" data-d="${esc(f[1])}"><b>${esc(f[0])}</b><small class="mut">${esc(f[1])}</small></button>`).join('')}</div>`, {}).addEventListener('click', e => {
      const b = e.target.closest('[data-f]'); if (!b) return;
      BW.chat.open({ name: b.dataset.n, mode: b.dataset.f, agent: { id: 'fac-' + b.dataset.n.replace(/\W/g, ''), name: b.dataset.n, role: b.dataset.d, prompt: 'You are a patient university professor. Teach step by step, check understanding, and give the student one task.' } });
    });
  }

  BW.views.university = { show: home };
})();
