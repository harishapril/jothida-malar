// South Indian style chart (fixed signs) as SVG.
import { PLANET_ABBR, LAGNA_ABBR, RASI } from '../data/names.js';

// grid position [row, col] for each rasi 0..11
const POS = [[0, 1], [0, 2], [0, 3], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [2, 0], [1, 0], [0, 0]];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/**
 * items: array of { rasi, label, retro, combust } ; lagnaRasi: number|null
 */
export function chartSVG({ items, lagnaRasi, title, sub, lg, showSignNames = true }) {
  const W = 360, cell = W / 4;
  const parts = [];
  parts.push(`<svg viewBox="0 0 ${W} ${W}" xmlns="http://www.w3.org/2000/svg" class="chart" role="img" aria-label="${esc(title)}">`);
  parts.push(`<rect x="1" y="1" width="${W - 2}" height="${W - 2}" class="c-bg"/>`);
  for (let r = 0; r < 12; r++) {
    const [row, col] = POS[r];
    const x = col * cell, y = row * cell;
    parts.push(`<rect x="${x + 1}" y="${y + 1}" width="${cell - 2}" height="${cell - 2}" data-rasi="${r}" class="c-box${r === lagnaRasi ? ' c-lagna' : ''}"/>`);
    if (r === lagnaRasi) parts.push(`<line x1="${x + 1}" y1="${y + 24}" x2="${x + 24}" y2="${y + 1}" class="c-diag"/>`);
    if (showSignNames) parts.push(`<text x="${x + cell - 5}" y="${y + cell - 6}" class="c-sign" text-anchor="end">${esc(RASI[r][lg].split(' ')[0])}</text>`);
    const labels = [];
    if (r === lagnaRasi) labels.push(`<tspan class="c-lag">${LAGNA_ABBR[lg]}</tspan>`);
    for (const it of items.filter((i) => i.rasi === r)) {
      let mark = '';
      if (it.retro) mark += lg ? '(வ)' : '(R)';
      if (it.combust) mark += lg ? '(அ)' : '(C)';
      labels.push(`<tspan class="c-pl">${esc(it.label)}${mark ? `<tspan class="c-mk">${mark}</tspan>` : ''}</tspan>`);
    }
    // two labels per line
    const lines = [];
    for (let i = 0; i < labels.length; i += 2) lines.push(labels.slice(i, i + 2).join(' '));
    const startY = y + 26 + (lines.length > 3 ? -6 : 0);
    lines.forEach((ln, i) => parts.push(`<text x="${x + cell / 2}" y="${startY + i * 17}" text-anchor="middle" class="c-txt">${ln}</text>`));
  }
  parts.push(`<rect x="${cell + 1}" y="${cell + 1}" width="${cell * 2 - 2}" height="${cell * 2 - 2}" class="c-center"/>`);
  parts.push(`<text x="${W / 2}" y="${W / 2 - 8}" text-anchor="middle" class="c-title">${esc(title)}</text>`);
  if (sub) parts.push(`<text x="${W / 2}" y="${W / 2 + 16}" text-anchor="middle" class="c-sub">${esc(sub)}</text>`);
  parts.push('</svg>');
  return parts.join('');
}

export function rasiChart(chart, lg, title, sub) {
  const items = chart.planets.map((p) => ({ rasi: p.rasi, label: PLANET_ABBR[p.id][lg], retro: p.retro && p.id < 7, combust: p.combust }));
  return chartSVG({ items, lagnaRasi: chart.timeKnown ? chart.lagna.rasi : null, title, sub, lg });
}
export function navamsaChart(chart, lg, title, sub) {
  const items = chart.planets.map((p) => ({ rasi: p.navRasi, label: PLANET_ABBR[p.id][lg] }));
  return chartSVG({ items, lagnaRasi: chart.timeKnown ? chart.lagna.navRasi : null, title, sub, lg });
}
