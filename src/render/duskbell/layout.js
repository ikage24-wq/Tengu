// Where everything in Twilight Ruins stands, read from its map (data/maps/ruins.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the things are the map's `scenery`, every ledge is one of its
// platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.height, map.terrain, map.platforms, map.ropes, map.updrafts, map.lamps, map.portals, map.scenery, map.nodes]);
export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}
const SLICE = 240; // about how long one stretch of floor is
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const all = (kind) => sc.filter((q) => q.kind === kind && q.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => all(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, x1: p.x + p.w, mid: p.x + p.w / 2, y: p.y, p }));
  const doors = {};
  for (const p of map.portals ?? []) if (p.art) doors[p.id] = { id: p.id, x: p.x, y: p.y ?? groundY(p.x), label: p.label, to: p.to, ...p.art };
  const n = Math.max(1, Math.round(map.width / SLICE));
  const u = (map.updrafts ?? [])[0];
  const crown = plat('crown')[0] ?? null;
  const cornice = plat('cornice')[0] ?? null;
  const yard = plat('yard')[0] ?? null;
  const hall = plat('keephall')[0] ?? null;
  const arms = plat('keeparms')[0] ?? null;
  const top = plat('keeptop')[0] ?? null;
  return {
    GY: map.groundY, WIDTH: map.width, H: map.height, TERRAIN: T, groundY,
    SLICES: Array.from({ length: n }, (_, i) => [Math.round((i * map.width) / n), Math.round(((i + 1) * map.width) / n)]),
    GATE: plat('gatetop')[0] ?? null, WALLS: plat('wall'), LOST: plat('lost')[0] ?? null, BELFRY: plat('belfry')[0] ?? null, HOVERS: plat('hover'),
    SHOULDERS: plat('shoulder'), CROWN: crown, CORNICE: cornice, BUTTS: plat('buttress'), KEEPTOP: top, HALL: hall, ARMS: arms, YARD: yard, SLABS: plat('slab'),
    // the dome stands on the cornice; its top is the Temple Roof
    DOME: crown && cornice ? { x: cornice.mid, y: cornice.y, rx: cornice.w / 2 - 10, ry: cornice.y - crown.y } : null,
    BEAM: u ? { x: u.x, w: u.w, top: u.top, bottom: u.bottom } : null,
    ORDERS: one('orders'), ARMOUR: all('armour'), FOUNTAIN: one('fountain'), ROTA: one('rota'), CENSER: one('censer'), CAPE: one('cape'), NEST: one('nest'), BEDS: all('bed'),
    LIGHTSOUT: one('lightsout'), MOON: one('moonstone'), LETTERS: one('letters'), RACK: one('rack'), TABLE: one('table'), CHAIR: one('chair'),
    ROPES: (map.ropes ?? []).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom, ladder: Boolean(r.ladder) })),
    LAMPS: (map.lamps ?? []).map((l) => ({ ...l })),
    DOORS: doors,
    NODES: (map.nodes ?? []).map((q) => ({ kind: q.kind, x: q.x, y: q.y ?? groundY(q.x), night: q.night })),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives). `back`: behind the path's own things; `low`: you walk over it.
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.ORDERS, { name: "the watch's orders", x0: -58, x1: 58, signs: [[-62, -116, 62, -48]], life: 'its crack closes when the bell rings, and its words light up' }),
    ...L.ARMOUR.map((a) => ({ x: a.x, y: a.y, name: `empty armour ${a.k}`, x0: -15, x1: 15, life: 'it nods off; its helmet turns as you pass; the bell brings it to attention' })),
    ...s(L.FOUNTAIN, { name: 'the dry fountain', x0: -46, x1: 46, life: 'when the bell rings it remembers the water' }),
    ...s(L.ROTA, { name: 'the rota', x0: -36, x1: 36, signs: [[-44, -112, 44, -50]], life: 'its slate swings; the bell lights it up' }),
    ...s(L.CENSER, { name: 'the great censer', x0: -34, x1: 34, back: true, life: 'wisp-light goes up out of it, through the roof' }),
    ...s(L.CAPE, { name: 'the Caped Candle', x0: -12, x1: 12, back: true, life: 'its cape blows; it looks out over the city' }),
    ...s(L.NEST, { name: "the Gargoyle Kids' nest", x0: -24, x1: 24, back: true, signs: [[-30, -70, 30, -24]], life: 'the letter in it flaps; feathers come off it' }),
    ...L.BEDS.map((b) => ({ x: b.x, y: b.y, name: `tomb ${b.k}, made up as a bed`, x0: -46, x1: 46, back: true, life: 'its blanket rises and falls; the bell makes the bed' })),
    ...s(L.LIGHTSOUT, { name: 'the LIGHTS OUT AT DAWN slab', x0: -38, x1: 38, back: true, signs: [[-48, -126, 48, -70]], life: 'its candle gutters' }),
    ...s(L.MOON, { name: "the temple's fallen moon", x0: -124, x1: 172, back: true, life: 'when the bell rings its pieces fly home and it goes up into the light' }),
    ...s(L.LETTERS, { name: "the guard's letterbox", x0: -22, x1: 22, signs: [[-30, -88, 30, -64]], life: 'another letter drops out of it, now and then' }),
    ...s(L.RACK, { name: 'the spear rack', x0: -40, x1: 40, back: true, life: 'the spears lean; the bell stands them straight' }),
    ...s(L.TABLE, { name: 'the dinner table', x0: -84, x1: 84, back: true, life: 'its candles burn, the soup is still hot' }),
    ...s(L.CHAIR, { name: "the captain's chair", x0: -24, x1: 24, back: true, life: 'it lies on its side till the bell rings' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;

// Where each kind of spot belongs: temple mint in the cracks at the gate and by the temple; a dead tree in the outer yard;
// seams in the crypt's walls; ivy to strip for fibre on the wall; moon lilies, at night, up on the temple's cornice.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  if (L.GATE) out.push({ kind: 'herb', y: L.groundY(L.GATE.x1), x0: L.GATE.x1 - 40, x1: L.GATE.x1 + 64, name: 'the crack in the gate yard' });
  if (L.YARD && L.CORNICE) out.push({ kind: 'herb', y: L.YARD.y, x0: L.CORNICE.x - 70, x1: L.CORNICE.x + 10, name: "the temple's herb bed" });
  if (L.FOUNTAIN) out.push({ kind: 'wood', y: L.FOUNTAIN.y, x0: L.FOUNTAIN.x - 150, x1: L.FOUNTAIN.x - 60, name: 'the fallen beam in the outer yard' });
  out.push({ kind: 'ore', y: L.GY, x0: (L.YARD?.x ?? 0) + 500, x1: (L.BEDS[0]?.x ?? L.WIDTH) - 60, name: "the crypt's west wall" });
  if (L.LETTERS) out.push({ kind: 'ore', y: L.GY, x0: L.LETTERS.x + 60, x1: L.WIDTH - 200, name: "the crypt's east wall" });
  for (const w of L.WALLS) out.push({ kind: 'fiber', y: w.y, x0: w.x + 20, x1: w.x1 - 20, name: 'the ivy along the wall' });
  if (L.CORNICE) out.push({ kind: 'herb', night: true, y: L.CORNICE.y, x0: L.CORNICE.x + 40, x1: L.CORNICE.x1 - 60, name: 'the moss on the cornice' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'a sky that has been at dusk for twenty years', f: 0, life: 'long clouds go over; the low sun breathes' },
  { name: 'the hills, and the sun sitting on them', f: 0.05, life: 'birds go home across it' },
  { name: 'the rest of the castle, as far as it ever went', f: 0.13, life: 'when the bell rings its broken towers light up whole, one after another' },
  { name: 'the overgrown outer walls', f: 0.3, life: 'the creepers sway; golden seeds go up past them' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 70;
export const DOOR_CLEAR = 60;
