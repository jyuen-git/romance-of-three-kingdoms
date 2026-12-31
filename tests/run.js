// Runs the browser tests and prints a short summary. See README.md.
//   node tests/run.js              every suite, on this copy of the game
//   node tests/run.js f15 f6b      only these suites, one line per case
//   node tests/run.js --live       every suite, on the live site
const { spawn } = require("child_process");
const fs = require("fs");
const http = require("http");
const path = require("path");

process.chdir(__dirname);
const ROOT = path.join(__dirname, "..");
const LIVE = "https://jyuen-git.github.io/romance-of-three-kingdoms/";
const TIMEOUT = 150000;
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml" };

const args = process.argv.slice(2);
const live = args.includes("--live");
const named = args.filter((a) => !a.startsWith("-"));
const every = fs.readFileSync("suites.txt", "utf8").split(/\s+/).filter(Boolean);
const list = named.length ? named : every;
const unknown = list.filter((s) => !fs.existsSync(`suites/${s}.js`));
if (unknown.length) {
  console.error(`No such suite: ${unknown.join(", ")}`);
  process.exit(1);
}
for (const dir of ["shots", "logs"]) fs.mkdirSync(dir, { recursive: true });

// Serves the game's files, as GitHub Pages does.
function serve() {
  const server = http.createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    const file = path.join(ROOT, name.endsWith("/") ? name + "index.html" : name);
    if (!file.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
    fs.readFile(file, (error, body) => {
      if (error) return res.writeHead(404).end();
      res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }).end(body);
    });
  });
  return new Promise((resolve) => server.listen(0, "localhost", () => resolve(server)));
}

function runSuite(suite, url, only) {
  return new Promise((resolve) => {
    const usesLib = /async function run\(|require\('\.\/lib'\)/.test(fs.readFileSync(`suites/${suite}.js`, "utf8"));
    const env = { ...process.env, REPO: ROOT };
    if (live) env.LIVE = "1";
    if (!usesLib) env.NO_CAP = "1";
    if (only) env.ONLY = only.join("|");
    const child = spawn(process.execPath, ["-r", "./preload.js", `suites/${suite}.js`, url], { env });
    let out = "";
    const timer = setTimeout(() => {
      out += "\nTIMED OUT";
      child.kill();
    }, TIMEOUT);
    child.stdout.on("data", (d) => (out += d));
    child.stderr.on("data", (d) => (out += d));
    child.on("close", (code) => {
      clearTimeout(timer);
      fs.writeFileSync(`logs/${suite}${only ? "-retry" : ""}.txt`, out);
      resolve(parse(suite, out, code));
    });
  });
}

// Newer scripts print "id | PASS | details". Older ones print lines with ok, FAIL or BAD.
function parse(suite, out, code) {
  const lines = out.split("\n");
  const cases = lines
    .map((l) => l.match(/^(.*?) \| (PASS|FAIL) \| ?(.*)$/))
    .filter(Boolean)
    .map((m) => ({ id: m[1], ok: m[2] === "PASS", text: m[3] }));
  if (!cases.length) {
    for (const l of lines) {
      const m = l.match(/^(.*?)\b(ok|FAIL|BAD)\b(.*)$/);
      if (m) cases.push({ id: (m[1] + m[3]).trim().slice(0, 90), ok: m[2] === "ok", text: "", plain: true });
    }
  }
  if (suite === "f2x") cases.push({ id: "long game identical after reload", ok: /identical true/.test(out), text: "", plain: true });
  if (suite === "b3l") {
    const leaks = out.match(/"leak":\d+/g) || [];
    const reach = out.match(/lastReachable"?:\w+/g) || [];
    const ok = leaks.length > 0 && leaks.every((x) => x === '"leak":0') && reach.length > 0 && reach.every((x) => /true/.test(x));
    cases.push({ id: "phone officer panel", ok, text: "", plain: true });
  }
  // These cases break data files on purpose, so their page errors are expected.
  const errors = (lines.filter((l) => /^(\w+ )?errors /.test(l)).join(" ").match(/"([^"\\]|\\.)*"/g) || [])
    .filter((e) => !/^"(B5-T3|B5-extra|F13-extra)/.test(e));
  return { cases, errors, crashed: code !== 0 || !cases.length };
}

(async () => {
  const started = Date.now();
  const server = live ? null : await serve();
  const url = live ? LIVE : `http://localhost:${server.address().port}/`;
  const results = {};
  const queue = [...list];
  const work = async () => {
    while (queue.length) {
      const suite = queue.shift();
      results[suite] = await runSuite(suite, url);
    }
  };
  await Promise.all([work(), work(), work()]);

  // A slow page load can time out while many pages are open, so failed cases run once more alone.
  for (const suite of list) {
    const first = results[suite];
    const bad = first.cases.filter((c) => !c.ok);
    if (!bad.length && !first.crashed) continue;
    const only = !first.crashed && !bad.some((c) => c.plain) ? bad.map((c) => c.id) : null;
    const again = await runSuite(suite, url, only);
    if (!only) {
      again.retried = true;
      results[suite] = again;
      continue;
    }
    for (const c of bad) {
      const now = again.cases.find((x) => x.id === c.id);
      if (now) Object.assign(c, now, { retried: true });
    }
  }
  if (server) server.close();

  let passed = 0;
  let failed = 0;
  for (const suite of list) {
    const r = results[suite];
    const bad = r.cases.filter((c) => !c.ok);
    passed += r.cases.length - bad.length;
    failed += bad.length + (r.crashed ? 1 : 0);
    const retried = r.retried || r.cases.some((c) => c.ok && c.retried);
    console.log(
      `${suite}: ${bad.length || r.crashed ? "FAIL" : "PASS"} ${r.cases.length - bad.length}/${r.cases.length}` +
        (r.crashed ? ` (script stopped early, see tests/logs/${suite}.txt)` : "") +
        (retried ? " (needed a second try)" : "")
    );
    for (const c of r.cases) {
      if (named.length || !c.ok) console.log(`  ${c.ok ? "PASS" : "FAIL"} ${c.id}${c.text ? " | " + c.text.slice(0, c.ok ? 170 : 600) : ""}`);
    }
    if (r.errors.length) console.log(`  page errors: ${r.errors.slice(0, 5).join(" ")}`);
  }
  console.log(`TOTAL ${passed} passed, ${failed} failed, on ${live ? "the live site" : "this copy"}, ${Math.round((Date.now() - started) / 1000)}s`);
  process.exit(failed ? 1 : 0);
})();
