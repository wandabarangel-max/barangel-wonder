import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const webDir = path.join(mobileDir, 'www');
const rootHtml = await readFile(path.join(webDir, 'index.html'), 'utf8');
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

if (missing.size) {
  console.error('Android asset audit found missing local files:');
  for (const file of [...missing].sort()) console.error(' - ' + file);
  process.exit(1);
}
console.log('Android asset audit passed: all statically referenced local app and PWA-shell assets exist.');
