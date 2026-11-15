// Runs all engine tests (no Python needed: Swiss Ephemeris reference values are stored in ref_swe.json).
import { execFileSync } from 'child_process';
for (const f of ['verify_vs_swe.mjs', 'porutham.test.mjs', 'predict_smoke.mjs']) {
  console.log(`\n### ${f}`);
  const out = execFileSync(process.execPath, [new URL(f, import.meta.url).pathname], { encoding: 'utf8' });
  console.log(out.split('\n').slice(0, 14).join('\n'));
}
