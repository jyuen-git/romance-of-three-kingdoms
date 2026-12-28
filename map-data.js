// Map geometry on a 1000 × 700 canvas.
// Projection: x = (lon − 100) / 22 × 860 + 60; y = (42 − lat) / 18 × 600 + 40.

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 700;

// City positions and label sides, keyed by city id.
// Crowded neighbors are spread slightly from their projected positions so markers do not overlap.
const CITY_POSITIONS = {
  luoyang:   { x: 530, y: 260, label: "left" },
  changan:   { x: 390, y: 272, label: "below" },
  xuchang:   { x: 625, y: 275, label: "right" },
  ye:        { x: 605, y: 180, label: "right" },
  xiangyang: { x: 515, y: 410, label: "right" },
  chengdu:   { x: 215, y: 420, label: "below" },
  jianye:    { x: 835, y: 405, label: "below" },
  xiapi:     { x: 798, y: 280, label: "below" },
  hanzhong:  { x: 325, y: 340, label: "below" },
  jiangling: { x: 470, y: 462, label: "left" },
  xinye:     { x: 555, y: 365, label: "right" },
  beiping:   { x: 701, y: 110, label: "below" },
  tianshui:  { x: 255, y: 265, label: "below" },
  hefei:     { x: 762, y: 380, label: "below" },
  changsha:  { x: 585, y: 540, label: "below" },
  nanyang:   { x: 505, y: 322, label: "right" },
  shouchun:  { x: 700, y: 330, label: "below" },
  wuwei:     { x: 163, y: 176, label: "below" },
  jianning:  { x: 209, y: 590, label: "below" },
  jiangzhou: { x: 312, y: 474, label: "below" }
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
  { cx: 530, cy: 420, rx: 70, ry: 45 },
  { cx: 760, cy: 390, rx: 80, ry: 40 }
];

const LAKES = [
  { cx: 560, cy: 500, rx: 13, ry: 8 },
  { cx: 690, cy: 485, rx: 18, ry: 20 }
];

// The lower Yellow River follows the more northerly Han-era course.
// The middle Yangtze and the Han River are eased south so the central cities have room.
const RIVERS = [
  { d: "M68,247 L185,240 L209,237 L240,193 L306,157 L326,100 L392,73 L470,87 L502,127 L470,200 L478,232 L530,236 L590,232 L650,215 L700,190 L745,168 L805,170", width: 5.5 },
  { d: "M72,523 L60,543 L130,553 L162,553 L201,507 L240,485 L271,480 L316,465 L349,462 L388,445 L431,450 L467,470 L502,482 L537,478 L576,470 L619,445 L646,450 L685,455 L732,435 L779,405 L800,378 L840,372 L881,383 L916,393", width: 6 },
  { d: "M290,340 L325,345 L400,355 L460,372 L515,405 L550,430 L585,442 L619,445", width: 3 },
  { d: "M600,340 L650,335 L695,325 L750,318 L800,318", width: 3 }
];
