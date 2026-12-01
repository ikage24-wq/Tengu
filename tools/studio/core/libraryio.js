// The Library tool's saving and loading (docs/library.md), through the studio's server (tools/studio/server.mjs):
//   which themes are built (their folders), a theme and its generators loaded (fresh after a Keep)
//   Keep            a draft (with its seasons and night look) into its theme's own folder and the theme's index, the
//                   index's own writing kept: one import line and one name in its list; checked by loading the theme
//                   again, and put back as it was if it doesn't load
//   Add to game     a prop into src/data/pieces (and its index, and the theme's ramps it paints with into the game's
//                   colours), an effect into src/data/fx (and its index), a background set into src/data/backdrops:
//                   the same files the Art, Effects and Colours tools write; never placed in a map (the player does)
//   Take it out     what was kept or added this session, taken back out (a piece a room uses is refused)
// Index files are written from what's in their folder now (another studio window may have saved one since).
import { RAMP } from '../../../src/render/roompieces/paint.js';
import { PALETTE_EDITS } from '../../../src/data/pieces/colours/palettes.js';
import { MADE } from '../../../src/data/pieces/index.js';
import { MADE_FX } from '../../../src/data/fx/index.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { PIECE_KINDS, PIECE_CATS } from '../../../src/render/roompieces/index.js';
import { madePiece } from '../../../src/render/roompieces/made.js';
import { forgetPieces } from '../../../src/render/bossart/kit.js';
import { kindOf, itemsOf, variantsOf, idFrom, uniqueId, identOf, addToIndex, libItemFile, FOLDERS, LISTS, rampsUsed, gameRampNames, gamePiece, gameFx, gameBackdrop, pieceFile, piecesIndex, palettesFile, fxFile, fxIndex, backdropFile, backdropsIndex, idsIn } from './library.js';

const json = async (r) => {
  const t = await r.text();
  try {
    return JSON.parse(t);
  } catch {
    return { ok: false, why: t };
  }
};
// The server's library writer (a built theme's items and index; src/data/backdrops).
export const libApi = {
  save: async (path, text) => json(await fetch('/api/library/save?path=' + encodeURIComponent(path), { method: 'POST', body: text })),
  remove: async (path) => json(await fetch('/api/library/remove?path=' + encodeURIComponent(path), { method: 'POST' })),
};
// The game's backgrounds folder's files ([] until the first set is added: it isn't there before).
async function backdropFiles(api) {
  const top = await api.ls('src/data');
  if (!top.ok || !top.files.some((f) => f.dir && f.name === 'backdrops')) return { ok: true, files: [] };
  return api.ls('src/data/backdrops');
}
const text = async (path) => {
  const r = await fetch('/' + path, { cache: 'no-store' });
  return r.ok ? r.text() : null;
};
let fresh = 0;
const LIB = '../../../src/data/library';

// What's in the library's folder: { <theme>: { index, gen } } for every theme folder there.
export async function libraryFolders(api) {
  const top = await api.ls('src/data/library');
  if (!top.ok) return {};
  const dirs = top.files.filter((f) => f.dir).map((f) => f.name);
  const out = {};
  await Promise.all(dirs.map(async (d) => {
    const r = await api.ls(`src/data/library/${d}`);
    const names = new Set((r.files ?? []).map((f) => f.name));
    out[d] = { index: names.has('index.js'), gen: names.has('gen.js') };
  }));
  return out;
}
// A theme (its index's default export) and its generators (gen.js), loaded; `again` loads them fresh (after a Keep
// or a change on disk). -> { th, gen, error }
export async function loadTheme(id, { again = false, gen = true } = {}) {
  const q = again ? `?v=${++fresh}` : '';
  let th = null;
  let g = null;
  try {
    th = (await import(`${LIB}/${id}/index.js${q}`)).default;
  } catch (e) {
    return { th: null, gen: null, error: `its index doesn't load: ${e.message}` };
  }
  if (gen) {
    try {
      g = await import(`${LIB}/${id}/gen.js${q}`);
    } catch (e) {
      if (!/Failed to fetch|404|not found|Importing a module script failed/i.test(String(e.message))) return { th, gen: null, error: `its generators don't load: ${e.message}` };
    }
  }
  return { th, gen: g, error: null };
}

// ---------- Keep ----------
// Keeps a draft into its theme: the draft and the looks its family draws of it (seasons, night), each its own file,
// all added to the theme's index. -> { ok, ids, th } or { ok: false, why }
export async function keepDraft(S, { theme, themeName, item, fam, items }) {
  const kind = kindOf(item);
  if (!kind) return { ok: false, why: "it isn't a prop, a background or an effect" };
  const folder = FOLDERS[kind];
  const looks = kind === 'prop' && fam ? variantsOf(fam, item) : [];
  const ls = await S.api.ls(`src/data/library/${theme}/${folder}`);
  const all = itemsOf({ items });
  const taken = new Set([...all.props, ...all.backgrounds, ...all.fx].map((it) => it.id).concat(ls.ok ? idsIn(ls.files) : []));
  const id = uniqueId(idFrom(item.id), taken);
  const main = { ...item, id };
  const rest = looks.map((v) => ({ ...v, id: `${id}_${v.time === 'night' ? 'night' : v.season}`, variantOf: id }));
  const list = [main, ...rest];
  const indexPath = `src/data/library/${theme}/index.js`;
  const before = await text(indexPath);
  if (before == null) return { ok: false, why: `${themeName} has no index to add it to` };
  let next = before;
  for (const it of list) {
    const r = addToIndex(next, { ident: identOf(it.id, next), path: `./${folder}/${it.id}.js`, list: LISTS[kind] });
    if (!r.ok) return { ok: false, why: `its theme's index: ${r.why}` };
    next = r.text;
  }
  for (const it of list) {
    const r = await libApi.save(`src/data/library/${theme}/${folder}/${it.id}.js`, libItemFile(it, kind, themeName));
    if (!r.ok) return { ok: false, why: r.why };
  }
  const w = await libApi.save(indexPath, next);
  if (!w.ok) return { ok: false, why: w.why };
  // (checked: the theme loads again with every kept item in it; if not, its index goes back as it was)
  const back = await loadTheme(theme, { again: true, gen: false });
  const got = new Set((itemsOf(back.th)[LISTS[kind]] ?? []).map((it) => it.id));
  if (back.error || !list.every((it) => got.has(it.id))) {
    await libApi.save(indexPath, before);
    for (const it of list) await libApi.remove(`src/data/library/${theme}/${folder}/${it.id}.js`);
    return { ok: false, why: `the theme didn't load with it (${back.error ?? 'not in its list'}), so its index is as it was` };
  }
  return { ok: true, ids: list.map((it) => it.id), kind, th: back.th };
}
// Takes kept items back out of a theme: their files gone and their lines out of the index (checked the same way).
export async function unkeep(S, { theme, ids, kind }) {
  const folder = FOLDERS[kind];
  const indexPath = `src/data/library/${theme}/index.js`;
  const before = await text(indexPath);
  if (before == null) return { ok: false, why: 'no index' };
  let next = before;
  for (const id of ids) next = dropFromIndex(next, `./${folder}/${id}.js`);
  const w = await libApi.save(indexPath, next);
  if (!w.ok) return { ok: false, why: w.why };
  const back = await loadTheme(theme, { again: true, gen: false });
  if (back.error) {
    await libApi.save(indexPath, before);
    return { ok: false, why: `the theme didn't load without them (${back.error}), so its index is as it was` };
  }
  for (const id of ids) await libApi.remove(`src/data/library/${theme}/${folder}/${id}.js`);
  return { ok: true, th: back.th };
}
// An index without one item: its import line, and its name in the lists (one to a line, or inline).
export function dropFromIndex(src, path) {
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const imp = new RegExp(`^import\\s+([A-Za-z_$][\\w$]*)\\s+from\\s+['"]${esc(path)}['"];?[ \\t]*\\n?`, 'm').exec(src);
  if (!imp) return src;
  const id = esc(imp[1]);
  let out = src.slice(0, imp.index) + src.slice(imp.index + imp[0].length);
  out = out.replace(new RegExp(`^[ \\t]*${id},?[ \\t]*\\n`, 'm'), '');
  out = out.replace(new RegExp(`\\[\\s*${id}\\s*,?\\s*\\]`), '[]');
  out = out.replace(new RegExp(`,\\s*${id}(?=\\s*\\])`), '');
  out = out.replace(new RegExp(`(?<=[\\[,]\\s*)${id}\\s*,\\s*`), '');
  return out;
}

// ---------- Add to game ----------
// The game's colours now (another window may have added some since this page loaded).
async function paletteEditsNow() {
  try {
    return { ...(await import(`../../../src/data/pieces/colours/palettes.js?v=${++fresh}`)).PALETTE_EDITS };
  } catch {
    return { ...PALETTE_EDITS };
  }
}
// The theme's ramps an item paints with, into the game's colours under the theme's name. -> { map, add } or { why }
async function rampsIntoGame(S, names, theme, palette) {
  const now = await paletteEditsNow();
  const has = (n) => now[n] ?? (String(n).includes(':') ? null : RAMP[n]) ?? null;
  const { map, add } = gameRampNames(names, theme, palette, has);
  if (Object.keys(add).length) {
    const r = await S.api.save('src/data/pieces/colours/palettes.js', palettesFile({ ...now, ...add }));
    if (!r.ok) return { why: `the colours: ${r.why}` };
    Object.assign(PALETTE_EDITS, add);
    for (const [k, v] of Object.entries(add)) RAMP[k] = v;
    // (the Colours tool keeps them when it next saves)
    const pal = S.plugins.find((p) => p.id === 'palette');
    for (const k of Object.keys(add)) pal?.touched?.add(k);
  }
  return { map, add };
}
// A prop into the game: src/data/pieces/<id>.js and its index; its colours as `a`, `b` (a variation) if given.
export async function propToGame(S, { prop, theme, themeName, palette, a = null, b = null }) {
  const ls = await S.api.ls('src/data/pieces');
  if (!ls.ok) return { ok: false, why: ls.why ?? "can't see the pieces folder" };
  const files = idsIn(ls.files);
  const id = uniqueId(idFrom(prop.id), new Set([...Object.keys(PIECE_KINDS), ...Object.keys(MADE), ...files]));
  // (the ramps it paints with in the colours it goes in with: a variation's own, not the ones it swapped out)
  const names = [...rampsUsed({ ...prop, main: a ?? prop.main, accent: b ?? prop.accent })];
  const rr = await rampsIntoGame(S, names, theme, palette);
  if (rr.why) return { ok: false, why: rr.why };
  const data = gamePiece(prop, { id, theme, a, b, map: rr.map });
  const r1 = await S.api.save(`src/data/pieces/${id}.js`, pieceFile(data, themeName));
  if (!r1.ok) return { ok: false, why: r1.why };
  const r2 = await S.api.save('src/data/pieces/index.js', piecesIndex([...files, id]));
  if (!r2.ok) {
    await S.api.remove(`src/data/pieces/${id}.js`);
    return { ok: false, why: `the list of pieces: ${r2.why}` };
  }
  MADE[id] = data;
  PIECE_KINDS[id] = madePiece(data);
  if (!PIECE_CATS.includes(PIECE_KINDS[id].cat)) PIECE_CATS.push(PIECE_KINDS[id].cat);
  forgetPieces(`rp:${id}:`);
  S.plugins.find((p) => p.id === 'room')?.thumbs?.delete(id);
  return { ok: true, id, ramps: Object.keys(rr.add), data };
}
// The rooms that place a piece (a piece a room uses can't be taken out).
export const roomsUsing = (id) => Object.entries(ROOMS).filter(([, sh]) => ['back', 'mid', 'front'].some((L) => (sh.layers?.[L] ?? []).some((it) => it.piece === id))).map(([m]) => m);
// Takes an added piece back out (refused while a room uses it); the ramps it brought go too when nothing else in
// the game paints with them.
export async function propOutOfGame(S, { id, ramps = [] }) {
  const used = roomsUsing(id);
  if (used.length) return { ok: false, why: `it's in ${used.join(', ')}: take it out of the room first` };
  const r = await S.api.remove(`src/data/pieces/${id}.js`);
  if (!r.ok) return { ok: false, why: r.why };
  const ls = await S.api.ls('src/data/pieces');
  const files = idsIn(ls.files ?? []).filter((k) => k !== id);
  const r2 = await S.api.save('src/data/pieces/index.js', piecesIndex(files));
  if (!r2.ok) return { ok: false, why: `the list of pieces: ${r2.why}` };
  delete MADE[id];
  delete PIECE_KINDS[id];
  forgetPieces(`rp:${id}:`);
  S.plugins.find((p) => p.id === 'room')?.thumbs?.delete(id);
  await dropRamps(S, ramps);
  return { ok: true };
}
// Ramps out of the game's colours again, when no piece or background set left paints with them.
async function dropRamps(S, ramps) {
  if (!ramps.length) return;
  const now = await paletteEditsNow();
  const using = new Set();
  for (const d of Object.values(MADE)) for (const n of rampsUsed(d)) using.add(n);
  const sets = await backdropFiles(S.api);
  for (const k of idsIn(sets.files ?? [])) {
    const t = await text(`src/data/backdrops/${k}.js`);
    for (const n of ramps) if (t && t.includes(`"${n}"`)) using.add(n);
  }
  const gone = ramps.filter((n) => !using.has(n) && now[n]);
  if (!gone.length) return;
  for (const n of gone) delete now[n];
  const r = await S.api.save('src/data/pieces/colours/palettes.js', palettesFile(now));
  if (!r.ok) return;
  const pal = S.plugins.find((p) => p.id === 'palette');
  for (const n of gone) {
    delete PALETTE_EDITS[n];
    delete RAMP[n];
    pal?.touched?.delete(n);
  }
}
// An effect into the game: src/data/fx/<id>.js and its index.
export async function fxToGame(S, { fx, theme, themeName }) {
  const ls = await S.api.ls('src/data/fx');
  if (!ls.ok) return { ok: false, why: ls.why ?? "can't see the effects folder" };
  const files = idsIn(ls.files);
  const id = uniqueId(idFrom(fx.id), new Set([...Object.keys(MADE_FX), ...files]));
  const data = gameFx(fx, { id, theme });
  const r1 = await S.api.save(`src/data/fx/${id}.js`, fxFile(data, themeName));
  if (!r1.ok) return { ok: false, why: r1.why };
  const r2 = await S.api.save('src/data/fx/index.js', fxIndex([...files, id]));
  if (!r2.ok) {
    await S.api.remove(`src/data/fx/${id}.js`);
    return { ok: false, why: `the list of effects: ${r2.why}` };
  }
  MADE_FX[id] = data;
  return { ok: true, id, data };
}
export async function fxOutOfGame(S, { id }) {
  const r = await S.api.remove(`src/data/fx/${id}.js`);
  if (!r.ok) return { ok: false, why: r.why };
  const ls = await S.api.ls('src/data/fx');
  const r2 = await S.api.save('src/data/fx/index.js', fxIndex(idsIn(ls.files ?? []).filter((k) => k !== id)));
  if (!r2.ok) return { ok: false, why: r2.why };
  delete MADE_FX[id];
  return { ok: true };
}
// A background set into the game's data (src/data/backdrops: nothing draws whole sets yet; each carries its colours
// as a map's look takes them).
export async function bgToGame(S, { bg, theme, themeName, palette }) {
  const ls = await backdropFiles(S.api);
  const files = ls.ok ? idsIn(ls.files) : [];
  const id = uniqueId(idFrom(bg.id), new Set(files));
  const rr = await rampsIntoGame(S, [...rampsUsed(bg)], theme, palette);
  if (rr.why) return { ok: false, why: rr.why };
  const data = gameBackdrop(bg, { id, theme, map: rr.map, rampOf: (n) => RAMP[n] ?? RAMP.stone });
  const r1 = await libApi.save(`src/data/backdrops/${id}.js`, backdropFile(data, themeName));
  if (!r1.ok) return { ok: false, why: r1.why };
  const r2 = await libApi.save('src/data/backdrops/index.js', backdropsIndex([...files, id]));
  if (!r2.ok) return { ok: false, why: r2.why };
  return { ok: true, id, ramps: Object.keys(rr.add), data };
}
export async function bgOutOfGame(S, { id, ramps = [] }) {
  const r = await libApi.remove(`src/data/backdrops/${id}.js`);
  if (!r.ok) return { ok: false, why: r.why };
  const ls = await backdropFiles(S.api);
  const left = idsIn(ls.files ?? []).filter((k) => k !== id);
  // (the last one gone: its list goes too, so the game's data is as it was)
  const r2 = left.length ? await libApi.save('src/data/backdrops/index.js', backdropsIndex(left)) : await libApi.remove('src/data/backdrops/index.js');
  if (!r2.ok) return { ok: false, why: r2.why };
  await dropRamps(S, ramps);
  return { ok: true, left: left.length };
}

// One kept item written again as it is now (a prop's rig changed in the Prop rig section): its own file in its
// theme's folder, found by its id (the theme's index already lists it, so nothing else changes).
export async function saveItem(S, { theme, themeName, item }) {
  const kind = kindOf(item);
  if (!kind) return { ok: false, why: "it isn't a prop, a background or an effect" };
  const folder = FOLDERS[kind];
  const ls = await S.api.ls(`src/data/library/${theme}/${folder}`);
  if (!ls.ok) return { ok: false, why: `its folder doesn't list (${ls.why ?? 'unknown'})` };
  if (!ls.files.some((f) => (f.name ?? f) === `${item.id}.js`)) return { ok: false, why: `its file (${item.id}.js) isn't in ${theme}/${folder}` };
  return libApi.save(`src/data/library/${theme}/${folder}/${item.id}.js`, libItemFile(item, kind, themeName));
}
