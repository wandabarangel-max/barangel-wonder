/* Admin integrations panel for Metricool and Gmail. */
(function () {
  const BW = window.BW, $ = BW.$, esc = BW.esc;
  function install() {
    const tabs = $("#a-tabs", $("#a-root"));
    if (!tabs || $("#a-integrations-tab", tabs)) return;
    const b = document.createElement("button");
    b.id = "a-integrations-tab"; b.dataset.integrationsAdmin = "1";
    b.textContent = "Integrations"; tabs.appendChild(b);
  }
  function panel() {
    const body = $("#a-body"); if (!body) return;
    body.innerHTML = '<div class="banner"><b>Private account connections.</b> Credentials are sent to the authenticated backend and encrypted before storage. They are never placed in public JavaScript or returned to this page. A persistent backend disk or encrypted GitHub vault backup is needed to survive backend replacement.</div>' +
      '<section class="card"><div class="row" style="justify-content:space-between"><h3 class="gold">Metricool · Social Intelligence</h3><span id="mi-status" class="badge">Checking…</span></div>' +
      '<p class="mut">Your Metricool brand is already linked to Instagram, TikTok and YouTube. Wonder needs its own Metricool REST API token; this is separate from the Metricool connection inside ChatGPT. Metricool API access is available on Advanced and Custom plans.</p>' +
      '<div class="kv"><span>Instagram</span><b>@bar_angel_fire</b><span>TikTok</span><b>@barangel.7</b><span>Facebook</span><b>Connect in Metricool first</b><span>YouTube</span><b>Connected channel</b></div>' +
      '<label class="f">Metricool API access token</label><input id="mi-token" type="password" autocomplete="new-password" placeholder="Paste token from Metricool → Account Settings → API">' +
      '<div class="row"><div style="flex:1"><label class="f">Metricool user ID</label><input id="mi-user" value="7249893" inputmode="numeric"></div><div style="flex:1"><label class="f">Brand ID (blogId)</label><input id="mi-blog" value="9088962" inputmode="numeric"></div></div>' +
      '<div class="btns"><button class="btn gold" id="mi-save">Save encrypted connection</button><button class="btn" id="mi-test">Test Metricool</button><button class="btn" id="mi-load">Load last 30 days</button><button class="btn" id="mi-schedule">Upcoming schedule</button></div><div id="mi-result" class="mut" aria-live="polite"></div><div id="mi-content"></div></section>' +
      '<section class="card"><h3 class="gold">Social post composer · Draft only</h3><p class="mut">Create a draft in Metricool for review. This will not publish automatically. Instagram and TikTok require public media URLs; Facebook also supports text-only posts.</p>' +
      '<label class="f">Post text / caption</label><textarea id="mp-text" rows="4" maxlength="5000" placeholder="Write your post…"></textarea>' +
      '<label class="f">Public media URLs (comma-separated; required for Instagram/TikTok)</label><input id="mp-media" placeholder="https://…/image.jpg, https://…/video.mp4">' +
      '<label class="f">Planner date and time (Kampala)</label><input id="mp-date" type="datetime-local">' +
      '<div class="row" style="gap:14px;flex-wrap:wrap"><label><input type="checkbox" id="mp-facebook"> Facebook</label><label><input type="checkbox" id="mp-instagram"> Instagram</label><label><input type="checkbox" id="mp-tiktok"> TikTok</label></div>' +
      '<div class="btns"><button class="btn gold" id="mp-save">Save as Metricool draft</button></div><div id="mp-result" class="mut" aria-live="polite"></div></section>' +
      '<section class="card"><div class="row" style="justify-content:space-between"><h3 class="gold">Gmail · Personal Office</h3><span id="gm-status" class="badge">Checking…</span></div>' +
      '<p class="mut">Connect with Google OAuth. Wonder can search your mailbox and create drafts. It will not send messages automatically.</p>' +
      '<label class="f">Google OAuth Client ID</label><input id="gm-client" autocomplete="off" placeholder="Google OAuth client ID"><label class="f">Google OAuth Client Secret</label><input id="gm-secret" type="password" autocomplete="new-password" placeholder="Google OAuth client secret">' +
      '<p class="mut" style="font-size:.8rem">Register this exact redirect URI in Google Cloud Console → OAuth client → Authorized redirect URIs:</p><code id="gm-redirect" style="display:block;overflow-wrap:anywhere"></code>' +
      '<div class="btns"><button class="btn gold" id="gm-save">Save encrypted OAuth settings</button><button class="btn" id="gm-connect">Connect Gmail</button><button class="btn" id="gm-check">Check Gmail</button></div><div id="gm-result" class="mut" aria-live="polite"></div>' +
      '<h4>Search Gmail</h4><div class="row"><input id="gm-query" placeholder="e.g. newer_than:30d subject:project"><button class="btn sm" id="gm-search">Search</button></div><div id="gm-messages"></div>' +
      '<h4>Create a draft</h4><label class="f">Recipient email</label><input id="gm-to" type="email" placeholder="recipient@example.com"><label class="f">Subject</label><input id="gm-subject" placeholder="Email subject"><label class="f">Message</label><textarea id="gm-body" rows="4" placeholder="Write your message…"></textarea><div class="btns"><button class="btn gold" id="gm-draft">Create Gmail draft</button></div></section>' +
      '<section class="card"><h3 class="gold">Creator & competitor research</h3><p class="mut">Research public creators in African engineering, DIY technology, AI, robotics, manufacturing and innovation. This does not access private creator analytics or claim their accounts belong to barAngel.</p>' +
      '<label class="f">Research topic or creator</label><input id="cr-query" placeholder="African DIY engineering creators building low-cost machines"><div class="btns"><button class="btn gold" id="cr-run">Research creators</button></div><div id="cr-result"></div></section>';
    $("#gm-redirect").textContent = (BW.backend() || "YOUR_BACKEND_URL") + "/api/integrations/gmail/callback";
    $("#mi-save").onclick = saveConfig; $("#gm-save").onclick = saveConfig;
    $("#mi-test").onclick = testMetricool; $("#mi-load").onclick = loadInsights; $("#mi-schedule").onclick = loadSchedule; $("#mp-save").onclick = createMetricoolDraft;
    $("#gm-connect").onclick = connectGmail; $("#gm-check").onclick = checkGmail;
    $("#gm-search").onclick = searchGmail; $("#gm-draft").onclick = createDraft;
    $("#cr-run").onclick = creatorResearch; refreshStatus();
  }
  async function refreshStatus() {
    try {
      const s = await BW.api("/api/integrations/status");
      $("#mi-status").textContent = s.metricool.configured ? "API configured" : "API token needed";
      $("#gm-status").textContent = s.gmail.connected ? "Connected" : (s.gmail.oauth_configured ? "Ready to authorize" : "OAuth setup needed");
      if (s.gmail.redirect_uri) $("#gm-redirect").textContent = s.gmail.redirect_uri;
      $("#gm-result").textContent = s.gmail.email ? "Connected mailbox: " + s.gmail.email : "";
      $("#mi-result").textContent = (!s.vault.encryption_ready ? "Before saving credentials, set a private INTEGRATION_VAULT_KEY (32+ characters) or SECRET_KEY in backend environment. " : (s.vault.github_persistence_available ? "Encrypted vault backup is available. " : "Encrypted vault is stored on this backend; persistent disk recommended. ")) + (s.metricool.account.youtube_api_configured ? "YouTube Data API key is configured." : "YouTube video analytics also needs YOUTUBE_KEY in backend environment.");
      if (s.metricool.configured) $("#mi-token").placeholder = "Saved securely — leave blank to keep";
    } catch (e) { $("#mi-status").textContent = "Backend unavailable"; $("#gm-status").textContent = "Backend unavailable"; $("#mi-result").textContent = BW.explain(e); }
  }
  async function saveConfig() {
    const button = document.activeElement; if (button) button.disabled = true;
    try {
      const result = await BW.api("/api/integrations/config", { body: {
        metricool_api_token: $("#mi-token").value.trim(), metricool_user_id: $("#mi-user").value.trim(), metricool_blog_id: $("#mi-blog").value.trim(),
        google_client_id: $("#gm-client").value.trim(), google_client_secret: $("#gm-secret").value.trim()
      }});
      $("#mi-token").value = ""; $("#gm-secret").value = "";
      $("#mi-result").textContent = result.message + (result.persisted ? " Encrypted backup saved." : " Runtime copy saved; persistent disk recommended.");
      $("#gm-result").textContent = "OAuth settings saved securely."; await refreshStatus();
    } catch (e) { $("#mi-result").textContent = "Save failed: " + BW.explain(e); }
    finally { if (button) button.disabled = false; }
  }
  async function testMetricool() {
    const out = $("#mi-result"); out.textContent = "Testing Metricool API…";
    try { const r = await BW.api("/api/integrations/metricool/test"); out.textContent = "Metricool API connected. " + r.brand_count + " brand(s) returned. " + (r.brands || []).map(x => x.name + " (" + x.id + ")").join(", "); await refreshStatus(); }
    catch (e) { out.textContent = "Metricool test failed: " + BW.explain(e); }
  }
  function dateRange() {
    const to = new Date(), from = new Date(to.getTime() - 29 * 86400000);
    const fmt = d => { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate()) + "T00:00:00+03:00"; };
    return { from: fmt(from), to: fmt(to).replace("T00:00:00", "T23:59:59") };
  }
  async function loadInsights() {
    const out = $("#mi-result"), holder = $("#mi-content"); out.textContent = "Loading social analytics…"; holder.innerHTML = "";
    try {
      const range = dateRange();
      const data = await BW.api("/api/integrations/metricool/insights?from=" + encodeURIComponent(range.from) + "&to=" + encodeURIComponent(range.to) + "&timezone=Africa%2FKampala");
      const names = [["instagram_feed_posts","Instagram feed posts"],["instagram_reels","Instagram reels"],["instagram_stories","Instagram stories"],["tiktok_videos","TikTok videos"],["youtube_videos","YouTube videos"]];
      holder.innerHTML = names.map(pair => {
        const rows = data.content[pair[0]] || [];
        return '<div class="card" style="margin:8px 0"><b>' + esc(pair[1]) + '</b><p class="gold">' + rows.length + ' items returned</p>' +
          rows.slice(0,5).map(item => '<p class="mut">' + esc(JSON.stringify(item).slice(0,420)) + '</p>').join("") + '</div>';
      }).join("");
      out.textContent = "Analytics loaded for " + range.from.slice(0,10) + " to " + range.to.slice(0,10) + ".";
      if (Object.keys(data.errors || {}).length) out.textContent += " Some feeds returned errors: " + Object.keys(data.errors).join(", ");
    } catch (e) { out.textContent = "Analytics load failed: " + BW.explain(e); }
  }
  async function loadSchedule() {
    const out = $("#mi-result"), holder = $("#mi-content");
    out.textContent = "Loading upcoming Metricool schedule…"; holder.innerHTML = "";
    try {
      const now = new Date(), future = new Date(now.getTime() + 29 * 86400000);
      const fmt = d => { const p = n => String(n).padStart(2, "0"); return d.getFullYear() + "-" + p(d.getMonth()+1) + "-" + p(d.getDate()) + "T00:00:00+03:00"; };
      const start = fmt(now), end = fmt(future).replace("T00:00:00", "T23:59:59");
      const r = await BW.api("/api/integrations/metricool/schedule?start=" + encodeURIComponent(start) + "&end=" + encodeURIComponent(end) + "&timezone=Africa%2FKampala");
      const posts = r.posts || [];
      holder.innerHTML = '<div class="card"><b>Upcoming scheduled posts</b><p class="gold">' + posts.length + ' item(s) returned</p>' +
        posts.slice(0,30).map(post => '<p class="mut">' + esc(JSON.stringify(post).slice(0,700)) + '</p>').join("") + '</div>';
      out.textContent = "Schedule loaded for the next 30 days. This view is read-only.";
    } catch (e) { out.textContent = "Schedule load failed: " + BW.explain(e); }
  }
  async function connectGmail() {
    const out = $("#gm-result"); out.textContent = "Preparing Google authorization…";
    try { const r = await BW.api("/api/integrations/gmail/start"); $("#gm-redirect").textContent = r.redirect_uri || $("#gm-redirect").textContent; window.open(r.url, "_blank", "noopener"); out.textContent = "Complete Google authorization in the new tab, then return and press Check Gmail."; }
    catch (e) { out.textContent = "Could not start Gmail connection: " + BW.explain(e); }
  }
  async function checkGmail() {
    const out = $("#gm-result"); out.textContent = "Checking Gmail…";
    try { const r = await BW.api("/api/integrations/gmail/profile"); out.textContent = "Gmail connected: " + (r.profile.emailAddress || "mailbox verified") + "."; await refreshStatus(); }
    catch (e) { out.textContent = "Gmail check failed: " + BW.explain(e); }
  }
  async function searchGmail() {
    const q = $("#gm-query").value.trim(), holder = $("#gm-messages"); if (!q) { holder.textContent = "Enter a Gmail search query."; return; }
    holder.textContent = "Searching…";
    try {
      const r = await BW.api("/api/integrations/gmail/search?q=" + encodeURIComponent(q));
      holder.innerHTML = (r.messages || []).map(m => '<div class="card" style="margin:8px 0"><b>' + esc(m.subject) + '</b><p class="mut">' + esc(m.from) + ' · ' + esc(m.date) + '</p><p>' + esc(m.snippet) + '</p></div>').join("") || "No matching messages.";
    } catch (e) { holder.textContent = "Gmail search failed: " + BW.explain(e); }
  }
  async function createDraft() {
    const out = $("#gm-result"); out.textContent = "Creating Gmail draft…";
    try {
      await BW.api("/api/integrations/gmail/draft", { body: { to: $("#gm-to").value.trim(), subject: $("#gm-subject").value.trim(), body: $("#gm-body").value }});
      out.textContent = "Draft created in Gmail. It has not been sent."; $("#gm-body").value = "";
    } catch (e) { out.textContent = "Draft creation failed: " + BW.explain(e); }
  }
  async function createMetricoolDraft() {
    const out = $("#mp-result"), button = $("#mp-save");
    const providers = [];
    if ($("#mp-facebook").checked) providers.push("facebook");
    if ($("#mp-instagram").checked) providers.push("instagram");
    if ($("#mp-tiktok").checked) providers.push("tiktok");
    const dateTime = $("#mp-date").value;
    if (!dateTime) { out.textContent = "Choose a future planner date and time."; return; }
    const media = $("#mp-media").value.split(",").map(x => x.trim()).filter(Boolean);
    button.disabled = true; out.textContent = "Saving a draft to Metricool…";
    try {
      const r = await BW.api("/api/integrations/metricool/draft", { body: {
        text: $("#mp-text").value, providers, dateTime, timezone: "Africa/Kampala", media
      }});
      out.textContent = r.note || "Draft saved. Nothing was published.";
      $("#mp-text").value = "";
    } catch (e) { out.textContent = "Draft could not be saved: " + BW.explain(e); }
    finally { button.disabled = false; }
  }

  async function creatorResearch() {
    const q = $("#cr-query").value.trim(), holder = $("#cr-result"); if (!q) { holder.textContent = "Enter a creator or topic."; return; }
    holder.textContent = "Researching public creator sources…";
    try {
      const prompt = "Research public creators and channels relevant to barAngel Technology. Topic: " + q + ". Focus on African engineering and DIY technology, mechanical/electrical engineering, robotics, manufacturing, AI and practical inventions. Return channel names, platform links, what they teach, useful content themes and source links. Do not infer private metrics or claim an account belongs to barAngel unless verified.";
      const r = await BW.api("/api/research", { body: { query: prompt, source: "all" }, timeout: 120000 });
      holder.innerHTML = '<div class="card">' + BW.md(r.report || "No report returned.") + '</div>';
    } catch (e) { holder.textContent = "Research failed: " + BW.explain(e); }
  }
  document.addEventListener("click", e => {
    const tab = e.target.closest("[data-integrations-admin]"); if (!tab) return;
    e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation(); install();
    BW.$$("#a-tabs [data-t], #a-tabs [data-ai-admin], #a-tabs [data-integrations-admin]").forEach(x => x.classList.toggle("on", x === tab));
    panel();
  }, true);
  new MutationObserver(install).observe($("#a-root") || document.body, { childList: true, subtree: true });
  document.addEventListener("DOMContentLoaded", install); install();
})();