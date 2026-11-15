// Kattam-style menus and the features opened from them.
import { S } from './i18n.js';
import { esc } from './views.js';
import { RASI, PLANET, NAK, NAK_DEITY, VAARA, MONTHS_FULL, DIGNITY, HOUSE } from '../data/names.js';
import { NAK_TRAITS } from '../data/traits.js';
import { PLANET_INFO, HOUSE_THEME, PEYARCHI_TEXT, PEYARCHI_NAME, MOON_DAY_TEXT, AREAS } from '../data/content.js';
import { NAK_GANA, NAK_YONI, DASA_ORDER, GOCHARA_GOOD, RASI_LORD } from '../engine/consts.js';
import { GANA_NAMES, YONI_NAMES } from '../engine/porutham.js';
import { A, siderealLon, rasiOf, findIngresses } from '../engine/astro.js';
import { chandrashtamaPeriods } from '../engine/panchang.js';
import { fmtD, ord, TRANSIT_Q } from '../engine/predict.js';

const t = (k, l) => S[k][l];
// grid [row, col] of each rasi in the South Indian chart (0 = Mesha)
export const RASI_POS = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]];
// the 12 outer boxes clockwise from the top-left corner
const RING = [[0, 0], [0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0]];

/** cells: 12 entries {href|act, icon, label, sub, on} placed at positions[i]; center: HTML. */
export function kattam(cells, center, positions = RING, cls = '') {
  const box = (c, [r, col], i) => {
    const style = `grid-row:${r + 1};grid-column:${col + 1}`;
    const inner = `${c.icon ? `<span class="k-ic" aria-hidden="true">${c.icon}</span>` : ''}<span class="k-lb">${c.label}</span>${c.sub ? `<span class="k-sb">${c.sub}</span>` : ''}`;
    const cl = `k-cell${c.on ? ' on' : ''}${c.dim ? ' dim' : ''}`;
    return c.href
      ? `<a class="${cl}" style="${style}" href="${c.href}">${inner}</a>`
      : `<button type="button" class="${cl}" style="${style}" data-k="${c.act ?? i}">${inner}</button>`;
  };
  return `<div class="kattam ${cls}">${cells.map((c, i) => box(c, positions[i], i)).join('')}<div class="k-center">${center}</div></div>`;
}

/** A circular menu: outer ring + optional inner ring round a centre disc. Hover / slide a finger to highlight, lift to open. */
export function wheel(cells, center, inner = []) {
  const ring = (list, R, cls) => list.map((c, i) => {
    const a = (-90 + (360 / list.length) * i) * Math.PI / 180;
    const x = 50 + R * Math.cos(a), y = 50 + R * Math.sin(a);
    return `<a class="w-item ${cls}" draggable="false" href="${c.href}" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%" data-label="${c.label.replace(/&shy;/g, '')}" data-icon="${c.icon}">
      <span class="w-ic" aria-hidden="true">${c.icon}</span><span class="w-lb">${c.label}</span>${c.sub ? `<span class="w-badge">${c.sub}</span>` : ''}</a>`;
  }).join('');
  return `<div class="wheel${inner.length ? ' two' : ''}"><div class="w-ring" aria-hidden="true"></div>${ring(cells, 40, 'w-out')}${ring(inner, 21.5, 'w-in')}
    <div class="w-center"><div class="w-def">${center}</div><div class="w-act" aria-hidden="true"><span class="w-act-ic"></span><span class="w-act-lb"></span></div></div></div>`;
}

/** A kattam of the 12 rasis; tap one to choose it. */
export function rasiKattam(sel, ul, centerHTML, subFn) {
  const cells = RASI.map((r, i) => ({ act: `r${i}`, label: r[ul].split(' (')[0], sub: subFn ? subFn(i) : '', on: i === sel }));
  return kattam(cells, centerHTML, RASI_POS, 'k-rasi');
}

// ---------------------------------------------------------------- transit helpers
const tNow = () => A.MakeTime(new Date());
export function currentRasi(id, date = new Date()) { return rasiOf(siderealLon(id, A.MakeTime(date))); }
function nextIngress(id, from = new Date()) {
  const step = id === 4 ? 400 : id === 6 ? 1100 : id === 1 ? 4 : 700;
  const list = findIngresses(id, from, new Date(from.getTime() + step * 864e5));
  return list.find((e) => e.rasi !== currentRasi(id, from)) || list[0] || null;
}
const houseFrom = (r0, r) => ((r - r0 + 12) % 12) + 1;
const stars = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
const when = (d, ul) => (d ? d.toLocaleString(ul ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '…');

const firstLine = (txt) => txt.replace(/^[^:.]{0,40}:\s*/, '').split(/(?<=[.;])\s/)[0];
// ---------------------------------------------------------------- 1. today's rasi palan
export function rasiPalanHTML(r0, ul, pl) {
  const now = new Date();
  const moonR = currentRasi(1, now), jupR = currentRasi(4, now), satR = currentRasi(6, now);
  const mh = houseFrom(r0, moonR), jh = houseFrom(r0, jupR), sh = houseFrom(r0, satR);
  const moonGood = GOCHARA_GOOD[1].includes(mh) ? 1 : 0;
  const score = 0.55 * (moonGood ? 0.85 : 0.3) + 0.25 * TRANSIT_Q[4][jh] + 0.2 * TRANSIT_Q[6][sh] - (mh === 8 ? 0.15 : 0);
  const st = score >= 0.7 ? 5 : score >= 0.58 ? 4 : score >= 0.46 ? 3 : score >= 0.36 ? 2 : 1;
  const moonEnd = nextIngress(1, now);
  const name = RASI[r0][ul].split(' (')[0];
  const lines = [
    `<p class="big">${name} — ${stars(st)}</p>`,
    `<p class="muted small">${fmtD(now, ul)} · ${VAARA[now.getDay()][ul]}</p>`,
    `<p>${esc(MOON_DAY_TEXT[mh - 1][pl])}</p>`,
    `<p class="muted small">${pl ? `சந்திரன் ${RASI[moonR][1]}-ல் (உங்கள் ராசிக்கு ${mh}-ஆம் இடம்)${moonEnd ? `, ${when(moonEnd.date, 1)} வரை` : ''}.` : `Moon in ${RASI[moonR][0].split(' (')[0]} (${ord(mh, 0)} from your rasi)${moonEnd ? ` until ${when(moonEnd.date, 0)}` : ''}.`}</p>`,
  ];
  if (mh === 8) lines.push(`<div class="note warn">${pl ? 'இன்று சந்திராஷ்டமம்.' : 'Chandrashtamam today.'}</div>`);
  lines.push(`<h4>${pl ? 'இந்தக் காலத்தின் பின்னணி' : 'Background for this period'}</h4>
    <ul class="plist small">
      <li>${pl ? `குரு ${jh}-ல்` : `Jupiter ${ord(jh, 0)}`}: ${esc(firstLine(PEYARCHI_TEXT[4][jh - 1][pl]))}</li>
      <li>${pl ? `சனி ${sh}-ல்` : `Saturn ${ord(sh, 0)}`}: ${esc(firstLine(PEYARCHI_TEXT[6][sh - 1][pl]))}</li>
    </ul>`);
  lines.push(`<p class="muted small">${t('rasiPalanNote', ul)}</p>`);
  return `<section class="card">${lines.join('')}</section>`;
}

// ---------------------------------------------------------------- 2. chandrashtamam by rasi
export function chandraByRasiHTML(r0, ul) {
  const from = new Date();
  const list = chandrashtamaPeriods(r0, from, new Date(from.getTime() + 92 * 864e5));
  const now = from.getTime();
  const target = (r0 + 7) % 12;
  return `<section class="card"><h3>${RASI[r0][ul].split(' (')[0]} — ${t('chandraTitle', ul)}</h3>
    <p class="muted small">${t('chandraIntro', ul).replace('{rasi}', RASI[target][ul].split(' (')[0])}</p>
    <ul class="plist">${list.map((p) => { const cur = p.start.getTime() <= now && (!p.end || p.end.getTime() > now); return `<li class="${cur ? 'now' : ''}">${when(p.start, ul)} → ${when(p.end, ul)}${cur ? ` <span class="pill">${t('running', ul)}</span>` : ''}</li>`; }).join('')}</ul></section>`;
}

// ---------------------------------------------------------------- 3. peyarchi palan by rasi (current Guru, Sani, Rahu-Ketu)
export function peyarchiByRasiHTML(r0, ul, pl) {
  const now = new Date();
  const block = (id, title) => {
    const r = currentRasi(id, now);
    const h = houseFrom(r0, r);
    const nx = id === 8 ? null : nextIngress(id, now);
    const q = TRANSIT_Q[id][h];
    const cls = q >= 0.75 ? 'good' : q >= 0.45 ? '' : 'warn';
    return `<div class="yoga ${cls}"><h4>${title}: ${RASI[r][ul].split(' (')[0]} · ${pl ? `உங்கள் ராசிக்கு ${h}-ஆம் இடம்` : `${ord(h, 0)} from your rasi`}</h4>
      <p>${esc(PEYARCHI_TEXT[id][h - 1][pl])}</p>
      ${nx ? `<p class="muted small">${ul ? 'அடுத்த பெயர்ச்சி' : 'Next change'}: ${fmtD(nx.date, ul)} → ${RASI[nx.rasi][ul].split(' (')[0]}</p>` : ''}</div>`;
  };
  return `<section class="card"><h3>${RASI[r0][ul].split(' (')[0]} — ${t('peyarchiTile', ul)}</h3>
    ${block(4, PEYARCHI_NAME[4][ul].split(' (')[0])}
    ${block(6, PEYARCHI_NAME[6][ul].split(' (')[0])}
    ${block(7, PLANET[7][ul])}
    ${block(8, PLANET[8][ul])}
    <p class="muted small">${t('peyByRasiNote', ul)}</p></section>`;
}

// ---------------------------------------------------------------- 4. navagraham
export function navagrahaKattam(sel, ul) {
  // planets placed in the ring; centre shows the chosen planet's name
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  const cells = Array.from({ length: 12 }, (_, i) => (i < 9 ? { act: `g${order[i]}`, label: PLANET[order[i]][ul], on: order[i] === sel } : { label: '', dim: true, act: 'x' }));
  return kattam(cells, `<div class="k-title">${t('navagrahaTile', ul)}</div>`, RING, 'k-graha');
}
export function navagrahaHTML(id, ul, pl) {
  const g = PLANET_INFO[id];
  const row = (k, v) => `<tr><th>${k}</th><td>${esc(v)}</td></tr>`;
  return `<section class="card"><h3>${PLANET[id][ul]}</h3><p>${esc(g.nature[pl])}</p>
    <table class="kv">
      ${row(pl ? 'காரகத்துவம்' : 'Signifies', g.sig[pl])}
      ${row(pl ? 'தொழில்கள்' : 'Professions', g.prof[pl])}
      ${row(t('temple', ul), g.temple[pl])}
      ${row(t('luckyDeity', ul), g.deity[pl])}
      ${row(t('mantra', ul), g.mantra[pl])}
      ${row(t('luckyDay', ul), g.day[pl])}
      ${row(t('luckyColour', ul), g.colour[pl])}
      ${row(t('luckyGem', ul), g.gem[pl])}
      ${row(t('luckyDir', ul), g.dir[pl])}
      ${row(pl ? 'தானியம்' : 'Grain', g.grain[pl])}
      ${row(t('luckyNo', ul), String(g.num))}
    </table>
    <h4>${t('remedyTitle', ul)}</h4><p>${esc(g.remedy[pl])}</p></section>`;
}

// ---------------------------------------------------------------- 5. nakshatra guide
export function starsListHTML(sel, ul) {
  return `<div class="starlist">${NAK.map((n, i) => `<button type="button" class="st${i === sel ? ' on' : ''}" data-k="s${i}">${i + 1}. ${n[ul]}</button>`).join('')}</div>`;
}
export function starHTML(i, ul, pl) {
  const lord = DASA_ORDER[i % 9];
  const span = (q) => `${RASI[Math.floor(q / 9)][ul].split(' (')[0]}`;
  const padaRasi = [0, 1, 2, 3].map((k) => span(i * 4 + k));
  const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;
  return `<section class="card"><h3>${i + 1}. ${NAK[i][ul]}</h3><p>${esc(NAK_TRAITS[i][pl])}</p>
    <table class="kv">
      ${row(t('starLord', ul), PLANET[lord][ul])}
      ${row(t('deity', ul), NAK_DEITY[i][ul])}
      ${row(t('gana', ul), GANA_NAMES[NAK_GANA[i]][ul])}
      ${row(t('animal', ul), YONI_NAMES[NAK_YONI[i]][ul])}
      ${row(ul ? 'பாதங்களின் ராசி' : 'Rasi of each pada', padaRasi.map((r, k) => `${k + 1}: ${r}`).join(' · '))}
    </table></section>`;
}

// ---------------------------------------------------------------- 6. numerology
const CHALDEAN = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };
const NUM_PLANET = { 1: 0, 2: 1, 3: 4, 4: 7, 5: 3, 6: 5, 7: 8, 8: 6, 9: 2 };
const reduce = (n) => { while (n > 9) n = String(n).split('').reduce((a, d) => a + +d, 0); return n; };
export function numerology(name, d, m, y) {
  const letters = String(name || '').toLowerCase().replace(/[^a-z]/g, '');
  const nameTotal = [...letters].reduce((a, ch) => a + (CHALDEAN[ch] || 0), 0);
  return {
    birth: reduce(d), destiny: reduce([...`${d}${m}${y}`].reduce((a, x) => a + +x, 0)),
    name: letters ? reduce(nameTotal) : null, nameTotal, letters: letters.length,
  };
}
export function numerologyHTML(res, ul, pl) {
  const card = (title, n, note) => {
    const g = PLANET_INFO[NUM_PLANET[n]];
    return `<div class="yoga good"><h4>${title}: <span class="numbig">${n}</span> · ${PLANET[NUM_PLANET[n]][ul]}</h4>
      <p class="small">${note}</p><p>${esc(g.nature[pl])}</p>
      <p class="small muted">${t('luckyDay', ul)}: ${esc(g.day[pl])} · ${t('luckyColour', ul)}: ${esc(g.colour[pl])} · ${t('luckyGem', ul)}: ${esc(g.gem[pl])}</p></div>`;
  };
  return `<section class="card"><h3>${t('numResult', ul)}</h3>
    ${card(t('numBirth', ul), res.birth, t('numBirthNote', ul))}
    ${card(t('numDestiny', ul), res.destiny, t('numDestinyNote', ul))}
    ${res.name ? card(t('numName', ul), res.name, `${t('numNameNote', ul)} (${res.nameTotal})`) : res.name === false ? '' : `<p class="muted small">${t('numNoName', ul)}</p>`}
    <p class="muted small">${t('numMethod', ul)}</p></section>`;
}

// ---------------------------------------------------------------- tap a box in a horoscope chart
export function houseDetailHTML(c, an, rasi, ul, pl, navamsa = false) {
  const P = c.planets;
  const name = RASI[rasi][ul].split(' (')[0];
  if (navamsa) {
    const here = P.filter((p) => p.navRasi === rasi);
    const lag = c.timeKnown && c.lagna.navRasi === rasi;
    return `<section class="card house-detail"><h3>${t('navamsaChart', ul)} · ${name}</h3>
      <p>${lag ? `<b>${t('lagna', ul).split(' (')[0]}</b>${here.length ? ', ' : ''}` : ''}${here.length ? here.map((p) => `<b>${PLANET[p.id][ul]}</b>`).join(', ') : (lag ? '' : `<span class="muted">${ul ? 'கிரகங்கள் இல்லை' : 'No planets here'}</span>`)}</p>
      <p class="muted small">${ul ? 'நவாம்சம் கிரகங்களின் உள் பலத்தையும், குறிப்பாகத் திருமண வாழ்க்கையையும் காட்டுகிறது.' : 'The Navamsa shows the inner strength of planets, especially for married life.'}</p></section>`;
  }
  const h = c.houseOfRasi(rasi);
  const lord = an.houseLord(h);
  const occ = an.occupants(h);
  const asp = an.aspectsOn(h).filter((id) => !occ.includes(id));
  const score = an.houseScore[h];
  const level = score >= 60 ? 'good' : score >= 47 ? 'mixed' : 'weak';
  const lv = { good: ['Strong', 'வலுவானது'], mixed: ['Average', 'நடுத்தரம்'], weak: ['Needs support', 'வலு தேவை'] }[level];
  const area = AREAS.find((a) => a.houses[0] === h);
  const digP = (d) => DIGNITY[d][ul];
  const lp = P[lord];
  const occLines = occ.map((id) => { const p = P[id]; return `<li><b>${PLANET[id][ul]}</b> — ${digP(p.dignity)}${p.retro && id < 7 ? (ul ? ', வக்கிரம்' : ', retrograde') : ''}${p.combust ? (ul ? ', அஸ்தங்கம்' : ', combust') : ''} · ${esc(PLANET_INFO[id].sig[pl])}</li>`; }).join('');
  const lagnaNote = c.timeKnown ? '' : `<p class="note small">${t('chandraLagnaUsed', ul)}</p>`;
  return `<section class="card house-detail">
    <h3>${ord(h, ul)} ${ul ? 'பாவம்' : 'house'} · ${name}</h3>
    ${lagnaNote}
    <p><b>${HOUSE[h - 1][ul]}</b> — ${esc(HOUSE_THEME[h - 1][pl])}</p>
    <p><span class="badge b-${level === 'weak' ? 'weak' : level}">${lv[ul]}</span> <span class="muted small">${ul ? 'பலம்' : 'Strength'} ${score}/100</span></p>
    <table class="kv">
      <tr><th>${ul ? 'அதிபதி' : 'Lord'}</th><td><b>${PLANET[lord][ul]}</b> — ${ord(lp.house, ul)} ${ul ? 'வீட்டில்' : 'house'}, ${RASI[lp.rasi][ul].split(' (')[0]}, ${digP(lp.dignity)}</td></tr>
      <tr><th>${ul ? 'இருக்கும் கிரகங்கள்' : 'Planets here'}</th><td>${occ.length ? `<ul class="plist small">${occLines}</ul>` : `<span class="muted">${ul ? 'இல்லை' : 'None'}</span>`}</td></tr>
      <tr><th>${ul ? 'பார்வை' : 'Aspected by'}</th><td>${asp.length ? asp.map((id) => PLANET[id][ul]).join(', ') : `<span class="muted">${ul ? 'இல்லை' : 'None'}</span>`}</td></tr>
    </table>
    ${area ? `<h4>${area.title[ul]}</h4><p>${esc(area[level === 'weak' ? 'weak' : level][pl])}</p>` : ''}
  </section>`;
}
