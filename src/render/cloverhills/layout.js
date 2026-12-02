// Where everything in painted Clover Hills stands, read from its map (data/maps.js meadow2, and any layout edited in
// Tengu Studio laid over it), like Petal Meadow's (render/petalmeadow/layout.js). Nothing here is a position of its own:
// the barn, the cows, the hens, the scarecrow, the fences, the haystack, the beehives, the old oak, the woodpile, the
// cellar and the floor's marks are the map's `scenery`; the fields, the hill's terraces, the barn's loft and the
// cellar shelves are its platforms (by their `art`); the trapdoor ladders are its ropes; the farm lamps and the cellar
// lanterns are its lamps (by `art`); the gates are its doors (their `art`); the cellar spring is its water. Each
// gathering spot's place (the rock in the cellar wall, the strawberry patch, the clover, the flax by the haystack, the
// woodpile, the hives, the night herb) is drawn where the spot is.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (index.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([map.width, map.groundY, map.terrain, map.water, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.nodes]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

function build(map) {
  const GY = map.groundY;
  const WIDTH = map.width;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind);
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => [p.x, p.x + p.w, p.y]).sort((a, b) => a[0] - b[0]);
  const FIELDS = plat('field');
  const FY = FIELDS[0]?.[2] ?? GY - 300;
  const cellar = of('cellar')[0] ?? { x0: 60, x1: WIDTH - 60, top: FY + 80 };
  const spring = (map.water ?? []).find((w) => w.kind === 'spring') ?? null;
  const T = map.terrain ?? [[0, GY], [WIDTH, GY]];
  const barn = of('barn')[0] ?? null;
  const loftP = map.platforms.find((p) => p.art === 'loft');
  const nodes = map.nodes ?? [];
  const portal = (id) => map.portals.find((p) => p.id === id);
  // the holes in the fields (between one field and the next), each with its trapdoor
  const HOLES = [];
  // (`sides`: which edges hold a trapdoor frame and its ladder, -1 west, 1 east, from where the ladders hang)
  for (let i = 1; i < FIELDS.length; i++) {
    const [h0, h1] = [FIELDS[i - 1][1], FIELDS[i][0]];
    const lads = (map.ropes ?? []).filter((r) => r.x > h0 - 24 && r.x < h1 + 24);
    HOLES.push([h0, h1, [...new Set(lads.map((r) => (r.x > h1 ? 1 : -1)))]]);
  }
  const L = {
    GY, WIDTH, FY,
    TERRAIN: T,
    FIELDS,
    HOLES,
    TERRACES: plat('terrace'),
    SHELVES: plat('shelf'),
    LIP: map.platforms.find((p) => p.art === 'lip') ?? null,
    LOFT: loftP ? [loftP.x, loftP.x + loftP.w, loftP.y] : null,
    CELLAR: { x0: cellar.x0, x1: cellar.x1, top: cellar.top, floor: GY },
    SPRING: spring ? { x1: spring.x1, x2: spring.x2, water: spring.y, bed: Math.max(...T.filter(([x]) => x >= spring.x1 && x <= spring.x2).map(([, y]) => y), GY) } : null,
    BARN: barn ? { x: barn.x, foot: barn.foot, w: barn.w ?? 230 } : null,
    COWS: of('cow').map((c) => ({ x: c.x, face: c.face ?? 1, foot: c.foot ?? FY })),
    HENS: of('hens').map((c) => ({ x: c.x, foot: c.foot ?? FY })),
    SCARECROWS: of('scarecrow').map((c) => ({ x: c.x, foot: c.foot ?? FY })),
    FENCES: of('fence').map((c) => ({ x0: c.x, x1: c.to, foot: c.foot ?? FY })),
    HAYSTACKS: of('haystack').map((c) => ({ x: c.x, foot: c.foot ?? FY })),
    HIVES: of('beehives').map((c) => ({ x: c.x, foot: c.foot })),
    OAKS: of('oak').map((c) => ({ x: c.x, foot: c.foot, s: c.s ?? 1, seed: c.seed ?? 1 })),
    LADDERS: (map.ropes ?? []).map((r) => [r.x, r.top, r.bottom]),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'post').map((l) => ({ x: l.x, foot: l.foot ?? FY })),
    LANTERNS: (map.lamps ?? []).filter((l) => l.art === 'lantern').map((l) => ({ x: l.x, y: l.y })),
    DOORS: map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y ?? GY, ...p.art })),
    FLOOR_BITS: sc.filter((s) => ['clover', 'path', 'stone', 'puddle'].includes(s.kind)).map((s) => [s.x, s.kind, s.foot ?? FY]),
    ROOTS: of('roots').map((s) => s.x),
    // each gathering spot's own painted place, where the spot is (moved with it in the studio)
    ROCKS: nodes.filter((n) => n.kind === 'ore').map((n) => [n.x, n.y]),
    BERRIES: nodes.filter((n) => n.kind === 'fruit').map((n) => [n.x, n.y]),
    CLOVERS: nodes.filter((n) => n.kind === 'herb' && !n.night).map((n) => [n.x, n.y]),
    MOONHERBS: nodes.filter((n) => n.kind === 'herb' && n.night).map((n) => [n.x, n.y]),
    FLAX: nodes.filter((n) => n.kind === 'fiber').map((n) => [n.x, n.y]),
    WOODPILES: nodes.filter((n) => n.kind === 'wood').map((n) => [n.x, n.y]),
    HONEY: nodes.filter((n) => n.kind === 'honey').map((n) => [n.x, n.y]),
    PLACES: { west: portal('west')?.x, east: portal('east')?.x, barn: barn?.x },
  };
  return L;
}

export const TREE_REACH = 90;

// The ground things, for the crowding check (things pressing together, standing on slopes, under a crown) and the
// life check (every thing says how it lives). Only the field and the cellar floor are "ground" here; things up the
// hill stand on their terrace.
export function thingsOf(map) {
  const L = layoutOf(map);
  const P = L.PLACES;
  const at = (x, t) => (x == null ? [] : [{ x, ...t }]);
  const list = [
    ...at(P.west, { name: 'the farm gate to Petal Meadow', x0: -40, x1: 40, life: 'its swing gate creaks open a little as you come; the lantern on its post glows' }),
    ...at(P.east, { name: 'the signpost arch to the harbour', x0: -40, x1: 40, life: 'its gull weathervane turns; the bunting sways' }),
    ...(L.BARN ? [{ x: L.BARN.x, name: 'the big barn (Old MacGoblin)', x0: -L.BARN.w / 2, x1: L.BARN.w / 2, life: 'the rooster snores on the weathervane, nightcap nodding, and peeks one eye as you come; the barn doors rattle when MacGoblin stirs; hay wisps drift from the loft' }] : []),
    ...L.COWS.map((c) => ({ x: c.x, name: 'a sleeping cow', x0: -50, x1: 64, low: true, life: 'a live puppet (render/farmrigs.js): asleep, breathing slow, snoring; its bell swings with each breath' })),
    ...L.HENS.map((c) => ({ x: c.x, name: 'the hens napping in a heap', x0: -40, x1: 40, low: true, life: 'live puppets (render/farmrigs.js) asleep in a heap, breathing; a feather floats down' })),
    ...L.SCARECROWS.map((c) => ({ x: c.x, name: 'the dozing scarecrow', x0: -44, x1: 44, life: 'its head lolls and nods; its straw hat tips; its sleeves flap' })),
    ...L.HAYSTACKS.map((c) => ({ x: c.x, name: 'the haystack', x0: -40, x1: 40, low: true, life: 'wisps of hay lift and settle; the pitchfork in it rocks' })),
    ...L.LAMPS.map((l) => ({ x: l.x, name: 'a farm lamp', x0: -8, x1: 8, props: [[-6, -80, 6, 0]], life: 'its lantern swings a hair on its hook and glows at dusk' })),
    ...L.FLAX.map(([x]) => ({ x, name: 'the flax patch (fibre)', x0: -22, x1: 22, low: true, life: 'its blue flowers nod' })),
    ...L.BERRIES.map(([x]) => ({ x, name: 'the strawberry patch (fruit)', x0: -26, x1: 26, low: true, life: 'its leaves part as you pass; a berry glints' })),
    ...L.CLOVERS.map(([x, y]) => ({ x, y, name: 'the clover patch (herbs)', x0: -24, x1: 24, low: true, life: 'the clover heads bob and part as you pass' })),
    ...L.HIVES.map((h) => ({ x: h.x, y: h.foot, name: 'the beehives (honey)', x0: -44, x1: 44, low: true, life: 'honey glints on the jar; the skeps hum' })),
    ...L.MOONHERBS.map(([x, y]) => ({ x, y, name: 'the moonbell (night herb)', x0: -10, x1: 16, low: true, life: 'it sways and glows at night' })),
    ...L.WOODPILES.map(([x, y]) => ({ x, y, name: 'the woodpile (wood)', x0: -36, x1: 38, low: true, life: 'chips fall from the block' })),
    ...L.OAKS.map((o) => ({ x: o.x, y: o.foot, name: 'the old oak', x0: -36, x1: 38, tree: true, life: 'its crown breathes' })),
  ];
  // (each stands on its own floor: the fields, the hilltop, a terrace)
  const foot = { 'the big barn (Old MacGoblin)': L.BARN?.foot };
  return list.map((t) => ({ ...t, y: t.y ?? foot[t.name] ?? L.FY }));
}
export const xOf = (t) => t.x;
export const treesOf = (map) => layoutOf(map).OAKS.map((o) => [o.x, o.s]);

// Where each kind of gathering spot belongs (the recipe's 4c): ore at a rock in the cellar's wall, wood at the woodpile
// under the old oak, honey at the beehives, fruit in the strawberry patch on the field, herbs on a clover patch (the
// field or a terrace), fibre in the flax by the haystack, the night herb up the hill, fish at the cellar spring.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [];
  out.push({ kind: 'ore', y: L.GY, x0: L.CELLAR.x0 + 40, x1: L.CELLAR.x1 - 40, name: 'a rock in the cellar wall' });
  for (const [x0, x1, y] of L.FIELDS) {
    out.push({ kind: 'fruit', y, x0: x0 + 40, x1: x1 - 40, name: 'the strawberry patch on the field' });
    out.push({ kind: 'herb', y, x0: x0 + 40, x1: x1 - 40, name: 'a clover patch on the field' });
  }
  for (const h of L.HAYSTACKS) out.push({ kind: 'fiber', y: h.foot, x0: h.x - 120, x1: h.x + 120, name: 'the flax by the haystack' });
  for (const o of L.OAKS) out.push({ kind: 'wood', y: o.foot, x0: o.x - 120, x1: o.x + 120, name: 'the woodpile under the old oak' });
  for (const h of L.HIVES) out.push({ kind: 'honey', y: h.foot, x0: h.x - 50, x1: h.x + 50, name: 'the beehives on the hill' });
  for (const [x0, x1, y] of L.TERRACES) out.push({ kind: 'herb', y, x0: x0 + 20, x1: x1 - 20, name: 'a herb on the hill (the moonbell opens at night)' });
  if (L.LIP) out.push({ kind: 'fish', y: L.LIP.y, x0: L.LIP.x, x1: L.LIP.x + L.LIP.w, name: 'the stone lip of the cellar spring' });
  return out;
}

// The far view's layers (index.js drawCloverBack paints them; tests/alive.test.js: a far view has depth and life),
// far to near, `f` how much each moves with you, `life` what lives in it.
export const BACK = [
  { name: 'sky', f: 0, life: 'slow clouds and a sleepy sun' },
  { name: 'far blue hills, Petal Meadow\'s giant flower, the harbour lighthouse', f: 0.05, life: 'the lighthouse beam turning at dusk' },
  { name: 'patchwork fields, hedgerows, a windmill, farmhouses', f: 0.12, life: 'the windmill turning, chimney smoke, lit windows at dusk' },
  { name: 'nearer hills with orchards and a hay cart lane', f: 0.22, life: 'orchard trees breathing, apples dropping, washing flapping on a line' },
  { name: 'the tall grass and sunflowers behind the field', f: 0.4, life: 'sunflowers and grass swaying, sunflowers nodding asleep' },
];
