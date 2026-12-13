// Saving and loading in localStorage. There are three save files (FILES), and each is a world of
// its own with up to PER_FILE characters (the player's call, 2026-11-05). A world keeps what its
// characters share: the home island (each keeps their own way back from it), the Monster Book, the
// wardrobe of every cash look any of them has owned, and the storage chest. Everything else (level,
// job, gear, gold, the story) is each character's own. Buffs and timers aren't saved.
//
// Save safety (the engine check, 2026-12-13: one copy only, a failed save never told, no version, no way to move a
// save): every save keeps the last good one beside it (`-backup`), and a save that won't read is loaded from that;
// how the last save went is in `saveHealth`, for the warning the player sees; every save carries its version
// (SAVE_VERSION); a whole save file can be written out as text and read back in (exportWorld, importWorld).

import { settleStall } from '../world/stall.js';
import { wakeAtInn } from '../world/inn.js';
import { settleHome } from '../world/home.js';
import { setNextUid, makeEquip, tidyGear } from './items.js';
import { createInventory } from './inventory.js';
import { ITEMS, RENAMED_ITEMS, plainWeaponId } from '../data/items.js';
import { STARTING_CASH } from '../data/cash.js';
import { JOBS, RETIRED_JOBS } from '../data/jobs.js';
import { SKILLS } from '../data/skills.js';
import { settleSkills, ECON, createCharacter } from './character.js';
import { MAX_LEVEL } from './exp.js';

export const FILES = 3;
export const PER_FILE = 4;
export const charKey = (file, slot) => `twzt-w${file}-c${slot}`;
const worldKey = (file) => `twzt-w${file}`;
// Before save files: eight loose character slots.
const OLD_SLOTS = 8;
export const oldKey = (slot = 0) => (slot ? `twzt-save-v1-${slot}` : 'twzt-save-v1');
const MIGRATED = 'twzt-files-v1';
// The last good save of each key, kept beside it.
export const backupKey = (k) => `${k}-backup`;

// The save's version, written into every hero's save and every world's. A save with none is from before (version 0)
// and loads exactly as it always has: its missing parts are filled in by the update steps in loadGame, as before.
// A later change to the save's shape goes up one, with its own update step there.
// Room kept for the online and taxi work (the engine check's notes): the world will carry `net` (the player's
// permanent friend code and its secret key, the friends list with each friend's remembered key, the door setting,
// open to friends unless changed), and a hero `towns` (the towns reached, for the taxi). Saving keeps every field it
// finds, and export carries them all, the secret key with them (so the export screen tells the player to keep the
// file to themselves).
export const SAVE_VERSION = 1;

// How saving is going, for the warning the player sees: `ok` false from a failed save until the next one that
// works, `fails` in a row, `failedAt` (real ms) and `why` (the browser's reason: storage full, or none at all);
// `restored`, the saves loaded from their backup because the save itself wouldn't read.
export const saveHealth = { ok: true, fails: 0, failedAt: 0, why: null, restored: [] };
let lastError = null;

const read = (k) => {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (err) {
    lastError = err?.name || 'Error';
    return false;
  }
};
// A save as written: `v` with its version, under `k`; what was there before, if it read as a save, kept as its
// backup. (The new save goes first: a backup that won't fit leaves the older backup where it was.)
const writeKept = (k, v) => {
  let before = null;
  try {
    before = localStorage.getItem(k);
  } catch {
    before = null;
  }
  if (!write(k, { ...v, saveVersion: SAVE_VERSION })) return false;
  if (before && isSave(before)) {
    try {
      localStorage.setItem(backupKey(k), before);
    } catch {
      // (no room for it: the older backup stays)
    }
  }
  return true;
};
const isSave = (raw) => {
  try {
    const v = JSON.parse(raw);
    return Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  } catch {
    return false;
  }
};
// A save read back: the save itself, or, if it's there but won't read, its backup (noted in saveHealth.restored).
// A save that was deleted stays deleted: its backup goes with it.
const readKept = (k) => {
  const v = read(k);
  if (v && typeof v === 'object') return v;
  let raw = null;
  try {
    raw = localStorage.getItem(k);
  } catch {
    raw = null;
  }
  if (raw == null) return null;
  const b = read(backupKey(k));
  if (!b || typeof b !== 'object') return null;
  noteRestored(k);
  // (The damaged one is kept aside, as loadGame keeps a hero that won't load.)
  try {
    localStorage.setItem(`${k}-broken`, raw);
  } catch { /* storage full */ }
  return b;
};
const noteRestored = (k) => {
  if (!saveHealth.restored.some((r) => r.key === k)) saveHealth.restored.push({ key: k, at: Date.now() });
};
// (The version is the save's, not the hero's or the world's: it's left off them once read.)
const unversioned = (v) => {
  if (v) delete v.saveVersion;
  return v;
};
function noteSave(ok) {
  if (ok) {
    saveHealth.ok = true;
    saveHealth.fails = 0;
    saveHealth.why = null;
  } else {
    saveHealth.ok = false;
    saveHealth.fails++;
    saveHealth.failedAt = Date.now();
    saveHealth.why = lastError ?? 'unknown';
  }
  return ok;
}
const remove = (k) => {
  try {
    localStorage.removeItem(k);
  } catch {
    // Storage may be unavailable (private mode); nothing to remove.
  }
};

// The worlds in play, so every character loaded from one file shares the very same island, book
// and chest (kept per storage, so a fresh storage starts fresh).
let openFor = null;
let open = new Map();
function opened() {
  const store = globalThis.localStorage ?? null;
  if (openFor !== store) {
    openFor = store;
    open = new Map();
  }
  return open;
}

export function newWorld(name) {
  return { name, createdAt: Date.now(), lastPlayed: 0, playSeconds: 0, home: null, book: {}, wardrobe: [], storage: createInventory() };
}

// The world in save file `file` (null when the file is empty).
export function loadWorld(file) {
  migrateOldSaves();
  const worlds = opened();
  if (worlds.has(file)) return worlds.get(file);
  const w = unversioned(readKept(worldKey(file)));
  if (!w) return null;
  w.book ??= {};
  w.wardrobe ??= [];
  w.storage ??= createInventory();
  for (const tab of Object.keys(createInventory())) w.storage[tab] ??= [];
  // (Nothing removed from the game stays in the chest or the wardrobe.)
  for (const tab of Object.keys(w.storage)) w.storage[tab] = w.storage[tab].filter((e) => e && ITEMS[e.id]);
  // (Gear in the chest from before the rules remake is brought up to date like a hero's own.)
  for (const tab of Object.keys(w.storage)) w.storage[tab].forEach(tidyGear);
  w.wardrobe = w.wardrobe.filter((id) => ITEMS[id]);
  w.playSeconds ??= 0;
  worlds.set(file, w);
  return w;
}

export function createWorldFile(file, name) {
  const w = newWorld(name);
  opened().set(file, w);
  saveWorld(file);
  return w;
}

// Writes the world (its island without anyone's way back: that's each character's own).
export function saveWorld(file) {
  const w = opened().get(file);
  if (!w) return false;
  return writeKept(worldKey(file), { ...w, home: w.home ? { ...w.home, back: null } : null });
}

export function deleteWorld(file) {
  for (let s = 0; s < PER_FILE; s++) deleteSave(s, file);
  remove(worldKey(file));
  remove(backupKey(worldKey(file)));
  opened().delete(file);
}

// Copies a whole save file (its world and characters) into an empty one.
export function copyWorld(from, to) {
  if (!loadWorld(from) || read(worldKey(to))) return false;
  saveWorld(from);
  const w = read(worldKey(from));
  w.name = `${w.name} (copy)`;
  write(worldKey(to), w);
  for (let s = 0; s < PER_FILE; s++) {
    const c = read(charKey(from, s));
    if (c) write(charKey(to, s), { ...c, file: to });
  }
  opened().delete(to);
  return true;
}

// A whole save file (its world and its heroes, by slot) as text, to keep or move to another computer. Everything
// saved goes with it, the friend code's secret key too once there is one: the file is the player's to keep to
// themselves. (The world in play is saved first, as copyWorld does, so the file is as of now.)
export function exportWorld(file) {
  if (!loadWorld(file)) return null;
  saveWorld(file);
  const heroes = Array.from({ length: PER_FILE }, (_, s) => readKept(charKey(file, s)));
  return JSON.stringify({ tengu: 'save', version: SAVE_VERSION, exportedAt: Date.now(), world: readKept(worldKey(file)), heroes });
}

// Reads a file written by exportWorld into the empty save file `to`. It's refused, with nothing written, if the text
// isn't one, is from a newer game than this one, the file isn't empty, or a hero in it won't load. { ok, why }.
export const IMPORT_MAX = 8 * 1024 * 1024;
export function importWorld(text, to) {
  if (typeof text !== 'string' || text.length > IMPORT_MAX) return { ok: false, why: 'not a save' };
  let got;
  try {
    got = JSON.parse(text);
  } catch {
    return { ok: false, why: 'not a save' };
  }
  const plain = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
  if (!plain(got) || got.tengu !== 'save' || !plain(got.world) || !Array.isArray(got.heroes) || got.heroes.length > PER_FILE) return { ok: false, why: 'not a save' };
  if (!Number.isInteger(got.version) || got.version < 0) return { ok: false, why: 'not a save' };
  if (got.version > SAVE_VERSION) return { ok: false, why: 'newer' };
  if (got.heroes.some((c) => c != null && !plain(c))) return { ok: false, why: 'not a save' };
  if (loadWorld(to) || Array.from({ length: PER_FILE }, (_, s) => hasSave(s, to)).some(Boolean)) return { ok: false, why: 'not empty' };
  const keys = [worldKey(to), ...Array.from({ length: PER_FILE }, (_, s) => charKey(to, s))];
  // (No leftover backup or broken copy in the empty file may stand in for what's read in.)
  const clear = () => {
    for (const k of keys) [k, backupKey(k), `${k}-broken`].forEach(remove);
    opened().delete(to);
  };
  clear();
  let ok = write(worldKey(to), got.world);
  got.heroes.forEach((c, s) => {
    if (c && ok) ok = write(charKey(to, s), { ...c, slot: s, file: to });
  });
  if (!ok) {
    clear();
    return { ok: false, why: 'storage' };
  }
  // Every hero in it must load, as it will when picked.
  try {
    ok = Boolean(loadWorld(to)) && got.heroes.every((c, s) => !c || loadGame(s, to));
  } catch {
    ok = false;
  }
  if (!ok) {
    clear();
    return { ok: false, why: 'damaged' };
  }
  opened().delete(to);
  return { ok: true, why: null };
}

// Time played in a world, kept as it's played.
export function addPlayTime(file, secs) {
  const w = opened().get(file);
  if (w) w.playSeconds += secs;
}

// Every character in a file, by slot (null where a slot is free). (Loading them doesn't change
// whose way back from the island is current: the hero being played keeps theirs.)
export function worldChars(file) {
  const home = loadWorld(file)?.home;
  const back = home?.back;
  const list = Array.from({ length: PER_FILE }, (_, s) => (hasSave(s, file) ? loadGame(s, file) : null));
  if (home) home.back = back ?? null;
  return list;
}

// The cash looks a character has (in the Cash tab or worn), for the world's wardrobe.
const looksOf = (char) => [...(char.inventory?.cash ?? []), ...Object.values(char.outfit ?? {})].filter(Boolean).map((e) => e.id);
const addLooks = (w, ids) => {
  for (const id of ids) if (!w.wardrobe.includes(id)) w.wardrobe.push(id);
};
// Two books in one: each monster's count is the higher of the two.
const mergeBook = (into, from) => {
  for (const [id, n] of Object.entries(from ?? {})) into[id] = Math.max(into[id] ?? 0, n);
  return into;
};

export function saveGame(char) {
  const file = char.file ?? 0;
  const w = loadWorld(file) ?? createWorldFile(file, `World ${file + 1}`);
  // What's shared lives in the world; the character keeps only their own way back from the island.
  if (char.home) w.home = char.home;
  // (So is the Mochi Garden, and its Mochi.)
  if (char.garden) w.garden = char.garden;
  if (char.book && char.book !== w.book) w.book = mergeBook(w.book, char.book);
  char.book = w.book;
  addLooks(w, looksOf(char));
  w.lastPlayed = Date.now();
  const data = { ...char, buffs: {}, savedAt: Date.now(), home: undefined, garden: undefined, book: undefined, homeBack: char.home?.back ?? null, gardenBack: char.garden?.back ?? null, file };
  lastError = null;
  return noteSave(writeKept(charKey(file, char.slot ?? 0), data) && saveWorld(file));
}

export function loadGame(slot = 0, file = 0) {
  const got = loadFrom(slot, file, () => unversioned(readKept(charKey(file, slot))));
  if (got !== false) return got;
  // (It wouldn't load: a copy is kept beside it, so making a new hero in this slot never throws the old one away,
  // and the last good save, its backup, is loaded instead if there is one.)
  try {
    const raw = localStorage.getItem(charKey(file, slot));
    if (raw) localStorage.setItem(`${charKey(file, slot)}-broken`, raw);
  } catch { /* storage full */ }
  const back = loadFrom(slot, file, () => unversioned(read(backupKey(charKey(file, slot)))));
  if (back) noteRestored(charKey(file, slot));
  return back || null;
}
// A hero loaded from `get` (null if there's none; false if it wouldn't load).
function loadFrom(slot, file, get) {
  try {
    loadWorld(file);
    const char = get();
    if (!char) return null;
    repairSave(char);
    char.slot = slot;
    char.file = file;
    // Your stall kept selling while you were away (world/stall.js).
    settleStall(char, Date.now());
    // The world's shared parts: its island (with this character's own way back), its book.
    const w = loadWorld(file) ?? createWorldFile(file, `World ${file + 1}`);
    if (char.home && !w.home) w.home = { ...char.home, back: null };
    if (w.home) {
      w.home.back = char.homeBack ?? char.home?.back ?? null;
      char.home = w.home;
      // (An island from before the tall rework: its outdoor furniture back in this hero's bag.)
      const back = settleHome(char);
      if (back) char.homeNews = `Shelly rebuilt the island! The ${back} piece${back > 1 ? 's' : ''} of furniture you had outside ${back > 1 ? 'are' : 'is'} back in your bag to place again.`;
    }
    // A night at the Gilded Kettle (or in your own hut) turns into rest (world/inn.js).
    wakeAtInn(char);
    if (char.garden && !w.garden) w.garden = { ...char.garden, back: null };
    if (w.garden) {
      w.garden.back = char.gardenBack ?? char.garden?.back ?? null;
      char.garden = w.garden;
    }
    if (char.book && char.book !== w.book) mergeBook(w.book, char.book);
    char.book = w.book;
    // Saves from before outfits get the starting Cash and empty outfit slots.
    char.outfit ??= {};
    char.cash ??= STARTING_CASH;
    char.inventory.cash ??= [];
    // Saves from before life skills (core/life.js) start every skill at level 1.
    char.life ??= {};
    // (A character from before the level cap came down to 50 is at the cap.)
    char.level = Math.min(char.level, MAX_LEVEL);
    // Saves from before gold was rebalanced (everything now pays and costs about a quarter of
    // what it did) keep a quarter of their gold, so an old character isn't suddenly rich.
    if ((char.econ ?? 1) < ECON) {
      char.gold = Math.round((char.gold ?? 0) * 0.25);
      char.econ = ECON;
    }
    dropRetiredItems(char);
    updateRetiredJobs(char);
    // Keep new item ids from colliding with saved ones.
    const all = [...Object.values(char.equipment).filter(Boolean), ...Object.values(char.outfit).filter(Boolean), ...char.inventory.equip, ...char.inventory.cash];
    setNextUid(Math.max(0, ...all.map((i) => i.uid)) + 1);
    giveStartingOutfit(char);
    char.buffs = {};
    return char;
  } catch (err) {
    console.error('A save could not be loaded:', err);
    return false;
  }
}

// Puts a damaged save back into shape before it's loaded (2026-11-10: the dev save fuzzer found one
// bad bag slot or a missing list could lose the whole hero). Anything a new hero has, found in the
// wrong shape, is reset to a new hero's; slots hold an item or nothing; bag entries that aren't
// items are dropped; the Mochi album's lists are lists.
export function repairSave(char) {
  const fresh = createCharacter(typeof char.name === 'string' ? char.name : 'Hero', char.appearance && typeof char.appearance === 'object' ? char.appearance : {});
  const kind = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isFinite(v) ? 'number' : 'bad') : typeof v);
  // (Only what's there but broken, and the core containers if they're missing: an old save without
  // a newer field is left for the steps below that bring old saves up to date. Worn and outfit slots
  // can be empty, so they're checked item by item instead.)
  const CORE = new Set(['appearance', 'skills', 'equipment', 'outfit', 'inventory', 'quests', 'buffs', 'hotkeys']);
  const fix = (o, tpl, inside) => {
    for (const [k, v] of Object.entries(tpl)) {
      const want = kind(v);
      const have = kind(o[k]);
      if (want === 'null' || want === 'undefined' || have === want) {
        if (have === 'object' && want === 'object' && k === 'inventory') fix(o[k], v, true);
        continue;
      }
      if (have === 'undefined' && !(inside || CORE.has(k))) continue;
      if (want === 'number' && have === 'string' && Number.isFinite(Number(o[k])) && o[k].trim()) o[k] = Number(o[k]);
      else if (k === 'equipment' || k === 'outfit') o[k] = have === 'object' ? o[k] : {};
      else o[k] = JSON.parse(JSON.stringify(v));
    }
  };
  fix(char, fresh, false);
  const isItem = (it) => Boolean(it && typeof it === 'object' && !Array.isArray(it) && typeof it.id === 'string');
  for (const box of [char.equipment, char.outfit ?? {}]) for (const [slot, it] of Object.entries(box)) if (it !== null && !isItem(it)) box[slot] = null;
  for (const [tab, list] of Object.entries(char.inventory)) {
    if (!Array.isArray(list)) continue;
    char.inventory[tab] = list.filter(isItem).map((it) => (it.qty === undefined || (Number.isFinite(it.qty) && it.qty >= 1) ? it : { ...it, qty: 1 }));
  }
  // (The rules remake, 2026-12-07: the four stats and their points are gone, said once in the log.)
  if (char.base || char.ap !== undefined) char.rulesNews = true;
  delete char.base;
  delete char.ap;
  delete char.refunded;
  // (Every piece of gear, worn or in the bag: one from before the rules remake is brought up to date,
  // and one whose numbers went missing or wrong gets them back. Without them working out your stats
  // crashed, the 2026-11-21 save fuzz.)
  for (const it of Object.values(char.equipment)) if (isItem(it)) tidyGear(it);
  for (const list of Object.values(char.inventory)) if (Array.isArray(list)) list.forEach(tidyGear);
  // (A hotkey that isn't a skill or an item is cleared: one bad key lost the whole hero.)
  for (const [k, v] of Object.entries(char.hotkeys)) if (!v || typeof v !== 'object' || Array.isArray(v) || (typeof v.skill !== 'string' && typeof v.item !== 'string')) delete char.hotkeys[k];
  // (A tutorial whose step isn't a lesson's number starts its lessons again from the first.)
  if (char.tutorial && typeof char.tutorial === 'object' && !(Number.isInteger(char.tutorial.step) && char.tutorial.step >= 0)) char.tutorial.step = 0;
  // (Parts only some heroes have: if one's there but isn't a record at all, it's let go, and the
  // game starts it afresh as it would for a hero who never had it.)
  for (const k of Object.keys(char)) {
    const v = char[k];
    if (!(k in fresh) && v !== null && v !== undefined && typeof v !== 'object' && /^(tutorial|album|garden|pet|home|life|raceBests|raceWins|ghosts|dressBought|stall|rep|book|cards|fishing|aquarium|mochiDaily|daily)$/.test(k)) delete char[k];
  }
  if (char.album != null && (typeof char.album !== 'object' || Array.isArray(char.album))) char.album = {};
  if (char.album) for (const [k, v] of Object.entries(char.album)) if (!Array.isArray(v)) char.album[k] = [];
  return char;
}

// The Archer's and the Thief's armour went with their lines (2026-11-16). A piece still worn or in
// a bag sells itself back for what a shop pays for gear of its kind (the Thunderguard's twin piece
// costs the same), and a Cash costume of it gives its Cash back.
const WIPED_FAMILY = /(^|_)(archer|thief)_/;
function refundWipedGear(char, inst) {
  if (!inst?.id || ITEMS[inst.id] || !WIPED_FAMILY.test(inst.id)) return;
  const twin = ITEMS[inst.id.replace(WIPED_FAMILY, '$1warrior_')];
  if (!twin) return;
  if (twin.cash) char.cash = (char.cash ?? 0) + twin.cash;
  else char.gold = (char.gold ?? 0) + Math.max(1, Math.floor((twin.price || 0) * 0.1)) * (inst.qty ?? 1);
}

// Every weapon (but the plain one of each type) and every piece of armour was retired, 2026-11-16,
// to make way for new gear (data/items.js). A piece still worn or in a bag sells itself back for
// what a shop pays for it (a tenth of its price), and a retired weapon in your hand is swapped for
// the plain one of its type, so you can still fight.
export const retiredRefund = (inst) => Math.max(1, Math.floor((ITEMS[inst.id]?.price || 0) * 0.1)) * (inst.qty ?? 1);
function sellRetiredGear(char) {
  const retired = (inst) => Boolean(inst && ITEMS[inst.id]?.retiredGear);
  const held = char.equipment.weapon;
  for (const [slot, inst] of Object.entries(char.equipment)) {
    if (!retired(inst)) continue;
    char.gold = (char.gold ?? 0) + retiredRefund(inst);
    char.equipment[slot] = slot === 'weapon' ? makeEquip(plainWeaponId(ITEMS[held.id].weaponType)) : null;
  }
  for (const tab of Object.keys(char.inventory)) {
    for (const inst of char.inventory[tab].filter(retired)) char.gold = (char.gold ?? 0) + retiredRefund(inst);
    char.inventory[tab] = char.inventory[tab].filter((e) => !retired(e));
  }
}

// Items removed from the game since the save was made (like the old weapon lines) are dropped,
// so an old save never refers to something that no longer exists.
export function dropRetiredItems(char) {
  for (const inst of [...Object.values(char.equipment), ...Object.values(char.outfit ?? {}), ...Object.values(char.inventory).flat()]) refundWipedGear(char, inst);
  // Renamed items (the old weapon tiers) become their replacements first.
  const rename = (e) => e && RENAMED_ITEMS[e.id] && (e.id = RENAMED_ITEMS[e.id]);
  Object.values(char.equipment).forEach(rename);
  for (const tab of Object.keys(char.inventory)) char.inventory[tab].forEach(rename);
  for (const b of Object.values(char.hotkeys ?? {})) if (b?.item && RENAMED_ITEMS[b.item]) b.item = RENAMED_ITEMS[b.item];
  sellRetiredGear(char);
  for (const [slot, inst] of Object.entries(char.equipment)) if (inst && !ITEMS[inst.id]) char.equipment[slot] = null;
  for (const [slot, inst] of Object.entries(char.outfit ?? {})) if (inst && !ITEMS[inst.id]) char.outfit[slot] = null;
  // An outfit piece that moved slot (glasses went from the hat slot to the face slot) moves with it,
  // or back to the Cash tab if that slot is taken.
  for (const [slot, inst] of Object.entries(char.outfit ?? {})) {
    const to = inst && ITEMS[inst.id].slot;
    if (!to || to === slot) continue;
    char.outfit[slot] = null;
    if (char.outfit[to]) char.inventory.cash.push(inst);
    else char.outfit[to] = inst;
  }
  for (const tab of Object.keys(char.inventory)) char.inventory[tab] = char.inventory[tab].filter((e) => ITEMS[e.id]);
  for (const [code, b] of Object.entries(char.hotkeys ?? {})) if (b?.item && !ITEMS[b.item]) char.hotkeys[code] = null;
  return char;
}

// Jobs that were renamed move to their new job (any other that no longer exists, like the old Mage,
// starts over as a Novice), and skills that were removed give their SP back.
export function updateRetiredJobs(char) {
  // A job that exists today is never retired, even if an old job once had its id (the Ranger).
  if (!JOBS[char.job]) char.job = RETIRED_JOBS[char.job] ?? 'novice';
  // (A job kept in the data but retired for now, the Warrior's two paths since 2026-12-04: back to
  // the job it grew from, keeping level and items.)
  if (JOBS[char.job]?.retired) char.job = JOBS[char.job].retired;
  // (The old Mage line's trial went with it, 2026-11-08. Its id is the Tide Mage's paths' trial now,
  // Elowen's, so it's cleared once per save, never again: progress on the new one stays.)
  if (char.quests) {
    delete char.quests.spiritmage_trial;
    if (!char.oldMageTrialCleared) delete char.quests.mage_trial;
    // (The Archer's and the Thief's trials went with their lines, 2026-11-16.)
    delete char.quests.archer_trial;
    delete char.quests.thief_trial;
    // (Rook's old level-35 Prismaris quest went too, 2026-11-19: the story meets him at 49.)
    delete char.quests.crystal_heart;
  }
  char.oldMageTrialCleared = true;
  for (const [id, lv] of Object.entries(char.skills ?? {})) {
    if (SKILLS[id]) continue;
    delete char.skills[id];
  }
  settleSkills(char);
  // A key bound to a skill that's gone, or that now sets itself off (a Warrior's procs), is freed.
  for (const [code, b] of Object.entries(char.hotkeys ?? {})) if (b?.skill && (!SKILLS[b.skill] || SKILLS[b.skill].type === 'passive')) char.hotkeys[code] = null;
  return char;
}

// Saves from before the starting outfit came off: whatever top, bottoms and shoes slot is empty
// (where the creator outfit was drawn) gets the matching outfit piece, once.
export function giveStartingOutfit(char) {
  if (char.gotOutfit) return char;
  char.gotOutfit = true;
  for (const slot of ['top', 'bottom', 'shoes']) if (!char.equipment[slot]) char.equipment[slot] = makeEquip(`outfit_${slot}`);
  return char;
}

export function hasSave(slot = 0, file = 0) {
  migrateOldSaves();
  return Boolean(readKept(charKey(file, slot)));
}

export function deleteSave(slot = 0, file = 0) {
  remove(charKey(file, slot));
  remove(backupKey(charKey(file, slot)));
}

// Saves from before save files (eight loose character slots) move into the files, four to a
// file in slot order, once. Each file's characters then share: the most built-up island among
// them, their Monster Books (the higher count of each), and every cash look any of them had.
// (The old saves are left where they were, untouched, as a backup.)
export function migrateOldSaves() {
  if (read(MIGRATED)) return;
  if (!write(MIGRATED, 1)) return;
  const old = [];
  for (let s = 0; s < OLD_SLOTS; s++) {
    const c = read(oldKey(s));
    if (c) old.push(c);
  }
  for (let file = 0; file * PER_FILE < old.length && file < FILES; file++) {
    const group = old.slice(file * PER_FILE, (file + 1) * PER_FILE);
    const w = newWorld(`World ${file + 1}`);
    const times = group.map((c) => c.savedAt ?? Date.now());
    w.createdAt = Math.min(...times);
    w.lastPlayed = Math.max(...times);
    const homes = group.filter((c) => c.home).sort((p, q) => (q.home.stage ?? 1) - (p.home.stage ?? 1) || (q.home.placed?.length ?? 0) - (p.home.placed?.length ?? 0));
    if (homes.length) w.home = { ...homes[0].home, back: null };
    group.forEach((c, slot) => {
      mergeBook(w.book, c.book);
      addLooks(w, looksOf(c));
      c.homeBack = c.home?.back ?? null;
      delete c.home;
      delete c.book;
      c.slot = slot;
      c.file = file;
      write(charKey(file, slot), c);
    });
    write(worldKey(file), w);
  }
}
