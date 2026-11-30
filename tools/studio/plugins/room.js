// Room: dress a room. Pieces from the library (render/roompieces/: the finishing kit, furniture, story things,
// the foreground frame) placed in three layers (back: on the wall; mid: over the room's own props; front: in
// front of everyone), lights (warm and cool pools, shade, shafts) and life (dust in the light). Click a piece
// in the library, then click in the view to put it there. Click to pick, drag to move (it settles onto the
// floor or a shelf it's near; Shift: on a 10 grid), every setting in the panel. Saved into the game's data
// (data/rooms/<map>.js), drawn by the game from cached pictures (render/roomsheet.js).
import { ROOMS } from '../../../src/data/rooms/index.js';
import { KITS } from '../../../src/data/studio/kits.js';
import { PIECE_KINDS, PIECE_CATS, paramsOf } from '../../../src/render/roompieces/index.js';
import { PALETTES, ramp } from '../../../src/render/roompieces/paint.js';
import { itemBounds, itemPiece, roomLights, drawItem } from '../../../src/render/roomsheet.js';
import { drawPiece } from '../../../src/render/bossart/kit.js';
import { navOf } from '../../../src/world/nav.js';
import { section, row, slider, toggle, picker, button, buttons, note, facts, text, h } from '../core/ui.js';
import { dressRoom, dressScore, DRESS_PALETTES } from '../core/dress.js';
import { search, rngOf } from '../core/gen.js';
import { CHECKS, runChecks, drawArt } from '../core/checks.js';
import { detailEdges, detailScore } from '../core/detail.js';

// (the dressing checks the dresser's options are judged by, before their pictures are drawn)
const DRESS_CHECKS = new Set(['grounded', 'stamped', 'light-sources', 'floor-clutter', 'dressed']);
// Paints that belong together: a kit's variation keeps each piece in its own family.
const FAMILY = [['walnut', 'oak', 'heart', 'bark'], ['plum', 'indigo', 'rose', 'sage', 'lavender', 'moss'], ['brass', 'iron'], ['paper', 'cream', 'wax'], ['night']];
const familyOf = (name) => FAMILY.find((f) => f.includes(name)) ?? [name];

const LAYERS = ['back', 'mid', 'front'];
const LAYER_NAMES = { back: 'Back (on the wall)', mid: 'Middle (over the props)', front: 'Front (before everyone)' };
const clone = (o) => JSON.parse(JSON.stringify(o));
const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k.startsWith('_') ? undefined : v)));

function emptySheet(id) {
  return { map: id, version: 1, layers: { back: [], mid: [], front: [] }, lights: [], life: [] };
}

// The floor's busy spots in the room's own art (a painted rug, a hearth's stones), as [{ x, y }] (40 px columns
// of the floor strip): columns that don't look like most of the floor (colours most columns don't have, or a
// different texture: lighter, darker, more or fewer edges). Patterned floors, boards or a checker, look the same
// all along. The dresser lays no rug over them.
export function busyFloorOf(map, art) {
  const W = art.width;
  const H = art.height;
  const gy = map.groundY ?? 300;
  // (the strip a rug lies on: from the walking line down, in front of everyone's feet)
  const y0 = Math.max(0, Math.round(gy));
  const y1 = Math.min(H, Math.round(gy + 34));
  if (y1 <= y0 + 2 || W < 200) return [];
  const d = art.getContext('2d', { willReadFrequently: true }).getImageData(0, y0, W, y1 - y0).data;
  const q = (i) => ((d[i] >> 4) << 8) | ((d[i + 1] >> 4) << 4) | (d[i + 2] >> 4);
  const lum = (i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
  const cols = [];
  for (let cx = 0; cx * 40 < W; cx++) {
    const hist = new Map();
    let all = 0;
    let L = 0;
    let gr = 0;
    for (let y = 0; y < y1 - y0 - 1; y++) {
      for (let x = cx * 40; x < Math.min(W - 1, cx * 40 + 40); x++) {
        const i = (y * W + x) * 4;
        const v = lum(i);
        all++;
        L += v;
        gr += Math.abs(lum(i + 4) - v) + Math.abs(lum(i + W * 4) - v);
        const k = q(i);
        hist.set(k, (hist.get(k) ?? 0) + 1);
      }
    }
    if (all) cols.push({ x: cx * 40, hist, all, L: L / all, gr: gr / all });
  }
  // (the floor's own colours: those at least half the columns have)
  const seenIn = new Map();
  for (const c of cols) for (const [k, n] of c.hist) if (n / c.all > 0.02) seenIn.set(k, (seenIn.get(k) ?? 0) + 1);
  const known = new Set([...seenIn].filter(([, n]) => n >= cols.length * 0.5).map(([k]) => k));
  const med = (k) => {
    const v = cols.map((c) => c[k]).sort((a, b) => a - b);
    return v[Math.floor(v.length / 2)] ?? 0;
  };
  const refL = med('L');
  const refG = med('gr');
  return cols
    .filter((c) => {
      let odd = 0;
      for (const [k, n] of c.hist) if (!known.has(k)) odd += n;
      return odd / c.all > 0.3 || Math.abs(c.L - refL) > 0.07 || (refG > 0.01 && (c.gr / refG < 0.6 || c.gr / refG > 1.67));
    })
    .map((c) => ({ x: c.x, y: y0 }));
}

// Where a ledge's drawn body ends under (x, top), measured in the room's own art (no dressing): looking down the
// column from its top until the colour is the wall's behind it again (the wall sampled just over the ledge).
export function undersideFinder(S, map) {
  const id = map.id;
  const was = ROOMS[id];
  delete ROOMS[id];
  let art;
  try {
    art = drawArt(map, S.t, { light: false });
  } finally {
    if (was) ROOMS[id] = was;
  }
  const W = art.width;
  const H = art.height;
  const d = art.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
  const at = (x, y) => {
    const i = (Math.max(0, Math.min(H - 1, Math.round(y))) * W + Math.max(0, Math.min(W - 1, Math.round(x)))) * 4;
    return [d[i], d[i + 1], d[i + 2]];
  };
  const far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  return (x, top) => {
    const wall = at(x, top - 12);
    let run = 0;
    for (let y = top + 4; y < top + 90; y++) {
      if (far(at(x, y), wall) < 34) {
        if (++run >= 3) return y - 3;
      } else run = 0;
    }
    return top + 14;
  };
}

// Whether the dressing's back layer shows in this room: a wide board laid in it, and the room drawn with and
// without it. (Rooms whose own art paints the walls after the back layer hide it.)
function backSeen(S, map, keep) {
  const W = map.width ?? 640;
  const gy = map.groundY ?? 300;
  const id = map.id;
  const was = ROOMS[id];
  const draw = (sheet) => {
    if (sheet) ROOMS[id] = sheet;
    else delete ROOMS[id];
    const art = drawArt(map, S.t, { light: false });
    const c = document.createElement('canvas');
    c.width = 160;
    c.height = Math.max(1, Math.round((160 * art.height) / art.width));
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(art, 0, 0, c.width, c.height);
    return g.getImageData(0, 0, c.width, c.height).data;
  };
  try {
    const base = keep ? structuredClone(keep) : { map: id, version: 1, layers: { back: [], mid: [], front: [] }, lights: [], life: [] };
    const a = draw(base);
    const probe = structuredClone(base);
    probe.layers.back.push({ id: '_probe', piece: 'wallboards', x: W / 2, y: gy - 60, p: { w: W - 40, h: 120, board: 24, wood: 'walnut', tone: 0.3 } });
    const b = draw(probe);
    let diff = 0;
    for (let i = 0; i < a.length; i += 4) diff += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]);
    return diff / (a.length / 4) > 2;
  } catch {
    return true;
  } finally {
    if (was) ROOMS[id] = was;
    else delete ROOMS[id];
  }
}
// Where a thing lives in the sheet: { list, kind: 'item'|'light'|'life', layer }.
function ownerOf(sh, obj) {
  for (const L of LAYERS) if (sh.layers[L].includes(obj)) return { list: sh.layers[L], kind: 'item', layer: L };
  if (sh.lights.includes(obj)) return { list: sh.lights, kind: 'light' };
  if (sh.life.includes(obj)) return { list: sh.life, kind: 'life' };
  return null;
}
function nextId(sh, base) {
  let n = 0;
  const all = [...LAYERS.flatMap((L) => sh.layers[L]), ...sh.lights, ...sh.life];
  for (const o of all) {
    const m = String(o.id ?? '').match(/(\d+)$/);
    if (m) n = Math.max(n, Number(m[1]));
  }
  return `${base}${n + 1}`;
}
// The file a sheet is saved as.
function sheetFile(map, sh) {
  const body = JSON.stringify(strip(sh), (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), 2);
  return `// ${map.name ?? map.id} (data/maps.js ${map.id}): its dressing, made in Tengu Studio (docs/studio.md).\nexport default ${body};\n`;
}
function indexFile(ids) {
  const list = [...ids].sort();
  return `// Every room dressed in Tengu Studio (docs/studio.md), by map id: its placed pieces (layers back, mid, front),\n// its lights and its life. render/roomsheet.js draws them; the studio writes these files (never by hand).\n${list.map((id) => `import ${id} from './${id}.js';`).join('\n')}\n\nexport const ROOMS = { ${list.join(', ')} };\n`;
}

// The saved kits' file (studio data: data/studio/kits.js).
function kitFile(kits) {
  const body = JSON.stringify(strip(kits), (k, v) => (typeof v === 'number' ? Math.round(v * 100) / 100 : v), 2);
  return `// Saved kits: groups of room pieces with their lights and dust, put down together in Tengu Studio's Room tool\n// (docs/studio.md). Studio data only (the game never reads it: a placed kit's pieces are copied into the room).\n// The studio writes this file (never by hand).\nexport const KITS = ${body};\n`;
}
const kitIdOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'kit';
const RESTS_ON = new Set(['floor', 'shelf']);
// A kit's things placed with their anchor at (x, y), mirrored or not: [{ list: 'item'|'light'|'life', layer, o }].
function kitAt(kit, x, y, flip) {
  const f = flip ? -1 : 1;
  const out = [];
  for (const it of kit.items ?? []) {
    const o = clone(it);
    delete o.dx;
    delete o.dy;
    delete o.layer;
    o.x = Math.round(x + f * it.dx);
    o.y = Math.round(y + it.dy);
    if (flip) o.flip = !it.flip || undefined;
    if (flip && o.rot) o.rot = -o.rot;
    out.push({ list: 'item', layer: it.layer ?? PIECE_KINDS[it.piece]?.layer ?? 'mid', o });
  }
  for (const [list, src] of [['light', kit.lights ?? []], ['life', kit.life ?? []]]) {
    for (const L of src) {
      const o = clone(L);
      delete o.dx;
      delete o.dy;
      o.x = Math.round(x + f * L.dx - (flip && o.kind === 'motes' ? o.w ?? 0 : 0));
      o.y = Math.round(y + L.dy);
      if (flip && o.angle) o.angle = -o.angle;
      out.push({ list, o });
    }
  }
  return out;
}

// A light's or a life's handle: hit within its centre.
function lightHit(L, x, y) {
  if (L.kind === 'shaft') return Math.hypot(x - L.x, y - L.y) < 12;
  if (L.kind === 'motes') return x >= L.x && x <= L.x + L.w && y >= L.y && y <= L.y + L.h;
  return Math.hypot(x - L.x, y - L.y) < Math.max(10, (L.r ?? 40) * 0.18);
}

export default {
  id: 'room',
  name: 'Room',
  icon: '▦',
  group: 'edit',
  order: 10,
  hint: 'dress a room: pieces, lights, dust; drag, adjust, save',
  init(S) {
    this.sel = [];
    this.placing = null;
    this.hover = null;
    this.drag = null;
    this.clip = null;
    this.dirty = new Set();
    this.hide = S.store.get('room:hide', {});
    this.lock = S.store.get('room:lock', {});
    this.guides = S.store.get('room:guides', false);
    this.cat = S.store.get('room:cat', PIECE_CATS[0]);
    this.thumbs = new Map();
    this.marquee = null; // a box being dragged round things to pick them
    this.kitFlip = false; // a kit being put down mirrored (M)
    this.kitVary = S.store.get('room:kitVary', true); // each kit put down a little different (new variations)
    this.kitName = '';
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty.size) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    S.on('map', () => {
      this.sel = [];
      this.placing = null;
    });
  },
  sheet(S) {
    return ROOMS[S.map.id] ?? null;
  },
  touch(S) {
    this.dirty.add(S.map.id);
    S.status(`${S.map.name ?? S.map.id}  ·  unsaved changes`);
    S.redraw();
  },
  // ---------- editing, every change through the history ----------
  edit(S, label, fn, merge) {
    const sh = this.sheet(S);
    const before = clone(strip(sh));
    fn(sh);
    const after = clone(strip(sh));
    const id = S.map.id;
    const apply = (state) => {
      const live = ROOMS[id];
      // (keep the same objects where ids match, so a selection survives an undo)
      for (const k of Object.keys(live)) delete live[k];
      Object.assign(live, clone(state));
      this.sel = [];
      this.touch(S);
      if (S.open === 'room') S.refreshPanel();
    };
    S.history.record({ label, merge, do: () => apply(after), undo: () => apply(before) });
    this.touch(S);
  },
  start(S) {
    ROOMS[S.map.id] = emptySheet(S.map.id);
    this.touch(S);
    S.refreshPanel();
  },
  add(S, pieceId, x, y) {
    const def = PIECE_KINDS[pieceId];
    let made = null;
    this.edit(S, `Placed ${def.name}`, (sh) => {
      made = { id: nextId(sh, pieceId), piece: pieceId, x: Math.round(x), y: Math.round(y) };
      if (def.rests === 'hang') made.sway = 3;
      // (a piece made by a generator, a sign say, goes down with its own settings)
      if (this.placingP && this.placing === pieceId) made.p = structuredClone(this.placingP);
      sh.layers[def.layer ?? 'mid'].push(made);
    });
    this.sel = [made];
    S.refreshPanel();
  },
  addLight(S, kind, x, y) {
    let made = null;
    this.edit(S, `Placed a ${kind}`, (sh) => {
      made = kind === 'shaft' ? { id: nextId(sh, 'shaft'), kind, x, y, w: 70, len: 260, angle: 0, spread: 1.7, c: '#d8d4ff', k: 0.2 } : kind === 'shade' ? { id: nextId(sh, 'shade'), kind, x, y, w: 260, h: 200, c: '#140c1c', k: 0.35 } : kind === 'motes' ? { id: nextId(sh, 'motes'), kind, x: x - 60, y: y - 100, w: 120, h: 200, n: 14, size: 2.2, speed: 1, k: 0.7 } : { id: nextId(sh, 'pool'), kind: 'pool', x, y, r: 90, c: '#ffc878', k: 0.35, flicker: 0, src: '' };
      (kind === 'motes' ? sh.life : sh.lights).push(made);
    });
    this.sel = [made];
    S.refreshPanel();
  },
  remove(S) {
    if (!this.sel.length) return;
    const ids = new Set(this.sel.map((o) => o.id));
    this.edit(S, `Deleted ${this.sel.length}`, (sh) => {
      for (const L of LAYERS) sh.layers[L] = sh.layers[L].filter((o) => !ids.has(o.id));
      sh.lights = sh.lights.filter((o) => !ids.has(o.id));
      sh.life = sh.life.filter((o) => !ids.has(o.id));
    });
    this.sel = [];
    S.refreshPanel();
  },
  duplicate(S, dx = 16, dy = 0, from = this.sel) {
    if (!from.length) return;
    const made = [];
    const src = from.map((o) => ({ o: clone(strip(o)), own: ownerOf(this.sheet(S), o) ?? { kind: o.kind === 'motes' ? 'life' : o.kind ? 'light' : 'item', layer: PIECE_KINDS[o.piece]?.layer ?? 'mid' } }));
    this.edit(S, `Copied ${from.length}`, (sh) => {
      for (const { o, own } of src) {
        const c = { ...clone(o), id: nextId(sh, o.piece ?? o.kind), x: o.x + dx, y: o.y + dy };
        if (c.p?.seed != null) c.p.seed = (c.p.seed % 97) + 1;
        (own.kind === 'item' ? sh.layers[own.layer] : own.kind === 'light' ? sh.lights : sh.life).push(c);
        made.push(c);
      }
    });
    this.sel = made;
    S.refreshPanel();
  },
  reorder(S, how) {
    if (this.sel.length !== 1) return;
    const sh = this.sheet(S);
    const own = ownerOf(sh, this.sel[0]);
    if (!own) return;
    const id = this.sel[0].id;
    this.edit(S, 'Reordered', (s2) => {
      const list = own.kind === 'item' ? s2.layers[own.layer] : own.kind === 'light' ? s2.lights : s2.life;
      const i = list.findIndex((o) => o.id === id);
      const [o] = list.splice(i, 1);
      const j = how === 'top' ? list.length : how === 'bottom' ? 0 : Math.max(0, Math.min(list.length, i + (how === 'up' ? 1 : -1)));
      list.splice(j, 0, o);
    });
    this.sel = [this.findById(S, id)].filter(Boolean);
  },
  findById(S, id) {
    const sh = this.sheet(S);
    return [...LAYERS.flatMap((L) => sh.layers[L]), ...sh.lights, ...sh.life].find((o) => o.id === id) ?? null;
  },
  set(S, obj, patch, label, merge) {
    const id = obj.id;
    this.edit(S, label, () => {
      const o = this.findById(S, id);
      for (const [k, v] of Object.entries(patch)) {
        if (k.startsWith('p.')) (o.p ??= {})[k.slice(2)] = v;
        else if (v === undefined) delete o[k];
        else o[k] = v;
      }
    }, merge);
    this.sel = [this.findById(S, id)].filter(Boolean);
  },
  moveLayer(S, obj, layer) {
    const id = obj.id;
    this.edit(S, `To the ${layer} layer`, (sh) => {
      const own = ownerOf(sh, this.findById(S, id));
      const i = own.list.findIndex((o) => o.id === id);
      const [o] = own.list.splice(i, 1);
      sh.layers[layer].push(o);
    });
    this.sel = [this.findById(S, id)].filter(Boolean);
    S.refreshPanel();
  },
  // ---------- kits ----------
  // The things picked, saved as a kit: their places kept relative to an anchor (the middle of the group, on the
  // floor its lowest standing piece stands on), so it can be put down anywhere.
  async makeKit(S, name) {
    const sh = this.sheet(S);
    const things = this.sel.filter((o) => ownerOf(sh, o));
    name = String(name ?? '').trim();
    if (things.length < 2 || !name) return S.log('A kit needs a name and two things or more picked.', 'warn');
    const items = things.filter((o) => o.piece);
    const boxes = [...items.map(itemBounds), ...things.filter((o) => !o.piece).map((o) => [o.x, o.y, o.x + (o.w ?? 0), o.y + (o.h ?? 0)])];
    const ax = Math.round((Math.min(...boxes.map((b) => b[0])) + Math.max(...boxes.map((b) => b[2]))) / 2);
    const floorYs = items.filter((o) => RESTS_ON.has(PIECE_KINDS[o.piece]?.rests)).map((o) => o.y);
    const ay = Math.round(floorYs.length ? Math.max(...floorYs) : Math.max(...boxes.map((b) => b[3])));
    const rel = (o) => {
      const c = clone(strip(o));
      delete c.id;
      delete c.x;
      delete c.y;
      return { ...c, dx: o.x - ax, dy: o.y - ay };
    };
    const kit = {
      name,
      from: S.map.id,
      floor: floorYs.length > 0,
      items: items.map((o) => ({ layer: ownerOf(sh, o).layer, ...rel(o) })),
      lights: things.filter((o) => ownerOf(sh, o).kind === 'light').map(rel),
      life: things.filter((o) => ownerOf(sh, o).kind === 'life').map(rel),
    };
    let id = kitIdOf(name);
    for (let n = 2; KITS[id]; n++) id = `${kitIdOf(name)}${n}`;
    KITS[id] = kit;
    const r = await S.api.save('src/data/studio/kits.js', kitFile(KITS));
    if (!r.ok) {
      delete KITS[id];
      return S.log(`Couldn't save the kit: ${r.why}`, 'err');
    }
    this.kitName = '';
    this.cat = 'Kits';
    S.store.set('room:cat', 'Kits');
    S.log(`Saved the kit "${name}": ${items.length} pieces${kit.lights.length ? `, ${kit.lights.length} lights` : ''}${kit.life.length ? `, ${kit.life.length} dust` : ''}`, 'ok');
    S.refreshPanel();
  },
  async deleteKit(S, id) {
    const kit = KITS[id];
    if (!kit) return;
    delete KITS[id];
    const r = await S.api.save('src/data/studio/kits.js', kitFile(KITS));
    if (!r.ok) {
      KITS[id] = kit;
      return S.log(`Couldn't delete the kit: ${r.why}`, 'err');
    }
    this.thumbs.delete(`kit:${id}`);
    if (this.placing === `kit:${id}`) this.placing = null;
    S.log(`Deleted the kit "${kit.name}"`, 'ok');
    S.refreshPanel();
  },
  // Where a kit put down at the pointer stands: its floor pieces on the floor (or shelf) under the pointer.
  kitSpot(S, kit, x, y) {
    const first = (kit.items ?? []).find((it) => RESTS_ON.has(PIECE_KINDS[it.piece]?.rests));
    if (!first || !kit.floor) return [Math.round(x), Math.round(y)];
    return this.settle(S, { piece: first.piece }, x, y, false);
  },
  placeKit(S, id, x, y) {
    const kit = KITS[id];
    if (!kit) return;
    const [ax, ay] = this.kitSpot(S, kit, x, y);
    const made = [];
    this.edit(S, `Placed the kit "${kit.name}"`, (sh) => {
      for (const { list, layer, o } of kitAt(kit, ax, ay, this.kitFlip)) {
        o.id = nextId(sh, o.piece ?? o.kind);
        // (a new variation of each piece, so two of the same kit are never stamped copies)
        // (one with no variations of its own a little bigger or smaller: two lanterns, not one lantern twice)
        if (this.kitVary && o.p?.seed != null) o.p.seed = ((o.p.seed * 7 + made.length * 31 + Math.floor(Math.random() * 400)) % 997) + 1;
        else if (this.kitVary && o.piece && PIECE_KINDS[o.piece]?.cat !== 'Structure') o.s = Math.round((o.s ?? 1) * [0.9, 0.94, 1.06, 1.1][Math.floor(Math.random() * 4)] * 100) / 100;
        (list === 'item' ? sh.layers[layer] : list === 'light' ? sh.lights : sh.life).push(o);
        made.push(o.id);
      }
    });
    this.sel = made.map((mid) => this.findById(S, mid)).filter(Boolean);
    S.refreshPanel();
  },
  kitThumb(id) {
    const key = `kit:${id}`;
    if (this.thumbs.has(key)) return this.thumbs.get(key);
    const kit = KITS[id];
    const c = h('canvas', { width: 120, height: 84, class: 'pthumb' });
    const g = c.getContext('2d');
    g.fillStyle = '#2a2036';
    g.fillRect(0, 0, 120, 84);
    const placed = kitAt(kit, 0, 0, false);
    const boxes = placed.filter((q) => q.list === 'item').map((q) => itemBounds(q.o));
    if (boxes.length) {
      const [a, b, cc, d] = [Math.min(...boxes.map((q) => q[0])), Math.min(...boxes.map((q) => q[1])), Math.max(...boxes.map((q) => q[2])), Math.max(...boxes.map((q) => q[3]))];
      const k = Math.min(112 / Math.max(1, cc - a), 78 / Math.max(1, d - b));
      g.setTransform(k, 0, 0, k, 60 - ((a + cc) / 2) * k, 42 - ((b + d) / 2) * k);
      try {
        for (const layer of LAYERS) for (const q of placed) if (q.list === 'item' && q.layer === layer) drawItem(g, q.o, 0);
      } catch {
        g.setTransform(1, 0, 0, 1, 0, 0);
        g.fillStyle = '#ff7d8d';
        g.fillText('!', 56, 46);
      }
    }
    this.thumbs.set(key, c);
    return c;
  },
  async save(S) {
    const sh = this.sheet(S);
    if (!sh) return;
    const r = await S.api.save(`src/data/rooms/${S.map.id}.js`, sheetFile(S.map, sh));
    if (!r.ok) return S.log(`Couldn't save: ${r.why}`, 'err');
    const r2 = await S.api.save('src/data/rooms/index.js', indexFile(Object.keys(ROOMS)));
    if (!r2.ok) return S.log(`Saved the room, but not the list of rooms: ${r2.why}`, 'err');
    this.dirty.delete(S.map.id);
    S.log(`Saved ${S.map.name ?? S.map.id}'s dressing (${r.bytes} bytes)`, 'ok');
    S.status(`${S.map.name ?? S.map.id}  ·  saved`);
  },
  // ---------- the dresser and the room's other generators ----------
  // Five dressed rooms to pick from: many drafted (core/dress.js), judged by the dressing checks and how they're
  // composed, the best five drawn as pictures of the room. The plain spots of the room's own art (the checker's
  // bare-wall cells) are where small wall stories go.
  async dressOptions(S) {
    const map = S.map;
    const id = map.id;
    this.dressing = { busy: 'Looking at the room...', options: [] };
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 30));
    const had = ROOMS[id];
    const keep = this.dressOpts.keep && had ? had : null;
    let bare = null;
    let seen = null;
    let busyFloor = [];
    let wallLayer = 'back';
    try {
      if (!keep) delete ROOMS[id];
      const res = await runChecks(S);
      bare = res.heat;
      seen = res.seen;
      busyFloor = busyFloorOf(map, drawArt(map, S.t, { light: false }));
      // (some rooms paint their own walls over the dressing's back layer: then wall pieces go up a layer)
      if (!backSeen(S, map, keep)) wallLayer = 'mid';
    } finally {
      if (had) ROOMS[id] = had;
      else delete ROOMS[id];
    }
    this.dressing.busy = 'Dressing it sixty ways...';
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 30));
    const surfaces = navOf(map).surfaces;
    const checks = CHECKS.filter((c) => c.kind === 'data' && DRESS_CHECKS.has(c.id));
    const o = { ...this.dressOpts, bare, seen, keep, busyFloor, wallLayer };
    // (sixty drafted, the best of each different dressing kept: two seeds can come out the same in a room with
    // little plain wall)
    const all = search(60, (s) => dressRoom(map, surfaces, s, o), (sh) => dressScore(map, sh, { checks, surfaces, bare, full: o.full }), { keep: 60, seed0: this.dressSeed });
    const sigs = new Set();
    const best = [];
    for (const b of all) {
      const sig = ['back', 'mid', 'front'].map((L) => b.o.layers[L].map((it) => `${it.piece}@${Math.round(it.x / 20)},${Math.round(it.y / 20)}`).join(' ')).join('|');
      if (sigs.has(sig)) continue;
      sigs.add(sig);
      best.push(b);
      if (best.length >= 5) break;
    }
    const added = (b) => ['back', 'mid', 'front'].reduce((n, L) => n + b.o.layers[L].length, 0) - (keep ? ['back', 'mid', 'front'].reduce((n, L) => n + keep.layers[L].length, 0) : 0);
    const little = !best.length || Math.max(...best.map(added)) <= 1;
    const options = [];
    for (const b of best) {
      ROOMS[id] = b.o;
      const art = drawArt(map, S.t, { light: true });
      const c = document.createElement('canvas');
      c.width = 300;
      c.height = Math.round((300 * art.height) / art.width);
      c.getContext('2d').drawImage(art, 0, 0, c.width, c.height);
      options.push({ ...b, pic: c });
    }
    if (had) ROOMS[id] = had;
    else delete ROOMS[id];
    S.redraw();
    const notes = [];
    if (little) notes.push("This room's own art already fills its walls: the dresser found almost no plain wall to add to.");
    else if (wallLayer === 'mid') notes.push("This room's own wall art is drawn over the back layer, so the wall pieces went in the middle one.");
    this.dressing = { busy: null, options, note: notes.join(' ') || null };
    S.refreshPanel();
  },
  useDress(S, opt) {
    if (!this.sheet(S)) this.start(S);
    const cand = structuredClone(opt.o);
    this.edit(S, 'Dressed the room', (sh) => {
      sh.layers = cand.layers;
      sh.lights = cand.lights;
      sh.life = cand.life;
    });
    this.dressing = null;
    S.log(`Dressed ${S.map.name ?? S.map.id} (option ${opt.seed}): touch it up, then save.`, 'ok');
    S.refreshPanel();
  },
  // The edge detailer (core/detail.js): five ways to put moss, vines, little flowers, mushrooms, ferns and stones
  // along the room's edges and walls, added to what's there, never on its fight floors.
  async detailOptions(S) {
    const map = S.map;
    const id = map.id;
    this.detailing = { busy: 'Looking along the edges...', options: [] };
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 30));
    const had = ROOMS[id];
    const keep = this.sheet(S) ?? had ?? null;
    const before = keep?.layers.mid.length ?? 0;
    const surfaces = navOf(map).surfaces;
    const full = this.detailFull ?? 0.5;
    const undersideAt = undersideFinder(S, map);
    const all = search(40, (s) => detailEdges(map, surfaces, s, { full, keep, undersideAt }), (sh) => detailScore(map, sh, { full, before }), { keep: 40, seed0: this.detailSeed ?? 1 });
    const seen = new Set();
    const best = [];
    for (const b of all) {
      const sig = b.o.layers.mid.slice(before).map((it) => `${it.piece}@${Math.round(it.x / 20)}`).join(' ');
      if (!sig || seen.has(sig)) continue;
      seen.add(sig);
      best.push(b);
      if (best.length >= 5) break;
    }
    const options = [];
    for (const b of best) {
      ROOMS[id] = b.o;
      const art = drawArt(map, S.t, { light: true });
      const c = document.createElement('canvas');
      c.width = 300;
      c.height = Math.round((300 * art.height) / art.width);
      c.getContext('2d').drawImage(art, 0, 0, c.width, c.height);
      options.push({ ...b, pic: c, added: b.o.layers.mid.length - before });
    }
    if (had) ROOMS[id] = had;
    else delete ROOMS[id];
    S.redraw();
    this.detailing = { busy: null, options, note: best.length ? null : 'No edges here to dress: no ledges, and the corners are doors.' };
    S.refreshPanel();
  },
  useDetail(S, opt) {
    if (!this.sheet(S)) this.start(S);
    const cand = structuredClone(opt.o);
    delete cand.added;
    this.edit(S, 'Detailed the edges', (sh) => {
      sh.layers = cand.layers;
    });
    this.detailing = null;
    S.log(`Detailed ${S.map.name ?? S.map.id}'s edges (${opt.added} added): touch it up, then save.`, 'ok');
    S.refreshPanel();
  },
  detailSection(S) {
    const kids = [
      note('Moss and vines under the ledges’ ends, something tiny at the tip of a long ledge, ferns, stones and flowers in the corners: along the edges only, never on a fight floor, never at a door or over a rope. Added to what’s here.'),
      slider('How much', { min: 0, max: 1, step: 0.05, get: () => this.detailFull ?? 0.5, set: (v) => (this.detailFull = v), fmt: (v) => (v < 0.34 ? 'a touch' : v < 0.67 ? 'some' : 'lush') }),
      buttons(
        button(this.detailing?.busy ?? 'Make five options', () => !this.detailing?.busy && this.detailOptions(S), { kind: 'main' }),
        this.detailing?.options?.length ? button('Five more', () => ((this.detailSeed = (this.detailSeed ?? 1) + 40), this.detailOptions(S))) : null,
      ),
    ];
    if (this.detailing?.options?.length) {
      kids.push(h('div', { class: 'dressgrid' }, this.detailing.options.map((opt, i) => h('button', { class: 'dresscell', title: `${opt.added} added`, onClick: () => this.useDetail(S, opt) }, opt.pic, h('span', {}, `Option ${i + 1} · ${opt.added} added`)))));
      kids.push(note('Click one to add it (one undo takes it off again).'));
    }
    if (this.detailing?.note) kids.push(note(this.detailing.note, 'warn'));
    return section('Detail the edges', kids, { open: Boolean(this.detailing?.options?.length) });
  },
  // The light planned: the shade deepened a step at a time until the checker finds light and shadow, not flat light.
  async planLight(S) {
    if (!this.sheet(S)) this.start(S);
    for (let i = 0; i < 5; i++) {
      S.status('Planning the light...');
      const res = await runChecks(S);
      if (!res.findings.some((f) => f.check === 'flat-light' && f.sev !== 'info')) {
        S.log(i ? `The light has its shadows now (${i} step${i > 1 ? 's' : ''} deeper).` : 'The light already has its shadows.', 'ok');
        break;
      }
      const W = S.map.width ?? 640;
      const floor = S.map.groundY ?? 300;
      this.edit(S, 'Deeper shade', (sh) => {
        if (!sh.lights.some((L) => L.kind === 'shade')) {
          sh.lights.push({ id: nextId(sh, 'shade'), kind: 'shade', x: 30, y: floor - 120, w: 260, h: 220, c: '#140c1c', k: 0.28 });
          sh.lights.push({ id: nextId(sh, 'shade'), kind: 'shade', x: W - 30, y: floor - 120, w: 260, h: 220, c: '#140c1c', k: 0.28 });
        } else for (const L of sh.lights) if (L.kind === 'shade') L.k = Math.min(0.62, Math.round(((L.k ?? 0.3) + 0.06) * 100) / 100);
      });
    }
    S.status(`${S.map.name ?? S.map.id}`);
    S.refreshPanel();
  },
  // A kit's variations: each piece a new variation, its paints swapped within their family now and then, its sizes
  // nudged, its place shifted a little; saved as new kits beside it.
  async kitVariations(S, kitId, n = 3) {
    const kit = KITS[kitId];
    if (!kit) return;
    const r = rngOf(Date.now() % 100000);
    for (let i = 0; i < n; i++) {
      const v = structuredClone(kit);
      for (const it of v.items) {
        const def = PIECE_KINDS[it.piece];
        it.p = { ...(it.p ?? {}) };
        for (const [k, spec] of Object.entries(def?.params ?? {})) {
          if (spec.type === 'seed') it.p[k] = r.int(1, 997);
          else if (spec.type === 'ramp' && r.chance(0.45)) it.p[k] = r.pick(familyOf(it.p[k] ?? spec.def));
          else if (spec.type === 'num' && r.chance(0.35) && !['w', 'h', 'len'].includes(k)) {
            const v0 = it.p[k] ?? spec.def;
            it.p[k] = Math.round(Math.max(spec.min, Math.min(spec.max, v0 * r.range(0.86, 1.14))) * 100) / 100;
          }
        }
        if (!['Structure', 'Floor'].includes(def?.cat)) it.dx += r.int(-6, 6);
      }
      let n2 = 2;
      while (Object.values(KITS).some((k) => k.name === `${kit.name} ${n2}`)) n2++;
      v.name = `${kit.name} ${n2}`;
      const vid = `${kitId}_${n2}`;
      KITS[vid] = v;
    }
    const r2 = await S.api.save('src/data/studio/kits.js', kitFile(KITS));
    if (!r2.ok) return S.log(`Couldn't save the variations: ${r2.why}`, 'err');
    this.thumbs.clear();
    S.log(`Made ${n} variations of "${kit.name}".`, 'ok');
    S.refreshPanel();
  },
  // Signs to put up: the words laid out on a few shapes and sizes, in the room's woods; one picked goes down where
  // you click, with its settings.
  signOptions(S) {
    const words = (this.signWords || 'QUIET|PLEASE').toUpperCase();
    const r = rngOf(words.length * 31 + (this.signSeed ?? 1));
    const longest = Math.max(...words.split('|').map((w) => w.length));
    const rows = words.split('|').length;
    this.signs = Array.from({ length: 4 }, (_, i) => {
      const size = Math.round(Math.max(6, Math.min(12, 70 / Math.max(4, longest))) * 10) / 10;
      return { piece: i < 3 ? 'sign' : 'note', p: i < 3 ? { text: words, w: Math.round(Math.min(220, Math.max(60, longest * size * 0.78 + 30))), h: Math.round(Math.min(90, Math.max(30, rows * size * 1.5 + 16))), size, cord: r.int(14, 40), wood: r.pick(['oak', 'walnut', 'heart']), owl: i === 2, seed: r.int(1, 997) } : { text: words, w: Math.round(Math.min(140, Math.max(40, longest * size * 0.7 + 16))), h: Math.round(Math.min(140, Math.max(36, rows * size * 1.6 + 20))), size, paper: r.pick(['paper', 'cream']), seed: r.int(1, 997) } };
    });
    S.refreshPanel();
  },
  dressSection(S) {
    this.dressOpts ??= { full: 0.5, wood: S.map.theme === 'hollow' ? 'heart' : 'walnut', cloth: 'plum', paper: 'paper', metal: 'brass', keep: false };
    this.dressSeed ??= 1;
    const o = this.dressOpts;
    const kids = [
      note('Many dressings drafted and judged by the checks; the best five shown. Pick one, then touch it up. (Indoor rooms; the floor stays clear for fighting.)'),
      slider('How full', { min: 0, max: 1, step: 0.05, get: () => o.full, set: (v) => (o.full = v), fmt: (v) => (v < 0.34 ? 'sparse' : v < 0.67 ? 'cosy' : 'rich') }),
      picker('Wood', DRESS_PALETTES.wood.map((v) => ({ value: v, label: v })), () => o.wood, (v) => (o.wood = v), { search: false }),
      picker('Cloth', DRESS_PALETTES.cloth.map((v) => ({ value: v, label: v })), () => o.cloth, (v) => (o.cloth = v), { search: false }),
      picker('Metal', DRESS_PALETTES.metal.map((v) => ({ value: v, label: v })), () => o.metal, (v) => (o.metal = v), { search: false }),
      toggle('Keep what is here (add round it)', () => o.keep, (v) => (o.keep = v)),
      buttons(
        button(this.dressing?.busy ?? 'Make five options', () => !this.dressing?.busy && this.dressOptions(S), { kind: 'main' }),
        this.dressing?.options?.length ? button('Five more', () => ((this.dressSeed += 60), this.dressOptions(S))) : null,
        button('Plan the light', () => this.planLight(S), { title: 'Deepens the shade a step at a time until the checker finds light and shadow' }),
      ),
    ];
    if (this.dressing?.options?.length) {
      kids.push(h('div', { class: 'dressgrid' }, this.dressing.options.map((opt, i) => h('button', { class: 'dresscell', title: `Score ${opt.score.toFixed(0)}`, onClick: () => this.useDress(S, opt) }, opt.pic, h('span', {}, `Option ${i + 1} · ${opt.score.toFixed(0)}`)))));
      kids.push(note('Click one to dress the room with it (one undo takes it off again).'));
      if (this.dressing.note) kids.push(note(this.dressing.note));
    }
    // a sign
    kids.push(h('div', { class: 'subhead' }, 'A sign'));
    kids.push(text('Its words', { get: () => this.signWords ?? '', set: (v) => (this.signWords = v), placeholder: 'QUIET|PLEASE  (| starts a new line)' }));
    kids.push(buttons(button('Make sign options', () => ((this.signSeed = (this.signSeed ?? 0) + 1), this.signOptions(S)))));
    if (this.signs?.length) {
      kids.push(h('div', { class: 'pgrid' }, this.signs.map((sg) => {
        const c = h('canvas', { width: 120, height: 84, class: 'pthumb' });
        const g = c.getContext('2d');
        g.fillStyle = '#2a2036';
        g.fillRect(0, 0, 120, 84);
        const pc = itemPiece({ piece: sg.piece, p: sg.p });
        if (pc) {
          const [a, b, cc, d] = pc.box;
          const k = Math.min(110 / Math.max(1, cc - a), 76 / Math.max(1, d - b));
          g.setTransform(k, 0, 0, k, 60 - ((a + cc) / 2) * k, 42 - ((b + d) / 2) * k);
          drawPiece(g, pc, 'line');
          drawPiece(g, pc, 'fill');
        }
        return h('button', { class: 'pcell' + (this.placing === sg.piece && this.placingP === sg.p ? ' on' : ''), onClick: () => ((this.placing = sg.piece), (this.placingP = sg.p), S.refreshPanel(), S.redraw()) }, c, h('span', {}, sg.piece === 'sign' ? 'Hanging sign' : 'Pinned note'));
      })));
      kids.push(note('Pick one, then click where it goes.'));
    }
    return section('Dress it for me', kids.filter(Boolean), { open: false, id: 'room-dress' });
  },
  // ---------- picking ----------
  pick(S, x, y) {
    const sh = this.sheet(S);
    if (!sh) return null;
    for (const L of [...sh.life].reverse()) if (!this.hide.life && !this.lock.life && lightHit(L, x, y)) return L;
    for (const L of [...sh.lights].reverse()) if (!this.hide.lights && !this.lock.lights && lightHit(L, x, y)) return L;
    for (const layer of ['front', 'mid', 'back']) {
      if (this.hide[layer] || this.lock[layer]) continue;
      for (const it of [...sh.layers[layer]].reverse()) {
        if (it.hidden) continue;
        const [a, b, c, d] = itemBounds(it);
        if (x >= a && x <= c && y >= b && y <= d) return it;
      }
    }
    return null;
  },
  // What a box dragged round things takes in: pieces it touches, lights and dust whose middle it holds (shown,
  // unlocked layers only).
  inBox(S, q) {
    const sh = this.sheet(S);
    if (!sh) return [];
    const [x0, x1] = [Math.min(q.x0, q.x1), Math.max(q.x0, q.x1)];
    const [y0, y1] = [Math.min(q.y0, q.y1), Math.max(q.y0, q.y1)];
    if (x1 - x0 < 2 && y1 - y0 < 2) return [];
    const out = [];
    for (const layer of LAYERS) {
      if (this.hide[layer] || this.lock[layer]) continue;
      for (const it of sh.layers[layer]) {
        if (it.hidden) continue;
        const [a, b, c, d] = itemBounds(it);
        if (a <= x1 && c >= x0 && b <= y1 && d >= y0) out.push(it);
      }
    }
    for (const [key, list] of [['lights', sh.lights], ['life', sh.life]]) {
      if (this.hide[key] || this.lock[key]) continue;
      for (const L of list) {
        const cx = L.kind === 'motes' ? L.x + L.w / 2 : L.x;
        const cy = L.kind === 'motes' ? L.y + L.h / 2 : L.y;
        if (cx >= x0 && cx <= x1 && cy >= y0 && cy <= y1) out.push(L);
      }
    }
    return out;
  },
  // Where a thing dragged to (x, y) settles: onto a floor or platform it's near, the top of a shelf it's
  // near, or a 10 grid with Shift.
  settle(S, obj, x, y, shift) {
    if (shift) return [Math.round(x / 10) * 10, Math.round(y / 10) * 10];
    const def = PIECE_KINDS[obj.piece];
    if (!def) return [Math.round(x), Math.round(y)];
    if (def.rests === 'floor' || def.rests === 'shelf') {
      let best = null;
      try {
        for (const s of navOf(S.map).surfaces) {
          if (x < s.x1 || x > s.x2) continue;
          const sy = s.yAt(x);
          if (Math.abs(sy - y) < 14 && (!best || Math.abs(sy - y) < Math.abs(best - y))) best = sy;
        }
      } catch {
        best = null;
      }
      if (def.rests === 'shelf') {
        for (const it of this.sheet(S).layers.back.concat(this.sheet(S).layers.mid)) {
          if (it.piece !== 'shelf' || it === obj) continue;
          const w = paramsOf(PIECE_KINDS.shelf, it.p).w * (it.s ?? 1);
          if (Math.abs(x - it.x) <= w / 2 && Math.abs(it.y - y) < 12 && (best == null || Math.abs(it.y - y) < Math.abs(best - y))) best = it.y;
        }
      }
      if (best != null) return [Math.round(x), best];
    }
    return [Math.round(x), Math.round(y)];
  },
  onPointer(S, e) {
    if (S.mode !== 'edit' || e.alt) return false;
    const sh = this.sheet(S);
    if (e.type === 'move') {
      this.at = { x: e.x, y: e.y };
      if (this.marquee) {
        const q = this.marquee;
        q.x1 = e.x;
        q.y1 = e.y;
        this.sel = [...new Set([...q.base, ...this.inBox(S, q)])];
        S.redraw();
        return true;
      }
      if (this.drag) {
        const dx = e.x - this.drag.x;
        const dy = e.y - this.drag.y;
        for (const s of this.drag.items) {
          const [nx, ny] = this.drag.items.length === 1 ? this.settle(S, s.o, s.x + dx, s.y + dy, e.shift) : [Math.round(s.x + dx), Math.round(s.y + dy)];
          s.o.x = nx;
          s.o.y = ny;
        }
        this.drag.moved = true;
        S.redraw();
      } else {
        const hv = sh ? this.pick(S, e.x, e.y) : null;
        if (hv !== this.hover) {
          this.hover = hv;
          S.redraw();
        }
        if (this.placing) S.redraw();
      }
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      if (!sh) return false;
      if (this.placing) {
        const kind = this.placing;
        if (kind.startsWith('kit:')) this.placeKit(S, kind.slice(4), e.x, e.y);
        else if (['pool', 'shade', 'shaft', 'motes'].includes(kind)) this.addLight(S, kind, Math.round(e.x), Math.round(e.y));
        else {
          const tmp = { piece: kind };
          const [x, y] = this.settle(S, tmp, e.x, e.y, e.shift);
          this.add(S, kind, x, y);
        }
        if (!e.shift) this.placing = null;
        S.refreshPanel();
        return true;
      }
      const hit = e.ctrl ? null : this.pick(S, e.x, e.y);
      if (!hit) {
        // (on nothing, or with Ctrl anywhere (a room's walls are pieces too): drag a box round things to pick
        // them all; Shift adds to what's picked)
        this.marquee = { x0: e.x, y0: e.y, x1: e.x, y1: e.y, base: e.shift ? [...this.sel] : [] };
        this.sel = [...this.marquee.base];
        S.refreshPanel();
        S.redraw();
        return true;
      }
      if (e.shift) this.sel = this.sel.includes(hit) ? this.sel.filter((o) => o !== hit) : [...this.sel, hit];
      else if (!this.sel.includes(hit)) this.sel = [hit];
      const before = clone(strip(sh));
      this.drag = { x: e.x, y: e.y, items: this.sel.map((o) => ({ o, x: o.x, y: o.y })), before };
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up' && this.marquee) {
      this.marquee = null;
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up' && this.drag) {
      const d = this.drag;
      this.drag = null;
      if (d.moved) {
        const after = clone(strip(sh));
        const id = S.map.id;
        const apply = (state) => {
          const live = ROOMS[id];
          for (const k of Object.keys(live)) delete live[k];
          Object.assign(live, clone(state));
          this.sel = [];
          this.touch(S);
          if (S.open === 'room') S.refreshPanel();
        };
        S.history.record({ label: `Moved ${d.items.length}`, do: () => apply(after), undo: () => apply(d.before) });
        this.touch(S);
        S.refreshPanel();
      }
      return true;
    }
    return false;
  },
  keys: [
    { key: 'Delete', label: 'Delete what you picked (Room)', run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').remove(S) },
    { key: 'Backspace', label: 'Delete what you picked (Room)', run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').remove(S) },
    { key: 'd', ctrl: true, label: 'Copy what you picked, beside it (Room)', run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').duplicate(S) },
    { key: 'c', ctrl: true, label: 'Copy (Room)', run: (S) => {
      const R = S.plugins.find((p) => p.id === 'room');
      if (S.open === 'room') R.clip = R.sel.map((o) => o);
    } },
    { key: 'v', ctrl: true, label: 'Paste at the pointer (Room)', run: (S) => {
      const R = S.plugins.find((p) => p.id === 'room');
      if (S.open !== 'room' || !R.clip?.length || !R.at) return;
      const cx = R.clip.reduce((a, o) => a + o.x, 0) / R.clip.length;
      const cy = R.clip.reduce((a, o) => a + o.y, 0) / R.clip.length;
      R.duplicate(S, Math.round(R.at.x - cx), Math.round(R.at.y - cy), R.clip);
    } },
    { key: 's', ctrl: true, label: "Save the room's dressing (Room)", run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').save(S) },
    { key: 'm', label: 'Mirror what you picked (Room)', run: (S) => {
      const R = S.plugins.find((p) => p.id === 'room');
      if (S.open !== 'room') return;
      if (R.placing?.startsWith('kit:')) {
        R.kitFlip = !R.kitFlip;
        S.redraw();
        S.refreshPanel();
      } else if (R.sel.length === 1 && R.sel[0].piece) R.set(S, R.sel[0], { flip: !R.sel[0].flip || undefined }, 'Mirrored');
    } },
    { key: ']', label: 'Forward one (Room)', run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').reorder(S, 'up') },
    { key: '[', label: 'Back one (Room)', run: (S) => S.open === 'room' && S.plugins.find((p) => p.id === 'room').reorder(S, 'down') },
    { key: 'Escape', label: 'Stop placing / let go (Room)', run: (S) => {
      const R = S.plugins.find((p) => p.id === 'room');
      R.placing = null;
      R.marquee = null;
      R.kitFlip = false;
      R.sel = [];
      S.refreshPanel();
      S.redraw();
    } },
    ...[['ArrowLeft', -1, 0], ['ArrowRight', 1, 0], ['ArrowUp', 0, -1], ['ArrowDown', 0, 1]].flatMap(([key, dx, dy]) => [false, true].map((shift) => ({
      key,
      shift,
      label: `Nudge ${shift ? '10' : '1'} (Room)`,
      run: (S) => {
        const R = S.plugins.find((p) => p.id === 'room');
        if (S.open !== 'room' || !R.sel.length) return;
        const ids = R.sel.map((o) => o.id);
        const k = shift ? 10 : 1;
        R.edit(S, 'Nudged', () => {
          for (const id of ids) {
            const o = R.findById(S, id);
            o.x += dx * k;
            o.y += dy * k;
          }
        }, `nudge:${ids.join(',')}`);
        R.sel = ids.map((id) => R.findById(S, id)).filter(Boolean);
      },
    }))),
  ],
  // ---------- drawing over the view ----------
  overlay(S, g) {
    if (S.open !== 'room' || S.mode !== 'edit') return;
    const sh = this.sheet(S);
    const px = g.px;
    if (this.guides) {
      const v = S.viewRect();
      g.save();
      g.strokeStyle = 'rgba(255,217,138,0.35)';
      g.lineWidth = px;
      g.setLineDash([6 * px, 6 * px]);
      for (const f of [1 / 3, 2 / 3]) {
        g.beginPath();
        g.moveTo(v.x + v.w * f, v.y);
        g.lineTo(v.x + v.w * f, v.y + v.h);
        g.moveTo(v.x, v.y + v.h * f);
        g.lineTo(v.x + v.w, v.y + v.h * f);
        g.stroke();
      }
      g.setLineDash([]);
      // the play band: where everyone stands and fights, the floor up to a jump's height (keep it calm)
      try {
        g.fillStyle = 'rgba(130,227,174,0.08)';
        for (const s of navOf(S.map).surfaces) {
          g.beginPath();
          g.moveTo(s.x1, s.yAt(s.x1));
          for (let x = s.x1; x <= s.x2; x += 20) g.lineTo(x, s.yAt(x));
          g.lineTo(s.x2, s.yAt(s.x2) - 70);
          g.lineTo(s.x1, s.yAt(s.x1) - 70);
          g.closePath();
          g.fill();
        }
      } catch {
        // (no paths on this map)
      }
      g.restore();
    }
    if (!sh) return;
    const box = (o, col, dash) => {
      g.save();
      g.strokeStyle = col;
      g.lineWidth = 1.5 * px;
      if (dash) g.setLineDash([5 * px, 4 * px]);
      if (o.piece) {
        const [a, b, c, d] = itemBounds(o);
        g.strokeRect(a, b, c - a, d - b);
        g.fillStyle = col;
        g.beginPath();
        g.arc(o.x, o.y, 3 * px, 0, Math.PI * 2);
        g.fill();
      } else if (o.kind === 'motes') g.strokeRect(o.x, o.y, o.w, o.h);
      else if (o.kind === 'shaft') {
        const a = ((o.angle ?? 0) * Math.PI) / 180;
        g.beginPath();
        g.moveTo(o.x, o.y);
        g.lineTo(o.x + Math.sin(a) * (o.len ?? 240), o.y + Math.cos(a) * (o.len ?? 240));
        g.stroke();
        g.beginPath();
        g.arc(o.x, o.y, 6 * px, 0, Math.PI * 2);
        g.stroke();
      } else if (o.kind === 'shade') g.strokeRect(o.x - (o.w ?? 200) / 2, o.y - (o.h ?? 200) / 2, o.w ?? 200, o.h ?? 200);
      else {
        g.beginPath();
        g.arc(o.x, o.y, o.r ?? 40, 0, Math.PI * 2);
        g.stroke();
        g.beginPath();
        g.arc(o.x, o.y, 4 * px, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    };
    // every light and dust box faintly, so they can be found and picked
    for (const L of [...sh.lights, ...sh.life]) if (!this.sel.includes(L)) box(L, 'rgba(184,176,240,0.45)', true);
    if (this.hover && !this.sel.includes(this.hover)) box(this.hover, 'rgba(255,255,255,0.6)', true);
    for (const o of this.sel) box(o, '#ffd98a', false);
    if (this.marquee) {
      const q = this.marquee;
      g.save();
      g.fillStyle = 'rgba(255,217,138,0.08)';
      g.strokeStyle = '#ffd98a';
      g.lineWidth = 1.2 * px;
      g.setLineDash([5 * px, 4 * px]);
      g.fillRect(Math.min(q.x0, q.x1), Math.min(q.y0, q.y1), Math.abs(q.x1 - q.x0), Math.abs(q.y1 - q.y0));
      g.strokeRect(Math.min(q.x0, q.x1), Math.min(q.y0, q.y1), Math.abs(q.x1 - q.x0), Math.abs(q.y1 - q.y0));
      g.restore();
    }
    if (this.placing?.startsWith('kit:') && this.at && KITS[this.placing.slice(4)]) {
      const kit = KITS[this.placing.slice(4)];
      const [ax, ay] = this.kitSpot(S, kit, this.at.x, this.at.y);
      const placed = kitAt(kit, ax, ay, this.kitFlip);
      g.save();
      g.globalAlpha = 0.65;
      for (const layer of LAYERS) for (const q of placed) if (q.list === 'item' && q.layer === layer) drawItem(g, q.o, S.t);
      g.restore();
      for (const q of placed) if (q.list !== 'item') box(q.o, 'rgba(184,176,240,0.7)', true);
      g.fillStyle = '#ffd98a';
      g.beginPath();
      g.arc(ax, ay, 3.5 * px, 0, Math.PI * 2);
      g.fill();
    }
    if (this.placing && this.at && PIECE_KINDS[this.placing]) {
      const [x, y] = this.settle(S, { piece: this.placing }, this.at.x, this.at.y, false);
      const pc = itemPiece({ piece: this.placing });
      g.save();
      g.globalAlpha = 0.6;
      g.translate(x, y);
      drawPiece(g, pc, 'line');
      drawPiece(g, pc, 'fill');
      g.restore();
    }
  },
  // ---------- the panel ----------
  thumb(id) {
    if (this.thumbs.has(id)) return this.thumbs.get(id);
    const def = PIECE_KINDS[id];
    const c = h('canvas', { width: 120, height: 84, class: 'pthumb' });
    const g = c.getContext('2d');
    const p = paramsOf(def, {});
    const [a, b, cc, d] = def.box(p);
    const k = Math.min(110 / Math.max(1, cc - a), 76 / Math.max(1, d - b));
    g.fillStyle = '#2a2036';
    g.fillRect(0, 0, 120, 84);
    g.setTransform(k, 0, 0, k, 60 - ((a + cc) / 2) * k, 42 - ((b + d) / 2) * k);
    try {
      const pc = itemPiece({ piece: id });
      drawPiece(g, pc, 'line');
      drawPiece(g, pc, 'fill');
    } catch (e) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = '#ff7d8d';
      g.fillText('!', 56, 46);
    }
    this.thumbs.set(id, c);
    return c;
  },
  panel(S, el) {
    const sh = this.sheet(S);
    if (!sh) {
      el.append(section('This room', [note(`${S.map.name ?? S.map.id} has no dressing yet.`), buttons(button('Start dressing this room', () => this.start(S), { kind: 'main' }))]));
      el.append(this.dressSection(S));
      el.append(this.detailSection(S));
      return;
    }
    const count = LAYERS.reduce((a, L) => a + sh.layers[L].length, 0);
    el.append(
      section('This room', [
        facts([['Pieces', String(count)], ['Lights', String(sh.lights.length)], ['Life', String(sh.life.length)], ['Saved', this.dirty.has(S.map.id) ? h('span', { class: 'note warn' }, 'not yet') : 'yes']]),
        buttons(button('Save (Ctrl+S)', () => this.save(S), { kind: 'main' })),
        toggle('Composition guides (thirds, the play band)', () => this.guides, (v) => ((this.guides = v), S.store.set('room:guides', v), S.redraw())),
      ]),
    );
    el.append(this.dressSection(S));
    el.append(this.detailSection(S));
    if (this.sel.length === 1) el.append(this.inspector(S, this.sel[0]));
    else if (this.sel.length > 1) {
      el.append(
        section(`${this.sel.length} picked`, [
          buttons(button('Copy them (Ctrl+D)', () => this.duplicate(S)), button('Delete them (Del)', () => this.remove(S), { kind: 'danger' })),
          text('Kit name', { get: () => this.kitName, set: (v) => (this.kitName = v), placeholder: 'e.g. reading nook' }),
          buttons(button('Save them as a kit', () => this.makeKit(S, this.kitName), { kind: 'main', title: 'Keep these together as a kit: put the whole group down in any room (Add, Kits)' })),
        ], { id: 'picked-many' }),
      );
    }
    // the library
    const cats = [...PIECE_CATS, 'Lights and life', 'Kits'];
    const grid = h('div', { class: 'pgrid' });
    const fill = () => {
      grid.replaceChildren();
      if (this.cat === 'Lights and life') {
        for (const [kind, label, hint] of [['pool', 'Light pool', 'warm or cool light round a point (a window, a lamp the room paints itself)'], ['shade', 'Shade', 'a soft dark patch where the room falls into shadow'], ['shaft', 'Light shaft', 'a beam of light from a window'], ['motes', 'Dust in the light', 'motes drifting in a beam']]) {
          grid.append(h('button', { class: 'pcell' + (this.placing === kind ? ' on' : ''), title: hint, onClick: () => ((this.placing = this.placing === kind ? null : kind), fill(), S.redraw()) }, h('span', { class: 'pic' }, kind === 'pool' ? '☀' : kind === 'shade' ? '◐' : kind === 'shaft' ? '⟋' : '·:·'), h('span', {}, label)));
        }
        return;
      }
      if (this.cat === 'Kits') {
        const ids = Object.keys(KITS);
        if (!ids.length) grid.append(note('No kits yet. Pick a few pieces (drag a box round them, or Shift+click), then "Save them as a kit".'));
        for (const id of ids) {
          const kit = KITS[id];
          const n = (kit.items?.length ?? 0) + (kit.lights?.length ?? 0) + (kit.life?.length ?? 0);
          grid.append(h('button', { class: 'pcell' + (this.placing === `kit:${id}` ? ' on' : ''), title: `${kit.name}: ${n} things, from ${kit.from}`, onClick: () => ((this.placing = this.placing === `kit:${id}` ? null : `kit:${id}`), (this.kitFlip = false), S.refreshPanel(), S.redraw()) }, this.kitThumb(id), h('span', {}, kit.name)));
        }
        return;
      }
      for (const def of Object.values(PIECE_KINDS).filter((d) => d.cat === this.cat)) {
        grid.append(h('button', { class: 'pcell' + (this.placing === def.id && !this.placingP ? ' on' : ''), title: def.hint, onClick: () => ((this.placingP = null), (this.placing = this.placing === def.id ? null : def.id), fill(), S.redraw()) }, this.thumb(def.id), h('span', {}, def.name)));
      }
    };
    fill();
    el.append(
      section('Add', [
        h('div', { class: 'chips' }, cats.map((c) => h('span', { class: 'chip' + (c === this.cat ? ' on' : ''), onClick: () => ((this.cat = c), S.store.set('room:cat', c), S.refreshPanel()) }, c))),
        grid,
        note(this.placing ? 'Click in the view to put it there (Shift: keep placing; Esc: stop).' : 'Pick a piece, then click in the view.'),
        this.placing?.startsWith('kit:') && KITS[this.placing.slice(4)]
          ? h('div', {}, [
            toggle('Mirrored (M)', () => this.kitFlip, (v) => ((this.kitFlip = v), S.redraw())),
            toggle('A new variation of each piece every time (no stamped copies)', () => this.kitVary, (v) => ((this.kitVary = v), S.store.set('room:kitVary', v))),
            buttons(button('Make 3 variations of it', () => this.kitVariations(S, this.placing.slice(4)))),
            buttons(button(this.sureKit === this.placing ? 'Sure? Click again' : 'Delete this kit', () => {
              if (this.sureKit !== this.placing) {
                this.sureKit = this.placing;
                return S.refreshPanel();
              }
              this.sureKit = null;
              this.deleteKit(S, this.placing.slice(4));
            }, { kind: 'danger' })),
          ])
          : null,
      ]),
    );
    // the layers
    el.append(
      section('Layers', [
        ...[...LAYERS, 'lights', 'life'].map((L) =>
          h('div', { class: 'row' }, h('span', { class: 'lab' }, LAYER_NAMES[L] ?? (L === 'lights' ? 'Lights' : 'Life')), h('span', { class: 'dim' }, String((sh.layers[L] ?? sh[L]).length)), button(this.hide[L] ? 'Hidden' : 'Shown', () => ((this.hide[L] = !this.hide[L]), S.store.set('room:hide', this.hide), this.applyHide(S), S.refreshPanel()), { kind: 'tiny' }), button(this.lock[L] ? 'Locked' : 'Free', () => ((this.lock[L] = !this.lock[L]), S.store.set('room:lock', this.lock), S.refreshPanel()), { kind: 'tiny' })),
        ),
        note('Hidden layers aren\'t drawn in the studio (the game always draws them). Locked ones can\'t be picked.'),
      ], { open: false }),
    );
  },
  applyHide(S) {
    const sh = this.sheet(S);
    if (!sh) return;
    for (const L of LAYERS) for (const it of sh.layers[L]) it._off = Boolean(this.hide[L]);
    for (const L of sh.lights) L._off = Boolean(this.hide.lights);
    for (const L of sh.life) L._off = Boolean(this.hide.life);
    S.redraw();
  },
  inspector(S, o) {
    const own = ownerOf(this.sheet(S), o);
    const kids = [];
    const numRow = (label, key, min, max, step = 1, merge = true) => slider(label, { min, max, step, get: () => o[key] ?? 0, set: (v) => this.set(S, o, { [key]: v }, `${label}`, merge ? `${o.id}:${key}` : undefined), fmt: (v) => String(Math.round(v * 100) / 100) });
    if (o.piece) {
      const def = PIECE_KINDS[o.piece];
      const p = paramsOf(def, o.p);
      kids.push(
        facts([['Piece', def.name], ['Id', h('span', { class: 'mono' }, o.id)], ['Rests', def.rests + (def.mount ? ` (${def.mount})` : '')]]),
        picker('Layer', LAYERS.map((L) => ({ value: L, label: LAYER_NAMES[L] })), () => own.layer, (L) => this.moveLayer(S, o, L)),
        numRow('X', 'x', 0, S.mapSize().w, 1),
        numRow('Y', 'y', 0, S.mapSize().h, 1),
        slider('Size', { min: 0.2, max: 3, step: 0.01, get: () => o.s ?? 1, set: (v) => this.set(S, o, { s: v === 1 ? undefined : v }, 'Size', `${o.id}:s`), fmt: (v) => `${Math.round(v * 100)}%` }),
        slider('Turn', { min: -45, max: 45, step: 0.5, get: () => o.rot ?? 0, set: (v) => this.set(S, o, { rot: v || undefined }, 'Turn', `${o.id}:rot`), fmt: (v) => `${v}°` }),
        slider('Sway', { min: 0, max: 14, step: 0.5, get: () => o.sway ?? 0, set: (v) => this.set(S, o, { sway: v || undefined }, 'Sway', `${o.id}:sway`), fmt: (v) => `${v}°` }),
        toggle('Mirrored (M)', () => Boolean(o.flip), (v) => this.set(S, o, { flip: v || undefined }, 'Mirrored')),
      );
      const params = [];
      for (const [k, spec] of Object.entries(def.params ?? {})) {
        const label = spec.label ?? k;
        if (spec.type === 'num') params.push(slider(label, { min: spec.min, max: spec.max, step: spec.step ?? 1, get: () => p[k], set: (v) => this.set(S, o, { [`p.${k}`]: v }, label, `${o.id}:${k}`), fmt: (v) => String(Math.round(v * 100) / 100) }));
        else if (spec.type === 'ramp') params.push(picker(label, PALETTES.map((n) => ({ value: n, label: n })), () => p[k], (v) => this.set(S, o, { [`p.${k}`]: v }, label), { search: false }), h('div', { class: 'swatch' }, ramp(p[k]).map((c) => h('i', { style: { background: c } }))));
        else if (spec.type === 'pick') params.push(picker(label, spec.options.map((v) => ({ value: v, label: v })), () => p[k], (v) => this.set(S, o, { [`p.${k}`]: v }, label), { search: false }));
        else if (spec.type === 'bool') params.push(toggle(label, () => Boolean(p[k]), (v) => this.set(S, o, { [`p.${k}`]: v }, label)));
        else if (spec.type === 'text') {
          const inp = h('input', { type: 'text', value: p[k] });
          inp.addEventListener('change', () => this.set(S, o, { [`p.${k}`]: inp.value }, label));
          params.push(row(label, inp));
        } else if (spec.type === 'seed') params.push(row(label, buttons(h('span', { class: 'val' }, String(p[k])), button('Another', () => this.set(S, o, { [`p.${k}`]: ((p[k] ?? 1) % 997) + 7 }, 'Another variation'), { kind: 'tiny' }))));
      }
      if (params.length) kids.push(section('Its settings', params));
    } else {
      kids.push(facts([['Kind', o.kind], ['Id', h('span', { class: 'mono' }, o.id)]]), numRow('X', 'x', 0, S.mapSize().w), numRow('Y', 'y', 0, S.mapSize().h));
      if (o.kind === 'pool') kids.push(numRow('Reach', 'r', 10, 600), numRow('Strength', 'k', 0, 1, 0.01), numRow('Flicker', 'flicker', 0, 1, 0.01));
      if (o.kind === 'shade') kids.push(numRow('Width', 'w', 20, 1600), numRow('Height', 'h', 20, 900), numRow('Strength', 'k', 0, 1, 0.01));
      if (o.kind === 'shaft') kids.push(numRow('Width', 'w', 10, 400), numRow('Length', 'len', 40, 900), numRow('Angle', 'angle', -60, 60, 0.5), numRow('Spread', 'spread', 1, 3, 0.05), numRow('Strength', 'k', 0, 1, 0.01));
      if (o.kind === 'motes') kids.push(numRow('Width', 'w', 20, 900), numRow('Height', 'h', 20, 900), numRow('How many', 'n', 1, 60), numRow('Size', 'size', 0.5, 6, 0.1), numRow('Speed', 'speed', 0.1, 3, 0.05), numRow('Strength', 'k', 0, 1, 0.01));
      if (o.kind !== 'motes') {
        const col = h('input', { type: 'color', value: o.c ?? '#ffc878' });
        col.addEventListener('input', () => this.set(S, o, { c: col.value }, 'Colour', `${o.id}:c`));
        kids.push(row('Colour', col));
      }
      if (o.kind === 'pool') {
        const src = h('input', { type: 'text', value: o.src ?? '', placeholder: 'e.g. the knothole window' });
        src.addEventListener('change', () => this.set(S, o, { src: src.value || undefined }, 'Its source'));
        kids.push(row('Comes from', src, 'What gives this light (the checker wants every light to come from something)'));
      }
    }
    kids.push(
      buttons(
        button('Copy (Ctrl+D)', () => this.duplicate(S)),
        button('Back one ([)', () => this.reorder(S, 'down')),
        button('Forward one (])', () => this.reorder(S, 'up')),
        button('Delete (Del)', () => this.remove(S), { kind: 'danger' }),
      ),
    );
    return section('Picked', kids);
  },
};
