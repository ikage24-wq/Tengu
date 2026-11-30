// The map generators (docs/studio.md, "Generators"), built on the game's own tall-map builder (data/climb.js) and
// its map rules: floors 80 apart (a jump), ropes where a floor needs one (each upper floor gets one or two where it
// overlaps the floor below, so every zone hunts in a loop), monsters every ~300 px of floor clear of ropes and
// doors, nobody arriving next to a monster, gathering spots with room. Pure data.
//   layoutDraft(desc, seed)   a layout from a description: width, ground, zones from the bottom up, each with its
//                             rows and their style (long floors, split floors, stairs, islands, or mixed)
//   groundDraft(o, seed)      a ground line: hills and gentle cliffs, always walkable, flat where the doors stand
//   layoutScore(map)          the layout checks (core/layoutchecks.js) plus how it hunts: floor to hunt on, every
//                             height used, ropes enough but not a forest of them
import { rngOf, noise1 } from './gen.js';
import { groundLine, ropeFor } from '../../../src/data/climb.js';
import { layoutFindings, reachOf } from './layoutchecks.js';

const GAP = 80;
const M = 90;
export const STYLES = {
  long: 'Long floors',
  split: 'Split floors',
  stairs: 'Stairs',
  islands: 'Islands',
  mixed: 'Mixed',
};
// One row's ledges ([x1, x2] spans) in a style, jittered from the seed.
function rowSpans(style, W, r, k) {
  const span = (a, b) => [M + a * (W - 2 * M), M + b * (W - 2 * M)];
  const pick = (list) => list[Math.floor(r() * list.length)];
  let parts;
  if (style === 'long') parts = [pick([[0.12, 0.88], [0.18, 0.82], [0.06, 0.7], [0.3, 0.94]])];
  else if (style === 'split') parts = pick([[[0, 0.38], [0.62, 1]], [[0, 0.28], [0.36, 0.64], [0.72, 1]], [[0, 0.44], [0.56, 1]]]);
  else if (style === 'stairs') {
    const n = Math.max(3, Math.round(W / 520));
    const at = (k + (r() < 0.5 ? 0 : 1)) % 2;
    parts = Array.from({ length: n }, (_, i) => i).filter((i) => i % 2 === at).map((i) => [i / n, (i + 0.75) / n]);
  } else if (style === 'islands') {
    const n = Math.max(2, Math.round(W / r.range(300, 420)));
    parts = Array.from({ length: n }, (_, i) => {
      const c = (i + 0.5) / n + r.range(-0.06, 0.06);
      const w = r.range(0.07, 0.13);
      return [Math.max(0, c - w), Math.min(1, c + w)];
    });
  } else return rowSpans(pick(['long', 'split', 'islands']), W, r, k);
  return parts.map(([a, b]) => {
    const [x1, x2] = span(a, b);
    const j1 = r.range(-36, 36);
    const j2 = r.range(-36, 36);
    return [Math.round(Math.max(M * 0.5, x1 + j1)), Math.round(Math.min(W - M * 0.5, x2 + j2))];
  }).filter(([a, b]) => b - a >= 90);
}

// desc: { width, ground, zones: [{ name, color, rows, style, mobs }], lookout, terrain, portals, nodes, quiet }
export function layoutDraft(desc, seed = 1) {
  const r = rngOf(seed);
  const W = desc.width;
  const G = desc.ground;
  const terrain = desc.terrain ?? [[0, G], [W, G]];
  const groundAt = groundLine(terrain, G);
  const rows = [];
  let y = G;
  let k = 0;
  const zones = [];
  desc.zones.forEach((z, zi) => {
    const first = y - GAP;
    for (let i = 0; i < z.rows; i++) {
      y -= GAP;
      const spans = rowSpans(z.style, W, r, k++);
      rows.push({ y, zone: zi, ledges: spans.map(([a, b]) => ({ x: a, y, w: b - a })) });
    }
    zones.push({ name: z.name ?? `Zone ${zi + 1}`, color: z.color ?? ['#a8d078', '#e8c08a', '#ffd98a', '#9fd88a'][zi % 4], from: zi ? first + GAP / 2 : undefined, mobs: [] });
  });
  if (desc.lookout) {
    const lw = Math.round(r.range(300, 440));
    const lx = Math.round(r.range(M, W - M - lw));
    rows.push({ y: y - GAP, zone: desc.zones.length - 1, ledges: [{ x: lx, y: y - GAP, w: lw }], top: true });
    y -= GAP;
  }
  const platforms = rows.flatMap((row) => row.ledges);
  // (a door up off the ground keeps a landing to stand on)
  const landings = [];
  for (const d of (desc.portals ?? []).filter((q) => q.x != null && (q.y ?? G) < G - 40)) {
    if (platforms.some((q) => Math.abs(q.y - d.y) < 3 && d.x >= q.x && d.x <= q.x + q.w)) continue;
    const l = { x: Math.round(Math.max(20, Math.min(W - 180, d.x - 80))), y: d.y, w: 160 };
    platforms.push(l);
    landings.push(l);
  }
  // ropes: an upper ledge gets one where it overlaps the row below (two over a long overlap), else reaches two
  // rows down, else whatever is under it (the game's own rule, climb.js ropeFor)
  const ropes = [];
  const groundRow = { y: G, ledges: [{ x: 0, y: G, w: W }] };
  rows.forEach((row, i) => {
    const below = i ? rows[i - 1] : groundRow;
    for (const up of row.ledges) {
      const hits = [];
      for (const lo of below.ledges) {
        const a = Math.max(up.x, lo.x) + 30;
        const b = Math.min(up.x + up.w, lo.x + lo.w) - 30;
        if (b - a >= 0) hits.push([a, b]);
      }
      if (hits.length) {
        hits.forEach(([a, b], h) => {
          if (b - a > 420 && hits.length === 1) ropes.push({ x: Math.round(a + r.range(0, 30)), top: up.y, bottom: below === groundRow ? Math.round(groundAt(a)) : below.y }, { x: Math.round(b - r.range(0, 30)), top: up.y, bottom: below === groundRow ? Math.round(groundAt(b)) : below.y });
          else {
            const x = Math.round(h % 2 ? b : a + r.range(0, Math.max(0, b - a)));
            ropes.push({ x, top: up.y, bottom: below === groundRow ? Math.round(groundAt(x)) : below.y });
          }
        });
        continue;
      }
      const rp = ropeFor(up, platforms, groundAt);
      if (rp) ropes.push(rp);
    }
  });
  for (const l of landings) {
    const rp = ropeFor(l, platforms, groundAt);
    if (rp) ropes.push(rp);
  }
  // monsters along the floors (each zone its own), clear of ropes and of where you come in
  const doors = (desc.portals ?? []).filter((p) => p.x != null);
  const clear = (x, yy) => !ropes.some((rp) => Math.abs(rp.x - x) < 50 && (rp.top === yy || Math.abs(rp.bottom - yy) < 3)) && !doors.some((d) => Math.abs(d.x - x) < 300 && Math.abs((d.y ?? G) - yy) < 60) && !(desc.quiet ?? []).some(([qx, qy, qr]) => Math.abs(qx - x) < qr && Math.abs(qy - yy) < 10);
  const spawns = [];
  desc.zones.forEach((z, zi) => {
    if (!z.mobs?.length) return;
    let n = 0;
    const floors = [...(zi ? [] : [groundRow]), ...rows.filter((row) => row.zone === zi && !row.top)];
    for (const row of floors) {
      for (const l of row.ledges) {
        for (let x = l.x + 120 + r.range(-20, 20); x <= l.x + l.w - 120; x += r.range(270, 330)) {
          const yy = row === groundRow ? Math.round(groundAt(x)) : row.y;
          if (!clear(x, yy)) continue;
          spawns.push({ mob: z.mobs[n++ % z.mobs.length], x: Math.round(x), y: yy });
        }
      }
    }
  });
  // gathering spots: the kinds the map had, each on a free stretch of floor
  const nodes = [];
  const spots = [];
  for (const row of [groundRow, ...rows.filter((x) => !x.top)]) for (const l of row.ledges) for (let x = l.x + 60; x <= l.x + l.w - 60; x += 70) spots.push([x, row === groundRow ? Math.round(groundAt(x)) : row.y]);
  const free = spots.filter(([x, yy]) => clear(x, yy) && !spawns.some((s) => Math.abs(s.y - yy) < 3 && Math.abs(s.x - x) < 120));
  (desc.nodes ?? []).forEach((n0, i) => {
    const at = free.filter(([x, yy]) => !nodes.some((q) => Math.abs(q.y - yy) < 3 && Math.abs(q.x - x) < 110))[Math.floor(((i + 0.5) / (desc.nodes.length || 1)) * free.length * 0.9)];
    if (at) nodes.push({ ...n0, x: Math.round(at[0]), y: at[1] });
  });
  const height = Math.max(G + 40, desc.height ?? 0);
  return { width: W, height, groundY: G, terrain, platforms, ropes, spawns, nodes, zones, portals: (desc.portals ?? []).map((p) => (p.x != null && Math.abs((p.y ?? G) - G) < 80 ? { ...p, y: Math.round(groundAt(p.x)) } : { ...p })) };
}

// A ground line: rolling hills (`hills` 0..1, `rough` 0..1 for how close together) and `cliffs` gentle steps (a
// jump high, never a wall you can't get up), kept flat for a door's width round each door (`flat`: [x]).
// (`ledges`: the map's platforms: the ground keeps a body's height under each, never rising into one)
export function groundDraft({ width, ground, hills = 0.5, rough = 0.4, cliffs = 1, flat = [], ledges = [] }, seed = 1) {
  const r = rngOf(seed);
  const f = noise1(r.int(1, 9999), 180 + (1 - rough) * 420);
  const f2 = noise1(r.int(1, 9999), 60 + (1 - rough) * 100);
  const amp = hills * 70;
  const step = 40;
  const cut = [];
  for (let i = 0; i < cliffs; i++) cut.push({ x: Math.round(r.range(width * 0.15, width * 0.85) / step) * step, h: Math.round(r.range(28, 56)) * (r() < 0.5 ? -1 : 1) });
  const pts = [];
  let lift = 0;
  const calm = (x) => flat.reduce((m, d) => Math.min(m, Math.max(0, (Math.abs(d - x) - 90) / 110)), 1);
  for (let x = 0; x <= width; x += step) {
    const c = cut.find((q) => q.x === x && x > 0 && x < width);
    const yNow = (xx) => Math.round(ground - (f(xx) * amp + f2(xx) * amp * 0.25) * calm(xx) - lift);
    if (c && calm(x) > 0.5) {
      pts.push([x, yNow(x)]);
      lift += c.h;
      pts.push([x, yNow(x)]);
    } else pts.push([x, yNow(x)]);
  }
  // (the ends meet the map's sides, and nothing wanders more than the map has room for)
  const top = Math.min(...pts.map((p) => p[1]));
  const shift = top < ground - 160 ? ground - 160 - top : 0;
  const under = (x) => Math.max(-Infinity, ...ledges.filter((q) => !q.drift && x >= q.x - 30 && x <= q.x + q.w + 30).map((q) => q.y + 64));
  return pts.map(([x, y]) => [x, Math.max(under(x), Math.min(ground + 60, y + shift))]);
}

// How good a layout is (higher is better): the layout checks' findings count against it; floor to hunt on and
// every height used count for it; ropes about one or two a ledge.
export function layoutScore(map) {
  let s = 100;
  const findings = layoutFindings(map);
  for (const f of findings) s -= f.sev === 'bad' ? 12 : f.sev === 'warn' ? 4 : 0;
  const plats = map.platforms ?? [];
  const floorLen = plats.reduce((a, p) => a + p.w, 0) + (map.width ?? 0);
  s += Math.min(15, (floorLen / Math.max(1, map.width ?? 1)) * 2);
  const ropes = (map.ropes ?? []).length;
  const per = ropes / Math.max(1, plats.length);
  s -= Math.abs(per - 1.4) * 6;
  try {
    const { reach, nav } = reachOf(map);
    s += 10 * (reach.size / Math.max(1, nav.surfaces.length));
  } catch {
    s -= 20;
  }
  return { score: Math.round(s * 10) / 10, bad: findings.filter((f) => f.sev === 'bad').length, warn: findings.filter((f) => f.sev === 'warn').length };
}
