// SVG map: drawing, selection, pan and zoom. The camera lives in ui.camera.

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 1.4;
const HIT_RADIUS = 22;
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
  svg.innerHTML = `
    <defs>
      <pattern id="paper" width="6" height="6" patternUnits="userSpaceOnUse">
        <rect width="6" height="6" fill="var(--parchment)"/>
        <circle cx="1" cy="1" r="0.4" fill="var(--parchment-deep)"/>
      </pattern>
    </defs>
    <g id="layer-sea"><rect x="0" y="0" width="${MAP_WIDTH}" height="${MAP_HEIGHT}" fill="var(--water)"/></g>
    <g id="layer-land"><path d="${LAND_PATH}" fill="url(#paper)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/></g>
    <g id="layer-terrain">
      ${TERRAIN_AREAS.map(a => `<ellipse cx="${a.cx}" cy="${a.cy}" rx="${a.rx}" ry="${a.ry}" fill="${a.fill}" opacity="${a.opacity}"/>`).join("")}
      <g fill="none" stroke="var(--mountain)" stroke-width="1.1" opacity="0.7">${MOUNTAIN_PATHS.map(d => `<path d="${d}"/>`).join("")}</g>
    </g>
    <g id="layer-rivers">
      ${RIVERS.map(r => `<path d="${r.d}" fill="none" stroke="${r.stroke}" stroke-width="${r.width}" stroke-linecap="round" stroke-linejoin="round" opacity="${r.opacity}"/>`).join("")}
      ${LAKES.map(l => `<ellipse cx="${l.cx}" cy="${l.cy}" rx="${l.rx}" ry="${l.ry}" fill="var(--river)" opacity="0.45"/>`).join("")}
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
function cityAt(e) {
  const pt = mapPoint(e);
  let best = null;
  let bestDist = HIT_RADIUS;
  for (const c of cities) {
    const p = CITY_POSITIONS[c.id];
    const d = Math.hypot(p.x - pt.x, p.y - pt.y);
    if (d <= bestDist) { best = c.id; bestDist = d; }
  }
  if (best && bestDist <= 12) return best;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const label = target && target.closest("[data-label]");
  return label ? label.dataset.label : best;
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

  document.getElementById("layer-roads").innerHTML = roads.map(([a, b]) => {
    const pa = CITY_POSITIONS[a], pb = CITY_POSITIONS[b];
    const mine = getCity(a).owner === playerFaction && getCity(b).owner === playerFaction;
    return `<line class="road" x1="${pa.x}" y1="${pa.y}" x2="${pb.x}" y2="${pb.y}"
      stroke="${mine ? factionColor(playerFaction) : "var(--ink-soft)"}" stroke-width="${mine ? 2.6 : 1.8}" stroke-dasharray="7 4" opacity="0.75"/>`;
  }).join("");

  // Draw the selected city last so it sits on top.
  const ordered = cities.filter(c => c.id !== ui.selectedCityId).concat(getCity(ui.selectedCityId) || []);

  document.getElementById("layer-cities").innerHTML = ordered.map(c => {
    const p = CITY_POSITIONS[c.id];
    const tier = cityTier(c);
    const color = factionColor(c.owner);
    const selected = c.id === ui.selectedCityId;
    return `<g class="map-city" data-city="${c.id}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${escapeHtml(cityName(c.id))}">
      <circle cx="${p.x}" cy="${p.y}" r="${HIT_RADIUS}" fill="transparent"/>
      ${selected ? `<circle class="selected-ring" cx="${p.x}" cy="${p.y}" r="${glyphWidth(tier) + 9}" fill="none" stroke="var(--vermilion)" stroke-width="2.5"/>` : ""}
      ${cityGlyph(p.x, p.y, tier, color)}
      ${c.owner === playerFaction ? `<circle cx="${p.x - 14}" cy="${p.y + 10}" r="4" fill="${color}" stroke="var(--panel)" stroke-width="1.2"/>` : ""}
    </g>`;
  }).join("");

  const size = labelSize();
  const placeLabels = MAP_LABELS.map(l => `<text class="place-label" x="${l.x}" y="${l.y}" font-size="${size}"
    text-anchor="${l.anchor || "start"}" fill="${l.fill || "var(--ink-soft)"}"
    ${l.rotate ? `transform="rotate(${l.rotate} ${l.x} ${l.y})"` : ""}>${escapeHtml(t(l.key))}</text>`).join("");

  // Push nameplates outward when small screens enlarge them.
  const spread = Math.max(1, size / 15);
  const cityLabels = ordered.map(c => {
    const p = CITY_POSITIONS[c.id];
    const classes = ["city-label"];
    if (c.id === ui.selectedCityId) classes.push("selected");
    if (c.owner === playerFaction) classes.push("mine");
    return `<g class="${classes.join(" ")}" data-label="${c.id}">
      <rect rx="2"/>
      <text x="${p.x + p.dx * spread}" y="${p.y + p.dy * spread + 3}" text-anchor="${p.anchor}" font-size="${size}">${escapeHtml(cityName(c.id))}</text>
    </g>`;
  }).join("");

  const labels = document.getElementById("layer-labels");
  labels.innerHTML = placeLabels + cityLabels;
  // Fit each nameplate to its measured text.
  labels.querySelectorAll(".city-label").forEach(g => {
    const box = g.querySelector("text").getBBox();
    const pad = size * 0.3;
    const rect = g.querySelector("rect");
    rect.setAttribute("x", box.x - pad);
    rect.setAttribute("y", box.y);
    rect.setAttribute("width", box.width + pad * 2);
    rect.setAttribute("height", box.height);
  });

  renderOverlay();

  document.getElementById("legend").innerHTML = ["liu", "cao", "sun", "yuan", "biao", null].map(f =>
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
    `<circle class="hover-ring" cx="${p.x}" cy="${p.y}" r="${r}" fill="none" stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="3 2"/>`;
  const badge = t("map.troopBadge", { count: (c.troops / 1000).toFixed(1) });
  overlay.innerHTML = `${ring}
    <g class="map-badge" transform="translate(${p.x} ${p.y + r + size * 0.2})">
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
