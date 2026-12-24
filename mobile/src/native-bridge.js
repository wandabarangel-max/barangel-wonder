import { Capacitor, registerPlugin } from '@capacitor/core';
import { installNativeMediaLibrary } from './native-media-library.js';
import { installPracticalUniversity } from './native-practical-university.js';
const WonderRoot = registerPlugin('WonderRoot');
const WonderLocalAI = registerPlugin('WonderLocalAI');
import { App } from '@capacitor/app';
import { Browser } from '@capacitor/browser';
import { Network } from '@capacitor/network';
import { Directory, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { Device } from '@capacitor/device';
import * as THREE from 'three';
import { createClient } from '@supabase/supabase-js';

window.supabase = window.supabase || { createClient };

if (Capacitor.isNativePlatform()) {
  const safeName = name => String(name || 'wonder-download').replace(/[<>|?*"]/g, '_').replaceAll('/', '_').replaceAll(String.fromCharCode(92), '_').slice(0, 120);
  const blobToBase64 = blob => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || '').split(',')[1] || '');
    reader.onerror = () => reject(reader.error || new Error('Could not read the file.'));
    reader.readAsDataURL(blob);
  });

  let connected = navigator.onLine !== false;
  let connectionType = 'unknown';
  const setNetwork = status => {
    connected = !!status.connected;
    connectionType = status.connectionType || 'unknown';
    window.__BA_NETWORK_CONNECTED__ = connected;
    window.dispatchEvent(new CustomEvent('ba:native-network', { detail: { connected, connectionType } }));
    const chip = document.getElementById('ba-native-connectivity');
    if (chip) {
      chip.dataset.state = connected ? 'online' : 'offline';
      chip.textContent = connected ? '● ONLINE' : '● OFFLINE';
      chip.title = connected
        ? 'Internet available. Cloud services still depend on provider availability.'
        : 'Offline mode. Saved local work remains available; AI, streaming and cloud sync need internet.';
    }
  };

  window.__BA_NATIVE_APP__ = true;
  window.BA_NATIVE = {
    isNative: true,
    loadThree: async () => THREE,
    getNetwork: () => ({ connected, connectionType }),
    // Never called automatically: invoke only from an owner-initiated UI action.
    getRootStatus: async () => WonderRoot.getStatus(),
    requestRootProbe: async () => WonderRoot.probe(),
    getDeviceInfo: async () => {
      const [info, battery] = await Promise.all([
        Device.getInfo(),
        Device.getBatteryInfo().catch(() => ({ batteryLevel: null, isCharging: null }))
      ]);
      return {
        platform: info.platform,
        model: info.model,
        manufacturer: info.manufacturer,
        operatingSystem: info.operatingSystem,
        osVersion: info.osVersion,
        isVirtual: info.isVirtual,
        webViewVersion: info.webViewVersion,
        batteryLevel: battery.batteryLevel,
        isCharging: battery.isCharging
      };
    },
    openExternal: async url => {
      const parsed = new URL(String(url), location.href);
      if (!['https:', 'http:'].includes(parsed.protocol)) throw new Error('Only web links can be opened in the in-app browser.');
      return Browser.open({ url: parsed.href });
    },
    saveBlob: async (blob, filename) => {
      if (!(blob instanceof Blob)) throw new Error('There is no file to save.');
      const name = safeName(filename);
      const saved = await Filesystem.writeFile({
        path: 'Wonder AI/' + name,
        data: await blobToBase64(blob),
        directory: Directory.Documents,
        recursive: true
      });
      try {
        await Share.share({
          title: name,
          text: 'Saved from barAngel Wonder AI',
          url: saved.uri,
          dialogTitle: 'Share or save your Wonder AI file'
        });
      } catch (_) {
        // Dismissing the share sheet does not remove the saved local file.
      }
      return saved;
    }
  };

  function installConnectivityChip() {
    if (window.__BA_CONNECTIVITY_CHIP__) return;
    const chip = document.createElement('span');
    chip.id = 'ba-native-connectivity';
    chip.setAttribute('role', 'status');
    chip.setAttribute('aria-live', 'polite');
    chip.style.cssText = 'font:700 10px Manrope,sans-serif;letter-spacing:.08em;color:#e8d39a;border:1px solid rgba(220,190,120,.35);border-radius:999px;padding:7px 9px;white-space:nowrap;flex:none';
    window.__BA_CONNECTIVITY_CHIP__ = chip;
    setNetwork({ connected, connectionType });
  }

  const handleExternalLink = event => {
    const anchor = event.target && event.target.closest
      ? event.target.closest('a[target="_blank"],a[data-native-external]')
      : null;
    if (!anchor) return;
    const href = anchor.href;
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:')) return;
    let url;
    try { url = new URL(href, location.href); } catch (_) { return; }
    if (!['http:', 'https:'].includes(url.protocol)) return;
    if (url.origin === location.origin) {
      event.preventDefault();
      event.stopPropagation();
      location.href = url.href;
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    window.BA_NATIVE.openExternal(url.href).catch(error => {
      window.BW?.toast?.(error.message || 'Could not open this website.');
    });
  };

  const originalOpen = window.open.bind(window);
  window.open = (url, target, features) => {
    try {
      const parsed = new URL(String(url), location.href);
      if (['http:', 'https:'].includes(parsed.protocol) && parsed.origin !== location.origin) {
        window.BA_NATIVE.openExternal(parsed.href).catch(error => window.BW?.toast?.(error.message || 'Could not open this website.'));
        return null;
      }
    } catch (_) {}
    return originalOpen(url, target, features);
  };

  document.addEventListener('click', handleExternalLink, true);
  Network.getStatus().then(setNetwork).catch(() => setNetwork({ connected: navigator.onLine, connectionType: 'unknown' }));
  Network.addListener('networkStatusChange', setNetwork).catch(() => {});
  window.addEventListener('online', () => setNetwork({ connected: true, connectionType: 'unknown' }));
  window.addEventListener('offline', () => setNetwork({ connected: false, connectionType: 'none' }));

  function installDeviceLaboratory() {
    if (document.getElementById('ba-device-lab-trigger')) return;
    const style = document.createElement('style');
    style.textContent = `
      #ba-device-lab-trigger{border:1px solid rgba(225,190,105,.5);background:linear-gradient(135deg,#132b48,#0b1728);color:#f5d88d;border-radius:999px;padding:7px 10px;font:700 10px Manrope,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap}
      #ba-device-lab{position:fixed;inset:0;z-index:2147483000;background:rgba(3,9,18,.78);backdrop-filter:blur(12px);display:none;align-items:flex-end;justify-content:center;padding:14px}
      #ba-device-lab.open{display:flex}
      #ba-device-lab .ba-lab-card{width:min(100%,520px);max-height:min(88dvh,760px);overflow:auto;border:1px solid rgba(218,184,105,.36);border-radius:22px;background:linear-gradient(155deg,#10243b,#081321 65%);color:#f4f0e5;box-shadow:0 24px 80px #0009;padding:18px;font-family:Manrope,system-ui,sans-serif}
      #ba-device-lab h2{font-size:20px;margin:0;color:#f4d58a}#ba-device-lab p{font-size:12px;line-height:1.55;color:#b8c6d5}
      #ba-device-lab .ba-lab-grid{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin:14px 0}
      #ba-device-lab .ba-lab-tile{background:#ffffff0a;border:1px solid #ffffff16;border-radius:13px;padding:11px;min-width:0}
      #ba-device-lab .ba-lab-label{font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#9eb0c3}
      #ba-device-lab .ba-lab-value{font-size:13px;font-weight:700;margin-top:5px;overflow-wrap:anywhere;color:#f5f2e9}
      #ba-device-lab button{font:700 12px Manrope,system-ui,sans-serif;cursor:pointer}
      #ba-device-lab .ba-lab-action{width:100%;border:1px solid #d7b765;border-radius:12px;padding:12px;background:#d7b765;color:#142033;margin-top:9px}
      #ba-device-lab .ba-lab-secondary{width:100%;border:1px solid #ffffff2c;border-radius:12px;padding:11px;background:#ffffff0a;color:#f5f2e9;margin-top:8px}
      #ba-device-lab .ba-lab-status{border-radius:12px;padding:11px;background:#ffffff0a;border:1px solid #ffffff16;font-size:12px;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere}
      @media(min-width:700px){#ba-device-lab{align-items:center}}
    `;
    document.head.appendChild(style);
    const trigger = document.createElement('button');
    trigger.id = 'ba-device-lab-trigger';
    trigger.type = 'button';
    trigger.textContent = 'DEVICE LAB';
    trigger.setAttribute('aria-label', 'Open Android Device Laboratory');
    // Keep the website header untouched; this control is mounted in the More drawer.
    window.__BA_DEVICE_LAB_TRIGGER__ = trigger;

    const overlay = document.createElement('div');
    overlay.id = 'ba-device-lab';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Android Device Laboratory');
    overlay.innerHTML = `
      <section class="ba-lab-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:12px">
          <div><div class="ba-lab-label">BARANGEL · ANDROID SYSTEMS</div><h2>Device Laboratory</h2></div>
          <button class="ba-lab-secondary" id="ba-lab-close" style="width:auto;margin:0">CLOSE</button>
        </div>
        <p>Device health, safe diagnostics and optional rooted-device tools. Standard features work without root.</p>
        <div class="ba-lab-grid">
          <div class="ba-lab-tile"><div class="ba-lab-label">Device</div><div class="ba-lab-value" id="ba-lab-device">Reading…</div></div>
          <div class="ba-lab-tile"><div class="ba-lab-label">Android</div><div class="ba-lab-value" id="ba-lab-os">Reading…</div></div>
          <div class="ba-lab-tile"><div class="ba-lab-label">Battery</div><div class="ba-lab-value" id="ba-lab-battery">Reading…</div></div>
          <div class="ba-lab-tile"><div class="ba-lab-label">Network</div><div class="ba-lab-value" id="ba-lab-network">Reading…</div></div>
          <div class="ba-lab-tile"><div class="ba-lab-label">App storage estimate</div><div class="ba-lab-value" id="ba-lab-storage">Checking…</div></div>
          <div class="ba-lab-tile"><div class="ba-lab-label">Root status</div><div class="ba-lab-value" id="ba-lab-root">Not checked</div></div>
        </div>
        <div class="ba-lab-status" id="ba-lab-message" aria-live="polite">Diagnostics are read-only. Root access is never requested automatically.</div>
        <button class="ba-lab-action" id="ba-lab-refresh">REFRESH DEVICE DIAGNOSTICS</button>
        <button class="ba-lab-secondary" id="ba-lab-probe">CHECK ROOT PERMISSION (OPTIONAL)</button>
        <p>Root check runs only after you press the button and approve your root manager prompt. It runs a read-only identity check; it does not repair or modify the phone.</p>
      </section>`;
    document.body.appendChild(overlay);
    const el = id => overlay.querySelector('#' + id);
    const close = () => overlay.classList.remove('open');
    trigger.addEventListener('click', () => { overlay.classList.add('open'); refresh(); });
    el('ba-lab-close').addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    el('ba-lab-refresh').addEventListener('click', refresh);
    el('ba-lab-probe').addEventListener('click', async () => {
      const button = el('ba-lab-probe');
      button.disabled = true;
      button.textContent = 'WAITING FOR ROOT MANAGER…';
      el('ba-lab-message').textContent = 'If this device has a root manager, review its permission prompt. No system files will be changed.';
      try {
        const result = await window.BA_NATIVE.requestRootProbe();
        el('ba-lab-root').textContent = result.rootGranted ? 'Permission granted' : (result.state || 'Not granted');
        el('ba-lab-message').textContent = result.message || result.output || 'Root probe finished.';
      } catch (error) {
        el('ba-lab-root').textContent = 'Unavailable';
        el('ba-lab-message').textContent = error.message || 'Root probe unavailable on this device.';
      } finally {
        button.disabled = false;
        button.textContent = 'CHECK ROOT PERMISSION (OPTIONAL)';
      }
    });
    async function refresh() {
      try {
        const [device, root, storage] = await Promise.all([
          window.BA_NATIVE.getDeviceInfo(),
          window.BA_NATIVE.getRootStatus(),
          navigator.storage?.estimate ? navigator.storage.estimate().catch(() => null) : Promise.resolve(null)
        ]);
        el('ba-lab-device').textContent = [device.manufacturer, device.model].filter(Boolean).join(' ') || 'Unavailable';
        el('ba-lab-os').textContent = [device.operatingSystem, device.osVersion].filter(Boolean).join(' ') || 'Unavailable';
        el('ba-lab-battery').textContent = device.batteryLevel == null ? 'Unavailable' : Math.round(device.batteryLevel * 100) + '% · ' + (device.isCharging ? 'Charging' : 'Not charging');
        const network = window.BA_NATIVE.getNetwork();
        el('ba-lab-network').textContent = network.connected ? network.connectionType : 'Offline';
        el('ba-lab-storage').textContent = storage?.quota ? Math.round(storage.usage / 1048576) + ' MB used · ' + Math.round(storage.quota / 1048576) + ' MB quota' : 'Unavailable';
        el('ba-lab-root').textContent = root.state === 'possible' ? 'Possible · permission probe needed' : root.state.replaceAll('_', ' ');
        el('ba-lab-message').textContent = 'Read-only device information loaded. Storage is the WebView origin quota estimate, not total phone storage.';
      } catch (error) {
        el('ba-lab-message').textContent = 'Could not read all device diagnostics: ' + (error.message || 'unknown error');
      }
    }
  }

  function installLocalAiPanel() {
    if (document.getElementById('ba-local-ai-trigger')) return;
    const style = document.createElement('style');
    style.textContent = `
      #ba-local-ai-trigger{border:1px solid rgba(225,190,105,.5);background:linear-gradient(135deg,#132b48,#0b1728);color:#f5d88d;border-radius:999px;padding:7px 10px;font:700 10px Manrope,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap}
      #ba-local-ai{position:fixed;inset:0;z-index:2147483001;background:rgba(3,9,18,.82);backdrop-filter:blur(12px);display:none;align-items:flex-end;justify-content:center;padding:14px}
      #ba-local-ai.open{display:flex}
      #ba-local-ai .ba-local-card{width:min(100%,560px);max-height:90dvh;overflow:auto;border:1px solid rgba(218,184,105,.4);border-radius:22px;background:linear-gradient(155deg,#10243b,#081321 65%);color:#f4f0e5;padding:18px;font-family:Manrope,system-ui,sans-serif}
      #ba-local-ai h2{margin:0;color:#f4d58a;font-size:20px}#ba-local-ai p{font-size:12px;line-height:1.55;color:#b8c6d5}
      #ba-local-ai button{font:700 12px Manrope,system-ui,sans-serif;cursor:pointer;border-radius:11px;padding:11px;border:1px solid #d7b765;background:#d7b765;color:#142033}
      #ba-local-ai button.secondary{background:#ffffff0a;border-color:#ffffff2c;color:#f5f2e9}
      #ba-local-ai button:disabled{opacity:.5;cursor:wait}
      #ba-local-ai textarea{width:100%;min-height:90px;resize:vertical;box-sizing:border-box;background:#071321;color:#f5f2e9;border:1px solid #ffffff28;border-radius:12px;padding:12px;font:13px Manrope,system-ui,sans-serif}
      #ba-local-ai .ba-local-status,#ba-local-ai .ba-local-output{white-space:pre-wrap;overflow-wrap:anywhere;border:1px solid #ffffff18;border-radius:12px;padding:11px;background:#ffffff09;font-size:12px;line-height:1.55;margin:10px 0}
      #ba-local-ai .ba-local-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:10px 0}
      @media(min-width:700px){#ba-local-ai{align-items:center}}
    `;
    document.head.appendChild(style);
    const trigger = document.createElement('button');
    trigger.id = 'ba-local-ai-trigger'; trigger.type = 'button'; trigger.textContent = 'LOCAL AI';
    window.__BA_LOCAL_AI_TRIGGER__ = trigger;
    const overlay = document.createElement('div');
    overlay.id = 'ba-local-ai'; overlay.setAttribute('role','dialog'); overlay.setAttribute('aria-modal','true');
    overlay.innerHTML = `
      <section class="ba-local-card">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px">
          <div><div style="font-size:9px;letter-spacing:.12em;color:#d7b765">ON-DEVICE INTELLIGENCE</div><h2>Wonder Local AI</h2></div>
          <button class="secondary" id="ba-local-close">CLOSE</button>
        </div>
        <p>Download the pinned starter model, verify its checksum, load it into the native runtime, then generate without an internet connection. Model download is approximately 100.6 MiB; actual memory use is higher.</p>
        <div class="ba-local-status" id="ba-local-status" aria-live="polite">Checking native runtime…</div>
        <div class="ba-local-actions">
          <button id="ba-local-refresh" class="secondary">REFRESH STATUS</button>
          <button id="ba-local-download">DOWNLOAD MODEL</button>
          <button id="ba-local-load">LOAD MODEL</button>
          <button id="ba-local-unload" class="secondary">UNLOAD MODEL</button>
        </div>
        <textarea id="ba-local-prompt" placeholder="Ask a question for the offline model…"></textarea>
        <button id="ba-local-generate" style="width:100%;margin-top:8px">GENERATE OFFLINE</button>
        <div class="ba-local-output" id="ba-local-output">Your local model response will appear here.</div>
      </section>`;
    document.body.appendChild(overlay);
    const el = id => overlay.querySelector('#' + id);
    const close = () => overlay.classList.remove('open');
    const run = async (button, label, task) => {
      button.disabled = true; const old = button.textContent; button.textContent = label;
      try { const value = await task(); return value; }
      finally { button.disabled = false; button.textContent = old; }
    };
    const refresh = async () => {
      try {
        const s = await WonderLocalAI.status();
        el('ba-local-status').textContent =
          'Runtime: ' + (s.nativeLibraryLoaded ? 'available' : 'not loaded') +
          '\\n64-bit inference: ' + (s.localInferenceSupported ? 'supported by ABI' : 'not supported') +
          '\\nModel: ' + s.modelName +
          '\\nDownloaded + verified: ' + (s.modelDownloadedAndVerified ? 'yes' : 'no') +
          '\\nLoaded: ' + (s.modelLoaded ? 'yes' : 'no') +
          '\\nLicence: ' + s.license +
          '\\nCore: ' + s.coreStatus;
      } catch (error) { el('ba-local-status').textContent = 'Native local AI is unavailable: ' + (error.message || error); }
    };
    trigger.addEventListener('click', () => { overlay.classList.add('open'); refresh(); });
    el('ba-local-close').addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    el('ba-local-refresh').addEventListener('click', refresh);
    el('ba-local-download').addEventListener('click', async () => {
      await run(el('ba-local-download'), 'DOWNLOADING…', async () => {
        el('ba-local-status').textContent = 'Downloading model to private app storage. Keep Wonder AI open until the download finishes.';
        const r = await WonderLocalAI.downloadModel();
        el('ba-local-status').textContent = r.verified ? 'Download complete and checksum verified.' : 'Download completed; verification pending.';
        await refresh();
      }).catch(error => { el('ba-local-status').textContent = 'Download failed: ' + (error.message || error); });
    });
    el('ba-local-load').addEventListener('click', async () => {
      await run(el('ba-local-load'), 'LOADING…', async () => {
        const r = await WonderLocalAI.loadModel({ contextTokens: 1024 });
        el('ba-local-status').textContent = r.ready ? 'Local model loaded and ready.' : 'Model did not load.';
        await refresh();
      }).catch(error => { el('ba-local-status').textContent = 'Load failed: ' + (error.message || error); });
    });
    el('ba-local-unload').addEventListener('click', async () => {
      await run(el('ba-local-unload'), 'UNLOADING…', async () => { await WonderLocalAI.unloadModel(); await refresh(); });
    });
    el('ba-local-generate').addEventListener('click', async () => {
      const prompt = el('ba-local-prompt').value.trim();
      if (!prompt) { el('ba-local-output').textContent = 'Enter a prompt first.'; return; }
      await run(el('ba-local-generate'), 'GENERATING…', async () => {
        const r = await WonderLocalAI.generate({ prompt, maxTokens: 160 });
        el('ba-local-output').textContent = r.text || 'The local model returned no text.';
      }).catch(error => { el('ba-local-output').textContent = 'Offline generation failed: ' + (error.message || error); });
    });
  }

  function installNativeToolsInDrawer() {
    const drawer = document.getElementById('ba-nav-drawer');
    const panel = drawer && drawer.querySelector('.ba-nav-panel');
    if (!panel || panel.querySelector('#ba-native-tools')) return;
    const tools = document.createElement('section');
    tools.id = 'ba-native-tools';
    tools.style.cssText = 'display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:12px 16px;border-top:1px solid rgba(229,196,119,.18)';
    const chip = window.__BA_CONNECTIVITY_CHIP__;
    if (chip) tools.appendChild(chip);
    const device = window.__BA_DEVICE_LAB_TRIGGER__;
    if (device) tools.appendChild(device);
    const localAi = window.__BA_LOCAL_AI_TRIGGER__;
    if (localAi) tools.appendChild(localAi);
    const gallery = document.createElement('button');
    gallery.type = 'button';
    gallery.textContent = 'MY GALLERY';
    gallery.setAttribute('data-ba-native-gallery', 'true');
    gallery.style.cssText = 'border:1px solid rgba(225,190,105,.5);background:linear-gradient(135deg,#132b48,#0b1728);color:#f5d88d;border-radius:999px;padding:7px 10px;font:700 10px Manrope,sans-serif;letter-spacing:.04em;cursor:pointer;white-space:nowrap';
    tools.appendChild(gallery);
    const foot = panel.querySelector('.ba-nav-foot');
    if (foot) panel.insertBefore(tools, foot); else panel.appendChild(tools);
    setNetwork({ connected, connectionType });
  }

  document.addEventListener('click', event => {
    if (event.target && event.target.closest && event.target.closest('#ba-menu-button, #nav [data-v="more"]')) {
      setTimeout(installNativeToolsInDrawer, 0);
    }
    if (event.target && event.target.closest && event.target.closest('[data-ba-native-gallery]')) {
      event.preventDefault();
      window.BA_MEDIA?.open();
    }
  }, true);

  const installUi = () => {
    installConnectivityChip();
    installNativeMediaLibrary();
    installPracticalUniversity();
    installDeviceLaboratory();
    installLocalAiPanel();
    if (window.BW && typeof window.BW.download === 'function') {
      const previousDownload = window.BW.download;
      window.BW.download = (blob, name) => {
        window.BA_NATIVE.saveBlob(blob, name)
          .then(() => window.BW.toast('File saved to Wonder AI documents.'))
          .catch(error => {
            if (previousDownload) previousDownload(blob, name);
            window.BW.toast(error.message || 'Could not save the file.');
          });
      };
    }
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', installUi, { once: true });
  else installUi();

  const handleAuthDeepLink = async url => {
    try {
      const incoming = new URL(url);
      if (incoming.protocol !== 'com.barangel.wonderai:' || incoming.hostname !== 'auth') return;
      const client = window.BW?.supabase?.client;
      if (!client) throw new Error('Wonder account service is still starting. Reopen the app and try the sign-in link again.');
      const params = new URLSearchParams((incoming.hash || incoming.search).replace(/^[#?]/, ''));
      const code = params.get('code');
      if (code) {
        const { error } = await client.auth.exchangeCodeForSession(code);
        if (error) throw error;
      } else if (params.get('access_token') && params.get('refresh_token')) {
        const { error } = await client.auth.setSession({
          access_token: params.get('access_token'),
          refresh_token: params.get('refresh_token')
        });
        if (error) throw error;
      } else if (params.get('token_hash')) {
        const { error } = await client.auth.verifyOtp({
          token_hash: params.get('token_hash'),
          type: params.get('type') || 'email'
        });
        if (error) throw error;
      } else {
        throw new Error('The sign-in link did not contain a recognised session token.');
      }
      window.BW?.toast?.('Wonder account connected.');
    } catch (error) {
      window.BW?.toast?.(error.message || 'Could not complete account sign-in.');
    }
  };
  App.addListener('appUrlOpen', ({ url }) => handleAuthDeepLink(url)).catch(() => {});
  App.getLaunchUrl().then(launch => { if (launch?.url) handleAuthDeepLink(launch.url); }).catch(() => {});

  App.addListener('backButton', ({ canGoBack }) => {
    if (canGoBack) history.back();
    else window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  }).catch(() => {});
}
