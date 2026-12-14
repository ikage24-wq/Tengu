// The Crystal Cave's pieces (index.js places them where layout.js says), every one drawn new for the cave (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). Lights, Please (2026-12-07): a
// tall crystal cavern down which Prismaris bounces the one sunbeam that falls through the crack in its roof. The
// pieces: the roof (its rock, its stalactites, the crack open to the sky), the walls, the rock ledges grown out of
// them, the clear crystal bridges across the middle (and the crystal column holding up a bridge's free end), the cave's
// floor and the turtles' lake, the prism wedged in the crack, the three mirrors (their stands, and their glass, which
// tilts to bounce the beam on), Prismaris's signs, the Prism Scorpions' sun loungers, the crystal ladders, the glowing
// crystal clusters, the jetty and the crystal floe, and the doors (the Tea tunnel, the rope ladder up through the crack,
// the warm tunnel to Serpent Springs, the old Crystal Throne, Prismaris's Dark Throne). Each is painted once
// (bossart/kit.js pieces) at the softer standard: thin soft outlines in each thing's own tone (never near-black), small
// detail without outlines, every end a blunt round nose. Local y 0 is the floor line; whatever stands on a floor runs on
// below it so the painter can plant it. The light: cool crystal light from below and round the clusters, warm daylight
// round the crack and wherever the beam goes.
import { TAU, poly, ell, lin, rad, rgba, mixHex, piece, cr } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { BRIDGE, MIRROR, PRISM, SLOT, groundY, ledgeDeep } from './layout.js';

// the cave's own colours, light to deep: its violet slate rock, clear crystal (cyan), amethyst, Prismaris's gilt, the
// sunbeam, the lake, rope, the jetty's planks
export const ROCK = ['#ece6fa', '#c4b8e4', '#9688c4', '#6e629e', '#4e4678', '#38325c'];
export const CRYS = ['#ffffff', '#e2f8ff', '#a6e4f6', '#72c0e6', '#5490c8'];
export const AMETH = ['#f8eeff', '#e0c8ff', '#bc9af0', '#8e6cd2', '#6a4ca8'];
export const GOLD = ['#fff8dc', '#f6dc90', '#dcae58', '#ae7c3c', '#7c5634'];
export const SUN = ['#fffef4', '#fff4c8', '#ffdc90', '#f4b864'];
export const LAKE = ['#e2fbff', '#9ae0f0', '#56a8d0', '#327aa8', '#22527e'];
export const ROPE = ['#fbeed0', '#e2c894', '#b69462', '#86684a'];
export const PLANK = ['#f6e2c8', '#dcb88c', '#ae8862', '#7e604c'];
const F = () => (lettersReady() ? 'f' : 'n');
const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
// a short stable hash of a long key (the layout's)
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const H = (L) => (L.HASH ??= hashOf(L.key));

// A crystal from (x, y) up `h`, `w` wide at its foot, leaning `lean` (its tip's x per its height): six-sided, its tip a
// blunt round nose; its lit face, its shade face, a bright edge down the lit side. `C` its colours [white, light, body,
// deep, edge]. (`down`: hanging, its tip pointing down.)
export function shard(P, x, y, h, w, lean, C, o = {}) {
  const s = o.down ? -1 : 1;
  const tx = x + lean * h;
  const sx = x + lean * h * 0.72;
  const pts = [[x - w / 2, y + 3 * s], [sx - w * 0.44, y - h * 0.74 * s], [tx - w * 0.22, y - h * 0.96 * s], [tx + w * 0.22, y - h * 0.96 * s], [sx + w * 0.44, y - h * 0.74 * s], [x + w / 2, y + 3 * s]];
  const body = soft(pts, Math.max(2.4, w * 0.24));
  const extra = o.clip ? { clip: o.clip, lineClip: o.clip } : {};
  P.add(body, lin(x - w / 2, 0, x + w / 2, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), o.line ?? true, { lw: o.lw ?? 0.9, lc: C[4], ...extra, ...(o.alpha != null ? { alpha: o.alpha } : {}) });
  const clip = o.clip ? [body, o.clip] : body;
  // the lit face down its west half, the bright edge along it, a soft inner glow
  P.detail(poly([[x - w / 2, y + 3 * s], [sx - w * 0.44, y - h * 0.74 * s], [tx - w * 0.22, y - h * 0.96 * s], [tx, y - h * 0.97 * s], [sx - w * 0.02, y - h * 0.72 * s], [x - w * 0.06, y + 3 * s]]), rgba(C[0], 0.42), { clip });
  P.band(clip, [[x - w * 0.3, y - h * 0.08 * s], [sx - w * 0.3, y - h * 0.68 * s]], Math.max(0.8, w * 0.09), rgba('#ffffff', 0.75), { blur: 0.3 });
  P.glow(clip, sx, y - h * 0.55 * s, w * 0.6, C[0], 0.35);
}
const CRYSTONE = { cyan: CRYS, lilac: AMETH };
const toneOf = (c) => (c && parseInt(c.slice(1, 3), 16) > parseInt(c.slice(3, 5), 16) ? 'lilac' : 'cyan');

// A ledge's crystal seam running out of its wall (local to its west end and floor line); its gems sit on every other
// point (the life glints them).
export function ledgeVeinOf(f) {
  const len = f.x1 - f.x0;
  const pts = [];
  const y = Math.min(30, ledgeDeep(f, f.x0 + len / 2) * 0.5);
  for (let k = 0; k < 9; k++) {
    const x = f.wall < 0 ? 10 + k * Math.min(40, len / 12) : len - 10 - k * Math.min(40, len / 12);
    pts.push([x, y + 8 + Math.sin(k * 0.8 + f.y) * 5 + k * 1.4]);
  }
  return pts;
}
// A seam of crystal showing through the rock along `pts`: a soft glow along it, little rounded crystal faces set in it
// here and there, each with its lit half and a glint.
function vein(P, pts, C, clip, r) {
  P.band(clip, pts, 9, rgba(C[2], 0.16), { blur: 3.5 });
  for (let i = 0; i < pts.length; i += 2) {
    const [x, y] = pts[i];
    const sz = 2.6 + r() * 2.4;
    const gem = soft([[x, y - sz * 1.3], [x + sz, y], [x, y + sz], [x - sz, y]], sz * 0.45);
    P.detail(gem, lin(x - sz, 0, x + sz, 0, [[0, C[1]], [1, C[3]]]), { clip });
    P.detail(soft([[x, y - sz * 1.3], [x, y + sz], [x - sz, y]], sz * 0.4), rgba(C[0], 0.6), { clip: [gem, clip] });
    P.glow(clip, x, y, sz * 2.6, C[1], 0.3);
  }
}

// ---------- the roof ----------
// The roof's underside at x (a gentle wave), and the stalactites hanging off it: { x, w, l } each, the roof's own,
// worked out from the map's width alone so the life (the drips) knows their tips.
export const roofAt = (L, x) => L.ROOF + 10 * Math.sin(x * 0.011 + 1.3) + 6 * Math.sin(x * 0.031);
export function stalactitesOf(L) {
  if (L.STALS) return L.STALS;
  const r = rng(77);
  const out = [];
  const crack = L.CRACK;
  for (let x = 40 + r() * 60; x < L.WIDTH - 30; x += 110 + r() * 150) {
    if (crack && x > crack.x0 - 40 && x < crack.x1 + 40) continue;
    out.push({ x, w: 26 + r() * 30, l: 22 + r() * 58 });
  }
  return (L.STALS = out);
}
// a hanging profile: deepest in its middle, a rounded nose (never a point)
const hang = (dx, w, l) => {
  const u = Math.abs(dx) / (w / 2);
  return u >= 1 ? 0 : l * Math.pow(1 - u * u, 0.62);
};
// The roof's underside at x with its stalactites (where the rock really ends; the beam's checks read it).
export function undersideAt(L, x) {
  let y = roofAt(L, x);
  for (const s of stalactitesOf(L)) y += hang(x - s.x, s.w, s.l);
  return y;
}
// The crack in the roof: its west and east sides, from the roof's underside up off the map. Its opening as one closed
// shape (absolute).
export function crackOf(L) {
  const sides = crackSides(L);
  if (!sides) return null;
  return L.CRACKS ?? (L.CRACKS = { ...sides, shape: poly([...sides.west, ...[...sides.east].reverse()]) });
}
// (each side from the roof's underside up, smoothed into a dense line both the rock and the sky in it share)
function crackSides(L) {
  const c = L.CRACK;
  if (!c) return null;
  if (L.CRACKSIDES) return L.CRACKSIDES;
  const top = -60;
  const west = cr([[c.x0, roofAt(L, c.x0)], [c.x0 + 22, roofAt(L, c.x0) - 40], [c.x0 + 36, 96], [c.x0 + 28, 44], [c.x0 + 44, top]], false, 6);
  const east = cr([[c.x1, roofAt(L, c.x1)], [c.x1 - 18, roofAt(L, c.x1) - 46], [c.x1 - 44, 70], [c.x1 - 36, 20], [c.x1 - 52, top]], false, 6);
  return (L.CRACKSIDES = { west, east });
}
// The prism's bracket: the height of its arm (absolute) and how far it reaches from the crack's west rock to the prism.
export function prismArm(L) {
  const crack = crackSides(L);
  if (!crack || !L.PRISM) return null;
  const y = Math.round(L.PRISM.y - PRISM.r * 0.55 - 20);
  const at = crack.west.reduce((p, q) => (Math.abs(q[1] - y) < Math.abs(p[1] - y) ? q : p));
  return { y, reach: Math.round(L.PRISM.x - at[0]) };
}
// The roof over [x0, x1] (absolute): its rock band down to its underside, stalactites in it, the crack cut out of it
// (the sky in the crack is painted each frame under it), cool light from below along its underside, warm daylight on
// the rock round the crack, crystal veins, little hanging crystals, the Sky Garden's vines dangling through the crack.
export function roofPiece(L, x0, x1) {
  const key = `cc:roof:${H(L)}:${x0}:${x1}`;
  return piece(key, [x0 - 8, -60, x1 + 8, L.ROOF + 110], (P) => {
    const stals = stalactitesOf(L);
    const crack = crackOf(L);
    const C0 = L.CRACK;
    const line = [];
    for (let x = -8; x <= L.WIDTH + 8; x += 3) if (!(C0 && x > C0.x0 && x < C0.x1)) line.push([x, undersideAt(L, x)]);
    // the rock either side of the crack (or all one band with none)
    const band = new Path2D();
    const parts = [];
    if (crack) {
      const wl = line.filter(([x]) => x <= C0.x0);
      const el = line.filter(([x]) => x >= C0.x1);
      const wTop = crack.west[crack.west.length - 1][0];
      const eTop = crack.east[crack.east.length - 1][0];
      parts.push([[-8, -70], [wTop, -70], ...[...crack.west].reverse(), ...[...wl].reverse()], wl);
      parts.push([...crack.east, [eTop, -70], [L.WIDTH + 8, -70], ...[...el].reverse()], el);
      band.addPath(poly(parts[0]));
      band.addPath(poly(parts[2]));
    } else band.addPath(poly([[-8, -70], [L.WIDTH + 8, -70], ...[...line].reverse()]));
    const unders = crack ? [parts[1], parts[3]] : [line];
    P.add(band, lin(0, -60, 0, L.ROOF + 60, [[0, ROCK[5]], [0.55, ROCK[4]], [1, ROCK[3]]]), false);
    const clip = band;
    const hasCrack = crack && C0.x1 > x0 - 200 && C0.x0 < x1 + 200;
    const r = rng(x0 + 3);
    // soft strata along the roof
    for (const d of [-26, -60, -96, -128]) {
      const s = [];
      for (let x = x0 - 20; x <= x1 + 20; x += 20) s.push([x, roofAt(L, x) + d + Math.sin(x * 0.017 + d) * 5]);
      P.band(clip, s, 7, rgba(d % 64 ? ROCK[3] : ROCK[5], 0.3), { blur: 3 });
    }
    // cool crystal light from below along its underside and down every stalactite
    const near = (u) => u.filter(([x]) => x > x0 - 30 && x < x1 + 30);
    for (const u of unders) {
      const n = near(u);
      if (n.length < 2) continue;
      P.band(clip, n.map(([x, y]) => [x, y - 3]), 7, rgba(CRYS[3], 0.4), { blur: 2.5 });
      P.band(clip, n.map(([x, y]) => [x, y - 1.2]), 2, rgba(CRYS[1], 0.55), { blur: 0.6 });
    }
    // crystal veins through it
    for (let x = x0 + r() * 200; x < x1; x += 260 + r() * 200) {
      if (hasCrack && x > L.CRACK.x0 - 60 && x < L.CRACK.x1 + 60) continue;
      const y = roofAt(L, x) - 30 - r() * 60;
      const pts = [];
      for (let k = 0; k < 7; k++) pts.push([x + k * 14, y + Math.sin(k * 0.9 + x) * 6 - k * 2]);
      vein(P, pts, r() < 0.5 ? CRYS : AMETH, clip, r);
    }
    // small crystals hanging from the underside between the stalactites (blunt, pointing down)
    for (let x = x0 + 30 + r() * 80; x < x1 - 20; x += 150 + r() * 160) {
      if (hasCrack && x > L.CRACK.x0 - 50 && x < L.CRACK.x1 + 50) continue;
      if (stals.some((s) => Math.abs(s.x - x) < s.w * 0.7)) continue;
      const y = roofAt(L, x) - 2;
      const C = r() < 0.5 ? CRYS : AMETH;
      shard(P, x - 5, y, 12 + r() * 10, 7, (r() - 0.5) * 0.2, C, { down: true, lw: 0.7 });
      shard(P, x + 5, y, 8 + r() * 8, 6, 0.1, C, { down: true, lw: 0.7 });
    }
    if (hasCrack) {
      const C = L.CRACK;
      // warm daylight on the rock round the crack
      P.glow(clip, (C.x0 + C.x1) / 2, roofAt(L, (C.x0 + C.x1) / 2) - 40, (C.x1 - C.x0) * 0.75, SUN[2], 0.32, { blur: 4 });
      P.band(clip, crack.west, 6, rgba(SUN[1], 0.7), { blur: 1.2 });
      P.band(clip, crack.east, 6, rgba(SUN[1], 0.6), { blur: 1.2 });
      P.stroke(crack.west, ROCK[5], 1.4);
      P.stroke(crack.east, ROCK[5], 1.4);
      // the Sky Garden's vines dangling through the crack, little pink flowers on them
      for (const [vx, len, side] of [[C.x0 + 175, 90, -1], [C.x1 - 40, 120, 1], [C.x1 - 70, 64, 1]]) {
        const top = roofAt(L, vx) - 50;
        const pts = [];
        for (let k = 0; k <= 8; k++) pts.push([vx + Math.sin(k * 0.8) * 4 * side, top + (k / 8) * len]);
        P.stroke(pts, '#5e9a5a', 2.2);
        P.stroke(pts.map(([x, y]) => [x - 0.6, y]), rgba('#a8dc8a', 0.8), 0.8);
        for (let k = 2; k <= 8; k += 2) {
          const [lx, ly] = pts[k];
          P.detail(curve([[lx, ly], [lx + 5 * side, ly - 3], [lx + 9 * side, ly + 1], [lx + 4 * side, ly + 3]]), '#7cbc6a');
        }
        const [fx, fy] = pts[8];
        for (let q = 0; q < 5; q++) {
          const a = (q / 5) * TAU;
          P.detail(ell(fx + Math.cos(a) * 2.6, fy + 2 + Math.sin(a) * 2.6, 2.2, 2.2), '#ffb6d0');
        }
        P.detail(ell(fx, fy + 2, 1.5, 1.5), '#fff0a0');
      }
    }
    // its underside's soft outline
    for (const u of unders) {
      const n = near(u);
      if (n.length > 1) P.stroke(n, ROCK[5], 1.4);
    }
  }, { out: ROCK[5], lw: 1.2 });
}

// ---------- the walls ----------
// The cave's walls at the map's west and east edges: their face's edge at y, wavering a little.
export const TILE = 520;
export const wallAt = (L, side, y) => {
  const d = 22 + 8 * Math.sin(y * 0.012 + (side < 0 ? 0.7 : 2.1)) + 5 * Math.sin(y * 0.037 + side);
  return side < 0 ? d : L.WIDTH - d;
};
// One stretch of a wall (rows ty*TILE..): rock, its edge outlined, soft strata, a glint of crystal now and then.
export function wallPiece(L, side, ty) {
  const y0 = ty * TILE;
  const y1 = y0 + TILE;
  const xa = side < 0 ? -90 : L.WIDTH - 60;
  const xb = side < 0 ? 60 : L.WIDTH + 90;
  return piece(`cc:wall:${H(L)}:${side}:${ty}`, [xa, y0 - 4, xb, y1 + 4], (P) => {
    const edge = [];
    for (let y = y0 - 6; y <= y1 + 6; y += 6) edge.push([wallAt(L, side, y), y]);
    const out = side < 0 ? -100 : L.WIDTH + 100;
    const shape = poly([[out, y0 - 6], ...edge, [out, y1 + 6]]);
    P.add(shape, lin(side < 0 ? -40 : L.WIDTH + 40, 0, side < 0 ? 40 : L.WIDTH - 40, 0, [[0, ROCK[5]], [1, ROCK[4]]]), false);
    P.band(shape, edge.map(([x, y]) => [x - side * 4, y]), 6, rgba(ROCK[3], 0.55), { blur: 2 });
    P.band(shape, edge.map(([x, y]) => [x - side * 1.4, y]), 1.6, rgba(CRYS[2], 0.45), { blur: 0.5 });
    const r = rng(ty * 31 + (side < 0 ? 1 : 2));
    for (let y = y0 + r() * 80; y < y1; y += 120 + r() * 120) {
      const x = wallAt(L, side, y) - side * (8 + r() * 8);
      shard(P, x, y, 9 + r() * 8, 6, -side * 0.5, r() < 0.5 ? CRYS : AMETH, { lw: 0.6, clip: shape });
    }
    P.stroke(edge, ROCK[5], 1.3);
  }, { out: ROCK[5], lw: 1.2 });
}

// ---------- the rock ledges ----------
// A long ledge or bridge is painted in strips this long (index.js), the first starting this far into its wall; nothing
// small may straddle where two strips meet.
export const STRIP = 660;
export const STRIP_FROM = -110;
const offSeam = (x, half) => {
  const k = (((x - STRIP_FROM) % STRIP) + STRIP) % STRIP;
  return k > half + 40 && k < STRIP - half - 40;
};
// Its stalactites (local x from its x0, under its floor line): { x, w, l }.
export function ledgeStalsOf(f) {
  const len = f.x1 - f.x0;
  const r = rng(Math.round(f.x0 * 7 + f.y));
  const out = [];
  for (let x = 40 + r() * 60; x < len - 30; x += 120 + r() * 130) {
    const w = 24 + r() * 20;
    const l = Math.min(12 + r() * 26, w * 0.6);
    if (!(f.clear ?? []).some((c) => Math.abs(c - x) < w / 2 + 18) && offSeam(x, w / 2)) out.push({ x, w, l });
  }
  return out;
}
// The ledge's underside line (local), its stalactites in it.
export function ledgeUnder(f, step = 4) {
  const len = f.x1 - f.x0;
  const stals = ledgeStalsOf(f);
  const pts = [];
  // (from its tip to its wall, then on into the wall off the map)
  const a = f.wall < 0 ? len : 0;
  const b = f.wall < 0 ? -110 : len + 110;
  const dir = Math.sign(b - a);
  for (let x = a; dir > 0 ? x <= b : x >= b; x += dir * step) {
    const xx = Math.max(0, Math.min(len, x));
    let y = ledgeDeep(f, f.x0 + xx) + 3 * Math.sin(x * 0.05 + f.y);
    for (const s of stals) y += hang(x - s.x, s.w, s.l);
    pts.push([x, y]);
  }
  return pts;
}
// A rock ledge (local x from its x0, y 0 its floor), the stretch [a, b] of it: its rock grown out of its wall, a blunt
// rounded tip, its lit lip, strata following its underside, stalactites, a crystal vein, crystals at its tip.
export function ledgePiece(f, a, b) {
  const len = f.x1 - f.x0;
  const deepest = ledgeDeep(f, f.wall < 0 ? f.x0 : f.x1) + 60;
  const key = `cc:ledge:${f.x0}:${f.y}:${len}:${f.wall}:${a}:${b}:${f.join ? 'j' : ''}:${(f.clear ?? []).map(Math.round).join(',')}:${f.held ?? ''}`;
  return piece(key, [a - 8, -20, b + 8, deepest + 10], (P) => {
    const tip = f.wall < 0 ? len : 0;
    const s = f.wall < 0 ? 1 : -1;
    const R = 16;
    const under = ledgeUnder(f).filter(([x]) => (s > 0 ? x <= tip - R : x >= tip + R));
    const wallEnd = f.wall < 0 ? -110 : len + 110;
    // (the top runs exactly along the floor line from the wall to the tip, its two corners rounded, then back along
    // the underside)
    const D = under[0][1];
    // (joined to a bridge at its own height, its top corner is square, flush with the bridge's top)
    const Rt = f.join ? 2 : R;
    const arc = (rr, cy, a0, a1) => Array.from({ length: 7 }, (_, k) => {
      const a = a0 + ((a1 - a0) * k) / 6;
      return [tip - s * rr + rr * Math.cos(a), cy + rr * Math.sin(a)];
    });
    const pts = [[wallEnd, 0], ...arc(Rt, Rt, -Math.PI / 2, s > 0 ? 0 : -Math.PI), ...arc(R, D - R, s > 0 ? 0 : Math.PI, Math.PI / 2), ...under, [wallEnd, under[under.length - 1][1]]];
    const shape = poly(pts);
    P.add(shape, lin(0, 0, 0, deepest, [[0, ROCK[2]], [0.35, ROCK[3]], [1, ROCK[5]]]), true, { lw: 1.3, lc: ROCK[5] });
    const r = rng(Math.round(f.x0 * 3 + f.y));
    // the lip along the floor: lit from above, a fine bright rim
    P.band(shape, [[wallEnd, 4], [tip - s * 8, 4]], 8, rgba(ROCK[1], 0.75), { blur: 1.2 });
    P.band(shape, [[wallEnd, 1.4], [tip - s * 10, 1.4]], 2, rgba(ROCK[0], 0.9));
    // strata following its underside
    for (const k of [0.3, 0.55, 0.8]) {
      const st = under.filter((_, i) => i % 4 === 0).map(([x, y]) => [x, Math.max(14, y * k) + Math.sin(x * 0.03 + k * 9) * 2]);
      P.band(shape, st, 5, rgba(k < 0.5 ? ROCK[1] : ROCK[4], 0.28), { blur: 2 });
    }
    // cool light from below along its underside
    P.band(shape, under.map(([x, y]) => [x, y - 3]), 6, rgba(CRYS[3], 0.38), { blur: 2 });
    P.band(shape, under.map(([x, y]) => [x, y - 1]), 1.6, rgba(CRYS[1], 0.5), { blur: 0.5 });
    // pebbles and little dents on its face
    for (let x = 20 + r() * 40; x < len - 20; x += 40 + r() * 60) {
      const y = 12 + r() * (ledgeDeep(f, f.x0 + x) - 26);
      P.detail(ell(x, y, 4 + r() * 4, 2.6 + r() * 2), rgba(ROCK[4], 0.35), { clip: shape, blur: 0.6 });
      P.detail(ell(x - 1, y - 1.2, 3 + r() * 2, 1.2), rgba(ROCK[1], 0.4), { clip: shape });
    }
    // a crystal vein running out of the wall
    vein(P, ledgeVeinOf(f), f.y % 3 ? CRYS : AMETH, shape, r);
    // crystals hanging under its tip, pointing down (blunt); not where a bridge's crystals grow up into the tip
    // (`f.held`, the end a bridge is held by: index.js)
    const held = (f.held === 'e' && tip === len) || (f.held === 'w' && tip === 0);
    const C = (f.y / 20) % 2 ? AMETH : CRYS;
    const uy = (x) => under.reduce((m, [ux, y]) => (Math.abs(ux - x) < Math.abs(m[0] - x) ? [ux, y] : m), under[0])[1];
    if (!held) {
      shard(P, tip - s * 26, uy(tip - s * 26) - 7, 21, 10, s * 0.08, C, { down: true, lw: 0.8 });
      shard(P, tip - s * 48, uy(tip - s * 48) - 7, 14, 8, -s * 0.06, C, { down: true, lw: 0.8 });
    }
  }, { out: ROCK[5], lw: 1.3 });
}

// ---------- the crystal bridges ----------
// A bridge's ends: 'ledge' (it runs into a rock ledge's tip at its own height), 'under' (it grows out of the rock under
// a higher ledge's tip) or 'free' (a crystal column holds it up from the floor below).
export const BRIDGE_DROP = 54;
export function bridgeUnder(f) {
  const len = f.x1 - f.x0;
  const r = rng(Math.round(f.x0 * 5 + f.y));
  const drops = [];
  for (let x = 30 + r() * 30; x < len - 24; x += 44 + r() * 40) drops.push({ x, w: 12 + r() * 10, l: 6 + r() * 10 });
  const pts = [];
  for (let x = -44; x <= len + 44; x += 4) {
    const u = Math.max(0, Math.min(1, x / len));
    let y = BRIDGE.deep - 6 + 8 * (1 - Math.sin(Math.PI * u));
    for (const d of drops) y += hang(x - d.x, d.w, d.l);
    pts.push([x, y]);
  }
  return pts;
}
// A crystal bridge (local x from its x0, y 0 its floor), the stretch [a, b]: a clear crystal slab, its top bevel
// bright, long light planes through it, rounded crystal drops along its underside; at an end under a higher ledge,
// crystals growing up into the rock; a free end rounded.
export function bridgePiece(f, ends, a, b) {
  const len = f.x1 - f.x0;
  const key = `cc:bridge:${f.x0}:${f.y}:${len}:${ends.w}:${ends.e}:${ends.up ?? 0}:${a}:${b}`;
  return piece(key, [a - 8, -Math.max(30, (ends.up ?? 0) + 30), b + 8, BRIDGE.deep + 34], (P) => {
    const under = bridgeUnder(f);
    // (into a ledge at its own height, or on under a higher ledge's tip so its crystals grow up into the rock there)
    const x0 = ends.w === 'ledge' ? -24 : ends.w === 'under' ? -44 : 0;
    const x1 = ends.e === 'ledge' ? len + 24 : ends.e === 'under' ? len + 44 : len;
    const bottom = under.filter(([x]) => x >= x0 && x <= x1);
    const pts = [[x0, 0], [x1, 0], ...[...bottom].reverse()];
    const slab = ends.w === 'ledge' && ends.e === 'ledge' ? poly(pts) : soft(pts, 10);
    P.add(slab, lin(0, 0, 0, BRIDGE.deep + 10, [[0, CRYS[1]], [0.5, mixHex(CRYS[2], ROCK[2], 0.18)], [1, CRYS[3]]]), true, { lw: 1.1, lc: CRYS[4] });
    const r = rng(Math.round(f.x0 * 9 + f.y));
    // long light planes slanting through it
    for (let x = x0 + r() * 40; x < x1; x += 50 + r() * 60) {
      const w = 10 + r() * 16;
      P.detail(poly([[x, 0], [x + w, 0], [x + w - 14, BRIDGE.deep + 20], [x - 14, BRIDGE.deep + 20]]), rgba('#ffffff', 0.14 + r() * 0.12), { clip: slab });
    }
    // facet lines
    for (let x = x0 + 20 + r() * 40; x < x1 - 10; x += 70 + r() * 70) P.stroke([[x, 3], [x - 8, BRIDGE.deep - 4]], rgba(CRYS[4], 0.35), 0.8, { clip: slab });
    // the top bevel: bright, a softer band under it
    P.band(slab, [[x0, 1.6], [x1, 1.6]], 2.4, rgba('#ffffff', 0.92));
    P.band(slab, [[x0, 6], [x1, 6]], 4, rgba(CRYS[1], 0.55), { blur: 1 });
    // its underside glowing a little
    P.band(slab, bottom.map(([x, y]) => [x, y - 2.5]), 4, rgba(CRYS[0], 0.45), { blur: 1.2 });
    // a few sparkles caught inside
    for (let k = 0; k < len / 120; k++) P.detail(ell(x0 + 20 + r() * (x1 - x0 - 40), 6 + r() * 10, 1.3, 1.3), rgba('#ffffff', 0.9), { clip: slab });
    // crystals growing up from an end into the rock above it
    if (ends.w === 'under' || ends.e === 'under') {
      const atW = ends.w === 'under';
      const ex = atW ? -24 : len + 24;
      const up = ends.up ?? 60;
      const s = atW ? 1 : -1;
      shard(P, ex + s * 10, 4, up + 18, 22, -s * 0.06, CRYS, { lw: 0.9 });
      shard(P, ex + s * 30, 4, up * 0.7, 16, s * 0.04, CRYS, { lw: 0.9 });
      shard(P, ex - s * 4, 6, up * 0.55, 14, -s * 0.12, AMETH, { lw: 0.9 });
    }
  }, { out: CRYS[4], lw: 1.1 });
}
// The crystal column holding up a bridge's free end (its foot at 0,0 on the floor below, planted; `h` up to the
// bridge's underside): a thick six-sided crystal pillar, small crystals round its foot.
export function columnPiece(h) {
  return piece(`cc:column:${h}`, [-36, -h - 14, 36, 8], (P) => {
    // (flared where it grows out of the floor and where it meets the bridge, a soft waist between; three faces down
    // it, the lit one to the west; a few rings where it grew in spurts)
    const sides = (s) => [[s * 17, 6], [s * 14, -10], [s * 11, -h * 0.3], [s * 10.5, -h * 0.55], [s * 12, -h * 0.8], [s * 15, -h + 6], [s * 19, -h - 8]];
    const body = curve([...sides(-1), ...sides(1).reverse()]);
    P.add(body, lin(-17, 0, 17, 0, [[0, CRYS[1]], [0.42, CRYS[2]], [1, CRYS[3]]]), true, { lw: 1, lc: CRYS[4] });
    // its faces: the lit west face, the shaded east one
    P.detail(curve([[-17, 6], [-11, -h * 0.3], [-10.5, -h * 0.55], [-12, -h * 0.8], [-19, -h - 8], [-5, -h - 8], [-3, -h * 0.55], [-4, 6]]), rgba('#ffffff', 0.34), { clip: body });
    P.detail(curve([[17, 6], [11, -h * 0.3], [10.5, -h * 0.55], [12, -h * 0.8], [19, -h - 8], [8, -h - 8], [5, -h * 0.55], [6, 6]]), rgba(CRYS[4], 0.28), { clip: body });
    P.band(body, [[-8, 2], [-7, -h * 0.5], [-9, -h]], 1.8, rgba('#ffffff', 0.85), { blur: 0.3 });
    // its growth rings, gently curved
    for (const u of [0.22, 0.47, 0.71]) {
      const y = -h * u;
      P.stroke([[-12, y], [0, y + 3], [12, y]], rgba(CRYS[4], 0.35), 1, { clip: body });
      P.stroke([[-12, y - 1.4], [0, y + 1.6], [12, y - 1.4]], rgba('#ffffff', 0.45), 0.8, { clip: body });
    }
    P.glow(body, -2, -h * 0.5, 14, CRYS[0], 0.35);
    // small crystals round its foot
    shard(P, -21, 4, 16, 10, -0.25, CRYS, { lw: 0.8 });
    shard(P, -13, 5, 9, 7, -0.1, AMETH, { lw: 0.7 });
    shard(P, 20, 4, 12, 9, 0.22, AMETH, { lw: 0.8 });
  }, { out: CRYS[4], lw: 1 });
}

// ---------- the cave's floor and the turtles' lake ----------
// One stretch of the floor [x0, x1] (absolute) down to `bottom`: rock, the lake's basin seen through its water (deep
// blue-green, pale pebbles on its bed), its banks, the lit lip of the dry floor, strata, crystals bedded in it.
// The crystals bedded in one stretch of the floor's face: { x, y (its foot), h, lean, C } (the life glints them).
export function groundShardsOf(L, x0, x1, bottom) {
  const r = rng(x0 + 17);
  const K = L.LAKE;
  const out = [];
  for (let x = x0 + 30 + r() * 80; x < x1 - 20; x += 110 + r() * 140) {
    if (K && x > K.x0 - 20 && x < K.x1 + 20) continue;
    const y = groundY(L, x) + 26 + r() * 30;
    if (y > bottom - 6) continue;
    out.push({ x, y, h: 10 + r() * 8, lean: (r() - 0.5) * 0.6, C: r() < 0.5 ? CRYS : AMETH });
  }
  return out;
}
export function groundPiece(L, x0, x1, bottom) {
  const key = `cc:ground:${H(L)}:${x0}:${x1}:${bottom}`;
  return piece(key, [x0 - 8, L.GY - 40, x1 + 8, bottom + 2], (P) => {
    const at = (x) => groundY(L, x);
    // (drawn 40 past both ends, so where two stretches overlap they paint the very same pixels: no seam)
    const E0 = x0 - 40;
    const E1 = x1 + 40;
    const xs = [E0];
    for (const [px] of L.TERRAIN) if (px > E0 && px < E1) xs.push(px);
    xs.push(E1);
    const line = xs.map((x) => [x, at(x)]);
    const land = poly([...line, [E1, bottom], [E0, bottom]]);
    const strip = poly([[E0, L.GY - 40], [E1, L.GY - 40], [E1, bottom], [E0, bottom]]);
    const K = L.LAKE;
    if (K && K.x1 > x0 - 40 && K.x0 < x1 + 40) {
      // the far bank under the water: dark teal rock from the water's surface down (never sticking up out of it)
      const wall = poly([[K.x0 - 4, K.y], [K.x1 + 4, K.y], [K.x1 + 4, K.bed + 6], [K.x0 - 4, K.bed + 6]]);
      P.add(wall, lin(0, K.y, 0, K.bed, [[0, mixHex(ROCK[4], LAKE[3], 0.5)], [1, mixHex(ROCK[5], LAKE[4], 0.4)]]), false, { clip: strip });
    }
    P.add(land, lin(0, L.GY, 0, bottom, [[0, ROCK[3]], [1, ROCK[5]]]), false);
    for (const d of [18, 40, 66]) {
      const band = [];
      for (let x = Math.floor(E0 / 20) * 20 - 20; x <= E1 + 20; x += 20) band.push([x, at(x) + d + Math.sin(x * 0.013 + d) * 4]);
      P.band(land, band, 6, rgba(d === 40 ? ROCK[2] : ROCK[4], 0.3), { blur: 3 });
    }
    // crystals bedded in the floor's face
    for (const c of groundShardsOf(L, x0, x1, bottom)) shard(P, c.x, c.y, c.h, 7, c.lean, c.C, { lw: 0.7, clip: land });
    // the lake's banks and bed: pale pebbles lying in little loose heaps of one to three, gaps between (never an even
    // row of beads)
    if (K && K.x1 > x0 - 40 && K.x0 < x1 + 40) {
      const pr = rng(Math.round(K.x0) * 11 + 5);
      for (let x = K.x0 - 18 + pr() * 20; x < K.x1 + 18; x += 30 + pr() * 46) {
        const n = 1 + Math.floor(pr() * 3);
        for (let j = 0; j < n; j++) {
          const s = 2.6 + pr() * 4.6;
          const y = at(x) + 2 + pr() * 2.4;
          P.add(ell(x, y, s, s * (0.5 + pr() * 0.15)), lin(0, y - s, 0, y + s, [[0, ROCK[1]], [1, ROCK[3]]]), true, { clip: land, lineClip: land, lw: 0.7, lc: ROCK[4] });
          x += s * 1.5 + pr() * 3;
        }
      }
    }
    // the lit lip along the dry floor
    const dry = (x) => !(K && x > K.x0 - 6 && x < K.x1 + 6);
    const lip = [];
    for (let x = Math.floor(E0 / 6) * 6; x <= E1; x += 6) lip.push([x, at(x) + 3]);
    let run = [];
    const flush = () => {
      if (run.length > 1) {
        P.band(land, run, 7, rgba(ROCK[1], 0.7), { blur: 1 });
        P.band(land, run.map(([x, y]) => [x, y - 1.8]), 2, rgba(ROCK[0], 0.9));
      }
      run = [];
    };
    for (const p of lip) (dry(p[0]) ? run.push(p) : flush());
    flush();
    P.stroke(line, ROCK[5], 1.3);
  }, { out: ROCK[5], lw: 1.2 });
}
// The lake's water (absolute, drawn in front of the walkers, see-through): its surface lit, light lines rippling under
// it, deepening to blue at the bed.
export function lakePiece(L) {
  const K = L.LAKE;
  return piece(`cc:lake:${H(L)}`, [K.x0 - 4, K.y - 6, K.x1 + 4, K.bed + 6], (P) => {
    const bed = [];
    for (let x = K.x1; x >= K.x0; x -= 4) bed.push([x, Math.max(K.y + 2, groundY(L, x) + 2)]);
    const body = poly([[K.x0, K.y], [K.x1, K.y], ...bed]);
    P.add(body, lin(0, K.y, 0, K.bed, [[0, rgba(LAKE[1], 0.6)], [0.4, rgba(LAKE[2], 0.7)], [1, rgba(LAKE[3], 0.85)]]), false);
    P.band(body, [[K.x0, K.y + 1.4], [K.x1, K.y + 1.4]], 3, rgba(LAKE[0], 0.9));
    P.band(body, [[K.x0, K.y + 6], [K.x1, K.y + 6]], 6, rgba(LAKE[0], 0.25), { blur: 2 });
    // (the light rippling under its surface moves: index.js drawCaveFront)
  }, { out: LAKE[4], lw: 1 });
}

// ---------- the prism in the crack ----------
// (its middle at 0,0; wedged in the crack, drawn whole) A great three-sided crystal prism, its flat top facing the sky,
// its point down: daylight comes in its top and leaves its lower west facet as the beam; a rainbow fringe along that
// facet. Under it on a little chain, Prismaris's plaque: DAYLIGHT: IN (`out`: in Chapter 10, with the light gone, it
// says OUT).
export function prismPiece(reach = 70, out = false) {
  const r = PRISM.r;
  const AY = Math.round(-r * 0.55 - 20);
  return piece(`cc:prism:${reach}:${out ? 1 : 0}:${F()}`, [-reach - 16, AY - 28, r + 18, r + 12], (P) => {
    // its gilt bracket bolted into the crack's west rock: a round plate, the arm out over the prism with a ball on its
    // end, a curled brace under it, the plaque standing on it, the prism's chain hanging from the arm's end
    const gold = lin(0, AY - 4, 0, AY + 4, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]);
    const brace = cr([[-reach + 4, AY + 17], [-reach * 0.66, AY + 15], [-reach * 0.42, AY + 9], [-reach * 0.3, AY + 2]], false, 6);
    P.stroke(brace, GOLD[4], 4.2);
    P.stroke(brace, GOLD[2], 2.4);
    P.add(ell(-reach + 4, AY + 17, 3, 3), GOLD[2], true, { lw: 0.8, lc: GOLD[4] });
    const arm = box(-reach, AY - 3, reach + 10, 6, 3);
    P.add(arm, gold, true, { lw: 0.9, lc: GOLD[4] });
    P.band(arm, [[-reach + 2, AY - 1.6], [8, AY - 1.6]], 1.2, rgba('#ffffff', 0.7));
    P.add(ell(12, AY, 4.6, 4.6), rad(10.6, AY - 1.6, 5, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 0.9, lc: GOLD[4] });
    const plate = ell(-reach, AY + 2, 7, 10);
    P.add(plate, lin(0, AY - 8, 0, AY + 12, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.9, lc: GOLD[4] });
    for (const y of [AY - 4, AY + 8]) P.add(ell(-reach, y, 1.6, 1.6), GOLD[0], true, { lw: 0.5, lc: GOLD[4] });
    // (the plaque on the arm, on two stout round posts sunk into the bar and the plaque: no thin neck)
    const pw = Math.min(58, reach - 18);
    const px = -reach + 12;
    for (const x of [px + 9, px + pw - 9]) P.add(box(x - 3.4, AY - 10, 6.8, 8.4, 3.2), lin(0, AY - 10, 0, AY - 2, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 0.7, lc: GOLD[4] });
    const pb = box(px, AY - 23, pw, 16, 5);
    P.add(pb, lin(0, AY - 23, 0, AY - 7, [[0, CRYS[0]], [1, CRYS[1]]]), true, { lw: 1, lc: GOLD[3] });
    P.band(pb, [[px + 3, AY - 21], [px + pw - 3, AY - 21]], 1.2, rgba(GOLD[1], 0.9));
    letterWords(P, px + pw / 2, AY - 14.5, out ? 'DAYLIGHT: OUT' : 'DAYLIGHT: IN', 'ccSmall', pw - 6);
    // (the chain: links turned this way and that)
    for (let y = AY + 4, k = 0; y < -r * 0.55 - 1; y += 4.4, k++) P.add(k % 2 ? ell(0, y + 2, 1.4, 2.6) : ell(0, y + 2, 2.4, 2), GOLD[2], true, { lw: 0.6, lc: GOLD[4] });
    const TL = [-r, -r * 0.55];
    const TR = [r, -r * 0.55];
    const B = [0, r * 0.95];
    const tri = soft([TL, TR, B], 9);
    P.add(tri, lin(-r, 0, r, 0, [[0, CRYS[1]], [0.5, CRYS[2]], [1, CRYS[3]]]), true, { lw: 1.3, lc: CRYS[4] });
    // its three faces: the top (lit by the sky), the west (where the light leaves), the east (in shade)
    const mid = [0, -r * 0.05];
    P.detail(poly([TL, TR, mid]), rgba('#ffffff', 0.5), { clip: tri });
    P.detail(poly([TL, mid, B]), rgba(SUN[1], 0.35), { clip: tri });
    P.detail(poly([TR, mid, B]), rgba(CRYS[4], 0.25), { clip: tri });
    P.stroke([TL, mid, TR], rgba('#ffffff', 0.7), 1, { clip: tri });
    P.stroke([mid, B], rgba(CRYS[4], 0.4), 1, { clip: tri });
    // the rainbow fringe along the west facet
    const spec = ['#ff9a9a', '#ffc880', '#fff0a0', '#a8f0a0', '#9ad8ff', '#c8a8ff'];
    spec.forEach((c, i) => {
      const k = 3 + i * 2.2;
      P.band(tri, [[TL[0] + k * 0.86 + 2, TL[1] + k * 0.5 + 4], [B[0] + k * 0.86 - 3, B[1] - k * 0.5 - 4]], 2, rgba(c, 0.55), { blur: 0.6 });
    });
    P.band(tri, [[-r + 6, -r * 0.55 + 2], [r - 6, -r * 0.55 + 2]], 2.4, rgba('#ffffff', 0.95));
    // (the chain's hook in its top)
    P.add(ell(0, -r * 0.55, 3.2, 2.2), GOLD[1], true, { lw: 0.7, lc: GOLD[4] });
  }, { out: CRYS[4], lw: 1.2 });
}

// ---------- the mirrors ----------
// A mirror's stand (its foot at 0,0, planted): a round gilt plinth with its number on it, a post up to a ball joint
// under the glass, a pink polishing cloth on a peg.
export function mirrorStandPiece(n) {
  const top = -MIRROR.h + MIRROR.half + 4;
  return piece(`cc:mstand:${n}:${F()}`, [-48, top - 12, 48, 10], (P) => {
    const plinth = soft([[-38, 8], [-34, -14], [-26, -22], [26, -22], [34, -14], [38, 8]], 7);
    P.add(plinth, sideLit(-38, 38, GOLD), true, { lw: 1.1, lc: GOLD[4] });
    P.band(plinth, [[-28, -19], [28, -19]], 2, rgba(GOLD[0], 0.9));
    for (const x of [-24, -12, 12, 24]) {
      P.detail(ell(x, -12, 2.6, 2.6), CRYS[2], { clip: plinth });
      P.detail(ell(x - 0.8, -12.8, 1, 1), '#ffffff', { clip: plinth });
    }
    const plate = box(-9, -9, 18, 9, 3);
    P.add(plate, GOLD[0], true, { lw: 0.6, lc: GOLD[3] });
    letterWords(P, 0, -4.4, `No.${n}`, 'ccNo', 16);
    // the post, a crystal collar, the ball joint
    P.add(box(-4.5, top, 9, -22 - top + 2, 3), sideLit(-4.5, 4.5, GOLD), true, { lw: 0.9, lc: GOLD[4] });
    P.add(ell(0, top + 22, 7, 4), lin(0, top + 18, 0, top + 26, [[0, CRYS[1]], [1, CRYS[3]]]), true, { lw: 0.8, lc: CRYS[4] });
    P.add(ell(0, top - 2, 7.5, 7.5), sideLit(-7.5, 7.5, GOLD), true, { lw: 0.9, lc: GOLD[4] });
    P.detail(ell(-2.4, top - 4.4, 2.2, 1.6), rgba('#ffffff', 0.8));
    // the polishing cloth on its peg
    P.add(ell(5.5, top + 12, 2.4, 2.4), GOLD[2], true, { lw: 0.6, lc: GOLD[4] });
    const cloth = curve([[5, top + 11], [12, top + 12], [15, top + 22], [13, top + 31], [9, top + 28], [7, top + 33], [4, top + 24]]);
    P.add(cloth, lin(4, 0, 15, 0, [[0, '#ffd0e0'], [1, '#f0a0c0']]), true, { lw: 0.8, lc: '#c8789a' });
    P.stroke([[8, top + 15], [10, top + 26]], rgba('#ffffff', 0.6), 0.8, { clip: cloth });
  }, { out: GOLD[4], lw: 1 });
}
// A mirror's glass (its middle at 0,0, turned to its tilt): a tall oval of silvered glass in a gilt frame, a round
// crystal knob on its top, the yoke holding it by two pins at its sides and coming down to the ball joint.
export function mirrorGlassPiece() {
  const half = MIRROR.half;
  const rx = 24;
  return piece('cc:mglass', [-36, -half - 16, 36, half + 14], (P) => {
    // the yoke behind it
    const yoke = curve([[-33, 0], [-32, 22], [-22, 44], [-8, half + 4], [8, half + 4], [22, 44], [32, 22], [33, 0], [28, 0], [26, 20], [17, 40], [6, half - 2], [-6, half - 2], [-17, 40], [-26, 20], [-28, 0]]);
    P.add(yoke, sideLit(-33, 33, GOLD), true, { lw: 0.9, lc: GOLD[4] });
    // the frame and the glass
    const frame = ell(0, 0, rx, half);
    P.add(frame, sideLit(-rx, rx, GOLD), true, { lw: 1.1, lc: GOLD[4] });
    const glass = ell(0, 0, rx - 4.5, half - 4.5);
    P.add(glass, lin(-rx, -half, rx, half, [[0, '#f4fbff'], [0.35, '#c8e2f4'], [0.7, '#9cc0e0'], [1, '#c4daf0']]), true, { lw: 0.8, lc: GOLD[3] });
    // its shine: a bright slanting streak and a softer one
    P.detail(poly([[-14, -24], [-4, -38], [2, -32], [-9, -16]]), rgba('#ffffff', 0.75), { clip: glass, blur: 0.4 });
    P.detail(poly([[-10, 6], [2, -10], [5, -6], [-7, 10]]), rgba('#ffffff', 0.4), { clip: glass, blur: 0.6 });
    P.band(glass, [[-rx + 7, -half * 0.5], [-rx + 6, half * 0.5]], 2, rgba('#ffffff', 0.5), { blur: 0.6 });
    P.band(frame, [[-rx + 2.4, -half * 0.6], [-rx + 1.6, half * 0.4]], 1.4, rgba(GOLD[0], 0.9));
    // the pins, the knob on top
    for (const s of [-1, 1]) P.add(ell(s * 28, 0, 4.4, 4.4), sideLit(s * 28 - 4.4, s * 28 + 4.4, GOLD), true, { lw: 0.8, lc: GOLD[4] });
    P.add(ell(0, -half - 6, 7, 7), lin(-7, 0, 7, 0, [[0, CRYS[1]], [1, CRYS[3]]]), true, { lw: 0.9, lc: CRYS[4] });
    P.detail(ell(-2.2, -half - 8.4, 2.2, 1.6), rgba('#ffffff', 0.85));
  }, { out: GOLD[4], lw: 1 });
}

// ---------- Prismaris's signs ----------
// (its foot at 0,0, planted) A clear crystal plaque in a thin gilt frame on a slim gilt post, his small engraved
// capitals in violet ink, a little sun drawn in its corner; PLEASE DO NOT BLOCK THE LIGHT is signed with a big loop.
const SIGNS = {
  please: { w: 62, h: 40, post: 46, lines: ['PLEASE DO NOT', 'BLOCK THE LIGHT'], sig: true },
  // (a short one: the beam goes by just over it)
  mind: { w: 48, h: 28, post: 22, lines: ['MIND', 'THE BEAM'], sig: false },
};
export function signPiece(say) {
  const S = SIGNS[say] ?? SIGNS.mind;
  const top = -S.post - S.h;
  return piece(`cc:sign:${say}:${F()}`, [-S.w / 2 - 6, top - 8, S.w / 2 + 6, 10], (P) => {
    P.add(box(-2.5, top + S.h - 2, 5, -top - S.h + 10, 2.4), sideLit(-2.5, 2.5, GOLD), true, { lw: 0.8, lc: GOLD[4] });
    P.add(ell(0, 1, 9, 3.4), sideLit(-9, 9, GOLD), true, { lw: 0.8, lc: GOLD[4] });
    const b = box(-S.w / 2, top, S.w, S.h, 7);
    P.add(b, lin(0, top, 0, top + S.h, [[0, CRYS[0]], [1, CRYS[1]]]), true, { lw: 1.6, lc: GOLD[3] });
    P.add(box(-S.w / 2 + 3, top + 3, S.w - 6, S.h - 6, 5), rgba('#ffffff', 0), true, { lw: 0.6, lc: rgba(GOLD[2], 0.8) });
    P.detail(ell(S.w / 2 - 12, top + S.h - 8, 7, 3.4, -0.5), rgba('#ffffff', 0.5), { clip: b, blur: 1 });
    const n = S.lines.length + (S.sig ? 1 : 0);
    S.lines.forEach((t, i) => letterWords(P, 0, top + S.h / 2 + (i - (n - 1) / 2) * 9 - (S.sig ? 1 : 0), t, 'ccPlease', S.w - 10));
    if (S.sig) letterWords(P, 8, top + S.h - 8, '— P.', 'ccSig');
    // the little sun stuck on its top corner, clear of the words
    const sx = -S.w / 2 + 1;
    const sy = top - 1;
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      P.detail(ell(sx + Math.cos(a) * 4.2, sy + Math.sin(a) * 4.2, 1.2, 1.2), '#ffc860');
    }
    P.detail(ell(sx, sy, 2.6, 2.6), '#ffd870');
  }, { out: GOLD[4], lw: 1 });
}

// ---------- the Prism Scorpions' sun loungers ----------
// (their middle at 0,0, planted) Two low crystal-framed sun loungers facing each other under a striped parasol, a pink
// striped towel over one with a pair of little sunglasses on it, a mint one over the other.
export function loungersPiece() {
  return piece('cc:loungers', [-86, -112, 86, 10], (P) => {
    const lounger = (cx, face, towel) => {
      const s = face;
      const x0 = cx - 30;
      const x1 = cx + 30;
      const head = s > 0 ? x0 : x1;
      // the legs and the frame (clear crystal rods)
      for (const lx of [x0 + 6, x1 - 6]) P.add(box(lx - 2, -14, 4, 20, 2), sideLit(lx - 2, lx + 2, CRYS), true, { lw: 0.7, lc: CRYS[4] });
      P.add(soft([[x0, -16], [x1, -16], [x1, -11], [x0, -11]], 2.5), lin(0, -16, 0, -11, [[0, CRYS[1]], [1, CRYS[3]]]), true, { lw: 0.8, lc: CRYS[4] });
      const back = soft([[head, -14], [head + s * 6, -14], [head + s * 16, -40], [head + s * 11, -42]], 2.5);
      P.add(back, sideLit(head, head + s * 16, CRYS), true, { lw: 0.8, lc: CRYS[4] });
      // the towel, draped over it in soft folds, its stripes
      const T = towel;
      // (u along it from its head end)
      const X = (u) => head + s * u;
      const tw = curve([[X(10), -44], [X(17), -41], [X(9), -21], [X(58), -20], [X(64), -16], [X(65.5), -6], [X(62.5), -2.5], [X(59), -4.5], [X(58), -12], [X(5), -13], [X(4), -40]]);
      P.add(tw, lin(0, -44, 0, -4, [[0, T[0]], [1, T[1]]]), true, { lw: 0.8, lc: T[2] });
      for (const u of [22, 32, 42, 52]) P.stroke([[X(u), -20], [X(u + 1), -13]], rgba('#ffffff', 0.85), 2.4, { clip: tw });
      P.stroke([[X(61.5), -14], [X(62.5), -5]], rgba('#ffffff', 0.85), 2, { clip: tw });
      // its tassels
      for (let k = 0; k < 3; k++) P.stroke([[X(59 + k * 2), -5], [X(59.5 + k * 2), -1]], T[2], 0.9);
    };
    lounger(-50, 1, ['#ffd6e4', '#f4a6c4', '#c8789a']);
    lounger(50, -1, ['#d6f6e6', '#9adcc0', '#5aa88c']);
    // the sunglasses on the pink towel
    for (const dx of [-44, -36]) P.add(ell(dx, -21, 3.6, 2.4), '#4a3a6a', true, { lw: 0.7, lc: '#e86a9a' });
    P.stroke([[-40.4, -21.5], [-39.6, -21.5]], '#e86a9a', 1);
    P.detail(ell(-45, -22, 1.2, 0.8), rgba('#ffffff', 0.7));
    // the parasol: its pole in a crystal pot, its scalloped striped canopy, a round knob on top
    P.add(soft([[-10, 6], [-8, -10], [8, -10], [10, 6]], 3), sideLit(-10, 10, AMETH), true, { lw: 0.8, lc: AMETH[4] });
    P.add(box(-1.6, -94, 3.2, 86, 1.6), sideLit(-1.6, 1.6, PLANK), true, { lw: 0.6, lc: PLANK[3] });
    const can = [];
    const N = 7;
    can.push([-44, -74]);
    for (let k = 0; k <= 20; k++) {
      const a = Math.PI + (k / 20) * Math.PI;
      can.push([Math.cos(a) * 44, -74 + Math.sin(a) * 26]);
    }
    for (let k = N; k >= 0; k--) {
      const x = -44 + (88 * k) / N;
      if (k < N) can.push([x + 88 / N / 2, -68]);
      can.push([x, -73]);
    }
    const canopy = curve(can);
    P.add(canopy, lin(0, -100, 0, -68, [[0, '#fffbe6'], [1, '#ffe6a0']]), true, { lw: 0.9, lc: '#d8a650' });
    for (let k = 0; k < N; k += 2) {
      const a0 = -44 + (88 * k) / N;
      const a1 = a0 + 88 / N;
      P.detail(poly([[0, -100], [a0, -70], [a1, -70]]), rgba('#ffb89a', 0.8), { clip: canopy });
    }
    P.band(canopy, [[-30, -88], [0, -98], [30, -88]], 2, rgba('#ffffff', 0.7), { blur: 0.6 });
    P.add(ell(0, -101, 3.4, 3.4), '#ffb89a', true, { lw: 0.7, lc: '#d8a650' });
  }, { out: CRYS[4], lw: 0.9 });
}

// ---------- the crystal ladders ----------
// (its top at 0,0 on the floor above, `h` down to the floor below; planted there) Two twisted rope rails tied to gilt
// ring bolts at the top, clear crystal rungs with round ends.
export function ladderPiece(h) {
  return piece(`cc:ladder:${h}`, [-17, -10, 17, h + 8], (P) => {
    for (const s of [-1, 1]) {
      const x = s * 11;
      P.add(box(x - 1.8, -4, 3.6, h + 10, 1.8), sideLit(x - 1.8, x + 1.8, ROPE), true, { lw: 0.7, lc: ROPE[3] });
      for (let y = 2; y < h + 4; y += 7) P.stroke([[x - 1.6, y], [x + 1.6, y + 3]], rgba(ROPE[3], 0.5), 0.7);
      P.add(ell(x, -3, 3.8, 3), sideLit(x - 3.8, x + 3.8, GOLD), true, { lw: 0.9, lc: GOLD[4] });
      P.detail(ell(x - 1.1, -4, 1.3, 0.8), rgba('#ffffff', 0.7));
    }
    for (let y = 18; y < h - 8; y += 24) {
      const rung = box(-13, y - 2.4, 26, 4.8, 2.4);
      P.add(rung, lin(0, y - 2.4, 0, y + 2.4, [[0, CRYS[1]], [1, CRYS[3]]]), true, { lw: 0.8, lc: CRYS[4] });
      P.band(rung, [[-10, y - 1], [10, y - 1]], 1, rgba('#ffffff', 0.9));
      for (const s of [-1, 1]) P.stroke([[s * 11 - 2, y - 3], [s * 11 + 2, y + 3]], ROPE[3], 1);
    }
  }, { out: ROPE[3], lw: 0.8 });
}

// ---------- the glowing crystal clusters ----------
// (its foot at 0,0, planted) A low rock mound with four or five crystals grown out of it, leaning out, cyan or lilac
// by its light.
export function clusterPiece(seed, c) {
  const tone = toneOf(c);
  return piece(`cc:cluster:${seed}:${tone}`, [-28, -58, 28, 8], (P) => {
    const C = CRYSTONE[tone];
    const r = rng(seed * 13 + 7);
    const n = 4 + Math.floor(r() * 2);
    const list = [];
    for (let k = 0; k < n; k++) {
      const u = (k + 0.5) / n - 0.5;
      list.push({ x: u * 30 + (r() - 0.5) * 4, h: 22 + (1 - Math.abs(u) * 1.6) * 26 + r() * 6, w: 9 + r() * 5, lean: u * 0.7 });
    }
    list.sort((a, b) => a.h - b.h);
    for (const s of list) shard(P, s.x, 2, s.h, s.w, s.lean, C, { lw: 0.8 });
    const mound = curve([[-24, 6], [-22, -4], [-12, -9], [0, -7], [12, -10], [22, -4], [24, 6]]);
    P.add(mound, lin(0, -10, 0, 6, [[0, ROCK[2]], [1, ROCK[4]]]), true, { lw: 1, lc: ROCK[5] });
    P.band(mound, [[-18, -5], [0, -7.5], [18, -6]], 2, rgba(C[1], 0.6), { blur: 0.6 });
  }, { out: ROCK[5], lw: 1 });
}

// ---------- the jetty and the floe ----------
// (its deck's west end at 0,0, `w` long, `deep` down to the bed; planted on the bed) Weathered planks on two posts, a
// mooring post at its land end with a coil of rope.
export function jettyPiece(w, deep, bank = 30) {
  return piece(`cc:jetty:${w}:${deep}:${bank}`, [-12, -20, w + 8, deep + 6], (P) => {
    for (const x of [bank + 8, w - 14]) P.add(box(x - 3.5, 4, 7, deep, 2.5), sideLit(x - 3.5, x + 3.5, PLANK), true, { lw: 0.8, lc: PLANK[3] });
    const deck = soft([[-2, 0], [w + 2, 0], [w + 2, 7], [-2, 7]], 2.5);
    P.add(deck, lin(0, 0, 0, 7, [[0, PLANK[1]], [1, PLANK[2]]]), true, { lw: 0.9, lc: PLANK[3] });
    P.band(deck, [[0, 1.2], [w, 1.2]], 1.6, rgba(PLANK[0], 0.9));
    for (let x = 14; x < w; x += 15) P.stroke([[x, 1], [x, 6]], rgba(PLANK[3], 0.5), 0.8);
    P.add(box(-1, -16, 8, 20, 3), sideLit(-1, 7, PLANK), true, { lw: 0.8, lc: PLANK[3] });
    P.add(ell(3, -16, 4, 1.6), PLANK[0], true, { lw: 0.6, lc: PLANK[3] });
    for (let k = 0; k < 3; k++) P.add(ell(3, -9 + k * 2.6, 5.4, 1.8), ROPE[1], true, { lw: 0.6, lc: ROPE[3] });
  }, { out: PLANK[3], lw: 0.9 });
}
// (its west end at 0, y 0 its top; afloat, drawn whole) A flat crystal floe, its top just over the water.
export function floePiece(w) {
  return piece(`cc:floe:${w}`, [-6, -4, w + 6, 20], (P) => {
    const f = soft([[0, 3], [8, 0], [w - 10, 0], [w, 4], [w - 4, 15], [6, 16]], 5);
    P.add(f, lin(0, 0, 0, 16, [[0, CRYS[0]], [0.4, CRYS[2]], [1, CRYS[3]]]), true, { lw: 0.9, lc: CRYS[4] });
    P.band(f, [[6, 1.6], [w - 8, 1.6]], 1.6, rgba('#ffffff', 0.95));
    P.stroke([[w * 0.3, -2], [w * 0.25, 8]], rgba(CRYS[4], 0.35), 0.8, { clip: f });
  }, { out: CRYS[4], lw: 0.9 });
}

// ---------- the doors ----------
// The tunnel back to the Tea Terraces (its floor's middle at 0,0; planted): a rounded arch into the west wall, the
// tunnel going warm and green-gold toward the tea's daylight far in, a signpost pointing west.
export const TUNNEL = { w: 54, h: 92 };
function tunnel(P, side, warm, deep) {
  const { w, h } = TUNNEL;
  const s = side;
  const rock = curve([[s * 190, 12], [s * 190, -190], [-s * 20, -h - 66], [-s * (w + 38), -h - 30], [-s * (w + 30), -h * 0.4], [-s * (w + 22), 12]]);
  P.add(rock, lin(-s * 120, 0, s * 60, 0, [[0, ROCK[5]], [1, ROCK[3]]]), true, { lw: 1.3, lc: ROCK[5] });
  const hole = curve([[-w, 8], [-w - 2, -h * 0.5], [-w * 0.55, -h + 2], [0, -h - 6], [w * 0.55, -h + 2], [w + 2, -h * 0.5], [w, 8]]);
  P.add(hole, lin(0, -h, 0, 8, [[0, deep], [0.6, mixHex(deep, warm[1], 0.25)], [1, mixHex(deep, warm[1], 0.4)]]), true, { lw: 1.2, lc: ROCK[5] });
  // the far end's daylight, a little toward the wall
  P.detail(ell(s * w * 0.25, -h * 0.4, w * 0.55, h * 0.4), rgba(warm[1], 0.55), { clip: hole, blur: 9 });
  P.detail(ell(s * w * 0.25, -h * 0.4, w * 0.28, h * 0.22), rgba(warm[0], 0.7), { clip: hole, blur: 6 });
  // the tunnel's floor running in, and its rim lit from inside
  P.detail(poly([[-w, 2], [w, 2], [w, 10], [-w, 10]]), rgba(deep, 0.5), { clip: hole });
  P.band(rock, [[-w - 4, -6], [-w - 6, -h * 0.5], [-w * 0.55, -h - 2], [0, -h - 10], [w * 0.55, -h - 2], [w + 6, -h * 0.5], [w + 4, -6]], 4, rgba(warm[0], 0.4), { blur: 1.5 });
  shard(P, s * (w + 6), -h * 0.62, 16, 9, s * 0.5, CRYS, { lw: 0.8, clip: rock });
  shard(P, s * (w - 4), -h - 6, 12, 8, s * 0.3, AMETH, { lw: 0.8, clip: rock });
}
function signpost(P, x, board, text, arrowSide) {
  if (x != null) P.add(box(x - 3.5, board[1] + 4, 7, -board[1] + 4, 3), sideLit(x - 3.5, x + 3.5, PLANK), true, { lw: 0.9, lc: PLANK[3] });
  const [b0, y0, b1, y1] = board;
  const tip = arrowSide < 0 ? [[b0 - 9, (y0 + y1) / 2]] : [];
  const tipE = arrowSide > 0 ? [[b1 + 9, (y0 + y1) / 2]] : [];
  const b = soft([[b0, y0], [b1, y0], ...tipE, [b1, y1], [b0, y1], ...tip], 5);
  P.add(b, lin(0, y0, 0, y1, [[0, AMETH[2]], [1, AMETH[3]]]), true, { lw: 1, lc: AMETH[4] });
  P.band(b, [[b0 + 3, y0 + 2.5], [b1 - 3, y0 + 2.5]], 1.4, rgba(AMETH[0], 0.6));
  letterWords(P, (b0 + b1) / 2, (y0 + y1) / 2 + 0.5, text, 'ccRoad', b1 - b0 - 8);
}
export function roadDoorPiece() {
  return piece(`cc:roaddoor:${F()}`, [-196, -TUNNEL.h - 112, 156, 14], (P) => {
    tunnel(P, -1, ['#fff0c0', '#cfe8a2'], ROCK[5]);
    // tea leaves blown in along the tunnel's floor
    for (const [x, a] of [[-30, 0.4], [-14, -0.6], [6, 1.2]]) P.detail(curve([[x, 4], [x + 3, 1], [x + 7, 2.4], [x + 4, 5]].map(([px, py]) => [x + (px - x) * Math.cos(a) - (py - 4) * Math.sin(a), 4 + (px - x) * Math.sin(a) + (py - 4) * Math.cos(a)])), '#8cc070');
    signpost(P, 96, [40, -100, 150, -74], 'Tanuki Tea Terraces', -1);
  }, { out: ROCK[5], lw: 1.2 });
}
// The warm tunnel to Serpent Springs (its floor's middle at 0,0; planted): an arch into the east wall, warm and rosy
// inside with the springs' steam, a signpost pointing east.
export function springsDoorPiece() {
  return piece(`cc:springsdoor:${F()}`, [-176, -TUNNEL.h - 112, 196, 14], (P) => {
    tunnel(P, 1, ['#ffe2c0', '#f6b8a0'], ROCK[5]);
    signpost(P, -116, [-170, -100, -62, -74], 'Serpent Springs', 1);
  }, { out: ROCK[5], lw: 1.2 });
}
// The rope ladder up through the crack to the Sky Garden (its foot at 0,0; `h` up to the crack's lip; planted): two
// soft rope sides, round wooden rungs, a little board tied to it.
export function crackDoorPiece(h) {
  return piece(`cc:crackdoor:${h}:${F()}`, [-24, -h - 10, 104, 10], (P) => {
    for (const s of [-1, 1]) {
      const x = s * 12;
      const side = [];
      for (let k = 0; k <= 12; k++) side.push([x + Math.sin(k * 0.7) * 0.8, -h - 6 + (k / 12) * (h + 10)]);
      P.stroke(side, ROPE[3], 3.6);
      P.stroke(side, ROPE[1], 2.2);
      for (let y = -h; y < 4; y += 8) P.stroke([[x - 1.2, y], [x + 1.2, y + 3]], rgba(ROPE[3], 0.6), 0.6);
    }
    for (let y = -h + 16; y < -6; y += 20) {
      // (through the ropes and out the other side, a round end showing past each: never a sliver)
      const rung = box(-17, y - 2.6, 34, 5.2, 2.6);
      P.add(rung, lin(0, y - 2.6, 0, y + 2.6, [[0, PLANK[1]], [1, PLANK[2]]]), true, { lw: 0.8, lc: PLANK[3] });
      P.band(rung, [[-14, y - 1.2], [14, y - 1.2]], 1, rgba(PLANK[0], 0.8));
    }
    // its board, tied on with string
    P.stroke([[12, -82], [30, -86]], ROPE[3], 0.9);
    P.stroke([[12, -66], [30, -70]], ROPE[3], 0.9);
    signpost(P, null, [30, -94, 96, -70], 'Sky Garden ↑', 0);
  }, { out: ROPE[3], lw: 0.9 });
}
// A doorway's arch: straight sides from under the floor line (`foot`) up to where it springs, a round top peaking at
// `top`; `w` its half width. (Straight down into the floor: no curl at its foot.)
function arch(w, spring, top, foot = 12) {
  const pts = [[-w, foot]];
  for (let k = 0; k <= 18; k++) {
    const a = Math.PI + (k / 18) * Math.PI;
    pts.push([w * Math.cos(a), spring + (spring - top) * Math.sin(a)]);
  }
  pts.push([w, foot]);
  return poly(pts);
}
// The old Crystal Throne's door (its foot at 0,0; planted): two crystal pillars with round caps, an amethyst arch with a
// gilt crown on top, its tall double doors grown a little dusty since he moved, the plaque, and his note pinned on it:
// MOVED ← P. (his new door is right next to it, to the west)
export function oldThronePiece() {
  return piece(`cc:oldthrone:${F()}`, [-86, -232, 86, 12], (P) => {
    for (const s of [-1, 1]) {
      const x = s * 54;
      const p = soft([[x - 12, 8], [x - 11, -150], [x + 11, -150], [x + 12, 8]], 4);
      P.add(p, lin(x - 12, 0, x + 12, 0, [[0, CRYS[1]], [0.5, CRYS[2]], [1, CRYS[3]]]), true, { lw: 1, lc: CRYS[4] });
      P.band(p, [[x - 6, 0], [x - 6, -146]], 2, rgba('#ffffff', 0.7));
      P.add(ell(x, -158, 14, 12), lin(x - 14, 0, x + 14, 0, [[0, AMETH[1]], [1, AMETH[3]]]), true, { lw: 1, lc: AMETH[4] });
      P.detail(ell(x - 4, -162, 4, 3), rgba('#ffffff', 0.7));
    }
    P.add(arch(44, -120, -172), lin(0, -172, 0, 8, [[0, AMETH[2]], [1, AMETH[3]]]), true, { lw: 1.2, lc: AMETH[4] });
    const door = arch(34, -112, -156);
    P.add(door, lin(0, -156, 0, 8, [[0, mixHex(AMETH[3], '#b8b0c8', 0.35)], [1, mixHex(AMETH[4], '#8a84a0', 0.3)]]), true, { lw: 1, lc: AMETH[4] });
    P.stroke([[0, -155], [0, 8]], AMETH[4], 1.2, { clip: door });
    for (const s of [-1, 1]) {
      P.add(box(s * 17 - 10, -128, 20, 54, 6), rgba('#ffffff', 0), true, { lw: 0.8, lc: rgba(AMETH[1], 0.6) });
      P.add(box(s * 17 - 10, -64, 20, 54, 6), rgba('#ffffff', 0), true, { lw: 0.8, lc: rgba(AMETH[1], 0.6) });
      P.add(ell(s * 6, -60, 3, 3), GOLD[2], true, { lw: 0.7, lc: GOLD[4] });
    }
    // dust on it: a soft pale film and a cobweb-free corner of dust along its top
    P.detail(door, rgba('#e8e4f0', 0.16), { clip: door });
    // the crown
    const crown = soft([[-24, -176], [-26, -202], [-14, -192], [0, -210], [14, -192], [26, -202], [24, -176]], 4);
    P.add(crown, lin(-24, 0, 24, 0, [[0, GOLD[1]], [0.6, GOLD[2]], [1, GOLD[3]]]), true, { lw: 1, lc: GOLD[4] });
    for (const [x, y] of [[-26, -204], [0, -213], [26, -204]]) P.add(ell(x, y, 4.4, 4.4), lin(x - 4, 0, x + 4, 0, [[0, CRYS[1]], [1, CRYS[3]]]), true, { lw: 0.8, lc: CRYS[4] });
    P.band(crown, [[-20, -180], [20, -180]], 2, rgba(GOLD[0], 0.9));
    // the plaque, the note
    const pl = box(-40, -184 + 10, 80, 14, 4);
    P.add(pl, lin(0, -174, 0, -160, [[0, GOLD[2]], [1, GOLD[3]]]), true, { lw: 0.9, lc: GOLD[4] });
    letterWords(P, 0, -166.5, 'CRYSTAL THRONE', 'ccPlaque', 74);
    // (pinned across the doors' middle, so no strip of door is left between it and an edge)
    const note = soft([[-12, -104], [12, -106], [13, -82], [-11, -80]], 2);
    P.add(note, '#fffaf0', true, { lw: 0.7, lc: '#c8b8a8' });
    P.add(ell(0, -103, 2, 2), '#e86a9a', true, { lw: 0.5, lc: '#a84a6a' });
    letterWords(P, 0.5, -96, 'MOVED', 'ccNote', 22);
    letterWords(P, 0.5, -88, '← P.', 'ccNote', 22);
  }, { out: AMETH[4], lw: 1.1 });
}
// Prismaris's Dark Throne door (its foot at 0,0; planted): a round-topped plum door in a clear crystal frame, its round
// light window where the sunbeam goes in (lit each frame), its plaque, LIGHT DELIVERIES ONLY under the window, a little
// gilt hook for a nightlight.
export function darkThronePiece() {
  return piece(`cc:darkthrone:${F()}`, [-64, -176, 64, 12], (P) => {
    const frame = arch(46, -104, -156);
    P.add(frame, lin(-46, 0, 46, 0, [[0, CRYS[1]], [0.5, CRYS[2]], [1, CRYS[3]]]), true, { lw: 1.1, lc: CRYS[4] });
    P.band(frame, [[-40, 0], [-40, -104], [-28, -136], [0, -148]], 2, rgba('#ffffff', 0.7));
    const door = arch(34, -100, -138);
    P.add(door, lin(0, -138, 0, 8, [[0, '#5a3e7e'], [1, '#3a2858']]), true, { lw: 1, lc: '#2e2048' });
    for (let x = -22; x <= 22; x += 11) P.stroke([[x, -126 + Math.abs(x) * 0.4], [x, 6]], rgba('#2e2048', 0.45), 1, { clip: door });
    P.band(door, [[-30, 0], [-30, -96], [-20, -122]], 2, rgba('#8a6ab8', 0.6), { blur: 0.6 });
    // the light window's gilt rim (its glass lit each frame), its plate
    P.add(ell(0, -SLOT, 15, 15), sideLit(-15, 15, GOLD), true, { lw: 1, lc: GOLD[4] });
    P.add(ell(0, -SLOT, 11, 11), '#2a2048', true, { lw: 0.7, lc: GOLD[3] });
    const plate = box(-27, -SLOT + 20, 54, 11, 3);
    P.add(plate, lin(0, -SLOT + 20, 0, -SLOT + 31, [[0, CRYS[0]], [1, CRYS[1]]]), true, { lw: 0.8, lc: GOLD[3] });
    letterWords(P, 0, -SLOT + 25.6, 'LIGHT DELIVERIES ONLY', 'ccSmall', 50);
    P.add(ell(24, -20, 3, 3), GOLD[2], true, { lw: 0.7, lc: GOLD[4] });
    // its plaque over the frame
    const pl = box(-38, -172, 76, 14, 4);
    P.add(pl, lin(0, -172, 0, -158, [[0, GOLD[2]], [1, GOLD[3]]]), true, { lw: 0.9, lc: GOLD[4] });
    letterWords(P, 0, -164.5, 'THE DARK THRONE', 'ccPlaque', 70);
    // the hook for a nightlight, on the frame's east side
    P.stroke([[46, -112], [54, -112], [55, -104], [52, -101]], GOLD[3], 1.6);
  }, { out: '#2e2048', lw: 1.1 });
}
export const DOOR_HOOK = [53, -100];
