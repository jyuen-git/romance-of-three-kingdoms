// Inline SVG drawings for cities and officers. Colors come from the tokens in styles.css.

function factionColor(factionId) {
  return factionId && factions[factionId] ? factions[factionId].color : "var(--neutral)";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function glyphWidth(tier, scale = 1) {
  return { capital: 15, regional: 13, town: 11 }[tier] * scale;
}

// Isometric walled compound with a hall inside and a faction banner on a pole.
// Regional cities add a second hall roof; capitals add a third.
function cityGlyph(x, y, tier, color, scale = 1) {
  const w = glyphWidth(tier);
  const d = w * 0.55;
  const wall = 3;
  const halls = { capital: 3, regional: 2, town: 1 }[tier];
  const roof = tier === "capital" ? "var(--map-roof-capital)" : "var(--map-roof)";
  const iso = (cx, cy, rw) => `M${cx},${cy - rw * 0.55} L${cx + rw},${cy} L${cx},${cy + rw * 0.55} L${cx - rw},${cy} Z`;
  const hall = (cx, cy, hw) => `
    <path d="M${cx - hw},${cy} L${cx},${cy + hw * 0.55} L${cx + hw},${cy} L${cx + hw},${cy - 3} L${cx},${cy - 3 + hw * 0.55} L${cx - hw},${cy - 3} Z" fill="var(--map-wall-dark)" stroke="var(--map-outline)" stroke-width="0.6"/>
    <path d="M${cx - hw - 1},${cy - 3} L${cx},${cy - 3 - hw * 0.6} L${cx + hw + 1},${cy - 3} L${cx},${cy - 3 + hw * 0.6} Z" fill="${roof}" stroke="var(--map-outline)" stroke-width="0.6"/>
    <path d="M${cx - hw * 0.6},${cy - 3} L${cx},${cy - 6 - hw * 0.2} L${cx + hw * 0.6},${cy - 3}" fill="${roof}" stroke="var(--map-outline)" stroke-width="0.6"/>`;
  const layout = {
    1: [[0, 1, w * 0.5]],
    2: [[-w * 0.25, -1, w * 0.38], [w * 0.3, 2.5, w * 0.34]],
    3: [[0, -2.5, w * 0.42], [-w * 0.42, 2, w * 0.3], [w * 0.42, 2, w * 0.3]]
  }[halls];
  const px = -w * 0.85, top = -w - 10;
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M${-w},0 L0,${d} L${w},0 L${w},${wall} L0,${d + wall} L${-w},${wall} Z" fill="var(--map-wall-dark)" stroke="var(--map-outline)" stroke-width="0.8"/>
    <path d="${iso(0, 0, w)}" fill="var(--map-wall)" stroke="var(--map-outline)" stroke-width="0.8"/>
    <path d="${iso(0, 0, w * 0.78)}" fill="var(--map-yard)"/>
    ${layout.map(([hx, hy, hw]) => hall(hx, hy, hw)).join("")}
    <line x1="${px}" y1="2" x2="${px}" y2="${top}" stroke="var(--map-outline)" stroke-width="2.2"/>
    <line x1="${px}" y1="2" x2="${px}" y2="${top}" stroke="var(--map-pole)" stroke-width="1"/>
    <path class="banner" d="M${px},${top + 1} q4,-2.5 8,0 t8,0 l0,8 q-4,2.5 -8,0 t-8,0 Z" fill="${color}" stroke="var(--map-banner-edge)" stroke-width="1"/>
    <path d="M${px + 2},${top + 5} q3,-1.5 6,0 t6,0" fill="none" stroke="var(--map-banner-edge)" stroke-width="0.7" opacity="0.7"/>
  </g>`;
}

function troopBadge(troops) {
  return `<span class="troop-badge num">${escapeHtml(t("map.troopBadge", { count: (troops / 1000).toFixed(1) }))}</span>`;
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
