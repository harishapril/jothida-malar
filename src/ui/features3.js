// Name palan (numerology of the name).
import { S } from './i18n.js';
import { esc } from './views.js';
import { PLANET } from '../data/names.js';
import { PLANET_INFO } from '../data/content.js';
import { relation } from '../engine/consts.js';

const t = (k, l) => S[k][l];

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
