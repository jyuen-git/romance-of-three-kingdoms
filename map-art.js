// Procedural relief artwork for the map. Everything is generated from map-data.js
// with a fixed seed, so the terrain looks the same on every load.

function seededRandom(seed) {
  return function () {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

// Smooth value noise in 0..1.
function makeNoise(seed) {
  const rand = seededRandom(seed);
  const size = 256;
  const grid = new Float32Array(size * size);
  for (let i = 0; i < grid.length; i++) grid[i] = rand();
  return function (x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const at = (a, b) => grid[((b & 255) << 8) | (a & 255)];
    const top = at(xi, yi) + (at(xi + 1, yi) - at(xi, yi)) * u;
    const bottom = at(xi, yi + 1) + (at(xi + 1, yi + 1) - at(xi, yi + 1)) * u;
    return top + (bottom - top) * v;
  };
}

function hexToRgb(hex) {
  const n = parseInt(hex.trim().replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function cssColor(name) {
  return hexToRgb(getComputedStyle(document.documentElement).getPropertyValue(name));
}

function mix(a, b, t) {
  t = Math.min(1, Math.max(0, t));
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function makeCanvas() {
  const canvas = document.createElement("canvas");
  canvas.width = MAP_WIDTH;
  canvas.height = MAP_HEIGHT;
  return canvas;
}

function segmentDistance(px, py, [ax, ay], [bx, by]) {
  const dx = bx - ax, dy = by - ay;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(px - ax - dx * t, py - ay - dy * t);
}

// Coarse elevation from the ranges and plains, sampled every few pixels.
function baseElevation(x, y) {
  let h = 0.12 + Math.max(0, (420 - x) / 420) * 0.2;
  for (const r of MOUNTAIN_RANGES) {
    let d = Infinity;
    for (let i = 1; i < r.points.length; i++) d = Math.min(d, segmentDistance(x, y, r.points[i - 1], r.points[i]));
    h = Math.max(h, r.height * Math.exp(-(d * d) / (r.width * r.width)));
  }
  for (const p of PLAINS) {
    const e = ((x - p.cx) / p.rx) ** 2 + ((y - p.cy) / p.ry) ** 2;
    if (e < 1.5) h *= 0.25 + 0.75 * Math.min(1, e / 1.5);
  }
  return h;
}

function landMask() {
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  ctx.fill(new Path2D(LAND_PATH));
  return ctx.getImageData(0, 0, MAP_WIDTH, MAP_HEIGHT).data;
}

const ROTATIONS = [0.3, 1.1, 2.0, 2.7, 3.6].map(a => [Math.cos(a), Math.sin(a)]);

function buildTerrainImage() {
  const W = MAP_WIDTH, H = MAP_HEIGHT;
  const noise = makeNoise(190);
  const grain = seededRandom(7);
  const mask = landMask();

  const step = 8;
  const cw = Math.ceil(W / step) + 1, ch = Math.ceil(H / step) + 1;
  const coarse = new Float32Array(cw * ch);
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) coarse[j * cw + i] = baseElevation(i * step, j * step);

  const height = new Float32Array(W * H);
  const land = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const gx = x / step, gy = y / step, ix = gx | 0, iy = gy | 0, fx = gx - ix, fy = gy - iy;
      const c = iy * cw + ix;
      const top = coarse[c] + (coarse[c + 1] - coarse[c]) * fx;
      const bottom = coarse[c + cw] + (coarse[c + cw + 1] - coarse[c + cw]) * fx;
      const base = top + (bottom - top) * fy;

      // Ridged noise gives the crumpled mountain texture.
      // Each octave is rotated and warped so no grid shows through.
      const wx = x + (noise(x / 60 + 11, y / 60) - 0.5) * 18;
      const wy = y + (noise(x / 60, y / 60 + 23) - 0.5) * 18;
      let ridge = 0, amp = 0.55, f = 1 / 16, weight = 1;
      for (let o = 0; o < 5; o++) {
        const [c, s] = ROTATIONS[o];
        const n = 1 - Math.abs(noise((wx * c - wy * s) * f + o * 17, (wx * s + wy * c) * f + o * 31) * 2 - 1);
        const r = n * weight;
        weight = Math.min(1, 0.4 + r * 1.2);
        ridge += r * amp;
        amp *= 0.5; f *= 2.03;
      }
      const swell = noise((x * 0.8 - y * 0.6) / 90 + 50, (x * 0.6 + y * 0.8) / 90 + 50);
      height[i] = base * (0.15 + ridge * 1.5) + swell * 0.06 + noise((x + y) / 4, (x - y) / 4) * 0.03;

      // Roughen the coastline a little.
      const ox = Math.round((noise(x / 14 + 90, y / 14) - 0.5) * 10);
      const oy = Math.round((noise(x / 14, y / 14 + 90) - 0.5) * 10);
      const sx = Math.min(W - 1, Math.max(0, x + ox)), sy = Math.min(H - 1, Math.max(0, y + oy));
      land[i] = mask[(sy * W + sx) * 4 + 3] > 127 ? 1 : 0;
    }
  }

  // Distance from the shore, for the shallow water band.
  const shore = new Float32Array(W * H).fill(99);
  for (let i = 0; i < W * H; i++) if (land[i]) shore[i] = 0;
  for (let y = 1; y < H; y++) for (let x = 1; x < W; x++) {
    const i = y * W + x; shore[i] = Math.min(shore[i], shore[i - 1] + 1, shore[i - W] + 1);
  }
  for (let y = H - 2; y >= 0; y--) for (let x = W - 2; x >= 0; x--) {
    const i = y * W + x; shore[i] = Math.min(shore[i], shore[i + 1] + 1, shore[i + W] + 1);
  }

  const deep = cssColor("--map-sea-deep"), shallow = cssColor("--map-sea-shallow");
  const plain = cssColor("--map-plain"), forest = cssColor("--map-forest");
  const valley = cssColor("--map-valley"), highland = cssColor("--map-highland");

  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const out = img.data;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      let col;
      if (!land[i]) {
        const ripple = noise(x / 18 + 200, y / 8 + 200);
        col = mix(shallow, deep, shore[i] / 26 + (ripple - 0.5) * 0.5);
        const g = (grain() - 0.5) * 14;
        col = [col[0] + g, col[1] + g, col[2] + g];
      } else {
        const h = height[i];
        const l = height[y * W + Math.max(0, x - 1)], r = height[y * W + Math.min(W - 1, x + 1)];
        const u = height[Math.max(0, y - 1) * W + x], d = height[Math.min(H - 1, y + 1) * W + x];
        const light = (l - r + u - d) * 7;
        col = mix(plain, forest, (h - 0.1) * 2.4);
        const dry = Math.max(0, (260 - y) / 260) * Math.max(0, (520 - x) / 520);
        col = mix(col, highland, Math.max(0, h - 0.75) * 1.6 + dry * 0.9);
        col = light < 0 ? mix(col, valley, -light * 1.5) : mix(col, [150, 180, 105], light * 0.8);
        const g = (grain() - 0.5) * 18 + (noise((x * 0.6 + y * 0.8) / 25 + 300, (y * 0.6 - x * 0.8) / 25) - 0.5) * 16;
        col = [col[0] + g, col[1] + g, col[2] + g * 0.6];
      }
      // Posterize slightly for a 90s palette feel.
      out[i * 4] = Math.round(col[0] / 8) * 8;
      out[i * 4 + 1] = Math.round(col[1] / 8) * 8;
      out[i * 4 + 2] = Math.round(col[2] / 8) * 8;
      out[i * 4 + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { url: canvas.toDataURL("image/png"), land };
}

// Winding borders between neighboring city territories.
function buildBorderImage(land) {
  const W = MAP_WIDTH, H = MAP_HEIGHT;
  const noise = makeNoise(42);
  const sites = Object.values(CITY_POSITIONS);
  const owner = new Int16Array(W * H);
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const u = x * 0.8 - y * 0.6, v = x * 0.6 + y * 0.8;
      const wx = x + (noise(u / 40, v / 40) - 0.5) * 36 + (noise(v / 11 + 70, u / 11) - 0.5) * 5;
      const wy = y + (noise(v / 40 + 120, u / 40) - 0.5) * 36 + (noise(u / 11, v / 11 + 70) - 0.5) * 5;
      let best = 0, bestD = Infinity;
      for (let s = 0; s < sites.length; s++) {
        const dx = wx - sites[s].x, dy = wy - sites[s].y;
        const d = dx * dx + dy * dy;
        if (d < bestD) { bestD = d; best = s; }
      }
      owner[y * W + x] = best;
    }
  }
  const canvas = makeCanvas();
  const ctx = canvas.getContext("2d");
  const img = ctx.createImageData(W, H);
  const [r, g, b] = cssColor("--map-border");
  for (let y = 0; y < H - 1; y++) {
    for (let x = 0; x < W - 1; x++) {
      const i = y * W + x;
      if (!land[i]) continue;
      if (owner[i] !== owner[i + 1] || owner[i] !== owner[i + W]) {
        for (const j of [i, i + 1, i + W]) {
          if (!land[j]) continue;
          img.data.set([r, g, b, 210], j * 4);
        }
      }
    }
  }
  ctx.putImageData(img, 0, 0);
  return canvas.toDataURL("image/png");
}

// Turns a polyline into a gently winding path.
function windingPath(points, seed, wiggle) {
  const rand = seededRandom(seed);
  const pts = [points[0]];
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 1], [bx, by] = points[i];
    const len = Math.hypot(bx - ax, by - ay);
    const n = Math.max(1, Math.round(len / 22));
    for (let k = 1; k < n; k++) {
      const t = k / n;
      const off = (rand() - 0.5) * wiggle * Math.sin(Math.PI * t);
      pts.push([ax + (bx - ax) * t - ((by - ay) / len) * off, ay + (by - ay) * t + ((bx - ax) / len) * off]);
    }
    pts.push([bx, by]);
  }
  let d = `M${pts[0][0]},${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i], [nx, ny] = pts[i + 1];
    d += ` Q${x.toFixed(1)},${y.toFixed(1)} ${((x + nx) / 2).toFixed(1)},${((y + ny) / 2).toFixed(1)}`;
  }
  const [lx, ly] = pts[pts.length - 1];
  return d + ` L${lx},${ly}`;
}

function pathPoints(d) {
  return d.match(/-?\d+(\.\d+)?,-?\d+(\.\d+)?/g).map(p => p.split(",").map(Number));
}

function lakePath({ cx, cy, rx, ry }, seed) {
  const rand = seededRandom(seed);
  const n = 10;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2, k = 0.75 + rand() * 0.45;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  });
  const mid = (p, q) => `${((p[0] + q[0]) / 2).toFixed(1)},${((p[1] + q[1]) / 2).toFixed(1)}`;
  let d = `M${mid(pts[n - 1], pts[0])}`;
  pts.forEach((p, i) => { d += ` Q${p[0].toFixed(1)},${p[1].toFixed(1)} ${mid(p, pts[(i + 1) % n])}`; });
  return d + " Z";
}
