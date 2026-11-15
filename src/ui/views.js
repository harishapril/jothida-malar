// HTML section renderers shared by the app screens and the downloadable report.
// ul = label language index, pl = prediction language index (0 English, 1 Tamil)
import { S } from './i18n.js';
import { rasiChart, navamsaChart } from './charts.js';
import {
  RASI, PLANET, NAK, NAK_DEITY, VAARA, TITHI, AMAVASYA, PAKSHA, YOGA, KARANA, TAMIL_MONTH, TAMIL_YEAR, DIGNITY, LEVEL, HOUSE,
} from '../data/names.js';
import { LAGNA_TRAITS, RASI_TRAITS, NAK_TRAITS } from '../data/traits.js';
import { NAK_GANA, NAK_YONI, DASA_ORDER } from '../engine/consts.js';
import { GANA_NAMES, YONI_NAMES } from '../engine/porutham.js';
import { periodsAt, subPeriods, dateOfJd, jdOf } from '../engine/astro.js';
import {
  areaText, yogaTexts, doshaTexts, dasaText, bhuktiText, periodScore, levelOf, starsOf, transitsNow, transitText,
  saturnCycles, upcomingIngresses, lifeYears, yearText, eventWindows, EVENT_TITLES, keyPeriods, luckyInfo, fmtD, fmtMY,
  PLANET_INFO, HOUSE_THEME, ord, sadeSatiStatus, peyarchiEvents, peyarchiText,
} from '../engine/predict.js';
import { SADE_PHASE } from '../data/content.js';
import { chandrashtamaPeriods } from '../engine/panchang.js';

export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const t = (key, l) => S[key][l];
const stars = (n) => `<span class="stars" aria-label="${n}/5">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
const badge = (level, l) => `<span class="badge b-${level}">${LEVEL[level][l]}</span>`;
const pad = (n) => String(n).padStart(2, '0');
const degStr = (d) => `${Math.floor(d)}°${pad(Math.floor((d % 1) * 60))}'`;

export function timeStr(c, l) {
  if (!c.timeKnown) return l ? 'தெரியாது' : 'Unknown';
  const h = c.input.hh, m = c.input.mm;
  const h12 = ((h + 11) % 12) + 1;
  return `${pad(h12)}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
}
export function dobStr(c, l) {
  const d = new Date(Date.UTC(2000, c.input.m - 1, c.input.d));
  d.setUTCFullYear(c.input.y);
  return fmtD(d, l);
}
const localTime = (date, tz) => {
  try { return date.toLocaleTimeString('en-IN', { timeZone: typeof tz === 'string' ? tz : 'UTC', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
};
function tithiName(p, l) {
  if (p.tithiNo === 30) return AMAVASYA[l];
  return `${TITHI[p.tithiInPaksha - 1][l]} (${PAKSHA[p.paksha][l]})`;
}
function durStr(years, l) {
  const y = Math.floor(years);
  const mFloat = (years - y) * 12;
  const m = Math.floor(mFloat);
  const d = Math.round((mFloat - m) * 30.44);
  return `${y} ${t('years', l)} ${m} ${t('months', l)} ${d} ${t('days', l)}`;
}
const row = (k, v) => `<tr><th>${k}</th><td>${v}</td></tr>`;

// ---------------------------------------------------------------- summary
export function summaryHTML(c, an, ul, pl) {
  const P = c.planets;
  const moon = P[1];
  const nakLord = DASA_ORDER[c.moonNak % 9];
  const pan = c.panchang;
  const now = periodsAt(c.dasa, jdOf(new Date()));
  const lk = luckyInfo(an);
  const notes = [];
  if (!c.timeKnown) notes.push(t('chandraLagnaUsed', ul));
  if (c.timeNote && (c.timeNote.moonSignChanges || c.timeNote.nakChanges)) notes.push(t('moonChanges', ul));
  if (pan.vaaraBeforeSunrise) notes.push(t('beforeSunrise', ul));
  const placeName = c.input.placeName || `${c.input.lat.toFixed(2)}, ${c.input.lon.toFixed(2)}`;
  return `
  ${notes.map((n) => `<div class="note">${esc(n)}</div>`).join('')}
  <section class="card">
    <h3>${t('birthDetails', ul)}</h3>
    <table class="kv">
      ${row(t('name', ul), esc(c.input.name))}
      ${row(t('dob', ul), `${dobStr(c, ul)} · ${VAARA[pan.vaara][ul]}`)}
      ${row(t('tob', ul), timeStr(c, ul))}
      ${row(t('pob', ul), esc(placeName))}
      ${row(t('lagna', ul), c.timeKnown ? `<b>${RASI[c.lagna.rasi][ul]}</b> ${degStr(c.lagna.deg)}` : '—')}
      ${row(t('rasi', ul), `<b>${RASI[moon.rasi][ul]}</b>`)}
      ${row(t('star', ul), `<b>${NAK[moon.nak][ul]}</b> · ${t('pada', ul)} ${moon.pada}`)}
      ${row(t('starLord', ul), PLANET[nakLord][ul])}
      ${row(t('deity', ul), NAK_DEITY[moon.nak][ul])}
      ${row(t('gana', ul), GANA_NAMES[NAK_GANA[moon.nak]][ul])}
      ${row(t('animal', ul), YONI_NAMES[NAK_YONI[moon.nak]][ul])}
      ${row(t('tithi', ul), tithiName(pan, ul))}
      ${row(t('yoga', ul), YOGA[pan.yoga][ul])}
      ${row(t('karana', ul), KARANA[pan.karana][ul])}
      ${row(t('tamilYear', ul), `${TAMIL_YEAR[pan.tamilYear][ul]} · ${t('tamilMonth', ul)}: ${TAMIL_MONTH[pan.tamilMonth][ul]}`)}
      ${pan.sunrise ? row(t('sunrise', ul), localTime(pan.sunrise, c.input.tz)) : ''}
      ${row(t('balance', ul), `${PLANET[c.dasa.firstLord][ul]} ${t('md', ul)} — ${durStr(c.dasa.balanceYears, ul)}`)}
      ${row(t('ayanamsa', ul), degStr(c.ayanamsa))}
    </table>
  </section>
  <section class="card hl">
    <h3>${t('current', ul)}</h3>
    <p class="big">${PLANET[now.md.lord][ul]} ${t('md', ul)} › ${PLANET[now.ad.lord][ul]} ${t('ad', ul)} › ${PLANET[now.pd.lord][ul]} ${t('pd', ul)}</p>
    <p class="muted">${t('ad', ul)}: ${fmtD(dateOfJd(now.ad.start), ul)} → ${fmtD(dateOfJd(now.ad.end), ul)}</p>
    <p>${esc(bhuktiText(an, now.md.lord, now.ad.lord, pl))}</p>
  </section>
  <section class="card">
    <h3>${t('personality', ul)}</h3>
    ${c.timeKnown ? `<h4>${t('lagnaTraits', ul)} — ${RASI[c.lagna.rasi][ul]}</h4><p>${esc(LAGNA_TRAITS[c.lagna.rasi][pl])}</p>` : ''}
    <h4>${t('rasiTraits', ul)} — ${RASI[moon.rasi][ul]}</h4><p>${esc(RASI_TRAITS[moon.rasi][pl])}</p>
    <h4>${t('starTraits', ul)} — ${NAK[moon.nak][ul]}</h4><p>${esc(NAK_TRAITS[moon.nak][pl])}</p>
  </section>
  <section class="card">
    <h3>${t('lucky', ul)} <span class="muted">(${PLANET[lk.lord][ul]})</span></h3>
    <div class="grid3">
      <div><span class="muted">${t('luckyNo', ul)}</span><b>${lk.info.num}</b></div>
      <div><span class="muted">${t('luckyDay', ul)}</span><b>${lk.info.day[ul]}</b></div>
      <div><span class="muted">${t('luckyColour', ul)}</span><b>${lk.info.colour[ul]}</b></div>
      <div><span class="muted">${t('luckyGem', ul)}</span><b>${lk.info.gem[ul]}</b></div>
      <div><span class="muted">${t('luckyDir', ul)}</span><b>${lk.info.dir[ul]}</b></div>
      <div><span class="muted">${t('luckyDeity', ul)}</span><b>${lk.info.deity[ul]}</b></div>
    </div>
  </section>`;
}

// ---------------------------------------------------------------- charts
export function chartsHTML(c, an, ul) {
  const sub = `${c.input.name}`;
  const rows = [];
  if (c.timeKnown) rows.push(`<tr><td>${t('lagna', ul).split(' ')[0]}</td><td>${RASI[c.lagna.rasi][ul]}</td><td>${degStr(c.lagna.deg)}</td><td>${NAK[c.lagna.nak][ul]}-${c.lagna.pada}</td><td>1</td><td></td></tr>`);
  for (const p of c.planets) {
    const flags = (p.retro && p.id < 7 ? (ul ? ' வ' : ' R') : '') + (p.combust ? (ul ? ' அ' : ' C') : '');
    rows.push(`<tr><td><b>${PLANET[p.id][ul]}</b>${flags}</td><td>${RASI[p.rasi][ul].split(' ')[0]}</td><td>${degStr(p.deg)}</td><td>${NAK[p.nak][ul]}-${p.pada}</td><td>${p.house}</td><td>${DIGNITY[p.dignity][ul]}</td></tr>`);
  }
  return `
  <section class="card charts">
    <div class="chartwrap"><h3>${t('rasiChart', ul)}</h3>${rasiChart(c, ul, t('rasiChart', ul), sub)}</div>
    <div class="chartwrap"><h3>${t('navamsaChart', ul)}</h3>${navamsaChart(c, ul, t('navamsaChart', ul), sub)}</div>
  </section>
  <section class="card">
    <div class="tablewrap"><table class="grid">
      <thead><tr><th>${t('planet', ul)}</th><th>${t('sign', ul)}</th><th>${t('degree', ul)}</th><th>${t('star', ul).split(' ')[0]}</th><th>${t('house', ul)}</th><th>${t('dignity', ul)}</th></tr></thead>
      <tbody>${rows.join('')}</tbody>
    </table></div>
    <p class="muted small">${t('retro', ul)}</p>
  </section>`;
}

// ---------------------------------------------------------------- dasa
export function dasaHTML(c, an, ul, pl, { report = false } = {}) {
  const nowJd = jdOf(new Date());
  const out = [`<p class="muted">${t('dasaIntro', ul)}</p>`];
  for (const md of c.dasa.mds) {
    if (md.start - c.jd > 100 * 365.25) break;
    const cur = nowJd >= md.start && nowJd < md.end;
    const ageS = Math.max(0, (md.start - c.jd) / 365.25), ageE = (md.end - c.jd) / 365.25;
    const bh = subPeriods(md).filter((ad) => ad.end > c.jd).map((ad) => {
      const curB = nowJd >= ad.start && nowJd < ad.end;
      const lv = levelOf(periodScore(an, md.lord, ad.lord));
      let antara = '';
      if (curB && !report) {
        antara = `<div class="antara">${subPeriods(ad).map((pd) => `<span class="${nowJd >= pd.start && nowJd < pd.end ? 'now' : ''}">${PLANET[pd.lord][ul]} ${fmtD(dateOfJd(pd.end), ul)}</span>`).join('')}</div>`;
      }
      return `<li class="${curB ? 'now' : ''}"><div class="bh-h"><b>${PLANET[ad.lord][ul]}</b> ${badge(lv, ul)}<span class="dates">${fmtD(dateOfJd(Math.max(ad.start, c.jd)), ul)} → ${fmtD(dateOfJd(ad.end), ul)}</span></div>
        <p>${esc(bhuktiText(an, md.lord, ad.lord, pl))}</p>${antara}</li>`;
    }).join('');
    const lv = levelOf(an.goodness[md.lord]);
    out.push(`<details class="card dasa${cur ? ' now' : ''}" ${cur || report ? 'open' : ''}>
      <summary><span class="dl">${PLANET[md.lord][ul]} ${t('md', ul)}</span> ${badge(lv, ul)}
        <span class="dates">${fmtD(dateOfJd(Math.max(md.start, c.jd)), ul)} → ${fmtD(dateOfJd(md.end), ul)} · ${t('age', ul)} ${ageS.toFixed(0)}–${ageE.toFixed(0)}</span>
        ${cur ? `<span class="pill">${t('running', ul)}</span>` : ''}</summary>
      <p>${esc(dasaText(an, md.lord, pl))}</p>
      <ul class="bhukti">${bh}</ul>
    </details>`);
  }
  return out.join('');
}

// ---------------------------------------------------------------- predictions
export function peyarchiHTML(c, an, ul, pl, { report = false } = {}) {
  const now = new Date();
  const evs = peyarchiEvents(an, now, 15);
  const tag = { 4: 'pey-guru', 6: 'pey-sani', 7: 'pey-rahu' };
  const cards = evs.map((ev) => {
    const x = peyarchiText(an, ev, pl);
    const open = report || ev.running;
    return `<details class="pey ${tag[ev.id]} lv-${ev.level}${ev.running ? ' now' : ''}" ${open ? 'open' : ''}>
      <summary><span class="pey-t">${esc(x.title)}</span>
        <span class="pey-m">${esc(x.when)} ${stars(ev.stars)} ${ev.running ? `<span class="pill">${t('running', ul)}</span>` : ''}</span></summary>
      ${x.paras.map((p) => `<p>${esc(p)}</p>`).join('')}
    </details>`;
  }).join('');
  return `<section class="card"><h3>${t('peyTitle', ul)}</h3><p class="muted small">${t('peyIntro', ul)}</p>
    <div class="pey-legend small"><span class="pey-guru">● ${S.peyName[4][ul]}</span><span class="pey-sani">● ${S.peyName[6][ul]}</span><span class="pey-rahu">● ${S.peyName[7][ul]}</span></div>
    <div class="peys">${cards}</div></section>`;
}

export function predHTML(c, an, ul, pl, opts = {}) {
  const now = new Date();
  const areas = an.areas.map((ar) => `<section class="card area">
    <h3>${ar.area.title[ul]} ${stars(ar.stars)}</h3>
    <p>${esc(areaText(an, ar, pl))}</p></section>`).join('');
  const timing = Object.keys(EVENT_TITLES).map((k) => {
    const wins = eventWindows(an, k);
    const items = wins.length ? wins.map((w) => `<li class="${w.end < now ? 'past' : ''}">${fmtMY(w.start, ul)} – ${fmtMY(w.end, ul)} <span class="muted">(${PLANET[w.md][ul]}–${PLANET[w.ad][ul]})</span></li>`).join('') : `<li class="muted">${t('noWindow', ul)}</li>`;
    return `<div class="ev"><h4>${EVENT_TITLES[k][ul]}</h4><ul>${items}</ul></div>`;
  }).join('');
  const kp = keyPeriods(an);
  const per = (list) => list.map((p) => `<li><b>${PLANET[p.md][ul]}–${PLANET[p.ad][ul]}</b> <span class="dates">${fmtMY(p.start, ul)} → ${fmtMY(p.end, ul)}</span><br><span class="small">${esc(bhuktiText(an, p.md, p.ad, pl))}</span></li>`).join('');
  return `${areas}
  ${peyarchiHTML(c, an, ul, pl, opts)}
  <section class="card"><h3>${t('timing', ul)}</h3><p class="muted small">${t('timingNote', ul)}</p><div class="events">${timing}</div></section>
  <section class="card good-b"><h3>${t('golden', ul)}</h3><ul class="plist">${per(kp.golden)}</ul></section>
  <section class="card warn-b"><h3>${t('caution', ul)}</h3><ul class="plist">${per(kp.caution)}</ul></section>`;
}

// ---------------------------------------------------------------- yogas
export function yogasHTML(c, an, ul, pl) {
  const ys = yogaTexts(an, pl), ds = doshaTexts(an, pl);
  return `<section class="card"><h3>${t('yogasTitle', ul)}</h3>
    ${ys.length ? ys.map((y) => `<div class="yoga good"><h4>${esc(y.name)}</h4><p>${esc(y.text)}</p></div>`).join('') : `<p class="muted">${t('noYoga', ul)}</p>`}</section>
    <section class="card"><h3>${t('doshasTitle', ul)}</h3>
    ${ds.length ? ds.map((y) => `<div class="yoga ${y.good ? 'good' : 'warn'}"><h4>${esc(y.name)}</h4><p>${esc(y.text)}</p></div>`).join('') : `<p class="muted">${t('noDosha', ul)}</p>`}</section>`;
}

// ---------------------------------------------------------------- transits now
export function nowHTML(c, an, ul, pl) {
  const today = new Date();
  const tr = transitsNow(an, today);
  const sat = saturnCycles(an);
  const curSat = sadeSatiStatus(c.planets[1].rasi, tr[6].rasi);
  const satLine = curSat ? (() => {
    const cyc = sat.cycles.find((x) => x.kind === curSat.kind && x.start <= today && x.end >= today);
    const phase = curSat.kind === 'sade' ? ` (${SADE_PHASE[curSat.phase][ul]})` : '';
    return `<div class="note warn"><b>${S.sadeKind[curSat.kind][ul]}${phase}</b>${cyc ? ` — ${fmtMY(cyc.start, ul)} → ${fmtMY(cyc.end, ul)}` : ''}</div>`;
  })() : `<p class="muted">${t('noSade', ul)}</p>`;
  const cycles = sat.cycles.filter((x) => x.kind === 'sade' || x.kind === 'ashtama').map((x) => `<li class="${x.end < today ? 'past' : x.start <= today ? 'now' : ''}">${S.sadeKind[x.kind][ul]}: ${fmtMY(x.start, ul)} → ${fmtMY(x.end, ul)}</li>`).join('');
  const ing = upcomingIngresses(an, 5, today).map((e) => `<li><b>${fmtD(e.date, ul)}</b> — ${PLANET[e.id][ul]} → ${RASI[e.rasi][ul]}${e.retro && e.id < 7 ? (ul ? ' (வக்கிரம்)' : ' (retro)') : ''}<br><span class="small ${e.good ? 'ok' : 'bad'}">${esc(transitText(e.id, e.hm, e.hl, e.good, pl))}</span></li>`).join('');
  return `<section class="card"><h3>${t('transitTitle', ul)}</h3><p class="muted">${t('today', ul)}: ${fmtD(today, ul)}</p>
    <ul class="plist">${tr.map((x) => `<li><b>${PLANET[x.id][ul]}</b> — ${RASI[x.rasi][ul]} <span class="pill ${x.good ? 'ok' : 'bad'}">${x.hm}</span><br><span class="small">${esc(transitText(x.id, x.hm, x.hl, x.good, pl))}</span></li>`).join('')}</ul></section>
    <section class="card"><h3>${t('sadeTitle', ul)}</h3>${satLine}<ul class="plist">${cycles}</ul></section>
    <section class="card"><h3>${t('upcoming', ul)}</h3><ul class="plist">${ing}</ul></section>
    ${chandrashtamaHTML(c, ul, today)}`;
}

/** Chandrashtama periods for the next 3 months (Moon in the 8th sign from the natal Moon). */
export function chandrashtamaHTML(c, ul, from = new Date()) {
  const to = new Date(from.getTime() + 92 * 864e5);
  const list = chandrashtamaPeriods(c.planets[1].rasi, from, to);
  const when = (d) => (d ? d.toLocaleString(ul ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', weekday: 'short', hour: '2-digit', minute: '2-digit' }) : '…');
  const now = from.getTime();
  const items = list.map((p) => {
    const cur = p.start.getTime() <= now && (!p.end || p.end.getTime() > now);
    return `<li class="${cur ? 'now' : ''}">${when(p.start)} → ${when(p.end)}${cur ? ` <span class="pill">${t('running', ul)}</span>` : ''}</li>`;
  }).join('');
  const target = (c.planets[1].rasi + 7) % 12;
  return `<section class="card"><h3>${t('chandraTitle', ul)}</h3>
    <p class="muted small">${tplS(t('chandraIntro', ul), { rasi: RASI[target][ul].split(' (')[0] })}</p>
    <ul class="plist">${items}</ul></section>`;
}
const tplS = (str, v) => str.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? '');

// ---------------------------------------------------------------- life table
export function lifeHTML(c, an, ul, pl, { fromNow = true, report = false } = {}) {
  const ys = lifeYears(an, 100);
  const nowMs = Date.now();
  const curIdx = Math.max(0, ys.findIndex((y, i) => y.date.getTime() <= nowMs && (!ys[i + 1] || ys[i + 1].date.getTime() > nowMs)));
  const thisYear = ys[curIdx].year;
  const list = fromNow ? ys.slice(curIdx) : ys;
  const cards = list.map((y) => `<div class="year lv-${y.level}${y.year === thisYear ? ' now' : ''}">
      <div class="yh"><b>${y.year}</b><span class="muted">${t('age', ul)} ${y.age}</span>${stars(y.stars)}</div>
      <div class="yp">${PLANET[y.md][ul]} ${t('md', ul)} · ${PLANET[y.ad][ul]} ${t('ad', ul)}</div>
      <p>${esc(yearText(an, y, pl))}</p></div>`).join('');
  return `${report ? '' : `<section class="card"><h3>${t('lifeTitle', ul)}</h3>
    <div class="seg"><button data-life="now" class="${fromNow ? 'on' : ''}">${t('fromNow', ul)}</button><button data-life="all" class="${fromNow ? '' : 'on'}">${t('wholeLife', ul)}</button></div>
    <div class="dl-row"><button class="btn primary" data-dl="pdf">⬇ ${t('pdf', ul)}</button><button class="btn" data-dl="html">⬇ ${t('html', ul)}</button></div></section>`}
    <div class="years">${cards}</div>`;
}

// ---------------------------------------------------------------- remedies
export function remedyHTML(c, an, ul, pl) {
  const order = [0, 1, 2, 3, 4, 5, 6, 7, 8].sort((a, b) => an.goodness[a] - an.goodness[b]);
  const weak = order.filter((id) => an.goodness[id] < 0.55).slice(0, 4);
  const now = periodsAt(c.dasa, jdOf(new Date()));
  const ids = [...new Set([now.md.lord, now.ad.lord, ...weak])];
  return `<section class="card"><h3>${t('remedyTitle', ul)}</h3><p class="muted">${t('remedyIntro', ul)}</p></section>
  ${ids.map((id) => { const info = PLANET_INFO[id]; return `<section class="card remedy">
    <h3>${PLANET[id][ul]} <span class="muted small">${t('strength', ul)} ${an.strength[id]}/100</span> ${id === now.md.lord || id === now.ad.lord ? `<span class="pill">${t('running', ul)}</span>` : ''}</h3>
    <p>${esc(info.remedy[pl])}</p>
    <table class="kv">${row(t('temple', ul), esc(info.temple[pl]))}${row(t('luckyDeity', ul), esc(info.deity[pl]))}${row(t('mantra', ul), esc(info.mantra[pl]))}${row(t('luckyDay', ul), esc(info.day[pl]))}${row(t('luckyGem', ul), esc(info.gem[pl]))}</table>
  </section>`; }).join('')}`;
}

export function disclaimerHTML(ul) {
  return `<section class="card disc"><h3>${t('disclaimerTitle', ul)}</h3><p>${t('disclaimer', ul)}</p></section>`;
}
export { HOUSE, HOUSE_THEME, ord, starsOf };
