/* barAngel Wonder AI - Connect (owner only). The unlock checks a PBKDF2 hash in this browser, so it works even when the backend is down. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;

  // Use the canonical BW.data loader from core.js. It preserves bundled catalogues
  // when a remote backend is asleep or returns an empty dataset; redefining it here
  // previously allowed an empty backend response to erase working local content.
  const UNLOCK_KEY = 'bw_connect_unlock';
  const GATE = { salt: '88806c5d05c2695e71e26f7ebab3fcf6', hash: '2ef7f8d866f75032917f12052784558fca50aa3586c56c2b365faff27b57fba1', iterations: 200000 };
  const PLATFORMS = [
    ['Wonder AI engine', 'Working', 'Chat, image, video, voice and search through your backend.'],
    ['Wonder AI Cloud', 'Setup required', 'Cloudflare Workers AI chat, persistent R2 files and D1 metadata. See the cloud setup guide.'],
    ['YouTube', 'Working', 'Search and watch inside the app. Downloads are not included.'],
    ['Internet Archive', 'Working', 'Public books, films and audio with direct downloads.'],
    ['Wikipedia · OpenAlex · DuckDuckGo', 'Working', 'Free public knowledge sources.'],
    ['WhatsApp, Telegram, Facebook', 'Planned', 'Needs each platform\'s official business API and approval.'],
    ['barAngel YouTube, Instagram & TikTok profiles', 'Catalogue active', 'The official barAngel profiles are preserved in Channels & Content: YouTube @barangel, Instagram @bar_angel_fire and TikTok @barangel.7. Open the Channels page to view them.'],
    ['Metricool · Instagram & TikTok publishing / analytics', 'Backend integration available', 'Owner-only integration endpoints support profile checks, Instagram post/reel/story analytics, TikTok video analytics and scheduled posts. Live use requires the encrypted Metricool credentials to be configured in Admin → Integrations.'],
    ['YouTube channel analytics', 'Backend integration available', 'The backend supports barAngel channel video analytics when YOUTUBE_KEY is configured. Public channel viewing remains available in Channels & Content.'],
    ['Gmail', 'Backend integration available', 'The backend includes Google OAuth, Gmail profile and message search. Live use requires owner-configured OAuth credentials and a connected account.'],
    ['Direct TikTok developer API', 'Not configured', 'Direct TikTok developer API access is separate from the existing official profile catalogue and Metricool integration.'],
    ['Brokers and wallets', 'Planned', 'Live trading is not offered. Read-only price data only.'],
    ['Online GPU / AI cloud', 'Planned', 'Needs a paid or sponsored account.']
  ];
  const isUnlocked = () => sessionStorage.getItem(UNLOCK_KEY) === '1';
  const hex = h => new Uint8Array(h.match(/../g).map(b => parseInt(b, 16)));
  const toHex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');

  async function checkPassword(pw) {
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: hex(GATE.salt), iterations: GATE.iterations, hash: 'SHA-256' }, key, 256);
    return toHex(bits) === GATE.hash;
  }

  // Public Connect is a read-only live integration dashboard. Configuration stays owner-gated.
  function renderPublicStatus(root) {
    root.innerHTML = `
      <section class="ba-connect-public">
        <header class="ba-connect-public-head">
          <span>BARANGEL WONDER · LIVE SERVICE MAP</span>
          <h2>Connections & Integrations</h2>
          <p>See which AI, media, search and cloud services are actually reachable. Provider keys and backend settings remain protected.</p>
        </header>
        <div class="ba-connect-public-summary">
          <div><b>Live backend checks</b><small>Health, provider readiness and service configuration</small></div>
          <button type="button" class="btn sm" id="cn-refresh-public">Refresh status</button>
        </div>
        <div id="cn-st" aria-live="polite"><p class="mut">Checking connected services…</p></div>
        <div class="ba-connect-public-owner">
          <div><b>Owner configuration</b><p class="mut">Manage backend addresses and private integrations with protected owner access. Never place provider secrets in the public website.</p></div>
          <button type="button" class="btn gold sm" id="cn-owner-access">Owner settings</button>
        </div>
      </section>`;
    $('#cn-refresh-public', root).onclick = status;
    $('#cn-owner-access', root).onclick = ownerLogin;
    status();
  }

  BW.views.connect = {
    show() {
      const root = $('#v-connect');
      if (!isUnlocked()) { renderPublicStatus(root); return; }
      render(root);
    }
  };

  // Only the five-tap gesture on the logo calls this.
  BW.connectGate = () => { if (isUnlocked()) BW.go('connect'); else ownerLogin(); };

  function ownerLogin() {
    const sheet = BW.sheet(`<h3>Owner access</h3>
      <form id="ol">
        <label class="f" for="ol-p">Password</label><input id="ol-p" type="password" autocomplete="off" required>
        <div id="ol-e" class="bad" role="alert" style="margin-top:8px"></div>
        <div class="btns"><button class="btn gold" type="submit">Unlock</button></div>
      </form>`);
    $('#ol-p', sheet).focus();
    $('#ol', sheet).onsubmit = async ev => {
      ev.preventDefault();
      const pw = $('#ol-p', sheet).value;
      if (!(await checkPassword(pw))) { $('#ol-e', sheet).textContent = 'Incorrect password.'; $('#ol-p', sheet).value = ''; return; }
      sessionStorage.setItem(UNLOCK_KEY, '1');
      sheet.close();
      BW.go('connect');
      BW.toast('Connect unlocked');
    };
  }

  function render(root) {
    root.innerHTML = `<h2 class="gold" style="margin-top:0">Connect</h2>
      <div class="card">
        <div class="row" style="justify-content:space-between"><b>Connection settings</b><button class="btn sm" id="cn-lock">Lock</button></div>
        <div class="row" style="justify-content:space-between;align-items:center"><div><b>Backend connections</b><p class="mut" style="font-size:.8rem">Add multiple servers. Wonder AI tries them in the order shown.</p></div><button class="btn sm" id="cn-add">＋ Add backend</button></div>
        <div id="cn-backend-list" style="display:grid;gap:10px;margin-top:12px"></div>
        <div class="btns"><button class="btn gold sm" id="cn-save">Save connections</button></div>
        <small class="mut">Use the public runtime URL of each backend (for Hugging Face Spaces, the address ends in .hf.space). API tokens belong in server secrets, never here.</small>\n        <p class="mut" style="font-size:.82rem"><a target="_blank" rel="noopener" href="https://github.com/wandabarangel-max/barangel-wonder/blob/main/cloudflare/README.md">Open Wonder AI Cloud setup guide ↗</a></p>
        <div class="btns"><button class="btn sm" id="cn-test">Test connection</button><button class="btn gold sm" id="cn-test-ai">Test AI response</button><button class="btn sm" id="cn-clear">Clear saved address</button></div>
        <div id="cn-st" style="margin-top:10px"></div>
      </div>
      <h2>Owner admin</h2>
      <div class="card"><p class="mut" style="font-size:.85rem;margin-bottom:8px">Upload images, edit pages and manage APIs.</p>
        <a class="btn gold" href="admin.html" style="width:100%">Open admin</a></div>
      <h2>Platforms</h2><div class="list">${PLATFORMS.map(p => `<div class="item" style="cursor:default"><div class="row" style="justify-content:space-between"><b>${esc(p[0])}</b><span class="badge">${esc(p[1])}</span></div><small>${esc(p[2])}</small></div>`).join('')}</div>`;
    $('#cn-lock').onclick = () => { sessionStorage.removeItem(UNLOCK_KEY); root.replaceChildren(); BW.go('home'); BW.toast('Locked'); };
    const list = $('#cn-backend-list');
    const existing = BW.backends();
    const addRow = (value = '', kind = 'Additional backend') => {
      const row = document.createElement('div');
      row.className = 'card';
      row.style.cssText = 'margin:0;padding:10px';
      const label = document.createElement('label');
      label.className = 'f';
      label.textContent = kind;
      const input = document.createElement('input');
      input.type = 'url'; input.className = 'cn-backend-url'; input.placeholder = 'https://your-service.hf.space'; input.value = value;
      input.autocomplete = 'url'; input.spellcheck = false;
      const actions = document.createElement('div'); actions.className = 'row'; actions.style.cssText = 'justify-content:space-between;margin-top:8px';
      const up = document.createElement('button'); up.type = 'button'; up.className = 'btn sm'; up.textContent = '↑ Move up';
      const down = document.createElement('button'); down.type = 'button'; down.className = 'btn sm'; down.textContent = '↓ Move down';
      const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'btn sm'; remove.textContent = 'Remove';
      up.onclick = () => { if (row.previousElementSibling) list.insertBefore(row, row.previousElementSibling); };
      down.onclick = () => { if (row.nextElementSibling) list.insertBefore(row.nextElementSibling, row); };
      remove.onclick = () => { row.remove(); if (!list.children.length) addRow('', 'Primary backend'); };
      actions.append(up, down, remove); row.append(label, input, actions); list.append(row);
    };
    if (existing.length) existing.forEach((url, i) => addRow(url, i === 0 ? 'Primary backend' : 'Alternative backend ' + (i + 1)));
    else { addRow('https://barangel-wonder.vercel.app', 'Vercel · Primary backend'); addRow('', 'Hugging Face Space · Alternative backend'); }
    $('#cn-add').onclick = () => addRow('', 'Additional backend');
    $('#cn-save').onclick = () => {
      const values = [...list.querySelectorAll('.cn-backend-url')].map(el => el.value.trim().replace(/\/+$/, '')).filter(Boolean);
      const valid = values.every(v => { try { const u = new URL(v); return (u.protocol === 'https:' || u.protocol === 'http:') && !u.username && !u.password; } catch (_) { return false; } });
      if (!valid) return BW.toast('Check each address: enter a valid http:// or https:// URL');
      if (!values.length) return BW.toast('Add at least one backend address');
      const unique = [...new Set(values)];
      localStorage.setItem('bw_backends', unique.join(','));
      localStorage.setItem('bw_backend', unique[0] || '');
      BW.toast(unique.length + ' backend connection(s) saved'); status();
    };
    $('#cn-clear').onclick = () => { localStorage.removeItem('bw_backend'); localStorage.removeItem('bw_backends'); list.replaceChildren(); addRow('', 'Primary backend'); BW.toast('Saved backend addresses cleared'); status(); };
    $('#cn-test').onclick = status;
    $('#cn-test-ai').onclick = testAI;
    status();
  }

  async function testAI() {
    const box = $('#cn-st'); if (!box) return;
    box.innerHTML = '<span class="spin"></span> Checking backend and asking Wonder AI to answer a test prompt…';
    try {
      const j = await BW.api('/api/chat', {method:'POST', body:{messages:[{role:'user',content:'Reply with exactly: Wonder AI connection is working.'}],mode:'general',max_tokens:40}, timeout:90000});
      box.innerHTML = '<p class="ok">AI TEST PASSED</p><p>Provider: <b>' + esc(j.provider || 'Connected provider') + '</b></p><p>Model: ' + esc(j.model || 'Model not reported') + '</p><p class="mut">' + esc(j.reply || '') + '</p>';
    } catch(e) {
      box.innerHTML = '<p class="bad"><b>AI TEST FAILED</b></p><p>' + esc(BW.explain(e)) + '</p><p class="mut">If the backend is connected but no provider responds, configure or enable a chat provider in Admin → API Manager. Provider keys must be entered in the backend/admin, never in public website code.</p>';
    }
  }
  async function status() {
    const box = $('#cn-st'); if (!box) return;
    const bases = BW.backends();
    if (!bases.length) { box.innerHTML = '<p class="mut">No backend address is set.</p>'; return; }
    box.innerHTML = '<span class="spin"></span> Testing every backend separately…';
    const reports = [];
    for (const base of bases) {
      const report = { base, health: null, status: null, error: '' };
      try {
        const ctl = new AbortController();
        const timer = setTimeout(() => ctl.abort(), 18000);
        try {
          const health = await fetch(base + '/api/health', { signal: ctl.signal, cache: 'no-store' });
          report.health = health.status;
          if (!health.ok) {
            report.error = 'Health route returned HTTP ' + health.status + (health.status === 404 ? ' — this host is not serving the Wonder Flask backend, or its deployment is outdated.' : '');
          } else {
            const h = await health.json();
            if (!h || h.ok !== true) report.error = 'Health route responded, but did not identify a healthy Wonder backend.';
            else {
              const status = await fetch(base + '/api/status', { signal: ctl.signal, cache: 'no-store' });
              report.status = status.status;
              if (!status.ok) report.error = 'Health passed, but provider status returned HTTP ' + status.status + '.';
              else {
                report.data = await status.json();
                if (!report.data || report.data.ok !== true) report.error = 'Provider status response was not valid Wonder status data.';
              }
            }
          }
        } finally { clearTimeout(timer); }
      } catch (e) {
        report.error = e && e.name === 'AbortError' ? 'Timed out (the host may be asleep or unavailable).' : (e.message || 'Network, DNS or CORS failure.');
      }
      reports.push(report);
    }
    const cards = reports.map(r => {
      const connected = !!(r.data && r.data.ok);
      const rows = connected ? Object.entries(r.data.providers || {}).map(([type, arr]) =>
        '<div class="kv" style="margin-top:8px"><b class="gold" style="grid-column:1/-1;text-transform:uppercase;font-size:.72em;letter-spacing:.08em">' + esc(type) + '</b>' +
        arr.map(p => '<span>' + esc(p.name) + '</span><b class="' + (p.ready ? 'ok' : 'mut') + '">' + (p.ready ? 'Ready' : 'Not configured') + '</b>').join('') + '</div>').join('') : '';
      const chatReady = connected ? (r.data.providers && r.data.providers.chat || []).filter(p => p.ready).length : 0;
      return '<div class="card" style="margin:8px 0;padding:12px"><b>' + esc(r.base) + '</b><p class="' + (connected ? 'ok' : 'bad') + '">' +
        (connected ? 'Wonder backend connected · version ' + esc(r.data.version || '') : esc(r.error || 'Connection failed')) +
        '</p>' + (connected ? '<p class="' + (chatReady ? 'ok' : 'bad') + '"><b>' + (chatReady ? chatReady + ' chat provider(s) configured' : 'NO CHAT PROVIDER READY') + '</b></p>' + rows +
        '<small class="mut">YouTube API: ' + (r.data.youtube ? 'configured' : 'not configured; public embeds may still work') + ' · Brave web search: ' + (r.data.web_search ? 'configured' : 'not configured; public search sources may be used') + ' · Cloud Worker: ' + (r.data.cloud_configured ? 'configured' : 'not configured') + '</small>' : '') +
        '</div>';
    }).join('');
    const good = reports.filter(r => r.data && r.data.ok).length;
    box.innerHTML = '<p class="' + (good ? 'ok' : 'bad') + '"><b>' + good + ' of ' + reports.length + ' backend(s) passed the Wonder health and status checks.</b></p>' + cards +
      '<p class="mut" style="font-size:.78rem">Each address is tested directly. A 404 means that address is not serving the Wonder Flask API at /api/health; it is not evidence that an AI provider key is invalid.</p>';
  }
  // Hidden entry: five quick taps on the logo open the owner password box. Nothing visible marks it.
  const hideStyle = document.createElement('style');
  hideStyle.textContent = '.tile[data-go="connect"],#topconnect,#nav [data-v="connect"],#admindot,#topbar > a[href="admin.html"],footer.foot a[href="admin.html"],.sheet a[href="admin.html"]{display:none!important}';
  document.head.appendChild(hideStyle);

  // Catch taps on the logo before any other handler sees them (including older app.js versions
  // that jump to admin.html). Five quick taps open the password box; a single tap goes home.
  let logoTaps = 0, logoTimer = null;
  document.addEventListener('click', e => {
    if (!e.target.closest || !e.target.closest('#logo')) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    logoTaps++;
    clearTimeout(logoTimer);
    logoTimer = setTimeout(() => { logoTaps = 0; }, 1800);
    if (logoTaps >= 5) { logoTaps = 0; BW.connectGate(); }
    else BW.go('home');
  }, true);
})();
      
