// Tarot: a fair shuffle of the 78-card deck, spreads, and a reading of the whole draw
// (major-arcana weight, dominant suit/element, reversals, court cards, aces, overall tone).
import { MAJOR, MINOR, SUITS, SPREADS } from '../data/tarot.js';

// card ids: 0–21 major arcana; 22 + suit*14 + rank for the minor arcana
export const DECK_SIZE = 78;
export function cardInfo(id) {
  if (id < 22) return { id, major: true, num: id, data: MAJOR[id] };
  const suit = Math.floor((id - 22) / 14), rank = (id - 22) % 14;
  return { id, major: false, suit, rank, court: rank >= 10, data: MINOR[SUITS[suit].key][rank] };
}

// unbiased random integer in [0, n) from the platform's cryptographic generator
function randInt(n) {
  const c = globalThis.crypto;
  if (c && c.getRandomValues) {
    const max = Math.floor(0x100000000 / n) * n;
    const buf = new Uint32Array(1);
    do { c.getRandomValues(buf); } while (buf[0] >= max);
    return buf[0] % n;
  }
  return Math.floor(Math.random() * n);
}
export function shuffledDeck() {
  const d = Array.from({ length: DECK_SIZE }, (_, i) => i);
  for (let i = d.length - 1; i > 0; i--) { const j = randInt(i + 1); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
/** Draw the cards for a spread: [{ id, rev }] */
export function drawSpread(spreadKey, reversals = true) {
  const n = SPREADS[spreadKey].pos.length;
  return shuffledDeck().slice(0, n).map((id) => ({ id, rev: reversals ? randInt(2) === 1 : false }));
}

const VAL_UP = { y: 1, m: 0, n: -1 };
const VAL_REV = { y: -0.4, m: -0.3, n: 0.3 }; // a reversed hard card softens; a reversed good card is delayed
export const cardValue = (c) => { const yn = cardInfo(c.id).data.yn; return c.rev ? VAL_REV[yn] : VAL_UP[yn]; };

/** Read the draw as a whole. */
export function analyzeDraw(spreadKey, cards) {
  const n = cards.length;
  const info = cards.map((c) => ({ ...cardInfo(c.id), rev: c.rev }));
  const majors = info.filter((x) => x.major).length;
  const suitCount = [0, 0, 0, 0];
  info.forEach((x) => { if (!x.major) suitCount[x.suit]++; });
  const maxS = Math.max(...suitCount);
  const domSuit = maxS >= Math.max(2, Math.ceil(n * 0.4)) && suitCount.filter((v) => v === maxS).length === 1 ? suitCount.indexOf(maxS) : null;
  const reversed = info.filter((x) => x.rev).length;
  const courts = info.filter((x) => x.court).length;
  const aces = info.filter((x) => !x.major && x.rank === 0).length;
  // overall tone: outcome-type positions (the last card) count double
  let sum = 0, w = 0;
  cards.forEach((c, i) => { const wt = n > 1 && i === n - 1 ? 2 : 1; sum += cardValue(c) * wt; w += wt; });
  const tone = sum / w;
  const toneKey = tone >= 0.35 ? 'good' : tone <= -0.25 ? 'hard' : 'mixed';
  const notes = [];
  if (n >= 3 && majors / n >= 0.5) notes.push('fate');
  else if (n >= 3 && majors === 0) notes.push('everyday');
  if (domSuit !== null) notes.push('suit' + domSuit);
  if (n >= 3 && reversed / n >= 0.5) notes.push('blocks');
  if (n >= 3 && reversed === 0) notes.push('flow');
  if (courts >= (n >= 6 ? 3 : 2)) notes.push('people');
  if (aces >= 2) notes.push('aces');
  let answer = null;
  if (spreadKey === 'yesno') { const v = cardValue(cards[0]); answer = v >= 0.5 ? 'yes' : v <= -0.3 ? 'no' : 'wait'; }
  return { majors, suitCount, domSuit, reversed, courts, aces, tone, toneKey, notes, answer };
}
