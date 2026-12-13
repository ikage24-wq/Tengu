// The Gargoyle Kid's head (2026-12-12, the player: "make him serious ... no goofy oversized parts ... it still needs to
// fit the game"): a young gargoyle still keeping watch on the Moon Temple's roof twenty years after the war ended,
// because nobody told it. Painted with the bosses' kit (render/bossart/kit.js): its horns on a switch (HAIR_STYLES),
// its eyes on another (EYE_STYLES).
//   skull   a lean, slightly long head of rain-dark slate, a heavy carved brow ridge over deep-set eyes
//   snout   a wedge of a snout, a closed jaw under it, two small fangs over the lip, nostril slits
//   ears    pointed, swept back flat along its head, carved with a ridge
//   eyes    narrow and glowing (the moon magic that woke it), deep in the brow's shade
//   crack   one fine crack across its brow, faintly lit from inside by the same light
// Its design units: the skull about R in radius, its middle at the origin, x toward its face, y down; drawn at DRAW of
// that in the rig's head frame. Everything on it is placed on a sphere by longitude (round from its face) and latitude
// (down from the middle), so its face comes round to face us as it turns (`yaw`: FACE_YAW its usual three-quarter
// view, 0 facing us).
import { cr, poly, ribbon, swell, taper, rgba, mixHex, lin, rad, ell, piece, drawPiece, TAU, clamp, lerp } from '../bossart/kit.js';

export const R = 30;
export const DRAW = 0.24;
const LW = 6; // (the rig's own outline, about 1.4 of its px, in these units)
export const FACE_YAW = 0.86;

// rain-dark slate: greyer and darker than the temple's lilac walls, so it reads on them; one upper-front light
export const ST = { hi: '#d3d9ea', lt: '#a7b0c8', base: '#838da9', sh: '#67708d', deep: '#4f5774', ink: '#434a66' };
// its horns: the same stone, polished darker by the weather, the tips worn pale
export const HN = { lt: '#bcc3d6', base: '#7f88a2', sh: '#626a84', deep: '#4b526c', ink: '#454c67', tip: '#dfe3ee' };
// the moon light that woke it: in its eyes and its crack
export const MOON = { core: '#f4fbff', lt: '#c9ecff', base: '#8fd0ff', deep: '#4c94d8' };
const EYE_COL = {
  A: { core: '#f4fbff', lt: '#d4f0ff', base: '#94d4ff', deep: '#4a8ed6', glow: '#a9dcff' },
  B: { core: '#fff6d2', lt: '#ffd98a', base: '#ffad42', deep: '#c96418', glow: '#ffc768', slit: '#5b2508' },
  C: { core: '#f2f8ff', lt: '#c8e6ff', base: '#8cc6f2', deep: '#3d5a86', glow: '#a9d6ff' },
  D: { core: '#efffe8', lt: '#bff5c8', base: '#62d49a', deep: '#247c5c', glow: '#86e6b0' },
};

export const HAIR_STYLES = {
  A: { label: 'A  swept horns: two long horns sweeping straight back off its brow, the tips lifting' },
  B: { label: 'B  ram horns: heavy horns curling back and down round its ears' },
  C: { label: 'C  spine crest: a ridge of short stone spines down its crown, two small brow horns' },
  D: { label: 'D  broken horn: swept horns, the near one snapped off short in some old fight' },
};
export const HAIR = { style: 'A' };
export const EYE_STYLES = {
  A: { label: 'A  moonlight: narrow eyes glowing a pale moon blue, no pupil' },
  B: { label: 'B  ember: amber eyes with a dark slit, like a hunting cat\'s' },
  C: { label: 'C  carved: carved stone eyes, a small cold light deep in each' },
  D: { label: 'D  jade: green glowing eyes, like old jade set in a statue' },
};
export const EYE = { style: 'A' };

// ---------- Its sphere ----------
export const SPH = (lon, lat, d, yaw) => {
  const a = yaw + lon;
  return [d * Math.cos(lat) * Math.sin(a), d * Math.sin(lat), d * Math.cos(lat) * Math.cos(a)];
};
const facing = (lon, yaw, min = 0.2) => Math.max(min, Math.cos(yaw + lon));
const yawKey = (yaw) => Math.round((yaw / FACE_YAW) * 8);
export const yawOf = (k) => (k / 8) * FACE_YAW;
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const L2 = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
// How side on it is: 1 at its usual yaw, 0 facing us (for what's lit or shaded on one side only).
const sideOf = (yaw) => clamp(yaw / FACE_YAW, 0, 1);
// A part drawn for its usual view (x back, its root at the origin), set out in the round: each point swept `out` of
// its side of the head by u along it, so as it turns to face us the near one sweeps out to the left and the far one to
// the right, alike; at its usual yaw exactly as drawn.
const SFY = Math.sin(FACE_YAW);
const CFY = Math.cos(FACE_YAW);
function turnOut(pts, far, yaw, out) {
  const n = Math.max(1, pts.length - 1);
  return pts.map(([x, y], i) => {
    const sn = (far ? -1 : 1) * out(i / n);
    const f = (x + sn * CFY) / SFY;
    return [f * Math.sin(yaw) - sn * Math.cos(yaw), y];
  });
}

// ---------- The skull: a little longer than tall, the crown flatter, the back of the head full ----------
const SKULL_PTS = (() => {
  const out = [];
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const k = 2.25;
    const sx = Math.sign(c) * Math.abs(c) ** (2 / k);
    const sy = Math.sign(s) * Math.abs(s) ** (2 / k);
    out.push([sx * R * 1.0, sy * R * (s < 0 ? 0.86 : 0.9)]);
  }
  return out;
})();
export const SKULL = () => poly(SKULL_PTS);

// ---------- The snout and the jaw: a wedge forward and down from under the brow ----------
// -> the snout's line (root to nose), its widths; the jaw's line under it; where the nose and the mouth corner are
export function snoutAt(yaw) {
  const side = Math.sin(yaw);
  const root = SPH(0, 0.3, R * 0.72, yaw);
  const tip = SPH(0, 0.38, R * (1.34 + 0.14 * side), yaw);
  const mid = L2(root, tip, 0.55);
  mid[1] -= R * 0.03 * side;
  const jaw0 = SPH(0, 0.6, R * 0.6, yaw);
  const jaw1 = SPH(0, 0.6, R * (1.08 + 0.1 * side), yaw);
  // (the mouth: from just behind the nose back along the lip to the corner under the near eye)
  const corner = SPH(-0.2, 0.56, R * 0.95, yaw);
  const lipFront = L2(tip, jaw1, 0.62);
  return { root, mid, tip, jaw0, jaw1, corner, lipFront, side };
}
const snoutPath = (sn) => poly(ribbon([sn.root, sn.mid, sn.tip], (u) => R * (0.5 - 0.14 * u) * (u > 0.86 ? 0.84 + 0.16 * Math.cos(((u - 0.86) / 0.14) * Math.PI * 0.5) : 1), { n: 6 }));
const jawPath = (sn) => poly(ribbon([sn.jaw0, L2(sn.jaw0, sn.jaw1, 0.5), sn.jaw1], (u) => R * (0.38 - 0.12 * u), { n: 6 }));

// ---------- The brow ridge: a heavy carved band over the eyes, dipping between them (its frown is carved in) ----------
function browLine(yaw, lower = 0) {
  const pts = [];
  for (let i = 0; i <= 12; i++) {
    const lon = lerp(-0.95, 0.95, i / 12);
    const dip = 0.09 * Math.exp(-((lon / 0.22) ** 2)) + lower * 0.06 * (1 - Math.abs(lon) / 0.95);
    pts.push(SPH(lon, -0.24 + dip, R * 1.03, yaw));
  }
  return pts;
}

// ---------- The crack: up the middle of its brow over the crown, lit faintly from inside ----------
// (down its middle, so it's alike from both sides as it turns round)
const CRACK = [[0, -0.3], [-0.06, -0.42], [0.04, -0.52], [-0.05, -0.64], [0.01, -0.78]];

export function skullPiece(yaw) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  return piece(`gk:skull:${k}`, [-R * 1.7, -R * 1.7, R * 2.1, R * 1.6], (P) => {
    const skull = SKULL();
    const sn = snoutAt(yaw);
    const snout = snoutPath(sn);
    const jaw = jawPath(sn);
    // the jaw first (under the snout), then the skull and snout as one shape
    P.add(jaw, lin(0, R * 0.3, 0, R * 0.9, [[0, ST.base], [1, ST.sh]]), true, { lc: ST.ink });
    // (lit from up and in front of it; from straight above as it faces us)
    const sd = sideOf(yaw);
    P.add(skull, lin(R * 0.4 * sd, -R * 0.9, -R * 0.6 * sd, R * 0.8, [[0, ST.lt], [0.45, ST.base], [1, ST.sh]]), true, { lc: ST.ink });
    P.add(snout, lin(sn.tip[0], sn.tip[1] - R * 0.4, sn.root[0], sn.root[1] + R * 0.5, [[0, ST.lt], [0.5, ST.base], [1, ST.sh]]), true, { lc: ST.ink });
    // the back of its head in shade, the crown lit from the front
    if (sd > 0.05) P.detail(ell(-R * 0.82, R * 0.1, R * 0.5, R * 0.9), rgba(ST.deep, 0.45 * sd), { clip: skull, blur: 4 });
    P.glow(skull, R * 0.18 * sd, -R * 0.55, R * 0.6, ST.hi, 0.5);
    // the cheek under each eye, its carved plane lit, a shade under the cheekbone (the far one coming round as it
    // turns to face us)
    for (const [o, al] of [[-1, 1], [1, 1 - sd]]) {
      if (al < 0.05) continue;
      const ck = SPH(0.5 * o, 0.28, R * 0.95, yaw);
      P.detail(ell(ck[0], ck[1] - R * 0.06, R * 0.34, R * 0.2, -0.2 * o * -1), rgba(ST.lt, 0.45 * al), { clip: skull, blur: 2 });
      P.band(skull, cr([SPH(0.9 * o, 0.46, R, yaw), SPH(0.5 * o, 0.56, R, yaw), SPH(0.15 * o, 0.5, R, yaw)], false, 5), swell(R * 0.12, 1), rgba(ST.deep, 0.4 * al), { blur: 2 });
    }
    // the snout: its lit top ridge, the shade under it where it meets the jaw, the stop where it meets the brow
    P.band(snout, [L2(sn.root, sn.tip, 0.1).map((v, i) => v - (i ? R * 0.22 : 0)), L2(sn.root, sn.tip, 0.92).map((v, i) => v - (i ? R * 0.18 : 0))], swell(R * 0.1, 0.5), rgba(ST.hi, 0.6), { blur: 1.4 });
    P.band(snout, [L2(sn.root, sn.tip, 0.15).map((v, i) => v + (i ? R * 0.24 : 0)), L2(sn.root, sn.tip, 0.95).map((v, i) => v + (i ? R * 0.2 : 0))], swell(R * 0.12, 0.5), rgba(ST.deep, 0.45), { blur: 1.6 });
    P.band(jaw, [sn.jaw0, sn.jaw1].map((p) => [p[0], p[1] + R * 0.14]), swell(R * 0.14, 0.5), rgba(ST.deep, 0.5), { blur: 1.6 });
    // the brow ridge: its lit top, the deep shade it throws over the eyes
    const bl = browLine(yaw);
    P.band(skull, bl.map(([x, y]) => [x, y + R * 0.12]), swell(R * 0.2, 1), rgba(ST.deep, 0.62), { blur: 2.2 });
    P.band(skull, bl, swell(R * 0.16, 1), ST.base, { blur: 0.6 });
    P.band(skull, bl.map(([x, y]) => [x, y - R * 0.04]), swell(R * 0.07, 0.4), rgba(ST.hi, 0.75), { blur: 0.8 });
    // the crack: a dark line, the faint light inside it
    const crack = CRACK.map(([lon, lat]) => SPH(lon, lat, R * 1.0, yaw));
    if (crack.every((p) => p[2] > -R * 0.2)) {
      P.band(skull, crack, (u) => R * 0.07 * (1 - u * 0.7), rgba(ST.deep, 0.85), { n: 2 });
      P.band(skull, crack, (u) => R * 0.03 * (1 - u * 0.7), rgba(MOON.base, 0.7), { n: 2, blur: 0.4 });
    }
  }, { out: ST.ink, lw: LW });
}

// ---------- Ears: pointed, swept back flat along its head ----------
const EAR = { lon: 1.36, lat: -0.46, len: 0.7, w: 0.3 };
export function earAt(far, yaw) {
  const [x, y, z] = SPH(far ? EAR.lon : -EAR.lon, EAR.lat, R * 0.92, yaw);
  return { root: [x, y], z };
}
export function earPiece(far, yaw) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  return piece(`gk:ear:${far ? 'F' : 'N'}:${k}`, [-R * 1.4, -R * 1.2, R * 0.8, R * 0.8], (P) => {
    // (in its own frame: its root at the origin, pointing back (-x), tipped up, swept out of its side in the round;
    // the far one a little smaller, till it comes round to face us)
    const sd = sideOf(yaw);
    const L = R * EAR.len * (far ? lerp(1, 0.86, sd) : 1);
    const W = R * EAR.w * (far ? lerp(1, 0.85, sd) : 1);
    const T = (q) => q.map(([x, y]) => {
      const c = Math.cos(0.42);
      const sn = Math.sin(0.42);
      const rx = x * c - y * sn;
      const ry = x * sn + y * c;
      const u = clamp(-x / L, 0, 1);
      const o = (far ? -1 : 1) * R * 0.3 * u;
      const f = (rx + o * CFY) / SFY;
      return [f * Math.sin(yaw) - o * Math.cos(yaw), ry];
    });
    const pts = T([[R * 0.1, -W * 0.55], [-L * 0.4, -W * 0.62], [-L * 0.78, -W * 0.34], [-L, -W * 0.06], [-L * 0.74, W * 0.18], [-L * 0.36, W * 0.5], [R * 0.08, W * 0.6]]);
    const e = poly(cr(pts, true, 5));
    const tip = T([[-L, 0]])[0];
    P.add(e, lin(0, -W, tip[0] * 0.5, W, far && sd > 0.5 ? [[0, ST.base], [1, ST.sh]] : [[0, ST.lt], [0.6, ST.base], [1, ST.sh]]));
    // its hollow, carved in, and the ridge along it
    const hollow = poly(cr(T([[-L * 0.08, -W * 0.18], [-L * 0.5, -W * 0.26], [-L * 0.84, -W * 0.06], [-L * 0.56, W * 0.16], [-L * 0.12, W * 0.28]]), true, 4));
    P.detail(hollow, lin(0, 0, tip[0], tip[1], [[0, ST.deep], [1, ST.sh]]), { clip: e });
    P.band(hollow, T([[-L * 0.1, W * 0.04], [-L * 0.5, -W * 0.02], [-L * 0.78, -W * 0.02]]), swell(W * 0.14, 0.3), rgba(ST.lt, 0.5), { blur: 0.6 });
    const lit = far ? 1 - sd : 1;
    if (lit > 0.05) P.band(e, T([[R * 0.02, -W * 0.5], [-L * 0.45, -W * 0.56], [-L * 0.85, -W * 0.22]]), swell(W * 0.12, 0.3), rgba(ST.hi, 0.6 * lit), { blur: 0.8 });
  }, { out: ST.ink, lw: LW });
}

// ---------- Horns (the switch) ----------
const HORN = { lon: 0.5, lat: -0.7 };
export function hornAt(far, yaw) {
  const [x, y, z] = SPH(far ? HORN.lon : -HORN.lon, HORN.lat, R * 0.9, yaw);
  return { root: [x, y], z };
}
// rings worn round a horn: soft dark lines across it
function rings(P, clip, line, n, w, col) {
  const c = cr(line, false, 6);
  for (let i = 1; i <= n; i++) {
    const j = Math.min(c.length - 2, Math.round((i / (n + 1)) * (c.length - 1)));
    const [ax, ay] = c[j];
    const [bx, by] = c[j + 1];
    const l = Math.hypot(bx - ax, by - ay) || 1;
    const nx = -(by - ay) / l;
    const ny = (bx - ax) / l;
    const ww = w * (1 - (i / (n + 1)) * 0.7);
    P.band(clip, [[ax - nx * ww, ay - ny * ww], [ax + (bx - ax) * 0.4 + nx * 0, ay + (by - ay) * 0.4], [ax + nx * ww, ay + ny * ww]], swell(R * 0.03, 0.2), rgba(col, 0.45), { blur: 0.5 });
  }
}
function hornShape(P, line, w0, far, { broken = false, nRings = 4 } = {}) {
  const h = poly(ribbon(line, broken ? (u) => w0 * (1 - u * 0.45) : (u) => w0 * (1 - u) ** 0.9 + w0 * 0.06, { n: 6 }));
  const c = cr(line, false, 6);
  const xs = c.map((p) => p[0]);
  const ys = c.map((p) => p[1]);
  P.add(h, lin((Math.min(...xs) + Math.max(...xs)) / 2, Math.min(...ys) - w0 * 0.5, (Math.min(...xs) + Math.max(...xs)) / 2, Math.max(...ys) + w0 * 0.5, far ? [[0, HN.base], [1, HN.sh]] : [[0, HN.lt], [0.45, HN.base], [1, HN.sh]]));
  if (!broken && !far) P.band(h, c.slice(Math.round(c.length * 0.75)), (u) => w0 * 0.4 * (1 - u), rgba(HN.tip, 0.7), { n: 1, blur: 1 });
  // its lit upper edge, its shade under
  P.band(h, c.map(([x, y]) => [x, y - w0 * 0.22]), (u) => w0 * 0.22 * (1 - u * 0.8), rgba(HN.lt, far ? 0.35 : 0.7), { n: 2, blur: 0.8 });
  P.band(h, c.map(([x, y]) => [x, y + w0 * 0.25]), (u) => w0 * 0.22 * (1 - u * 0.8), rgba(HN.deep, 0.5), { n: 2, blur: 0.8 });
  rings(P, h, line, nRings, w0 * 0.5, HN.deep);
  if (broken) {
    // the snapped end: a rough flat face, paler where it broke
    const e = c[c.length - 1];
    P.detail(ell(e[0] + w0 * 0.05, e[1], w0 * 0.3, w0 * 0.5, 0.3), lin(e[0], e[1] - w0 * 0.5, e[0], e[1] + w0 * 0.5, [[0, HN.tip], [1, HN.base]]), { clip: h });
  }
  return h;
}
export function hornPiece(far, yaw, style = HAIR.style) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  return piece(`gk:horn:${far ? 'F' : 'N'}:${k}:${style}`, [-R * 2.2, -R * 1.6, R * 0.9, R * 1.4], (P) => {
    // (in its own frame: its root at the origin; back is -x, up is -y; swept out of its side in the round, so facing
    // us the two sweep up and out alike; the far one a little smaller till it comes round)
    const sd = sideOf(yaw);
    const s = far ? lerp(1, 0.88, sd) : 1;
    const dim = far && sd > 0.5;
    if (style === 'A' || style === 'D') {
      const broken = style === 'D' && !far;
      const line = turnOut([[R * 0.08, R * 0.06], [-R * 0.2 * s, -R * 0.24 * s], [-R * 0.62 * s, -R * 0.42 * s], [-R * 1.06 * s, -R * 0.5 * s], [-R * 1.42 * s, -R * 0.7 * s]], far, yaw, (u) => R * 0.62 * u ** 1.2 * s);
      hornShape(P, broken ? line.slice(0, 3) : line, R * 0.42 * s, dim, { broken, nRings: broken ? 2 : 4 });
    } else if (style === 'B') {
      // a ram's horn: up and back off the crown, then down and round behind the ear, its tip curling forward
      const pts = [];
      const c0 = [-R * 0.42 * s, R * 0.12 * s];
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const a = -Math.PI * 0.3 - u * Math.PI * 1.5;
        const r = R * (0.56 - u * 0.3) * s;
        pts.push([c0[0] + Math.cos(a) * r * 1.05, c0[1] + Math.sin(a) * r]);
      }
      pts[0] = [R * 0.04, R * 0.02];
      hornShape(P, turnOut(pts, far, yaw, (u) => R * 0.4 * Math.sin(Math.PI * Math.min(1, u * 1.4)) * s), R * 0.5 * s, dim, { nRings: 7 });
    } else {
      // C: a small horn over the brow, short and straight back
      hornShape(P, turnOut([[R * 0.02, R * 0.04], [-R * 0.22 * s, -R * 0.2 * s], [-R * 0.5 * s, -R * 0.28 * s]], far, yaw, (u) => R * 0.2 * u * s), R * 0.2 * s, dim, { nRings: 1 });
    }
  }, { out: HN.ink, lw: LW });
}
// C's crest: a ridge of short stone spines down the middle of its crown, from its brow back over its head
export function crestPiece(yaw) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  return piece(`gk:crest:${k}`, [-R * 1.8, -R * 1.8, R * 1.2, R * 0.6], (P) => {
    const spines = [];
    for (let i = 0; i < 4; i++) {
      const lat = -0.98 + i * 0.1;
      const lon = -0.1 - i * 0.42;
      const [x, y, z] = SPH(lon, lat, R * 0.9, yaw);
      const len = R * (0.4 - Math.abs(i - 1.2) * 0.06);
      const back = SPH(lon - 0.9, lat - 0.25, R * 0.9 + len, yaw);
      const d = [back[0] - x, back[1] - y];
      const dl = Math.hypot(...d) || 1;
      const dir = [d[0] / dl, d[1] / dl];
      spines.push({ base: [x, y], tip: [x + dir[0] * len, y + dir[1] * len - len * 0.25], z });
    }
    for (const s of spines) {
      // (a flat spike: a wide base along the crown, a blunt point leaning back)
      const d = [s.tip[0] - s.base[0], s.tip[1] - s.base[1]];
      const l = Math.hypot(...d) || 1;
      const along = [-d[1] / l, d[0] / l];
      const bw = R * 0.24;
      const a0 = [s.base[0] - along[0] * bw - d[0] * 0.15, s.base[1] - along[1] * bw - d[1] * 0.15];
      const a1 = [s.base[0] + along[0] * bw - d[0] * 0.15, s.base[1] + along[1] * bw - d[1] * 0.15];
      const sp = poly(cr([a0, [s.base[0] - along[0] * bw * 0.4 + d[0] * 0.55, s.base[1] - along[1] * bw * 0.4 + d[1] * 0.55], s.tip, a1], true, 4));
      P.add(sp, lin(s.base[0], s.base[1], s.tip[0], s.tip[1], [[0, ST.base], [0.6, ST.lt], [1, ST.hi]]), true, { lc: ST.ink });
      P.band(sp, [s.base, s.tip].map(([x, y]) => [x + along[0] * bw * 0.3, y + along[1] * bw * 0.3]), (u) => R * 0.05 * (1 - u), rgba(ST.deep, 0.45), { n: 2, blur: 0.6 });
    }
  }, { out: ST.ink, lw: LW });
}

// ---------- The face: eyes, brows' set, the mouth, nostrils, fangs (bare: no outlines) ----------
export const FACES = ['idle', 'blink', 'glare', 'alert', 'snarl', 'hurt', 'statue', 'sleep', 'dead'];
// open: how open (1 its watchful half-open look); lower: the brow pressed down (a glare); jaw: the snarl's open mouth
const FACE = {
  idle: { open: 1 },
  blink: { shut: 'down' },
  glare: { open: 0.72, lower: 1, look: [0.15, 0.02] },
  alert: { open: 1.32, lower: -0.6, look: [0.05, -0.05] },
  snarl: { open: 0.8, lower: 1, jaw: 1 },
  hurt: { shut: 'squeeze', lower: -0.4, jaw: 0.5 },
  statue: { open: 1, stone: true },
  sleep: { shut: 'down', lower: 0.2 },
  dead: { shut: 'dim' },
};
export const FACE_TABLE = Object.fromEntries(Object.entries(FACE).map(([k, v]) => [k, { closed: Boolean(v.shut) }]));
const EYE_LON = 0.44;
const EYE_LAT = -0.1;
const eyePlace = (far, yaw) => {
  const lon = far ? EYE_LON : -EYE_LON;
  const [x, y, z] = SPH(lon, EYE_LAT, R * 1.0, yaw);
  return { x, y, z, sq: facing(lon, yaw, 0.12), o: far ? 1 : -1, sd: sideOf(yaw) };
};
// one eye's almond: from its inner corner (toward the snout's midline) to its outer, the outer end lifted (a keen
// look); `open` how open; `lower` the brow pressing its lid down at the inner end
function almond(c, w, h, open, lower) {
  const N = 12;
  const top = [];
  const bot = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N;
    // (u 0 the inner corner, at c.o's side of its middle)
    const x = c.x + (0.5 - u) * w * c.o;
    const th = Math.PI * u;
    const lift = (u - 0.5) * h * 0.55;
    const press = lower > 0 ? lower * h * 0.4 * Math.max(0, 1 - u * 1.4) : 0;
    top.push([x, c.y - (h / 2) * Math.sin(th) ** 0.8 * open - lift + press * Math.sin(th)]);
    bot.push([x, c.y + (h / 2) * Math.sin(th) ** 1.2 * open * 0.7 - lift * 0.6]);
  }
  bot.reverse();
  return { top, bot, path: poly([...top, ...bot]) };
}
function eyeOf(P, clip, c, f, style) {
  const col = EYE_COL[style];
  // (u 0 the inner corner: toward the middle of the face. The near eye's inner corner is on its right, toward its
  // snout; the far eye's on its left)
  const w = R * 0.4 * (0.35 + 0.65 * c.sq);
  const h = R * 0.2 * (f.open ?? 1);
  const inner = c.o < 0 ? 1 : -1;
  // the socket: a deep shade round the eye, under the brow
  P.detail(ell(c.x, c.y - R * 0.02, w * 0.75, R * 0.17, 0), rgba(ST.deep, 0.75), { clip, blur: 2.4 });
  if (f.shut) {
    // shut: a closed lid's line (squeezed > < toward the snout when hurt), or a dim stone eye
    const pts = [];
    const sw = f.shut === 'squeeze';
    for (let i = 0; i <= 8; i++) {
      const u = i / 8;
      const x = c.x + (u - 0.5) * w * inner * -1;
      pts.push([x, c.y + (sw ? (Math.abs(u - 0.5) * 2) * R * 0.06 * 0 : R * 0.03 * Math.sin(Math.PI * u))]);
    }
    if (sw) {
      // > < : the point toward the snout
      const tip = [c.x + inner * w * 0.42, c.y];
      const back = c.x - inner * w * 0.42;
      P.band(clip, [[back, c.y - R * 0.11], tip, [back, c.y + R * 0.11]], (u) => R * 0.05, rgba(ST.deep, 0.95), { n: 1 });
      return;
    }
    if (f.shut === 'dim') {
      const a = almond({ ...c, o: c.o }, w, R * 0.14, 1, 0);
      P.detail(a.path, rgba(ST.deep, 0.8), { clip });
      return;
    }
    P.band(clip, pts, (u) => R * 0.025 + R * 0.04 * Math.sin(Math.PI * u), rgba(ST.deep, 0.95), { n: 1 });
    return;
  }
  const A = almond({ ...c, o: inner > 0 ? 1 : -1 }, w, h, 1, f.lower ?? 0);
  const look = [(f.look ?? [0.1, 0])[0] * (c.sd ?? 1), (f.look ?? [0.1, 0])[1]];
  const gx = c.x + look[0] * w;
  const gy = c.y + look[1] * h;
  if (f.stone) {
    // gone to stone: the eye a carved almond, its light out
    P.detail(A.path, lin(c.x, c.y - h, c.x, c.y + h, [[0, ST.deep], [1, ST.sh]]), { clip });
    return;
  }
  // the glow it throws on the stone round it (the eyes give light)
  P.detail(ell(c.x, c.y, w * 0.9, h * 1.4), rad(c.x, c.y, w * 0.95, [[0, rgba(col.glow, 0.4)], [1, rgba(col.glow, 0)]]), { clip, blur: 1.2 });
  if (style === 'C') {
    // carved: dark stone in the almond, a small cold light deep in it
    P.detail(A.path, lin(c.x, c.y - h, c.x, c.y + h, [[0, '#2f3550'], [1, '#4a5374']]), { clip });
    P.detail(ell(gx, gy + h * 0.05, w * 0.16, h * 0.32), rad(gx, gy, w * 0.3, [[0, col.core], [0.45, rgba(col.base, 0.9)], [1, rgba(col.base, 0)]]), { clip: [clip, A.path] });
  } else {
    // a glowing almond: bright in the middle, deeper at its rim
    P.detail(A.path, rad(gx, gy + h * 0.1, w * 0.62, [[0, col.core], [0.35, col.lt], [0.75, col.base], [1, col.deep]]), { clip });
    if (style === 'B') {
      P.detail(ell(gx, gy, w * 0.07, h * 0.46), col.slit, { clip: [clip, A.path] });
    }
    if (style === 'D') {
      // a gem's facet lines, faint
      P.band([clip, A.path], [[gx - w * 0.3, gy - h * 0.1], [gx + w * 0.3, gy + h * 0.1]], swell(R * 0.015, 0.1), rgba('#ffffff', 0.3), { blur: 0.3 });
    }
    // the upper lid's line: the brow's shadow sharp along its top
    P.band(clip, A.top, (u) => R * 0.025 + R * 0.035 * Math.sin(Math.PI * u), rgba(ST.deep, 0.95), { n: 1 });
    // one small glint
    P.detail(ell(gx - w * 0.12, gy - h * 0.16, w * 0.08, h * 0.14), rgba('#ffffff', 0.9), { clip: [clip, A.path] });
  }
}
function mouthOf(P, clip, sn, f, yaw) {
  const jaw = f.jaw ?? 0;
  // (its far side coming round as it turns to face us: the lip to its far corner, its far fang, grown in by `far`)
  const far = clamp(1 - yaw / 0.45, 0, 1);
  if (far > 0.02) {
    const fc = SPH(0.2, 0.56, R * 0.95, yaw);
    const front = L2(sn.tip, sn.jaw1, 0.5);
    const farLip = [front, L2(front, fc, far * 0.5).map((v, i) => (i ? v + R * 0.01 : v)), L2(front, fc, far)];
    if (jaw > 0.05) P.detail(poly([...farLip, ...farLip.slice().reverse().map(([x, y], i) => [x, y + R * 0.2 * jaw * (1 - i * 0.3)])]), '#3a2840', { clip });
    P.band(clip, cr(farLip, false, 5), (u) => (R * 0.022 + R * 0.02 * Math.sin(Math.PI * u)) * (0.4 + 0.6 * far), rgba(ST.deep, 0.95), { n: 1 });
    const p = L2(farLip[0], farLip[2], 0.2 / Math.max(0.2, far));
    const fw = R * 0.07 * 0.9 * far;
    const fh = R * (0.13 + 0.1 * jaw) * 0.9 * far;
    if (far > 0.25) P.detail(poly([[p[0] - fw, p[1] - R * 0.01], [p[0] + fw, p[1] - R * 0.01], [p[0] - fw * 0.1, p[1] + fh]]), lin(p[0], p[1], p[0], p[1] + fh, [[0, '#f4f2ea'], [1, '#c9c6bb']]));
  }
  const lip = [L2(sn.tip, sn.jaw1, 0.5), L2(L2(sn.root, sn.jaw0, 0.5), L2(sn.tip, sn.jaw1, 0.5), 0.45), sn.corner];
  if (jaw > 0.05) {
    // a snarl: the lip drawn back, dark inside, the fangs bare
    const open = poly([...lip, ...lip.slice().reverse().map(([x, y], i) => [x, y + R * 0.2 * jaw * (1 - i * 0.3)])]);
    P.detail(open, '#3a2840', { clip });
  }
  // the closed line of its mouth, a little down at the corner: serious
  P.band(clip, cr(lip, false, 5), (u) => R * 0.022 + R * 0.02 * Math.sin(Math.PI * u), rgba(ST.deep, 0.95), { n: 1 });
  // two small fangs over the lip near the front
  for (const [u, s] of [[0.2, 0.9]]) {
    const p = L2(lip[0], lip[1], u);
    const fw = R * 0.07 * s * (0.6 + 0.4 * sn.side);
    const fh = R * (0.13 + 0.1 * jaw) * s;
    const fang = poly([[p[0] - fw, p[1] - R * 0.01], [p[0] + fw, p[1] - R * 0.01], [p[0] + fw * 0.1, p[1] + fh]]);
    P.detail(fang, lin(p[0], p[1], p[0], p[1] + fh, [[0, '#f4f2ea'], [1, '#c9c6bb']]));
  }
}
export function facePiece(yaw, name = 'idle', style = EYE.style, lid = 0, look = null) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  const f0 = FACE[name] ?? FACE.idle;
  // (its lids closing over an open face, in four steps, before the shut drawing swaps in: bossart/face.js faceSwitch)
  const ld = f0.shut ? 0 : Math.round(clamp(lid, 0, 1) * 4) / 4;
  // (where its eyes look, on top of the face's own: out over the roofs, back toward a sound, at you; in twentieths)
  const lx = look ? Math.round(clamp(look[0], -0.4, 0.4) * 20) / 20 : 0;
  const ly = look ? Math.round(clamp(look[1], -0.2, 0.2) * 20) / 20 : 0;
  const f1 = lx || ly ? { ...f0, look: [(f0.look ?? [0.1, 0])[0] + lx, (f0.look ?? [0.1, 0])[1] + ly] } : f0;
  const f = ld > 0 ? { ...f1, open: (f1.open ?? 1) * (1 - ld * 0.85) } : f1;
  return piece(`gk:face:${style}:${name}:${ld}:${k}:${lx}:${ly}`, [-R * 1.5, -R * 1.3, R * 2.1, R * 1.4], (P) => {
    const sn = snoutAt(yaw);
    // (eyes and brows on the skull; the mouth on the snout and jaw)
    const all = SKULL();
    const mzc = new Path2D();
    mzc.addPath(snoutPath(sn));
    mzc.addPath(jawPath(sn));
    for (const far of [true, false]) {
      const c = eyePlace(far, yaw);
      if (c.z < 0) continue;
      eyeOf(P, all, c, f, style);
    }
    // the brow pressed down for a glare: its shade deeper over the eyes
    if ((f.lower ?? 0) > 0) P.band(all, browLine(yaw, f.lower).map(([x, y]) => [x, y + R * 0.1]), swell(R * 0.1, 0.5), rgba(ST.deep, 0.5 * f.lower), { blur: 1.4 });
    // the nostrils: two slits on top of its snout's end (alike as it faces us)
    const sd = sideOf(yaw);
    for (const [lon, s] of [[-0.12, 1], [0.12, lerp(1, 0.75, sd)]]) {
      const n = L2(sn.root, sn.tip, 0.92);
      const off = SPH(lon, 0, R * 0.2, yaw)[0];
      const x = n[0] + off - R * 0.02;
      const y = n[1] - R * 0.08;
      P.detail(ell(x, y, R * 0.05 * s * (0.5 + 0.5 * sn.side), R * 0.03, 0.5), rgba(ST.deep, 0.95));
    }
    mouthOf(P, null, sn, f, yaw);
  }, { out: ST.ink, lw: LW });
}

// ---------- Drawing it ----------
// The head's parts in the rig's head frame (its middle at the origin, its face toward +x): `which` back (far ear, far
// horn) | skull | front (near ear, near horn, crest) | face; mode line | fill; flash its hit flash.
export function drawHeadPart(ctx, which, mode, { yaw = FACE_YAW, face = 'idle', lid = 0, flash = 0, ear = 0, perk = 0, tw = [0, 0], look = null } = {}) {
  ctx.save();
  ctx.scale(DRAW, DRAW);
  const put = (pc, at, rot = 0) => {
    ctx.save();
    ctx.translate(at[0], at[1]);
    if (rot) ctx.rotate(rot);
    drawPiece(ctx, pc, mode, flash);
    ctx.restore();
  };
  const style = HAIR.style;
  if (which === 'back' || which === 'front') {
    // (the far ear and horn behind the skull while it's side on; facing us, in front like the near ones, so it's
    // alike from both sides where its drawing changes sides)
    const front = yawKey(yaw) === 0;
    const sides = which === 'back' ? (front ? [] : [true]) : front ? [true, false] : [false];
    for (const far of sides) {
      const e = earAt(far, yaw);
      // (the spring's bounce; pricked forward or laid back (perk); each twitching back on its own beat (tw))
      put(earPiece(far, yaw), e.root, (ear * (far ? 0.6 : 1) + perk * (far ? 0.8 : 1) - tw[far ? 1 : 0] * 0.4) * sideOf(yaw));
      put(hornPiece(far, yaw, style), hornAt(far, yaw).root);
    }
    if (which === 'front' && style === 'C') put(crestPiece(yaw), [0, 0]);
  } else if (which === 'skull') drawPiece(ctx, skullPiece(yaw), mode, flash);
  else if (which === 'face' && mode === 'fill') drawPiece(ctx, facePiece(yaw, face, EYE.style, lid, look), mode, flash);
  ctx.restore();
}
