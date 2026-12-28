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
  return { capital: 13, regional: 10, town: 7.5 }[tier] * scale;
}

// Wall silhouette, faction roof (one for regional, two for capital) and pennant.
function cityGlyph(x, y, tier, color, scale = 1) {
  const w = glyphWidth(tier, scale);
  const h = { capital: 9, regional: 7.5, town: 6 }[tier] * scale;
  const top = -h * 0.2;
  const tooth = h * 0.25;
  const step = w * 0.33;
  const merlon = `l${step},0 l0,${-tooth} l${step},0 l0,${tooth}`;
  const wall = `M${-w},${top} ${merlon} l${w * 0.01},0 ${merlon} l${w * 0.01},0 ${merlon} L${w},${top}`;
  const roof = (rw, ry, peak) =>
    `<path d="M${-rw},${ry} Q0,${peak} ${rw},${ry} Z" fill="${color}" stroke="var(--ink)" stroke-width="1.1"/>`;
  const px = w * 0.75;
  const py = -h * (tier === "capital" ? 3.1 : 2.3);
  return `<g transform="translate(${x} ${y})">
    <rect x="${-w}" y="${top}" width="${w * 2}" height="${h * 1.2}" fill="var(--panel)" stroke="var(--ink)" stroke-width="1.4"/>
    <path d="${wall}" fill="var(--panel)" stroke="var(--ink)" stroke-width="1.2"/>
    ${tier !== "town" ? roof(w * 0.7, -h * 0.45, -h * 1.35) : ""}
    ${tier === "capital" ? roof(w * 0.45, -h * 1.15, -h * 1.95) : ""}
    <path d="M${-w * 0.22},${h} L${-w * 0.22},${h * 0.45} Q0,${h * 0.05} ${w * 0.22},${h * 0.45} L${w * 0.22},${h} Z" fill="var(--ink)"/>
    <line x1="${px}" y1="${top}" x2="${px}" y2="${py}" stroke="var(--ink)" stroke-width="1.2"/>
    <path d="M${px},${py} l${w * 0.9},${h * 0.32} l${-w * 0.9},${h * 0.32} Z" fill="${color}" stroke="var(--ink)" stroke-width="0.8"/>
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
