/* barAngel Wonder AI - generation helpers shared by Chat, Studio, Movie Hub, University, Agents */
(function () {
  const BW = window.BW;
  BW.gen = {
    async image({ prompt, aspect = '1:1', image = null }) {
      const j = await BW.api('/api/image', { body: { prompt, aspect, image }, timeout: 175000 });
      return { blob: BW.b64ToBlob(j.b64, j.mime || 'image/jpeg'), provider: j.provider, model: j.model };
    },
    /** Starts a background video job and polls until it finishes (usually 1-4 minutes). */
    async video({ prompt, image = null, duration = 5, onProgress, exclude = [], allowPaid = false, started = Date.now() }) {
      // The job registry is local to a backend process. Pin start + polling to
      // one host so a second independent host cannot return a false "unknown job".
      const hosts = BW.backends();
      if (!hosts.length) throw new Error('Connect a backend before generating video.');
      let host = hosts[0], s, startError;
      for (const candidate of hosts) {
        try { s = await BW.apiAt(candidate, '/api/video', { body: { prompt, image, duration, exclude, allow_paid: !!allowPaid }, timeout: 45000 }); host = candidate; break; }
        catch (e) { startError = e; }
      }
      if (!s || !s.job) throw new Error('Video service is not responding on the connected backends. Check the Video providers in Admin → API Manager, then retry.');
      const t0 = started;
      let errs = 0;
      for (;;) {
        await BW.sleep(4000);
        let j;
        try { j = await BW.apiAt(host, '/api/job/' + s.job, { timeout: 30000 }); errs = 0; }
        catch (e) { if (/expired|unknown|not found/i.test(e.message) || ++errs > 10) throw new Error('The video job status is temporarily unavailable on the backend that started it. The job may have been interrupted by a host restart; start a new generation if it does not recover.'); continue; }
        onProgress && onProgress(j);
        if (j.status === 'done') {
          let blob;
          try { blob = await BW.apiBlob(j.url); }
          catch (e) {
            // The proxy failed: try the provider's own file before giving up on a finished video.
            const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 120000);
            try {
              const direct = await fetch(j.url, { signal: stop.signal });
              const type = direct.headers.get('content-type') || '';
              if (!direct.ok || !/^(video\/|application\/octet-stream)/.test(type) || +direct.headers.get('content-length') > 80 * 1024 * 1024) throw new Error('unusable');
              blob = await direct.blob();
            } catch (_) {
              throw new Error('Your video was made but could not be downloaded here. Open it directly: ' + j.url);
            } finally { clearTimeout(timer); }
          }
          return { blob, provider: j.provider, url: j.url || null };
        }
        if (j.status === 'failed') {
          // Try up to two other providers before reporting failure.
          const failure = new Error(j.error || 'Video generation failed');
          if (j.provider_id && exclude.length < 5 && Date.now() - t0 < 660000) {
            try { return await this.video({ prompt, image, duration, onProgress, allowPaid, started: t0, exclude: [...exclude, j.provider_id] }); }
            catch (e) { throw /not responding/.test(e.message) ? failure : e; }
          }
          throw failure;
        }
        if (Date.now() - t0 > 660000) throw new Error('The video took too long. Try a shorter prompt.');
      }
    },
    /** One-shot text helper (agents, JSON plans, prompt improvement ...). */
    async text(prompt, { mode = 'general', max = 1200, agent = null, web = false } = {}) {
      const j = await BW.api('/api/chat', { body: { messages: [{ role: 'user', content: prompt }], mode, agent, max_tokens: max, web } });
      return j.reply;
    },
    async saveGallery({ blob, kind, prompt, provider }) {
      const mediaId = await BW.saveMedia(blob);
      let cloudKey = null;
      if (blob && blob.size <= 20 * 1024 * 1024 && BW.backends().length) {
        try {
          let owner = localStorage.getItem('bw_cloud_gallery_owner');
          if (!owner) {
            owner = crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
              const r = Math.random() * 16 | 0; return (c === 'x' ? r : (r & 3 | 8)).toString(16);
            });
            localStorage.setItem('bw_cloud_gallery_owner', owner);
          }
          const form = new FormData();
          const ext = (blob.type || '').includes('mp4') ? 'mp4' : ((blob.type || '').includes('webm') ? 'webm' :
            ((blob.type || '').includes('png') ? 'png' : ((blob.type || '').includes('jpeg') ? 'jpg' : 'webp')));
          form.append('owner', owner);
          form.append('file', blob, 'wonder-' + Date.now() + '.' + ext);
          const saved = await BW.api('/api/cloud/gallery', { form, timeout: 60000 });
          cloudKey = saved.key || null;
        } catch (_) { /* keep the local IndexedDB gallery even if cloud backup is unavailable */ }
      }
      const item = { id: BW.uid(), kind, mediaId, cloudKey, prompt, provider, ts: Date.now() };
      await BW.db.put('gallery', item);
      return item;
    },
  };
})();
