// Where everything in Coinbridge stands, read from its map (data/maps/coinbridge.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the buildings are the map's `scenery`, every ledge is one of its
// platforms by its `art`, the bridge's arches are worked out from its ground.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.groundY, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.guild, map.stove, map.bench, map.gacha,
  map.npcs.map((n) => [n.id, n.x]),
  (map.springs ?? []).map((s) => [s.x, s.y, s.w, s.up, s.art]), (map.ziplines ?? []).map((z) => [z.x1, z.y1, z.x2, z.y2, z.hang]),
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

// the river, under the landing's own boards
export const RIVER = 62;
const NOTICE_BACK = 48;
const ARCH = 270; // about how wide one arch of the bridge is

function build(map) {
  const T = map.terrain;
  // (at a wall, the floor on the right of it)
  const groundY = (x) => {
    for (let i = T.length - 1; i > 0; i--) {
      const [[ax, ay], [bx, by]] = [T[i - 1], T[i]];
      if (bx > ax && x >= ax && x <= bx) return ay + ((by - ay) * (x - ax)) / (bx - ax);
    }
    return T.at(-1)[1];
  };
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind).map((s) => ({ ...s, y: groundY(s.x) }));
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts, side: p.side, lift: p.lift, p }));
  const on = (x) => ({ x, y: groundY(x) });
  const deck = plat('deck')[0];
  // the street's own line: the ground, and the deck over the two great arches
  const streetY = (x) => (deck && x > deck.x && x < deck.x + deck.w ? deck.y : groundY(x));
  const end = one('end');
  const endX = end?.x ?? map.width;
  const river = Math.max(...T.filter(([x]) => x < endX).map(([, y]) => y)) + RIVER;
  // the bank goes as far as the top of the road's first climb; the arches stand from there to the end, the two great ones where the
  // ground goes down to the landing
  const bank = T.find(([, y], i) => i && y < T[i - 1][1])?.[0] ?? 0;
  const arches = [];
  const run = (a, b) => {
    const n = Math.max(1, Math.round((b - a) / ARCH));
    for (let k = 0; k < n; k++) arches.push({ x0: a + ((b - a) * k) / n, x1: a + ((b - a) * (k + 1)) / n, great: false });
  };
  if (deck) {
    run(bank, deck.x);
    run(deck.x + deck.w, endX);
  } else run(bank, endX);
  const doors = map.portals.filter((p) => p.art).map((p) => ({ id: p.id, x: p.x, y: p.y, ...p.art }));
  const npcX = (id) => map.npcs.find((n) => n.id === id)?.x;
  const pans = plat('pan');
  const spring = (art) => (map.springs ?? []).filter((s) => s.art === art);
  return {
    WIDTH: map.width, H: map.height, groundY, streetY, RIVER: river, BANK: bank, END: end, ENDX: endX, TERRAIN: T,
    ARCHES: arches, DECK: deck ? { x0: deck.x, x1: deck.x + deck.w, y: deck.y, floor: groundY(deck.mid) } : null,
    WELL: one('well'), GATE: one('gate'), AUCTION: one('auction'), SHOPS: of('shop'), TILL: one('till'), SCALES: one('scales') ? { ...one('scales'), y: streetY(one('scales').x) } : null,
    STALLS: of('nightstall'), KETTLE: one('kettle'), GUILD: one('guild'), UNBUILT: one('unbuilt'),
    GATETOP: plat('gatetop')[0] ?? null, AWNINGS: plat('awning'), ROOFS: plat('shoproof'), TILLTOP: plat('tilltop')[0] ?? null,
    GALLERY: plat('gallery')[0] ?? null, TOWERTOP: plat('towertop')[0] ?? null, PANS: pans,
    WEST: pans.find((p) => p.side === 'west') ?? null, EAST: pans.find((p) => p.side === 'east') ?? null,
    TEASIGN: plat('teasign')[0] ?? null, LID: plat('kettlelid')[0] ?? null, BUNSHELF: plat('bunshelf')[0] ?? null, BENCHROOF: plat('benchroof')[0] ?? null, PLANKWAY: plat('plankway')[0] ?? null,
    GUILDTOP: plat('guildtop')[0] ?? null, SCAFFOLD: plat('scaffold'),
    ZIP: (map.ziplines ?? [])[0] ?? null, MATTRESS: spring('mattress')[0] ?? null,
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom, art: r.art ?? 'ladder' })),
    LAMPS: (map.lamps ?? []).filter((l) => l.art === 'coinlamp').map((l) => ({ x: l.x, y: streetY(l.x) })),
    DOORS: doors, INN: map.portals.find((p) => p.id === 'inn') ?? null,
    STOVE: map.stove != null ? on(map.stove) : null, BENCH: map.bench != null ? on(map.bench) : null, GACHA: map.gacha != null ? on(map.gacha) : null,
    PEOPLE: Object.fromEntries(['ledger', 'penny', 'moth', 'halvard'].map((id) => [id, npcX(id)])),
    // the guild's own corners (world/adventurers/bodies.js sends its people there): the tea table, the yard's straw man
    TEA: map.guild ? on(map.guild.kitchen[0]) : null, YARD: map.guild ? on(map.guild.yard[0]) : null,
    // the notice, a few steps back from the edge
    NOTICE: end ? on(endX - NOTICE_BACK) : null,
    MOTH: npcX('moth') != null ? on(npcX('moth')) : null,
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives).
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...L.DOORS.map((d) => ({ x: d.x, y: d.y, name: 'the road gate up to Sprout Village', x0: -46, x1: 46, signs: [[-50, -126, 50, -84]], life: 'the light in it brightens as you come' })),
    ...s(L.WELL, { name: 'the wishing well', x0: -36, x1: 36, life: 'coins wink at the bottom; now and then one plinks' }),
    ...s(L.GATE, { name: 'the Toll Gate', x0: -74, x1: 74, signs: [[-70, -168, 70, -144]], life: 'its bar bobs, and lifts for you as you come' }),
    ...s(L.AUCTION, { name: 'the Auction House', x0: -126, x1: 126, doors: [[-22, -66, 22, 0]], signs: [[-72, -112, 72, -90]], life: 'the great gavel comes down on its block: sold!' }),
    ...L.SHOPS.map((h) => ({ x: h.x, y: h.y, name: `a leaning shop (${h.trade})`, x0: -h.w / 2, x1: h.w / 2, back: true, life: 'a brass cup shoots off along the wire with the takings; the awning throws you' })),
    ...s(L.TILL, { name: 'the Trade Hall, a till as big as a house', x0: -72, x1: 72, signs: [[-56, -146, 56, -118]], life: 'the drawer rolls open, the price flags jump, the bell rings' }),
    ...s(L.SCALES, { name: 'the Great Scales', x0: -62, x1: 62, back: true, life: 'a gold coin rolls along the beam and the pans trade places' }),
    ...L.STALLS.map((q) => ({ x: q.x, y: q.y, name: 'a night trader’s pitch', x0: -37, x1: 37, life: 'sacks and crates by day; lanterns and glimmering wares by night' })),
    ...s(L.GACHA, { name: 'the capsule machine', x0: -33, x1: 33, life: 'its capsules tumble' }),
    ...s(L.KETTLE, { name: 'the Gilded Kettle', x0: -104, x1: 104, doors: [[-20, -60, 20, 0]], signs: [[-84, -112, 84, -90]], life: 'it simmers: the lid rattles, the spout steams' }),
    ...s(L.STOVE, { name: 'the town’s stove', x0: -32, x1: 32, life: 'fire, the pan spitting, steam' }),
    ...s(L.BENCH, { name: 'the workshop', x0: -60, x1: 60, life: 'sparks off the anvil' }),
    ...s(L.GUILD, { name: 'the Adventurers’ Guild', x0: -108, x1: 108, doors: [[-26, -78, 26, 0]], signs: [[-60, -136, 60, -112]], life: 'its four rank medals turn on their hooks and catch the light' }),
    ...s(L.UNBUILT, { name: 'the tower they never built', x0: -66, x1: 66, back: true, life: 'a block swings on the crane, waiting for a price' }),
    ...s(L.TEA, { name: 'the guild’s tea corner', x0: -38, x1: 38, life: 'the pot steams' }),
    ...s(L.YARD, { name: 'the straw man', x0: -22, x1: 22, life: 'he wobbles when you brush past' }),
    ...s(L.NOTICE, { name: 'the notice at the end', x0: -44, x1: 44, back: true, life: 'its newest offer flaps' }),
    ...L.LAMPS.map((q) => ({ x: q.x, y: q.y, name: 'a lamp on a column of coins', x0: -8, x1: 8, props: [[-8, -96, 8, 0]], life: 'it is lit at dusk' })),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;
// (nothing grows or bites here: there is no gathering or fishing on the bridge)
export const sourcesOf = () => [];

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the sky over the gorge', f: 0.015, life: 'gold-edged clouds go by, very slowly; the stars come out' },
  { name: 'the hills and the far falls', f: 0.06, life: 'the falls run; mill wheels turn at their feet' },
  { name: 'the small bridges upstream', f: 0.13, life: 'carts cross them; their lamps light at dusk' },
  { name: 'the river', f: 0.22, life: 'barges go by under square sails; the sun glitters on it' },
  { name: 'the other half, across the gap', f: 0.34, life: 'its one lamp blinks; mist hangs on the water' },
];
