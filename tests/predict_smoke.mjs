import { computeChart } from '../src/engine/astro.js';
import * as pr from '../src/engine/predict.js';
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const lv = {}; const yl = {}; const ar = {}; const yg = {}; const ds = {};
let t0 = Date.now();
for (let i = 0; i < 150; i++) {
  const c = computeChart({ name: 'x', gender: i % 2 ? 'F' : 'M', y: rnd(1940, 2020), m: rnd(1, 12), d: rnd(1, 28), hh: rnd(0, 23), mm: rnd(0, 59), timeKnown: i % 5 !== 0, lat: 10.79, lon: 78.7, tz: 'Asia/Kolkata' });
  const an = pr.analyze(c);
  for (const g of an.goodness) { const l = pr.levelOf(g); lv[l] = (lv[l] || 0) + 1; }
  for (const a of an.areas) ar[a.level] = (ar[a.level] || 0) + 1;
  for (const y of an.yogas) yg[y.key] = (yg[y.key] || 0) + 1;
  for (const d of an.doshas) ds[d.key] = (ds[d.key] || 0) + 1;
  if (i < 30) for (const y of pr.lifeYears(an, 90)) yl[y.level] = (yl[y.level] || 0) + 1;
}
console.log('ms/chart incl life(30):', ((Date.now() - t0) / 150).toFixed(1));
console.log('planet goodness levels', lv); console.log('area levels', ar); console.log('year levels', yl);
console.log('yogas per 150', yg); console.log('doshas per 150', ds);
const c = computeChart({ name: 'Test', gender: 'M', y: 1985, m: 6, d: 15, hh: 10, mm: 30, timeKnown: true, lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' });
const an = pr.analyze(c);
for (const lg of [0, 1]) {
  console.log('\n=== lang', lg);
  console.log(pr.areaText(an, an.areas[3], lg));
  console.log(pr.dasaText(an, c.dasa.mds[2].lord, lg));
  console.log(pr.bhuktiText(an, 4, 6, lg));
  const ys = pr.lifeYears(an); console.log(ys[41].year, ys[41].stars, pr.yearText(an, ys[41], lg));
  console.log(pr.yogaTexts(an, lg).map((y) => y.name + ': ' + y.text).join('\n'));
  console.log(pr.doshaTexts(an, lg).map((y) => y.name + ': ' + y.text).join('\n'));
}
let t1 = Date.now();
for (const k of Object.keys(pr.EVENT_TITLES)) console.log(k, pr.eventWindows(an, k).map((w) => pr.fmtMY(w.start, 0) + '–' + pr.fmtMY(w.end, 0)));
console.log('windows ms', Date.now() - t1);
t1 = Date.now(); const sc = pr.saturnCycles(an); console.log('sat cycles ms', Date.now() - t1, sc.cycles.map((x) => x.kind + ' ' + pr.fmtMY(x.start, 0) + '-' + pr.fmtMY(x.end, 0)).join(' | '));
t1 = Date.now(); console.log(pr.upcomingIngresses(an).map((e) => e.id + ':' + e.rasi + ' ' + pr.fmtD(e.date, 0) + ' hm' + e.hm).join(', '), Date.now() - t1, 'ms');
const kp = pr.keyPeriods(an); console.log('golden', kp.golden.map((p) => p.md + '-' + p.ad + ' ' + pr.fmtMY(p.start, 0)), 'caution', kp.caution.map((p) => p.md + '-' + p.ad + ' ' + pr.fmtMY(p.start, 0)));
console.log(pr.transitsNow(an).map((t) => pr.transitText(t.id, t.hm, t.hl, t.good, 1)).slice(4, 7));
