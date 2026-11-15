import fs from 'fs';
import * as A from 'astronomy-engine';
import { siderealLon, ascendant, speedOf } from '../src/engine/astro.js';
const cases = JSON.parse(fs.readFileSync(new URL('./ref_swe.json', import.meta.url)));
const d = (a, b) => Math.abs(((a - b + 540) % 360) - 180);
let worst = { sun:0, moon:0, mars:0, mer:0, jup:0, ven:0, sat:0, rahu:0, asc:0 }; const keys = Object.keys(worst);
let worstSpeedMismatch = 0;
for (const c of cases) {
  const ms = (c.jd - 2440587.5) * 86400000;
  const t = A.MakeTime(new Date(ms));
  for (let i = 0; i < 7; i++) {
    const e = d(siderealLon(i, t), c.planets[i][0]);
    if (e > worst[keys[i]]) worst[keys[i]] = e;
    if ((speedOf(i, t) < 0) !== (c.planets[i][1] < 0)) worstSpeedMismatch++;
  }
  worst.rahu = Math.max(worst.rahu, d(siderealLon(7, t), c.rahu));
  worst.asc = Math.max(worst.asc, d(ascendant(t, c.lat, c.lon), c.asc));
}
console.log('cases:', cases.length);
console.log('max abs error (degrees):'); for (const k of keys) console.log(' ', k.padEnd(5), worst[k].toFixed(5), '(' + (worst[k] * 3600).toFixed(1) + '")');
console.log('retrograde flag mismatches:', worstSpeedMismatch);
