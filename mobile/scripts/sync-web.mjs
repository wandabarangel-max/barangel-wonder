import { cp, mkdir, readdir, rm, stat, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(mobileDir, '..');
const webDir = path.join(mobileDir, 'www');

const excludedDirs = new Set([
  '.git', '.github', '.vercel', '.vscode', 'node_modules',
  'mobile', 'desktop', 'cloudflare', 'supabase', 'api',
  '__pycache__', '.venv', 'venv', 'dist', 'build'
]);
const excludedFiles = new Set([
  'README.md', 'Dockerfile', 'docker-compose.yml', 'render.yaml',
  'requirements.txt', 'Procfile', '.gitignore', '.gitattributes'
]);
const excludedExtensions = new Set([
  '.py', '.pyc', '.pyo', '.db', '.sqlite', '.sqlite3',
  '.log', '.zip', '.apk', '.aab', '.exe', '.deb', '.AppImage'
]);

async function copyPublicTree(source, destination) {
  await mkdir(destination, { recursive: true });
  for (const entry of await readdir(source, { withFileTypes: true })) {
    const name = entry.name;
    if (name.startsWith('.') || excludedFiles.has(name)) continue;
    const from = path.join(source, name);
    const to = path.join(destination, name);
    if (entry.isDirectory()) {
      if (excludedDirs.has(name)) continue;
      await copyPublicTree(from, to);
      continue;
    }
    if (!entry.isFile()) continue;
    if (excludedExtensions.has(path.extname(name).toLowerCase())) continue;
    if (name.startsWith('.env')) continue;
    await cp(from, to);
  }
}

await rm(webDir, { recursive: true, force: true });
await mkdir(webDir, { recursive: true });
await copyPublicTree(repoRoot, webDir);

const required = ['index.html', 'config.js', 'supabase-client.js', 'manifest.json', 'service-worker.js'];
for (const file of required) {
  const info = await stat(path.join(webDir, file)).catch(() => null);
  if (!info?.isFile()) throw new Error('Required web asset missing from Android bundle: ' + file);
}


const mediaExtensions = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.avif', '.svg', '.mp4', '.webm', '.mov']);
const mediaManifest = [];
async function collectBundledMedia(directory, prefix = '') {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const absolute = path.join(directory, entry.name);
    const relative = path.posix.join(prefix, entry.name);
    if (entry.isDirectory()) {
      await collectBundledMedia(absolute, relative);
      continue;
    }
    if (!entry.isFile() || !mediaExtensions.has(path.extname(entry.name).toLowerCase())) continue;
    const info = await stat(absolute);
    mediaManifest.push({
      path: relative.split(path.sep).join('/'),
      name: entry.name,
      bytes: info.size,
      type: ['.mp4', '.webm', '.mov'].includes(path.extname(entry.name).toLowerCase()) ? 'video' : 'image'
    });
  }
}
await collectBundledMedia(webDir);
mediaManifest.sort((a, b) => a.name.localeCompare(b.name));
await writeFile(path.join(webDir, 'native-media-manifest.json'), JSON.stringify(mediaManifest), 'utf8');
console.log('Indexed ' + mediaManifest.length + ' bundled image/video assets for the Android gallery.');

const htmlPath = path.join(webDir, 'index.html');
let html = await readFile(htmlPath, 'utf8');
// Native bridge runs before the app scripts so it can provide local plugins and
// the bundled Supabase SDK before supabase-client.js initialises.
html = html.replace(/<script id="ba-supabase-sdk"[^>]*><\/script>/i, '');
if (!html.includes('window.__BA_NATIVE_APP__=true')) {
  html = html.replace('<head>', '<head>\n<script>window.__BA_NATIVE_APP__=true;</script>\n<script src="native-bridge.js"></script>');
}
await writeFile(htmlPath, html, 'utf8');

await build({
  entryPoints: [path.join(mobileDir, 'src/native-bridge.js')],
  outfile: path.join(webDir, 'native-bridge.js'),
  bundle: true,
  format: 'iife',
  platform: 'browser',
  target: ['es2020'],
  minify: true,
  sourcemap: false
});

console.log('Prepared the full website bundle and Android native bridge at ' + webDir);
