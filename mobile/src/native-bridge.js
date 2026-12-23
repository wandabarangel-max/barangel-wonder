import { Capacitor, registerPlugin } from '@capacitor/core';
const WonderRoot = registerPlugin('WonderRoot');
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
    const topbar = document.getElementById('topbar');
    if (!topbar || document.getElementById('ba-native-connectivity')) return;
    const chip = document.createElement('span');
    chip.id = 'ba-native-connectivity';
    chip.setAttribute('role', 'status');
    chip.setAttribute('aria-live', 'polite');
    chip.style.cssText = 'font:700 10px Manrope,sans-serif;letter-spacing:.08em;color:#e8d39a;border:1px solid rgba(220,190,120,.35);border-radius:999px;padding:5px 8px;white-space:nowrap;flex:none';
    topbar.insertBefore(chip, topbar.querySelector('#ba-menu-button') || null);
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

  const installUi = () => {
    installConnectivityChip();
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
