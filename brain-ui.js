/* Show configured backend chat providers as Wonder AI brains in the chat UI. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  async function showBrains() {
    if (!BW.backend()) return BW.toast('Connect the backend to view available AI brains.');
    try {
      const data = await BW.api('/api/status', { timeout: 60000 });
      const brains = (data.providers?.chat || []).filter(p => p.enabled);
      const html = `<h3 class="gold">Wonder AI brains</h3><p class="mut">Configured chat models shown from your backend. Wonder AI tries enabled, ready providers in the API Manager's fallback order. Add your own provider keys in Admin → API Manager; keys stay on the backend.</p><div class="list">${brains.map(p => `<div class="item" style="cursor:default"><div class="row" style="justify-content:space-between"><b>${esc(p.name)}</b><span class="badge ${p.ready ? 'ok' : ''}">${p.ready ? 'ready' : 'not configured'}</span></div><small class="mut">${esc(p.model || '')}${p.note ? ' · ' + esc(p.note) : ''}</small></div>`).join('') || '<p class="mut">No chat providers are configured yet.</p>'}</div><div class="btns"><a class="btn sm" href="admin.html">Manage brains in Admin</a><button class="btn sm" data-go="connect">Connection settings</button></div>`;
      BW.sheet(html, { full: true });
    } catch (e) { BW.toast(BW.explain(e)); }
  }
  function attach() {
    const head = $('.chat-head');
    if (!head || $('#ch-brains')) return;
    const button = document.createElement('button');
    button.className = 'pill'; button.id = 'ch-brains'; button.type = 'button'; button.textContent = 'Brains'; button.title = 'View AI providers connected to Wonder';
    const mode = $('#ch-mode', head);
    mode ? mode.insertAdjacentElement('afterend', button) : head.appendChild(button);
    button.addEventListener('click', showBrains);
  }
  new MutationObserver(attach).observe(document.body, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', attach);
  attach();
})();
