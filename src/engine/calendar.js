// Calendar: festivals & vratham days, tarabalam, muhurtham scoring, yearly transit outlook.
// Rules are the common Tamil-panchangam conventions; observance times are approximated
// (tithi checked at the time of day the vratham is kept). Local panchangams may differ by a day.
import { A, siderealLon, rasiOf, norm, findIngresses } from './astro.js';
import { NAK_SPAN } from './consts.js';
import { dayPanchang } from './panchang.js';
import { localToUtc, daysInMonth } from './time.js';

const H = 3600000, D = 86400000;
const tOf = (ms) => A.MakeTime(new Date(ms));
export const tithiAt = (ms) => { const t = tOf(ms); return Math.floor(norm(siderealLon(1, t) - siderealLon(0, t)) / 12); };
export const nakAt = (ms) => Math.floor(siderealLon(1, tOf(ms)) / NAK_SPAN);

// ---------------------------------------------------------------- new moons & lunar (amanta) months
const nmCache = new Map();
function newMoonsAround(ms) {
  const key = Math.floor(ms / (20 * D));
  if (nmCache.has(key)) return nmCache.get(key);
  const out = [];
  let t = A.MakeTime(new Date(ms - 70 * D));
  for (let i = 0; i < 6; i++) {
    const nm = A.SearchMoonPhase(0, t, 40);
    if (!nm) break;
    out.push({ ms: nm.date.getTime(), sun: rasiOf(siderealLon(0, nm)) });
    t = nm.AddDays(1);
  }
  nmCache.set(key, out);
  return out;
}
/** Amanta lunar month for an instant: {index 0=Chaitra..11=Phalguna, adhika} */
export function lunarMonth(ms) {
  const nms = newMoonsAround(ms);
  let k = -1;
  for (let i = 0; i < nms.length; i++) if (nms[i].ms <= ms) k = i;
  if (k < 0 || k + 1 >= nms.length) return null;
  const s = nms[k].sun, sNext = nms[k + 1].sun;
  return { index: (s + 1) % 12, adhika: s === sNext };
}

// ---------------------------------------------------------------- festivals
export const FEST = {
  pournami: { name: ['Pournami (full moon)', 'பௌர்ணமி'], icon: '🌕', kind: 'v' },
  amavasya: { name: ['Amavasai (new moon)', 'அமாவாசை'], icon: '🌑', kind: 'v' },
  ekadasi: { name: ['Ekadasi', 'ஏகாதசி'], icon: '🙏', kind: 'v' },
  pradosham: { name: ['Pradosham', 'பிரதோஷம்'], icon: '🔱', kind: 'v' },
  sashti: { name: ['Sashti', 'சஷ்டி'], icon: '🦚', kind: 'v' },
  chaturthi: { name: ['Sathurthi', 'சதுர்த்தி'], icon: '🐘', kind: 'v' },
  sankatahara: { name: ['Sankatahara Chaturthi', 'சங்கடஹர சதுர்த்தி'], icon: '🐘', kind: 'v' },
  shivaratri: { name: ['Masa Shivarathri', 'மாத சிவராத்திரி'], icon: '🔱', kind: 'v' },
  karthigai: { name: ['Karthigai viratham', 'கார்த்திகை விரதம்'], icon: '🪔', kind: 'v' },
  thiruvonam: { name: ['Thiruvonam viratham', 'திருவோண விரதம்'], icon: '🐚', kind: 'v' },
  // annual
  bhogi: { name: ['Bhogi', 'போகி'], icon: '🔥', kind: 'f' },
  pongal: { name: ['Thai Pongal', 'தைப் பொங்கல்'], icon: '🍚', kind: 'f' },
  mattu: { name: ['Mattu Pongal', 'மாட்டுப் பொங்கல்'], icon: '🐄', kind: 'f' },
  newyear: { name: ['Tamil New Year', 'தமிழ்ப் புத்தாண்டு'], icon: '🎉', kind: 'f' },
  aadiperukku: { name: ['Aadi Perukku', 'ஆடிப் பெருக்கு'], icon: '🌊', kind: 'f' },
  aadiamavasai: { name: ['Aadi Amavasai', 'ஆடி அமாவாசை'], icon: '🌑', kind: 'f' },
  thaiamavasai: { name: ['Thai Amavasai', 'தை அமாவாசை'], icon: '🌑', kind: 'f' },
  mahalaya: { name: ['Mahalaya Amavasai', 'மகாளய அமாவாசை'], icon: '🌑', kind: 'f' },
  chithrapournami: { name: ['Chithra Pournami', 'சித்ரா பௌர்ணமி'], icon: '🌕', kind: 'f' },
  thaipusam: { name: ['Thaipusam', 'தைப்பூசம்'], icon: '🦚', kind: 'f' },
  panguniuttiram: { name: ['Panguni Uthiram', 'பங்குனி உத்திரம்'], icon: '🛕', kind: 'f' },
  vaikasivisakam: { name: ['Vaikasi Visakam', 'வைகாசி விசாகம்'], icon: '🦚', kind: 'f' },
  aadipooram: { name: ['Aadi Pooram', 'ஆடிப் பூரம்'], icon: '🌸', kind: 'f' },
  deepam: { name: ['Karthigai Deepam', 'கார்த்திகை தீபம்'], icon: '🪔', kind: 'f' },
  arudra: { name: ['Arudra Darisanam', 'ஆருத்ரா தரிசனம்'], icon: '🔱', kind: 'f' },
  masimagam: { name: ['Masi Magam', 'மாசி மகம்'], icon: '🛕', kind: 'f' },
  vinayaka: { name: ['Vinayakar Chathurthi', 'விநாயகர் சதுர்த்தி'], icon: '🐘', kind: 'f' },
  navaratri: { name: ['Navarathri begins', 'நவராத்திரி ஆரம்பம்'], icon: '🪔', kind: 'f' },
  saraswati: { name: ['Saraswathi / Ayudha Puja', 'சரஸ்வதி / ஆயுத பூஜை'], icon: '📚', kind: 'f' },
  vijayadasami: { name: ['Vijayadasami', 'விஜயதசமி'], icon: '🏹', kind: 'f' },
  deepavali: { name: ['Deepavali', 'தீபாவளி'], icon: '🪔', kind: 'f' },
  skanda: { name: ['Skanda Sashti (Soorasamharam)', 'கந்த சஷ்டி (சூரசம்ஹாரம்)'], icon: '🦚', kind: 'f' },
  vaikunta: { name: ['Vaikunta Ekadasi', 'வைகுண்ட ஏகாதசி'], icon: '🐚', kind: 'f' },
  shivaratri_maha: { name: ['Maha Shivarathri', 'மகா சிவராத்திரி'], icon: '🔱', kind: 'f' },
  krishna: { name: ['Krishna Jayanthi', 'கிருஷ்ண ஜெயந்தி'], icon: '🦚', kind: 'f' },
  rama: { name: ['Sri Rama Navami', 'ஸ்ரீ ராம நவமி'], icon: '🏹', kind: 'f' },
};

// reference instants of a day: r = sunrise, s = sunset, n = next sunrise
const REF = {
  rise: (r) => r, mid: (r, s) => r + (s - r) * 0.5, aparahna: (r, s) => r + (s - r) * 0.7,
  set: (r, s) => s, moonrise: (r, s) => s + 2.5 * H, midnight: (r, s, n) => (s + n) / 2, dawn: (r) => r - 1.5 * H,
};
// monthly tithi vrathams: [key, tithi raw values, reference time]
const TITHI_V = [
  ['pournami', [14], 'set'], ['amavasya', [29], 'aparahna'], ['ekadasi', [10, 25], 'rise'], ['pradosham', [12, 27], 'set'],
  ['sashti', [5], 'mid'], ['chaturthi', [3], 'mid'], ['sankatahara', [18], 'moonrise'], ['shivaratri', [28], 'midnight'],
];
const NAK_V = [['karthigai', 2], ['thiruvonam', 21]];
// annual: solar month + star (nearest to full moon when the star comes twice)
const SOLAR_STAR = [['thaipusam', 9, 7], ['panguniuttiram', 11, 11], ['vaikasivisakam', 1, 15], ['aadipooram', 3, 10], ['deepam', 7, 2], ['arudra', 8, 5], ['masimagam', 10, 9]];
// annual: lunar (amanta) month + tithi + time
const LUNAR_T = [['vinayaka', 5, 3, 'mid'], ['navaratri', 6, 0, 'rise'], ['saraswati', 6, 8, 'mid'], ['vijayadasami', 6, 9, 'aparahna'], ['deepavali', 6, 28, 'dawn'],
  ['skanda', 7, 5, 'mid'], ['shivaratri_maha', 10, 28, 'midnight'], ['krishna', 4, 22, 'midnight'], ['rama', 0, 8, 'mid']];

/** Panchang for every day y-m-1 .. (plus a day either side), with festivals. place = {lat, lon, tz} */
const monthCache = new Map();
export function monthDays(y, m, place) {
  const key = `${y}-${m}-${place.lat}-${place.lon}-${place.tz}`;
  if (monthCache.has(key)) return monthCache.get(key);
  const nd = daysInMonth(y, m);
  const days = [];
  for (let i = -1; i <= nd; i++) {
    const dt = new Date(Date.UTC(y, m - 1, 1 + i));
    const yy = dt.getUTCFullYear(), mm = dt.getUTCMonth() + 1, dd = dt.getUTCDate();
    const p = dayPanchang(yy, mm, dd, place.lat, place.lon, place.tz);
    const r = (p.sunrise || localToUtc(yy, mm, dd, 6, 0, place.tz)).getTime();
    const s = (p.sunset ? p.sunset.getTime() : r + 12 * H);
    const n = r + D;
    const at = {};
    for (const k of Object.keys(REF)) at[k] = REF[k](r, s, n);
    days.push({ y: yy, m: mm, d: dd, p, at, t: {}, fest: [] });
  }
  for (const day of days) for (const k of Object.keys(REF)) day.t[k] = tithiAt(day.at[k]);
  const inMonth = days.slice(1, nd + 1);
  const mark = (day, key) => { if (day && !day.fest.includes(key)) day.fest.push(key); };
  // tithi-based (first day it holds at the reference time; a skipped tithi goes to the day it begins and ends in)
  const tithiDays = (vals, ref) => {
    const out = [];
    for (let i = 1; i <= nd; i++) {
      const v = days[i].t[ref], pv = days[i - 1].t[ref], nv = days[i + 1] ? days[i + 1].t[ref] : null;
      for (const tv of vals) {
        if (v === tv && pv !== tv) out.push([i, tv]);
        else if (v === (tv + 29) % 30 && nv === (tv + 1) % 30) out.push([i, tv]); // kshaya tithi
      }
    }
    return out;
  };
  for (const [key, vals, ref] of TITHI_V) for (const [i] of tithiDays(vals, ref)) mark(days[i], key);
  for (const [key, nk] of NAK_V) for (let i = 1; i <= nd; i++) if (days[i].p.nak[0].raw === nk && days[i - 1].p.nak[0].raw !== nk) mark(days[i], key);
  // solar-month festivals
  for (let i = 1; i <= nd; i++) {
    const tm = days[i].p.tamil; if (!tm) continue;
    if (tm.month === 9 && tm.day === 1) { mark(days[i], 'pongal'); mark(days[i - 1], 'bhogi'); }
    if (tm.month === 9 && tm.day === 2) mark(days[i], 'mattu');
    if (tm.month === 0 && tm.day === 1) mark(days[i], 'newyear');
    if (tm.month === 3 && tm.day === 18) mark(days[i], 'aadiperukku');
    if (days[i].fest.includes('amavasya')) {
      if (tm.month === 3) mark(days[i], 'aadiamavasai');
      if (tm.month === 9) mark(days[i], 'thaiamavasai');
      if (tm.month === 5) mark(days[i], 'mahalaya');
    }
    if (days[i].fest.includes('pournami') && tm.month === 0) mark(days[i], 'chithrapournami');
  }
  // vaikunta: Margazhi Shukla Ekadasi (use the ekadasi day found above)
  for (let i = 1; i <= nd; i++) {
    const tm = days[i].p.tamil;
    if (tm && tm.month === 8 && days[i].fest.includes('ekadasi') && days[i].t.rise >= 9 && days[i].t.rise <= 11) mark(days[i], 'vaikunta');
  }
  // solar month + star: the star day belonging to the full moon that falls in that solar month
  for (const [key, sm, nk] of SOLAR_STAR) {
    const ref = key === 'deepam' ? 'set' : 'rise';
    const starOf = (dd) => (ref === 'set' ? nakAt(dd.at.set) : dd.p.nak[0].raw);
    for (let i = 1; i <= nd; i++) {
      const dd = days[i];
      const hit = (starOf(dd) === nk && starOf(days[i - 1]) !== nk) || (days[i + 1] && starOf(dd) === (nk + 26) % 27 && starOf(days[i + 1]) === (nk + 1) % 27);
      if (!hit) continue;
      if (key === 'aadipooram') { // if Pooram comes twice in Aadi, the later one is kept
        const again = rasiOf(siderealLon(0, A.MakeTime(new Date(dd.at.rise + 27.32 * D)))) === sm;
        if (dd.p.tamil && dd.p.tamil.month === sm && !again) mark(dd, key); continue;
      }
      const fm = A.SearchMoonPhase(180, A.MakeTime(new Date(dd.at.rise - 15 * D)), 30);
      if (!fm || Math.abs(fm.date.getTime() - dd.at.rise) > 4 * D) continue;
      if (rasiOf(siderealLon(0, fm)) === sm) mark(dd, key);
    }
  }
  // lunar-month festivals
  for (const [key, lm, tv, ref] of LUNAR_T) {
    for (const [i] of tithiDays([tv], ref)) {
      const lmo = lunarMonth(days[i].at[ref]);
      if (lmo && lmo.index === lm && !lmo.adhika) mark(days[i], key);
    }
  }
  // drop the monthly item when an annual festival of the same type is there
  const SUPER = { pournami: ['chithrapournami'], amavasya: ['aadiamavasai', 'thaiamavasai', 'mahalaya'], ekadasi: ['vaikunta'], chaturthi: ['vinayaka'], sashti: ['skanda'], shivaratri: ['shivaratri_maha'], karthigai: ['deepam'] };
  for (const day of inMonth) for (const [base, sups] of Object.entries(SUPER)) if (sups.some((x) => day.fest.includes(x))) day.fest = day.fest.filter((f) => f !== base);
  for (const day of inMonth) day.fest.sort((a, b) => (FEST[a].kind === 'f' ? 0 : 1) - (FEST[b].kind === 'f' ? 0 : 1));
  monthCache.set(key, inMonth);
  if (monthCache.size > 24) monthCache.delete(monthCache.keys().next().value);
  return inMonth;
}

// ---------------------------------------------------------------- tarabalam
export const TARA = [
  { name: ['Janma', 'ஜென்ம'], q: 1, text: ['Your own star: be calm and careful; avoid big starts.', 'உங்கள் ஜென்ம நட்சத்திரம்: அமைதியும் கவனமும் தேவை; பெரிய காரியங்களைத் தொடங்க வேண்டாம்.'] },
  { name: ['Sampat', 'சம்பத்'], q: 2, text: ['Wealth and gains: good for money matters and purchases.', 'செல்வம், லாபம்: பணம் சார்ந்த காரியங்கள், வாங்குதலுக்கு நல்லது.'] },
  { name: ['Vipat', 'விபத்'], q: 0, text: ['Obstacles: avoid travel, risks and new work today.', 'தடைகள்: இன்று பயணம், அபாயம், புதிய காரியங்களைத் தவிர்க்கவும்.'] },
  { name: ['Kshema', 'க்ஷேம'], q: 2, text: ['Well-being: a safe, comfortable day for most work.', 'நலம்: பெரும்பாலான காரியங்களுக்குப் பாதுகாப்பான, சுகமான நாள்.'] },
  { name: ['Pratyak', 'பிரத்யக்'], q: 0, text: ['Opposition: expect resistance; postpone important matters.', 'எதிர்ப்பு: தடைகள் வரலாம்; முக்கியக் காரியங்களைத் தள்ளிப்போடவும்.'] },
  { name: ['Sadhana', 'சாதக'], q: 2, text: ['Achievement: efforts succeed; good for starting work.', 'சாதனை: முயற்சிகள் வெற்றி பெறும்; காரியம் தொடங்க நல்லது.'] },
  { name: ['Naidhana', 'நைதன'], q: 0, text: ['The most unfavourable tara: avoid all important beginnings.', 'மிகவும் சாதகமற்ற தாரை: எல்லா முக்கியத் தொடக்கங்களையும் தவிர்க்கவும்.'] },
  { name: ['Mitra', 'மித்ர'], q: 2, text: ['Friendly: help from friends; good for meetings and agreements.', 'நட்பு: நண்பர்களின் உதவி; சந்திப்பு, ஒப்பந்தங்களுக்கு நல்லது.'] },
  { name: ['Parama Mitra', 'பரம மித்ர'], q: 2, text: ['Very friendly: an excellent day for you.', 'மிகுந்த நட்பு: உங்களுக்கு மிகச் சிறந்த நாள்.'] },
];
export function tarabalam(birthNak, dayNak) {
  const count = ((dayNak - birthNak + 27) % 27) + 1;
  return { count, ...TARA[(count - 1) % 9], index: (count - 1) % 9 };
}

// ---------------------------------------------------------------- muhurtham
export const MUHURTHA_TYPES = {
  marriage: { name: ['Marriage', 'திருமணம்'], naks: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], days: [0, 1, 3, 4, 5], avoidMonths: [3, 5, 8], krishnaOk: [16, 17, 19] },
  griha: { name: ['House-warming (Griha Pravesam)', 'கிரகப் பிரவேசம்'], naks: [3, 4, 11, 13, 16, 20, 22, 23, 25, 26], days: [1, 3, 4, 5], avoidMonths: [3, 5, 8], krishnaOk: [16, 17, 19] },
  business: { name: ['New business / work', 'புதிய தொழில் / வேலை'], naks: [0, 3, 4, 7, 11, 12, 13, 14, 16, 20, 25, 26], days: [0, 1, 3, 4, 5], avoidMonths: [], krishnaOk: [16, 17, 19, 21, 22] },
  travel: { name: ['Travel', 'பயணம்'], naks: [0, 4, 6, 7, 12, 16, 21, 22, 26], days: [1, 3, 4, 5], avoidMonths: [], krishnaOk: [16, 17, 19, 21, 22, 25] },
  vehicle: { name: ['Vehicle / gold purchase', 'வாகனம் / தங்கம் வாங்குதல்'], naks: [0, 3, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], days: [1, 3, 4, 5], avoidMonths: [], krishnaOk: [16, 17, 19, 21, 22] },
};
const GOOD_TITHI_SHUKLA = [1, 2, 4, 6, 9, 10, 12]; // Dvitiya, Tritiya, Panchami, Saptami, Dasami, Ekadasi, Trayodasi
/** Score each day of the month for an event type. birthNak optional (tarabalam).
 *  The tithi and star are checked at sunrise and at mid-morning (they can change after sunrise);
 *  a day is good when both are suitable at one of those times. */
export function muhurthamDays(y, m, place, type, birthNak = null) {
  const T = MUHURTHA_TYPES[type];
  return monthDays(y, m, place).map((day) => {
    const wd = day.p.weekday;
    const r = day.at.rise, sMid = day.at.mid;
    const checks = [r + 20 * 60000, r + (sMid - r) * 0.55].map((ms) => {
      const ti = tithiAt(ms), nk = nakAt(ms);
      return { ms, ti, nk, tithiOk: GOOD_TITHI_SHUKLA.includes(ti) || T.krishnaOk.includes(ti), nakOk: T.naks.includes(nk) };
    });
    const best = checks.find((c) => c.tithiOk && c.nakOk) || checks[0];
    const reasons = [];
    if (!best.tithiOk) reasons.push('tithi');
    if (!best.nakOk) reasons.push('nak');
    if (day.p.tamil && T.avoidMonths.includes(day.p.tamil.month)) reasons.push('month');
    let tara = null;
    if (birthNak !== null && birthNak !== undefined) { tara = tarabalam(birthNak, best.nk); if (tara.q === 0) reasons.push('tara'); }
    const dayOk = T.days.includes(wd);
    const level = reasons.length ? 'no' : dayOk ? 'good' : 'fair';
    return { ...day, level, reasons, tara, ti: best.ti, nk: best.nk, from: best === checks[1] ? new Date(checks[1].ms) : null };
  });
}

// ---------------------------------------------------------------- yearly outlook for a rasi
export function yearlyOutlook(r0, year, Q) {
  const houseFrom = (r) => ((r - r0 + 12) % 12) + 1;
  const months = [];
  for (let m = 1; m <= 12; m++) {
    const t = A.MakeTime(new Date(Date.UTC(year, m - 1, 15, 6)));
    const j = houseFrom(rasiOf(siderealLon(4, t))), s = houseFrom(rasiOf(siderealLon(6, t))), r = houseFrom(rasiOf(siderealLon(7, t)));
    const score = 0.42 * Q[4][j] + 0.36 * Q[6][s] + 0.22 * Q[7][r];
    months.push({ m, j, s, r, score });
  }
  const from = new Date(Date.UTC(year, 0, 1)), to = new Date(Date.UTC(year, 11, 31, 23));
  const events = [];
  for (const id of [4, 6, 7]) for (const e of findIngresses(id, from, to)) events.push({ id, date: e.date, rasi: e.rasi, house: houseFrom(e.rasi), retro: e.retro });
  events.sort((a, b) => a.date - b.date);
  const avg = months.reduce((a, x) => a + x.score, 0) / 12;
  return { months, events, avg };
}
