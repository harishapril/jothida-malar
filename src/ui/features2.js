// Calendar, Muhurtham, Baby name letters, Find star, Yearly rasi palan.
import { S } from './i18n.js';
import { esc } from './views.js';
import { RASI, PLANET, NAK, NAK_DEITY, VAARA, MONTHS_FULL, TITHI, AMAVASYA, PAKSHA, TAMIL_MONTH, TAMIL_YEAR } from '../data/names.js';
import { NAK_TRAITS } from '../data/traits.js';
import { PEYARCHI_TEXT } from '../data/content.js';
import { NAK_GANA, NAK_YONI, DASA_ORDER, RASI_LORD } from '../engine/consts.js';
import { GANA_NAMES, YONI_NAMES } from '../engine/porutham.js';
import { FEST, TARA, tarabalam, MUHURTHA_TYPES, yearlyOutlook } from '../engine/calendar.js';
import { fmtD, ord, TRANSIT_Q } from '../engine/predict.js';

const t = (k, l) => S[k][l];
const rn = (r, ul) => RASI[r][ul].split(' (')[0];

// ---------------------------------------------------------------- baby name letters (Avakahada chakra: 27 stars × 4 padas)
export const NAME_LETTERS = [
  [['Chu', 'சு'], ['Che', 'சே'], ['Cho', 'சோ'], ['La', 'லா']], [['Li', 'லி'], ['Lu', 'லு'], ['Le', 'லே'], ['Lo', 'லோ']],
  [['A', 'அ'], ['I', 'இ'], ['U', 'உ'], ['E', 'ஏ']], [['O', 'ஒ'], ['Va', 'வ'], ['Vi', 'வி'], ['Vu', 'வு']],
  [['Ve', 'வே'], ['Vo', 'வோ'], ['Ka', 'கா'], ['Ki', 'கி']], [['Ku', 'கு'], ['Gha', 'க'], ['Nga', 'ங'], ['Chha', 'ச']],
  [['Ke', 'கே'], ['Ko', 'கோ'], ['Ha', 'ஹ'], ['Hi', 'ஹி']], [['Hu', 'ஹு'], ['He', 'ஹே'], ['Ho', 'ஹோ'], ['Da', 'ட']],
  [['Di', 'டி'], ['Du', 'டு'], ['De', 'டே'], ['Do', 'டோ']], [['Ma', 'ம'], ['Mi', 'மி'], ['Mu', 'மு'], ['Me', 'மெ']],
  [['Mo', 'மோ'], ['Ta', 'ட'], ['Ti', 'டி'], ['Tu', 'டு']], [['Te', 'டே'], ['To', 'டோ'], ['Pa', 'ப'], ['Pi', 'பி']],
  [['Pu', 'பு'], ['Sha', 'ஷ'], ['Na', 'ந'], ['Tha', 'த']], [['Pe', 'பே'], ['Po', 'போ'], ['Ra', 'ர'], ['Ri', 'ரி']],
  [['Ru', 'ரு'], ['Re', 'ரே'], ['Ro', 'ரோ'], ['Ta', 'தா']], [['Ti', 'தி'], ['Tu', 'து'], ['Te', 'தே'], ['To', 'தோ']],
  [['Na', 'நா'], ['Ni', 'நி'], ['Nu', 'நு'], ['Ne', 'நே']], [['No', 'நோ'], ['Ya', 'யா'], ['Yi', 'யி'], ['Yu', 'யு']],
  [['Ye', 'யே'], ['Yo', 'யோ'], ['Bha', 'பா'], ['Bhi', 'பி']], [['Bhu', 'பூ'], ['Dha', 'தா'], ['Pha', 'ப'], ['Dha', 'டா']],
  [['Be', 'பே'], ['Bo', 'போ'], ['Ja', 'ஜ'], ['Ji', 'ஜி']], [['Ju', 'ஜு'], ['Je', 'ஜே'], ['Jo', 'ஜோ'], ['Gha', 'கா']],
  [['Ga', 'க'], ['Gi', 'கி'], ['Gu', 'கு'], ['Ge', 'கே']], [['Go', 'கோ'], ['Sa', 'ஸ'], ['Si', 'ஸி'], ['Su', 'ஸு']],
  [['Se', 'ஸே'], ['So', 'ஸோ'], ['Da', 'தா'], ['Di', 'தி']], [['Du', 'து'], ['Tha', 'த'], ['Jha', 'ஜ'], ['Na', 'ஞ']],
  [['De', 'தே'], ['Do', 'தோ'], ['Cha', 'ச'], ['Chi', 'சி']],
];
export const padaRasi = (nak, pada) => Math.floor((nak * 4 + pada - 1) / 9);

export function starOptions(sel, ul, none = true) {
  return `${none ? `<option value="">${ul ? '— தேர்வு செய்யவில்லை —' : '— none —'}</option>` : ''}${NAK.map((n, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${i + 1}. ${n[ul]}</option>`).join('')}`;
}

export function babyLettersHTML(nak, pada, ul) {
  const L = NAME_LETTERS[nak];
  const cur = L[pada - 1];
  return `<section class="card center"><h3>${NAK[nak][ul]} · ${ul ? `${pada}-ஆம் பாதம்` : `pada ${pada}`}</h3>
      <div class="letters-big"><span class="ta-l">${cur[1]}</span><span class="en-l">${cur[0]}</span></div>
      <p class="muted small">${ul ? 'ராசி' : 'Rasi'}: ${rn(padaRasi(nak, pada), ul)} · ${t('starLord', ul)}: ${PLANET[DASA_ORDER[nak % 9]][ul]}</p></section>
    <section class="card"><h4>${ul ? 'இந்த நட்சத்திரத்தின் நான்கு பாதங்கள்' : 'All four padas of this star'}</h4>
      <div class="letters-row">${L.map((x, i) => `<div class="lt${i === pada - 1 ? ' on' : ''}"><b>${x[1]}</b><span>${x[0]}</span><small>${ul ? 'பாதம்' : 'Pada'} ${i + 1}</small></div>`).join('')}</div>
      <p class="muted small">${t('babyNote', ul)}</p></section>`;
}

// ---------------------------------------------------------------- find star from date of birth
export function findStarHTML(res, ul, pl) {
  const blk = (r) => {
    const lord = DASA_ORDER[r.nak % 9];
    const L = NAME_LETTERS[r.nak][r.pada - 1];
    return `<table class="kv">
      <tr><th>${t('star', ul).split(' (')[0]}</th><td><b>${NAK[r.nak][ul]}</b> · ${ul ? `${r.pada}-ஆம் பாதம்` : `pada ${r.pada}`}</td></tr>
      <tr><th>${t('rasi', ul).split(' (')[0]}</th><td><b>${rn(r.rasi, ul)}</b> · ${ul ? 'அதிபதி' : 'lord'} ${PLANET[RASI_LORD[r.rasi]][ul]}</td></tr>
      <tr><th>${t('starLord', ul)}</th><td>${PLANET[lord][ul]} ${ul ? '(பிறப்பு தசை)' : '(dasa at birth)'}</td></tr>
      <tr><th>${t('deity', ul)}</th><td>${NAK_DEITY[r.nak][ul]}</td></tr>
      <tr><th>${t('gana', ul)} · ${t('animal', ul)}</th><td>${GANA_NAMES[NAK_GANA[r.nak]][ul]} · ${YONI_NAMES[NAK_YONI[r.nak]][ul]}</td></tr>
      <tr><th>${t('babyTile', ul)}</th><td><b>${L[1]}</b> (${L[0]})</td></tr>
    </table><p>${esc(NAK_TRAITS[r.nak][pl])}</p>`;
  };
  if (res.timeKnown) return `<section class="card"><h3>${t('findStarTile', ul)}</h3>${blk(res.at)}</section>`;
  if (res.change) {
    const tm = res.change.toLocaleTimeString(ul ? 'ta-IN' : 'en-IN', { timeZone: res.tz, hour: '2-digit', minute: '2-digit' });
    return `<section class="card"><h3>${t('findStarTile', ul)}</h3>
      <div class="note">${ul ? `இந்த நாளில் நட்சத்திரம் ${tm}-க்கு மாறுகிறது. பிறந்த நேரம் தெரிந்தால் சரியான நட்சத்திரம் கிடைக்கும்.` : `The star changes on this day at ${tm}. Enter the birth time to get the exact star.`}</div>
      <h4>${ul ? `${tm}-க்கு முன் பிறந்திருந்தால்` : `If born before ${tm}`}</h4>${blk(res.start)}
      <h4>${ul ? `${tm}-க்குப் பின் பிறந்திருந்தால்` : `If born after ${tm}`}</h4>${blk(res.end)}</section>`;
  }
  return `<section class="card"><h3>${t('findStarTile', ul)}</h3><p class="muted small">${ul ? 'இந்த நாள் முழுவதும் ஒரே நட்சத்திரம்.' : 'The star is the same for the whole day.'}</p>${blk(res.start)}</section>`;
}

// ---------------------------------------------------------------- yearly rasi palan
const LEVEL_TEXT = [
  ['A testing month: go slow, avoid risks and new loans, and give extra care to health and relationships.', 'சோதனையான மாதம்: நிதானமாகச் செயல்படுங்கள்; அபாயங்கள், புதிய கடன்களைத் தவிர்த்து உடல்நலம், உறவுகளில் கூடுதல் கவனம் செலுத்துங்கள்.'],
  ['Mixed results: progress is slow and expenses can rise. Finish pending work before starting new things.', 'கலவையான பலன்: முன்னேற்றம் மெதுவாக இருக்கும், செலவுகள் கூடலாம். புதியவற்றைத் தொடங்கும் முன் நிலுவை வேலைகளை முடியுங்கள்.'],
  ['An average month: steady effort brings steady results. Plan well and avoid arguments.', 'சராசரியான மாதம்: தொடர் முயற்சிக்கு நிலையான பலன். நன்கு திட்டமிட்டு வாக்குவாதங்களைத் தவிர்க்கவும்.'],
  ['A good month: work, money and family matters move forward. A fine time for planned steps.', 'நல்ல மாதம்: வேலை, பணம், குடும்ப விஷயங்கள் முன்னேறும். திட்டமிட்ட அடிகளுக்கு ஏற்ற காலம்.'],
  ['An excellent month: strong support from the planets for growth, gains and auspicious events.', 'மிகச் சிறந்த மாதம்: வளர்ச்சி, லாபம், சுப நிகழ்ச்சிகளுக்குக் கிரகங்களின் பலத்த ஆதரவு.'],
];
const lvl = (x) => (x >= 0.72 ? 4 : x >= 0.6 ? 3 : x >= 0.47 ? 2 : x >= 0.36 ? 1 : 0);
const starsN = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
const firstLine = (txt) => txt.replace(/^[^:.]{0,40}:\s*/, '').split(/(?<=[.;])\s/)[0];

export function yearlyHTML(r0, year, ul, pl) {
  const o = yearlyOutlook(r0, year, TRANSIT_Q);
  const L = lvl(o.avg);
  const pn = { 4: ul ? 'குரு' : 'Jupiter', 6: ul ? 'சனி' : 'Saturn', 7: ul ? 'ராகு-கேது' : 'Rahu-Ketu' };
  const evs = o.events.map((e) => `<li><b>${fmtD(e.date, ul)}</b> — ${pn[e.id]} → ${rn(e.rasi, ul)}${e.retro ? (ul ? ' (வக்கிர)' : ' (retro)') : ''} · ${ul ? `${e.house}-ஆம் இடம்` : `${ord(e.house, 0)} house`}<br><span class="small">${esc(firstLine(PEYARCHI_TEXT[e.id][e.house - 1][pl]))}</span></li>`).join('');
  const sat = o.months[0].s;
  const satNote = [12, 1, 2].includes(sat) ? (ul ? `ஏழரைச் சனி நடக்கிறது (சனி ${sat}-ஆம் இடத்தில்).` : `Sade Sati is running (Saturn in the ${ord(sat, 0)} from your rasi).`)
    : sat === 8 ? (ul ? 'அஷ்டமச் சனி நடக்கிறது.' : 'Ashtama Sani is running.') : sat === 4 ? (ul ? 'அர்த்தாஷ்டமச் சனி நடக்கிறது.' : 'Ardhashtama Sani is running.') : '';
  const sorted = [...o.months].sort((a, b) => b.score - a.score);
  const best = sorted.slice(0, 3).sort((a, b) => a.m - b.m), care = sorted.slice(-3).sort((a, b) => a.m - b.m);
  const mname = (m) => MONTHS_FULL[m - 1][ul];
  const rows = o.months.map((x) => `<tr><td>${mname(x.m)}</td><td>${starsN(lvl(x.score) + 1)}</td><td class="small">${x.j} · ${x.s} · ${x.r}</td></tr>`).join('');
  return `<section class="card"><h3>${rn(r0, ul)} — ${year} ${t('yearlyTile', ul)}</h3>
      <p class="big">${starsN(L + 1)}</p><p>${esc(LEVEL_TEXT[L][pl])}</p>
      ${satNote ? `<div class="note small">${satNote}</div>` : ''}
      <p><b>${ul ? 'சிறந்த மாதங்கள்' : 'Best months'}:</b> ${best.map((x) => mname(x.m)).join(', ')}<br>
      <b>${ul ? 'கவனம் தேவைப்படும் மாதங்கள்' : 'Months needing care'}:</b> ${care.map((x) => mname(x.m)).join(', ')}</p></section>
    ${evs ? `<section class="card"><h3>${ul ? `${year}-ல் பெயர்ச்சிகள்` : `Peyarchi in ${year}`}</h3><ul class="plist">${evs}</ul></section>` : ''}
    <section class="card"><h3>${ul ? 'மாத வாரியான பலன்' : 'Month by month'}</h3>
      <table class="grid"><thead><tr><th>${ul ? 'மாதம்' : 'Month'}</th><th>${ul ? 'பலன்' : 'Rating'}</th><th class="small">${ul ? 'குரு · சனி · ராகு இடம்' : 'Guru · Sani · Rahu house'}</th></tr></thead><tbody>${rows}</tbody></table>
      <p class="muted small">${t('yearlyNote', ul)}</p></section>`;
}

// ---------------------------------------------------------------- calendar
const DOW = [['Sun', 'ஞா'], ['Mon', 'தி'], ['Tue', 'செ'], ['Wed', 'பு'], ['Thu', 'வி'], ['Fri', 'வெ'], ['Sat', 'ச']];
const taraCls = (q) => (q === 2 ? 'tg' : q === 0 ? 'tb' : 'tm');
const tmShort = (m, ul) => (ul ? TAMIL_MONTH[m][1].slice(0, 3) : TAMIL_MONTH[m][0].slice(0, 3));
export function tamilYearName(y, m, tm, ul) {
  const startYear = (m <= 4 && tm.month >= 8) ? y - 1 : y;
  return TAMIL_YEAR[(((startYear - 1987) % 60) + 60) % 60][ul];
}
/** days: array from monthDays (one view); mode 'en' | 'ta' */
export function calendarGridHTML(days, mode, ul, star, todayKey, selKey) {
  const lead = days[0].p.weekday;
  const blanks = Array.from({ length: lead }, () => '<div class="cd blank"></div>').join('');
  const cells = days.map((d) => {
    const key = `${d.y}-${d.m}-${d.d}`;
    const main = mode === 'ta' && d.p.tamil ? d.p.tamil.day : d.d;
    const sub = mode === 'ta' ? `${d.d} ${MONTHS_FULL[d.m - 1][ul].slice(0, 3)}` : (d.p.tamil ? `${tmShort(d.p.tamil.month, ul)} ${d.p.tamil.day}` : '');
    const tara = star !== null ? tarabalam(star, d.p.nak[0].raw) : null;
    const ic = d.fest.slice(0, 2).map((f) => FEST[f].icon).join('');
    const big = d.fest.some((f) => FEST[f].kind === 'f');
    return `<button type="button" class="cd${key === todayKey ? ' today' : ''}${key === selKey ? ' sel' : ''}${d.p.weekday === 0 ? ' sun' : ''}${big ? ' fest' : ''}${tara ? ` ${taraCls(tara.q)}` : ''}" data-day="${key}">
      <span class="cd-n">${main}</span><span class="cd-s">${sub}</span><span class="cd-i">${ic}</span></button>`;
  }).join('');
  return `<div class="cal"><div class="cal-h">${DOW.map((w) => `<div>${w[ul]}</div>`).join('')}</div><div class="cal-g">${blanks}${cells}</div></div>
    ${star !== null ? `<p class="cal-legend small"><span class="lg tg"></span>${ul ? 'நல்ல தாரை' : 'Good tara'} <span class="lg tm"></span>${ul ? 'ஜென்ம' : 'Janma'} <span class="lg tb"></span>${ul ? 'தவிர்க்கவும்' : 'Avoid'}</p>` : ''}`;
}
export function calendarListHTML(days, ul) {
  const items = [];
  for (const d of days) for (const f of d.fest) items.push(`<li class="${FEST[f].kind === 'f' ? 'fbig' : ''}" data-day="${d.y}-${d.m}-${d.d}"><span class="ld">${d.d} ${MONTHS_FULL[d.m - 1][ul].slice(0, 3)} · ${VAARA[d.p.weekday][ul].slice(0, ul ? 3 : 3)}</span> ${FEST[f].icon} ${FEST[f].name[ul]}</li>`);
  return `<section class="card"><h3>${ul ? 'விழாக்கள் & விரத நாட்கள்' : 'Festivals & vratham days'}</h3>
    ${items.length ? `<ul class="festlist">${items.join('')}</ul>` : `<p class="muted">—</p>`}
    <p class="muted small">${t('festNote', ul)}</p></section>`;
}
export function calendarDayHTML(d, ul, pl, star, tz) {
  const hm = (dt) => (dt ? dt.toLocaleTimeString(ul ? 'ta-IN' : 'en-IN', { timeZone: tz, hour: '2-digit', minute: '2-digit' }) : '—');
  const p = d.p;
  const tithiName = (x) => (x.raw === 29 ? AMAVASYA[ul] : `${TITHI[x.raw % 15][ul]} · ${PAKSHA[x.raw < 15 ? 0 : 1][ul].split(' (')[0]}`);
  const till = (x) => (x.until ? ` <span class="muted small">${ul ? '' : 'till '}${hm(x.until)}${ul ? ' வரை' : ''}</span>` : '');
  const tamil = p.tamil ? `${tamilYearName(d.y, d.m, p.tamil, ul)} · ${TAMIL_MONTH[p.tamil.month][ul]} ${p.tamil.day}` : '';
  let taraH = '';
  if (star !== null) {
    const tr = tarabalam(star, p.nak[0].raw);
    taraH = `<div class="tarabox ${taraCls(tr.q)}"><b>${ul ? 'தாரா பலம்' : 'Tarabalam'}: ${tr.name[ul]} ${ul ? 'தாரை' : 'tara'}</b> <span class="small">(${NAK[star][ul]} → ${NAK[p.nak[0].raw][ul]}, ${tr.count})</span><br>${esc(tr.text[pl])}</div>`;
  }
  return `<section class="card dayd"><h3>${d.d} ${MONTHS_FULL[d.m - 1][ul]} ${d.y} · ${VAARA[p.weekday][ul]}</h3>
    <p class="muted">${tamil}</p>
    ${d.fest.length ? `<ul class="plist">${d.fest.map((f) => `<li><b>${FEST[f].icon} ${FEST[f].name[ul]}</b></li>`).join('')}</ul>` : ''}
    ${taraH}
    <table class="kv">
      <tr><th>${t('tithi', ul)}</th><td>${p.tithi.slice(0, 2).map((x) => tithiName(x) + till(x)).join('<br>')}</td></tr>
      <tr><th>${t('star', ul).split(' (')[0]}</th><td>${p.nak.slice(0, 2).map((x) => NAK[x.raw][ul] + till(x)).join('<br>')}</td></tr>
      <tr><th>${t('sunrise', ul)}</th><td>${hm(p.sunrise)} · ${ul ? 'அஸ்தமனம்' : 'sunset'} ${hm(p.sunset)}</td></tr>
      <tr><th>${t('rahuNow', ul)}</th><td>${hm(p.rahu.start)} – ${hm(p.rahu.end)}</td></tr>
      <tr><th>${ul ? 'எமகண்டம்' : 'Yamagandam'}</th><td>${hm(p.yama.start)} – ${hm(p.yama.end)}</td></tr>
    </table>
    <button class="btn wide" data-fullp="${d.y}-${d.m}-${d.d}">📅 ${ul ? 'முழுப் பஞ்சாங்கம்' : 'Full panchangam'}</button></section>`;
}

// ---------------------------------------------------------------- muhurtham
export function goodWindows(p) {
  if (!p.sunrise || !p.sunset) return [];
  const bad = [p.rahu, p.yama, p.gulika].map((x) => [x.start.getTime(), x.end.getTime()]).sort((a, b) => a[0] - b[0]);
  const out = []; let cur = p.sunrise.getTime();
  const end = p.sunset.getTime();
  for (const [s, e] of bad) { if (s > cur) out.push([cur, Math.min(s, end)]); cur = Math.max(cur, e); }
  if (cur < end) out.push([cur, end]);
  return out.filter(([s, e]) => e - s >= 45 * 60000).map(([s, e]) => [new Date(s), new Date(e)]);
}
export function muhurthamHTML(list, type, ul, pl, tz, star) {
  const hm = (dt) => dt.toLocaleTimeString(ul ? 'ta-IN' : 'en-IN', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
  const tithiName = (x) => (x.raw === 29 ? AMAVASYA[ul] : `${TITHI[x.raw % 15][ul]} (${PAKSHA[x.raw < 15 ? 0 : 1][ul].split(' (')[0]})`);
  const card = (d) => {
    const w = goodWindows(d.p);
    return `<div class="mday ${d.level}"><div class="md-d"><b>${d.d}</b><span>${MONTHS_FULL[d.m - 1][ul].slice(0, 3)}</span><small>${VAARA[d.p.weekday][ul]}</small></div>
      <div class="md-b"><div>${tithiName({ raw: d.ti })} · ${NAK[d.nk][ul]}${d.p.tamil ? ` · <span class="muted">${TAMIL_MONTH[d.p.tamil.month][ul]} ${d.p.tamil.day}</span>` : ''}</div>
      ${d.tara ? `<div class="small">${ul ? 'தாரை' : 'Tara'}: ${d.tara.name[ul]}</div>` : ''}
      <div class="small">✅ ${w.filter(([, e]) => !d.from || e > d.from).map(([s, e]) => `${hm(d.from && s < d.from ? d.from : s)}–${hm(e)}`).join(', ')}</div>
      <div class="small muted">⛔ ${ul ? 'ராகு' : 'Rahu'} ${hm(d.p.rahu.start)}–${hm(d.p.rahu.end)} · ${ul ? 'எமகண்டம்' : 'Yama'} ${hm(d.p.yama.start)}–${hm(d.p.yama.end)}</div>
      ${d.level === 'fair' ? `<div class="small muted">${ul ? 'கிழமை சற்று பொருத்தம் குறைவு' : 'Weekday is less suitable'}</div>` : ''}</div></div>`;
  };
  const good = list.filter((d) => d.level === 'good'), fair = list.filter((d) => d.level === 'fair');
  const monthBlocked = list.every((d) => d.reasons.includes('month'));
  return `<section class="card"><h3>${MUHURTHA_TYPES[type].name[ul]} — ${ul ? 'நல்ல நாட்கள்' : 'good days'}</h3>
    ${monthBlocked ? `<div class="note warn">${ul ? 'இந்த மாதம் (ஆடி / புரட்டாசி / மார்கழி) இந்தக் காரியத்துக்குப் பொதுவாகத் தவிர்க்கப்படுகிறது.' : 'This Tamil month (Aadi / Purattasi / Margazhi) is traditionally avoided for this event.'}</div>` : ''}
    ${good.length ? good.map(card).join('') : `<p class="muted">${ul ? 'இந்த மாதத்தில் எல்லா விதிகளும் பொருந்தும் நாள் இல்லை.' : 'No day this month meets every rule.'}</p>`}
    ${fair.length ? `<h4>${ul ? 'ஓரளவு பொருத்தமான நாட்கள்' : 'Fairly suitable days'}</h4>${fair.map(card).join('')}` : ''}
    <p class="muted small">${t('muhurthaNote', ul)}${star === null ? ` ${ul ? 'உங்கள் நட்சத்திரத்தைத் தேர்ந்தெடுத்தால் தாரா பலமும் சரிபார்க்கப்படும்.' : 'Choose your star to also check tarabalam.'}` : ''}</p></section>`;
}
export { TARA, MUHURTHA_TYPES };
