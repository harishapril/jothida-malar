// Palmistry (guided reading) and Name palan (numerology of the name).
import { S } from './i18n.js';
import { esc } from './views.js';
import { PLANET } from '../data/names.js';
import { PLANET_INFO } from '../data/content.js';
import { relation } from '../engine/consts.js';

const t = (k, l) => S[k][l];

// ================================================================ PALMISTRY
import { PALM } from '../data/palm.js';
export { PALM };

/** A schematic right palm with the main lines drawn in their colours. `hi` = section key to highlight. */
export function palmSVG(hi, ul, mirror = false) {
  const c = Object.fromEntries(PALM.map((s) => [s.key, s.colour]));
  const whole = hi === 'shape' || hi === 'mount';
  const op = (k) => (hi && !whole && hi !== k ? 0.22 : whole ? 0.5 : 1);
  const w = (k) => (hi === k ? 5 : 3.2);
  const lbl = (x, y, txt, k) => `<text x="${x}" y="${y}" class="pl-t" fill="${c[k]}" opacity="${op(k)}">${txt}</text>`;
  const N = (k) => PALM.find((s) => s.key === k).title[ul].split(' (')[0];
  return `<svg viewBox="0 0 300 380" class="palm-svg" role="img" aria-label="${ul ? 'கைரேகை வரைபடம்' : 'Palm diagram'}"><g${mirror ? ' transform="translate(300,0) scale(-1,1)"' : ''}>
    <path stroke-width="${hi === 'shape' ? 4 : 2}" d="M70 360 C60 300 52 250 55 205 L40 120 C36 100 60 92 66 112 L84 180 L82 70 C82 48 108 48 108 70 L112 165 L120 50 C121 26 148 27 147 52 L144 165 L160 62 C163 40 189 44 186 66 L174 175 L200 110 C208 92 232 100 225 122 L196 235 C188 290 196 330 200 360 Z" fill="#fbe9d4" stroke="#c9a46a"/>
    <path d="M207 268 C230 225 262 205 280 192 C284 214 270 250 235 290 Z" fill="#fbe9d4" stroke="#c9a46a" stroke-width="2" transform="translate(-6,-8)"/>
    <path d="M190 262 C170 270 135 300 132 356" stroke="${c.life}" stroke-width="${w('life')}" fill="none" stroke-linecap="round" opacity="${op('life')}"/>
    <path d="M60 192 C95 180 140 178 186 196" stroke="${c.heart}" stroke-width="${w('heart')}" fill="none" stroke-linecap="round" opacity="${op('heart')}"/>
    <path d="M190 236 C150 230 110 236 70 262" stroke="${c.head}" stroke-width="${w('head')}" fill="none" stroke-linecap="round" opacity="${op('head')}"/>
    <path d="M118 356 C120 300 124 240 128 176" stroke="${c.fate}" stroke-width="${w('fate')}" fill="none" stroke-linecap="round" opacity="${op('fate')}"/>
    <path d="M100 300 C98 260 96 220 94 180" stroke="${c.sun}" stroke-width="${w('sun')}" fill="none" stroke-linecap="round" stroke-dasharray="${hi === 'sun' ? '0' : '6 4'}" opacity="${op('sun')}"/>
    <path d="M57 150 L72 152 M56 160 L70 161" stroke="${c.marriage}" stroke-width="${w('marriage')}" stroke-linecap="round" opacity="${op('marriage')}"/>
    ${hi === 'mount' ? `<g fill="${c.mount}" opacity=".85" font-size="11" font-weight="700">
      <circle cx="166" cy="170" r="7"/><circle cx="133" cy="162" r="7"/><circle cx="98" cy="166" r="7"/><circle cx="72" cy="172" r="7"/>
      <circle cx="165" cy="315" r="9"/><circle cx="82" cy="318" r="9"/><circle cx="74" cy="232" r="7"/><circle cx="190" cy="212" r="7"/></g>` : ''}
    </g>${hi && !whole ? `<text x="150" y="16" text-anchor="middle" class="pl-t" fill="${c[hi]}">${N(hi)}</text>` : ''}
  </svg>`;
}

export function palmReadingHTML(sel, ul, pl) {
  const picked = PALM.filter((s) => sel[s.key] !== undefined);
  if (!picked.length) return '';
  return `<section class="card"><h3>${ul ? 'உங்கள் கைரேகைப் பலன்' : 'Your palm reading'}</h3>
    ${picked.map((s) => { const o = s.opts[sel[s.key]]; return `<div class="yoga" style="border-left:4px solid ${s.colour}"><h4>${s.title[ul]}: ${o[0][ul]}</h4><p>${esc(o[1][pl])}</p></div>`; }).join('')}
    <p class="muted small">${ul ? 'கைரேகை ஒரு பாரம்பரியக் கலை; இது ஆர்வத்துக்கும் வழிகாட்டலுக்கும் மட்டுமே. ஆண்கள் வலது கை, பெண்கள் இடது கை பார்ப்பது வழக்கம் (சிலர் வலது கையையே பார்ப்பர்).' : 'Palmistry is a traditional art — this is for interest and guidance only. Traditionally the right hand is read for men and the left for women (many read the right hand for everyone).'}</p></section>`;
}

// ================================================================ NAME PALAN
const CHALDEAN = { a: 1, i: 1, j: 1, q: 1, y: 1, b: 2, k: 2, r: 2, c: 3, g: 3, l: 3, s: 3, d: 4, m: 4, t: 4, e: 5, h: 5, n: 5, x: 5, u: 6, v: 6, w: 6, o: 7, z: 7, f: 8, p: 8 };
const NUM_PLANET = { 1: 0, 2: 1, 3: 4, 4: 7, 5: 3, 6: 5, 7: 8, 8: 6, 9: 2 };
const reduce = (n) => { while (n > 9) n = String(n).split('').reduce((a, d) => a + +d, 0); return n; };
const SOUL = {
  1: ['Inside, you want to lead and be independent.', 'உள்ளத்தில் தலைமை தாங்கவும் சுதந்திரமாக இருக்கவும் விரும்புகிறீர்கள்.'],
  2: ['Inside, you long for harmony, love and a peaceful home.', 'உள்ளத்தில் இணக்கம், அன்பு, அமைதியான வீட்டை விரும்புகிறீர்கள்.'],
  3: ['Inside, you want to learn, teach and express yourself.', 'உள்ளத்தில் கற்கவும் கற்பிக்கவும் உங்களை வெளிப்படுத்தவும் விரும்புகிறீர்கள்.'],
  4: ['Inside, you want order, security and something lasting to build.', 'உள்ளத்தில் ஒழுங்கு, பாதுகாப்பு, நீடித்த ஒன்றை உருவாக்க விரும்புகிறீர்கள்.'],
  5: ['Inside, you crave freedom, variety and new experiences.', 'உள்ளத்தில் சுதந்திரம், பல்வகை, புதிய அனுபவங்களை விரும்புகிறீர்கள்.'],
  6: ['Inside, you want to care for family and create beauty and comfort.', 'உள்ளத்தில் குடும்பத்தைப் பேணவும் அழகும் சுகமும் உருவாக்கவும் விரும்புகிறீர்கள்.'],
  7: ['Inside, you seek truth, spiritual depth and quiet time.', 'உள்ளத்தில் உண்மை, ஆன்மிக ஆழம், அமைதியான நேரத்தைத் தேடுகிறீர்கள்.'],
  8: ['Inside, you want achievement, stability and respect earned by work.', 'உள்ளத்தில் சாதனை, நிலைத்தன்மை, உழைப்பால் பெறும் மதிப்பை விரும்புகிறீர்கள்.'],
  9: ['Inside, you want to serve, protect and fight for what is right.', 'உள்ளத்தில் சேவை செய்யவும் பாதுகாக்கவும் நியாயத்துக்காகப் போராடவும் விரும்புகிறீர்கள்.'],
};
const OUTER = {
  1: ['Others see you as confident and in charge.', 'பிறர் உங்களைத் தன்னம்பிக்கையும் தலைமையும் உள்ளவராகக் காண்கிறார்கள்.'],
  2: ['Others see you as gentle, kind and easy to talk to.', 'பிறர் உங்களை மென்மையான, அன்பான, எளிதில் பேசக்கூடியவராகக் காண்கிறார்கள்.'],
  3: ['Others see you as wise, cheerful and well-spoken.', 'பிறர் உங்களை அறிவுள்ள, மகிழ்ச்சியான, நன்கு பேசுபவராகக் காண்கிறார்கள்.'],
  4: ['Others see you as different, practical and hard-working.', 'பிறர் உங்களை வித்தியாசமான, நடைமுறை அறிவுள்ள, கடின உழைப்பாளியாகக் காண்கிறார்கள்.'],
  5: ['Others see you as smart, lively and quick.', 'பிறர் உங்களைப் புத்திசாலி, சுறுசுறுப்பானவராகக் காண்கிறார்கள்.'],
  6: ['Others see you as attractive, friendly and graceful.', 'பிறர் உங்களைக் கவர்ச்சியான, நட்பான, நளினமானவராகக் காண்கிறார்கள்.'],
  7: ['Others see you as calm, deep and a little mysterious.', 'பிறர் உங்களை அமைதியான, ஆழ்ந்த, சற்று மர்மமானவராகக் காண்கிறார்கள்.'],
  8: ['Others see you as serious, reliable and strong.', 'பிறர் உங்களைத் தீவிரமான, நம்பகமான, வலிமையானவராகக் காண்கிறார்கள்.'],
  9: ['Others see you as brave, energetic and direct.', 'பிறர் உங்களைத் துணிவான, ஆற்றல் மிக்க, நேரடியானவராகக் காண்கிறார்கள்.'],
};
const INITIAL = {
  1: ['Your first letter gives initiative and a strong start in whatever you do.', 'உங்கள் முதல் எழுத்து எந்தக் காரியத்திலும் முன்முயற்சியும் வலுவான தொடக்கமும் தரும்.'],
  2: ['Your first letter brings a cooperative, peace-making touch.', 'உங்கள் முதல் எழுத்து ஒத்துழைப்பும் சமாதானம் செய்யும் தன்மையும் தரும்.'],
  3: ['Your first letter brings optimism and a gift with words.', 'உங்கள் முதல் எழுத்து நம்பிக்கையும் சொல்வன்மையும் தரும்.'],
  4: ['Your first letter brings method and determination.', 'உங்கள் முதல் எழுத்து ஒழுங்கும் மன உறுதியும் தரும்.'],
  5: ['Your first letter brings adaptability and quick thinking.', 'உங்கள் முதல் எழுத்து எதற்கும் ஏற்ப மாறும் தன்மையும் விரைவான சிந்தனையும் தரும்.'],
  6: ['Your first letter brings charm and a love of harmony.', 'உங்கள் முதல் எழுத்து கவர்ச்சியும் இணக்க விருப்பமும் தரும்.'],
  7: ['Your first letter brings depth and intuition.', 'உங்கள் முதல் எழுத்து ஆழமும் உள்ளுணர்வும் தரும்.'],
  8: ['Your first letter brings patience and staying power.', 'உங்கள் முதல் எழுத்து பொறுமையும் நிலைத்து நிற்கும் சக்தியும் தரும்.'],
};
const isVowel = (ch) => 'aeiou'.includes(ch);

/** latin: name already in English letters (Tamil names are transliterated by the caller). */
export function namePalan(latin, d, m, y) {
  const letters = String(latin || '').toLowerCase().replace(/[^a-z]/g, '');
  if (!letters) return null;
  const sum = (arr) => arr.reduce((a, ch) => a + (CHALDEAN[ch] || 0), 0);
  const total = sum([...letters]);
  const vowels = [...letters].filter(isVowel), cons = [...letters].filter((x) => !isVowel(x));
  const res = { letters, total, name: reduce(total), soul: vowels.length ? reduce(sum(vowels)) : null, outer: cons.length ? reduce(sum(cons)) : null, initial: CHALDEAN[letters[0]] };
  if (d) {
    res.birth = reduce(d);
    res.destiny = reduce([...`${d}${m}${y}`].reduce((a, x) => a + +x, 0));
    const rel = (a, b) => (a === b ? 'own' : relation(NUM_PLANET[a], NUM_PLANET[b]));
    res.matchBirth = rel(res.birth, res.name); res.matchDestiny = rel(res.destiny, res.name);
    // suggest target totals: name numbers friendly to both birth and destiny numbers
    res.good = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => ['own', 'friend'].includes(rel(res.birth, n)) && rel(res.destiny, n) !== 'enemy');
  }
  return res;
}
const MATCH = {
  own: ['Excellent — same number', 'மிகச் சிறப்பு — ஒரே எண்'], friend: ['Good — friendly numbers', 'நன்று — நட்பு எண்கள்'],
  neutral: ['Average — neutral', 'சராசரி — சம எண்கள்'], enemy: ['Not in harmony', 'பொருத்தம் குறைவு'],
};
export function namePalanHTML(r, ul, pl, original) {
  if (!r) return `<p class="muted small">${t('numNoName', ul)}</p>`;
  const P = (n) => PLANET[NUM_PLANET[n]][ul];
  const cls = (m) => (m === 'own' || m === 'friend' ? 'good' : m === 'enemy' ? 'warn' : '');
  return `<section class="card"><h3>${ul ? 'பெயர் பலன்' : 'Name palan'}: ${esc(original)}</h3>
    ${original.toLowerCase().replace(/[^a-z]/g, '') !== r.letters ? `<p class="note small">${ul ? 'ஆங்கில எழுத்தில்' : 'In English letters'}: <b>${esc(r.letters.toUpperCase())}</b>. ${ul ? 'எண் கணிதம் ஆங்கில எழுத்துக்கூட்டலைப் பொறுத்தது — சான்றிதழில் உள்ளபடி ஆங்கிலத்தில் எழுதினால் சரியான எண் கிடைக்கும்.' : 'Numerology depends on the English spelling — type the name as it is spelled in English (e.g. on certificates) for the exact number.'}</p>` : ''}
    <div class="yoga good"><h4>${t('numName', ul)}: <span class="numbig">${r.name}</span> (${r.total}) · ${P(r.name)}</h4><p>${esc(PLANET_INFO[NUM_PLANET[r.name]].nature[pl])}</p></div>
    <table class="kv">
      ${r.soul ? `<tr><th>${ul ? 'உள்ளுணர்வு எண் (உயிரெழுத்துகள்)' : 'Soul number (vowels)'}</th><td><b>${r.soul}</b> — ${esc(SOUL[r.soul][pl])}</td></tr>` : ''}
      ${r.outer ? `<tr><th>${ul ? 'வெளித்தோற்ற எண் (மெய்யெழுத்துகள்)' : 'Outer number (consonants)'}</th><td><b>${r.outer}</b> — ${esc(OUTER[r.outer][pl])}</td></tr>` : ''}
      <tr><th>${ul ? 'முதல் எழுத்து' : 'First letter'}</th><td><b>${r.letters[0].toUpperCase()} = ${r.initial}</b> — ${esc(INITIAL[r.initial][pl])}</td></tr>
    </table>
    ${r.birth ? `<h4>${ul ? 'பிறந்த தேதியுடன் பொருத்தம்' : 'Harmony with the date of birth'}</h4>
      <div class="yoga ${cls(r.matchBirth)}"><p>${t('numBirth', ul)} <b>${r.birth}</b> (${P(r.birth)}) ↔ ${t('numName', ul)} <b>${r.name}</b>: <b>${MATCH[r.matchBirth][ul]}</b></p>
      <p>${t('numDestiny', ul)} <b>${r.destiny}</b> (${P(r.destiny)}) ↔ ${t('numName', ul)} <b>${r.name}</b>: <b>${MATCH[r.matchDestiny][ul]}</b></p></div>
      <p class="small">${ul ? 'இவருக்குப் பொருத்தமான பெயர் எண்கள்' : 'Name numbers that suit this person'}: <b>${r.good.join(', ')}</b>${r.good.includes(r.name) ? (ul ? ' — தற்போதைய பெயர் பொருத்தமாக உள்ளது.' : ' — the present name already suits.') : (ul ? ' — எழுத்துக்கூட்டலைச் சிறிது மாற்றி இந்த எண்களில் ஒன்றைப் பெறலாம்.' : ' — a small spelling change can bring the name to one of these.')}</p>` : ''}
    <p class="muted small">${t('numMethod', ul)}</p></section>`;
}

// ================================================================ PALM PHOTO
/** Load a photo file, downscale it (longest side `max`) and return a JPEG data URL. Orientation from EXIF is honoured by the browser. */
export function loadPhoto(file, max = 1100) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('image')); };
    img.src = url;
  });
}

/** "Line boost": grey-scale high-pass filter that makes palm creases stand out as dark lines on a light background. */
export function enhancePalm(dataUrl) {
  return new Promise((res) => {
    const img = new Image();
    img.onload = () => {
      const w = img.naturalWidth, h = img.naturalHeight;
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const g = c.getContext('2d', { willReadFrequently: true });
      g.drawImage(img, 0, 0);
      const src = g.getImageData(0, 0, w, h);
      // blurred copy = local average brightness
      const b = document.createElement('canvas'); b.width = w; b.height = h;
      const bg = b.getContext('2d', { willReadFrequently: true });
      const r = Math.max(4, Math.round(Math.max(w, h) / 90));
      let blurred;
      if ('filter' in bg) { bg.filter = `blur(${r}px)`; bg.drawImage(img, 0, 0); blurred = bg.getImageData(0, 0, w, h).data; }
      else { // fallback: scale down and up
        const s = document.createElement('canvas'); s.width = Math.max(1, w >> 4); s.height = Math.max(1, h >> 4);
        s.getContext('2d').drawImage(img, 0, 0, s.width, s.height); bg.imageSmoothingEnabled = true; bg.drawImage(s, 0, 0, w, h);
        blurred = bg.getImageData(0, 0, w, h).data;
      }
      const d = src.data;
      const lum = (a, i) => 0.3 * a[i] + 0.59 * a[i + 1] + 0.11 * a[i + 2];
      for (let i = 0; i < d.length; i += 4) {
        const v = lum(d, i) - lum(blurred, i);            // negative where a crease is darker than its surroundings
        const o = Math.max(0, Math.min(255, 235 + v * 5.5)); // light background, dark lines
        d[i] = o; d[i + 1] = o * 0.96; d[i + 2] = o * 0.9; // warm paper tint
      }
      g.putImageData(src, 0, 0);
      res(c.toDataURL('image/jpeg', 0.85));
    };
    img.src = dataUrl;
  });
}

/** Full palm report body (for screen and PDF). */
export function palmReportBody(sel, ul, pl, photo, name, dateStr, hand) {
  const L = (k) => S[k][ul];
  return `<div class="report">
    <header class="rhead"><div class="om">ॐ</div><h1>${ul ? 'கைரேகை பலன் அறிக்கை' : 'Palm Reading Report'}</h1>
      ${name ? `<p class="rname">${esc(name)}</p>` : ''}<p class="muted small">${L('generatedBy')} · ${dateStr}</p></header>
    ${photo ? `<section class="card center"><img src="${photo}" alt="" style="max-width:62%;border-radius:10px;border:1px solid #e6d6b8"><p class="muted small">${hand === 'L' ? (ul ? 'இடது கை' : 'Left hand') : (ul ? 'வலது கை' : 'Right hand')}</p></section>` : ''}
    ${palmReadingHTML(sel, ul, pl)}</div>`;
}
