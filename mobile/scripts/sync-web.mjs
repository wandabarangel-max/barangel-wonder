import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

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

const required = ['index.html', 'config.js', 'supabase-client.js', 'manifest.json'];
for (const file of required) {
  const info = await stat(path.join(webDir, file)).catch(() => null);
  if (!info?.isFile()) throw new Error(`Required web asset missing from Android bundle: ${file}`);
}
console.log(`Prepared Android web bundle at ${webDir}`);
