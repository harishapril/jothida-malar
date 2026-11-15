import { computeChart, findIngresses, siderealLonAt, rasiOf, periodsAt, subPeriods, dateOfJd, jdOf } from '../src/engine/astro.js';
import { localToUtc, tzOffsetMin } from '../src/engine/time.js';
const R = ['Mesha','Rishabha','Mithuna','Kataka','Simha','Kanni','Thula','Vrischika','Dhanus','Makara','Kumbha','Meena'];
const iso = (d) => d.toISOString().slice(0, 16).replace('T', ' ') + 'Z';

console.log('--- Known panchang facts (sidereal Lahiri) ---');
console.log('Sun ingress Mesha (Tamil New Year 2026):', findIngresses(0, new Date(Date.UTC(2026,2,25)), new Date(Date.UTC(2026,3,25))).map(x => R[x.rasi] + ' ' + iso(x.date)));
console.log('Saturn ingresses 2024-2028:', findIngresses(6, new Date(Date.UTC(2024,0,1)), new Date(Date.UTC(2028,11,31))).map(x => R[x.rasi] + ' ' + iso(x.date) + (x.retro?' R':'')));
console.log('Jupiter ingresses 2024-2028:', findIngresses(4, new Date(Date.UTC(2024,0,1)), new Date(Date.UTC(2028,11,31))).map(x => R[x.rasi] + ' ' + iso(x.date) + (x.retro?' R':'')));
console.log('Rahu ingresses 2024-2027:', findIngresses(7, new Date(Date.UTC(2024,0,1)), new Date(Date.UTC(2027,11,31))).map(x => R[x.rasi] + ' ' + iso(x.date)));

console.log('\n--- Time zone: Chennai 1985-06-15 10:30 vs 1944-03-01 10:30 (wartime +6:30) ---');
console.log(iso(localToUtc(1985,6,15,10,30,'Asia/Kolkata')), '|', iso(localToUtc(1944,3,1,10,30,'Asia/Kolkata')), '| 1900:', iso(localToUtc(1900,1,1,12,0,'Asia/Kolkata')));

console.log('\n--- Sample chart: 15 Aug 1947 00:00 IST New Delhi (India independence chart; widely published: Lagna Rishabha, Moon Kataka) ---');
const c = computeChart({ name:'India', y:1947, m:8, d:15, hh:0, mm:0, timeKnown:true, lat:28.6139, lon:77.2090, tz:'Asia/Kolkata' });
console.log('Lagna', R[c.lagna.rasi], c.lagna.deg.toFixed(2), '| planets:', c.planets.map(p => ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'][p.id] + ' ' + R[p.rasi] + ' ' + p.deg.toFixed(1) + (p.retro?'R':'') + ' h' + p.house).join(', '));
console.log('Panchang:', JSON.stringify({ ...c.panchang, sunrise: c.panchang.sunrise && iso(c.panchang.sunrise), sunset: c.panchang.sunset && iso(c.panchang.sunset) }));
console.log('Dasa:', c.dasa.mds.slice(0,4).map(m => ['Su','Mo','Ma','Me','Ju','Ve','Sa','Ra','Ke'][m.lord] + ' ' + iso(dateOfJd(m.start)).slice(0,10) + '→' + iso(dateOfJd(m.end)).slice(0,10)).join(' | '), 'balance yrs', c.dasa.balanceYears.toFixed(2));

console.log('\n--- Today 2026-11-03 ---');
const now = new Date(Date.UTC(2026,10,3,6,0));
console.log(['Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu'].map((n,i) => n + ' ' + R[rasiOf(siderealLonAt(i, now))]).join(', '));
