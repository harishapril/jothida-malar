// Time-zone helpers built on Intl (uses the IANA database bundled with the phone's WebView),
// so historical offsets (Madras time, IST, wartime +6:30, etc.) are handled correctly.

const fmtCache = new Map();
function getFmt(tz) {
  let f = fmtCache.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric', second: 'numeric',
    });
    fmtCache.set(tz, f);
  }
  return f;
}

function utcMs(y, mo, d, h, mi, s) {
  const dt = new Date(0);
  dt.setUTCFullYear(y, mo - 1, d);
  dt.setUTCHours(h, mi, s, 0);
  return dt.getTime();
}

/** Offset (minutes, east positive) of IANA zone `tz` at the UTC instant `ms`. */
export function tzOffsetMin(tz, ms) {
  if (typeof tz === 'number') return tz;
  const parts = getFmt(tz).formatToParts(new Date(ms));
  const g = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
  const wall = utcMs(g('year'), g('month'), g('day'), g('hour'), g('minute'), g('second'));
  return (wall - Math.floor(ms / 1000) * 1000) / 60000;
}

/** Convert local civil time in `tz` (IANA name or fixed minutes offset) to a UTC Date. */
export function localToUtc(y, mo, d, h, mi, tz) {
  const wall = utcMs(y, mo, d, h, mi, 0);
  if (typeof tz === 'number') return new Date(wall - tz * 60000);
  let off = tzOffsetMin(tz, wall);
  let t = wall - off * 60000;
  const off2 = tzOffsetMin(tz, t);
  if (off2 !== off) { off = off2; t = wall - off * 60000; }
  return new Date(t);
}

export function isValidTz(tz) {
  if (typeof tz === 'number') return true;
  try { getFmt(tz).format(new Date()); return true; } catch (e) { return false; }
}

export function daysInMonth(y, m) {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

export function weekdayOf(y, m, d) {
  const dt = new Date(0);
  dt.setUTCFullYear(y, m - 1, d);
  return dt.getUTCDay();
}

export const pad2 = (n) => String(n).padStart(2, '0');

/** Format a Date as dd-mm-yyyy in UTC-calendar terms (used for dasa dates). */
export function fmtDate(dt) {
  return `${pad2(dt.getUTCDate())}-${pad2(dt.getUTCMonth() + 1)}-${dt.getUTCFullYear()}`;
}
export function fmtMonthYear(dt, monthNames) {
  return `${monthNames[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
}
