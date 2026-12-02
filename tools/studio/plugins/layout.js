// Layout: how a map is laid out. Its platforms (drag to move, drag an end to stretch), ropes (drag an end, or the
// whole rope), doors (where they stand, where they lead), monster spawns, gathering spots, springs, lamps, the
// ground line and the map's size. The walk paths are worked out again as you go: every floor coloured by whether
// you can get there from a door (red: nobody can; orange: a dead end), a platform's rope follows it (and one is
// hung when it's out of a jump's reach), and the layout checks (core/layoutchecks.js) run after every change.
// Saved into the game's data (data/layouts/<map>.js), laid over the map last (data/maps.js): what the studio
// shows is what the game plays.
import { MAPS } from '../../../src/data/maps.js';
import { LAYOUTS } from '../../../src/data/layouts/index.js';
import { MOBS } from '../../../src/data/mobs.js';
import { groundLine, ropeFor } from '../../../src/data/climb.js';
import { navOf, forgetNav } from '../../../src/world/nav.js';
import { forgetLayout } from '../../../src/render/scenery.js';
import { reachOf, layoutFindings, floorUnder } from '../core/layoutchecks.js';
import { dressLedges, ledgeArtCheck } from '../core/ledgeart.js';
import { section, toggle, picker, button, buttons, note, facts, num, text, h } from '../core/ui.js';

// What a layout is made of: the map's own fields the studio may change.
const KEYS = ['width', 'height', 'groundY', 'terrain', 'platforms', 'ropes', 'portals', 'spawns', 'nodes', 'springs', 'lamps', 'scenery', 'farView', 'water', 'objects', 'storySpots', 'npcs', 'amb', 'perSpawn', 'gadgets', 'rules', 'world', 'region'];
// The kinds of thing you can pick (picked in ORDER: small things over big ones).
const KINDS = {
  portals: { one: 'Door', many: 'Doors', col: '#ff8fc1' },
  spawns: { one: 'Monster spawn', many: 'Monster spawns', col: '#ff7d8d' },
  nodes: { one: 'Gathering spot', many: 'Gathering spots', col: '#82e3ae' },
  springs: { one: 'Spring', many: 'Springs', col: '#ff9ad5' },
  lamps: { one: 'Lamp', many: 'Lamps', col: '#ffe9a8' },
  scenery: { one: 'Painted thing', many: 'Painted scenery', col: '#c9a6ff' },
  water: { one: 'Pond', many: 'Water', col: '#7cc8e8' },
  ropes: { one: 'Rope', many: 'Ropes', col: '#e6c08a' },
  terrain: { one: 'Ground point', many: 'The ground line', col: '#7ee0a8' },
  platforms: { one: 'Platform', many: 'Platforms', col: '#ffb37a' },
};
const ORDER = ['portals', 'spawns', 'nodes', 'springs', 'lamps', 'scenery', 'ropes', 'water', 'terrain', 'platforms'];
// A painted map's scenery (data/maps.js `scenery`, drawn by the map's own painter, e.g. render/petalmeadow/): what each
// kind is, its numbers to tune, and how it stands. (2026-12-02, the player: "the props and legit everything needs to be
// controlled by the studio".) `hangs`: it hangs from the ledge above it; `grows`: its top and head move with its foot.
const SCENERY = {
  cherry: { name: 'Cherry tree', fields: [['s', 'Size', 0.1], ['foot', 'Crown height', 5], ['seed', 'Its own look', 1]] },
  flower: { name: 'Giant flower', grows: true, fields: [] },
  stake: { name: 'Stake', fields: [['top', 'Top', 5]] },
  hive: { name: 'Hive', hangs: true, fields: [] },
  bush: { name: 'Bush', fields: [] },
  drift: { name: 'Petal drift', fields: [] },
  clover: { name: 'Clover patch', fields: [] },
  stone: { name: 'Flat stone', fields: [] },
  path: { name: 'Worn path', fields: [] },
};
// A pond sunk into a painted meadow's ground: the ground steps up to a low stone lip either side, then dips to its bed
// (the meadow paints the lips, the bed and the water from this). Rewrites the ground line round the pond, keeping the
// rest; used when a pond is moved or stretched in the studio.
const LIP = 32;
function sinkPond(map, was, w) {
  const G = map.groundY;
  const T = map.terrain ?? [[0, G], [map.width, G]];
  const lo = Math.min(was.x1, w.x1) - LIP - 2;
  const hi = Math.max(was.x2, w.x2) + LIP + 2;
  const keep = T.filter(([x]) => x < lo || x > hi);
  const bed = Math.max(G + 16, Math.round(w.y + 14));
  const pond = [[w.x1 - LIP, G], [w.x1 - LIP, G - 8], [w.x1, G - 8], [w.x1 + 28, bed], [w.x2 - 28, bed], [w.x2, G - 8], [w.x2 + LIP, G - 8], [w.x2 + LIP, G]];
  map.terrain = [...keep, ...pond].sort((a, b) => a[0] - b[0]);
  if (map.terrain[0][0] !== 0) map.terrain.unshift([0, G]);
  if (map.terrain.at(-1)[0] !== map.width) map.terrain.push([map.width, G]);
}
// where a painted thing is picked and drawn: its anchor (the hive's top, the flower's foot, the rest's foot)
const anchorY = (m, o) => (o.kind === 'hive' ? o.top : o.y ?? m.groundY);
const REACH = 80; // a floor this far above another is a jump; further needs a rope (the map rules)
const copy = (v) => (v === undefined ? undefined : structuredClone(v));
const take = (map) => Object.fromEntries(KEYS.map((k) => [k, copy(map[k])]));
const groundOf = (map) => groundLine(map.terrain ?? [[0, map.groundY], [map.width, map.groundY]], map.groundY);
const mostOf = (list, key, d) => {
  const n = new Map();
  for (const o of list ?? []) if (o?.[key] != null) n.set(o[key], (n.get(o[key]) ?? 0) + 1);
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0] ?? d;
};

// A value written as JavaScript (a layout file is code the game imports): one object per line in a list.
function lit(v) {
  if (v === undefined) return 'undefined';
  if (typeof v === 'number') return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : v > 0 ? 'Infinity' : v < 0 ? '-Infinity' : 'NaN';
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return JSON.stringify(v);
  if (Array.isArray(v)) return `[${v.map(lit).join(', ')}]`;
  const parts = Object.entries(v).filter(([k, x]) => x !== undefined && !k.startsWith('_')).map(([k, x]) => `${/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k)}: ${lit(x)}`);
  return parts.length ? `{ ${parts.join(', ')} }` : '{}';
}
function layoutFile(map, set, made = null) {
  const block = (obj, pad) => Object.entries(obj).map(([k, v]) => (Array.isArray(v) && v.some((o) => o && typeof o === 'object' && !Array.isArray(o)) ? `${pad}${k}: [\n${v.map((o) => `${pad}  ${lit(o)},`).join('\n')}\n${pad}],` : `${pad}${k}: ${lit(v)},`));
  // (`made`: the map's hand-made platforms, kept for the ledge art check: where the map's painted ledges are. The
  // game never reads it.)
  const keep = made ? `  made: {\n${block(made, '    ').join('\n')}\n  },\n` : '';
  return `// ${map.name ?? map.id} (data/maps.js ${map.id}): its layout, edited in Tengu Studio (docs/studio.md): ${Object.keys(set).join(', ')}.\n// Laid over the map last (data/maps.js), so this is what the game plays. The studio writes this file.\nexport default {\n  map: ${JSON.stringify(map.id)},\n  version: 1,\n  set: {\n${block(set, '    ').join('\n')}\n  },\n${keep}};\n`;
}
function indexFile(ids) {
  const list = [...ids].sort();
  const name = (id) => (/^[A-Za-z_$][\w$]*$/.test(id) ? id : `L_${id.replace(/\W/g, '_')}`);
  return `// Every map whose layout was edited in Tengu Studio (docs/studio.md), by map id: the platforms, ropes, doors,\n// spawns, spots, springs, lamps, ground line or size it changed, laid over the map last (data/maps.js). The\n// studio writes these files (never by hand).\n${list.map((id) => `import ${name(id)} from './${id}.js';`).join('\n')}${list.length ? '\n' : ''}\nexport const LAYOUTS = {${list.length ? ` ${list.map((id) => (name(id) === id ? id : `${JSON.stringify(id)}: ${name(id)}`)).join(', ')} ` : ''}};\n`;
}

export default {
  id: 'layout',
  name: 'Layout',
  icon: '⊞',
  group: 'edit',
  order: 20,
  hint: 'platforms, ropes, doors, spawns, spots, springs, lamps, the ground; walk paths and checks live',
  init(S) {
    this.sel = null; // { kind, i, part }
    this.hover = null;
    this.drag = null;
    this.placing = null;
    this.dirty = new Set();
    this.base = new Map(); // each map's layout as it was before its first edit here (what changed is saved)
    this.stale = false; // monsters and doors in the world are from before an edit (re-enter to see them)
    this.sure = false;
    this.show = S.store.get('layout:show', { paths: true, moves: false, problems: true, ...Object.fromEntries(ORDER.map((k) => [k, true])) });
    this.follow = S.store.get('layout:follow', true);
    this.findings = null;
    this.reach = null;
    this.lastForget = 0;
    window.addEventListener('beforeunload', (e) => {
      if (this.dirty.size) {
        e.preventDefault();
        e.returnValue = '';
      }
    });
    S.on('map', () => {
      this.sel = null;
      this.hover = null;
      this.drag = null;
      this.placing = null;
      this.stale = false;
      this.sure = false;
      this.findings = null;
      this.reach = null;
    });
    // (playing a room you've changed: in with the monsters and doors as edited)
    S.on('mode', (m) => {
      if (m === 'play' && this.stale) this.reenter(S);
    });
  },
  // ---------- the layout, changed through the history ----------
  // Everything worked out from the layout is forgotten and worked out again (walk paths, surfaces, the
  // scenery's notes, the checks).
  refresh(S, map = S.map) {
    forgetNav(map);
    forgetLayout(map);
    this.findings = null;
    this.reach = null;
    this.ledges = null;
    S.redraw();
  },
  apply(S, id, state) {
    const map = MAPS[id];
    for (const k of KEYS) {
      if (state[k] === undefined) delete map[k];
      else map[k] = copy(state[k]);
    }
    this.touch(S, map);
  },
  touch(S, map = S.map) {
    this.dirty.add(map.id);
    this.refresh(S, map);
    S.status(`${map.name ?? map.id}  ·  layout not saved`);
    S.keepInside();
    if (S.open === 'layout') S.refreshPanel();
  },
  // One undoable change: `fn(map)` changes the map in place.
  edit(S, label, fn, { spawns = false, map = S.map } = {}) {
    if (!this.base.has(map.id)) this.base.set(map.id, take(map));
    const before = take(map);
    fn(map);
    const after = take(map);
    if (JSON.stringify(before) === JSON.stringify(after)) return;
    const id = map.id;
    S.history.record({ label, do: () => this.apply(S, id, after), undo: () => this.apply(S, id, before) });
    this.apply(S, id, after);
    if (spawns) this.stale = true;
  },
  // A platform `p` moved or stretched from `was`: what stands on it comes along (monsters, spots, springs,
  // doors: kept on it), its own ropes too (their feet finding the floor under them again), ropes down onto it
  // find their floor again, and if it's now out of a jump's reach with no rope, one is hung from its middle (the
  // map rule, data/climb.js ropeFor). Stretched, things keep their place (only kept on it).
  rehang(map, was, p) {
    if (!map.ropes) map.ropes = [];
    const groundAt = groundOf(map);
    const below = (x, y) => {
      let best = groundAt(x);
      for (const o of map.platforms) if (!o.drift && o.y > y + 1 && x >= o.x && x <= o.x + o.w && o.y < best) best = o.y;
      return best;
    };
    const dx = p.w === was.w ? p.x - was.x : 0;
    for (const kind of ['spawns', 'nodes', 'springs', 'portals', 'objects']) {
      for (const o of map[kind] ?? []) {
        if (o.x == null || Math.abs((o.y ?? map.groundY) - was.y) >= 2 || o.x < was.x - 2 || o.x > was.x + was.w + 2) continue;
        o.x = Math.round(Math.max(p.x + 4, Math.min(p.x + p.w - 4, o.x + dx)));
        o.y = p.y;
        if (kind === 'spawns' || kind === 'portals' || kind === 'objects') this.stale = true;
      }
    }
    let own = 0;
    for (const r of map.ropes) {
      if (Math.abs(r.top - was.y) < 2 && r.x >= was.x - 16 && r.x <= was.x + was.w + 16) {
        r.x = Math.round(Math.max(p.x + 6, Math.min(p.x + p.w - 6, r.x + dx)));
        r.top = p.y;
        r.bottom = below(r.x, r.top);
        own++;
      } else if (Math.abs(r.bottom - was.y) < 2 && r.x >= was.x - 2 && r.x <= was.x + was.w + 2) r.bottom = below(r.x, r.top);
      // (a rope that only passes by it is left alone: you can grab a rope anywhere along it)
    }
    map.ropes = map.ropes.filter((r) => r.bottom - r.top >= 4);
    if (!own && !p.drift) {
      const r = ropeFor(p, map.platforms, groundAt);
      if (r) map.ropes.push(r);
    }
  },
  // While a platform is dragged: what follows it, worked out from where everything was when the drag began.
  dragFollow(m, d, o) {
    if (!this.follow) return;
    for (const k of ['spawns', 'nodes', 'springs', 'portals', 'objects', 'ropes']) if (d.before[k] !== undefined) m[k] = copy(d.before[k]);
    this.rehang(m, d.orig, o);
  },
  // Where a thing put down at (x, y) stands: on the floor under the pointer (a little above a floor counts as
  // on it). null if there's no floor there.
  floorAt(S, x, y) {
    const nav = navOf(S.map);
    const i = floorUnder(nav, x, y - 30);
    return i < 0 ? null : nav.surfaces[i].yAt(x);
  },
  reenter(S) {
    const at = { ...S.view };
    S.goTo(S.map.id, { keepView: true, keepHistory: true });
    Object.assign(S.view, at);
    this.stale = false;
    S.log('Re-entered the room: monsters and doors as edited.');
  },
  // ---------- picking ----------
  pick(S, x, y) {
    const m = S.map;
    const t = Math.max(5, 7 / S.k());
    for (const kind of ORDER) {
      if (!this.show[kind]) continue;
      const list = m[kind] ?? [];
      for (let i = list.length - 1; i >= 0; i--) {
        const o = list[i];
        if (kind === 'portals') {
          if (o.x != null && x >= o.x - 16 && x <= o.x + 16 && y >= (o.y ?? m.groundY) - 52 && y <= (o.y ?? m.groundY) + 3) return { kind, i, part: 'body' };
        } else if (kind === 'spawns') {
          if (Math.hypot(x - o.x, y - (o.y - 12)) < t + 7) return { kind, i, part: 'body' };
        } else if (kind === 'nodes' || kind === 'springs') {
          if (Math.hypot(x - o.x, y - (o.y - 6)) < t + 5) return { kind, i, part: 'body' };
        } else if (kind === 'lamps') {
          if (Math.hypot(x - o.x, y - o.y) < t + 4) return { kind, i, part: 'body' };
        } else if (kind === 'water') {
          if (x >= o.x1 - t && x <= o.x2 + t && Math.abs(y - o.y) < 16) return { kind, i, part: Math.abs(x - o.x1) < t + 4 ? 'left' : Math.abs(x - o.x2) < t + 4 ? 'right' : 'body' };
        } else if (kind === 'scenery') {
          const ay = anchorY(m, o);
          if (Math.abs(x - o.x) < t + 12 && y > ay - 30 && y < ay + 12) return { kind, i, part: 'body' };
        } else if (kind === 'ropes') {
          if (Math.abs(x - o.x) < t && y >= o.top - t && y <= o.bottom + t) return { kind, i, part: Math.abs(y - o.top) < t + 3 ? 'top' : Math.abs(y - o.bottom) < t + 3 ? 'bottom' : 'body' };
        } else if (kind === 'terrain') {
          if (Math.hypot(x - o[0], y - o[1]) < t + 3) return { kind, i, part: 'body' };
        } else if (kind === 'platforms') {
          const deep = Math.min(o.thick ?? 14, 40);
          if (x >= o.x - t && x <= o.x + o.w + t && y >= o.y - t - 3 && y <= o.y + deep) return { kind, i, part: x < o.x + Math.max(t, 8) ? 'left' : x > o.x + o.w - Math.max(t, 8) ? 'right' : 'body' };
        }
      }
    }
    return null;
  },
  thing(S, s = this.sel) {
    return s ? S.map[s.kind]?.[s.i] ?? null : null;
  },
  // ---------- adding, copying, deleting, nudging ----------
  add(S, kind, x, y, shift) {
    const m = S.map;
    x = Math.round(x);
    y = Math.round(y);
    const floor = shift ? y : this.floorAt(S, x, y);
    let made = null;
    if (kind === 'platforms') {
      const p = { x: x - 80, y: shift ? Math.round(y / 10) * 10 : y, w: 160 };
      const style = mostOf(m.platforms, 'style', null);
      if (style) p.style = style;
      this.edit(S, 'Added a platform', (map) => {
        map.platforms.push(p);
        if (this.follow) this.rehang(map, { ...p, y: -9999 }, p);
      });
      made = { kind, i: m.platforms.length - 1 };
    } else if (kind === 'ropes') {
      const over = (m.platforms ?? []).filter((p) => !p.drift && p.y < y && x >= p.x && x <= p.x + p.w).sort((a, b) => b.y - a.y)[0];
      if (!over) return S.log('A rope hangs from a platform: click under one.', 'warn');
      const groundAt = groundOf(m);
      let bottom = groundAt(x);
      for (const o of m.platforms) if (!o.drift && o.y > over.y + 1 && x >= o.x && x <= o.x + o.w && o.y < bottom) bottom = o.y;
      this.edit(S, 'Hung a rope', (map) => (map.ropes ??= []).push({ x, top: over.y, bottom }));
      made = { kind, i: m.ropes.length - 1 };
    } else if (kind === 'terrain') {
      this.edit(S, 'Added a ground point', (map) => {
        if (!map.terrain) map.terrain = [[0, map.groundY], [map.width, map.groundY]];
        const j = map.terrain.findIndex((q) => q[0] > x);
        map.terrain.splice(j < 0 ? map.terrain.length : j, 0, [x, y]);
      });
      made = { kind, i: m.terrain.findIndex((q) => q[0] === x && q[1] === y) };
    } else {
      if (floor == null && kind !== 'lamps' && kind !== 'scenery') return S.log('There is no floor there to stand it on (Shift: put it anywhere).', 'warn');
      const ids = new Set((m.portals ?? []).map((p) => p.id));
      let n = 1;
      while (ids.has(`door${n}`)) n++;
      const o = kind === 'portals' ? { id: `door${n}`, x, y: floor, to: '' }
        : kind === 'spawns' ? { mob: mostOf(m.spawns, 'mob', Object.keys(MOBS)[0]), x, y: floor }
          : kind === 'nodes' ? { kind: mostOf(m.nodes, 'kind', 'herb'), x, y: floor }
            : kind === 'springs' ? { x, y: floor, up: 160, kind: mostOf(m.springs, 'kind', 'spring') }
              : kind === 'scenery' ? { kind: 'bush', x }
                : { x, y };
      this.edit(S, `Added a ${KINDS[kind].one.toLowerCase()}`, (map) => (map[kind] ??= []).push(o), { spawns: kind === 'spawns' || kind === 'portals' });
      made = { kind, i: m[kind].length - 1 };
    }
    this.sel = made && made.i >= 0 ? { ...made, part: 'body' } : null;
    S.refreshPanel();
  },
  remove(S) {
    const s = this.sel;
    if (!s) return;
    if (s.kind === 'terrain' && S.map.terrain.length <= 2) return S.log('The ground line needs two points at least.', 'warn');
    this.edit(S, `Deleted a ${KINDS[s.kind].one.toLowerCase()}`, (map) => {
      const [gone] = map[s.kind].splice(s.i, 1);
      // (a platform takes its own ropes with it)
      if (s.kind === 'platforms' && this.follow) map.ropes = (map.ropes ?? []).filter((r) => !(Math.abs(r.top - gone.y) < 2 && r.x >= gone.x - 16 && r.x <= gone.x + gone.w + 16));
    }, { spawns: s.kind === 'spawns' || s.kind === 'portals' });
    this.sel = null;
    S.refreshPanel();
  },
  duplicate(S) {
    const s = this.sel;
    const o = this.thing(S);
    if (!o || s.kind === 'terrain') return;
    const c = copy(o);
    if (s.kind === 'platforms') c.x += o.w + 40;
    else c.x += 40;
    if (s.kind === 'portals') {
      const ids = new Set(S.map.portals.map((p) => p.id));
      let n = 2;
      while (ids.has(`${o.id}${n}`)) n++;
      c.id = `${o.id}${n}`;
    }
    this.edit(S, `Copied a ${KINDS[s.kind].one.toLowerCase()}`, (map) => {
      map[s.kind].push(c);
      if (s.kind === 'platforms' && this.follow) this.rehang(map, { ...c, y: -9999 }, c);
    }, { spawns: s.kind === 'spawns' || s.kind === 'portals' });
    this.sel = { kind: s.kind, i: S.map[s.kind].length - 1, part: 'body' };
    S.refreshPanel();
  },
  nudge(S, dx, dy) {
    const s = this.sel;
    if (!this.thing(S)) return;
    this.edit(S, 'Nudged', (map) => {
      const o = map[s.kind][s.i];
      if (s.kind === 'terrain') {
        o[0] += dx;
        o[1] += dy;
        return;
      }
      const was = { ...o };
      if (s.kind === 'ropes') {
        o.x += dx;
        return;
      }
      o.x += dx;
      o.y += dy;
      if (s.kind === 'platforms' && this.follow) this.rehang(map, was, o);
    }, { spawns: s.kind === 'spawns' || s.kind === 'portals' });
  },
  // Sets fields of the picked thing (from the panel).
  set(S, patch, label) {
    const s = this.sel;
    if (!this.thing(S)) return;
    this.edit(S, label, (map) => {
      const o = map[s.kind][s.i];
      const was = { ...o };
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined || v === '' || v === false) delete o[k];
        else o[k] = v;
      }
      if (s.kind === 'platforms' && this.follow && (was.x !== o.x || was.y !== o.y || was.w !== o.w)) this.rehang(map, was, o);
    }, { spawns: s.kind === 'spawns' || s.kind === 'portals' });
  },
  setMap(S, patch, label) {
    this.edit(S, label, (map) => {
      for (const [k, v] of Object.entries(patch)) {
        if (v === undefined) delete map[k];
        else map[k] = v;
      }
    });
  },
  async save(S, map = S.map) {
    const id = map.id;
    const base = this.base.get(id);
    const changed = base ? KEYS.filter((k) => JSON.stringify(map[k]) !== JSON.stringify(base[k])) : [];
    const keys = [...new Set([...Object.keys(LAYOUTS[id]?.set ?? {}), ...changed])].filter((k) => KEYS.includes(k) && map[k] !== undefined);
    if (!keys.length) return S.log('Nothing to save: the layout is as the map has it.');
    const set = Object.fromEntries(keys.map((k) => [k, copy(map[k])]));
    // (the hand-made platforms kept beside it, from the first save on: a layout saved before has its own already)
    const made = LAYOUTS[id]?.made ?? (!LAYOUTS[id] && set.platforms && base?.platforms ? { platforms: copy(base.platforms) } : null);
    const r = await S.api.save(`src/data/layouts/${id}.js`, layoutFile(map, set, made));
    if (!r.ok) return S.log(`Couldn't save the layout: ${r.why}`, 'err');
    LAYOUTS[id] = { map: id, version: 1, set, ...(made ? { made } : {}) };
    const r2 = await S.api.save('src/data/layouts/index.js', indexFile(Object.keys(LAYOUTS)));
    if (!r2.ok) return S.log(`Saved the layout, but not the list of layouts: ${r2.why}`, 'err');
    this.dirty.delete(id);
    S.log(`Saved ${map.name ?? id}'s layout (${keys.join(', ')}; ${r.bytes} bytes)`, 'ok');
    if (map === S.map) S.status(`${map.name ?? id}  ·  layout saved`);
    S.refreshPanel();
  },
  // Back to the map's own layout: its layout file goes, and the studio reloads to show the map as data/maps.js has it.
  async forget(S) {
    const id = S.map.id;
    const r = await S.api.remove(`src/data/layouts/${id}.js`);
    if (!r.ok) return S.log(`Couldn't remove the layout: ${r.why}`, 'err');
    delete LAYOUTS[id];
    const r2 = await S.api.save('src/data/layouts/index.js', indexFile(Object.keys(LAYOUTS)));
    if (!r2.ok) return S.log(`Removed the layout, but not from the list: ${r2.why}`, 'err');
    this.dirty.delete(id);
    S.log(`${S.map.name ?? id} is back to its own layout: reloading.`, 'ok');
    setTimeout(() => location.reload(), 400);
  },
  // ---------- the pointer ----------
  onPointer(S, e) {
    if (S.mode !== 'edit' || e.alt) return false;
    const m = S.map;
    if (e.type === 'move') {
      this.at = { x: e.x, y: e.y };
      const d = this.drag;
      if (d) {
        const o = m[d.kind][d.i];
        const dx = e.x - d.x;
        const dy = e.y - d.y;
        if (!d.moved && Math.hypot(dx, dy) * S.k() < 3) return true;
        d.moved = true;
        const r = (v) => (e.shift ? Math.round(v / 10) * 10 : Math.round(v));
        const w = d.orig;
        if (d.kind === 'platforms') {
          if (d.part === 'left') {
            o.x = Math.min(w.x + w.w - 20, r(w.x + dx));
            o.w = w.x + w.w - o.x;
          } else if (d.part === 'right') o.w = Math.max(20, r(w.w + dx));
          else {
            o.x = r(w.x + dx);
            o.y = r(w.y + dy);
          }
          this.dragFollow(m, d, o);
        } else if (d.kind === 'ropes') {
          if (d.part === 'top') o.top = Math.min(o.bottom - 8, r(w.top + dy));
          else if (d.part === 'bottom') o.bottom = Math.max(o.top + 8, r(w.bottom + dy));
          else o.x = r(w.x + dx);
        } else if (d.kind === 'terrain') {
          const T = m.terrain;
          const lo = d.i > 0 ? T[d.i - 1][0] : 0;
          const hi = d.i < T.length - 1 ? T[d.i + 1][0] : m.width;
          o[0] = d.i === 0 ? 0 : d.i === T.length - 1 ? m.width : Math.max(lo, Math.min(hi, r(w[0] + dx)));
          o[1] = r(w[1] + dy);
        } else if (d.kind === 'water') {
          if (d.part === 'left') o.x1 = Math.min(o.x2 - 60, r(w.x1 + dx));
          else if (d.part === 'right') o.x2 = Math.max(o.x1 + 60, r(w.x2 + dx));
          else {
            o.x1 = r(w.x1 + dx);
            o.x2 = r(w.x2 + dx);
          }
          // (on a painted meadow the ground sinks under the pond with its stone lips, and the jetty stays at its edge)
          if (m.look?.painted === 'petalmeadow' && o.kind === 'pond') {
            m.terrain = copy(d.before.terrain);
            sinkPond(m, w, o);
            const jet = (m.platforms ?? []).find((p) => p.art === 'jetty');
            if (jet) {
              jet.x = o.x1;
              jet.y = m.groundY - 8;
            }
            if (performance.now() - this.lastForget > 90) {
              this.lastForget = performance.now();
              this.refresh(S);
            }
          }
        } else if (d.kind === 'scenery') {
          o.x = r(w.x + dx);
          const ddx = o.x - w.x;
          if (w.top && Array.isArray(w.top)) o.top = [w.top[0] + ddx, w.top[1]];
          if (w.head) o.head = { ...w.head, x: w.head.x + ddx };
          if (SCENERY[o.kind]?.hangs) {
            // (it hangs from the underside of the ledge above it)
            const over = (m.platforms ?? []).filter((p) => !p.drift && o.x > p.x + 10 && o.x < p.x + p.w - 10 && p.y < (m.groundY ?? 9999) - 60).sort((a, b) => Math.abs(a.y - w.top) - Math.abs(b.y - w.top))[0];
            if (over) {
              const len = (w.bottom ?? w.top + 80) - w.top;
              o.top = over.y + 6;
              o.bottom = o.top + len;
            }
          }
        } else {
          o.x = r(w.x + dx);
          const y = w.y + dy;
          const f = d.kind === 'lamps' || e.shift ? null : this.floorAt(S, o.x, y);
          o.y = f ?? r(y);
        }
        // (the walk paths follow as you drag, a few times a second)
        if (['platforms', 'terrain'].includes(d.kind) && performance.now() - this.lastForget > 90) {
          this.lastForget = performance.now();
          this.refresh(S);
        }
        S.redraw();
        return true;
      }
      const hv = this.pick(S, e.x, e.y);
      if (JSON.stringify(hv) !== JSON.stringify(this.hover)) {
        this.hover = hv;
        S.redraw();
      }
      if (this.placing) S.redraw();
      return true;
    }
    if (e.type === 'down' && e.button === 0) {
      if (this.placing) {
        this.add(S, this.placing, e.x, e.y, e.shift);
        if (!e.shift) this.placing = null;
        S.refreshPanel();
        return true;
      }
      const hit = this.pick(S, e.x, e.y);
      this.sel = hit;
      this.sure = false;
      if (hit) {
        if (!this.base.has(m.id)) this.base.set(m.id, take(m));
        this.drag = { ...hit, x: e.x, y: e.y, orig: copy(m[hit.kind][hit.i]), before: take(m), moved: false };
      }
      S.refreshPanel();
      S.redraw();
      return true;
    }
    if (e.type === 'up' && this.drag) {
      const d = this.drag;
      this.drag = null;
      if (!d.moved) return true;
      const o = m[d.kind][d.i];
      if (d.kind === 'platforms') this.dragFollow(m, d, o);
      // (a rope's ends settle onto the platform and the floor they were let go near)
      if (d.kind === 'ropes') {
        const nav = navOf(m);
        const near = (y) => nav.surfaces.filter((s) => o.x >= s.x1 - 16 && o.x <= s.x2 + 16).map((s) => s.yAt(Math.max(s.x1, Math.min(s.x2, o.x)))).sort((a, b) => Math.abs(a - y) - Math.abs(b - y))[0];
        const top = near(o.top);
        const bottom = near(o.bottom);
        if (top != null && Math.abs(top - o.top) < 24) o.top = top;
        if (bottom != null && Math.abs(bottom - o.bottom) < 24) o.bottom = bottom;
      }
      const after = take(m);
      const id = m.id;
      const label = d.kind === 'platforms' && d.part !== 'body' ? 'Stretched a platform' : `Moved a ${KINDS[d.kind].one.toLowerCase()}`;
      S.history.record({ label, do: () => this.apply(S, id, after), undo: () => this.apply(S, id, d.before) });
      this.apply(S, id, after);
      if (d.kind === 'spawns' || d.kind === 'portals') this.stale = true;
      this.sel = { kind: d.kind, i: d.i, part: 'body' };
      S.refreshPanel();
      return true;
    }
    return false;
  },
  keys: [
    ...['Delete', 'Backspace'].map((key) => ({ key, label: 'Delete what you picked (Layout)', run: (S) => S.open === 'layout' && S.plugins.find((p) => p.id === 'layout').remove(S) })),
    { key: 'd', ctrl: true, label: 'Copy what you picked, beside it (Layout)', run: (S) => S.open === 'layout' && S.plugins.find((p) => p.id === 'layout').duplicate(S) },
    { key: 's', ctrl: true, label: 'Save the layout (Layout)', run: (S) => S.open === 'layout' && S.plugins.find((p) => p.id === 'layout').save(S) },
    { key: 'Escape', label: 'Stop placing / let go (Layout)', run: (S) => {
      const L = S.plugins.find((p) => p.id === 'layout');
      if (S.open !== 'layout') return;
      L.placing = null;
      L.sel = null;
      S.refreshPanel();
      S.redraw();
    } },
    ...[['ArrowLeft', -1, 0], ['ArrowRight', 1, 0], ['ArrowUp', 0, -1], ['ArrowDown', 0, 1]].flatMap(([key, dx, dy]) => [false, true].map((shift) => ({
      key,
      shift,
      label: `Nudge ${shift ? '10' : '1'} (Layout)`,
      run: (S) => S.open === 'layout' && S.plugins.find((p) => p.id === 'layout').nudge(S, dx * (shift ? 10 : 1), dy * (shift ? 10 : 1)),
    }))),
  ],
  // ---------- drawing over the view ----------
  overlay(S, g) {
    if (S.open !== 'layout' || S.mode !== 'edit') return;
    this.ledgeMarks(S, g);
    const m = S.map;
    const px = g.px;
    const DARK = 'rgba(14,8,22,0.8)';
    const label = (txt, x, y, col, size = 11) => {
      g.save();
      g.font = `800 ${size * px}px Nunito, sans-serif`;
      g.lineJoin = 'round';
      g.lineWidth = 3.5 * px;
      g.strokeStyle = DARK;
      g.strokeText(txt, x, y);
      g.fillStyle = col;
      g.fillText(txt, x, y);
      g.restore();
    };
    // every mark is drawn twice, a dark halo and then its colour, so it reads on any map, light or dark
    const ink = (col, w, dash) => {
      g.save();
      g.setLineDash(dash ? dash.map((d) => d * px) : []);
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.strokeStyle = DARK;
      g.lineWidth = (w + 2.4) * px;
      g.stroke();
      g.strokeStyle = col;
      g.lineWidth = w * px;
      g.stroke();
      g.restore();
    };
    const dot = (x, y, r, col) => {
      g.fillStyle = DARK;
      g.beginPath();
      g.arc(x, y, (r + 1.4) * px, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y, r * px, 0, Math.PI * 2);
      g.fill();
    };
    const ring = (x, y, r, col, w = 2) => {
      g.beginPath();
      g.arc(x, y, r * px, 0, Math.PI * 2);
      ink(col, w);
    };
    const box = (x, y, w, hh, col, lw = 1.5, dash) => {
      g.beginPath();
      g.rect(x, y, w, hh);
      ink(col, lw, dash);
    };
    const isSel = (kind, i) => this.sel?.kind === kind && this.sel.i === i;
    const isHov = (kind, i) => this.hover?.kind === kind && this.hover.i === i;
    const tone = (kind, i) => (isSel(kind, i) ? '#ffd98a' : isHov(kind, i) ? '#ffffff' : KINDS[kind].col);
    // the floors: green where you can get to and back, orange a dead end, red nobody can reach
    if (this.show.paths) {
      try {
        this.reach ??= reachOf(m);
        const { nav, reach, back } = this.reach;
        nav.surfaces.forEach((s, i) => {
          const col = !reach.has(i) ? '#ff5a6e' : !back.has(i) ? '#ffa44f' : '#7ee0a8';
          g.beginPath();
          for (let x = s.x1; x <= s.x2; x += Math.max(4, (s.x2 - s.x1) / 40)) x === s.x1 ? g.moveTo(x, s.yAt(x)) : g.lineTo(x, s.yAt(x));
          g.lineTo(s.x2, s.yAt(s.x2));
          ink(col, reach.has(i) && back.has(i) ? 2.5 : 4);
          if (!reach.has(i)) label("can't get here", s.x1 + 4 * px, s.yAt(s.x1) + 18 * px, '#ff8c9a', 12);
          else if (!back.has(i)) label('dead end: no way back', s.x1 + 4 * px, s.yAt(s.x1) + 18 * px, '#ffc07a', 12);
        });
        if (this.show.moves) {
          const COL = { jump: '#ffd98a', drop: '#8fc8ff', walk: '#c9b6ff', spout: '#ff9ad5' };
          nav.surfaces.forEach((s, i) => {
            for (const e of nav.edges[i] ?? []) {
              if (e.kind === 'ropeUp' || e.kind === 'ropeDown') continue;
              const b = nav.surfaces[e.to];
              const x0 = (e.lo + e.hi) / 2;
              const y0 = s.yAt(Math.max(s.x1, Math.min(s.x2, x0)));
              const x1 = e.land ?? Math.max(b.x1, Math.min(b.x2, x0));
              const y1 = b.yAt(Math.max(b.x1, Math.min(b.x2, x1)));
              g.beginPath();
              g.moveTo(x0, y0);
              g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 22, x1, y1);
              ink(COL[e.kind] ?? '#ffffff', 1.5, e.kind === 'drop' ? [4, 4] : null);
            }
          });
        }
      } catch (err) {
        label(`walk paths: ${err.message}`, S.viewRect().x + 10 * px, S.viewRect().y + 20 * px, '#ff8c9a');
      }
    }
    // platforms: their boxes, end grips; how far above the floor under them (a jump reaches 80)
    if (this.show.platforms) {
      const groundAt = groundOf(m);
      (m.platforms ?? []).forEach((p, i) => {
        const col = tone('platforms', i);
        box(p.x, p.y, p.w, Math.min(p.thick ?? 10, 40), col, isSel('platforms', i) ? 2.2 : 1.4, p.drift ? [5, 4] : null);
        for (const gx of [p.x, p.x + p.w]) {
          g.fillStyle = DARK;
          g.fillRect(gx - 4.4 * px, p.y - 4.4 * px, 8.8 * px, 8.8 * px);
          g.fillStyle = col;
          g.fillRect(gx - 3 * px, p.y - 3 * px, 6 * px, 6 * px);
        }
        if (isSel('platforms', i) || isHov('platforms', i) || (this.drag?.kind === 'platforms' && this.drag.i === i)) {
          const cx = p.x + p.w / 2;
          let under = groundAt(cx);
          for (const o of m.platforms) if (o !== p && !o.drift && o.y > p.y && cx >= o.x && cx <= o.x + o.w && o.y < under) under = o.y;
          const up = Math.round(under - p.y);
          const ok = up <= REACH;
          g.beginPath();
          g.moveTo(cx, p.y);
          g.lineTo(cx, under);
          ink(ok ? '#7ee0a8' : '#e6c08a', 1.5, [3, 3]);
          label(`${up} above the floor: ${ok ? 'a jump' : 'needs a rope'}`, cx + 7 * px, (p.y + under) / 2, ok ? '#a6f0c4' : '#f2d3a0', 12);
          label(`${p.style ?? 'ledge'} · ${Math.round(p.x)}, ${Math.round(p.y)} · ${Math.round(p.w)} wide${p.bare ? ' · drawn by the room' : ''}`, p.x, p.y - 9 * px, col, 11);
        }
      });
    }
    if (this.show.terrain && m.terrain) {
      g.beginPath();
      m.terrain.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      ink('rgba(126,224,168,0.7)', 1.5);
      m.terrain.forEach(([x, y], i) => dot(x, y, isSel('terrain', i) ? 5 : 3.5, tone('terrain', i)));
    }
    if (this.show.ropes) {
      (m.ropes ?? []).forEach((r, i) => {
        const col = tone('ropes', i);
        g.beginPath();
        g.moveTo(r.x, r.top);
        g.lineTo(r.x, r.bottom);
        ink(col, isSel('ropes', i) ? 3 : 2, [6, 4]);
        dot(r.x, r.top, 3.5, col);
        dot(r.x, r.bottom, 3.5, col);
      });
    }
    if (this.show.lamps) {
      (m.lamps ?? []).forEach((l, i) => {
        g.fillStyle = 'rgba(255,233,168,0.10)';
        g.beginPath();
        g.arc(l.x, l.y, 40, 0, Math.PI * 2);
        g.fill();
        dot(l.x, l.y, 4, tone('lamps', i));
      });
    }
    if (this.show.water) {
      (m.water ?? []).forEach((wt, i) => {
        const col = tone('water', i);
        g.save();
        g.setLineDash([6 / S.k(), 4 / S.k()]);
        g.strokeStyle = col;
        g.lineWidth = 2 / S.k();
        g.strokeRect(wt.x1, wt.y - 4, wt.x2 - wt.x1, 14);
        g.restore();
        dot(wt.x1, wt.y, 4, col);
        dot(wt.x2, wt.y, 4, col);
      });
    }
    if (this.show.scenery) {
      (m.scenery ?? []).forEach((o, i) => {
        const ay = anchorY(m, o);
        const col = tone('scenery', i);
        dot(o.x, ay, 4.5, col);
        g.save();
        g.font = `${11 / S.k()}px sans-serif`;
        g.fillStyle = col;
        g.textAlign = 'center';
        g.fillText(SCENERY[o.kind]?.name ?? o.kind, o.x, ay - 10 / S.k());
        g.restore();
      });
    }
    if (this.show.springs) {
      (m.springs ?? []).forEach((sp, i) => {
        const col = tone('springs', i);
        g.beginPath();
        g.moveTo(sp.x, sp.y);
        g.lineTo(sp.x, sp.y - (sp.up ?? 120));
        ink(col, 1.5, [3, 3]);
        ring(sp.x, sp.y - 6, 6, col);
        label(`${sp.kind ?? 'spring'} ↑${sp.up ?? 120}`, sp.x + 9 * px, sp.y - 9 * px, col);
      });
    }
    if (this.show.nodes) {
      (m.nodes ?? []).forEach((n, i) => {
        const col = tone('nodes', i);
        ring(n.x, n.y - 6, 6, col);
        label(n.kind ?? 'spot', n.x + 10 * px, n.y - 10 * px, col);
      });
    }
    if (this.show.spawns) {
      (m.spawns ?? []).forEach((sp, i) => {
        const col = tone('spawns', i);
        ring(sp.x, sp.y - 12, 8, col);
        label(`${MOBS[sp.mob]?.name ?? sp.mob}${sp.pack ? ` (${sp.pack})` : ''}`, sp.x + 11 * px, sp.y - 16 * px, col);
      });
    }
    if (this.show.portals) {
      (m.portals ?? []).forEach((p, i) => {
        if (p.x == null) return;
        const y = p.y ?? m.groundY;
        const col = tone('portals', i);
        box(p.x - 16, y - 52, 32, 52, col, isSel('portals', i) ? 2.5 : 1.6, p.hidden ? [4, 3] : null);
        const where = p.to ? `→ ${MAPS[p.to]?.name ?? p.to}${p.toPortal ? ` (${p.toPortal})` : ''}` : p.homestone ? '(homestone)' : '(arrival only)';
        label(`${p.id} ${where}${p.sealed ? ' · sealed' : ''}${p.hidden ? ' · hidden' : ''}`, p.x - 16, y - 58, col);
      });
    }
    // the checks' findings
    if (this.show.problems) {
      this.findings ??= layoutFindings(m);
      for (const f of this.findings) {
        if (!f.at || f.sev === 'info') continue;
        box(f.at.x - 4, f.at.y - 4, f.at.w + 8, f.at.h + 8, f.sev === 'bad' ? '#ff5a6e' : '#ffa44f', 2, [2, 3]);
      }
    }
    // what you're about to put down
    if (this.placing && this.at) {
      const { x, y } = this.at;
      const col = KINDS[this.placing].col;
      g.save();
      g.globalAlpha = 0.8;
      if (this.placing === 'platforms') box(x - 80, y, 160, 10, col, 2);
      else if (this.placing === 'ropes') {
        g.beginPath();
        g.moveTo(x, y - 60);
        g.lineTo(x, y + 60);
        ink(col, 2, [6, 4]);
      } else {
        const fy = this.placing === 'lamps' || this.placing === 'terrain' ? y : this.floorAt(S, x, y);
        ring(x, (fy ?? y) - 8, 8, col);
        if (fy == null) label('no floor here', x + 11 * px, y, '#ff8c9a');
      }
      g.restore();
    }
  },
  // ---------- ledge art (core/ledgeart.js) ----------
  // The map's hand-made platforms: as its layout file keeps them, or as the map had them before its first edit here.
  madeOf(map) {
    return LAYOUTS[map.id]?.made?.platforms ?? this.base.get(map.id)?.platforms ?? map.platforms ?? [];
  },
  checkLedges(S) {
    const map = S.map;
    this.ledges = { map: map.id, ...ledgeArtCheck(S, map, this.madeOf(map)) };
    const L = this.ledges;
    S.log(`Ledge art: ${L.ghosts.length ? `${L.ghosts.length} painted ledge${L.ghosts.length === 1 ? '' : 's'} with no floor on ${L.ghosts.length === 1 ? 'it' : 'them'}` : 'no painted ledge without its floor'}${L.unseen.length ? `, ${L.unseen.length} floor${L.unseen.length === 1 ? '' : 's'} nobody can see` : ''} (${L.ms} ms).`, L.ghosts.length || L.unseen.length ? 'warn' : 'ok');
    S.redraw();
    S.refreshPanel();
  },
  // Ledges with no look given the look of the map's own ledge nearest them (and painted floors whose painting isn't
  // there, that look too), as one undoable edit.
  dressNew(S) {
    const map = S.map;
    const unbare = (this.ledges?.map === map.id ? this.ledges.unseen : []).map((u) => u.i);
    const { platforms, dressed } = dressLedges(this.madeOf(map), map.platforms ?? [], { unbare });
    if (!dressed && !unbare.length) return S.log('Every ledge has the map’s look already (or the map has none of its own to give: its own ledges are all painted).');
    this.edit(S, 'Gave the ledges the map’s look', (m) => (m.platforms = platforms));
    S.log(`${dressed} ledge${dressed === 1 ? '' : 's'} took the look of the map's own ledge nearest ${dressed === 1 ? 'it' : 'them'}.`, 'ok');
    this.checkLedges(S);
  },
  ledgeMarks(S, g) {
    const L = this.ledges;
    if (!L || L.map !== S.map.id) return;
    const px = g.px;
    g.save();
    g.lineWidth = 3 * px;
    g.font = `800 ${11 * px}px Nunito, sans-serif`;
    for (const [list, col, say] of [[L.ghosts, '#ff4fd8', 'painted ledge, no floor'], [L.unseen, '#ffb04f', 'floor nobody can see']]) {
      g.strokeStyle = col;
      g.fillStyle = col;
      g.setLineDash([8 * px, 5 * px]);
      for (const q of list) {
        g.strokeRect(q.x, q.y - 10, q.w, 20);
        g.fillText(say, q.x + 4 * px, q.y - 14 * px);
      }
    }
    g.restore();
  },
  ledgeSection(S) {
    const m = S.map;
    const L = this.ledges?.map === m.id ? this.ledges : null;
    const made = this.madeOf(m);
    const looks = (m.platforms ?? []).filter((p) => !p.bare && !['style', 'thick', 'root', 'material', 'hang', 'posts', 'noProps'].some((k) => p[k] !== undefined)).length;
    const own = made.some((p) => !p.bare && p.style);
    const n = looks + (L?.unseen.length ?? 0);
    const look = (q) => S.centerOn(q.x + q.w / 2, q.y);
    return section('Ledge art', [
      note('A map’s ledges are drawn in its own look (a balcony, a desk, a bridge), and some are painted with its art instead (a pier, a bough, a painted shelf) where its own layout had them. After a draft or a move, the painting stays where it was: this finds a painted ledge with no floor on it now (it looks like somewhere to stand), and a painted floor with nothing painted under it (nobody can see it).'),
      buttons(button(L ? 'Check again' : 'Check the ledge art', () => this.checkLedges(S), { kind: 'main' }), own && n ? button(`Give ${n} ledge${n === 1 ? '' : 's'} the map’s look`, () => this.dressNew(S), { title: 'Each takes the look of the map’s own ledge nearest it (by height first); undoable' }) : null),
      L && !L.ghosts.length && !L.unseen.length ? note(`All good: ${L.checked} ledge line${L.checked === 1 ? '' : 's'} read, every painted ledge has its floor and every floor can be seen.`, 'ok') : null,
      ...(L?.ghosts ?? []).map((q) => h('div', { class: 'finding warn', onClick: () => look(q) }, h('span', { class: 'n' }, '!'), h('div', {}, h('b', {}, 'A painted ledge with no floor'), ` at ${q.x}–${q.x + q.w}, ${q.y}: the map’s art shows somewhere to stand, and nobody can. Put a floor back on it, or have its art painted out.`))),
      ...(L?.unseen ?? []).map((q) => h('div', { class: 'finding bad', onClick: () => look(q) }, h('span', { class: 'n' }, '!'), h('div', {}, h('b', {}, 'A floor nobody can see'), ` at ${q.x}–${q.x + q.w}, ${q.y}: it’s set to be painted by the map’s art, and nothing is painted there. Give it the map’s look (above), or move it back onto its painting.`))),
    ].filter(Boolean), { open: Boolean(L), id: 'layout-ledges' });
  },
  // ---------- the panel ----------
  panel(S, el) {
    const m = S.map;
    this.findings ??= layoutFindings(m);
    const bad = this.findings.filter((f) => f.sev === 'bad').length;
    const warn = this.findings.filter((f) => f.sev === 'warn').length;
    const saved = LAYOUTS[m.id];
    el.append(
      section('This map', [
        facts([
          ['Size', `${m.width ?? '?'} × ${m.height ?? '?'}`],
          ['Floors', `${navOf(m).surfaces.length} (${(m.platforms ?? []).length} platforms)`],
          ['Ropes, doors', `${(m.ropes ?? []).length}, ${(m.portals ?? []).length}`],
          ['Spawns, spots', `${(m.spawns ?? []).length}, ${(m.nodes ?? []).length}`],
          ['Layout', saved ? 'edited in the studio' : "the map's own"],
          ['Saved', this.dirty.has(m.id) ? h('span', { class: 'note warn' }, 'not yet') : 'yes'],
        ]),
        buttons(
          button('Save (Ctrl+S)', () => this.save(S), { kind: 'main' }),
          this.stale ? button('Re-enter the room', () => this.reenter(S), { title: 'The monsters and doors in the world are from before your edits: go in again to see them as edited (playing does this too).' }) : null,
        ),
        this.stale ? note('Monsters and doors in the world are from before your edits (re-enter, or play: F8).', 'warn') : null,
        toggle("What stands on a platform, and its ropes, follow it (a rope is hung when a jump won't reach)", () => this.follow, (v) => ((this.follow = v), S.store.set('layout:follow', v))),
      ]),
    );
    el.append(this.ledgeSection(S));
    const o = this.thing(S);
    if (o) el.append(this.inspector(S, o));
    // adding
    el.append(
      section('Add', [
        h('div', { class: 'chips' }, ORDER.map((k) => h('span', { class: 'chip' + (this.placing === k ? ' on' : ''), onClick: () => ((this.placing = this.placing === k ? null : k), S.refreshPanel(), S.redraw()) }, KINDS[k].one))),
        note(this.placing ? `Click in the view to put a ${KINDS[this.placing].one.toLowerCase()} there (it stands on the floor under the pointer; Shift: anywhere, and keep placing; Esc: stop).` : 'Pick what to add, then click in the view. Click a thing to pick it, drag to move it (a platform\'s ends stretch it); arrows nudge (Shift: 10).'),
      ]),
    );
    // the checks
    el.append(
      section(`Checks: ${bad ? `${bad} broken` : ''}${bad && warn ? ', ' : ''}${warn ? `${warn} to look at` : ''}${!bad && !warn ? 'all good' : ''}`, [
        this.findings.length
          ? this.findings.map((f, i) => h('div', { class: `finding ${f.sev}`, title: f.name, onClick: () => f.at && S.centerOn(f.at.x + f.at.w / 2, f.at.y + f.at.h / 2) }, h('span', { class: 'n' }, String(i + 1)), h('div', {}, f.msg)))
          : note('Every floor can be reached and left, nobody arrives next to a monster, ropes hang right, doors lead somewhere, spots have room.', 'ok'),
      ]),
    );
    // what's shown
    el.append(
      section('Show', [
        toggle('Walk paths (red: nobody can get there; orange: a dead end)', () => this.show.paths, (v) => this.setShow(S, 'paths', v)),
        toggle('Moves between floors (jumps, drops, walking off)', () => this.show.moves, (v) => this.setShow(S, 'moves', v)),
        toggle('Problems the checks found', () => this.show.problems, (v) => this.setShow(S, 'problems', v)),
        ...ORDER.map((k) => toggle(`${KINDS[k].many} (shown and pickable)`, () => this.show[k], (v) => this.setShow(S, k, v))),
      ], { open: false }),
    );
    // the map's size and ground
    el.append(
      section('Size and ground', [
        num('Width', { get: () => m.width, set: (v) => this.setMap(S, { width: Math.max(320, Math.round(v)) }, 'Map width'), step: 10 }),
        num('Height', { get: () => m.height ?? '', set: (v) => this.setMap(S, { height: Math.max(180, Math.round(v)) }, 'Map height'), step: 10 }),
        m.terrain
          ? note(`The ground is a line of ${m.terrain.length} points: drag them (Ground point), add one with Add → Ground point.`)
          : num('Ground at', { get: () => m.groundY, set: (v) => this.setMap(S, { groundY: Math.round(v) }, 'Ground height'), step: 1 }),
        m.terrain ? null : buttons(button('Shape the ground (slopes, cliffs)', () => this.setMap(S, { terrain: [[0, m.groundY], [m.width, m.groundY]] }, 'Ground made a line'))),
        saved
          ? buttons(button(this.sure ? 'Sure? Click again: the edits go' : "Put back the map's own layout", () => {
            if (!this.sure) {
              this.sure = true;
              return S.refreshPanel();
            }
            this.forget(S);
          }, { kind: 'danger' }))
          : null,
      ], { open: false }),
    );
  },
  setShow(S, k, v) {
    this.show[k] = v;
    S.store.set('layout:show', this.show);
    if (!v && this.sel?.kind === k) this.sel = null;
    S.redraw();
  },
  inspector(S, o) {
    const s = this.sel;
    const kids = [];
    const n = (label, key, step = 1) => num(label, { get: () => o[key], set: (v) => this.set(S, { [key]: Math.round(v / step) * step }, label), step });
    if (s.kind === 'platforms') {
      const styles = [...new Set(Object.values(MAPS).flatMap((mm) => (mm.platforms ?? []).map((p) => p.style)).filter(Boolean))].sort();
      kids.push(
        n('X', 'x'),
        n('Y (its top)', 'y'),
        n('Width', 'w'),
        picker('Look', [{ value: '', label: "(the area's own)" }, ...styles.map((v) => ({ value: v, label: v }))], () => o.style ?? '', (v) => this.set(S, { style: v || undefined }, 'Platform look')),
        o.thick != null ? n('Thickness', 'thick') : null,
        toggle('Drawn by the room (bare)', () => Boolean(o.bare), (v) => this.set(S, { bare: v }, 'Bare')),
        S.map.look?.painted && S.map.platforms.some((q) => q.art) ? picker('Painted as', [{ value: '', label: '(nothing painted)' }, ...[...new Set(S.map.platforms.map((q) => q.art).filter(Boolean))].map((v) => ({ value: v, label: v }))], () => o.art ?? '', (v) => this.set(S, { art: v || undefined }, 'Painted as'), { search: false }) : null,
        toggle('Needs no rope (it has its own way up)', () => Boolean(o.noRope), (v) => this.set(S, { noRope: v }, 'No rope')),
        toggle('No props on it', () => Boolean(o.noProps), (v) => this.set(S, { noProps: v }, 'No props')),
        o.drift ? note(`It drifts ${o.drift.dx} across every ${o.drift.period} s.`) : null,
      );
    } else if (s.kind === 'ropes') {
      kids.push(n('X', 'x'), n('Top', 'top'), n('Bottom', 'bottom'), note('Drag an end to move it; it settles on the platform and the floor it is let go near.'));
    } else if (s.kind === 'terrain') {
      kids.push(
        num('X', { get: () => o[0], set: (v) => this.edit(S, 'Ground point', (map) => (map.terrain[s.i][0] = Math.round(v))) }),
        num('Y', { get: () => o[1], set: (v) => this.edit(S, 'Ground point', (map) => (map.terrain[s.i][1] = Math.round(v))) }),
        note('Two points at the same x make a cliff wall.'),
      );
    } else if (s.kind === 'portals') {
      const to = MAPS[o.to];
      kids.push(
        text('Name', { get: () => o.id, set: (v) => v.trim() && this.set(S, { id: v.trim().replace(/\s+/g, '_') }, 'Door name') }),
        n('X', 'x'),
        n('Y (its floor)', 'y'),
        picker('Leads to', [{ value: '', label: '(nowhere: an arrival spot)' }, ...S.game.maps()], () => o.to ?? '', (v) => this.set(S, { to: v || undefined, toPortal: undefined }, 'Door leads to')),
        to ? picker('Comes out at', [{ value: '', label: '(its first door)' }, ...(to.portals ?? []).map((q) => ({ value: q.id, label: `${q.id}${q.to === S.map.id ? ' (back here)' : ''}` }))], () => o.toPortal ?? '', (v) => this.set(S, { toPortal: v || undefined }, 'Door comes out at'), { search: false }) : null,
        text('Its sign', { get: () => o.label ?? '', set: (v) => this.set(S, { label: v || undefined }, 'Door sign'), placeholder: '(the map it leads to)' }),
        toggle('Sealed until the room is cleared', () => Boolean(o.sealed), (v) => this.set(S, { sealed: v }, 'Sealed')),
        toggle('Hidden (an arrival spot, no door drawn)', () => Boolean(o.hidden), (v) => this.set(S, { hidden: v }, 'Hidden')),
        to ? buttons(button(`Go through to ${to.name ?? o.to}`, () => S.goTo(o.to, { portal: o.toPortal ?? null }))) : null,
      );
    } else if (s.kind === 'spawns') {
      kids.push(
        picker('Monster', Object.entries(MOBS).map(([id, d]) => ({ value: id, label: `${d.name ?? id}`, group: d.boss ? 'Bosses' : 'Monsters' })), () => o.mob, (v) => this.set(S, { mob: v }, 'Spawn monster')),
        n('X', 'x'),
        n('Y (its floor)', 'y'),
        text('Pack', { get: () => o.pack ?? '', set: (v) => this.set(S, { pack: v || undefined }, 'Spawn pack'), placeholder: '(alone)', hint: 'Monsters sharing a pack fight together.' }),
      );
    } else if (s.kind === 'nodes') {
      const kinds = [...new Set(Object.values(MAPS).flatMap((mm) => (mm.nodes ?? []).map((q) => q.kind)).filter(Boolean))].sort();
      kids.push(picker('Kind', kinds.map((v) => ({ value: v, label: v })), () => o.kind, (v) => this.set(S, { kind: v }, 'Spot kind'), { search: false }), n('X', 'x'), n('Y (its floor)', 'y'));
    } else if (s.kind === 'springs') {
      const kinds = [...new Set(Object.values(MAPS).flatMap((mm) => (mm.springs ?? []).map((q) => q.kind)).filter(Boolean))].sort();
      kids.push(picker('Kind', kinds.map((v) => ({ value: v, label: v })), () => o.kind ?? 'spring', (v) => this.set(S, { kind: v }, 'Spring kind'), { search: false }), n('X', 'x'), n('Y (its floor)', 'y'), n('Throws you up', 'up', 5));
    } else if (s.kind === 'water') {
      kids.push(n('From', 'x1'), n('To', 'x2'), n('Surface', 'y'), note('Drag an end to widen it, the middle to move it. On a painted meadow the ground sinks under it, with its stone lips, by itself.'));
    } else if (s.kind === 'scenery') {
      const def = SCENERY[o.kind] ?? { name: o.kind, fields: [] };
      kids.push(
        note(`${def.name}${def.hangs ? ': it hangs from the ledge above it' : def.grows ? ': its top and head move with its foot' : ''}.`),
        picker('Kind', Object.entries(SCENERY).map(([v, d2]) => ({ value: v, label: d2.name })), () => o.kind, (v) => this.set(S, { kind: v }, 'Scenery kind'), { search: false }),
        n('X', 'x'),
        ...def.fields.map(([key, label, step]) => n(label, key, step)),
        o.kind === 'hive' ? n('Top', 'top') : null,
        o.kind === 'hive' ? n('Bottom', 'bottom') : null,
        o.kind === 'flower' ? num('Head droop', { get: () => o.head?.tilt ?? 0.6, set: (v) => this.set(S, { head: { ...o.head, tilt: v } }, 'Head droop'), step: 0.02 }) : null,
        o.kind === 'flower' ? num('Stem top height', { get: () => o.top?.[1] ?? 0, set: (v) => this.set(S, { top: [o.top[0], Math.round(v)] }, 'Stem height'), step: 5 }) : null,
      );
    } else if (s.kind === 'lamps') {
      const col = h('input', { type: 'color', value: o.c ?? '#ffe9a8' });
      col.addEventListener('change', () => this.set(S, { c: col.value }, 'Lamp colour'));
      kids.push(n('X', 'x'), n('Y', 'y'), h('div', { class: 'row' }, h('span', { class: 'lab' }, 'Colour'), col));
    }
    kids.push(buttons(s.kind !== 'terrain' ? button('Copy (Ctrl+D)', () => this.duplicate(S)) : null, button('Delete (Del)', () => this.remove(S), { kind: 'danger' })));
    return section(`Picked: ${KINDS[s.kind].one}${s.kind === 'portals' ? ` "${o.id}"` : ''}`, kids.filter(Boolean));
  },
};
