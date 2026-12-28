// SVG map: drawing, selection, pan and zoom. The camera lives in ui.camera.

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 1.4;
const HIT_RADIUS = 26;
const DRAG_THRESHOLD = 5;

let mapDrag = null;
let hoveredCityId = null;

function mapSvg() {
  return document.getElementById("map");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function setCamera(x, y, k) {
  k = clamp(k, ZOOM_MIN, ZOOM_MAX);
  ui.camera = {
    x: clamp(x, 0, MAP_WIDTH - MAP_WIDTH / k),
    y: clamp(y, 0, MAP_HEIGHT - MAP_HEIGHT / k),
    k
  };
  applyCamera();
}

function applyCamera() {
  const { x, y, k } = ui.camera;
  mapSvg().setAttribute("viewBox", `${x} ${y} ${MAP_WIDTH / k} ${MAP_HEIGHT / k}`);
}

function zoomMap(factor) {
  const { x, y, k } = ui.camera;
  const next = clamp(k * factor, ZOOM_MIN, ZOOM_MAX);
  if (next === k) return;
  const cx = x + MAP_WIDTH / 2 / k;
  const cy = y + MAP_HEIGHT / 2 / k;
  setCamera(cx - MAP_WIDTH / 2 / next, cy - MAP_HEIGHT / 2 / next, next);
  renderMap();
}

function resetMapView() {
  setCamera(0, 0, 1);
  renderMap();
}

// Map units per screen pixel.
function unitsPerPixel() {
  const ctm = mapSvg().getScreenCTM();
  return ctm && ctm.a ? 1 / ctm.a : 1;
}

// Labels shrink by 1/√k as the map zooms in, but never below 13 screen pixels.
function labelSize() {
  return Math.max(15 / Math.sqrt(ui.camera.k), 13 * unitsPerPixel());
}

function initMap() {
  const svg = mapSvg();
  const terrain = buildTerrainImage();
  const rivers = RIVERS.map((r, i) => {
    const d = windingPath(pathPoints(r.d), 11 + i, 10);
    return `<path d="${d}" fill="none" stroke="var(--map-river-bank)" stroke-width="${r.width + 2.5}" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="${d}" fill="none" stroke="var(--map-river)" stroke-width="${r.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
  }).reverse().join("");
  svg.innerHTML = `
    <defs><clipPath id="land-clip"><path d="${LAND_PATH}"/></clipPath></defs>
    <g id="layer-sea"><rect x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="var(--map-sea-deep)"/></g>
    <g id="layer-terrain"><image href="${terrain.url}" width="${MAP_WIDTH}" height="${MAP_HEIGHT}"/></g>
    <g id="layer-borders"><image href="${buildBorderImage(terrain.land)}" width="${MAP_WIDTH}" height="${MAP_HEIGHT}"/></g>
    <g id="layer-rivers" clip-path="url(#land-clip)">
      ${rivers}
      ${LAKES.map((l, i) => `<path d="${lakePath(l, 30 + i)}" fill="var(--map-river)" stroke="var(--map-river-bank)" stroke-width="2"/>`).join("")}
    </g>
    <g id="layer-roads"></g>
    <g id="layer-cities"></g>
    <g id="layer-labels"></g>
    <g id="layer-overlay"></g>`;

  svg.addEventListener("pointerdown", onMapPointerDown);
  svg.addEventListener("pointermove", onMapPointerMove);
  svg.addEventListener("pointerup", onMapPointerUp);
  svg.addEventListener("pointercancel", endMapDrag);
  svg.addEventListener("pointerleave", () => { if (!mapDrag) setHover(null); });
  svg.addEventListener("wheel", onMapWheel, { passive: false });
  svg.addEventListener("keydown", e => {
    const id = e.target.dataset && e.target.dataset.city;
    if (id && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      selectCity(id);
      const again = svg.querySelector(`#layer-cities [data-city="${id}"]`);
      if (again) again.focus();
    }
  });

  document.getElementById("zoom-in").addEventListener("click", () => zoomMap(ZOOM_STEP));
  document.getElementById("zoom-out").addEventListener("click", () => zoomMap(1 / ZOOM_STEP));
  document.getElementById("zoom-reset").addEventListener("click", resetMapView);

  let lastWidth = 0;
  new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (width && Math.abs(width - lastWidth) > 1) {
      lastWidth = width;
      renderMap();
    }
  }).observe(svg);
}

function mapPoint(e) {
  const svg = mapSvg();
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return pt;
}

// Hit areas overlap in crowded regions, so the nearest city wins.
// A city's hit area takes priority over a neighbor's label; labels count only outside every hit area.
function cityAt(e) {
  const pt = mapPoint(e);
  let best = null;
  let bestDist = Infinity;
  for (const c of cities) {
    const p = CITY_POSITIONS[c.id];
    const d = Math.hypot(p.x - pt.x, p.y - pt.y);
    if (d <= Math.max(HIT_RADIUS, glyphWidth(cityTier(c))) && d < bestDist) { best = c.id; bestDist = d; }
  }
  if (best) return best;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const label = target && target.closest("[data-label]");
  return label ? label.dataset.label : null;
}

function onMapPointerDown(e) {
  if (e.button !== 0 || mapDrag) return;
  mapDrag = { id: e.pointerId, px: e.clientX, py: e.clientY, vx: ui.camera.x, vy: ui.camera.y, moved: false, city: cityAt(e) };
  mapSvg().setPointerCapture(e.pointerId);
}

function onMapPointerMove(e) {
  if (!mapDrag) {
    setHover(cityAt(e));
    return;
  }
  if (e.pointerId !== mapDrag.id) return;
  const dx = e.clientX - mapDrag.px;
  const dy = e.clientY - mapDrag.py;
  if (!mapDrag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
  mapDrag.moved = true;
  mapSvg().classList.add("dragging");
  setHover(null);
  const u = unitsPerPixel();
  setCamera(mapDrag.vx - dx * u, mapDrag.vy - dy * u, ui.camera.k);
}

function onMapPointerUp(e) {
  if (!mapDrag || e.pointerId !== mapDrag.id) return;
  const { moved, city } = mapDrag;
  endMapDrag();
  if (!moved && city) selectCity(city);
}

function endMapDrag() {
  mapDrag = null;
  mapSvg().classList.remove("dragging");
}

let lastWheel = 0;
function onMapWheel(e) {
  e.preventDefault();
  const now = Date.now();
  if (now - lastWheel < 150 || !e.deltaY) return;
  lastWheel = now;
  zoomMap(e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
}

function setHover(id) {
  if (id === hoveredCityId) return;
  hoveredCityId = id;
  mapSvg().classList.toggle("over-city", Boolean(id));
  renderOverlay();
}

function renderMap() {
  const svg = mapSvg();
  applyCamera();
  svg.setAttribute("aria-label", t("map.label"));
  const k = ui.camera.k;
  document.getElementById("zoom-level").textContent = t("map.zoomLevel", { percent: Math.round(k * 100) });
  document.getElementById("zoom-in").disabled = k >= ZOOM_MAX;
  document.getElementById("zoom-out").disabled = k <= ZOOM_MIN;

  // Draw every road edge first so crossing roads join cleanly.
  const roadPaths = roads.map(([a, b], i) => {
    const pa = CITY_POSITIONS[a], pb = CITY_POSITIONS[b];
    const mine = getCity(a).owner === playerFaction && getCity(b).owner === playerFaction;
    return { d: windingPath([[pa.x, pa.y], [pb.x, pb.y]], 100 + i, 14), mine };
  });
  document.getElementById("layer-roads").innerHTML =
    roadPaths.map(r => `<path class="road-edge" d="${r.d}" fill="none"/>`).join("") +
    roadPaths.map(r => `<path class="road${r.mine ? " mine" : ""}" d="${r.d}" fill="none"/>`).join("");

  // Draw from north to south, with the selected city last so it sits on top.
  const ordered = cities.filter(c => c.id !== ui.selectedCityId)
    .sort((a, b) => CITY_POSITIONS[a.id].y - CITY_POSITIONS[b.id].y)
    .concat(getCity(ui.selectedCityId) || []);

  document.getElementById("layer-cities").innerHTML = ordered.map(c => {
    const p = CITY_POSITIONS[c.id];
    const tier = cityTier(c);
    const color = factionColor(c.owner);
    const selected = c.id === ui.selectedCityId;
    return `<g class="map-city" data-city="${c.id}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${escapeHtml(cityName(c.id))}">
      <circle cx="${p.x}" cy="${p.y}" r="${Math.max(HIT_RADIUS, glyphWidth(tier))}" fill="transparent"/>
      ${selected ? `<circle class="selected-ring" cx="${p.x}" cy="${p.y}" r="${glyphWidth(tier) + 8}" fill="var(--map-select)" fill-opacity="0.25" stroke="var(--map-select)" stroke-width="2.5"/>` : ""}
      ${cityGlyph(p.x, p.y, tier, color)}
      ${c.owner === playerFaction ? `<circle cx="${p.x + glyphWidth(tier) + 1}" cy="${p.y + glyphWidth(tier) * 0.45}" r="4.5" fill="var(--map-mine)" stroke="var(--map-outline)" stroke-width="1.2"/>` : ""}
    </g>`;
  }).join("");

  const size = labelSize();
  const cityLabels = ordered.map(c => {
    const p = CITY_POSITIONS[c.id];
    const tier = cityTier(c);
    const w = glyphWidth(tier);
    const fs = size * { major: 1.2, regional: 1.08, town: 1 }[tier];
    const [x, y, anchor] = {
      below: [p.x, p.y + w * 0.85 + fs, "middle"],
      left: [p.x - w - 8, p.y + fs * 0.4, "end"],
      right: [p.x + w + 8, p.y + fs * 0.4, "start"]
    }[p.label];
    const classes = ["city-label", tier];
    if (c.id === ui.selectedCityId) classes.push("selected");
    if (c.owner === playerFaction) classes.push("mine");
    return `<g class="${classes.join(" ")}" data-label="${c.id}">
      <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${fs}" stroke-width="${fs * 0.3}">${escapeHtml(cityName(c.id))}</text>
    </g>`;
  }).join("");

  const labels = document.getElementById("layer-labels");
  labels.innerHTML = cityLabels;

  renderOverlay();

  document.getElementById("legend").innerHTML = [...FACTION_ORDER, null].map(f =>
    `<span class="legend-item"><span class="swatch" style="background:${factionColor(f)}"></span>${escapeHtml(factionName(f))}</span>`
  ).join("");
}

function renderOverlay() {
  const overlay = document.getElementById("layer-overlay");
  const c = hoveredCityId && getCity(hoveredCityId);
  if (!c) { overlay.innerHTML = ""; return; }
  const p = CITY_POSITIONS[c.id];
  const r = glyphWidth(cityTier(c)) + 7;
  const size = labelSize();
  const ring = c.id === ui.selectedCityId ? "" :
    `<circle class="hover-ring" cx="${p.x}" cy="${p.y}" r="${r}" fill="none" stroke="var(--map-label)" stroke-width="1.5" stroke-dasharray="3 2"/>`;
  const badge = formatCompactNumber(c.troops);
  overlay.innerHTML = `${ring}
    <g class="map-badge" transform="translate(${p.x + r + size * 1.4} ${p.y - r - size})">
      <rect rx="2"/>
      <text text-anchor="middle" y="${size}" font-size="${size}">${escapeHtml(badge)}</text>
    </g>`;
  const box = overlay.querySelector("text").getBBox();
  const rect = overlay.querySelector("rect");
  const pad = size * 0.3;
  rect.setAttribute("x", box.x - pad);
  rect.setAttribute("y", box.y);
  rect.setAttribute("width", box.width + pad * 2);
  rect.setAttribute("height", box.height);
}
