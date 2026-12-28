// SVG map: drawing, selection, pan and zoom. The camera lives in ui.camera.

const ZOOM_MIN = 1;
const ZOOM_MAX = 3;
const ZOOM_STEP = 1.4;
const HIT_RADIUS = 26;
const HIT_RADIUS_PX = 22;
const DRAG_THRESHOLD = 5;
const LABEL_SIDES = ["below", "left", "right", "above", "below-left", "below-right", "above-left", "above-right"];
const LABEL_OFFSETS = [0, 6, 12, 18, 26, 36];
const LABEL_GAP_MAX = 28;

let mapDrag = null;
let hoveredCityId = null;
const activePointers = new Map();
let pinch = null;
let lastPointer = null;

function mapSvg() {
  return document.getElementById("map");
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function stackedLayout() {
  return window.matchMedia("(max-width: 1000px)").matches;
}

function mapPageScroll() {
  return stackedLayout() && ui.camera.k <= ZOOM_MIN;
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

function nearestNeighborDistance(cityId) {
  const p = CITY_POSITIONS[cityId];
  let nearest = Infinity;
  for (const c of cities) {
    if (c.id === cityId) continue;
    const q = CITY_POSITIONS[c.id];
    nearest = Math.min(nearest, Math.hypot(p.x - q.x, p.y - q.y));
  }
  return nearest;
}

// Finger-sized on small maps, but never so large that it swallows a neighbor.
function hitRadius(cityId) {
  const finger = HIT_RADIUS_PX * unitsPerPixel();
  const room = cityId ? nearestNeighborDistance(cityId) * 0.48 : finger;
  return Math.max(HIT_RADIUS, Math.min(finger, room), cityId ? glyphWidth(cityTier(getCity(cityId))) : 0);
}

// Labels shrink by 1/√k as the map zooms in, but never below 13 screen pixels.
function labelSize() {
  return Math.max(15 / Math.sqrt(ui.camera.k), 13 * unitsPerPixel());
}

function updateMapMode() {
  const svg = mapSvg();
  svg.classList.toggle("page-scroll", mapPageScroll());
  svg.classList.toggle("zoomed", ui.camera.k > ZOOM_MIN);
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
  svg.addEventListener("pointercancel", onMapPointerUp);
  svg.addEventListener("pointerleave", () => { if (!mapDrag && !pinch) setHover(null); });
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

  window.addEventListener("resize", () => {
    if (ui.screen === "game") renderMap();
  });
}

function mapPoint(e) {
  const svg = mapSvg();
  const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return pt;
}

function markerBox(id) {
  const glyph = mapSvg().querySelector(`#layer-cities [data-city="${id}"] > g`);
  return glyph ? glyph.getBoundingClientRect() : null;
}

function pointInBox(x, y, box, pad) {
  return box && x >= box.left - pad && x <= box.right + pad && y >= box.top - pad && y <= box.bottom + pad;
}

// A press on a marker, banner or hit circle selects the nearest of those cities.
// Labels count only outside every marker and hit circle.
function cityAt(e) {
  const claimed = cityAtPoint(e.clientX, e.clientY);
  if (claimed) return claimed;
  const target = document.elementFromPoint(e.clientX, e.clientY);
  const label = target && target.closest("[data-label]");
  if (label && label.getAttribute("visibility") !== "hidden") return label.dataset.label;
  return null;
}

function pointerDistance(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function onMapPointerDown(e) {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  mapSvg().setPointerCapture(e.pointerId);

  if (activePointers.size === 2) {
    const [a, b] = [...activePointers.values()];
    pinch = { dist: pointerDistance(a, b), k: ui.camera.k };
    mapDrag = null;
    mapSvg().classList.remove("dragging");
    setHover(null);
    return;
  }
  if (pinch || mapDrag) return;
  mapDrag = {
    id: e.pointerId,
    px: e.clientX,
    py: e.clientY,
    vx: ui.camera.x,
    vy: ui.camera.y,
    moved: false,
    city: cityAt(e),
    scroll: mapPageScroll()
  };
}

function onMapPointerMove(e) {
  lastPointer = { x: e.clientX, y: e.clientY };
  if (activePointers.has(e.pointerId)) {
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }

  if (pinch && activePointers.size >= 2) {
    const [a, b] = [...activePointers.values()];
    const dist = pointerDistance(a, b);
    if (pinch.dist > 0) {
      const next = clamp(pinch.k * (dist / pinch.dist), ZOOM_MIN, ZOOM_MAX);
      if (next !== ui.camera.k) {
        const { x, y, k } = ui.camera;
        const cx = x + MAP_WIDTH / 2 / k;
        const cy = y + MAP_HEIGHT / 2 / k;
        setCamera(cx - MAP_WIDTH / 2 / next, cy - MAP_HEIGHT / 2 / next, next);
        renderMap();
      }
    }
    return;
  }

  if (!mapDrag) {
    setHover(cityAt(e));
    return;
  }
  if (e.pointerId !== mapDrag.id) return;
  const dx = e.clientX - mapDrag.px;
  const dy = e.clientY - mapDrag.py;
  if (!mapDrag.moved && Math.hypot(dx, dy) < DRAG_THRESHOLD) return;
  mapDrag.moved = true;
  if (mapDrag.scroll) return;
  mapSvg().classList.add("dragging");
  setHover(null);
  const u = unitsPerPixel();
  setCamera(mapDrag.vx - dx * u, mapDrag.vy - dy * u, ui.camera.k);
}

function onMapPointerUp(e) {
  activePointers.delete(e.pointerId);
  if (activePointers.size < 2) pinch = null;
  if (!mapDrag || e.pointerId !== mapDrag.id) {
    if (!activePointers.size) endMapDrag();
    return;
  }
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
  if (mapPageScroll()) return;
  e.preventDefault();
  const now = Date.now();
  if (now - lastWheel < 150 || !e.deltaY) return;
  lastWheel = now;
  zoomMap(e.deltaY < 0 ? ZOOM_STEP : 1 / ZOOM_STEP);
  if (mapDrag && lastPointer) {
    mapDrag.vx = ui.camera.x;
    mapDrag.vy = ui.camera.y;
    mapDrag.px = lastPointer.x;
    mapDrag.py = lastPointer.y;
  }
}

function setHover(id) {
  if (id === hoveredCityId) return;
  hoveredCityId = id;
  mapSvg().classList.toggle("over-city", Boolean(id));
  renderOverlay();
}

function labelAnchor(side, p, w, fs, extra = 0) {
  return {
    below: [p.x, p.y + w * 0.85 + fs + extra, "middle"],
    left: [p.x - w - 8 - extra, p.y + fs * 0.4, "end"],
    right: [p.x + w + 8 + extra, p.y + fs * 0.4, "start"],
    above: [p.x, p.y - w * 0.95 - fs * 0.35 - extra, "middle"],
    "below-left": [p.x - w * 0.7 - extra, p.y + w * 0.85 + fs + extra * 0.4, "end"],
    "below-right": [p.x + w * 0.7 + extra, p.y + w * 0.85 + fs + extra * 0.4, "start"],
    "above-left": [p.x - w * 0.7 - extra, p.y - w * 0.95 - fs * 0.35 - extra * 0.4, "end"],
    "above-right": [p.x + w * 0.7 + extra, p.y - w * 0.95 - fs * 0.35 - extra * 0.4, "start"]
  }[side];
}

function labelPlacements(preferred) {
  const sides = [preferred, ...LABEL_SIDES.filter(side => side !== preferred)];
  const placements = [];
  for (const extra of LABEL_OFFSETS) {
    for (const side of sides) placements.push({ side, extra });
  }
  return placements;
}

function hideCrowdedLabels() {
  return stackedLayout();
}

function boxesOverlap(a, b, gap) {
  return a.left < b.right + gap && a.right > b.left - gap && a.top < b.bottom + gap && a.bottom > b.top - gap;
}

function boxGap(a, b) {
  const gapX = Math.max(0, a.left - b.right, b.left - a.right);
  const gapY = Math.max(0, a.top - b.bottom, b.top - a.bottom);
  return Math.hypot(gapX, gapY);
}

function labelBox(group) {
  const box = group.querySelector("text").getBoundingClientRect();
  return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
}

function applyLabelSide(group, city, side, size, extra = 0) {
  const p = CITY_POSITIONS[city.id];
  const w = glyphWidth(cityTier(city));
  const fs = size * { major: 1.2, regional: 1.08, town: 1 }[cityTier(city)];
  const [x, y, anchor] = labelAnchor(side, p, w, fs, extra);
  const text = group.querySelector("text");
  text.setAttribute("x", x);
  text.setAttribute("y", y);
  text.setAttribute("text-anchor", anchor);
}

function cityAtPoint(clientX, clientY) {
  const svg = mapSvg();
  const pt = new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM().inverse());
  const pad = Math.max(4, 6 * unitsPerPixel());
  let best = null;
  let bestDist = Infinity;
  for (const c of cities) {
    const p = CITY_POSITIONS[c.id];
    const d = Math.hypot(p.x - pt.x, p.y - pt.y);
    const onMarker = pointInBox(clientX, clientY, markerBox(c.id), pad);
    if ((onMarker || d <= hitRadius(c.id)) && d < bestDist) {
      best = c.id;
      bestDist = d;
    }
  }
  return best;
}

function labelFits(box, cityId, markers, placed, maxGap, mapBox, belong) {
  if (box.left < mapBox.left + 1 || box.right > mapBox.right - 1 || box.top < mapBox.top + 1 || box.bottom > mapBox.bottom - 1) return false;
  if (placed.some(other => other.id !== cityId && other.box && boxesOverlap(box, other.box, 2))) return false;
  if (markers.some(marker => marker.id !== cityId && marker.box && boxesOverlap(box, marker.box, 2))) return false;
  const own = markers.find(marker => marker.id === cityId);
  if (!own || !own.box || boxesOverlap(box, own.box, 1) || boxGap(box, own.box) > maxGap) return false;
  if (!belong) return true;
  const ownGap = boxGap(box, own.box);
  return !markers.some(marker => marker.id !== cityId && marker.box && boxGap(box, marker.box) + 2 < ownGap);
}

function moveLabelBox(group, left, top) {
  const ctm = mapSvg().getScreenCTM();
  const text = group.querySelector("text");
  group.removeAttribute("visibility");
  text.setAttribute("text-anchor", "start");
  let box = labelBox(group);
  for (let i = 0; i < 3; i++) {
    const dx = left - box.left;
    const dy = top - box.top;
    if (Math.abs(dx) < 0.4 && Math.abs(dy) < 0.4) break;
    const origin = new DOMPoint(0, 0).matrixTransform(ctm.inverse());
    const shifted = new DOMPoint(dx, dy).matrixTransform(ctm.inverse());
    text.setAttribute("x", Number(text.getAttribute("x")) + (shifted.x - origin.x));
    text.setAttribute("y", Number(text.getAttribute("y")) + (shifted.y - origin.y));
    box = labelBox(group);
  }
  return box;
}

function localCandidates(slot, markers, placed, maxGap, mapBox, belong) {
  slot.group.removeAttribute("visibility");
  const sample = labelBox(slot.group);
  const w = sample.right - sample.left;
  const h = sample.bottom - sample.top;
  const own = markers.find(marker => marker.id === slot.id).box;
  const found = [];
  for (let top = own.top - maxGap - h; top <= own.bottom + maxGap; top += 2) {
    for (let left = own.left - maxGap - w; left <= own.right + maxGap; left += 2) {
      const box = { left, top, right: left + w, bottom: top + h };
      if (!labelFits(box, slot.id, markers, placed, maxGap, mapBox, belong)) continue;
      const gap = boxGap(box, own);
      const cx = (own.left + own.right) / 2;
      const cy = (own.top + own.bottom) / 2;
      found.push({ left, top, score: gap * 10 + Math.hypot(left + w / 2 - cx, top + h / 2 - cy) });
    }
  }
  found.sort((a, b) => a.score - b.score);
  return found;
}

function placeLabelLocally(slot, markers, placed, maxGap, mapBox, belong) {
  for (const candidate of localCandidates(slot, markers, placed, maxGap, mapBox, belong)) {
    const box = moveLabelBox(slot.group, candidate.left, candidate.top);
    if (!labelFits(box, slot.id, markers, placed, maxGap + 1, mapBox, belong)) continue;
    slot.box = box;
    return true;
  }
  slot.group.setAttribute("visibility", "hidden");
  slot.box = null;
  return false;
}

function placeLabel(slot, size, markers, placed, maxGap, mapBox, belong) {
  slot.group.removeAttribute("visibility");
  for (const placement of labelPlacements(slot.preferred)) {
    applyLabelSide(slot.group, slot.city, placement.side, size, placement.extra);
    const box = labelBox(slot.group);
    if (!labelFits(box, slot.id, markers, placed, maxGap, mapBox, belong)) continue;
    slot.box = box;
    return true;
  }
  return placeLabelLocally(slot, markers, placed, maxGap, mapBox, belong);
}

function layoutLabels(size) {
  const mapBox = mapSvg().getBoundingClientRect();
  const markers = cities.map(c => ({ id: c.id, box: markerBox(c.id) }));
  const slots = [...document.querySelectorAll("#layer-labels .city-label")].map(group => {
    const city = getCity(group.dataset.label);
    return {
      id: city.id,
      group,
      city,
      preferred: CITY_POSITIONS[city.id].label,
      selected: city.id === ui.selectedCityId,
      box: null
    };
  }).sort((a, b) => {
    if (a.selected !== b.selected) return a.selected ? -1 : 1;
    return b.city.importance - a.city.importance;
  });

  const placed = [];
  const hide = hideCrowdedLabels();
  for (const slot of slots) {
    if (placeLabel(slot, size, markers, placed, LABEL_GAP_MAX, mapBox, true)) {
      placed.push(slot);
      continue;
    }
    let kept = false;
    if (slot.selected || !hide) {
      // A nearby name may sit between close cities, but it still may not cover a marker.
      kept = placeLabel(slot, size, markers, placed, LABEL_GAP_MAX, mapBox, false)
        || placeLabel(slot, size, markers, placed, LABEL_GAP_MAX + 12, mapBox, false);
    }
    if (!kept && slot.selected && hide) {
      kept = placeLabelLocally(slot, markers, [], LABEL_GAP_MAX, mapBox, false);
      if (kept) {
        for (const other of placed) {
          if (other.box && boxesOverlap(slot.box, other.box, 2)) {
            other.group.setAttribute("visibility", "hidden");
            other.box = null;
          }
        }
      }
    }
    if (!kept) {
      slot.group.setAttribute("visibility", "hidden");
      slot.box = null;
    }
    placed.push(slot);
  }
}

function renderMap() {
  const svg = mapSvg();
  applyCamera();
  updateMapMode();
  svg.setAttribute("aria-label", t("map.label"));
  const k = ui.camera.k;
  document.getElementById("zoom-level").textContent = t("map.zoomLevel", { percent: Math.round(k * 100) });
  document.getElementById("zoom-in").disabled = k >= ZOOM_MAX;
  document.getElementById("zoom-out").disabled = k <= ZOOM_MIN;
  const hint = document.querySelector(".map-hint");
  if (hint) {
    hint.textContent = stackedLayout()
      ? t(ui.camera.k > ZOOM_MIN ? "map.hintNarrowZoomed" : "map.hintNarrow")
      : t("map.hint");
  }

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
      <circle cx="${p.x}" cy="${p.y}" r="${Math.max(hitRadius(c.id), glyphWidth(tier))}" fill="transparent"/>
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
    const [x, y, anchor] = labelAnchor(p.label, p, w, fs, 0);
    const classes = ["city-label", tier];
    if (c.id === ui.selectedCityId) classes.push("selected");
    if (c.owner === playerFaction) classes.push("mine");
    return `<g class="${classes.join(" ")}" data-label="${c.id}">
      <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${fs}" stroke-width="${fs * 0.3}">${escapeHtml(cityName(c.id))}</text>
    </g>`;
  }).join("");

  document.getElementById("layer-labels").innerHTML = cityLabels;
  layoutLabels(size);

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
