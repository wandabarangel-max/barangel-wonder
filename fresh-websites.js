/* Fresh Websites, technology workshops and image gallery extensions. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const workshops = [
    { title: 'Build a simple machine', slot: 'tech-mechanical', text: 'Explore mechanisms, measure motion, sketch a design and plan a safe tabletop prototype.', prompt: 'Create a beginner-friendly, hands-on mechanical engineering workshop about simple machines. Include learning goals, materials, safe steps, a build challenge, and reflection questions.' },
    { title: 'Smart farming starter lab', slot: 'tech-agri', text: 'Map a small growing area and investigate sensors, water use, solar power and practical automation.', prompt: 'Create a practical introductory smart-farming workshop for a small African community garden. Include a low-cost prototype, water-saving ideas, materials, safety, and a way to measure results.' },
    { title: 'Design with code and AI', slot: 'tech-ai', text: 'Turn an idea into a small web prototype, then test it with real users and improve it.', prompt: 'Create a beginner workshop that introduces AI and web development through a small useful prototype. Include a short activity, responsible-AI guidance, testing, and next steps.' },
    { title: 'Workshop practice: welding and fabrication', slot: 'barangel-lab', text: 'Learn how a design moves from sketch to measured parts, safe workshop practice and a tested prototype.', prompt: 'Create an introductory fabrication workshop plan. Emphasize qualified supervision, PPE, ventilation, fire safety, measurement, and safe alternatives for learners who cannot use welding equipment.' }
  ];

  function addTechnologyContent() {
    const el = $('#v-technology');
    if (!el || el.querySelector('.tech-overview')) return;
    const overview = document.createElement('section');
    overview.className = 'card tech-overview';
    overview.innerHTML = `<div class="row" style="align-items:center;gap:14px;flex-wrap:wrap">${BW.img('hero-tech', 'barAngel Technology', 'hero-img')}<div style="flex:1;min-width:220px"><span class="badge">FROM THE README</span><h3 class="gold">A practical technology studio</h3><p class="mut">barAngel Wonder AI is an installable web app with a Flask AI backend, a provider fallback chain, creative tools, research, learning modules and an owner-managed API Manager. The barAngel method moves from imagination and research through design, calculation, prototyping, testing and improvement.</p><div class="btns"><button class="btn sm pur" data-workshop-ask="Explain the barAngel technology stack and its documented capabilities. Distinguish implemented features from planned ideas.">Ask Wonder about our technology</button><button class="btn sm" data-go="connect">View AI connections</button></div></div></div>`;
    const h2 = el.querySelector('h2');
    if (h2) h2.insertAdjacentElement('afterend', overview); else el.prepend(overview);
    const gallery = document.createElement('section');
    gallery.innerHTML = `<h2>People, ideas and the workshop</h2><p class="mut">These image slots can be replaced with the supplied photos in Admin → Images → Other image. Use slot names <code>tech-founder</code>, <code>tech-agriculture</code> and <code>tech-workshop</code>.</p><div class="grid tech-gallery">${[['tech-founder','barAngel founder and vision'],['tech-agriculture','Smart agriculture concept'],['tech-workshop','Hands-on fabrication workshop']].map(([slot, label]) => `<article class="card">${BW.img(slot,label)}<b>${esc(label)}</b></article>`).join('')}</div>`;
    const existing = el.querySelector('.chan');
    (existing || overview).insertAdjacentElement(existing ? 'beforebegin' : 'afterend', gallery);
    const section = document.createElement('section');
    section.innerHTML = `<h2>Open workshops</h2><p class="mut">Concept workshop outlines for learning and prototyping. Practical activities involving tools, electricity, vehicles or machinery require qualified supervision and appropriate safety equipment.</p><div class="grid">${workshops.map((w, i) => `<article class="ucard">${BW.img(w.slot,w.title)}<div class="ui"><h3>${esc(w.title)}</h3><p class="mut">${esc(w.text)}</p><button class="btn sm pur" data-workshop="${i}">Plan this workshop with Wonder</button></div></article>`).join('')}</div>`;
    el.appendChild(section);
    el.addEventListener('click', e => {
      const ask = e.target.closest('[data-workshop-ask]');
      if (ask) return BW.ask(ask.dataset.workshopAsk, { mode: 'engineer' });
      const b = e.target.closest('[data-workshop]');
      if (b) { const w = workshops[+b.dataset.workshop]; BW.ask(w.prompt, { mode: 'engineer' }); }
    });
    BW.paintIcons(el);
  }

  function freshWebsitesTab() {
    const tabs = $('#ex-tabs');
    if (!tabs || $('#ex-websites')) return;
    const b = document.createElement('button'); b.id = 'ex-websites'; b.dataset-x = 'websites'; b.textContent = 'Fresh Websites'; tabs.appendChild(b);
  }
  function showWebsites() {
    const root = $('#v-explore'), body = $('#ex-body');
    root.querySelectorAll('#ex-tabs [data-x]').forEach(b => b.classList.toggle('on', b.dataset.x === 'websites'));
    body.innerHTML = `<div class="card"><span class="badge">FRESH WEBSITES</span><h2 class="gold">Turn a brief into a website</h2><p class="mut">Describe the audience, purpose, style and features. Wonder AI drafts a complete HTML page; review it in chat, preview it, and download the file.</p><label class="f" for="fresh-brief">Your website brief</label><textarea id="fresh-brief" rows="5" placeholder="Example: A mobile-friendly barAngel workshop page introducing smart farming, with a workshop schedule, contact call-to-action and black-and-gold styling."></textarea><div class="btns"><button class="btn gold" id="fresh-build">Build with Wonder AI</button><button class="btn" id="fresh-example">Use barAngel workshop example</button></div><p class="mut" style="font-size:.8rem">This opens Wonder AI's existing Build Website workflow. Generated files are not published automatically.</p></div><div class="card"><h3>Ideas to explore</h3><div class="chipbar" style="flex-wrap:wrap;overflow:visible"><span class="chip">Workshop landing page</span><span class="chip">Smart farm dashboard concept</span><span class="chip">Engineering portfolio</span><span class="chip">Community learning hub</span></div></div>`;
    $('#fresh-example').onclick = () => { $('#fresh-brief').value = 'Create a responsive barAngel Technology workshop landing page for young African makers. Include an introduction, hands-on smart-farming and fabrication workshops, safety notes, a simple schedule, accessible navigation and a clear registration call-to-action. Use a premium black, gold and teal visual style. Return one complete HTML document with inline CSS.'; };
    $('#fresh-build').onclick = () => {
      const brief = $('#fresh-brief').value.trim();
      if (!brief) return BW.toast('Describe the website first.');
      BW.chat.open({ mode: 'site', action: 'site', prompt: `Build a complete, polished, responsive HTML website from this brief. Return one complete HTML document in an html code block so it can be previewed and downloaded. Do not publish it automatically.\n\n${brief}`, send: true });
    };
  }

  const originalExploreInit = BW.views.explore.init;
  BW.views.explore.init = function () {
    originalExploreInit.call(this);
    freshWebsitesTab();
  };
  const originalExploreShow = BW.views.explore.show;
  BW.views.explore.show = function () { originalExploreShow.call(this); freshWebsitesTab(); };
  document.addEventListener('click', e => {
    const b = e.target.closest('#ex-websites');
    if (!b) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); showWebsites();
  }, true);
  const oldTechnologyShow = BW.views.technology.show;
  BW.views.technology.show = async function () { await oldTechnologyShow.call(this); addTechnologyContent(); };
  new MutationObserver(() => { freshWebsitesTab(); }).observe($('#v-explore') || document.body, { childList: true, subtree: true });
})();
