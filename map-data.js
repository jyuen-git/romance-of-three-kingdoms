// Map geometry on a 1000 × 700 canvas.
// Projection: x = (lon − 100) / 22 × 860 + 60; y = (42 − lat) / 18 × 600 + 40.

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 700;

// City positions and nameplate offsets, keyed by city id.
const CITY_POSITIONS = {
  luoyang:   { x: 547, y: 286, dx: 0,   dy: -20, anchor: "middle" },
  changan:   { x: 409, y: 295, dx: 0,   dy: -20, anchor: "middle" },
  xuchang:   { x: 601, y: 305, dx: 16,  dy: 5,   anchor: "start" },
  ye:        { x: 632, y: 229, dx: 0,   dy: -20, anchor: "middle" },
  xiangyang: { x: 535, y: 373, dx: -16, dy: 12,  anchor: "end" },
  chengdu:   { x: 219, y: 418, dx: -16, dy: 5,   anchor: "end" },
  jianye:    { x: 794, y: 371, dx: 16,  dy: 5,   anchor: "start" },
  xiapi:     { x: 762, y: 296, dx: 0,   dy: -20, anchor: "middle" },
  hanzhong:  { x: 334, y: 338, dx: 0,   dy: -20, anchor: "middle" },
  jiangling: { x: 537, y: 428, dx: 0,   dy: 26,  anchor: "middle" },
  xinye:     { x: 543, y: 356, dx: -16, dy: 4,   anchor: "end" },
  beiping:   { x: 701, y: 110, dx: 0,   dy: -20, anchor: "middle" },
  tianshui:  { x: 284, y: 287, dx: 0,   dy: -20, anchor: "middle" },
  hefei:     { x: 735, y: 378, dx: -14, dy: 16,  anchor: "end" },
  changsha:  { x: 566, y: 499, dx: 16,  dy: 5,   anchor: "start" },
  nanyang:   { x: 550, y: 340, dx: 16,  dy: 0,   anchor: "start" },
  shouchun:  { x: 716, y: 354, dx: -14, dy: -8,  anchor: "end" },
  wuwei:     { x: 163, y: 176, dx: 0,   dy: -20, anchor: "middle" },
  jianning:  { x: 209, y: 590, dx: 0,   dy: 28,  anchor: "middle" },
  jiangzhou: { x: 316, y: 455, dx: 16,  dy: 16,  anchor: "start" }
};

const LAND_PATH = "M834,40 L881,80 L904,120 L889,147 L928,130 L900,150 L842,130 L764,133 L752,153 L799,170 L748,163 L803,200 L869,173 L943,193 L877,237 L850,243 L811,273 L854,297 L877,333 L916,380 L904,400 L881,420 L916,443 L904,493 L865,510 L826,553 L826,590 L768,627 L725,653 L666,683 L615,697 L640,700 L0,700 L0,0 L834,0 Z M900,597 L920,607 L916,640 L881,680 L869,707 L846,673 L850,633 Z";

const TERRAIN_AREAS = [
  { cx: 263, cy: 440, rx: 95, ry: 55, fill: "var(--basin)", opacity: 0.7 },
  { cx: 119, cy: 400, rx: 70, ry: 120, fill: "var(--plateau)", opacity: 0.55 }
];

const MOUNTAIN_PATHS = [
  "M236,330 l14,-12 l12,10 l14,-14 l12,12 l16,-10 l12,12 l16,-12 l14,10 l14,-12 l12,10 l16,-8",
  "M150,470 l12,-16 l10,12 l12,-18 l10,14 l12,-12",
  "M120,330 l10,-14 l12,10 l10,-16 l12,12",
  "M470,560 l12,-14 l10,12 l12,-16 l10,12 l12,-12",
  "M760,470 l10,-12 l12,10 l10,-14 l12,12"
];

const LAKES = [
  { cx: 564, cy: 470, rx: 16, ry: 12 },
  { cx: 697, cy: 470, rx: 18, ry: 22 }
];

const RIVERS = [
  { d: "M68,247 L185,240 L209,237 L240,193 L306,157 L326,100 L392,73 L470,87 L502,127 L470,207 L467,253 L463,287 L510,280 L592,277 L646,263 L705,233 L764,193 L811,180", stroke: "var(--yellow-river)", width: 5, opacity: 0.9 },
  { d: "M72,523 L60,543 L130,553 L162,553 L201,507 L240,480 L271,477 L316,455 L349,450 L388,413 L431,407 L467,407 L502,417 L537,430 L576,447 L619,420 L646,433 L685,450 L732,417 L779,393 L794,371 L838,367 L881,383 L916,393", stroke: "var(--river)", width: 5.5, opacity: 0.9 },
  { d: "M302,337 L334,338 L392,347 L443,350 L490,357 L535,373 L568,400 L607,417 L619,420", stroke: "var(--river)", width: 2.6, opacity: 0.8 },
  { d: "M580,360 L627,360 L685,353 L744,337 L795,330", stroke: "var(--river)", width: 2.4, opacity: 0.7 }
];

const MAP_LABELS = [
  { key: "map.eastSea", x: 905, y: 300, rotate: 70 },
  { key: "map.bohai", x: 800, y: 150 },
  { key: "map.yellowRiver", x: 600, y: 262, fill: "var(--yellow-river-ink)" },
  { key: "map.yangtze", x: 640, y: 452, fill: "var(--river-ink)" },
  { key: "map.plateau", x: 96, y: 372 },
  { key: "map.sichuanBasin", x: 236, y: 470, anchor: "middle" },
  { key: "map.qinling", x: 372, y: 300, anchor: "middle" },
  { key: "map.southernHills", x: 600, y: 575, anchor: "middle" }
];
