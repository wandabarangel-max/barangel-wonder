/* barAngel Wonder AI - Money and Connect. Connect controls are deliberately hidden for casual users. */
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
      const rates = f.rates || {};
      box.innerHTML = `<div class="kv">${COINS.map(([id, sym]) => {
        const d = c[id] || {}, change = d.usd_24h_change;
        return `<span>${sym}</span><b>$${d.usd ? d.usd.toLocaleString() : '–'} <small>${Number.isFinite(change) ? change.toFixed(2) + '%' : ''}</small></b>`;
      }).join('')}</div><h2 style="font-size:1rem">Currency (1 USD)</h2><div class="kv">${PAIRS.map(p => `<span>${p}</span><b>${rates[p] ? rates[p].toLocaleString(undefined, { maximumFractionDigits: 2 }) : '–'}</b>`).join('')}</div><p class="mut" style="font-size:.78rem;margin-top:8px">Prices from CoinGecko and open.er-api.com. Live feeds can lag; not trading advice.</p>`;
    } catch (e) {
      box.innerHTML = '<p class="mut">Prices are unavailable right now. Try again in a minute.</p>';
    }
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
        const account = +$('#pc-a').value, risk = +$('#pc-r').value, entry = +$('#pc-e').value, stop = +$('#pc-s').value;
        const perUnit = Math.abs(entry - stop);
        if (!perUnit) { $('#pc-o').textContent = 'Entry and stop must differ.'; return; }
        const riskAmount = account * risk / 100, units = riskAmount / perUnit;
        $('#pc-o').innerHTML = `Risk amount <b class="gold">${riskAmount.toFixed(2)}</b> · Units <b class="gold">${units.toFixed(2)}</b> · Position value <b>${(units * entry).toFixed(2)}</b>`;
      };
      ['pc-a', 'pc-r', 'pc-e', 'pc-s'].forEach(id => $('#' + id).addEventListener('input', calc));
      calc();
      root.onclick = e => {
        const button = e.target.closest('[data-i]'); if (!button) return;
        const topic = TOPICS[+button.dataset.i];
        BW.chat.open({ name: topic[0], mode: 'money', prompt: `Teach me ${topic[0]} practically: ${topic[1]}. Start with the basics and end with one practice exercise and a risk note.`, send: true });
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
  const TAP_WINDOW_MS = 1800;
  let tapCount = 0, tapTimer = null;

  // Keep the existing public information, but never render or expose the Connect view
  // until the owner has unlocked it in this browser session.
  const connectView = {
    show() {
      const root = $('#v-connect');
      if (sessionStorage.getItem(UNLOCK_KEY) !== '1') {
        root.replaceChildren();
        BW.go('home');
        return;
      }
      renderConnect(root);
    }
  };

  function renderConnect(root) {
    root.innerHTML = `<h2 class="gold">Connect</h2>
      <div class="card" id="cn-settings">
        <div class="row" style="justify-content:space-between"><b>Connection settings</b><button class="btn sm" id="cn-lock">Lock</button></div>
        <label class="f" for="cn-url">Wonder AI backend address</label>
        <div class="row"><input id="cn-url" placeholder="https://your-app.onrender.com" value="${esc(BW.backend())}" inputmode="url"><button class="btn gold sm" id="cn-save">Save</button></div>
        <div class="btns"><button class="btn sm" id="cn-test">Test connection</button><button class="btn sm" id="cn-clear">Clear saved address</button></div>
        <div id="cn-st" style="margin-top:10px"></div>
        <p class="mut" style="font-size:.78rem;margin-top:8px">Saved in this browser only. The password prompt is a casual-use deterrent, not encryption.</p>
      </div>
      <h2>Platforms</h2><div class="list">${PLATFORMS.map(p => `<div class="item" style="cursor:default"><div class="row" style="justify-content:space-between"><b>${esc(p[0])}</b><span class="badge">${esc(p[1])}</span></div><small>${esc(p[2])}</small></div>`).join('')}</div>`;
    $('#cn-lock').onclick = () => {
      sessionStorage.removeItem(UNLOCK_KEY);
      root.replaceChildren();
      BW.go('home');
      BW.toast('Connection settings locked');
    };
    $('#cn-save').onclick = () => {
      const address = $('#cn-url').value.trim().replace(/\/+$/, '');
      if (address && !/^https?:\/\//.test(address)) return BW.toast('Start with https://');
      if (address) localStorage.setItem('bw_backend', address);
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

  function passwordPrompt() {
    const sheet = BW.sheet(`<h3>Owner access</h3>
      <p class="mut" style="margin-bottom:10px">Enter the password to open Connect.</p>
      <form id="cn-login-form">
        <label class="f" for="cn-password">Password</label>
        <input id="cn-password" type="password" autocomplete="off" required>
        <div id="cn-login-error" class="bad" role="alert" style="margin-top:8px"></div>
        <div class="btns"><button class="btn gold" type="submit">Unlock</button></div>
      </form>`);
    $('#cn-password', sheet).focus();
    $('#cn-login-form', sheet).onsubmit = event => {
      event.preventDefault();
      if ($('#cn-password', sheet).value !== OWNER_PASSWORD) {
        $('#cn-login-error', sheet).textContent = 'Incorrect password.';
        $('#cn-password', sheet).value = '';
        $('#cn-password', sheet).focus();
        return;
      }
      sessionStorage.setItem(UNLOCK_KEY, '1');
      sheet.close();
      BW.go('connect');
      BW.toast('Connect unlocked for this session');
    };
  }

  BW.views.connect = connectView;

  // Remove Connect from ordinary navigation/tiles and make it inaccessible by direct
  // route until unlocked. It is entered through five quick taps on the More heading.
  const style = document.createElement('style');
  style.textContent = '.tile[data-go="connect"],#nav [data-v="connect"]{display:none!important}';
  document.head.appendChild(style);

  const originalSheet = BW.sheet;
  BW.sheet = function (html, options) {
    const sheet = originalSheet.call(this, html, options);
    const heading = [...sheet.querySelectorAll('.sheet h3')].find(el => el.textContent.trim() === 'More');
    if (heading) {
      heading.title = '';
      heading.style.cursor = 'default';
      heading.style.userSelect = 'none';
      heading.addEventListener('click', () => {
        tapCount++;
        clearTimeout(tapTimer);
        tapTimer = setTimeout(() => { tapCount = 0; }, TAP_WINDOW_MS);
        if (tapCount < 5) return;
        tapCount = 0;
        clearTimeout(tapTimer);
        if (sessionStorage.getItem(UNLOCK_KEY) !== '1') passwordPrompt();
        else { sheet.close(); BW.go('connect'); }
      });
    }
    return sheet;
  };

  async function status() {
    const box = $('#cn-st'); if (!box) return;
    if (!BW.backend()) { box.innerHTML = '<p class="mut">No backend address is configured.</p>'; return; }
    box.innerHTML = '<span class="spin"></span> Checking…';
    try {
      const result = await BW.api('/api/status', { timeout: 60000 });
      const groups = result.providers || {};
      const rows = Object.entries(groups).map(([type, providers]) => `<div class="kv" style="margin-top:8px"><b class="gold" style="grid-column:1/-1;text-transform:uppercase;font-size:.72rem;letter-spacing:.08em">${esc(type)}</b>${providers.map(provider => `<span>${esc(provider.name)}</span><b class="${provider.ready ? 'ok' : 'mut'}">${provider.ready ? 'Ready' : 'Not configured'}</b>`).join('')}</div>`).join('');
      box.innerHTML = `<p class="ok">Connected · engine ${esc(result.version || '')}</p>${rows}<p class="mut" style="font-size:.78rem;margin-top:8px">YouTube key: ${result.youtube ? 'set' : 'not set (public fallback)'} · Saving to GitHub: ${result.github ? 'on' : 'off'}</p>`;
    } catch (error) {
      box.innerHTML = `<p class="bad">${esc(BW.explain(error))}</p>`;
    }
  }
})();
