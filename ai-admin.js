/* Secure AI-assisted content drafts for barAngel Admin.
   Generated content is only published after the owner reviews it and presses Save. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  const PAGES = ['site', 'technology', 'universe', 'feed', 'kingdom', 'university', 'images'];
  let page = 'technology', current = null;

  function install() {
    const root = $('#a-root');
    if (!root) return;
    const tabs = $('#a-tabs', root);
    if (!tabs) return;
    if (!$('#a-ai-tab', tabs)) {
      const b = document.createElement('button');
      b.id = 'a-ai-tab'; b.dataset.aiAdmin = '1'; b.textContent = 'AI Admin';
      tabs.appendChild(b);
    }
  }
  function show() {
    const body = $('#a-body');
    if (!body) return;
    body.innerHTML = `<div class="banner"><b>AI content assistant.</b> Use the connected Wonder AI provider chain to draft a complete JSON update. Nothing is published until you review the draft and choose Save.</div>
      <div class="card">
        <label class="f" for="ai-page">Content area</label>
        <select id="ai-page">${PAGES.map(p => `<option value="${p}" ${p === page ? 'selected' : ''}>${esc(p)}</option>`).join('')}</select>
        <label class="f" for="ai-task">What should the AI change?</label>
        <textarea id="ai-task" rows="3" placeholder="For example: expand the technology page with hands-on smart-farming workshops while keeping the existing content structure."></textarea>
        <div class="btns"><button class="btn" id="ai-load">Load current content</button><button class="btn gold" id="ai-generate">Draft with Wonder AI</button></div>
      </div>
      <p class="mut" style="font-size:.82rem">Provider routing follows the enabled chat-provider order in API Manager. API keys stay on your backend.</p>
      <label class="f" for="ai-json">Review and edit the JSON draft before publishing</label>
      <textarea id="ai-json" rows="18" spellcheck="false" style="font-family:monospace;font-size:.8rem"></textarea>
      <div class="btns"><button class="btn" id="ai-check">Check JSON</button><button class="btn gold" id="ai-save">Save and publish</button></div>
      <div id="ai-state" class="mut" style="margin-top:8px"></div>`;
    $('#ai-page').onchange = e => { page = e.target.value; load(); };
    $('#ai-load').onclick = load;
    $('#ai-check').onclick = check;
    $('#ai-generate').onclick = generate;
    $('#ai-save').onclick = save;
    load();
  }
  async function load() {
    page = $('#ai-page')?.value || page;
    const out = $('#ai-json'); if (!out) return;
    const status = $('#ai-state'); status.textContent = 'Loading current ' + page + ' content…';
    try {
      current = await BW.data(page, page === 'site' ? {} : []);
      out.value = JSON.stringify(current, null, 2);
      status.textContent = 'Loaded ' + page + '. Add instructions and generate a draft, or edit the JSON directly.';
    } catch (e) { status.textContent = BW.explain(e); }
  }
  function parseDraft() {
    const value = JSON.parse($('#ai-json').value);
    if (!Array.isArray(value) && (!value || typeof value !== 'object')) throw new Error('Use a JSON object or array.');
    return value;
  }
  function check() {
    try { parseDraft(); $('#ai-state').textContent = 'Valid JSON. Review it before publishing.'; }
    catch (e) { $('#ai-state').textContent = 'JSON error: ' + e.message; }
  }
  async function generate() {
    const task = $('#ai-task').value.trim();
    if (!task) return BW.toast('Describe the content change first.');
    if (!BW.backend()) return BW.toast('Connect the backend in More → Connect first.');
    const button = $('#ai-generate'), state = $('#ai-state'); button.disabled = true;
    state.textContent = 'Wonder AI is preparing a draft…';
    try {
      const base = current ?? parseDraft();
      const instruction = `You are barAngel's careful website content editor. Return ONLY valid JSON (an object or array), without markdown fences or commentary. Produce a complete replacement for the selected dataset, preserving its existing data shape and useful content. Do not invent claims about completed projects; label concepts and planned workshops honestly. Dataset: ${page}. Owner's requested change: ${task}. Existing dataset: ${JSON.stringify(base).slice(0, 18000)}`;
      const result = await BW.api('/api/chat', { body: { mode: 'general', messages: [{ role: 'user', content: instruction }], max_tokens: 2400 } });
      let json;
      try { json = JSON.parse(String(result.reply).replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
      catch (_) { json = BW.parseJSON(result.reply); }
      if (!Array.isArray(json) && (!json || typeof json !== 'object')) throw new Error('AI did not return a JSON object or array.');
      $('#ai-json').value = JSON.stringify(json, null, 2);
      current = json;
      state.textContent = `Draft from ${result.provider || 'Wonder AI'}. Review and edit it, then press Save and publish when ready.`;
    } catch (e) { state.textContent = 'Could not make a draft: ' + BW.explain(e); }
    finally { button.disabled = false; }
  }
  async function save() {
    let value;
    try { value = parseDraft(); } catch (e) { return BW.toast('Fix the JSON first: ' + e.message); }
    if (!confirm(`Publish the reviewed ${page} content?`)) return;
    const button = $('#ai-save'), state = $('#ai-state'); button.disabled = true;
    state.textContent = 'Saving…';
    try {
      const result = await BW.api('/api/admin/data/' + page, { method: 'PUT', body: value });
      current = value; BW.cache[page] = value;
      state.textContent = result.note || 'Saved.';
      BW.toast(result.note || 'Content saved');
    } catch (e) { state.textContent = 'Save failed: ' + BW.explain(e); }
    finally { button.disabled = false; }
  }

  document.addEventListener('click', e => {
    const tab = e.target.closest('[data-ai-admin]');
    if (!tab) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
    install();
    BW.$$('#a-tabs [data-t], #a-tabs [data-ai-admin]').forEach(x => x.classList.toggle('on', x === tab));
    show();
  }, true);
  new MutationObserver(install).observe($('#a-root') || document.body, { childList: true, subtree: true });
  document.addEventListener('DOMContentLoaded', install);
  install();
})();
