// Line icons for the home screen and navigation (24×24, drawn with currentColor).
const P = {
  plus: '<path d="M12 5v14M5 12h14"/>',
  scroll: '<path d="M7 4h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7"/><path d="M7 4a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2zM7 20a2 2 0 0 1-2-2v-1h4v1"/><path d="M11 9h5M11 12h5M11 15h3"/>',
  rings: '<circle cx="9" cy="13" r="5"/><circle cx="15" cy="13" r="5"/><path d="M10.5 5.5 12 4l1.5 1.5"/>',
  ring: '<circle cx="12" cy="14" r="6"/><path d="M9 8 10.5 4h3L15 8"/><path d="M10.5 4 12 7l1.5-3"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/><path d="M15.5 4.5l2-2M18 6h2.5"/>',
  family: '<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="7" r="2.5"/><circle cx="12" cy="12.5" r="2"/><path d="M3.5 20v-3a4.5 4.5 0 0 1 9 0M11.5 17a4.5 4.5 0 0 1 9 0v3M9 20v-1.5a3 3 0 0 1 6 0V20"/>',
  briefcase: '<rect x="3.5" y="7.5" width="17" height="12" rx="2"/><path d="M9 7.5V5.5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5.5v2M3.5 12.5h17M11 12.5v2h2v-2"/>',
  almanac: '<path d="M5 4h11l3 3v13H5z"/><path d="M16 4v3h3"/><circle cx="12" cy="12" r="2.6"/><path d="M12 7.5v1.2M12 15.3v1.2M7.5 12h1.2M15.3 12h1.2M8.8 8.8l.9.9M14.3 14.3l.9.9M8.8 15.2l.9-.9M14.3 9.7l.9-.9"/>',
  calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/><path d="M17 4.5l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5L15 6.5l1.5-.5z"/>',
  year: '<path d="M4 19.5h16"/><path d="M6.5 16v-3M10.5 16v-6M14.5 16V8M18.5 16V5"/><path d="M5 9.5 9.5 6l3 2 6-4.5"/>',
  saturn: '<circle cx="12" cy="12" r="4.5"/><ellipse cx="12" cy="12" rx="9.5" ry="3.2" transform="rotate(-20 12 12)"/>',
  lamp: '<path d="M4 15.5h16c-1 2.8-4.2 4.5-8 4.5s-7-1.7-8-4.5z"/><path d="M12 4c2 2.3 2.6 4.3 1.6 6a1.8 1.8 0 0 1-3.2 0C9.4 8.3 10 6.3 12 4z"/><path d="M12 12v3.5"/>',
  shadowmoon: '<circle cx="12" cy="12" r="7.5"/><path d="M12 4.5a7.5 7.5 0 0 1 0 15z" fill="currentColor" stroke="none" opacity=".35"/><path d="M12 8v4.5M12 15.5v.5"/>',
  search: '<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4.5 4.5"/><path d="M10.5 8l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z"/>',
  stars: '<path d="M8 3.5l1.2 2.8 3 .3-2.3 2 .7 3L8 10l-2.6 1.6.7-3-2.3-2 3-.3z"/><path d="M17 11l.9 2 2.1.2-1.6 1.4.5 2.1-1.9-1.1-1.9 1.1.5-2.1-1.6-1.4 2.1-.2z"/><circle cx="7" cy="17.5" r="1.2"/>',
  baby: '<circle cx="12" cy="9" r="4.5"/><path d="M10.3 8.5h.01M13.7 8.5h.01M10.6 10.8c.8.6 2 .6 2.8 0"/><path d="M12 4.5c0-1 .8-1.5 1.5-1.2"/><path d="M6.5 20a5.5 5.5 0 0 1 11 0"/>',
  name: '<path d="M4 18.5h7"/><path d="M14.5 5.5l4 4L9 19H5v-4z"/><path d="M13 7l4 4"/>',
  hand: '<path d="M8 13V5.5a1.5 1.5 0 0 1 3 0V11M11 10.5V4.5a1.5 1.5 0 0 1 3 0v6M14 10.5V5.5a1.5 1.5 0 0 1 3 0V13c0 4-2.5 7-6 7-2.4 0-3.9-1.2-5.3-3.3L4 14.2a1.5 1.5 0 0 1 2.5-1.6L8 14.5"/><path d="M11.5 15.5c.8.7 2.2.7 3 0"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  cards: '<rect x="3.5" y="6" width="10" height="15" rx="1.6" transform="rotate(-10 8.5 13.5)"/><rect x="10.5" y="3.5" width="10" height="15" rx="1.6"/><path d="M15.5 7.5l1 2.2 2.3.2-1.8 1.5.6 2.3-2.1-1.3-2.1 1.3.6-2.3-1.8-1.5 2.3-.2z"/>',
  home: '<path d="M4 11 12 4l8 7"/><path d="M6 9.5V20h12V9.5"/><path d="M10 20v-5h4v5"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2 5.5 5.5"/><circle cx="12" cy="12" r="6.3"/>',
};
export function icon(name, size = 24) {
  return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || P.plus}</svg>`;
}
