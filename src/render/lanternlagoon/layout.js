// Where everything in Lantern Lagoon stands, read from its map (data/maps/lagoon.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the buildings are the map's `scenery`, every ledge is one of its
// platforms by its `art`, the boardwalk is whatever of its ground is neither sand, lacquer nor rock.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
// (only what stays put: a spring's last bounce in here would lay the town out again every frame)
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.still, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.stove, map.gacha,
  map.npcs.map((n) => [n.id, n.x]), (map.springs ?? []).map((s) => [s.x, s.y, s.w, s.sag, s.up, s.art]),
]);

export function layoutOf(map) {
  const key = keyOf(map);
  const hit = cache.get(map);
  if (hit?.key === key) return hit.L;
  const L = build(map);
  L.key = key;
  cache.set(map, { key, L });
  return L;
}

const DECK = 118; // about how long one stretch of boardwalk is
const CELL = [300, 92]; // the hollows in the rock: how far apart, along and down. Few and well apart: a crowd of holes is hard to look at
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind && s.x != null).map((s) => ({ ...s, y: groundY(s.x) }));
  const one = (kind) => of(kind)[0] ?? null;
  const run = (kind) => sc.find((s) => s.kind === kind && s.x0 != null) ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts, p }));
  const on = (x) => ({ x, y: groundY(x) });
  const water = map.still;
  const [beach, moon, rock] = ['beach', 'moonbridge', 'rock'].map(run);
  // the ground's own line between two places, from `x0`, up from the water
  const prof = (x0, x1) => [[0, groundY(x0)], ...T.filter(([x]) => x > x0 + 1 && x < x1 - 1).map(([x, y]) => [x - x0, y]), [x1 - x0, groundY(x1)]].map(([x, y]) => [Math.round(x), Math.round(y - water)]);
  // the boardwalk: what's left, in stretches
  const solid = [beach, moon, rock].filter(Boolean).sort((a, b) => a.x0 - b.x0);
  const runs = [];
  let x = 0;
  for (const s of [...solid, { x0: map.width, x1: map.width }]) {
    if (s.x0 - x > 4) runs.push([x, s.x0]);
    x = s.x1;
  }
  const decks = runs.flatMap(([a, b]) => {
    const n = Math.max(1, Math.round((b - a) / DECK));
    return Array.from({ length: n }, (_, k) => ({ x: Math.round(a + ((b - a) * k) / n), x1: Math.round(a + ((b - a) * (k + 1)) / n), y: groundY(a + 1) }));
  });
  // the rock in slices, and the hollow for each boat
  const slices = [];
  const cells = [];
  if (rock) {
    const n = Math.round((rock.x1 - rock.x0) / 218);
    for (let k = 0; k < n; k++) {
      const a = Math.round(rock.x0 + ((rock.x1 - rock.x0) * k) / n);
      const b = Math.round(rock.x0 + ((rock.x1 - rock.x0) * (k + 1)) / n);
      slices.push({ x: a, w: b - a, prof: prof(a, b), cells: [] });
    }
    for (let j = 0, y = water - 28; y > 0; y -= CELL[1], j++) {
      for (let cx = rock.x0 + 30 + (j % 2) * (CELL[0] / 2); cx < rock.x1 - 20; cx += CELL[0]) {
        const top = Math.max(groundY(cx - 13), groundY(cx), groundY(cx + 13));
        if (y - top < 44) continue;
        const r = (n) => Math.abs(Math.sin(cx * 12.9 + j * 78.2 + n) * 437.5) % 1;
        cells.push([Math.round(cx + 30 * (r(1) - 0.5)), Math.round(y + 12 * (r(2) - 0.5))]);
      }
    }
    for (const s of slices) s.cells = cells.filter(([cx]) => cx > s.x - 14 && cx < s.x + s.w + 14).map(([cx, y]) => [cx - s.x, y - water]);
  }
  const npcX = (id) => map.npcs.find((n) => n.id === id)?.x;
  const doors = Object.fromEntries(map.portals.map((p) => [p.id, p]));
  const posts = of('raypost').sort((a, b) => a.x - b.x);
  return {
    WIDTH: map.width, H: map.height, groundY, WATER: water, TERRAIN: T,
    RUNS: runs, DECKS: decks, BEACH: beach ? { ...beach, prof: prof(beach.x0, beach.x1) } : null, MOON: moon ? { ...moon, y: groundY(moon.x0), prof: prof(moon.x0, moon.x1).map(([a, b]) => [a, b + water - Math.round(groundY(moon.x0))]) } : null,
    ROCK: rock, ROOF: Math.min(0, ...slices.flatMap((s) => s.prof.map((p) => p[1]))), SLICES: slices, CELLS: cells,
    STEAMER: one('steamer'), PALM: one('palm'), POOL: one('pool'), CONCH: one('conch'), CLAM: (map.springs ?? []).find((s) => s.art === 'clam') ?? null,
    ANGLER: one('angler'), RAYPOSTS: posts, CARPS: one('carps'), WHALE: one('whale'), WORKBENCH: one('workbench'), PUFFER: one('puffer'), OCTOPUS: one('octopus'), NAUTILUS: one('nautilus'),
    POEMS: one('poems'), LIGHTHOUSE: one('lighthouse'), LARKHOUSE: one('larkhouse'),
    LOFT: plat('netloft')[0] ?? null, BACK: plat('angler')[0] ?? null, RAY: plat('ray')[0] ?? null, HEAD: plat('whale')[0] ?? null, RIBS: plat('rib'), FLUKE: plat('fluke')[0] ?? null,
    PUFFTOP: plat('puffer')[0] ?? null, TRAY: plat('tray')[0] ?? null, CROWN: plat('octopus')[0] ?? null, HAMMOCK: plat('hammock')[0] ?? null, SHELLTOP: plat('nautilus')[0] ?? null,
    JELLY: plat('jelly')[0] ?? null, LAMPLINE: plat('lampline')[0] ?? null, BALCONY: plat('balcony')[0] ?? null, GALLERY: plat('gallery')[0] ?? null,
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'lantern').map((l) => ({ x: l.x, y: groundY(l.x) })),
    STOVE: map.stove != null ? on(map.stove) : null, GACHA: map.gacha != null ? on(map.gacha) : null, DOORS: doors,
    PEOPLE: Object.fromEntries(['bobbin', 'brine', 'nori', 'coral', 'kelp', 'lark'].map((id) => [id, npcX(id)])),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives).
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.STEAMER, { name: 'the Sea Biscuit', x0: -92, x1: 96, back: true, life: 'she rocks at her rope, her wheel turns over, her funnel puffs' }),
    ...s(L.PALM, { name: 'the palm that watches for the boat', x0: -8, x1: 8, life: 'its leaves breathe; its three lanterns swing when you brush by' }),
    ...s(L.POOL, { name: 'the tide pool', x0: -58, x1: 58, life: 'gobies glow in it, dim and bright; a hermit crab keeps house in a paper lantern' }),
    ...s(L.CLAM && { x: L.CLAM.x, y: L.CLAM.y }, { name: 'the giant clam', x0: -33, x1: 33, life: 'it yawns and shows its pearl; stand on it and it snaps shut under you' }),
    ...s(L.CONCH, { name: 'the great conch', x0: -62, x1: 70, life: 'it hums the sea at you as you go by' }),
    ...s(L.LOFT && { x: L.LOFT.mid, y: L.groundY(L.LOFT.mid) }, { name: 'the net loft', x0: -52, x1: 52, back: true, life: 'the nets sway' }),
    ...s(L.ANGLER, { name: "Mister Brine's, in a paper anglerfish", x0: -108, x1: 92, signs: [[18, -88, 86, -56]], life: 'its lure swings, its fins stir, the lamp in its mouth warms as you come' }),
    ...s(L.CARPS, { name: 'the carp pole', x0: -8, x1: 8, props: [[-8, -190, 8, 0]], life: 'three carp hang limp in the calm; when the wind is back they fly' }),
    ...s(L.WHALE, { name: 'the Unfinished Whale', x0: -216, x1: 256, back: true, life: 'it puffs scraps of paper from its blowhole, and its tail goes up and down' }),
    ...s(L.PUFFER, { name: "Nori's derby puffer", x0: -48, x1: 48, signs: [[-44, -62, 44, -4]], life: 'it swells up all hour, till the derby starts' }),
    ...s(L.OCTOPUS, { name: 'Twin Noodles, under its octopus', x0: -90, x1: 90, signs: [[-62, -80, 62, -60]], life: 'every arm has a job: stirring, tossing, serving, beckoning' }),
    ...s(L.STOVE, { name: 'the stove', x0: -34, x1: 34, life: 'fire, the pan spitting, steam' }),
    ...s(L.NAUTILUS, { name: 'the aquarium in its nautilus', x0: -66, x1: 76, signs: [[-64, -16, 22, 1]], life: 'three new fish go round; bubbles' }),
    ...s(L.POEMS, { name: 'the line where the poems dry', x0: -48, x1: 48, life: 'the pages turn their backs when you come close' }),
    ...s(L.LIGHTHOUSE, { name: 'the lighthouse', x0: -44, x1: 44, doors: [[-16, -42, 16, 0]], life: 'its great lantern gutters and catches again; by night its beam goes round' }),
    ...s(L.LARKHOUSE, { name: "Lark's house, under a folded page", x0: -48, x1: 48, doors: [[-14, -44, 14, 0]], life: 'somebody moves the curtain; a page slips out' }),
    ...s(L.GACHA, { name: 'the capsule machine: a carp with a bubble', x0: -44, x1: 42, life: 'its capsules tumble' }),
    ...L.LAMPS.map((q) => ({ x: q.x, y: q.y, name: 'a lantern on a bent cane', x0: -8, x1: 10, props: [[-8, -82, 26, 0]], life: 'it swings as you pass and is lit at dusk' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;
// Where each kind of fishing spot may sit (tests/gathering-fit.test.js): beside the tide pool, along the boards' edge, and
// at the end of the point, where it goes down a long way.
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = L.RUNS.map(([x0, x1]) => ({ kind: 'fish', y: L.groundY(x1 - 1), x0: x0 + 10, x1: x1 - 4, name: "the boardwalk's edge" }));
  if (L.POOL) out.push({ kind: 'fish', y: L.groundY(L.POOL.x - 78), x0: L.POOL.x - 96, x1: L.POOL.x - 58, name: 'the edge of the tide pool' });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the sky before the lamps', f: 0.012, life: 'clouds that hardly move, till the wind is back; the stars come out' },
  { name: 'the sea rocks', f: 0.05, life: 'their windows light one by one at dusk' },
  { name: 'the lantern fleet', f: 0.13, life: 'paper fish drift home on their little boats, a crease in the water behind each' },
  { name: 'the strings of lanterns', f: 0.27, life: 'they sway on their ropes and shiver in the water' },
];
