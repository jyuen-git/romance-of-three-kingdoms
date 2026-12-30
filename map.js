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
const SIZE_RANK = { small: 1, medium: 2, large: 3 };
const SIZE_LABEL_SCALE = { small: 1, medium: 1.08, large: 1.2 };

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

const ONE_SCREEN_QUERY = "(max-width: 1000px), (pointer: coarse) and (max-width: 1500px)";
const ROOMY_QUERY = "(min-width: 700px) and (min-height: 600px)";

function oneScreen() {
  return window.matchMedia(ONE_SCREEN_QUERY).matches;
}

function roomyLayout() {
  return oneScreen() && window.matchMedia(ROOMY_QUERY).matches;
}

function portraitLayout() {
  return window.matchMedia("(orientation: portrait)").matches;
}

function cityPanelLayout() {
  return roomyLayout() && !portraitLayout();
}

function mapBoxSize() {
  const box = mapSvg().getBoundingClientRect();
  return { width: box.width, height: box.height };
}

function fitScale(width, height) {
  if (!width || !height) return 1;
  return Math.min(width / MAP_WIDTH, height / MAP_HEIGHT);
}

function fillZoom(width = mapBoxSize().width, height = mapBoxSize().height) {
  const fit = fitScale(width, height);
  if (!fit) return 1;
  return Math.max(width / MAP_WIDTH, height / MAP_HEIGHT) / fit;
}

function zoomMax() {
  if (!oneScreen()) return ZOOM_MAX;
  const { width, height } = mapBoxSize();
  if (width < 2 || height < 2) return ZOOM_MAX;
  return Math.max(ZOOM_MAX, 1.5 * fillZoom(width, height));
}

function viewSize(k, width, height) {
  if (!oneScreen()) return { w: MAP_WIDTH / k, h: MAP_HEIGHT / k };
  const size = width && height ? { width, height } : mapBoxSize();
  if (size.width < 2 || size.height < 2) return { w: MAP_WIDTH / k, h: MAP_HEIGHT / k };
  const scale = fitScale(size.width, size.height) * k;
  return { w: size.width / scale, h: size.height / scale };
}

function clampCamera(x, y, k, width, height) {
  k = clamp(k, ZOOM_MIN, zoomMax());
  const { w, h } = viewSize(k, width, height);
  if (w >= MAP_WIDTH) x = (MAP_WIDTH - w) / 2;
  else x = clamp(x, 0, MAP_WIDTH - w);
  if (h >= MAP_HEIGHT) y = (MAP_HEIGHT - h) / 2;
  else y = clamp(y, 0, MAP_HEIGHT - h);
  return { x, y, k };
}

function setCamera(x, y, k) {
  ui.camera = clampCamera(x, y, k);
  applyCamera();
}

function applyCamera() {
  const { x, y, k } = ui.camera;
  const { w, h } = viewSize(k);
  mapSvg().setAttribute("viewBox", `${x} ${y} ${w} ${h}`);
}

function mapCenter() {
  const { x, y, k } = ui.camera;
  const { w, h } = viewSize(k);
  return { x: x + w / 2, y: y + h / 2 };
}

function centerOnCity(cityId, k = ui.camera.k) {
  const p = CITY_POSITIONS[cityId];
  if (!p) return;
  const { w, h } = viewSize(k);
  setCamera(p.x - w / 2, p.y - h / 2, k);
}

function openingCamera(cityId) {
  const k = oneScreen() ? fillZoom() : 1;
  const p = CITY_POSITIONS[cityId] || { x: MAP_WIDTH / 2, y: MAP_HEIGHT / 2 };
  const { w, h } = viewSize(k);
  return clampCamera(p.x - w / 2, p.y - h / 2, k);
}

function applyOpeningView(cityId) {
  const cam = openingCamera(cityId || ui.selectedCityId);
  ui.camera = cam;
  applyCamera();
}

function zoomMap(factor) {
  const { x, y, k } = ui.camera;
  const next = clamp(k * factor, ZOOM_MIN, zoomMax());
  if (next === k) return;
  const { w, h } = viewSize(k);
  const cx = x + w / 2;
  const cy = y + h / 2;
  const view = viewSize(next);
  setCamera(cx - view.w / 2, cy - view.h / 2, next);
  renderMap();
}

function resetMapView() {
  if (oneScreen()) {
    if (ui.camera.k <= ZOOM_MIN + 0.001) applyOpeningView(ui.selectedCityId);
    else setCamera((MAP_WIDTH - viewSize(1).w) / 2, (MAP_HEIGHT - viewSize(1).h) / 2, 1);
    renderMap();
    return;
  }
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
  return Math.max(HIT_RADIUS, Math.min(finger, room), cityId ? glyphWidth(getCity(cityId).size) : 0);
}

// Labels shrink by 1/√k as the map zooms in, but never below 13 screen pixels.
function labelSize() {
  return Math.max(15 / Math.sqrt(ui.camera.k), 13 * unitsPerPixel());
}

function updateMapMode() {
  const svg = mapSvg();
  svg.classList.toggle("zoomed", ui.camera.k > ZOOM_MIN);
}

let lastMapBox = { width: 0, height: 0 };
let pendingOpeningView = false;

function requestOpeningView() {
  pendingOpeningView = oneScreen();
  if (!pendingOpeningView) ui.camera = { x: 0, y: 0, k: 1 };
}

function syncMapViewport() {
  const size = mapBoxSize();
  if (size.width < 2 || size.height < 2) return;
  if (pendingOpeningView && oneScreen()) {
    applyOpeningView(ui.selectedCityId);
    pendingOpeningView = false;
    lastMapBox = size;
    return;
  }
  if (!oneScreen()) {
    lastMapBox = size;
    ui.camera = clampCamera(ui.camera.x, ui.camera.y, Math.min(ui.camera.k, ZOOM_MAX));
    applyCamera();
    return;
  }
  if (lastMapBox.width > 1 && (Math.abs(size.width - lastMapBox.width) > 1 || Math.abs(size.height - lastMapBox.height) > 1)) {
    const oldView = viewSize(ui.camera.k, lastMapBox.width, lastMapBox.height);
    const cx = ui.camera.x + oldView.w / 2;
    const cy = ui.camera.y + oldView.h / 2;
    const k = clamp(ui.camera.k, ZOOM_MIN, zoomMax());
    const view = viewSize(k, size.width, size.height);
    ui.camera = clampCamera(cx - view.w / 2, cy - view.h / 2, k, size.width, size.height);
    const p = CITY_POSITIONS[ui.selectedCityId];
    if (p) {
      const { x, y } = ui.camera;
      const shown = viewSize(ui.camera.k, size.width, size.height);
      if (p.x < x || p.x > x + shown.w || p.y < y || p.y > y + shown.h) {
        const next = viewSize(ui.camera.k, size.width, size.height);
        ui.camera = clampCamera(p.x - next.w / 2, p.y - next.h / 2, ui.camera.k, size.width, size.height);
      }
    }
    applyCamera();
  } else {
    ui.camera = clampCamera(ui.camera.x, ui.camera.y, ui.camera.k, size.width, size.height);
    applyCamera();
  }
  lastMapBox = size;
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
  let lastHeight = 0;
  new ResizeObserver(entries => {
    const { width, height } = entries[0].contentRect;
    if ((width && Math.abs(width - lastWidth) > 1) || (height && Math.abs(height - lastHeight) > 1)) {
      lastWidth = width;
      lastHeight = height;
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
    city: cityAt(e)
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
      const next = clamp(pinch.k * (dist / pinch.dist), ZOOM_MIN, zoomMax());
      if (next !== ui.camera.k) {
        const { x, y, k } = ui.camera;
        const { w, h } = viewSize(k);
        const cx = x + w / 2;
        const cy = y + h / 2;
        const view = viewSize(next);
        setCamera(cx - view.w / 2, cy - view.h / 2, next);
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
  else if (moved) renderMap();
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
  return oneScreen();
}

function mapControlObstacles() {
  if (!oneScreen()) return [];
  return [...document.querySelectorAll(".map-controls button")].map(button => {
    const box = button.getBoundingClientRect();
    return { left: box.left, top: box.top, right: box.right, bottom: box.bottom };
  });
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
  const w = glyphWidth(city.size);
  const fs = size * (SIZE_LABEL_SCALE[city.size] || 1);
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
  if (mapControlObstacles().some(obstacle => boxesOverlap(box, obstacle, 2))) return false;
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
    return (SIZE_RANK[b.city.size] - SIZE_RANK[a.city.size]) || (b.city.importance - a.city.importance);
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
  syncMapViewport();
  updateMapMode();
  svg.setAttribute("aria-label", t("map.label"));
  const k = ui.camera.k;
  const maxK = zoomMax();
  document.getElementById("zoom-level").textContent = t("map.zoomLevel", { percent: Math.round(k * 100) });
  document.getElementById("zoom-in").disabled = k >= maxK - 0.001;
  document.getElementById("zoom-out").disabled = k <= ZOOM_MIN + 0.001;
  const hint = document.querySelector(".map-hint");
  if (hint) hint.textContent = t("map.hint");
  const reset = document.getElementById("zoom-reset");
  if (oneScreen()) {
    reset.removeAttribute("data-i18n");
    reset.classList.add("icon-btn");
    reset.classList.remove("compact-btn");
    reset.innerHTML = `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>`;
    reset.setAttribute("aria-label", t(k <= ZOOM_MIN + 0.001 ? "map.focus" : "map.fit"));
  } else {
    reset.classList.remove("icon-btn");
    reset.classList.add("compact-btn");
    reset.dataset.i18n = "map.reset";
    reset.removeAttribute("aria-label");
    reset.textContent = t("map.reset");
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
    const size = c.size;
    const color = factionColor(c.owner);
    const selected = c.id === ui.selectedCityId;
    return `<g class="map-city" data-city="${c.id}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${escapeHtml(cityName(c.id))}">
      <circle cx="${p.x}" cy="${p.y}" r="${Math.max(hitRadius(c.id), glyphWidth(size))}" fill="transparent"/>
      ${selected ? `<circle class="selected-ring" cx="${p.x}" cy="${p.y}" r="${glyphWidth(size) + 8}" fill="var(--map-select)" fill-opacity="0.25" stroke="var(--map-select)" stroke-width="2.5"/>` : ""}
      ${cityGlyph(p.x, p.y, size, color)}
      ${c.owner === playerFaction ? `<circle cx="${p.x + glyphWidth(size) + 1}" cy="${p.y + glyphWidth(size) * 0.45}" r="4.5" fill="var(--map-mine)" stroke="var(--map-outline)" stroke-width="1.2"/>` : ""}
    </g>`;
  }).join("");

  const size = labelSize();
  const cityLabels = ordered.map(c => {
    const p = CITY_POSITIONS[c.id];
    const citySize = c.size;
    const w = glyphWidth(citySize);
    const fs = size * (SIZE_LABEL_SCALE[citySize] || 1);
    const [x, y, anchor] = labelAnchor(p.label, p, w, fs, 0);
    const classes = ["city-label", citySize];
    if (c.id === ui.selectedCityId) classes.push("selected");
    if (c.owner === playerFaction) classes.push("mine");
    return `<g class="${classes.join(" ")}" data-label="${c.id}">
      <text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${fs}" stroke-width="${fs * 0.3}">${escapeHtml(cityName(c.id))}</text>
    </g>`;
  }).join("");

  document.getElementById("layer-labels").innerHTML = cityLabels;
  layoutLabels(size);

  renderOverlay();

  const legendHtml = [...FACTION_ORDER, null].map(f =>
    `<span class="legend-item"><span class="swatch" style="background:${factionColor(f)}"></span>${escapeHtml(factionName(f))}</span>`
  ).join("");
  document.getElementById("legend").innerHTML = legendHtml;
  const menuLegend = document.getElementById("menu-legend");
  if (menuLegend) menuLegend.innerHTML = legendHtml;
}

function renderOverlay() {
  const overlay = document.getElementById("layer-overlay");
  const c = hoveredCityId && getCity(hoveredCityId);
  if (!c) { overlay.innerHTML = ""; return; }
  const p = CITY_POSITIONS[c.id];
  const r = glyphWidth(c.size) + 7;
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
