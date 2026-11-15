// Papasamyam (malefic balance) between bride and groom.
// Method (RoxyAPI's published scheme; schools differ, so every point is itemised):
//   malefics Sun, Mars, Saturn, Rahu in houses 1, 2, 4, 7, 8, 12
//   counted from Lagna (1 point), Moon (0.5) and Venus (0.25);
//   balanced when the bride's total is not more than the groom's.
export const PAPA_PLANETS = [0, 2, 6, 7];
export const PAPA_HOUSES = [1, 2, 4, 7, 8, 12];
export const PAPA_REFS = [
  { key: 'lagna', weight: 1, name: ['Lagna', 'லக்னம்'] },
  { key: 'moon', weight: 0.5, name: ['Moon', 'சந்திரன்'] },
  { key: 'venus', weight: 0.25, name: ['Venus', 'சுக்கிரன்'] },
];

/** Points for one chart: { total, items:[{ref, planet, house, points}], lagnaUsed } */
export function papaPoints(chart) {
  const P = chart.planets;
  const refRasi = { lagna: chart.timeKnown ? chart.lagna.rasi : null, moon: P[1].rasi, venus: P[5].rasi };
  const items = [];
  for (const ref of PAPA_REFS) {
    const r0 = refRasi[ref.key];
    if (r0 === null) continue;
    for (const id of PAPA_PLANETS) {
      const house = ((P[id].rasi - r0 + 12) % 12) + 1;
      if (PAPA_HOUSES.includes(house)) items.push({ ref: ref.key, planet: id, house, points: ref.weight });
    }
  }
  return { total: items.reduce((a, x) => a + x.points, 0), items, lagnaUsed: chart.timeKnown };
}

export function papasamyam(brideChart, groomChart) {
  const b = papaPoints(brideChart), g = papaPoints(groomChart);
  return { bride: b, groom: g, balanced: b.total <= g.total, bothLagna: b.lagnaUsed && g.lagnaUsed };
}
