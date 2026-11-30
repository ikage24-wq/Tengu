// The room dresser (docs/studio.md, "Generators"): dresses an indoor room the way the Watch Loft was dressed by hand,
// as a draft to pick and finish. Timber framing first (a wainscot of boards along the floor between posts, beams,
// knee braces, the wall-foot shadow); then features on the thirds (a shelf of logbooks with a light, a picture by a
// peg, a notice board); then small wall stories where the room's own art is plain (the bare-wall cells the checker
// finds); things hung from the beams; a rug; soft shade at the edges and the ceiling; dust in the light; a frame in
// front. Everything rests on something, no two pieces are the same picture, the floor stays clear for fighting and
// nothing sits low on the wall behind where everyone stands. Pure data: a room sheet like the Room tool's.
import { rngOf, spread } from './gen.js';
import { PIECE_KINDS } from '../../../src/render/roompieces/index.js';
import { itemBounds } from '../../../src/render/roomsheet.js';

const LAYERS = ['back', 'mid', 'front'];
// The rooms' paints: woods, cloths, papers, metals the dresser takes from (the panel picks; these are its defaults).
export const DRESS_PALETTES = {
  wood: ['walnut', 'oak', 'heart', 'bark'],
  cloth: ['plum', 'indigo', 'rose', 'sage', 'lavender'],
  paper: ['paper', 'cream'],
  metal: ['brass', 'iron'],
};
const WORDS = ['QUIET|PLEASE', 'MIND|THE STEP', 'NO|RUNNING', 'GONE|FISHING', 'BACK|SOON', 'WELCOME', 'HOME|SWEET HOME', 'KNOCK|FIRST', 'WIPE|YOUR PAWS', 'DO NOT|DISTURB', 'TEA|TIME', 'OPEN'];

// A room's floor: the ground's height at x (its lowest walkable surface spanning x).
function floorAt(surfaces, x, fallback) {
  let best = null;
  for (const s of surfaces) if (s.ground && x >= s.x1 && x <= s.x2) best = best == null ? s.yAt(x) : Math.max(best, s.yAt(x));
  return best ?? fallback;
}

// One dressed room: { map, version, layers, lights, life } (a sheet), from `seed`.
//   o.full     0 sparse .. 1 rich
//   o.wood/cloth/paper/metal  the ramps to paint with
//   o.bare     the bare-wall cells [{ x, y }] (40 px), where small wall stories go; none: anywhere on the wall
//   o.seen     [top, bottom]: the rows a player can ever see
//   o.keep     a sheet already there: its pieces kept, the new ones added round them
//   o.wallLayer  'back' (the default) or 'mid' for rooms that paint their own walls over the back layer
//   o.busyFloor  the floor's busy cells in the room's own art [{ x, y }]: no rug over them
export function dressRoom(map, surfaces, seed, o = {}) {
  const r = rngOf(seed);
  const W = map.width ?? 640;
  const floor = map.groundY ?? 300;
  const full = o.full ?? 0.5;
  const wood = o.wood ?? 'walnut';
  const cloth = o.cloth ?? r.pick(DRESS_PALETTES.cloth);
  const cloth2 = r.pick(DRESS_PALETTES.cloth.filter((c) => c !== cloth));
  const paper = o.paper ?? 'paper';
  const metal = o.metal ?? 'brass';
  const [seenTop] = o.seen ?? [0, floor];
  const sheet = o.keep ? structuredClone(o.keep) : { map: map.id, version: 1, layers: { back: [], mid: [], front: [] }, lights: [], life: [] };
  const ids = new Set([...LAYERS.flatMap((L) => sheet.layers[L]), ...sheet.lights, ...sheet.life].map((x) => x.id));
  const nid = (base) => {
    let n = 1;
    while (ids.has(`${base}${n}`)) n++;
    ids.add(`${base}${n}`);
    return `${base}${n}`;
  };
  const seedOf = () => r.int(1, 997);
  // The room's own plain wall (the checker's bare cells, 40 px): a wall piece goes only where all of it is plain,
  // so it never covers the room's own painted things (its window, its chart, its bell).
  const bareSet = o.bare?.length ? new Set(o.bare.map((c) => `${Math.floor(c.x / 40)},${Math.floor(c.y / 40)}`)) : null;
  const onBare = ([a, b, c, d]) => {
    if (!bareSet) return true;
    for (let cx = Math.floor(a / 40); cx <= Math.floor((c - 1) / 40); cx++) for (let cy = Math.floor(b / 40); cy <= Math.floor((d - 1) / 40); cy++) if (!bareSet.has(`${cx},${cy}`)) return false;
    return true;
  };
  // What's been put up so far (structure aside): nothing new may overlap it.
  const solid = [];
  const pad = 6;
  const hits = ([a, b, c, d]) => solid.some(([e, f, g, k]) => a < g + pad && c > e - pad && b < k + pad && d > f - pad);
  // `room`: 'wall' (on plain wall, clear of everything), 'clear' (clear of everything), null (no test: structure,
  // and what sits on a shelf just put up)
  const put = (layer, piece, x, y, p = {}, extra = {}, room = null) => {
    const def = PIECE_KINDS[piece];
    if (!def) return null;
    const it = { id: `_${piece}`, piece, x: Math.round(x), y: Math.round(y), ...extra, p: { ...p } };
    if (def.params?.seed && it.p.seed == null) it.p.seed = seedOf();
    const box = itemBounds(it);
    if ((room === 'wall' || room === 'clear') && hits(box)) return null;
    // (with a little plain wall round it too, so it never sits hard against the room's own art)
    if (room === 'wall' && !onBare([box[0] - 8, box[1] - 8, box[2] + 8, box[3] + 8])) return null;
    it.id = nid(piece);
    if (!Object.keys(it.p).length) delete it.p;
    sheet.layers[layer].push(it);
    // (the frame, the floor and the shadow are what things are put up on, never in their way)
    if (room !== 'structure' && !['Structure', 'Floor'].includes(def.cat)) solid.push(box);
    return it;
  };
  // (how much of a box is the room's own plain wall: framing goes up only where the room hasn't framed itself)
  const bareShare = ([a, b, c, d]) => {
    if (!bareSet) return 1;
    let n = 0;
    let yes = 0;
    for (let cx = Math.floor(a / 40); cx <= Math.floor((c - 1) / 40); cx++) for (let cy = Math.floor(b / 40); cy <= Math.floor((d - 1) / 40); cy++) {
      n++;
      if (bareSet.has(`${cx},${cy}`)) yes++;
    }
    return n ? yes / n : 1;
  };
  const words = new Set();
  const say = (list) => {
    const fresh = list.filter((w) => !words.has(w));
    const w = r.pick(fresh.length ? fresh : list);
    words.add(w);
    return w;
  };
  // where the doors are (nothing hangs in front of one)
  const doors = (map.portals ?? []).filter((p) => p.x != null && !p.hidden).map((p) => p.x);
  const clearOfDoors = (x, room = 40) => doors.every((d) => Math.abs(d - x) > room);
  const margin = 24;
  const kept = Boolean(o.keep && LAYERS.some((L) => o.keep.layers[L].length));
  // (the layer wall pieces go in: 'back', or 'mid' in rooms whose own art paints its walls over the back layer)
  const WALL = o.wallLayer ?? 'back';
  const busyFloor = o.busyFloor ?? [];

  // 1. The timber frame (unless the room's dressing is being added to): posts, the wainscot between them, beams,
  // knee braces where post meets beam, the shadow along the wall's foot.
  // (the beam's height: of three tries, the one whose row is plainest in the room's own art)
  const beamY = [0, 1, 2].map(() => Math.max(seenTop + 30, floor - r.int(236, 284))).map((y) => [y, bareShare([margin, y - 10, W - margin, y + 10])]).sort((a, b) => b[1] - a[1])[0][0];
  const posts = [];
  if (!kept) {
    const gap = r.int(300, 400);
    const first = margin + r.int(40, 120);
    for (let x = first; x < W - margin - 40; x += r.jitter(gap, 0.12)) if (clearOfDoors(x, 50) && bareShare([x - 12, floor - 230, x + 12, floor - 110]) > 0.75) posts.push(Math.round(x));
    const edges = [margin, ...posts, W - margin];
    for (let i = 0; i < edges.length - 1; i++) {
      const a = edges[i];
      const b = edges[i + 1];
      if (b - a < 60) continue;
      // (wainscot only where the room hasn't panelled its own lower wall)
      if (bareShare([a, floor - 80, b, floor - 30]) < 0.5) continue;
      put(WALL, 'wallboards', (a + b) / 2, floorAt(surfaces, (a + b) / 2, floor), { w: Math.round(b - a - 6), h: r.int(48, 66), board: r.int(20, 28), wood, tone: Math.round(r.range(0.6, 0.8) * 100) / 100 });
    }
    const stood = posts.filter((x) => put(WALL, 'post', x, floorAt(surfaces, x, floor), { h: Math.round(floorAt(surfaces, x, floor) - Math.max(0, seenTop - 20)), w: r.int(20, 26), wood, pegs: r.int(0, 2) }, {}, 'structure'));
    // beams, a run between each pair of posts at the frame's height (one long one if there are no posts)
    const runs = posts.length ? [margin, ...posts, W - margin] : [margin, W - margin];
    for (let i = 0; i < runs.length - 1; i += posts.length > 2 ? 2 : 1) {
      const a = runs[i];
      const b = runs[Math.min(runs.length - 1, i + (posts.length > 2 ? 2 : 1))];
      // (only along a row the room's own art leaves plain: a beam never passes behind something hung or drawn)
      if (bareShare([a, beamY - 10, b, beamY + 10]) > 0.9) put(WALL, 'beam', (a + b) / 2, beamY, { w: Math.round(b - a + 20), h: r.int(14, 18), wood }, {}, 'structure');
    }
    // (knee braces only where a post stands under the beam, and only on a side the beam runs over)
    const beamOver = (x) => sheet.layers[WALL].some((it) => it.piece === 'beam' && Math.abs(it.x - x) <= (it.p?.w ?? 400) / 2 - 6);
    for (const x of stood) {
      if (!r.chance(0.65 + full * 0.3)) continue;
      const len = r.int(60, 78);
      const reach = 11 + len * 0.71;
      if (beamOver(x + reach)) put(WALL, 'brace', x + 11, beamY + 51, { len, wood, angle: 45 });
      if (beamOver(x - reach)) put(WALL, 'brace', x - 11, beamY + 51, { len, wood, angle: 45 }, { flip: true });
    }
    // (the shadow at the wall's foot, unless the room paints its own walls, and their foot, over the back layer)
    if (WALL === 'back') put(WALL, 'ao', W / 2, floor, { w: W, h: r.int(18, 26), a: 0.4 });
  }

  // 2. Features on the thirds: a shelf of logbooks (with a light or a pot at its end), a picture beside a peg, a
  // notice board (a note and a tally). The room's look decides which; the seed which goes where.
  const thirds = [W / 3, (2 * W) / 3].map((x) => x + r.int(-50, 50));
  const used = [];
  const takes = (x, w) => used.every((u) => Math.abs(u.x - x) > (u.w + w) / 2 + 30) && posts.every((p) => Math.abs(p - x) > w / 2 + 20) && clearOfDoors(x, w / 2 + 30);
  const featureY = () => floor - r.int(190, 222);
  const features = [
    (x) => {
      const w = r.int(110, 170);
      if (!takes(x, w)) return false;
      const y = featureY();
      // (the shelf with room above it for its books, all on plain wall)
      if (!onBare([x - w / 2, y - 34, x + w / 2, y + 16]) || hits([x - w / 2, y - 34, x + w / 2, y + 16])) return false;
      put(WALL, 'shelf', x, y, { w, wood, brackets: true });
      put(WALL, 'logbooks', x - w * 0.12, y, { n: Math.max(4, Math.round(w / 15) - r.int(0, 2)), h: r.int(20, 28), lean: r.chance(0.5) });
      if (r.chance(0.5)) put('mid', 'candle', x + w * 0.38, y, { h: r.int(10, 16), lit: true, glow: Math.round(r.range(0.8, 1.2) * 100) / 100, wax: 'wax', metal });
      else if (PIECE_KINDS.clay_pot) put('mid', 'clay_pot', x + w * 0.36, y, { a: cloth });
      solid.push([x - w / 2 - 4, y - 46, x + w / 2 + 4, y + 18]);
      used.push({ x, w });
      return true;
    },
    (x) => {
      if (!takes(x, 120)) return false;
      const y = floor - r.int(205, 235);
      if (!put(WALL, 'picture', x - 22, y, { w: r.int(40, 54), h: r.int(30, 40), subject: r.pick(['tree', 'moon', 'owl']), wood }, {}, 'wall')) return false;
      put(WALL, 'peg', x + 40, y + r.int(-6, 10), { hang: r.pick(['scarf', 'nightcap']), wood, cloth: cloth2, stripe: paper === 'cream' ? 'paper' : 'cream' }, {}, 'wall');
      used.push({ x, w: 120 });
      return true;
    },
    (x) => {
      if (!takes(x, 110)) return false;
      const y = floor - r.int(170, 200);
      if (!put(WALL, 'note', x - 18, y, { w: r.int(46, 58), h: r.int(52, 66), text: say(['CURFEW|AT DUSK', 'TEA AT|FOUR', 'WATER|THE FERNS', 'BE KIND']), paper }, {}, 'wall')) return false;
      put(WALL, 'tally', x + 36, y + r.int(24, 44), { n: r.int(8, 30), rows: r.int(1, 3), wood: wood === 'heart' ? 'bark' : 'heart' }, {}, 'wall');
      used.push({ x, w: 110 });
      return true;
    },
  ];
  const order = [0, 1, 2].sort(() => r() - 0.5);
  thirds.forEach((x, i) => features[order[i % 3]](x));
  if (full > 0.66) features[order[2]](r.chance(0.5) ? W * 0.14 + r.int(0, 40) : W * 0.86 - r.int(0, 40));

  // 3. Small wall stories in the plain spots (eye height, never low on the wall behind the fight).
  const smalls = ['keys', 'note', 'picture', 'tally', 'peg'];
  const want = Math.round((W / 640) * (1 + full * 3));
  const bare = o.bare?.length ? o.bare.filter((c) => c.y + 20 < floor - 110 && c.y + 20 > Math.max(seenTop + 40, floor - 260)) : null;
  const ok = (x, y) => x > margin + 30 && x < W - margin - 30 && takes(x, 60) && (!bare || bare.some((c) => Math.abs(c.x + 20 - x) < 30 && Math.abs(c.y + 20 - y) < 30));
  const spots = spread(r, { x0: margin, x1: W - margin, y0: floor - 245, y1: floor - 125, gap: 110, ok, max: want });
  let last = null;
  for (const [x, y] of spots) {
    let kind = r.pick(smalls);
    if (kind === last) kind = smalls[(smalls.indexOf(kind) + 1) % smalls.length];
    last = kind;
    const p = kind === 'keys' ? { n: r.int(2, 4), wood, metal } : kind === 'note' ? { w: r.int(36, 50), h: r.int(40, 54), text: say(['', 'HUSH', 'NOTE|TO SELF', 'GONE|FOR TEA']), paper } : kind === 'picture' ? { w: r.int(30, 46), h: r.int(24, 34), subject: r.pick(['tree', 'moon', 'owl']), wood } : kind === 'tally' ? { n: r.int(5, 24), rows: r.int(1, 2), wood: 'heart' } : { hang: r.pick(['scarf', 'nightcap', 'none']), wood, cloth: r.pick(DRESS_PALETTES.cloth), stripe: 'cream' };
    if (put(WALL, kind, x, y, p, {}, 'wall')) used.push({ x, w: 60 });
  }

  // 4. Hung from the beams: dried lavender, a mobile, a sign (its words from the room's own mood).
  if (!kept || full > 0.5) {
    const hangs = spread(r, { x0: margin + 60, x1: W - margin - 60, gap: 180, ok: (x) => takes(x, 70), max: 1 + Math.round(full * 2) });
    hangs.forEach((x, i) => {
      const kind = i === 0 && r.chance(0.6) ? 'sign' : r.pick(['lavender', 'lavender', 'mobile']);
      let hung = null;
      // (hung only from a beam that's there, in front of plain wall)
      if (!sheet.layers[WALL].some((it) => it.piece === 'beam' && Math.abs(it.x - x) <= (it.p?.w ?? 400) / 2 - 20)) return;
      if (kind === 'sign') hung = put('mid', 'sign', x, beamY + 6, { w: r.int(80, 110), h: r.int(34, 44), text: say(WORDS), cord: r.int(16, 34), wood: wood === 'heart' ? 'oak' : wood, owl: r.chance(0.3) }, { sway: 2 }, 'wall');
      else if (kind === 'lavender') hung = put('mid', 'lavender', x, beamY + 6, { len: r.int(18, 40), size: Math.round(r.range(0.85, 1.15) * 100) / 100, flower: r.pick(['lavender', 'plum', 'rose']) }, { sway: 3 }, 'wall');
      else hung = put('mid', 'mobile', x, beamY + 6, { len: r.int(20, 44), w: r.int(50, 76), metal }, { sway: 3 }, 'wall');
      if (hung) used.push({ x, w: 70 });
    });
  }

  // 5. A rug in the middle (rooms wide enough), the floor otherwise kept clear.
  const rugW = Math.round(Math.min(360, W * 0.3));
  // (never over something the room's own floor already has there, a painted rug, a pond, a pool of light: the
  // middle first, then a step either side, then off the doors)
  const floorFree = (x) => !busyFloor.some((c) => c.x + 40 > x - rugW / 2 - 20 && c.x < x + rugW / 2 + 20) && clearOfDoors(x, rugW / 2 + 20) && x - rugW / 2 > margin && x + rugW / 2 < W - margin;
  const rugX = [W / 2 + r.int(-60, 60), W / 2 - W * 0.22, W / 2 + W * 0.22].find(floorFree);
  if (!kept && rugX != null && W >= 480 && r.chance(0.4 + full * 0.5)) put('mid', 'rug', rugX, floorAt(surfaces, rugX, floor), { w: rugW, a: cloth, b: cloth2, c: 'cream', rings: r.int(4, 6) });

  // 6. Light: soft shade where the room falls dark (its ends, under the ceiling), dust where the light is. (Only
  // with a timber frame put up: a room with its own art keeps its own light; Plan the light deepens it if asked.)
  const framed = sheet.layers[WALL].some((it) => it.piece === 'post' || it.piece === 'beam');
  if (!kept && framed) {
    sheet.lights.push({ id: nid('shade'), kind: 'shade', x: 30, y: floor - 120, w: 260, h: 220, c: '#140c1c', k: 0.3 });
    sheet.lights.push({ id: nid('shade'), kind: 'shade', x: W - 30, y: floor - 120, w: 260, h: 220, c: '#140c1c', k: 0.3 });
    sheet.lights.push({ id: nid('shade'), kind: 'shade', x: W / 2, y: Math.max(seenTop + 20, beamY - 40), w: Math.round(W * 0.7), h: 160, c: '#140c1c', k: 0.22 });
  }
  const glowing = sheet.layers.mid.filter((it) => PIECE_KINDS[it.piece]?.glow);
  if (glowing.length && full > 0.3) {
    const g = glowing[0];
    sheet.life.push({ id: nid('motes'), kind: 'motes', x: g.x - 60, y: g.y - 150, w: 120, h: 170, n: r.int(10, 16), size: 2.2, speed: 1, k: 0.7 });
  }

  // 7. A frame in front: a root at a corner, or a beam's edge across the top.
  if (!kept && o.frame && r.chance(0.5 + full * 0.4)) {
    if (r.chance(0.4)) {
      const left = r.chance(0.5);
      put('front', 'fgroot', left ? 40 : W - 40, floor + 20, { w: r.int(120, 190), h: r.int(80, 130), wood: 'bark' }, left ? {} : { flip: true });
    } else put('front', 'fgbeam', W / 2, Math.max(seenTop + 8, beamY - 120), { w: W + 40, h: r.int(22, 32), wood: 'heart' });
  }
  return sheet;
}

// How well a dressed room is composed (the higher the better): the dressing checks' findings count against it; the
// wall's plain spots covered as much as the fullness asks; weight balanced left and right; features on the thirds;
// a variety of things; nothing crowded.
export function dressScore(map, sheet, { checks = [], surfaces = [], bare = null, full = 0.5 } = {}) {
  let s = 100;
  for (const c of checks) {
    try {
      for (const f of c.run({ map, sheet, surfaces })) s -= f.sev === 'bad' ? 14 : f.sev === 'warn' ? 6 : 0;
    } catch {
      s -= 5;
    }
  }
  const W = map.width ?? 640;
  // (wall pieces sit in the back layer, or the middle one where the room paints over its back layer)
  const onWall = [...sheet.layers.back, ...sheet.layers.mid];
  const walls = onWall.filter((it) => ['note', 'picture', 'tally', 'keys', 'peg', 'shelf'].includes(it.piece));
  if (bare?.length) {
    const covered = bare.filter((c) => walls.some((it) => Math.abs(it.x - (c.x + 20)) < 60 && Math.abs(it.y - (c.y + 20)) < 50)).length / bare.length;
    const want = 0.2 + full * 0.35;
    s += 20 * (1 - Math.min(1, Math.abs(covered - want) / want));
  }
  if (walls.length) {
    const cx = walls.reduce((a, it) => a + it.x, 0) / walls.length;
    s += 10 * (1 - Math.min(1, Math.abs(cx - W / 2) / (W / 2)));
    s += Math.min(10, 2 * new Set(walls.map((it) => it.piece)).size);
    const xs = walls.map((it) => it.x).sort((a, b) => a - b);
    const tight = xs.slice(1).filter((x, i) => x - xs[i] < 70).length;
    s -= tight * 4;
  }
  for (const t of [W / 3, (2 * W) / 3]) if (onWall.some((it) => ['shelf', 'picture', 'note'].includes(it.piece) && Math.abs(it.x - t) < 90)) s += 5;
  return s;
}
