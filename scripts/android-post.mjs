// Post-processing after `cap add android`: Tamil launcher label, version numbers and release signing.
// Signing values come from environment variables set by the GitHub release workflow (never stored in the code).
import fs from 'fs';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
const res = 'android/app/src/main/res';
fs.mkdirSync(`${res}/values-ta`, { recursive: true });
fs.writeFileSync(`${res}/values-ta/strings.xml`, `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">ஜோதிட மலர்</string>
    <string name="title_activity_main">ஜோதிட மலர்</string>
</resources>
`);
const g = 'android/app/build.gradle';
let s = fs.readFileSync(g, 'utf8');
s = s.replace(/versionName "[^"]*"/, `versionName "${pkg.version}"`);
s = s.replace(/versionCode \d+/, 'versionCode((System.getenv("VERSION_CODE") ?: "1").toInteger())');
if (!s.includes('signingConfigs {')) {
  s = s.replace(/\n    buildTypes \{/, `
    signingConfigs {
        release {
            if (System.getenv("RK_KEYSTORE_PATH")) {
                storeFile file(System.getenv("RK_KEYSTORE_PATH"))
                storePassword System.getenv("RK_KEYSTORE_PASSWORD")
                keyAlias System.getenv("RK_KEY_ALIAS")
                keyPassword System.getenv("RK_KEY_PASSWORD")
            }
        }
    }
    buildTypes {`);
  s = s.replace(/release \{\n(\s+)minifyEnabled false/, (m, ind) => `release {\n${ind}if (System.getenv("RK_KEYSTORE_PATH")) { signingConfig signingConfigs.release }\n${ind}minifyEnabled false`);
}
fs.writeFileSync(g, s);
console.log('android post-processing done');
