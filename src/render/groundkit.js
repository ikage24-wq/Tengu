// The ground kit (2026-12-09, the player: helpers, "map remakes take forever"). Reads a map's own data (terrain,
// water, platforms, ropes, portals, scenery) and says WHERE the ground needs a join or some variety, so a map's
// painter draws its own pieces there instead of the seams being found and patched by hand after. Mechanics only:
// what's drawn at each spot (a corner stone, a step, a pier head, a mat, a rut, a puddle) stays the map's own.
//
//   surfaces(map)   every stretch you can stand on: { x0, x1, y, kind, from } (kind: 'ground', a water's kind, a
//                   platform's art, or a span inside a platform given as [a, b] on it, like a room's `basin`)
//   joinsOf(map)    where the ground needs a join drawn:
//                     meet   two kinds side by side on one line (grass into sand, a floor into its pond's rim)
//                     bend   the ground line turning by more than 15 degrees: a ramp's brow (over 1) or toe (-1)
//                     step   the ground line jumping up or down at one x (a step, a bank): { top, bottom }
//                     end    a stretch's free end, nothing beside it (a ledge's tip, a pier head): { side }
//                     wall   a stretch's end set against the wall its platform's `wall` names (where it meets the rock)
//                     foot / top   a climb meeting a floor at its foot or top (a ladder's foot stone, its landing)
//   dressing(map, s, { seed, kinds, every, edge, clear }) spots along one surface for floor variety, each
//                   { x, y, kind, w }: spaced, varied, kept off its ends, the ways out, the climbs' feet and the
//                   map's own scenery (so a puddle never sits under a door or a mat under a ladder).
// Use: in a map's layout.js, L.JOINS = joinsOf(map) and L.DRESS = surfaces(map).filter((s) => FLOORS[s.kind])
// .flatMap((s) => dressing(map, s, { kinds: FLOORS[s.kind] })) once per version of the map's data (FLOORS: which
// kinds of variety each of its floors gets, none on its ponds); its painter draws its own piece at each.
import { rng } from './sproutvillage/ground.js';

const TOL = 6;

// ---------- where you can stand ----------
export function surfaces(map) {
  const out = [];
  // (the ground line: its flat runs; a slope counts as one run at its middle height)
  const T = map.terrain ?? [[0, map.groundY ?? 0], [map.width ?? 0, map.groundY ?? 0]];
  for (let i = 0; i < T.length - 1; i++) {
    const [ax, ay] = T[i];
    const [bx, by] = T[i + 1];
    if (bx - ax < 1) continue;
    out.push({ x0: ax, x1: bx, y: (ay + by) / 2, y0: ay, y1: by, slope: (by - ay) / (bx - ax), kind: 'ground', from: 'terrain' });
  }
  // (water lies over the ground it covers: the ground there is split round it)
  for (const w of map.water ?? []) {
    const kind = w.kind ?? 'water';
    for (let i = out.length - 1; i >= 0; i--) {
      const s = out[i];
      if (s.from !== 'terrain' || s.x1 <= w.x1 || s.x0 >= w.x2) continue;
      if (Math.abs(s.y - w.y) > 40) continue;
      const parts = [];
      const yAt = (x) => s.y0 + (x - s.x0) * s.slope;
      if (s.x0 < w.x1) parts.push({ ...s, x1: w.x1, y1: yAt(w.x1) });
      if (s.x1 > w.x2) parts.push({ ...s, x0: w.x2, y0: yAt(w.x2) });
      if (s.x0 >= w.x1 && s.x1 <= w.x2) parts.length = 0;
      out.splice(i, 1, ...parts);
    }
    out.push({ x0: w.x1, x1: w.x2, y: w.y, kind, from: 'water' });
  }
  // (platforms, and the spans inside them of another kind)
  for (const p of map.platforms ?? []) {
    if (p.walk === false) continue; // (only the painter's: the floor you walk already runs over it)
    const kind = p.art ?? p.kind ?? 'platform';
    const inner = Object.entries(p).filter(([k, v]) => Array.isArray(v) && v.length === 2 && v.every((n) => typeof n === 'number') && v[0] >= p.x && v[1] <= p.x + p.w && v[1] > v[0]);
    let cuts = [[p.x, p.x + p.w, kind]];
    for (const [k, [a, b]] of inner) {
      cuts = cuts.flatMap(([c0, c1, kk]) => (b <= c0 || a >= c1 ? [[c0, c1, kk]] : [[c0, a, kk], [Math.max(a, c0), Math.min(b, c1), k], [b, c1, kk]].filter(([u, v]) => v - u > 0.5)));
    }
    for (const [x0, x1, k] of cuts) out.push({ x0, x1, y: p.y, kind: k, from: kind, plat: p });
  }
  return out.sort((a, b) => a.y - b.y || a.x0 - b.x0);
}

// ---------- where the ground needs a join ----------
export function joinsOf(map, { tol = TOL } = {}) {
  const S = surfaces(map);
  const J = [];
  const touching = (s, x, side) => S.some((o) => o !== s && Math.abs(o.y - s.y) <= tol && (side < 0 ? Math.abs(o.x1 - x) <= tol : Math.abs(o.x0 - x) <= tol));
  // meet: one stretch's end touching the next of another kind on its line
  for (const a of S) {
    for (const b of S) {
      if (a === b || a.kind === b.kind || Math.abs(a.y - b.y) > tol) continue;
      if (Math.abs(a.x1 - b.x0) <= tol) J.push({ type: 'meet', x: (a.x1 + b.x0) / 2, y: (a.y + b.y) / 2, left: a.kind, right: b.kind });
    }
  }
  // step: the ground line straight up or down at an x
  const T = map.terrain ?? [];
  for (let i = 0; i < T.length - 1; i++) {
    const [ax, ay] = T[i];
    const [bx, by] = T[i + 1];
    if (Math.abs(bx - ax) < 1 && Math.abs(by - ay) > tol) J.push({ type: 'step', x: ax, y: Math.min(ay, by), top: Math.min(ay, by), bottom: Math.max(ay, by), down: by > ay ? 1 : -1 });
  }
  // bend: the ground line turning (the brow at a ramp's top, the toe at its foot): { over } 1 a brow, -1 a toe
  for (let i = 1; i < T.length - 1; i++) {
    const [ax, ay] = T[i - 1];
    const [bx, by] = T[i];
    const [cx, cy] = T[i + 1];
    if (bx - ax < 1 || cx - bx < 1) continue;
    const turn = Math.atan2(cy - by, cx - bx) - Math.atan2(by - ay, bx - ax);
    if (Math.abs(turn) > 0.26) J.push({ type: 'bend', x: bx, y: by, over: turn > 0 ? 1 : -1 });
  }
  // end: a platform stretch's free end; wall: its end set against the wall its `wall` names (a ledge on a face)
  for (const s of S) {
    if (s.from === 'terrain' || s.from === 'water') continue;
    const type = (side) => (s.plat?.wall === (side < 0 ? 'west' : 'east') ? 'wall' : 'end');
    if (s.x0 === s.plat?.x && !touching(s, s.x0, -1)) J.push({ type: type(-1), x: s.x0, y: s.y, side: -1, kind: s.kind });
    if (s.x1 === (s.plat?.x ?? 0) + (s.plat?.w ?? 0) && !touching(s, s.x1, 1)) J.push({ type: type(1), x: s.x1, y: s.y, side: 1, kind: s.kind });
  }
  // a climb's foot and top on the floors it joins
  for (const r of map.ropes ?? []) {
    const on = (y) => S.find((s) => r.x >= s.x0 - tol && r.x <= s.x1 + tol && Math.abs(s.y - y) <= 24);
    const f = on(r.bottom);
    const t = on(r.top);
    if (f) J.push({ type: 'foot', x: r.x, y: f.y, kind: f.kind });
    if (t) J.push({ type: 'top', x: r.x, y: t.y, kind: t.kind });
  }
  return J;
}

// ---------- floor variety ----------
// Spans on a surface to keep clear: the ways out, the climbs' feet and tops, the map's scenery standing there.
function clearOf(map, s, pad) {
  const C = [];
  const near = (y) => Math.abs(y - s.y) <= 30;
  for (const p of map.portals ?? []) if (near(p.y)) C.push([p.x - 40 - pad, p.x + 40 + pad]);
  for (const r of map.ropes ?? []) if (near(r.bottom) || near(r.top)) C.push([r.x - 24 - pad, r.x + 24 + pad]);
  for (const o of map.scenery ?? []) if (near(o.y ?? Infinity)) C.push([o.x - (o.w ?? 40) / 2 - pad, o.x + (o.w ?? 40) / 2 + pad]);
  return C;
}
// Spots along one surface: about one every `every` px (varied by half), each a kind picked by weight (kinds:
// [{ kind, w: width, weight }]), at least `edge` px in from its ends, never overlapping another or a clear span.
export function dressing(map, s, { seed = 1, kinds = [{ kind: 'patch', w: 30, weight: 1 }], every = 220, edge = 30, pad = 8, clear = [] } = {}) {
  // (water isn't dressed: pick which surfaces get which kinds by s.kind when calling)
  if (s.from === 'water') return [];
  // (nor a steep run: a mat or a puddle lies on level ground; on a gentle one, it follows the slope)
  const slope = s.slope ?? 0;
  if (Math.abs(slope) > 0.12) return [];
  // (a ledge whose top follows a line, `pts`: each stretch of it on its own, at its own height)
  const line = s.plat?.pts;
  const run = (x) => { const i = Math.max(1, line.findIndex((q) => q[0] >= x)); return [line[i - 1], line[i]]; };
  const flat = (a, b) => !line || line.every((q, i) => !i || q[0] <= a || line[i - 1][0] >= b || Math.abs((q[1] - line[i - 1][1]) / (q[0] - line[i - 1][0] || 1)) <= 0.12);
  const yAt = (x) => { if (!line) return (s.y0 ?? s.y) + (x - s.x0) * slope; const [a, b] = run(x); return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0] || 1); };
  const R = rng(Math.abs(Math.round(seed * 7919 + s.x0 * 31 + s.y * 17)) + 1);
  const C = [...clearOf(map, s, pad), ...clear];
  const total = kinds.reduce((t, k) => t + (k.weight ?? 1), 0);
  const out = [];
  let x = s.x0 + edge + R() * every * 0.5;
  while (x < s.x1 - edge) {
    let u = R() * total;
    const k = kinds.find((kk) => (u -= kk.weight ?? 1) < 0) ?? kinds[0];
    const half = k.w / 2;
    const a = x - half;
    const b = x + half;
    const free = flat(a, b) && a >= s.x0 + edge && b <= s.x1 - edge && !C.some(([c0, c1]) => b > c0 && a < c1) && !out.some((o) => b + pad > o.x - o.w / 2 && a - pad < o.x + o.w / 2);
    if (free) out.push({ x, y: yAt(x), kind: k.kind, w: k.w, on: s.kind });
    x += every * (0.5 + R());
  }
  return out;
}
