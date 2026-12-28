// Adds a content hash to every local CSS and JS URL in index.html
// and writes the page version to index.html and version.json.
// Run from the repo root: node tools/version.js
// Check without writing:  node tools/version.js --check
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");

const root = path.join(__dirname, "..");
const indexPath = path.join(root, "index.html");
const versionPath = path.join(root, "version.json");
const check = process.argv.includes("--check");

const hash = data => crypto.createHash("sha256").update(data).digest("hex").slice(0, 10);

const html = fs.readFileSync(indexPath, "utf8");
const versionTag = /(<meta name="app-version" content=")[^"]*(")/;
if (!versionTag.test(html)) {
  console.error('index.html is missing <meta name="app-version" content="...">.');
  process.exit(1);
}

let count = 0;
const assetRef = /(<(?:script|link)\b[^>]*?\s(?:src|href)=")([^"?#]+\.(?:css|js))(?:\?[^"#]*)?(")/g;
const versioned = html.replace(assetRef, (match, before, file, after) => {
  if (/^(?:[a-z]+:)?\/\//i.test(file)) return match;
  const assetPath = path.join(root, file);
  if (!fs.existsSync(assetPath)) {
    console.error(`index.html references a missing file: ${file}`);
    process.exit(1);
  }
  count++;
  return `${before}${file}?v=${hash(fs.readFileSync(assetPath))}${after}`;
});

const version = hash(versioned.replace(versionTag, "$1$2"));
const nextHtml = versioned.replace(versionTag, `$1${version}$2`);
const nextVersion = JSON.stringify({ version }, null, 2) + "\n";
const oldVersion = fs.existsSync(versionPath) ? fs.readFileSync(versionPath, "utf8") : "";

if (check) {
  if (nextHtml !== html || nextVersion !== oldVersion) {
    console.error("Asset versions are out of date. Run: node tools/version.js");
    process.exit(1);
  }
  console.log(`Versions are up to date (${version}, ${count} assets).`);
} else {
  fs.writeFileSync(indexPath, nextHtml);
  fs.writeFileSync(versionPath, nextVersion);
  console.log(`Versioned ${count} assets. Page version ${version}.`);
}
