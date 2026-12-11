// The Yeti Cub's parts (2026-12-09, Frozen Peak's "Let Me In": concept tv/studio/concept/peak-lineup.png). A round
// white yeti cub dressed for a summer it isn't allowed into: teal swim goggles on a pink strap pushed up on its
// forehead, orange water wings on its stubby arms, a yellow swim ring with red stripes and a rubber duck round its
// tummy. Its own face: a blue heart-shaped face patch, two navy oval eyes with two shines each, a little blue nose,
// a gap-toothed grin.
//
// Every part is a piece of the bosses' kit, in its design units: the creature base's own (a third of a game pixel),
// the ground at y 0, its middle at x 0, y up negative, facing +x. The painter (index.js) puts each on its bone.
// Its fur is soft scallops all round (never spikes), shaded lilac-blue; its outline a soft blue-grey ink, outer
// edge only.
import { lerp, clamp, cr, poly, smooth, ell, ribbon, swell, rgba, mixHex, lin, rad, piece as kitPiece } from '../bossart/kit.js';
// (the cub is huge, 2026-12-11, the player: "yeti is a bit small needs to be huge": index.js draws its rig and every
// piece SIZE times the base's; its outlines kept at everyone's weight)
export const SIZE = 2.2;
const piece = (key, box, build, o = {}) => kitPiece(key, box, build, { ...o, line: 1 / SIZE });

export const ARM_SHIFT = { N: [7, 1], F: [-7, 1] };
// its joints at rest (the creature base's, measured)
export const JD = {
  hip: [0, -34], navel: [0, -39.2], ribs: [0, -45.6], stern: [0, -63.2], neck: [1, -67], crown: [1, -108],
  // (its arms are its own fit, out from the base's by ARM_SHIFT: they hang at the sides of its round body, not
  // inside it)
  shF: [-21, -58], elF: [-22.2, -47.6], wrF: [-22.5, -38.2], shN: [21, -58], elN: [22.2, -47.6], wrN: [22.5, -38.2],
  hipF: [-8.2, -34], kneeF: [-8.2, -21], ankF: [-8.2, -8], hipN: [8.2, -34], kneeN: [8.2, -21], ankN: [8.2, -8],
};
export const C = {
  fur: '#fbfbff', furL: '#ffffff', furD: '#e2e5f7', furDD: '#c9cdee', furInk: '#8e95c6',
  face: '#7084d8', faceL: '#97a8ee', faceD: '#5568bb', faceInk: '#45559e',
  eye: '#1d2252', eyeL: '#3a4590', mouth: '#2e2558', tongue: '#ff8eab', tongueD: '#e8657f', tooth: '#ffffff', blush: '#ffa3c8',
  lens: '#6dd8e8', lensL: '#cdf6fb', lensD: '#36aec4', frame: '#2fa2b8', frameInk: '#22788c', strap: '#ff7ea8', strapD: '#e45e8c',
  wing: '#ff9b3d', wingL: '#ffc887', wingD: '#e6711d', wingInk: '#b45a20', valve: '#fff4e6',
  ring: '#ffd64a', ringL: '#fff2a6', ringD: '#efb02a', ringInk: '#b9861c', stripe: '#ff5d5d', stripeD: '#de3f4a',
  duck: '#ffe266', duckD: '#f2bd2c', beak: '#ff9b3d', duckInk: '#b98b1c',
};
const LW = 1.3;

// ---------- fur ----------
// A soft scalloped edge round a closed shape: `base` its points (smoothed), `bumps` how many scallops, `amp` how deep;
// each scallop a round bulge with a soft dip between (never a point).
function fluff(base, bumps, amp, ph = 0) {
  const c = cr(base, true, 8);
  const N = c.length;
  const acc = [0];
  for (let i = 1; i <= N; i++) acc.push(acc[i - 1] + Math.hypot(c[i % N][0] - c[i - 1][0], c[i % N][1] - c[i - 1][1]));
  const L = acc[N];
  // (resampled evenly along it, then pushed out along its normal: |sin| gives round bulges with soft dips)
  const M = bumps * 6;
  const out = [];
  let j = 0;
  for (let i = 0; i < M; i++) {
    const s = (i / M) * L;
    while (acc[j + 1] < s) j++;
    const u = (s - acc[j]) / (acc[j + 1] - acc[j] || 1);
    const a = c[j];
    const b = c[(j + 1) % N];
    const p = [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = (b[1] - a[1]) / d;
    const ny = -(b[0] - a[0]) / d;
    const k = Math.abs(Math.sin(Math.PI * (i / 6 + ph))) ** 0.55 - 0.55;
    out.push([p[0] + nx * amp * k, p[1] + ny * amp * k]);
  }
  return poly(cr(out, true, 3));
}
// (an oval's points)
const oval = (x, y, rx, ry, n = 16, a0 = 0) => Array.from({ length: n }, (_, i) => {
  const t = a0 + (i / n) * Math.PI * 2;
  return [x + Math.cos(t) * rx, y + Math.sin(t) * ry];
});
// its fur's fill: lit from above and in front
const furFill = (x, y0, y1, near = true) => lin(x + 6, y0, x - 6, y1, [[0, near ? C.furL : C.fur], [0.55, near ? C.fur : C.furD], [1, C.furD]]);
// a soft lilac-blue shade along a line inside a clip
const shade = (P, clip, line, w, a = 0.5, col = C.furDD) => P.band(clip, line, swell(w, 0.2), rgba(col, a), { blur: 0.9 });
// little curls of fur drawn in (soft short arcs, no ink lines): `at` [[x, y, size, turn]]
function tufts(P, clip, at, col = C.furDD, a = 0.7) {
  for (const [x, y, s, r] of at) {
    const p = new Path2D();
    p.moveTo(x - s * Math.cos(r), y - s * Math.sin(r));
    p.quadraticCurveTo(x + s * 0.2 * Math.sin(r), y - s * 0.5, x + s * Math.cos(r), y + s * Math.sin(r) - s * 0.2);
    P.items.push({ path: p, line: false, strokeOnly: rgba(col, a), slw: 0.55, clip });
  }
}

// ---------- head ----------
export const HEAD_C = [2, -87];
const headBase = () => [[2, -111], [16, -108], [27, -99], [31, -86], [27, -72], [15, -64], [2, -62], [-12, -64], [-23, -72], [-27, -86], [-23, -99], [-12, -108]];
export const headPath = () => fluff(headBase(), 15, 2.4);
// its round ears, on top at the sides (far behind, near in front of the fur's edge), each its own swing
export const EAR_ROOT = { F: [-15, -101], N: [19, -101] };
export function earPiece(k) {
  const [x, y] = k === 'N' ? [22, -107] : [-18, -107];
  return piece(`yeti:ear:${k}`, [x - 10, y - 10, x + 10, y + 12], (P) => {
    const e = fluff(oval(x, y, 7.4, 7, 12), 7, 1.1);
    P.add(e, furFill(x, y - 7, y + 7, k === 'N'));
    P.detail(ell(x + (k === 'N' ? 0.6 : 0.4), y + 0.6, 4, 3.8), lin(x, y - 4, x, y + 4, [[0, C.faceD], [1, C.face]]), { clip: e });
    P.detail(ell(x + 0.8, y - 1.6, 1.6, 1.1), rgba(C.faceL, 0.7), { clip: e });
    shade(P, e, [[x - 6, y + 4], [x, y + 6.4], [x + 6, y + 4]], 1.4, 0.45);
  }, { out: C.furInk, lw: LW });
}
// the fur of its head (and the patch's soft fur rim)
export function headPiece() {
  return piece('yeti:head', [-34, -116, 36, -56], (P) => {
    const h = headPath();
    P.add(h, lin(10, -110, -6, -62, [[0, C.furL], [0.5, C.fur], [1, C.furD]]));
    // (round shading: under its cheeks, the back of its head)
    shade(P, h, [[-24, -78], [-12, -66], [2, -64], [16, -66], [26, -76]], 3.4, 0.55);
    shade(P, h, [[-25, -96], [-27, -84], [-23, -73]], 3, 0.45);
    P.glow(h, 8, -104, 12, '#ffffff', 0.9);
    tufts(P, h, [[-18, -100, 2.2, 0.5], [-21, -90, 2, 1.2], [24, -92, 2, -1.1], [-6, -107, 1.8, 0.2], [14, -106, 1.8, -0.2], [-16, -72, 2, 2.4], [20, -71, 2, -2.4]]);
    // the little tuft standing up at its crown
    const tf = smooth([[0, -109], [1.4, -115.4], [4.4, -117], [3.8, -113], [6.8, -114.6], [5.8, -109]], 4);
    P.add(tf, C.fur);
  }, { out: C.furInk, lw: LW });
}
// its face patch, its eyes, nose and grin, with each look:
//   idle (the grin), blink, happy (^ ^, a big open grin), squish (pressed flat: >_< and a wide toothy smile),
//   angry (flat-topped eyes, gritted gap teeth), hurt (> <, a wobbly mouth), eep (wide ring eyes, a small o),
//   blow (puffed cheeks, lips in a little o), tongue (looking up, tongue out to catch a flake), focus (narrowed,
//   tongue poking from the corner), dead (swirls, tongue out)
export const FACES = ['idle', 'blink', 'happy', 'squish', 'angry', 'hurt', 'eep', 'blow', 'tongue', 'focus', 'dead'];
const PATCH = () => [[5, -94.6], [9.6, -97.6], [16.6, -96], [21, -88.4], [19.6, -78.6], [13.4, -71.6], [5.2, -69.6], [-2.8, -71.8], [-9, -78.8], [-10.6, -88.6], [-6.4, -96.2], [0.4, -97.6]];
export const EYES = [[-0.6, -86.4], [10.8, -86.4]];
export function facePiece(f) {
  return piece(`yeti:face:${f}`, [-16, -104, 26, -64], (P) => {
    const sq = f === 'squish' ? 1 : 0;
    const pts = PATCH().map(([x, y]) => [x + (x - 5) * sq * 0.08, y + (y + 84) * -sq * 0.06]);
    const pt = smooth(pts, 6);
    P.add(pt, lin(4, -98, 6, -70, [[0, C.faceD], [0.35, C.face], [1, C.faceL]]), true, { lc: C.faceInk, lw: 0.75 });
    // (its fur's soft shadow over the top of the patch, and a sheen on its cheeks)
    shade(P, pt, [[-8, -95], [0, -96.6], [5, -93.6], [10, -96.6], [19, -94]], 2.6, 0.55, C.faceD);
    P.glow(pt, 15.6, -80, 4.6, C.faceL, 0.5);
    P.glow(pt, -5, -80, 4, C.faceL, 0.35);
    const ink = (path, w, col = C.eye) => P.items.push({ path, line: false, strokeOnly: col, slw: w });
    const arc = (x, y, w, up, lw = 1) => {
      const p = new Path2D();
      p.moveTo(x - w, y);
      p.quadraticCurveTo(x, y + (up ? -w * 1.4 : w * 1.1), x + w, y);
      ink(p, lw);
    };
    // blush
    for (const [x, y] of [[-5.6, -79.4], [16.8, -79.4]]) P.detail(ell(x, y + (f === 'blow' ? 1 : 0), f === 'blow' ? 3.4 : 2.7, f === 'blow' ? 2 : 1.4), rgba(C.blush, f === 'angry' ? 0.3 : 0.55), { blur: 0.4 });
    // eyes
    for (const [i, [ex, ey]] of EYES.entries()) {
      const far = i === 0;
      const rx = far ? 2.8 : 3.1;
      const ry = far ? 4 : 4.3;
      if (f === 'blink') arc(ex, ey + 1.4, rx, false, 0.95);
      else if (f === 'happy') arc(ex, ey + 1, rx * 1.05, true, 1.05);
      else if (f === 'squish' || f === 'hurt') {
        // > <
        const s = far ? 1 : -1;
        const p = new Path2D();
        p.moveTo(ex - s * 2.6, ey - 2.6);
        p.quadraticCurveTo(ex + s * 0.6, ey - 0.6, ex + s * 2.4, ey + 0.2);
        p.quadraticCurveTo(ex + s * 0.6, ey + 0.8, ex - s * 2.6, ey + 2.8);
        ink(p, 1);
      } else if (f === 'dead') {
        const p = new Path2D();
        for (let t = 0; t <= 1; t += 0.05) {
          const r = 0.4 + t * 2.6;
          const a = t * Math.PI * 4.2;
          const x = ex + Math.cos(a) * r;
          const y = ey + Math.sin(a) * r;
          t ? p.lineTo(x, y) : p.moveTo(x, y);
        }
        ink(p, 0.7);
      } else {
        const tall = f === 'eep' ? 1.12 : f === 'focus' ? 0.62 : f === 'angry' ? 0.86 : 1;
        const lift = f === 'tongue' ? -0.8 : 0;
        const o = ell(ex, ey + lift + (f === 'focus' ? 1 : 0), rx * (f === 'eep' ? 1.12 : 1), ry * tall);
        P.detail(o, lin(ex, ey - ry, ex, ey + ry, [[0, C.eye], [0.7, C.eye], [1, C.eyeL]]));
        if (f === 'eep') P.detail(ell(ex, ey, rx * 0.5, ry * 0.5), '#ffffff', { clip: o });
        // two shines: a big one high on the side the light comes from, a pin low on the other
        const gy = ey + lift - ry * tall * 0.38 + (f === 'tongue' ? -0.6 : 0);
        P.detail(ell(ex - rx * 0.32, gy, rx * 0.42, ry * 0.3 * Math.min(1, tall + 0.1)), '#ffffff', { clip: o });
        P.detail(ell(ex + rx * 0.36, ey + lift + ry * tall * 0.44, rx * 0.2, rx * 0.2), rgba('#ffffff', 0.9), { clip: o });
        // lids: a flat top for angry, half down for focus
        if (f === 'angry' || f === 'focus') {
          const lid = new Path2D();
          const s = far ? 1 : -1;
          lid.moveTo(ex - rx * 1.4, ey - ry * (f === 'angry' ? 0.2 + 0.4 * s : 0.15));
          lid.lineTo(ex + rx * 1.4, ey - ry * (f === 'angry' ? 0.2 - 0.4 * s : 0.15));
          lid.lineTo(ex + rx * 1.4, ey - ry * 1.6);
          lid.lineTo(ex - rx * 1.4, ey - ry * 1.6);
          lid.closePath();
          P.detail(lid, C.face, { clip: o });
          const ln = new Path2D();
          ln.moveTo(ex - rx * 1.1, ey - ry * (f === 'angry' ? 0.2 + 0.34 * s : 0.15));
          ln.lineTo(ex + rx * 1.1, ey - ry * (f === 'angry' ? 0.2 - 0.34 * s : 0.15));
          ink(ln, 0.85);
        }
      }
    }
    // its nose: a little round button
    P.detail(ell(5.4, -80.8, 1.7, 1.15), C.eye);
    P.detail(ell(4.9, -81.2, 0.6, 0.35), rgba('#ffffff', 0.8));
    // the mouth
    const mouth = (pts, tongue = true, teeth = true) => {
      const m = smooth(pts, 4);
      P.detail(m, C.mouth);
      if (tongue) P.detail(ell(5.6, pts.reduce((b, p) => Math.max(b, p[1]), -99) - 0.2, 2.6, 1.7), C.tongue, { clip: m });
      if (teeth) {
        const top = Math.min(...pts.map((p) => p[1]));
        for (const x of [3.3, 6.2]) P.detail(smooth([[x, top - 0.6], [x + 1.9, top - 0.6], [x + 1.9, top + 1.6], [x + 0.95, top + 2], [x, top + 1.6]], 2), C.tooth, { clip: m });
      }
    };
    if (f === 'idle' || f === 'blink') mouth([[1.4, -77.4], [5.6, -76.6], [9.8, -77.4], [8.4, -74.6], [5.6, -73.6], [2.8, -74.6]]);
    else if (f === 'happy') mouth([[0.6, -77.8], [5.6, -76.8], [10.6, -77.8], [9.4, -73.6], [5.6, -72], [1.8, -73.6]]);
    else if (f === 'squish') mouth([[-0.8, -77.2], [5.6, -76.6], [12, -77.2], [10, -75.4], [5.6, -74.8], [1.2, -75.4]], false);
    else if (f === 'angry') {
      mouth([[1.6, -76.6], [5.6, -77.2], [9.6, -76.6], [9, -74.8], [5.6, -74.4], [2.2, -74.8]], false);
    } else if (f === 'hurt') {
      const p = new Path2D();
      p.moveTo(1.6, -75.2);
      for (let i = 1; i <= 6; i++) p.lineTo(1.6 + i * 1.33, -75.2 + (i % 2 ? -0.9 : 0));
      ink(p, 0.8, C.mouth);
    } else if (f === 'eep') P.detail(ell(5.6, -75.6, 1.6, 1.9), C.mouth);
    else if (f === 'blow') P.detail(ell(6.2, -76, 1.2, 1.1), C.mouth);
    else if (f === 'tongue' || f === 'dead') {
      mouth([[2, -77.2], [5.6, -76.6], [9.2, -77.2], [8, -75], [5.6, -74.4], [3.2, -75]], false, f === 'tongue');
      const tg = smooth([[3.8, -75.6], [7.4, -75.6], [7.6, -72.4], [5.6, -70.8], [3.6, -72.4]], 3);
      P.detail(tg, C.tongue);
      P.stroke([[5.6, -75], [5.6, -72.6]], rgba(C.tongueD, 0.8), 0.45);
    } else if (f === 'focus') {
      const p = new Path2D();
      p.moveTo(2, -76);
      p.quadraticCurveTo(5.6, -75, 9, -76.4);
      ink(p, 0.8, C.mouth);
      P.detail(smooth([[8.2, -76.4], [10.2, -76.6], [10.6, -74.8], [9, -74.4]], 2), C.tongue);
    }
  }, { out: C.faceInk, lw: 0.75 });
}
// its goggles, pushed up on its forehead: two teal lenses in round frames, a little bridge, the pink strap round its
// head (clipped to it: the strap goes round the back). `down`: pulled down over its eyes.
export const GOG = [[-1.4, -100], [11.8, -100]];
export function gogglePiece() {
  return piece('yeti:goggles', [-30, -108, 32, -90], (P) => {
    const h = headPath();
    const strap = poly(ribbon([[-27, -95.4], [-16, -99.6], [0, -101.4], [14, -101.2], [26, -98.6], [31, -94.6]], () => 1.7, { n: 6 }));
    P.add(strap, lin(0, -103, 0, -97, [[0, C.strap], [1, C.strapD]]), true, { clip: h, lineClip: h, lc: C.strapD, lw: 0.6 });
    P.band(strap, [[-26, -96.6], [0, -102.4], [30, -96]], () => 0.4, rgba('#ffffff', 0.5), { clip: [h, strap] });
    // the bridge
    P.add(poly(ribbon([[2.6, -101.2], [5.2, -102.4], [7.8, -101.2]], () => 1, { n: 3 })), C.frame, true, { lc: C.frameInk, lw: 0.6 });
    for (const [i, [x, y]] of GOG.entries()) {
      const r = i ? 5.4 : 5;
      const fr = ell(x, y, r + 1.4, r + 1.1);
      P.add(fr, lin(x, y - r, x, y + r, [[0, '#5ec6d6'], [1, C.frame]]), true, { lc: C.frameInk, lw: 0.7 });
      const ln = ell(x, y, r, r * 0.8);
      P.detail(ln, lin(x - r, y - r, x + r, y + r, [[0, C.lensL], [0.45, C.lens], [1, C.lensD]]));
      P.detail(ell(x - r * 0.35, y - r * 0.3, r * 0.42, r * 0.22, -0.4), rgba('#ffffff', 0.9), { clip: ln });
      P.detail(ell(x + r * 0.4, y + r * 0.35, r * 0.16, r * 0.16), rgba('#ffffff', 0.8), { clip: ln });
    }
  }, { out: C.frameInk, lw: 0.7 });
}

// ---------- body ----------
// its round body, two pieces made one (the chest on the chest bone, the tummy and hips on the hips): only the
// outer edge outlined
export function chestPiece() {
  return piece('yeti:chest', [-26, -72, 26, -36], (P) => {
    const b = fluff([[1, -69], [14, -67], [22.5, -60], [24.5, -50], [22, -41], [0, -38], [-22, -41], [-24.5, -50], [-22.5, -60], [-12, -67]], 12, 1.8);
    P.add(b, furFill(0, -70, -38));
    // its light tummy
    P.detail(ell(3, -49, 13, 14), rad(5, -53, 15, [[0, rgba('#ffffff', 0.95)], [1, rgba('#ffffff', 0)]]), { clip: b });
    shade(P, b, [[-21, -60], [-22, -50], [-19, -41]], 3, 0.5);
    shade(P, b, [[-10, -66], [1, -64.4], [12, -66]], 2.4, 0.55);
    tufts(P, b, [[-15, -56, 2, 1.2], [17, -56, 2, -1.2], [-12, -46, 1.8, 1.6], [16, -46, 1.8, -1.6]]);
  }, { out: C.furInk, lw: LW });
}
export function hipsPiece() {
  // (a round bottom, low: only the stubs of its legs show under it)
  return piece('yeti:hips', [-27, -50, 27, -12], (P) => {
    const b = fluff([[0, -46], [17, -45], [23.4, -36], [21.4, -24], [12.6, -16.6], [0, -15], [-12.6, -16.6], [-21.4, -24], [-23.4, -36], [-17, -45]], 12, 1.6, 0.3);
    P.add(b, furFill(0, -46, -15));
    shade(P, b, [[-20, -26], [-10, -18], [0, -16.4], [10, -18], [20, -26]], 2.8, 0.55);
    tufts(P, b, [[-14, -22, 1.8, 2.2], [15, -22, 1.8, -2.2], [0, -19, 1.6, 0]]);
  }, { out: C.furInk, lw: LW });
}
// its short round tail, low behind
export function tailPiece() {
  return piece('yeti:tail', [-26, -44, -10, -28], (P) => {
    const t = fluff(oval(-18, -36, 6, 5.4, 10), 6, 1.1);
    P.add(t, furFill(-18, -42, -30, false));
  }, { out: C.furInk, lw: LW });
}

// ---------- arms ----------
// (a point along a bone from p to q: u along it, v across it to its right)
const along = (p, q) => {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const ux = (q[0] - p[0]) / L;
  const uy = (q[1] - p[1]) / L;
  return (u, v) => [p[0] + (q[0] - p[0]) * u - uy * v, p[1] + (q[1] - p[1]) * u + ux * v];
};
// its fuzzy upper arm (the shoulder a round of fur)
export function upperArmPiece(k) {
  const sh = JD[`sh${k}`];
  const el = JD[`el${k}`];
  const A = along(sh, el);
  return piece(`yeti:uarm:${k}`, [sh[0] - 11, sh[1] - 10, sh[0] + 11, el[1] + 8], (P) => {
    const near = k === 'N';
    const a = fluff([A(-0.3, -5.6), A(0.3, -6.2), A(0.85, -5.6), A(1.25, 0), A(0.85, 5.6), A(0.3, 6.2), A(-0.3, 5.6), A(-0.45, 0)], 6, 1.1);
    // (a round of fur on the elbow, the same as the forearm's: they always overlap, however far it bends)
    P.add(ell(el[0], el[1], 5.3, 5.3), furFill(sh[0], sh[1] - 6, el[1] + 6, near));
    P.add(a, furFill(sh[0], sh[1] - 6, el[1] + 6, near));
    shade(P, a, [A(0.1, near ? -4 : 4), A(0.9, near ? -4 : 4)], 1.8, 0.45);
  }, { out: C.furInk, lw: LW });
}
// its forearm and blue paw (on the hand bone: a round mitt of a paw with three little toe beans; `shape` open or
// grip (curled round a snowball))
export function forearmPiece(k) {
  const el = JD[`el${k}`];
  const wr = JD[`wr${k}`];
  const A = along(el, wr);
  return piece(`yeti:farm:${k}`, [el[0] - 10, el[1] - 7, el[0] + 10, wr[1] + 6], (P) => {
    const near = k === 'N';
    const a = fluff([A(-0.2, -5.4), A(0.4, -5.4), A(1.05, -4.6), A(1.15, 0), A(1.05, 4.6), A(0.4, 5.4), A(-0.2, 5.4), A(-0.4, 0)], 5, 1);
    P.add(ell(el[0], el[1], 5.3, 5.3), furFill(el[0], el[1] - 5, wr[1] + 4, near));
    P.add(a, furFill(el[0], el[1] - 5, wr[1] + 4, near));
    shade(P, a, [A(0.1, near ? -3.6 : 3.6), A(1, near ? -3.4 : 3.4)], 1.6, 0.45);
  }, { out: C.furInk, lw: LW });
}
export function pawPiece(k, shape = 'open') {
  const wr = JD[`wr${k}`];
  const el = JD[`el${k}`];
  const A = along(el, wr);
  const L = Math.hypot(wr[0] - el[0], wr[1] - el[1]);
  const H = (u, v) => A(1 + u / L, v);
  return piece(`yeti:paw:${k}:${shape}`, [wr[0] - 9, wr[1] - 6, wr[0] + 9, wr[1] + 11], (P) => {
    const near = k === 'N';
    const g = shape === 'grip';
    const p = smooth([H(-0.6, -4.2), H(2.2, -5.2), H(5.4, -4.8), H(g ? 6.4 : 7, -2), H(g ? 6.6 : 7.4, 1), H(5.6, 4.4), H(2.2, 5), H(-0.6, 4)], 5);
    P.add(p, lin(wr[0], wr[1], wr[0], wr[1] + 8, [[0, near ? C.faceL : C.face], [1, C.faceD]]), true, { lc: C.faceInk, lw: 0.9 });
    // toe beans (or, curled, the crease of its fingers)
    if (g) for (let i = 0; i < 2; i++) P.band(p, [H(4.4, -2.4 + i * 2.4), H(6.6, -2 + i * 2.4)], swell(0.5, 0.05), rgba(C.faceInk, 0.6));
    else for (const v of [-2.6, 0, 2.6]) P.detail(ell(...H(5.4, v), 1.1, 0.95), rgba(C.blush, 0.85));
    P.glow(p, ...H(1.6, -2), 3, C.faceL, 0.55);
  }, { out: C.faceInk, lw: 0.9 });
}
// its water wings: a puffy orange float round each upper arm, two chambers, a white valve stub; squished by the
// painter as it bounces (index.js)
export const WING_AT = (k) => {
  const sh = JD[`sh${k}`];
  const el = JD[`el${k}`];
  return [lerp(sh[0], el[0], 0.5), lerp(sh[1], el[1], 0.5)];
};
export function wingPiece(k, puff = 1) {
  const [x, y] = WING_AT(k);
  const pk = Math.round(puff * 4) / 4;
  return piece(`yeti:wing:${k}:${pk}`, [x - 13, y - 9, x + 13, y + 9], (P) => {
    const near = k === 'N';
    const rx = 8.6 * (0.8 + 0.2 * pk);
    const ry = 5.8 * (0.75 + 0.25 * pk);
    const w = smooth([[x - rx, y - ry * 0.3], [x - rx * 0.8, y - ry], [x, y - ry * 1.08], [x + rx * 0.8, y - ry], [x + rx, y - ry * 0.3], [x + rx * 1.02, y + ry * 0.4], [x + rx * 0.8, y + ry], [x, y + ry * 1.08], [x - rx * 0.8, y + ry], [x - rx * 1.02, y + ry * 0.4]], 6);
    P.add(w, lin(x, y - ry, x, y + ry, [[0, C.wingL], [0.45, C.wing], [1, C.wingD]]), true, { lc: C.wingInk, lw: 0.9 });
    // the seam between its two chambers, and a shine on each
    P.band(w, [[x - rx, y + 0.2], [x, y + 0.9], [x + rx, y + 0.2]], swell(0.7, 0.15), rgba(C.wingD, 0.8));
    P.detail(ell(x + (near ? 2 : -2), y - ry * 0.55, rx * 0.45, ry * 0.18), rgba('#ffffff', 0.75), { clip: w });
    P.detail(ell(x + (near ? 3 : -3), y + ry * 0.45, rx * 0.3, ry * 0.12), rgba('#ffffff', 0.45), { clip: w });
    // the valve
    const vx = x + (near ? rx * 0.55 : -rx * 0.55);
    P.add(smooth([[vx - 1.2, y - ry * 0.2], [vx + 1.2, y - ry * 0.2], [vx + 1.4, y + 1.6], [vx - 1.4, y + 1.6]], 2), C.valve, true, { lc: C.wingInk, lw: 0.6 });
  }, { out: C.wingInk, lw: 0.9 });
}

// ---------- legs ----------
export function legPiece(k) {
  const hp = JD[`hip${k}`];
  const kn = JD[`knee${k}`];
  const A = along(hp, kn);
  return piece(`yeti:thigh:${k}`, [hp[0] - 10, hp[1] - 7, hp[0] + 10, kn[1] + 6], (P) => {
    const a = fluff([A(-0.25, -7.2), A(0.4, -7.6), A(1.1, -7), A(1.25, 0), A(1.1, 7), A(0.4, 7.6), A(-0.25, 7.2), A(-0.4, 0)], 5, 1.1);
    P.add(ell(kn[0], kn[1], 6.6, 6.6), furFill(hp[0], hp[1] - 4, kn[1] + 4, k === 'N'));
    P.add(a, furFill(hp[0], hp[1] - 4, kn[1] + 4, k === 'N'));
    shade(P, a, [A(0.6, -5), A(1, 0), A(0.6, 5)], 1.8, 0.45);
  }, { out: C.furInk, lw: LW });
}
export function shinPiece(k) {
  const kn = JD[`knee${k}`];
  const an = JD[`ank${k}`];
  const A = along(kn, an);
  return piece(`yeti:shin:${k}`, [kn[0] - 10, kn[1] - 6, kn[0] + 10, an[1] + 5], (P) => {
    const a = fluff([A(-0.2, -6.8), A(0.5, -7), A(1.05, -6.6), A(1.2, 0), A(1.05, 6.6), A(0.5, 7), A(-0.2, 6.8), A(-0.35, 0)], 5, 1);
    P.add(ell(kn[0], kn[1], 6.6, 6.6), furFill(kn[0], kn[1] - 4, an[1] + 3, k === 'N'));
    P.add(a, furFill(kn[0], kn[1] - 4, an[1] + 3, k === 'N'));
  }, { out: C.furInk, lw: LW });
}
// its blue foot, a round flat paw, three toe beans on its front
export function footPiece(k) {
  const [x, y] = JD[`ank${k}`];
  return piece(`yeti:foot:${k}`, [x - 9, y - 4, x + 12, y + 10], (P) => {
    const f = smooth([[x - 5.6, y + 1], [x - 4, y - 1.6], [x + 2, y - 1.8], [x + 7, y + 1.6], [x + 8.2, y + 5.6], [x + 6, y + 7.9], [x - 4, y + 7.9], [x - 6.4, y + 5]], 5);
    P.add(f, lin(x, y - 2, x, y + 8, [[0, k === 'N' ? C.faceL : C.face], [1, C.faceD]]), true, { lc: C.faceInk, lw: 0.9 });
    for (const [dx, dy] of [[6.4, 3.4], [7.2, 5.6], [5.4, 7]]) P.detail(ell(x + dx - 1.4, y + dy - 0.4, 0.95, 0.8), rgba(C.blush, 0.8), { clip: f });
    P.glow(f, x, y + 1, 4, C.faceL, 0.5);
  }, { out: C.faceInk, lw: 0.9 });
}

// ---------- the swim ring ----------
// round its tummy on the hips: a yellow ring seen a little from above, six red stripes round it, a rubber duck
// riding on its near front. Its back half behind the cub, its front half over it (one ring: the front's cut edge
// lies on the back's identical fill, so no seam shows).
export const RING = { c: [1.5, -38], rx: 30, ry: 10.5, irx: 18.5, iry: 4.8, idy: -1.6 };
const ringPath = () => {
  const { c, rx, ry, irx, iry, idy } = RING;
  const p = new Path2D();
  p.addPath(ell(c[0], c[1], rx, ry));
  p.addPath(ell(c[0], c[1] + idy, irx, iry));
  return p;
};
function ringPaint(P, front) {
  const { c, rx, ry, irx, iry, idy } = RING;
  const r = ringPath();
  const half = new Path2D();
  if (front) half.rect(c[0] - rx - 4, c[1] + idy, rx * 2 + 8, ry + 6);
  else half.rect(c[0] - rx - 4, c[1] - ry - 6, rx * 2 + 8, ry + 6 + idy + 0.6);
  const clip = [half];
  P.add(r, lin(c[0], c[1] - ry, c[0], c[1] + ry, [[0, C.ringL], [0.3, C.ring], [0.75, C.ring], [1, C.ringD]]), true, { rule: 'evenodd', clip, lineClip: half });
  const ring = (pp) => [...clip, pp];
  // stripes: across the tube at even turns round it
  for (let i = 0; i < 6; i++) {
    const t0 = (i / 6) * Math.PI * 2 + 0.38;
    const d = 0.14;
    const s = new Path2D();
    const at = (t, R, Ry, dy = 0) => [c[0] + Math.cos(t) * R, c[1] + dy + Math.sin(t) * Ry];
    // (each edge runs round the tube's front from its outer edge to its inner, bowing out toward us like the tube)
    const edge = (t, ti) => {
      const o = at(t, rx + 2, ry + 2);
      const n = at(ti, irx - 1, iry - 1, idy);
      const bow = 2.6 * Math.max(0.2, Math.sin(t));
      return [o, [(o[0] + n[0]) / 2 + Math.cos(t) * 1.4, (o[1] + n[1]) / 2 + bow], n];
    };
    const [o0, m0, n0] = edge(t0 - d, t0 - d * 0.7);
    const [o1, m1, n1] = edge(t0 + d, t0 + d * 1.3);
    s.moveTo(...o0);
    s.quadraticCurveTo(...m0, ...n0);
    s.lineTo(...n1);
    s.quadraticCurveTo(...m1, ...o1);
    s.closePath();
    P.detail(s, lin(c[0], c[1] - ry, c[0], c[1] + ry, [[0, '#ff8a80'], [0.6, C.stripe], [1, C.stripeD]]), { clip: ring(r), rule: 'evenodd' });
  }
  // round shading: dark under the tube, a long shine along its top
  const sh = new Path2D();
  sh.addPath(ell(c[0], c[1] + 2.2, rx - 1, ry - 1.4));
  sh.addPath(ell(c[0], c[1] + idy - 0.6, irx + 3, iry + 1.4));
  P.detail(ell(c[0], c[1] + ry * 0.75, rx * 0.9, ry * 0.55), rgba(C.ringInk, 0.28), { clip: ring(r), blur: 1.4 });
  if (front) {
    const gl = new Path2D();
    gl.moveTo(c[0] - rx * 0.78, c[1] + 2.4);
    gl.quadraticCurveTo(c[0], c[1] + ry * 1.05, c[0] + rx * 0.78, c[1] + 2.4);
    P.items.push({ path: gl, line: false, strokeOnly: rgba('#ffffff', 0.55), slw: 1.3, clip });
    P.detail(ell(c[0] + rx * 0.5, c[1] + 3.6, 3.4, 1.2, -0.3), rgba('#ffffff', 0.85), { clip });
  } else {
    // (its inner wall, inside the hole: the far side's inside face)
    P.detail(ell(c[0], c[1] + idy + 0.6, irx, iry * 0.8), rgba(C.ringD, 0.6), { clip: [r], rule: 'evenodd' });
  }
}
export function ringBackPiece() {
  const { c, rx, ry } = RING;
  return piece('yeti:ring:back', [c[0] - rx - 4, c[1] - ry - 4, c[0] + rx + 4, c[1] + 2], (P) => ringPaint(P, false), { out: C.ringInk, lw: 1.1 });
}
export function ringFrontPiece() {
  const { c, rx, ry } = RING;
  return piece('yeti:ring:front', [c[0] - rx - 4, c[1] - 4, c[0] + rx + 4, c[1] + ry + 4], (P) => ringPaint(P, true), { out: C.ringInk, lw: 1.1 });
}
// the rubber duck on the ring's near front (its own little nod: DUCK_ROOT)
export const DUCK_ROOT = [7, -30];
export function duckPiece() {
  const [x, y] = DUCK_ROOT;
  return piece('yeti:duck', [x - 8, y - 14, x + 10, y + 2], (P) => {
    const body = smooth([[x - 6.4, y - 3], [x - 4, y - 6.4], [x + 2, y - 6.6], [x + 5.6, y - 4.6], [x + 6, y - 1.2], [x + 2, y + 0.6], [x - 4, y + 0.4], [x - 7.4, y - 1]], 5);
    const head = ell(x + 2.6, y - 8.6, 3.6, 3.4);
    const beak = smooth([[x + 5.4, y - 9], [x + 8.8, y - 8.6], [x + 8.2, y - 7], [x + 5.4, y - 7.2]], 2);
    P.add(beak, C.beak, true);
    P.add(body, lin(x, y - 7, x, y + 1, [[0, '#fff1a0'], [1, C.duckD]]));
    P.add(head, lin(x, y - 12, x, y - 5, [[0, '#fff1a0'], [1, C.duck]]));
    // its wing, its eye
    P.band(body, [[x - 3.6, y - 3.6], [x - 0.6, y - 2.4], [x + 1.6, y - 3.8]], swell(0.6, 0.1), rgba(C.duckD, 0.9));
    P.detail(ell(x + 3.6, y - 9.4, 0.75, 0.95), C.eye);
    P.detail(ell(x + 3.4, y - 9.8, 0.3, 0.3), '#ffffff');
    P.glow(head, x + 1.6, y - 10.4, 2.4, '#ffffff', 0.8);
  }, { out: C.duckInk, lw: 0.8 });
}

// ---------- a snowball (its throw, its idle) ----------
export function snowballPiece() {
  return piece('yeti:snowball', [-7, -7, 7, 7], (P) => {
    const b = fluff(oval(0, 0, 5.2, 5, 10), 6, 0.6);
    P.add(b, rad(-1.6, -1.8, 7, [[0, '#ffffff'], [0.6, '#eef3ff'], [1, '#c9d6f4']]));
    P.detail(ell(-1.8, -2, 1.6, 1.1), rgba('#ffffff', 0.95), { clip: b });
  }, { out: C.furInk, lw: 0.9 });
}
export { clamp, mixHex };
