// The desktop installer's settings (2026-12-13): package.json's "build" settings as they stand, plus one change:
// the effect pictures nothing in the game draws stay out of the installer. They stay in assets/fx/ (art from the
// retired paths); which ones the game draws is src/render/fx-groups.js (tools/fx-groups.mjs). `npm run dist` and
// `npm run release` pass this file to electron-builder (--config). What it packs: node tools/ship.mjs.
const fs = require('node:fs');
const path = require('node:path');

const REPO = path.resolve(__dirname, '..');

// The strips the game loads, read from the generated list (a plain list of quoted names).
function loadedFx() {
  const text = fs.readFileSync(path.join(REPO, 'src/render/fx-groups.js'), 'utf8');
  return new Set([...text.matchAll(/'(cel[a-z0-9]+)'/g)].map((m) => m[1]));
}

// Every effect picture in assets/fx/ the game never loads.
function unusedFx() {
  const loaded = loadedFx();
  return fs.readdirSync(path.join(REPO, 'assets/fx')).filter((f) => f.endsWith('.png') && !loaded.has(f.slice(0, -4))).sort();
}

function config() {
  const { build } = JSON.parse(fs.readFileSync(path.join(REPO, 'package.json'), 'utf8'));
  return { ...build, files: [...build.files, ...unusedFx().map((f) => `!assets/fx/${f}`)] };
}

// A release builds only with the web version's file list written for it: this version's, and exactly what the game
// reads now (`npm version` writes it; tools/ship.mjs). Otherwise the build stops here and says why.
async function releaseCheck(root = REPO) {
  const { pathToFileURL } = require('node:url');
  const { check } = await import(pathToFileURL(path.join(__dirname, 'ship.mjs')).href);
  const problems = check({ root, exact: true });
  if (problems.length) {
    throw new Error(`Not building: the web version's list of files (webapp-files.js) is not ready for this release.\n  ${problems.join('\n  ')}\nRelease with \`npm version patch\` (it writes the list), or run node tools/ship.mjs --write, then build again.`);
  }
}

// (electron-builder calls an exported function for the settings and waits for it; the helpers ride on it, outside the
// settings, whose every key electron-builder checks)
module.exports = async () => {
  await releaseCheck();
  return config();
};
module.exports.settings = config;
module.exports.releaseCheck = releaseCheck;
module.exports.unusedFx = unusedFx;
