import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDir = path.join(mobileDir, 'www');
const rootHtml = await readFile(path.join(webDir, 'index.html'), 'utf8');

// The Android package must contain the real website experience, not a reduced
// app-only dashboard. These routes are the product's existing destinations.
const requiredViews = [
  'home', 'wonder', 'studio', 'university', 'explore', 'workspace',
  'workshops', 'mediahub', 'worlds', 'library', 'channels', 'movie',
  'agents', 'universe', 'technology', 'kingdom', 'connect', 'contact'
];
for (const view of requiredViews) {
  if (!new RegExp('id=["\\']v-' + view + '["\\']').test(rootHtml)) {
    throw new Error('Original Wonder AI website route missing from Android bundle: v-' + view);
  }
}

// The native bridge may enhance the original pages, but must never install a
// replacement home screen over the website's own home experience.
const nativeBridgePath = path.join(webDir, 'native-bridge.js');
try {
  const nativeBridge = await readFile(nativeBridgePath, 'utf8');
  if (/ba-app-shell|ba-native-home-style|installNativeAppHome/.test(nativeBridge)) {
    throw new Error('Android bundle contains a replacement home-screen implementation. Preserve the original website home.');
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
  // The bridge is generated later in sync:web; audit:web runs after that step.
  throw new Error('Android native bridge missing from prepared website bundle.');
}
const missing = new Set();

const localPath = value => {
  const raw = String(value || '').trim();
  if (!raw || raw.startsWith('#') || /^(?:[a-z]+:|\/\/|data:|blob:)/i.test(raw)) return null;
  const clean = raw.split(/[?#]/, 1)[0];
  return clean ? path.resolve(webDir, clean.replace(/^\.\//, '')) : null;
};
const check = async value => {
  const target = localPath(value);
  if (!target) return;
  try { await access(target); } catch (_) { missing.add(path.relative(webDir, target)); }
};

for (const match of rootHtml.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)) await check(match[1]);

const swPath = path.join(webDir, 'service-worker.js');
try {
  const sw = await readFile(swPath, 'utf8');
  const shell = sw.match(/const\s+SHELL\s*=\s*\[([\s\S]*?)\];/);
  if (shell) {
    for (const match of shell[1].matchAll(/['"]([^'"]+)['"]/g)) await check(match[1]);
  }
} catch (_) {}

const cssFiles = [];
for (const match of rootHtml.matchAll(/<link[^>]+href=["']([^"']+\.css(?:\?[^"']*)?)["']/gi)) {
  const target = localPath(match[1]);
  if (target) cssFiles.push(target);
}
for (const file of cssFiles) {
  try {
    const css = await readFile(file, 'utf8');
    for (const match of css.matchAll(/url\(\s*["']?([^)"']+)["']?\s*\)/gi)) {
      const raw = match[1].trim();
      if (!raw || /^(?:[a-z]+:|\/\/|data:)/i.test(raw)) continue;
      await check(path.posix.join(path.posix.dirname(path.relative(webDir, file)), raw));
    }
  } catch (_) {}
}


const mediaManifestPath = path.join(webDir, 'native-media-manifest.json');
try {
  const manifest = JSON.parse(await readFile(mediaManifestPath, 'utf8'));
  if (!Array.isArray(manifest)) throw new Error('Media manifest must be an array.');
  for (const item of manifest) {
    if (!item || typeof item.path !== 'string' || !item.path || item.path.includes('..')) {
      missing.add('native-media-manifest.json (invalid entry)');
      continue;
    }
    await check(item.path);
  }
  console.log('Android media audit: ' + manifest.length + ' bundled image/video assets indexed.');
} catch (error) {
  missing.add('native-media-manifest.json (' + (error.message || 'unreadable') + ')');
}

if (missing.size) {
  console.error('Android asset audit found missing local files:');
  for (const file of [...missing].sort()) console.error(' - ' + file);
  process.exit(1);
}
console.log('Android asset audit passed: all statically referenced local app and PWA-shell assets exist.');
