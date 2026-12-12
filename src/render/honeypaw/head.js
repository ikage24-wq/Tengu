// The Honeypaw's head (2026-12-12), painted with the bosses' fine painting kit (render/bossart/kit.js) the way the
// Marimo's and Lady Fubuki's heads were: its face options on a switch to pick from (EYE_STYLES), its crown tuft on
// another (HAIR_STYLES).
// Who it is: Petal Meadow's honey bear cub, about up to the hero's chin. The giant hive hangs under the big flower's
// leaf and the cubs can't keep their paws out of it, so their paws are always dipped in honey and the cherry petals
// (with no wind, they pile up where they fall) stick to their fur. Gentle, playful, a napper.
//   skull   round and broad, a soft caramel fur, fuller cheeks that fluff out low at the sides
//   muzzle  a short round cream snout with a glossy cocoa nose; a little bear's mouth under it
//   ears    round, a soft pink inside
//   tuft    a tuft of baby fur on the crown (the switch)
//   petal   one cherry petal stuck to its head by the near ear
// Its design units: the skull about R in radius, its middle at the origin, x toward its face, y down; drawn at DRAW of
// that. Everything on the head is placed on a sphere by longitude (round from its face) and latitude (down from the
// middle), so its face comes round to face us as it turns (`yaw`: FACE_YAW its usual three-quarter view, 0 facing us).
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, TAU, clamp, lerp } from '../bossart/kit.js';
import { eyeGeom } from '../bossart/face.js';

export const R = 30;
export const DRAW = 0.26;
const LW = 5.8; // (the rig's own outline, 1.5 of its px, in these units)
export const FACE_YAW = 0.62;

export const T = {
  // (the fur: lit tips, light, base, shade, deep, and its soft ink)
  F: { tip: '#ffe2b4', lt: '#f0b87e', base: '#d4925a', sh: '#ad6a43', deep: '#86493a', ink: '#6e3b30' },
  // (the cream of its muzzle and bib)
  CR: { lt: '#fffaf0', base: '#fbe8cc', sh: '#e9c79c', deep: '#c99a72' },
  EAR: { in: '#f7b3b4', sh: '#e48f98', fluff: '#fff1e6' },
  NOSE: { base: '#4b2a2b', lt: '#87585a', dk: '#2e1819' },
  SK: { blush: '#ff98ad', mouth: '#5e2b2f', inside: '#8c3a43', tongue: '#ff8fa3', line: '#6a3530' },
  PETAL: { lt: '#fff3f7', base: '#ffcade', sh: '#f4a3c1', ink: '#d9809f' },
  // (the honey it gets into: its paws, and a lock of its crown)
  HONEY: { lt: '#ffe08a', base: '#f2a531', dk: '#c9741a', ink: '#9a5418' },
};
const HONEY = T.HONEY;
const lerp2 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

// ---------- Its sphere ----------
// (a point on its head's sphere: lon round from its face, lat down from the middle, d out from its middle; seen with
// the face turned yaw from us: [x, y, z], z toward us)
export const SPH = (lon, lat, d, yaw) => {
  const a = yaw + lon;
  return [d * Math.cos(lat) * Math.sin(a), d * Math.sin(lat), d * Math.cos(lat) * Math.cos(a)];
};
// How much a little patch on the sphere faces us (narrowing it as it curves away; never below `min`).
const facing = (lon, yaw, min = 0.3) => Math.max(min, Math.cos(yaw + lon));

// ---------- The skull ----------
// (broad, a little wider than tall, the top a touch flatter: a cub's round head, never a ball)
const SKULL_PTS = (() => {
  const out = [];
  for (let i = 0; i < 80; i++) {
    const t = (i / 80) * TAU;
    const c = Math.cos(t);
    const s = Math.sin(t);
    const k = 2.3;
    const sx = Math.sign(c) * Math.abs(c) ** (2 / k);
    const sy = Math.sign(s) * Math.abs(s) ** (2 / k);
    out.push([sx * R * 1.04, sy * R * (s < 0 ? 0.94 : 0.98)]);
  }
  return out;
})();
export const SKULL = () => poly(SKULL_PTS);
// where the skull's edge is at a screen angle (degrees, 0 right, + down)
const edgeAt = (deg, d = 0) => {
  const t = (deg * Math.PI) / 180;
  const c = Math.cos(t);
  const s = Math.sin(t);
  const sx = Math.sign(c) * Math.abs(c) ** (2 / 2.3);
  const sy = Math.sign(s) * Math.abs(s) ** (2 / 2.3);
  return [sx * (R * 1.04 + d), sy * (R * (s < 0 ? 0.94 : 0.98) + d)];
};

// A tuft of fur: from a root a little inside the edge, out along `deg` (screen degrees), curling by `bend`, tapering to
// a clean soft point.
function tuft(deg, len, w, bend = 0.2, inset = 3) {
  const p0 = edgeAt(deg, -inset);
  const t = (deg * Math.PI) / 180;
  const d = [Math.cos(t), Math.sin(t)];
  const n = [-d[1], d[0]];
  const L = len + inset;
  const p1 = [p0[0] + d[0] * L * 0.55 + n[0] * bend * L * 0.25, p0[1] + d[1] * L * 0.55 + n[1] * bend * L * 0.25];
  const p2 = [p0[0] + d[0] * L + n[0] * bend * L * 0.7, p0[1] + d[1] * L + n[1] * bend * L * 0.7];
  return { path: poly(ribbon(cr([p0, p1, p2], false, 5), (u) => w * (1 - u) ** 0.85 + 0.25, { n: 6 })), tip: p2, root: p0 };
}

// The cheeks' fluff: on the near side, low at the back of its jaw; the far side's peeking past its snout (more of it as
// it faces us, until both are alike). [screen degrees, length, width, bend]
const CHEEK_NEAR = [[140, 2.6, 8.5, -0.45], [158, 3, 8.5, -0.45]];
const cheekFar = (k) => [[40, 2.6 * k, 8.5, 0.45], [22, 3 * k, 8.5, 0.45]];

// ---------- The snout ----------
const MZ = { lat: 0.42, d: 1.0, r: 0.43, sq: 0.84 };
export function muzzleAt(yaw) {
  const [x, y, z] = SPH(0, MZ.lat, MZ.d * R, yaw);
  // (seen from the side it reaches forward a little longer)
  const side = Math.sin(yaw);
  return { x: x + side * 1.2, y, z, rx: MZ.r * R * (1 + 0.12 * side), ry: MZ.r * R * MZ.sq };
}
// a point on the snout's own round (lon from its front, lat down from its middle), k out from its middle
const onMz = (mz, lon, lat, yaw, k = 1) => [mz.x + mz.rx * k * Math.cos(lat) * Math.sin(yaw + lon), mz.y + mz.ry * k * Math.sin(lat)];

// ---------- The crown tuft (the switch) ----------
export const HAIR_STYLES = {
  A: { label: 'A  honey glaze: its crown dunked in the hive, a glossy cap of honey with two round drips toward its brow' },
  B: { label: 'B  three tufts: a little fan of baby fluff, the middle tallest' },
  C: { label: 'C  kiss curl: one soft baby curl lying on its brow' },
};
export const HAIR = { style: 'B' };

// The tuft's locks, in screen units of the head at a yaw: each a line from its root to its tip and a width.
function tuftLocks(yaw) {
  const s = HAIR.style;
  // (the crown's middle, slid round with the face)
  const [cx] = SPH(-0.05, -0.92, R, yaw);
  const top = -R * 0.9;
  if (s === 'B') {
    // (its usual three-quarter fan, eased to one alike on both sides as it comes round to face us)
    const f = Math.sin(yaw) / Math.sin(FACE_YAW);
    const L = (a, b) => a.map((p, i) => [lerp(b[i][0], p[0], f), lerp(b[i][1], p[1], f)]);
    return [
      { line: L([[cx - 6.5, top + 5], [cx - 8, top + 0.5], [cx - 10.5, top - 1.5]], [[cx - 6.8, top + 5], [cx - 8.3, top + 0.7], [cx - 10.8, top - 1.2]]), w: lerp(6.8, 7, f), tone: 0.1 * f },
      { line: L([[cx + 0.5, top + 4.5], [cx + 0.4, top - 1.5], [cx + 2, top - 5]], [[cx, top + 4.5], [cx, top - 1.5], [cx, top - 5]]), w: 8, tone: 0 },
      { line: L([[cx + 7, top + 5], [cx + 8.8, top + 1], [cx + 11.5, top - 0.5]], [[cx + 6.8, top + 5], [cx + 8.3, top + 0.7], [cx + 10.8, top - 1.2]]), w: lerp(6.8, 6.5, f), tone: 0.06 * f },
    ];
  }
  if (s === 'C') {
    // (one lock from the crown down onto the brow, curling round on itself toward its face)
    const f = Math.sin(yaw) / Math.sin(FACE_YAW);
    const k = 0.75 + 0.25 * f;
    return [
      { line: [[cx - 3, top + 3], [cx + 0.5 * k, top + 8.5], [cx + 4.5 * k, top + 11.5], [cx + 7.4 * k, top + 9.2], [cx + 6 * k, top + 6.2], [cx + 3.6 * k, top + 7.4]], w: 5.2, tone: -0.05, shade: true },
    ];
  }
  // A: (no lock: the honey glaze, drawn on the skull)
  return [];
}

// The honey glaze (style A): a glossy cap over its crown, its lower edge a soft wave with two round drips toward its
// brow, all turning with its head. -> { path, drips: [[x, y, r]], edge: [[x, y]] }
function glaze(yaw) {
  const L0 = -0.95, L1 = 0.78;
  // (its two ends rise back over the top of its head, so the cap's edge only shows as the one soft wave)
  const lift = (lon) => { const u = (lon - L0) / (L1 - L0); return 0.75 * (Math.max(0, 1 - u / 0.22) ** 2 + Math.max(0, 1 - (1 - u) / 0.22) ** 2); };
  // (each drip a rounded run of honey: straight soft sides, a round end, a little flare where it leaves the cap)
  const run = (lon, c, w, d) => { const u = Math.abs(lon - c) / w; return u >= 1.6 ? 0 : u < 1 ? d * (1 - u * u) ** 0.32 : d * 0.08 * (1 - (u - 1) / 0.6) ** 2; };
  const drip = (lon) => run(lon, -0.13, 0.12, 0.24) + run(lon, 0.27, 0.14, 0.32);
  const edge = [];
  for (let i = 0; i <= 160; i++) {
    const lon = lerp(L0, L1, i / 160);
    const lat = -0.7 + 0.03 * Math.sin(lon * 11 + 1) + drip(lon) - lift(lon);
    const [x, y] = SPH(lon, lat, R * 1.01, yaw);
    edge.push([x, y]);
  }
  const pts = [[edge[0][0], -R * 1.5], ...edge, [edge[edge.length - 1][0], -R * 1.5]];
  // (where each drip's round end is: for its glint)
  const drips = [[-0.13, 0.24, 1.9], [0.27, 0.32, 2.2]].map(([lon, d, r]) => {
    const [x, y] = SPH(lon, -0.7 + d + 0.03 * Math.sin(lon * 11 + 1), R * 1.01, yaw);
    return [x, y - r * 0.9, r * (0.55 + 0.45 * facing(lon, yaw))];
  });
  return { path: poly(pts), drips, edge };
}

// ---------- The skull piece: the fur, its cheeks' fluff, its snout and nose, its crown tuft ----------
const yawKey = (yaw) => Math.round((yaw / FACE_YAW) * 8);
export const yawOf = (k) => (k / 8) * FACE_YAW;

export function skullPiece(yaw) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  const { F, CR, NOSE } = T;
  return piece(`hp:skull:${k}:${HAIR.style}`, [-R * 1.6, -R * 1.6, R * 1.7, R * 1.45], (P) => {
    const skull = SKULL();
    // (sf: 1 in its usual three-quarter view, 0 facing us, where both sides are alike: the light comes round to the
    // middle as it turns, so nothing jumps when the drawing changes sides in the middle of a turn)
    const sf = Math.sin(yaw) / Math.sin(FACE_YAW);
    const fur = rad(R * 0.25 * sf, -R * 0.42, R * 1.45, [[0, F.lt], [0.42, F.base], [0.82, mixHex(F.base, F.sh, 0.65)], [1, F.sh]], R * 0.2 * sf, -R * 0.5);
    // (its cheek fluff a soft lit fur, never dark spikes)
    const fluff = lin(0, R * 0.2, 0, R * 1.1, [[0, F.base], [1, mixHex(F.base, F.sh, 0.45)]]);
    // the cheeks' fluff (outlined where it leaves the head; the head's own fill hides its roots)
    const far = 0.55 + 0.45 * (1 - Math.sin(yaw) / Math.sin(FACE_YAW));
    const tufts = [...CHEEK_NEAR.map(([d, l, w, b]) => tuft(d, l, w, b)), ...cheekFar(far).map(([d, l, w, b]) => tuft(d, l, w, b))];
    for (const t of tufts) P.add(t.path, fluff);
    P.add(skull, fur);
    // the light from above and in front: the crown lit broad and soft, a rim of lit fur along the top
    P.glow(skull, R * 0.15 * sf, -R * 0.55, R * 0.85, F.lt, 0.7);
    P.band(skull, cr([edgeAt(-160, -2), edgeAt(-120, -2.4), edgeAt(-80, -2.6), edgeAt(-40, -2.4), edgeAt(-12, -2)], false, 5), swell(3.4, 0.4), rgba(F.tip, 0.55), { blur: 1.6 });
    // round and heavy: the back of its head and under its jaw in shade, the far cheek a touch cooler
    P.band(skull, cr([edgeAt(150, -5), edgeAt(175, -6), edgeAt(-160, -6)], false, 5), swell(11, 1), rgba(F.sh, 0.42 * (0.5 + 0.5 * sf)), { blur: 5 });
    if (sf < 1) P.band(skull, cr([edgeAt(30, -5), edgeAt(5, -6), edgeAt(-20, -6)], false, 5), swell(11, 1), rgba(F.sh, 0.21 * (1 - sf)), { blur: 5 });
    P.band(skull, cr([edgeAt(60, -4), edgeAt(95, -5), edgeAt(130, -4)], false, 5), swell(10, 1), rgba(F.deep, 0.28), { blur: 4 });
    // the cheeks' fluff lit on their tops, shaded at their roots (soft, never a line round each)
    for (const t of tufts) {
      P.detail(t.path, lin(t.root[0], t.root[1] - 6, t.tip[0], t.tip[1] + 4, [[0, rgba(F.sh, 0.55)], [0.6, rgba(F.base, 0)], [1, rgba(F.tip, 0.35)]]));
    }
    // a few big soft clumps of fur on the crown and brow, flowing back from the face (low contrast, grouped)
    const [bx] = SPH(0, -0.55, R, yaw);
    // (seen side on they flow back from its face; facing us, out to each side alike)
    const clumps = [...[[-4, -4, 13, 0.32, -1], [6, -7, 11, 0.26, -1], [-15, 2, 10, 0.22, -1]].map((q) => [...q.slice(0, 3), q[3] * sf, -1]), ...[[-7, -5, 11, 0.28, -1], [7, -5, 11, 0.28, 1]].map((q) => [...q.slice(0, 3), q[3] * (1 - sf), q[4]])];
    for (const [dx, dy, len, a, way] of clumps) {
      if (a < 0.01) continue;
      const p0 = [bx + dx, -R * 0.55 + dy];
      const line = [p0, [p0[0] + way * len * 0.45, p0[1] - len * 0.35], [p0[0] + way * len, p0[1] - len * 0.38]];
      P.band(skull, line, swell(2.4, 0.2), rgba(F.sh, a), { blur: 0.9 });
      P.band(skull, line.map(([x, y]) => [x + 0.8, y - 1.6]), swell(1.6, 0.1), rgba(F.tip, a * 0.9), { blur: 0.7 });
    }
    // the snout: a short soft round of cream, lit on top, its underside in shade; a soft shadow under it on the fur
    const mz = muzzleAt(yaw);
    const snout = ell(mz.x, mz.y, mz.rx, mz.ry, -0.08 * Math.sin(yaw));
    P.detail(ell(mz.x - sf, mz.y + mz.ry * 0.62, mz.rx * 1.05, mz.ry * 0.62), rgba(F.deep, 0.45), { clip: skull, blur: 3 });
    P.add(snout, lin(mz.x, mz.y - mz.ry, mz.x, mz.y + mz.ry, [[0, CR.lt], [0.45, CR.base], [1, CR.sh]]));
    P.detail(ell(mz.x, mz.y + mz.ry * 0.55, mz.rx * 0.95, mz.ry * 0.5), rgba(CR.deep, 0.38), { clip: snout, blur: 2.6 });
    P.glow(snout, mz.x + mz.rx * 0.18 * sf, mz.y - mz.ry * 0.4, mz.rx * 0.65, '#ffffff', 0.55);
    // (the cream's edge into the fur: soft, a few short fur flicks over it, never a line)
    for (const [an, l] of [[-2.2, 3.4], [-1.75, 4.2], [-1.3, 3.6], [-0.85, 3]]) {
      const b = [mz.x + Math.cos(an) * mz.rx * 0.98, mz.y + Math.sin(an) * mz.ry * 0.98];
      const tip = [b[0] + Math.cos(an) * -l * 0.3 + 0.4 * sf, b[1] - Math.sin(an) * -l];
      P.band(null, [b, tip], (u) => 2 * (1 - u) + 0.1, rgba(F.base, 0.7), { clip: snout });
    }
    // the nose: a soft rounded heart of glossy cocoa on the front of the snout, wider on top
    const np = onMz(mz, 0, -0.32, yaw, 0.94);
    const nw = 7.6 * (0.7 + 0.3 * Math.cos(yaw));
    const nh = 5.6;
    const nose = poly(cr([[np[0] - nw, np[1] - nh * 0.55], [np[0], np[1] - nh * 0.8], [np[0] + nw, np[1] - nh * 0.55], [np[0] + nw * 0.55, np[1] + nh * 0.35], [np[0], np[1] + nh * 0.8], [np[0] - nw * 0.55, np[1] + nh * 0.35]], true, 6));
    P.detail(nose, lin(np[0], np[1] - nh, np[0], np[1] + nh, [[0, NOSE.lt], [0.5, NOSE.base], [1, NOSE.dk]]));
    P.detail(ell(np[0] + nw * 0.15 * sf, np[1] - nh * 0.34, nw * 0.42, nh * 0.2, -0.1 * sf), rgba('#ffffff', 0.75), { clip: nose, blur: 0.5 });
    P.detail(ell(np[0] + nw * 0.42 * sf, np[1] - nh * 0.3, nw * 0.12, nh * 0.12), rgba('#ffffff', 0.95), { clip: nose });
    // its crown tuft (the switch): soft tapered locks, lit on top, the shade at their roots
    for (const L of tuftLocks(yaw)) {
      const w = (u) => L.w * (1 - u) ** 0.8 + 0.3;
      const lock = poly(ribbon(cr(L.line, false, 6), w, { n: 8 }));
      // (a lock lying on the brow casts a soft shade under it)
      if (L.shade) P.detail(poly(ribbon(cr(L.line.map(([x, y]) => [x - 0.5, y + 1.6]), false, 5), (u) => L.w * 0.7 * (1 - u) + 0.4, { n: 8 })), rgba(F.sh, 0.45), { clip: skull, blur: 1.2 });
      P.add(lock, lin(0, -R * 1.3, 0, -R * 0.6, [[0, mixHex(F.lt, F.tip, 0.4 - L.tone)], [0.55, mixHex(F.base, F.lt, 0.3 - L.tone)], [1, F.base]]));
      P.band(lock, L.line, (u) => L.w * 0.32 * (1 - u), rgba(F.tip, 0.45), { blur: 0.8 });
      P.band(lock, L.line.slice(0, 2), swell(L.w * 0.7, 0.2), rgba(F.sh, 0.35), { blur: 1.4 });
    }
    if (HAIR.style === 'A') {
      // the honey glaze: amber, lit from above and in front, a deeper rim where it pools at its lower edge, a long
      // soft shine across its top and a bright glint on each drip
      const G = glaze(yaw);
      const cap = G.path;
      P.detail(cap, rad(-R * 0.1, -R * 1.05, R * 0.95, [[0, HONEY.lt], [0.55, HONEY.base], [1, HONEY.dk]]), { clip: skull });
      P.detail(cap, rgba(HONEY.ink, 0), { clip: skull, stroke: rgba(HONEY.ink, 0.4), slw: 0.9 });
      P.band(skull, cr(G.edge.slice(2, -2).map(([x, y]) => [x, y - 1.4]), false, 4), swell(2.2, 0.3), rgba(HONEY.dk, 0.5), { blur: 1, clip: [skull, cap] });
      P.band(skull, cr([edgeAt(-140, -2.6), edgeAt(-110, -3), edgeAt(-80, -3.2), edgeAt(-55, -3)], false, 5), swell(2.4, 0.6), rgba('#fffbe8', 0.75), { blur: 0.9, clip: [skull, cap] });
      for (const [x, y, r] of G.drips) P.detail(ell(x - r * 0.35, y, r * 0.3, r * 0.55, -0.2), rgba('#fffbe8', 0.9), { blur: 0.25, clip: cap });
    }
  }, { out: F.ink, lw: LW });
}

// ---------- The ears ----------
// (each round, on its own spring: the near one in front of the skull, the far one behind it; its pink inside shows as
// much as it faces us)
const EAR = { lon: 1.02, lat: -0.8, r: 0.33 };
export function earAt(far, yaw) {
  const lon = far ? EAR.lon : -EAR.lon;
  const [x, y, z] = SPH(lon, EAR.lat, R * 0.9, yaw);
  const l = Math.hypot(x, y) || 1;
  const up = EAR.r * R * 0.62;
  return { x: x + (x / l) * up, y: y + (y / l) * up, z, root: [x, y], tilt: Math.atan2(x, -y) * 0.7 };
}
export function earPiece(far, yaw) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  const { F, EAR: E } = T;
  const r = EAR.r * R;
  // (which way its opening faces: forward of the ear's own place, toward the face)
  const ang = yaw + (far ? EAR.lon : -EAR.lon) * 0.45;
  const open = Math.max(0, Math.cos(ang));
  const side = Math.sin(ang);
  return piece(`hp:ear:${far ? 'F' : 'N'}:${k}`, [-r * 1.3, -r * 1.4, r * 1.3, r * 1.5], (P) => {
    // (in its own frame: its middle at the origin, its root below)
    const shape = poly(cr([[-r * 0.98, r * 0.55], [-r * 1.0, -r * 0.2], [-r * 0.66, -r * 0.86], [0, -r * 1.06], [r * 0.66, -r * 0.86], [r * 1.0, -r * 0.2], [r * 0.98, r * 0.55], [0, r * 1.25]], true, 6));
    const tone = far ? 0.22 : 0;
    P.add(shape, rad(r * 0.2, -r * 0.5, r * 1.5, [[0, mixHex(F.lt, F.sh, tone)], [0.55, mixHex(F.base, F.sh, tone)], [1, mixHex(F.sh, F.deep, tone)]]));
    P.band(shape, cr([[-r * 0.86, -r * 0.3], [-r * 0.5, -r * 0.88], [r * 0.2, -r * 0.98], [r * 0.7, -r * 0.7]], false, 5), swell(2.6, 0.3), rgba(F.tip, 0.5 - tone), { blur: 1 });
    if (open > 0.05) {
      const ix = side * r * 0.22;
      const inner = ell(ix, -r * 0.08, r * 0.56 * (0.35 + 0.65 * open), r * 0.62, 0);
      P.detail(inner, lin(0, -r * 0.7, 0, r * 0.6, [[0, mixHex(E.in, E.sh, tone)], [1, mixHex(E.sh, F.sh, 0.3 + tone)]]), { clip: shape });
      P.detail(ell(ix, -r * 0.3, r * 0.3 * (0.35 + 0.65 * open), r * 0.3), rgba('#ffffff', 0.18 - tone * 0.5), { clip: [shape, inner], blur: 1.4 });
      // (soft cream fluff low in it, never a line)
      P.detail(ell(ix, r * 0.42, r * 0.5 * (0.35 + 0.65 * open), r * 0.34), rgba(E.fluff, 0.7 - tone), { clip: [shape, inner], blur: 2.2 });
    }
  }, { out: F.ink, lw: LW });
}

// ---------- The petal stuck on its head ----------
// (one cherry petal, the notch at its tip, stuck flat to the fur by the near ear, a touch of honey glinting under it)
// (where on its head the petal is stuck: round the back of its crown on the near side)
const PETAL_LON = -1.8;
export function petalPiece() {
  const { PETAL: Pt } = T;
  return piece('hp:petal', [-9, -9, 9, 9], (P) => {
    const sh = poly(cr([[0, 6.6], [-4.6, 2.6], [-5.6, -2.2], [-3.2, -5.6], [-1.2, -6], [0, -4.4], [1.2, -6], [3.2, -5.6], [5.6, -2.2], [4.6, 2.6]], true, 6));
    P.add(sh, lin(0, -6, 0, 7, [[0, Pt.lt], [0.6, Pt.base], [1, Pt.sh]]));
    P.band(sh, [[0, 6], [0.2, 1], [0, -3.6]], swell(1.1, 0.1), rgba(Pt.sh, 0.6), { blur: 0.5 });
    P.glow(sh, -1.8, -2.6, 3.4, '#ffffff', 0.7);
  }, { out: Pt.ink, lw: LW * 0.55 });
}

// ---------- Its face (the switch: EYE_STYLES) ----------
// Each look its own: how its eyes are shaped and coloured, their glint, their lashes. Placed on the sphere, the near
// eye full, the far one narrowed as it curves away. Faces are bare (no outline).
export const EYE_STYLES = {
  A: { label: 'A  amber eyes: big round amber eyes, a warm glow pooled low, a round glint and a tiny one', fam: 'round', w: 0.4, h: 0.47, white: true, iris: ['#4e2210', '#9a4a17', '#e08a2a', '#ffd06a'], pupil: '#24100a', ring: '#5a2a12', glint: 'round', lash: 'soft' },
  B: { label: 'B  buttons: glossy cocoa eyes, no white, like a plush toy\'s, two crisp glints and a warm rim', fam: 'round', w: 0.36, h: 0.45, white: false, iris: ['#1a0c0a', '#2e1714', '#4a2620', '#8a5240'], pupil: null, ring: '#120807', glint: 'button', lash: 'none' },
  C: { label: 'C  honey drops: tall glossy eyes all of amber, no white, lit gold from below like a drop of honey, a big glint', fam: 'round', w: 0.38, h: 0.5, white: false, iris: ['#2e1408', '#6e3410', '#c8721e', '#ffc85a'], pupil: '#1e0c06', ring: '#3a1a0a', glint: 'drop', lash: 'soft' },
  D: { label: 'D  petal shine: bright wide eyes, honey-gold iris in a darker ring, a heart-shaped petal glint', fam: 'wide', w: 0.39, h: 0.48, white: true, iris: ['#5a2c0c', '#b0661a', '#f2a93a', '#ffe08a'], pupil: '#2a1408', ring: '#6a3410', glint: 'petal', lash: 'line' },
};
export const EYE = { style: 'A' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;

// Its faces: what the eyes, brows and mouth do. closed: the eyes shut (a shut drawing).
export const FACES = ['calm', 'happy', 'focus', 'hurt', 'wide', 'sleepy', 'asleep', 'lick', 'dizzy', 'blink', 'sniff', 'yawn', 'beam'];
const FACE = {
  calm: { mouth: 'w', blush: 0.7 },
  happy: { closed: 'happy', mouth: 'open', blush: 1, brow: -0.2 },
  focus: { lid: 0.14, brow: 0.5, mouth: 'set', blush: 0.5, look: [0.12, 0.04] },
  hurt: { closed: 'squeeze', mouth: 'wail', blush: 0.6, brow: -0.6 },
  wide: { wide: 1.12, mouth: 'o', blush: 0.6, brow: -0.35, browUp: 2.5 },
  sleepy: { lid: 0.48, mouth: 'w', blush: 0.7, brow: -0.15 },
  asleep: { closed: 'down', mouth: 'small', blush: 0.8 },
  lick: { closed: 'happy', mouth: 'lick', blush: 1 },
  dizzy: { closed: 'dizzy', mouth: 'wobble', blush: 0.4, brow: -0.4 },
  blink: { closed: 'down', mouth: 'w', blush: 0.7 },
  // (nose up at a smell on the air, or down at a blossom: eyes half shut, content, brows up a touch)
  sniff: { lid: 0.42, mouth: 'small', blush: 0.85, brow: -0.25, browUp: 1 },
  // (a big sleepy yawn, eyes squeezed shut)
  yawn: { closed: 'happy', mouth: 'yawn', blush: 0.9, brow: -0.3 },
  // (square to you as it turns round: a cheerful look, eyes bright and open, mouth open in a smile)
  beam: { wide: 1.05, mouth: 'open', blush: 1, brow: -0.25, browUp: 1.2 },
};
export const FACE_TABLE = Object.fromEntries(Object.entries(FACE).map(([k, v]) => [k, { closed: Boolean(v.closed) }]));

const EYE_LON = 0.52;
const EYE_LAT = -0.08;
const eyePlace = (far, yaw) => {
  const lon = far ? EYE_LON : -EYE_LON;
  const [x, y] = SPH(lon, EYE_LAT, R, yaw);
  return { x, y, sq: 0.42 + 0.58 * facing(lon, yaw, 0), o: far ? 1 : -1, f: Math.sin(yaw) / Math.sin(FACE_YAW) };
};

function glints(P, clip, st, ix0, iy, rx0, ry, o, f = 1) {
  const W = (a = 1) => rgba('#ffffff', a);
  // (its glints sit toward the light in its usual view; facing us, in the middle alike in both eyes)
  const rx = rx0;
  const ix = ix0;
  const gx = (k) => ix + rx * k * f;
  if (st.glint === 'button') {
    P.detail(ell(ix + rx * 0.22, iy - ry * 0.42, rx * 0.36, ry * 0.24, -0.3), W(0.97), { clip });
    P.detail(ell(ix - rx * 0.34, iy + ry * 0.2, rx * 0.14, rx * 0.14), W(0.9), { clip });
    P.detail(poly(ribbon(cr([[ix - rx * 0.62, iy + ry * 0.5], [ix, iy + ry * 0.78], [ix + rx * 0.6, iy + ry * 0.48]], false, 5), swell(ry * 0.12, 0.05), { n: 1 })), rgba('#ffc49a', 0.55), { clip, blur: 0.5 });
  } else if (st.glint === 'petal') {
    // (a cherry petal of light, its notch up, and two little dots)
    const px = ix + rx * 0.24;
    const py = iy - ry * 0.36;
    const s = rx * 0.34;
    P.detail(poly(cr([[px, py + s * 1.1], [px - s * 0.78, py + s * 0.4], [px - s * 0.9, py - s * 0.4], [px - s * 0.5, py - s * 0.95], [px - s * 0.12, py - s * 0.98], [px, py - s * 0.7], [px + s * 0.12, py - s * 0.98], [px + s * 0.5, py - s * 0.95], [px + s * 0.9, py - s * 0.4], [px + s * 0.78, py + s * 0.4]], true, 4)), W(0.97), { clip });
    P.detail(ell(ix - rx * 0.36, iy + ry * 0.34, rx * 0.12, rx * 0.12), W(0.9), { clip });
    P.detail(ell(ix - rx * 0.12, iy + ry * 0.52, rx * 0.07, rx * 0.07), W(0.75), { clip });
  } else if (st.glint === 'drop') {
    // (a drop of honey: a big round glint high, a tiny one, and the light coming up through it gold from below)
    P.detail(ell(ix + rx * 0.22, iy - ry * 0.4, rx * 0.36, rx * 0.36), W(0.97), { clip });
    P.detail(ell(ix - rx * 0.3, iy - ry * 0.1, rx * 0.12, rx * 0.12), W(0.85), { clip });
    P.detail(poly(ribbon(cr([[ix - rx * 0.64, iy + ry * 0.46], [ix, iy + ry * 0.76], [ix + rx * 0.62, iy + ry * 0.44]], false, 5), swell(ry * 0.14, 0.05), { n: 1 })), rgba('#ffe7a0', 0.7), { clip, blur: 0.5 });
  } else if (st.glint === 'soft') {
    P.detail(ell(ix + rx * 0.2, iy - ry * 0.34, rx * 0.3, ry * 0.26), W(0.9), { clip, blur: 0.4 });
    P.detail(ell(ix - rx * 0.3, iy + ry * 0.36, rx * 0.1, rx * 0.1), W(0.6), { clip });
  } else {
    P.detail(ell(gx(0.24), iy - ry * 0.36, rx * 0.34, rx * 0.34), W(0.97), { clip });
    P.detail(ell(gx(-0.32), iy + ry * 0.36, rx * 0.12, rx * 0.12), W(0.85), { clip });
  }
}

// One open eye: c its place, sp the face's eye settings.
function openEye(P, head, c, sp) {
  const st = ES();
  const wide = sp.wide ?? 1;
  const w = st.w * R * wide;
  const h = st.h * R * wide;
  const g = eyeGeom(st.fam, c.x, c.y, w, h, c.o, { lid: (st.lid ?? 0) + (sp.lid ?? 0), close: sp.close ?? 0 });
  const sq = (pts) => pts.map(([x, y]) => [c.x + (x - c.x) * c.sq, y]);
  const top = sq(g.top);
  const bot = sq(g.bot);
  const eye = poly(cr([...top, ...bot.slice(1, -1)], true, 4));
  const W = [head, eye];
  const LASH = mixHex(st.ring, '#2a1410', 0.4);
  // its soft socket: a faint shade round it, a lit lip of fur under it
  P.detail(ell(c.x, c.y + 0.8, w * c.sq * 0.62 + 2.2, h * 0.56 + 2), rgba(T.F.sh, 0.32), { clip: head, blur: 2 });
  if (st.white) P.detail(eye, lin(c.x, c.y - h * 0.5, c.x, c.y + h * 0.5, [[0, '#f0e6e0'], [0.35, '#ffffff'], [1, '#fff6ee']]), { clip: head });
  else P.detail(eye, st.iris[1], { clip: head });
  // the iris: big, a touch toward its outer side, looking where it looks
  const look = sp.look ?? [0, 0];
  const ik = st.white ? (st.fam === 'wide' ? 0.88 : 0.86) : 1.04;
  const ix = c.x + (look[0] * w * 0.3 + c.o * w * 0.02) * c.sq;
  const iy = c.y + h * (st.fam === 'wide' ? -0.02 : 0.04) + look[1] * h * 0.2;
  const rx = w * 0.5 * ik * c.sq;
  const ry = h * 0.5 * ik;
  const iris = ell(ix, iy, rx, ry);
  const WI = [head, eye, iris];
  const [dk, mid, base, lt] = st.iris;
  P.detail(iris, lin(ix, iy - ry, ix, iy + ry, [[0, dk], [0.32, mid], [0.72, base], [1, lt]]), { clip: W });
  // a warm glow pooled low in it, a darker ring, the pupil
  P.detail(ell(ix, iy + ry * 0.5, rx * 0.8, ry * 0.42), rgba(lt, 0.7), { clip: WI, blur: 1.2 });
  if (st.pupil) P.detail(ell(ix, iy - ry * 0.02, rx * (st.fam === 'wide' ? 0.34 : 0.44), ry * (st.fam === 'wide' ? 0.5 : 0.46)), rad(ix, iy, ry * 0.5, [[0, st.pupil], [0.75, st.pupil], [1, rgba(st.pupil, 0)]]), { clip: WI });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: rgba(st.ring, st.fam === 'wide' ? 0.95 : 0.7), slw: st.fam === 'wide' ? 1.4 : 0.9 });
  // the lid's shade over the top of it
  P.detail(ell(c.x, c.y - h * 0.62, w * c.sq * 0.8, h * 0.34), rgba(dk, st.fam === 'wide' ? 0.16 : 0.36), { clip: W, blur: 1.4 });
  glints(P, WI, st, ix, iy, rx, ry, c.o, c.f);
  // the lash line along the top lid, heavier toward the outer corner
  // (an eye with no white keeps a soft dark rim all round, so its lower edge never melts into the fur)
  if (!st.white && st.lash !== 'none') P.detail(eye, 'rgba(0,0,0,0)', { clip: head, stroke: rgba(st.ring, 0.75), slw: 1.1 });
  if (st.lash !== 'none') {
    const line = c.o > 0 ? top : top.slice().reverse();
    const heavy = st.lash === 'line' ? 1.5 : 1.15;
    P.detail(poly(ribbon(cr(line, false, 4), (u) => (st.lash === 'line' ? 1.2 : 0.5) + heavy * (c.o > 0 ? u : 1 - u) ** 1.3, { n: 1 })), LASH, { clip: head });
    if (st.lash === 'flicks') {
      const e = c.o > 0 ? line[line.length - 1] : line[0];
      for (const [dx, dy, ww] of [[3, -1.8, 1.1], [3.4, 0.6, 0.8]]) {
        const tip = [e[0] + c.o * dx * c.sq, e[1] + dy];
        P.detail(poly(ribbon([e, [(e[0] + tip[0]) / 2, (e[1] + tip[1]) / 2 - 0.3], tip], (u) => ww * (1 - u) + 0.05, { n: 4, caps: false })), LASH, { clip: head });
      }
    }
  } else {
    // (a button eye: its edge itself the line, a soft dark rim)
    P.detail(eye, 'rgba(0,0,0,0)', { clip: head, stroke: rgba(st.ring, 0.9), slw: 1.3 });
  }
  // a soft lower lid
  P.stroke(cr(bot.slice(1, -1), false, 4), rgba(T.F.deep, 0.35), 0.7, { clip: head });
}

// Shut eyes: down (a blink, asleep), happy (^ ^), squeeze (> <, hurt: pointing to the nose), dizzy (a soft swirl).
function closedEye(P, head, c, kind, grow = 1) {
  const st = ES();
  const w = st.w * R * c.sq;
  const h = st.h * R * Math.max(0.05, grow);
  const X = (k) => c.x - c.o * w * 0.5 * k;
  const LASH = mixHex(st.ring, '#2a1410', 0.4);
  const line = (pts, wid) => P.detail(poly(ribbon(cr(pts, false, 6), wid, { n: 1 })), LASH, { clip: head });
  if (kind === 'happy') line([[X(1), c.y + h * 0.16], [X(0.35), c.y - h * 0.2], [X(-0.35), c.y - h * 0.2], [X(-1), c.y + h * 0.16]], (u) => 0.5 + 1.6 * Math.sin(Math.PI * u) ** 0.8);
  else if (kind === 'squeeze') line([[X(-1), c.y - h * 0.34], [X(0.75), c.y + h * 0.02], [X(-1), c.y + h * 0.36]], (u) => 0.7 + 1.5 * Math.sin(Math.PI * u));
  else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.7;
      const r = 1 + (k / 30) * w * 0.45;
      pts.push([c.x + Math.cos(an) * r, c.y + Math.sin(an) * r * (h / w) * c.sq * 0.9]);
    }
    line(pts, () => 1.1);
  } else line([[X(1), c.y - h * 0.02], [X(0.3), c.y + h * 0.2], [X(-0.35), c.y + h * 0.2], [X(-1), c.y + h * 0.02]], (u) => 0.5 + 1.4 * Math.sin(Math.PI * u) ** 0.8);
}

// Its brows: soft little tufts of deeper fur over each eye (no hard line), slanting with the face.
function brow(P, head, c, sp) {
  const st = ES();
  const w = st.w * R * c.sq;
  const y = c.y - st.h * R * 0.62 - (sp.browUp ?? 0);
  const slant = sp.brow ?? 0;
  const inner = [c.x - c.o * w * 0.42, y + slant * 2.4];
  const outer = [c.x + c.o * w * 0.38, y - slant * 1.2 - 0.6];
  const mid = [(inner[0] + outer[0]) / 2, (inner[1] + outer[1]) / 2 - 1.4];
  P.detail(poly(ribbon(cr([inner, mid, outer], false, 5), swell(2.6, 0.3), { n: 1 })), rgba(T.F.deep, 0.55), { clip: head, blur: 0.5 });
}

// Its mouth, under its nose on the snout: a little bear's mouth, by the face.
function mouth(P, head, mz, yaw, kind, open = 1) {
  const { SK } = T;
  const np = onMz(mz, 0, -0.32, yaw, 0.94);
  const m0 = [np[0], np[1] + 4.2];
  const mc = onMz(mz, 0, 0.32, yaw, 0.92);
  const side = (lon, lat) => onMz(mz, lon, lat, yaw, 0.9);
  const ink = (pts, w) => P.detail(poly(ribbon(cr(pts, false, 5), w, { n: 1 })), SK.line, { clip: head });
  // (the little line down from the nose)
  ink([m0, [mc[0], mc[1] - 1.2]], () => 0.9);
  if (kind === 'w' || kind === 'small') {
    const s = kind === 'small' ? 0.6 : 1;
    ink([[mc[0], mc[1] - 1.2], side(-0.32 * s, 0.42), side(-0.62 * s, 0.24)], swell(1.5, 0.35));
    ink([[mc[0], mc[1] - 1.2], side(0.32 * s, 0.42), side(0.62 * s, 0.24)], swell(1.5, 0.35));
    return;
  }
  if (kind === 'set') {
    // (determined: pressed into a small firm line, the corners in)
    ink([side(-0.45, 0.34), [mc[0], mc[1] + 0.4], side(0.45, 0.34)], swell(1.6, 0.4));
    return;
  }
  // open mouths: the inside dark, a pink tongue low in it
  let pts;
  if (kind === 'open' || kind === 'lick') pts = [side(-0.62, 0.22), [mc[0], mc[1] - 0.6], side(0.62, 0.22), side(0.4, 0.62 + 0.2 * open), [mc[0], mc[1] + 6.2 * open], side(-0.4, 0.62 + 0.2 * open)];
  else if (kind === 'o') pts = [[mc[0] - 3 * Math.cos(yaw), mc[1] + 1.2], [mc[0], mc[1] - 1.2], [mc[0] + 3 * Math.cos(yaw) + 0.4, mc[1] + 1.2], [mc[0], mc[1] + 5.4]];
  else if (kind === 'yawn') pts = [side(-0.56, 0.18), [mc[0], mc[1] - 1.4], side(0.56, 0.18), side(0.5, 0.98), [mc[0], mc[1] + 11.5], side(-0.5, 0.98)];
  else if (kind === 'wobble') pts = [side(-0.5, 0.36), [mc[0] - 1.2, mc[1] + 0.4], [mc[0] + 1.2, mc[1] + 1.4], side(0.5, 0.32), side(0.3, 0.55), [mc[0], mc[1] + 3.2], side(-0.3, 0.55)];
  else pts = [side(-0.55, 0.36), [mc[0], mc[1] + 0.2], side(0.55, 0.36), side(0.36, 0.74), [mc[0], mc[1] + 7.2], side(-0.36, 0.74)];
  const mo = poly(cr(pts, true, 4));
  P.detail(mo, SK.inside, { clip: head });
  P.detail(ell(mc[0], mc[1] + 5.2, 4.2, 2.4), SK.tongue, { clip: [head, mo] });
  P.detail(mo, 'rgba(0,0,0,0)', { clip: head, stroke: SK.line, slw: 1 });
  if (kind === 'lick') {
    // (its tongue out at the corner, licking honey off its lips)
    const c0 = side(0.5, 0.42);
    const tip = [c0[0] + 3.4, c0[1] + 3.6];
    const tg = poly(cr([[c0[0] - 2.6, c0[1] - 0.6], [c0[0] + 1.4, c0[1] - 1.4], [tip[0] + 1.2, tip[1] - 1], [tip[0] - 0.6, tip[1] + 1.4], [c0[0] - 1.4, c0[1] + 2.4]], true, 5));
    P.detail(tg, lin(c0[0], c0[1], tip[0], tip[1], [[0, SK.tongue], [1, '#ffb3c0']]));
    P.detail(tg, 'rgba(0,0,0,0)', { stroke: mixHex(SK.tongue, SK.line, 0.5), slw: 0.9 });
  }
}

export function facePiece(yaw, name, lid = 0, grow = 1, look = null) {
  const k = yawKey(yaw);
  yaw = yawOf(k);
  // (where it looks, on top of its face's own look: in eighths, so the drawings keep)
  const lx = Math.round(clamp(look?.[0] ?? 0, -1, 1) * 8);
  const ly = Math.round(clamp(look?.[1] ?? 0, -1, 1) * 8);
  const f0 = FACE[name] ?? FACE.calm;
  const f = lx || ly ? { ...f0, look: [(f0.look?.[0] ?? 0) + lx / 8, (f0.look?.[1] ?? 0) + ly / 8] } : f0;
  const lk = Math.round(clamp(lid, 0, 1) * 6);
  const gk = Math.round(clamp(grow, 0, 1) * 4);
  return piece(`hp:face:${EYE.style}:${name}:${k}:${lk}:${gk}:${lx}:${ly}`, [-R * 1.3, -R * 1.2, R * 1.5, R * 1.2], (P) => {
    const head = SKULL();
    const mz = muzzleAt(yaw);
    // the blush, soft on each cheek (narrowed on the far side)
    for (const far of [false, true]) {
      const lon = far ? 0.86 : -0.86;
      const [bx, by] = SPH(lon, 0.3, R, yaw);
      const sqz = facing(lon, yaw, 0.15);
      P.detail(ell(bx, by, 6.6 * sqz, 3.8), rgba(T.SK.blush, 0.42 * (f.blush ?? 0.7)), { clip: head, blur: 2.2 });
    }
    for (const far of [true, false]) {
      const c = eyePlace(far, yaw);
      if (f.closed) closedEye(P, head, c, f.closed, grow);
      else openEye(P, head, c, { ...f, lid: (f.lid ?? 0) + lk / 6 * (1 - (f.lid ?? 0)) });
      brow(P, head, c, f);
    }
    mouth(P, head, mz, yaw, f.mouth);
  }, { out: T.F.ink, lw: LW });
}

// ---------- Drawing it ----------
// The head's parts, each its own piece, in the rig's head frame (its middle at the origin, its face toward +x):
// `which` far ear | skull | near ear | face | petal; mode line | fill; flash its hit flash.
export function drawHeadPart(ctx, which, mode, { yaw = FACE_YAW, face = 'calm', lid = 0, grow = 1, flash = 0, earF = 0, earN = 0, look = null } = {}) {
  ctx.save();
  ctx.scale(DRAW, DRAW);
  if (which === 'earF' || which === 'earN') {
    const far = which === 'earF';
    const e = earAt(far, yaw);
    // (it swings about its root; it leans out the way it grows)
    ctx.translate(e.root[0], e.root[1]);
    ctx.rotate(far ? earF : earN);
    ctx.translate(e.x - e.root[0], e.y - e.root[1]);
    ctx.rotate(e.tilt);
    if (far) {
      // (the far ear: hidden at its base behind the skull while it's round the far side, its base coming into view
      // as it comes round to face us, all of it by the time it does; the near ear always shows whole)
      const k = clamp(e.z / 8, 0, 1);
      if (k < 1) {
        ctx.restore();
        ctx.save();
        ctx.scale(DRAW, DRAW);
        const cut = new Path2D();
        cut.rect(-R * 4, -R * 4, R * 8, R * 8);
        const sk = new Path2D();
        sk.addPath(SKULL(), new DOMMatrix().translate(-k * R * 2.4, 0));
        cut.addPath(sk);
        ctx.clip(cut, 'evenodd');
        ctx.translate(e.root[0], e.root[1]);
        ctx.rotate(earF);
        ctx.translate(e.x - e.root[0], e.y - e.root[1]);
        ctx.rotate(e.tilt);
      }
    }
    drawPiece(ctx, earPiece(far, yaw), mode, flash);
  } else if (which === 'skull') drawPiece(ctx, skullPiece(yaw), mode, flash);
  else if (which === 'face') {
    if (mode === 'fill') drawPiece(ctx, facePiece(yaw, face, lid, grow, look), mode, flash);
  } else if (which === 'petal' || which === 'petalB') {
    // (on the back of its crown behind the near ear, where it brushed through a pile of them: in front of the skull
    // while that side of its head faces us, slipping behind it as it turns to face us, and gone once it's round the
    // back, so it never jumps sides when the drawing changes sides in the middle of a turn)
    const [px, py, pz] = SPH(PETAL_LON, -0.62, R, yaw);
    const z = pz / R;
    if (which === 'petal' ? z >= 0.1 : z < 0.1 && z > -0.14) {
      ctx.translate(px + 2, py + 1);
      ctx.rotate(-0.7);
      drawPiece(ctx, petalPiece(), mode, flash);
    }
  }
  ctx.restore();
}
