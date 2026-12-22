// Life topics from the horoscope: family bond, career, marriage, love & proposals.
// Uses the same house/planet strengths as the rest of the app (predict.js), so results agree with the full report.
import { A, siderealLon, rasiOf, periodsAt, jdOf, dateOfJd } from './astro.js';
import { eventWindows, periodScore } from './predict.js';
import { GOCHARA_GOOD } from './consts.js';

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
export const levelOf = (s) => (s >= 60 ? 'good' : s >= 47 ? 'mixed' : 'weak');
export const starsOfScore = (s) => clamp(Math.round((s - 22) / 13), 1, 5);

function hkScore(an, houses, karakas) {
  let h = 0, w = 0;
  houses.forEach((x, i) => { const wt = i === 0 ? 2 : 1; h += an.houseScore[x] * wt; w += wt; });
  const k = karakas.reduce((a, id) => a + an.strength[id], 0) / karakas.length;
  return 0.75 * (h / w) + 0.25 * k;
}
const together = (an, a, b) => an.chart.planets[a].rasi === an.chart.planets[b].rasi;
const aspects = (an, a, b) => an.aspectTargets(a).includes(an.chart.planets[b].house);
const linked = (an, a, b) => a === b || together(an, a, b) || aspects(an, a, b) || aspects(an, b, a);

// ---------------------------------------------------------------- the period running now, for a topic
export function currentPeriod(an, lords, now = new Date()) {
  const p = periodsAt(an.chart.dasa, jdOf(now));
  const md = p.md.lord, ad = p.ad.lord;
  let score = periodScore(an, md, ad);
  const rel = lords.includes(md) || lords.includes(ad);
  if (rel) score += 0.06;
  return { md, ad, mdEnd: dateOfJd(p.md.end), adEnd: dateOfJd(p.ad.end), score, related: rel, level: score >= 0.58 ? 'good' : score >= 0.45 ? 'mixed' : 'weak' };
}

// ---------------------------------------------------------------- family bond
export const FAMILY_KEYS = [
  { key: 'family', houses: [2, 4], karakas: [4, 1] },
  { key: 'mother', houses: [4], karakas: [1] },
  { key: 'father', houses: [9], karakas: [0] },
  { key: 'siblings', houses: [3, 11], karakas: [2] },
  { key: 'spouse', houses: [7], karakas: [5] },
  { key: 'children', houses: [5], karakas: [4] },
];
export function familyBond(an) {
  const female = an.chart.input.gender === 'F';
  const rels = FAMILY_KEYS.map((r) => {
    const karakas = r.key === 'spouse' && female ? [4] : r.karakas;
    let s = hkScore(an, r.houses, karakas);
    if (r.key === 'spouse' && an.doshas.some((d) => d.key === 'chevvai')) s -= 5;
    if (r.key === 'father' && an.doshas.some((d) => d.key === 'pitru')) s -= 4;
    const h = r.houses[0];
    return { key: r.key, house: h, score: Math.round(s), level: levelOf(s), stars: starsOfScore(s), lord: an.houseLord(h), occ: an.occupants(h) };
  });
  const overall = Math.round(rels.reduce((a, r) => a + r.score, 0) / rels.length);
  const lords = [an.houseLord(2), an.houseLord(4), 1, 4];
  return { rels, overall, level: levelOf(overall), now: currentPeriod(an, lords) };
}

// ---------------------------------------------------------------- career
export function careerInfo(an) {
  const P = an.chart.planets;
  const L = (h) => an.houseLord(h);
  const career = an.areas.find((a) => a.key === 'career');
  const wealth = an.areas.find((a) => a.key === 'wealth');
  const l10 = L(10);
  // tendencies (each with the reasons that were found)
  const biz = [], job = [], govt = [], abroad = [];
  if (an.houseScore[7] >= 55) biz.push('h7');
  if (an.strength[3] >= 58) biz.push('merc');
  if (P[l10].house === 7 || P[L(7)].house === 10) biz.push('l10l7');
  if ([3, 11].includes(P[l10].house)) biz.push('l10self');
  if (an.houseScore[6] >= 55) job.push('h6');
  if (an.strength[6] >= 55) job.push('sat');
  if (P[l10].house === 6 || P[L(6)].house === 10) job.push('l10l6');
  if (an.strength[0] >= 58 && (P[0].house === 10 || l10 === 0 || aspects(an, 0, l10) || an.aspectTargets(0).includes(10))) govt.push('sun10');
  if (P[0].house === 10 || P[2].house === 10) govt.push('sunmars10');
  if (P[l10].house === 12 || P[L(12)].house === 10) abroad.push('l10l12');
  if ([10, 12].includes(P[7].house)) abroad.push('rahu');
  if (P[L(9)].house === 12 || P[L(12)].house === 9) abroad.push('l9l12');
  const style = biz.length > job.length ? 'business' : job.length > biz.length ? 'job' : 'both';
  const fieldLords = [...new Set([l10, ...an.occupants(10), an.houseLord(1)])].slice(0, 3);
  const lords = [l10, L(11), L(1), 0, 6];
  return {
    career, wealth, style, biz, job, govt: govt.length > 0, abroad: abroad.length > 0, abroadWhy: abroad,
    fieldLords, now: currentPeriod(an, lords), windows: eventWindows(an, 'career', new Date()),
  };
}

// ---------------------------------------------------------------- marriage
export function marriageInfo(an) {
  const c = an.chart, P = c.planets;
  const female = c.input.gender === 'F';
  const area = an.areas.find((a) => a.key === 'marriage');
  const l7 = an.houseLord(7);
  const rasi7 = ((c.timeKnown ? c.lagnaRasi : P[1].rasi) + 6) % 12;
  const delay = [];
  if (P[6].house === 7 || aspects(an, 6, l7) || an.aspectTargets(6).includes(7) || together(an, 6, l7)) delay.push('saturn');
  if (['debilitated'].includes(P[5].dignity) || P[5].combust) delay.push('venus');
  if ([7].includes(P[7].house) || [7].includes(P[8].house)) delay.push('node7');
  const early = an.houseScore[7] >= 60 && !delay.length && (an.strength[5] >= 58 || an.strength[4] >= 60);
  const node = [];
  const fromRef = (rr, id) => ((P[id].rasi - rr + 12) % 12) + 1;
  for (const id of [7, 8]) {
    if (c.timeKnown && [1, 2, 7, 8].includes(fromRef(c.lagnaRasi, id))) node.push(['L', id, fromRef(c.lagnaRasi, id)]);
    else if ([1, 2, 7, 8].includes(fromRef(P[1].rasi, id))) node.push(['M', id, fromRef(P[1].rasi, id)]);
  }
  const doshas = an.doshas.filter((d) => ['chevvai', 'chevvaiCancel', 'kalasarpa'].includes(d.key));
  const lords = [l7, female ? 4 : 5, an.houseLord(2)];
  return {
    area, l7, rasi7, spouseKaraka: female ? 4 : 5, delay, early, nodeDosha: node, doshas,
    occ7: an.occupants(7), now: currentPeriod(an, lords), windows: eventWindows(an, 'marriage', new Date()),
  };
}

// ---------------------------------------------------------------- love & proposals
export function loveInfo(an, now = new Date()) {
  const c = an.chart, P = c.planets;
  const l5 = an.houseLord(5), l7 = an.houseLord(7);
  const why = [];
  if (l5 !== l7 && together(an, l5, l7)) why.push('l5l7conj');
  if (P[l5].house === 7 && P[l7].house === 5 && l5 !== l7) why.push('exchange');
  else if (P[l5].house === 7 || P[l7].house === 5) why.push('l5in7');
  if (l5 !== l7 && !together(an, l5, l7) && (aspects(an, l5, l7) || aspects(an, l7, l5))) why.push('l5l7asp');
  if (together(an, 5, 2)) why.push('venmars');
  if ([5, 7].includes(P[7].house)) why.push('rahu57');
  if ([5, 7].includes(P[5].house)) why.push('venus57');
  if (linked(an, 1, 5) && P[1].house === 5) why.push('moon5');
  const loveLevel = why.length >= 3 ? 'strong' : why.length >= 1 ? 'moderate' : 'low';
  const romance = hkScore(an, [5], [5, 1]);
  // next 12 months: Jupiter and Venus transits from the Moon sign
  const moonR = P[1].rasi;
  const months = [];
  for (let i = 0; i < 12; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 15, 12);
    const t = A.MakeTime(d);
    const jh = ((rasiOf(siderealLon(4, t)) - moonR + 12) % 12) + 1;
    const vh = ((rasiOf(siderealLon(5, t)) - moonR + 12) % 12) + 1;
    const ok5 = (h, id) => GOCHARA_GOOD[id].includes(h);
    let s = 0.45 * (ok5(jh, 4) ? 1 : 0.35) + 0.35 * (ok5(vh, 5) ? 1 : 0.3) + ([5, 7].includes(jh) ? 0.1 : 0) + ([5, 7].includes(vh) ? 0.1 : 0);
    months.push({ date: d, jh, vh, score: s, stars: clamp(Math.round(1 + ((s - 0.26) / 0.74) * 4), 1, 5) });
  }
  const lords = [l5, l7, 5, 1];
  return {
    l5, l7, why, loveLevel, romance: Math.round(romance), romanceLevel: levelOf(romance),
    months, now: currentPeriod(an, lords), windows: eventWindows(an, 'love', now),
  };
}
