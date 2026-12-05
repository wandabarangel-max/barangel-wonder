/* Admin maintenance assistant. It uses the configured backend chat provider chain;
   replies are advisory only and never edit or publish site files. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  let turns = [];
  let busy = false;

  function install() {
    const root = $('#a-root');
    const tabs = $('#a-tabs', root);
    if (!tabs || $('#a-maintenance-tab', tabs)) return;
    const tab = document.createElement('button');
    tab.id = 'a-maintenance-tab';
    tab.type = 'button';
    tab.dataset.maintenanceAdmin = '1';
    tab.textContent = 'Maintenance AI';
    tabs.appendChild(tab);
  }

  function render() {
    const body = $('#a-body');
    if (!body) return;
    body.innerHTML = `<div class="banner"><b>Site maintenance assistant.</b> Ask for troubleshooting, deployment guidance, or help understanding this site. It uses the backend's configured chat-provider fallback chain. It provides advice only; it cannot change files or publish anything.</div>
      <div class="card">
        <div class="row" style="justify-content:space-between"><b>Connected AI services</b><button class="btn sm" id="maint-check">Check backend</button></div>
        <p class="mut" style="font-size:.82rem;margin-top:8px">Configure API keys and OpenAI-compatible providers in the API Manager. Grok and OpenAI API-compatible endpoints can be configured there. Claude may require an adapter not currently supported. Claude Code and GitHub Copilot are coding products, not drop-in chat API endpoints; this panel does not claim direct integration with them.</p>
        <div id="maint-status" class="mut" style="margin-top:8px"></div>
      </div>
      <div class="card" style="padding:0;overflow:hidden">
        <div id="maint-messages" aria-live="polite" style="height:min(48dvh,460px);min-height:220px;overflow:auto;padding:12px;display:flex;flex-direction:column;gap:8px"></div>
        <form id="maint-form" class="composer">
          <textarea id="maint-input" rows="2" maxlength="4000" placeholder="Ask about a site error, deployment, provider setup, or maintenance task…" aria-label="Message the maintenance assistant"></textarea>
          <button class="btn gold" id="maint-send" type="submit">Send</button>
        </form>
      </div>
      <p class="mut" style="font-size:.78rem;margin-top:8px">Do not paste API keys, passwords, access tokens, or other secrets into this chat. Conversations are kept only for this page session.</p>`;
    const messages = $('#maint-messages');
    messages.innerHTML = '<div class="msg ai"><div class="md">I can help diagnose site issues and explain safe maintenance steps. I will not make changes on your behalf.</div></div>' + turns.map(turnHTML).join('');
    messages.scrollTop = messages.scrollHeight;
    $('#maint-form').onsubmit = send;
    $('#maint-check').onclick = checkBackend;
    if (busy) setBusy(true);
  }

  function turnHTML(turn) {
    return `<div class="msg ${turn.role === 'user' ? 'user' : 'ai'}"><div class="md">${turn.role === 'assistant' ? BW.md(turn.content) : esc(turn.content).replace(/\n/g, '<br>')}</div>${turn.provider ? `<small class="mut">Provider: ${esc(turn.provider)}</small>` : ''}</div>`;
  }

  function setBusy(value) {
    busy = value;
    const input = $('#maint-input'), button = $('#maint-send');
    if (input) input.disabled = value;
    if (button) { button.disabled = value; button.textContent = value ? 'Thinking…' : 'Send'; }
  }

  async function send(event) {
    event.preventDefault();
    if (busy) return;
    const input = $('#maint-input');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';
    turns.push({ role: 'user', content: text });
    turns = turns.slice(-12);
    render();
    setBusy(true);
    try {
      const systemAgent = {
        id: 'admin-maintenance',
        name: 'barAngel Site Maintenance Assistant',
        role: 'Read-only website maintenance helper for the authenticated site owner.',
        prompt: 'Help maintain the barAngel Wonder AI website. Diagnose symptoms from information the owner provides, ask concise follow-up questions if needed, and suggest safe, reversible steps. You cannot inspect files unless provided in the chat, execute commands, access provider dashboards, modify repositories, or publish changes. Never claim to have performed an action. Never ask the user to paste API keys, passwords, tokens, or other secrets. Distinguish facts from guesses. For any proposed code edit, explain which file and show a small patch or instructions; wait for explicit owner approval before any changes.'
      };
      const response = await BW.api('/api/chat', {
        body: {
          mode: 'code',
          agent: systemAgent,
          messages: turns.map(({ role, content }) => ({ role, content: content.slice(0, 3500) })),
          max_tokens: 1200
        },
        timeout: 90000
      });
      turns.push({ role: 'assistant', content: response.reply || 'The assistant returned an empty reply.', provider: response.provider || '' });
    } catch (error) {
      turns.push({ role: 'assistant', content: 'Could not reach the maintenance assistant: ' + BW.explain(error) });
    } finally {
      setBusy(false);
      render();
    }
  }

  async function checkBackend() {
    const state = $('#maint-status');
    if (!state) return;
    state.textContent = 'Checking backend…';
    try {
      const result = await BW.api('/api/admin/status', { timeout: 60000 });
      const ready = (result.apis || []).filter(api => api.type === 'chat' && api.ready).map(api => api.name);
      state.textContent = ready.length ? `Admin session valid. Ready chat providers: ${ready.join(', ')}.` : 'Admin session valid, but no chat providers are ready. Configure one in API Manager.';
    } catch (error) {
      state.textContent = 'Backend check failed: ' + BW.explain(error);
    }
  }

  document.addEventListener('click', event => {
    const tab = event.target.closest('[data-maintenance-admin]');
    if (!tab) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    install();
    BW.$$('#a-tabs [data-t], #a-tabs [data-ai-admin], #a-tabs [data-maintenance-admin]').forEach(item => item.classList.toggle('on', item === tab));
    render();
  }, true);

  const observer = new MutationObserver(install);
  observer.observe($('#a-root') || document.body, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', install);
  install();
})();
