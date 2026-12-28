// Romance of the Three Kingdoms — Prototype
// 5 warlords, 10 officers each, 20 major cities

const factions = {
  cao: { id: "cao", name: "Cao Cao", color: "#4a6fa5", capital: "xuchang" },
  liu: { id: "liu", name: "Liu Bei", color: "#2d6a4f", capital: "xinye" },
  sun: { id: "sun", name: "Sun Quan", color: "#e07a5f", capital: "jianye" },
  yuan: { id: "yuan", name: "Yuan Shao", color: "#6d597a", capital: "ye" },
  biao: { id: "biao", name: "Liu Biao", color: "#81b29a", capital: "xiangyang" }
};

const cities = [
  { id: "luoyang", name: "Luoyang", owner: "cao", population: 80000, agriculture: 50, commerce: 60, gold: 2000, troops: 15000, neighbors: ["xuchang", "changan"] },
  { id: "changan", name: "Chang'an", owner: "cao", population: 70000, agriculture: 45, commerce: 55, gold: 1800, troops: 12000, neighbors: ["luoyang", "tianshui"] },
  { id: "xuchang", name: "Xuchang", owner: "cao", population: 60000, agriculture: 55, commerce: 50, gold: 2500, troops: 18000, neighbors: ["luoyang", "nanyang"] },
  { id: "ye", name: "Ye", owner: "yuan", population: 75000, agriculture: 60, commerce: 45, gold: 2200, troops: 20000, neighbors: ["beiping", "xuchang"] },
  { id: "xiangyang", name: "Xiangyang", owner: "biao", population: 55000, agriculture: 50, commerce: 40, gold: 1500, troops: 10000, neighbors: ["xinye", "jiangling"] },
  { id: "chengdu", name: "Chengdu", owner: "liu", population: 65000, agriculture: 70, commerce: 35, gold: 1200, troops: 8000, neighbors: ["hanzhong", "jiangzhou"] },
  { id: "jianye", name: "Jianye", owner: "sun", population: 50000, agriculture: 40, commerce: 70, gold: 1800, troops: 14000, neighbors: ["hefei", "jiangling"] },
  { id: "xiapi", name: "Xiapi", owner: "cao", population: 45000, agriculture: 40, commerce: 50, gold: 1000, troops: 8000, neighbors: ["xuchang", "jianye"] },
  { id: "hanzhong", name: "Hanzhong", owner: null, population: 30000, agriculture: 35, commerce: 25, gold: 600, troops: 4000, neighbors: ["chengdu", "changan"] },
  { id: "jiangling", name: "Jiangling", owner: "biao", population: 48000, agriculture: 45, commerce: 40, gold: 1100, troops: 9000, neighbors: ["xiangyang", "jianye"] },
  { id: "xinye", name: "Xinye", owner: "liu", population: 35000, agriculture: 40, commerce: 30, gold: 800, troops: 6000, neighbors: ["xiangyang", "nanyang"] },
  { id: "beiping", name: "Beiping", owner: "yuan", population: 40000, agriculture: 35, commerce: 40, gold: 900, troops: 7000, neighbors: ["ye"] },
  { id: "tianshui", name: "Tianshui", owner: null, population: 28000, agriculture: 30, commerce: 20, gold: 500, troops: 3000, neighbors: ["changan"] },
  { id: "hefei", name: "Hefei", owner: "sun", population: 38000, agriculture: 40, commerce: 45, gold: 1000, troops: 7000, neighbors: ["jianye", "shouchun"] },
  { id: "changsha", name: "Changsha", owner: "biao", population: 42000, agriculture: 50, commerce: 35, gold: 900, troops: 6000, neighbors: ["jiangling"] },
  { id: "nanyang", name: "Nanyang", owner: "cao", population: 50000, agriculture: 45, commerce: 40, gold: 1200, troops: 10000, neighbors: ["xuchang", "xinye"] },
  { id: "shouchun", name: "Shouchun", owner: "sun", population: 36000, agriculture: 35, commerce: 40, gold: 800, troops: 5000, neighbors: ["hefei"] },
  { id: "wuwei", name: "Wuwei", owner: null, population: 22000, agriculture: 25, commerce: 15, gold: 400, troops: 2000, neighbors: ["tianshui"] },
  { id: "jianning", name: "Jianning", owner: null, population: 25000, agriculture: 30, commerce: 20, gold: 450, troops: 2500, neighbors: ["chengdu"] },
  { id: "jiangzhou", name: "Jiangzhou", owner: "liu", population: 32000, agriculture: 40, commerce: 25, gold: 700, troops: 4500, neighbors: ["chengdu"] }
];

// 10 officers per faction (50 total)
const officers = [
  // Cao Cao
  { id: "cc", name: "Cao Cao", faction: "cao", leadership: 92, force: 72, intelligence: 91, loyalty: 100, location: "xuchang" },
  { id: "xhd", name: "Xiahou Dun", faction: "cao", leadership: 85, force: 90, intelligence: 60, loyalty: 95, location: "xuchang" },
  { id: "xhy", name: "Xiahou Yuan", faction: "cao", leadership: 82, force: 88, intelligence: 58, loyalty: 90, location: "changan" },
  { id: "cr", name: "Cao Ren", faction: "cao", leadership: 84, force: 80, intelligence: 65, loyalty: 92, location: "luoyang" },
  { id: "zl", name: "Zhang Liao", faction: "cao", leadership: 88, force: 89, intelligence: 70, loyalty: 88, location: "xuchang" },
  { id: "xc", name: "Xu Chu", faction: "cao", leadership: 70, force: 97, intelligence: 40, loyalty: 90, location: "xuchang" },
  { id: "gj", name: "Guo Jia", faction: "cao", leadership: 60, force: 30, intelligence: 98, loyalty: 85, location: "xuchang" },
  { id: "xy", name: "Xun Yu", faction: "cao", leadership: 75, force: 35, intelligence: 96, loyalty: 90, location: "xuchang" },
  { id: "dw", name: "Dian Wei", faction: "cao", leadership: 65, force: 96, intelligence: 45, loyalty: 88, location: "luoyang" },
  { id: "yj", name: "Yue Jin", faction: "cao", leadership: 80, force: 85, intelligence: 55, loyalty: 85, location: "nanyang" },

  // Liu Bei
  { id: "lb", name: "Liu Bei", faction: "liu", leadership: 88, force: 70, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "gy", name: "Guan Yu", faction: "liu", leadership: 90, force: 97, intelligence: 75, loyalty: 100, location: "xinye" },
  { id: "zf", name: "Zhang Fei", faction: "liu", leadership: 82, force: 98, intelligence: 40, loyalty: 100, location: "xinye" },
  { id: "zy", name: "Zhao Yun", faction: "liu", leadership: 88, force: 96, intelligence: 75, loyalty: 95, location: "xinye" },
  { id: "zgl", name: "Zhuge Liang", faction: "liu", leadership: 92, force: 30, intelligence: 100, loyalty: 95, location: "xinye" },
  { id: "pt", name: "Pang Tong", faction: "liu", leadership: 75, force: 40, intelligence: 97, loyalty: 90, location: "chengdu" },
  { id: "hz", name: "Huang Zhong", faction: "liu", leadership: 80, force: 93, intelligence: 60, loyalty: 85, location: "chengdu" },
  { id: "mc", name: "Ma Chao", faction: "liu", leadership: 85, force: 95, intelligence: 55, loyalty: 80, location: "chengdu" },
  { id: "wy", name: "Wei Yan", faction: "liu", leadership: 82, force: 90, intelligence: 65, loyalty: 75, location: "hanzhong" },
  { id: "jw", name: "Jiang Wei", faction: "liu", leadership: 86, force: 85, intelligence: 88, loyalty: 90, location: "chengdu" },

  // Sun Quan
  { id: "sq", name: "Sun Quan", faction: "sun", leadership: 85, force: 65, intelligence: 80, loyalty: 100, location: "jianye" },
  { id: "zyu", name: "Zhou Yu", faction: "sun", leadership: 90, force: 70, intelligence: 96, loyalty: 95, location: "jianye" },
  { id: "lx", name: "Lu Xun", faction: "sun", leadership: 88, force: 60, intelligence: 94, loyalty: 90, location: "jianye" },
  { id: "hd", name: "Huang Gai", faction: "sun", leadership: 78, force: 85, intelligence: 65, loyalty: 88, location: "jianye" },
  { id: "td", name: "Taishi Ci", faction: "sun", leadership: 80, force: 92, intelligence: 60, loyalty: 85, location: "hefei" },
  { id: "gn", name: "Gan Ning", faction: "sun", leadership: 82, force: 94, intelligence: 55, loyalty: 80, location: "jianye" },
  { id: "ls", name: "Lu Su", faction: "sun", leadership: 75, force: 50, intelligence: 90, loyalty: 92, location: "jianye" },
  { id: "sc", name: "Sun Ce", faction: "sun", leadership: 88, force: 90, intelligence: 70, loyalty: 95, location: "jianye" },
  { id: "zm", name: "Zhang Zhao", faction: "sun", leadership: 70, force: 40, intelligence: 88, loyalty: 85, location: "jianye" },
  { id: "zs", name: "Zhou Tai", faction: "sun", leadership: 78, force: 88, intelligence: 50, loyalty: 90, location: "shouchun" },

  // Yuan Shao
  { id: "ys", name: "Yuan Shao", faction: "yuan", leadership: 70, force: 55, intelligence: 65, loyalty: 100, location: "ye" },
  { id: "yl", name: "Yan Liang", faction: "yuan", leadership: 75, force: 92, intelligence: 40, loyalty: 80, location: "ye" },
  { id: "wc", name: "Wen Chou", faction: "yuan", leadership: 72, force: 90, intelligence: 35, loyalty: 78, location: "ye" },
  { id: "ty", name: "Tian Feng", faction: "yuan", leadership: 60, force: 30, intelligence: 90, loyalty: 70, location: "ye" },
  { id: "js", name: "Ju Shou", faction: "yuan", leadership: 65, force: 35, intelligence: 88, loyalty: 75, location: "ye" },
  { id: "yt", name: "Yuan Tan", faction: "yuan", leadership: 68, force: 70, intelligence: 50, loyalty: 85, location: "ye" },
  { id: "yxi", name: "Yuan Xi", faction: "yuan", leadership: 60, force: 65, intelligence: 45, loyalty: 80, location: "beiping" },
  { id: "ysh", name: "Yuan Shang", faction: "yuan", leadership: 62, force: 60, intelligence: 55, loyalty: 82, location: "ye" },
  { id: "sqiong", name: "Chunyu Qiong", faction: "yuan", leadership: 70, force: 75, intelligence: 40, loyalty: 70, location: "ye" },
  { id: "ga", name: "Gao Lan", faction: "yuan", leadership: 72, force: 80, intelligence: 50, loyalty: 75, location: "ye" },

  // Liu Biao
  { id: "lbiao", name: "Liu Biao", faction: "biao", leadership: 65, force: 40, intelligence: 70, loyalty: 100, location: "xiangyang" },
  { id: "cm", name: "Cai Mao", faction: "biao", leadership: 70, force: 75, intelligence: 55, loyalty: 70, location: "xiangyang" },
  { id: "kz", name: "Kuai Liang", faction: "biao", leadership: 55, force: 25, intelligence: 85, loyalty: 75, location: "xiangyang" },
  { id: "ky", name: "Kuai Yue", faction: "biao", leadership: 50, force: 30, intelligence: 82, loyalty: 70, location: "xiangyang" },
  { id: "lqi", name: "Liu Qi", faction: "biao", leadership: 60, force: 55, intelligence: 60, loyalty: 80, location: "jiangling" },
  { id: "lc", name: "Liu Cong", faction: "biao", leadership: 50, force: 40, intelligence: 45, loyalty: 65, location: "xiangyang" },
  { id: "wl", name: "Wang Wei", faction: "biao", leadership: 65, force: 70, intelligence: 50, loyalty: 60, location: "xiangyang" },
  { id: "hzb", name: "Huang Zu", faction: "biao", leadership: 60, force: 65, intelligence: 40, loyalty: 55, location: "jiangling" },
  { id: "cx", name: "Chen Sheng", faction: "biao", leadership: 55, force: 60, intelligence: 45, loyalty: 60, location: "changsha" },
  { id: "zyue", name: "Zhang Yun", faction: "biao", leadership: 58, force: 50, intelligence: 55, loyalty: 65, location: "xiangyang" }
];

let playerFaction = "liu"; // You play as Liu Bei
let gameState = {
  year: 200,
  turn: 1,
  gold: 1500
};

function log(msg) {
  const logEl = document.getElementById("log");
  logEl.innerHTML = `<div>${msg}</div>` + logEl.innerHTML;
}

function getPlayerCities() {
  return cities.filter(c => c.owner === playerFaction);
}

function getPlayerOfficers() {
  return officers.filter(o => o.faction === playerFaction);
}

function render() {
  const status = document.getElementById("status");
  status.textContent = `Year ${gameState.year} — Turn ${gameState.turn} — Gold: ${gameState.gold}`;

  const playerInfo = document.getElementById("player-info");
  playerInfo.textContent = `Playing as: ${factions[playerFaction].name}`;

  // Cities
  const citiesEl = document.getElementById("cities");
  const select = document.getElementById("city-select");
  select.innerHTML = "";
  citiesEl.innerHTML = "";
  getPlayerCities().forEach(c => {
    citiesEl.innerHTML += `<div class="city"><strong>${c.name}</strong> — Pop: ${c.population} | Agri: ${c.agriculture} | Commerce: ${c.commerce} | Troops: ${c.troops}</div>`;
    select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
  });

  // Officers
  const officersEl = document.getElementById("officers");
  officersEl.innerHTML = "";
  getPlayerOfficers().forEach(o => {
    const loc = cities.find(c => c.id === o.location)?.name || "Unknown";
    officersEl.innerHTML += `<div class="officer"><strong>${o.name}</strong> — LDR ${o.leadership} | FOR ${o.force} | INT ${o.intelligence} | Loyalty ${o.loyalty} | At: ${loc}</div>`;
  });
}

function developCity() {
  const select = document.getElementById("city-select");
  const cityId = select.value;
  const city = cities.find(c => c.id === cityId);
  if (!city || city.owner !== playerFaction) {
    log("Select a city you control.");
    return;
  }
  if (gameState.gold < 100) {
    log("Not enough gold (need 100).");
    return;
  }
  gameState.gold -= 100;
  city.agriculture = Math.min(100, city.agriculture + 5);
  city.population = Math.floor(city.population * 1.02);
  log(`Developed ${city.name}. Agriculture +5, population grew slightly. Gold -100.`);
  gameState.turn += 1;
  if (gameState.turn % 4 === 0) gameState.year += 1;
  render();
}

// Init
document.addEventListener("DOMContentLoaded", () => {
  log("Welcome to the Romance of the Three Kingdoms prototype.");
  log("You play as Liu Bei. Develop your cities to grow stronger.");
  render();
});
