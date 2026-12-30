// Inline SVG drawings for cities and officers. Colors come from the tokens in styles.css.

function factionColor(factionId) {
  return factionId && factions[factionId] ? factions[factionId].color : "var(--neutral)";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

// Stored city.size maps onto today's three drawings and roof tokens.
const CITY_DRAWING = {
  small: { width: 13, roof: "town", kind: "town" },
  medium: { width: 18, roof: "regional", kind: "regional" },
  large: { width: 24, roof: "major", kind: "major" }
};

function cityDrawing(size) {
  return CITY_DRAWING[size] || CITY_DRAWING.small;
}

function glyphWidth(size, scale = 1) {
  return cityDrawing(size).width * scale;
}

// Isometric walled compound with a faction banner on a pole.
// Small cities have one hall, medium cities a gatehouse and hall, large cities a palace with towers.
function cityGlyph(x, y, size, color, scale = 1) {
  const drawing = cityDrawing(size);
  const w = drawing.width;
  const d = w * 0.55;
  const wall = w * 0.28;
  const roof = `var(--map-roof-${drawing.roof})`;
  const line = 'stroke="var(--map-outline)" stroke-width="1" stroke-linejoin="round"';
  const iso = (cx, cy, rw) => `M${cx},${cy - rw * 0.55} L${cx + rw},${cy} L${cx},${cy + rw * 0.55} L${cx - rw},${cy} Z`;
  const block = (cx, cy, rw, hgt, fill, side) => `
    <path d="M${cx - rw},${cy} L${cx},${cy + rw * 0.55} L${cx + rw},${cy} L${cx + rw},${cy - hgt} L${cx},${cy - hgt + rw * 0.55} L${cx - rw},${cy - hgt} Z" fill="${side}" ${line}/>
    <path d="${iso(cx, cy - hgt, rw)}" fill="${fill}" ${line}/>`;
  const hall = (cx, cy, hw, hgt) => `${block(cx, cy, hw, hgt, "var(--map-wall)", "var(--map-wall-dark)")}
    <path d="M${cx - hw * 1.25},${cy - hgt} L${cx},${cy - hgt - hw * 0.7} L${cx + hw * 1.25},${cy - hgt} L${cx},${cy - hgt + hw * 0.7} Z" fill="${roof}" ${line}/>
    <path d="M${cx - hw * 0.7},${cy - hgt} L${cx},${cy - hgt - hw * 0.9} L${cx + hw * 0.7},${cy - hgt} Z" fill="${roof}" ${line}/>`;
  const buildings = {
    town: () => hall(0, 2, w * 0.5, 4),
    regional: () => hall(0, -1, w * 0.48, 6) + hall(-w * 0.45, 4, w * 0.22, 3) + hall(w * 0.45, 4, w * 0.22, 3),
    major: () => hall(-w * 0.55, 0, w * 0.2, 7) + hall(w * 0.55, 0, w * 0.2, 7) +
      hall(0, 1, w * 0.45, 7) + hall(0, -9, w * 0.28, 4) + hall(0, d * 0.62, w * 0.2, 4)
  }[drawing.kind]();
  const px = -w * 0.8, top = -w - 14;
  const bw = w * 0.55 + 6, bh = w * 0.3 + 4;
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="${iso(0, wall + 2, w * 1.08)}" fill="var(--map-outline)" opacity="0.3"/>
    ${block(0, wall, w, wall, "var(--map-wall)", "var(--map-wall-dark)")}
    <path d="${iso(0, 0, w * 0.8)}" fill="var(--map-yard)"/>
    ${buildings}
    <line x1="${px}" y1="2" x2="${px}" y2="${top}" stroke="var(--map-outline)" stroke-width="3"/>
    <line x1="${px}" y1="2" x2="${px}" y2="${top}" stroke="var(--map-pole)" stroke-width="1.4"/>
    <path class="banner" d="M${px},${top + 1} q${bw / 4},-3 ${bw / 2},0 t${bw / 2},0 l0,${bh} q${-bw / 4},3 ${-bw / 2},0 t${-bw / 2},0 Z" fill="${color}" stroke="var(--map-banner-edge)" stroke-width="1.3"/>
  </g>`;
}

function troopBadge(troops) {
  return `<span class="troop-badge num">${escapeHtml(formatCompactNumber(troops))}</span>`;
}

function roleGlyph(role, color) {
  const shapes = {
    ruler: `<path d="M3,13 L3,6 L7,9 L10,4 L13,9 L17,6 L17,13 Z" fill="${color}"/><line x1="3" y1="16" x2="17" y2="16"/>`,
    strategist: `<path d="M10,5 C7,2 4,4 4,8 C4,10 6,11 6,13 L10,13 Z"/><path d="M10,5 C13,2 16,4 16,8 C16,10 14,11 14,13 L10,13 Z"/><line x1="10" y1="5" x2="10" y2="16"/>`,
    governor: `<rect x="4" y="8" width="12" height="8"/><path d="M3,8 L10,3 L17,8 Z" fill="${color}"/>`,
    general: `<line x1="10" y1="2" x2="10" y2="15"/><path d="M7,5 L10,2 L13,5"/><line x1="6" y1="12" x2="14" y2="12"/><line x1="10" y1="15" x2="10" y2="18"/>`
  };
  return `<g stroke="${color}" stroke-width="1.6" fill="none">${shapes[role]}</g>`;
}

function sealChar(name) {
  return escapeHtml(Array.from(name)[0] || "");
}

// Placeholder crest: framed bust, seal character and a role seal in the corner.
function officerPortrait(name, role, color) {
  return `<svg class="portrait" viewBox="0 0 64 80" width="64" height="80" aria-hidden="true">
    <rect x="1" y="1" width="62" height="78" rx="4" fill="var(--parchment)" stroke="${color}" stroke-width="2"/>
    <g class="bust">
      <circle cx="32" cy="27" r="13" fill="var(--bust)" stroke="var(--ink)" stroke-width="1.2"/>
      <path d="M14,66 C14,48 50,48 50,66 Z" fill="var(--bust)" stroke="var(--ink)" stroke-width="1.2"/>
      <path d="M20,20 Q32,6 44,20 L44,16 Q32,4 20,16 Z" fill="var(--ink)"/>
      <text x="32" y="33" text-anchor="middle" class="seal-char">${sealChar(name)}</text>
    </g>
    <rect x="44" y="58" width="16" height="16" rx="2" fill="var(--vermilion)"/>
    <g transform="translate(44 58) scale(0.8)">${roleGlyph(role, "var(--panel)")}</g>
  </svg>`;
}
