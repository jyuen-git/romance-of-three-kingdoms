/**
 * Three Kingdoms era geographic map.
 * Coordinates are lon/lat, projected into the SVG viewBox.
 * City lon/lat values live on each city record in game.js.
 */
(function (global) {
  const VIEW = { w: 1000, h: 780 };
  const BOUNDS = { lonMin: 97.5, lonMax: 124.8, latMin: 17.8, latMax: 43.2 };

  function project(lon, lat) {
    const x = ((lon - BOUNDS.lonMin) / (BOUNDS.lonMax - BOUNDS.lonMin)) * VIEW.w;
    const y = ((BOUNDS.latMax - lat) / (BOUNDS.latMax - BOUNDS.latMin)) * VIEW.h;
    return { x: x, y: y };
  }

  function pathFromLonLat(points, close) {
    return points.map(function (pt, i) {
      const p = project(pt[0], pt[1]);
      return (i === 0 ? "M" : "L") + p.x.toFixed(1) + " " + p.y.toFixed(1);
    }).join(" ") + (close ? " Z" : "");
  }

  /* Simplified but recognizable China coastline and inland frontier, c. 200 CE. */
  const COAST = [
    [124.35, 40.05], [123.15, 39.75], [122.15, 39.35], [121.55, 38.85], [121.15, 38.72],
    [121.45, 39.15], [121.85, 39.55], [122.35, 40.15], [121.55, 40.75], [120.55, 40.55],
    [119.45, 39.85], [118.35, 39.15], [117.75, 38.95], [117.85, 38.45], [118.55, 38.15],
    [119.55, 37.95], [120.55, 37.85], [121.65, 37.55], [122.55, 37.35], [122.70, 36.95],
    [121.85, 36.55], [120.75, 36.15], [120.15, 35.85], [119.55, 35.15], [119.25, 34.55],
    [120.15, 34.35], [120.55, 33.75], [120.85, 33.05], [121.25, 32.35], [121.95, 31.75],
    [121.85, 31.15], [121.55, 30.55], [121.25, 29.85], [121.05, 28.95], [120.55, 28.05],
    [120.05, 27.15], [119.55, 26.15], [119.15, 25.35], [118.35, 24.55], [117.45, 23.75],
    [116.35, 23.25], [115.15, 22.75], [114.15, 22.45], [113.35, 22.15], [112.25, 21.75],
    [111.15, 21.35], [110.35, 20.85], [110.05, 20.25], [109.75, 20.95], [109.15, 21.35],
    [108.35, 21.55], [107.55, 21.55], [106.35, 22.15], [104.85, 22.75], [103.15, 22.65],
    [101.55, 22.15], [99.85, 22.85], [98.55, 24.15], [97.95, 25.85], [98.15, 27.55],
    [98.55, 28.85], [97.85, 30.55], [98.15, 32.15], [99.25, 33.35], [100.55, 34.45],
    [101.15, 35.85], [100.35, 37.45], [99.25, 38.85], [98.75, 40.05], [100.35, 41.15],
    [102.85, 41.55], [105.55, 41.95], [108.35, 42.35], [111.15, 42.85], [113.85, 43.15],
    [116.45, 42.95], [118.85, 42.45], [121.15, 41.65], [123.05, 40.95], [124.35, 40.05]
  ];

  const HAINAN = [
    [108.7, 20.05], [109.5, 20.15], [110.5, 19.85], [110.95, 19.25], [110.55, 18.45],
    [109.55, 18.25], [108.75, 18.75], [108.55, 19.45], [108.7, 20.05]
  ];

  const TAIWAN = [
    [121.0, 25.25], [121.55, 25.15], [121.95, 24.45], [121.55, 23.15], [120.85, 22.15],
    [120.25, 22.55], [120.15, 23.55], [120.55, 24.55], [121.0, 25.25]
  ];

  const YELLOW_RIVER = [
    [103.7, 36.1], [104.6, 36.5], [105.7, 37.5], [106.3, 38.5], [106.8, 39.6],
    [108.0, 40.6], [109.8, 40.7], [111.2, 40.3], [111.4, 39.2], [110.6, 37.6],
    [110.5, 35.7], [110.3, 34.7], [111.2, 34.8], [112.5, 34.9], [113.6, 34.85],
    [114.4, 34.9], [115.2, 35.4], [116.4, 36.2], [117.6, 37.1], [118.6, 37.7],
    [119.1, 37.85]
  ];

  const YANGTZE = [
    [104.6, 28.8], [105.4, 28.9], [106.5, 29.55], [107.4, 29.8], [108.4, 30.8],
    [109.6, 31.0], [111.2, 30.85], [112.2, 30.35], [113.3, 30.45], [114.3, 30.6],
    [115.4, 30.15], [116.1, 29.75], [117.1, 30.55], [118.2, 31.35], [118.8, 32.05],
    [119.8, 32.15], [120.8, 31.95], [121.7, 31.45]
  ];

  const TERRAIN = [
    { kind: "desert", points: [[98.2, 40.8], [103.5, 41.2], [106.8, 40.4], [105.5, 37.6], [100.4, 37.8], [98.4, 39.2]] },
    { kind: "mountain", points: [[104.2, 34.9], [107.8, 34.6], [110.6, 33.8], [109.4, 32.6], [106.2, 32.9], [104.0, 33.8]] },
    { kind: "basin", points: [[103.6, 31.6], [106.8, 31.8], [107.4, 29.6], [105.2, 28.6], [103.2, 29.4]] },
    { kind: "mountain", points: [[101.2, 28.8], [104.0, 28.2], [103.6, 25.4], [101.0, 24.8], [99.6, 26.6]] },
    { kind: "forest", points: [[117.6, 28.4], [119.4, 28.2], [119.2, 26.4], [117.2, 26.6]] },
    { kind: "plain", points: [[113.2, 36.4], [116.4, 36.6], [116.8, 34.2], [113.4, 33.8]] },
    { kind: "plain", points: [[112.4, 32.6], [115.6, 32.4], [115.4, 30.6], [112.2, 30.8]] }
  ];

  function uniqueRoads(cities) {
    const seen = {};
    const roads = [];
    cities.forEach(function (city) {
      (city.neighbors || []).forEach(function (nid) {
        const a = city.id < nid ? city.id : nid;
        const b = city.id < nid ? nid : city.id;
        const key = a + ":" + b;
        if (!seen[key]) {
          seen[key] = true;
          roads.push([a, b]);
        }
      });
    });
    return roads;
  }

  function cityById(cities, id) {
    return cities.find(function (c) { return c.id === id; });
  }

  function renderGeography(svg) {
    const ns = "http://www.w3.org/2000/svg";
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    svg.setAttribute("viewBox", "0 0 " + VIEW.w + " " + VIEW.h);
    svg.setAttribute("role", "img");

    const defs = document.createElementNS(ns, "defs");
    defs.innerHTML =
      '<linearGradient id="seaGrad" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0%" stop-color="var(--rtk-map-sea)"/>' +
        '<stop offset="100%" stop-color="var(--rtk-map-sea-deep)"/>' +
      "</linearGradient>" +
      '<filter id="landShadow" x="-5%" y="-5%" width="110%" height="110%">' +
        '<feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#1a120c" flood-opacity="0.35"/>' +
      "</filter>";
    svg.appendChild(defs);

    const sea = document.createElementNS(ns, "rect");
    sea.setAttribute("width", VIEW.w);
    sea.setAttribute("height", VIEW.h);
    sea.setAttribute("fill", "url(#seaGrad)");
    svg.appendChild(sea);

    function addPath(d, attrs) {
      const el = document.createElementNS(ns, "path");
      el.setAttribute("d", d);
      Object.keys(attrs).forEach(function (k) { el.setAttribute(k, attrs[k]); });
      svg.appendChild(el);
      return el;
    }

    addPath(pathFromLonLat(COAST, true), {
      fill: "var(--rtk-map-land)",
      stroke: "var(--rtk-map-coast)",
      "stroke-width": "2.2",
      filter: "url(#landShadow)"
    });
    addPath(pathFromLonLat(HAINAN, true), {
      fill: "var(--rtk-map-land)",
      stroke: "var(--rtk-map-coast)",
      "stroke-width": "1.4"
    });
    addPath(pathFromLonLat(TAIWAN, true), {
      fill: "var(--rtk-map-land-shade)",
      stroke: "var(--rtk-map-coast)",
      "stroke-width": "1.4"
    });

    TERRAIN.forEach(function (region) {
      const fill = {
        desert: "var(--rtk-map-desert)",
        mountain: "var(--rtk-map-mountain)",
        basin: "var(--rtk-map-basin)",
        forest: "var(--rtk-map-forest)",
        plain: "var(--rtk-map-plain)"
      }[region.kind];
      addPath(pathFromLonLat(region.points, true), {
        fill: fill,
        opacity: "0.45",
        stroke: "none"
      });
    });

    addPath(pathFromLonLat(YELLOW_RIVER, false), {
      fill: "none",
      stroke: "var(--rtk-map-river-glow)",
      "stroke-width": "7",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: "0.55",
      "pointer-events": "none"
    });
    addPath(pathFromLonLat(YELLOW_RIVER, false), {
      fill: "none",
      stroke: "var(--rtk-map-river)",
      "stroke-width": "3.2",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "pointer-events": "none"
    });
    addPath(pathFromLonLat(YANGTZE, false), {
      fill: "none",
      stroke: "var(--rtk-map-river-glow)",
      "stroke-width": "8",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: "0.55",
      "pointer-events": "none"
    });
    addPath(pathFromLonLat(YANGTZE, false), {
      fill: "none",
      stroke: "var(--rtk-map-river)",
      "stroke-width": "3.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "pointer-events": "none"
    });

    const roadsLayer = document.createElementNS(ns, "g");
    roadsLayer.setAttribute("id", "map-roads");
    svg.appendChild(roadsLayer);

    const citiesLayer = document.createElementNS(ns, "g");
    citiesLayer.setAttribute("id", "map-cities");
    svg.appendChild(citiesLayer);
  }

  function renderRoads(svg, cities) {
    const ns = "http://www.w3.org/2000/svg";
    const layer = svg.querySelector("#map-roads");
    layer.innerHTML = "";
    uniqueRoads(cities).forEach(function (pair) {
      const a = cityById(cities, pair[0]);
      const b = cityById(cities, pair[1]);
      if (!a || !b) return;
      const pa = project(a.lon, a.lat);
      const pb = project(b.lon, b.lat);
      const line = document.createElementNS(ns, "line");
      line.setAttribute("x1", pa.x);
      line.setAttribute("y1", pa.y);
      line.setAttribute("x2", pb.x);
      line.setAttribute("y2", pb.y);
      line.setAttribute("stroke", "var(--rtk-map-road)");
      line.setAttribute("stroke-width", "2.2");
      line.setAttribute("stroke-dasharray", "7 5");
      line.setAttribute("opacity", "0.85");
      line.setAttribute("pointer-events", "none");
      layer.appendChild(line);
    });
  }

  function renderCities(svg, cities, options) {
    const ns = "http://www.w3.org/2000/svg";
    const layer = svg.querySelector("#map-cities");
    layer.innerHTML = "";
    const selectedId = options.selectedCityId;
    const t = options.t;
    const graphics = global.ROTKGraphics;

    const ordered = cities.slice().sort(function (a, b) {
      if (a.id === selectedId) return 1;
      if (b.id === selectedId) return -1;
      return 0;
    });

    ordered.forEach(function (city) {
      const p = project(city.lon, city.lat);
      const g = document.createElementNS(ns, "g");
      g.setAttribute("class", "map-city" + (city.id === selectedId ? " is-selected" : ""));
      g.setAttribute("transform", "translate(" + p.x + " " + p.y + ")");
      g.setAttribute("tabindex", "0");
      g.setAttribute("role", "button");
      g.setAttribute("data-city-id", city.id);
      g.setAttribute("aria-label", t("cities." + city.id));

      const hit = document.createElementNS(ns, "circle");
      hit.setAttribute("r", "11");
      hit.setAttribute("fill", "transparent");
      g.appendChild(hit);

      const halo = document.createElementNS(ns, "circle");
      halo.setAttribute("class", "city-halo");
      halo.setAttribute("r", city.id === selectedId ? "16" : "13");
      halo.setAttribute("fill", city.id === selectedId ? "var(--rtk-map-select)" : "var(--rtk-map-hover)");
      halo.setAttribute("opacity", city.id === selectedId ? "0.55" : "0");
      g.appendChild(halo);

      const icon = document.createElementNS(ns, "g");
      icon.setAttribute("transform", "translate(-12 -20) scale(0.78)");
      icon.innerHTML = graphics.cityMarkup(city);
      g.appendChild(icon);

      const label = document.createElementNS(ns, "text");
      label.setAttribute("class", "city-label");
      label.setAttribute("y", "22");
      label.setAttribute("text-anchor", city.labelDx ? (city.labelDx < 0 ? "end" : "start") : "middle");
      label.setAttribute("fill", "var(--rtk-map-label)");
      label.setAttribute("stroke", "var(--rtk-map-label-halo)");
      label.setAttribute("stroke-width", "3");
      label.setAttribute("paint-order", "stroke");
      label.setAttribute("font-size", "12");
      label.setAttribute("font-family", "var(--rtk-font-ui)");
      label.setAttribute("pointer-events", "none");
      label.textContent = t("cities." + city.id);
      g.appendChild(label);

      g.addEventListener("mouseenter", function () {
        if (city.id !== selectedId) halo.setAttribute("opacity", "0.4");
      });
      g.addEventListener("mouseleave", function () {
        if (city.id !== selectedId) halo.setAttribute("opacity", "0");
      });
      g.addEventListener("keydown", function (ev) {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          options.onSelectCity(city.id);
        }
      });

      layer.appendChild(g);
    });
  }

  function mount(svg) {
    renderGeography(svg);
  }

  function svgPoint(svg, event) {
    const pt = svg.createSVGPoint();
    pt.x = event.clientX;
    pt.y = event.clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }

  function nearestCity(cities, point, maxDist) {
    let best = null;
    let bestDist = maxDist;
    cities.forEach(function (city) {
      const p = project(city.lon, city.lat);
      const dx = p.x - point.x;
      const dy = p.y - point.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < bestDist) {
        bestDist = dist;
        best = city;
      }
    });
    return best;
  }

  function bindMapClicks(svg) {
    if (svg.dataset.boundClicks === "1") return;
    svg.dataset.boundClicks = "1";
    svg.addEventListener("click", function (event) {
      const state = svg._rotkMapState;
      if (!state) return;
      const point = svgPoint(svg, event);
      if (!point) return;
      const city = nearestCity(state.cities, point, 26);
      if (city) state.onSelectCity(city.id);
    });
  }

  function update(svg, cities, options) {
    svg._rotkMapState = {
      cities: cities,
      onSelectCity: options.onSelectCity
    };
    bindMapClicks(svg);
    renderRoads(svg, cities);
    renderCities(svg, cities, options);
  }

  global.ROTKMap = {
    project: project,
    mount: mount,
    update: update
  };
})(window);
