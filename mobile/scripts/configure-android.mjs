import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(mobileDir, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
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
console.log('Configured Android deep link callback: ' + scheme + '://auth/callback');
