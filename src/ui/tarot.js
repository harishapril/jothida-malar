// Tarot screens: original card faces (SVG), spread choice, reading and analysis.
import { esc } from './views.js';
import { MAJOR, SUITS, RANKS, SPREADS } from '../data/tarot.js';
import { cardInfo, analyzeDraw } from '../engine/tarot.js';

const ROMAN = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI'];
const SUIT_COL = ['#b0581c', '#2b6a8a', '#525866', '#a77a1e'];
const RANK_TAG = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'P', 'Kn', 'Q', 'K'];

// suit symbols, centred on 0,0, about 24 units tall
const SUIT_SYM = [
  '<path d="M0 -12 V12" stroke-width="2.6"/><path d="M0 -6c-4-1-6-4-6-6 3 0 5 2 6 5M0 0c4-1 6-4 6-6-3 0-5 2-6 5M0 6c-4-1-6-3-6-5 3 0 5 2 6 4" stroke-width="1.4"/>',
  '<path d="M-8 -10h16c0 6-3 10-8 11-5-1-8-5-8-11zM0 1v7M-5 10h10" stroke-width="1.8"/>',
  '<path d="M0 -13l2 4v13h-4v-13zM-6 4h12M0 4v6M-2 11h4" stroke-width="1.6"/>',
  '<circle r="10" stroke-width="1.8"/><path d="M0-7 1.9-2.4 6.7-2.2 3-0.8 4.2 5.7 0 2.9-4.2 5.7-3-0.8-6.7-2.2-1.9-2.4z" stroke-width="1.1"/>',
];
// pip positions for 2–10 (in a 120×180 card, central area)
const PIPS = {
  2: [[60, 62], [60, 118]], 3: [[60, 56], [60, 90], [60, 124]], 4: [[42, 62], [78, 62], [42, 118], [78, 118]],
  5: [[42, 60], [78, 60], [60, 90], [42, 120], [78, 120]], 6: [[42, 58], [78, 58], [42, 90], [78, 90], [42, 122], [78, 122]],
  7: [[42, 56], [78, 56], [60, 74], [42, 92], [78, 92], [42, 124], [78, 124]], 8: [[42, 54], [78, 54], [42, 78], [78, 78], [42, 102], [78, 102], [42, 126], [78, 126]],
  9: [[42, 54], [78, 54], [42, 78], [78, 78], [60, 90], [42, 102], [78, 102], [42, 126], [78, 126]],
  10: [[42, 52], [78, 52], [60, 66], [42, 80], [78, 80], [42, 100], [78, 100], [60, 114], [42, 128], [78, 128]],
};
// simple original emblems for the 22 major arcana (drawn around 60,90)
const MAJOR_ART = [
  '<circle cx="44" cy="66" r="9"/><path d="M38 122 82 74M82 74l6-5M76 70c6 0 10 4 10 9"/><circle cx="58" cy="108" r="4"/>',
  '<path d="M44 66c0-9 16-9 16 0s16 9 16 0-16-9-16 0-16 9-16 0z"/><path d="M60 82v44M52 90h16"/><circle cx="60" cy="82" r="3"/>',
  '<path d="M36 60v66M84 60v66M30 60h12M78 60h12M30 126h12M78 126h12"/><path d="M66 78a12 12 0 1 1 0 22 9 9 0 1 0 0-22z"/>',
  '<circle cx="60" cy="98" r="12"/><path d="M60 110v16M52 118h16"/><g fill="currentColor" stroke="none"><circle cx="40" cy="64" r="2.4"/><circle cx="50" cy="58" r="2.4"/><circle cx="60" cy="56" r="2.4"/><circle cx="70" cy="58" r="2.4"/><circle cx="80" cy="64" r="2.4"/></g>',
  '<path d="M40 126V80h40v46M36 126h48M40 80l6-14 7 9 7-12 7 12 7-9 6 14"/><circle cx="60" cy="100" r="7"/>',
  '<path d="M60 58v70M48 70h24M44 82h32M40 94h40"/><path d="M50 128h20"/>',
  '<path d="M52 102c-12-8-14-24-4-26 5-1 8 3 8 6 0-3 3-7 8-6 10 2 8 18-4 26l-4 3z"/><path d="M68 106c-9-6-10-18-3-20 4-1 6 2 6 4 0-2 2-5 6-4 7 2 6 14-3 20l-3 2z" transform="translate(4 8)"/>',
  '<path d="M38 72h44l-4 30H42z"/><path d="M34 72h52M60 60v12"/><circle cx="46" cy="116" r="9"/><circle cx="74" cy="116" r="9"/>',
  '<path d="M48 62c0-6 12-6 12 0s12 6 12 0-12-6-12 0-12 6-12 0z"/><circle cx="60" cy="102" r="16"/><path d="M52 98h.1M68 98h.1M54 108c3 3 9 3 12 0"/>',
  '<path d="M52 70h16l6 10-6 10H52l-6-10z"/><path d="M60 90v36M60 58v12"/><path d="M60 76l1.5 3 3 .3-2.3 2 .7 3-2.9-1.7-2.9 1.7.7-3-2.3-2 3-.3z" fill="currentColor"/>',
  '<circle cx="60" cy="92" r="26"/><circle cx="60" cy="92" r="8"/><path d="M60 66v52M34 92h52M42 74l36 36M78 74l-36 36"/>',
  '<path d="M60 58v68M44 126h32M40 70h40"/><path d="M40 70l-8 22h16zM80 70l-8 22h16z"/><path d="M32 92c2 5 14 5 16 0M72 92c2 5 14 5 16 0"/>',
  '<path d="M40 60h40M60 60v34"/><path d="M60 94l-12 30h24z"/><circle cx="60" cy="102" r="5"/>',
  '<path d="M30 112h60"/><path d="M44 112a16 16 0 0 1 32 0"/><path d="M60 88v-8M48 92l-5-6M72 92l5-6"/><circle cx="60" cy="126" r="6"/><path d="M54 126h12M60 120v12"/>',
  '<path d="M38 70h18l-2 14h-14zM64 100h18l-2 14H66z"/><path d="M48 84c0 14 18 6 25 16"/><path d="M60 60l2 4 4 .4-3 3 .8 4-3.8-2-3.8 2 .8-4-3-3 4-.4z" fill="currentColor"/>',
  '<circle cx="48" cy="96" r="10"/><circle cx="72" cy="96" r="10"/><path d="M40 70c4 6 8 8 12 8M80 70c-4 6-8 8-12 8M60 112v14"/>',
  '<path d="M46 126V74h28v52M42 126h36M46 74l14-14 14 14"/><path d="M78 56 66 80h10l-12 24" stroke-width="2.4"/><path d="M54 92h4v8h-4z"/>',
  '<path d="M60 58l5 22 22 5-22 5-5 22-5-22-22-5 22-5z" fill="currentColor" fill-opacity=".15"/><path d="M60 58l5 22 22 5-22 5-5 22-5-22-22-5 22-5z"/><circle cx="38" cy="122" r="2.5" fill="currentColor"/><circle cx="84" cy="120" r="2.5" fill="currentColor"/><circle cx="60" cy="128" r="2" fill="currentColor"/>',
  '<path d="M70 62a18 18 0 1 0 0 30 14 14 0 1 1 0-30z"/><path d="M34 128v-18h10v18M76 128v-18h10v18"/><path d="M44 118c6-4 26-4 32 0"/>',
  '<circle cx="60" cy="90" r="16"/><path d="M60 60v10M60 110v10M30 90h10M80 90h10M39 69l7 7M74 104l7 7M39 111l7-7M74 76l7-7"/>',
  '<path d="M40 78l38-14v34L40 84z"/><path d="M40 78v6M78 64c6 4 6 30 0 34"/><path d="M44 112v14M60 108v18M76 112v14M40 126h40"/>',
  '<ellipse cx="60" cy="92" rx="22" ry="32"/><ellipse cx="60" cy="92" rx="22" ry="32" stroke-dasharray="2 5" transform="scale(1.1) translate(-5.5 -8.4)"/><circle cx="60" cy="92" r="4" fill="currentColor"/>',
];

function fitText(x, y, txt, max, size) {
  const long = txt.length * size * 0.55 > max;
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}"${long ? ` textLength="${max}" lengthAdjust="spacingAndGlyphs"` : ''}>${esc(txt)}</text>`;
}
/** One card face as SVG. lang 0/1 for the name at the bottom. */
export function cardFace(id, ul, rev = false) {
  const c = cardInfo(id);
  const col = c.major ? '#7d1a28' : SUIT_COL[c.suit];
  let art, tag, name;
  if (c.major) {
    art = `<g transform="translate(60 92) scale(1.18) translate(-60 -92)" fill="none" stroke="${col}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${MAJOR_ART[id]}</g>`;
    tag = ROMAN[id];
    name = MAJOR[id].n[ul].split(' (')[0];
  } else {
    const sym = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="${col}" stroke-linecap="round" stroke-linejoin="round" style="stroke-width:${(2.2 / s).toFixed(2)}px">${SUIT_SYM[c.suit]}</g>`;
    const pipScale = c.rank + 1 <= 4 ? 1.1 : c.rank + 1 <= 7 ? 0.95 : 0.82;
    if (c.rank === 0) art = sym(60, 92, 2.5);
    else if (c.rank <= 9) art = PIPS[c.rank + 1].map(([x, y]) => sym(x, y + 2, pipScale)).join('');
    else {
      const head = [
        '<circle cx="60" cy="70" r="9"/><path d="M48 96c0-10 24-10 24 0"/>',
        '<path d="M46 80c0-14 28-14 28 0v6H46zM46 80h28M60 66v-6"/>',
        '<path d="M44 78l6-14 10 10 10-10 6 14z"/><circle cx="60" cy="88" r="7"/>',
        '<path d="M42 80l6-18 6 10 6-14 6 14 6-10 6 18z"/><path d="M42 80h36"/>',
      ][c.rank - 10];
      art = `<g transform="translate(60 80) scale(1.35) translate(-60 -80)" fill="none" stroke="${col}" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${head}</g>${sym(60, 124, 1.3)}`;
    }
    tag = RANK_TAG[c.rank];
    name = ul ? `${SUITS[c.suit].n[1]} ${RANKS[c.rank][1]}` : `${RANKS[c.rank][0]} of ${SUITS[c.suit].n[0]}`;
  }
  return `<svg class="tcard${rev ? ' rev' : ''}" viewBox="0 0 120 180" role="img" aria-label="${esc(name)}${rev ? (ul ? ' (தலைகீழ்)' : ' (reversed)') : ''}">
    <rect x="1.5" y="1.5" width="117" height="177" rx="8" fill="#fffaf0" stroke="${col}" stroke-width="3"/>
    <rect x="7" y="7" width="106" height="166" rx="5" fill="none" stroke="#c9a14a" stroke-width="1"/>
    <path d="M15 144V62a45 26 0 0 1 90 0v82z" fill="${col}" fill-opacity=".07" stroke="${col}" stroke-opacity=".28" stroke-width="1"/>
    <g fill="#c9a14a"><circle cx="13" cy="13" r="1.6"/><circle cx="107" cy="13" r="1.6"/><circle cx="13" cy="167" r="1.6"/><circle cx="107" cy="167" r="1.6"/></g>
    <g fill="${col}" font-family="Arima, serif" font-weight="600">${fitText(60, 26, tag, 60, 14)}</g>
    ${art}
    <path d="M14 150h92" stroke="#c9a14a" stroke-width=".8"/>
    <g fill="#3a2418" font-family="Mukta Malar, sans-serif" font-weight="600">${fitText(60, 165, name, 96, 10)}</g></svg>`;
}
export const cardBack = () => `<svg class="tcard back" viewBox="0 0 120 180" aria-hidden="true">
  <rect x="1.5" y="1.5" width="117" height="177" rx="8" fill="#7d1a28" stroke="#4a0f17" stroke-width="3"/>
  <rect x="8" y="8" width="104" height="164" rx="5" fill="none" stroke="#d9b45f" stroke-width="1.2"/>
  <g fill="none" stroke="#d9b45f" stroke-width="1.2" opacity=".85"><circle cx="60" cy="90" r="26"/><circle cx="60" cy="90" r="14"/>
  <path d="M60 52l6 24 24 14-24 14-6 24-6-24-24-14 24-14z"/></g>
  <g fill="#d9b45f">${[[24, 30], [96, 30], [24, 150], [96, 150], [60, 30], [60, 150], [24, 90], [96, 90]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2"/>`).join('')}</g></svg>`;

export const cardName = (id, ul) => {
  const c = cardInfo(id);
  return c.major ? MAJOR[id].n[ul] : (ul ? `${SUITS[c.suit].n[1]} ${RANKS[c.rank][1]}` : `${RANKS[c.rank][0]} of ${SUITS[c.suit].n[0]}`);
};

// ---------------------------------------------------------------- reading texts
const TONE = {
  good: ['The cards lean favourable. The energies support your question — move ahead with confidence, doing your part well.', 'அட்டைகள் சாதகமாக உள்ளன. உங்கள் கேள்விக்கு ஆற்றல்கள் துணை நிற்கின்றன — உங்கள் பங்கைச் சரியாகச் செய்து நம்பிக்கையுடன் முன்னேறுங்கள்.'],
  mixed: ['A mixed picture: some support, some obstacles. The result depends on the choices you make from here.', 'கலவையான நிலை: சில ஆதரவும் சில தடைகளும். இனி நீங்கள் எடுக்கும் முடிவுகளைப் பொறுத்தே பலன் அமையும்.'],
  hard: ['The cards show challenges. Go slowly, prepare well and avoid hasty decisions — difficulties shown here can be worked through.', 'அட்டைகள் சவால்களைக் காட்டுகின்றன. நிதானமாக, நன்கு தயாராகி, அவசர முடிவுகளைத் தவிருங்கள் — இங்கே தெரியும் சிரமங்களைக் கடக்க முடியும்.'],
};
const NOTE = {
  fate: ['Many Major Arcana cards: this matter is driven by bigger life forces and turning points, not small day-to-day events.', 'பல முக்கிய அர்க்கானா அட்டைகள்: இந்த விஷயத்தைச் சிறு அன்றாட நிகழ்வுகள் அல்ல, பெரிய வாழ்க்கைச் சக்திகளும் திருப்புமுனைகளும் இயக்குகின்றன.'],
  everyday: ['No Major Arcana: this is an everyday matter, largely in your own hands.', 'முக்கிய அர்க்கானா இல்லை: இது அன்றாட விஷயம்; பெரும்பாலும் உங்கள் கையிலேயே உள்ளது.'],
  suit0: ['Wands dominate (Fire): the focus is work, ambition and energy — action is needed.', 'கோல்கள் அதிகம் (நெருப்பு): கவனம் வேலை, லட்சியம், ஆற்றல் மீது — செயல் தேவை.'],
  suit1: ['Cups dominate (Water): feelings, love and family are at the centre of this.', 'கிண்ணங்கள் அதிகம் (நீர்): உணர்வுகள், காதல், குடும்பம் இதன் மையத்தில் உள்ளன.'],
  suit2: ['Swords dominate (Air): worry, decisions and conflict — clear thinking and honest words will help.', 'வாள்கள் அதிகம் (காற்று): கவலை, முடிவுகள், மோதல் — தெளிவான சிந்தனையும் நேர்மையான சொற்களும் உதவும்.'],
  suit3: ['Pentacles dominate (Earth): money, job, property and health are what this is really about.', 'நாணயங்கள் அதிகம் (நிலம்): உண்மையில் இது பணம், வேலை, சொத்து, உடல்நலம் பற்றியது.'],
  blocks: ['Many reversed cards: delays or inner blocks. Things are slower than you want — patience and inner work are needed.', 'பல தலைகீழ் அட்டைகள்: தாமதங்கள் அல்லது உள் தடைகள். நீங்கள் விரும்புவதைவிட மெதுவாக நடக்கும் — பொறுமையும் சுயபரிசோதனையும் தேவை.'],
  flow: ['No reversed cards: energies are flowing freely and openly.', 'தலைகீழ் அட்டைகள் இல்லை: ஆற்றல்கள் தடையின்றி வெளிப்படையாகச் செல்கின்றன.'],
  people: ['Several court cards: other people play a key role — someone\'s help or influence matters here.', 'பல அரச அட்டைகள்: பிறர் முக்கியப் பங்கு வகிக்கின்றனர் — ஒருவரின் உதவி அல்லது தாக்கம் இங்கே முக்கியம்.'],
  aces: ['More than one Ace: strong new beginnings are on the way.', 'ஒன்றுக்கு மேற்பட்ட ஏஸ்: வலுவான புதிய தொடக்கங்கள் வருகின்றன.'],
};
const ANSWER = {
  yes: [['Yes', 'ஆம்'], ['The card supports a yes.', 'அட்டை "ஆம்" என்பதை ஆதரிக்கிறது.']],
  no: [['No', 'இல்லை'], ['The card leans towards no, or not this way.', 'அட்டை "இல்லை", அல்லது இந்த வழியில் அல்ல என்று சாய்கிறது.']],
  wait: [['Not yet — wait', 'இப்போது இல்லை — காத்திருங்கள்'], ['The answer is unclear or depends on timing; ask again later.', 'பதில் தெளிவில்லை அல்லது காலத்தைப் பொறுத்தது; பின்னர் மீண்டும் கேளுங்கள்.']],
};

export function readingHTML(r, ul, pl) {
  const sp = SPREADS[r.spread];
  const a = analyzeDraw(r.spread, r.cards);
  const when = new Date(r.at).toLocaleString(ul ? 'ta-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  const cards = r.cards.map((c, i) => {
    const d = cardInfo(c.id).data;
    const pos = sp.pos[i];
    return `<div class="tread">
      <div class="tr-card">${cardFace(c.id, ul, c.rev)}</div>
      <div class="tr-text"><p class="tr-pos">${pos[0][ul]} · <span>${pos[1][ul]}</span></p>
        <h4>${esc(cardName(c.id, ul))}${c.rev ? ` <span class="badge b-weak">${ul ? 'தலைகீழ்' : 'reversed'}</span>` : ''}</h4>
        <p class="tr-k">${esc(d.k[pl])}</p>
        <p>${esc((c.rev ? d.rev : d.up)[pl])}</p></div></div>`;
  }).join('');
  return `<section class="card">
      <h3>${sp.n[ul]}</h3>${r.q ? `<p class="tq">“${esc(r.q)}”</p>` : ''}<p class="muted small">${when}</p></section>
    ${a.answer ? `<section class="card center tans t-${a.answer}"><p class="tans-big">${ANSWER[a.answer][0][ul]}</p><p>${ANSWER[a.answer][1][pl]}</p></section>` : ''}
    <section class="card">${cards}</section>
    ${r.cards.length > 1 ? `<section class="card"><h3>${ul ? 'முழு வாசிப்பு — பகுப்பாய்வு' : 'The reading as a whole'}</h3>
      <div class="yoga ${a.toneKey === 'good' ? 'good' : a.toneKey === 'hard' ? 'warn' : ''}"><p>${esc(TONE[a.toneKey][pl])}</p></div>
      ${a.notes.map((k) => `<p>• ${esc(NOTE[k][pl])}</p>`).join('')}
      <p class="muted small">${ul ? `முக்கிய அர்க்கானா ${a.majors}/${r.cards.length} · தலைகீழ் ${a.reversed} · கோல் ${a.suitCount[0]}, கிண்ணம் ${a.suitCount[1]}, வாள் ${a.suitCount[2]}, நாணயம் ${a.suitCount[3]}` : `Major Arcana ${a.majors}/${r.cards.length} · reversed ${a.reversed} · Wands ${a.suitCount[0]}, Cups ${a.suitCount[1]}, Swords ${a.suitCount[2]}, Pentacles ${a.suitCount[3]}`}</p></section>` : ''}`;
}
export const TAROT_NOTE = ['Cards are drawn from a fairly shuffled 78-card deck, and each is read with its traditional meaning for its place in the spread. Tarot is a tool for reflection — use it alongside your own judgement, not in place of it.', 'நேர்மையாகக் கலக்கப்பட்ட 78 அட்டைகளிலிருந்து அட்டைகள் எடுக்கப்பட்டு, ஒவ்வொன்றும் அதன் இடத்துக்கான பாரம்பரியப் பொருளுடன் வாசிக்கப்படுகிறது. டாரோ சிந்தனைக்கான ஒரு கருவி — உங்கள் சொந்த முடிவுக்குப் பதிலாக அல்ல, அதனுடன் சேர்த்துப் பயன்படுத்துங்கள்.'];
