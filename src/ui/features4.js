// Screens: Family Bond, Career, Marriage, Love & Proposals (from a saved horoscope).
import { esc } from './views.js';
import { PLANET, RASI, MONTHS_FULL } from '../data/names.js';
import { PLANET_INFO } from '../data/content.js';
import { areaText, ord, fmtD, fmtMY } from '../engine/predict.js';
import { familyBond, careerInfo, marriageInfo, loveInfo } from '../engine/life.js';
import {
  LIFE_TITLE, FAMILY_REL, NOW_TEXT, CAREER_STYLE, CAREER_WHY, CAREER_GOVT, CAREER_ABROAD, SPOUSE_NATURE, DIRECTION,
  MARRIAGE_DELAY, MARRIAGE_EARLY, NODE_DOSHA, LOVE_LEVEL, LOVE_WHY, ROMANCE, LIFE_NOTE,
} from '../data/life.js';

const stars = (n) => `<span class="stars">${'★'.repeat(n)}<span class="off">${'★'.repeat(5 - n)}</span></span>`;
const rn = (r, ul) => RASI[r][ul].split(' (')[0];
const pn = (id, ul) => PLANET[id][ul];
const badge = (level, ul) => {
  const t = { good: ['Strong', 'வலுவானது'], mixed: ['Average', 'நடுத்தரம்'], weak: ['Needs care', 'கவனம் தேவை'] }[level];
  return `<span class="badge b-${level}">${t[ul]}</span>`;
};

function nowBlock(now, ul, pl) {
  return `<div class="yoga ${now.level === 'good' ? 'good' : now.level === 'weak' ? 'warn' : ''}">
    <h4>${ul ? 'இப்போது நடக்கும் காலம்' : 'Period running now'}: ${pn(now.md, ul)} ${ul ? 'தசை' : 'dasa'} – ${pn(now.ad, ul)} ${ul ? 'புக்தி' : 'bhukti'}</h4>
    <p>${esc(NOW_TEXT[now.level][pl])}</p>
    <p class="muted small">${ul ? `புக்தி முடிவு: ${fmtD(now.adEnd, 1)} · தசை முடிவு: ${fmtD(now.mdEnd, 1)}` : `Bhukti ends ${fmtD(now.adEnd, 0)} · dasa ends ${fmtD(now.mdEnd, 0)}`}</p></div>`;
}
function windowsBlock(wins, ul, title, emptyText) {
  return `<section class="card"><h3>${title}</h3>
    ${wins.length ? `<ul class="plist">${wins.map((w) => `<li><b>${fmtMY(w.start, ul)} – ${fmtMY(w.end, ul)}</b> <span class="muted small">(${pn(w.md, ul)} – ${pn(w.ad, ul)})</span></li>`).join('')}</ul>
      <p class="muted small">${ul ? 'தசா புக்தியும் குரு சஞ்சாரமும் சேர்ந்து சாதகமாக இருக்கும் காலங்கள்.' : 'Periods when the dasa-bhukti and Jupiter\'s transit support this together.'}</p>`
    : `<p class="muted">${emptyText}</p>`}</section>`;
}
const note = (pl) => `<p class="muted small">${esc(LIFE_NOTE[pl])}</p>`;
const timeNote = (c, ul) => (c.timeKnown ? '' : `<p class="note small">${ul ? 'பிறந்த நேரம் தெரியாததால் சந்திர லக்னம் கொண்டு கணக்கிடப்பட்டது.' : 'Birth time unknown — worked out from the Moon sign (Chandra lagna).'}</p>`);

// ---------------------------------------------------------------- family bond
export function familyHTML(an, ul, pl) {
  const f = familyBond(an);
  return `${timeNote(an.chart, ul)}
    <section class="card center"><h3>${ul ? 'குடும்ப பந்தம் — மொத்தம்' : 'Family bond — overall'}</h3>
      <p class="big">${stars(Math.max(1, Math.min(5, Math.round((f.overall - 22) / 13))))}</p>${badge(f.level, ul)}</section>
    <section class="card">${f.rels.map((r) => {
      const F = FAMILY_REL[r.key];
      return `<div class="lrow"><div class="lrow-h"><b>${F.title[ul]}</b><span>${stars(r.stars)}</span></div>
        <p>${esc(F[r.level][pl])}</p>
        <p class="muted small">${ul ? `${ord(r.house, 1)} வீடு · அதிபதி ${pn(r.lord, 1)}` : `${ord(r.house, 0)} house · lord ${pn(r.lord, 0)}`}${r.occ.length ? (ul ? ` · இங்கே ${r.occ.map((id) => pn(id, 1)).join(', ')}` : ` · here: ${r.occ.map((id) => pn(id, 0)).join(', ')}`) : ''}</p></div>`;
    }).join('')}</section>
    <section class="card">${nowBlock(f.now, ul, pl)}${note(pl)}</section>`;
}

// ---------------------------------------------------------------- career
export function careerHTML(an, ul, pl) {
  const k = careerInfo(an);
  const why = (arr) => (arr.length ? `<span class="muted small">(${arr.map((x) => CAREER_WHY[x][ul]).join(', ')})</span>` : '');
  return `${timeNote(an.chart, ul)}
    <section class="card"><h3>${ul ? 'தொழில் நிலை' : 'Career strength'} ${badge(k.career.level, ul)}</h3>
      <p>${stars(k.career.stars)}</p><p>${esc(areaText(an, k.career, pl))}</p></section>
    <section class="card"><h3>${ul ? 'வேலையா, தொழிலா?' : 'Job or business?'}</h3>
      <p><b>${esc(CAREER_STYLE[k.style][pl])}</b></p>
      ${k.biz.length ? `<p class="small">${ul ? 'வணிக அறிகுறிகள்' : 'Business signs'}: ${why(k.biz)}</p>` : ''}
      ${k.job.length ? `<p class="small">${ul ? 'வேலை அறிகுறிகள்' : 'Job signs'}: ${why(k.job)}</p>` : ''}
      ${k.govt ? `<div class="yoga good"><p>🏛️ ${esc(CAREER_GOVT[pl])}</p></div>` : ''}
      ${k.abroad ? `<div class="yoga good"><p>✈️ ${esc(CAREER_ABROAD[pl])} ${why(k.abroadWhy)}</p></div>` : ''}
      <h4>${ul ? 'பொருத்தமான துறைகள்' : 'Suitable fields'}</h4>
      <ul class="plist">${k.fieldLords.map((id) => `<li><b>${pn(id, ul)}</b>: ${esc(PLANET_INFO[id].prof[pl])}</li>`).join('')}</ul></section>
    <section class="card"><h3>${ul ? 'பணமும் செல்வமும்' : 'Money & wealth'} ${badge(k.wealth.level, ul)}</h3><p>${stars(k.wealth.stars)}</p><p>${esc(k.wealth.area[k.wealth.level][pl])}</p></section>
    <section class="card">${nowBlock(k.now, ul, pl)}</section>
    ${windowsBlock(k.windows, ul, ul ? 'வேலை / பதவி உயர்வு / தொழில் வளர்ச்சிக்கான காலங்கள்' : 'Good periods for a job, promotion or business growth', ul ? 'அடுத்த ஆண்டுகளில் தனித்துத் தெரியும் காலம் இல்லை; தொடர் முயற்சியே வெற்றி தரும்.' : 'No standout period ahead in the working years; steady effort brings results.')}
    ${note(pl)}`;
}

// ---------------------------------------------------------------- marriage
export function marriageHTML(an, ul, pl) {
  const m = marriageInfo(an);
  const c = an.chart;
  return `${timeNote(c, ul)}
    <section class="card"><h3>${ul ? 'மண வாழ்க்கை' : 'Married life'} ${badge(m.area.level, ul)}</h3>
      <p>${stars(m.area.stars)}</p><p>${esc(areaText(an, m.area, pl))}</p></section>
    <section class="card"><h3>${ul ? 'வாழ்க்கைத் துணையின் இயல்பு' : 'Nature of the life partner'}</h3>
      <p>${esc(SPOUSE_NATURE[m.l7][pl])}</p>
      <p class="muted small">${ul ? `7-ஆம் அதிபதி ${pn(m.l7, 1)} · 7-ஆம் வீடு ${rn(m.rasi7, 1)}` : `7th lord ${pn(m.l7, 0)} · 7th house ${rn(m.rasi7, 0)}`}${m.occ7.length ? (ul ? ` · 7-ல் ${m.occ7.map((id) => pn(id, 1)).join(', ')}` : ` · in the 7th: ${m.occ7.map((id) => pn(id, 0)).join(', ')}`) : ''}</p>
      <p>🧭 ${ul ? `வரன் வர வாய்ப்புள்ள திசை: <b>${DIRECTION[m.rasi7 % 4][1]}</b> (பிறந்த ஊரிலிருந்து)` : `Likely direction of the partner's place: <b>${DIRECTION[m.rasi7 % 4][0]}</b> (from the birthplace)`}</p></section>
    <section class="card"><h3>${ul ? 'திருமண காலம்' : 'When marriage tends to happen'}</h3>
      ${m.early ? `<div class="yoga good"><p>${esc(MARRIAGE_EARLY[pl])}</p></div>` : ''}
      ${m.delay.map((d) => `<div class="yoga"><p>${esc(MARRIAGE_DELAY[d][pl])}</p></div>`).join('')}
      ${!m.early && !m.delay.length ? `<p>${ul ? 'தாமதத்துக்கான சிறப்பு அறிகுறிகள் இல்லை; சாதகமான தசா புக்தியில் திருமணம் கைகூடும்.' : 'No special signs of delay; marriage comes in a supportive dasa-bhukti.'}</p>` : ''}
      ${nowBlock(m.now, ul, pl)}</section>
    ${windowsBlock(m.windows, ul, ul ? 'திருமணத்துக்குச் சாதகமான காலங்கள்' : 'Favourable periods for marriage', ul ? 'வழக்கமான திருமண வயது (20–40) முடிந்துவிட்டது அல்லது தனித்துத் தெரியும் காலம் இல்லை. திருமணமானவர்களுக்கு மேலே உள்ள மண வாழ்க்கைப் பலனைப் பார்க்கவும்.' : 'The usual marriage years (20–40) have passed, or no standout period was found. If already married, see the married-life reading above.')}
    ${(m.doshas.length || m.nodeDosha.length) ? `<section class="card"><h3>${ul ? 'தோஷங்கள்' : 'Doshas'}</h3>
      ${m.doshas.map((d) => `<div class="yoga ${d.key === 'chevvai' ? 'warn' : ''}"><p><b>${d.key === 'chevvai' ? (ul ? 'செவ்வாய் தோஷம்' : 'Chevvai dosham') : d.key === 'chevvaiCancel' ? (ul ? 'செவ்வாய் தோஷம் (நிவர்த்தி உண்டு)' : 'Chevvai dosham (cancelled)') : (ul ? 'கால சர்ப்ப தோஷம்' : 'Kala sarpa dosham')}</b> — ${ul ? 'முழு விளக்கம் ஜாதகத்தின் "யோகம் & தோஷம்" பகுதியில்.' : 'see the full explanation in the horoscope\'s Yogas & Doshas tab.'}</p></div>`).join('')}
      ${m.nodeDosha.length ? `<div class="yoga"><p>${esc(NODE_DOSHA[pl])}</p><p class="muted small">${m.nodeDosha.map(([ref, id, h]) => `${pn(id, ul)}: ${ul ? `${ref === 'L' ? 'லக்னத்திலிருந்து' : 'சந்திரனிலிருந்து'} ${h}-ஆம் இடம்` : `${ord(h, 0)} from the ${ref === 'L' ? 'lagna' : 'Moon'}`}`).join(' · ')}</p></div>` : ''}
    </section>` : ''}
    <p class="center"><a class="btn" href="#/porutham">💞 ${ul ? 'திருமணப் பொருத்தம் பார்க்க' : 'Check marriage porutham'}</a></p>
    ${note(pl)}`;
}

// ---------------------------------------------------------------- love & proposals
export function loveHTML(an, ul, pl) {
  const l = loveInfo(an);
  const lvl = { strong: 'good', moderate: 'mixed', low: 'weak' }[l.loveLevel];
  const lab = { strong: ['Strong', 'வலுவானது'], moderate: ['Moderate', 'நடுத்தரம்'], low: ['Low', 'குறைவு'] }[l.loveLevel][ul];
  const best = [...l.months].sort((a, b) => b.score - a.score).slice(0, 3).map((x) => x.date.getTime());
  return `${timeNote(an.chart, ul)}
    <section class="card"><h3>${ul ? 'காதல் இயல்பு' : 'Your nature in love'} ${badge(l.romanceLevel, ul)}</h3><p>${esc(ROMANCE[l.romanceLevel][pl])}</p></section>
    <section class="card"><h3>${ul ? 'காதல் திருமண வாய்ப்பு' : 'Chance of a love marriage'}: <span class="badge b-${lvl}">${lab}</span></h3>
      <p>${esc(LOVE_LEVEL[l.loveLevel][pl])}</p>
      ${l.why.length ? `<ul class="plist small">${l.why.map((w) => `<li>${LOVE_WHY[w][ul]}</li>`).join('')}</ul>` : ''}
      <p class="muted small">${ul ? `5-ஆம் அதிபதி (காதல்) ${pn(l.l5, 1)} · 7-ஆம் அதிபதி (திருமணம்) ${pn(l.l7, 1)}` : `5th lord (romance) ${pn(l.l5, 0)} · 7th lord (marriage) ${pn(l.l7, 0)}`}</p></section>
    <section class="card"><h3>${ul ? 'அடுத்த 12 மாதங்கள்: காதல், வரன், சந்திப்புகள்' : 'Next 12 months: love, proposals & meetings'}</h3>
      <table class="grid"><tbody>${l.months.map((x) => `<tr class="${best.includes(x.date.getTime()) ? 'hl' : ''}"><td>${MONTHS_FULL[x.date.getMonth()][ul]} ${x.date.getFullYear()}</td><td>${stars(x.stars)}</td></tr>`).join('')}</tbody></table>
      <p class="muted small">${ul ? 'உங்கள் ராசியிலிருந்து குரு, சுக்கிரன் சஞ்சாரத்தைக் கொண்டது. வண்ணமிட்ட மாதங்கள் வரன் பார்க்க, பெண் / மாப்பிள்ளை பார்க்க, முக்கியச் சந்திப்புகளுக்கு மிகச் சிறந்தவை.' : 'From Jupiter and Venus transits over your Moon sign. The highlighted months are the best for proposals, bride/groom viewing and important meetings.'}</p></section>
    <section class="card">${nowBlock(l.now, ul, pl)}</section>
    ${windowsBlock(l.windows, ul, ul ? 'காதல் / வரன் கைகூடும் காலங்கள்' : 'Periods when love or a proposal can come through', ul ? 'அடுத்த ஆண்டுகளில் தனித்துத் தெரியும் காலம் இல்லை.' : 'No standout period found in the coming years.')}
    ${note(pl)}`;
}

export const LIFE_VIEWS = { family: familyHTML, career: careerHTML, marriage: marriageHTML, love: loveHTML };
export { LIFE_TITLE };
