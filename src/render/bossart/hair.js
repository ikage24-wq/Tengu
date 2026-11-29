// The bosses' hair painter (2026-11-29, the player on Lady Chanterelle: "the hair is incoherent ... this is
// the weakest part right now", then "remove bad rules and let's make up better ones"). Hair is designed, then
// drawn (the game's CLAUDE.md, "Painted heads and hair"): a silhouette of a few big clumps flowing from the
// parting, each clump narrowing smoothly to a soft comma point, shaded in masses (its own shade side, the
// shadow the clump in front casts on it, a deep mass inside, a lit top, a rim of light, one broken shine
// band), the ink only on the silhouette, a soft line in the hair's own shadow colour where it lies over the
// face. Only ways of painting live here; each boss designs its own hair with them.
//   clump(line, W, shade, k, p)   a clump down its centre line (root to tip), W wide at the root
//   paintGroup(P, R, clumps, o)   paints clumps back to front (o.fill, o.mass, o.edge: the face to edge over)
//   shine(P, clumps, ringY)       one crisp glint per clump where the shine ring crosses it
//   scalp(P, R, edge, crown)      the hair over the scalp under a fringe, in the inner tone (the gaps' depth)
//   castOnFace(P, clumps, head, col)  the fringe's soft shadow on the skin
// R, a hair ramp: { hi, lt, base, sh1, sh2, deep, rim, out } (out: the hair's own outline colour).
import { cr, poly, ribbon, sideOf, swell, rgba, mixHex, lin } from './kit.js';

// A clump: its centre line (root to tip) and width W, full most of its length and narrowing near the end to
// a soft point (k how far it narrows, p how late); `shade` the side in shadow (+1 its left, -1 its right).
// (W may instead be a width function, as the kit's taper(w0, w1): Lady Marigold's smooth rounded ends)
export function clump(line, W, shade = 1, k = 0.9, p = 2.2) {
  const c = cr(line, false, 8);
  const w = typeof W === 'function' ? W : (u) => W * (1 - k * u ** p) + 0.2;
  if (typeof W === 'function') W = W(0);
  const pts = ribbon(c, w, { n: 1 });
  return { line: c, w, W, shade, pts, path: poly(cr(pts, true, 2)) };
}
export const unionOf = (list) => {
  const u = new Path2D();
  for (const c of list) u.addPath(c.path);
  return u;
};
export const shifted = (c, dx, dy) => poly(cr(c.pts.map(([x, y]) => [x + dx, y + dy]), true, 2));
// the fill all of a head's clumps share: one light from above, lighter at the crown, deeper toward the ends
export const hairFill = (R, y0 = -34, y1 = 30) => lin(0, y0, 0, y1, [[0, mixHex(R.base, R.lt, 0.35)], [0.35, R.base], [0.7, mixHex(R.base, R.sh1, 0.4)], [1, mixHex(R.base, R.sh1, 0.75)]]);

// Paints a group of clumps back to front: each one's cast shadow on those already down, its fill (outlined
// in the hair's own colour, so only the group's outer edge keeps its ink), the soft shade down its shadow
// side, a slim light down its lit side; with o.edge (the face's shape), its edge over the face as a soft line
// in its own shadow colour, laid down before the clumps in front cover it, so no line crosses the hair.
// o.mass: a mass under the clumps (each widened, in the inner tone) so a group reads as one shape.
export function paintGroup(P, R, clumps, { fill = hairFill(R), cast = true, mass = false, edge = null, lines = false } = {}) {
  const done = [];
  if (mass) {
    for (const c of clumps) P.add(poly(cr(ribbon(c.line, (u) => c.w(u) * 1.7 + 0.6, { n: 1 }), true, 2)), lin(0, -34, 0, 46, [[0, mixHex(R.sh1, R.base, 0.4)], [1, R.sh2]]), true, { lc: R.out });
  }
  for (const c of clumps) {
    if (cast && done.length) P.detail(shifted(c, -c.shade * 0.5, 1.4), rgba(R.sh2, 0.55), { clip: unionOf(done), blur: 0.8 });
    P.add(c.path, fill, true, { lc: R.out });
    const a = c.line[0];
    const b = c.line[c.line.length - 1];
    // (fading in below the root and out before the tip, so the shading never ends in a dark sliver at the point)
    const grow = (col, al) => lin(a[0], a[1], b[0], b[1], [[0, rgba(col, 0)], [0.25, rgba(col, al)], [0.78, rgba(col, al)], [1, rgba(col, 0)]]);
    P.detail(poly(ribbon(sideOf(c.line, c.w, c.shade * 0.55), (u) => c.w(u) * 0.62, { n: 1 })), grow(R.sh1, 0.85), { clip: c.path, blur: 0.7 });
    P.detail(poly(ribbon(sideOf(c.line, c.w, c.shade * 0.88), (u) => c.w(u) * 0.2 + 0.2, { n: 1 })), grow(R.sh2, 0.55), { clip: c.path, blur: 0.4 });
    const lit = sideOf(c.line, c.w, -c.shade * 0.5);
    P.detail(poly(ribbon(lit.slice(Math.round(lit.length * 0.15), Math.round(lit.length * 0.7)), swell(0.55, 0.02), { n: 1 })), rgba(R.lt, 0.45), { clip: c.path, blur: 0.25 });
    if (edge) P.stroke(cr(c.pts, true, 1), rgba(R.sh2, 0.8), 0.5, { clip: edge });
    // (its side lines here, clipped to it, before the clumps in front: no line ever crosses another clump)
    if (lines) for (const k of [-0.9, 0.9]) {
      const e = sideOf(c.line, c.w, k);
      P.stroke(e.slice(Math.round(e.length * 0.3), Math.round(e.length * 0.8)), rgba(R.sh2, 0.5), 0.42, { clip: c.path });
    }
    done.push(c);
  }
  return unionOf(done);
}
// One crisp glint per clump where the shine ring (y = ringY at the middle, curving down to the sides)
// crosses it, lining up across the clumps into one broken band.
export function shine(P, clumps, ringY, rx = 24, tilt = 0.08, hi = '#ffffff') {
  for (const c0 of clumps) {
    const c = { ...c0, hi };
    let best = -1;
    let bd = 1e9;
    c.line.forEach(([x, y], i) => {
      const d = Math.abs(y - (ringY + (x / rx) ** 2 * 6 + x * tilt));
      if (d < bd) {
        bd = d;
        best = i;
      }
    });
    if (best < 0 || bd > 2.4) continue;
    const u = best / (c.line.length - 1);
    const [x, y] = c.line[best];
    const half = c.w(u) * 0.34;
    const sl = ((2 * x) / rx ** 2) * 6 + tilt;
    const g = [[x - half, y - sl * half + 0.2], [x, y - 0.25], [x + half, y + sl * half + 0.2]];
    // (Lady Marigold's glint: a soft band in the hair's own highlight, a crisp white line inside it)
    P.detail(poly(ribbon(g, swell(1.3, 0.05), { n: 3 })), rgba(c.hi ?? '#ffffff', 0.6), { clip: c.path, blur: 0.25 });
    P.detail(poly(ribbon(g.map(([gx, gy]) => [gx, gy]), swell(0.5, 0.03), { n: 3 })), rgba('#ffffff', 0.9), { clip: c.path, blur: 0.08 });
  }
}
// The hair over the scalp under a fringe, from the hairline (`edge`, left to right) up over the crown
// (`crown`, right to left), in the deeper inner tone, so the gaps between fringe clumps read as depth.
export function scalp(P, R, edge, crown) {
  const p = poly(cr([...edge, ...crown], true, 5));
  P.add(p, lin(0, -34, 0, 2, [[0, R.base], [0.5, mixHex(R.base, R.sh1, 0.5)], [1, R.sh1]]), true, { lc: R.out });
  P.detail(poly(cr(edge.map(([x, y]) => [x, y - 2]), false, 4).concat([[24, -30], [-24, -30]])), rgba(R.sh2, 0.5), { clip: p, blur: 1.6 });
  return p;
}
// The fringe's soft shadow on the skin: each front clump a little lower, in the skin's shade.
export function castOnFace(P, clumps, head, col) {
  for (const c of clumps) P.detail(shifted(c, 0.4, 2), col, { clip: head, blur: 0.8 });
}

// Fine lines down each clump's two sides from a third of the way down (never round its root, so no loops at
// the parting), in the hair's deepest shade: how Lady Marigold's locks read as layered hair.
// (Only for a single clump or clumps that don't overlap: lines drawn after a group lie over the clumps in
// front; inside a group use paintGroup's `lines`, which draws each clump's lines before the next clump.)
export function sideLines(P, R, clumps, from = 0.3, al = 0.55) {
  for (const c of clumps) {
    for (const k of [-0.97, 0.97]) {
      const e = sideOf(c.line, c.w, k);
      P.stroke(e.slice(Math.round(e.length * from), Math.round(e.length * 0.94)), rgba(R.sh2, al), 0.42, { clip: c.path });
    }
  }
}
// The ring of shine round a crown (a soft band in the highlight, a thin white line inside it, fading at both
// ends) and the rim of light along its top: Lady Marigold's.
export function crownShine(P, R, clip, y0 = -21, crownTop = null) {
  const arcY = (dx) => y0 + 6.2 * (dx / 20) ** 2;
  const band = [];
  for (let k = 0; k <= 40; k++) band.push([-20 + k, arcY(-20 + k)]);
  const fade = (a, col) => lin(-20, 0, 20, 0, [[0, rgba(col, 0)], [0.2, rgba(col, a)], [0.8, rgba(col, a)], [1, rgba(col, 0)]]);
  P.detail(poly(cr(ribbon(band, () => 4.2, { n: 1 }), true, 2)), fade(0.42, R.hi), { clip, blur: 0.8 });
  P.detail(poly(cr(ribbon(band, () => 1.3, { n: 1 }), true, 2)), fade(0.5, '#ffffff'), { clip, blur: 0.3 });
  if (crownTop) P.band(clip, crownTop, swell(1.3, 0.05), rgba(R.rim, 0.6), { blur: 0.35 });
}
