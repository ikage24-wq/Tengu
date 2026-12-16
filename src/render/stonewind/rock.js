// The rock of Windy Canyon (paint.js has how it's made): the riverbed, the first wave, the dust devils, the Tornado, the
// Great Swirl, its ledges and the Hollow's cave in its foot. Everything is measured from its own foot.
import { ST, BEDS, flow, sample, curl, funnel, hash, rect, smooth, board, gust, WOOD, GREEN, SIGN, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, lerp, clamp, piece, TAU } from './paint.js';

// ---------- the riverbed ----------
// `prof` the ground's line across this stretch (y from the riverbed's own height), `depth` how far down it's seen, `wx` where
// the stretch starts: beds run on from one stretch to the next.
export const bed = (w, prof, depth, wx) => piece(`sw:bed:${w}:${prof.join('|')}:${wx}`, [-1, -60, w + 1, depth], (P) => {
  const topAt = (x) => {
    const i = Math.max(1, prof.findIndex(([q]) => q >= x));
    const [a, b] = [prof[i - 1], prof[i] ?? prof.at(-1)];
    return lerp(a[1], b[1], clamp((x - a[0]) / (b[0] - a[0] || 1), 0, 1));
  };
  const line = (d) => {
    const out = [];
    for (let x = -18 - (wx % 6); x <= w + 18; x += 6) {
      const q = x + wx;
      const k = Math.min(1, d / 26);
      out.push([x, topAt(x) * (1 - d / 400) + d + k * (3.4 * Math.sin(q * 0.021 + d * 0.06) + 2 * Math.sin(q * 0.047 - d * 0.04))]);
    }
    return out;
  };
  const body = P.add(poly([...line(0), [w + 24, depth + 12], [-24, depth + 12]]), ST.coral, false);
  let d = 9;
  for (let k = 0; d < depth + 60; k++) {
    const [c, t] = BEDS[(k + 2) % BEDS.length];
    const e = d + 5 + t * 11;
    P.detail(poly([...line(d), ...line(e + 0.6).reverse()]), mixHex(c, ST.plum, clamp(d / 260, 0, 0.5)), { clip: body });
    P.stroke(line(d + 1), rgba(ST.crust, 0.34), 1.5, { clip: body, blur: 0.4 });
    P.stroke(line(e - 2), rgba('#c8649c', 0.14), 4, { clip: body, blur: 1.6 });
    d = e;
  }
  // blown sand on top, soft where it lies over the rock, with long low ripples in it
  P.stroke(line(11), rgba('#d8749c', 0.3), 7, { clip: body, blur: 2.4 });
  P.detail(poly([...line(0), ...line(10).reverse()]), lin(0, -30, 0, 12, [[0, '#ffffff'], [1, ST.cream]]), { clip: body });
  for (let x = -((wx % 46) + 46) % 46; x < w + 40; x += 46) {
    const h = hash(Math.round((x + wx) / 46));
    const y = topAt(x + 14) + 4 + 2.4 * h;
    P.detail(poly(ribbon([[x, topAt(x) + 5 + 2 * h], [x + 13, y - 0.8], [x + 28 + 8 * h, topAt(x + 30) + 5.4 + 2 * h]], (u) => 1.7 * Math.sin(Math.PI * u), { n: 5 })), rgba(ST.coral, 0.5), { clip: body });
  }
  P.stroke(line(0.3), rgba('#d89098', 0.9), 1.5);
  P.stroke(line(1.8), '#ffffff', 1.6, { clip: body });
});

// ---------- the first wave ----------
// The back you run up is the map's own ledge; then it curls. `back`: the ledge's line, `foot` [x0, x1] where it stands, all
// from (0, 0) at the riverbed under its start.
export const WAVE = { r: 76 };
export const wave = (back, foot, cx, cy) => piece(`sw:wave:${back.join('|')}:${foot}:${cx}:${cy}`, [foot[0] - 14, cy - WAVE.r - 10, cx + WAVE.r + 14, 12], (P) => {
  const [cO, cI] = curl(cx, cy, WAVE.r, { turns: 1.42, w0: 34, gap: 15 });
  const O = [...sample([[foot[0], 14], ...back, [cx - 22, cy - WAVE.r + 0.4], [cx, cy - WAVE.r]], 60), ...cO];
  const I = [...sample([[foot[1] + 34, 14], [foot[1] + 6, -6], [foot[1] - 4, -34], [foot[1] + 4, -78], [foot[1] + 30, -128], [cx - 60, cy - 12], [cx - 34, cy - 35], [cx - 14, cy - 41], [cx, cy - WAVE.r + 34]], 60), ...cI];
  flow(P, O, I, { seed: 1.4, crust: 4.5 });
});

// ---------- dust devils and the Tornado ----------
// (in two halves, upper and lower, so neither is ever a huge picture)
export const devil = (h, w, seed) => piece(`sw:devil:${h}:${w}:${seed}`, [-w / 2 - 34, -h - 8, w / 2 + 34, 10], (P) => {
  funnel(P, [[6, 17], [-h * 0.1, 12], [-h * 0.34, 17], [-h * 0.62, w * 0.26], [-h * 0.86, w * 0.4], [-h, w / 2]], { seed, step: [7, 15], sway: 9, sag: 0.2, slant: 0.22, whips: seed % 2 ? [[-h * 0.5, 1, 16], [-h * 0.26, -1, 11]] : [[-h * 0.62, -1, 17], [-h * 0.34, 1, 12]] });
});
// `whips`: where its own gusts stand off it
export const tornado = (prof, whips, half, seed = 2) => piece(`sw:tornado:${prof.join('|')}:${half}`, half ? [-prof.at(-1)[1] - 80, prof.at(-1)[0] - 10, prof.at(-1)[1] + 80, prof.at(-1)[0] * 0.5] : [-210, prof.at(-1)[0] * 0.5 - 0.6, 210, 12], (P) => {
  funnel(P, prof, { seed, step: [10, 25], sway: 11, sag: 0.15, slant: 0.17, whips });
});
// One turn of it you can walk on: a tongue of pale stone lying flat across the front, rounded off where it goes back round.
export const lip = (w, seed = 1) => piece(`sw:lip:${w}:${seed}`, [-18, -8, w + 18, 44], (P) => {
  const n = 40;
  const O = [];
  const I = [];
  const deep = 9 + w * 0.03;
  for (let k = 0; k <= n; k++) {
    const x = lerp(-9, w + 9, k / n);
    const e = Math.abs((k / n) * 2 - 1);
    const round = Math.sqrt(Math.max(0, 1 - Math.max(0, (e * (w / 2 + 9) - (w / 2)) / 9) ** 2)); // (its two ends turn down round)
    O.push([x, 3.2 * (1 - round)]);
    I.push([x, 3.2 + (3.4 + deep * Math.cos((e * Math.PI) / 2) ** 0.7) * round]);
  }
  P.detail(poly([...O, ...I.map(([x, y]) => [x, y + 9]).reverse()]), rgba('#a8548c', 0.3), { blur: 4 });
  flow(P, O, I, { beds: [[ST.cream, 1], [ST.apricot, 0.7], [ST.peach, 0.9], [ST.coral, 0.8]], seed: 0, crust: 2.4, shade: 0.9, wob: 0.02, lw: 2.1 });
});

// ---------- the Great Swirl ----------
// The last and biggest wave: its back runs level to the map's end, its crest turns over to the west and rolls up. Painted in
// stretches. `w` from the curl's middle to the map's end, `up` how high the back is, `r` the curl, `face` where its foot is.
export const swirlLines = (w, up, r, face) => {
  const [cO, cI] = curl(0, -up + r - 2, r, { dir: -1, turns: 1.5, w0: r * 0.46, gap: r * 0.22, n: 90 });
  return [
    [...sample([[w + 40, -up], [w * 0.7, -up], [w * 0.3, -up], [72, -up], [30, -up - 1], [0, -up - 2]], 80), ...cO],
    [...sample([[w + 40, 16], [w * 0.85, 16], [face + 300, 14], [face + 120, 4], [face + 20, -8], [face + 2, -50], [face + 24, -110], [face + 34, -180], [face + 20, -270], [face - 40, -up + r * 1.5], [face - 90, -up + r * 0.7], [34, -up + r * 0.5], [0, -up - 2 + r * 0.46]], 80), ...cI],
  ];
};
export const swirl = (w, up, r, face, x0, x1) => piece(`sw:swirl:${w}:${up}:${r}:${face}:${x0}`, [x0 - 1, -up - 12, x1 + 1, 12], (P) => {
  const [O, I] = swirlLines(w, up, r, face);
  const body = flow(P, O, I, { seed: 2.2, crust: 5, shade: 0.8, lw: 2.8 });
  // the whole foot of it sits in its own shade
  P.detail(rect(x0 - 14, -up, x1 - x0 + 28, up + 20), lin(0, -up, 0, 12, [[0, rgba('#c8649c', 0)], [0.55, rgba('#c8649c', 0.05)], [1, rgba('#a85ca4', 0.36)]]), { clip: body });
});
// A ledge blown out of the rock: a smooth scoop of shade, light off the ledge coming back up into it.
export const scoop = (w, h, seed = 1) => piece(`sw:scoop:${w}:${h}:${seed}`, [-16, -h - 12, w + 16, 30], (P) => {
  const top = sample([[-6, 4], [w * 0.1, -h * 0.62], [w * 0.36, -h], [w * 0.7, -h * 0.86], [w * 0.94, -h * 0.4], [w + 6, 4]], 40);
  const b = P.add(poly(top), lin(0, -h, 0, 4, [[0, '#b0648e'], [0.5, '#d8849a'], [1, '#ffc4a8']]), false);
  // two beds run on round the back of it
  for (const [k, c, t] of [[0.3, ST.rose, 12], [0.56, ST.peach, 8]]) P.stroke(top.map(([x, y]) => [lerp(x, w * 0.5, k * 0.55), lerp(y, 6, k * 0.95)]), rgba(c, 0.42), t, { clip: b, blur: 1.8 });
  P.stroke(top.map(([x, y]) => [x, y + 2]), rgba('#8c4c84', 0.6), 13, { clip: b, blur: 5 });
  P.detail(ell(w * 0.5, 4, w * 0.46, h * 0.34), rgba('#fff0d0', 0.34), { clip: b, blur: 9 });
  P.stroke(top.map(([x, y]) => [x, y - 1.2]), rgba(ST.crust, 0.6), 1.8, { blur: 0.5 });
});
// a hollow the wind used to whistle through: worn smooth, light on its lower lip. (Few, and far apart: the player, 2026-12-16)
export const hole = (r, seed = 1) => piece(`sw:hole:${r}:${seed}`, [-r * 1.7, -r * 1.4, r * 1.7, r * 1.5], (P) => {
  P.detail(ell(0.8, r * 0.34, r * 1.34, r * 0.94, -0.2), rgba(ST.crust, 0.6), { blur: r * 0.14 });
  const o = ell(0, 0, r * 1.24, r * 0.86, -0.2);
  P.add(o, lin(0, -r, 0, r, [[0, '#a4608e'], [0.6, '#d0829a'], [1, '#f8b4a4']]), false);
  P.detail(ell(0, -r * 0.5, r * 1.2, r * 0.6, -0.2), rgba('#84487c', 0.5), { clip: o, blur: r * 0.26 });
});

// The way down to Rootwood Hollow: where the swirl's foot was scooped right through, and the old tree's roots have found it.
export const CAVE = { w: 60, h: 94 };
export const cave = () => piece('sw:cave', [-84, -142, 84, 8], (P) => {
  const mouth = [[-46, 6], [-52, -34], [-42, -72], [-12, -94], [20, -90], [46, -66], [52, -30], [46, 6]];
  P.detail(smooth(mouth.map(([x, y]) => [x * 1.2, y * 1.12]), 8), rgba(ST.deep, 0.35));
  const rim = P.add(smooth(mouth.map(([x, y]) => [x * 1.1, y * 1.06]), 8), ST.apricot, true, { lw: 2.2 });
  P.stroke(cr(mouth.map(([x, y]) => [x * 1.06, y * 1.03]), false, 8), ST.crust, 2, { clip: rim });
  const b = P.add(smooth(mouth, 8), rad(4, -20, 92, [[0, '#7cccb8'], [0.35, '#4c6ca4'], [0.75, '#443478'], [1, '#34286c']]), true, { lw: 1.8.deep });
  for (let k = 0; k < 5; k++) P.stroke(cr(mouth.map(([x, y]) => [x * (0.86 - k * 0.15), y * (0.88 - k * 0.15)]), false, 8), rgba(k % 2 ? '#8ce0d0' : '#2c2460', 0.16), 3, { clip: b });
  // roots: thick where they come out of the rock, feeling their way down
  const root = (pts, w) => {
    const l = cr(pts, false, 8);
    const s = P.add(poly(ribbon(pts, (u) => w * Math.min(1, 0.2 + u * 5) * (1 - 0.8 * u), { n: 8 })), '#c494a4', true, { lw: 1.8 });
    P.stroke(l.map(([x, y]) => [x - w * 0.16, y - w * 0.14]), '#f0ccc8', w * 0.2, { clip: s });
    P.stroke(l.map(([x, y]) => [x + w * 0.22, y + w * 0.2]), rgba('#945c88', 0.5), w * 0.26, { clip: s });
  };
  root([[-74, -64], [-56, -88], [-44, -60], [-52, -24], [-64, 4]], 12);
  root([[-60, -96], [-26, -112], [6, -98], [26, -104], [58, -84]], 10);
  root([[70, -82], [56, -60], [60, -34], [50, -10], [58, 5]], 11);
  root([[-18, -104], [-14, -84], [-20, -66], [-12, -52]], 6);
  root([[30, -98], [30, -80], [24, -68]], 5);
  for (const [x, y, r] of [[-60, -84, 4], [62, -70, 3.4], [-4, -106, 3.6]]) for (const s of [-1, 1]) P.add(ell(x + s * r * 0.8, y - r, r, r * 0.5, s * 0.6), GREEN[1], true, { lw: 1.2 });
  // its name, on a board hung from the biggest root
  for (const x of [-46, 46]) P.stroke([[x * 0.9, -112], [x, -122]], WOOD[3], 1.6);
  const s = board(P, -62, -138, 124, 18, WOOD, { seed: 4, planks: 1 });
  gust(P, 'ROOTWOOD HOLLOW', 2, -124.4, 8.6, SIGN, { clip: s, fat: 0.19, streaks: false });
});
// a heap of sand the wind left in a corner
export const drift = (w, h, seed = 1) => piece(`sw:drift:${w}:${h}:${seed}`, [-w / 2 - 4, -h - 4, w / 2 + 4, 6], (P) => {
  const b = P.add(smooth([[-w / 2, 5], [-w * 0.28, -h * 0.3], [w * (0.1 * hash(seed)), -h], [w * 0.3, -h * 0.36], [w / 2, 5]], 8), lin(0, -h, 0, 4, [[0, ST.crust], [1, ST.apricot]]), true, { lw: 1.8 });
  for (let k = 1; k < 4; k++) P.stroke(cr([[-w * 0.4, 2 - h * 0.1 * k], [0, -h * 0.82 + k * h * 0.22], [w * 0.4, 1 - h * 0.1 * k]], false, 6), rgba(ST.coral, 0.4), 1.1, { clip: b });
});
// a loose stone, half sunk, striped like everything here
export const stone = (k) => piece(`sw:stone:${k}`, [-8, -8, 8, 4], (P) => {
  const b = P.add(smooth([[-5, 2], [-5.4, -2], [-2 - k, -5.4], [2.6, -5 + k * 0.8], [5.4, -1.6], [5, 2]], 6), lin(-4, -5, 4, 2, [[0, [ST.cream, ST.apricot, ST.peach][k]], [1, [ST.coral, ST.rose, ST.plum][k]]]), true, { lw: 1.5 });
  P.stroke(cr([[-6, -0.6], [0, -2.4 + k], [6, -0.8]], false, 5), rgba(ST.crust, 0.7), 1.3, { clip: b });
  P.detail(ell(-1.8, -3.8, 1.8, 1, -0.4), rgba('#ffffff', 0.8), { clip: b, blur: 0.4 });
});
export { TAU };
