// Daily panchangam for any date and place, and Chandrashtama periods.
import { A, siderealLon, rasiOf, norm, findIngresses } from './astro.js';
import { NAK_SPAN } from './consts.js';
import { localToUtc, weekdayOf } from './time.js';

const HOUR = 3600000;
const tOf = (ms) => A.MakeTime(new Date(ms));
const moonSun = (ms) => { const t = tOf(ms); return [siderealLon(1, t), siderealLon(0, t)]; };

// index functions: value that changes when the panchang element changes
const idx = {
  tithi: (ms) => { const [m, s] = moonSun(ms); return Math.floor(norm(m - s) / 12); },           // 0..29
  nak: (ms) => Math.floor(siderealLon(1, tOf(ms)) / NAK_SPAN),                                  // 0..26
  yoga: (ms) => { const [m, s] = moonSun(ms); return Math.floor(norm(m + s) / NAK_SPAN); },        // 0..26
  karana: (ms) => { const [m, s] = moonSun(ms); return Math.floor(norm(m - s) / 6); },           // 0..59
  moonRasi: (ms) => rasiOf(siderealLon(1, tOf(ms))),
};

/** Time (ms) when idx[kind] next changes after `fromMs` (searches up to `maxH` hours). */
export function nextChange(kind, fromMs, maxH = 34, stepH = 1) {
  const f = idx[kind];
  const v0 = f(fromMs);
  let lo = fromMs;
  for (let h = stepH; h <= maxH; h += stepH) {
    const ms = fromMs + h * HOUR;
    if (f(ms) !== v0) {
      let hi = ms;
      for (let k = 0; k < 20; k++) { const mid = (lo + hi) / 2; if (f(mid) === v0) lo = mid; else hi = mid; }
      return hi;
    }
    lo = ms;
  }
  return null;
}

export function karanaIndex(k) {
  if (k === 0) return 10;              // Kimstughna
  if (k >= 57) return 7 + (k - 57);    // Shakuni, Chatushpada, Naga
  return (k - 1) % 7;                  // Bava .. Vishti
}

export function riseSet(y, m, d, lat, lon, tz) {
  const startUtc = localToUtc(y, m, d, 0, 0, tz);
  const obs = new A.Observer(lat, lon, 0);
  const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, startUtc, 1.2);
  const set = A.SearchRiseSet(A.Body.Sun, obs, -1, startUtc, 1.2);
  const nextRise = A.SearchRiseSet(A.Body.Sun, obs, +1, new Date(startUtc.getTime() + 26 * HOUR), 1.2);
  return { rise: rise && rise.date, set: set && set.date, nextRise: nextRise && nextRise.date };
}

// 1-based eighth of the daytime (sunrise..sunset) for each weekday (0 = Sunday)
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

/** Tamil date: month = Sun's sidereal sign; day 1 = the day of sankranti if it falls before sunset, else the next day. */
export function tamilDate(y, m, d, lat, lon, tz) {
  const noon = localToUtc(y, m, d, 12, 0, tz).getTime();
  const ing = findIngresses(0, new Date(noon - 35 * 24 * HOUR), new Date(noon + 24 * HOUR));
  const day = (ms) => { // local civil date of an instant, as a UTC-midnight day number
    const f = new Intl.DateTimeFormat('en-CA', { timeZone: typeof tz === 'string' ? tz : 'UTC', year: 'numeric', month: '2-digit', day: '2-digit' });
    const [yy, mm, dd] = f.format(new Date(ms)).split('-').map(Number);
    return Date.UTC(yy, mm - 1, dd) / 864e5;
  };
  const today = Date.UTC(y, m - 1, d) / 864e5;
  let best = null;
  for (const e of ing) {
    const dd = day(e.date.getTime());
    const [yy, mm, d2] = new Date(dd * 864e5).toISOString().slice(0, 10).split('-').map(Number);
    const { set } = riseSet(yy, mm, d2, lat, lon, tz);
    const first = set && e.date < set ? dd : dd + 1;
    if (first <= today) best = { month: e.rasi, first };
  }
  if (!best) return null;
  return { month: best.month, day: today - best.first + 1 };
}

/**
 * Panchangam for a civil date at a place. All times are Date objects (UTC instants).
 */
export function dayPanchang(y, m, d, lat, lon, tz) {
  const { rise, set, nextRise } = riseSet(y, m, d, lat, lon, tz);
  const base = (rise || localToUtc(y, m, d, 6, 0, tz)).getTime();
  const wd = weekdayOf(y, m, d);
  const list = (kind, conv) => {
    // elements in force from sunrise until next sunrise
    const out = [];
    let t = base;
    const end = (nextRise ? nextRise.getTime() : base + 24 * HOUR);
    for (let i = 0; i < 4 && t < end; i++) {
      const v = idx[kind](t + 1000);
      const ch = nextChange(kind, t + 1000, 40, kind === 'karana' ? 0.5 : 1);
      out.push({ index: conv ? conv(v) : v, raw: v, until: ch ? new Date(ch) : null });
      if (!ch) break;
      t = ch;
    }
    return out;
  };
  const dayLen = set && rise ? (set - rise) : 12 * HOUR;
  const part = (n) => ({ start: new Date(base + (n - 1) * dayLen / 8), end: new Date(base + n * dayLen / 8) });
  const abhijitMid = base + dayLen / 2;
  const [mLon, sLon] = moonSun(base);
  return {
    date: { y, m, d }, weekday: wd, sunrise: rise, sunset: set,
    tithi: list('tithi'), nak: list('nak'), yoga: list('yoga'), karana: list('karana', karanaIndex),
    moonRasi: list('moonRasi'), sunRasi: rasiOf(sLon), moonLon: mLon,
    rahu: part(RAHU[wd]), yama: part(YAMA[wd]), gulika: part(GULIKA[wd]),
    abhijit: { start: new Date(abhijitMid - dayLen / 30), end: new Date(abhijitMid + dayLen / 30) },
    tamil: tamilDate(y, m, d, lat, lon, tz),
  };
}

/** Chandrashtama periods (Moon transiting the 8th sign from natal Moon rasi) between two dates. */
export function chandrashtamaPeriods(natalMoonRasi, from, to) {
  const target = (natalMoonRasi + 7) % 12;
  const ing = findIngresses(1, new Date(from.getTime() - 3 * 24 * HOUR), to);
  const out = [];
  for (let i = 0; i < ing.length; i++) {
    if (ing[i].rasi !== target) continue;
    const start = ing[i].date, end = ing[i + 1] ? ing[i + 1].date : null;
    if (end && end < from) continue;
    out.push({ start, end });
  }
  return out;
}
