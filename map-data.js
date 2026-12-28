// Map geometry on a 1000 × 700 canvas.
// Projection: x = (lon − 100) / 22 × 860 + 60; y = (42 − lat) / 18 × 600 + 40.

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 700;

// City positions and label offsets, keyed by city id.
const CITY_POSITIONS = {
  luoyang:   { x: 547, y: 286, dx: 0, dy: 27, anchor: "middle" },
  changan:   { x: 409, y: 295, dx: 0, dy: 27, anchor: "middle" },
  xuchang:   { x: 601, y: 305, dx: 18, dy: 6, anchor: "start" },
  ye:        { x: 632, y: 229, dx: 0, dy: 27, anchor: "middle" },
  xiangyang: { x: 535, y: 373, dx: -18, dy: 12, anchor: "end" },
  chengdu:   { x: 219, y: 418, dx: 0, dy: 27, anchor: "middle" },
  jianye:    { x: 794, y: 371, dx: 0, dy: 27, anchor: "middle" },
  xiapi:     { x: 762, y: 296, dx: 0, dy: 27, anchor: "middle" },
  hanzhong:  { x: 334, y: 338, dx: 0, dy: 27, anchor: "middle" },
  jiangling: { x: 537, y: 428, dx: 0, dy: 27, anchor: "middle" },
  xinye:     { x: 543, y: 356, dx: -20, dy: 4, anchor: "end" },
  beiping:   { x: 701, y: 110, dx: 0, dy: 27, anchor: "middle" },
  tianshui:  { x: 284, y: 287, dx: 0, dy: 27, anchor: "middle" },
  hefei:     { x: 735, y: 378, dx: -16, dy: 18, anchor: "end" },
  changsha:  { x: 566, y: 499, dx: 0, dy: 27, anchor: "middle" },
  nanyang:   { x: 550, y: 340, dx: 18, dy: 2, anchor: "start" },
  shouchun:  { x: 716, y: 354, dx: -16, dy: -4, anchor: "end" },
  wuwei:     { x: 163, y: 176, dx: 0, dy: 27, anchor: "middle" },
  jianning:  { x: 209, y: 590, dx: 0, dy: 27, anchor: "middle" },
  jiangzhou: { x: 316, y: 455, dx: 0, dy: 27, anchor: "middle" }
};

const LAND_PATH = "M834,40 L881,80 L904,120 L889,147 L928,130 L900,150 L842,130 L764,133 L752,153 L799,170 L748,163 L803,200 L869,173 L943,193 L877,237 L850,243 L811,273 L854,297 L877,333 L916,380 L904,400 L881,420 L916,443 L904,493 L865,510 L826,553 L826,590 L768,627 L725,653 L666,683 L615,697 L640,700 L0,700 L0,0 L834,0 Z M900,597 L920,607 L916,640 L881,680 L869,707 L846,673 L850,633 Z";

// Mountain ranges as polylines; width is the spread of the range and height its peak.
const MOUNTAIN_RANGES = [
  { points: [[0, 120], [120, 140], [230, 190], [300, 230]], width: 45, height: 0.8 },   // Qilian
  { points: [[0, 300], [90, 330], [150, 420], [140, 540], [90, 700]], width: 90, height: 0.9 }, // western plateau
  { points: [[230, 330], [320, 315], [420, 320], [480, 330]], width: 28, height: 0.75 }, // Qinling
  { points: [[290, 380], [360, 375], [430, 380]], width: 24, height: 0.55 },            // Daba
  { points: [[520, 120], [540, 190], [520, 260]], width: 35, height: 0.6 },             // Taihang
  { points: [[560, 60], [660, 70], [760, 90]], width: 35, height: 0.55 },               // Yan
  { points: [[600, 380], [660, 390]], width: 22, height: 0.45 },                        // Dabie
  { points: [[260, 520], [380, 500], [480, 540], [600, 560], [720, 520], [800, 470]], width: 60, height: 0.5 }, // southern hills
  { points: [[300, 640], [450, 620], [600, 630], [720, 600]], width: 60, height: 0.55 },
  { points: [[180, 230], [250, 260], [260, 300]], width: 35, height: 0.5 },
  { points: [[380, 120], [430, 180], [420, 250]], width: 45, height: 0.5 },             // Loess plateau
  { points: [[820, 0], [880, 60], [900, 110]], width: 40, height: 0.5 },
  { points: [[820, 210], [880, 205]], width: 18, height: 0.35 },
  { points: [[700, 430], [820, 420], [860, 480]], width: 40, height: 0.45 },
  { points: [[880, 610], [860, 690]], width: 20, height: 0.6 }
];

// Low, open ground where the terrain flattens out.
const PLAINS = [
  { cx: 680, cy: 290, rx: 170, ry: 110 },
  { cx: 270, cy: 440, rx: 70, ry: 45 },
  { cx: 560, cy: 420, rx: 70, ry: 45 },
  { cx: 760, cy: 390, rx: 80, ry: 40 }
];

const LAKES = [
  { cx: 600, cy: 462, rx: 16, ry: 11 },
  { cx: 697, cy: 470, rx: 18, ry: 22 }
];

const RIVERS = [
  { d: "M68,247 L185,240 L209,237 L240,193 L306,157 L326,100 L392,73 L470,87 L502,127 L470,207 L467,253 L463,287 L510,280 L592,277 L646,263 L705,233 L764,193 L811,180", width: 4 },
  { d: "M72,523 L60,543 L130,553 L162,553 L201,507 L240,480 L271,477 L316,455 L349,450 L388,413 L431,407 L467,407 L502,417 L537,430 L576,447 L619,420 L646,433 L685,450 L732,417 L779,393 L794,371 L838,367 L881,383 L916,393", width: 5 },
  { d: "M302,337 L334,338 L392,347 L443,350 L490,357 L535,373 L568,400 L607,417 L619,420", width: 2.5 },
  { d: "M580,360 L627,360 L685,353 L744,337 L795,330", width: 2.5 }
];
