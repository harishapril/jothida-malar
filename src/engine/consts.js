// Core astrological constants (language independent).
// Planet ids: 0 Sun, 1 Moon, 2 Mars, 3 Mercury, 4 Jupiter, 5 Venus, 6 Saturn, 7 Rahu, 8 Ketu
// Rasi ids: 0 Mesha(Aries) ... 11 Meena(Pisces)

export const NAK_SPAN = 360 / 27;
export const PADA_SPAN = NAK_SPAN / 4;

export const RASI_LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];

// exaltation: [rasi, degree]
export const EXALT = { 0: [0, 10], 1: [1, 3], 2: [9, 28], 3: [5, 15], 4: [3, 5], 5: [11, 27], 6: [6, 20], 7: [1, 20], 8: [7, 20] };
export const DEBIL_RASI = { 0: 6, 1: 7, 2: 3, 3: 11, 4: 9, 5: 5, 6: 0, 7: 7, 8: 1 };
export const OWN = { 0: [4], 1: [3], 2: [0, 7], 3: [2, 5], 4: [8, 11], 5: [1, 6], 6: [9, 10], 7: [10], 8: [7] };
// moolatrikona: [rasi, fromDeg, toDeg]
export const MOOLA = { 0: [4, 0, 20], 1: [1, 3, 30], 2: [0, 0, 12], 3: [5, 15, 20], 4: [8, 0, 10], 5: [6, 0, 15], 6: [10, 0, 20] };

// natural friendship (Parashari)
export const FRIENDS = {
  0: [1, 2, 4], 1: [0, 3], 2: [0, 1, 4], 3: [0, 5], 4: [0, 1, 2], 5: [3, 6], 6: [3, 5], 7: [3, 5, 6], 8: [2, 5, 6],
};
export const ENEMIES = {
  0: [5, 6], 1: [], 2: [3], 3: [1], 4: [3, 5], 5: [0, 1], 6: [0, 1, 2], 7: [0, 1, 2], 8: [3],
};
export function relation(a, b) {
  if (a === b) return 'own';
  if (FRIENDS[a].includes(b)) return 'friend';
  if (ENEMIES[a].includes(b)) return 'enemy';
  return 'neutral';
}

// graha drishti (houses counted from the planet, 1 = same house). All planets see the 7th.
export const ASPECTS = { 0: [7], 1: [7], 2: [4, 7, 8], 3: [7], 4: [5, 7, 9], 5: [7], 6: [3, 7, 10], 7: [7], 8: [7] };

// combustion orbs (degrees from the Sun)
export const COMBUST_ORB = { 1: 12, 2: 17, 3: 14, 4: 11, 5: 10, 6: 15 };

export const NATURAL_BENEFIC = [4, 5, 3]; // Jupiter, Venus, Mercury (Moon handled via paksha)
export const NATURAL_MALEFIC = [0, 2, 6, 7, 8];

// Vimshottari
export const DASA_ORDER = [8, 5, 0, 1, 2, 7, 4, 6, 3]; // Ketu, Venus, Sun, Moon, Mars, Rahu, Jupiter, Saturn, Mercury
export const DASA_YEARS = { 8: 7, 5: 20, 0: 6, 1: 10, 2: 7, 7: 18, 4: 16, 6: 19, 3: 17 };
export const YEAR_DAYS = 365.25;

// Gochara (transit from natal Moon) classical favourable houses
export const GOCHARA_GOOD = {
  0: [3, 6, 10, 11], 1: [1, 3, 6, 7, 10, 11], 2: [3, 6, 11], 3: [2, 4, 6, 8, 10, 11],
  4: [2, 5, 7, 9, 11], 5: [1, 2, 3, 4, 5, 8, 9, 11, 12], 6: [3, 6, 11], 7: [3, 6, 10, 11], 8: [3, 6, 11],
};

// weekday (0 = Sunday) ruling planet
export const WEEKDAY_LORD = [0, 1, 2, 3, 4, 5, 6];

// Nakshatra data for porutham
export const NAK_GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0]; // 0 Deva 1 Manushya 2 Rakshasa
// yoni animal ids: 0 Horse 1 Elephant 2 Sheep 3 Serpent 4 Dog 5 Cat 6 Rat 7 Cow 8 Buffalo 9 Tiger 10 Deer 11 Monkey 12 Mongoose 13 Lion
export const NAK_YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
export const YONI_ENEMY = [[7, 9], [1, 13], [11, 2], [4, 10], [3, 12], [5, 6], [0, 8]];
// rajju group: 0 Pada(foot) 1 Thodai(thigh) 2 Udhara(waist) 3 Kandam(neck) 4 Siro(head)
export const NAK_RAJJU = [0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0, 0, 1, 2, 3, 4, 3, 2, 1, 0];
export const VEDHA_PAIRS = [[0, 17], [1, 16], [2, 15], [3, 14], [5, 21], [6, 20], [7, 19], [8, 18], [9, 26], [10, 25], [11, 24], [12, 23], [4, 13], [4, 22], [13, 22]];
