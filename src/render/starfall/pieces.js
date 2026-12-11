// Starfall Heights' pieces (index.js places them where layout.js says), every one drawn new for the Heights (the
// player, 2026-12-06: "never reuse props and drawings for now, always create new hd ones"). The Moon, In for Repairs
// (2026-12-11): the real moon up on two red bottle jacks in a workshop on the clouds under the night sky, its phases
// painted on by hand. The pieces: the moon (cream, cratered, its east half wet dark paint with a dashed wet-paint phase
// line, the hatch open on its front, its crown flattened to stand on), the jacks, the scaffold decks on their posts,
// the boards across the moon's face on brackets, the scaffold ladders (the painter's spattered), the cloud floor, the
// three ways out, the paint pots, the moon-paint puddle, the board, the timber stack, the net hook and the star
// lantern on the crown, the hatch's door and its TEMPORARY BULB board, the lambs' cradle, the work lamps and the Sky
// Whale. Each is painted once (bossart/kit.js pieces) at the softer standard: thin soft outlines in each thing's own
// tone (never near-black), small detail without outlines, every end a blunt round nose. Local y 0 is the floor line;
// whatever stands on a floor runs on below it so the painter can plant it. The light: soft moonlight from the upper
// west, warm work-lamp light under the decks.
import { TAU, poly, ell, lin, rad, rgba, mixHex, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { DECK, HATCH, moonUnder } from './layout.js';
// (a stroke along a drawn path, a curve(); the Painter's own stroke() takes points)
// A shape whose first and last points stand on a floor (an arch's feet, a hatch's sill), its corners there kept square
// (soft() rounds every corner: a foot rounded off tapers to a thin point).
const feet = (pts) => {
  const [a, b] = [pts[0], pts[pts.length - 1]];
  const s = Math.sign(b[0] - a[0]) || 1;
  return [[a[0], a[1] - 1], ...pts.slice(1, -1), [b[0], b[1] - 1], b, [b[0] - s, b[1]], [a[0] + s, a[1]], a];
};
// A short stroke with round ends, as a shape (a glint, a streak).
const capsule = (ax, ay, bx, by, r) => {
  const d = Math.hypot(bx - ax, by - ay) || 1;
  const [nx, ny] = [(-(by - ay) / d) * r, ((bx - ax) / d) * r];
  return soft([[ax + nx, ay + ny], [bx + nx, by + ny], [bx - nx, by - ny], [ax - nx, ay - ny]], r);
};
const strokePath = (P, path, col, w, o = {}) => P.items.push({ path, line: false, strokeOnly: col, slw: w, ...o });

// the Heights' own colours, light to deep
export const MOON = ['#fffef6', '#fff8de', '#fdeec0', '#f2dca0', '#dcc084', '#b89c68'];
export const PAINT = ['#9890d8', '#6c64b4', '#4c4594', '#39337a', '#2a2662', '#1e1b4a'];
export const WOOD = ['#fff3de', '#f2d4a2', '#dcae76', '#b8864e', '#8c6440', '#68492f'];
export const RED = ['#ffe6e0', '#ffa294', '#ee6a62', '#c84a50', '#9a3644'];
export const STEEL = ['#ffffff', '#eef0fa', '#cdd2e6', '#a4abca', '#7c84a6', '#5c6488'];
export const CLOUD = ['#ffffff', '#f4f0ff', '#e4dcfa', '#cec2f0', '#ae9eda', '#8c7cc0'];
export const TIN = ['#f8f8fc', '#e0e2ee', '#c0c4d8', '#9a9eba', '#767a9a'];
export const BRASS = ['#fff6d4', '#f6df98', '#ddb862', '#b48c42', '#86662e'];
export const LAMP = ['#fffbe8', '#ffeeb4', '#ffd676', '#f4b04a'];
export const WHALE = ['#e8eeff', '#bcc8f4', '#8c9ee0', '#6676c4', '#4a56a0', '#363e7e'];
export const BELLY = ['#fffdf8', '#f6f0ff', '#e2daf6', '#c6bce6'];
export const GARDEN = ['#f4fbe4', '#cdeaa6', '#96cc7a', '#6aa860', '#4e8a52'];
export const PETAL = ['#fff2f6', '#ffd0e0', '#f8a6c4', '#dc7aa2'];
export const CHALK = ['#5a6a7a', '#465566', '#34404e'];
export const box = (x, y, w, h, r = 3) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const sideLit = (x0, x1, R, a = 1, b = 3) => lin(x0, 0, x1, 0, [[0, R[a]], [0.55, R[a + 1]], [1, R[b]]]);
// a short stable hash of a long key (the layout's)
export const hashOf = (s) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
};
const H = (L) => (L.HASH ??= hashOf(L.key));
// a bolt head: a small domed circle, lit on top
function bolt(P, x, y, r = 2.2, C = STEEL) {
  P.add(ell(x, y, r, r), rad(x - r * 0.3, y - r * 0.3, r * 1.4, [[0, C[1]], [1, C[3]]]), true, { lw: 0.6, lc: C[5] ?? C[4] });
}
// a lashing: a few turns of rope round a joint
function lashing(P, x, y, w, h) {
  for (let k = 0; k < 3; k++) {
    const yy = y + (k - 1) * (h / 3);
    P.add(soft([[x - w / 2, yy - 1.6], [x + w / 2, yy - 0.6], [x + w / 2, yy + 1.6], [x - w / 2, yy + 0.6]], 1.2), lin(0, yy - 2, 0, yy + 2, [[0, '#f4e6c8'], [1, '#c8aa7a']]), true, { lw: 0.5, lc: '#9a7a52' });
  }
}

// ---------- the moon ----------
// The moon is painted in rows the whole moon wide (index.js), each building the whole moon and clipping to its own
// band; the bands' edges fall where nothing stands close to them. MOONROW.lap: how far a row paints above its top edge.
export const MOONROW = { lap: 1, top: 16, foot: 60 };
export function moonRows(L) {
  const M = L.MOON;
  if (!M) return [];
  const top = (L.CROWN?.y ?? M.y - M.r) - MOONROW.top;
  const cuts = [M.y - M.r * 0.22, M.y + M.r * 0.66].map(Math.round);
  const ys = [top, ...cuts, M.y + M.r + MOONROW.foot];
  return ys.slice(1).map((y1, i) => [ys[i], y1]);
}
// The moon's outline: a circle with its crown cut flat where you stand (the crown's floor line), the cut's corners
// rounded into the rim.
export function moonPath(L) {
  const M = L.MOON;
  const yc = L.CROWN ? L.CROWN.y : M.y - M.r;
  const s = Math.max(-1, Math.min(1, (yc - M.y) / M.r));
  const a0 = Math.asin(s);
  const a1 = Math.PI - a0;
  const pts = [];
  const n = 220;
  for (let i = 0; i <= n; i++) {
    const a = a0 + (a1 - a0) * (i / n);
    pts.push([M.x + Math.cos(a) * M.r, M.y + Math.sin(a) * M.r]);
  }
  // (the flat crown, the walk line itself, from the west corner back to the east one)
  const w = Math.sqrt(Math.max(0, M.r * M.r - (yc - M.y) ** 2));
  for (let x = M.x - w + 14; x < M.x + w - 14; x += 24) pts.push([x, yc]);
  return curve(pts);
}
// Where the paint's edge (the phase line) runs at height y: from the crown down to the bottom, bowing west at the
// middle. (`paint` 0..1: how much of the moon is painted; 0.5 half.)
export function phaseX(L, y) {
  const M = L.MOON;
  const u = Math.max(-1, Math.min(1, (y - M.y) / M.r));
  const base = M.x + (0.5 - M.paint) * 2 * M.r;
  return base - M.r * 0.16 * Math.cos(u * Math.PI / 2) + M.r * 0.03 * u;
}
// the craters: [x, y, r] in the moon's own units (its middle 0,0, its radius 1)
// (and a scatter of small ones between the big, so no stretch of the face is plain)
const SMALL = (() => {
  const r = rng(907);
  const out = [];
  for (let i = 0; i < 84; i++) {
    const a = r() * TAU;
    const d = Math.sqrt(r()) * 0.86;
    out.push([Math.cos(a) * d, Math.sin(a) * d, 0.012 + r() * 0.022]);
  }
  return out;
})();
const CRATERS = [[-0.52, -0.42, 0.13], [-0.3, 0.42, 0.1], [-0.66, 0.16, 0.07], [-0.18, -0.12, 0.05], [-0.42, 0.7, 0.06], [-0.08, 0.66, 0.04], [0.28, -0.52, 0.09], [0.5, 0.36, 0.12], [0.62, -0.12, 0.06], [0.2, 0.18, 0.05], [0.36, 0.72, 0.05], [-0.7, -0.12, 0.04], [0.12, -0.78, 0.04]];
export function moonPiece(L, row) {
  const M = L.MOON;
  const [y0, y1] = moonRows(L)[row];
  const key = `sf:moon:${H(L)}:${row}`;
  return piece(key, [M.x - M.r - 20, y0 - 4, M.x + M.r + 20, y1 + 4], (P) => {
    const mp = moonPath(L);
    const o = MOONROW.lap;
    const tile = poly([[M.x - M.r - 30, y0 - o], [M.x + M.r + 30, y0 - o], [M.x + M.r + 30, y1], [M.x - M.r - 30, y1]]);
    const clip = [mp, tile];
    // the moon's face, lit from the upper west: pale cream there, a warmer deeper cream round its rim
    P.add(mp, rad(M.x - M.r * 0.38, M.y - M.r * 0.42, M.r * 1.55, [[0, MOON[0]], [0.35, MOON[1]], [0.7, MOON[2]], [0.92, MOON[3]], [1, MOON[4]]]), true, { lw: 1.8, lc: MOON[5], clip: tile, lineClip: tile });
    // soft mottling: the maria, big faint patches
    for (const [u, v, r, a] of [[-0.3, -0.2, 0.36, 0.22], [-0.5, 0.36, 0.26, 0.18], [0.1, 0.5, 0.3, 0.14], [-0.1, -0.6, 0.22, 0.14], [-0.62, -0.05, 0.18, 0.16], [-0.25, 0.12, 0.16, 0.14]]) {
      // (each a soft sea with a slightly firmer shore, so it reads as a shape and not a stain)
      P.detail(ell(M.x + u * M.r, M.y + v * M.r, r * M.r, r * M.r * 0.8, u), rgba(MOON[4], a * 1.7), { clip, blur: 7 });
      P.detail(ell(M.x + u * M.r - 4, M.y + v * M.r - 4, r * M.r * 0.7, r * M.r * 0.56, u), rgba(MOON[3], a), { clip, blur: 5 });
    }
    // pale rays thrown out from a fresh crater low on the bright side
    {
      const [cx, cy] = [M.x - M.r * 0.42, M.y + M.r * 0.42];
      for (let k = 0; k < 9; k++) {
        const a = (k / 9) * TAU + 0.3;
        const len = M.r * (0.22 + (k % 3) * 0.07);
        P.band(mp, [[cx + Math.cos(a) * 14, cy + Math.sin(a) * 14], [cx + Math.cos(a) * len, cy + Math.sin(a) * len]], 5 - (k % 2) * 2, rgba('#ffffff', 0.4), { clip, blur: 2 });
      }
    }
    // the lit rim on the west, the limb shade on the east
    P.band(mp, arcPts(M, 0.97, Math.PI * 0.62, Math.PI * 1.42), 16, rgba('#ffffff', 0.55), { clip, blur: 6 });
    P.band(mp, arcPts(M, 0.96, -Math.PI * 0.3, Math.PI * 0.6), 22, rgba(MOON[5], 0.22), { clip, blur: 8 });
    // the bright side's craters (each a hollow: shaded under its upper-west lip, lit on its lower-east lip)
    const paintEdge = (y) => phaseX(L, y);
    for (const [u, v, s] of [...CRATERS, ...SMALL]) {
      const x = M.x + u * M.r;
      const y = M.y + v * M.r;
      const r = s * M.r;
      if (x - r > paintEdge(y)) continue;
      crater(P, clip, x, y, r, MOON, 0);
    }
    // the face's fine freckling: tiny pits and pale flecks all over (only on the bright side; the paint has its own)
    {
      const fr = rng(311);
      for (let i = 0; i < 420; i++) {
        const a = fr() * TAU;
        const d = Math.sqrt(fr()) * 0.95;
        const x = M.x + Math.cos(a) * d * M.r;
        const y = M.y + Math.sin(a) * d * M.r;
        if (x > paintEdge(y) - 6 || y < y0 - 10 || y > y1 + 10) continue;
        const rr = 1.2 + fr() * 2.6;
        P.detail(ell(x, y, rr, rr * 0.8), rgba(fr() < 0.6 ? MOON[4] : '#ffffff', 0.34 + fr() * 0.26), { clip });
      }
    }
    // the repair crew's marks on the bright side: chalk rings round the craters still to fill (a tick in the done
    // ones), a chalk measuring line with its ticks, and one crater already patched with a riveted steel plate
    {
      const U = (u, v) => [M.x + u * M.r, M.y + v * M.r];
      const ring = (cx, cy, rr, wob) => {
        const pts = [];
        for (let a = 0.2; a <= TAU + 0.5; a += 0.2) pts.push([cx + Math.cos(a) * rr * (1 + 0.05 * Math.sin(a * 3 + wob)), cy + Math.sin(a) * rr * 0.92]);
        return pts;
      };
      // (carpenter's blue chalk: it shows on the cream)
      const chalk = rgba('#6f80cc', 0.62);
      // (round real craters: CRATERS' own; the ones still to fill ringed in broken chalk, the done ones whole with a tick)
      for (const [i, done] of [[2, 0], [3, 1], [5, 0], [11, 1]]) {
        const [u, v, sz] = CRATERS[i];
        const [cx, cy] = U(u, v);
        const rr = sz * M.r + 12;
        if (cx + rr > paintEdge(cy) - 8) continue;
        const pts = ring(cx, cy, rr, u * 9);
        if (done) {
          P.stroke(pts, chalk, 2.6, { clip });
          P.stroke([[cx + rr * 0.62, cy - rr * 0.98], [cx + rr * 0.8, cy - rr * 0.78], [cx + rr * 1.12, cy - rr * 1.22]], chalk, 2.6, { clip });
        } else for (let k = 0; k + 3 < pts.length; k += 5) P.stroke(pts.slice(k, k + 3), chalk, 2.6, { clip });
      }
      // the measuring line, across the bright side's upper reach, a tick every so often
      // (well up from the top board: not a rail along it)
      const [mx0, my] = U(-0.52, -0.8);
      const mx1 = Math.min(U(-0.26, 0)[0], paintEdge(my) - 20);
      P.stroke([[mx0, my], [mx1, my + 4]], chalk, 2, { clip });
      for (let x = mx0 + 10; x < mx1 - 4; x += 28) P.stroke([[x, my - 6 + ((x - mx0) / (mx1 - mx0)) * 4], [x, my + 6 + ((x - mx0) / (mx1 - mx0)) * 4]], chalk, 1.6, { clip });
      // the patch plate, riveted over a crater low on the bright side (it catches the light on its top edge)
      // (over CRATERS[4]: the one already mended)
      const [px, py] = U(CRATERS[4][0], CRATERS[4][1]);
      const plate = soft([[px - 50, py - 42], [px + 46, py - 46], [px + 52, py + 40], [px - 44, py + 46]], 16);
      P.add(plate, lin(px - 46, py - 34, px + 48, py + 32, [[0, STEEL[0]], [0.5, STEEL[2]], [1, STEEL[3]]]), true, { lw: 1, lc: STEEL[5], clip });
      P.band(plate, [[px - 38, py - 38], [px + 38, py - 42]], 3, rgba('#ffffff', 0.7), { clip: plate });
      for (let k = 0; k < 10; k++) {
        const a = (k / 10) * TAU;
        bolt(P, px + Math.cos(a) * 41, py + Math.sin(a) * 35, 2.4);
      }
    }
    // the lambs' polishing: a squeaky-clean patch on the bright side where their cradle rides, a sheen and glints
    if (L.CRADLE) {
      const C = L.CRADLE;
      const py = (C.top + C.bottom) / 2;
      P.detail(ell(C.x, py, 110, (C.bottom - C.top) / 2 + 60), rad(C.x - 20, py - 30, 160, [[0, rgba('#ffffff', 0.55)], [1, rgba('#ffffff', 0)]]), { clip });
      for (let k = 0; k < 4; k++) P.detail(capsule(C.x - 60 + k * 30, py - 70 + k * 8, C.x - 30 + k * 30, py - 110 + k * 8, 2.6), rgba('#ffffff', 0.7), { clip });
      // the wax-on, wax-off swirls their sponges leave: overlapping loops, bright on their upper sides
      const sr = rng(522);
      for (let k = 0; k < 9; k++) {
        const cx = C.x - 90 + sr() * 180;
        const cy = py - 80 + sr() * 200;
        const rr = 18 + sr() * 16;
        const pts = [];
        for (let a = -2.6; a <= 0.4; a += 0.15) pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.8]);
        P.stroke(pts, rgba('#ffffff', 0.75), 2.2, { clip });
        P.stroke(pts.map(([x, y]) => [x + 3, y + 5]), rgba(MOON[3], 0.5), 1.6, { clip });
      }
    }
    // the crew's tally of craters mended, chalked by the patch plate: two full gates and a third begun
    {
      const [tx, ty] = [M.x + M.r * -0.68, M.y + M.r * 0.76];
      const chalk = rgba('#6f80cc', 0.62);
      for (let g = 0; g < 3; g++) {
        const gx = tx + g * 40;
        const n = g < 2 ? 4 : 2;
        for (let i = 0; i < n; i++) P.stroke([[gx + i * 7, ty - 14], [gx + i * 7 + 1, ty + 14]], chalk, 2.4, { clip });
        if (g < 2) P.stroke([[gx - 4, ty + 8], [gx + 26, ty - 8]], chalk, 2.4, { clip });
      }
    }
    // the wet dark paint, east of the phase line: brushed on in long strokes following the moon's curve, glossy
    const ys = [];
    for (let y = M.y - M.r - 20; y <= M.y + M.r + 20; y += 16) ys.push(y);
    const edge = ys.map((y) => [paintEdge(y), y]);
    const paint = poly([...edge, [M.x + M.r + 40, M.y + M.r + 30], [M.x + M.r + 40, M.y - M.r - 30]]);
    const pc = [mp, paint, tile];
    P.detail(paint, lin(paintEdge(M.y), 0, M.x + M.r, 0, [[0, PAINT[2]], [0.45, PAINT[3]], [1, PAINT[5]]]), { clip: [mp, tile] });
    // the brush strokes: long arcs round the curve, a little lighter and darker in turn
    const r = rng(733);
    for (let k = 0; k < 30; k++) {
      const off = 0.06 + (k / 30) * 0.92;
      const pts = [];
      for (let v = -0.95; v <= 0.95; v += 0.1) {
        const y = M.y + v * M.r;
        const ex = paintEdge(y);
        const rim = M.x + Math.sqrt(Math.max(0, 1 - v * v)) * M.r;
        pts.push([ex + (rim - ex) * off + Math.sin(v * 3 + k) * 4, y]);
      }
      P.band(paint, pts, 5 + r() * 6, rgba(k % 2 ? PAINT[1] : PAINT[5], 0.3 + r() * 0.16), { clip: pc, blur: 1.2 });
    }
    // the paint's craters: filled with paint, their rims catching a glossy lilac light
    for (const [u, v, s] of [...CRATERS, ...SMALL]) {
      const x = M.x + u * M.r;
      const y = M.y + v * M.r;
      const R = s * M.r;
      if (x + R < paintEdge(y)) continue;
      crater(P, pc, x, y, R, PAINT, 1);
    }
    // flecks in the wet paint: little lilac sparkles of moon dust caught in it
    {
      const fr = rng(419);
      for (let i = 0; i < 220; i++) {
        const a = fr() * TAU;
        const d = Math.sqrt(fr()) * 0.95;
        const x = M.x + Math.cos(a) * d * M.r;
        const y = M.y + Math.sin(a) * d * M.r;
        if (x < paintEdge(y) + 6 || y < y0 - 10 || y > y1 + 10) continue;
        const rr = 1 + fr() * 2.2;
        P.detail(ell(x, y, rr, rr * 0.8), rgba(fr() < 0.5 ? PAINT[1] : PAINT[5], 0.3 + fr() * 0.25), { clip: pc });
      }
    }
    // the wet shine: a broad soft gloss up its western shoulder, a crisp highlight in it, little wet glints
    const gl = [];
    for (let v = -0.8; v <= 0.3; v += 0.1) gl.push([paintEdge(M.y + v * M.r) + M.r * (0.16 + 0.06 * Math.cos(v * 2)), M.y + v * M.r]);
    P.band(paint, gl, 26, rgba('#c8c0ff', 0.22), { clip: pc, blur: 10 });
    P.band(paint, gl.slice(2, 7).map(([x, y]) => [x + 6, y]), 4, rgba('#f0ecff', 0.65), { clip: pc, blur: 1.2 });
    for (const [u, v] of [[0.3, -0.66], [0.44, -0.1], [0.24, 0.58], [0.66, 0.3]]) P.detail(ell(M.x + u * M.r, M.y + v * M.r, 4, 2.2, -0.6), rgba('#ffffff', 0.7), { clip: pc });
    // its edge: a softly ragged brush edge, a thicker lip of wet paint along it
    P.band(paint, edge.map(([x, y]) => [x + 3, y]), 6, rgba(PAINT[1], 0.5), { clip: pc, blur: 1.4 });
    // drips hanging off the paint's lower edge over the rim, fat and round (never points)
    for (const u of [0.18, 0.42, 0.7]) {
      const x = paintEdge(M.y + M.r) + (M.x + M.r * 0.7 - paintEdge(M.y + M.r)) * u;
      const y = moonUnder(L, x) - 6;
      const l = 10 + u * 8;
      const d = new Path2D();
      d.moveTo(x - 5, y - 6);
      d.bezierCurveTo(x - 5, y + l * 0.5, x - 4.5, y + l, x, y + l + 1);
      d.bezierCurveTo(x + 4.5, y + l, x + 5, y + l * 0.5, x + 5, y - 6);
      d.closePath();
      P.add(d, lin(x - 5, 0, x + 5, 0, [[0, PAINT[2]], [1, PAINT[4]]]), true, { lw: 0.9, lc: PAINT[5], clip: tile, lineClip: tile });
      P.detail(ell(x - 1.6, y + l * 0.7, 1.4, 2.4), rgba('#e0dcff', 0.6), { clip: tile });
    }
    // the phase line: a dashed guide painted in along the paint's edge, just on the bright side
    {
      const pts = ys.filter((y) => y > M.y - M.r + 30 && y < M.y + M.r - 30);
      for (let i = 0; i < pts.length - 1; i += 2) {
        const ya = pts[i] + 2;
        const yb = pts[i + 1] - 2;
        const seg = [[paintEdge(ya) - 9, ya], [paintEdge((ya + yb) / 2) - 9, (ya + yb) / 2], [paintEdge(yb) - 9, yb]];
        P.band(mp, seg, (u) => 2.6 * Math.sin(Math.min(1, u * 1.1 + 0.05) * Math.PI) + 0.6, rgba(PAINT[2], 0.75), { clip });
        P.band(mp, seg.map(([x, y]) => [x - 0.8, y]), 0.8, rgba('#ffffff', 0.5), { clip });
      }
    }
    // the crown: worn smooth where people stand, a pale line along it
    if (L.CROWN) {
      const C = L.CROWN;
      P.band(mp, [[C.x0 + 8, C.y + 2.5], [C.x1 - 8, C.y + 2.5]], 3, rgba('#ffffff', 0.8), { clip });
      P.band(mp, [[C.x0 + 10, C.y + 9], [C.x1 - 10, C.y + 9]], 6, rgba(MOON[4], 0.18), { clip, blur: 3 });
    }
    // the hatch, open on its front: its frame, and inside it the moon's workings, an empty bulb socket on its cord
    if (L.HATCH) hatchIn(P, L, clip, tile);
  }, { out: MOON[5], lw: 1.8 });
}
const arcPts = (M, k, a0, a1) => {
  const pts = [];
  for (let a = a0; a <= a1 + 1e-6; a += (a1 - a0) / 24) pts.push([M.x + Math.cos(a) * M.r * k, M.y + Math.sin(a) * M.r * k]);
  return pts;
};
// A crater: a soft round hollow (shaded under its upper-west lip, its floor a touch deeper, lit on its lower-east lip),
// on the bright side (`wet` 0) or full of paint (`wet` 1).
function crater(P, clip, x, y, r, C, wet) {
  const c = ell(x, y, r, r * 0.92);
  P.detail(c, rad(x + r * 0.25, y + r * 0.25, r * 1.2, [[0, rgba(C[wet ? 3 : 2], 0.9)], [1, rgba(C[wet ? 4 : 3], 0.9)]]), { clip });
  // (the lips are soft light over the whole hollow, never a crescent clipped to it: no slivers)
  P.detail(c, lin(x - r * 0.7, y - r * 0.7, x + r * 0.2, y + r * 0.2, [[0, rgba(C[wet ? 5 : 4], wet ? 0.5 : 0.42)], [1, rgba(C[wet ? 5 : 4], 0)]]), { clip });
  P.detail(c, lin(x + r * 0.7, y + r * 0.7, x, y, [[0, rgba(wet ? '#cfc8ff' : '#ffffff', wet ? 0.5 : 0.7)], [1, rgba('#ffffff', 0)]]), { clip });
  strokePath(P, curve([[x - r * 0.92, y], [x - r * 0.5, y - r * 0.85], [x + r * 0.5, y - r * 0.85], [x + r * 0.92, y], [x + r * 0.5, y + r * 0.85], [x - r * 0.5, y + r * 0.85]]), rgba(C[wet ? 5 : 5], wet ? 0.4 : 0.3), 0.9, { clip });
}
// The hatch's opening (over its sill: the board it opens onto), cut in the moon's face.
export const hatchOpen = (H0) => soft(feet([[H0.x - HATCH.w / 2, H0.y + 8], [H0.x - HATCH.w / 2, H0.y - HATCH.h], [H0.x + HATCH.w / 2, H0.y - HATCH.h], [H0.x + HATCH.w / 2, H0.y + 8]]), 26);
function hatchIn(P, L, clip, tile) {
  const H0 = L.HATCH;
  const { x, y } = H0;
  const fr = HATCH.frame;
  const outer = soft(feet([[x - HATCH.w / 2 - fr, y + 8], [x - HATCH.w / 2 - fr, y - HATCH.h - fr], [x + HATCH.w / 2 + fr, y - HATCH.h - fr], [x + HATCH.w / 2 + fr, y + 8]]), 32);
  P.add(outer, lin(0, y - HATCH.h - fr, 0, y, [[0, STEEL[1]], [1, STEEL[3]]]), true, { lw: 1.2, lc: STEEL[5], clip: tile, lineClip: tile });
  const open = hatchOpen(H0);
  // inside: the moon's insides, warm and dim, a plank back wall, wires along it
  P.add(open, lin(0, y - HATCH.h, 0, y, [[0, '#5a4a6e'], [0.6, '#6e5a74'], [1, '#806670']]), true, { lw: 1.1, lc: STEEL[5], clip: tile, lineClip: tile });
  for (let k = 1; k < 5; k++) P.stroke([[x - HATCH.w / 2 + (k * HATCH.w) / 5, y - HATCH.h + 4], [x - HATCH.w / 2 + (k * HATCH.w) / 5, y]], rgba('#3a2e48', 0.35), 1.4, { clip: [open, tile] });
  P.band(open, [[x - HATCH.w / 2, y - HATCH.h + 30], [x - 20, y - HATCH.h + 40], [x + HATCH.w / 2, y - HATCH.h + 28]], 1.6, rgba('#c84a50', 0.7), { clip: [open, tile] });
  P.band(open, [[x - HATCH.w / 2, y - HATCH.h + 36], [x + 10, y - HATCH.h + 44], [x + HATCH.w / 2, y - HATCH.h + 34]], 1.6, rgba('#ffd676', 0.7), { clip: [open, tile] });
  P.band(open, [[x - HATCH.w / 2 + 2, y - HATCH.h + 2], [x + HATCH.w / 2 - 2, y - HATCH.h + 2]], 10, rgba('#2a2036', 0.4), { clip: [open, tile], blur: 5 });
  // the empty bulb socket on its cord, hanging from the top: she's standing in for what goes in it
  P.stroke([[x, y - HATCH.h], [x, y - HATCH.h + 26]], '#3a3040', 1.6, { clip: tile });
  P.add(box(x - 6, y - HATCH.h + 24, 12, 12, 3), lin(x - 6, 0, x + 6, 0, [[0, STEEL[2]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5], clip: tile, lineClip: tile });
  P.detail(box(x - 4, y - HATCH.h + 33, 8, 3, 1), STEEL[5], { clip: tile });
  // its rivets round the frame
  for (let k = 0; k < 9; k++) {
    const u = k / 8;
    bolt(P, x - HATCH.w / 2 - fr / 2, y - 6 - u * (HATCH.h - 18), 1.8);
    bolt(P, x + HATCH.w / 2 + fr / 2, y - 6 - u * (HATCH.h - 18), 1.8);
  }
  for (let k = 1; k < 6; k++) bolt(P, x - HATCH.w / 2 + (k * HATCH.w) / 6, y - HATCH.h - fr / 2, 1.8);
}

// ---------- the jacks ----------
// A red bottle jack holding the moon up (local x 0 its middle, y 0 the floor): a steel base plate, the red bottle with
// its ribs and a lit side, the pump socket (its handle is index.js's, rocking), the chrome ram and its screw extension,
// and the saddle cupped to the moon's underside (its top follows the moon's own curve, tucked a hair inside it so the
// moon's rim lies over the join).
export const JACK = { base: 16, body: 230, w0: 116, w1: 92, ram: 46, saddle: 26, sw: 96 };
export const JACK_HANDLE = { x: 58, y: -150 };
export function jackPiece(L, j) {
  const h = j.y - j.top;
  const J = JACK;
  const rise = Math.max(...[-1, 1].map((s) => j.y - moonUnder(L, j.x + (s * JACK.sw) / 2))) - h;
  return piece(`sf:jack:${H(L)}:${j.x}`, [-80, -h - rise - 12, 80, 12], (P) => {
    // the base plate
    const base = soft([[-J.w0 / 2 - 14, 6], [-J.w0 / 2 - 10, -J.base], [J.w0 / 2 + 10, -J.base], [J.w0 / 2 + 14, 6]], 5);
    P.add(base, lin(0, -J.base, 0, 6, [[0, STEEL[2]], [1, STEEL[4]]]), true, { lw: 1, lc: STEEL[5] });
    P.band(base, [[-J.w0 / 2 - 8, -J.base + 2], [J.w0 / 2 + 8, -J.base + 2]], 2, rgba('#ffffff', 0.7), { clip: base });
    for (const x of [-J.w0 / 2 - 2, J.w0 / 2 + 2]) bolt(P, x, -J.base / 2 + 1, 2.4);
    // the bottle
    const b0 = -J.base;
    const b1 = -J.base - J.body;
    const body = soft([[-J.w0 / 2, b0 + 2], [-J.w0 / 2 + 4, b0 - J.body * 0.55], [-J.w1 / 2, b1 + 24], [-J.w1 / 2 + 16, b1], [J.w1 / 2 - 16, b1], [J.w1 / 2, b1 + 24], [J.w0 / 2 - 4, b0 - J.body * 0.55], [J.w0 / 2, b0 + 2]], 18);
    P.add(body, sideLit(-J.w0 / 2, J.w0 / 2, RED, 1, 4), true, { lw: 1.3, lc: RED[4] });
    P.band(body, [[-J.w0 / 2 + 16, b0 - 10], [-J.w1 / 2 + 14, b1 + 30]], 9, rgba('#ffffff', 0.32), { clip: body, blur: 3 });
    P.band(body, [[-J.w0 / 2 + 12, b0 - 14], [-J.w1 / 2 + 10, b1 + 34]], 2.4, rgba('#ffffff', 0.7), { clip: body, blur: 0.6 });
    // its ribs
    for (const u of [0.22, 0.5, 0.78]) {
      const y = b0 - J.body * u;
      const hw = (J.w0 + (J.w1 - J.w0) * u) / 2;
      P.band(body, [[-hw, y + 3], [0, y + 6], [hw, y + 3]], 5, rgba(RED[4], 0.45), { clip: body, blur: 1 });
      P.band(body, [[-hw, y - 2], [0, y + 1], [hw, y - 2]], 2.4, rgba(RED[0], 0.55), { clip: body });
    }
    // its brass plate: 20,000 TONS (it's the moon)
    const plate = box(-30, b0 - J.body * 0.66 - 12, 60, 24, 5);
    P.add(plate, lin(0, b0 - J.body * 0.66 - 12, 0, b0 - J.body * 0.66 + 12, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 0.8, lc: BRASS[4] });
    letterWords(P, 0, b0 - J.body * 0.66 - 3, '20,000 TONS', 'sfPlate', 52);
    letterWords(P, 0, b0 - J.body * 0.66 + 6, 'moon rated', 'sfPlateSmall', 52);
    // the release knob, front low; the pump socket at the side
    P.add(ell(-J.w0 / 2 + 22, b0 - 26, 7, 7), rad(-J.w0 / 2 + 20, b0 - 28, 9, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
    P.add(soft([[J.w0 / 2 - 22, JACK_HANDLE.y - 13], [J.w0 / 2 - 2, JACK_HANDLE.y - 12], [J.w0 / 2 - 2, JACK_HANDLE.y + 12], [J.w0 / 2 - 22, JACK_HANDLE.y + 13]], 6), lin(0, JACK_HANDLE.y - 12, 0, JACK_HANDLE.y + 12, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 0.9, lc: STEEL[5] });
    // the collar on top
    const col = box(-J.ram / 2 - 12, b1 - 12, J.ram + 24, 16, 6);
    P.add(col, lin(0, b1 - 12, 0, b1 + 4, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 1, lc: STEEL[5] });
    // the chrome ram, then the screw extension, up to the saddle
    const top = -h;
    const r1 = top + J.saddle;
    const ramTop = b1 - 12 - (b1 - 12 - r1) * 0.55;
    const ram = box(-J.ram / 2, ramTop, J.ram, b1 - 10 - ramTop, 4);
    P.add(ram, lin(-J.ram / 2, 0, J.ram / 2, 0, [[0, STEEL[2]], [0.25, '#ffffff'], [0.45, STEEL[2]], [0.8, STEEL[4]], [1, STEEL[3]]]), true, { lw: 1, lc: STEEL[5] });
    P.detail(box(-J.ram / 2 + 2, ramTop + 4, J.ram - 4, 3, 1.4), rgba('#ffffff', 0.5), { clip: ram });
    const sw = J.ram * 0.62;
    const screw = box(-sw / 2, r1 - 2, sw, ramTop - r1 + 6, 3);
    P.add(screw, lin(-sw / 2, 0, sw / 2, 0, [[0, STEEL[3]], [0.3, STEEL[1]], [1, STEEL[4]]]), true, { lw: 0.9, lc: STEEL[5] });
    for (let y = r1 + 6; y < ramTop - 2; y += 7) P.band(screw, [[-sw / 2, y], [sw / 2, y + 3]], 1.4, rgba(STEEL[5], 0.5), { clip: screw });
    // the saddle, cupped to the moon (its top on the moon's own curve, a hair inside it)
    const pts = [];
    for (let x = -J.sw / 2; x <= J.sw / 2 + 0.1; x += 8) pts.push([x, moonUnder(L, j.x + x) - j.y + 3]);
    const sad = soft([...pts, [J.sw / 2 - 6, r1 + 4], [-J.sw / 2 + 6, r1 + 4]], 6);
    P.add(sad, lin(0, top - 20, 0, r1 + 4, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 1, lc: STEEL[5] });
    P.band(sad, pts.map(([x, y]) => [x, y + 6]), 3, rgba('#ffffff', 0.5), { clip: sad });
    // a rubber pad on it, where it meets the moon (so it doesn't scratch)
    P.band(sad, pts.map(([x, y]) => [x, y + 1]), 5, rgba('#4a4a5e', 0.7), { clip: sad });
  }, { out: RED[4], lw: 1.2 });
}
// The jack's pump handle, in its socket (rocking a touch, index.js): a steel bar with a rubber grip.
export function jackHandlePiece() {
  return piece('sf:jack:handle', [-10, -10, 74, 10], (P) => {
    P.add(soft([[0, -3.5], [60, -3], [60, 3], [0, 3.5]], 3), lin(0, -3.5, 0, 3.5, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
    P.add(soft([[50, -6], [72, -5.5], [72, 5.5], [50, 6]], 5), lin(0, -6, 0, 6, [[0, '#6a6a86'], [1, '#3e3e56']]), true, { lw: 0.8, lc: '#34344a' });
    // its pivot: a round boss the bar turns in, over the socket's mouth (the bar comes out of it, never out of a corner)
    P.add(ell(0, 0, 8, 8), rad(-2, -2, 9, [[0, STEEL[0]], [1, STEEL[3]]]), true, { lw: 0.9, lc: STEEL[5] });
    P.add(ell(0, 0, 2.4, 2.4), STEEL[4], false);
  }, { out: STEEL[5], lw: 0.8 });
}

// ---------- the scaffold ----------
// A deck: thick planks laid across a ledger beam (local x 0 its west end, y 0 its top), its posts down to the floors
// under its ends (`posts`: [x, top, bottom] absolute), a long diagonal brace between them, steel clamps at the joints.
export function deckPiece(f, posts) {
  const w = f.x1 - f.x0;
  const key = `sf:deck:${f.x0}:${f.y}:${w}:${posts.map((p) => p[2]).join(',')}`;
  const low = Math.max(...posts.map((p) => p[2] - f.y));
  return piece(key, [-14, -6, w + 14, low + 8], (P) => {
    // a knee brace at each post (behind the planks): from the post up into the beam, toward the deck's middle
    const ps = posts.map(([x, , b]) => [x - f.x0, b - f.y]);
    ps.forEach(([x, b], i) => {
      const s = i ? -1 : 1;
      const d = Math.min(56, b - 30);
      const top = DECK.plank + DECK.beam - 2;
      const kb = soft([[x + s * 3, top + d], [x + s * 3, top + d - 9], [x + s * (d + 3), top], [x + s * (d + 12), top]], 3);
      P.add(kb, lin(0, top, 0, top + d, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
      bolt(P, x + s * 7, top + d - 7, 1.6);
    });
    // (its posts are their own pieces, planted in the floors under them: index.js)
    // the planks: a ledger beam under, the deck boards on it with their seams, blunt round ends
    const beam = box(-4, DECK.plank - 1, w + 8, DECK.beam, 3);
    P.add(beam, lin(0, DECK.plank, 0, DECK.plank + DECK.beam, [[0, WOOD[3]], [1, WOOD[4]]]), true, { lw: 1, lc: WOOD[5] });
    const top = box(-10, 0, w + 20, DECK.plank, 5);
    P.add(top, lin(0, 0, 0, DECK.plank, [[0, WOOD[1]], [0.4, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.1, lc: WOOD[5] });
    P.band(top, [[-6, 1.6], [w + 6, 1.6]], 2, rgba(WOOD[0], 0.85), { clip: top });
    const r = rng(f.x0 + f.y);
    for (let x = 40 + r() * 40; x < w - 20; x += 64 + r() * 50) {
      P.stroke([[x, 1], [x, DECK.plank - 1]], rgba(WOOD[5], 0.45), 1, { clip: top });
      P.detail(ell(x - 4, 4, 0.9, 0.9), rgba(WOOD[5], 0.5), { clip: top });
      P.detail(ell(x + 4, 4, 0.9, 0.9), rgba(WOOD[5], 0.5), { clip: top });
    }
    for (let k = 0; k < Math.round(w / 50); k++) {
      const x = r() * w;
      P.band(top, [[x, 5 + r() * 4], [x + 16 + r() * 20, 5 + r() * 4]], 0.8, rgba(WOOD[4], 0.3), { clip: top });
    }
    // the clamps where the posts meet the beam
    for (const [x] of ps) clamp(P, x, DECK.plank + DECK.beam / 2);
  }, { out: WOOD[5], lw: 1 });
}
// a scaffold post from y0 down to y1 (planted: a little foot plate at its bottom), local x
// A scaffold post (local x 0 its middle, y 0 the floor it stands on, `h` up to the floor it holds), its steel foot
// plate set into the floor (planted, index.js).
export function postPiece(h) {
  return piece(`sf:post:${Math.round(h)}`, [-12, -h - 2, 12, 8], (P) => {
    const p = box(-5, -h + 2, 10, h + 4, 3);
    P.add(p, sideLit(-5, 5, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    P.band(p, [[-2.5, -h + 6], [-2.5, -6]], 1.2, rgba(WOOD[0], 0.5), { clip: p });
    P.add(soft([[-11, 6], [-9, -5], [9, -5], [11, 6]], 2), lin(0, -5, 0, 6, [[0, STEEL[2]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
  }, { out: WOOD[5], lw: 0.9 });
}
function clamp(P, x, y) {
  P.add(box(x - 8, y - 7, 16, 14, 4), lin(0, y - 7, 0, y + 7, [[0, STEEL[1]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
  bolt(P, x, y, 2);
}
// A board across the moon's face: a long double scaffold board (local x 0 its west end, y 0 its top), its posts at
// its ends down to the decks under them, steel brackets bolted to the moon under it (`brackets`: absolute x), rope
// lashings at its joins.
export const BOARD = { plank: 11, under: 6 };
export function boardPiece(f, posts, brackets) {
  const w = f.x1 - f.x0;
  const key = `sf:board:${f.x0}:${f.y}:${w}:${posts.map((p) => p[2]).join(',')}:${brackets.join(',')}`;
  const low = Math.max(...posts.map((p) => p[2] - f.y), 60);
  return piece(key, [-14, -6, w + 14, low + 8], (P) => {
    // (its posts are their own pieces, planted in the floors under them: index.js)
    // its brackets: steel knees bolted to the moon under the board, each a strap down the moon with a round-backed
    // gusset up under the board (a hole punched in it to lighten it), never a point
    for (const ax of brackets) {
      const x = ax - f.x0;
      const t = BOARD.plank + BOARD.under - 2;
      const k = soft([[x - 8, t], [x + 26, t], [x + 24, t + 7], [x + 14, t + 20], [x + 7, t + 34], [x + 6, t + 42], [x - 8, t + 42]], 7);
      P.add(k, lin(x - 8, 0, x + 26, 0, [[0, STEEL[2]], [0.5, STEEL[3]], [1, STEEL[4]]]), true, { lw: 0.9, lc: STEEL[5] });
      P.band(k, [[x - 6, t + 40], [x - 6, t + 3], [x + 22, t + 3]], 1.4, rgba('#ffffff', 0.55), { clip: k });
      P.add(ell(x + 9, t + 11, 4.2, 4.2), rgba(STEEL[5], 0.55), true, { lw: 0.7, lc: STEEL[5] });
      bolt(P, x - 1, t + 20, 2.2);
      bolt(P, x - 1, t + 34, 2.2);
    }
    // the two boards, one on the other, the joins lashed
    const under = box(-6, BOARD.plank - 1, w + 12, BOARD.under, 2.6);
    P.add(under, lin(0, BOARD.plank, 0, BOARD.plank + BOARD.under, [[0, WOOD[3]], [1, WOOD[4]]]), true, { lw: 0.9, lc: WOOD[5] });
    const top = box(-10, 0, w + 20, BOARD.plank, 5);
    P.add(top, lin(0, 0, 0, BOARD.plank, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1, lc: WOOD[5] });
    P.band(top, [[-6, 1.5], [w + 6, 1.5]], 2, rgba('#ffffff', 0.7), { clip: top });
    const r = rng(f.x0 * 7 + f.y);
    for (let x = 220 + r() * 80; x < w - 60; x += 240 + r() * 120) {
      P.stroke([[x, 1], [x, BOARD.plank - 1]], rgba(WOOD[5], 0.5), 1.1, { clip: top });
      lashing(P, x, BOARD.plank / 2 + 2, 14, 12);
    }
    for (let k = 0; k < Math.round(w / 40); k++) {
      const x = r() * w;
      P.band(top, [[x, 4 + r() * 4], [x + 14 + r() * 24, 4 + r() * 4]], 0.8, rgba(WOOD[4], 0.3), { clip: top });
    }
    for (const [x] of posts) clamp(P, x - f.x0, BOARD.plank + 3);
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the ladders ----------
// A scaffold ladder `h` tall (local x 0 its middle, y 0 its top): two rails, round rungs, a lashing at each end; the
// painter's is spattered with both paints.
export const RUNG = 20;
export function ladderPiece(h, painter) {
  return piece(`sf:ladder:${h}:${painter ? 1 : 0}`, [-16, -14, 16, h + 6], (P) => {
    const r = rng(h + (painter ? 9 : 0));
    for (const x of [-10, 10]) {
      const rail = box(x - 2.6, -10, 5.2, h + 12, 2.6);
      P.add(rail, sideLit(x - 2.6, x + 2.6, WOOD, 1, 3), true, { lw: 0.9, lc: WOOD[5] });
      P.band(rail, [[x - 1, -8], [x - 1, h]], 1, rgba(WOOD[0], 0.6), { clip: rail });
    }
    for (let y = 10; y < h - 4; y += RUNG) {
      const rung = box(-9, y - 2, 18, 4, 2);
      P.add(rung, lin(0, y - 2, 0, y + 2, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.7, lc: WOOD[5] });
    }
    lashing(P, -10, 0, 8, 9);
    lashing(P, 10, 0, 8, 9);
    if (painter) {
      for (let k = 0; k < Math.round(h / 24); k++) {
        const y = 10 + r() * (h - 20);
        // (on a rail, never hanging in the air between them)
        const x = (r() < 0.5 ? -10 : 10) + (r() - 0.5) * 3;
        const s = 1.4 + r() * 1.6;
        P.detail(ell(x, y, s, s * 0.8), rgba(r() < 0.7 ? PAINT[3] : MOON[2], 0.9));
      }
      for (let k = 0; k < 4; k++) {
        const x = (k % 2 ? 10 : -10) + (r() - 0.5) * 2;
        const y = 30 + r() * (h - 60);
        P.add(soft([[x - 2.2, y], [x + 2.2, y], [x + 1.6, y + 8 + r() * 6], [x - 1.6, y + 8 + r() * 6]], 1.6), PAINT[3], false);
      }
    }
  }, { out: WOOD[5], lw: 0.9 });
}

// ---------- the cloud floor ----------
export const STRIP = 640;
// One stretch of the workshop's cloud floor [x0, x1] (absolute) down to `bottom`: a flat walk line, puffy cloud under
// it in soft scalloped rows, cooler and deeper as it goes down, small wisps.
export function groundPiece(L, x0, x1, bottom) {
  const key = `sf:ground:${H(L)}:${x0}:${x1}:${bottom}`;
  return piece(key, [x0 - 8, L.GY - 20, x1 + 8, bottom + 2], (P) => {
    const E0 = x0 - 40;
    const E1 = x1 + 40;
    // its top runs along the floor's line (down into the basin by the pier and up out of it, soft cloud edges)
    // (each step down or up drawn as a rounded lip, a few pixels either side of the step: never a square notch)
    const top = [[E0, L.GY]];
    // (a stair of little steps is drawn as one short slope: the points inside it, each with a neighbour within 10 px
    // on both sides, left out)
    const T0 = L.TERRAIN.filter(([x]) => x > E0 && x < E1);
    const T = T0.filter((p, i) => !(i > 0 && i < T0.length - 1 && p[0] - T0[i - 1][0] <= 10 && T0[i + 1][0] - p[0] <= 10));
    for (let i = 0; i < T.length; i++) {
      const [x, y] = T[i];
      const nb = T[i + 1];
      if (nb && nb[0] === x && nb[1] !== y) {
        const [ya, yb] = [y, nb[1]];
        top.push([x - 8, ya], [x - 2, ya + (yb - ya) * 0.25], [x + 2, ya + (yb - ya) * 0.75], [x + 8, yb]);
        i++;
      } else top.push([x, y]);
    }
    top.push([E1, L.GY]);
    const land = soft([...top, [E1, bottom], [E0, bottom]], 7);
    P.add(land, lin(0, L.GY, 0, bottom, [[0, CLOUD[1]], [0.25, CLOUD[2]], [0.7, CLOUD[3]], [1, CLOUD[4]]]), true, { lw: 1.1, lc: CLOUD[5] });
    P.band(land, top.map(([x, y]) => [x, y + 2]), 2.4, rgba('#ffffff', 0.95), { clip: land });
    // the puffs in rows: each a soft round lump with a lit top and a cool shade under (never a row of stamps: each
    // its own size and place)
    const r = rng(x0 * 5 + 3);
    for (const [d, s, a] of [[16, 26, 0.9], [44, 34, 0.75], [84, 42, 0.6]]) {
      for (let x = Math.floor(E0 / 70) * 70 + r() * 30; x < E1; x += s * 1.5 + r() * s) {
        const y = L.GY + d + Math.sin(x * 0.013 + d) * 5;
        const rr = s * (0.7 + r() * 0.5);
        const pf = ell(x, y + rr * 0.2, rr, rr * 0.62);
        P.detail(pf, lin(0, y - rr * 0.5, 0, y + rr * 0.7, [[0, rgba('#ffffff', a * 0.8)], [0.6, rgba(CLOUD[2], a * 0.4)], [1, rgba(CLOUD[4], 0)]]), { clip: land });
        P.band(land, [[x - rr * 0.8, y + rr * 0.5], [x, y + rr * 0.72], [x + rr * 0.8, y + rr * 0.5]], 3.2, rgba(CLOUD[5], 0.16 * a), { clip: land, blur: 2 });
      }
    }
    // the pool of night sky let into it by the pier's gangway (part of the floor: painted with it)
    const Q = poolOf(L);
    if (Q && Q.x1 > E0 && Q.x0 < E1) paintPool(P, Q);
  }, { out: CLOUD[5], lw: 1.1 });
}

// ---------- the pool of night sky ----------
// The little pool of night sky in the basin by the pier's gangway (the fishing spot): a soft round bowl let into the
// cloud floor, night blue deepening down, a few stars in it (each its own size, a couple warm), a faint milky band of
// far stars across it. Its surface stands POOL.surf over the basin's floor (where you stand to fish, wading); the bowl
// runs on POOL.deep under it. Absolute coordinates, from the layout's basin.
export const POOL = { surf: 7, deep: 16 };
// The pool's ends at its surface (where the basin's slopes cross it), its surface and its deepest line.
export function poolOf(L) {
  const B = L.BASIN;
  if (!B) return null;
  const y = B.y - POOL.surf;
  // (each slope runs from the last point at floor height to the basin's floor: where it crosses the surface)
  const T = L.TERRAIN;
  const w0 = Math.max(...T.filter(([x, yy]) => yy === L.GY && x <= B.x0).map(([x]) => x));
  const e0 = Math.min(...T.filter(([x, yy]) => yy === L.GY && x >= B.x1).map(([x]) => x));
  const k = (B.y - y) / (B.y - L.GY);
  return { x0: B.x0 + (w0 - B.x0) * k, x1: B.x1 + (e0 - B.x1) * k, y, bed: B.y, deep: B.y + POOL.deep, b0: B.x0, b1: B.x1, mid: (B.x0 + B.x1) / 2 };
}
function poolShape(Q) {
  // (its sides run down the basin's slopes, then round into a soft bowl under the floor: never a square notch)
  return soft([[Q.x0 - 2, Q.y], [Q.x1 + 2, Q.y], [Q.b1 + 1, Q.bed], [Q.b1 - 10, Q.deep - 4], [Q.mid + 30, Q.deep], [Q.mid - 30, Q.deep], [Q.b0 + 10, Q.deep - 4], [Q.b0 - 1, Q.bed]], 7);
}
// The pool, painted into the cloud floor's strip (groundPiece): the bowl, its stars, the light off its rim, and the
// cloud's lip curled over its two ends (the painted joint between the floor and the sky in it).
function paintPool(P, Q) {
  const p = poolShape(Q);
  P.add(p, lin(0, Q.y, 0, Q.deep, [[0, '#6a5cb0'], [0.35, '#3c3484'], [1, '#1c1848']]), true, { lw: 1, lc: CLOUD[5] });
  // a faint milky band of far stars slanting across it
  P.band(p, [[Q.x0 + 10, Q.deep - 2], [Q.mid, Q.y + 8], [Q.x1 - 10, Q.y + 2]], 7, rgba('#d8ccff', 0.14), { clip: p, blur: 4 });
  // its stars: dots each its own size, a soft glow round the bigger ones (they twinkle, index.js)
  const r = rng(2903);
  for (let i = 0; i < 16; i++) {
    const x = Q.b0 + 6 + r() * (Q.b1 - Q.b0 - 12);
    const y = Q.y + 4 + r() * (Q.deep - Q.y - 8);
    const s = 0.5 + r() * r() * 1.3;
    const c = i % 6 === 2 ? '#fff0c0' : '#f4f0ff';
    if (s > 1.1) P.detail(ell(x, y, s * 3, s * 3), rgba(c, 0.18), { clip: p, blur: 2 });
    P.detail(ell(x, y, s, s), rgba(c, 0.6 + r() * 0.4), { clip: p });
  }
  P.band(p, [[Q.x0, Q.y + 1.4], [Q.x1, Q.y + 1.4]], 2.4, rgba('#ffffff', 0.35), { clip: p });
  for (const sd of [-1, 1]) {
    const x = sd < 0 ? Q.x0 : Q.x1;
    const c = soft([[x - sd * 14, Q.y - 4], [x - sd * 2, Q.y - 5], [x + sd * 9, Q.y - 1.4], [x + sd * 11, Q.y + 2.4], [x + sd * 2, Q.y + 3.4], [x - sd * 14, Q.y + 3]], 3.4);
    // (its outline only on its water side: on the cloud side it melts into the floor)
    P.add(c, lin(0, Q.y - 5, 0, Q.y + 3.4, [[0, '#ffffff'], [0.6, CLOUD[1]], [1, CLOUD[3]]]), true, { lw: 0.9, lc: CLOUD[5], lineClip: poly(sd < 0 ? [[x - 4, Q.y - 12], [x + 24, Q.y - 12], [x + 24, Q.y + 10], [x - 4, Q.y + 10]] : [[x + 4, Q.y - 12], [x - 24, Q.y - 12], [x - 24, Q.y + 10], [x + 4, Q.y + 10]]) });
    P.detail(ell(x + sd * 2, Q.y - 3, 4.4, 1.2), rgba('#ffffff', 0.9));
  }
}
// The pool's water from its surface down to the basin's floor, drawn over whoever wades (index.js drawStarFront): no
// outline of its own (the floor's pool already has its rim), only the water's tint and its bright surface.
export function poolWaterPiece(L) {
  const Q = poolOf(L);
  return piece(`sf:poolwater:${H(L)}`, [Q.x0 - 4, Q.y - 2, Q.x1 + 4, Q.bed + 2], (P) => {
    const w = soft([[Q.x0 + 1, Q.y], [Q.x1 - 1, Q.y], [Q.b1, Q.bed + 1], [Q.b0, Q.bed + 1]], 3);
    P.add(w, lin(0, Q.y, 0, Q.bed + 1, [[0, '#6a5cb0'], [1, '#3c3484']]), false);
    P.band(w, [[Q.x0, Q.y + 1.2], [Q.x1, Q.y + 1.2]], 2, rgba('#ffffff', 0.35), { clip: w });
  }, { out: CLOUD[5], lw: 1 });
}

// ---------- the ways out ----------
function signBoard(P, b0, y0, b1, y1, side, C, lc) {
  const tip = side < 0 ? [[b0 - 9, (y0 + y1) / 2]] : [];
  const tipE = side > 0 ? [[b1 + 9, (y0 + y1) / 2]] : [];
  const b = soft([[b0, y0], [b1, y0], ...tipE, [b1, y1], [b0, y1], ...tip], 5);
  P.add(b, lin(0, y0, 0, y1, [[0, C[0]], [1, C[1]]]), true, { lw: 1, lc });
  return b;
}
// The cloud stair down to the Sky Garden: a bank of cloud at the map's west edge, steps going down into it, a garden
// arch of flowering vine over the top step, its signpost.
export function gardenDoorPiece() {
  return piece('sf:door:garden', [-120, -170, 160, 12], (P) => {
    const bank = curve([[-120, 10], [-120, -96], [-96, -124], [-56, -132], [-30, -116], [-14, -86], [-6, -40], [0, 10]]);
    // (its foot melts into the cloud floor: no outline down there, its colour easing into the floor's)
    P.add(bank, lin(-120, 0, 0, 0, [[0, CLOUD[3]], [0.6, CLOUD[1]], [1, '#ffffff']]), true, { lw: 1.1, lc: CLOUD[5], lineClip: poly([[-140, -180], [20, -180], [20, -46], [-140, -46]]) });
    P.detail(bank, lin(0, -56, 0, 2, [[0, rgba(CLOUD[1], 0)], [1, CLOUD[1]]]), {});
    // the garden's stone steps going down into the cloud, westward, a little moss on them
    // (the lowest first, so each step above lies whole on the one below it)
    for (let k = 3; k >= 0; k--) {
      const st = box(-14 - k * 22, -6 + k * 4, 44, 8, 4);
      P.add(st, lin(0, -6 + k * 4, 0, 2 + k * 4, [[0, '#efeaf6'], [1, '#bdb2d2']]), true, { lw: 0.8, lc: '#8a80a8', clip: poly([[-120, -140], [40, -140], [40, 10], [-120, 10]]) });
      P.detail(ell(-6 - k * 22, -5 + k * 4, 7, 1.6), rgba(GARDEN[2], 0.8), { clip: st });
    }
    // the arch of vine over the stair, flowers on it
    const arc = [];
    for (let a = Math.PI; a <= TAU + 0.001; a += Math.PI / 14) arc.push([10 + Math.cos(a) * 46, -2 + Math.sin(a) * 96]);
    const vine = new Path2D();
    arc.forEach(([x, y], i) => (i ? vine.lineTo(x, y) : vine.moveTo(x, y)));
    P.stroke(arc, GARDEN[4], 7);
    P.stroke(arc, GARDEN[2], 4.4);
    const rr = rng(41);
    arc.forEach(([x, y], i) => {
      if (i % 2) P.add(curve([[x - 6, y], [x, y - 7], [x + 6, y], [x, y + 4]]), lin(0, y - 7, 0, y + 4, [[0, GARDEN[1]], [1, GARDEN[3]]]), true, { lw: 0.7, lc: GARDEN[4] });
      else {
        const c = i % 4 ? PETAL : ['#fffbe8', '#fff0b0', '#ffd86a', '#e0aa40'];
        for (let k = 0; k < 5; k++) {
          const a = (k / 5) * TAU + rr();
          P.add(ell(x + Math.cos(a) * 4, y + Math.sin(a) * 4, 3.4, 2.4, a), c[1], true, { lw: 0.6, lc: c[3] });
        }
        P.detail(ell(x, y, 2, 2), c === PETAL ? '#ffe680' : PETAL[2]);
      }
    });
    // its signpost, east of the arch
    P.add(box(88, -76, 7, 86, 3), sideLit(88, 95, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = signBoard(P, 34, -104, 150, -78, -1, [WOOD[0], WOOD[1]], WOOD[5]);
    P.band(b, [[37, -101.5], [147, -101.5]], 1.4, rgba('#ffffff', 0.6));
    letterWords(P, 96, -90.5, 'Sky Garden', 'sfRoad', 96);
    for (const [x, y] of [[40, -104], [144, -80]]) P.add(ell(x, y, 3.2, 3.2), PETAL[2], true, { lw: 0.6, lc: PETAL[3] });
  }, { out: CLOUD[5], lw: 1 });
}
// The cloud gangway out to Cloudcatch Pier: two posts with rope rails running off east, planks between, a little pier
// lamp on the near post (it swings, index.js), its signpost.
export const PIER_LAMP = [-34, -96];
export function pierDoorPiece() {
  return piece('sf:door:pier', [-160, -130, 132, 12], (P) => {
    // the planks going out, foreshortened a touch
    for (let k = 0; k < 7; k++) {
      const x = -30 + k * 20;
      P.add(soft([[x, -6], [x + 17, -6], [x + 17, 3], [x, 3]], 2), lin(0, -6, 0, 3, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[5] });
    }
    // the posts and the rope rails between them, sagging
    for (const x of [-34, 70]) {
      P.add(box(x - 4, -86, 8, 92, 3), sideLit(x - 4, x + 4, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
      P.add(ell(x, -88, 6, 4), WOOD[2], true, { lw: 0.8, lc: WOOD[5] });
    }
    for (const y of [-70, -40]) strokePath(P, curve([[-34, y], [18, y + 14], [70, y]], false), '#c8aa7a', 2.2);
    strokePath(P, curve([[70, -70], [100, -60], [124, -64]], false), '#c8aa7a', 2.2);
    // its signpost, west of the gangway
    P.add(box(-96, -76, 7, 86, 3), sideLit(-96, -89, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = signBoard(P, -150, -104, -34, -78, 1, [WOOD[0], WOOD[1]], WOOD[5]);
    P.band(b, [[-147, -101.5], [-37, -101.5]], 1.4, rgba('#ffffff', 0.6));
    letterWords(P, -92, -90.5, 'Cloudcatch Pier', 'sfRoad', 100);
  }, { out: WOOD[5], lw: 1 });
}
// The little pier lamp hanging off the gangway's post (swinging, index.js).
export function pierLampPiece() {
  return piece('sf:door:pierlamp', [-9, -2, 9, 24], (P) => {
    P.stroke([[0, 0], [0, 6]], '#5a4a40', 1.2);
    P.add(soft([[-6, 6], [6, 6], [7, 20], [-7, 20]], 3), lin(0, 6, 0, 20, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 0.9, lc: BRASS[4] });
    P.detail(box(-6, 5, 12, 3, 1), BRASS[3]);
    P.detail(box(-7, 19, 14, 3, 1), BRASS[3]);
  }, { out: BRASS[4], lw: 0.9 });
}
// The moonlight stair up to the Moon Terrace: a slim brass arch on the loading deck, pale moonlight steps rising up and
// away inside it (they shimmer, index.js), its signpost; `open` once the terrace lets you up (else soft bars of
// moonlight are across it, index.js).
export function terraceDoorPiece() {
  return piece('sf:door:terrace', [-150, -160, 70, 12], (P) => {
    // the moonlight in the arch
    const inner = soft(feet([[-34, 6], [-34, -84], [-20, -110], [0, -118], [20, -110], [34, -84], [34, 6]]), 30);
    P.detail(inner, lin(0, -118, 0, 4, [[0, rgba('#ffffff', 0.85)], [0.6, rgba('#e6e0ff', 0.6)], [1, rgba('#c8bcf0', 0.4)]]));
    for (let k = 0; k < 6; k++) {
      const y = -4 - k * 18;
      const w = 30 - k * 3.6;
      P.add(soft([[-w, y - 5], [w, y - 5], [w - 2, y + 1], [-w + 2, y + 1]], 2.4), lin(0, y - 5, 0, y + 1, [[0, rgba('#ffffff', 0.95)], [1, rgba('#d4ccf6', 0.7)]]), true, { lw: 0.6, lc: rgba('#a898d8', 0.7), clip: inner });
    }
    // the brass arch
    const ring = new Path2D();
    ring.addPath(soft(feet([[-42, 6], [-42, -88], [-26, -118], [0, -128], [26, -118], [42, -88], [42, 6]]), 34));
    ring.addPath(soft(feet([[-34, 6], [-34, -84], [-20, -110], [0, -118], [20, -110], [34, -84], [34, 6]]), 30));
    P.add(ring, lin(-42, 0, 42, 0, [[0, BRASS[1]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4], rule: 'evenodd' });
    P.add(ell(0, -128, 7, 7), rad(-2, -130, 8, [[0, '#ffffff'], [1, BRASS[2]]]), true, { lw: 0.8, lc: BRASS[4] });
    // its signpost, west of it
    P.add(box(-90, -76, 7, 86, 3), sideLit(-90, -83, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = signBoard(P, -140, -104, -50, -78, 1, ['#f6f2ff', '#dcd4f6'], PAINT[3]);
    P.band(b, [[-137, -101.5], [-53, -101.5]], 1.4, rgba('#ffffff', 0.7));
    letterWords(P, -96, -90.5, 'Moon Terrace', 'sfMoonRoad', 80);
  }, { out: BRASS[4], lw: 1 });
}
export const TERRACE_ARCH = { w: 34, h: 118 };

// ---------- the props ----------
// The phase paint: four paint tins on the floor, lids off, FULL, HALF, CRESCENT and NEW, a stir stick in HALF, drips
// down their sides (each its own size, each its own paint).
export const POT_XS = [-84, -28, 28, 84];
const POT_PAINT = [
  { label: 'FULL', c: [MOON[0], MOON[2], MOON[4]], dark: 0 },
  { label: 'HALF', c: [MOON[1], MOON[2], MOON[4]], dark: 0.5 },
  { label: 'CRESCENT', c: [MOON[1], MOON[2], MOON[4]], dark: 0.8 },
  { label: 'NEW', c: [PAINT[2], PAINT[3], PAINT[5]], dark: 0 },
];
export const POT_TOP = -46;
export function potsPiece() {
  return piece('sf:pots', [-120, -104, 120, 12], (P) => {
    POT_XS.forEach((x, i) => {
      const p = POT_PAINT[i];
      const w = 22 + (i % 2) * 2;
      const t = POT_TOP + (i === 1 ? -4 : i === 3 ? 4 : 0);
      const tin = soft([[x - w, t], [x + w, t], [x + w - 3, 8], [x - w + 3, 8]], 4);
      P.add(tin, sideLit(x - w, x + w, TIN, 1, 4), true, { lw: 1, lc: TIN[4] });
      P.band(tin, [[x - w + 5, t + 4], [x - w + 6, 4]], 3, rgba('#ffffff', 0.7), { clip: tin, blur: 0.8 });
      for (const yy of [t + 8, 2]) P.band(tin, [[x - w, yy], [x + w, yy]], 1.6, rgba(TIN[4], 0.5), { clip: tin });
      // the label
      const lab = box(x - w + 4, t + 14, w * 2 - 8, 20, 3);
      P.add(lab, '#fffaf0', true, { lw: 0.7, lc: TIN[3] });
      letterWords(P, x, t + 22, p.label, 'sfPot', w * 2 - 12);
      // a little moon on the label in its own phase
      const mx = x;
      const my = t + 30;
      P.detail(ell(mx, my, 3, 3), MOON[2]);
      if (i === 1) P.detail(poly([[mx, my - 3], [mx + 3.2, my - 3], [mx + 3.2, my + 3], [mx, my + 3]]), PAINT[3], { clip: ell(mx, my, 3, 3) });
      if (i === 2) P.detail(ell(mx + 1.4, my, 3, 3), PAINT[3], { clip: ell(mx, my, 3, 3) });
      if (i === 3) P.detail(ell(mx, my, 3, 3), PAINT[3]);
      // the rim and the paint in it
      P.add(ell(x, t, w, 5), lin(0, t - 5, 0, t + 5, [[0, TIN[1]], [1, TIN[3]]]), true, { lw: 0.9, lc: TIN[4] });
      const surf = ell(x, t + 0.6, w - 3, 3.6);
      P.detail(surf, lin(x - w, 0, x + w, 0, [[0, p.c[0]], [1, p.c[1]]]));
      if (p.dark) P.detail(poly([[x - w + (w * 2) * (1 - p.dark), t - 6], [x + w, t - 6], [x + w, t + 6], [x - w + (w * 2) * (1 - p.dark) - 4, t + 6]]), PAINT[3], { clip: surf });
      // a drip down its side
      const dx = x + (i % 2 ? 1 : -1) * (w - 7);
      const col = i === 3 ? PAINT[3] : i === 2 ? PAINT[3] : MOON[2];
      P.add(soft([[dx - 3, t + 2], [dx + 3, t + 2], [dx + 2.4, t + 12 + i * 3], [dx - 2.4, t + 12 + i * 3]], 2.2), col, true, { lw: 0.6, lc: i >= 2 ? PAINT[5] : MOON[4] });
    });
    // the stir stick standing in HALF
    P.add(soft([[POT_XS[1] + 4, POT_TOP - 4], [POT_XS[1] + 10, POT_TOP - 40], [POT_XS[1] + 15, POT_TOP - 39], [POT_XS[1] + 10, POT_TOP - 2]], 2.4), sideLit(0, 6, WOOD, 1, 3), true, { lw: 0.8, lc: WOOD[5] });
    P.detail(soft([[POT_XS[1] + 4.4, POT_TOP - 8], [POT_XS[1] + 6.6, POT_TOP - 20], [POT_XS[1] + 11.6, POT_TOP - 19], [POT_XS[1] + 10, POT_TOP - 4]], 1.6), PAINT[3]);
  }, { out: TIN[4], lw: 1 });
}
// A puddle of spilt moon paint on the floor: a flat soft-edged pool of glowing cream, splashes round it (it ripples,
// index.js). Local y 0 the floor.
export const PUDDLE_W = 120;
export function puddlePiece() {
  return piece('sf:puddle', [-PUDDLE_W - 20, -10, PUDDLE_W + 20, 10], (P) => {
    const W = PUDDLE_W;
    // (a soft rounded pool, its ends blunt and round: never a thin point)
    const p = soft([[-W, -1], [-W * 0.55, -3.6], [-W * 0.1, -2.8], [W * 0.4, -3.8], [W, -1.4], [W, 6], [W * 0.5, 8], [-W * 0.2, 7], [-W, 6]], 5);
    P.add(p, lin(0, -5, 0, 7, [[0, MOON[0]], [0.5, MOON[1]], [1, MOON[3]]]), true, { lw: 0.9, lc: MOON[4] });
    P.band(p, [[-W * 0.7, -1.6], [W * 0.5, -2.2]], 1.4, rgba('#ffffff', 0.9), { clip: p });
    for (const [x, r] of [[-W - 10, 3], [W + 8, 2.6], [W - 18, 2], [-W * 0.4, 2]]) P.add(ell(x, x > W - 30 && x < W ? 6 : 2, r, r * 0.5), MOON[2], true, { lw: 0.6, lc: MOON[4] });
  }, { out: MOON[4], lw: 0.9 });
}
// The board: a chalkboard easel on the floor, MOON: IN FOR REPAIRS, back by full, sorry about the dark nights.
export function easelPiece() {
  return piece('sf:board', [-78, -130, 78, 12], (P) => {
    // the back leg, then the front legs
    P.add(soft([[18, -100], [24, -100], [44, 8], [38, 8]], 2.4), sideLit(18, 44, WOOD, 3, 4), true, { lw: 0.9, lc: WOOD[5] });
    for (const x of [-54, 48]) P.add(soft([[x, -118], [x + 7, -118], [x + 9 + (x < 0 ? -6 : 6), 8], [x + 2 + (x < 0 ? -6 : 6), 8]], 2.6), sideLit(x, x + 8, WOOD, 1, 3), true, { lw: 0.9, lc: WOOD[5] });
    // the board in its frame
    const fr = box(-66, -122, 132, 86, 6);
    P.add(fr, sideLit(-66, 66, WOOD, 1, 3), true, { lw: 1, lc: WOOD[5] });
    const bd = box(-60, -116, 120, 74, 4);
    P.detail(bd, lin(0, -116, 0, -42, [[0, CHALK[0]], [1, CHALK[2]]]));
    P.band(bd, [[-56, -110], [40, -114]], 8, rgba('#ffffff', 0.06), { clip: bd, blur: 4 });
    letterWords(P, 0, -102, 'MOON:', 'sfChalkBig', 110);
    letterWords(P, 0, -87, 'IN FOR REPAIRS', 'sfChalkBig', 112);
    letterWords(P, 0, -71, 'back by full', 'sfChalk', 104);
    letterWords(P, 0, -59, 'sorry about the dark nights', 'sfChalk', 110);
    // a chalk moon in the corner, a smudge
    strokePath(P, curve([[46, -112], [52, -104], [46, -96], [50, -104]], true), rgba('#f4f0ff', 0.8), 1);
    P.detail(ell(-40, -50, 10, 2.4), rgba('#ffffff', 0.08));
    // the chalk ledge
    P.add(box(-62, -44, 124, 6, 2.4), sideLit(-62, 62, WOOD, 2, 4), true, { lw: 0.8, lc: WOOD[5] });
    P.add(box(30, -47, 12, 3.4, 1.6), '#fffaf0', true, { lw: 0.5, lc: '#c8c0b0' });
  }, { out: WOOD[5], lw: 1 });
}
// A corner of the notice pinned on the board's frame (it flutters, index.js).
export const NOTICE = [40, -106];
export function noticePiece() {
  return piece('sf:board:notice', [-2, -2, 22, 18], (P) => {
    P.add(soft([[0, 0], [18, 1], [17, 15], [1, 14]], 1.6), '#fff8e8', true, { lw: 0.6, lc: '#c8b89a' });
    for (const y of [5, 8, 11]) P.stroke([[3, y], [14, y]], rgba('#8a7a9a', 0.5), 0.7);
    P.add(ell(2, 2, 1.8, 1.8), RED[2], true, { lw: 0.4, lc: RED[4] });
  }, { out: '#c8b89a', lw: 0.6 });
}
// The stack of scaffold timber: planks laid crossways in a stack, a rope round them, its top plank loose (it rocks,
// index.js).
export const TIMBER_TOP = -40;
export function timberPiece() {
  return piece('sf:timber', [-76, -48, 76, 10], (P) => {
    const r = rng(17);
    for (let k = 0; k < 4; k++) {
      const y = -k * 10;
      const s = k % 2 ? 4 : -4;
      const pl = box(-66 + s + r() * 4, y - 9, 128 - r() * 8, k ? 9.5 : 14, 3);
      P.add(pl, lin(0, y - 9, 0, y, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
      P.detail(ell(-66 + s + 6, y - 4.5, 2.4, 3.2), WOOD[4]);
    }
    for (const x of [-30, 34]) P.stroke([[x, -42], [x - 2, 6]], '#c8aa7a', 2.4);
  }, { out: WOOD[5], lw: 0.9 });
}
export function plankPiece() {
  return piece('sf:timber:plank', [-62, -8, 62, 3], (P) => {
    const pl = box(-58, -9, 116, 9.5, 3);
    P.add(pl, lin(0, -9, 0, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 0.9, lc: WOOD[5] });
    P.detail(ell(52, -4.5, 2.4, 3.2), WOOD[4]);
  }, { out: WOOD[5], lw: 0.9 });
}
// The net hook on the crown: a brass shepherd's crook bolted to the moon by its foot plate, for hanging the dream net
// (`net`: Celeste's net hung on it, once it is).
export const HOOK = { h: 96, tip: [14, -90] };
export function hookPiece(net) {
  return piece(`sf:hook:${net ? 1 : 0}`, [-20, -110, 50, 8], (P) => {
    P.add(soft([[-14, 6], [-12, -4], [12, -4], [14, 6]], 3), lin(0, -4, 0, 6, [[0, STEEL[2]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
    for (const x of [-8, 8]) bolt(P, x, 0, 1.6);
    const pole = [[0, -2], [0, -78], [2, -92], [12, -100], [22, -94], [24, -84], [18, -78]];
    P.stroke(pole, BRASS[4], 6.4);
    P.stroke(pole, BRASS[2], 4.4);
    P.stroke(pole.slice(0, 3).map(([x, y]) => [x - 1, y]), rgba('#ffffff', 0.6), 1.2);
    P.add(ell(18, -78, 3.4, 3.4), BRASS[1], true, { lw: 0.7, lc: BRASS[4] });
    if (net) {
      // the dream net hung on it: a soft silk net, a few dream motes caught in it
      const n = curve([[16, -80], [30, -70], [34, -40], [26, -22], [14, -30], [10, -56]]);
      P.add(n, rgba('#f6f0ff', 0.55), true, { lw: 0.8, lc: '#b8a8e0' });
      for (let k = 0; k < 5; k++) P.stroke([[12 + k * 4, -74 + k * 2], [16 + k * 3, -30]], rgba('#b8a8e0', 0.6), 0.6, { clip: n });
      for (let k = 0; k < 4; k++) P.stroke([[10, -66 + k * 10], [32, -62 + k * 10]], rgba('#b8a8e0', 0.6), 0.6, { clip: n });
    }
  }, { out: BRASS[4], lw: 0.8 });
}
// The star lantern's post on the crown: a short brass post bolted down, a little lantern hanging off its arm (it turns
// on its hook, index.js).
export const LANTERN_ARM = [12, -58];
export function lanternPostPiece() {
  return piece('sf:lanternpost', [-16, -70, 22, 8], (P) => {
    P.add(soft([[-12, 6], [-10, -4], [10, -4], [12, 6]], 3), lin(0, -4, 0, 6, [[0, STEEL[2]], [1, STEEL[4]]]), true, { lw: 0.8, lc: STEEL[5] });
    P.stroke([[0, -2], [0, -58], [14, -58]], BRASS[4], 5);
    P.stroke([[0, -2], [0, -58], [14, -58]], BRASS[2], 3);
  }, { out: BRASS[4], lw: 0.8 });
}
export function lanternPiece() {
  return piece('sf:lantern', [-10, -2, 10, 28], (P) => {
    P.stroke([[0, 0], [0, 5]], BRASS[4], 1.2);
    P.add(soft([[-7, 5], [7, 5], [8, 22], [-8, 22]], 3), lin(0, 5, 0, 22, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 1, lc: BRASS[4] });
    P.add(soft([[-8, 2], [8, 2], [6, 7], [-6, 7]], 2), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    P.detail(box(-8, 21, 16, 3, 1.4), BRASS[3]);
    P.stroke([[-3, 7], [-3, 21]], rgba(BRASS[3], 0.7), 0.8);
    P.stroke([[3, 7], [3, 21]], rgba(BRASS[3], 0.7), 0.8);
  }, { out: BRASS[4], lw: 0.9 });
}
export const LANTERN_FLAME = [0, 14];
// The hatch's door, swung open on its east hinge (seen edge-on a little: index.js squeezes it as it rocks): a curved
// steel leaf with a porthole and a wheel handle.
export function hatchLeafPiece() {
  const w = HATCH.w * 0.42;
  return piece('sf:hatch:leaf', [-4, -HATCH.h - 8, w + 8, 10], (P) => {
    const leaf = soft([[0, 6], [0, -HATCH.h + 4], [w * 0.4, -HATCH.h - 2], [w, -HATCH.h + 10], [w, 0], [w * 0.5, 8]], 12);
    P.add(leaf, lin(0, 0, w, 0, [[0, STEEL[3]], [0.4, STEEL[1]], [1, STEEL[2]]]), true, { lw: 1.1, lc: STEEL[5] });
    P.add(ell(w * 0.52, -HATCH.h * 0.6, w * 0.24, w * 0.3), lin(0, -HATCH.h * 0.7, 0, -HATCH.h * 0.5, [[0, '#d8e6ff'], [1, '#8a9ad0']]), true, { lw: 1, lc: STEEL[5] });
    P.detail(ell(w * 0.46, -HATCH.h * 0.66, w * 0.08, w * 0.1), rgba('#ffffff', 0.8));
    // its handwheel: a brass ring on three spokes round a hub
    const hx = w * 0.55;
    const hy = -HATCH.h * 0.26;
    for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + (k * TAU) / 3;
      P.stroke([[hx, hy], [hx + Math.cos(a) * 8, hy + Math.sin(a) * 8]], BRASS[4], 2);
    }
    const ring = [];
    for (let k = 0; k <= 24; k++) ring.push([hx + Math.cos((k / 24) * TAU) * 9, hy + Math.sin((k / 24) * TAU) * 9]);
    P.stroke(ring, BRASS[4], 3);
    P.stroke(ring, BRASS[2], 1.6);
    P.add(ell(hx, hy, 2.8, 2.8), BRASS[2], true, { lw: 0.7, lc: BRASS[4] });
    for (let k = 0; k < 5; k++) bolt(P, 5, -8 - k * ((HATCH.h - 16) / 4), 1.6);
  }, { out: STEEL[5], lw: 1 });
}
// The TEMPORARY BULB board hanging under the board below the hatch, on two strings (it swings, index.js).
export function bulbSignPiece() {
  return piece('sf:bulbsign', [-50, -2, 50, 44], (P) => {
    P.stroke([[-34, 0], [-30, 14]], '#c8aa7a', 1.2);
    P.stroke([[34, 0], [30, 14]], '#c8aa7a', 1.2);
    const b = box(-44, 14, 88, 24, 6);
    P.add(b, lin(0, 14, 0, 38, [[0, LAMP[1]], [1, LAMP[2]]]), true, { lw: 1, lc: BRASS[4] });
    P.band(b, [[-40, 17], [40, 17]], 1.6, rgba('#ffffff', 0.7), { clip: b });
    letterWords(P, 0, 26.5, 'TEMPORARY BULB', 'sfBulb', 80);
  }, { out: BRASS[4], lw: 1 });
}
// The lambs' cradle: a window-cleaner's box gondola with a rail round it, a bucket and a sponge on it, hung on two ropes
// (index.js draws the ropes up to the board over it, and moves it up and down).
export const CRADLE = { w: 120, h: 26, rail: 22 };
export function cradlePiece() {
  const { w, h, rail } = CRADLE;
  return piece('sf:cradle', [-w / 2 - 10, -rail - 10, w / 2 + 10, h + 6], (P) => {
    // the far rail behind, the floor, the box front, the near rail
    P.stroke([[-w / 2 + 6, -rail], [w / 2 - 6, -rail]], STEEL[4], 2.4);
    for (const x of [-w / 2 + 4, 0, w / 2 - 4]) P.stroke([[x, -rail], [x, 2]], STEEL[4], 2.4);
    const bx = soft([[-w / 2, 0], [w / 2, 0], [w / 2 - 6, h], [-w / 2 + 6, h]], 6);
    P.add(bx, lin(0, 0, 0, h, [[0, '#9ad0e8'], [1, '#5a96c0']]), true, { lw: 1, lc: '#3e6e98' });
    P.band(bx, [[-w / 2 + 4, 3], [w / 2 - 4, 3]], 2, rgba('#ffffff', 0.7), { clip: bx });
    letterWords(P, 0, h * 0.55, 'POLISH CO.', 'sfCradle', w - 30);
    P.stroke([[-w / 2 + 4, -rail], [w / 2 - 4, -rail]], STEEL[3], 2);
    // a bucket hung by its rim over the end post, a sponge against the other (each up against its post: no slivers of
    // moon between)
    P.add(soft([[w / 2 - 18, -rail - 2], [w / 2 + 2, -rail - 2], [w / 2, -rail + 14], [w / 2 - 16, -rail + 14]], 2.4), lin(0, -rail - 2, 0, -rail + 14, [[0, TIN[1]], [1, TIN[3]]]), true, { lw: 0.8, lc: TIN[4] });
    P.add(box(w / 2 - 19, -rail - 4, 22, 4, 2), TIN[2], true, { lw: 0.7, lc: TIN[4] });
    P.add(soft([[-w / 2 + 1, 0], [-w / 2 + 20, 0], [-w / 2 + 20, -9], [-w / 2 + 1, -9]], 3), '#ffe680', true, { lw: 0.7, lc: '#c8a040' });
  }, { out: '#3e6e98', lw: 1 });
}
// A work lamp hanging under a deck: a short cord, a caged bulb (it glows, index.js).
export function bulbPiece() {
  return piece('sf:bulb', [-9, -4, 9, 26], (P) => {
    P.stroke([[0, -4], [0, 8]], '#4a4058', 1.3);
    P.add(box(-4, 6, 8, 5, 1.6), STEEL[3], true, { lw: 0.6, lc: STEEL[5] });
    P.add(ell(0, 17, 6.4, 7.2), rad(-1.5, 15, 8, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 0.8, lc: BRASS[4] });
    for (const a of [-0.6, 0, 0.6]) strokePath(P, curve([[Math.sin(a) * 6, 10], [Math.sin(a) * 9, 17], [Math.sin(a) * 6, 24]], false), STEEL[4], 0.9);
  }, { out: STEEL[5], lw: 0.8 });
}
export const BULB_GLOW = [0, 17];

// ---------- the Sky Whale ----------
// The Sky Whale swimming over (local x 0 her middle, y 0 her middle, facing east): a big soft dusk-blue body freckled
// with little stars along her back, a pale belly with soft grooves, her eye (awake, or shut asleep), a pectoral fin and
// her tail flukes (index.js turns them); `lantern`: the star lantern on her brow.
export const WHALE_SIZE = { len: 580, h: 170 };
export const WHALE_FIN = [70, 36];
export const WHALE_TAIL = [-250, -6];
export const WHALE_EYE = [176, 6];
export const WHALE_LAMP = [208, -58];
export function whalePiece(awake, lantern) {
  const { len, h } = WHALE_SIZE;
  return piece(`sf:whale:${awake ? 1 : 0}:${lantern ? 1 : 0}`, [-len / 2 - 20, -h / 2 - 40, len / 2 + 20, h / 2 + 20], (P) => {
    const body = curve([[-260, -6], [-200, -34], [-100, -70], [40, -84], [170, -74], [262, -30], [280, 10], [250, 50], [150, 78], [20, 80], [-120, 54], [-220, 22]]);
    P.add(body, lin(0, -84, 0, 80, [[0, WHALE[3]], [0.4, WHALE[2]], [0.62, WHALE[1]], [1, WHALE[1]]]), true, { lw: 1.6, lc: WHALE[5] });
    // the belly, pale, with its long soft grooves
    const belly = curve([[-200, 26], [-60, 30], [100, 34], [230, 20], [262, 40], [210, 66], [100, 80], [-40, 70], [-150, 48]]);
    P.add(belly, lin(0, 20, 0, 80, [[0, BELLY[0]], [1, BELLY[2]]]), false, { clip: body });
    for (let k = 0; k < 5; k++) P.band(belly, [[-120 + k * 6, 42 + k * 6], [60, 48 + k * 6.4], [210, 36 + k * 7]], 1.4, rgba(BELLY[3], 0.7), { clip: [belly, body] });
    // her back, deeper, and the star freckles along it
    P.band(body, [[-220, 4], [-100, -50], [40, -66], [170, -58], [250, -20]], 26, rgba(WHALE[4], 0.4), { clip: body, blur: 8 });
    const r = rng(91);
    for (let k = 0; k < 22; k++) {
      const u = r();
      const x = -200 + u * 420;
      const y = -54 + Math.abs(u - 0.6) * 60 + r() * 26;
      const s = 1.2 + r() * 1.8;
      P.detail(poly([[x, y - s * 1.8], [x + s * 0.5, y - s * 0.5], [x + s * 1.8, y], [x + s * 0.5, y + s * 0.5], [x, y + s * 1.8], [x - s * 0.5, y + s * 0.5], [x - s * 1.8, y], [x - s * 0.5, y - s * 0.5]]), rgba('#fff6d0', 0.85), { clip: body });
    }
    // a lit rim along her top
    P.band(body, [[-180, -22], [-60, -64], [80, -80], [200, -62]], 4, rgba(WHALE[0], 0.6), { clip: body, blur: 2 });
    // soft cloud tufts riding on her back
    for (const [x, s] of [[-40, 1], [90, 0.8]]) {
      const c = curve([[x - 30 * s, -66], [x - 20 * s, -86], [x, -94], [x + 22 * s, -88], [x + 32 * s, -70], [x, -64]]);
      P.add(c, lin(0, -94, 0, -64, [[0, '#ffffff'], [1, CLOUD[2]]]), true, { lw: 0.9, lc: CLOUD[4] });
    }
    // her face: the eye, a blush, the mouth line
    const [ex, ey] = WHALE_EYE;
    if (awake) {
      P.add(ell(ex, ey, 9, 11), '#2a2850', false);
      P.detail(ell(ex - 3, ey - 4, 3.4, 3.4), '#ffffff');
      P.detail(ell(ex + 3, ey + 4, 1.4, 1.4), '#ffffff');
    } else strokePath(P, curve([[ex - 10, ey], [ex, ey + 6], [ex + 10, ey]], false), '#2a2850', 2.4);
    P.detail(ell(ex + 4, ey + 20, 12, 6), rgba('#ff9ab8', 0.45));
    strokePath(P, curve([[150, 40], [210, 44], [262, 30]], false), rgba(WHALE[5], 0.7), 1.6);
    if (lantern) {
      const [lx, ly] = WHALE_LAMP;
      P.stroke([[lx - 14, ly + 18], [lx, ly + 6], [lx + 12, ly + 18]], BRASS[3], 1.6);
      P.add(soft([[lx - 7, ly - 8], [lx + 7, ly - 8], [lx + 8, ly + 8], [lx - 8, ly + 8]], 3), lin(0, ly - 8, 0, ly + 8, [[0, LAMP[0]], [1, LAMP[2]]]), true, { lw: 1, lc: BRASS[4] });
      P.detail(poly([[lx, ly - 5], [lx + 1.4, ly - 1.4], [lx + 5, ly], [lx + 1.4, ly + 1.4], [lx, ly + 5], [lx - 1.4, ly + 1.4], [lx - 5, ly], [lx - 1.4, ly - 1.4]]), '#ffd040');
    }
  }, { out: WHALE[5], lw: 1.6 });
}
export function whaleFinPiece() {
  return piece('sf:whale:fin', [-10, -10, 80, 34], (P) => {
    const f = curve([[0, -4], [30, 2], [66, 18], [74, 28], [52, 26], [14, 12], [-2, 6]]);
    P.add(f, lin(0, -4, 0, 28, [[0, WHALE[2]], [1, WHALE[3]]]), true, { lw: 1.2, lc: WHALE[5] });
    P.band(f, [[6, 0], [40, 8], [68, 22]], 2, rgba(WHALE[0], 0.5), { clip: f });
  }, { out: WHALE[5], lw: 1.2 });
}
export function whaleTailPiece() {
  return piece('sf:whale:tail', [-110, -70, 20, 70], (P) => {
    const t = curve([[10, -10], [-30, -14], [-70, -54], [-100, -62], [-90, -30], [-76, 0], [-90, 30], [-100, 62], [-70, 54], [-30, 14], [10, 10]]);
    P.add(t, lin(0, -60, 0, 60, [[0, WHALE[3]], [0.5, WHALE[2]], [1, WHALE[3]]]), true, { lw: 1.4, lc: WHALE[5] });
    P.band(t, [[-30, -8], [-70, -44], [-94, -56]], 2.4, rgba(WHALE[0], 0.5), { clip: t });
  }, { out: WHALE[5], lw: 1.4 });
}

