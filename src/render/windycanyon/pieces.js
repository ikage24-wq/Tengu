// Windy Canyon's pieces (index.js places them where layout.js says), every one drawn new for the canyon (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the riverbed's sand and dry
// channel, the banded sandstone (buttes, the hoodoo spire, the Great Arch) and its shelves, the rope bridges and their
// posts, the ladders, the Kids' homemade bellows, the souvenir stall and its jars of wind, the banner across the arch,
// the wind forecast board, the windsock, the windmill and its walking wheel, the doors (the meadow's wind-chime gate,
// the Hollow's cave mouth, the road to Ember Crag) and the prickly pear. Each is painted once (bossart/kit.js pieces),
// at the softer standard: thin soft outlines in each thing's own warm tone (never near-black), no blob rows, small
// detail without outlines. `wind` (after the finale) is the wind back: what it touches flies.
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { ARCH_FOOT, ARCH_CROWN } from './layout.js';

// the canyon's own colours, light to deep: warm pastel sandstone
export const ROCK = ['#ffe8cc', '#fac69a', '#eea77a', '#d0865c', '#a8664a'];
export const BAND = ['#fff4e0', '#ffdcb2', '#f8c090', '#dea072', '#b87a54'];
export const CAP = ['#fffaec', '#ffecca', '#f8d6a4', '#dcb282'];
export const SAND = ['#fff6e2', '#f9dfb6', '#eec896', '#d2a272', '#a87c58'];
export const SAGE = ['#f0f8e4', '#d4e8bc', '#acca9e', '#86ac88', '#64886e'];
export const WOOD = ['#fff2e0', '#eccca0', '#cc9e70', '#a07050', '#76523e'];
export const CLOTH = ['#fffcf4', '#fff2e0', '#f2dcbe', '#ccac8c'];
export const RED = ['#ffe0d4', '#ffa690', '#e6785e', '#b85640'];
export const SKYB = ['#f4fbff', '#cfe8ff', '#9ccaf0', '#6aa2d4'];
// (the canyon's ink: a soft warm brown, never near-black)
export const INK = '#a0644e';
const F = () => (lettersReady() ? 'f' : 'n');

// A smooth closed (or open) curve through the midpoints of `pts`, each point a soft corner: it never overshoots (the
// lesson of cr(): a spline through unevenly spaced points bulges into lips and slivers).
export function curve(pts, closed = true) {
  const p = new Path2D();
  const N = pts.length;
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    p.moveTo(...mid(pts[N - 1], pts[0]));
    for (let i = 0; i < N; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[(i + 1) % N]));
    p.closePath();
  } else {
    p.moveTo(...pts[0]);
    for (let i = 1; i < N - 1; i++) p.quadraticCurveTo(pts[i][0], pts[i][1], ...mid(pts[i], pts[i + 1]));
    p.lineTo(...pts[N - 1]);
  }
  return p;
}
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- the riverbed ----------
// The sand under the whole floor (no outline of its own: the strips meet seamlessly), its lit lip, the dry channel of
// the old river with its pebbles and cracked mud, the strata under it.
export function earthPiece(x0, x1, bottom, gy) {
  return piece(`wc:earth:${x0}:${x1}:${bottom}`, [x0 - 6, gy - 8, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 71);
    const land = rectP(x0 - 5, gy, x1 - x0 + 10, bottom - gy);
    P.add(land, lin(0, gy, 0, bottom, [[0, SAND[1]], [0.3, SAND[2]], [1, SAND[3]]]), false);
    P.band(land, [[x0 - 5, gy + 2], [x1 + 5, gy + 2]], 4, rgba(SAND[0], 0.9));
    P.stroke([[x0 - 5, gy + 0.5], [x1 + 5, gy + 0.5]], rgba(SAND[4], 0.55), 1.2);
    // the dry channel: a paler, stonier band where the river ran, its banks soft
    const ch = (x) => gy + 22 + Math.sin(x / 260) * 4;
    const top = [];
    const bot = [];
    for (let x = x0 - 5; x <= x1 + 5; x += 20) {
      top.push([x, ch(x) - 9]);
      bot.push([x, ch(x) + 11]);
    }
    const chan = poly([...top, ...bot.reverse()]);
    P.detail(chan, lin(0, gy + 10, 0, gy + 36, [[0, rgba('#f4e6d6', 0.9)], [1, rgba('#e2cbb4', 0.9)]]), { clip: land });
    // cracked mud in it: soft polygons of dried clay with gaps
    for (let x = x0 + 6 + r() * 20; x < x1 - 10; x += 34 + r() * 30) {
      const y = ch(x) + 1;
      const w = 16 + r() * 14;
      P.detail(soft([[x, y - 5], [x + w, y - 6], [x + w + 3, y + 4], [x + 2, y + 5]], 3), rgba('#f0dcc6', 0.95), { stroke: rgba('#c8a88a', 0.55), slw: 0.8 });
    }
    // pebbles: rounded stones lying in the channel and along its banks, each lit on top
    for (let x = x0 + r() * 30; x < x1 - 8; x += 22 + r() * 46) {
      const y = ch(x) + (r() - 0.5) * 16;
      const s = 3 + r() * 4;
      const c = ['#e8d4c0', '#d8c0aa', '#f0dccb', '#cfb39c'][Math.floor(r() * 4)];
      const p = soft([[x - s * 1.4, y + s * 0.6], [x - s, y - s * 0.7], [x + s * 0.6, y - s * 0.9], [x + s * 1.5, y + s * 0.2], [x + s * 0.8, y + s * 0.8]], s);
      P.detail(p, c, { stroke: rgba('#9a7a64', 0.5), slw: 0.8 });
      P.detail(ell(x - s * 0.2, y - s * 0.35, s * 0.6, s * 0.22), rgba('#ffffff', 0.55));
    }
    // the strata deeper down, and a few long streaks
    for (let i = 0; i < 3; i++) P.band(land, [[x0 - 5, gy + 54 + i * 26], [lerp(x0, x1, 0.5), gy + 50 + i * 26 + (i % 2 ? 4 : -3)], [x1 + 5, gy + 54 + i * 26]], 5 - i, rgba(i % 2 ? SAND[4] : '#fff2dc', 0.16));
    for (let i = 0; i < (x1 - x0) / 160; i++) {
      const x = x0 + r() * (x1 - x0 - 60);
      const y = gy + 44 + r() * 50;
      P.stroke([[x, y], [x + 22 + r() * 20, y + 2], [x + 44 + r() * 14, y]], rgba(SAND[4], 0.22), 1.4);
    }
  }, { out: INK, lw: 1 });
}

// ---------- the rock ----------
// The rock's beds, top to bottom: hard bands (`y` to `y + t`) with softer beds between them.
function bedsOf(h, r) {
  const out = [];
  for (let y = 46 + r() * 20, k = 0; y < h - 10; y += 52 + r() * 34, k++) out.push({ y, t: 10 + r() * 10, k });
  return out;
}
// A rock's outline, west side down then east side up: a slow seeded wander, each hard band standing a little proud of
// the softer beds (the stepped profile of real sandstone), its foot flaring out at the floor.
function rockSides(w, h, r, inset, beds) {
  const flare = (y) => Math.max(0, y - (h - 80)) * 0.22;
  const proud = (y) => (beds.some((b) => y >= b.y - 3 && y <= b.y + b.t + 3) ? 4 : 0);
  const nL = [];
  const nR = [];
  for (let i = 0; i < h / 46 + 3; i++) {
    nL.push((r() - 0.5) * 7);
    nR.push((r() - 0.5) * 7);
  }
  const at = (n, y) => {
    const u = y / 46;
    const i = Math.floor(u);
    return lerp(n[i] ?? 0, n[i + 1] ?? 0, u - i);
  };
  const L = [];
  const R = [];
  for (let y = 18; y <= h + 40; y += 8) {
    const p = proud(y);
    L.push([inset + at(nL, y) - p - flare(y), y]);
    R.push([w - inset + at(nR, y) + p + flare(y), y]);
  }
  return { L, R };
}
// Banded sandstone from its top (y 0, where you stand) down past the floor (`h`, the floor line; cut there when
// planted). `kind`: 'butte' (a flat-topped block), 'spire' (a hoodoo: a narrower column under a harder cap that
// overhangs it), 'arch' (the Great Arch: its opening cut through, feet ARCH_FOOT wide, the crown ARCH_CROWN down).
export function rockPiece(kind, w, h, seed) {
  return piece(`wc:rock:${kind}:${w}:${h}:${seed}`, [-40, -12, w + 40, h + 46], (P) => {
    const r = rng(seed * 31 + 7);
    const col = kind === 'spire' ? 16 : 0;
    const beds = bedsOf(h, r);
    const { L, R } = rockSides(w, h, r, col, beds);
    const outer = [[col + 10, 2], [w - col - 10, 2], [w - col + 1, 12], ...R, [w + 30, h + 46], [-30, h + 46], ...L.reverse(), [col - 1, 12]];
    const body = new Path2D();
    body.addPath(curve(outer));
    let hole = null;
    if (kind === 'arch') {
      const F0 = ARCH_FOOT;
      const rx = w / 2 - F0;
      const ry = Math.min(rx * 0.75, h - ARCH_CROWN - 40);
      const cy = ARCH_CROWN + ry;
      const pts = [[w - F0 + 6, h + 46], [w - F0 + 2, h * 0.75 + cy * 0.25]];
      for (let k = 0; k <= 10; k++) {
        const a = (k / 10) * Math.PI;
        pts.push([w / 2 + Math.cos(a) * rx, cy - Math.sin(a) * ry]);
      }
      pts.push([F0 - 2, h * 0.75 + cy * 0.25], [F0 - 6, h + 46]);
      hole = curve(pts);
      body.addPath(hole);
    }
    const fill = lin(0, 0, w * 0.3, h, [[0, ROCK[1]], [0.3, ROCK[2]], [1, mixHex(ROCK[3], SAND[3], 0.3)]]);
    P.add(body, fill, true, { rule: 'evenodd', lw: 1.3, lc: ROCK[4] });
    const clip = body;
    const inBody = { clip, rule: 'evenodd' };
    // the soft beds' tones, alternating (a rosy bed, a pale one, the plain stone), so the face reads as layers
    const TINT = [null, rgba('#f29a80', 0.2), rgba(CAP[1], 0.3)];
    for (let i = 0; i <= beds.length; i++) {
      const y0 = i ? beds[i - 1].y + beds[i - 1].t : 0;
      const y1 = i < beds.length ? beds[i].y : h + 46;
      const tint = TINT[(i + seed) % 3];
      if (tint && y1 > y0) P.detail(rectP(-40, y0, w + 80, y1 - y0), tint, inBody);
    }
    // joints: a few long vertical cracks splitting the face into blocks, shaded in, lit on their east lip
    for (let i = 0; i < Math.max(1, Math.round(w / 150)); i++) {
      const x = col + 26 + r() * (w - col * 2 - 52);
      const b0 = beds[Math.floor(r() * beds.length)];
      if (!b0) break;
      const y0 = b0.y + b0.t;
      const y1 = Math.min(h - 6, y0 + 90 + r() * 160);
      const pts = [];
      for (let y = y0; y <= y1; y += 18) pts.push([x + Math.sin(y / 23 + i) * 2, y]);
      P.detail(poly(ribbon(pts, (u) => 2.6 * Math.sin(Math.PI * Math.min(1, u * 1.2 + 0.08)))), rgba(ROCK[4], 0.32), inBody);
      P.stroke(pts.map(([px, py]) => [px + 3, py]), rgba(ROCK[0], 0.45), 1, inBody);
    }
    // the strata: hard bands standing proud (lit along their tops, a soft shadow tucked under), soft ones between
    for (const { y, t, k } of beds) {
      const wob = (x) => Math.sin(x / 70 + k * 1.7) * 2.5;
      const top = [];
      for (let x = -40; x <= w + 40; x += 24) top.push([x, y + wob(x)]);
      const band = poly([...top, ...top.map(([x, yy]) => [x, yy + t]).reverse()]);
      P.detail(band, lin(0, y, 0, y + t, [[0, BAND[1]], [1, BAND[2]]]), { clip, rule: 'evenodd' });
      P.band(clip, top.map(([x, yy]) => [x, yy + 1]), 2, rgba(BAND[0], 0.9), { rule: 'evenodd' });
      P.band(clip, top.map(([x, yy]) => [x, yy + t + 3]), 5, rgba(ROCK[4], 0.2), { rule: 'evenodd' });
    }
    // desert varnish: darker streaks running down from the top
    for (let i = 0; i < Math.max(2, w / 90); i++) {
      const x = col + 14 + r() * (w - col * 2 - 28);
      const len = 50 + r() * Math.min(200, h * 0.5);
      P.detail(poly(ribbon([[x, 8], [x + (r() - 0.5) * 6, 8 + len * 0.5], [x + (r() - 0.5) * 8, 8 + len]], (u) => (8 + r() * 4) * (1 - u * 0.85))), rgba(ROCK[4], 0.16), { clip, rule: 'evenodd' });
    }
    // a few soft hollows weathered into the face, a lit lip under each
    for (let i = 0; i < Math.max(1, Math.round(w / 220)); i++) {
      const x = col + 30 + r() * (w - col * 2 - 60);
      const y = 70 + r() * Math.max(10, h - 200);
      if (hole && x > ARCH_FOOT - 10 && x < w - ARCH_FOOT + 10 && y > ARCH_CROWN - 20) continue;
      const s = 7 + r() * 8;
      P.detail(curve([[x - s * 1.4, y], [x - s, y - s * 0.9], [x + s * 0.4, y - s * 1.1], [x + s * 1.5, y - s * 0.2], [x + s, y + s * 0.6], [x - s * 0.6, y + s * 0.7]]), lin(0, y - s, 0, y + s, [[0, ROCK[4]], [1, ROCK[3]]]), { clip, rule: 'evenodd', alpha: 0.75 });
      P.band(clip, [[x - s, y + s * 0.8], [x + s, y + s * 0.6]], 2, rgba(ROCK[0], 0.7), { rule: 'evenodd' });
    }
    // cracks
    for (let i = 0; i < Math.max(1, w / 160); i++) {
      const x = col + 20 + r() * (w - col * 2 - 40);
      const y = 30 + r() * (h * 0.6);
      P.stroke([[x, y], [x + 3, y + 12], [x - 1, y + 26], [x + 2, y + 38]], rgba(ROCK[4], 0.35), 1.1, { clip, rule: 'evenodd' });
    }
    // the light from the upper left, the shade on the east side
    P.band(clip, L.map(([x, y]) => [x + 7, y]), 10, rgba('#ffffff', 0.2), { rule: 'evenodd' });
    P.band(clip, R.map(([x, y]) => [x - 10, y]), 20, rgba(ROCK[4], 0.2), { rule: 'evenodd' });
    if (hole) {
      // the opening's inner rim in shade, lit along its lower edges
      const rx = w / 2 - ARCH_FOOT;
      const ry = Math.min(rx * 0.75, h - ARCH_CROWN - 40);
      const rim = [];
      for (let k = 0; k <= 12; k++) {
        const a = (k / 12) * Math.PI;
        rim.push([w / 2 + Math.cos(a) * (rx + 7), ARCH_CROWN + ry - Math.sin(a) * (ry + 7)]);
      }
      P.band(clip, rim, 16, rgba(ROCK[4], 0.24), { rule: 'evenodd' });
      P.band(clip, [[ARCH_FOOT - 8, h], [ARCH_FOOT - 8, ARCH_CROWN + ry]], 10, rgba(ROCK[4], 0.2), { rule: 'evenodd' });
      P.band(clip, [[w - ARCH_FOOT + 8, ARCH_CROWN + ry], [w - ARCH_FOOT + 8, h]], 10, rgba(ROCK[4], 0.26), { rule: 'evenodd' });
    }
    // the hoodoo's cap: a harder slab wider than its column, lit on top, a shadow under its overhang
    if (kind === 'spire') {
      const cap = curve([[2, 0], [w - 2, 0], [w + 4, 12], [w - 6, 30], [w / 2, 34], [6, 30], [-4, 12]]);
      P.add(cap, lin(0, 0, 0, 34, [[0, BAND[0]], [0.4, BAND[1]], [1, BAND[3]]]), true, { lw: 1.3, lc: ROCK[4] });
      P.band(cap, [[0, 26], [w / 2, 30], [w, 26]], 6, rgba(ROCK[4], 0.22));
      P.detail(ell(w * 0.5, 40, w * 0.42, 6), rgba(ROCK[4], 0.22), { clip, rule: 'evenodd' });
    }
    // the sandy top, a soft lip drooping over the edge here and there
    const capTop = curve([[col - 2, 3], [col + 8, -1], [w - col - 8, -1], [w - col + 2, 3], [w - col - 2, 9], [lerp(col, w - col, 0.7), 7], [lerp(col, w - col, 0.4), 10], [col + 4, 8]]);
    P.add(capTop, lin(0, -1, 0, 10, [[0, CAP[0]], [1, CAP[2]]]), true, { lw: 1, lc: CAP[3] });
    // sage tufts at the top's ends (where nobody stands to fight), and rubble at the foot
    for (const x of [col + 14, w - col - 22]) sage(P, x, 2, 0.7 + r() * 0.3, r);
    for (let i = 0; i < Math.max(2, w / 120); i++) {
      const x = -14 + r() * (w + 28);
      if (hole && x > ARCH_FOOT && x < w - ARCH_FOOT) continue;
      const s = 4 + r() * 6;
      const y = h - s * 0.5 + 2;
      P.add(soft([[x - s * 1.5, y + s], [x - s, y - s * 0.6], [x + s * 0.5, y - s * 0.9], [x + s * 1.4, y + s]], s), lin(0, y - s, 0, y + s, [[0, ROCK[1]], [1, ROCK[3]]]), true, { lw: 1, lc: ROCK[4] });
    }
  }, { out: ROCK[4], lw: 1.3 });
}
// A desert sage tuft: soft rounded leaf mounds, silver-green, sitting on (x, y).
function sage(P, x, y, s, r) {
  const parts = [[-9, 7], [0, 10], [9, 7]];
  for (const [dx, rr] of parts) {
    const cx = x + dx * s;
    const R = rr * s;
    P.add(curve([[cx - R, y + 1], [cx - R * 0.9, y - R * 0.6], [cx - R * 0.2, y - R * 1.1], [cx + R * 0.6, y - R * 0.9], [cx + R, y - R * 0.2], [cx + R * 0.9, y + 1]]), lin(0, y - R, 0, y, [[0, SAGE[1]], [1, SAGE[3]]]), true, { lw: 0.9, lc: SAGE[4] });
    P.detail(ell(cx - R * 0.25, y - R * 0.6, R * 0.35, R * 0.18, -0.4), rgba(SAGE[0], 0.7));
  }
  if (r() < 0.5) P.detail(ell(x + 2 * s, y - 10 * s, 1.8 * s, 1.8 * s), '#ffd27a');
}

// The face a rock shows on one side (`side` 'west' or 'east'), in its own units, as its piece draws it: the same seeded
// wander and the same proud bands (a shelf grows out of exactly this edge).
export function rockFace(kind, w, h, seed, side) {
  const r = rng(seed * 31 + 7);
  const col = kind === 'spire' ? 16 : 0;
  const { L, R } = rockSides(w, h, r, col, bedsOf(h, r));
  return side === 'east' ? R : L;
}
// Where a rock's hard bands lie (their tops, down from its top), as its piece draws them: sand trickles off their lips.
export function rockBands(h, seed) {
  return bedsOf(h, rng(seed * 31 + 7)).map((b) => b.y);
}
// A shelf of the same stone jutting out of a rock face. `root` 'left': the rock is to its west and it juts out east;
// 'right' the other way. `prof`: the rock's face where it grows out, [[u, y]] with u measured from the shelf's root end
// (rockFace, moved into the shelf's units): the shelf's root follows that edge exactly, a little into the rock, so it
// covers the rock's outline there and no seam or line shows (one rock, merged).
export function shelfPiece(w, root, prof) {
  return piece(`wc:shelf:${w}:${root}:${prof.map(([u, y]) => `${u},${y}`).join(';')}`, [-40, -8, w + 40, 64], (P) => {
    const m = root === 'left' ? 1 : -1;
    const X = (x) => (m > 0 ? x : w - x);
    const at = (y) => {
      for (let i = 1; i < prof.length; i++) {
        const [u0, y0] = prof[i - 1];
        const [u1, y1] = prof[i];
        if (y >= Math.min(y0, y1) && y <= Math.max(y0, y1)) return lerp(u0, u1, y1 === y0 ? 0 : (y - y0) / (y1 - y0)) - 2;
      }
      return (prof[0]?.[0] ?? 0) - 2;
    };
    const f = at(28) + 2;
    const face = [];
    for (let y = 58; y >= -1; y -= 6) face.push([at(y), y]);
    face.push([at(-1), -1]);
    // a hard bed jutting out flat (its square-ish tip worn soft), its underside stepping back into the face in two
    // softer beds, so it reads as a layer of the rock and not a lump stuck on
    const pts = [[f + 14, -1], [w - 8, -1], [w, 3], [w + 1, 12], [w - 5, 17], [lerp(f, w, 0.62), 19], [lerp(f, w, 0.5), 22], [lerp(f, w, 0.34), 30], [lerp(f, w, 0.22), 33], [f + 12, 44], [f + 6, 52], ...face].map(([x, y]) => [X(x), y]);
    const body = curve(pts);
    const outClip = poly([[X(at(-12) + 1.5), -12], [X(w + 60), -12], [X(w + 60), 70], [X(at(58) + 1.5), 70], ...face.map(([x, y]) => [X(x + 1.5), y]).reverse()]);
    P.add(body, lin(0, 0, 0, 50, [[0, BAND[1]], [0.35, BAND[2]], [1, ROCK[3]]]), true, { lw: 1.3, lc: ROCK[4], lineClip: outClip });
    // the hard bed's lit face, a shadow line under it where the softer bed tucks in
    P.band(body, [[X(f - 30), 13], [X(lerp(f, w, 0.5)), 14], [X(w - 4), 12]], 3, rgba(BAND[0], 0.7));
    P.band(body, [[X(f - 30), 18], [X(lerp(f, w, 0.5)), 19], [X(w - 6), 17]], 4, rgba(ROCK[4], 0.22));
    P.band(body, [[X(f - 30), 32], [X(lerp(f, w, 0.25)), 33]], 4, rgba(ROCK[4], 0.2));
    P.stroke([[X(lerp(f, w, 0.42)), 3], [X(lerp(f, w, 0.44)), 12]], rgba(ROCK[4], 0.35), 1.1);
    const cap = curve([[X(at(-1)), -1], [X(w - 10), -1], [X(w), 4], [X(w - 8), 8], [X(lerp(f, w, 0.5)), 7], [X(at(8)), 8]]);
    P.add(cap, lin(0, -1, 0, 8, [[0, CAP[0]], [1, CAP[2]]]), true, { lw: 1, lc: CAP[3], lineClip: outClip });
    // a sage tuft at its tip
    sage(P, X(w - 22), 1, 0.55, rng(w + Math.round(f)));
  }, { out: ROCK[4], lw: 1.3 });
}

// ---------- the bridges and the climbs ----------
// A rope bridge's deck from x 0 to w at its floor line (y 0): planks lashed side by side, a rope under them, the
// hand ropes sagging from post to post above, hangers down to the planks. (Its posts stand on the rock either end:
// postPiece, planted.)
export function bridgePiece(w) {
  return piece(`wc:bridge:${w}`, [-16, -44, w + 16, 16], (P) => {
    const r = rng(w);
    // the rope the planks are lashed to, running along under them (showing only in the gaps)
    P.stroke([[-6, 5.5], [w + 6, 5.5]], WOOD[4], 2.2);
    for (let x = 1; x < w - 9; x += 13) {
      const t = (r() - 0.5) * 1.2;
      const p = soft([[x, 0 + t * 0.2], [x + 11, 0 - t * 0.2], [x + 11, 7], [x, 7]], 2);
      P.add(p, lin(0, 0, 0, 7, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 0.9, lc: WOOD[4] });
      P.stroke([[x + 2, 2.5], [x + 9, 2.5]], rgba(WOOD[0], 0.7), 1);
    }
    const sag = Math.min(14, w * 0.04);
    for (const dy of [-30, -18]) {
      const line = [];
      for (let k = 0; k <= 16; k++) line.push([lerp(-10, w + 10, k / 16), dy + Math.sin((k / 16) * Math.PI) * sag * (dy === -30 ? 1 : 0.7)]);
      P.stroke(line, WOOD[4], 2.4);
      P.stroke(line.map(([x, y]) => [x, y - 0.6]), '#d8a878', 1.2);
    }
    for (let x = 24; x < w - 14; x += 26) {
      const u = (x + 10) / (w + 20);
      P.stroke([[x, -30 + Math.sin(u * Math.PI) * sag], [x, 1]], rgba(WOOD[4], 0.8), 1.1);
    }
  }, { out: WOOD[4], lw: 1 });
}
// A bridge's end post: a round wooden post (y 0 its floor; planted), rope wound round it, a knob on top.
export function postPiece() {
  return piece('wc:post', [-8, -42, 8, 8], (P) => {
    const p = soft([[-4, 6], [-4.5, -30], [-3, -35], [3, -35], [4.5, -30], [4, 6]], 3);
    P.add(p, lin(-4, 0, 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.add(ell(0, -36, 5, 3.6), WOOD[2], true, { lw: 1, lc: WOOD[4] });
    for (const y of [-28, -24, -20]) P.stroke([[-4.5, y], [4.5, y - 1.5]], '#c49466', 1.6);
  }, { out: WOOD[4], lw: 1 });
}
// A ladder from y 0 (its top, hooked over the edge) down to `len` (its foot, planted).
export function ladderPiece(len) {
  return piece(`wc:ladder:${len}`, [-14, -14, 14, len + 6], (P) => {
    for (const s of [-1, 1]) {
      const rail = poly(ribbon([[s * 9, -8], [s * 9.4, len * 0.5], [s * 9, len + 4]], () => 4, { caps: true }));
      P.add(rail, lin(s * 9 - 2, 0, s * 9 + 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[4] });
    }
    for (let y = 8; y < len - 2; y += 17) {
      P.add(soft([[-9, y - 1.6], [9, y - 1.6], [9, y + 1.6], [-9, y + 1.6]], 1.6), WOOD[2], true, { lw: 0.8, lc: WOOD[4] });
      for (const s of [-1, 1]) P.stroke([[s * 11, y - 3], [s * 7, y + 3]], '#d8aa78', 1.2);
    }
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the bellows (the Kids' homemade wind) ----------
// Its wooden cradle on the floor (y 0; planted).
export function cradlePiece() {
  return piece('wc:cradle', [-84, -34, 84, 8], (P) => {
    const p = soft([[-76, 6], [-72, -22], [72, -22], [76, 6]], 6);
    P.add(p, lin(0, -22, 0, 6, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2, lc: WOOD[4] });
    P.band(p, [[-70, -18], [70, -18]], 3, rgba(WOOD[0], 0.7));
    for (const x of [-50, 0, 50]) P.stroke([[x, -20], [x, 4]], rgba(WOOD[4], 0.3), 1.2);
    for (const x of [-64, 64]) P.detail(ell(x, -8, 2, 2), WOOD[4]);
  }, { out: WOOD[4], lw: 1.2 });
}
// Its leather sides: the pleated folds behind the front board (scaled as it squeezes).
export function leatherPiece() {
  return piece('wc:leather', [-100, -210, 100, 4], (P) => {
    const pts = [];
    for (let k = 0; k <= 8; k++) {
      const u = k / 8;
      const y = lerp(-174, -26, u);
      const half = 18 + Math.sin(u * Math.PI * 0.92) * 70;
      pts.push([-half - (k % 2 ? 14 : 4), y]);
    }
    const right = pts.map(([x, y]) => [-x, y]).reverse();
    const p = curve([...pts, [0, -18], ...right, [0, -178]]);
    P.add(p, lin(0, -200, 0, -20, [[0, RED[2]], [1, RED[3]]]), true, { lw: 1.2, lc: '#8a4436' });
    for (let k = 1; k < 8; k++) {
      const u = k / 8;
      const y = lerp(-174, -26, u);
      const half = 18 + Math.sin(u * Math.PI * 0.92) * 70;
      P.stroke([[-half - 10, y], [-half + 6, y + 4]], rgba('#7a3a2e', 0.4), 1.4, { clip: p });
      P.stroke([[half + 10, y], [half - 6, y + 4]], rgba('#7a3a2e', 0.4), 1.4, { clip: p });
    }
  }, { out: '#8a4436', lw: 1.2 });
}
// Its front board (a big wooden teardrop, nozzle up), its brass nozzle, its lettering, a sticking-plaster patch.
export function boardPiece() {
  return piece(`wc:board:${F()}`, [-90, -262, 90, 4], (P) => {
    const p = curve([[0, -204], [42, -170], [76, -100], [72, -40], [40, -20], [-40, -20], [-72, -40], [-76, -100], [-42, -170]]);
    P.add(p, lin(-60, -200, 40, -20, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.3, lc: WOOD[4] });
    for (const x of [-40, -14, 12, 38]) P.stroke([[x, -180 + Math.abs(x) * 0.9], [x + 2, -26]], rgba(WOOD[4], 0.22), 1.2, { clip: p });
    P.band(p, [[-60, -120], [-40, -170], [-6, -196]], 6, rgba('#ffffff', 0.3));
    // iron straps, nailed
    for (const y of [-60, -150]) {
      const half = y === -60 ? 66 : 50;
      P.add(soft([[-half, y - 4], [half, y - 4], [half, y + 4], [-half, y + 4]], 3), '#b8aaa4', true, { lw: 0.9, lc: '#7a6a6a', clip: p });
      for (const x of [-half + 8, 0, half - 8]) P.detail(ell(x, y, 1.8, 1.8), '#6a5a5a');
    }
    // the nozzle
    const nz = soft([[-9, -196], [-6, -250], [6, -250], [9, -196]], 4);
    P.add(nz, lin(-9, 0, 9, 0, [[0, '#fff0b8'], [0.5, '#e8c870'], [1, '#b8904a']]), true, { lw: 1.1, lc: '#8a6a3a' });
    P.add(ell(0, -251, 7.5, 2.6), '#6a4a3a', true, { lw: 1, lc: '#8a6a3a' });
    // the words, and the patch where it leaks
    letterWords(P, 0, -112, 'HOMEMADE', 'wcHome', 104);
    letterWords(P, 0, -90, 'WIND', 'wcHomeBig', 96);
    const patch = soft([[30, -132], [48, -139], [54, -126], [36, -119]], 3);
    P.add(patch, '#ffe6cc', true, { lw: 0.8, lc: '#c8a080' });
    P.stroke([[36, -129], [48, -127]], rgba('#c8a080', 0.8), 0.8);
  }, { out: WOOD[4], lw: 1.3 });
}
// A handle sticking out of the board's side (its root at 0,0), a round knob on its end: the Kids headbutt it.
export function handlePiece(s) {
  return piece(`wc:handle:${s}`, [-74, -14, 74, 14], (P) => {
    const p = poly(ribbon([[0, 0], [s * 30, -3], [s * 58, -6]], () => 7));
    P.add(p, lin(0, -4, 0, 4, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    P.add(ell(s * 62, -7, 7, 7), rad(s * 60, -9, 8, [[0, '#fff0c8'], [1, '#d8a060']]), true, { lw: 1, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the souvenir stall ----------
// Its counter (planted, y 0 the floor), poles, front sign and price chalkboard.
export function stallPiece(wind) {
  return piece(`wc:stall:${wind ? 1 : 0}:${F()}`, [-100, -150, 100, 8], (P) => {
    for (const x of [-84, 84]) P.add(soft([[x - 4, 6], [x - 4, -130], [x + 4, -130], [x + 4, 6]], 3), lin(x - 4, 0, x + 4, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    const c = soft([[-90, 6], [-90, -58], [90, -58], [90, 6]], 6);
    P.add(c, lin(0, -58, 0, 6, [[0, '#cfe6ff'], [1, '#8ab6e0']]), true, { lw: 1.2, lc: '#5a7aa0' });
    for (let x = -70; x < 90; x += 36) P.detail(rectP(x, -56, 16, 62), rgba('#ffffff', 0.35), { clip: c });
    const top = soft([[-96, -58], [-96, -66], [96, -66], [96, -58]], 3);
    P.add(top, lin(0, -66, 0, -58, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1, lc: WOOD[4] });
    letterSign(P, 0, -32, wind ? 'FRESH CANYON WIND' : 'GENUINE CANYON WIND', 'wcStall', 150);
    letterWords(P, 0, -12, wind ? '(now free, outside)' : '(bottled before it stopped)', 'wcSmall', 160);
    // the chalkboard on the counter's end: today's prices
    // (it stands on the counter, leaning back on its little easel leg)
    P.stroke([[-50, -100], [-36, -66]], WOOD[3], 2.2);
    const cb = soft([[-84, -104], [-30, -104], [-30, -66], [-84, -66]], 4);
    P.add(cb, '#5e7266', true, { lw: 1.2, lc: WOOD[3] });
    letterWords(P, -57, -94, 'Breeze 20g', 'wcChalk', 48);
    letterWords(P, -57, -84, 'Gust 50g', 'wcChalk', 48);
    letterWords(P, -57, -74, wind ? 'Gale: back!' : 'Gale: sold out', 'wcChalk', 48);
  }, { out: WOOD[4], lw: 1.2 });
}
// Its striped awning (the top edge at y 0), scalloped along the front.
export function awningPiece() {
  return piece('wc:awning', [-110, -10, 110, 34], (P) => {
    const n = 6;
    for (let k = 0; k < n; k++) {
      const x0 = -104 + (k * 208) / n;
      const x1 = x0 + 208 / n;
      const p = curve([[x0, 0], [x1, 0], [x1, 18], [lerp(x0, x1, 0.5), 28], [x0, 18]]);
      P.add(p, k % 2 ? lin(0, 0, 0, 28, [[0, '#ffffff'], [1, '#f2e6dc']]) : lin(0, 0, 0, 28, [[0, '#9cd0ff'], [1, '#5a9ad8']]), true, { lw: 1, lc: '#5a7aa0' });
    }
    P.add(soft([[-108, -6], [108, -6], [108, 2], [-108, 2]], 3), WOOD[2], true, { lw: 1, lc: WOOD[4] });
  }, { out: '#5a7aa0', lw: 1 });
}
// A corked jar of canyon wind (its foot at y 0): a pale swirl inside, a paper label.
export function jarPiece(k) {
  return piece(`wc:jar:${k}`, [-12, -34, 12, 2], (P) => {
    const p = soft([[-9, 0], [-10, -20], [-6, -26], [6, -26], [10, -20], [9, 0]], 5);
    P.add(p, lin(-10, 0, 10, 0, [[0, '#eef8ff'], [1, '#c4ddf2']]), true, { lw: 1, lc: '#7a9ab8' });
    P.stroke([[-4, -8], [-1, -14], [4, -12], [2, -6], [-2, -9]], rgba('#ffffff', 0.9), 1.4);
    P.add(soft([[-5, -26], [5, -26], [5, -32], [-5, -32]], 2), '#c89a6a', true, { lw: 0.9, lc: WOOD[4] });
    P.detail(soft([[-7, -18], [7, -18], [7, -12], [-7, -12]], 1.5), ['#ffe6a8', '#ffd0d8', '#d8f0c8'][k % 3]);
    P.band(p, [[-6, -22], [-7, -4]], 2, rgba('#ffffff', 0.7));
  }, { out: '#7a9ab8', lw: 1 });
}
// The lantern hung from the stall's pole (its hook at y 0).
export function stallLampPiece() {
  return piece('wc:stalllamp', [-10, -2, 10, 30], (P) => {
    P.stroke([[0, 0], [0, 6]], WOOD[4], 1.2);
    P.add(soft([[-6, 6], [6, 6], [7, 22], [-7, 22]], 3), lin(0, 6, 0, 22, [[0, '#fff2c0'], [1, '#ffc870']]), true, { lw: 1, lc: '#8a6a3a' });
    P.add(soft([[-8, 4], [8, 4], [6, 8], [-6, 8]], 2), '#7a5a48', true, { lw: 0.8, lc: '#5a4238' });
    P.add(soft([[-8, 22], [8, 22], [6, 26], [-6, 26]], 2), '#7a5a48', true, { lw: 0.8, lc: '#5a4238' });
  }, { out: '#8a6a3a', lw: 1 });
}

// ---------- the banner across the arch ----------
// From x 0 to w (its two ropes' ends tied at y 0), the cloth hanging limp, its words drooping with it (or, with the
// wind back, pulled taut and billowing).
export function bannerPiece(w, wind) {
  return piece(`wc:banner:${w}:${wind ? 1 : 0}:${F()}`, [-10, -10, w + 10, 140], (P) => {
    const sag = wind ? 10 : 58;
    const at = (u) => [lerp(26, w - 26, u), 8 + Math.sin(u * Math.PI) * sag];
    const N = 24;
    const top = Array.from({ length: N + 1 }, (_, i) => at(i / N));
    const bottom = top.map(([x, y], i) => [x + (wind ? 0 : Math.sin(i * 1.3) * 2), y + 46 + (wind ? Math.sin(i * 0.9) * 5 : Math.sin(i * 0.8) * 3)]);
    P.stroke([[0, 0], ...top.slice(0, 2)], WOOD[4], 2);
    P.stroke([top[N - 1], top[N], [w, 0]], WOOD[4], 2);
    const cloth = poly([...top, ...bottom.reverse()]);
    P.add(cloth, lin(0, 0, 0, 120, [[0, CLOTH[0]], [1, CLOTH[2]]]), true, { lw: 1.2, lc: CLOTH[3] });
    // folds where it sags (or ripples, flying)
    for (let i = 2; i < N - 1; i += 3) {
      const [x, y] = top[i];
      P.stroke([[x, y + 4], [x + (wind ? 6 : 1), y + 42]], rgba(CLOTH[3], 0.4), 1.4, { clip: cloth });
    }
    P.band(cloth, top.map(([x, y]) => [x, y + 4]), 3, rgba(RED[2], 0.8));
    P.band(cloth, top.map(([x, y]) => [x, y + 41]), 3, rgba(RED[2], 0.8));
    // the words, each letter set along the droop
    const text = 'WINDIEST SPOT ON THE ISLAND!';
    for (let i = 0; i < text.length; i++) {
      if (text[i] === ' ') continue;
      const u = 0.04 + ((i + 0.5) / text.length) * 0.92;
      const [x, y] = at(u);
      const [x2, y2] = at(Math.min(1, u + 0.01));
      const ang = Math.atan2(y2 - y, x2 - x);
      P.items.push({ line: false, draw: (ctx) => {
        ctx.save();
        ctx.translate(x, y + 24);
        ctx.rotate(ang);
        ctx.font = `800 normal 23px "Fraunces", Georgia, serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = '#fff6ea';
        ctx.strokeText(text[i], 0, 0);
        ctx.fillStyle = RED[3];
        ctx.fillText(text[i], 0, 0);
        ctx.restore();
      } });
    }
  }, { out: CLOTH[3], lw: 1.2 });
}

// ---------- the wind forecast board ----------
// On two posts (planted, y 0 the floor): WIND FORECAST, today's and tomorrow's, painted in a weatherman's hand.
export function forecastPiece(wind) {
  return piece(`wc:forecast:${wind ? 1 : 0}:${F()}`, [-104, -150, 104, 8], (P) => {
    for (const x of [-70, 70]) P.add(soft([[x - 5, 6], [x - 5, -80], [x + 5, -80], [x + 5, 6]], 3), lin(x - 5, 0, x + 5, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    const b = soft([[-96, -140], [96, -140], [96, -66], [-96, -66]], 10);
    P.add(b, lin(0, -140, 0, -66, [[0, '#7ab0e8'], [1, '#4a80c0']]), true, { lw: 1.3, lc: '#2f5f9a' });
    P.band(b, [[-90, -136], [90, -136]], 3, rgba('#ffffff', 0.4));
    letterWords(P, 0, -124, 'WIND FORECAST', 'wcForecast', 170);
    letterWords(P, -40, -102, 'TODAY', 'wcChalk', 70);
    letterWords(P, -40, -82, 'TOMORROW', 'wcChalk', 70);
    letterWords(P, 44, -82, wind ? 'WINDY!!' : 'also none', 'wcChalk', 80);
    // a little sun drawn in the corner, sweating
    P.add(ell(80, -102, 7, 7), '#ffd86a', true, { lw: 0.9, lc: '#c89040' });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      P.stroke([[80 + Math.cos(a) * 9, -102 + Math.sin(a) * 9], [80 + Math.cos(a) * 12, -102 + Math.sin(a) * 12]], '#ffd86a', 1.6);
    }
  }, { out: '#2f5f9a', lw: 1.3 });
}
// The card hung on today's row (its hook at y 0): NONE (or, with the wind back, WINDY!).
export function cardPiece(wind) {
  return piece(`wc:card:${wind ? 1 : 0}:${F()}`, [-34, -2, 34, 26], (P) => {
    P.stroke([[-18, 0], [-22, 6]], WOOD[4], 1);
    P.stroke([[18, 0], [22, 6]], WOOD[4], 1);
    const c = soft([[-30, 5], [30, 5], [30, 23], [-30, 23]], 4);
    P.add(c, wind ? '#d8f4c0' : '#fff2dc', true, { lw: 1, lc: wind ? '#5a9a5a' : '#c88a5a' });
    letterWords(P, 0, 14.5, wind ? 'WINDY!' : 'NONE', 'wcCard', 54);
  }, { out: '#c88a5a', lw: 1 });
}

// ---------- the windsock ----------
export function sockPolePiece() {
  // the pole, a short arm off its top to the east: the sock hangs from the arm's hoop, clear of the pole
  return piece('wc:sockpole', [-6, -88, 22, 8], (P) => {
    P.add(soft([[-1, -79.5], [15, -80.5], [15, -76.5], [-1, -75.5]], 1.5), lin(0, -81, 0, -76, [[0, '#e8e4ec'], [1, '#a8a0b0']]), true, { lw: 0.9, lc: '#7a7088' });
    P.add(soft([[-2.5, 6], [-2.5, -80], [2.5, -80], [2.5, 6]], 2), lin(-3, 0, 3, 0, [[0, '#e8e4ec'], [1, '#a8a0b0']]), true, { lw: 0.9, lc: '#7a7088' });
    P.add(soft([[-3.5, -79], [-3, -85], [3, -85], [3.5, -79]], 3), '#ff9a7a', true, { lw: 0.9, lc: RED[3] });
  }, { out: '#7a7088', lw: 1 });
}
// The sock from its ring (at 0,0): limp, hanging straight down; flying, out east.
export function sockPiece(wind) {
  return piece(`wc:sock:${wind ? 1 : 0}`, [-12, -14, 56, 60], (P) => {
    const line = wind ? [[0, 0], [18, 2], [36, 6], [50, 10]] : [[0, 0], [3, 15], [4, 29], [2, 42]];
    const p = poly(ribbon(line, (u) => 13 - u * 7));
    P.add(p, '#ffffff', true, { lw: 1, lc: RED[3] });
    for (const u of [0.15, 0.5, 0.82]) {
      const i = u * (line.length - 1);
      const a = line[Math.floor(i)];
      const b = line[Math.min(line.length - 1, Math.floor(i) + 1)];
      const c = [lerp(a[0], b[0], i % 1), lerp(a[1], b[1], i % 1)];
      P.detail(ell(c[0], c[1], wind ? 4 : 8, wind ? 8 : 4), RED[2], { clip: p });
    }
    P.add(ell(0, 0, wind ? 2.5 : 7, wind ? 7 : 2.5), '#c8c0d0', true, { lw: 0.9, lc: '#7a7088' });
  }, { out: RED[3], lw: 1 });
}

// ---------- the windmill ----------
// Its lattice tower (planted, y 0 its rock top), the hub at the top (TOWER_H up), the walking wheel's frame beside it.
export const TOWER_H = 150;
export const WHEEL = { dx: -78, up: 40, r: 34 };
export function towerPiece() {
  return piece('wc:tower', [-124, -TOWER_H - 16, 50, 8], (P) => {
    // a boarded smock tower, tapering to the cap (solid, so the sails sweep across it cleanly), trim bands, a door, a
    // round window
    const body = soft([[-34, 6], [34, 6], [13, -TOWER_H + 4], [-13, -TOWER_H + 4]], 4);
    P.add(body, lin(-34, 0, 34, 0, [[0, WOOD[1]], [0.55, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    for (let k = -3; k <= 3; k++) P.stroke([[k * 9.4, 6], [k * 3.6, -TOWER_H + 6]], rgba(WOOD[4], 0.28), 1, { clip: body });
    P.band(body, [[-30, 0], [-11, -TOWER_H + 8]], 6, rgba('#ffffff', 0.25));
    for (const y of [-52, -104]) {
      const half = lerp(34, 13, -y / TOWER_H) + 2;
      P.add(soft([[-half, y - 3], [half, y - 3], [half, y + 3], [-half, y + 3]], 2), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
    }
    P.add(soft([[-8, 6], [8, 6], [8, -16], [5, -23], [-5, -23], [-8, -16]], 3), lin(0, -23, 0, 6, [[0, WOOD[4]], [1, '#5a3e30']]), true, { lw: 0.9, lc: '#5a3e30' });
    P.add(soft([[-5, -78], [0, -83], [5, -78], [5, -72], [0, -67], [-5, -72]], 3), '#ffe8b8', true, { lw: 0.9, lc: WOOD[4] });
    // the hub's housing, a little roof
    const house = soft([[-14, -TOWER_H + 6], [14, -TOWER_H + 6], [14, -TOWER_H - 10], [-14, -TOWER_H - 10]], 4);
    P.add(house, lin(0, -TOWER_H - 10, 0, -TOWER_H + 6, [[0, '#ffe0d0'], [1, '#e0a88a']]), true, { lw: 1, lc: WOOD[4] });
    // the walking wheel's frame: an A-frame and the drive belt up to the hub
    const { dx, up, r } = WHEEL;
    for (const s of [-1, 1]) P.add(poly(ribbon([[dx + s * 24, 6], [dx, -up]], () => 5)), WOOD[2], true, { lw: 0.9, lc: WOOD[4] });
    P.stroke([[dx, -up - r + 4], [-6, -TOWER_H]], rgba('#8a6a5a', 0.85), 1.6);
    P.stroke([[dx + 6, -up - r + 6], [4, -TOWER_H + 2]], rgba('#8a6a5a', 0.85), 1.6);
  }, { out: WOOD[4], lw: 1 });
}
// The sails, round their hub at (0,0) (turned by the caller).
export function sailsPiece() {
  return piece('wc:sails', [-76, -76, 76, 76], (P) => {
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * TAU;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const T = ([x, y]) => [x * ca - y * sa, x * sa + y * ca];
      P.add(poly([[6, -2], [70, -2], [70, 2], [6, 2]].map(T)), WOOD[3], true, { lw: 0.8, lc: WOOD[4] });
      const sail = soft([[16, 2], [70, 2], [68, 16], [18, 14]].map(T), 3);
      P.add(sail, k % 2 ? '#fff6ea' : '#ffe0d0', true, { lw: 1, lc: '#c8a088' });
      P.stroke([[30, 3], [30, 14]].map(T), rgba('#c8a088', 0.6), 0.9);
      P.stroke([[46, 3], [46, 15]].map(T), rgba('#c8a088', 0.6), 0.9);
    }
    P.add(ell(0, 0, 7, 7), rad(-2, -2, 8, [[0, '#ffe0c0'], [1, RED[2]]]), true, { lw: 1, lc: RED[3] });
  }, { out: WOOD[4], lw: 1 });
}
// The walking wheel (round its axle at 0,0; turned by the caller): a slatted wooden ring the Kid walks inside.
export function wheelPiece() {
  const { r } = WHEEL;
  return piece('wc:wheel', [-r - 6, -r - 6, r + 6, r + 6], (P) => {
    const ring = new Path2D();
    ring.addPath(ell(0, 0, r, r));
    ring.addPath(ell(0, 0, r - 6, r - 6));
    P.add(ring, lin(0, -r, 0, r, [[0, WOOD[1]], [1, WOOD[3]]]), true, { rule: 'evenodd', lw: 1, lc: WOOD[4] });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      P.stroke([[Math.cos(a) * 4, Math.sin(a) * 4], [Math.cos(a) * (r - 4), Math.sin(a) * (r - 4)]], rgba(WOOD[3], 0.5), 1.4);
    }
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * TAU;
      P.stroke([[Math.cos(a) * (r - 6), Math.sin(a) * (r - 6)], [Math.cos(a) * r, Math.sin(a) * r]], rgba(WOOD[4], 0.6), 1);
    }
    P.add(ell(0, 0, 4, 4), '#b8aaa4', true, { lw: 0.9, lc: '#7a6a6a' });
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the doors ----------
// The wind-chime gate to Petal Meadow (y 0 its floor; planted): two posts and a curved crossbeam; the chimes hang from
// it (drawn live). Its opening shows the meadow (chimesOpening, meadowPeekPiece).
export const CHIME_XS = [-22, -8, 8, 22];
export function chimesGatePiece() {
  return piece('wc:chimesgate', [-56, -150, 56, 8], (P) => {
    for (const s of [-1, 1]) P.add(soft([[s * 34 - 6, 6], [s * 34 - 6, -118], [s * 34 + 6, -118], [s * 34 + 6, 6]], 4), lin(s * 34 - 6, 0, s * 34 + 6, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1, lc: WOOD[4] });
    const beam = curve([[-50, -112], [-30, -132], [0, -138], [30, -132], [50, -112], [50, -102], [30, -122], [0, -128], [-30, -122], [-50, -102]]);
    P.add(beam, lin(0, -138, 0, -102, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1, lc: WOOD[4] });
    for (const s of [-1, 1]) {
      P.add(ell(s * 34, -60, 9, 4), SAGE[2], true, { lw: 0.8, lc: SAGE[4] });
      P.detail(ell(s * 34 + 4, -63, 2.2, 2.2), '#ffb0c8');
    }
  }, { out: WOOD[4], lw: 1.1 });
}
export function chimesOpening(x, y) {
  const p = new Path2D();
  p.moveTo(x - 28, y + 1);
  p.lineTo(x - 28, y - 86);
  p.quadraticCurveTo(x - 28, y - 118, x, y - 120);
  p.quadraticCurveTo(x + 28, y - 118, x + 28, y - 86);
  p.lineTo(x + 28, y + 1);
  p.closePath();
  return p;
}
// The view of Petal Meadow through the gate: a soft green hill, flowers, a blue sky.
export function meadowPeekPiece() {
  return piece('wc:meadow:peek', [-40, -130, 40, 4], (P) => {
    P.detail(rectP(-40, -130, 80, 134), lin(0, -130, 0, 0, [[0, '#cfe8ff'], [1, '#f2fbe8']]));
    P.detail(curve([[-44, 2], [-44, -40], [-10, -58], [30, -48], [44, -36], [44, 2]]), lin(0, -58, 0, 0, [[0, '#bfe6a8'], [1, '#8cc888']]));
    P.detail(curve([[-44, 2], [-44, -18], [0, -28], [44, -16], [44, 2]]), '#a8d890');
    const r = rng(5);
    for (let k = 0; k < 9; k++) P.detail(ell(-34 + r() * 68, -6 - r() * 26, 2.2, 2.2), ['#ffb0c8', '#fff2a0', '#ffffff'][k % 3]);
  }, { out: INK, lw: 1 });
}
// A chime tube (its string's top at 0,0).
export function chimePiece(len) {
  return piece(`wc:chime:${len}`, [-4, -2, 4, len + 4], (P) => {
    P.stroke([[0, 0], [0, 8]], rgba('#8a7a8a', 0.8), 0.8);
    P.add(soft([[-2.2, 8], [2.2, 8], [2.2, len], [-2.2, len]], 2), lin(-2, 0, 2, 0, [[0, '#ffffff'], [1, '#c8c4d8']]), true, { lw: 0.8, lc: '#8a8aa0' });
  }, { out: '#8a8aa0', lw: 0.8 });
}
// The cave mouth to Rootwood Hollow (y 0 the floor; planted): a rim of rounded stones round a dark doorway, old roots
// curling over it from the rock.
export function cavePiece() {
  return piece('wc:cave', [-92, -170, 92, 8], (P) => {
    const rim = curve([[-84, 6], [-82, -70], [-62, -134], [0, -158], [62, -134], [82, -70], [84, 6]]);
    P.add(rim, lin(0, -158, 0, 6, [[0, ROCK[2]], [1, ROCK[3]]]), true, { lw: 1.3, lc: ROCK[4] });
    const r = rng(9);
    for (let k = 0; k <= 9; k++) {
      const a = Math.PI + (k / 9) * Math.PI;
      const x = Math.cos(a) * 66;
      const y = -6 + Math.sin(a) * 136;
      const s = 9 + r() * 4;
      P.add(soft([[x - s, y + s * 0.6], [x - s * 0.7, y - s * 0.7], [x + s * 0.6, y - s * 0.8], [x + s, y + s * 0.5]], s * 0.8), lin(0, y - s, 0, y + s, [[0, ROCK[1]], [1, ROCK[3]]]), true, { lw: 1, lc: ROCK[4] });
    }
    const mouth = curve([[-56, 6], [-54, -64], [-40, -112], [0, -128], [40, -112], [54, -64], [56, 6]]);
    P.add(mouth, lin(0, -128, 0, 6, [[0, '#4a2e48'], [0.6, '#5a3a58'], [1, '#6a4a62']]), true, { lw: 1.2, lc: '#5a3a4a' });
    P.band(mouth, [[-50, -40], [-34, -100], [0, -118]], 8, rgba('#000000', 0.18));
    // the roots, creeping down the rim (never across the mouth's edge), a rootlet dangling in at the side
    for (const [s, lift] of [[-1, 0], [1, 10]]) {
      const line = [[s * 72, -148 + lift], [s * 64, -118], [s * 71, -78], [s * 65, -36], [s * 71, 6]];
      P.add(poly(ribbon(line, (u) => 8 - u * 3)), lin(0, -150, 0, 0, [[0, '#c8a080'], [1, '#8a6a50']]), true, { lw: 1, lc: '#6a4e40' });
      P.add(poly(ribbon([[s * 64, -96], [s * 42, -92], [s * 32, -80]], (u) => 4.5 - u * 3)), '#b08868', true, { lw: 0.9, lc: '#6a4e40' });
    }
  }, { out: ROCK[4], lw: 1.3 });
}
// The road to Ember Crag (y 0 its rock top; planted): a signpost pointing east, and two boulders either side of the
// road dipping away.
export function roadPiece() {
  return piece(`wc:road:${F()}`, [-96, -110, 50, 8], (P) => {
    P.add(soft([[-64, 6], [-64, -86], [-56, -86], [-56, 6]], 3), lin(-64, 0, -56, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    letterSign(P, -40, -76, 'Ember Crag  →', 'wcRoad', 80);
    letterSign(P, -66, -52, '← Petal Meadow', 'wcRoad', 76);
    for (const [x, s] of [[-80, 14], [36, 12]]) P.add(soft([[x - s * 1.4, 6], [x - s, -s * 1.1], [x + s * 0.4, -s * 1.4], [x + s * 1.4, -s * 0.2], [x + s * 1.2, 6]], s), lin(0, -s * 1.4, 0, 6, [[0, ROCK[1]], [1, ROCK[3]]]), true, { lw: 1.1, lc: ROCK[4] });
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the gathering spots' places ----------
// A prickly pear (y 0 its floor; planted): round pads, soft little pink fruit, no sharp spines.
export function pearPiece(seed) {
  return piece(`wc:pear:${seed}`, [-36, -76, 36, 8], (P) => {
    const r = rng(seed);
    const pads = [[0, -20, 14, 22, 0], [-16, -44, 11, 15, -0.45], [15, -48, 11, 15, 0.4], [-2, -62, 9, 12, 0.1]];
    for (const [x, y, rx, ry, a] of pads) {
      P.add(ell(x, y, rx, ry, a), lin(x - rx, y - ry, x + rx, y + ry, [[0, '#b8e0a4'], [1, '#6aa47a']]), true, { lw: 1, lc: '#4e8462' });
      for (let k = 0; k < 4; k++) P.detail(ell(x + (r() - 0.5) * rx, y + (r() - 0.5) * ry, 1, 1), rgba('#ffffff', 0.7));
    }
    P.add(ell(0, 4, 18, 8), '#8ac08a', false);
    for (const [x, y] of [[-24, -56], [24, -60], [-6, -74]]) P.add(soft([[x - 4, y + 3], [x - 3, y - 3], [x + 3, y - 4], [x + 4, y + 3]], 3), '#ff9ab8', true, { lw: 0.8, lc: '#c8607a' });
  }, { out: '#4e8462', lw: 1 });
}
