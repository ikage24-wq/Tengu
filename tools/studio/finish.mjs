// The finish board: what is finished and what is still left, area by area in the order a new player meets them, read
// from the game itself (its data and code), never from memory notes or a list kept by hand. Made 2026-12-13 after the
// player: "i want my game to look like a completely finished game ... add checks rules tools so i can easily finish
// it". The game looks unfinished because remade work sits beside old work; this says where the old work still is.
//   node tools/studio/finish.mjs                 the board: totals, each area with what is left, screens, leftovers
//   node tools/studio/finish.mjs --area <name>   one area in full, done and left (a part of its name; "screens" and
//                                                "leftovers" work too)
//   node tools/studio/finish.mjs --json          the same as data
//   node tools/studio/finish.mjs --turns         also shows which monsters flip when turning (never counted)
// Report: <outbox>/studio/finish/board.txt and board.json. No browser, no hidden window; about 10 seconds.
//
// What is measured, kind by kind (each marker checked against things known to be new and known to be old before it
// was trusted). A reading that finds nothing fails the board; it never counts as done. Where the code gives no honest
// way to decide, the thing goes to "can't tell" by name.
//   map, out in the world   three verdicts. "New": its painting has a layout the game places things by (its
//                           `look.painted` is a key of PAINTED_LAYOUTS, tools/studio/core/crowding.js; the map remake
//                           recipe's layout.js). "Remade the earlier way": no layout, but it is on the game's own list
//                           of reworked maps (render/scenery.js `plantsOn`, the 2026-12-06 "planted" rule naming the
//                           maps remade before the recipe). Both count as done. Otherwise "not remade"; except a map
//                           with a painted floor of its own (`look.floor: 'painted'`) but neither marker: "can't tell".
//                           Checked: Windy Canyon and Sprout Village new; Dawnlight Beach, Practice Field and Sunny Dock
//                           the earlier way; Lantern Lagoon and Coinbridge not remade. The room standard
//                           (src/data/rooms/) dresses only Dawnlight Beach, Practice Field and one Hollow room, so it
//                           gives nothing for the indoor houses.
//   map, in a dungeon       two markers, both needed: its dungeon is one the human-dodge check holds (CURRENT in
//                           tests/human-dodge.test.js, "the rest are outdated and get remade", the player 2026-12-06),
//                           and the room is on the reworked-maps list (`plantsOn`). Both: new; neither: not remade; one
//                           of the two: "can't tell". (A dungeon's gate counts as one of its rooms.) Checked: Manor and
//                           Hollow rooms new; Aquarium, Carnival and Observatory rooms not remade.
//   monster                 judged on one fact, its own build. Turning is measured only with --turns and never counts
//                           (the player, 2026-12-13, of monsters that still flip: "Fuck the flips ignore that"): its rig
//                           is drawn, told to face the other way, and its `a.turnF` must reach the front view
//                           (render/mobs/rig.js `turn`); else "flips when turning". Its own build: the art the
//                           game draws it with comes from a folder of its own (src/render/<folder>/, found by matching
//                           the art object the game uses to the modules that export it), not from a shared group file
//                           in src/render/mobs/; else "not its own build". Checked: Honeypaw, Moss Owlet own builds that
//                           turn; a Lamia and a Manor Ghost Maid own builds that flip; Aquarium Sea Angel own build that
//                           flips; Keepsake Bubble and the four queens not their own builds.
//   boss                    its own build, and its fight held to the human-dodge check (a dungeon in CURRENT, or the
//                           test's FIELD list); else "fight not held to the dodge check". Fine = both.
//   sounds                  the hit sound of each monster listed in src/audio/materials.js (anything unlisted is flesh
//                           and fur on purpose): when its line was last set (git blame) against the newest remake date
//                           in its own notes in src/data/mobs.js (a note naming a replacement, "made from scratch" or a
//                           render folder; a speed retune is not a remake). Set before the remake: "hit sound left
//                           over". Checked: the Windwatch Meerkat's armour sound, set for the Manticore Cub, is caught.
//                           The voices are "can't tell": no monster has recorded sounds of its own, the game only picks
//                           a voice family per monster (src/audio/voices.js), so a voice picked says nothing about
//                           whether it fits; they stay out of the totals.
//   text                    each quest: every monster, item, map and person it names in its steps exists; its text names
//                           the monster or item it asks for (plurals and capitals allowed); and no player-facing string
//                           anywhere in the game data (src/data/*.js, the strings themselves, not code notes) names a
//                           monster the code's own notes say was replaced ("replacing the X", "in the X's place",
//                           src/data/mobs.js). Monsters' drops must be real items. The Monster Book shows only each
//                           monster's name and level from the monster data, so it has no text of its own to go stale.
//                           Can't tell: whether an item's name fits every monster that drops it (Tamamo's Cub Fluff).
//   screens                 every screen file the game loads (src/ui), by its frame: the night look is
//                           `windowFrame(..., { page: 'night' })`, someone else's page (`ownerFrame`, ui/ownerpage.js)
//                           or night pieces (ui/night.js, ui/talkskin.js); the old look is `windowFrame` on its cream
//                           paper page (unless the screen paints its own night lining over the whole page right after,
//                           the Bedtime Kit's vanity case), old scrapbook panels (kit.js `box`, at least 16 px tall, in
//                           the old paper: its default fill or COLORS.panel/.cell, or, outside a night frame, any light
//                           pastel or white), or, with no frame and no night pieces, the old candy-pastel colours (kit
//                           COLORS). Both kinds in one screen: still has old parts. Neither: "can't tell". Blind spot:
//                           inside a night frame a panel in a light colour of its own isn't counted (it can be one of
//                           the look's cream paper tags), so an old one drawn that way slips by (the Talk window's
//                           stylist panel). The files that are the look itself (kit, night, ownerpage, talkskin,
//                           mochi-kit) and the window router (manager) are not screens. Checked on the 2026-12-07
//                           rebuilds: the Bag, Bedtime Kit, shop, storage, cooking, crafting, forge and capsule machine
//                           read as the night look; the Mochi windows on cream paper read as old.
//   leftovers               folders under src/ with no file the game loads, walking every import from src/main.js
//                           (src/data/library and src/render/rig2 are kept on purpose, named once as kept).
// Where an area's monsters come from: every map's spawns and any `mob:` placed in its data (a nest, a lounge), a
// queen's trial arena (story TRIALS), and a dungeon's own code (src/world/<dungeon>.js) for the ones it calls in. A
// monster met in more than one area is listed in the first. One nothing places is listed under "Never met".
// Game order: from Dawnlight Beach (worldgrid ISLE, where you wash up), always on to the reachable place of the lowest
// level (by the ordinary monsters on its own map; one without takes its neighbours'). A quest sits with the map its
// giver stands on. The title screen and character creator come first.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(fileURLToPath(new URL('../..', import.meta.url)));
const OUT = process.env.TENGU_OUT ?? (existsSync(path.resolve(ROOT, '..', 'tv')) ? path.resolve(ROOT, '..', 'tv') : path.join(ROOT, 'out'));
const src = (p) => readFileSync(path.join(ROOT, p), 'utf8');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

const { installFakeScreen, fakeCanvas } = await import('../../tests/support/fake-screen.js');
installFakeScreen();
const { MAPS } = await import('../../src/data/maps.js');
const { MOBS } = await import('../../src/data/mobs.js');
const { ITEMS } = await import('../../src/data/items.js');
const { QUESTS } = await import('../../src/data/quests.js');
const { NPCS } = await import('../../src/data/npcs.js');
const { DUNGEONS } = await import('../../src/data/dungeons.js');
const { TRIALS } = await import('../../src/data/story.js');
const { SPOT, ISLE } = await import('../../src/data/worldgrid.js');
const { PAINTED_LAYOUTS } = await import('./core/crowding.js');
const { ARTS } = await import('../../src/render/mobs/index.js');
const { plantsOn } = await import('../../src/render/scenery.js');
const { MATERIAL } = await import('../../src/audio/materials.js');

// ---- what the human-dodge check holds: its CURRENT dungeons and its FIELD bosses, read from the test's own code ----

export function dodgeHeld(text = src('tests/human-dodge.test.js')) {
  const cur = /const CURRENT = new Set\(\[([^\]]*)\]\)/.exec(text);
  const field = /const FIELD = \[([\s\S]*?)\n\];/.exec(text);
  return {
    dungeons: new Set(cur ? [...cur[1].matchAll(/'(\w+)'/g)].map((m) => m[1]) : []),
    bosses: new Set(field ? [...field[1].matchAll(/mob: '(\w+)'/g)].map((m) => m[1]) : []),
  };
}

// ---- the markers: each returns { facts: [{ ok, say }] } (done when every fact is ok) or { cant: why } ----

const DUNGEON_OF = {};
for (const d of Object.values(DUNGEONS)) for (const r of [d.gate, ...d.rooms]) DUNGEON_OF[r] = d.id;

export function mapMarker(m, held) {
  const p = m.look?.painted;
  const planted = plantsOn(m);
  const dun = DUNGEON_OF[m.id];
  if (dun) {
    const cur = held.dungeons.has(dun);
    if (cur && planted) return { facts: [{ ok: true, say: 'new: its dungeon is held to the dodge check, the room is on the reworked list' }] };
    if (!cur && !planted) return { facts: [{ ok: false, say: 'not remade' }] };
    return { cant: cur ? 'its dungeon is held to the dodge check, but the room is not on the reworked-maps list' : 'the room is on the reworked-maps list, but its dungeon is not held to the dodge check' };
  }
  if (p && PAINTED_LAYOUTS[p]) return { facts: [{ ok: true, say: `new: painted with a layout (render/${p})` }], how: 'new' };
  if (planted) return { facts: [{ ok: true, say: 'remade the earlier way (on the reworked-maps list, before the layout recipe)' }], how: 'earlier' };
  if (m.look?.floor === 'painted') return { cant: `${m.indoor ? 'an indoor room with ' : ''}a painted floor of its own, but no layout, not on the reworked-maps list, and no room-standard data` };
  return { facts: [{ ok: false, say: 'not remade' }] };
}

// Who draws each monster's art: its own folder, or a shared group file in render/mobs/. The art object the game uses
// is matched to the modules that export it (every folder a group file imports from).
let ART_HOME = null;
export async function artHomes() {
  if (ART_HOME) return ART_HOME;
  const R = path.join(ROOT, 'src/render');
  const dirs = new Set();
  for (const f of readdirSync(path.join(R, 'mobs'))) for (const m of readFileSync(path.join(R, 'mobs', f), 'utf8').matchAll(/from '\.\.\/([a-z0-9]+)\/[a-z0-9]+\.js'/g)) dirs.add(m[1]);
  const owner = new Map();
  const walk = (v, dir, depth) => {
    if (!v || (typeof v !== 'object' && typeof v !== 'function') || depth > 2 || owner.has(v)) return;
    owner.set(v, dir);
    if (typeof v === 'object') for (const x of Object.values(v)) walk(x, dir, depth + 1);
  };
  for (const dir of [...dirs].sort()) {
    if (dir === 'mobs' || dir === 'bossart') continue;
    for (const f of readdirSync(path.join(R, dir)).filter((n) => n.endsWith('.js')).sort()) {
      const mod = await import(pathToFileURL(path.join(R, dir, f)).href);
      for (const v of Object.values(mod)) walk(v, dir, 0);
    }
  }
  const group = {};
  for (const f of readdirSync(path.join(R, 'mobs')).filter((n) => n.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(path.join(R, 'mobs', f)).href);
    if (mod.ART) for (const k of Object.keys(mod.ART)) group[k] ??= f;
  }
  ART_HOME = (art) => {
    const a = ARTS[art];
    const dir = a && (owner.get(a) ?? owner.get(a.rig) ?? owner.get(a.draw));
    return dir ? { own: true, where: `render/${dir}` } : group[art] ? { own: false, where: `render/mobs/${group[art]}` } : null;
  };
  return ART_HOME;
}

function turnsRound(def) {
  const art = ARTS[def.art];
  if (!art.rig) return false;
  const ctx = fakeCanvas(300, 300).getContext('2d');
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0, restUntil: 0 };
  const mo = {};
  let front = 0;
  for (let i = 0; i < 50; i++) {
    const t = 0.5 + i / 60;
    const a = { t, now: t, dt: 1 / 60, mood: 'calm', moving: false, mo, hurtAgo: 9, flip: i >= 10, flash: 0, alpha: 1 };
    art.rig.draw(ctx, m, a);
    front = Math.max(front, a.turnF ?? 0);
  }
  return front > 0.9;
}

// (Turning is measured only with --turns, and never counts: the player, 2026-12-13, asked whether a monster that
// still flips is unfinished: "Fuck the flips ignore that". So it is shown as information, kept here in case.)
export function mobMarker(def, turns = false) {
  if (!ARTS[def.art]) return { cant: `its art '${def.art}' is not in the game's monster art` };
  const home = ART_HOME?.(def.art);
  if (!home) return { cant: `no file found that draws its art '${def.art}'` };
  const facts = [{ ok: home.own, key: 'own', say: home.own ? `its own build (${home.where})` : `not its own build (drawn in ${home.where})` }];
  if (turns) {
    let turn;
    try {
      turn = turnsRound(def);
    } catch (e) {
      return { cant: `drawing it failed: ${e.message.slice(0, 80)}` };
    }
    facts.push({ ok: turn, key: 'turn', info: true, say: turn ? 'turns through a front view' : ARTS[def.art].rig ? 'flips when turning' : 'flips when turning (no live rig)' });
  }
  return { facts };
}

export function bossMarker(def, dungeon, held, turns = false) {
  const m = mobMarker(def, turns);
  if (m.cant) return m;
  const fight = dungeon ? held.dungeons.has(dungeon) : held.bosses.has(def.id);
  return { facts: [{ ok: fight, key: 'fight', say: fight ? 'fight held to the dodge check' : 'fight not held to the dodge check' }, ...m.facts] };
}

// The hit sound: when each monster's line in audio/materials.js was last set (git blame), against the newest date its
// own notes in data/mobs.js give (its remake). Set before the remake: left over from the monster it was.
export function hitSetOn(text = null) {
  let out = text;
  if (out === null) {
    try {
      out = execFileSync('git', ['blame', '--line-porcelain', 'src/audio/materials.js'], { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    } catch {
      return {};
    }
  }
  const set = {};
  let time = 0;
  for (const l of out.split(/\r?\n/)) {
    if (l.startsWith('committer-time ')) time = Number(l.slice(15)) * 1000;
    else if (l.startsWith('\t')) for (const m of l.matchAll(/(\w+): 'mat\w+'/g)) set[m[1]] = new Date(time).toISOString().slice(0, 10);
  }
  return set;
}
export function remadeOn(id, code = src('src/data/mobs.js')) {
  const lines = code.split(/\r?\n/);
  const at = lines.findIndex((l) => l.includes(`id: '${id}'`));
  if (at < 0) return null;
  let a = at;
  while (a > 0 && !/^\s*\}\),\s*$/.test(lines[a - 1]) && !/export const MOBS/.test(lines[a - 1])) a--;
  let b = at;
  while (b < lines.length - 1 && !/^\s*\}\),\s*$/.test(lines[b])) b++;
  // (only a note that names a remake or a new build: a replacement, made from scratch, a render folder; a retune of
  // its speed or size is not a remake)
  const dates = lines.slice(a, b + 1).filter((l) => /place|replac|from scratch|remade|remake|render\//i.test(l)).join('\n').match(/2026-\d\d-\d\d/g) ?? [];
  return dates.sort().pop() ?? null;
}
let HIT = null;
export function soundMarker(def) {
  HIT ??= hitSetOn();
  const mat = MATERIAL[def.id];
  const on = HIT[def.id];
  if (!on) return { cant: 'no date found for its hit-sound line (git blame of src/audio/materials.js)' };
  const remade = remadeOn(def.id);
  const word = mat.replace(/^mat/, '').toLowerCase();
  if (remade && remade > on) return { facts: [{ ok: false, say: `hit sound left over: '${word}' set ${on}, before it was remade or rebuilt ${remade}` }] };
  return { facts: [{ ok: true, say: `hit sound '${word}' set ${on}${remade ? `, after its build of ${remade}` : ''}` }] };
}

// ---- text ----

// Monsters the code's own notes say were replaced (and whose names no monster has now).
export function retiredNames(code = src('src/data/mobs.js')) {
  const now = new Set(Object.values(MOBS).map((d) => d.name));
  const out = new Set();
  for (const m of code.matchAll(/(?:replacing|replaced|in place of) (?:the |a |an )?([A-Z][\w'-]+(?: [A-Z][\w'-]+)*)|in the ([A-Z][\w'-]+(?: [A-Z][\w'-]+)*)'s place/g)) {
    const n = m[1] ?? m[2];
    if (!now.has(n)) out.add(n);
  }
  return [...out];
}
// Whether a text names a thing: its name, or its plural, any capitals.
const stem = (n) => n.replace(/^The /, '').split(',')[0].replace(/(y|ies|es|s)$/i, '').toLowerCase();
const names = (text, n) => (text ?? '').toLowerCase().includes(stem(n));

// Every player-facing string in the game data (top-level src/data/*.js exports), with where it sits.
async function dataStrings() {
  const out = [];
  const dir = path.join(ROOT, 'src/data');
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.js')).sort()) {
    const mod = await import(pathToFileURL(path.join(dir, f)).href);
    const seen = new Set();
    const walk = (v, at, depth) => {
      if (typeof v === 'string') {
        if (v.length > 3 && /\s/.test(v)) out.push({ at, text: v });
        return;
      }
      if (!v || typeof v !== 'object' || seen.has(v) || depth > 8) return;
      seen.add(v);
      for (const [k, x] of Object.entries(v)) walk(x, `${at}.${k}`, depth + 1);
    };
    for (const [k, v] of Object.entries(mod)) walk(v, `${f.replace('.js', '')}.${k}`, 0);
  }
  return out;
}

export function questMarker(q, retired) {
  const facts = [];
  const bad = [];
  if (q.giver && !NPCS[q.giver]) bad.push(`its giver '${q.giver}' is nobody`);
  for (const o of q.objectives ?? []) {
    if (o.mob && !MOBS[o.mob]) bad.push(`asks for a monster '${o.mob}' that doesn't exist`);
    if (o.item && !ITEMS[o.item]) bad.push(`asks for an item '${o.item}' that doesn't exist`);
    if (o.map && !MAPS[o.map]) bad.push(`sends you to a map '${o.map}' that doesn't exist`);
    if (o.npc && !NPCS[o.npc]) bad.push(`sends you to '${o.npc}', who is nobody`);
    if (o.type === 'kill' && MOBS[o.mob] && !names(q.text, MOBS[o.mob].name)) bad.push(`its text never names the ${MOBS[o.mob].name.replace(/^The /, '')} it asks you to defeat`);
    if (o.type === 'collect' && ITEMS[o.item] && !names(q.text, ITEMS[o.item].name)) bad.push(`its text never names the ${ITEMS[o.item].name} it asks for`);
  }
  for (const it of q.rewards?.items ?? []) if (!ITEMS[it.id]) bad.push(`rewards an item '${it.id}' that doesn't exist`);
  const words = JSON.stringify([q.name, q.text, q.done, q.lines]);
  for (const r of retired) if (words.includes(r)) bad.push(`names the ${r}, which was replaced`);
  facts.push(bad.length ? { ok: false, say: bad.join('; ') } : { ok: true, say: 'every name in it is real and current' });
  return { facts };
}

// ---- screens ----

const LOOK_FILES = new Set(['kit', 'night', 'ownerpage', 'talkskin', 'mochi-kit', 'manager']);

// A screen's name as a player would say it: the title its window shows; else the start of its file's first comment
// (cut before " as ", " is ", a colon...); else, for the files whose comment isn't a player's word, this table (names
// only, never a verdict).
const SCREEN_NAMES = {
  screens: 'Title screen and character select (their frames)', 'title-show': 'Title screen (the opening show)', 'title-peek': 'Title screen (the peekers)',
  'title-cast': 'Title screen (what everyone wears)', dressing: 'Character select', creator: 'Character creator', looks: 'Character creator (look picker)',
  files: 'Save files', 'garden-pick': 'Mochi Garden picker', grouping: 'Party pings', questfx: 'Quest pop-ups', 'race-cards': 'Race stage pictures',
  'mochi-closet': 'Mochi dressing room', 'island-invite': 'Island invite', layout: 'HUD layout editor', npc: 'Talk window', shop: 'Shop', storage: 'Storage',
  gacha: 'Capsule machine', cooking: 'Cooking', crafting: 'Crafting', polish: "Tora's forge", hud: 'HUD', closeup: 'Close-up cutscenes', cutscene: 'Story cutscenes',
  tooltips: 'Tooltips', touch: 'Phone controls', peek: 'See-through panels', admin: 'Game Master menu', adventurer: 'Talking to an adventurer', sweetheart: 'Talking to a Sweetheart',
};
function screenName(file, code) {
  if (SCREEN_NAMES[file]) return SCREEN_NAMES[file];
  const t = [...new Set([...code.matchAll(/(?:windowFrame\(ui, win, [^,]+, [^,]+, |ownerFrame\(ui, win, [^,]+, [^,]+, [^,]+, )'([^']+)'/g)].map((m) => m[1]))];
  if (t.length === 1) return t[0];
  const head = (code.split(/\r?\n/)[0] ?? '').replace(/^\/\/\s*/, '');
  const n = head.split(/ as | is | that | where | for |, |: |[(?]|\.\s|\.$/)[0].replace(/[,.:]$/, '').replace(/^(The|A|An) /, '').trim();
  return n ? n[0].toUpperCase() + n.slice(1) : file;
}

// An old paper panel: a kit box at least 16 px tall (a pill, bar or track is not a panel) filled with the old paper:
// its default fill, the old paper colours (kit COLORS.panel, .cell), or a light pastel or white of its own.
function oldPanel(line, framed = false) {
  const args = [];
  let depth = 0;
  let cur = '';
  for (const ch of line.slice(line.indexOf('(') + 1)) {
    if (ch === '(' || ch === '{' || ch === '[') depth++;
    if (ch === ')' || ch === '}' || ch === ']') {
      if (depth === 0) break;
      depth--;
    }
    if (ch === ',' && depth === 0) {
      args.push(cur.trim());
      cur = '';
    } else cur += ch;
  }
  args.push(cur.trim());
  const h = Number(args[4]);
  if (Number.isFinite(h) && h < 16) return false;
  const opts = args[5] ?? '';
  const fill = /fill: ([^,}]+)/.exec(opts)?.[1]?.trim();
  if (!/\bfill\b/.test(opts)) return true;
  if (!fill || fill === 'null') return false;
  if (/^COLORS\.(panel|cell)$/.test(fill)) return true;
  // (inside a night or someone else's frame a cream or white card can be one of the look's own paper tags: only the
  // old paper defaults count there)
  if (framed) return false;
  const hex = /^'#([0-9a-f]{6})'$/i.exec(fill)?.[1];
  if (hex) return [0, 2, 4].every((i) => parseInt(hex.slice(i, i + 2), 16) >= 0xd0);
  const rgba = /^'rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(fill);
  return Boolean(rgba && [1, 2, 3].every((i) => Number(rgba[i]) >= 0xd0));
}

export function screenMarker(file, code) {
  const night = (code.match(/page: 'night'/g) ?? []).length;
  const owner = (code.match(/\bownerFrame\(/g) ?? []).length;
  const pieces = /from '\.\/(night|talkskin|ownerpage)\.js'/.test(code);
  // (a window on the cream paper page whose screen paints its own night lining over the whole page right after, the
  // Bedtime Kit's vanity case: the paper never shows, so it counts as the night look)
  const lines = code.split(/\r?\n/);
  const covered = (i) => pieces && lines.slice(i + 1, i + 14).some((l) => /\(ctx, win\.x \+ [\d.]+, win\.y \+ [\d.]+, W - [\d.]+, H - [\d.]+/.test(l));
  let paperWin = 0;
  let lined = 0;
  lines.forEach((l, i) => {
    if (!/windowFrame\(ui/.test(l) || l.includes("page: 'night'")) return;
    if (covered(i)) lined++;
    else paperWin++;
  });
  // (an old paper panel: kit box with its default fill, or filled from the old paper colours; small pills, bars and
  // rings in a colour of their own are not panels)
  const oldBox = (code.match(/(?<![.\w])box\(ctx[^\n]*/g) ?? []).filter((l) => oldPanel(l, night + owner + lined > 0)).length;
  // (no frame and no night pieces, but the old candy-pastel colours, kit COLORS: drawn in the old look; ui/night.js:
  // "Every screen draws its pieces from here so the whole game matches")
  const pastel = !night && !owner && !paperWin && !pieces && /\bCOLORS\.\w/.test(code);
  const isNew = night + owner + lined > 0 || pieces;
  const isOld = paperWin + oldBox > 0 || pastel;
  const olds = [paperWin && `${paperWin} window${paperWin > 1 ? 's' : ''} on the old cream paper page`, oldBox && `${oldBox} old scrapbook panel${oldBox > 1 ? 's' : ''} (kit box)`, pastel && !oldBox && 'drawn in the old candy-pastel colours (kit COLORS), no night pieces'].filter(Boolean).join(', ');
  if (isNew && !isOld) return { facts: [{ ok: true, say: lined ? 'night look (its own night lining over the whole page)' : night + owner ? 'night look' : 'drawn with night pieces' }] };
  if (isOld && !isNew) return { facts: [{ ok: false, say: `old look: ${olds}` }] };
  if (isOld && isNew) return { facts: [{ ok: false, say: `still has old parts: ${olds}, beside night pieces` }] };
  return { cant: 'draws its own pieces: neither the night look nor the old paper' };
}

// ---- what the game loads: every import from src/main.js ----

export function loadedFiles() {
  const seen = new Set();
  const todo = [path.join(ROOT, 'src/main.js')];
  while (todo.length) {
    const f = todo.pop();
    if (seen.has(f) || !existsSync(f)) continue;
    seen.add(f);
    const code = readFileSync(f, 'utf8');
    for (const m of code.matchAll(/(?:^|[\s;}])(?:import|export)\s[^'"`;]*?from\s*['"]([^'"]+)['"]|import\(\s*['"]([^'"]+)['"]\s*\)|^\s*import\s+['"]([^'"]+)['"]/gm)) {
      const to = m[1] ?? m[2] ?? m[3];
      if (to.startsWith('.')) todo.push(path.resolve(path.dirname(f), to));
    }
    // (a worker or other script the game starts by its address: new URL('./x.js', import.meta.url))
    for (const m of code.matchAll(/new URL\(\s*['"](\.{1,2}\/[^'"]+\.js)['"]\s*,\s*import\.meta\.url/g)) todo.push(path.resolve(path.dirname(f), m[1]));
  }
  return seen;
}

const KEPT = { 'src/data/library': 'the art library, kept on purpose', 'src/render/rig2': 'kept on purpose' };

export function leftovers(loaded = loadedFiles()) {
  const files = [...loaded].map(rel);
  const out = { never: [], kept: [], loose: [] };
  const walk = (dir) => {
    const r = rel(dir);
    const anyLoaded = files.some((f) => f.startsWith(r + '/'));
    if (r !== 'src' && !anyLoaded) {
      const hasCode = (d) => readdirSync(d).some((n) => n.endsWith('.js') || (statSync(path.join(d, n)).isDirectory() && hasCode(path.join(d, n))));
      if (KEPT[r]) out.kept.push({ folder: r, why: KEPT[r] });
      else if (hasCode(dir)) out.never.push({ folder: r, files: readdirSync(dir).length });
      return;
    }
    for (const n of readdirSync(dir).sort()) {
      const p = path.join(dir, n);
      if (statSync(p).isDirectory()) walk(p);
      else if (n.endsWith('.js') && !loaded.has(p)) out.loose.push(rel(p));
    }
  };
  walk(path.join(ROOT, 'src'));
  return out;
}

// ---- the areas, in game order ----

// Every `mob: '<id>'` anywhere in a map's data (spawns, a nest, a lounge).
function mobsIn(obj, out = new Set(), seen = new Set()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return out;
  seen.add(obj);
  if (typeof obj.mob === 'string' && MOBS[obj.mob]) out.add(obj.mob);
  for (const v of Array.isArray(obj) ? obj : Object.values(obj)) mobsIn(v, out, seen);
  return out;
}

export function areas() {
  const list = [];
  const areaOf = {};
  const add = (a) => {
    list.push(a);
    for (const id of a.maps) areaOf[id] = a;
    return a;
  };
  for (const d of Object.values(DUNGEONS)) add({ name: d.name, kind: 'dungeon', dungeon: d.id, maps: [d.gate, ...d.rooms].filter((id) => MAPS[id]), level: d.minLevel });
  for (const id of Object.keys(SPOT)) if (MAPS[id] && !areaOf[id]) add({ name: MAPS[id].name, kind: 'place', maps: [id], isle: ISLE.indexOf(id) });
  // Maps reached from a place (through doors, both ways), and the queens' arenas.
  for (const [arena, t] of Object.entries(TRIALS)) if (MAPS[arena] && !areaOf[arena] && areaOf[t.field]) {
    areaOf[t.field].maps.push(arena);
    areaOf[arena] = areaOf[t.field];
  }
  const links = (id) => [...(MAPS[id].portals ?? []).map((p) => p.to), ...Object.values(MAPS).filter((m) => (m.portals ?? []).some((p) => p.to === id)).map((m) => m.id)].filter((t) => MAPS[t]);
  for (let grew = true; grew; ) {
    grew = false;
    for (const id of Object.keys(MAPS)) {
      if (areaOf[id]) continue;
      const home = links(id).map((t) => areaOf[t]).find(Boolean);
      if (home) {
        home.maps.push(id);
        areaOf[id] = home;
        grew = true;
      }
    }
  }
  const lost = Object.keys(MAPS).filter((id) => !areaOf[id]);
  if (lost.length) add({ name: 'Reached only by story or boat', kind: 'other', maps: lost, level: 99 });
  // Monsters: the first area that places them.
  const placed = {};
  for (const a of list) a.found = new Set(a.maps.flatMap((id) => [...mobsIn(MAPS[id])]));
  for (const [arena, t] of Object.entries(TRIALS)) if (areaOf[arena] && MOBS[t.boss]) areaOf[arena].found.add(t.boss);
  for (const a of list) if (a.dungeon && existsSync(path.join(ROOT, `src/world/${a.dungeon}.js`))) {
    const code = src(`src/world/${a.dungeon}.js`);
    for (const id of Object.keys(MOBS)) if (new RegExp(`['"]${id}['"]`).test(code)) a.found.add(id);
  }
  // Levels: a place by the lowest of the ordinary monsters on its own world map (not a boss, not a queen in an arena
  // off it); one without, by its neighbours'.
  for (const a of list) if (a.level === undefined) {
    const lv = [...mobsIn(MAPS[a.maps[0]])].filter((id) => !MOBS[id].boss).map((id) => MOBS[id].level);
    if (lv.length) a.level = Math.min(...lv);
  }
  const near = (a) => [...new Set(a.maps.flatMap(links).map((t) => areaOf[t]).filter((b) => b && b !== a))];
  for (const a of list) a.own = a.level !== undefined && a.kind === 'place';
  for (let grew = true; grew; ) {
    grew = false;
    for (const a of list) if (a.level === undefined) {
      const n = near(a).filter((b) => b.level !== undefined);
      if (n.length) {
        a.level = Math.min(...n.map((b) => b.level));
        grew = true;
      }
    }
  }
  for (const a of list) a.level ??= 98;
  // The walk: from where you wash up, always on to the reachable place of the lowest level (one with monsters of its
  // own before one without, a place before a dungeon); places no door leads to come last, by level.
  const key = (p, q) => p.level - q.level || q.own - p.own || (p.kind === 'dungeon') - (q.kind === 'dungeon') || p.name.localeCompare(q.name);
  const order = [];
  const seen = new Set();
  let reach = list.filter((a) => a.maps.includes(ISLE[0]));
  while (reach.length) {
    const a = reach.sort(key)[0];
    order.push(a);
    seen.add(a);
    reach = [...new Set([...reach, ...near(a)])].filter((b) => !seen.has(b));
  }
  order.push(...list.filter((a) => !seen.has(a)).sort(key));
  list.splice(0, list.length, ...order);
  for (const a of list) {
    a.mobs = [...a.found].filter((id) => !placed[id]);
    for (const id of a.mobs) placed[id] = a;
  }
  // (met again later: said in the first area's full listing, so a check by hand finds it)
  for (const a of list) for (const id of a.found) if (placed[id] !== a) (placed[id].also ??= {})[id] = [...(placed[id].also?.[id] ?? []), a.name];
  const never = Object.keys(MOBS).filter((id) => !placed[id]);
  if (never.length) list.push({ name: 'Never met (in the monster data, but nothing places them)', kind: 'other', maps: [], mobs: never, found: new Set(never), level: 100 });
  // Quests: with the map their giver stands on.
  const npcMap = {};
  for (const m of Object.values(MAPS)) for (const n of m.npcs ?? []) npcMap[typeof n === 'string' ? n : n.id] ??= m.id;
  for (const a of list) a.quests = [];
  const lone = [];
  for (const q of Object.values(QUESTS)) {
    const a = areaOf[npcMap[q.giver]];
    (a ? a.quests : lone).push(q.id);
  }
  if (lone.length) list.push({ name: 'Quests whose giver stands on no map', kind: 'other', maps: [], mobs: [], found: new Set(), quests: lone, level: 101 });
  return list;
}

// ---- the board ----

export const KINDS = ['maps', 'monsters', 'bosses', 'sounds', 'text', 'screens'];
const NO_ANSWER = 'the marker gave no answer';

// readers: swapped out by the test, to see that a kind reading nothing fails.
export async function board({ readers = {}, now = new Date(), turns = false } = {}) {
  await artHomes();
  const held = readers.held ?? dodgeHeld();
  const mapM = readers.map ?? mapMarker;
  const mobM = readers.mob ?? mobMarker;
  const bossM = readers.boss ?? bossMarker;
  const soundM = readers.sound ?? soundMarker;
  const questM = readers.quest ?? questMarker;
  const screenM = readers.screen ?? screenMarker;
  const retired = readers.retired ?? retiredNames();
  // (a marker that gives no answer is a failed reading, never a quiet "old" or "new")
  const sure = (r) => (r && (r.cant || (Array.isArray(r.facts) && r.facts.length)) ? r : { cant: NO_ANSWER });
  const item = (base, r) => {
    r = sure(r);
    // (a fact marked `info`, the turn, is shown but never counts)
    const done = !r.cant && r.facts.every((f) => f.ok === true || f.info);
    return { ...base, done, ...(r.cant ? { cant: r.cant } : { facts: r.facts, why: r.facts.map((f) => f.say).join('; ') }), ...(r.how ? { how: r.how } : {}) };
  };
  const cant = [];
  const failed = [];
  if (!held.dungeons.size) failed.push('the dodge check\'s CURRENT dungeons read nothing (tests/human-dodge.test.js)');
  if (!held.bosses.size) failed.push('the dodge check\'s FIELD bosses read nothing (tests/human-dodge.test.js)');
  if (!retired.length) failed.push('no replaced monster names read from src/data/mobs.js');
  const twinCount = {};
  for (const d of Object.values(MOBS)) twinCount[d.name] = (twinCount[d.name] ?? 0) + 1;
  const mobName = (d) => (twinCount[d.name] > 1 ? `${d.name} [${d.id}]` : d.name);
  const note = (kind, area, it) => it.cant && cant.push({ kind, area, name: it.name, why: it.cant });

  // Screens: every ui file the game loads, the title and creator ones (reached from ui/screens.js) first.
  const loaded = loadedFiles();
  const uiDir = path.join(ROOT, 'src/ui');
  const titleSet = new Set();
  for (const todo = [path.join(uiDir, 'screens.js')]; todo.length; ) {
    const f = todo.pop();
    if (titleSet.has(f) || !existsSync(f)) continue;
    titleSet.add(f);
    for (const m of readFileSync(f, 'utf8').matchAll(/from '\.\/([a-z0-9-]+\.js)'/g)) if (!['kit.js', 'night.js', 'talkskin.js'].includes(m[1])) todo.push(path.join(uiDir, m[1]));
  }
  const screenRows = { title: [], rest: [] };
  for (const f of readdirSync(uiDir).filter((n) => n.endsWith('.js')).sort()) {
    const id = f.replace('.js', '');
    const p = path.join(uiDir, f);
    if (LOOK_FILES.has(id) || !loaded.has(p)) continue;
    const code = readFileSync(p, 'utf8');
    screenRows[titleSet.has(p) ? 'title' : 'rest'].push(item({ id: `ui/${f}`, name: screenName(id, code) }, screenM(id, code)));
  }

  const out = [];
  const empty = () => ({ maps: [], monsters: [], bosses: [], sounds: [], text: [], screens: [] });
  out.push({ area: 'Title screen and character creator', kind: 'screens', level: 0, ...empty(), screens: screenRows.title });
  for (const a of areas()) {
    const row = { area: a.name, kind: a.kind, level: a.level, ownLevel: a.own, ...empty() };
    row.alsoHere = [...(a.found ?? [])].filter((id) => !a.mobs.includes(id)).map((id) => MOBS[id].name);
    for (const id of a.maps) row.maps.push(item({ id, name: MAPS[id].name }, mapM(MAPS[id], held)));
    for (const id of a.mobs) {
      const def = MOBS[id];
      const it = item({ id, name: mobName(def), level: def.level }, def.boss ? bossM(def, a.dungeon, held, turns) : mobM(def, turns));
      if (a.also?.[id]) it.alsoIn = a.also[id];
      (def.boss ? row.bosses : row.monsters).push(it);
      if (MATERIAL[id]) row.sounds.push(item({ id, name: mobName(def) }, soundM(def)));
      for (const d of def.drops ?? []) if (d.id && !ITEMS[d.id]) row.text.push(item({ id: `drop:${id}:${d.id}`, name: `${def.name}'s drop` }, { facts: [{ ok: false, say: `drops an item '${d.id}' that doesn't exist` }] }));
    }
    for (const q of a.quests) row.text.push(item({ id: `quest:${q}`, name: `quest "${QUESTS[q].name}"` }, questM(QUESTS[q], retired)));
    out.push(row);
  }
  // Retired names in any other player-facing string of the game data (quests are judged above).
  const strays = [];
  for (const s of await dataStrings()) {
    if (/^quests\.|^story\.STORY_QUESTS/.test(s.at)) continue;
    for (const r of retired) if (s.text.includes(r)) strays.push(item({ id: `string:${s.at}`, name: s.at }, { facts: [{ ok: false, say: `names the ${r}, which was replaced: "${s.text.slice(0, 70)}"` }] }));
  }
  if (strays.length) out.push({ area: 'Text not tied to one area', kind: 'other', level: 102, ...empty(), text: strays });
  out.push({ area: 'Screens', kind: 'screens', level: 103, ...empty(), screens: screenRows.rest });
  for (const r of out) for (const k of KINDS) for (const it of r[k]) note(k.replace(/s$/, ''), r.area, it);

  const totals = {};
  for (const k of KINDS) {
    const all = out.flatMap((r) => r[k]);
    totals[k] = { done: all.filter((i) => i.done).length, total: all.length, cant: all.filter((i) => i.cant).length };
    // A kind that reads nothing, or reads every one as "can't tell", is a failed reading: never counted as done.
    // (and one whose marker gave no answer at all for even one thing is a broken reading)
    if (!all.length || all.every((i) => i.cant) || all.some((i) => i.cant === NO_ANSWER)) {
      failed.push(`${k}: the marker read nothing${all.some((i) => i.cant === NO_ANSWER) ? ` (no answer for ${all.filter((i) => i.cant === NO_ANSWER).length})` : ''}`);
      totals[k].done = 0;
    }
  }
  // The splits: what is measured, said apart.
  const fact = (i, key) => i.facts?.find((f) => f.key === key)?.ok;
  const mobs = out.flatMap((r) => r.monsters).filter((i) => !i.cant);
  const bosses = out.flatMap((r) => r.bosses).filter((i) => !i.cant);
  const maps = out.flatMap((r) => r.maps).filter((i) => !i.cant);
  const splits = {
    maps: { 'new, painted with a layout': maps.filter((i) => i.done && i.how === 'new').length, 'remade the earlier way': maps.filter((i) => i.how === 'earlier').length, 'new dungeon rooms': maps.filter((i) => i.done && !i.how).length, 'not remade': maps.filter((i) => !i.done).length },
    monsters: { 'their own build': mobs.filter((i) => fact(i, 'own')).length, 'not their own build': mobs.filter((i) => !fact(i, 'own')).length, ...(turns ? { 'flip when turning, not counted': mobs.filter((i) => fact(i, 'turn') === false).length } : {}) },
    bosses: { 'fight not held to the dodge check': bosses.filter((i) => !fact(i, 'fight')).length, 'not their own build': bosses.filter((i) => !fact(i, 'own')).length, 'both fine': bosses.filter((i) => i.done).length, ...(turns ? { 'flip when turning, not counted': bosses.filter((i) => fact(i, 'turn') === false).length } : {}) },
  };
  const left = leftovers(loaded);
  const done = KINDS.reduce((s, k) => s + totals[k].done, 0);
  const total = KINDS.reduce((s, k) => s + totals[k].total, 0);
  const next = out.find((r) => r.kind !== 'other' && r.area !== 'Screens' && KINDS.some((k) => r[k].some((i) => !i.done)));
  return { made: now.toISOString(), totals, splits, overall: { done, total }, next: next?.area ?? null, failed, areas: out, leftovers: left, retired, cant };
}

const pct = (d, t) => (t ? Math.round((100 * d) / t) : 0);
const ONE = { maps: 'map', monsters: 'monster', bosses: 'boss', sounds: 'sound', text: 'text', screens: 'screen' };
const WORD = { maps: 'done', monsters: 'fine', bosses: 'fine', sounds: 'hit sounds made for it', text: 'clean', screens: 'in the night look' };

// One kind's summary line for an area: how many are done, then each problem with the names it fits.
function summary(k, items) {
  const groups = new Map();
  for (const i of items) {
    if (i.cant) groups.set("can't tell", [...(groups.get("can't tell") ?? []), i.name]);
    else for (const f of i.facts) if (!f.ok) {
      const label = k === 'text' || k === 'screens' ? null : f.say.replace(/ \(.*$/, '') + (f.info ? ', not counted' : '');
      if (label) groups.set(label, [...(groups.get(label) ?? []), i.name]);
    }
    if (i.how === 'earlier') groups.set('remade the earlier way', [...(groups.get('remade the earlier way') ?? []), i.name]);
  }
  if (k === 'text' || k === 'screens') {
    const bad = items.filter((i) => !i.done && !i.cant);
    if (bad.length) groups.set(k === 'text' ? 'to fix' : 'old', bad.map((i) => (k === 'text' ? `${i.name}: ${i.why}` : i.name)));
  }
  const ok = items.filter((i) => i.done).length;
  return `${ok} of ${items.length} ${WORD[k]}${[...groups].map(([g, n]) => `; ${g}: ${n.join(k === 'text' ? ' | ' : ', ')}`).join('')}`;
}

export function text(b, { area } = {}) {
  const L = [];
  L.push(`Tengu finish board, ${b.made.slice(0, 16).replace('T', ' ')} (node tools/studio/finish.mjs; how each kind is judged: its header)`);
  for (const f of b.failed) L.push(`READING FAILED: ${f}`);
  L.push(`Overall: ${b.overall.done} of ${b.overall.total} finished (${pct(b.overall.done, b.overall.total)}%)`);
  for (const k of KINDS) {
    const t = b.totals[k];
    const sp = b.splits[k] ? `  (${Object.entries(b.splits[k]).map(([n, v]) => `${n} ${v}`).join(', ')})` : '';
    L.push(`  ${k.padEnd(9)} ${String(t.done).padStart(3)} of ${String(t.total).padEnd(4)} ${WORD[k]}${t.cant ? `, ${t.cant} can't tell` : ''}${sp}`);
  }
  L.push(`  leftovers ${b.leftovers.never.length} folder(s) under src/ the game never loads`);
  L.push(`Next to finish: ${b.next ?? 'nothing, the board is empty'}`);
  const want = area?.toLowerCase();
  const pick = want ? b.areas.filter((r) => r.area.toLowerCase().includes(want)) : b.areas;
  if (want && !pick.length && want !== 'leftovers') L.push(`\nNo area matches "${area}". Areas: ${b.areas.map((r) => r.area).join('; ')}; leftovers`);
  for (const r of pick) {
    const left = KINDS.reduce((s, k) => s + r[k].filter((i) => !i.done).length, 0);
    const all = KINDS.reduce((s, k) => s + r[k].length, 0);
    const lv = r.kind === 'dungeon' ? `, dungeon, Lv ${r.level}` : r.ownLevel ? `, Lv ${r.level}` : '';
    L.push('');
    L.push(`${r.area}${lv}: ${left ? `${all - left} of ${all} done` : 'FINISHED'}`);
    for (const k of KINDS) {
      const items = r[k];
      if (!items.length) continue;
      if (want) {
        for (const i of items) L.push(`  ${ONE[k].padEnd(8)} ${i.done ? 'ok  ' : i.cant ? '??  ' : 'LEFT'} ${i.name}${i.level ? ` (Lv ${i.level})` : ''}: ${i.why ?? `can't tell: ${i.cant}`}${i.alsoIn ? ` (met again in ${i.alsoIn.join(', ')})` : ''}`);
      } else L.push(`  ${k.padEnd(9)} ${summary(k, items)}`);
    }
    if (want && r.alsoHere?.length) L.push(`  also met here, counted in an earlier area: ${r.alsoHere.join(', ')}`);
  }
  if (!want || want === 'leftovers') {
    L.push('');
    L.push(`Leftovers: folders under src/ with no file the game loads (walked from src/main.js)`);
    for (const f of b.leftovers.never) L.push(`  ${f.folder} (${f.files} file${f.files > 1 ? 's' : ''})`);
    if (!b.leftovers.never.length) L.push('  none');
    for (const f of b.leftovers.kept) L.push(`  kept: ${f.folder}, ${f.why}`);
    L.push(`  (and ${b.leftovers.loose.length} single file(s) in loaded folders that nothing loads${want ? `: ${b.leftovers.loose.join(', ')}` : '; --area leftovers lists them'})`);
  }
  if (!want) {
    L.push('');
    L.push(`Can't tell (${b.cant.length}): the code gives no honest way to decide these`);
    for (const c of b.cant) L.push(`  ${c.kind} ${c.name} (${c.area}): ${c.why}`);
    L.push(`  text: whether an item's name fits every monster that drops it (Tamamo drops Cub Fluff) is a matter of meaning, not in the code`);
    L.push(`  sounds: no monster has recorded sounds of its own; the game only picks each a voice family (src/audio/voices.js), so whether a monster sounds like itself can't be read from the code (left out of the totals; only the hit sounds are counted)`);
  }
  return L.join('\n');
}

if (process.argv[1] && pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url) {
  const args = process.argv.slice(2);
  const ai = args.indexOf('--area');
  const area = ai >= 0 ? args.slice(ai + 1).filter((w) => !w.startsWith('--')).join(' ') : null;
  const t0 = Date.now();
  const b = await board({ turns: args.includes('--turns') });
  b.took = Math.round((Date.now() - t0) / 1000);
  const dir = path.join(OUT, 'studio', 'finish');
  mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'board.json'), JSON.stringify(b, null, 1));
  writeFileSync(path.join(dir, 'board.txt'), text(b) + '\n');
  if (args.includes('--json')) console.log(JSON.stringify(area ? { ...b, areas: b.areas.filter((r) => r.area.toLowerCase().includes(area.toLowerCase())) } : b, null, 1));
  else console.log(text(b, { area }) + `\n\nTook ${b.took} s. Written to ${path.join(dir, 'board.txt')}`);
  process.exit(b.failed.length ? 1 : 0);
}
