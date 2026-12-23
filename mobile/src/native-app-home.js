/* Native-only Wonder AI home experience. Bundled only by the Android build. */
export function installNativeAppHome() {
  const BW = window.BW;
  if (!BW || !BW.views || !BW.views.home || typeof BW.go !== 'function') return false;
  if (window.__BA_NATIVE_HOME_INSTALLED__) return true;
  window.__BA_NATIVE_HOME_INSTALLED__ = true;
  const style = document.createElement('style');
  style.id = 'ba-native-home-style';
  style.textContent = [
    'body.ba-native-app{--gold:#e5c477;--ink:#071322;--ivory:#f4f0e6}',
    'body.ba-native-app #topbar{padding-top:env(safe-area-inset-top);background:rgba(5,14,26,.96);border-bottom:1px solid rgba(229,196,119,.2);backdrop-filter:blur(16px)}',
    'body.ba-native-app #topsearch{display:none}body.ba-native-app #topwonder{margin-left:auto}',
    'body.ba-native-app #nav{padding-bottom:max(7px,env(safe-area-inset-bottom));background:rgba(5,14,26,.97);border-top:1px solid rgba(229,196,119,.22);backdrop-filter:blur(18px)}',
    'body.ba-native-app #nav button{font-size:10px;color:#aebed0}body.ba-native-app #nav button.active,body.ba-native-app #nav button.on{color:#f0d18b}',
    'body.ba-native-app #v-home{padding:12px 13px 100px;max-width:760px;margin:0 auto}',
    'body.ba-native-app .ba-app-shell{color:var(--ivory);font-family:Manrope,system-ui,sans-serif}',
    'body.ba-native-app .ba-app-hero{position:relative;overflow:hidden;border:1px solid rgba(229,196,119,.35);border-radius:23px;padding:23px 19px;background:radial-gradient(ellipse at 88% 12%,rgba(36,94,139,.45),transparent 42%),linear-gradient(145deg,#142f4a,#071322 72%);box-shadow:0 16px 42px #0005}',
    'body.ba-native-app .ba-app-eyebrow{font-size:9px;letter-spacing:.2em;text-transform:uppercase;color:#e5c477;font-weight:800}',
    'body.ba-native-app .ba-app-hero h1{font-size:clamp(30px,8vw,46px);line-height:1.02;letter-spacing:-.045em;margin:13px 0 9px;color:#f6dfaa}',
    'body.ba-native-app .ba-app-hero p{font-size:13px;line-height:1.65;color:#d0d9e3;max-width:470px;margin:0}',
    'body.ba-native-app .ba-app-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:18px}',
    'body.ba-native-app .ba-app-btn{border:1px solid rgba(229,196,119,.45);border-radius:12px;padding:11px 13px;font-size:11px;font-weight:800;background:#e5c477;color:#102033}',
    'body.ba-native-app .ba-app-btn.secondary{background:rgba(255,255,255,.06);color:#f5e5bf;border-color:rgba(255,255,255,.18)}',
    'body.ba-native-app .ba-app-section{margin-top:23px}',
    'body.ba-native-app .ba-app-section-head{display:flex;align-items:end;justify-content:space-between;gap:10px;margin-bottom:11px}',
    'body.ba-native-app .ba-app-section h2{font-size:17px;margin:0;color:#f3d998}',
    'body.ba-native-app .ba-app-section-head small{font-size:9px;color:#8fa4ba;letter-spacing:.1em;text-transform:uppercase}',
    'body.ba-native-app .ba-app-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}',
    'body.ba-native-app .ba-app-card{min-width:0;text-align:left;border:1px solid rgba(184,204,223,.13);border-radius:16px;padding:14px;background:linear-gradient(145deg,rgba(18,43,67,.95),rgba(8,22,37,.96));color:#f2f0e9;display:flex;flex-direction:column;gap:7px;min-height:112px}',
    'body.ba-native-app .ba-app-card .glyph{font-size:19px;color:#e7c77f}',
    'body.ba-native-app .ba-app-card b{font-size:12px}body.ba-native-app .ba-app-card small{font-size:10px;line-height:1.45;color:#aebed0}',
    'body.ba-native-app .ba-app-card.featured{border-color:rgba(229,196,119,.45);background:linear-gradient(145deg,#1b3a58,#102238)}',
    'body.ba-native-app .ba-app-strip{border:1px solid rgba(229,196,119,.2);background:rgba(14,33,52,.82);border-radius:16px;padding:14px}',
    'body.ba-native-app .ba-app-strip p{font-size:11px;line-height:1.65;color:#c2ccda;margin:6px 0 0}',
    'body.ba-native-app .ba-app-steps{display:flex;gap:6px;overflow-x:auto;padding:3px 0 7px}',
    'body.ba-native-app .ba-app-step{flex:none;border:1px solid rgba(229,196,119,.25);border-radius:999px;padding:7px 9px;color:#e7d19b;font-size:9px;background:#10243a}',
    'body.ba-native-app .ba-app-story{display:grid;gap:9px}body.ba-native-app .ba-app-story article{border-left:2px solid #b68d45;padding:3px 0 4px 12px}',
    'body.ba-native-app .ba-app-story b{font-size:11px;color:#f0d28d}body.ba-native-app .ba-app-story p{font-size:10px;line-height:1.6;color:#b8c6d5;margin:4px 0 0}',
    'body.ba-native-app .ba-app-footer{text-align:center;color:#8799ac;font-size:9px;letter-spacing:.12em;padding:22px 0 6px}',
    '@media(min-width:560px){body.ba-native-app .ba-app-grid{grid-template-columns:repeat(3,minmax(0,1fr))}body.ba-native-app .ba-app-hero{padding:29px}}',
    '@media(prefers-reduced-motion:no-preference){body.ba-native-app .ba-app-card{transition:transform .18s,border-color .18s}body.ba-native-app .ba-app-card:active{transform:scale(.98)}}'
  ].join('');
  document.head.appendChild(style);
  document.body.classList.add('ba-native-app');

  const render = function () {
    const root = document.getElementById('v-home');
    if (!root) return;
    const steps = ['Imagine','Research','Discover','Conceptualise','Design','Calculate','Simulate','Experiment','Prototype','Manufacture','Test','Improve'];
    const stepHtml = steps.map((x,i) => '<span class="ba-app-step">' + String(i+1).padStart(2,'0') + ' · ' + x + '</span>').join('');
    root.innerHTML =
      '<div class="ba-app-shell">' +
      '<section class="ba-app-hero"><div class="ba-app-eyebrow">SHAMAYIM FOUNDATION · BARANGEL VISION</div>' +
      '<h1>Imagine.<br>Understand.<br><span style="color:#e5c477">Engineer the future.</span></h1>' +
      '<p>Wonder AI by barAngel is the application and intelligence centre. Chat, research, create, manage your AI systems and explore connected barAngel experiences from one place.</p>' +
      '<div class="ba-app-actions"><button class="ba-app-btn" data-native-go="wonder">✦ Talk to Wonder AI</button><button class="ba-app-btn secondary" data-native-go="university">Enter the University</button></div></section>' +
      '<section class="ba-app-section"><div class="ba-app-section-head"><h2>Wonder AI command centre</h2><small>Your AI workspace</small></div><div class="ba-app-grid">' +
      '<button class="ba-app-card featured" data-native-go="wonder"><span class="glyph">✦</span><b>Wonder AI</b><small>Your central workspace for chat, reasoning, research, models, APIs, agents and creation.</small></button>' +
      '<button class="ba-app-card featured" data-native-practical-university><span class="glyph">⚒</span><b>Practical University</b><small>Hands-on engineering, sciences, machine design, electronics, energy, fabrication, agriculture, water, crafts, robotics, computing and mobility.</small></button>' +
      '<button class="ba-app-card featured" data-native-go="university"><span class="glyph">⌂</span><b>barAngel University</b><small>Courses, lessons, assessments and guided study.</small></button>' +
      '<button class="ba-app-card" data-native-go="technology"><span class="glyph">⚙</span><b>Engineering Centre</b><small>Explore every engineering discipline; design, calculate, model and develop original inventions.</small></button>' +
      '<button class="ba-app-card" data-native-go="workshops"><span class="glyph">⚒</span><b>Workshops & Labs</b><small>Mechanical, electrical, CAD, Python and practical builds.</small></button>' +
      '<button class="ba-app-card" data-native-go="workspace"><span class="glyph">⌕</span><b>Research Centre</b><small>Investigate ideas, sources, materials and technologies.</small></button>' +
      '<button class="ba-app-card" data-native-go="agents"><span class="glyph">◈</span><b>AI Research Lab</b><small>Specialist agents, AI systems and model experiments.</small></button>' +
      '<button class="ba-app-card" data-native-go="studio"><span class="glyph">▧</span><b>Creation Studio</b><small>Concept art, visual communication and media creation.</small></button>' +
      '<button class="ba-app-card" data-native-go="universe"><span class="glyph">✧</span><b>SHAMAYIM Universe</b><small>Explore the larger story, worlds and experiences.</small></button>' +
      '<button class="ba-app-card" data-native-go="movie"><span class="glyph">🎬</span><b>barAngel Cinematic Universe</b><small>Stories, films, characters, visual worlds and immersive experiences.</small></button>' +
      '<button class="ba-app-card" data-native-go="worlds"><span class="glyph">🌐</span><b>barAngel Digital Universe</b><small>Navigate connected worlds, tools, projects, experiences and creative spaces.</small></button>' +
      '<button class="ba-app-card" data-native-go="kingdom"><span class="glyph">♛</span><b>barAngel Kingdom</b><small>Purpose, institutions, service and the long-term vision.</small></button>' +
      '<button class="ba-app-card" data-native-go="mediahub"><span class="glyph">▷</span><b>Learning Media</b><small>Videos, demonstrations and visual explanations.</small></button>' +
      '<button class="ba-app-card" data-native-go="library"><span class="glyph">▤</span><b>Knowledge Library</b><small>Learning resources, references and saved work.</small></button>' +
      '<button class="ba-app-card featured" data-native-media-open><span class="glyph">▧</span><b>My Media & Gallery</b><small>Browse website visuals and add your own photos and videos.</small></button>' +
      '<button class="ba-app-card" data-native-device-lab><span class="glyph">⌘</span><b>Device Laboratory</b><small>Android health, diagnostics, backups and optional root tools.</small></button>' +
      '</div></section>' +
      '<section class="ba-app-section"><div class="ba-app-section-head"><h2>Engineering comes alive</h2><small>Learn · Design · Build</small></div><div class="ba-app-grid">' +
      '<button class="ba-app-card featured" data-native-go="university"><span class="glyph">01</span><b>Mechanical Engineering</b><small>Mechanics, machine design, thermodynamics, fluids, materials, manufacturing and mobility applications.</small></button>' +
      '<button class="ba-app-card" data-native-go="university"><span class="glyph">02</span><b>Electrical & Electronics</b><small>Circuits, power, motors, generators, controls and embedded systems.</small></button>' +
      '<button class="ba-app-card" data-native-go="university"><span class="glyph">03</span><b>Civil & Built Environment</b><small>Structures, materials, surveying, water and sustainable construction.</small></button>' +
      '<button class="ba-app-card" data-native-go="university"><span class="glyph">04</span><b>Computer Science & AI</b><small>Programming, algorithms, computing systems, AI and intelligent agents.</small></button>' +
      '<button class="ba-app-card" data-native-go="university"><span class="glyph">05</span><b>Mechatronics & Robotics</b><small>Sensors, actuators, automation, control and robot systems.</small></button>' +
      '<button class="ba-app-card" data-native-go="university"><span class="glyph">06</span><b>Energy, Agriculture & Science</b><small>Energy systems, machines, chemistry, physics and applied research.</small></button>' +
      '</div></section>' +
      '<section class="ba-app-section ba-app-strip"><div class="ba-app-eyebrow">THE BARANGEL INVENTION METHOD</div><h2 style="margin-top:6px">From imagination to working technology</h2><div class="ba-app-steps">' + stepHtml + '</div>' +
      '<p>Every major project moves from a clear human need to evidence, engineering calculations, safe experiments, a tested prototype and continuous improvement. Concepts and hypotheses are labelled honestly until tested.</p>' +
      '<div class="ba-app-actions"><button class="ba-app-btn" data-native-go="technology">Open Engineering Centre</button><button class="ba-app-btn secondary" data-native-go="workshops">Enter Workshops</button></div></section>' +
      '<section class="ba-app-section"><div class="ba-app-section-head"><h2>The barAngel story & vision</h2><small>Purpose in action</small></div><div class="ba-app-strip"><div class="ba-app-story">' +
      '<article><b>THE BEGINNING · A QUESTION</b><p>What if technology, education and invention could be brought closer to ordinary people, so more communities can understand, create, repair and manufacture useful things?</p></article>' +
      '<article><b>THE VISION · A LIVING UNIVERSITY</b><p>Build a connected environment where a learner can study a principle, ask Wonder AI, inspect a design, simulate a system, practise a skill and develop a real project.</p></article>' +
      '<article><b>THE MISSION · CREATE TO SERVE</b><p>Develop practical technologies for mobility, energy, water, agriculture, manufacturing, education and everyday life—guided by wisdom, stewardship, excellence and service.</p></article>' +
      '<article><b>THE FOUNDATION · SHAMAYIM</b><p>Faith in Jesus Christ, biblical wisdom, creativity and responsible stewardship shape the project values. Biblical teaching, engineering evidence and exploratory ideas remain clearly distinguished.</p></article>' +
      '</div><div class="ba-app-actions"><button class="ba-app-btn" data-native-go="kingdom">Explore barAngel Kingdom</button><button class="ba-app-btn secondary" data-native-go="universe">Enter SHAMAYIM Universe</button></div></div></section>' +
      '<div class="ba-app-footer">BARANGEL · WONDER AI · SHAMAYIM<br>IMAGINATION BECOMES EXPERIENCE · KNOWLEDGE BECOMES INVENTION</div></div>';
  };

  const originalShow = BW.views.home.show.bind(BW.views.home);
  BW.views.home.show = async function () { await originalShow(); render(); };
  document.addEventListener('click', function (event) {
    if (event.target.closest('[data-native-practical-university]')) { window.BA_PRACTICAL_UNI?.open(); return; }
    const go = event.target.closest('[data-native-go]');
    if (go) {
      event.preventDefault();
      const route = go.getAttribute('data-native-go');
      if (route && document.getElementById('v-' + route)) BW.go(route);
      else BW.toast && BW.toast('This section is still being prepared.');
      return;
    }
    if (event.target.closest('[data-native-media-open]')) {
      window.BA_MEDIA?.open();
      return;
    }
    if (event.target.closest('[data-native-device-lab]')) {
      const trigger = document.getElementById('ba-device-lab-trigger');
      if (trigger) trigger.click();
    }
  });
  if (!location.hash || location.hash === '#home' || location.hash === '#/') {
    setTimeout(function () { if (BW.cur === 'home' || !BW.cur) render(); }, 900);
  }
  return true;
}
