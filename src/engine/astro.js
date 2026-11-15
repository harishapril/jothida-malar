// Sidereal (Lahiri / Chitrapaksha) astronomy engine: planets, lagna, panchang, navamsa, Vimshottari dasa.
import * as A from 'astronomy-engine';
import {
  NAK_SPAN, PADA_SPAN, RASI_LORD, EXALT, DEBIL_RASI, OWN, MOOLA, relation, COMBUST_ORB,
  DASA_ORDER, DASA_YEARS, YEAR_DAYS,
} from './consts.js';
import { localToUtc, weekdayOf } from './time.js';

const D2R = Math.PI / 180;
const J2000_MS = Date.UTC(2000, 0, 1, 12);
export const norm = (x) => ((x % 360) + 360) % 360;
export const jdOf = (date) => date.getTime() / 86400000 + 2440587.5;
export const dateOfJd = (jd) => new Date((jd - 2440587.5) * 86400000);
export const rasiOf = (lon) => Math.floor(norm(lon) / 30);

const BODIES = [A.Body.Sun, A.Body.Moon, A.Body.Mars, A.Body.Mercury, A.Body.Jupiter, A.Body.Venus, A.Body.Saturn];

/** Mean Lahiri ayanamsa (degrees); fitted to the Swiss Ephemeris Lahiri definition (error < 1e-6 deg, 1750-2300). */
export function ayanamsaMean(T) {
  return 23.857092376 + 1.396887964 * T + 0.000307067 * T * T;
}

/** Nutation in longitude/obliquity (degrees), low-order Meeus series (accuracy ~0.5 arcsec). */
export function nutation(T) {
  const O = (125.04452 - 1934.136261 * T) * D2R;
  const Ls = (280.4665 + 36000.7698 * T) * D2R;
  const Lm = (218.3165 + 481267.8813 * T) * D2R;
  const dpsi = (-17.2 * Math.sin(O) - 1.32 * Math.sin(2 * Ls) - 0.23 * Math.sin(2 * Lm) + 0.21 * Math.sin(2 * O)) / 3600;
  const deps = (9.2 * Math.cos(O) + 0.57 * Math.cos(2 * Ls) + 0.1 * Math.cos(2 * Lm) - 0.09 * Math.cos(2 * O)) / 3600;
  return { dpsi, deps };
}

function trueTropicalLon(id, time) {
  if (id === 0) return A.SunPosition(time).elon;
  const v = A.GeoVector(BODIES[id], time, true);
  return A.Ecliptic(v).elon;
}

/** Sidereal longitude (0-360) of planet id 0..8 at an AstroTime. */
export function siderealLon(id, time) {
  const T = time.ut / 36525;
  if (id >= 7) {
    const O = 125.04452 - 1934.136261 * T + 0.0020708 * T * T + (T * T * T) / 450000;
    const rahu = norm(O - ayanamsaMean(T));
    return id === 7 ? rahu : norm(rahu + 180);
  }
  const { dpsi } = nutation(T);
  return norm(trueTropicalLon(id, time) - dpsi - ayanamsaMean(T));
}

export function siderealLonAt(id, date) {
  return siderealLon(id, A.MakeTime(date));
}

/** Daily motion in degrees/day (negative = retrograde). */
export function speedOf(id, time) {
  if (id >= 7) return -0.0529;
  const h = 0.25;
  const a = siderealLon(id, time.AddDays(-h));
  const b = siderealLon(id, time.AddDays(h));
  return (((b - a + 540) % 360) - 180) / (2 * h);
}

/** Sidereal ascendant (lagna) longitude. lat/lon in degrees (east positive). */
export function ascendant(time, lat, lon) {
  const T = time.ut / 36525;
  const { dpsi, deps } = nutation(T);
  const eps0 = 23.439291111 - 0.0130041667 * T - 1.64e-7 * T * T + 5.04e-7 * T * T * T;
  const eps = (eps0 + deps) * D2R;
  const ramc = norm(A.SiderealTime(time) * 15 + lon) * D2R;
  const phi = lat * D2R;
  const asc = norm(Math.atan2(Math.cos(ramc), -(Math.sin(ramc) * Math.cos(eps) + Math.tan(phi) * Math.sin(eps))) / D2R);
  return norm(asc - dpsi - ayanamsaMean(T));
}

export function navamsaRasi(lon) {
  return Math.floor((norm(lon) * 9) / 30) % 12;
}

export function dignityOf(id, lon) {
  const r = rasiOf(lon);
  const deg = norm(lon) % 30;
  if (id >= 7) {
    if (EXALT[id][0] === r) return 'exalted';
    if (DEBIL_RASI[id] === r) return 'debilitated';
    if (OWN[id].includes(r)) return 'own';
    return 'neutral';
  }
  if (EXALT[id][0] === r) return 'exalted';
  if (DEBIL_RASI[id] === r) return 'debilitated';
  const m = MOOLA[id];
  if (m && m[0] === r && deg >= m[1] && deg < m[2]) return 'moolatrikona';
  if (OWN[id].includes(r)) return 'own';
  const rel = relation(id, RASI_LORD[r]);
  return rel === 'own' ? 'own' : rel;
}

export function nakshatraOf(lon) {
  const l = norm(lon);
  const idx = Math.floor(l / NAK_SPAN);
  const pada = Math.floor((l - idx * NAK_SPAN) / PADA_SPAN) + 1;
  return { idx, pada, frac: (l - idx * NAK_SPAN) / NAK_SPAN };
}

// ---------------------------------------------------------------- Vimshottari
export function buildDasa(moonLon, birthJd) {
  const nk = nakshatraOf(moonLon);
  const firstLordPos = nk.idx % 9;
  const mds = [];
  let start = birthJd - nk.frac * DASA_YEARS[DASA_ORDER[firstLordPos]] * YEAR_DAYS;
  for (let i = 0; i < 9; i++) {
    const lord = DASA_ORDER[(firstLordPos + i) % 9];
    const years = DASA_YEARS[lord];
    const end = start + years * YEAR_DAYS;
    mds.push({ lord, years, start, end, level: 1 });
    start = end;
  }
  return {
    mds,
    balanceYears: (1 - nk.frac) * DASA_YEARS[DASA_ORDER[firstLordPos]],
    firstLord: DASA_ORDER[firstLordPos],
  };
}

/** Split a dasa/bhukti period into its sub-periods (Vimshottari proportions). */
export function subPeriods(period) {
  const startPos = DASA_ORDER.indexOf(period.lord);
  const total = period.end - period.start;
  const out = [];
  let s = period.start;
  for (let i = 0; i < 9; i++) {
    const lord = DASA_ORDER[(startPos + i) % 9];
    const len = (total * DASA_YEARS[lord]) / 120;
    out.push({ lord, start: s, end: s + len, parent: period, level: period.level + 1, years: len / YEAR_DAYS });
    s += len;
  }
  return out;
}

/** Find the md/bhukti/antara active at a given JD. */
export function periodsAt(dasa, jd) {
  const md = dasa.mds.find((m) => jd >= m.start && jd < m.end) || dasa.mds[dasa.mds.length - 1];
  const ad = subPeriods(md).find((p) => jd >= p.start && jd < p.end) || subPeriods(md)[8];
  const pd = subPeriods(ad).find((p) => jd >= p.start && jd < p.end) || subPeriods(ad)[8];
  return { md, ad, pd };
}

// ---------------------------------------------------------------- sunrise / panchang helpers
function sunriseSunset(y, m, d, lat, lon, tz) {
  try {
    const startUtc = localToUtc(y, m, d, 0, 0, tz);
    const obs = new A.Observer(lat, lon, 0);
    const rise = A.SearchRiseSet(A.Body.Sun, obs, +1, startUtc, 1.2);
    const set = A.SearchRiseSet(A.Body.Sun, obs, -1, startUtc, 1.2);
    return { rise: rise ? rise.date : null, set: set ? set.date : null };
  } catch (e) {
    return { rise: null, set: null };
  }
}

function tamilYearIndex(birthYear, birthMonth, sunLon) {
  let y = birthYear;
  if (birthMonth <= 6 && sunLon >= 240) y -= 1; // before Mesha sankranti (~14 April)
  return (((y - 1987) % 60) + 60) % 60;
}

// ---------------------------------------------------------------- main chart
/**
 * input: { name, gender, y, m, d, hh, mm, timeKnown, lat, lon, tz, placeName }
 * hh/mm are local civil time at the birth place; if !timeKnown, 12:00 is used.
 */
export function computeChart(input) {
  const timeKnown = !!input.timeKnown;
  const hh = timeKnown ? input.hh : 12;
  const mm = timeKnown ? input.mm : 0;
  const utc = localToUtc(input.y, input.m, input.d, hh, mm, input.tz);
  const time = A.MakeTime(utc);
  const jd = jdOf(utc);
  const T = time.ut / 36525;

  const rawLon = [];
  const speeds = [];
  for (let id = 0; id < 9; id++) {
    rawLon[id] = siderealLon(id, time);
    speeds[id] = speedOf(id, time);
  }
  const lagnaLon = ascendant(time, input.lat, input.lon);
  const lagnaRasi = timeKnown ? rasiOf(lagnaLon) : rasiOf(rawLon[1]); // Chandra lagna when time unknown
  const sunLon = rawLon[0];

  const planets = [];
  for (let id = 0; id < 9; id++) {
    const lon = rawLon[id];
    const rasi = rasiOf(lon);
    const nk = nakshatraOf(lon);
    const retro = id >= 7 ? true : id === 0 || id === 1 ? false : speeds[id] < 0;
    let combust = false;
    if (COMBUST_ORB[id]) {
      let orb = COMBUST_ORB[id];
      if (retro && id === 3) orb = 12;
      if (retro && id === 5) orb = 8;
      const diff = Math.abs(((lon - sunLon + 540) % 360) - 180);
      combust = diff < orb;
    }
    planets.push({
      id, lon, rasi, deg: lon - rasi * 30, nak: nk.idx, pada: nk.pada, nakFrac: nk.frac,
      house: ((rasi - lagnaRasi + 12) % 12) + 1,
      retro, speed: speeds[id], combust,
      navRasi: navamsaRasi(lon),
      dignity: dignityOf(id, lon),
      vargottama: navamsaRasi(lon) === rasi,
    });
  }

  const moon = planets[1];
  const sunP = planets[0];
  const el = norm(moon.lon - sunP.lon);
  const tithiNo = Math.floor(el / 12) + 1; // 1..30
  const yogaIdx = Math.floor(norm(moon.lon + sunP.lon) / NAK_SPAN);
  const karanaK = Math.floor(el / 6); // 0..59
  let karanaIdx;
  if (karanaK === 0) karanaIdx = 10; // Kimstughna
  else if (karanaK >= 57) karanaIdx = 7 + (karanaK - 57); // Shakuni, Chatushpada, Naga
  else karanaIdx = (karanaK - 1) % 7;
  const { rise, set } = sunriseSunset(input.y, input.m, input.d, input.lat, input.lon, input.tz);
  let wd = weekdayOf(input.y, input.m, input.d);
  let vaaraBeforeSunrise = false;
  if (rise && timeKnown && utc < rise) { wd = (wd + 6) % 7; vaaraBeforeSunrise = true; }

  const panchang = {
    tithiNo, paksha: tithiNo <= 15 ? 0 : 1, tithiInPaksha: ((tithiNo - 1) % 15) + 1,
    yoga: yogaIdx, karana: karanaIdx, vaara: wd, vaaraBeforeSunrise,
    sunrise: rise, sunset: set,
    tamilYear: tamilYearIndex(input.y, input.m, sunLon),
    tamilMonth: sunP.rasi, // Tamil month follows the Sun's sidereal sign (Mesha = Chithirai)
  };

  // birth-time uncertainty details when the time is unknown
  let timeNote = null;
  if (!timeKnown) {
    const t0 = A.MakeTime(localToUtc(input.y, input.m, input.d, 0, 0, input.tz));
    const t1 = A.MakeTime(localToUtc(input.y, input.m, input.d, 23, 59, input.tz));
    const m0 = siderealLon(1, t0), m1 = siderealLon(1, t1);
    timeNote = {
      moonRasiStart: rasiOf(m0), moonRasiEnd: rasiOf(m1),
      nakStart: nakshatraOf(m0).idx, nakEnd: nakshatraOf(m1).idx,
      moonSignChanges: rasiOf(m0) !== rasiOf(m1), nakChanges: nakshatraOf(m0).idx !== nakshatraOf(m1).idx,
    };
  }

  const dasa = buildDasa(moon.lon, jd);
  const lagna = {
    lon: lagnaLon, rasi: rasiOf(lagnaLon), deg: lagnaLon - rasiOf(lagnaLon) * 30,
    nak: nakshatraOf(lagnaLon).idx, pada: nakshatraOf(lagnaLon).pada, navRasi: navamsaRasi(lagnaLon),
    reliable: timeKnown,
  };

  return {
    input: { ...input, hh, mm, timeKnown }, utc, jd, T, ayanamsa: ayanamsaMean(T) + nutation(T).dpsi,
    timeKnown, lagna, lagnaRasi, planets, panchang, dasa, timeNote,
    moonRasi: moon.rasi, moonNak: moon.nak, moonPada: moon.pada,
    // the reference sign used for house calculations
    houseOfRasi: (r) => ((r - lagnaRasi + 12) % 12) + 1,
  };
}

// ---------------------------------------------------------------- transits
/** Find sign ingresses of a planet between two dates. Returns [{id, rasi, date, retro}] */
export function findIngresses(id, fromDate, toDate) {
  const step = id === 7 || id === 8 ? 10 : id === 6 ? 5 : id === 4 ? 3 : 1;
  const out = [];
  let tPrev = A.MakeTime(fromDate);
  let rPrev = rasiOf(siderealLon(id, tPrev));
  const endMs = toDate.getTime();
  for (let ms = fromDate.getTime() + step * 86400000; ms <= endMs + step * 86400000; ms += step * 86400000) {
    const t = A.MakeTime(new Date(ms));
    const r = rasiOf(siderealLon(id, t));
    if (r !== rPrev) {
      let lo = tPrev.ut, hi = t.ut; // bisect in ut days
      for (let k = 0; k < 24; k++) {
        const mid = (lo + hi) / 2;
        const rm = rasiOf(siderealLon(id, A.MakeTime(new Date(J2000_MS + mid * 86400000))));
        if (rm === rPrev) lo = mid; else hi = mid;
      }
      const when = new Date(J2000_MS + hi * 86400000);
      out.push({ id, rasi: r, from: rPrev, date: when, retro: speedOf(id, A.MakeTime(when)) < 0 });
      rPrev = r;
    }
    tPrev = t;
  }
  return out;
}

export { A };
