// Map drafts (docs/studio.md, "Generators"): a map's layout drafted from a description (its width, its zones from
// the bottom up, each with its rows of floors in a style), its ground shaped (hills and gentle cliffs, flat at the
// doors), its packs placed (one to a floor, the remake recipe), each as five options drawn small, judged by the
// layout checks. One picked goes in through the Layout tool (undoable) and is saved with the map's layout there.
// The drafts follow the map rules (core/mapgen.js, core/packs.js); the map's painted art isn't redrawn, so a
// drafted layout is for a map being made or remade.
import { layoutDraft, groundDraft, layoutScore, STYLES } from '../core/mapgen.js';
import { packDraft, packScore } from '../core/packs.js';
import { hunt, flowSuggest } from '../core/hunt.js';
import { search } from '../core/gen.js';
import { groundLine } from '../../../src/data/climb.js';
import { dressLedges } from '../core/ledgeart.js';
import { section, slider, toggle, picker, button, buttons, note, num, facts, h } from '../core/ui.js';

const PACK_COL = ['#ff7d8d', '#ffc76b', '#9fd88a', '#7fd8ff', '#c58bff', '#ff9ad5', '#ffe36b', '#8fe0c8'];

// A layout drawn small: the ground, the floors, the ropes, the monsters (by pack), the doors, the task things.
export function schematic(map, W = 300) {
  const mw = map.width ?? 640;
  const mh = map.height ?? (map.groundY ?? 300) + 60;
  const k = W / mw;
  const c = h('canvas', { width: W * 2, height: Math.round(mh * k * 2) + 4 });
  const g = c.getContext('2d');
  g.setTransform(2 * k, 0, 0, 2 * k, 0, 2);
  g.fillStyle = '#1a1424';
  g.fillRect(0, -10, mw, mh + 20);
  const lw = 1 / k;
  const terrain = map.terrain ?? [[0, map.groundY], [mw, map.groundY]];
  g.fillStyle = '#3a2c4c';
  g.beginPath();
  g.moveTo(0, mh + 10);
  for (const [x, y] of terrain) g.lineTo(x, y);
  g.lineTo(mw, mh + 10);
  g.fill();
  g.strokeStyle = '#7ee0a8';
  g.lineWidth = 2 * lw;
  g.beginPath();
  terrain.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.stroke();
  g.strokeStyle = '#e6c08a';
  g.setLineDash([4 * lw, 3 * lw]);
  g.lineWidth = 1.5 * lw;
  for (const r of map.ropes ?? []) {
    g.beginPath();
    g.moveTo(r.x, r.top);
    g.lineTo(r.x, r.bottom);
    g.stroke();
  }
  g.setLineDash([]);
  g.strokeStyle = '#ffb37a';
  g.lineWidth = 4 * lw;
  g.lineCap = 'round';
  for (const p of map.platforms ?? []) {
    g.beginPath();
    g.moveTo(p.x, p.y);
    g.lineTo(p.x + p.w, p.y);
    g.stroke();
  }
  const packs = [...new Set((map.spawns ?? []).map((s) => s.pack ?? ''))];
  for (const s of map.spawns ?? []) {
    g.fillStyle = PACK_COL[packs.indexOf(s.pack ?? '') % PACK_COL.length];
    g.beginPath();
    g.arc(s.x, s.y - 6, 5 * lw, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#ffd66b';
  for (const o of map.objects ?? []) g.fillRect(o.x - 4 * lw, (o.y ?? map.groundY) - 10 * lw, 8 * lw, 8 * lw);
  g.strokeStyle = '#ff8fc1';
  g.lineWidth = 2 * lw;
  for (const p of map.portals ?? []) if (p.x != null) g.strokeRect(p.x - 10, (p.y ?? map.groundY) - 34, 20, 34);
  return c;
}

export default {
  id: 'mapgen',
  name: 'Map drafts',
  icon: '⚄',
  group: 'edit',
  order: 23,
  hint: "draft a map's layout, shape its ground, place its packs: five options each, through the Layout tool",
  init(S) {
    this.desc = null;
    this.options = null;
    this.ground = { hills: 0.5, rough: 0.4, cliffs: 1, seed: 1, options: null };
    this.packs = { seed: 1, options: null };
    this.flow = { busy: null, now: null, tried: null };
    S.on('map', () => {
      // (the map put back after a hunt keeps the hunt's results)
      if (this.putBack) return;
      this.flow = { busy: null, now: null, tried: null };
      this.desc = null;
      this.options = null;
      this.ground.options = null;
      this.packs.options = null;
    });
  },
  layout(S) {
    return S.plugins.find((p) => p.id === 'layout');
  },
  // The description to start from: the map's own size, zones and monsters.
  descOf(S) {
    if (this.desc) return this.desc;
    const m = S.map;
    const mobs = [...new Set((m.spawns ?? []).map((s) => s.mob))];
    const zones = (m.zones?.length ? m.zones : [{ name: m.name ?? 'Floors' }]).slice(0, 4).map((z, i, all) => ({ name: z.name ?? `Zone ${i + 1}`, color: z.color, rows: 2, style: i === 0 ? 'long' : i === all.length - 1 ? 'islands' : 'split', mobs: z.mobs?.length ? [...z.mobs] : mobs }));
    this.desc = { width: m.width ?? 1600, ground: m.groundY ?? 600, zones, lookout: false, seed: 1 };
    return this.desc;
  },
  draft(S) {
    const m = S.map;
    const d = this.descOf(S);
    const desc = { ...d, portals: m.portals, nodes: (m.nodes ?? []).map(({ x, y, ...rest }) => rest), terrain: m.terrain && (m.width ?? 0) === d.width ? m.terrain : null, height: m.height };
    const best = search(60, (s) => ({ ...m, ...layoutDraft(desc, s) }), (o) => layoutScore(o).score, { keep: 5, seed0: d.seed });
    this.options = best.map((b) => ({ ...b, check: layoutScore(b.o), pic: schematic(b.o) }));
    S.refreshPanel();
  },
  useLayout(S, opt) {
    const o = opt.o;
    const L = this.layout(S);
    // (each drafted ledge in the look of the map's own ledge nearest it: core/ledgeart.js)
    const { platforms, dressed } = dressLedges(L.madeOf(S.map), o.platforms ?? []);
    L.edit(S, 'Drafted a layout', (map) => {
      for (const k of ['width', 'height', 'groundY', 'terrain', 'platforms', 'ropes', 'spawns', 'nodes', 'portals']) map[k] = structuredClone(k === 'platforms' ? platforms : o[k]);
    }, { spawns: true });
    this.options = null;
    S.fit?.();
    // (and the map's painted ledges read against it: the ones left with no floor are marked in the Layout tool)
    L.checkLedges(S);
    const G = L.ledges;
    S.log(`Drafted ${S.map.name ?? S.map.id}'s layout (option ${opt.seed})${dressed ? ", its ledges in the map's own look" : ''}${G?.ghosts.length ? `; ${G.ghosts.length} of the map's painted ledges have no floor on them now (marked in the Layout tool)` : ''}: look it over, then save it in the Layout tool (Ctrl+S).`, G?.ghosts.length ? 'warn' : 'ok');
    S.refreshPanel();
  },
  shapeGround(S) {
    const m = S.map;
    const G = this.ground;
    const flat = (m.portals ?? []).filter((p) => p.x != null && Math.abs((p.y ?? m.groundY) - m.groundY) < 60).map((p) => p.x);
    G.options = [0, 1, 2].map((i) => {
      const terrain = groundDraft({ width: m.width ?? 1600, ground: m.groundY ?? 600, hills: G.hills, rough: G.rough, cliffs: G.cliffs, flat, ledges: m.platforms ?? [] }, G.seed + i);
      const o = this.reground(m, terrain);
      return { terrain, o, pic: schematic(o), check: layoutScore(o) };
    });
    S.refreshPanel();
  },
  // The map with a new ground: everything that stood on the old ground stands on the new one.
  reground(m, terrain) {
    const was = groundLine(m.terrain ?? [[0, m.groundY], [m.width, m.groundY]], m.groundY);
    const now = groundLine(terrain, m.groundY);
    const onGround = (x, y) => Math.abs(was(x) - y) < 4;
    const move = (list) => (list ?? []).map((o) => (o.x != null && onGround(o.x, o.y ?? m.groundY) ? { ...o, y: Math.round(now(o.x)) } : { ...o }));
    return { ...m, terrain, spawns: move(m.spawns), nodes: move(m.nodes), portals: move(m.portals), objects: move(m.objects), ropes: (m.ropes ?? []).map((r) => (onGround(r.x, r.bottom) ? { ...r, bottom: Math.round(now(r.x)) } : { ...r })) };
  },
  useGround(S, opt) {
    this.layout(S).edit(S, 'Shaped the ground', (map) => {
      for (const k of ['terrain', 'spawns', 'nodes', 'portals', 'ropes', 'objects']) if (opt.o[k] !== undefined) map[k] = structuredClone(opt.o[k]);
    }, { spawns: true });
    this.ground.options = null;
    S.log('Shaped the ground: save it in the Layout tool (Ctrl+S).', 'ok');
    S.refreshPanel();
  },
  placePacks(S) {
    const m = S.map;
    const P = this.packs;
    const best = search(40, (s) => packDraft(m, s), (o) => packScore(m, o.spawns), { keep: 5, seed0: P.seed });
    P.options = best.map((b) => ({ ...b, pic: schematic({ ...m, spawns: b.o.spawns }) }));
    P.now = packScore(m, m.spawns ?? []);
    S.refreshPanel();
  },
  usePacks(S, opt) {
    this.layout(S).edit(S, 'Placed the packs', (map) => {
      map.spawns = structuredClone(opt.o.spawns);
    }, { spawns: true });
    this.packs.options = null;
    S.log(`Placed ${opt.o.packs} packs: save them in the Layout tool (Ctrl+S).`, 'ok');
    S.refreshPanel();
  },
  // ---------- hunting flow (core/hunt.js) ----------
  async huntNow(S) {
    const F = this.flow;
    if (F.busy) return;
    const id = S.map.id;
    F.busy = 'Hunting for five minutes…';
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    S.recording = true;
    try {
      const a = await hunt(S.game, id, { secs: 300, seed: 1 });
      const b = await hunt(S.game, id, { secs: 300, seed: 2 });
      F.now = a.error ? a : { perMin: Math.round(((a.perMin + b.perMin) / 2) * 10) / 10, empty: Math.round(((a.empty + b.empty) / 2) * 100) / 100, backtracks: Math.round(((a.backtracks + b.backtracks) / 2) * 10) / 10 };
    } finally {
      S.recording = false;
      F.busy = null;
      this.putBack = true;
      S.goTo(id, { keepView: true, keepHistory: true });
      this.putBack = false;
    }
    S.refreshPanel();
  },
  async tryChanges(S) {
    const F = this.flow;
    if (F.busy) return;
    const id = S.map.id;
    F.busy = 'Trying small changes…';
    S.refreshPanel();
    await new Promise((r) => setTimeout(r, 20));
    S.recording = true;
    try {
      const res = await flowSuggest(S.game, id, { tries: 6, secs: 150, each: (i, n) => ((F.busy = `Trying change ${i + 1} of ${n}…`), S.open === 'mapgen' && S.refreshPanel()) });
      F.base = res.base;
      F.tried = res.tried;
    } finally {
      S.recording = false;
      F.busy = null;
      this.putBack = true;
      S.goTo(id, { keepView: true, keepHistory: true });
      this.putBack = false;
    }
    S.refreshPanel();
  },
  useChange(S, t) {
    this.layout(S).edit(S, t.say, (map) => {
      for (const [k, v] of Object.entries(t.patch)) map[k] = structuredClone(v);
    }, { spawns: true });
    this.flow.tried = null;
    S.log(`${t.say}: save it in the Layout tool (Ctrl+S).`, 'ok');
    S.refreshPanel();
  },
  flowSection(S) {
    const F = this.flow;
    const kids = [
      note('A hunter farms the map with the game’s own fighting: to the nearest monster by the walk paths, swinging until it’s down. Kills a minute, time spent walking with nothing near, how often it doubles back a long way. Then small platform changes are tried the same way; the better ones are offered, never made for you.'),
      buttons(
        button(F.busy && F.busy.startsWith('Hunting') ? F.busy : 'Hunt it (twice, five minutes each)', () => this.huntNow(S), { kind: 'main' }),
        button(F.busy && F.busy.startsWith('Trying') ? F.busy : 'Try small changes', () => this.tryChanges(S)),
      ),
    ];
    if (F.now && !F.now.error) kids.push(facts([['Kills a minute', String(F.now.perMin)], ['Walking with nothing near', `${Math.round(F.now.empty * 100)}% of the time`], ['Doubling back a long way', `${F.now.backtracks} a minute`]]));
    if (F.now?.error) kids.push(note(`It couldn’t hunt here: ${F.now.error}`, 'warn'));
    if (F.tried) {
      kids.push(note(`Now: ${F.base.perMin} kills a minute (150 s, two hunts each).`));
      for (const t of F.tried) kids.push(h('div', { class: `finding ${t.gain > 4 ? 'ok' : 'info'}` }, h('span', { class: 'n' }, t.gain > 0 ? '+' : '·'), h('div', {}, `${t.say}: ${t.perMin} a minute (${t.gain > 0 ? '+' : ''}${t.gain}%). `, t.gain > 4 ? button('Use it', () => this.useChange(S, t), { kind: 'tiny' }) : null)));
    }
    return section('Hunting flow', kids, { open: Boolean(F.now || F.tried), id: 'mapgen-flow' });
  },
  panel(S, el) {
    const m = S.map;
    const d = this.descOf(S);
    const grid = (opts, use, label) => h('div', { class: 'dressgrid' }, opts.map((opt, i) => h('button', { class: 'dresscell', onClick: () => use(opt) }, opt.pic, h('span', {}, label(opt, i)))));
    // a layout
    const zoneRows = d.zones.map((z, i) => h('div', { class: 'row' },
      h('span', { class: 'lab' }, `${i + 1}. ${z.name}`),
      (() => {
        const sel = h('select', {}, Object.entries(STYLES).map(([k, v]) => h('option', { value: k, selected: z.style === k }, v)));
        sel.addEventListener('change', () => (z.style = sel.value));
        return sel;
      })(),
      (() => {
        const inp = h('input', { type: 'number', min: 1, max: 5, value: z.rows, style: { width: '46px' } });
        inp.addEventListener('change', () => (z.rows = Math.max(1, Math.min(5, Number(inp.value) || 1))));
        return inp;
      })(),
    ));
    el.append(section('Draft a layout', [
      note('Its zones from the bottom up, each a few rows of floors 80 apart in a style; ropes where a floor needs one, monsters and gathering spots spread as the game’s own map builder does. The map’s painted art isn’t redrawn: this is for a map being made or remade.'),
      num('Width', { get: () => d.width, set: (v) => (d.width = Math.max(640, Math.min(6000, Math.round(v)))), min: 640, max: 6000, step: 20 }),
      ...zoneRows,
      buttons(
        d.zones.length < 4 ? button('+ a zone', () => (d.zones.push({ name: `Zone ${d.zones.length + 1}`, rows: 2, style: 'mixed', mobs: d.zones[d.zones.length - 1]?.mobs ?? [] }), S.refreshPanel()), { kind: 'tiny' }) : null,
        d.zones.length > 1 ? button('− the top zone', () => (d.zones.pop(), S.refreshPanel()), { kind: 'tiny' }) : null,
      ),
      toggle('A lookout on top', () => d.lookout, (v) => (d.lookout = v)),
      buttons(button('Draft five layouts', () => this.draft(S), { kind: 'main' }), this.options ? button('Five more', () => ((d.seed += 60), this.draft(S))) : null),
      this.options ? grid(this.options, (o) => this.useLayout(S, o), (o, i) => `Option ${i + 1} · ${o.check.score}${o.check.bad ? ` · ${o.check.bad} problem${o.check.bad > 1 ? 's' : ''}` : ''}`) : null,
    ], { open: Boolean(this.options), id: 'mapgen-layout' }));
    // the ground
    const G = this.ground;
    el.append(section('Shape the ground', [
      slider('Hills', { min: 0, max: 1, step: 0.05, get: () => G.hills, set: (v) => (G.hills = v), fmt: (v) => (v < 0.2 ? 'flat' : v < 0.6 ? 'rolling' : 'hilly') }),
      slider('How close together', { min: 0, max: 1, step: 0.05, get: () => G.rough, set: (v) => (G.rough = v), fmt: (v) => (v < 0.34 ? 'long swells' : v < 0.67 ? 'some' : 'bumpy') }),
      slider('Cliffs', { min: 0, max: 3, step: 1, get: () => G.cliffs, set: (v) => (G.cliffs = v), fmt: (v) => `${v} (a jump high)` }),
      buttons(button('Shape it three ways', () => this.shapeGround(S), { kind: 'main' }), G.options ? button('Three more', () => ((G.seed += 3), this.shapeGround(S))) : null),
      G.options ? grid(G.options, (o) => this.useGround(S, o), (o, i) => `Option ${i + 1}${o.check.bad ? ` · ${o.check.bad} problem${o.check.bad > 1 ? 's' : ''}` : ''}`) : null,
      note('Always walkable: slopes you can run up, cliffs a jump high, flat where the doors stand. What stood on the ground stays on it.'),
    ], { open: Boolean(G.options), id: 'mapgen-ground' }));
    // the packs
    const P = this.packs;
    if ((m.spawns ?? []).length) {
      el.append(section('Place the packs', [
        note('The room’s own monsters in packs, one to a floor: not by the door you come in at, not on the ropes’ feet, not on the task things, apart from each other. Disguised residents keep their disguise; key carriers one to a pack.'),
        buttons(button('Five ways', () => this.placePacks(S), { kind: 'main' }), P.options ? button('Five more', () => ((P.seed += 40), this.placePacks(S))) : null),
        P.options ? grid(P.options, (o) => this.usePacks(S, o), (o, i) => `Option ${i + 1} · ${o.score}${P.now != null ? ` (now ${P.now})` : ''} · ${o.o.packs} packs`) : null,
      ], { open: Boolean(P.options), id: 'mapgen-packs' }));
    }
    if ((m.spawns ?? []).length && !m.dungeon) el.append(this.flowSection(S));
    const L = this.layout(S);
    if (L?.dirty.has(m.id)) el.append(section('Save', [buttons(button('Save the layout', () => L.save(S), { kind: 'main' })), note('Saved with the map’s layout (the Layout tool’s file for this map).')]));
  },
};
