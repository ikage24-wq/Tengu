// Where everything in Windy Canyon stands, read from its map (data/maps/canyon.js, and any layout edited in Tengu Studio
// laid over it). Nothing here is a position of its own: the rock and the wind machine are the map's `scenery`, every ledge
// is one of its platforms by its `art`.
//   layoutOf(map)  everything the art and the checks need, worked out once per version of the map's data
//   thingsOf(map)  the ground things for the crowding and life checks (tools/studio/core/crowding.js, tests)
//   sourcesOf(map) where each kind of gathering spot may sit (tests/gathering-fit.test.js)
//   BACK           the far view's layers (back.js paints them; tests/alive.test.js)
const cache = new WeakMap();
// (only what stays put: a spring's last bounce in here would lay the canyon out again every frame)
const keyOf = (map) => JSON.stringify([
  map.width, map.height, map.terrain, map.platforms, map.ropes, map.lamps, map.portals, map.scenery, map.updrafts, map.nodes,
  (map.springs ?? []).map((s) => [s.x, s.y, s.w, s.sag, s.up, s.art]),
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

const SLICE = 220; // about how long one stretch of riverbed is
function build(map) {
  const T = map.terrain;
  const groundY = (x) => {
    for (let i = 1; i < T.length; i++) if (x <= T[i][0]) return T[i - 1][1] + ((T[i][1] - T[i - 1][1]) * (x - T[i - 1][0])) / (T[i][0] - T[i - 1][0] || 1);
    return T.at(-1)[1];
  };
  const GY = map.groundY;
  const sc = map.scenery ?? [];
  const of = (kind) => sc.filter((s) => s.kind === kind && s.x != null).map((s) => ({ ...s, y: s.y ?? groundY(s.x) }));
  const one = (kind) => of(kind)[0] ?? null;
  const plat = (art) => map.platforms.filter((p) => p.art === art).map((p) => ({ x: p.x, w: p.w, mid: p.x + p.w / 2, y: p.y, pts: p.pts, p }));
  const n = Math.max(1, Math.round(map.width / SLICE));
  const slices = Array.from({ length: n }, (_, k) => {
    const [a, b] = [Math.round((map.width * k) / n), Math.round((map.width * (k + 1)) / n)];
    return { x: a, w: b - a, prof: [[-24, groundY(a - 24)], ...T.filter(([x]) => x > a - 23 && x < b + 23).map(([x, y]) => [x - a, y]), [b - a + 24, groundY(b + 24)]].map(([x, y]) => [Math.round(x), Math.round((y - GY) * 100) / 100]) };
  });
  const clouds = plat('cloud').map((c, k) => ({ ...c, k, spring: (map.springs ?? []).find((s) => s.art === 'cloud' && Math.abs(s.x - c.mid) < 10) ?? null }));
  return {
    WIDTH: map.width, H: map.height, GY, groundY, TERRAIN: T, SLICES: slices,
    BOOTH: one('booth'), HATS: of('hatcactus'), WAVE: one('wave'), CREST: plat('wave')[0] ?? null, BANNER: sc.find((s) => s.kind === 'banner') ?? null,
    METER: one('meter'), FORECAST: one('forecast'), CLOUDS: clouds, DEVILS: plat('devil'),
    TORNADO: one('tornado'), BANDS: plat('band').sort((a, b) => b.y - a.y), DOOR: plat('door')[0] ?? null, BOAT: plat('boat')[0] ?? null, BATH: plat('bath')[0] ?? null, BED: plat('bed')[0] ?? null,
    STALL: one('stall'), MACHINE: one('machine'), PUFF: (map.updrafts ?? [])[0] ?? null, WINDSOCK: one('windsock'),
    TUMBLE: one('tumbleweed'), NOTICE: one('notice'),
    KITE: plat('kite')[0] ?? null, SWIRL: one('swirl'), BACK: plat('swirl')[0] ?? null, SHELVES: plat('shelf'), WINDMILL: one('windmill'),
    LADDERS: (map.ropes ?? []).filter((r) => r.ladder).map((r) => ({ x: r.x, top: r.top, bottom: r.bottom })),
    LAMPS: map.lamps ?? [], DOORS: Object.fromEntries(map.portals.map((p) => [p.id, { ...p, kind: p.art?.kind, light: p.art?.light }])),
  };
}

// The ground things, for the crowding check (things pressing together, standing out over an edge) and the life check
// (every thing says how it lives).
export function thingsOf(map) {
  const L = layoutOf(map);
  const s = (o, t) => (o ? [{ x: o.x, y: o.y, ...t }] : []);
  return [
    ...s(L.BOOTH, { name: 'the ticket booth', x0: -42, x1: 42, signs: [[-38, -104, 38, -78]], life: 'its blind lifts a finger as you come, and a ticket slides out' }),
    ...L.HATS.map((h) => ({ x: h.x, y: h.y, name: 'a cactus in a hat', x0: -20, x1: 20, life: 'it lifts its hat to you' })),
    ...s(L.WAVE && { x: L.WAVE.x, y: L.groundY(L.WAVE.x) }, { name: 'the first wave', x0: 0, x1: 30, low: true, back: true, life: 'sand runs off its lip' }),
    ...s(L.METER, { name: 'the cloud park meter', x0: -8, x1: 8, life: 'its needle ticks round; it has been running out for months' }),
    ...s(L.FORECAST, { name: 'the wind forecast', x0: -58, x1: 58, signs: [[-54, -92, 54, -28]], life: 'its card swings; its needle tries, and gives up' }),
    ...L.DEVILS.map((d) => ({ x: d.mid, y: L.groundY(d.mid), name: 'a dust devil turned to stone', x0: -16, x1: 16, back: true, life: 'grit still falls off its rim' })),
    ...s(L.STALL, { name: 'the bottled wind stall', x0: -62, x1: 62, signs: [[-60, -104, 60, -84]], life: 'the jars rattle on their shelf, each with a little gust in it' }),
    ...s(L.TORNADO, { name: 'the Tornado', x0: -60, x1: 60, back: true, life: 'grit runs round its turns; things in it creak' }),
    ...s(L.MACHINE, { name: "the Kids' wind machine", x0: -92, x1: 92, life: 'two Kids on a seesaw, each squashing a bag; the horn blows' }),
    ...s(L.SWIRL && { x: L.SWIRL.face, y: L.GY }, { name: 'the Great Swirl', x0: 0, x1: L.WIDTH - L.SWIRL.face, back: true, life: 'sand pours off its lip; its hollows breathe out' }),
    ...s(L.WINDMILL, { name: 'the windmill', x0: -96, x1: 46, life: 'a Kid walks its wheel round, so its quilts turn' }),
    ...s(L.TUMBLE, { name: 'a parked tumbleweed', x0: -18, x1: 18, life: 'it rocks, all ready to go' }),
    ...s(L.WINDSOCK, { name: 'the windsock', x0: -6, x1: 6, life: 'it hangs; now and then it twitches' }),
  ];
}
export const xOf = (t) => t.x;
export const treesOf = () => [];
export const TREE_REACH = 0;
export function sourcesOf(map) {
  const L = layoutOf(map);
  const out = [{ kind: 'fruit', y: L.GY, x0: 110, x1: L.WIDTH - 40, name: 'a prickly pear on the riverbed' }];
  for (let i = 1; i < L.TERRAIN.length; i++) if (L.TERRAIN[i][1] === L.TERRAIN[i - 1][1]) out.push({ kind: 'ore', y: L.TERRAIN[i][1], x0: L.TERRAIN[i - 1][0] + 20, x1: L.TERRAIN[i][0] - 20, name: 'a seam in the riverbed' });
  const top = L.BANDS.at(-1);
  if (top) out.push({ kind: 'ore', y: top.y, x0: top.x + 40, x1: top.x + top.w - 40, name: 'a seam on top of the Tornado' });
  if (L.BACK) out.push({ kind: 'ore', y: L.BACK.y, x0: L.SWIRL.x + 90, x1: L.WIDTH - 30, name: "a seam on the Great Swirl's back" });
  return out;
}

// The far view (back.js), nearest last: `f` how much each layer moves with you.
export const BACK = [
  { name: 'the bright sky, a few clouds still up in it', f: 0.012, life: 'they hang and bob; the stars come out' },
  { name: 'the balloons over the far swells', f: 0.05, life: 'hot air needs no wind: they rise and sink, and their burners flash' },
  { name: 'the stone sea, the rest of the clouds asleep in its troughs', f: 0.12, life: 'the clouds breathe; the light of passing hours slides over the waves' },
  { name: 'the near swells and their little stone gusts', f: 0.26, life: 'sand smokes off their crests; shafts of sun lean in' },
];
// The door rules: every door stands on a floor with room either side.
export const DOOR_ROOM = 48;
export const DOOR_CLEAR = 44;
