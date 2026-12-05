/* barAngel Wonder AI - Money (education + live public prices) and Connect (backend, status, platforms) */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;

  /* ---------- MONEY ---------- */
  const COINS = [['bitcoin', 'BTC'], ['ethereum', 'ETH'], ['solana', 'SOL'], ['tether', 'USDT']];
  const PAIRS = ['USD', 'UGX', 'EUR', 'GBP', 'KES', 'NGN', 'ZAR'];
  async function prices(box) {
    box.innerHTML = '<p class="mut"><span class="spin"></span> Loading live prices…</p>';
    try {
      const c = await (await fetch('https://api.coingecko.com/api/v3/simple/price?ids=' + COINS.map(x => x[0]).join(',') + '&vs_currencies=usd&include_24hr_change=true')).json();
      const f = await (await fetch('https://open.er-api.com/v6/latest/USD')).json();
      const r = f.rates || {};
      box.innerHTML = `<div class="kv">${COINS.map(([id, sym]) => { const d = c[id] || {}; const ch = d.usd_24h_change; return `<span>${sym}</span><b>$${d.usd ? d.usd.toLocaleString() : '–'} <small>${Number.isFinite(ch) ? ch.toFixed(2) + '%' : ''}</small></b>`; }).join('')}</div>
        <h2 style="font-size:1rem">Currency (1 USD)</h2><div class="kv">${PAIRS.map(p => `<span>${p}</span><b>${r[p] ? r[p].toLocaleString(undefined, { maximumFractionDigits: 2 }) : '–'}</b>`).join('')}</div>
        <p class="mut" style="font-size:.78rem;margin-top:8px">Prices from CoinGecko and open.er-api.com. Live feeds can lag; not trading advice.</p>`;
    } catch (e) { box.innerHTML = '<p class="mut">Prices are unavailable right now. Try again in a minute.</p>'; }
  }

  const TOPICS = [
    ['Crypto basics', 'how blockchains, wallets and seed phrases work, and how to stay safe'],
    ['Forex basics', 'pairs, pips, leverage and why most retail traders lose'],
    ['Stocks and investing', 'ownership, diversification, index funds and long-term thinking'],
    ['Risk management', 'position sizing at 1-2% risk, stop-losses, a trading journal'],
    ['Spotting scams', 'guaranteed returns, fake signals, "send first" requests'],
    ['Online income', 'selling skills, digital products, AI data-training platforms, freelancing']
  ];

  BW.views.money = {
    show() {
      const root = $('#v-money');
      root.innerHTML = `<h2 class="gold" style="margin-top:0">Money</h2>
        <div class="banner">Education only. Wonder AI teaches how markets work and how to manage risk. It cannot place trades, and no one can guarantee profits.</div>
        <h2>Live prices</h2><div class="card" id="mo-p"></div>
        <h2>Learn</h2><div class="list">${TOPICS.map((t, i) => `<button class="item" data-i="${i}"><b>${esc(t[0])}</b><small>${esc(t[1])}</small></button>`).join('')}</div>
        <h2>Calculator: position size</h2>
        <div class="card"><div class="row"><div style="flex:1"><label class="f">Account</label><input id="pc-a" type="number" value="1000"></div><div style="flex:1"><label class="f">Risk %</label><input id="pc-r" type="number" value="1" min="0" max="100" step="0.1"></div></div>
        <div class="row"><div style="flex:1"><label class="f">Entry</label><input id="pc-e" type="number" value="100"></div><div style="flex:1"><label class="f">Stop</label><input id="pc-s" type="number" value="95"></div></div>
        <div id="pc-o" class="mut" style="margin-top:10px"></div></div>
        <div class="card"><b>Platforms</b><p class="mut" style="font-size:.85rem">Brokers and exchanges are shown in Connect. Read their fees and licence in your country before you open an account.</p></div>`;
      prices($('#mo-p'));
      const calc = () => {
        const a = +$('#pc-a').value, r = +$('#pc-r').value, e = +$('#pc-e').value, s = +$('#pc-s').value;
        const per = Math.abs(e - s); if (!per) return $('#pc-o').textContent = 'Entry and stop must differ.';
        const riskAmt = a * r / 100, units = riskAmt / per;
        $('#pc-o').innerHTML = `Risk amount <b class="gold">${riskAmt.toFixed(2)}</b> · Units <b class="gold">${units.toFixed(2)}</b> · Position value <b>${(units * e).toFixed(2)}</b>`;
      };
      ['pc-a', 'pc-r', 'pc-e', 'pc-s'].forEach(id => $('#' + id).addEventListener('input', calc)); calc();
      root.onclick = e => {
        const b = e.target.closest('[data-i]'); if (!b) return;
        const t = TOPICS[+b.dataset.i];
        BW.chat.open({ name: t[0], mode: 'money', prompt: `Teach me ${t[0]} practically: ${t[1]}. Start with the basics and end with one practice exercise and a risk note.`, send: true });
      };
    }
  };

  /* ---------- CONNECT ---------- */
  const PLATFORMS = [
    ['Wonder AI engine', 'Working', 'Chat, image, video, voice and search through your backend.'],
    ['YouTube', 'Working', 'Search and watch inside the app. Downloads are not included.'],
    ['Internet Archive', 'Working', 'Public books, films and audio with direct downloads.'],
    ['Wikipedia · OpenAlex · DuckDuckGo', 'Working', 'Free public knowledge sources.'],
    ['WhatsApp, Telegram, Facebook', 'Planned', 'Needs each platform\'s official business API and approval.'],
    ['Gmail', 'Planned', 'Needs Google OAuth and a verified app.'],
    ['TikTok account tools', 'Planned', 'Needs TikTok developer approval.'],
    ['Brokers and wallets', 'Planned', 'Live trading is not offered. Read-only price data only.'],
    ['Online GPU / AI cloud', 'Planned', 'Needs a paid or sponsored account.']
  ];

  const OWNER_PASSWORD = 'barAngeltechnology';
  const UNLOCK_KEY = 'bw_connect_unlock';
  let tapCount = 0, tapTimer;

  function settingsHTML() {
    return `<div class="card" id="cn-settings">
      <div class="row" style="justify-content:space-between"><b>Connection settings</b><button class="btn sm" id="cn-lock">Lock</button></div>
      <label class="f" for="cn-url">Wonder AI backend address</label>
      <div class="row"><input id="cn-url" placeholder="https://your-app.onrender.com" value="${esc(BW.backend())}" inputmode="url"><button class="btn gold sm" id="cn-save">Save</button></div>
      <div class="btns"><button class="btn sm" id="cn-test">Test connection</button><button class="btn sm" id="cn-clear">Clear saved address</button></div>
      <div id="cn-st" style="margin-top:10px"></div>
      <p class="mut" style="font-size:.78rem;margin-top:8px">Saved only in this browser. This is a simple tamper-prevention gate, not encryption or a security boundary.</p></div>`;
  }

  function passwordPrompt() {
    const o = BW.sheet(`<h3>Connection access</h3>
      <p class="mut" style="margin-bottom:10px">Enter the owner password to reveal backend settings.</p>
      <form id="cn-login-form">
        <label class="f" for="cn-password">Password</label>
        <input id="cn-password" type="password" autocomplete="off" required>
        <div id="cn-login-error" class="bad" role="alert" style="margin-top:8px"></div>
        <div class="btns"><button class="btn gold" type="submit">Unlock</button></div>
      </form>`);
    $('#cn-password', o).focus();
    $('#cn-login-form', o).onsubmit = e => {
      e.preventDefault();
      const entered = $('#cn-password', o).value;
      if (entered !== OWNER_PASSWORD) {
        $('#cn-login-error', o).textContent = 'Incorrect password.';
        $('#cn-password', o).value = '';
        $('#cn-password', o).focus();
        return;
      }
      sessionStorage.setItem(UNLOCK_KEY, '1');
      o.close();
      BW.views.connect.show();
      BW.toast('Connection settings unlocked');
    };
  }

  BW.views.connect = {
    show() {
      const root = $('#v-connect');
      const unlocked = sessionStorage.getItem(UNLOCK_KEY) === '1';
      root.innerHTML = `<h2 class="gold" id="cn-title" style="margin-top:0;cursor:default;user-select:none">Connect</h2>
        <p class="mut" style="margin-bottom:12px">Connection status and supported platforms.</p>
        ${unlocked ? settingsHTML() : ''}
        <h2>Platforms</h2><div class="list">${PLATFORMS.map(p => `<div class="item" style="cursor:default"><div class="row" style="justify-content:space-between"><b>${esc(p[0])}</b><span class="badge">${esc(p[1])}</span></div><small>${esc(p[2])}</small></div>`).join('')}</div>`;

      $('#cn-title').onclick = () => {
        tapCount++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { tapCount = 0; }, 1800);
        if (tapCount < 5) return;
        tapCount = 0;
        clearTimeout(tapTimer);
        if (!sessionStorage.getItem(UNLOCK_KEY)) passwordPrompt();
      };

      if (!unlocked) return;
      $('#cn-lock').onclick = () => {
        sessionStorage.removeItem(UNLOCK_KEY);
        BW.views.connect.show();
        BW.toast('Connection settings locked');
      };
      $('#cn-save').onclick = () => {
        const v = $('#cn-url').value.trim().replace(/\/+$/, '');
        if (v && !/^https?:\/\//.test(v)) return BW.toast('Start with https://');
        if (v) localStorage.setItem('bw_backend', v);
        else localStorage.removeItem('bw_backend');
        BW.toast('Saved in this browser');
        status();
      };
      $('#cn-clear').onclick = () => {
        localStorage.removeItem('bw_backend');
        $('#cn-url').value = '';
        BW.toast('Saved override cleared');
        status();
      };
      $('#cn-test').onclick = status;
      status();
    }
  };

  async function status() {
    const box = $('#cn-st'); if (!box) return;
    if (!BW.backend()) { box.innerHTML = '<p class="mut">No backend address is configured.</p>'; return; }
    box.innerHTML = '<span class="spin"></span> Checking…';
    try {
      const j = await BW.api('/api/status', { timeout: 60000 });
      const groups = j.providers || {};
      const lines = Object.entries(groups).map(([type, arr]) => `<div class="kv" style="margin-top:8px"><b class="gold" style="grid-column:1/-1;text-transform:uppercase;font-size:.72rem;letter-spacing:.08em">${esc(type)}</b>${arr.map(a => `<span>${esc(a.name)}</span><b class="${a.ready ? 'ok' : 'mut'}">${a.ready ? 'Ready' : 'Not configured'}</b>`).join('')}</div>`).join('');
      box.innerHTML = `<p class="ok">Connected · engine ${esc(j.version || '')}</p>${lines}
        <p class="mut" style="font-size:.78rem;margin-top:8px">YouTube key: ${j.youtube ? 'set' : 'not set (public fallback)'} · Saving to GitHub: ${j.github ? 'on' : 'off'}</p>`;
    } catch (e) { box.innerHTML = `<p class="bad">${esc(BW.explain(e))}</p>`; }
  }
})();
