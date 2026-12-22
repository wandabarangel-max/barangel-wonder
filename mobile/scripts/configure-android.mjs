import { readFile, writeFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(mobileDir, '..');
const androidDir = path.join(mobileDir, 'android');
const manifestPath = path.join(androidDir, 'app', 'src', 'main', 'AndroidManifest.xml');
let xml = await readFile(manifestPath, 'utf8');
const scheme = 'com.barangel.wonderai';
const activity = xml.match(/<activity\b([^>]*android:name="[^"]*MainActivity"[^>]*)>([\s\S]*?)<\/activity>/);
if (!activity) throw new Error('Could not locate the Capacitor MainActivity in AndroidManifest.xml.');
if (!activity[2].includes(scheme)) {
  const filter = [
    '            <intent-filter>',
    '                <action android:name="android.intent.action.VIEW" />',
    '                <category android:name="android.intent.category.DEFAULT" />',
    '                <category android:name="android.intent.category.BROWSABLE" />',
    '                <data android:scheme="' + scheme + '" android:host="auth" android:path="/callback" />',
    '            </intent-filter>'
  ].join('\n');
  const updatedActivity = activity[0].replace('</activity>', filter + '\n        </activity>');
  xml = xml.replace(activity[0], updatedActivity);
  await writeFile(manifestPath, xml, 'utf8');
}

// Replace Capacitor's placeholder launcher artwork with the repository's
// official gold-and-sapphire barAngel Wonder AI icon at every Android density.
const iconSvg = await readFile(path.join(repoRoot, 'barangel-wonder-icon.svg'));
const icon512 = await sharp(iconSvg).resize(512, 512, { fit: 'contain' }).png().toBuffer();
const density = [
  ['mipmap-mdpi-v4', 48],
  ['mipmap-hdpi-v4', 72],
  ['mipmap-xhdpi-v4', 96],
  ['mipmap-xxhdpi-v4', 144],
  ['mipmap-xxxhdpi-v4', 192]
];
for (const [folder, size] of density) {
  const dir = path.join(androidDir, 'app', 'src', 'main', 'res', folder);
  await mkdir(dir, { recursive: true });
  const png = await sharp(icon512).resize(size, size).png().toBuffer();
  await writeFile(path.join(dir, 'ic_launcher.png'), png);
  await writeFile(path.join(dir, 'ic_launcher_round.png'), png);
}
const foreground = await sharp(iconSvg).resize(432, 432, { fit: 'contain' }).png().toBuffer();
const adaptiveForeground = await sharp({
  create: { width: 512, height: 512, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }
}).composite([{ input: foreground, left: 40, top: 40 }]).png().toBuffer();
const xxx = path.join(androidDir, 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi-v4');
await writeFile(path.join(xxx, 'ic_launcher_foreground.png'), adaptiveForeground);
const anydpi = path.join(androidDir, 'app', 'src', 'main', 'res', 'mipmap-anydpi-v26');
await mkdir(anydpi, { recursive: true });
const adaptiveXml = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
`;
await writeFile(path.join(anydpi, 'ic_launcher.xml'), adaptiveXml);
await writeFile(path.join(anydpi, 'ic_launcher_round.xml'), adaptiveXml);
const valuesDir = path.join(androidDir, 'app', 'src', 'main', 'res', 'values');
await mkdir(valuesDir, { recursive: true });
await writeFile(path.join(valuesDir, 'ic_launcher_background.xml'), `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="ic_launcher_background">#03060B</color></resources>
`);
console.log('Configured Android auth callback and official barAngel Wonder AI launcher icon.');
