// A new monster from a copy of one of the 60 blank bases (the player's rule, 2026-11-27: every monster and boss
// is made only from a copy of a base, in its own folder; only the copy is worked on, never the base itself, never
// another monster's rig, never the player body). It writes code, so it's a command, not the studio (which only
// ever saves data):
//   node tools/studio/new-monster.mjs <id> "<Name>" <base kind>       e.g.  node tools/studio/new-monster.mjs mossling "Mossling" creature
// It copies the base's module (render/mobs/blank*.js: the human-style kinds, or one animal family) into
// src/render/<id>/base.js untouched but for its imports (pointed back at the shared engine in render/mobs/, read
// only), writes src/render/<id>/index.js with the monster's art on the plain base (so the studio's Animation tool
// shows it at once), and prints the two lines that put it in the game (its art in an area's folk list, its entry in
// data/mobs.js). Then design it on the copy.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const MOBDIR = path.join(ROOT, 'src', 'render', 'mobs');
const [id, name, kind] = process.argv.slice(2);
const fail = (why) => {
  console.error(why);
  process.exit(1);
};
if (!id || !name || !kind) fail('Usage: node tools/studio/new-monster.mjs <id> "<Name>" <base kind>');
if (!/^[a-z][a-z0-9_]*$/.test(id)) fail(`${id}: an id is lowercase letters, digits and _`);
if (kind === 'player') fail('The player base is a reference for the player character only, never a monster body.');
const dir = path.join(ROOT, 'src', 'render', id);
if (existsSync(dir)) fail(`src/render/${id} is there already.`);

// Which base module holds the kind: the one whose *_KINDS lists it.
let file = null;
let arts = null;
let defs = null;
for (const f of readdirSync(MOBDIR).filter((n) => /^blank.*\.js$/.test(n))) {
  const src = readFileSync(path.join(MOBDIR, f), 'utf8');
  for (const m of src.matchAll(/export const ([A-Z_]+)_KINDS = \[([^\]]*)\]/g)) {
    if (!m[2].split(',').map((s) => s.trim().replace(/['"]/g, '')).includes(kind)) continue;
    file = f;
    const pre = m[1] === 'BLANK' ? 'BLANK' : m[1];
    arts = `${pre}_ARTS`;
    defs = `${pre}_DEFS`;
  }
}
if (!file) fail(`No base is called ${kind}. The bases: the *_KINDS lists in src/render/mobs/blank*.js.`);

const { MOBS } = await import(pathToFileURL(path.join(ROOT, 'src', 'data', 'mobs.js')).href);
if (MOBS[id]) fail(`There's a monster called ${id} already.`);

// The copy: the base untouched, its imports pointed back at the shared engine (read only).
const base = readFileSync(path.join(MOBDIR, file), 'utf8').replace(/from '\.\/([^']+)'/g, "from '../mobs/$1'").replace(/from '\.\.\/([^']+)'/g, (m0, p) => (p.startsWith('mobs/') ? m0 : `from '../${p}'`));
const today = new Date().toISOString().slice(0, 10);
mkdirSync(dir, { recursive: true });
// (in the base's own line endings)
const nl = base.includes('\r\n') ? '\r\n' : '\n';
const head = [`// ${name}'s base: a copy of the ${kind} base (render/mobs/${file}), made ${today} by tools/studio/new-monster.mjs.`, '// Only this copy is worked on (its colours, face, dress hooks, palette options, moves): the base itself is never', "// edited, so the bases stay clean for future monsters (the player's rule). The base's own notes follow.", ''];
writeFileSync(path.join(dir, 'base.js'), head.join(nl) + base);
const ID = id.toUpperCase();
writeFileSync(path.join(dir, 'index.js'), `// ${name} (${id}): a monster on the ${kind} base. Its base is its own copy (./base.js, of render/mobs/${file}): design it\n// on that copy and in this file, never on the base itself. For now it's the plain base, so it shows in the studio.\nimport { ${arts}, ${defs} } from './base.js';\n\nconst art = ${arts}[\`blank_${kind}\`] ?? ${arts}['${kind}'];\nconst def = ${defs}['${kind}'] ?? ${defs}[\`blank_${kind}\`];\nexport const ${ID}_ART = { ...art };\nexport const ${ID}_SIZE = { w: def.w, h: def.h, speed: def.speed };\n`);

// Its size, for its entry (the game's own order: the monsters' drawing first).
await import(pathToFileURL(path.join(ROOT, 'src', 'render', 'monsters.js')).href);
const made = await import(pathToFileURL(path.join(dir, 'index.js')).href);
const size = made[`${ID}_SIZE`];
if (!made[`${ID}_ART`]?.rig) fail('The copy was made, but its art has no rig: look at src/render/' + id + '/index.js.');
console.log(`Made src/render/${id}/base.js (a copy of the ${kind} base, render/mobs/${file}) and src/render/${id}/index.js.

To put ${name} in the game:
  1. its art, in the folk list of the area it lives in (e.g. src/render/mobs/hollowfolk.js):
       import { ${ID}_ART } from '../${id}/index.js';
       ${id}: ${ID}_ART,
  2. its entry in src/data/mobs.js:
       ${id}: { id: '${id}', name: '${name}', level: 1, hp: 100, atk: 10, def: 2, exp: 5, gold: 3, speed: ${Math.round(size.speed)}, w: ${size.w}, h: ${size.h}, art: '${id}', drops: [] },
Then open it in the studio's Animation tool, and design it on its own copy.`);
