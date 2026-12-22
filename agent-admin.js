/* Wonder Admin — online agent control and human-reviewed publishing. */
(function () {
  'use strict';
  const BW = window.BW;
  if (!BW || window.__BA_AGENT_ADMIN__) return;
  window.__BA_AGENT_ADMIN__ = true;
  const esc = BW.esc || (s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c])));
  let busy = false;

  function installTab() {
    const tabs = document.getElementById('a-tabs');
    if (!tabs || tabs.querySelector('[data-t="agent-control"]')) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.t = 'agent-control';
    button.textContent = 'AI Agents';
    tabs.appendChild(button);
  }

  async function api(path, options) {
    return BW.api(path, options || {});
  }

  function candidateCard(item) {
    const status = item.status || 'pending_review';
    const disabled = status !== 'pending_review' ? 'disabled' : '';
    return '<article class="card" style="margin:10px 0">' +
      '<div class="row" style="justify-content:space-between;gap:8px"><label style="display:flex;gap:8px;align-items:flex-start;min-width:0">' +
      '<input type="checkbox" data-agent-candidate="' + esc(item.id) + '" ' + disabled + '>' +
      '<b>' + esc(item.title || 'Untitled resource') + '</b></label><span class="badge">' + esc(status.replace('_',' ')) + '</span></div>' +
      '<p class="mut" style="margin:8px 0">' + esc(item.source || 'source unknown') + ' · ' + esc(item.publisher || '') + '</p>' +
      '<p>' + esc(item.snippet || '') + '</p>' +
      '<p class="mut" style="font-size:.8rem">Topic: ' + esc(item.topic || '') + ' · Evidence: ' + esc(item.evidence_type || 'web result') +
      ' · Licence: ' + esc(item.licence || 'not supplied; check publisher') + '</p>' +
      '<a href="' + esc(item.url || '#') + '" target="_blank" rel="noopener noreferrer">Open original source ↗</a></article>';
  }

  async function render() {
    const body = document.getElementById('a-body');
    if (!body) return;
    body.innerHTML = '<div class="banner">Loading the online agent service and review queue…</div>';
    try {
      const state = await api('/api/admin/agent-control');
      body.innerHTML =
        '<section class="card"><span class="badge">BARANGEL INTELLIGENCE · ONLINE</span>' +
        '<h2 class="gold">Wonder Agent Control Centre</h2>' +
        '<p>Online research agents use the Vercel AI SDK and public source indexes. They prepare candidates; they do not silently change public content or site settings.</p>' +
        '<div class="grid">' +
        '<div><b>AI SDK</b><p class="mut">' + (state.sdk_available ? 'Available · ' + esc(state.sdk_version) : 'Not installed in this deployment') + '</p></div>' +
        '<div><b>Model</b><p class="mut">' + esc(state.model || 'not configured') + '</p></div>' +
        '<div><b>Authentication</b><p class="mut">' + esc(state.gateway_auth || 'not detected') + '</p></div>' +
        '<div><b>Staging storage</b><p class="mut">' + esc(state.storage || 'unavailable') + '</p></div>' +
        '</div><p class="mut">Python ' + esc(state.python_version || 'unknown') + ' · ' + Number(state.pending_count || 0) + ' pending candidates. ' + esc(state.free_model_note || '') + '</p>' +
        (state.storage_error ? '<p class="bad">' + esc(state.storage_error) + '</p>' : '') +
        '<p class="mut">The default model is listed at zero token price, but provider quotas and access can change. The agent searches public metadata and short snippets only. Do not enter personal or confidential information; the selected model provider may retain prompts under its own terms.</p></section>' +
        '<section class="card" style="margin-top:12px"><h3 class="gold">Research Scout</h3>' +
        '<label class="f" for="ba-agent-topic">Research topic</label><input id="ba-agent-topic" maxlength="500" value="Hands-on mechanical engineering projects, practical automotive learning and STEM resources">' +
        '<label class="f" for="ba-agent-role">Specialist agent</label><select id="ba-agent-role">' +
        ((state.agents || []).map(a => '<option value="' + esc(a.id) + '">' + esc(a.name) + ' — ' + esc(a.role || '') + '</option>').join('') || '<option value="ba-research-intelligence">Research Intelligence</option>') +
        '</select>' +
        '<label class="f" for="ba-agent-discipline">Priority discipline</label><select id="ba-agent-discipline"><option>Engineering & STEM</option><option>Mechanical engineering and automotive</option><option>Manufacturing, fabrication and craft</option><option>AI, Python and computing</option><option>Energy, water and agriculture technology</option><option>African innovation and technology heritage</option><option>Mathematics, physics and other sciences</option><option>Bible, craft and historical technology</option></select>' +
        '<div class="btns"><button class="btn gold" id="ba-agent-run" ' + (busy || !state.sdk_available ? 'disabled' : '') + '>Run online research agent</button><button class="btn" id="ba-agent-refresh">Refresh queue</button></div>' +
        '<p class="mut" id="ba-agent-run-state" aria-live="polite"></p><div id="ba-agent-report"></div></section>' +
        '<section class="card" style="margin-top:12px"><div class="row" style="justify-content:space-between"><h3 class="gold">Content review queue</h3><span class="mut">' + Number(state.candidates?.length || 0) + ' records</span></div>' +
        '<p class="mut">Review each publisher and original page. Approval publishes only the selected resource links and metadata to the shared Learning Resources catalogue.</p>' +
        '<div class="btns"><button class="btn gold" id="ba-agent-approve">Approve selected & publish</button><button class="btn" id="ba-agent-reject">Reject selected</button></div>' +
        '<div id="ba-agent-candidates">' + ((state.candidates || []).slice().reverse().map(candidateCard).join('') || '<p class="mut">No candidates yet. Run the Research Scout to begin.</p>') + '</div></section>';
      bindActions(body);
    } catch (error) {
      body.innerHTML = '<div class="banner bad">Could not load Agent Control Centre: ' + esc(BW.explain(error)) + '</div><button class="btn" id="ba-agent-retry">Retry</button>';
      const retry = body.querySelector('#ba-agent-retry');
      if (retry) retry.onclick = render;
    }
  }

  function selectedIds(body) {
    return [...body.querySelectorAll('[data-agent-candidate]:checked')].map(x => x.dataset.agentCandidate);
  }

  function bindActions(body) {
    const run = body.querySelector('#ba-agent-run');
    if (run) run.onclick = async () => {
      if (busy) return;
      const topic = body.querySelector('#ba-agent-topic').value.trim();
      const discipline = body.querySelector('#ba-agent-discipline').value;
      const agent_id = body.querySelector('#ba-agent-role')?.value || 'ba-research-intelligence';
      if (topic.length < 3) return BW.toast('Enter a research topic first.');
      busy = true;
      run.disabled = true;
      body.querySelector('#ba-agent-run-state').textContent = 'The online agent is searching sources and preparing a review report…';
      try {
        const result = await api('/api/admin/agent-control/run', {method:'POST', body:{topic, discipline, agent_id}, timeout:150000});
        body.querySelector('#ba-agent-run-state').textContent =
          'Research complete. ' + result.added + ' new candidates staged. Nothing has been published.';
        const reportHtml = '<div class="banner">' + esc(result.report || 'The agent returned source records without a written report.') + '</div>' +
          (result.persistence?.persistent ? '<p class="mut">Saved to the separate GitHub staging branch.</p>' : '<p class="mut">Saved to temporary backend storage only; configure GitHub publishing for durable staging.</p>');
        await render();
        const reportSlot = body.querySelector('#ba-agent-report');
        if (reportSlot) reportSlot.innerHTML = reportHtml;
      } catch (error) {
        body.querySelector('#ba-agent-run-state').textContent = BW.explain(error);
      } finally {
        busy = false;
        const button = body.querySelector('#ba-agent-run');
        if (button) button.disabled = false;
      }
    };
    const refresh = body.querySelector('#ba-agent-refresh');
    if (refresh) refresh.onclick = render;
    const approve = body.querySelector('#ba-agent-approve');
    if (approve) approve.onclick = async () => {
      const ids = selectedIds(body);
      if (!ids.length) return BW.toast('Select at least one pending candidate.');
      if (!confirm('Publish the selected resource links to the shared Learning Resources catalogue?')) return;
      approve.disabled = true;
      try {
        const result = await api('/api/admin/agent-control/approve', {method:'POST', body:{ids}, timeout:90000});
        BW.toast(result.message || ('Published ' + result.published + ' resources.'));
        await render();
      } catch (error) {
        approve.disabled = false;
        BW.toast('Publishing failed: ' + BW.explain(error));
      }
    };
    const reject = body.querySelector('#ba-agent-reject');
    if (reject) reject.onclick = async () => {
      const ids = selectedIds(body);
      if (!ids.length) return BW.toast('Select candidates to reject.');
      try {
        const result = await api('/api/admin/agent-control/reject', {method:'POST', body:{ids}});
        BW.toast('Rejected ' + result.rejected + ' candidates.');
        await render();
      } catch (error) { BW.toast('Could not update the queue: ' + BW.explain(error)); }
    };
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-t="agent-control"]');
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    event.stopImmediatePropagation();
    document.querySelectorAll('#a-tabs [data-t]').forEach(x => x.classList.toggle('on', x === button));
    render();
  }, true);

  const observer = new MutationObserver(installTab);
  observer.observe(document.documentElement, {childList:true, subtree:true});
  installTab();
  window.BA_AGENT_ADMIN = {render, installTab};
})();