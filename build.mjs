// Build: bundles the app into www/ (for Capacitor/Android) and a single self-contained HTML file (dist/).
import { build } from 'esbuild';
import fs from 'fs';
import path from 'path';

const root = path.dirname(new URL(import.meta.url).pathname);
const www = path.join(root, 'www');
const dist = path.join(root, 'dist');
fs.mkdirSync(path.join(www, 'fonts'), { recursive: true });
fs.mkdirSync(dist, { recursive: true });

const fonts = {
  'mm-ta-400.woff2': 'node_modules/@fontsource/mukta-malar/files/mukta-malar-tamil-400-normal.woff2',
  'mm-ta-600.woff2': 'node_modules/@fontsource/mukta-malar/files/mukta-malar-tamil-600-normal.woff2',
  'mm-la-400.woff2': 'node_modules/@fontsource/mukta-malar/files/mukta-malar-latin-400-normal.woff2',
  'mm-la-600.woff2': 'node_modules/@fontsource/mukta-malar/files/mukta-malar-latin-600-normal.woff2',
  'ar-ta-600.woff2': 'node_modules/@fontsource/arima/files/arima-tamil-600-normal.woff2',
  'ar-la-600.woff2': 'node_modules/@fontsource/arima/files/arima-latin-600-normal.woff2',
};
for (const [n, src] of Object.entries(fonts)) fs.copyFileSync(path.join(root, src), path.join(www, 'fonts', n));

const res = await build({
  entryPoints: [path.join(root, 'src/ui/app.js')], bundle: true, minify: true, format: 'iife', target: ['chrome80'],
  write: false, legalComments: 'none', define: { 'process.env.NODE_ENV': '"production"' },
});
const js = res.outputFiles[0].text;
const css = fs.readFileSync(path.join(root, 'src/ui/styles.css'), 'utf8');

const page = (cssTag, jsTag) => `<!doctype html>
<html lang="ta"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#7d1a28">
<title>Jothida Malar · ஜோதிட மலர்</title>
<link rel="manifest" href="manifest.webmanifest">
${cssTag}</head>
<body><div id="app"><div class="spinner"></div></div>
${jsTag}</body></html>`;

fs.writeFileSync(path.join(www, 'app.js'), js);
fs.writeFileSync(path.join(www, 'styles.css'), css);
fs.writeFileSync(path.join(www, 'index.html'), page('<link rel="stylesheet" href="styles.css">', '<script src="app.js"></script>'));
fs.writeFileSync(path.join(www, 'manifest.webmanifest'), JSON.stringify({
  name: 'Jothida Malar', short_name: 'ஜோதிட மலர்', start_url: './index.html', display: 'standalone',
  background_color: '#fbf4e2', theme_color: '#7d1a28', icons: [{ src: 'icon-512.png', sizes: '512x512', type: 'image/png' }],
}, null, 1));
if (fs.existsSync(path.join(root, 'assets/icon-512.png'))) fs.copyFileSync(path.join(root, 'assets/icon-512.png'), path.join(www, 'icon-512.png'));

// single-file version: fonts inlined as data URIs, no manifest
let cssInline = css;
for (const n of Object.keys(fonts)) {
  const b64 = fs.readFileSync(path.join(www, 'fonts', n)).toString('base64');
  cssInline = cssInline.replace(`url(fonts/${n})`, `url(data:font/woff2;base64,${b64})`);
}
const single = page(`<style>${cssInline}</style>`, `<script>${js.replace(/<\/script/gi, '<\\/script')}</script>`).replace('<link rel="manifest" href="manifest.webmanifest">\n', '');
fs.writeFileSync(path.join(dist, 'JothidaMalar.html'), single);
console.log('www/app.js', (js.length / 1024).toFixed(0), 'KB; dist/JothidaMalar.html', (single.length / 1024).toFixed(0), 'KB');
