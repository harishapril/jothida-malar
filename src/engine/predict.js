// Prediction engine: strengths, functional nature, house scores, yogas, doshas, dasa interpretation,
// transits (gochara), Sade Sati, event windows and year-by-year life outlook.
import {
  RASI_LORD, EXALT, ASPECTS, relation, GOCHARA_GOOD, DASA_YEARS, YEAR_DAYS,
} from './consts.js';
import {
  A, siderealLon, rasiOf, dignityOf, subPeriods, periodsAt, dateOfJd, jdOf, findIngresses, norm,
} from './astro.js';
import { PLANET, RASI, DIGNITY, HOUSE, MONTHS, NAK } from '../data/names.js';
import {
  PLANET_INFO, HOUSE_THEME, AREAS, TPL, YOGA_TEXT, DOSHA_TEXT, KALASARPA_TYPES, SADE_PHASE, AGE_FOCUS,
} from '../data/content.js';

const KENDRA = [1, 4, 7, 10];
const TRIKONA = [1, 5, 9];
const DUSTHANA = [6, 8, 12];
const UPACHAYA = [3, 6, 10, 11];
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const timeOf = (date) => A.MakeTime(date);

// ---------------------------------------------------------------- text helpers
export function tpl(pair, vars, lg) {
  return pair[lg].replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
}
export function ord(n, lg) {
  if (lg === 1) return `${n}-ஆம்`;
  const s = n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th';
  return `${n}${s}`;
}
export function fmtD(date, lg) {
  return `${String(date.getUTCDate()).padStart(2, '0')} ${MONTHS[date.getUTCMonth()][lg]} ${date.getUTCFullYear()}`;
}
export function fmtMY(date, lg) {
  return `${MONTHS[date.getUTCMonth()][lg]} ${date.getUTCFullYear()}`;
}
const pn = (id, lg) => PLANET[id][lg];
const DIG_PHRASE = {
  exalted: ['exalted', 'உச்ச'], moolatrikona: ['in its moolatrikona sign', 'மூலத்திரிகோண'], own: ['in its own sign', 'ஆட்சி'],
  friend: ['in a friendly sign', 'நட்பு'], neutral: ['in a neutral sign', 'சம'], enemy: ["in an enemy's sign", 'பகை'], debilitated: ['debilitated', 'நீச'],
};
const digP = (d, lg) => DIG_PHRASE[d][lg];
const andJoin = (arr, lg) => (arr.length <= 1 ? arr.join('') : arr.slice(0, -1).join(', ') + (lg ? ', ' : ' and ') + arr[arr.length - 1]);
export function levelOf(x) {
  return x >= 0.7 ? 'excellent' : x >= 0.59 ? 'good' : x >= 0.47 ? 'mixed' : 'weak';
}
export function starsOf(x) { return x >= 0.7 ? 5 : x >= 0.59 ? 4 : x >= 0.47 ? 3 : x >= 0.38 ? 2 : 1; }

// ---------------------------------------------------------------- analysis
const DIG_SCORE = { exalted: 90, moolatrikona: 80, own: 75, friend: 62, neutral: 50, enemy: 38, debilitated: 20 };
const FW = { 1: 0.8, 2: 0.2, 3: -0.4, 4: 0.4, 5: 1, 6: -0.8, 7: 0.2, 8: -0.8, 9: 1, 10: 0.6, 11: -0.1, 12: -0.5 };
const PLACE_Q = { 1: 0.8, 2: 0.7, 3: 0.55, 4: 0.75, 5: 0.85, 6: 0.45, 7: 0.7, 8: 0.25, 9: 0.9, 10: 0.85, 11: 0.85, 12: 0.3 };
const EXALTED_IN = {}; for (const [id, [r]] of Object.entries(EXALT)) if (+id < 7) EXALTED_IN[r] = +id;

export function analyze(chart) {
  const P = chart.planets;
  const L = chart.lagnaRasi;
  const waxing = chart.panchang.paksha === 0;
  const isBenefic = (id) => id === 4 || id === 5 || id === 3 || (id === 1 && waxing);
  const houseLord = (h) => RASI_LORD[(L + h - 1) % 12];
  const rasiOfHouse = (h) => (L + h - 1) % 12;
  const occupants = (h) => P.filter((p) => p.house === h).map((p) => p.id);
  const aspectTargets = (id) => ASPECTS[id].map((a) => ((P[id].house - 1 + a - 1) % 12) + 1);
  const aspectsOn = (h) => P.filter((p) => aspectTargets(p.id).includes(h)).map((p) => p.id);
  const owned = (id) => { const r = []; for (let h = 1; h <= 12; h++) if (houseLord(h) === id) r.push(h); return r; };
  const houseFromMoon = (id) => ((P[id].rasi - P[1].rasi + 12) % 12) + 1;

  // neecha bhanga
  const neechaBhanga = {};
  for (const p of P) {
    if (p.dignity !== 'debilitated' || p.id >= 7) continue;
    const lordOfSign = RASI_LORD[p.rasi];
    const exaltLord = EXALTED_IN[p.rasi];
    let n = 0;
    for (const id of [lordOfSign, exaltLord]) {
      if (id === undefined) continue;
      if (KENDRA.includes(P[id].house)) n++;
      if (KENDRA.includes(houseFromMoon(id))) n++;
    }
    if (P[lordOfSign].rasi === p.rasi) n++;
    if (n >= 2) neechaBhanga[p.id] = true;
  }

  // strengths 0..100
  const strength = [];
  for (const p of P) {
    let s = DIG_SCORE[p.dignity];
    const h = p.house;
    const mal = !isBenefic(p.id);
    if (KENDRA.includes(h) || TRIKONA.includes(h)) s += 8;
    else if (h === 11) s += 5;
    else if (h === 3 && mal) s += 4;
    else if (h === 6) s += mal ? 2 : -6;
    else if (h === 8 || h === 12) s -= 10;
    if (p.combust) s -= 12;
    if (p.vargottama) s += 8;
    const nd = dignityOf(p.id, p.navRasi * 30 + 15);
    if (nd === 'exalted' || nd === 'own' || nd === 'moolatrikona') s += 6;
    else if (nd === 'debilitated') s -= 6;
    if (neechaBhanga[p.id]) s += 30;
    let ben = 0, malc = 0;
    for (const q of P) {
      if (q.id === p.id) continue;
      const touches = q.house === p.house || aspectTargets(q.id).includes(p.house);
      if (!touches) continue;
      if (isBenefic(q.id)) ben += q.id === 4 ? 5 : 3; else malc += 3;
    }
    s += Math.min(ben, 10) - Math.min(malc, 9);
    strength[p.id] = clamp(Math.round(s), 5, 98);
  }

  // functional nature
  const functional = [];
  for (let id = 0; id < 7; id++) {
    const hs = owned(id);
    let f = hs.reduce((a, h) => a + FW[h], 0);
    if (hs.some((h) => [4, 7, 10].includes(h)) && hs.some((h) => [5, 9].includes(h))) f += 0.6; // yogakaraka
    functional[id] = f;
  }
  for (const id of [7, 8]) {
    const disp = RASI_LORD[P[id].rasi];
    const h = P[id].house;
    functional[id] = 0.5 * functional[disp] + (UPACHAYA.includes(h) ? 0.5 : DUSTHANA.includes(h) ? -0.5 : TRIKONA.includes(h) ? 0.2 : 0);
  }

  const goodness = P.map((p) => {
    let place = PLACE_Q[p.house];
    if (!isBenefic(p.id) && (p.house === 3 || p.house === 6)) place = 0.7;
    return 0.4 * clamp(0.5 + functional[p.id] / 2.4, 0, 1) + 0.4 * (strength[p.id] / 100) + 0.2 * place;
  });

  // house scores
  const KARAKA = { 1: 0, 2: 4, 3: 2, 4: 1, 5: 4, 6: 2, 7: 5, 8: 6, 9: 4, 10: 0, 11: 4, 12: 6 };
  const houseScore = [null];
  for (let h = 1; h <= 12; h++) {
    const lord = houseLord(h);
    let sc = 50 + 0.5 * (strength[lord] - 50);
    const rel = ((P[lord].house - h + 12) % 12) + 1;
    if (DUSTHANA.includes(rel)) sc -= 10; else if (rel !== 3) sc += 6;
    for (const id of occupants(h)) {
      if (isBenefic(id)) sc += id === 4 ? 8 : 6;
      else sc += UPACHAYA.includes(h) ? 4 : -5;
    }
    for (const id of aspectsOn(h)) {
      if (P[id].house === h) continue;
      if (isBenefic(id)) sc += id === 4 ? 6 : 4; else sc += UPACHAYA.includes(h) ? 1 : -3;
    }
    sc += 0.2 * (strength[KARAKA[h]] - 50);
    houseScore[h] = clamp(Math.round(sc), 8, 95);
  }

  const an = {
    chart, strength, functional, goodness, houseScore, neechaBhanga, waxing,
    isBenefic, houseLord, rasiOfHouse, occupants, aspectsOn, aspectTargets, owned, houseFromMoon,
  };
  an.doshas = detectDoshas(an);
  an.yogas = detectYogas(an);
  an.areas = scoreAreas(an);
  return an;
}

// ---------------------------------------------------------------- life areas
const AREA_KARAKA = { self: [0, 1], wealth: [4], education: [3, 4], career: [0, 6], marriage: [5], children: [4], property: [2, 1], siblings: [2], health: [0, 1], fortune: [4, 0], foreign: [7], spiritual: [8, 4] };
function scoreAreas(an) {
  return AREAS.map((area) => {
    const hs = area.houses;
    let hAvg = 0, w = 0;
    hs.forEach((h, i) => { const wt = i === 0 ? 2 : 1; hAvg += an.houseScore[h] * wt; w += wt; });
    hAvg /= w;
    const ks = AREA_KARAKA[area.key];
    const kAvg = ks.reduce((a, id) => a + an.strength[id], 0) / ks.length;
    let score = 0.75 * hAvg + 0.25 * kAvg;
    if (area.key === 'marriage' && an.doshas.some((d) => d.key === 'chevvai')) score -= 6;
    const level = score >= 60 ? 'good' : score >= 47 ? 'mixed' : 'weak';
    return { key: area.key, score: Math.round(score), level, stars: clamp(Math.round((score - 22) / 13), 1, 5), area };
  });
}

export function areaText(an, ar, lg) {
  const out = [ar.area[ar.level][lg]];
  const P = an.chart.planets;
  const h = ar.area.houses[0];
  const lord = an.houseLord(h);
  const lh = P[lord].house;
  out.push(lg
    ? `${ord(h, 1)} வீட்டு அதிபதி ${pn(lord, 1)}, ${ord(lh, 1)} வீட்டில் (${HOUSE_THEME[lh - 1][1]}) ${digP(P[lord].dignity, 1)} நிலையில் உள்ளார்.`
    : `The lord of the ${ord(h, 0)} house, ${pn(lord, 0)}, is in the ${ord(lh, 0)} house (${HOUSE_THEME[lh - 1][0]}), ${digP(P[lord].dignity, 0)}.`);
  const occ = an.occupants(h);
  if (occ.length) {
    out.push(lg
      ? `இந்த வீட்டில் ${andJoin(occ.map((id) => pn(id, 1)), 1)} உள்ளனர்.`
      : `Planets in this house: ${andJoin(occ.map((id) => pn(id, 0)), 0)}.`);
  }
  if (ar.key === 'career') {
    const ids = [...new Set([lord, ...occ, an.houseLord(1)])].slice(0, 3);
    out.push((lg ? 'பொருத்தமான துறைகள்: ' : 'Suitable fields: ') + ids.map((id) => PLANET_INFO[id].prof[lg]).join('; ') + '.');
  }
  if (ar.key === 'marriage') {
    const v = P[5];
    out.push(lg
      ? `களத்திரகாரகன் சுக்கிரன் ${ord(v.house, 1)} வீட்டில் ${digP(v.dignity, 1)} நிலையில் உள்ளார்.`
      : `Venus, the significator of marriage, is in the ${ord(v.house, 0)} house, ${digP(v.dignity, 0)}.`);
  }
  return out.join(' ');
}

// ---------------------------------------------------------------- yogas & doshas
function detectYogas(an) {
  const P = an.chart.planets;
  const out = [];
  const add = (key, detail = '') => out.push({ key, detail });
  const hm = (id) => an.houseFromMoon(id);
  const same = (a, b) => P[a].rasi === P[b].rasi;
  const mutual7 = (a, b) => ((P[b].rasi - P[a].rasi + 12) % 12) === 6;
  const exchange = (a, b) => RASI_LORD[P[a].rasi] === b && RASI_LORD[P[b].rasi] === a;
  const linked = (a, b) => a !== b && (same(a, b) || exchange(a, b));
  void mutual7;

  if (KENDRA.includes(hm(4)) && P[4].dignity !== 'debilitated') add('gajakesari');
  if (same(0, 3)) add('budhaditya');
  if (same(1, 2)) add('chandramangala');
  const mp = { 2: 'ruchaka', 3: 'bhadra', 4: 'hamsa', 5: 'malavya', 6: 'sasa' };
  for (const id of [2, 3, 4, 5, 6]) {
    const d = P[id].dignity;
    if (KENDRA.includes(P[id].house) && (d === 'own' || d === 'exalted' || d === 'moolatrikona')) add(mp[id]);
  }
  // raja yoga
  const raja = new Set();
  for (const k of [1, 4, 7, 10]) for (const t of [5, 9]) {
    const a = an.houseLord(k), b = an.houseLord(t);
    if (linked(a, b)) raja.add(`${Math.min(a, b)}-${Math.max(a, b)}|${k}|${t}`);
  }
  // single planet owning kendra + trikona (yogakaraka) placed well
  const rj = [...raja].map((s) => s.split('|'));
  if (rj.length) add('raja', rj.slice(0, 3).map(([pair, k, t]) => ({ pair: pair.split('-').map(Number), k: +k, t: +t })));
  // dhana yoga
  const dh = [];
  for (const [x, y] of [[2, 11], [2, 5], [2, 9], [11, 5], [11, 9], [5, 9]]) {
    const a = an.houseLord(x), b = an.houseLord(y);
    if (linked(a, b)) dh.push({ pair: [a, b], k: x, t: y });
  }
  if (P[an.houseLord(2)].house === 11 || P[an.houseLord(11)].house === 2) dh.push({ pair: [an.houseLord(2), an.houseLord(11)], k: 2, t: 11 });
  if (dh.length) add('dhana', dh.slice(0, 2));
  // viparita
  const vp = [6, 8, 12].filter((h) => DUSTHANA.includes(P[an.houseLord(h)].house) && P[an.houseLord(h)].house !== h);
  if (vp.length) add('viparita', vp.map((h) => ({ h, id: an.houseLord(h) })));
  for (const id of Object.keys(an.neechaBhanga)) add('neechabhanga', +id);
  // amala
  const occ10 = an.occupants(10);
  if (occ10.length === 1 && [3, 4, 5].includes(occ10[0])) add('amala');
  // saraswati
  const good = (id) => [1, 2, 4, 5, 7, 9, 10].includes(P[id].house);
  if (good(3) && good(4) && good(5) && ['own', 'exalted', 'moolatrikona', 'friend'].includes(P[4].dignity)) add('saraswati');
  // lakshmi
  const l9 = an.houseLord(9);
  if (['own', 'exalted', 'moolatrikona'].includes(P[l9].dignity) && (KENDRA.includes(P[l9].house) || TRIKONA.includes(P[l9].house)) && an.strength[an.houseLord(1)] >= 60) add('lakshmi');
  // adhi
  if ([3, 4, 5].filter((id) => [6, 7, 8].includes(hm(id))).length >= 2) add('adhi');
  // sunapha / anapha
  if (P.some((p) => ![0, 1, 7, 8].includes(p.id) && [2, 12].includes(hm(p.id)))) add('sunapha');
  // parivartana
  const pv = [];
  for (let a = 0; a < 7; a++) for (let b = a + 1; b < 7; b++) if (exchange(a, b)) pv.push([a, b]);
  if (pv.length) add('parivartana', pv);
  return out;
}

function detectDoshas(an) {
  const P = an.chart.planets;
  const out = [];
  const DOSHA_H = [2, 4, 7, 8, 12];
  const marsFrom = (refRasi) => ((P[2].rasi - refRasi + 12) % 12) + 1;
  const hL = marsFrom(an.chart.lagnaRasi), hM = marsFrom(P[1].rasi), hV = marsFrom(P[5].rasi);
  const refs = [];
  if (an.chart.timeKnown && DOSHA_H.includes(hL)) refs.push(['L', hL]);
  if (DOSHA_H.includes(hM)) refs.push(['M', hM]);
  if (refs.length) {
    const reasons = [];
    if (['own', 'exalted'].includes(P[2].dignity)) reasons.push(['Mars in own/exalted sign', 'செவ்வாய் ஆட்சி/உச்சம்']);
    if (P[4].rasi === P[2].rasi || an.aspectTargets(4).includes(P[2].house)) reasons.push(['Jupiter conjoins/aspects Mars', 'செவ்வாயைக் குரு பார்க்கிறார்/சேர்ந்துள்ளார்']);
    const h = refs[0][1];
    const r = P[2].rasi;
    if ((h === 2 && (r === 2 || r === 5)) || (h === 4 && (r === 0 || r === 7)) || (h === 7 && (r === 9 || r === 3)) || (h === 8 && (r === 8 || r === 11)) || (h === 12 && (r === 1 || r === 6))) {
      reasons.push(['traditional exception for this sign', 'இந்த ராசிக்கான பாரம்பரிய விலக்கு']);
    }
    out.push({ key: reasons.length ? 'chevvaiCancel' : 'chevvai', refs, reasons, alsoVenus: DOSHA_H.includes(hV) });
  }
  // kala sarpa
  const rahu = P[7].lon;
  const within = (lon) => norm(lon - rahu) < 180; // between Rahu -> Ketu going forward
  const sides = [0, 1, 2, 3, 4, 5, 6].map((id) => within(P[id].lon));
  if (sides.every((s) => s) || sides.every((s) => !s)) out.push({ key: 'kalasarpa', type: KALASARPA_TYPES[P[7].house - 1], amrita: !sides[0] });
  // kemadruma
  const hm = (id) => an.houseFromMoon(id);
  const around = P.some((p) => [0, 2, 3, 4, 5, 6].includes(p.id) && p.id !== 0 && [1, 2, 12].includes(hm(p.id)));
  const cancel = P.some((p) => [2, 3, 4, 5, 6].includes(p.id) && KENDRA.includes(p.house));
  if (!around && !cancel) out.push({ key: 'kemadruma' });
  if (P[4].rasi === P[7].rasi || P[4].rasi === P[8].rasi) out.push({ key: 'guruchandala' });
  for (const lum of [0, 1]) for (const node of [7, 8]) {
    if (P[lum].rasi === P[node].rasi && Math.abs(((P[lum].lon - P[node].lon + 540) % 360) - 180) < 10) out.push({ key: 'grahana', p: lum, node });
  }
  if (P[0].rasi === P[7].rasi || P[0].rasi === P[8].rasi || P[7].house === 9 || P[8].house === 9) out.push({ key: 'pitru' });
  return out;
}

const pairText = (pair, lg) => andJoin(pair.map((id) => pn(id, lg)), lg);
export function yogaTexts(an, lg) {
  return an.yogas.map((y) => {
    const [name, desc] = YOGA_TEXT[y.key];
    let detail = '';
    if (y.key === 'raja' || y.key === 'dhana') detail = y.detail.map((d) => `${pairText(d.pair, lg)}: ${ord(d.k, lg)}/${ord(d.t, lg)}`).join('; ');
    else if (y.key === 'viparita') detail = y.detail.map((d) => `${ord(d.h, lg)} ${lg ? 'அதிபதி' : 'lord'} ${pn(d.id, lg)}`).join('; ');
    else if (y.key === 'neechabhanga') detail = pn(y.detail, lg);
    else if (y.key === 'parivartana') detail = y.detail.map((p) => pairText(p, lg)).join('; ');
    return { key: y.key, name: name[lg], text: tpl(desc, { detail }, lg), good: true };
  });
}
export function doshaTexts(an, lg) {
  return an.doshas.map((d) => {
    const [name, desc] = DOSHA_TEXT[d.key];
    const vars = {};
    if (d.key === 'chevvai' || d.key === 'chevvaiCancel') {
      vars.n = ord(d.refs[0][1], lg);
      vars.ref = d.refs[0][0] === 'L' ? (lg ? 'லக்னத்தில்' : 'the ascendant') : (lg ? 'சந்திரனில்' : 'the Moon');
      vars.reason = d.reasons.map((r) => r[lg]).join(', ');
    }
    if (d.key === 'kalasarpa') vars.type = d.type[lg] + (d.amrita ? (lg ? ' – கால அமிர்த' : ' – Kala Amrita') : '');
    if (d.key === 'grahana') { vars.p = pn(d.p, lg); vars.node = pn(d.node, lg); }
    return { key: d.key, name: tpl(name, vars, lg), text: tpl(desc, vars, lg), good: d.key === 'chevvaiCancel' };
  });
}

// ---------------------------------------------------------------- dasa interpretation
export function themesOf(an, id, max = 2) {
  const P = an.chart.planets;
  const hs = [P[id].house, ...(id < 7 ? an.owned(id) : [])];
  const uniq = [...new Set(hs)];
  uniq.sort((a, b) => (DUSTHANA.includes(a) ? 1 : 0) - (DUSTHANA.includes(b) ? 1 : 0));
  return uniq.slice(0, max);
}
export function periodScore(an, md, ad) {
  let rel = { own: 0.65, friend: 0.65, neutral: 0.5, enemy: 0.35 }[relation(md, ad)];
  const pos = ((an.chart.planets[ad].house - an.chart.planets[md].house + 12) % 12) + 1;
  if ([1, 4, 5, 7, 9, 10, 11].includes(pos)) rel += 0.15; else if (DUSTHANA.includes(pos)) rel -= 0.15;
  return 0.45 * an.goodness[md] + 0.35 * an.goodness[ad] + 0.2 * clamp(rel, 0, 1);
}
export function dasaText(an, md, lg) {
  const P = an.chart.planets;
  const p = P[md];
  const out = [PLANET_INFO[md].dasa[lg]];
  out.push(tpl(TPL.dasaPlaced, { p: pn(md, lg), dig: digP(p.dignity, lg), n: ord(p.house, lg), theme: HOUSE_THEME[p.house - 1][lg] }, lg));
  if (md < 7) {
    const hs = an.owned(md);
    out.push(tpl(TPL.lordOf, { h: hs.map((h) => ord(h, lg)).join(lg ? ', ' : ' & '), themes: hs.map((h) => HOUSE_THEME[h - 1][lg]).join('; ') }, lg));
  } else {
    const disp = RASI_LORD[p.rasi];
    out.push(lg ? `ராகு/கேது தாம் இருக்கும் ராசியின் அதிபதியான ${pn(disp, 1)} போலப் பலன் தருவார்கள்.` : `As a shadow planet it gives results like its sign lord ${pn(disp, 0)}.`);
  }
  out.push(TPL.dasaVerdict[levelOf(an.goodness[md])][lg]);
  out.push((lg ? 'பரிகாரம்: ' : 'Remedy: ') + PLANET_INFO[md].remedy[lg]);
  return out.join(' ');
}
export function bhuktiText(an, md, ad, lg) {
  const themes = themesOf(an, ad).map((h) => HOUSE_THEME[h - 1][lg]).join('; ');
  return tpl(TPL.bhukti[levelOf(periodScore(an, md, ad))], { md: pn(md, lg), ad: pn(ad, lg), themes }, lg);
}

// ---------------------------------------------------------------- transits
const JUP_Q = { 1: 0.4, 2: 0.9, 3: 0.35, 4: 0.4, 5: 0.9, 6: 0.35, 7: 0.85, 8: 0.3, 9: 0.9, 10: 0.4, 11: 0.95, 12: 0.3 };
const SAT_Q = { 1: 0.2, 2: 0.3, 3: 0.9, 4: 0.3, 5: 0.45, 6: 0.85, 7: 0.4, 8: 0.15, 9: 0.5, 10: 0.5, 11: 0.95, 12: 0.3 };

export function transitsNow(an, date = new Date()) {
  const t = timeOf(date);
  const moonR = an.chart.planets[1].rasi;
  return [0, 1, 2, 3, 4, 5, 6, 7, 8].map((id) => {
    const r = rasiOf(siderealLon(id, t));
    const hm = ((r - moonR + 12) % 12) + 1;
    const hl = ((r - an.chart.lagnaRasi + 12) % 12) + 1;
    return { id, rasi: r, hm, hl, good: GOCHARA_GOOD[id].includes(hm) };
  });
}

export function sadeSatiStatus(moonRasi, satRasi) {
  const d = (satRasi - moonRasi + 12) % 12;
  if (d === 11) return { kind: 'sade', phase: 0 };
  if (d === 0) return { kind: 'sade', phase: 1 };
  if (d === 1) return { kind: 'sade', phase: 2 };
  if (d === 7) return { kind: 'ashtama' };
  if (d === 3) return { kind: 'ardha' };
  if (d === 6) return { kind: 'kantaka' };
  return null;
}

/** Saturn periods relative to natal Moon across life: sade sati, ashtama, ardhashtama. */
export function saturnCycles(an, years = 100) {
  if (an._sat) return an._sat;
  const start = an.chart.utc;
  const end = new Date(start.getTime() + years * YEAR_DAYS * 86400000);
  const ing = findIngresses(6, start, end);
  const moonR = an.chart.planets[1].rasi;
  const spans = [];
  let curR = an.chart.planets[6].rasi, curStart = start;
  const push = (r, s, e) => { const st = sadeSatiStatus(moonR, r); if (st) spans.push({ ...st, rasi: r, start: s, end: e }); };
  for (const e of ing) { push(curR, curStart, e.date); curR = e.rasi; curStart = e.date; }
  push(curR, curStart, end);
  // merge consecutive sade sati spans into one cycle
  const cycles = [];
  for (const s of spans) {
    const last = cycles[cycles.length - 1];
    if (last && last.kind === s.kind && s.start - last.end < 86400000 * 400) last.end = s.end; // retrograde re-entries
    else cycles.push({ kind: s.kind, start: s.start, end: s.end });
  }
  an._sat = { spans, cycles, ingresses: ing };
  return an._sat;
}

export function upcomingIngresses(an, years = 5, from = new Date()) {
  const to = new Date(from.getTime() + years * 365.25 * 86400000);
  const moonR = an.chart.planets[1].rasi;
  const out = [];
  for (const id of [4, 6, 7]) {
    for (const e of findIngresses(id, from, to)) {
      const hm = ((e.rasi - moonR + 12) % 12) + 1;
      const hl = ((e.rasi - an.chart.lagnaRasi + 12) % 12) + 1;
      out.push({ ...e, hm, hl, good: GOCHARA_GOOD[id].includes(hm) });
      if (id === 7) out.push({ ...e, id: 8, rasi: (e.rasi + 6) % 12, hm: ((hm + 5) % 12) + 1, hl: ((hl + 5) % 12) + 1, good: GOCHARA_GOOD[8].includes(((hm + 5) % 12) + 1) });
    }
  }
  return out.sort((a, b) => a.date - b.date);
}

export function transitText(id, hm, hl, good, lg) {
  const theme = HOUSE_THEME[hl - 1][lg];
  if (lg) return `${pn(id, 1)} சந்திரனுக்கு ${hm}-ல்: ${good ? 'சாதகமான கோசாரம்' : 'சாதகம் குறைவான கோசாரம்'}; ${theme} விஷயங்களில் ${good ? 'முன்னேற்றம்' : 'கவனம் தேவை'}.`;
  return `${pn(id, 0)} ${ord(hm, 0)} from Moon: ${good ? 'favourable transit' : 'less favourable transit'}; ${good ? 'progress in' : 'take care with'} ${theme}.`;
}

// ---------------------------------------------------------------- monthly Jupiter/Saturn table (cached)
function monthlyTransits(an, years = 100) {
  if (an._mt) return an._mt;
  const startMs = an.chart.utc.getTime();
  const n = Math.ceil(years * 12) + 13;
  const jup = new Int8Array(n), sat = new Int8Array(n);
  for (let i = 0; i < n; i++) {
    const t = timeOf(new Date(startMs + i * 30.4375 * 86400000));
    jup[i] = rasiOf(siderealLon(4, t));
    sat[i] = rasiOf(siderealLon(6, t));
  }
  an._mt = { startMs, jup, sat, at: (ms) => clamp(Math.round((ms - startMs) / (30.4375 * 86400000)), 0, n - 1) };
  return an._mt;
}

// ---------------------------------------------------------------- year by year life outlook
export function lifeYears(an, maxAge = 100) {
  if (an._years) return an._years;
  const mt = monthlyTransits(an, maxAge);
  const c = an.chart;
  const moonR = c.planets[1].rasi;
  const out = [];
  for (let age = 0; age <= maxAge; age++) {
    const d = new Date(c.utc.getTime());
    d.setUTCFullYear(c.utc.getUTCFullYear() + age);
    const ms = d.getTime();
    const jd = jdOf(d);
    const { md, ad } = periodsAt(c.dasa, jd + 182);
    const i0 = mt.at(ms), i1 = mt.at(ms + 182 * 86400000);
    const jr = mt.jup[i0], jr2 = mt.jup[i1], sr = mt.sat[i0], sr2 = mt.sat[i1];
    const jhm = ((jr - moonR + 12) % 12) + 1, jhm2 = ((jr2 - moonR + 12) % 12) + 1;
    const shm = ((sr - moonR + 12) % 12) + 1, shm2 = ((sr2 - moonR + 12) % 12) + 1;
    const ps = periodScore(an, md.lord, ad.lord);
    const jq = (JUP_Q[jhm] + JUP_Q[jhm2]) / 2, sq = (SAT_Q[shm] + SAT_Q[shm2]) / 2;
    const score = 0.55 * ps + 0.25 * jq + 0.2 * sq;
    out.push({
      age, year: d.getUTCFullYear(), date: d, md: md.lord, ad: ad.lord, ps, score, level: levelOf(score), stars: starsOf(score),
      jhm: jhm2, jhl: ((jr2 - c.lagnaRasi + 12) % 12) + 1, shm: shm2, sat: sadeSatiStatus(moonR, sr2) || sadeSatiStatus(moonR, sr),
    });
  }
  an._years = out;
  return out;
}

export function yearText(an, y, lg) {
  const out = [TPL.yearRating[y.level][lg]];
  // themes: blend bhukti lord themes with age focus
  const focus = AGE_FOCUS.find(([max]) => y.age <= max)[1];
  let hs = themesOf(an, y.ad, 3);
  const pref = hs.filter((h) => focus.includes(h));
  hs = (pref.length ? pref : hs).slice(0, 2);
  out.push(tpl(TPL.yearPeriod, { md: pn(y.md, lg), ad: pn(y.ad, lg), themes: hs.map((h) => HOUSE_THEME[h - 1][lg]).join('; ') }, lg));
  const jGood = GOCHARA_GOOD[4].includes(y.jhm);
  out.push(tpl(jGood ? TPL.yearJupGood : TPL.yearJupBad, { n: y.jhm, theme: HOUSE_THEME[y.jhl - 1][lg] }, lg));
  if (y.sat && y.sat.kind === 'sade') out.push(tpl(TPL.yearSadeSati, { phase: SADE_PHASE[y.sat.phase][lg] }, lg));
  else if (y.sat && y.sat.kind === 'ashtama') out.push(TPL.yearAshtama[lg]);
  else if (y.sat && y.sat.kind === 'ardha') out.push(TPL.yearArdha[lg]);
  else if (y.sat && y.sat.kind === 'kantaka') out.push(TPL.yearKantaka[lg]);
  else if (GOCHARA_GOOD[6].includes(y.shm)) out.push(tpl(TPL.yearSatGood, { n: y.shm }, lg));
  return out.join(' ');
}

// ---------------------------------------------------------------- event timing windows
export const EVENT_TITLES = {
  marriage: ['Marriage', 'திருமணம்'], children: ['Children', 'குழந்தைப் பேறு'], career: ['Job / promotion / business growth', 'வேலை / பதவி உயர்வு / தொழில் வளர்ச்சி'],
  property: ['House, land or vehicle', 'வீடு, நிலம், வாகனம்'], foreign: ['Foreign travel / settlement', 'வெளிநாட்டுப் பயணம் / குடியேற்றம்'], education: ['Higher education success', 'உயர்கல்வி வெற்றி'],
  love: ['Love, proposals & alliances', 'காதல், வரன், சம்பந்தம்'],
};
export function eventWindows(an, topic, fromDate = null) {
  const c = an.chart;
  const P = c.planets;
  const female = c.input.gender === 'F';
  const occ = (h) => an.occupants(h);
  const cfg = {
    marriage: { lords: [an.houseLord(7), female ? 4 : 5, ...occ(7), an.houseLord(2)], ages: [20, 40], house: 7 },
    children: { lords: [an.houseLord(5), 4, ...occ(5), an.houseLord(9)], ages: [22, 42], house: 5 },
    career: { lords: [an.houseLord(10), ...occ(10), an.houseLord(11), an.houseLord(1), 0, 6], ages: [20, 60], house: 10 },
    property: { lords: [an.houseLord(4), 2, 5, ...occ(4)], ages: [25, 65], house: 4 },
    foreign: { lords: [an.houseLord(12), 7, an.houseLord(9), ...occ(12)], ages: [18, 60], house: 12 },
    education: { lords: [an.houseLord(4), an.houseLord(5), 3, 4, ...occ(5)], ages: [15, 27], house: 5 },
    love: { lords: [an.houseLord(5), an.houseLord(7), 5, 1, ...occ(5), ...occ(7)], ages: [17, 45], house: 5 },
  }[topic];
  const mt = monthlyTransits(an);
  const birthMs = c.utc.getTime();
  const minMs = Math.max(birthMs + cfg.ages[0] * YEAR_DAYS * 86400000, fromDate ? fromDate.getTime() : 0);
  const maxMs = birthMs + cfg.ages[1] * YEAR_DAYS * 86400000;
  if (minMs >= maxMs) return [];
  const targetRasis = [(c.lagnaRasi + cfg.house - 1) % 12, (P[1].rasi + cfg.house - 1) % 12];
  const jupSupports = (jr) => targetRasis.some((t) => [0, 4, 6, 8].includes((t - jr + 12) % 12));
  const wins = [];
  for (const md of c.dasa.mds) {
    for (const ad of subPeriods(md)) {
      const s = Math.max(dateOfJd(ad.start).getTime(), minMs), e = Math.min(dateOfJd(ad.end).getTime(), maxMs);
      if (s >= e) continue;
      const adRel = cfg.lords.includes(ad.lord), mdRel = cfg.lords.includes(md.lord);
      if (!(adRel && (mdRel || an.goodness[md.lord] >= 0.45)) && !(mdRel && an.goodness[ad.lord] >= 0.55)) continue;
      let runStart = null;
      for (let ms = s; ms <= e + 1; ms += 30.4375 * 86400000) {
        const ok = ms <= e && jupSupports(mt.jup[mt.at(ms)]);
        if (ok && runStart === null) runStart = ms;
        if ((!ok || ms + 30.4375 * 86400000 > e) && runStart !== null) {
          const end = ok ? Math.min(ms + 30.4375 * 86400000, e) : ms;
          if (end - runStart >= 55 * 86400000) wins.push({ start: new Date(runStart), end: new Date(end), md: md.lord, ad: ad.lord, score: periodScore(an, md.lord, ad.lord) + (adRel && mdRel ? 0.05 : 0) + (ad.lord === cfg.lords[0] || md.lord === cfg.lords[0] ? 0.08 : 0) });
          runStart = null;
        }
      }
    }
  }
  const best = wins.sort((a, b) => b.score - a.score).slice(0, 4);
  return best.sort((a, b) => a.start - b.start);
}

// ---------------------------------------------------------------- golden / caution periods
export function keyPeriods(an, from = new Date()) {
  const fromJd = jdOf(from);
  const all = [];
  for (const md of an.chart.dasa.mds) for (const ad of subPeriods(md)) {
    if (ad.end < fromJd) continue;
    if (ad.start - an.chart.jd > 100 * YEAR_DAYS) continue;
    all.push({ md: md.lord, ad: ad.lord, start: dateOfJd(Math.max(ad.start, fromJd)), end: dateOfJd(ad.end), score: periodScore(an, md.lord, ad.lord) });
  }
  const sorted = [...all].sort((a, b) => b.score - a.score);
  return { golden: sorted.slice(0, 5).sort((a, b) => a.start - b.start), caution: sorted.slice(-4).sort((a, b) => a.start - b.start) };
}

// ---------------------------------------------------------------- summary helpers
export function lagnaLord(an) { return an.houseLord(1); }
export function luckyInfo(an) {
  const lord = an.chart.timeKnown ? an.houseLord(1) : RASI_LORD[an.chart.planets[1].rasi];
  return { lord, info: PLANET_INFO[lord], nakLord: [8, 5, 0, 1, 2, 7, 4, 6, 3][an.chart.moonNak % 9] };
}
export { PLANET_INFO, HOUSE_THEME, NAK };

// ---------------------------------------------------------------- peyarchi palan (Guru, Sani, Rahu-Ketu transits + dasa-bhukti)
import { PEYARCHI_TEXT, PEYARCHI_NAME, PEYARCHI_COMBO } from '../data/content.js';
const RAHU_Q = { 1: 0.3, 2: 0.35, 3: 0.85, 4: 0.3, 5: 0.3, 6: 0.9, 7: 0.3, 8: 0.2, 9: 0.35, 10: 0.75, 11: 0.95, 12: 0.4 };
const KETU_Q = { 1: 0.3, 2: 0.35, 3: 0.85, 4: 0.35, 5: 0.35, 6: 0.85, 7: 0.35, 8: 0.3, 9: 0.4, 10: 0.4, 11: 0.9, 12: 0.55 };
export const TRANSIT_Q = { 4: JUP_Q, 6: SAT_Q, 7: RAHU_Q, 8: KETU_Q };

/**
 * All Guru, Sani and Rahu-Ketu peyarchis from the one running at `from` up to `years` ahead.
 * Each event: { id, rasi, from, date, end, retro, hm, hl, q, periods:[{md,ad,start,end,score}], score, stars, level, natal:[ids], ketu? }
 */
export function peyarchiEvents(an, from = new Date(), years = 15) {
  const key = `${Math.floor(from.getTime() / 864e5)}-${years}`;
  if (an._pey && an._pey.key === key) return an._pey.list;
  const c = an.chart;
  const moonR = c.planets[1].rasi;
  const back = new Date(from.getTime() - 3.6 * 365.25 * 864e5);
  const until = new Date(from.getTime() + years * 365.25 * 864e5);
  const out = [];
  for (const id of [4, 6, 7]) {
    const ing = findIngresses(id, back, until);
    for (let i = 0; i < ing.length; i++) {
      const e = ing[i];
      const end = ing[i + 1] ? ing[i + 1].date : until;
      if (end <= from) continue;
      const mk = (pid, rasi) => {
        const hm = ((rasi - moonR + 12) % 12) + 1;
        return { hm, hl: ((rasi - c.lagnaRasi + 12) % 12) + 1, q: TRANSIT_Q[pid][hm], natal: c.planets.filter((p) => p.rasi === rasi && p.id !== pid && !(pid >= 7 && p.id >= 7)).map((p) => p.id) };
      };
      const ev = { id, rasi: e.rasi, prev: e.from, date: e.date, end, retro: id === 4 && e.retro, ...mk(id, e.rasi) };
      ev.selfQ = ev.q;
      if (id === 7) { const kr = (e.rasi + 6) % 12; ev.ketu = { rasi: kr, ...mk(8, kr) }; ev.q = (ev.q + ev.ketu.q) / 2; }
      // dasa-bhukti periods overlapping this peyarchi
      const s = jdOf(e.date > from ? e.date : from), t = jdOf(end);
      const periods = [];
      for (const md of c.dasa.mds) {
        if (md.end <= s || md.start >= t) continue;
        for (const ad of subPeriods(md)) {
          if (ad.end <= s || ad.start >= t) continue;
          periods.push({ md: md.lord, ad: ad.lord, start: dateOfJd(Math.max(ad.start, s)), end: dateOfJd(Math.min(ad.end, t)), w: Math.min(ad.end, t) - Math.max(ad.start, s), score: periodScore(an, md.lord, ad.lord) });
        }
      }
      const tw = periods.reduce((a, p) => a + p.w, 0) || 1;
      ev.periodScore = periods.reduce((a, p) => a + p.score * p.w, 0) / tw;
      ev.periods = periods;
      ev.score = 0.55 * ev.q + 0.45 * ev.periodScore;
      ev.level = levelOf(ev.score);
      ev.stars = starsOf(ev.score);
      ev.running = e.date <= from && end > from;
      out.push(ev);
    }
  }
  out.sort((a, b) => a.date - b.date);
  an._pey = { key, list: out };
  return out;
}

const qWord = (q, lg) => (q >= 0.75 ? (lg ? 'சாதகமான' : 'favourable') : q >= 0.45 ? (lg ? 'கலவையான' : 'mixed') : (lg ? 'சாதகமற்ற' : 'unfavourable'));

/** Bilingual text blocks for one peyarchi event. */
export function peyarchiText(an, ev, lg) {
  const name = PEYARCHI_NAME[ev.id][lg];
  const title = ev.id === 7
    ? `${name}: ${pn(7, lg)} → ${RASI[ev.rasi][lg]}, ${pn(8, lg)} → ${RASI[ev.ketu.rasi][lg]}`
    : `${name}: ${RASI[ev.prev][lg]} → ${RASI[ev.rasi][lg]}${ev.retro ? (lg ? ' (வக்கிர நிலையில்)' : ' (retrograde re-entry)') : ''}`;
  const when = `${fmtD(ev.date, lg)} → ${fmtD(ev.end, lg)}`;
  const houseLine = (pid, x) => (lg
    ? `${pn(pid, 1)}: உங்கள் ராசிக்கு ${x.hm}-ஆம் இடம், லக்னத்துக்கு ${x.hl}-ஆம் இடம் (${HOUSE_THEME[x.hl - 1][1]}) — ${qWord(x.q, 1)} சஞ்சாரம்.`
    : `${pn(pid, 0)}: ${ord(x.hm, 0)} house from your Moon sign, ${ord(x.hl, 0)} from the lagna (${HOUSE_THEME[x.hl - 1][0]}) — ${qWord(x.q, 0)} transit.`);
  const paras = [];
  paras.push(houseLine(ev.id, { ...ev, q: ev.selfQ }) + ' ' + PEYARCHI_TEXT[ev.id][ev.hm - 1][lg]);
  if (ev.ketu) paras.push(houseLine(8, ev.ketu) + ' ' + PEYARCHI_TEXT[8][ev.ketu.hm - 1][lg]);
  const natalLine = (pid, x) => (x.natal.length ? (lg
    ? `கோசார ${pn(pid, 1)} உங்கள் ஜனன ${andJoin(x.natal.map((i) => pn(i, 1)), 1)} மீது சஞ்சரிக்கிறார்: ${x.natal.map((i) => PLANET_INFO[i].sig[1]).join('; ')} விஷயங்கள் இக்காலத்தில் முக்கியத்துவம் பெறும்.`
    : `Transiting ${pn(pid, 0)} passes over your natal ${andJoin(x.natal.map((i) => pn(i, 0)), 0)}, highlighting ${x.natal.map((i) => PLANET_INFO[i].sig[0]).join('; ')}.`) : '');
  const nl = [natalLine(ev.id, ev), ev.ketu ? natalLine(8, ev.ketu) : ''].filter(Boolean);
  if (nl.length) paras.push(nl.join(' '));
  // dasa-bhukti during the transit
  const plist = ev.periods.map((p) => `${pn(p.md, lg)}–${pn(p.ad, lg)} (${fmtMY(p.start, lg)} – ${fmtMY(p.end, lg)}): ${LEVEL_WORD[levelOf(p.score)][lg]}`);
  paras.push((lg ? 'இக்காலத்தில் நடக்கும் தசா புக்தி: ' : 'Dasa-bhukti during this period: ') + plist.join('; ') + '.');
  const main = ev.periods.slice().sort((a, b) => b.w - a.w)[0];
  const themes = main ? themesOf(an, main.ad).map((h) => HOUSE_THEME[h - 1][lg]).join('; ') : '';
  const tg = ev.q >= 0.6, pg = ev.periodScore >= 0.55;
  const combo = tg && pg ? 'bothGood' : tg ? 'transitGood' : pg ? 'periodGood' : 'bothWeak';
  paras.push(tpl(PEYARCHI_COMBO[combo], { themes }, lg));
  if (ev.q < 0.45) {
    const rid = ev.id === 7 && ev.ketu && ev.ketu.q < ev.q ? 8 : ev.id;
    paras.push((lg ? 'பரிகாரம்: ' : 'Remedy: ') + PLANET_INFO[rid].remedy[lg] + ' ' + (lg ? 'திருத்தலம்: ' : 'Temple: ') + PLANET_INFO[rid].temple[lg] + '.');
  }
  return { title, when, paras };
}
const LEVEL_WORD = {
  excellent: ['very favourable', 'மிகச் சாதகம்'], good: ['favourable', 'சாதகம்'], mixed: ['mixed', 'கலவை'], weak: ['needs care', 'கவனம் தேவை'],
};
