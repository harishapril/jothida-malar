import { dayPanchang, chandrashtamaPeriods } from '../src/engine/panchang.js';
import { NAK, TITHI, YOGA, KARANA, TAMIL_MONTH, VAARA, RASI } from '../src/data/names.js';
const fmt = (d) => d ? d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', day: '2-digit', month: 'short' }) : '—';
let t = Date.now();
for (const [y, m, d] of [[2026, 11, 13], [2026, 4, 14], [2026, 1, 15], [2025, 10, 20]]) {
  const p = dayPanchang(y, m, d, 13.0827, 80.2707, 'Asia/Kolkata');
  console.log(`\n${y}-${m}-${d} ${VAARA[p.weekday][0]} Chennai | Tamil: ${p.tamil ? TAMIL_MONTH[p.tamil.month][0] + ' ' + p.tamil.day : '?'}`);
  console.log(' sunrise', fmt(p.sunrise), 'sunset', fmt(p.sunset));
  console.log(' tithi', p.tithi.map((x) => (x.raw === 29 ? 'Amavasya' : TITHI[x.raw % 15][0] + (x.raw < 15 ? '(S)' : '(K)')) + ' till ' + fmt(x.until)).join(' | '));
  console.log(' nak', p.nak.map((x) => NAK[x.index][0] + ' till ' + fmt(x.until)).join(' | '));
  console.log(' yoga', p.yoga.map((x) => YOGA[x.index][0] + ' till ' + fmt(x.until)).join(' | '));
  console.log(' karana', p.karana.map((x) => KARANA[x.index][0] + ' till ' + fmt(x.until)).join(' | '));
  console.log(' rahu', fmt(p.rahu.start), '-', fmt(p.rahu.end), '| yama', fmt(p.yama.start), '-', fmt(p.yama.end), '| kuligai', fmt(p.gulika.start), '-', fmt(p.gulika.end));
}
console.log('\nms for 4 days:', Date.now() - t);
const cs = chandrashtamaPeriods(0, new Date(Date.UTC(2026, 10, 1)), new Date(Date.UTC(2027, 1, 1)));
console.log('Chandrashtamam for Mesha rasi (Moon in Vrischika):', cs.map((c) => fmt(c.start) + ' → ' + fmt(c.end)).join(' ; '));
