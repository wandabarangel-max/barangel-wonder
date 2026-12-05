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
      box.innerHTML = `<div class="kv">${COINS.map(([id, sym]) => { const d = c[id] || {}; const ch = d.usd_24h_change; return `<span>${sym}</span><b>$${d.usd ? d.usd.toLocaleString() : '–'} <small class="${ch >= 0 ? 'ok' : 'bad'}">${ch ? (ch >= 0 ? '+' : '') + ch.toFixed(2) + '%' : ''}</small></b>`; }).join('')}</div>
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
        <h2>Learn</h2><div class="list">${TOPICS.map((t, i) => `<button class="item" data-i="${i}"><b>${esc(t[0])}</b><small class="mut">${esc(t[1])}</small></button>`).join('')}</div>
        <h2>Calculator: position size</h2>
        <div class="card"><div class="row"><div style="flex:1"><label class="f">Account</label><input id="pc-a" type="number" value="1000"></div><div style="flex:1"><label class="f">Risk %</label><input id="pc-r" type="number" value="1"></div></div>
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
    ['YouTube', 'Working', 'Search and watch inside the app. Downloads are not included (see Explore for Internet Archive downloads).'],
    ['Internet Archive', 'Working', 'Public books, films and audio with direct downloads.'],
    ['Wikipedia · OpenAlex · DuckDuckGo', 'Working', 'Free public knowledge sources.'],
    ['WhatsApp, Telegram, Facebook', 'Planned', 'Needs each platform\'s official business API and approval.'],
    ['Gmail', 'Planned', 'Needs Google OAuth and a verified app.'],
    ['TikTok account tools', 'Planned', 'Needs TikTok developer approval.'],
    ['Brokers and wallets', 'Planned', 'Live trading is not offered. Read-only price data only.'],
    ['Online GPU / AI cloud', 'Planned', 'Needs a paid or sponsored account.']
  ];
  BW.views.connect = {
    show() {
      const root = $('#v-connect');
      root.innerHTML = `<h2 class="gold" style="margin-top:0">Connect</h2>
        <div class="card"><label class="f">Wonder AI backend address</label>
          <div class="row"><input id="cn-url" placeholder="https://your-app.onrender.com" value="${esc(BW.backend())}" inputmode="url"><button class="btn gold sm" id="cn-save">Save</button></div>
          <div class="btns"><button class="btn sm" id="cn-test">Test connection</button><button class="btn sm" id="cn-clear">Clear</button></div>
          <div id="cn-st" style="margin-top:10px"></div></div>
        <h2>Platforms</h2><div class="list">${PLATFORMS.map(p => `<div class="item" style="cursor:default"><div class="row" style="justify-content:space-between"><b>${esc(p[0])}</b><span class="badge" style="margin:0">${p[1]}</span></div><small class="mut">${esc(p[2])}</small></div>`).join('')}</div>`;
      $('#cn-save').onclick = () => { const v = $('#cn-url').value.trim().replace(/\/+$/, ''); if (v && !/^https?:\/\//.test(v)) return BW.toast('Start with https://'); v ? localStorage.setItem('bw_backend', v) : localStorage.removeItem('bw_backend'); BW.cache = {}; BW.toast('Saved'); status(); };
      $('#cn-clear').onclick = () => { localStorage.removeItem('bw_backend'); $('#cn-url').value = ''; BW.toast('Cleared'); status(); };
      $('#cn-test').onclick = status;
      status();
    }
  };
  async function status() {
    const box = $('#cn-st'); if (!box) return;
    if (!BW.backend()) { box.innerHTML = '<p class="mut">Not connected yet. The owner sets the address in the README (step 3).</p>'; return; }
    box.innerHTML = '<span class="spin"></span> Checking…';
    try {
      const j = await BW.api('/api/status', { timeout: 60000 });
      const groups = j.providers || {};
      const lines = Object.entries(groups).map(([type, arr]) => `<div class="kv" style="margin-top:8px"><b class="gold" style="grid-column:1/-1;text-transform:uppercase;font-size:.72rem;letter-spacing:.08em">${esc(type)}</b>${arr.map(r => `<span>${esc(r.name)}</span><b class="${r.ready ? 'ok' : 'mut'}">${r.ready ? 'ready' : (r.enabled ? 'no key' : 'off')}</b>`).join('')}</div>`).join('');
      box.innerHTML = `<p class="ok">Connected · engine ${esc(j.version || '')}</p>${lines}
        <p class="mut" style="font-size:.78rem;margin-top:8px">YouTube key: ${j.youtube ? 'set' : 'not set (public fallback)'} · Saving to GitHub: ${j.github ? 'on' : 'off'}</p>`;
    } catch (e) { box.innerHTML = `<p class="bad">${esc(BW.explain(e))}</p>`; }
  }
})();
