// Tamil 10-Porutham (தசவித பொருத்தம்) marriage matching from birth star (nakshatra) and Moon sign (rasi).
// Star indices 0..26 (Ashwini = 0 ... Revati = 26), rasi indices 0..11 (Mesha = 0 ... Meena = 11).
// All user-facing text is a bilingual pair: [English, Tamil].

import { NAK_GANA, NAK_YONI, YONI_ENEMY, NAK_RAJJU, VEDHA_PAIRS, RASI_LORD, relation } from './consts.js';

const KEYS = ['dina', 'gana', 'mahendra', 'streeDeergha', 'yoni', 'rasi', 'rasiAdhipathi', 'vasya', 'rajju', 'vedha'];

export const PORUTHAM_NAMES = {
  dina: ['Dina', 'தினப் பொருத்தம்'],
  gana: ['Gana', 'கணப் பொருத்தம்'],
  mahendra: ['Mahendra', 'மகேந்திரப் பொருத்தம்'],
  streeDeergha: ['Stree Deergha', 'ஸ்திரீ தீர்க்கப் பொருத்தம்'],
  yoni: ['Yoni', 'யோனிப் பொருத்தம்'],
  rasi: ['Rasi', 'ராசிப் பொருத்தம்'],
  rasiAdhipathi: ['Rasi Adhipathi', 'ராசி அதிபதிப் பொருத்தம்'],
  vasya: ['Vasya', 'வசியப் பொருத்தம்'],
  rajju: ['Rajju', 'ரஜ்ஜுப் பொருத்தம்'],
  vedha: ['Vedha', 'வேதைப் பொருத்தம்'],
};

export const PORUTHAM_MEANING = {
  dina: ['Health and well-being of the couple', 'தம்பதியரின் ஆரோக்கியமும் நலனும்'],
  gana: ['Compatibility of temperament', 'குணம் மற்றும் மனப்பாங்கின் இணக்கம்'],
  mahendra: ['Progeny and prosperity', 'சந்ததி மற்றும் செல்வச் செழிப்பு'],
  streeDeergha: ['Long-lasting welfare of the bride', 'மணமகளின் நீடித்த நலமும் மங்கல வாழ்வும்'],
  yoni: ['Physical and marital harmony', 'உடல் மற்றும் தாம்பத்திய இணக்கம்'],
  rasi: ['Growth of the family', 'குடும்ப வளர்ச்சி'],
  rasiAdhipathi: ['Mutual friendship of the Moon-sign lords', 'ராசி அதிபதிகளுக்கிடையிலான நட்பு'],
  vasya: ['Mutual attraction and influence', 'ஒருவரை ஒருவர் ஈர்க்கும் தன்மையும் செல்வாக்கும்'],
  rajju: ['Longevity of the marriage bond (the most important porutham)', 'திருமண பந்தத்தின் நீடித்த ஆயுள் (மிக முக்கியப் பொருத்தம்)'],
  vedha: ['Absence of mutual affliction between the stars', 'நட்சத்திரங்களுக்கிடையே பரஸ்பரப் பாதிப்பு இல்லாமை'],
};

export const GANA_NAMES = [
  ['Deva', 'தேவ'],
  ['Manushya', 'மனுஷ்ய'],
  ['Rakshasa', 'ராட்சச'],
];

export const YONI_NAMES = [
  ['Horse', 'குதிரை'],
  ['Elephant', 'யானை'],
  ['Sheep', 'ஆடு'],
  ['Serpent', 'பாம்பு'],
  ['Dog', 'நாய்'],
  ['Cat', 'பூனை'],
  ['Rat', 'எலி'],
  ['Cow', 'பசு'],
  ['Buffalo', 'எருமை'],
  ['Tiger', 'புலி'],
  ['Deer', 'மான்'],
  ['Monkey', 'குரங்கு'],
  ['Mongoose', 'கீரி'],
  ['Lion', 'சிங்கம்'],
];

// Rajju groups, indexed as NAK_RAJJU: 0 Pada, 1 Thodai, 2 Udhara, 3 Kandam, 4 Siro.
const RAJJU_NAMES = [
  ['Pada (foot)', 'பாத (பாதம்)'],
  ['Thodai (thigh)', 'ஊரு (தொடை)'],
  ['Udhara (waist)', 'உதர (இடுப்பு)'],
  ['Kandam (neck)', 'கண்ட (கழுத்து)'],
  ['Siro (head)', 'சிரசு (தலை)'],
];

// Planet ids 0..6 (only the seven sign-ruling planets are needed).
const PLANET_NAMES = [
  ['Sun', 'சூரியன்'],
  ['Moon', 'சந்திரன்'],
  ['Mars', 'செவ்வாய்'],
  ['Mercury', 'புதன்'],
  ['Jupiter', 'குரு'],
  ['Venus', 'சுக்கிரன்'],
  ['Saturn', 'சனி'],
];

// Vasya groups: 0 Chatushpada, 1 Manava, 2 Jalachara, 3 Vanachara, 4 Keeta.
const VASYA_NAMES = [
  ['Chatushpada (quadruped)', 'சதுஷ்பாத (நாற்கால்)'],
  ['Manava (human)', 'மானவ (மனித)'],
  ['Jalachara (water-dweller)', 'ஜலசர (நீர்வாழ்)'],
  ['Vanachara (wild animal)', 'வனசர (காட்டுவாழ்)'],
  ['Keeta (insect)', 'கீட (பூச்சி)'],
];
// Rasi (Mesha..Meena) -> Vasya group. Makara is mapped to 0 (Chatushpada) as specified for this app;
// some texts treat it as Jalachara (2), and Dhanus is treated wholly as Manava (1).
const RASI_VASYA = [0, 0, 1, 2, 3, 1, 1, 4, 1, 0, 1, 2];
// [bride group][groom group]
const VASYA_SCORE = [
  [2, 1, 1, 0, 1],
  [1, 2, 0.5, 0, 1],
  [1, 0.5, 2, 1, 1],
  [0, 0, 0, 2, 0],
  [1, 1, 1, 0, 2],
];

const MAHENDRA_COUNTS = [4, 7, 10, 13, 16, 19, 22, 25];

const VERDICT_TEXT = {
  excellent: ['Excellent match', 'மிகச் சிறந்த பொருத்தம்'],
  good: [
    'Good match with minor points to review with an astrologer',
    'நல்ல பொருத்தம்; சில சிறு விஷயங்களை ஜோதிடரிடம் ஆலோசித்துப் பார்க்கலாம்',
  ],
  average: [
    'Average match; consult an astrologer and consider remedies',
    'நடுத்தரப் பொருத்தம்; ஜோதிடரிடம் ஆலோசித்துப் பரிகாரங்களைப் பரிசீலிக்கவும்',
  ],
  poor: [
    'Several important poruthams are missing; a detailed chart review is recommended',
    'பல முக்கியப் பொருத்தங்கள் அமையவில்லை; ஜாதகத்தை விரிவாக ஆராய்வது நல்லது',
  ],
};

function ordinalEn(n) {
  const m100 = n % 100;
  if (m100 >= 11 && m100 <= 13) return `${n}th`;
  switch (n % 10) {
    case 1: return `${n}st`;
    case 2: return `${n}nd`;
    case 3: return `${n}rd`;
    default: return `${n}th`;
  }
}

function pairMatches(pairs, a, b) {
  return pairs.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
}

function checkPerson(p, who) {
  if (!p || !Number.isInteger(p.nak) || p.nak < 0 || p.nak > 26) {
    throw new RangeError(`${who}.nak must be an integer 0..26`);
  }
  if (!Number.isInteger(p.rasi) || p.rasi < 0 || p.rasi > 11) {
    throw new RangeError(`${who}.rasi must be an integer 0..11`);
  }
}

function lordPair(l1, l2) {
  return [
    `${PLANET_NAMES[l1][0]} and ${PLANET_NAMES[l2][0]}`,
    `${PLANET_NAMES[l1][1]} மற்றும் ${PLANET_NAMES[l2][1]}`,
  ];
}

function dina(count) {
  const r = count % 9;
  const ok = r === 2 || r === 4 || r === 6 || r === 8 || r === 0;
  const note = ok
    ? [
        `Star count ${count} (remainder ${r} when divided by 9) is favourable for health and well-being.`,
        `நட்சத்திர எண்ணிக்கை ${count} (9-ஆல் வகுக்க மீதி ${r}) ஆரோக்கியத்திற்கும் நலனுக்கும் உகந்தது.`,
      ]
    : [
        `Star count ${count} (remainder ${r} when divided by 9) is not favourable; worth reviewing with an astrologer.`,
        `நட்சத்திர எண்ணிக்கை ${count} (9-ஆல் வகுக்க மீதி ${r}) உகந்ததல்ல; ஜோதிடரிடம் ஆலோசிக்கலாம்.`,
      ];
  return { ok, note };
}

function gana(bride, groom) {
  const bg = NAK_GANA[bride.nak];
  const gg = NAK_GANA[groom.nak];
  const [bEn, bTa] = GANA_NAMES[bg];
  const [gEn, gTa] = GANA_NAMES[gg];
  let ok;
  let note;
  if (bg === gg) {
    ok = true;
    note = [`Both belong to the same gana (${bEn}): excellent.`, `இருவரும் ஒரே கணம் (${bTa}): மிகச் சிறப்பு.`];
  } else if ((bg === 0 && gg === 1) || (bg === 1 && gg === 0)) {
    ok = true;
    note = [
      `Bride's gana (${bEn}) and groom's gana (${gEn}) are compatible.`,
      `மணமகளின் கணம் (${bTa}), மணமகனின் கணம் (${gTa}) — இணக்கமானவை.`,
    ];
  } else if (bg === 1 && gg === 2) {
    ok = 'partial';
    note = [
      `Bride's gana (${bEn}) with groom's gana (${gEn}) is acceptable with some mutual adjustment.`,
      `மணமகளின் கணம் (${bTa}), மணமகனின் கணம் (${gTa}) — சிறிது விட்டுக்கொடுத்தால் ஏற்கத்தக்கது.`,
    ];
  } else {
    ok = false;
    note = [
      `Bride's gana (${bEn}) and groom's gana (${gEn}) differ in temperament; worth reviewing with an astrologer.`,
      `மணமகளின் கணம் (${bTa}), மணமகனின் கணம் (${gTa}) — குணத்தில் வேறுபாடு; ஜோதிடரிடம் ஆலோசிக்கலாம்.`,
    ];
  }
  return { ok, note };
}

function mahendra(count) {
  const ok = MAHENDRA_COUNTS.includes(count);
  const note = ok
    ? [
        `Count ${count} is a Mahendra count (4, 7, 10, 13, 16, 19, 22, 25): good for progeny and prosperity.`,
        `எண்ணிக்கை ${count} மகேந்திர எண்ணிக்கை (4, 7, 10, 13, 16, 19, 22, 25); சந்ததிக்கும் செழிப்புக்கும் நல்லது.`,
      ]
    : [
        `Count ${count} is not a Mahendra count (4, 7, 10, 13, 16, 19, 22, 25).`,
        `எண்ணிக்கை ${count} மகேந்திர எண்ணிக்கை அல்ல (4, 7, 10, 13, 16, 19, 22, 25).`,
      ];
  return { ok, note };
}

function streeDeergha(count) {
  if (count >= 13) {
    return {
      ok: true,
      note: [
        `Count ${count} is 13 or more: long-lasting welfare for the bride.`,
        `எண்ணிக்கை ${count} — 13 அல்லது அதற்கு மேல்; மணமகளுக்கு நீடித்த நலம்.`,
      ],
    };
  }
  if (count >= 7) {
    return {
      ok: 'partial',
      note: [
        `Count ${count} lies between 7 and 12: acceptable.`,
        `எண்ணிக்கை ${count} — 7 முதல் 12 வரை; ஓரளவு ஏற்கத்தக்கது.`,
      ],
    };
  }
  return {
    ok: false,
    note: [
      `Count ${count} is below 7: not favourable.`,
      `எண்ணிக்கை ${count} — 7-க்குக் குறைவு; உகந்ததல்ல.`,
    ],
  };
}

function yoni(bride, groom) {
  const a = NAK_YONI[bride.nak];
  const b = NAK_YONI[groom.nak];
  const [aEn, aTa] = YONI_NAMES[a];
  const [bEn, bTa] = YONI_NAMES[b];
  if (a === b) {
    return {
      ok: true,
      note: [`Both belong to the same animal group (${aEn}): excellent.`, `இருவரும் ஒரே யோனி (${aTa}): மிகச் சிறப்பு.`],
    };
  }
  if (pairMatches(YONI_ENEMY, a, b)) {
    return {
      ok: false,
      note: [
        `Bride's yoni (${aEn}) and groom's yoni (${bEn}) are natural enemies; worth reviewing with an astrologer.`,
        `மணமகளின் யோனி (${aTa}), மணமகனின் யோனி (${bTa}) — பகை யோனிகள்; ஜோதிடரிடம் ஆலோசிக்கலாம்.`,
      ],
    };
  }
  return {
    ok: true,
    note: [
      `Bride's yoni (${aEn}) and groom's yoni (${bEn}) are not enemies: acceptable.`,
      `மணமகளின் யோனி (${aTa}), மணமகனின் யோனி (${bTa}) — பகை இல்லாதவை; ஏற்கத்தக்கது.`,
    ],
  };
}

function rasiPorutham(bride, groom) {
  const c = ((groom.rasi - bride.rasi + 12) % 12) + 1;
  const l1 = RASI_LORD[bride.rasi];
  const l2 = RASI_LORD[groom.rasi];
  const sameLord = l1 === l2;
  const r12 = relation(l1, l2);
  const r21 = relation(l2, l1);
  const lordsFriendly = sameLord || r12 === 'friend' || r12 === 'own' || r21 === 'friend' || r21 === 'own';
  const [lEn, lTa] = lordPair(l1, l2);
  const posEn = ordinalEn(c);

  if (c === 7) {
    return {
      ok: true,
      note: [
        'Groom\'s Moon sign is the 7th from the bride\'s: the best arrangement for family growth.',
        'மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து 7-ஆவது; குடும்ப வளர்ச்சிக்குச் சிறந்த அமைப்பு.',
      ],
    };
  }
  if (c === 1) {
    return {
      ok: true,
      note: ['Both share the same Moon sign: favourable.', 'இருவருக்கும் ஒரே ராசி: உகந்தது.'],
    };
  }
  if (c === 3 || c === 4 || c === 10 || c === 11) {
    return {
      ok: true,
      note: [
        `Groom's Moon sign is the ${posEn} from the bride's: favourable.`,
        `மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து ${c}-ஆவது; உகந்தது.`,
      ],
    };
  }
  if (c === 2 || c === 12 || c === 5 || c === 9) {
    if (lordsFriendly) {
      return {
        ok: 'partial',
        note: [
          `Groom's Moon sign is the ${posEn} from the bride's, which is usually less favourable, but the sign lords (${lEn}) are friendly: acceptable.`,
          `மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து ${c}-ஆவது; இது பொதுவாகக் குறைவான நன்மை தரும், ஆனால் ராசி அதிபதிகள் (${lTa}) நட்பானவர்கள்: ஏற்கத்தக்கது.`,
        ],
      };
    }
    return {
      ok: false,
      note: [
        `Groom's Moon sign is the ${posEn} from the bride's, which is not favourable, and the sign lords (${lEn}) are not friendly.`,
        `மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து ${c}-ஆவது; இது உகந்ததல்ல, ராசி அதிபதிகளும் (${lTa}) நட்பானவர்கள் அல்ல.`,
      ],
    };
  }
  // c is 6 or 8
  if (sameLord) {
    return {
      ok: 'partial',
      note: [
        `Groom's Moon sign is the ${posEn} from the bride's, which is usually difficult, but both signs share the same lord (${PLANET_NAMES[l1][0]}): acceptable.`,
        `மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து ${c}-ஆவது; இது பொதுவாகக் கடினமானது, ஆனால் இரு ராசிகளுக்கும் ஒரே அதிபதி (${PLANET_NAMES[l1][1]}): ஏற்கத்தக்கது.`,
      ],
    };
  }
  return {
    ok: false,
    note: [
      `Groom's Moon sign is the ${posEn} from the bride's, which is not favourable; worth reviewing with an astrologer.`,
      `மணமகனின் ராசி, மணமகளின் ராசியிலிருந்து ${c}-ஆவது; இது உகந்ததல்ல; ஜோதிடரிடம் ஆலோசிக்கலாம்.`,
    ],
  };
}

function rasiAdhipathi(bride, groom) {
  const l1 = RASI_LORD[bride.rasi];
  const l2 = RASI_LORD[groom.rasi];
  const [lEn, lTa] = lordPair(l1, l2);
  if (l1 === l2) {
    return {
      ok: true,
      note: [
        `Both Moon signs share the same lord (${PLANET_NAMES[l1][0]}): excellent.`,
        `இரு ராசிகளுக்கும் ஒரே அதிபதி (${PLANET_NAMES[l1][1]}): மிகச் சிறப்பு.`,
      ],
    };
  }
  const r12 = relation(l1, l2);
  const r21 = relation(l2, l1);
  if (r12 === 'friend' && r21 === 'friend') {
    return {
      ok: true,
      note: [
        `The sign lords (${lEn}) are mutual friends: excellent.`,
        `ராசி அதிபதிகள் (${lTa}) ஒருவருக்கொருவர் நண்பர்கள்: மிகச் சிறப்பு.`,
      ],
    };
  }
  if (r12 === 'enemy' || r21 === 'enemy') {
    return {
      ok: false,
      note: [
        `The sign lords (${lEn}) are not friendly; worth reviewing with an astrologer.`,
        `ராசி அதிபதிகள் (${lTa}) நட்பானவர்கள் அல்ல; ஜோதிடரிடம் ஆலோசிக்கலாம்.`,
      ],
    };
  }
  return {
    ok: 'partial',
    note: [
      `The sign lords (${lEn}) are neutral or friendly only from one side: acceptable.`,
      `ராசி அதிபதிகள் (${lTa}) நடுநிலையானவர்கள் அல்லது ஒரு பக்கம் மட்டும் நட்பானவர்கள்: ஓரளவு ஏற்கத்தக்கது.`,
    ],
  };
}

function vasya(bride, groom) {
  const a = RASI_VASYA[bride.rasi];
  const b = RASI_VASYA[groom.rasi];
  const score = VASYA_SCORE[a][b];
  const [aEn, aTa] = VASYA_NAMES[a];
  const [bEn, bTa] = VASYA_NAMES[b];
  if (score >= 1) {
    return {
      ok: true,
      note: [
        `Bride's group (${aEn}) and groom's group (${bEn}) attract and influence each other well.`,
        `மணமகளின் வசிய வகை (${aTa}), மணமகனின் வசிய வகை (${bTa}) — ஒன்றையொன்று நன்கு ஈர்க்கும்.`,
      ],
    };
  }
  if (score === 0.5) {
    return {
      ok: 'partial',
      note: [
        `Bride's group (${aEn}) and groom's group (${bEn}) are only partly attracted to each other.`,
        `மணமகளின் வசிய வகை (${aTa}), மணமகனின் வசிய வகை (${bTa}) — ஓரளவு மட்டுமே ஈர்ப்பு உண்டு.`,
      ],
    };
  }
  return {
    ok: false,
    note: [
      `Bride's group (${aEn}) and groom's group (${bEn}) do not naturally attract each other.`,
      `மணமகளின் வசிய வகை (${aTa}), மணமகனின் வசிய வகை (${bTa}) — இயல்பான ஈர்ப்பு குறைவு.`,
    ],
  };
}

function rajju(bride, groom) {
  const a = NAK_RAJJU[bride.nak];
  const b = NAK_RAJJU[groom.nak];
  const [aEn, aTa] = RAJJU_NAMES[a];
  const [bEn, bTa] = RAJJU_NAMES[b];
  if (a !== b) {
    return {
      ok: true,
      note: [
        `The stars fall in different Rajju groups (bride ${aEn}, groom ${bEn}): the marriage bond is well supported.`,
        `நட்சத்திரங்கள் வெவ்வேறு ரஜ்ஜுவில் வருகின்றன (மணமகள் ${aTa}, மணமகன் ${bTa}); திருமண பந்தத்திற்கு நல்லது.`,
      ],
    };
  }
  return {
    ok: false,
    note: [
      `Both stars fall in the same Rajju (${aEn}): this is the most serious mismatch; consulting an astrologer is strongly advised.`,
      `இரு நட்சத்திரங்களும் ஒரே ரஜ்ஜுவில் (${aTa}) வருகின்றன: இது மிக முக்கியமான குறை; ஜோதிடரிடம் அவசியம் ஆலோசிக்கவும்.`,
    ],
  };
}

function vedha(bride, groom) {
  const bad = pairMatches(VEDHA_PAIRS, bride.nak, groom.nak);
  const note = bad
    ? [
        'The two stars are Vedha partners (they afflict each other): not favourable.',
        'இரு நட்சத்திரங்களும் வேதை நட்சத்திரங்கள் (ஒன்றையொன்று பாதிப்பவை): உகந்ததல்ல.',
      ]
    : [
        'The two stars are not Vedha partners: no mutual affliction.',
        'இரு நட்சத்திரங்களும் வேதை நட்சத்திரங்கள் அல்ல: பரஸ்பரப் பாதிப்பு இல்லை.',
      ];
  return { ok: !bad, note };
}

export function computePorutham(bride, groom) {
  checkPerson(bride, 'bride');
  checkPerson(groom, 'groom');

  // Stars counted inclusively from the bride's star to the groom's star (1..27).
  const count = ((groom.nak - bride.nak + 27) % 27) + 1;

  const results = {
    dina: dina(count),
    gana: gana(bride, groom),
    mahendra: mahendra(count),
    streeDeergha: streeDeergha(count),
    yoni: yoni(bride, groom),
    rasi: rasiPorutham(bride, groom),
    rasiAdhipathi: rasiAdhipathi(bride, groom),
    vasya: vasya(bride, groom),
    rajju: rajju(bride, groom),
    vedha: vedha(bride, groom),
  };

  const items = KEYS.map((key) => ({ key, ok: results[key].ok, note: results[key].note }));

  let score = 0;
  for (const it of items) {
    if (it.ok === true) score += 1;
    else if (it.ok === 'partial') score += 0.5;
  }

  const missing = ['rajju', 'vedha'].filter((k) => results[k].ok !== true);
  const mustHave = { ok: missing.length === 0, missing };

  let verdict;
  if (!mustHave.ok) verdict = 'poor';
  else if (score >= 8) verdict = 'excellent';
  else if (score >= 6.5) verdict = 'good';
  else if (score >= 5) verdict = 'average';
  else verdict = 'poor';

  return { items, score, max: 10, verdict, verdictText: VERDICT_TEXT[verdict].slice(), mustHave };
}
