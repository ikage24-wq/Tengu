// The rock of the ridge and the street cut into it, painted as one picture with the lamps' light lying on it.
//   landTiles(L, home)  the whole of it in tiles
// It is one mass, stepping out to the width of each terrace on the way down; the terraces and stairs stand out from its face.
import { lightsOf, HALF } from './layout.js';
import { C, Big, tilesOf, turf, cr, lin, rgba, mixHex, hash, open, ribbon, swell } from './paint.js';

const SLAB = 13;

// ---------- stone ----------
// The ridge is laid down in beds, thick and thin, that dip a little to the east; each bed is broken into long blocks. It is
// the quietest thing here: its blocks are close to one another in colour, and only the lamps pick them out.
const BEDS = (() => {
  const out = [];
  for (let y = 250, k = 0; k < 27; k++) {
    out.push(y);
    y += 34 + hash(k, 31) ** 1.4 * 62;
  }
  return out;
})();
const bedY = (k, x) => BEDS[k] + x * 0.018 - 30.6 + 7 * Math.sin(x * 0.0061 + k * 1.7) + 3.5 * Math.sin(x * 0.017 + k * 4.1);
function strata(B, clip, [x0, y0, x1, y1], seed) {
  for (let k = 0; k < BEDS.length - 1; k++) {
    if (BEDS[k + 1] < y0 - 60 || BEDS[k] > y1 + 60) continue;
    const thick = BEDS[k + 1] - BEDS[k];
    let x = -200 + hash(k, seed) * 160;
    for (let i = 0; x < x1 + 40; i++) {
      const w = 90 + hash(i, k * 3 + seed) ** 1.5 * 210 + thick * 0.5;
      const [l, r] = [x, x + w];
      x = r;
      if (r < x0 - 40) continue;
      const lean = (hash(i, k + 60) - 0.5) * thick * 0.34;
      const lean2 = (hash(i + 1, k + 60) - 0.5) * thick * 0.34;
      const [ya, yb, yc, yd] = [bedY(k, l), bedY(k, r), bedY(k + 1, r), bedY(k + 1, l)];
      const n = Math.max(2, Math.round(w / 70));
      const top = Array.from({ length: n + 1 }, (_, m) => { const u = m / n; const X = l + 7 + lean + (w - 14 + lean2 - lean) * u; return [X, bedY(k, X) + 1.2 + (m && m < n ? (hash(i * 5 + m, k) - 0.5) * 5 : 0)]; });
      const bot = Array.from({ length: n + 1 }, (_, m) => { const u = m / n; const X = l + 6 - lean + (w - 12 - lean2 + lean) * u; return [X, bedY(k + 1, X) - 1.2 + (m && m < n ? (hash(i * 5 + m, k + 1) - 0.5) * 4 : 0)]; });
      const p = cr([...top, [r - 1.3 + lean2 * 0.6, yb + thick * 0.26], [r - 1.3 - lean2 * 0.6, yc - thick * 0.24], ...bot.slice().reverse(), [l + 1.3 - lean * 0.6, yd - thick * 0.24], [l + 1.3 + lean * 0.6, ya + thick * 0.26]], true, 5);
      const t = hash(i * 7 + seed, k * 5);
      const face = mixHex(C.stone[1], C.stone[2], 0.36 + t * 0.4);
      const me = B.add(p, lin(0, Math.min(ya, yb), 0, Math.max(yc, yd), [[0, mixHex(face, C.stone[0], 0.22)], [0.22, face], [0.7, mixHex(face, C.stone[3], 0.2)], [1, mixHex(face, C.stone[3], 0.52)]]), { clip });
      const keep = [clip, me];
      // its worn top edge, broken off here and there
      const a = Math.floor(hash(i, k + 5) * (n * 0.5));
      const lip = cr(top.slice(a).map(([X, Y]) => [X, Y + 1.8]), false, 5);
      if (lip.length > 4) B.add(ribbon(lip, swell(2.1, 0.15), { n: 1 }), rgba(C.stone[0], 0.5), { clip: keep, blur: 0.4 });
      // a broken plane turned away from the moon at one end
      const s = t > 0.5 ? 1 : -1;
      const ex = s > 0 ? r : l;
      const d = w * (0.16 + 0.22 * hash(i, k + 8));
      B.add([[ex + s * 6, ya - 8], [ex - s * d * 0.6, ya - 8], [ex - s * d * 0.35, ya + thick * 0.4], [ex - s * d, yd + 8], [ex + s * 6, yd + 8]], rgba(s > 0 ? C.stone[3] : C.stone[0], s > 0 ? 0.26 : 0.14), { clip: keep, blur: 0.6 });
      // the odd crack, and a chip out of a corner
      if (hash(i * 3, k * 11 + seed) > 0.72) {
        const cx = l + w * (0.3 + 0.4 * hash(i, 4));
        const q = [[cx, ya - 2], [cx + 5, ya + thick * 0.28], [cx - 3, ya + thick * 0.5], [cx + 4, ya + thick * 0.82]];
        B.add(ribbon(q, (u) => 2 * (1 - u) + 0.4, { n: 4 }), rgba(C.stone[4], 0.5), { clip: keep });
      }
    }
  }
}

// the outside of the rock, from a terrace's end down to the next one out: in under the floor first, then out in broken steps
function side(x, y0, y1, out, seed) {
  const pts = [[x - out * 8, y0 + SLAB]];
  for (let y = y0 + 40, k = 0; y < y1 - 14; k++) {
    const u = (y - y0) / 320;
    const X = x + out * (-20 + u * 34 + (hash(k, seed) - 0.5) * 15);
    const h = 26 + hash(k, seed + 2) * 40;
    pts.push([X, y], [X + out * (hash(k, seed + 4) * 5), Math.min(y1 - 4, y + h * 0.82)]);
    y += h;
  }
  pts.push([x + out * (-14 + ((y1 - y0) / 320) * 36), y1 + 4]);
  return pts;
}
// The whole rock as one shape: at any height it reaches as far as the widest terrace above.
function rock(B, L) {
  const T = [...L.TERRACES].reverse(); // top to bottom
  const steps = (out) => {
    const x = (t) => (out < 0 ? t.x0 : t.x1);
    const s = [];
    for (const t of T) if (!s.length || out * (x(t) - x(s.at(-1))) > 0) s.push(t);
    const pts = [];
    s.forEach((t, i) => {
      const next = s[i + 1];
      const y = next ? next.y + 4 : L.GY + 6;
      pts.push([x(t) - out * 6, t.y + 4], ...side(x(t), t.y, y, out, i * 9 + (out > 0 ? 3 : 1)));
    });
    return pts;
  };
  const right = steps(1);
  // (on the west the lowest terrace comes down to the meadow by its own stair)
  const low = T.at(-1);
  const left = steps(-1).filter((q) => q[1] < low.y + 6);
  const { foot, head } = L.STAIRS[0];
  const pts = [...right, [foot[0] + 8, L.GY + 6], [foot[0] + 6, L.GY - 2], [head[0] - 2, head[1] + 4], ...left.reverse()];
  const clip = B.add(pts, mixHex(C.stone[3], C.stone[4], 0.4), { line: true });
  strata(B, clip, [foot[0], T[0].y, Math.max(...pts.map((q) => q[0])), L.GY + 6], 11);
  return clip;
}
// what a floor does to the wall: its shade under it, and the dark line where the wall stands on it
function seat(B, t, clip) {
  B.add([[t.x0, t.y + SLAB - 2], [t.x1, t.y + SLAB - 2], [t.x1, t.y + SLAB + 15], [t.x0, t.y + SLAB + 15]], rgba(C.stone[4], 0.62), { clip, blur: 6 });
  B.add([[t.x0 - 10, t.y - 26], [t.x1 + 10, t.y - 26], [t.x1 + 10, t.y + 2], [t.x0 - 10, t.y + 2]], lin(0, t.y - 26, 0, t.y, [[0, rgba(C.stone[4], 0)], [1, rgba(C.stone[4], 0.5)]]), { clip });
}
// Carved into the wall by whoever howled here first: a moon coming, a full one worn smooth by noses, and a moon going.
function moons(B, x, y, clip) {
  for (const k of [1, 3, 5]) {
    const r = 15 + (k === 3 ? 4 : 0);
    const cx = x + (k - 3) * 41 + Math.sign(k - 3) * 5;
    const f = k === 3 ? 1 : [0.28, 0.55, 0.8][k < 3 ? k : 6 - k];
    const d = k < 3 ? 1 : -1;
    const arc = [];
    for (let i = 0; i <= 16; i++) { const g = -Math.PI / 2 + (i / 16) * Math.PI; arc.push([cx + d * Math.cos(g) * r, y + Math.sin(g) * r]); }
    for (let i = 16; i >= 0; i--) { const g = -Math.PI / 2 + (i / 16) * Math.PI; arc.push([cx + d * Math.cos(g) * r * (1 - 2 * f), y + Math.sin(g) * r]); }
    B.add(arc.map(([a, b]) => [a + 1.2, b + 1.6]), rgba(C.stone[0], 0.55), { clip });
    const me = B.add(arc, rgba(C.stone[4], k === 3 ? 0.4 : 0.5), { clip });
    if (k === 3) B.oval(cx + 2, y + 3, r * 0.7, r * 0.62, rgba(C.stone[0], 0.4), { clip: [clip, me], blur: 3 });
  }
}

// ---------- underfoot ----------
// Worn flat stones along a floor, each a little different, their top edges polished by paws.
function street(B, x0, x1, y, seed) {
  for (let x = x0, k = 0; x < x1 - 2; k++) {
    let w = 34 + hash(k, seed) * 46;
    if (x1 - x - w < 26) w = x1 - x;
    const d = SLAB * (0.82 + hash(k, seed + 5) * 0.5);
    const [l, r] = [x + (k ? 0.7 : 0), x + w - 0.7];
    const q = [[l + 2.4, y], [r - 2.4, y], [r, y + 2.6], [r - 0.4, y + d * 0.7], [r - 4.5, y + d], [l + 4, y + d * (0.92 + hash(k, 2) * 0.14)], [l + 0.4, y + d * 0.62], [l, y + 2.6]];
    const c = mixHex(C.stone[0], C.stone[1], hash(k, seed + 1) * 0.7);
    const me = B.add(q, lin(0, y, 0, y + d, [[0, '#f6f0f4'], [0.24, c], [0.5, mixHex(c, C.stone[2], 0.45)], [1, C.stone[3]]]), { line: true });
    B.add([[l, y], [r, y], [r, y + 2.1], [l, y + 2.1]], rgba('#fffaf0', 0.75), { clip: me });
    if (hash(k, seed + 8) > 0.6) B.add(ribbon([[l + w * 0.4, y + 2], [l + w * 0.5, y + d * 0.5], [l + w * 0.44, y + d]], swell(1.3, 0.2), { n: 4 }), rgba(C.stone[4], 0.5), { clip: me });
    x += w;
  }
}
// a stair: low steps on a solid run of stone that grows out of the wall, with its shade lying on the wall under it
function stairs(B, { foot, head }, seed, wall) {
  const d = Math.sign(head[0] - foot[0]);
  const at = (u, k = 0) => [foot[0] + (head[0] - foot[0]) * u, foot[1] + (head[1] - foot[1]) * u + k];
  const thick = (u) => 24 + 5 * Math.sin(u * 9 + seed) * Math.sin(u * Math.PI);
  if (wall) {
    const low = Array.from({ length: 15 }, (_, i) => at(i / 14, thick(i / 14)));
    B.add([at(0, 4), at(1, 4), [head[0] + d * 8, head[1] + 4], [head[0] + d * 4, head[1] + 34], ...low.slice().reverse().map(([x, y]) => [x + 6, y + 17]), [foot[0] - d * 8, foot[1] + 4]], rgba(C.stone[4], 0.6), { clip: wall, blur: 6 });
    const body = [at(0.03, 2), at(1, 4), [head[0] + d * 6, head[1] + 4], [head[0] + d * 4, head[1] + 18], ...low.slice().reverse()].filter((q) => q[1] < foot[1] + 4);
    const me = B.add(body, lin(foot[0], foot[1], foot[0] + (foot[1] - head[1]) * 0.12, foot[1] + 30, [[0, C.stone[1]], [1, C.stone[2]]]), { line: true });
    for (let i = 1; i < 8; i++) {
      const u = (i + (hash(i, seed) - 0.5) * 0.5) / 8;
      B.add(ribbon([at(u, 6), at(u - 0.012, thick(u) + 2)], () => 1.8, { n: 1 }), rgba(C.stone[4], 0.42), { clip: me });
    }
    B.add(ribbon(low.map(([x, y]) => [x, y - 3]), () => 9, { n: 2 }), rgba(C.stone[4], 0.34), { clip: me, blur: 2.4 });
  }
  const n = Math.round(Math.abs(foot[1] - head[1]) / 8);
  const run = Math.abs(head[0] - foot[0]) / n;
  for (let i = n - 1; i >= 0; i--) {
    const x = foot[0] + d * run * i;
    const y = foot[1] - ((i + 0.5) / n) * (foot[1] - head[1]);
    const [l, r] = d > 0 ? [x - 1.5, x + run + 12] : [x - run - 12, x + 1.5];
    const c = mixHex(C.stone[0], C.stone[1], hash(i, seed) * 0.55);
    const me = B.add(cr([[l + 2.2, y], [r - 2.2, y], [r, y + 2.2], [r - 0.6, y + 8.6], [r - 3, y + 10], [l + 3, y + 10], [l + 0.6, y + 8.6], [l, y + 2.2]], true, 3), lin(0, y, 0, y + 10, [[0, C.stone[0]], [0.3, c], [0.75, mixHex(c, C.stone[2], 0.8)], [1, C.stone[3]]]));
    B.add([[l, y], [r, y], [r, y + 2], [l, y + 2]], rgba('#fffaf0', 0.6), { clip: me });
  }
}
// heather: a low soft cushion creeping over the edge, in bloom or not
function heather(B, x, y, w, seed) {
  const n = Math.max(4, Math.round(w / 9));
  const top = [];
  const low = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const e = Math.sin(u * Math.PI) ** 0.6;
    top.push([x + u * w, y + 1 - e * (4 + 4 * hash(i, seed))]);
    low.push([x + u * w, y + 2 + e * (4 + 8 * hash(i + 9, seed))]);
  }
  const g = hash(seed, 3) > 0.45 ? [C.heath[0], C.heath[1], C.heath[2]] : C.frost;
  const me = B.add([...open(top, 5), ...open(low.reverse(), 5)], lin(0, y - 6, 0, y + 13, [[0, C.frost[1]], [0.5, C.frost[2]], [1, C.frost[3]]]), { line: true });
  // four or five soft round heads along its back, each lit on top
  const m = Math.max(3, Math.round(w / 15));
  for (let i = 0; i < m; i++) {
    const u = (i + 0.5) / m;
    const r = (w / m) * (0.56 + 0.16 * hash(i, seed + 7)) * (1 - 0.35 * Math.abs(u - 0.5) * 2);
    const c = [x + w * (0.08 + 0.84 * u), y - 1.5 + hash(i, seed + 8) * 2.4];
    const h = B.oval(c[0], c[1], r, r * 0.62, lin(0, c[1] - r * 0.62, 0, c[1] + r * 0.6, [[0, g[0]], [0.45, g[1]], [1, g[2]]]), { line: true });
    B.oval(c[0] - r * 0.2, c[1] - r * 0.26, r * 0.5, r * 0.16, rgba('#ffffff', 0.34), { clip: h, blur: 0.6 });
  }
  void me;
}
function creep(B, x0, x1, y, seed, busy) {
  for (let x = x0 + 8 + hash(seed, 1) * 60, k = 0; x < x1 - 50; k++) {
    const w = 26 + hash(k, seed + 7) * 44;
    if (!busy.some(([a, b]) => x + w > a && x < b)) heather(B, x, y, w, seed * 10 + k);
    x += w + 60 + hash(k, seed + 11) * 130;
  }
}

// ---------- the meadow floor ----------
function meadow(B, L) {
  const y = L.GY;
  const [x0, x1, y1] = [-20, L.WIDTH + 20, L.H + 80]; // (the screen can dip a little under the map)
  const clip = B.add([[x0, y], [x1, y], [x1, y1], [x0, y1]], lin(0, y, 0, y1, [[0, C.soil[0]], [0.24, C.soil[1]], [1, C.soil[2]]]));
  // a hand's depth of earth with a paler bed wandering through it, and then the ridge's own rock again
  for (let x = -40, k = 0; x < x1; k++) {
    const w = 170 + hash(k, 4) * 190;
    const t = y + 19 + hash(k, 6) * 7;
    B.add(cr([[x, t + 3], [x + w * 0.3, t - 2], [x + w * 0.7, t + 1], [x + w, t + 4], [x + w * 0.6, t + 8], [x + w * 0.2, t + 7]], true, 6), rgba(C.soil[0], 0.45), { clip, blur: 1.4 });
    x += w * 0.8;
  }
  const top = [];
  for (let x = -20, k = 0; x <= x1 + 60; k++) {
    top.push([x, y + 38 + 9 * Math.sin(x * 0.011) + (hash(k, 14) - 0.5) * 13]);
    x += 44 + hash(k, 16) * 60;
  }
  const bed = B.add([...open(top, 4), [x1, y1], [x0, y1]], mixHex(C.stone[3], C.stone[4], 0.4), { line: true, lineClip: clip, clip });
  strata(B, bed, [x0, y + 20, x1, y1], 83);
  B.add([...open(top, 4), ...open(top, 4).reverse().map(([a, b]) => [a, b + 9])], rgba(C.stone[4], 0.45), { clip: bed, blur: 4 });
  for (let x = 0; x < L.WIDTH; x += 300) turf(B, [[x, y], [x + 300.6, y]], { deep: 11, seed: 3, c: C.frost });
}

// The den: a low arch of boulders in the wall, warm inside, the pack's bedding piled at the back.
function den(B, D) {
  const { x, y } = D;
  const [w, h] = [HALF.den - 22, 112];
  const arch = (a, b) => open([[x - a, y + 2], [x - a * 0.97, y - b * 0.5], [x - a * 0.66, y - b * 0.88], [x - a * 0.1, y - b], [x + a * 0.58, y - b * 0.92], [x + a * 0.96, y - b * 0.54], [x + a, y + 2]], 8);
  const [inn, out] = [arch(w, h), arch(w + 25, h + 23)];
  B.add(arch(w + 27, h + 25).map(([a, b]) => [a + 4, b + 7]), rgba(C.stone[4], 0.6), { blur: 6 });
  // wedges of cut stone, the top one with a paw in it
  const N = 13;
  const go = (l, u) => { const f = Math.max(0, Math.min(1, u)) * (l.length - 1); const i = Math.min(l.length - 2, Math.floor(f)); return [l[i][0] + (l[i + 1][0] - l[i][0]) * (f - i), l[i][1] + (l[i + 1][1] - l[i][1]) * (f - i)]; };
  for (let k = 0; k < N; k++) {
    const [u0, u1] = [k / N + 0.003, (k + 1) / N - 0.003];
    const key = k === 6;
    const grow = key ? 9 : (hash(k, 8) - 0.5) * 6;
    const ext = (u) => { const [a, b] = [go(inn, u), go(out, u)]; const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + ((b[0] - a[0]) / l) * grow, b[1] + ((b[1] - a[1]) / l) * grow]; };
    const c = mixHex(C.stone[0], C.stone[1], 0.25 + hash(k, 9) * 0.6);
    const q = [go(inn, u0), go(inn, (u0 + u1) / 2), go(inn, u1), ext(u1), ext((u0 + u1) / 2), ext(u0)];
    const ys = q.map((p) => p[1]);
    const [a, b] = [Math.min(...ys), Math.max(...ys)];
    const me = B.add(q, lin(0, a, 0, b, [[0, mixHex(c, '#ffffff', 0.25)], [0.4, c], [1, mixHex(c, C.stone[3], 0.6)]]), { line: true });
    B.add(ribbon([ext(u0), ext((u0 + u1) / 2), ext(u1)].map(([X, Y]) => [X + 1, Y + 2]), swell(2, 0.3), { n: 3 }), rgba('#ffffff', 0.4), { clip: me });
    if (key) {
      const [px, py] = [(q[1][0] + q[4][0]) / 2, (q[1][1] + q[4][1]) / 2];
      for (const [dx, dy, rx, ry] of [[0, 3, 4.6, 3.6], [-5.4, -2.2, 1.9, 2.3], [-1.9, -5, 1.9, 2.4], [1.9, -5, 1.9, 2.4], [5.4, -2.2, 1.9, 2.3]]) B.oval(px + dx, py + dy, rx, ry, rgba(C.stone[4], 0.75), { clip: me });
    }
  }
  const me = B.add(arch(w, h), lin(0, y - h, 0, y, [[0, '#6a4a78'], [0.5, '#a8685c'], [1, '#f0b070']]));
  B.add([...arch(w, h).slice(0, 25), ...arch(w - 22, h - 20).slice(0, 25).reverse()], rgba('#3a2a58', 0.34), { clip: me, blur: 5 });
  // rugs hung and folded along the back
  for (const [a, b, r, c] of [[-56, 14, 22, C.plum], [54, 16, 24, C.teal], [-34, 9, 17, C.coral], [32, 10, 18, C.gold]]) {
    const q = [[x + a - r, y + 1], [x + a - r * 0.94, y - b * 1.1], [x + a - r * 0.3, y - b * 1.7], [x + a + r * 0.5, y - b * 1.55], [x + a + r, y - b * 0.9], [x + a + r, y + 1]];
    const p = B.add(cr(q, true, 6), lin(0, y - b * 1.8, 0, y, [[0, c[0]], [0.5, c[1]], [1, c[2]]]), { clip: me });
    B.add(ribbon([[x + a - r * 0.8, y - b * 0.9], [x + a, y - b * 1.15], [x + a + r * 0.9, y - b * 0.6]], () => 3, { n: 6 }), rgba(C.cream[0], 0.7), { clip: [me, p] });
  }
}

// the ring of scorched stone and warm grass round the star
function hearth(B, S, home) {
  const r = HALF.star + 24;
  B.add(cr([[S.x - r, S.y + 1], [S.x - r * 0.6, S.y + 7], [S.x, S.y + 9], [S.x + r * 0.6, S.y + 7], [S.x + r, S.y + 1], [S.x, S.y - 1]], true, 6), rgba(home ? '#b49aa8' : '#ffd28a', 0.5), { blur: 3 });
}

const floorShade = (B, x, y, w) => B.add(cr([[x - w, y + 0.5], [x, y - 1.5], [x + w, y + 0.5], [x + w * 0.5, y + 5], [x - w * 0.5, y + 5]], true, 5), rgba(C.stone[4], 0.5), { blur: 2.4 });

export function landTiles(L, home = false) {
  const B = new Big();
  const T = L.TERRACES; // bottom to top
  // the rock the lone tent stands on
  const K = L.CRAG;
  // (and the saddle between the two, standing back in the shade)
  const main = Math.max(...T.map((t) => t.x1));
  const sad = B.add(cr([[main - 60, L.GY + 6], [main - 60, L.GY - 296], [main - 10, L.GY - 300], [main + 26, L.GY - 290], [K.x0, L.GY - 298], [K.x0 + 50, L.GY - 304], [K.x0 + 50, L.GY + 6]], true, 3), mixHex(C.stone[3], C.stone[4], 0.5));
  strata(B, sad, [main - 60, L.GY - 384, K.x0 + 60, L.GY + 6], 29);
  B.add([[main - 80, L.GY - 390], [K.x0 + 70, L.GY - 390], [K.x0 + 70, L.GY + 8], [main - 80, L.GY + 8]], rgba(C.stone[4], 0.4), { clip: sad });
  const kp = [[K.x0 + 6, K.y + 4], [K.x1 - 6, K.y + 4], ...side(K.x1, K.y, L.GY + 6, 1, 72), ...side(K.x0, K.y, L.GY + 6, -1, 71).reverse()];
  const kc = B.add(kp, mixHex(C.stone[3], C.stone[4], 0.4), { line: true });
  strata(B, kc, [K.x0 - 60, K.y, K.x1 + 60, L.GY + 6], 47);
  seat(B, { x0: K.x0, x1: K.x1, y: K.y }, kc);
  const clip = rock(B, L);
  for (const t of T) seat(B, t, clip);
  moons(B, (L.TERRACES[2].x0 + L.STAIRS[4].head[0]) / 2 + 140, (L.TERRACES[2].y + L.TERRACES[4].y) / 2 - 36, clip);
  den(B, L.DEN);
  L.STAIRS.forEach((s, i) => i && stairs(B, s, i * 7 + 2, clip));
  stairs(B, L.STAIRS[0], 2, null);
  for (const [i, t] of T.entries()) {
    street(B, t.x0, t.x1, t.y, i * 5 + 1);
    const busy = [...L.STALLS, ...L.TENTS, ...L.SIGNS, L.STAR, L.POST].filter((q) => Math.abs(q.y - t.y) < 3).map((q) => [q.x - 76, q.x + 76]);
    creep(B, t.x0, t.x1, t.y, i + 3, t.top ? [[L.STAR.x - 150, L.STAR.x + 150], [L.RUG.x - L.RUG.w / 2 - 10, L.RUG.x + L.RUG.w / 2 + 10], ...busy] : busy);
  }
  street(B, K.x0, K.x1, K.y, 44);
  creep(B, K.x0, K.x1, K.y, 9, [[L.SULK.x - 80, L.SULK.x + 80]]);
  hearth(B, L.STAR, home);
  meadow(B, L);
  for (const q of [...L.STALLS.map((s) => [s.x, s.y, s.w / 2 + 6]), ...L.TENTS.map((s) => [s.x, s.y, HALF.tent]), [L.SULK.x, L.SULK.y, HALF.sulk], ...L.SIGNS.map((s) => [s.x, s.y, 9])]) floorShade(B, ...q);
  const y0 = L.TOP.y - 30;
  return tilesOf(home ? 'mr:land-home' : 'mr:land', B, [0, y0, L.WIDTH, L.H + 80], lightsOf(L, home));
}
