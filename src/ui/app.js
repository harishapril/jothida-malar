// Jothida Malar — application shell (vanilla JS, offline-first).
import { S } from './i18n.js';
import { computeChart } from '../engine/astro.js';
import { analyze } from '../engine/predict.js';
import { computePorutham, PORUTHAM_NAMES, PORUTHAM_MEANING } from '../engine/porutham.js';
import { papasamyam, PAPA_REFS } from '../engine/papasamyam.js';
import { dayPanchang } from '../engine/panchang.js';
import { PLACES, searchPlaces, placeLabel } from '../data/places.js';
import { RASI, NAK, MONTHS_FULL, PLANET, TITHI, AMAVASYA, PAKSHA, YOGA, KARANA, VAARA, TAMIL_MONTH, TAMIL_YEAR } from '../data/names.js';
import { isValidTz, daysInMonth } from '../engine/time.js';
import {
  esc, summaryHTML, chartsHTML, dasaHTML, predHTML, yogasHTML, nowHTML, lifeHTML, remedyHTML, disclaimerHTML, dobStr, timeStr,
} from './views.js';
import { reportHTMLDocument, reportBody, htmlToPDF, wrapDocument } from './report.js';
import { fmtD } from '../engine/predict.js';
import {
  kattam, wheel, rasiKattam, RASI_POS, rasiPalanHTML, chandraByRasiHTML, peyarchiByRasiHTML, navagrahaKattam, navagrahaHTML,
  starsListHTML, starHTML, numerology, numerologyHTML, houseDetailHTML,
} from './features.js';
import {
  starOptions, babyLettersHTML, NAME_LETTERS, findStarHTML, yearlyHTML, calendarGridHTML, calendarListHTML, calendarDayHTML, muhurthamHTML, MUHURTHA_TYPES,
} from './features2.js';
import { PALM, palmSVG, palmReadingHTML, namePalan, namePalanHTML, loadPhoto, enhancePalm, palmReportBody } from './features3.js';
import { monthDays, muhurthamDays, FEST } from '../engine/calendar.js';
const FEST_NAME = (f, ul) => FEST[f].name[ul];
import { PALM_ONLINE_URL, PALM_APP_TOKEN } from '../config.js';
import { LIFE_VIEWS, LIFE_TITLE } from './features4.js';
import { icon } from './icons.js';
import { tamilYearName } from './features2.js';
import { siderealLon, A as ASTRO } from '../engine/astro.js';
import { localToUtc } from '../engine/time.js';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const VERSION = '1.6.0';
const LOGO = (size) => `<svg viewBox="0 0 512 512" width="${size}" height="${size}" aria-hidden="true" class="logo-svg"><rect width="512" height="512" rx="112" fill="#7C1D1D"/><g stroke="#E0A526" stroke-width="14" fill="none"><rect x="88" y="88" width="336" height="336"/><line x1="88" y1="172" x2="424" y2="172"/><line x1="88" y1="340" x2="424" y2="340"/><line x1="172" y1="88" x2="172" y2="424"/><line x1="340" y1="88" x2="340" y2="424"/><line x1="256" y1="88" x2="256" y2="172"/><line x1="256" y1="340" x2="256" y2="424"/><line x1="88" y1="256" x2="172" y2="256"/><line x1="340" y1="256" x2="424" y2="256"/><line x1="176" y1="122" x2="206" y2="92" stroke-width="9"/></g><rect x="179" y="179" width="154" height="154" fill="#5A1212"/><circle cx="256" cy="256" r="38" fill="#F6D77A"/></svg>`;

const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];

// ---------------------------------------------------------------- storage (localStorage with in-memory fallback)
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return mem[k] ?? d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* memory only */ } },
};
let settings = store.get('jt.settings', { ul: 1, pl: 1, setup: false });
let profiles = store.get('jt.profiles', []);
const saveSettings = () => store.set('jt.settings', settings);
const saveProfiles = () => store.set('jt.profiles', profiles);
const T = (k) => S[k][settings.ul];

const app = document.getElementById('app');
const cache = new Map(); // profile id -> {chart, an}

function getAnalysis(p) {
  if (!cache.has(p.id)) {
    const chart = computeChart({ ...p, placeName: settings.ul ? (p.placeTa || p.placeName) : p.placeName });
    cache.set(p.id, { chart, an: analyze(chart) });
  }
  return cache.get(p.id);
}

// ---------------------------------------------------------------- router
const routes = {
  setup: viewSetup, home: viewHome, form: viewForm, chart: viewChart, porutham: viewPorutham, settings: viewSettings, panchang: viewPanchang,
  saved: viewSaved, about: viewAbout, rasipalan: () => viewRasiFeature('rasipalan'), chandra: () => viewRasiFeature('chandra'),
  peyarchi: () => viewRasiFeature('peyarchi'), graha: viewGraha, stars: viewStars, num: viewNum,
  life: viewLife, cal: viewCal, muhurtham: viewMuhurtham, baby: viewBaby, findstar: viewFindStar, yearly: () => viewRasiFeature('yearly'), palm: viewPalm,
};
function go(hash) { if (location.hash !== hash) location.hash = hash; else render(); }
function render() {
  document.documentElement.lang = settings.ul ? 'ta' : 'en';
  document.body.classList.toggle('ta', settings.ul === 1);
  if (!settings.setup) return viewSetup();
  const [name, arg] = location.hash.replace(/^#\/?/, '').split('/');
  (routes[name] || viewHome)(arg);
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', render);
// In-app links (#/...) are routed in code, so they also work inside previews and web views
// that block or rewrite ordinary link navigation.
document.addEventListener('click', (e) => {
  if (e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const a = e.target.closest && e.target.closest('a[href^="#/"]');
  if (!a) return;
  e.preventDefault();
  go(a.getAttribute('href'));
});

const NAV = [['home', '#/home', 'home', ['Home', 'முகப்பு']], ['saved', '#/saved', 'scroll', ['Horoscopes', 'ஜாதகங்கள்']], ['cal', '#/cal', 'calendar', ['Calendar', 'நாட்காட்டி']], ['settings', '#/settings', 'gear', ['Settings', 'அமைப்புகள்']]];
function shell(title, body, { back = true, actions = '', nav = null } = {}) {
  const route = location.hash.replace(/^#\/?/, '').split('/')[0] || 'home';
  const navKey = nav || (NAV.some((n) => n[0] === route) ? route : null);
  document.body.classList.toggle('has-nav', !!navKey);
  app.innerHTML = `<header class="top">
      ${back && !navKey ? `<button class="icon" data-back aria-label="${T('back')}">‹</button>` : `<span class="logo">${LOGO(34)}</span>`}
      <h1>${title}</h1><div class="acts">${actions}</div></header>
    <main>${body}</main>
    ${navKey ? `<nav class="bnav" aria-label="${settings.ul ? 'முதன்மை' : 'Main'}">${NAV.map(([k, h, ic, lb]) => `<a href="${h}" class="${k === navKey ? 'on' : ''}"${k === navKey ? ' aria-current="page"' : ''}>${icon(ic, 22)}<span>${lb[settings.ul]}</span></a>`).join('')}</nav>` : ''}`;
  const b = $('[data-back]', app);
  if (b) b.onclick = () => (history.length > 1 ? history.back() : go('#/home'));
}

function langPicker(name, value) {
  return `<div class="seg big" data-name="${name}">
    <button type="button" data-v="1" class="${value === 1 ? 'on' : ''}">தமிழ்</button>
    <button type="button" data-v="0" class="${value === 0 ? 'on' : ''}">English</button></div>`;
}
function wireSeg(root, onChange) {
  $$('.seg[data-name]', root).forEach((seg) => {
    $$('button', seg).forEach((b) => b.addEventListener('click', () => {
      $$('button', seg).forEach((x) => x.classList.remove('on'));
      b.classList.add('on');
      onChange && onChange(seg.dataset.name, b.dataset.v);
    }));
  });
}
const segVal = (root, name) => { const b = $(`.seg[data-name="${name}"] button.on`, root); return b ? b.dataset.v : null; };

// ---------------------------------------------------------------- setup (first run)
function viewSetup() {
  app.innerHTML = `<div class="setup">
    <div class="hero"><div class="hero-logo">${LOGO(112)}</div><h1>ஜோதிட மலர்</h1><p>Jothida Malar</p></div>
    <section class="card"><h3>மொழியைத் தேர்ந்தெடுக்கவும் / Choose languages</h3>
      <label>செயலி மொழி / App language</label>${langPicker('ul', settings.ul)}
      <label>பலன் மொழி / Prediction language</label>${langPicker('pl', settings.pl)}
      <p class="muted small">பலன் மொழியை ஒவ்வொரு ஜாதகத்துக்கும் மாற்றலாம். / You can change the prediction language for each person.</p>
      <button class="btn primary wide" id="go">தொடரவும் / Continue</button></section></div>`;
  wireSeg(app);
  $('#go').onclick = () => {
    settings = { ...settings, ul: +segVal(app, 'ul'), pl: +segVal(app, 'pl'), setup: true };
    saveSettings();
    go('#/home');
  };
}

// ---------------------------------------------------------------- home
function firstGrapheme(str) {
  const t = String(str || '').trim();
  try { if (window.Intl && Intl.Segmenter) return [...new Intl.Segmenter('ta', { granularity: 'grapheme' }).segment(t)][0].segment; } catch (e) { /* fall back */ }
  const m = t.match(/^[\u0B80-\u0BFF][\u0BBE-\u0BCD\u0BD7]*|^./u);
  return m ? m[0] : '?';
}
function viewHome() {
  const ul = settings.ul;
  const L = (en, ta) => (ul ? ta : en);
  const place = settings.pPlace || DEFAULT_PPLACE;
  let sheet = '';
  let t0 = null;
  try {
    t0 = ymdIn(place.tz);
    const pp = dayPanchang(t0.y, t0.m, t0.d, place.lat, place.lon, place.tz);
    const hm = (dt) => dt.toLocaleTimeString(ul ? 'ta-IN' : 'en-IN', { timeZone: place.tz, hour: 'numeric', minute: '2-digit' });
    const tt = pp.tithi[0];
    const tithi = tt.raw === 29 ? AMAVASYA[ul] : TITHI[tt.raw % 15][ul];
    const paksha = tt.raw === 29 ? '' : PAKSHA[tt.raw < 15 ? 0 : 1][ul].split(' (')[0];
    sheet = `<a class="sheet" href="#/panchang" aria-label="${L('Open today\'s panchangam', 'இன்றைய பஞ்சாங்கம் திறக்க')}">
      <div class="sheet-bind" aria-hidden="true"><i></i><i></i></div>
      <div class="sheet-top">
        <div class="sheet-date"><span class="sheet-num">${t0.d}</span><span class="sheet-mon">${MONTHS_FULL[t0.m - 1][ul]} ${t0.y}</span></div>
        <div class="sheet-ta">${pp.tamil ? `<span class="sheet-tm">${TAMIL_MONTH[pp.tamil.month][ul]} ${pp.tamil.day}</span><span class="sheet-ty">${tamilYearName(t0.y, t0.m, pp.tamil, ul)} ${ul ? 'வருடம்' : 'year'}</span>` : ''}<span class="sheet-wd">${VAARA[pp.weekday][ul]}</span></div>
      </div>
      <div class="sheet-fest" id="hfest"></div>
      <dl class="sheet-facts">
        <div><dt>${L('Star', 'நட்சத்திரம்')}</dt><dd>${NAK[pp.nak[0].raw][ul]}${pp.nak[0].until ? `<small>${L('till', '')} ${hm(pp.nak[0].until)}${L('', ' வரை')}</small>` : ''}</dd></div>
        <div><dt>${L('Tithi', 'திதி')}</dt><dd>${tithi}${paksha ? `<small>${paksha}</small>` : ''}</dd></div>
        <div class="bad"><dt>${T('rahuNow')}</dt><dd>${hm(pp.rahu.start)} – ${hm(pp.rahu.end)}</dd></div>
        <div class="bad"><dt>${L('Yamagandam', 'எமகண்டம்')}</dt><dd>${hm(pp.yama.start)} – ${hm(pp.yama.end)}</dd></div>
      </dl>
      <span class="sheet-place">${esc(ul ? (place.ta || place.en) : place.en).split(',')[0]}</span>
    </a>`;
  } catch (e) { /* no sheet */ }
  const tile = (href, ic, label, extra = '') => `<a class="tile" href="${href}"><span class="medal">${icon(ic)}</span><span class="tl">${label}</span>${extra}</a>`;
  const wide = (href, ic, label, desc) => `<a class="wtile" href="${href}"><span class="medal">${icon(ic, 26)}</span><span><b>${label}</b><small>${desc}</small></span></a>`;
  const people = profiles.slice(0, 3).map((p) => {
    let r = ''; try { r = RASI[getAnalysis(p).chart.moonRasi][ul].split(' (')[0]; } catch (e) { /* skip */ }
    return `<a class="person" href="#/chart/${p.id}"><span class="pi">${esc(firstGrapheme(p.name))}</span><span><b>${esc(p.name)}</b><small>${r}</small></span></a>`;
  }).join('');
  shell(T('appName'), `${sheet}
    <section class="grp"><h2>${L('Horoscope', 'ஜாதகம்')}</h2>
      ${people ? `<div class="people">${people}</div>` : ''}
      <div class="tiles">${tile('#/form', 'plus', L('New jathagam', 'புதிய ஜாதகம்'))}${tile('#/saved', 'scroll', L('Saved', 'சேமித்தவை'), profiles.length ? `<span class="cnt">${profiles.length}</span>` : '')}${tile('#/porutham', 'rings', L('Porutham', 'பொருத்தம்'))}${tile('#/findstar', 'search', L('Find your star', 'நட்சத்திரம் அறிய'))}</div></section>
    <section class="grp"><h2>${L('Life readings', 'வாழ்க்கை பலன்கள்')}</h2>
      <div class="wtiles">
        ${wide('#/life/marriage', 'ring', L('Marriage', 'திருமணம்'), L('Partner, timing, doshas', 'துணை, காலம், தோஷம்'))}
        ${wide('#/life/love', 'heart', L('Love & proposals', 'காதல் & வரன்'), L('Love marriage, good months', 'காதல் திருமணம், நல்ல மாதங்கள்'))}
        ${wide('#/life/family', 'family', L('Family bond', 'குடும்ப பந்தம்'), L('Parents, siblings, children', 'பெற்றோர், சகோதரர், குழந்தைகள்'))}
        ${wide('#/life/career', 'briefcase', L('Career', 'தொழில்'), L('Job or business, money', 'வேலையா தொழிலா, பணம்'))}
      </div></section>
    <section class="grp"><h2>${L('Days & timing', 'நாள் & காலம்')}</h2>
      <div class="tiles">${tile('#/panchang', 'almanac', L('Panchangam', 'பஞ்சாங்கம்'))}${tile('#/cal', 'calendar', L('Calendar', 'நாட்காட்டி'))}${tile('#/rasipalan', 'moon', L('Rasi palan', 'ராசி பலன்'))}${tile('#/yearly', 'year', L('Yearly palan', 'ஆண்டு பலன்'))}${tile('#/peyarchi', 'saturn', L('Peyarchi', 'பெயர்ச்சி'))}${tile('#/chandra', 'shadowmoon', L('Chandrash&shy;tamam', 'சந்திர அஷ்டமம்'))}${tile('#/muhurtham', 'lamp', L('Muhurtham', 'முகூர்த்தம்'))}</div></section>
    <section class="grp"><h2>${L('More', 'மேலும்')}</h2>
      <div class="tiles">${tile('#/baby', 'baby', L('Baby names', 'குழந்தை பெயர்'))}${tile('#/num', 'name', L('Name palan', 'பெயர் பலன்'))}${tile('#/palm', 'hand', L('Palmistry', 'கைரேகை'))}${tile('#/stars', 'stars', L('27 stars', '27 நட்சத்திரம்'))}${tile('#/graha', 'sun', L('Navagraham', 'நவக்கிரகம்'))}</div></section>`, { back: false, nav: 'home' });
  // today's festivals (calendar engine, cached per month) — filled after the screen is shown
  if (t0) setTimeout(() => {
    const el = $('#hfest'); if (!el) return;
    try {
      const d = monthDays(t0.y, t0.m, place).find((x) => x.d === t0.d);
      if (d && d.fest.length) { el.innerHTML = d.fest.slice(0, 2).map((f) => FEST_NAME(f, ul)).join('<br>'); el.classList.add('on'); }
    } catch (e) { /* skip */ }
  }, 30);
}

function viewSaved() {
  const list = profiles.length ? profiles.map((p) => {
    let info = '';
    try { const { chart } = getAnalysis(p); info = `${RASI[chart.moonRasi][settings.ul].split(' ')[0]} · ${NAK[chart.moonNak][settings.ul]}`; } catch (e) { info = ''; }
    return `<li><a href="#/chart/${p.id}"><b>${esc(p.name)}</b><span class="muted">${String(p.d).padStart(2, '0')}-${String(p.m).padStart(2, '0')}-${p.y} · ${esc(settings.ul ? (p.placeTa || p.placeName) : p.placeName)}</span><span class="small">${info}</span></a></li>`;
  }).join('') : `<p class="muted center">${T('noSaved')}</p>`;
  shell(T('saved'), `
    <div class="home-actions"><a class="btn primary wide2" href="#/form">＋ ${T('newChart')}</a></div>
    <section class="card"><ul class="profiles">${list}</ul></section>`);
}

function viewAbout() {
  const ul = settings.ul;
  shell(ul ? 'உதவி' : 'Help', `
    <section class="card center"><div class="hero-logo">${LOGO(80)}</div><h3>${T('appName')}</h3><p>${T('tagline')}</p>
      <p class="muted small">${T('version')} ${VERSION} · Lahiri · Vimshottari · GPL-3.0</p></section>
    <section class="card"><h3>${ul ? 'எப்படிப் பயன்படுத்துவது' : 'How to use'}</h3><ul class="plist">
      <li>${ul ? 'முகப்புச் சக்கரத்தில் விரலை நகர்த்தினால் ஒவ்வொரு வசதியும் பெரிதாகத் தெரியும்; விரலை எடுத்தால் அது திறக்கும்.' : 'Slide your finger round the home wheel — each feature grows as you pass it; lift your finger to open it.'}</li>
      <li>${ul ? 'புதிய ஜாதகம்: பெயர், பிறந்த தேதி, ஊர், நேரம் (தெரிந்தால்) கொடுக்கவும். "கட்டங்கள்" பகுதியில் ராசி கட்டத்தின் எந்தக் கட்டத்தைத் தொட்டாலும் அந்த பாவத்தின் பலன் தெரியும்.' : 'New Jathagam: enter name, date, place and time of birth (if known). In the Charts tab, tap any box of the rasi chart to read that house.'}</li>
      <li>${ul ? 'ராசி பலன், ஆண்டு பலன், பெயர்ச்சி, சந்திராஷ்டமம்: உங்கள் ராசியை ஒருமுறை தொட்டால் போதும் — எல்லா இடங்களிலும் அது நினைவில் இருக்கும்.' : 'Rasi Palan, Yearly Palan, Peyarchi and Chandrashtamam: tap your rasi once — the app remembers it everywhere.'}</li>
      <li>${ul ? 'நாட்காட்டி: விழாக்கள், விரத நாட்கள், உங்கள் நட்சத்திரத்துக்கான தாரா பலம். நட்சத்திரம் அறிய: பிறந்த தேதியிலிருந்து நட்சத்திரம்.' : 'Calendar: festivals, vratham days and tarabalam for your star. Find Star: your star from the date of birth.'}</li>
      <li>${ul ? 'கைரேகை: உள்ளங்கைப் புகைப்படத்துடன் ஆஃப்லைன் வழிகாட்டல், அல்லது (அமைக்கப்பட்டிருந்தால்) ஆன்லைன் AI முறை.' : 'Palmistry: offline guided reading with your palm photo, or the online AI reading (when set up).'}</li>
      <li>${ul ? 'மேல் வலது ⚙ குறி: மொழி அமைப்புகள், இந்த உதவிப் பக்கம்.' : 'The ⚙ at the top right: language settings and this help page.'}</li>
      <li>${ul ? 'ஜாதகங்கள் உங்கள் சாதனத்திலேயே இருக்கும்; பெரும்பாலான வசதிகள் இணையம் இல்லாமல் செயல்படும்.' : 'Horoscopes stay on your device; almost everything works without internet.'}</li>
    </ul></section>
    ${disclaimerHTML(ul)}`);
}

// ---- features that start from a rasi kattam
const FEAT = {
  rasipalan: { title: 'rasiPalanTile', html: (r, ul, pl) => rasiPalanHTML(r, ul, pl) },
  chandra: { title: 'chandraTile', html: (r, ul) => chandraByRasiHTML(r, ul) },
  peyarchi: { title: 'peyarchiTile', html: (r, ul, pl) => peyarchiByRasiHTML(r, ul, pl) },
  yearly: { title: 'yearlyTile', years: true, html: (r, ul, pl, yr) => yearlyHTML(r, yr, ul, pl) },
};
function viewRasiFeature(key) {
  const ul = settings.ul, pl = settings.pl;
  const f = FEAT[key];
  let sel = Number.isInteger(settings.myRasi) ? settings.myRasi : null;
  const y0 = new Date().getFullYear();
  let yr = y0;
  shell(T(f.title), `${f.years ? `<div class="seg sm yrs" data-name="yr"><button type="button" data-v="${y0}" class="on">${y0}</button><button type="button" data-v="${y0 + 1}">${y0 + 1}</button></div>` : ''}<div id="kat"></div><div id="fout"></div>`);
  if (f.years) wireSeg(app, (_, v) => { yr = +v; draw(false); });
  const draw = (scroll) => {
    const centre = `<div class="k-title">${T(f.title)}</div><div class="k-small">${sel === null ? T('tapRasi') : RASI[sel][ul].split(' (')[0]}</div>`;
    $('#kat').innerHTML = rasiKattam(sel, ul, centre);
    $$('#kat [data-k]').forEach((b) => { b.onclick = () => { sel = +b.dataset.k.slice(1); settings.myRasi = sel; saveSettings(); draw(true); }; });
    const out = $('#fout');
    if (sel === null) { out.innerHTML = `<p class="hint">${T('tapRasi')}</p>`; return; }
    out.innerHTML = '<div class="spinner"></div>';
    setTimeout(() => {
      if (!out.isConnected) return;
      try { out.innerHTML = f.html(sel, ul, pl, yr); } catch (e) { out.innerHTML = `<div class="card err">⚠ ${esc(e.message)}</div>`; }
      if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 10);
  };
  draw(false);
}

function viewGraha() {
  const ul = settings.ul, pl = settings.pl;
  let sel = null;
  shell(T('navagrahaTile'), `<div id="kat"></div><div id="fout"></div>`);
  const draw = (scroll) => {
    $('#kat').innerHTML = navagrahaKattam(sel, ul);
    $$('#kat [data-k]').forEach((b) => { if (b.dataset.k === 'x') return; b.onclick = () => { sel = +b.dataset.k.slice(1); draw(true); }; });
    const out = $('#fout');
    out.innerHTML = sel === null ? `<p class="hint">${T('tapPlanet')}</p>` : navagrahaHTML(sel, ul, pl);
    if (scroll) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  draw(false);
}

function viewStars() {
  const ul = settings.ul, pl = settings.pl;
  let sel = null;
  shell(T('starsTile'), `<div id="fout"></div><div id="kat"></div>`);
  const draw = (scroll) => {
    $('#kat').innerHTML = starsListHTML(sel, ul);
    $$('#kat [data-k]').forEach((b) => { b.onclick = () => { sel = +b.dataset.k.slice(1); draw(true); }; });
    const out = $('#fout');
    out.innerHTML = sel === null ? `<p class="hint">${T('tapStar')}</p>` : starHTML(sel, ul, pl);
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  draw(false);
}

function viewNum() {
  const ul = settings.ul, pl = settings.pl;
  const last = settings.num || {};
  shell(T('namePalanTile'), `<section class="card numform"><p class="muted small">${ul ? 'பெயரைத் தமிழிலோ ஆங்கிலத்திலோ எழுதலாம். பிறந்த தேதி கொடுத்தால் பெயர் பொருத்தமும் தெரியும்.' : 'Type the name in English or Tamil. Add the date of birth to check whether the name suits the person.'}</p>
      <label for="nname">${T('name')}</label><input id="nname" value="${esc(last.name || '')}" autocomplete="off">
      <label>${T('dob')}</label>
      <div class="row3"><input id="nd" type="number" inputmode="numeric" min="1" max="31" placeholder="${ul ? 'நாள்' : 'Day'}" value="${last.d || ''}">
        <input id="nm" type="number" inputmode="numeric" min="1" max="12" placeholder="${ul ? 'மாதம்' : 'Month'}" value="${last.m || ''}">
        <input id="ny" type="number" inputmode="numeric" min="1900" max="2100" placeholder="${ul ? 'வருடம்' : 'Year'}" value="${last.y || ''}"></div>
      <p class="err small" id="nerr" hidden></p>
      <button class="btn primary wide" id="ngo">${T('numCalc')}</button></section><div id="fout"></div>`);
  const run = (scroll) => {
    const name = $('#nname').value.trim(), d = +$('#nd').value, m = +$('#nm').value, y = +$('#ny').value;
    const err = $('#nerr');
    if (!(y >= 1900 && y <= 2100 && m >= 1 && m <= 12 && d >= 1 && d <= daysInMonth(y, m))) {
      err.hidden = false; err.textContent = ul ? 'சரியான பிறந்த தேதியை உள்ளிடவும்.' : 'Please enter a valid date of birth.'; return;
    }
    err.hidden = true;
    settings.num = { name, d, m, y }; saveSettings();
    const latin = /[\u0B80-\u0BFF]/.test(name) ? asciiName(name).replace(/_/g, ' ') : name;
    const np = namePalan(latin, d, m, y);
    $('#fout').innerHTML = namePalanHTML(np, ul, pl, name) + numerologyHTML({ ...numerology(latin, d, m, y), name: false }, ul, pl);
    if (scroll) $('#fout').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#ngo').onclick = () => run(true);
  if (last.y) run(false);
}

// ---------------------------------------------------------------- birth details form
const TZ_OPTIONS = [...new Set(['Asia/Kolkata', ...PLACES.map((p) => p.tz)])];
function viewForm(editId) {
  const ex = profiles.find((p) => p.id === editId) || {};
  const ul = settings.ul;
  const opts = (from, to, sel, fmt = (v) => v) => { let o = ''; for (let v = from; v <= to; v++) o += `<option value="${v}" ${v === sel ? 'selected' : ''}>${fmt(v)}</option>`; return o; };
  const h12 = ex.timeKnown ? ((ex.hh + 11) % 12) + 1 : 6;
  const isPm = ex.timeKnown ? ex.hh >= 12 : false;
  shell(T('newChart'), `
  <form class="card form" id="f" autocomplete="off" novalidate>
    <label>${T('name')}</label><input id="name" value="${esc(ex.name || '')}" maxlength="60">
    <label>${T('gender')}</label>
    <div class="seg" data-name="g"><button type="button" data-v="M" class="${ex.gender !== 'F' ? 'on' : ''}">${T('male')}</button><button type="button" data-v="F" class="${ex.gender === 'F' ? 'on' : ''}">${T('female')}</button></div>
    <label>${T('dob')}</label>
    <div class="row3">
      <select id="d" aria-label="${T('day')}">${opts(1, 31, ex.d || 1)}</select>
      <select id="m" aria-label="${T('month')}">${opts(1, 12, ex.m || 1, (v) => MONTHS_FULL[v - 1][ul])}</select>
      <input id="y" type="text" inputmode="numeric" maxlength="4" min="1800" max="2100" placeholder="${T('year')}" value="${ex.y || ''}" aria-label="${T('year')}">
    </div>
    <label>${T('pob')}</label>
    <div class="place">
      <input id="place" placeholder="${T('placeHint')}" value="${esc(ex.placeName ? (ul ? ex.placeTa || ex.placeName : ex.placeName) : '')}">
      <ul id="sugg" class="sugg"></ul>
      <details id="manual" ${ex.manual ? 'open' : ''}><summary>${T('manual')}</summary>
        <div class="row2"><div><label>${T('lat')}</label><input id="lat" type="number" step="any" value="${ex.lat ?? ''}"></div>
        <div><label>${T('lon')}</label><input id="lon" type="number" step="any" value="${ex.lon ?? ''}"></div></div>
        <label>${T('tz')}</label><select id="tz">${TZ_OPTIONS.map((z) => `<option ${z === (ex.tz || 'Asia/Kolkata') ? 'selected' : ''}>${z}</option>`).join('')}</select>
      </details>
      <p class="chosen small" id="chosen"></p>
    </div>
    <label class="check"><input type="checkbox" id="tk" ${ex.timeKnown !== false ? 'checked' : ''}> ${T('knowTime')}</label>
    <div id="timeBox">
      <label>${T('tob')}</label>
      <div class="row3">
        <select id="hh" aria-label="${T('hour')}">${opts(1, 12, h12)}</select>
        <select id="mm" aria-label="${T('minute')}">${opts(0, 59, ex.timeKnown ? ex.mm : 0, (v) => String(v).padStart(2, '0'))}</select>
        <div class="seg" data-name="ap"><button type="button" data-v="am" class="${isPm ? '' : 'on'}">${T('am')}</button><button type="button" data-v="pm" class="${isPm ? 'on' : ''}">${T('pm')}</button></div>
      </div>
    </div>
    <p class="note" id="tunk" hidden>${T('timeUnknownNote')}</p>
    <label>${T('predLang')}</label>${langPicker('pl', ex.pl ?? settings.pl)}
    <p class="err" id="err" hidden></p>
    <button class="btn primary wide" type="submit">${T('calculate')}</button>
  </form>`);
  wireSeg(app);
  let chosen = ex.lat !== undefined ? { en: ex.placeName, ta: ex.placeTa, lat: ex.lat, lon: ex.lon, tz: ex.tz } : null;
  const showChosen = () => { $('#chosen').textContent = chosen ? `✓ ${ul ? chosen.ta || chosen.en : chosen.en}` : ''; };
  showChosen();
  const pick = (p) => {
    chosen = { en: p.label ? p.label[0] : placeLabel(p, 0), ta: p.label ? p.label[1] : placeLabel(p, 1), lat: p.lat, lon: p.lon, tz: p.tz };
    $('#place').value = ul ? chosen.ta || chosen.en : chosen.en;
    $('#lat').value = p.lat; $('#lon').value = p.lon;
    const sel = $('#tz'); if (![...sel.options].some((o) => o.value === p.tz)) sel.add(new Option(p.tz, p.tz)); sel.value = p.tz;
    $('#sugg').innerHTML = '';
    clearErrsSoft();
    showChosen();
  };
  const clearErrsSoft = () => { $$('.field-err', app).forEach((x) => x.remove()); $$('.bad-field', app).forEach((x) => x.classList.remove('bad-field')); };
  let current = [];
  const showList = (list, loading = false) => {
    if (!$('#sugg')) return; // form already closed
    current = list;
    const rows = list.map((p, i) => {
      const lab = p.label ? p.label[ul] || p.label[0] : placeLabel(p, ul);
      const [head, ...rest] = lab.split(', ');
      return `<li data-i="${i}"><b>${esc(head)}</b>${rest.length ? `<span class="muted">, ${esc(rest.join(', '))}</span>` : ''}</li>`;
    });
    if (loading) rows.push(`<li class="muted small">${T('searching')}</li>`);
    $('#sugg').innerHTML = rows.join('');
    $$('#sugg li[data-i]').forEach((li) => { li.onclick = () => pick(current[+li.dataset.i]); });
  };
  const plain = (str) => String(str || '').normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
  let seq = 0, timer = null, ctrl = null;
  const fetchOnline = async (q, mySeq) => {
    if (ctrl) ctrl.abort();
    ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const lang = /[஀-௿]/.test(q) ? 'ta' : 'en';
    const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=15&language=${lang}&format=json`, ctrl ? { signal: ctrl.signal } : {});
    const j = await r.json();
    if (mySeq !== seq) return null;
    const res = (j.results || []).filter((x) => x.timezone && x.latitude !== undefined);
    res.sort((a, b) => (b.country_code === 'IN') - (a.country_code === 'IN') || (b.population || 0) - (a.population || 0));
    return res.map((x) => {
      const nm = plain(x.name);
      const parts = [nm, plain(x.admin2 || x.admin3 || ''), plain(x.admin1 || '')].filter(Boolean);
      if (x.country_code !== 'IN' && x.country) parts.push(plain(x.country));
      const lab = [...parts.slice(0, 1), ...parts.slice(1).filter((v, i, arr) => arr.indexOf(v) === i)].join(', ');
      return { en: nm, ta: nm, lat: x.latitude, lon: x.longitude, tz: x.timezone, label: [lab, lab] };
    });
  };
  const suggest = (immediate = false) => {
    const q = $('#place').value.trim();
    const mySeq = ++seq;
    clearTimeout(timer);
    if ([...q].length < 3) { $('#sugg').innerHTML = ''; return; }
    const offline = searchPlaces(q, 8);
    const online = typeof navigator === 'undefined' || navigator.onLine !== false;
    showList(offline, online);
    if (!online) return;
    timer = setTimeout(async () => {
      try {
        const res = await fetchOnline(q, mySeq);
        if (!res || mySeq !== seq) return;
        const near = (a, b) => Math.abs(a.lat - b.lat) < 0.05 && Math.abs(a.lon - b.lon) < 0.05;
        const extra = res.filter((o) => !offline.some((p) => near(p, o)));
        showList([...offline, ...extra].slice(0, 12));
        if (!offline.length && !extra.length && $('#sugg')) $('#sugg').innerHTML = `<li class="muted">${T('noPlace')}</li>`;
      } catch (e) {
        if (mySeq === seq && $('#sugg')) { showList(offline); if (!offline.length) $('#sugg').innerHTML = `<li class="muted">${T('offlineNoPlace')}</li>`; }
      }
    }, immediate ? 0 : 350);
  };
  $('#place').addEventListener('input', () => { chosen = null; showChosen(); suggest(); });
  const onlineSearch = (auto = false) => { suggest(true); if (auto) setTimeout(() => { if (current.length) fieldErr('place', T('pickPlace')); }, 2500); };
  const syncTime = () => { const k = $('#tk').checked; $('#timeBox').hidden = !k; $('#tunk').hidden = k; };
  $('#tk').onchange = syncTime; syncTime();
  const fieldErr = (id, msg) => {
    clearErrs();
    const el = $(`#${id}`);
    el.classList.add('bad-field');
    const box = document.createElement('p'); box.className = 'field-err'; box.textContent = '⚠ ' + msg;
    (id === 'place' ? $('#sugg') : el).insertAdjacentElement(id === 'place' ? 'beforebegin' : 'afterend', box);
    const er = $('#err'); er.textContent = '⚠ ' + msg; er.hidden = false;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    try { el.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
  };
  const clearErrs = () => { $$('.field-err', app).forEach((x) => x.remove()); $$('.bad-field', app).forEach((x) => x.classList.remove('bad-field')); $('#err').hidden = true; };
  $('#place').addEventListener('input', () => { if (!$('#manual').open) { $('#lat').value = ''; $('#lon').value = ''; } });
  $('#f').onsubmit = (e) => {
    e.preventDefault();
    try {
      clearErrs();
      const name = $('#name').value.trim();
      if (!name) return fieldErr('name', T('errName'));
      const y = parseInt($('#y').value, 10), m = +$('#m').value, d = +$('#d').value;
      if (!(y >= 1800 && y <= 2100)) return fieldErr('y', T('errYear'));
      if (d > daysInMonth(y, m)) return fieldErr('d', T('errDay'));
      let lat = parseFloat($('#lat').value), lon = parseFloat($('#lon').value);
      const placeText = $('#place').value.trim();
      if (!(Number.isFinite(lat) && Number.isFinite(lon)) && placeText) {
        // typed but not picked: use the built-in list when the match is clear
        const hits = searchPlaces(placeText, 8);
        const key = placeText.toLowerCase().split(',')[0].trim();
        const exact = hits.filter((p) => p.ta === key || p.en.toLowerCase() === key || p.en.toLowerCase().split(' (')[0] === key || p.en.toLowerCase().includes(`(${key})`));
        if (exact.length === 1 || hits.length === 1) { pick(exact[0] || hits[0]); lat = parseFloat($('#lat').value); lon = parseFloat($('#lon').value); }
        else if (hits.length) { showList(hits); return fieldErr('place', T('pickPlace')); }
        else { fieldErr('place', T('searchingOnline')); onlineSearch(true); return; }
      }
      const tz = $('#tz').value;
      if (!(Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180)) return fieldErr('place', T('errPlace'));
      if (!isValidTz(tz)) return fieldErr('tz', T('errPlace'));
      const tk = $('#tk').checked;
      let hh = +$('#hh').value % 12; if (segVal(app, 'ap') === 'pm') hh += 12;
      const prof = {
        id: ex.id || `p${Date.now().toString(36)}`, name, gender: segVal(app, 'g') || 'M', y, m, d,
        hh: tk ? hh : 12, mm: tk ? +$('#mm').value : 0, timeKnown: tk, lat, lon, tz,
        placeName: chosen ? chosen.en : (placeText || `${lat.toFixed(3)}, ${lon.toFixed(3)}`),
        placeTa: chosen ? chosen.ta || chosen.en : placeText, manual: !chosen,
        pl: +(segVal(app, 'pl') ?? settings.pl), created: ex.created || Date.now(),
      };
      computeChart(prof); // fail here (with a message) rather than on the next screen
      profiles = [prof, ...profiles.filter((p) => p.id !== prof.id)];
      saveProfiles();
      cache.delete(prof.id);
      go(`#/chart/${prof.id}`);
    } catch (err) {
      showFatal(err);
    }
  };
}

function showFatal(err) {
  const msg = (err && (err.message || String(err))) || 'Unknown error';
  toast(`⚠ ${esc(T('unexpected'))}<br><small>${esc(msg)}</small>`, 9000);
  try { console.error(err); } catch (e) { /* ignore */ }
}
window.addEventListener('error', (e) => showFatal(e.error || e.message));
window.addEventListener('unhandledrejection', (e) => showFatal(e.reason));

// ---------------------------------------------------------------- chart / results
let currentTab = 'summary';
let lifeFromNow = true;
let lastChartId = null;
function viewChart(id) {
  const p = profiles.find((x) => x.id === id);
  if (!p) return go('#/home');
  if (id !== lastChartId) { currentTab = 'summary'; lifeFromNow = true; lastChartId = id; }
  const ul = settings.ul;
  let pl = p.pl ?? settings.pl;
  let res;
  try { res = getAnalysis(p); } catch (e) {
    shell(esc(p.name), `<div class="card err">⚠ ${esc(e.message)}</div>`); return;
  }
  const { chart, an } = res;
  const tabs = Object.keys(S.tabs);
  const header = `<section class="card person">
      <div><b class="pname">${esc(p.name)}</b><span class="muted">${dobStr(chart, ul)} · ${timeStr(chart, ul)} · ${esc(ul ? p.placeTa || p.placeName : p.placeName)}</span></div>
      <div class="plang"><span class="small muted">${T('predLang').split('(')[0]}</span>${langPicker('pl', pl).replace('seg big', 'seg sm')}</div>
    </section>
    <nav class="tabs" role="tablist">${tabs.map((k) => `<button role="tab" data-tab="${k}" class="${k === currentTab ? 'on' : ''}">${S.tabs[k][ul]}</button>`).join('')}</nav>
    <div id="tab"></div>`;
  shell(esc(p.name), header, {
    actions: `<button class="pdfbtn" id="toppdf" title="${T('pdf')}">⬇ PDF</button><a class="icon" href="#/form/${p.id}" aria-label="${T('edit')}">✎</a><button class="icon" id="del" aria-label="${T('del')}">🗑</button>`,
  });
  const renderTab = () => {
    const el = $('#tab');
    const F = {
      summary: () => summaryHTML(chart, an, ul, pl), charts: () => chartsHTML(chart, an, ul), dasa: () => dasaHTML(chart, an, ul, pl),
      pred: () => predHTML(chart, an, ul, pl), yogas: () => yogasHTML(chart, an, ul, pl), now: () => nowHTML(chart, an, ul, pl),
      life: () => lifeHTML(chart, an, ul, pl, { fromNow: lifeFromNow }), remedy: () => remedyHTML(chart, an, ul, pl),
    };
    el.innerHTML = `<div class="spinner"></div>`;
    setTimeout(() => {
      if (!el || !el.isConnected) return; // user left the screen before the tab finished drawing
      el.innerHTML = F[currentTab]() + (currentTab === 'summary' ? disclaimerHTML(ul) : '');
      $$('[data-life]', el).forEach((b) => { b.onclick = () => { lifeFromNow = b.dataset.life === 'now'; renderTab(); }; });
      $$('[data-dl]', el).forEach((b) => { b.onclick = () => download(b.dataset.dl, chart, an, pl); });
      const nowEl = $('.dasa.now', el); if (nowEl && currentTab === 'dasa') nowEl.scrollIntoView({ block: 'start' });
      if (currentTab === 'charts') wireChartTaps(el, chart, an, ul, pl);
    }, 10);
  };
  $$('.tabs button').forEach((b) => b.addEventListener('click', () => {
    currentTab = b.dataset.tab;
    $$('.tabs button').forEach((x) => x.classList.toggle('on', x === b));
    b.scrollIntoView({ inline: 'center', block: 'nearest' });
    renderTab();
  }));
  wireSeg($('.person'), (_, v) => { pl = +v; p.pl = pl; saveProfiles(); renderTab(); });
  $('#toppdf').onclick = () => download('pdf', chart, an, pl);
  $('#del').onclick = () => { if (confirm(T('confirmDel'))) { profiles = profiles.filter((x) => x.id !== id); saveProfiles(); cache.delete(id); go('#/home'); } };
  renderTab();
}

// ---------------------------------------------------------------- download
let cssText = '';
function getCss() {
  if (cssText) return cssText;
  cssText = [...document.styleSheets].map((ss) => { try { return [...ss.cssRules].map((r) => r.cssText).join('\n'); } catch (e) { return ''; } }).join('\n');
  return cssText;
}
function toast(msg, ms = 2500) {
  let el = $('#toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; document.body.appendChild(el); }
  el.innerHTML = msg; el.className = 'show'; clearTimeout(el._t); if (ms) el._t = setTimeout(() => { el.className = ''; }, ms);
}
const blobToBase64 = (blob) => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob); });
async function saveBlob(blob, filename, mime) {
  const native = window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
  if (native) {
    const data = await blobToBase64(blob);
    let savedDocs = false;
    try { await Filesystem.writeFile({ path: filename, data, directory: Directory.Documents, recursive: true }); savedDocs = true; } catch (e) { /* fall back to share */ }
    const tmp = await Filesystem.writeFile({ path: filename, data, directory: Directory.Cache, recursive: true });
    try { await Share.share({ title: filename, url: tmp.uri, dialogTitle: filename }); } catch (e) { /* user cancelled */ }
    toast(`${T('savedTo')}${savedDocs ? ' — Documents/' + esc(filename) : ''}`);
    return;
  }
  const url = URL.createObjectURL(new Blob([blob], { type: mime }));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  toast(T('savedTo'));
}
// ASCII-only file names: browsers reject or rename non-ASCII download names (Tamil names became just "download").
const TA_V = { 'அ': 'a', 'ஆ': 'aa', 'இ': 'i', 'ஈ': 'ee', 'உ': 'u', 'ஊ': 'oo', 'எ': 'e', 'ஏ': 'e', 'ஐ': 'ai', 'ஒ': 'o', 'ஓ': 'o', 'ஔ': 'au' };
const TA_C = { 'க': 'k', 'ங': 'ng', 'ச': 's', 'ஞ': 'nj', 'ட': 't', 'ண': 'n', 'த': 'th', 'ந': 'n', 'ப': 'p', 'ம': 'm', 'ய': 'y', 'ர': 'r', 'ல': 'l', 'வ': 'v', 'ழ': 'zh', 'ள': 'l', 'ற': 'r', 'ன': 'n', 'ஜ': 'j', 'ஷ': 'sh', 'ஸ': 's', 'ஹ': 'h' };
const TA_S = { 'ா': 'aa', 'ி': 'i', 'ீ': 'ee', 'ு': 'u', 'ூ': 'oo', 'ெ': 'e', 'ே': 'e', 'ை': 'ai', 'ொ': 'o', 'ோ': 'o', 'ௌ': 'au', '்': '' };
export function asciiName(str) {
  let out = '';
  const ch = [...String(str).normalize('NFC')];
  for (let i = 0; i < ch.length; i++) {
    const c = ch[i];
    if (TA_C[c]) { const n = ch[i + 1]; if (n in TA_S) { out += TA_C[c] + TA_S[n]; i++; } else out += TA_C[c] + 'a'; }
    else if (TA_V[c]) out += TA_V[c];
    else if (TA_S[c] !== undefined) out += TA_S[c];
    else out += c;
  }
  out = out.normalize('NFKD').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  return out ? out.charAt(0).toUpperCase() + out.slice(1) : 'Person';
}
const dateTag = (c) => `${String(c.input.d).padStart(2, '0')}-${String(c.input.m).padStart(2, '0')}-${c.input.y}`;
async function makePDF(bodyHtml, filename) {
  const overlay = document.createElement('div');
  overlay.className = 'overlay'; overlay.innerHTML = `<div class="card center"><div class="spinner"></div><p>${T('preparing')}</p><p id="prog">0%</p></div>`;
  document.body.appendChild(overlay);
  try {
    const blob = await htmlToPDF(bodyHtml, (f) => { const e = $('#prog'); if (e) e.textContent = `${Math.round(f * 100)}%`; });
    await saveBlob(blob, filename, 'application/pdf');
  } catch (e) {
    toast('⚠ ' + esc(e.message), 6000);
  } finally { overlay.remove(); }
}
async function download(kind, chart, an, pl) {
  const base = `${asciiName(chart.input.name)}_Jathagam_${dateTag(chart)}`;
  if (kind === 'html') {
    const html = reportHTMLDocument(chart, an, pl, getCss());
    return saveBlob(new Blob([html], { type: 'text/html' }), `${base}.html`, 'text/html');
  }
  return makePDF(reportBody(chart, an, pl), `${base}.pdf`);
}

// ---------------------------------------------------------------- porutham
function viewPorutham() {
  const ul = settings.ul;
  const profOpts = profiles.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
  const rasiOpts = RASI.map((r, i) => `<option value="${i}">${r[ul]}</option>`).join('');
  // each rasi holds 9 padas: pada index q = nak*4 + (pada-1); rasi = floor(q/9)
  const padasOfRasi = (r) => { const out = []; for (let q = r * 9; q < r * 9 + 9; q++) out.push({ nak: Math.floor(q / 4), pada: (q % 4) + 1 }); return out; };
  const side = (key, label, gender) => {
    const def = profiles.find((p) => p.gender === gender);
    return `<section class="card"><h3>${label}</h3>
    <select data-side="${key}" class="src" aria-label="${label}"><option value="">${T('manualStar')}</option>${profOpts.replace(def ? `value="${def.id}"` : '__', def ? `value="${def.id}" selected` : '__')}</select>
    <div class="manual-star" data-ms="${key}">
      <label class="small muted">${T('rasi')}</label><select data-rasi="${key}">${rasiOpts}</select>
      <div class="row2">
        <div><label class="small muted">${T('star')}</label><select data-nak="${key}"></select></div>
        <div><label class="small muted">${T('pada')}</label><select data-pada="${key}"></select></div>
      </div></div></section>`;
  };
  shell(T('porutham'), `${side('b', T('bride'), 'F')}${side('g', T('groom'), 'M')}
    <button class="btn primary wide" id="calc">${T('match')}</button><div id="pres"></div>`);
  const fillStars = (key) => {
    const r = +$(`[data-rasi="${key}"]`).value;
    const naks = [...new Set(padasOfRasi(r).map((x) => x.nak))];
    $(`[data-nak="${key}"]`).innerHTML = naks.map((n) => `<option value="${n}">${NAK[n][ul]}</option>`).join('');
    fillPadas(key);
  };
  const fillPadas = (key) => {
    const r = +$(`[data-rasi="${key}"]`).value, n = +$(`[data-nak="${key}"]`).value;
    $(`[data-pada="${key}"]`).innerHTML = padasOfRasi(r).filter((x) => x.nak === n).map((x) => `<option value="${x.pada}">${T('pada')} ${x.pada}</option>`).join('');
  };
  for (const key of ['b', 'g']) {
    $(`[data-rasi="${key}"]`).onchange = () => fillStars(key);
    $(`[data-nak="${key}"]`).onchange = () => fillPadas(key);
    fillStars(key);
  }
  const sync = () => $$('.src').forEach((s) => { $(`[data-ms="${s.dataset.side}"]`).hidden = !!s.value; });
  $$('.src').forEach((s) => { s.onchange = sync; }); sync();
  const person = (key) => {
    const src = $(`[data-side="${key}"]`).value;
    if (src) {
      const p = profiles.find((x) => x.id === src); const { chart, an } = getAnalysis(p);
      return { nak: chart.moonNak, rasi: chart.moonRasi, pada: chart.moonPada, name: p.name, chart, an, chevvai: an.doshas.find((d) => d.key === 'chevvai' || d.key === 'chevvaiCancel') || null };
    }
    return { nak: +$(`[data-nak="${key}"]`).value, pada: +$(`[data-pada="${key}"]`).value, rasi: +$(`[data-rasi="${key}"]`).value, name: '' };
  };
  let last = null;
  $('#calc').onclick = () => {
    const b = person('b'), g = person('g');
    const r = computePorutham({ nak: b.nak, rasi: b.rasi }, { nak: g.nak, rasi: g.rasi });
    last = { b, g, r };
    $('#pres').innerHTML = poruthamResultHTML(b, g, r, ul) + `<section class="card">
      <h3>${T('download')}</h3><label class="small muted">${T('reportLang')}</label>${langPicker('rl', settings.pl).replace('seg big', 'seg sm')}
      <div class="dl-row"><button class="btn primary" data-pdl="pdf">⬇ ${T('pdf')}</button><button class="btn" data-pdl="html">⬇ ${T('html')}</button></div></section>${disclaimerHTML(ul)}`;
    wireSeg($('#pres'));
    $$('[data-pdl]').forEach((btn) => { btn.onclick = () => {
      const lg = +(segVal($('#pres'), 'rl') ?? settings.pl);
      const body = poruthamReportBody(last.b, last.g, last.r, lg);
      const nm = `${last.b.name ? asciiName(last.b.name) : 'Bride'}_${last.g.name ? asciiName(last.g.name) : 'Groom'}_Porutham`;
      if (btn.dataset.pdl === 'html') return saveBlob(new Blob([wrapDocument(S.poruthamReport[lg], body, getCss(), lg)], { type: 'text/html' }), `${nm}.html`, 'text/html');
      return makePDF(body, `${nm}.pdf`);
    }; });
    $('#pres').scrollIntoView({ block: 'start' });
  };
}

function poruthamResultHTML(b, g, r, lg) {
  const L = (k) => S[k][lg];
  const mark = (ok) => (ok === true ? '<span class="ok">✔</span>' : ok === 'partial' ? '<span class="mid">½</span>' : '<span class="bad">✘</span>');
  const chev = (x) => (x.chevvai === undefined ? '—' : x.chevvai ? (x.chevvai.key === 'chevvai' ? L('yes') : `${L('yes')} (${lg ? 'நிவர்த்தி' : 'cancelled'})`) : L('no'));
  const who = (x, label) => `${label}: ${x.name ? `<b>${esc(x.name)}</b> — ` : ''}<b>${NAK[x.nak][lg]}${x.pada ? ` (${L('pada')} ${x.pada})` : ''}, ${RASI[x.rasi][lg]}</b>`;
  const cls = { excellent: 'excellent', good: 'good', average: 'mixed', poor: 'weak' }[r.verdict];
  return `<section class="card">
    <p>${who(b, L('bride'))}<br>${who(g, L('groom'))}</p>
    <div class="score"><b>${r.score}</b>/10 <span class="badge b-${cls}">${esc(r.verdictText[lg])}</span></div>
    <p class="${r.mustHave.ok ? 'ok' : 'bad'}">${L('must')}: ${r.mustHave.ok ? '✔' : '✘ ' + r.mustHave.missing.map((k) => PORUTHAM_NAMES[k][lg]).join(', ')}</p>
    <table class="grid porutham"><tbody>${r.items.map((it) => `<tr><td>${mark(it.ok)}</td><td><b>${PORUTHAM_NAMES[it.key][lg]}</b><br><span class="small muted">${esc(PORUTHAM_MEANING[it.key][lg])}</span><br><span class="small">${esc(it.note[lg])}</span></td></tr>`).join('')}</tbody></table>
    ${b.chevvai !== undefined || g.chevvai !== undefined ? `<p>${L('chevvaiCompare')}: ${L('bride')} — ${chev(b)}; ${L('groom')} — ${chev(g)}</p>` : ''}
  </section>${papaHTML(b, g, lg)}`;
}

const FROM_TA = { lagna: 'லக்னத்திலிருந்து', moon: 'சந்திரனிலிருந்து', venus: 'சுக்கிரனிலிருந்து' };
const ordEn = (n) => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');
function papaHTML(b, g, lg) {
  const L = (k) => S[k][lg];
  if (!b.chart || !g.chart) return `<section class="card"><h3>${L('papaTitle')}</h3><p class="muted">${L('papaNeedsCharts')}</p></section>`;
  const ps = papasamyam(b.chart, g.chart);
  const refName = (k) => PAPA_REFS.find((r) => r.key === k).name[lg];
  const fmt = (n) => (Math.round(n * 100) / 100).toString();
  const rows = (x) => x.items.length
    ? x.items.map((it) => `<li>${PLANET[it.planet][lg]} — ${lg ? `${FROM_TA[it.ref]} ${it.house}-ல்` : `${ordEn(it.house)} from ${refName(it.ref)}`} <span class="muted">(+${fmt(it.points)})</span></li>`).join('')
    : `<li class="muted">${L('papaNone')}</li>`;
  return `<section class="card">
    <h3>${L('papaTitle')}</h3>
    <p class="muted small">${L('papaIntro')}</p>
    <div class="score"><span class="${ps.balanced ? 'ok' : 'bad'}">${ps.balanced ? '✔' : '✘'}</span> ${esc(L(ps.balanced ? 'papaBalanced' : 'papaUnbalanced'))}</div>
    <p>${L('bride')}: <b>${fmt(ps.bride.total)}</b> · ${L('groom')}: <b>${fmt(ps.groom.total)}</b></p>
    <div class="row2"><div><h4>${L('bride')}</h4><ul class="plist small">${rows(ps.bride)}</ul></div><div><h4>${L('groom')}</h4><ul class="plist small">${rows(ps.groom)}</ul></div></div>
    ${ps.bothLagna ? '' : `<p class="note">${L('papaNoLagna')}</p>`}
    <p class="muted small">${L('papaMethod')}</p>
  </section>`;
}

function poruthamReportBody(b, g, r, lg) {
  const L = (k) => S[k][lg];
  const personBlock = (x, label) => {
    if (!x.chart) return `<h2 class="rsec">${label}</h2><section class="card"><p><b>${NAK[x.nak][lg]} (${L('pada')} ${x.pada}), ${RASI[x.rasi][lg]}</b></p></section>`;
    return `<h2 class="rsec">${label} — ${esc(x.name)}</h2>${summaryHTML(x.chart, x.an, lg, lg)}${chartsHTML(x.chart, x.an, lg)}${yogasHTML(x.chart, x.an, lg, lg)}`;
  };
  const names = [b.name, g.name].filter(Boolean).map(esc).join(' &amp; ');
  return `<div class="report">
    <header class="rhead"><div class="om">ॐ</div><h1>${L('poruthamReport')}</h1>
      ${names ? `<p class="rname">${names}</p>` : ''}<p class="muted small">${L('generatedBy')} · ${fmtD(new Date(), lg)}</p></header>
    <h2 class="rsec">${L('porutham')}</h2>${poruthamResultHTML(b, g, r, lg)}
    ${personBlock(b, L('bride'))}${personBlock(g, L('groom'))}
    ${disclaimerHTML(lg)}</div>`;
}

// ---------------------------------------------------------------- daily panchangam
// ---------------------------------------------------------------- life topics: family bond, career, marriage, love & proposals
function viewLife(topic) {
  const ul = settings.ul, pl = settings.pl;
  const t = LIFE_TITLE[topic] ? topic : 'family';
  const title = LIFE_TITLE[t][ul];
  if (!profiles.length) {
    shell(title, `<section class="card center"><div class="pc-ic">📜</div>
      <h3>${ul ? 'முதலில் ஒரு ஜாதகம் தேவை' : 'First, a horoscope is needed'}</h3>
      <p>${ul ? 'இந்தப் பலன் பிறந்த தேதி, நேரம், ஊரைக் கொண்டு கணிக்கப்படுகிறது. ஒரு ஜாதகத்தை உருவாக்கிச் சேமித்துவிட்டு இங்கே திரும்பி வாருங்கள்.' : 'This reading is worked out from the date, time and place of birth. Create and save a horoscope, then come back here.'}</p>
      <a class="btn primary wide" href="#/form">＋ ${T('newChart')}</a></section>`);
    return;
  }
  const id = profiles.some((p) => p.id === settings.lifeProfile) ? settings.lifeProfile : profiles[0].id;
  shell(title, `<section class="card"><label for="lp">${ul ? 'யாருடைய ஜாதகம்?' : 'Whose horoscope?'}</label>
      <select id="lp">${profiles.map((p) => `<option value="${p.id}"${p.id === id ? ' selected' : ''}>${esc(p.name)} · ${String(p.d).padStart(2, '0')}-${String(p.m).padStart(2, '0')}-${p.y}</option>`).join('')}</select>
      <p class="small"><a href="#/form">＋ ${ul ? 'வேறு ஒருவரின் ஜாதகம் சேர்க்க' : 'Add another person\'s horoscope'}</a></p></section>
    <div id="lout"><div class="spinner"></div></div>`);
  $('#lp').onchange = (e) => { settings.lifeProfile = e.target.value; saveSettings(); viewLife(t); };
  setTimeout(() => {
    const out = $('#lout'); if (!out) return;
    try {
      const p = profiles.find((x) => x.id === id);
      const { an } = getAnalysis(p);
      out.innerHTML = LIFE_VIEWS[t](an, ul, pl) + `<p class="center"><a class="btn" href="#/chart/${p.id}">📜 ${ul ? 'முழு ஜாதகத்தைத் திறக்க' : 'Open the full horoscope'}</a></p>`;
    } catch (e) { out.innerHTML = `<div class="card err">⚠ ${esc(e.message)}</div>`; }
  }, 20);
}

// ---------------------------------------------------------------- calendar (Tamil / English) with festivals and tarabalam
const starPick = () => (Number.isInteger(settings.myStar) ? settings.myStar : null);
const ymdKey = (o) => `${o.y}-${o.m}-${o.d}`;
let calRef = null, calSel = null;
function tamilMonthDays(anchor, place) {
  // all days of the Tamil month containing `anchor` ({y,m,d})
  const dayOf = (o) => monthDays(o.y, o.m, place).find((x) => x.d === o.d);
  const add = (o, n) => { const d = new Date(Date.UTC(o.y, o.m - 1, o.d + n)); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; };
  const a = dayOf(anchor);
  let start = a && a.p.tamil ? add(anchor, 1 - a.p.tamil.day) : anchor;
  const out = [];
  for (let i = 0; i < 33; i++) {
    const o = add(start, i); const x = dayOf(o);
    if (i > 0 && x.p.tamil && x.p.tamil.day === 1) break;
    out.push(x);
  }
  return out;
}
function viewCal() {
  const ul = settings.ul, pl = settings.pl;
  const place = settings.pPlace || DEFAULT_PPLACE;
  const mode = settings.calMode || (ul ? 'ta' : 'en');
  const today = ymdIn(place.tz);
  if (!calRef) calRef = { ...today };
  const star = starPick();
  shell(T('calTile'), `
    <div class="seg sm" data-name="cmode"><button type="button" data-v="ta" class="${mode === 'ta' ? 'on' : ''}">${T('calTa')}</button><button type="button" data-v="en" class="${mode === 'en' ? 'on' : ''}">${T('calEn')}</button></div>
    <div class="calnav"><button class="btn" id="cprev" aria-label="prev">‹</button><h3 id="ctitle"></h3><button class="btn" id="cnext" aria-label="next">›</button></div>
    <label class="small muted" for="cstar">${T('yourStar')}</label><select id="cstar">${starOptions(star, ul)}</select>
    <div id="cgrid"><div class="spinner"></div></div><div id="cday"></div><div id="clist"></div>
    <p class="muted small center">${ul ? 'ஊர்' : 'Place'}: ${esc(ul ? place.ta || place.en : place.en)} · <a href="#/panchang">${ul ? 'மாற்ற' : 'change'}</a></p>`);
  wireSeg(app, (name, v) => { if (name === 'cmode') { settings.calMode = v; saveSettings(); viewCal(); } });
  $('#cstar').onchange = (e) => { settings.myStar = e.target.value === '' ? null : +e.target.value; saveSettings(); viewCal(); };
  const step = (dir) => {
    if (mode === 'en') { const d = new Date(Date.UTC(calRef.y, calRef.m - 1 + dir, 1)); calRef = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: 1 }; }
    else { const d = new Date(Date.UTC(calRef.y, calRef.m - 1, calRef.d + dir * 30)); calRef = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; }
    calSel = null; viewCal();
  };
  $('#cprev').onclick = () => step(-1); $('#cnext').onclick = () => step(1);
  setTimeout(() => {
    if (!$('#cgrid')) return;
    let days;
    try { days = mode === 'en' ? monthDays(calRef.y, calRef.m, place) : tamilMonthDays(calRef, place); } catch (e) { $('#cgrid').innerHTML = `<div class="card err">⚠ ${esc(e.message)}</div>`; return; }
    const tm = days[Math.floor(days.length / 2)].p.tamil;
    $('#ctitle').textContent = mode === 'en' ? `${MONTHS_FULL[calRef.m - 1][ul]} ${calRef.y}` : (tm ? `${TAMIL_MONTH[tm.month][ul]} · ${days[0].y}` : '');
    const showDay = (key, scroll) => {
      calSel = key;
      $$('.cd[data-day]').forEach((b) => b.classList.toggle('sel', b.dataset.day === key));
      const d = days.find((x) => ymdKey(x) === key); if (!d) return;
      $('#cday').innerHTML = calendarDayHTML(d, ul, pl, star, place.tz);
      const fb = $('[data-fullp]'); if (fb) fb.onclick = () => { const [y, m, dd] = fb.dataset.fullp.split('-').map(Number); pDate = { y, m, d: dd }; go('#/panchang'); };
      if (scroll) $('#cday').scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    $('#cgrid').innerHTML = calendarGridHTML(days, mode, ul, star, ymdKey(today), calSel);
    $('#clist').innerHTML = calendarListHTML(days, ul);
    $$('.cd[data-day]').forEach((b) => { b.onclick = () => showDay(b.dataset.day, true); });
    $$('#clist [data-day]').forEach((li) => { li.onclick = () => showDay(li.dataset.day, true); });
    const inView = days.find((x) => ymdKey(x) === (calSel || ymdKey(today)));
    if (inView) showDay(ymdKey(inView), false);
  }, 20);
}

// ---------------------------------------------------------------- muhurtham finder
let muhRef = null;
function viewMuhurtham() {
  const ul = settings.ul, pl = settings.pl;
  const place = settings.pPlace || DEFAULT_PPLACE;
  if (!muhRef) { const t0 = ymdIn(place.tz); muhRef = { y: t0.y, m: t0.m }; }
  const type = settings.muhType || 'marriage';
  const star = starPick();
  shell(T('muhurthaTile'), `<section class="card">
      <label for="mtype">${T('eventType')}</label><select id="mtype">${Object.entries(MUHURTHA_TYPES).map(([k, v]) => `<option value="${k}"${k === type ? ' selected' : ''}>${v.name[ul]}</option>`).join('')}</select>
      <label for="mstar">${T('yourStar')}</label><select id="mstar">${starOptions(star, ul)}</select>
      <div class="calnav"><button class="btn" id="mprev">‹</button><h3>${MONTHS_FULL[muhRef.m - 1][ul]} ${muhRef.y}</h3><button class="btn" id="mnext">›</button></div>
      <p class="muted small">${ul ? 'ஊர்' : 'Place'}: ${esc(ul ? place.ta || place.en : place.en)}</p></section><div id="mout"><div class="spinner"></div></div>`);
  $('#mtype').onchange = (e) => { settings.muhType = e.target.value; saveSettings(); viewMuhurtham(); };
  $('#mstar').onchange = (e) => { settings.myStar = e.target.value === '' ? null : +e.target.value; saveSettings(); viewMuhurtham(); };
  const step = (dir) => { const d = new Date(Date.UTC(muhRef.y, muhRef.m - 1 + dir, 1)); muhRef = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1 }; viewMuhurtham(); };
  $('#mprev').onclick = () => step(-1); $('#mnext').onclick = () => step(1);
  setTimeout(() => {
    const out = $('#mout'); if (!out) return;
    try { out.innerHTML = muhurthamHTML(muhurthamDays(muhRef.y, muhRef.m, place, type, star), type, ul, pl, place.tz, star); } catch (e) { out.innerHTML = `<div class="card err">⚠ ${esc(e.message)}</div>`; }
  }, 20);
}

// ---------------------------------------------------------------- baby name letters
function viewBaby() {
  const ul = settings.ul;
  const st = settings.baby || { nak: starPick() ?? 0, pada: 1 };
  const saved = profiles.map((p) => { try { const { chart } = getAnalysis(p); return { id: p.id, name: p.name, nak: chart.moonNak, pada: chart.moonPada }; } catch (e) { return null; } }).filter(Boolean);
  shell(T('babyTile'), `<section class="card">
      <label for="bstar">${T('star').split(' (')[0]}</label><select id="bstar">${starOptions(st.nak, ul, false)}</select>
      <label>${T('pada')}</label><div class="seg" data-name="pada">${[1, 2, 3, 4].map((n) => `<button type="button" data-v="${n}" class="${n === st.pada ? 'on' : ''}">${n}</button>`).join('')}</div>
      ${saved.length ? `<label for="bsaved">${T('fromSavedH')}</label><select id="bsaved"><option value="">—</option>${saved.map((x) => `<option value="${x.id}">${esc(x.name)} · ${NAK[x.nak][ul]}-${x.pada}</option>`).join('')}</select>` : ''}
      <p class="small"><a href="#/findstar">${ul ? 'நட்சத்திரம் தெரியாதா? பிறந்த தேதியிலிருந்து கண்டறியுங்கள் ›' : 'Don\'t know the star? Find it from the date of birth ›'}</a></p>
    </section><div id="bout"></div>`);
  const draw = () => { settings.baby = st; saveSettings(); $('#bout').innerHTML = babyLettersHTML(st.nak, st.pada, ul); };
  $('#bstar').onchange = (e) => { st.nak = +e.target.value; draw(); };
  wireSeg(app, (_, v) => { st.pada = +v; draw(); });
  const bs = $('#bsaved'); if (bs) bs.onchange = (e) => { const x = saved.find((s2) => s2.id === e.target.value); if (x) { st.nak = x.nak; st.pada = x.pada; settings.baby = st; saveSettings(); viewBaby(); } };
  draw();
}

// ---------------------------------------------------------------- find star from date of birth
function viewFindStar() {
  const ul = settings.ul, pl = settings.pl;
  const last = settings.fs || {};
  let place = last.place || settings.pPlace || DEFAULT_PPLACE;
  shell(T('findStarTile'), `<section class="card numform">
      <label for="fdate">${T('dob')}</label><input id="fdate" type="date" value="${last.date || ''}">
      <label for="ftime">${ul ? 'பிறந்த நேரம்' : 'Time of birth'}</label><input id="ftime" type="time" value="${last.time || ''}">
      <label class="chk"><input type="checkbox" id="fnot" ${last.noTime ? 'checked' : ''}> ${T('timeUnknown')}</label>
      <label for="fplace">${ul ? 'பிறந்த ஊர்' : 'Place of birth'}</label>
      <div class="place"><input id="fplace" value="${esc(ul ? place.ta || place.en : place.en)}" autocomplete="off"><ul id="fsugg" class="sugg"></ul></div>
      <p class="err small" id="ferr" hidden></p>
      <button class="btn primary wide" id="fgo">${T('findBtn')}</button></section><div id="fout"></div>`);
  const inp = $('#fplace');
  inp.addEventListener('focus', () => inp.select());
  inp.addEventListener('input', () => {
    const q = inp.value.trim();
    const list = [...q].length >= 3 ? searchPlaces(q, 8) : [];
    $('#fsugg').innerHTML = list.map((p, i) => `<li data-i="${i}">${esc(placeLabel(p, ul))}</li>`).join('');
    $$('#fsugg li').forEach((li) => { li.onclick = () => { const p = list[+li.dataset.i]; place = { en: placeLabel(p, 0), ta: placeLabel(p, 1), lat: p.lat, lon: p.lon, tz: p.tz }; inp.value = ul ? place.ta : place.en; $('#fsugg').innerHTML = ''; }; });
  });
  const run = (scroll) => {
    const v = $('#fdate').value; const err = $('#ferr');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { err.hidden = false; err.textContent = ul ? 'பிறந்த தேதியை உள்ளிடவும்.' : 'Please enter the date of birth.'; return; }
    err.hidden = true;
    const [y, m, d] = v.split('-').map(Number);
    const noTime = $('#fnot').checked || !$('#ftime').value;
    const moonAt = (dt) => { const lon = siderealLon(1, ASTRO.MakeTime(dt)); const nak = Math.floor(lon / (360 / 27)); return { nak, pada: Math.floor((lon % (360 / 27)) / (360 / 108)) + 1, rasi: Math.floor(lon / 30) }; };
    let res;
    if (!noTime) { const [hh, mm] = $('#ftime').value.split(':').map(Number); res = { timeKnown: true, at: moonAt(localToUtc(y, m, d, hh, mm, place.tz)) }; }
    else {
      const s0 = localToUtc(y, m, d, 0, 0, place.tz), s1 = localToUtc(y, m, d, 23, 59, place.tz);
      const a = moonAt(s0), b = moonAt(s1);
      let change = null;
      if (a.nak !== b.nak) { let lo = s0.getTime(), hi = s1.getTime(); for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (moonAt(new Date(mid)).nak === a.nak) lo = mid; else hi = mid; } change = new Date(hi); }
      res = { timeKnown: false, start: a, end: b, change, tz: place.tz };
    }
    settings.fs = { date: v, time: $('#ftime').value, noTime: $('#fnot').checked, place }; saveSettings();
    $('#fout').innerHTML = findStarHTML(res, ul, pl) + `<p class="center"><a class="btn" href="#/form">＋ ${T('newChart')}</a></p>`;
    if (scroll) $('#fout').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  $('#fgo').onclick = () => run(true);
  if (last.date) run(false);
}

// ---------------------------------------------------------------- palmistry (photo-guided)
const PALM_PHOTO_KEY = 'jt.palmPhoto';
const palmMem = { orig: null, boost: null };
function palmPhotoGet() { if (palmMem.orig) return palmMem.orig; try { palmMem.orig = localStorage.getItem(PALM_PHOTO_KEY); } catch (e) { /* storage blocked */ } return palmMem.orig; }
function palmPhotoSet(v) { palmMem.orig = v; palmMem.boost = null; try { if (v) localStorage.setItem(PALM_PHOTO_KEY, v); else localStorage.removeItem(PALM_PHOTO_KEY); } catch (e) { /* too big or blocked: keep in memory */ } }
let palmMode = null; // 'online' | 'offline' — asked each time the app is opened
async function readPalmOnline(photo, hand) {
  if (!PALM_ONLINE_URL) throw new Error('not_configured');
  if (navigator.onLine === false) throw new Error('offline');
  const ctl = new AbortController(); const timer = setTimeout(() => ctl.abort(), 70000);
  try {
    const r = await fetch(PALM_ONLINE_URL, {
      method: 'POST', signal: ctl.signal,
      headers: { 'content-type': 'application/json', ...(PALM_APP_TOKEN ? { 'x-app-token': PALM_APP_TOKEN } : {}) },
      body: JSON.stringify({ image: photo.split(',')[1], hand }),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok || !j.ok) throw new Error(j.error || 'server');
    return j;
  } catch (e) {
    if (e.name === 'AbortError') throw new Error('timeout');
    if (e instanceof TypeError) throw new Error(navigator.onLine === false ? 'offline' : 'network');
    throw e;
  } finally { clearTimeout(timer); }
}
function viewPalmChoice() {
  const ul = settings.ul;
  const L = (en, ta) => (ul ? ta : en);
  shell(T('palmTile'), `<section class="card palm-choice">
      <div class="pc-ic">✋</div>
      <h3>${L('How would you like your palm read?', 'உங்கள் கைரேகையை எப்படிப் படிக்க வேண்டும்?')}</h3>
      <button class="btn primary wide" id="pon">🌐 ${L('Read my palm online (AI)', 'ஆன்லைனில் படிக்கவும் (AI)')}</button>
      <p class="small">${L('Needs internet. Your palm photo is sent securely to an AI reading service (Anthropic Claude), which identifies the lines; the app then gives the prediction. Jothida Malar does not keep the photo on any server.', 'இணையம் தேவை. உங்கள் உள்ளங்கைப் புகைப்படம் பாதுகாப்பாக ஒரு AI சேவைக்கு (Anthropic Claude) அனுப்பப்பட்டு ரேகைகள் கண்டறியப்படும்; பின் செயலி பலன் தரும். ஜோதிட மலர் புகைப்படத்தை எந்தச் சேவையகத்திலும் வைத்திருப்பதில்லை.')}</p>
      ${PALM_ONLINE_URL ? '' : `<p class="note warn small">${L('Online reading is not set up in this version yet — please use the offline reading.', 'இந்தப் பதிப்பில் ஆன்லைன் வசதி இன்னும் அமைக்கப்படவில்லை — ஆஃப்லைன் முறையைப் பயன்படுத்தவும்.')}</p>`}
      <button class="btn wide" id="poff">✋ ${L('No, offline guided reading', 'வேண்டாம், ஆஃப்லைன் வழிகாட்டல் முறை')}</button>
      <p class="small muted">${L('Works without internet: compare your photo or hand with the guide and tap what you see.', 'இணையம் இல்லாமல் செயல்படும்: உங்கள் புகைப்படம் / கையை வழிகாட்டியுடன் ஒப்பிட்டுத் தொடவும்.')}</p>
    </section>`);
  const on = $('#pon');
  if (!PALM_ONLINE_URL) on.disabled = true;
  on.onclick = () => { palmMode = 'online'; viewPalm(); };
  $('#poff').onclick = () => { palmMode = 'offline'; viewPalm(); };
}
function viewPalm() {
  if (!palmMode) return viewPalmChoice();
  const ul = settings.ul, pl = settings.pl;
  const P = settings.palmState || {};
  const online = palmMode === 'online';
  const ai = online ? settings.palmAI : null;
  const sel = { ...(settings.palm || {}) };
  const hand = P.hand || 'R';
  const view = P.view || 'boost';
  let step = Math.min(P.step || 0, PALM.length);
  const photo = palmPhotoGet();
  const save = (patch) => { settings.palmState = { ...settings.palmState, ...patch }; saveSettings(); };
  const L = (en, ta) => (ul ? ta : en);
  const pickers = `<input id="pcam" type="file" accept="image/*" capture="environment" hidden><input id="pgal" type="file" accept="image/*" hidden>`;
  if (!photo && !P.noPhoto) {
    shell(T('palmTile'), `<section class="card">
        <h3>${L('Step 1 · Add a photo of your palm', 'படி 1 · உங்கள் உள்ளங்கைப் புகைப்படம்')}</h3>
        <ul class="plist small">
          <li>${L('Good daylight or a bright light from above — no flash glare.', 'நல்ல பகல் வெளிச்சம் அல்லது மேலிருந்து பிரகாசமான விளக்கு — ஃபிளாஷ் ஒளிர்வு வேண்டாம்.')}</li>
          <li>${L('Open the hand flat, fingers together, palm facing the camera.', 'கையைத் தட்டையாகத் திறந்து, விரல்களைச் சேர்த்து, உள்ளங்கை கேமராவை நோக்கி இருக்கட்டும்.')}</li>
          <li>${L('Fill the photo with the whole palm and the wrist line.', 'முழு உள்ளங்கையும் மணிக்கட்டு ரேகையும் புகைப்படத்தில் நிறைந்திருக்கட்டும்.')}</li>
          <li>${L('Traditionally men show the right hand and women the left.', 'பாரம்பரியமாக ஆண்கள் வலது கை, பெண்கள் இடது கை காட்டுவர்.')}</li>
        </ul>
        <div class="dl-row"><label class="btn primary" for="pcam">📷 ${L('Take photo', 'புகைப்படம் எடு')}</label><label class="btn" for="pgal">🖼 ${L('Choose photo', 'புகைப்படம் தேர்வு')}</label></div>${pickers}
        <p class="muted small">🔒 ${L('The photo stays on this device and is never uploaded.', 'புகைப்படம் இந்தச் சாதனத்திலேயே இருக்கும்; எங்கும் பதிவேற்றப்படாது.')}</p>
        <p class="center small"${online ? ' hidden' : ''}><a href="#" id="pnone">${L('Continue without a photo ›', 'புகைப்படம் இல்லாமல் தொடர ›')}</a></p></section>`);
    wirePalmPickers();
    $('#pnone').onclick = (e) => { e.preventDefault(); save({ noPhoto: true }); viewPalm(); };
    return;
  }
  if (online && !ai && P.step === undefined) step = PALM.length; // online: show the read button first, questions only for corrections
  const sec = PALM[Math.min(step, PALM.length - 1)];
  const done = step >= PALM.length;
  const conf = { high: L('sure', 'உறுதி'), medium: L('fairly sure', 'ஓரளவு உறுதி'), low: L('unsure', 'உறுதியில்லை') };
  shell(T('palmTile'), `
    ${photo ? `<section class="card palm-view">
      <div class="pv-bar"><div class="seg sm" data-name="pview"><button type="button" data-v="boost" class="${view === 'boost' ? 'on' : ''}">✨ ${L('Line boost', 'ரேகை தெளிவு')}</button><button type="button" data-v="orig" class="${view === 'orig' ? 'on' : ''}">${L('Original', 'அசல்')}</button></div>
        <div class="seg sm" data-name="phand"><button type="button" data-v="R" class="${hand === 'R' ? 'on' : ''}">${L('Right', 'வலது')}</button><button type="button" data-v="L" class="${hand === 'L' ? 'on' : ''}">${L('Left', 'இடது')}</button></div></div>
      <div class="pv-box" id="pvbox"><img id="pvimg" alt="${L('Your palm', 'உங்கள் உள்ளங்கை')}"><div class="pv-guide">${palmSVG(done ? null : sec.key, ul, hand === 'L')}</div></div>
      <p class="muted small center">${L('Tap the photo to zoom · the small hand shows where to look', 'பெரிதாக்கப் புகைப்படத்தைத் தொடவும் · எங்கே பார்க்க வேண்டும் என்பதைச் சிறிய கை காட்டும்')}</p>
      <div class="dl-row"><label class="btn small-btn" for="pcam">📷 ${L('Retake', 'மீண்டும் எடு')}</label><label class="btn small-btn" for="pgal">🖼 ${L('Change', 'மாற்று')}</label></div>${pickers}
    </section>` : `<section class="card"><div class="palm-wrap"><div>${palmSVG(done ? null : sec.key, ul, hand === 'L')}</div><div class="center"><p class="small">${L('No photo — compare with your own hand.', 'புகைப்படம் இல்லை — உங்கள் கையுடன் ஒப்பிடுங்கள்.')}</p><label class="btn small-btn" for="pgal">🖼 ${L('Add photo', 'புகைப்படம் சேர்')}</label>${pickers}</div></div></section>`}
    ${online && photo ? `<section class="card ai-box">
      ${ai ? `<p><span class="pill ok">AI</span> <b>${L('Read online from your photo', 'உங்கள் புகைப்படத்திலிருந்து ஆன்லைனில் படிக்கப்பட்டது')}</b></p>
        ${ai.note ? `<p class="small">${esc(ai.note[ul] || ai.note[0])}</p>` : ''}
        <p class="small muted">${L('Tap a coloured dot below to check or correct any answer.', 'எந்தப் பதிலையும் சரிபார்க்க / திருத்தக் கீழே உள்ள வண்ணப் புள்ளியைத் தொடவும்.')}</p>
        <button class="btn wide" id="pread-ai">🌐 ${L('Read again', 'மீண்டும் படி')}</button>`
      : `<button class="btn primary wide" id="pread-ai">🌐 ${L('Read my palm', 'என் கைரேகையைப் படி')}</button>
        <p class="small muted center">${L('or', 'அல்லது')} <a href="#" id="pself">${L('answer the questions myself', 'கேள்விகளுக்கு நானே பதில் சொல்கிறேன்')}</a></p>`}
      <div id="pai-msg"></div></section>` : ''}
    <div class="pdots">${PALM.map((x, i) => `<button type="button" data-step="${i}" class="${i === step ? 'on' : ''}${sel[x.key] !== undefined ? ' done' : ''}" style="--pc:${x.colour}" aria-label="${x.title[ul]}"></button>`).join('')}<button type="button" data-step="${PALM.length}" class="rep${done ? ' on' : ''}" aria-label="report">★</button></div>
    ${done ? '' : `<section class="card palm-q" style="border-top:4px solid ${sec.colour}">
      <p class="small muted">${L(`Step ${step + 2} of ${PALM.length + 1}`, `படி ${step + 2} / ${PALM.length + 1}`)}</p>
      <h3 style="color:${sec.colour}">${sec.title[ul]}</h3><p class="small">${esc(sec.help[ul])}</p>
      <p class="small"><b>${photo ? L('Look at your photo — which is closest?', 'உங்கள் புகைப்படத்தைப் பாருங்கள் — எது மிக அருகில் உள்ளது?') : L('Which is closest to your hand?', 'உங்கள் கைக்கு எது மிக அருகில் உள்ளது?')}</b></p>
      <div class="opts">${sec.opts.map((o, i) => `<button type="button" class="opt${sel[sec.key] === i ? ' on' : ''}" data-o="${i}">${o[0][ul]}</button>`).join('')}</div>
      <div class="dl-row"><button class="btn" id="pback" ${step === 0 ? 'disabled' : ''}>‹ ${L('Back', 'பின்')}</button><button class="btn" id="pskip">${L('Not sure / skip', 'தெரியவில்லை / தவிர்')} ›</button></div>
    </section>`}
    <div id="preport"></div>`);
  // photo view
  const img = $('#pvimg');
  if (img) {
    const show = async () => {
      if (view === 'boost') { if (!palmMem.boost) { img.style.opacity = '.4'; img.src = photo; palmMem.boost = await enhancePalm(photo); } img.src = palmMem.boost; img.style.opacity = '1'; } else img.src = photo;
    };
    show();
    $('#pvbox').onclick = () => $('#pvbox').classList.toggle('zoom');
  }
  wireSeg(app, (name, v) => { if (name === 'pview') save({ view: v }); if (name === 'phand') save({ hand: v }); viewPalm(); });
  wirePalmPickers();
  $$('.pdots [data-step]').forEach((b) => { b.onclick = () => { save({ step: +b.dataset.step }); viewPalm(); }; });
  $$('.palm-q .opt').forEach((b) => { b.onclick = () => { sel[sec.key] = +b.dataset.o; settings.palm = sel; save({ step: step + 1 }); viewPalm(); }; });
  const pb = $('#pback'); if (pb) pb.onclick = () => { save({ step: Math.max(0, step - 1) }); viewPalm(); };
  const ps = $('#pskip'); if (ps) ps.onclick = () => { delete sel[sec.key]; settings.palm = sel; save({ step: step + 1 }); viewPalm(); };
  // report
  const out = $('#preport');
  // online reading
  const rb = $('#pread-ai');
  if (rb) rb.onclick = async () => {
    const msg = $('#pai-msg');
    const ov = document.createElement('div'); ov.className = 'overlay';
    ov.innerHTML = `<div class="card center"><div class="spinner"></div><p>${L('Reading your palm…', 'உங்கள் கைரேகையைப் படிக்கிறது…')}</p><p class="small muted">${L('This takes 10–30 seconds.', 'இதற்கு 10–30 வினாடிகள் ஆகும்.')}</p></div>`;
    document.body.appendChild(ov);
    try {
      const r = await readPalmOnline(photo, hand);
      if (!r.isPalm) { msg.innerHTML = `<p class="note warn small">${L('This does not look like a clear palm photo. Please retake it with the open palm filling the picture, in good light.', 'இது தெளிவான உள்ளங்கைப் புகைப்படமாகத் தெரியவில்லை. நல்ல வெளிச்சத்தில், திறந்த உள்ளங்கை முழுவதும் தெரியும்படி மீண்டும் எடுக்கவும்.')}</p>`; return; }
      const nsel = {};
      for (const x of PALM) if (r.answers[x.key] !== null && r.answers[x.key] !== undefined) nsel[x.key] = r.answers[x.key];
      settings.palm = nsel; settings.palmAI = { answers: r.answers, confidence: r.confidence, note: r.note, quality: r.quality, at: Date.now() };
      settings.palmState = { ...(settings.palmState || {}), step: PALM.length }; saveSettings();
      viewPalm();
    } catch (e) {
      const m = e.message;
      const text = m === 'offline' ? L('No internet. Please turn on mobile data or Wi-Fi and try again.', 'இணைய இணைப்பு இல்லை. மொபைல் டேட்டா அல்லது Wi-Fi-ஐ இயக்கி மீண்டும் முயலவும்.')
        : m === 'timeout' || m === 'network' ? L('Could not reach the reading service. Check the internet and try again.', 'சேவையை அணுக முடியவில்லை. இணையத்தைச் சரிபார்த்து மீண்டும் முயலவும்.')
        : m === 'not_configured' ? L('Online reading is not set up in this version.', 'இந்தப் பதிப்பில் ஆன்லைன் வசதி அமைக்கப்படவில்லை.')
        : L('The reading service had a problem. Please try again later.', 'சேவையில் சிக்கல். சிறிது நேரம் கழித்து முயலவும்.') + ` (${esc(m)})`;
      if (msg) msg.innerHTML = `<p class="note warn small">${text}</p><div class="dl-row"><button class="btn" id="pretry">↻ ${L('Try again', 'மீண்டும் முயல்')}</button><button class="btn" id="pgooff">✋ ${L('Offline reading', 'ஆஃப்லைன் முறை')}</button></div>`;
      const rt = $('#pretry'); if (rt) rt.onclick = () => $('#pread-ai').click();
      const go2 = $('#pgooff'); if (go2) go2.onclick = () => { palmMode = 'offline'; save({ step: 0 }); viewPalm(); };
    } finally { ov.remove(); }
  };
  const pself = $('#pself'); if (pself) pself.onclick = (e) => { e.preventDefault(); save({ step: 0 }); viewPalm(); };
  if ((Object.keys(sel).length || done) && !(online && !ai && !Object.keys(sel).length)) {
    out.innerHTML = `${(palmReadingHTML(sel, ul, pl) || '').replace(/<h4>([^<]*?):/g, (m, title) => { const sx = PALM.find((x) => x.title[ul] === title); const c = ai && sx && ai.answers[sx.key] === sel[sx.key] ? ai.confidence[sx.key] : null; return c ? `<h4><span class="cchip c-${c}">AI · ${conf[c]}</span> ${title}:` : m; }) || `<section class="card"><p class="muted">${L('No answers yet.', 'இன்னும் பதில்கள் இல்லை.')}</p></section>`}
      <section class="card"><label for="pname">${L('Name for the report (optional)', 'அறிக்கைக்கான பெயர் (விருப்பம்)')}</label><input id="pname" value="${esc(P.name || '')}" autocomplete="off">
        <div class="dl-row"><button class="btn primary" id="ppdf">⬇ ${T('pdf')}</button><button class="btn" id="preset">↺ ${L('Start again', 'மீண்டும் தொடங்கு')}</button></div></section>`;
    if (done) out.scrollIntoView({ block: 'start' });
    $('#pname').onchange = (e) => save({ name: e.target.value.trim() });
    $('#ppdf').onclick = () => {
      const name = $('#pname').value.trim(); save({ name });
      const t0 = new Date();
      makePDF(palmReportBody(sel, ul, pl, photo ? (palmMem.boost && view === 'boost' ? palmMem.boost : photo) : null, name, fmtD(t0, ul), hand),
        `${asciiName(name || 'Palm')}_Palm_Report_${String(t0.getDate()).padStart(2, '0')}-${String(t0.getMonth() + 1).padStart(2, '0')}-${t0.getFullYear()}.pdf`);
    };
    $('#preset').onclick = () => { if (!confirm(L('Clear the answers and the photo?', 'பதில்களையும் புகைப்படத்தையும் அழிக்கவா?'))) return; settings.palm = {}; settings.palmState = {}; settings.palmAI = null; saveSettings(); palmPhotoSet(null); viewPalm(); };
  }
}
function wirePalmPickers() {
  ['#pcam', '#pgal'].forEach((id) => {
    const inp = $(id); if (!inp) return;
    inp.onchange = async (e) => {
      const f = e.target.files && e.target.files[0]; if (!f) return;
      try {
        palmPhotoSet(await loadPhoto(f)); settings.palmAI = null;
        settings.palmState = { ...(settings.palmState || {}), noPhoto: false, step: (settings.palmState && settings.palmState.step) || 0 }; saveSettings();
        viewPalm();
      } catch (err) { toast(settings.ul ? '⚠ இந்தப் புகைப்படத்தைத் திறக்க முடியவில்லை.' : '⚠ Could not open this photo.'); }
    };
  });
}

// tap a box in the Rasi / Navamsa chart to see that house
function wireChartTaps(el, chart, an, ul, pl) {
  const charts = $('.charts', el);
  if (!charts) return;
  charts.insertAdjacentHTML('beforebegin', `<p class="note small">👆 ${T('tapBox')}</p>`);
  charts.insertAdjacentHTML('afterend', '<div id="hdet"></div>');
  $$('svg.chart', charts).forEach((svg, idx) => {
    svg.classList.add('tappable');
    svg.addEventListener('click', (e) => {
      const b = svg.getBoundingClientRect();
      const col = Math.floor(((e.clientX - b.left) / b.width) * 4), row = Math.floor(((e.clientY - b.top) / b.height) * 4);
      const rasi = RASI_POS.findIndex(([r, c]) => r === row && c === col);
      if (rasi < 0) return; // centre of the chart
      $$('.c-box.c-sel', charts).forEach((x) => x.classList.remove('c-sel'));
      const box = $(`.c-box[data-rasi="${rasi}"]`, svg); if (box) box.classList.add('c-sel');
      const out = $('#hdet', el);
      out.innerHTML = houseDetailHTML(chart, an, rasi, ul, pl, idx === 1);
      out.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

const DEFAULT_PPLACE = { en: 'Chennai, Chennai, Tamil Nadu', ta: 'சென்னை, சென்னை, தமிழ்நாடு', lat: 13.0827, lon: 80.2707, tz: 'Asia/Kolkata' };
function ymdIn(tz, date = new Date()) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const [y, m, d] = f.format(date).split('-').map(Number);
  return { y, m, d };
}
let pDate = null;
function viewPanchang() {
  const ul = settings.ul;
  const place = settings.pPlace || DEFAULT_PPLACE;
  if (!pDate) pDate = ymdIn(place.tz);
  const iso = `${pDate.y}-${String(pDate.m).padStart(2, '0')}-${String(pDate.d).padStart(2, '0')}`;
  shell(T('panchangToday'), `
    <section class="card">
      <label class="small muted" for="pplace">${T('pob').replace(/^.*$/, ul ? 'ஊர்' : 'Town')}</label>
      <div class="place"><input id="pplace" value="${esc(ul ? place.ta || place.en : place.en)}" placeholder="${T('placeHint')}"><ul id="psugg" class="sugg"></ul></div>
      <div class="pdate">
        <button class="btn" id="pprev" aria-label="${ul ? 'முந்தைய நாள்' : 'Previous day'}">‹</button>
        <input id="pday" type="date" value="${iso}" aria-label="${T('dob').replace(/^.*$/, ul ? 'தேதி' : 'Date')}">
        <button class="btn" id="pnext" aria-label="${ul ? 'அடுத்த நாள்' : 'Next day'}">›</button>
        <button class="btn" id="ptoday">${T('today')}</button>
      </div>
    </section>
    <div id="pout"><div class="spinner"></div></div>`);
  const draw = () => {
    const pl = settings.pPlace || DEFAULT_PPLACE;
    $('#pout').innerHTML = panchangHTML(pl, pDate.y, pDate.m, pDate.d, ul);
  };
  const shift = (days) => { const t = Date.UTC(pDate.y, pDate.m - 1, pDate.d) + days * 864e5; const d = new Date(t); pDate = { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate() }; viewPanchang(); };
  $('#pprev').onclick = () => shift(-1);
  $('#pnext').onclick = () => shift(1);
  $('#ptoday').onclick = () => { pDate = ymdIn((settings.pPlace || DEFAULT_PPLACE).tz); viewPanchang(); };
  $('#pday').onchange = (e) => { const [y, m, d] = e.target.value.split('-').map(Number); if (y && m && d) { pDate = { y, m, d }; viewPanchang(); } };
  // place search: built-in list first, online results added when available
  let seq = 0, timer = null, cur = [];
  const show = (list) => {
    cur = list;
    if (!$('#psugg')) return;
    $('#psugg').innerHTML = list.map((p, i) => `<li data-i="${i}">${esc(p.label ? p.label[ul] || p.label[0] : placeLabel(p, ul))}</li>`).join('');
    $$('#psugg li').forEach((li) => { li.onclick = () => {
      const p = cur[+li.dataset.i];
      settings.pPlace = { en: p.label ? p.label[0] : placeLabel(p, 0), ta: p.label ? p.label[1] : placeLabel(p, 1), lat: p.lat, lon: p.lon, tz: p.tz };
      saveSettings(); viewPanchang();
    }; });
  };
  $('#pplace').addEventListener('focus', (e) => e.target.select());
  $('#pplace').addEventListener('input', (e) => {
    const q = e.target.value.trim(); const my = ++seq; clearTimeout(timer);
    if ([...q].length < 3) { show([]); return; }
    const off = searchPlaces(q, 8); show(off);
    timer = setTimeout(async () => {
      try {
        const lang = /[஀-௿]/.test(q) ? 'ta' : 'en';
        const r = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=10&language=${lang}&format=json`);
        const j = await r.json(); if (my !== seq) return;
        const plain = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').normalize('NFC');
        const on = (j.results || []).filter((x) => x.timezone).sort((a, b) => (b.country_code === 'IN') - (a.country_code === 'IN')).map((x) => {
          const parts = [plain(x.name), plain(x.admin2 || ''), plain(x.admin1 || ''), x.country_code !== 'IN' ? plain(x.country) : ''].filter(Boolean);
          const lab = [...new Set(parts)].join(', ');
          return { lat: x.latitude, lon: x.longitude, tz: x.timezone, label: [lab, lab] };
        }).filter((o) => !off.some((p) => Math.abs(p.lat - o.lat) < 0.05 && Math.abs(p.lon - o.lon) < 0.05));
        show([...off, ...on].slice(0, 12));
      } catch (err) { /* offline: built-in list only */ }
    }, 350);
  });
  setTimeout(() => { if ($('#pout')) draw(); }, 10);
}

function panchangHTML(place, y, m, d, ul) {
  const p = dayPanchang(y, m, d, place.lat, place.lon, place.tz);
  const tz = place.tz;
  const day0 = Date.UTC(y, m - 1, d);
  const tm = (dt) => {
    if (!dt) return '—';
    const s2 = dt.toLocaleTimeString(ul ? 'ta-IN' : 'en-IN', { timeZone: tz, hour: '2-digit', minute: '2-digit' });
    const ld = ymdIn(tz, dt); const diff = Math.round((Date.UTC(ld.y, ld.m - 1, ld.d) - day0) / 864e5);
    return diff === 0 ? s2 : `${s2} <span class="muted small">(${diff > 0 ? (ul ? 'மறுநாள்' : 'next day') : (ul ? 'முந்தைய நாள்' : 'prev. day')})</span>`;
  };
  const span = (x) => `${tm(x.start)} – ${tm(x.end)}`;
  const till = (list, name) => list.map((x, i) => `${i ? '<br>' : ''}<b>${name(x)}</b> ${x.until ? `<span class="muted">${ul ? 'வரை' : 'till'} ${tm(x.until)}</span>` : ''}`).join('');
  const tithiName = (x) => (x.raw === 29 ? AMAVASYA[ul] : `${TITHI[x.raw % 15][ul]} · ${PAKSHA[x.raw < 15 ? 0 : 1][ul].split(' (')[0]}`);
  let tamilLine = '';
  if (p.tamil) {
    const startYear = (m <= 4 && p.tamil.month >= 8) ? y - 1 : y;
    const yi = (((startYear - 1987) % 60) + 60) % 60;
    tamilLine = ul ? `${TAMIL_YEAR[yi][1]} வருடம் · ${TAMIL_MONTH[p.tamil.month][1]} ${p.tamil.day}` : `${TAMIL_YEAR[yi][0]} year · ${TAMIL_MONTH[p.tamil.month][0]} ${p.tamil.day}`;
  }
  const gd = new Date(day0);
  const dateLine = `${gd.getUTCDate()} ${MONTHS_FULL[m - 1][ul]} ${y} · ${VAARA[p.weekday][ul]}`;
  const chandra = p.moonRasi.map((x) => `${RASI[(x.index + 5) % 12][ul].split(' (')[0]}${x.until ? ` <span class="muted">(${ul ? 'வரை' : 'till'} ${tm(x.until)})</span>` : ''}`).join('<br>');
  return `<section class="card hl">
      <p class="big">${dateLine}</p>
      ${tamilLine ? `<p><b>${tamilLine}</b></p>` : ''}
      <p class="muted small">${esc(ul ? place.ta || place.en : place.en)}</p>
      <div class="grid3">
        <div><span class="muted">${T('sunrise')}</span><b>${tm(p.sunrise)}</b></div>
        <div><span class="muted">${ul ? 'சூரிய அஸ்தமனம்' : 'Sunset'}</span><b>${tm(p.sunset)}</b></div>
        <div><span class="muted">${ul ? 'சூரியன்' : 'Sun in'}</span><b>${RASI[p.sunRasi][ul].split(' (')[0]}</b></div>
      </div>
    </section>
    <section class="card"><h3>${ul ? 'பஞ்சாங்கம்' : 'Panchangam'}</h3>
      <table class="kv">
        <tr><th>${T('tithi')}</th><td>${till(p.tithi, tithiName)}</td></tr>
        <tr><th>${T('star').split(' (')[0]}</th><td>${till(p.nak, (x) => NAK[x.index][ul])}</td></tr>
        <tr><th>${T('yoga')}</th><td>${till(p.yoga, (x) => YOGA[x.index][ul])}</td></tr>
        <tr><th>${T('karana')}</th><td>${till(p.karana, (x) => KARANA[x.index][ul])}</td></tr>
        <tr><th>${ul ? 'சந்திரன்' : 'Moon in'}</th><td>${till(p.moonRasi, (x) => RASI[x.index][ul].split(' (')[0])}</td></tr>
      </table>
    </section>
    <section class="card"><h3>${ul ? 'நேரங்கள்' : 'Timings'}</h3>
      <table class="kv">
        <tr><th>${ul ? 'ராகு காலம்' : 'Rahu kalam'}</th><td class="bad"><b>${span(p.rahu)}</b></td></tr>
        <tr><th>${ul ? 'எமகண்டம்' : 'Yamagandam'}</th><td class="bad"><b>${span(p.yama)}</b></td></tr>
        <tr><th>${ul ? 'குளிகை' : 'Kuligai'}</th><td><b>${span(p.gulika)}</b></td></tr>
        <tr><th>${ul ? 'அபிஜித் முகூர்த்தம்' : 'Abhijit muhurtham'}</th><td class="ok"><b>${span(p.abhijit)}</b></td></tr>
      </table>
    </section>
    <section class="card"><h3>${ul ? 'சந்திராஷ்டமம்' : 'Chandrashtamam'}</h3>
      <p class="muted small">${ul ? 'இன்று கீழ்க்கண்ட ராசிக்காரர்களுக்குச் சந்திராஷ்டமம்; முக்கியக் காரியங்களைத் தவிர்க்கவும்.' : 'People of these rasis have Chandrashtamam today; avoid starting important work.'}</p>
      <p><b>${chandra}</b></p>
    </section>
    <p class="muted small center">${ul ? 'நேரங்கள் தேர்ந்தெடுத்த ஊரின் உள்ளூர் நேரம். லஹிரி அயனாம்சம், திருக்கணித முறை.' : 'Times are local to the chosen town. Lahiri ayanamsa, Thirukanitha (drik) method.'}</p>`;
}

// ---------------------------------------------------------------- settings
function viewSettings() {
  shell(T('settings'), `<section class="card">
      <label>${T('appLang')}</label>${langPicker('ul', settings.ul)}
      <label>${T('predLang')}</label>${langPicker('pl', settings.pl)}
    </section>
    <a class="btn wide" href="#/about">ℹ️ ${settings.ul ? 'உதவி & செயலி பற்றி' : 'Help & about the app'}</a>
    <section class="card"><p>${T('privacy')}</p><button class="btn danger" id="wipe">${T('deleteAll')}</button></section>
    ${disclaimerHTML(settings.ul)}
    <p class="muted center small">${T('version')} ${VERSION} · Lahiri · Vimshottari</p>`);
  wireSeg(app, (name, v) => { settings[name] = +v; saveSettings(); cache.clear(); if (name === 'ul') render(); });
  $('#wipe').onclick = () => { if (confirm(T('deleteAll') + '?')) { profiles = []; saveProfiles(); cache.clear(); go('#/home'); } };
}

render();
// expose for automated tests
window.__jt = { computeChart, analyze, PLANET };
