// Run: node tests/porutham.test.mjs   (plain node + assert, no framework)
import assert from 'node:assert/strict';
import { computePorutham, PORUTHAM_NAMES, PORUTHAM_MEANING, GANA_NAMES, YONI_NAMES } from '../src/engine/porutham.js';
import { VEDHA_PAIRS, NAK_RAJJU } from '../src/engine/consts.js';

let passed = 0;
function check(label, fn) {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`FAIL: ${label}`);
    throw e;
  }
}

const KEYS = ['dina', 'gana', 'mahendra', 'streeDeergha', 'yoni', 'rasi', 'rasiAdhipathi', 'vasya', 'rajju', 'vedha'];

// result of one porutham for a pair; rasi defaults to Mesha/Mesha when a rule only depends on stars
const R = (bn, gn, br = 0, gr = 0) => computePorutham({ nak: bn, rasi: br }, { nak: gn, rasi: gr });
const one = (key, bn, gn, br = 0, gr = 0) => R(bn, gn, br, gr).items.find((i) => i.key === key).ok;

// Star index cheat sheet: 0 Ashwini, 1 Bharani, 2 Krittika, 3 Rohini, 4 Mrigashira, 5 Ardra, 6 Punarvasu,
// 12 Hasta, 13 Chitra, 17 Jyeshtha, 21 Shravana, 22 Dhanishta, 23 Shatabhisha.
// Rasi: 0 Mesha, 1 Rishabha, 2 Mithuna, 3 Kataka, 4 Simha, 5 Kanni, 6 Thula, 7 Vrischika, 8 Dhanus, 9 Makara, 10 Kumbha, 11 Meena.

check('result shape and key order', () => {
  const r = R(0, 1);
  assert.deepEqual(r.items.map((i) => i.key), KEYS);
  assert.equal(r.max, 10);
  assert.ok(['excellent', 'good', 'average', 'poor'].includes(r.verdict));
  assert.equal(r.verdictText.length, 2);
  assert.ok(Array.isArray(r.mustHave.missing) && typeof r.mustHave.ok === 'boolean');
  for (const it of r.items) {
    assert.ok(it.ok === true || it.ok === false || it.ok === 'partial');
    assert.equal(it.note.length, 2);
    assert.ok(it.note[0].length > 5 && it.note[1].length > 5);
  }
});

check('names, meanings and lookup tables', () => {
  assert.deepEqual(Object.keys(PORUTHAM_NAMES), KEYS);
  assert.deepEqual(Object.keys(PORUTHAM_MEANING), KEYS);
  assert.deepEqual(PORUTHAM_NAMES.dina, ['Dina', 'தினப் பொருத்தம்']);
  assert.deepEqual(PORUTHAM_NAMES.streeDeergha, ['Stree Deergha', 'ஸ்திரீ தீர்க்கப் பொருத்தம்']);
  assert.deepEqual(PORUTHAM_NAMES.rasiAdhipathi, ['Rasi Adhipathi', 'ராசி அதிபதிப் பொருத்தம்']);
  assert.deepEqual(PORUTHAM_NAMES.vedha, ['Vedha', 'வேதைப் பொருத்தம்']);
  assert.equal(GANA_NAMES.length, 3);
  assert.equal(YONI_NAMES.length, 14);
  assert.deepEqual(YONI_NAMES[12], ['Mongoose', 'கீரி']);
  assert.deepEqual(GANA_NAMES[2], ['Rakshasa', 'ராட்சச']);
});

check('Dina: count remainder mod 9 (bride Ashwini)', () => {
  assert.equal(one('dina', 0, 0), false); // count 1, r=1
  assert.equal(one('dina', 0, 1), true); // count 2, r=2
  assert.equal(one('dina', 0, 2), false); // count 3
  assert.equal(one('dina', 0, 3), true); // count 4
  assert.equal(one('dina', 0, 4), false); // count 5
  assert.equal(one('dina', 0, 5), true); // count 6
  assert.equal(one('dina', 0, 6), false); // count 7
  assert.equal(one('dina', 0, 7), true); // count 8
  assert.equal(one('dina', 0, 8), true); // count 9, r=0
  assert.equal(one('dina', 0, 9), false); // count 10, r=1
  assert.equal(one('dina', 0, 17), true); // count 18, r=0
});

check('Mahendra: counts 4,7,10,13,16,19,22,25', () => {
  const okCounts = new Set([4, 7, 10, 13, 16, 19, 22, 25]);
  for (let count = 1; count <= 27; count++) {
    assert.equal(one('mahendra', 0, count - 1), okCounts.has(count), `count ${count}`);
  }
});

check('Stree Deergha thresholds and wrap-around count', () => {
  assert.equal(one('streeDeergha', 0, 5), false); // count 6
  assert.equal(one('streeDeergha', 0, 6), 'partial'); // count 7
  assert.equal(one('streeDeergha', 0, 11), 'partial'); // count 12
  assert.equal(one('streeDeergha', 0, 12), true); // count 13
  assert.equal(one('streeDeergha', 0, 26), true); // count 27
  // wrap-around: bride Moola (18)... bride 20 -> groom 2: ((2-20+27)%27)+1 = 10
  assert.equal(one('streeDeergha', 20, 2), 'partial');
  assert.equal(one('mahendra', 20, 2), true); // count 10 is a Mahendra count
  assert.equal(one('streeDeergha', 20, 20), false); // count 1
});

check('Gana: same, Deva-Manushya, partial and bad pairs', () => {
  // Ashwini Deva(0), Bharani Manushya(1), Krittika Rakshasa(2)
  assert.equal(one('gana', 0, 0), true); // Deva-Deva
  assert.equal(one('gana', 2, 2), true); // Rakshasa-Rakshasa
  assert.equal(one('gana', 0, 1), true); // bride Deva, groom Manushya
  assert.equal(one('gana', 1, 0), true); // bride Manushya, groom Deva
  assert.equal(one('gana', 1, 2), 'partial'); // bride Manushya, groom Rakshasa
  assert.equal(one('gana', 2, 1), false); // bride Rakshasa, groom Manushya
  assert.equal(one('gana', 0, 2), false); // Deva-Rakshasa
  assert.equal(one('gana', 2, 0), false); // Rakshasa-Deva
});

check('Yoni: same, enemy pairs (both orders), neutral pairs', () => {
  assert.equal(one('yoni', 0, 23), true); // Ashwini & Shatabhisha, both Horse
  assert.equal(one('yoni', 0, 12), false); // Horse vs Buffalo (Hasta)
  assert.equal(one('yoni', 12, 0), false); // reversed
  assert.equal(one('yoni', 1, 22), false); // Elephant (Bharani) vs Lion (Dhanishta)
  assert.equal(one('yoni', 22, 1), false);
  assert.equal(one('yoni', 3, 20), false); // Serpent (Rohini) vs Mongoose (U.Ashadha)
  assert.equal(one('yoni', 5, 16), false); // Dog (Ardra) vs Deer (Anuradha)
  assert.equal(one('yoni', 0, 1), true); // Horse vs Elephant: not enemies
  assert.ok(R(0, 23).items[4].note[0].includes('Horse') && R(0, 23).items[4].note[1].includes('குதிரை'));
});

check('Rasi: count positions and lord rescue', () => {
  assert.equal(one('rasi', 0, 0, 0, 6), true); // c=7 Mesha->Thula
  assert.equal(one('rasi', 0, 0, 0, 0), true); // c=1
  assert.equal(one('rasi', 0, 0, 0, 2), true); // c=3
  assert.equal(one('rasi', 0, 0, 0, 3), true); // c=4
  assert.equal(one('rasi', 0, 0, 0, 9), true); // c=10
  assert.equal(one('rasi', 0, 0, 0, 10), true); // c=11
  assert.equal(one('rasi', 0, 0, 0, 1), false); // c=2, Mars/Venus neutral both ways
  assert.equal(one('rasi', 0, 0, 3, 4), 'partial'); // c=2 Kataka->Simha, Moon/Sun friends
  assert.equal(one('rasi', 0, 0, 0, 4), 'partial'); // c=5 Mesha->Simha, Mars/Sun friends
  assert.equal(one('rasi', 0, 0, 0, 8), 'partial'); // c=9 Mesha->Dhanus, Mars/Jupiter friends
  assert.equal(one('rasi', 0, 0, 0, 11), 'partial'); // c=12 Mesha->Meena, Mars/Jupiter friends
  assert.equal(one('rasi', 0, 0, 0, 5), false); // c=6 Mesha->Kanni, Mars/Mercury
  assert.equal(one('rasi', 0, 0, 0, 7), 'partial'); // c=8 Mesha->Vrischika, same lord Mars
  assert.equal(one('rasi', 0, 0, 1, 5), 'partial'); // c=5 Rishabha->Kanni, Venus sees Mercury as friend
  assert.equal(one('rasi', 0, 0, 2, 0), true); // Mithuna(2)->Mesha(0): (0-2+12)%12+1 = 11
});

check('Rasi: 7th from bride wraps around the zodiac', () => {
  // Kumbha(10) -> Simha(4): (4-10+12)%12+1 = 7
  assert.equal(one('rasi', 0, 0, 10, 4), true);
  // Meena(11) -> Kanni(5): 7
  assert.equal(one('rasi', 0, 0, 11, 5), true);
});

check('Rasi Adhipathi: same, mutual friends, partial, enemy', () => {
  assert.equal(one('rasiAdhipathi', 0, 0, 0, 7), true); // Mesha & Vrischika, both Mars
  assert.equal(one('rasiAdhipathi', 0, 0, 4, 3), true); // Simha(Sun) & Kataka(Moon): mutual friends
  assert.equal(one('rasiAdhipathi', 0, 0, 3, 0), 'partial'); // Moon sees Mars neutral, Mars sees Moon friend
  assert.equal(one('rasiAdhipathi', 0, 0, 0, 1), 'partial'); // Mars & Venus both neutral
  assert.equal(one('rasiAdhipathi', 0, 0, 4, 1), false); // Sun & Venus enemies
  assert.equal(one('rasiAdhipathi', 0, 0, 2, 3), false); // Mercury sees Moon as enemy (any enemy -> not ok)
  assert.equal(one('rasiAdhipathi', 0, 0, 3, 2), false); // reversed
});

check('Vasya: matrix lookups', () => {
  assert.equal(one('vasya', 0, 0, 7, 7), true); // Keeta-Keeta = 2
  assert.equal(one('vasya', 0, 0, 0, 3), true); // Chatushpada -> Jalachara = 1
  assert.equal(one('vasya', 0, 0, 0, 4), false); // Chatushpada -> Vanachara = 0
  assert.equal(one('vasya', 0, 0, 4, 0), false); // Vanachara -> Chatushpada = 0
  assert.equal(one('vasya', 0, 0, 2, 3), 'partial'); // Manava -> Jalachara = 0.5
  assert.equal(one('vasya', 0, 0, 3, 2), 'partial'); // Jalachara -> Manava = 0.5
  assert.equal(one('vasya', 0, 0, 4, 4), true); // Vanachara-Vanachara = 2
  assert.equal(one('vasya', 0, 0, 8, 5), true); // Dhanus & Kanni both Manava = 2
  assert.equal(one('vasya', 0, 0, 7, 4), false); // Keeta -> Vanachara = 0
});

check('Rajju: same group not ok, different ok', () => {
  assert.equal(one('rajju', 0, 8), false); // Ashwini & Ashlesha both Pada
  assert.equal(one('rajju', 0, 1), true); // Pada vs Thodai
  assert.equal(one('rajju', 4, 13), false); // Mrigashira & Chitra both Siro
  assert.equal(one('rajju', 3, 12), false); // Rohini & Hasta both Kandam
  assert.equal(one('rajju', 2, 6), false); // Krittika & Punarvasu both Udhara
  const sizes = [0, 0, 0, 0, 0];
  NAK_RAJJU.forEach((g) => sizes[g]++);
  assert.deepEqual(sizes, [6, 6, 6, 6, 3]);
  const note = R(0, 8).items.find((i) => i.key === 'rajju').note;
  assert.ok(/most serious/i.test(note[0]));
});

check('Vedha: all classical pairs in both orders', () => {
  assert.equal(VEDHA_PAIRS.length, 15);
  for (const [a, b] of VEDHA_PAIRS) {
    assert.equal(one('vedha', a, b), false, `${a}-${b}`);
    assert.equal(one('vedha', b, a), false, `${b}-${a}`);
  }
  assert.equal(one('vedha', 0, 17), false); // Ashwini - Jyeshtha
  assert.equal(one('vedha', 4, 22), false); // Mrigashira - Dhanishta
  assert.equal(one('vedha', 0, 1), true);
  assert.equal(one('vedha', 5, 5), true); // same star is not a vedha pair
  let bad = 0;
  for (let a = 0; a < 27; a++) for (let b = 0; b < 27; b++) if (one('vedha', a, b) === false) bad++;
  assert.equal(bad, 30); // 15 unordered pairs x 2 orders
});

check('Rohini bride / Hasta groom: count 10 (Rishabha / Kanni)', () => {
  const r = R(3, 12, 1, 5);
  const expected = {
    dina: false, // 10 % 9 = 1
    gana: true, // Manushya bride, Deva groom
    mahendra: true, // count 10
    streeDeergha: 'partial', // 7..12
    yoni: true, // Serpent vs Buffalo
    rasi: 'partial', // c=5, Venus/Mercury friends
    rasiAdhipathi: true, // Venus-Mercury mutual friends
    vasya: true, // Chatushpada -> Manava = 1
    rajju: false, // both Kandam
    vedha: true,
  };
  for (const it of r.items) assert.equal(it.ok, expected[it.key], it.key);
  assert.equal(r.score, 7); // 1+1+.5+1+.5+1+1+1
  assert.deepEqual(r.mustHave, { ok: false, missing: ['rajju'] });
  assert.equal(r.verdict, 'poor'); // score 7 would be "good" but the must-have Rajju is missing
});

check('same star and same rasi: Rajju not ok, verdict capped at poor', () => {
  const r = R(0, 0, 0, 0);
  assert.equal(r.items.find((i) => i.key === 'rajju').ok, false);
  assert.equal(r.items.find((i) => i.key === 'dina').ok, false); // count 1
  assert.equal(r.items.find((i) => i.key === 'vedha').ok, true);
  assert.equal(r.score, 6); // gana, yoni, rasi, adhipathi, vasya, vedha
  assert.deepEqual(r.mustHave, { ok: false, missing: ['rajju'] });
  assert.equal(r.verdict, 'poor');
  assert.equal(r.verdictText[0], 'Several important poruthams are missing; a detailed chart review is recommended');
});

check('Ashwini bride / Jyeshtha groom: Vedha (and Rajju) not ok', () => {
  const r = R(0, 17, 0, 7); // Mesha / Vrischika
  assert.equal(r.items.find((i) => i.key === 'vedha').ok, false);
  assert.equal(r.items.find((i) => i.key === 'rajju').ok, false); // both Pada
  assert.equal(r.items.find((i) => i.key === 'dina').ok, true); // count 18, r=0
  assert.equal(r.items.find((i) => i.key === 'gana').ok, false); // Deva vs Rakshasa
  assert.equal(r.items.find((i) => i.key === 'yoni').ok, true); // Horse vs Deer
  assert.deepEqual(r.mustHave, { ok: false, missing: ['rajju', 'vedha'] });
  assert.equal(r.verdict, 'poor');
});

check('Vedha alone failing flags mustHave', () => {
  // Bharani (1) bride / Anuradha (16) groom are a Vedha pair; Thodai both -> rajju also same.
  // Rohini (3) / Swati (14): Vedha pair, Rajju Kandam both. Use Krittika (2) / Vishakha (15): Udhara both.
  // Every classical Vedha pair also shares a Rajju group except Mrigashira-Chitra-Dhanishta (all Siro) -> same too.
  for (const [a, b] of VEDHA_PAIRS) {
    const r = R(a, b);
    assert.ok(r.mustHave.missing.includes('vedha'));
    assert.equal(r.mustHave.ok, false);
  }
});

check('perfect 10 and excellent verdict', () => {
  // Ashwini / Shravana, both Mesha: count 22 (r=4, Mahendra, >=13), Deva-Deva, Horse/Monkey, c=1,
  // same lord, Mesha/Mesha vasya, Pada vs Kandam, no vedha.
  const r = R(0, 21, 0, 0);
  assert.ok(r.items.every((i) => i.ok === true));
  assert.equal(r.score, 10);
  assert.deepEqual(r.mustHave, { ok: true, missing: [] });
  assert.equal(r.verdict, 'excellent');
  assert.equal(r.verdictText[0], 'Excellent match');
});

check('verdict tiers by score with must-haves satisfied', () => {
  const ex = R(0, 1, 0, 0); // count 2: all ok except mahendra, stree
  assert.equal(ex.score, 8);
  assert.equal(ex.verdict, 'excellent');

  const good = R(0, 1, 0, 1); // rasi not ok (c=2), adhipathi partial
  assert.equal(good.items.find((i) => i.key === 'rasiAdhipathi').ok, 'partial');
  assert.equal(good.score, 6.5);
  assert.equal(good.verdict, 'good');
  assert.equal(good.verdictText[0], 'Good match with minor points to review with an astrologer');

  const avg = R(0, 2, 0, 0); // Krittika: dina r=3, gana Deva-Rakshasa fail, no mahendra/stree
  assert.equal(avg.score, 6);
  assert.equal(avg.verdict, 'average');
  assert.equal(avg.verdictText[0], 'Average match; consult an astrologer and consider remedies');

  const poor = R(0, 2, 0, 1); // as above but rasi c=2 fails and adhipathi only partial
  assert.equal(poor.score, 4.5);
  assert.deepEqual(poor.mustHave, { ok: true, missing: [] });
  assert.equal(poor.verdict, 'poor');
});

check('score arithmetic and verdict rules hold for every star/rasi combination', () => {
  let seenPartial = false;
  for (let bn = 0; bn < 27; bn++) {
    for (let gn = 0; gn < 27; gn++) {
      for (const [br, gr] of [[0, 0], [1, 5], [3, 4], [10, 4], [8, 11], [6, 2]]) {
        const r = R(bn, gn, br, gr);
        assert.deepEqual(r.items.map((i) => i.key), KEYS);
        let s = 0;
        for (const it of r.items) {
          if (it.ok === true) s += 1;
          else if (it.ok === 'partial') { s += 0.5; seenPartial = true; }
          assert.ok(typeof it.note[0] === 'string' && typeof it.note[1] === 'string');
          assert.ok(!/undefined|NaN|\[object/.test(it.note.join(' ')), it.note.join(' '));
        }
        assert.equal(r.score, s);
        const must = r.items.filter((i) => i.key === 'rajju' || i.key === 'vedha' ? i.ok !== true : false).map((i) => i.key);
        assert.deepEqual(r.mustHave.missing, must);
        assert.equal(r.mustHave.ok, must.length === 0);
        const expected = must.length ? 'poor' : s >= 8 ? 'excellent' : s >= 6.5 ? 'good' : s >= 5 ? 'average' : 'poor';
        assert.equal(r.verdict, expected);
        assert.equal(r.verdictText.length, 2);
      }
    }
  }
  assert.ok(seenPartial);
});

check('invalid input throws', () => {
  assert.throws(() => computePorutham({ nak: 27, rasi: 0 }, { nak: 0, rasi: 0 }), RangeError);
  assert.throws(() => computePorutham({ nak: 0, rasi: 0 }, { nak: 0, rasi: 12 }), RangeError);
  assert.throws(() => computePorutham(null, { nak: 0, rasi: 0 }), RangeError);
});

console.log(`porutham tests passed: ${passed}`);
