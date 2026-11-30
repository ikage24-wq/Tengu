// Tengu Studio's art library (docs/library.md): the Library tool's logic, with no drawing (core/librarydraw.js
// paints, core/libraryio.js talks to the server, plugins/library.js is the tool). Every theme's props, backgrounds
// and effects: which themes are built, what a theme holds, filters (category, tags, season, time of day), a prop's
// seasons and its colour variations, a background as it looks in a season and at an hour, drafting more from a
// theme's generators (judged, hearted, bred), and the files the tool writes: a kept draft into its theme's folder,
// and an item added to the game (a piece, an effect, a background), each in the format the studio's own writers use.
import { lit } from './jsfile.js';

export const HOURS = ['dawn', 'day', 'golden', 'dusk', 'night'];
export const HOUR_NAMES = { dawn: 'Dawn', day: 'Day', golden: 'Golden hour', dusk: 'Dusk', night: 'Night' };
export const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
export const FOLDERS = { prop: 'props', background: 'backgrounds', fx: 'fx' };
const LISTS = { prop: 'props', background: 'backgrounds', fx: 'fx' };
// Folders in the library that aren't one theme: the shared effects, and this tool's own sample.
export const EXTRA = {
  _effects: { name: 'Shared effects', pack: 'shared', mood: "effects every theme uses: combat, magic, status, pickups, weather", keys: ['#ffe08a', '#8ec6ee', '#f4a8bc'] },
  _sample: { name: 'Sample: garden nook', pack: 'shared', mood: 'cosy, soft, blooming (the Library tool’s own sample)', keys: ['#f497b0', '#8fd6a6', '#f6b07e'] },
};
export const EXTRA_PACK = 'Shared and samples';

const isHex = (h) => typeof h === 'string' && /^#[0-9a-f]{6}$/i.test(h);
const copy = (v) => structuredClone(v);

// ---------- themes ----------
// Every theme (built or not yet) with its pack: [{ id, name, pack, packName, mood, keys, built, gen }]. `folders`
// is what the server says is there: { <id>: { index, gen } }.
export function themeList(THEMES, PACKS, folders = {}) {
  const out = [];
  for (const [id, th] of Object.entries(THEMES)) out.push({ id, name: th.name, pack: th.pack, packName: PACKS[th.pack] ?? th.pack, mood: th.mood, keys: th.keys ?? [], built: Boolean(folders[id]?.index), gen: Boolean(folders[id]?.gen) });
  for (const [id, th] of Object.entries(EXTRA)) out.push({ id, ...th, packName: EXTRA_PACK, built: Boolean(folders[id]?.index), gen: Boolean(folders[id]?.gen) });
  return out;
}
// A theme's items, always lists: { props, backgrounds, fx }.
export function itemsOf(th) {
  const it = th?.items ?? {};
  const arr = (v) => (Array.isArray(v) ? v.filter((x) => x && typeof x === 'object') : v && typeof v === 'object' ? Object.values(v).filter((x) => x && typeof x === 'object') : []);
  return { props: arr(it.props), backgrounds: arr(it.backgrounds), fx: arr(it.fx ?? it.effects) };
}
// What an item is: a prop (a piece: shapes), a background set (a sky and layers of shapes), an effect (layers on a
// timeline), or null.
export function kindOf(o) {
  if (!o || typeof o !== 'object') return null;
  if (Array.isArray(o.shapes)) return 'prop';
  if (o.sky || (Array.isArray(o.layers) && o.layers.some((l) => Array.isArray(l?.shapes)))) return 'background';
  if (Array.isArray(o.layers) && o.dur > 0) return 'fx';
  return null;
}
// The theme's palette: only real ramps (five colours, lit to deep).
export function paletteOf(th) {
  const out = {};
  for (const [k, v] of Object.entries(th?.palette ?? {})) if (Array.isArray(v) && v.length === 5 && v.every(isHex)) out[k] = v;
  return out;
}

// ---------- colour ramps ----------
// The painter knows ramps by name, for every piece at once (render/roompieces/paint.js RAMP), so a theme's own ramps
// get a name of their own while the studio paints it (two themes may both call a ramp "grass").
export const studioRamp = (theme, key) => `lib:${theme}:${key}`;
// Every ramp an item paints with (its material, its accent, its shapes' own; a background's layers too).
export function rampsUsed(o) {
  const set = new Set();
  const one = (x) => {
    if (x.main) set.add(x.main);
    if (x.accent) set.add(x.accent);
    for (const s of x.shapes ?? []) if (s.ramp && s.ramp !== 'main' && s.ramp !== 'accent') set.add(s.ramp);
  };
  if (Array.isArray(o?.shapes)) one(o);
  for (const l of [...(o?.layers ?? []), ...(o?.foreground ?? [])]) if (Array.isArray(l?.shapes)) one(l);
  return set;
}
// An item with its ramps renamed (`map`: name -> new name), shapes and layers alike; anything else left as it is.
export function renameRamps(o, map) {
  const r = (n) => (n != null && Object.hasOwn(map, n) ? map[n] : n);
  const one = (x) => {
    const out = { ...x };
    if (x.main != null) out.main = r(x.main);
    if (x.accent != null) out.accent = r(x.accent);
    if (Array.isArray(x.shapes)) out.shapes = x.shapes.map((s) => (s.ramp && s.ramp !== 'main' && s.ramp !== 'accent' && Object.hasOwn(map, s.ramp) ? { ...s, ramp: map[s.ramp] } : s));
    return out;
  };
  const out = one(o);
  if (Array.isArray(o.layers) && !Array.isArray(o.shapes)) out.layers = o.layers.map((l) => (Array.isArray(l?.shapes) ? one(l) : l));
  if (Array.isArray(o.foreground)) out.foreground = o.foreground.map((l) => (Array.isArray(l?.shapes) ? one(l) : l));
  return out;
}
// The renaming that paints an item in its theme's colours in the studio: each palette name it uses -> its studio name.
export function studioNames(o, theme, palette) {
  const map = {};
  for (const n of rampsUsed(o)) if (palette[n]) map[n] = studioRamp(theme, n);
  return map;
}

// ---------- browsing ----------
// How many of each value there are: [[value, n]], the most first.
export function counts(list, get) {
  const m = new Map();
  for (const it of list) for (const v of [].concat(get(it) ?? [])) if (v != null && v !== '') m.set(v, (m.get(v) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])));
}
export const seasonOf = (p) => p.season ?? 'all';
export const isNight = (p) => p.time === 'night';
// The props as the theme looks in a season and at a time of day: a season's variants in place of the all-year
// pieces they vary (and the other seasons' left out); at night, the night looks in place of the day ones.
// `season` 'any' and `time` 'any' leave every prop in.
export function propsView(props, { season = 'any', time = 'any' } = {}) {
  let list = props;
  if (time === 'night') {
    const lit = new Set(list.filter((p) => isNight(p) && p.variantOf).map((p) => p.variantOf));
    list = list.filter((p) => isNight(p) || !lit.has(p.id));
  } else if (time === 'day') list = list.filter((p) => !isNight(p));
  if (season !== 'any') {
    const varied = new Set(list.filter((p) => seasonOf(p) === season && p.variantOf).map((p) => p.variantOf));
    list = list.filter((p) => (seasonOf(p) === 'all' ? !varied.has(p.id) : seasonOf(p) === season));
  }
  return list;
}
// Does an item pass the filters: { cat, tags (all of them), q (words), element }?
export function passes(it, { cat = '', tags = [], q = '', element = '' } = {}) {
  if (cat && (it.cat ?? '') !== cat) return false;
  if (element && (it.element ?? '') !== element) return false;
  const own = new Set(it.tags ?? []);
  for (const t of tags) if (!own.has(t)) return false;
  if (q) {
    const text = `${it.name ?? ''} ${it.id ?? ''} ${(it.tags ?? []).join(' ')} ${it.cat ?? ''} ${it.element ?? ''}`.toLowerCase();
    for (const w of q.toLowerCase().split(/\s+/).filter(Boolean)) if (!text.includes(w)) return false;
  }
  return true;
}
// A prop and its looks: [{ item, label }], the all-year one first, then its seasons in order, then its night look.
export function looksOf(p, props) {
  const base = p.variantOf ? props.find((q) => q.id === p.variantOf) ?? p : p;
  const kids = props.filter((q) => q.variantOf === base.id && q !== base);
  const order = (q) => (isNight(q) ? 9 : SEASONS.indexOf(seasonOf(q)) + 1);
  kids.sort((a, b) => order(a) - order(b));
  const label = (q) => (isNight(q) ? 'night' : seasonOf(q) === 'all' ? 'all year' : seasonOf(q));
  return [base, ...kids].map((item) => ({ item, label: label(item) }));
}
// The game's own ramps, in the order variations try them (soft colours first).
export const GAME_RAMPS = ['rose', 'peach', 'butter', 'leaf', 'sky', 'lavender', 'sage', 'coral', 'sand', 'slate', 'oak', 'walnut', 'cream', 'plum', 'indigo', 'moss', 'stone', 'brass', 'iron', 'paper', 'wax', 'bark', 'heart', 'night'];
// A prop's colour variations (its material and accent swapped, as the Room tool's settings swap them): its own
// colours first, then its theme's other ramps (they go with the theme), then the game's. [{ a, b, label }]
export function variations(p, palette = {}, n = 6, game = GAME_RAMPS) {
  const out = [{ a: p.main, b: p.accent, label: 'its own colours' }];
  const tried = new Set([p.main]);
  for (const k of [...Object.keys(palette), ...game]) {
    if (out.length >= n) break;
    if (tried.has(k)) continue;
    tried.add(k);
    out.push({ a: k, b: k === p.accent ? p.main : p.accent, label: palette[k] ? `${k} (the theme's)` : k });
  }
  return out;
}

// ---------- backgrounds ----------
// The sky at an hour, however it's written: an array of colours (top to horizon), [[t, colour]] stops, or
// { stops, sun, moon, stars }; a sun or moon a colour or { x, y (parts of the view), r, c }; stars true or how many.
// -> { stops: [[t, colour]], sun: { c, x, y, r } | null, moon, stars (how many) }
export function skyAt(bg, hour) {
  const raw = bg?.sky?.[hour] ?? bg?.sky?.day ?? ['#8ccaf4', '#c4e8fb', '#fff6e2'];
  const o = Array.isArray(raw) ? { stops: raw } : { ...raw, stops: raw.stops ?? raw.colours ?? raw.colors ?? [raw.top, raw.mid ?? raw.middle, raw.horizon ?? raw.bottom].filter(Boolean) };
  let stops = (o.stops ?? []).filter(Boolean);
  if (stops.length && !Array.isArray(stops[0])) stops = stops.length === 3 ? [[0, stops[0]], [0.55, stops[1]], [1, stops[2]]] : stops.map((c, i) => [stops.length > 1 ? i / (stops.length - 1) : 0, c]);
  stops = stops.filter(([t, c]) => Number.isFinite(t) && isHex(c));
  if (!stops.length) stops = [[0, '#8ccaf4'], [1, '#fff6e2']];
  const disc = (v) => {
    if (isHex(v)) return { c: v };
    const c = v && typeof v === 'object' ? v.c ?? v.color ?? v.colour : null;
    return isHex(c) ? { ...v, c } : null;
  };
  const st = o.stars ?? hour === 'night';
  return { stops, sun: disc(o.sun), moon: disc(o.moon), stars: st === true ? 26 : Number(st) || 0 };
}
// The sky's three colours (top, middle, horizon), as a map's look.sky takes them.
export function skyThree(sky) {
  const at = (t) => {
    const s = sky.stops;
    if (t <= s[0][0]) return s[0][1];
    for (let i = 1; i < s.length; i++) if (t <= s[i][0]) return mixHex(s[i - 1][1], s[i][1], (t - s[i - 1][0]) / Math.max(1e-6, s[i][0] - s[i - 1][0]));
    return s[s.length - 1][1];
  };
  return [at(0), at(0.55), at(1)];
}
// A background as it is in a season: its layers far to near and its foreground, each with its season's changes laid
// over (ramps swapped, shapes added or replaced, a layer hidden), and its sky's hours as that season has them.
//   seasons: { winter: { swap: { from: to } (every layer's ramps), sky: { day: ... }, layers: { <layer id>: { ramps:
//              { from: to }, add: [shapes], shapes, hidden } }, fog, lights, glows } }
export function bgIn(bg, season = 'all') {
  const sv = season !== 'all' ? bg.seasons?.[season] ?? bg.variants?.[season] ?? null : null;
  const all = sv?.swap ?? sv?.ramps ?? null;
  const fix = (l, i) => {
    if (!l || !Array.isArray(l.shapes)) return null;
    const ch = sv?.layers?.[l.id ?? i] ?? null;
    if (ch?.hidden) return null;
    let out = { ...l, id: l.id ?? `layer${i + 1}` };
    if (all) out = renameRamps(out, all);
    if (ch?.shapes) out.shapes = ch.shapes;
    if (ch?.add) out.shapes = [...out.shapes, ...ch.add];
    if (ch?.ramps) out = renameRamps(out, ch.ramps);
    for (const k of ['main', 'accent', 'haze', 'y']) if (ch?.[k] != null) out[k] = ch[k];
    return out;
  };
  const layers = (bg.layers ?? []).map(fix).filter(Boolean);
  const fg = (bg.foreground ?? []).map((l, i) => fix({ ...l, id: l.id ?? `fg${i + 1}` }, i)).filter(Boolean);
  return { ...bg, sky: { ...bg.sky, ...(sv?.sky ?? {}) }, layers, foreground: fg, fog: sv?.fog ?? bg.fog ?? [], lights: sv?.lights ?? bg.lights ?? {}, glows: sv?.glows ?? bg.glows ?? [] };
}
export const seasonsOfBg = (bg) => ['all', ...SEASONS.filter((s) => bg.seasons?.[s] || bg.variants?.[s])];
// How much a layer fades toward the sky: its own `haze`, or more the farther it is.
export const hazeOf = (l) => (Number.isFinite(l.haze) ? l.haze : Math.max(0, (1 - (l.depth ?? 0.5)) * 0.6));
// The light of each hour laid over the layers: a tint (colour, strength), and how strong the ink is.
export const HOUR_LIGHT = {
  dawn: { tint: '#ffb4c8', k: 0.14 },
  day: { tint: null, k: 0 },
  golden: { tint: '#ffb05a', k: 0.16 },
  dusk: { tint: '#7a4ea8', k: 0.26 },
  night: { tint: '#24245e', k: 0.46 },
};
// A set's light at an hour, however it's written: a list of lamps (glows in a layer: { layer, x, y, r, c, k }), or
// the hour's own light { tint, a (how strong), glow, ga (a soft wash over it all), lamps }; the tool's own light by
// hour for anything it doesn't say. -> { tint, k, glow, ga, lamps }
export function hourLight(look, hour) {
  const own = look?.lights?.[hour];
  const base = HOUR_LIGHT[hour] ?? HOUR_LIGHT.day;
  if (Array.isArray(own)) return { ...base, glow: null, ga: 0, lamps: own };
  if (own && typeof own === 'object') {
    const k = Number(own.a ?? own.k ?? own.alpha);
    return { tint: isHex(own.tint) && k > 0 ? own.tint : null, k: Number.isFinite(k) ? k : base.k, glow: isHex(own.glow) ? own.glow : null, ga: Number(own.ga) || 0, lamps: Array.isArray(own.lamps) ? own.lamps : [] };
  }
  return { ...base, glow: null, ga: 0, lamps: [] };
}
export function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  const u = Math.max(0, Math.min(1, t));
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * u).toString(16).padStart(2, '0')).join('')}`;
}

// ---------- drafting more ----------
const isNum = (s) => Array.isArray(s) && s.length === 2 && typeof s[0] === 'number' && typeof s[1] === 'number';
const round = (v, s) => (s[1] - s[0] < 3 ? Math.round(v * 100) / 100 : Math.round(v * 10) / 10);
// Settings nudged a little (numbers by up to `k` of their range, a choice changed now and then), as the Art tool's
// prop families are (core/grow.js), for any family's `spec`.
export function nudgeParams(spec, q, r, k = 0.18) {
  const out = { ...q };
  for (const [key, s] of Object.entries(spec ?? {})) {
    if (isNum(s)) out[key] = round(Math.max(s[0], Math.min(s[1], (Number(q[key]) || s[0]) + (r() * 2 - 1) * k * (s[1] - s[0]))), s);
    else if (Array.isArray(s) && s.length && r() < 0.15) out[key] = s[Math.floor(r() * s.length)];
  }
  return out;
}
// Two settings bred: each setting from one parent or the other (numbers sometimes between them), then nudged.
export function breedParams(spec, a, b, r) {
  const out = { ...a };
  for (const [key, s] of Object.entries(spec ?? {})) out[key] = isNum(s) && r() < 0.4 ? round(((Number(a[key]) || 0) + (Number(b[key]) || 0)) / 2, s) : r() < 0.5 ? a[key] : b[key];
  return nudgeParams(spec, out, r, 0.08);
}
// How alike two props look (0..1): their size, how detailed, their colours. For families with no settings to breed.
export function likeness(a, b) {
  const [aw, ah] = a.size ?? [30, 30];
  const [bw, bh] = b.size ?? [30, 30];
  const size = 1 - Math.min(1, Math.abs(Math.log((aw * ah + 1) / (bw * bh + 1))) / 1.5);
  const shape = 1 - Math.min(1, Math.abs(Math.log(((aw + 1) / (ah + 1)) / ((bw + 1) / (bh + 1)))) / 1);
  const detail = 1 - Math.min(1, Math.abs((a.shapes?.length ?? 0) - (b.shapes?.length ?? 0)) / 20);
  const cols = (a.main === b.main ? 0.5 : 0) + (a.accent === b.accent ? 0.5 : 0);
  return size * 0.3 + shape * 0.3 + detail * 0.2 + cols * 0.2;
}
// One draft, never throwing: the item, or { error }.
export function draftOne(fam, seed, params = null, opts = null) {
  try {
    const it = params || opts ? fam.draft(seed, params ?? null, opts ?? {}) : fam.draft(seed);
    return kindOf(it) ? it : { error: `${fam.id ?? 'family'} drafted something the library doesn't know` };
  } catch (e) {
    return { error: String(e?.message ?? e) };
  }
}
// The variants a family can draw of one of its drafts (its seasons, its night look): [items].
export function variantsOf(fam, item) {
  const out = [];
  if (item.season && item.season !== 'all') return out;
  for (const season of fam.seasons ?? []) {
    const v = draftOne(fam, item.seed, item.params ?? null, { season });
    if (!v.error) out.push(v);
  }
  if (fam.night) {
    const v = draftOne(fam, item.seed, item.params ?? null, { time: 'night' });
    if (!v.error) out.push(v);
  }
  return out;
}
// Drafts from the hearted ones: bred and nudged settings when the family has them (its `spec` and the drafts'
// `params`), else fresh drafts kept for looking most like the hearted. [{ item, seed }]
export function moreLike(fam, hearted, r, n = 18) {
  const parents = hearted.filter((h) => h.params && fam.spec);
  const out = [];
  if (parents.length) {
    for (let i = 0; i < n; i++) {
      const a = parents[Math.floor(r() * parents.length)];
      const others = parents.filter((x) => x !== a);
      const q = others.length && r() < 0.6 ? breedParams(fam.spec, a.params, others[Math.floor(r() * others.length)].params, r) : nudgeParams(fam.spec, a.params, r);
      const seed = 1 + Math.floor(r() * 99998);
      const item = draftOne(fam, seed, q);
      if (!item.error) out.push({ item, seed });
    }
    return out;
  }
  const pool = [];
  for (let i = 0; i < n * 3; i++) {
    const seed = 1 + Math.floor(r() * 99998);
    const item = draftOne(fam, seed);
    if (!item.error) pool.push({ item, seed, like: Math.max(...hearted.map((h) => likeness(item, h))) });
  }
  return pool.sort((a, b) => b.like - a.like).slice(0, n);
}

// ---------- writing files ----------
export const idFrom = (name) => (String(name ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'item').slice(0, 40);
// A name not taken yet: the base, or the base with 2, 3... (`taken`: a Set, or a function).
export function uniqueId(base, taken) {
  const has = typeof taken === 'function' ? taken : (k) => taken.has(k);
  const b = /^[a-z_]/.test(base) ? base : `p_${base}`;
  let id = b;
  for (let n = 2; has(id); n++) id = `${b}${n}`;
  return id;
}
// A value written out readably: objects in a list one to a line, and a list of objects that hold lists of objects
// (a background's layers and their shapes) as blocks of their own.
export function pretty(v, pad = '  ') {
  const deep = (o) => o && typeof o === 'object' && !Array.isArray(o) && Object.values(o).some((x) => Array.isArray(x) && x.some((y) => y && typeof y === 'object' && !Array.isArray(y)));
  if (Array.isArray(v) && v.some((o) => o && typeof o === 'object' && !Array.isArray(o))) {
    return `[\n${v.map((o) => `${pad}  ${deep(o) ? pretty(o, pad + '  ') : lit(o)},`).join('\n')}\n${pad}]`;
  }
  if (v && typeof v === 'object' && !Array.isArray(v)) {
    const lines = Object.entries(v)
      .filter(([k, x]) => x !== undefined && !k.startsWith('_'))
      .map(([k, x]) => `${pad}  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${(Array.isArray(x) && x.some((o) => o && typeof o === 'object' && !Array.isArray(o))) || deep(x) ? pretty(x, pad + '  ') : lit(x)},`);
    return `{\n${lines.join('\n')}\n${pad}}`;
  }
  return lit(v);
}
const WHAT = { prop: 'prop', background: 'background set', fx: 'effect' };
// A library item's own file (a kept draft): its theme's folder, props/, backgrounds/ or fx/.
export function libItemFile(item, kind, themeName) {
  const how = item.family ? `drafted by its generator (${item.family}, seed ${item.seed}) and kept` : 'saved';
  return `// ${item.name ?? item.id} (${themeName}): a ${WHAT[kind] ?? 'item'} ${how} in Tengu Studio's Library tool\n// (docs/library.md). The studio writes this file (never by hand).\nexport default ${pretty(item, '')};\n`;
}
// A name a module can import an item by.
export function identOf(id, text = '') {
  let base = String(id).replace(/[^A-Za-z0-9_$]/g, '_');
  if (!/^[A-Za-z_$]/.test(base)) base = `_${base}`;
  let k = base;
  for (let n = 2; new RegExp(`(^|[^\\w$])${k.replace(/\$/g, '\\$')}([^\\w$]|$)`).test(text); n++) k = `${base}_${n}`;
  return k;
}
// Which characters are code (1), not in a comment or a string (0): so nothing in a file's comments is ever edited.
export function codeMask(text) {
  const m = new Uint8Array(text.length).fill(1);
  for (let j = 0; j < text.length; j++) {
    const c = text[j];
    let end = -1;
    if (c === '"' || c === "'" || c === '`') {
      let k = j + 1;
      for (; k < text.length && text[k] !== c; k++) if (text[k] === '\\') k++;
      end = k;
    } else if (c === '/' && text[j + 1] === '/') end = text.indexOf('\n', j) < 0 ? text.length - 1 : text.indexOf('\n', j) - 1;
    else if (c === '/' && text[j + 1] === '*') end = text.indexOf('*/', j) < 0 ? text.length - 1 : text.indexOf('*/', j) + 1;
    if (end >= 0) {
      m.fill(0, j, end + 1);
      j = end;
    }
  }
  return m;
}
// The end of a bracket that opens at `i` (skipping strings and comments), or -1.
function closeOf(text, i) {
  const open = text[i];
  const shut = { '[': ']', '{': '}', '(': ')' }[open];
  let depth = 0;
  for (let j = i; j < text.length; j++) {
    const c = text[j];
    if (c === '"' || c === "'" || c === '`') {
      for (j++; j < text.length && text[j] !== c; j++) if (text[j] === '\\') j++;
      continue;
    }
    if (c === '/' && text[j + 1] === '/') {
      j = text.indexOf('\n', j);
      if (j < 0) return -1;
      continue;
    }
    if (c === '/' && text[j + 1] === '*') {
      j = text.indexOf('*/', j);
      if (j < 0) return -1;
      j++;
      continue;
    }
    if (c === '[' || c === '{' || c === '(') depth++;
    else if (c === ']' || c === '}' || c === ')') {
      depth--;
      if (depth === 0) return c === shut ? j : -1;
    }
  }
  return -1;
}
// One more entry at the end of the list that opens at `at` ('['), written the way the list is written (one to a
// line, or all on one line).
function appendTo(text, at, entry) {
  const end = closeOf(text, at);
  if (end < 0) return null;
  const inner = text.slice(at + 1, end);
  if (!inner.trim()) return `${text.slice(0, at + 1)}${entry}${text.slice(end)}`;
  if (inner.includes('\n')) {
    const lines = inner.split('\n').filter((l) => l.trim());
    const indent = /^\s*/.exec(lines[lines.length - 1])[0];
    const before = inner.replace(/\s*$/, '');
    const comma = /,\s*$/.test(before) || /,\s*(\/\/[^\n]*)?$/.test(before) ? '' : ',';
    const tail = inner.slice(before.length);
    return `${text.slice(0, at + 1)}${before}${comma}\n${indent}${entry},${tail.includes('\n') ? tail : `\n${tail}`}${text.slice(end)}`;
  }
  const trimmed = inner.replace(/\s*$/, '');
  const sep = trimmed.endsWith(',') ? ' ' : ', ';
  return `${text.slice(0, at + 1)}${trimmed}${sep}${entry}${inner.slice(trimmed.length)}${text.slice(end)}`;
}
// A theme's index with one more item: its import after the last import, its name at the end of the theme's list
// (`items: { props: [...] }`, or the list the key names: `props: PROPS` and `const PROPS = [...]`). The rest of the
// file is left exactly as it was written. -> { ok, text } or { ok: false, why }
export function addToIndex(text, { ident, path, list }) {
  if (new RegExp(`from\\s+['"]${path.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}['"]`).test(text)) return { ok: false, why: `it's in the list already (${path})` };
  const line = `import ${ident} from '${path}';`;
  // (after the last import, or after the comments at the top)
  let out;
  const mask0 = codeMask(text);
  const imports = [...text.matchAll(/^import\s[\s\S]*?from\s+['"][^'"]+['"];?[ \t]*$/gm)].filter((m) => mask0[m.index]);
  if (imports.length) {
    const m = imports[imports.length - 1];
    out = `${text.slice(0, m.index + m[0].length)}\n${line}${text.slice(m.index + m[0].length)}`;
  } else {
    const head = /^(\s*\/\/[^\n]*\n|\s*\/\*[\s\S]*?\*\/\s*\n)*/.exec(text)[0];
    out = `${head}${line}\n${text.slice(head.length)}`;
  }
  // (the list: `props: [`, or `props: NAME` with `NAME = [` somewhere, or `props,` with `props = [`)
  const mask = codeMask(out);
  // (the first match that's code, not in a comment or a string)
  const find = (re) => {
    const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`);
    let m;
    while ((m = g.exec(out))) if (mask[m.index + m[0].length - 1]) return m;
    return null;
  };
  const key = new RegExp(`(^|[\\s{,])${list}\\s*:\\s*`, 'g');
  let m;
  let at = -1;
  while ((m = key.exec(out))) {
    if (!mask[m.index + m[0].length - 1]) continue;
    const after = m.index + m[0].length;
    if (out[after] === '[') {
      at = after;
      break;
    }
    const name = /^[A-Za-z_$][\w$]*/.exec(out.slice(after))?.[0];
    if (name) {
      const def = find(new RegExp(`(?:const|let|var)\\s+${name}\\s*=\\s*\\[`));
      if (def) {
        at = def.index + def[0].length - 1;
        break;
      }
    }
  }
  if (at < 0) {
    const short = find(new RegExp(`(?:const|let|var)\\s+${list}\\s*=\\s*\\[`));
    if (short && find(new RegExp(`[{,]\\s*${list}\\s*[,}]`))) at = short.index + short[0].length - 1;
  }
  if (at < 0) {
    // (no such list yet: put one in the theme's items)
    const items = find(/(^|[\s{,])items\s*:\s*\{/);
    if (!items) return { ok: false, why: `its index has no items { ${list}: [...] } I can find` };
    const brace = items.index + items[0].length - 1;
    out = `${out.slice(0, brace + 1)} ${list}: [${ident}],${out.slice(brace + 1)}`;
    return { ok: true, text: out };
  }
  const done = appendTo(out, at, ident);
  return done ? { ok: true, text: done } : { ok: false, why: `its ${list} list doesn't close where I can find it` };
}

// The game's ramp names for a theme's own ramps when an item goes into the game: "<theme>_<ramp>" (the theme's
// name first, so two themes' "grass" stay two ramps), a number after it when that name is taken by other colours.
export function gameRampNames(names, theme, palette, has) {
  const slug = theme.replace(/^_+/, '');
  const map = {};
  const add = {};
  for (const n of names) {
    if (!palette[n]) continue;
    const base = n.startsWith(`${slug}_`) || n.startsWith(slug) ? n.replace(/[^A-Za-z0-9_]/g, '_') : `${slug}_${n}`.replace(/[^A-Za-z0-9_]/g, '_');
    let name = base;
    for (let k = 2; ; k++) {
      const there = has(name);
      if (!there || JSON.stringify(there) === JSON.stringify(palette[n])) break;
      name = `${base}${k}`;
    }
    map[n] = name;
    if (!has(name)) add[name] = palette[n];
  }
  return { map, add };
}
// A library prop as a game piece: the piece format with the theme's ramps renamed to their game names, its colour
// variation as its own colours, where it came from; the library's drafting fields left behind.
export function gamePiece(prop, { id, theme, a, b, map = {} }) {
  const out = renameRamps(copy(prop), map);
  if (a) out.main = map[a] ?? a;
  if (b) out.accent = map[b] ?? b;
  const { seed, family, params, variantOf, theme: _t, detail, ...rest } = out;
  void seed;
  void family;
  void params;
  void _t;
  void detail;
  const data = { ...rest, id, from: { theme, id: prop.id, ...(variantOf ? { variantOf } : {}) } };
  if (!data.cat) data.cat = 'Library';
  return data;
}
// An effect from the library for the game: the effect format, where it came from.
export function gameFx(fx, { id, theme }) {
  const { seed, family, params, theme: _t, ...rest } = copy(fx);
  void seed;
  void family;
  void params;
  void _t;
  return { ...rest, id, from: { theme, id: fx.id } };
}
// A background set for the game (src/data/backdrops: no painter reads these yet): the set with its ramps renamed,
// and `look`, its colours as a map's look takes them now (sky: top, middle, horizon; far, mid, midTrim), by hour.
export function gameBackdrop(bg, { id, theme, map = {}, rampOf }) {
  const out = renameRamps(copy(bg), map);
  const { seed, family, params, theme: _t, ...rest } = out;
  void seed;
  void family;
  void params;
  void _t;
  const look = {};
  const day = bgIn(out, 'all');
  const far = day.layers[0];
  const mid = day.layers[Math.min(day.layers.length - 1, Math.max(1, Math.floor(day.layers.length / 2)))];
  for (const h of HOURS) {
    const sky = skyThree(skyAt(out, h));
    const tint = hourLight(out, h);
    const lit = (c) => (tint.tint ? mixHex(c, tint.tint, Math.min(0.85, tint.k)) : c);
    const farC = far ? lit(mixHex(rampOf(far.main ?? far.shapes?.[0]?.ramp)[1], sky[1], hazeOf(far))) : sky[2];
    const midR = mid ? rampOf(mid.main ?? mid.shapes?.[0]?.ramp) : null;
    look[h] = { sky, far: farC, mid: midR ? lit(mixHex(midR[1], sky[1], hazeOf(mid))) : farC, midTrim: midR ? lit(midR[2]) : farC };
  }
  return { ...rest, id, from: { theme, id: bg.id }, look };
}

// The studio's own file formats, written exactly as the Art, Effects and Colours tools write them.
export function pieceFile(data, themeName) {
  return `// ${data.name}: a piece from the art library (${themeName}, docs/library.md), added to the game in Tengu Studio's\n// Library tool; painted by render/roompieces/made.js. The studio writes this file (never by hand).\nexport default ${pretty(data, '')};\n`;
}
export function piecesIndex(ids) {
  const list = [...new Set(ids)].sort();
  return `// Every piece painted in Tengu Studio's art editor (docs/studio.md, "Art"), by id: its shapes and how each is\n// painted (render/roompieces/made.js paints them; the Room tool places them like any piece). The studio writes\n// these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MADE = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`;
}
export function palettesFile(edits) {
  const list = Object.entries(edits);
  return `// Colour ramps edited or added in Tengu Studio's colour editor (docs/studio.md, "Colours"), by name: five\n// colours from lit to deep (the deepest is the material's own soft ink). Laid over the game's own ramps\n// (render/roompieces/paint.js RAMP). The studio writes this file (never by hand).\n\nexport const PALETTE_EDITS = {${list.length ? `\n${list.map(([k, v]) => `  ${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(v)},`).join('\n')}\n` : ''}};\n`;
}
export function fxFile(data, themeName) {
  return `// ${data.name}: an effect from the art library (${themeName}, docs/library.md), added to the game in Tengu Studio's\n// Library tool; drawn by render/madefx.js, played by world/madefx.js playMadeFx. The studio writes this file (never\n// by hand).\nexport default ${pretty(data, '')};\n`;
}
export function fxIndex(ids) {
  const list = [...new Set(ids)].sort();
  return `// Effects made in Tengu Studio's effects editor (docs/studio.md, "Effects"), by id: { name, dur, layers }\n// (render/madefx.js draws them; world/madefx.js plays one). The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const MADE_FX = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`;
}
export function backdropFile(data, themeName) {
  return `// ${data.name}: a background set from the art library (${themeName}, docs/library.md), added to the game in\n// Tengu Studio's Library tool. Nothing draws whole sets yet (maps paint their skies and backdrops in code:\n// render/scenery.js); \`look\` is its colours by hour as a map's look takes them now. The studio writes this file.\nexport default ${pretty(data, '')};\n`;
}
export function backdropsIndex(ids) {
  const list = [...new Set(ids)].sort();
  return `// Background sets added to the game from the art library (docs/library.md) in Tengu Studio's Library tool, by id:\n// layered skies and silhouettes for every hour and season. Nothing draws these yet: maps paint their skies and\n// backdrops in code (render/scenery.js, a map's look: sky, far, mid), so each set carries \`look\`, the colours a\n// map's look can take now, until a painter for whole sets is written. The studio writes these files (never by hand).\n${list.map((k) => `import ${k} from './${k}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const BACKDROP_SETS = {${list.length ? ` ${list.join(', ')} ` : ''}};\n`;
}
// The ids a folder's listing holds (its <id>.js files but the index).
export const idsIn = (files) => (files ?? []).filter((f) => !f.dir && /^[A-Za-z_$][\w$]*\.js$/.test(f.name) && f.name !== 'index.js').map((f) => f.name.slice(0, -3));
export { LISTS };
