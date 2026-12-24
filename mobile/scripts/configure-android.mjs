import { readFile, writeFile, mkdir, cp } from 'node:fs/promises';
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
  ['mipmap-mdpi', 48],
  ['mipmap-hdpi', 72],
  ['mipmap-xhdpi', 96],
  ['mipmap-xxhdpi', 144],
  ['mipmap-xxxhdpi', 192]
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
const xxx = path.join(androidDir, 'app', 'src', 'main', 'res', 'mipmap-xxxhdpi');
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

// Install a minimal Device Laboratory native capability. It never requests root
// automatically. The only root command is a fixed, read-only identity probe.
const javaDir = path.join(androidDir, 'app', 'src', 'main', 'java', 'com', 'barangel', 'wonderai');
await mkdir(javaDir, { recursive: true });
const rootPlugin = "package com.barangel.wonderai;\n\nimport com.getcapacitor.JSObject;\nimport com.getcapacitor.JSArray;\nimport com.getcapacitor.Plugin;\nimport com.getcapacitor.PluginCall;\nimport com.getcapacitor.PluginMethod;\nimport com.getcapacitor.annotation.CapacitorPlugin;\nimport android.os.Build;\nimport java.io.BufferedReader;\nimport java.io.File;\nimport java.io.InputStreamReader;\nimport java.util.concurrent.TimeUnit;\n\n@CapacitorPlugin(name = \"WonderRoot\")\npublic class WonderRootPlugin extends Plugin {\n    @PluginMethod\n    public void getStatus(PluginCall call) {\n        String[] candidates = {\n            \"/system/bin/su\", \"/system/xbin/su\", \"/sbin/su\",\n            \"/su/bin/su\", \"/system_ext/bin/su\", \"/vendor/bin/su\"\n        };\n        JSObject result = new JSObject();\n        JSArray found = new JSArray();\n        for (String candidate : candidates) {\n            if (new File(candidate).exists()) found.put(candidate);\n        }\n        boolean testKeys = Build.TAGS != null && Build.TAGS.contains(\"test-keys\");\n        result.put(\"state\", found.length() > 0 || testKeys ? \"possible\" : \"not_detected\");\n        result.put(\"suPaths\", found);\n        result.put(\"testKeysHint\", testKeys);\n        result.put(\"probeRequired\", true);\n        result.put(\"message\", \"File and build tags are only hints. Root access is not confirmed until you explicitly run the read-only permission probe.\");\n        call.resolve(result);\n    }\n\n    @PluginMethod\n    public void probe(PluginCall call) {\n        new Thread(() -> {\n            Process process = null;\n            try {\n                process = new ProcessBuilder(\"su\", \"-c\", \"id\").redirectErrorStream(true).start();\n                boolean finished = process.waitFor(8, TimeUnit.SECONDS);\n                if (!finished) {\n                    process.destroyForcibly();\n                    JSObject timeout = new JSObject();\n                    timeout.put(\"state\", \"timeout\");\n                    timeout.put(\"rootGranted\", false);\n                    timeout.put(\"message\", \"The root permission request did not finish within the time limit.\");\n                    call.resolve(timeout);\n                    return;\n                }\n                StringBuilder output = new StringBuilder();\n                try (BufferedReader reader = new BufferedReader(new InputStreamReader(process.getInputStream()))) {\n                    String line;\n                    while ((line = reader.readLine()) != null && output.length() < 4096) output.append(line).append('\\n');\n                }\n                int exitCode = process.exitValue();\n                boolean granted = exitCode == 0 && output.toString().contains(\"uid=0\");\n                JSObject result = new JSObject();\n                result.put(\"state\", granted ? \"root_granted\" : \"not_granted\");\n                result.put(\"rootGranted\", granted);\n                result.put(\"exitCode\", exitCode);\n                result.put(\"output\", output.toString());\n                result.put(\"message\", granted ? \"The root manager authorised this read-only identity check.\" : \"Root was not granted or the device is not rooted. No system files were changed.\");\n                call.resolve(result);\n            } catch (Exception error) {\n                JSObject result = new JSObject();\n                result.put(\"state\", \"unavailable\");\n                result.put(\"rootGranted\", false);\n                result.put(\"message\", error.getClass().getSimpleName() + \": \" + String.valueOf(error.getMessage()));\n                call.resolve(result);\n            } finally {\n                if (process != null) process.destroy();\n            }\n        }, \"wonder-root-readonly-probe\").start();\n    }\n}";
await writeFile(path.join(javaDir, 'WonderRootPlugin.java'), rootPlugin, 'utf8');

// Bring the real native runtime into Capacitor's generated Android project.
// The Capacitor MainActivity remains the app entry point; these classes only
// provide additional device/model capabilities to the original website UI.
const nativeSource = path.join(mobileDir, 'native-src');
const nativeCpp = path.join(androidDir, 'app', 'src', 'main', 'cpp');
await mkdir(nativeCpp, { recursive: true });
await cp(path.join(nativeSource, 'cpp'), nativeCpp, { recursive: true });
await cp(path.join(nativeSource, 'java', 'com'), path.join(javaDir, '..', '..', '..'), { recursive: true });

const mainActivityPath = path.join(javaDir, 'MainActivity.java');
let mainActivity = await readFile(mainActivityPath, 'utf8');
if (!mainActivity.includes('registerPlugin(WonderRootPlugin.class)')) {
  mainActivity = mainActivity.replace('    protected void onCreate(Bundle savedInstanceState) {', '    protected void onCreate(Bundle savedInstanceState) {\n        registerPlugin(WonderRootPlugin.class);');
  await writeFile(mainActivityPath, mainActivity, 'utf8');
}
if (!mainActivity.includes('registerPlugin(WonderLocalAIPlugin.class)')) {
  mainActivity = mainActivity.replace('    protected void onCreate(Bundle savedInstanceState) {', '    protected void onCreate(Bundle savedInstanceState) {\\n        registerPlugin(WonderLocalAIPlugin.class);');
  await writeFile(mainActivityPath, mainActivity, 'utf8');
}
// Sign the optimised release variant with the same CI debug keystore used by
// debug builds. This keeps the APK directly installable without committing a
// private production keystore; users may need to uninstall an older build if
// its signing certificate differs.
const gradlePath = path.join(androidDir, 'app', 'build.gradle');
let gradle = await readFile(gradlePath, 'utf8');
const releaseBlock = /buildTypes\s*\{\s*release\s*\{/;
if (!releaseBlock.test(gradle)) {
  throw new Error('Could not locate the Android release build type for APK signing.');
}
if (!gradle.includes('signingConfig signingConfigs.debug')) {
  gradle = gradle.replace(releaseBlock, match => match + '\n            signingConfig signingConfigs.debug');
  await writeFile(gradlePath, gradle, 'utf8');
}

// Enable the native C++ inference library and packaged Rust JNI libraries.
const nativeGradle = `
android {
    defaultConfig {
        ndk { abiFilters 'arm64-v8a', 'armeabi-v7a', 'x86_64' }
    }
    sourceSets {
        main { jniLibs.srcDirs += 'src/main/jniLibs' }
    }
    externalNativeBuild {
        cmake {
            path file('src/main/cpp/CMakeLists.txt')
            version '3.22.1'
        }
    }
}
`;
if (!gradle.includes("src/main/cpp/CMakeLists.txt")) {
  gradle += "\\n" + nativeGradle;
  await writeFile(gradlePath, gradle, 'utf8');
}
\nconsole.log('Configured Android auth callback, official barAngel icon and installable signed release APK.');
