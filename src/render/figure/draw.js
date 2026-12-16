// The figure's painter (render/figure/): the solid body (body.js) on its bones (skeleton.js), looked at
// from one side and drawn as flat 2D art, the way the game's characters are drawn:
//   - one soft outline round the whole figure and nowhere inside it (every part's edge is inked first,
//     then every part is painted over that, so only the ink outside the whole body is left);
//   - flat colour with one shade tone: a clean strip down the side of each form that is turned away
//     from the light (upper front, on the side it faces), the neck in the head's shadow, the arm and
//     leg on the far side a tone deeper;
//   - what is nearer is painted over what is further, by where it really is, so nothing has a
//     hand-kept order that can come out wrong;
//   - where a part crosses in front of another (an arm over the chest) a fine line runs along its
//     edge, tapering away toward the joint it grows from, so a shoulder is one shape with the chest.
// Drawn in game pixels with the ground under the feet at (0, 0): the caller places and scales the canvas.
// Nothing here keeps anything between frames, makes a canvas or reads pixels.
//
//   const cam = camera(yaw)        yaw: 0 facing us, 90 facing right, -90 left, 180 away
//   drawFigure(ctx, body, bones, cam, { breath, guides })

import { D2R, TAU, mm, rotX, rotY, clamp, smooth } from './vec.js';

const PI = Math.PI;

export function camera(yaw, pitch = 9) {
  return { R: mm(rotX(pitch * D2R), rotY(yaw * D2R)), yaw, pitch, sp: Math.sin(pitch * D2R), cp: Math.cos(pitch * D2R) };
}

export const INK = 0.62; // the outline's width outside the body, game px
export const LINE = 0.3; // the fine inside line's width

// Where every ring is for this frame (all the parts' rings in a row, each part at its own offset).
const MAX = 4096;
const col = () => new Float64Array(MAX);
const X = col(); // a ring's middle on the picture
const Y = col();
const ZH = col(); // how near it is (level distance toward the viewer)
const ZC = col();
const UX = col(); // its two half-axes on the picture
const UY = col();
const VX = col();
const VY = col();
const EX = col(); // from its middle to its edge point on one side (the other side is the opposite)
const EY = col();
const S0X = col(); // where its shade ends, coming in from the first side
const S0Y = col();
const S1X = col(); // and from the other side
const S1Y = col();
const TZ = col(); // how much the part points at the viewer here
const OR1 = col(); // the ring's own oval on the picture (only where the part points at the viewer)
const OR2 = col();
const ORT = col();
const WL = col(); // the fine line's strength at each edge point this frame
const WR = col();
const VZN = col();
const AL = col();
const BL = col();
const UZ = col();
const VZ = col();
const RB = col();
const DX = col();
const DY = col();
const SL = col();
const TLL = col();
const PH = col(); // where round the ring its first edge point is, and which way round the near side runs
const SG = col();

// ---------- Colours ----------
const hex = (c) => {
  const n = parseInt(c.slice(1, 7), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};
const TINTS = 8; // a far limb's deeper tone comes on in eighths
const palettes = new WeakMap();
function paletteOf(C) {
  let p = palettes.get(C);
  if (p) return p;
  const steps = (a, b) => Array.from({ length: TINTS + 1 }, (_, i) => {
    const p0 = hex(a);
    const p1 = hex(b);
    const k = i / TINTS;
    return `rgb(${Math.round(p0[0] + (p1[0] - p0[0]) * k)},${Math.round(p0[1] + (p1[1] - p0[1]) * k)},${Math.round(p0[2] + (p1[2] - p0[2]) * k)})`;
  });
  // (a colour given without its far-side tones: they are made from it, a step toward its shade)
  const deep = (a, b, k) => {
    const p0 = hex(a);
    const p1 = hex(b);
    return `#${[0, 1, 2].map((i) => Math.round(p0[i] + (p1[i] - p0[i]) * k).toString(16).padStart(2, '0')).join('')}`;
  };
  const far = C.far ?? deep(C.base, C.sh, 0.5);
  const farSh = C.farSh ?? deep(C.sh, '#3a2a3a', 0.16);
  p = { base: steps(C.base, far), sh: steps(C.sh, farSh), ink: C.ink, line: C.line, guide: C.guide };
  palettes.set(C, p);
  return p;
}

// ---------- Geometry ----------
// A tube's rings placed for this frame: its edges, its shade, how near it is.
function tubeGeom(part, pc, BF, cam, Lx, Ly, Lz, breath, trunk) {
  const n = part.n;
  const o = pc.off;
  const vc = part.vcol;
  const { bone, l, blend } = part;
  let zsum = 0;
  for (let k = 0; k < n; k++) {
    const i = o + k;
    let cx = 0;
    let cy = 0;
    let cz = 0;
    let Ux = 0;
    let Uy = 0;
    let Uz = 0;
    let Vx = 0;
    let Vy = 0;
    let Vz = 0;
    if (bone[k] >= 0) {
      const q = bone[k] * 12;
      const j = k * 3;
      const lx = l[j];
      const ly = l[j + 1];
      const lz = l[j + 2];
      cx = BF[q + 9] + BF[q] * lx + BF[q + 1] * ly + BF[q + 2] * lz;
      cy = BF[q + 10] + BF[q + 3] * lx + BF[q + 4] * ly + BF[q + 5] * lz;
      cz = BF[q + 11] + BF[q + 6] * lx + BF[q + 7] * ly + BF[q + 8] * lz;
      Ux = BF[q];
      Uy = BF[q + 3];
      Uz = BF[q + 6];
      Vx = BF[q + vc];
      Vy = BF[q + 3 + vc];
      Vz = BF[q + 6 + vc];
    } else {
      // (a trunk ring shared between the bones near it)
      const bl = blend[k];
      for (let t = 0; t < bl.length; t += 5) {
        const q = bl[t] * 12;
        const w = bl[t + 1];
        const lx = bl[t + 2];
        const ly = bl[t + 3];
        const lz = bl[t + 4];
        cx += w * (BF[q + 9] + BF[q] * lx + BF[q + 1] * ly + BF[q + 2] * lz);
        cy += w * (BF[q + 10] + BF[q + 3] * lx + BF[q + 4] * ly + BF[q + 5] * lz);
        cz += w * (BF[q + 11] + BF[q + 6] * lx + BF[q + 7] * ly + BF[q + 8] * lz);
        Ux += w * BF[q];
        Uy += w * BF[q + 3];
        Uz += w * BF[q + 6];
        Vx += w * BF[q + vc];
        Vy += w * BF[q + 3 + vc];
        Vz += w * BF[q + 6 + vc];
      }
      const lu = Math.hypot(Ux, Uy, Uz) || 1;
      const lv = Math.hypot(Vx, Vy, Vz) || 1;
      Ux /= lu;
      Uy /= lu;
      Uz /= lu;
      Vx /= lv;
      Vy /= lv;
      Vz /= lv;
    }
    let a = part.a[k];
    let b = part.b[k];
    if (breath) {
      const w = part.breath[k];
      if (w) {
        a *= 1 + w * breath * 0.45;
        b *= 1 + w * breath;
      }
    }
    X[i] = cx;
    Y[i] = -cy;
    ZC[i] = cz;
    const zh = cam.cp * cz - cam.sp * cy;
    ZH[i] = zh;
    zsum += zh;
    UX[i] = Ux * a;
    UY[i] = -Uy * a;
    VX[i] = Vx * b;
    VY[i] = -Vy * b;
    AL[i] = (Ux * Lx + Uy * Ly + Uz * Lz) / a;
    BL[i] = (Vx * Lx + Vy * Ly + Vz * Lz) / b;
    UZ[i] = Uz / a;
    VZ[i] = Vz / b;
    VZN[i] = Vz;
    RB[i] = Math.sqrt(a * b);
  }
  // Which way the tube runs past each ring on the picture (where it points at the viewer, the way it
  // ran at the nearest ring where that could be told).
  let fore = false;
  let seen = -1;
  for (let k = 0; k < n; k++) {
    const i = o + k;
    const p = o + (k > 0 ? k - 1 : 0);
    const q = o + (k < n - 1 ? k + 1 : k);
    const dx = X[q] - X[p];
    const dy = Y[q] - Y[p];
    const dz = ZC[q] - ZC[p];
    const l3 = Math.hypot(dx, dy, dz) || 1e-9;
    const l2 = Math.hypot(dx, dy);
    TZ[i] = dz / l3;
    SL[i] = (RB[q] - RB[p]) / l3;
    TLL[i] = (dx * Lx - dy * Ly + dz * Lz) / l3;
    if (l2 > 0.12 * l3 && l2 > 1e-7) {
      DX[i] = dx / l2;
      DY[i] = dy / l2;
      if (seen < 0) {
        for (let m = o; m < i; m++) {
          DX[m] = DX[i];
          DY[m] = DY[i];
        }
      }
      seen = i;
    } else if (seen >= 0) {
      DX[i] = DX[seen];
      DY[i] = DY[seen];
    }
    if (Math.abs(TZ[i]) > 0.3) fore = true;
  }
  if (seen < 0) {
    for (let i = o; i < o + n; i++) {
      DX[i] = 0;
      DY[i] = 1;
    }
  }
  let x0 = Infinity;
  let y0 = Infinity;
  let x1 = -Infinity;
  let y1 = -Infinity;
  let any0 = false;
  let any1 = false;
  const tone = part.tone;
  const kappa = part.kappa;
  for (let k = 0; k < n; k++) {
    const i = o + k;
    // Its two edge points: the furthest out to either side of the way the tube runs.
    const nx = -DY[i];
    const ny = DX[i];
    const du = UX[i] * nx + UY[i] * ny;
    const dv = VX[i] * nx + VY[i] * ny;
    const h = Math.hypot(du, dv);
    const cph = h > 1e-9 ? du / h : 1;
    const sph = h > 1e-9 ? dv / h : 0;
    const ex = UX[i] * cph + VX[i] * sph;
    const ey = UY[i] * cph + VY[i] * sph;
    EX[i] = ex;
    EY[i] = ey;
    PH[i] = Math.atan2(sph, cph);
    const xa = X[i] + ex;
    const xb = X[i] - ex;
    const ya = Y[i] + ey;
    const yb = Y[i] - ey;
    if (xa < x0) x0 = xa;
    if (xb < x0) x0 = xb;
    if (xa > x1) x1 = xa;
    if (xb > x1) x1 = xb;
    if (ya < y0) y0 = ya;
    if (yb < y0) y0 = yb;
    if (ya > y1) y1 = ya;
    if (yb > y1) y1 = yb;
    // Where the part points at the viewer, the ring's own oval shows.
    if (fore && Math.abs(TZ[i]) > 0.3 && RB[i] > 0.05) {
      const sxx = UX[i] * UX[i] + VX[i] * VX[i];
      const syy = UY[i] * UY[i] + VY[i] * VY[i];
      const sxy = UX[i] * UY[i] + VX[i] * VY[i];
      const m = (sxx + syy) / 2;
      const dd = Math.hypot((sxx - syy) / 2, sxy);
      const r1 = Math.sqrt(m + dd);
      OR1[i] = r1;
      OR2[i] = Math.sqrt(Math.max(1e-9, m - dd));
      ORT[i] = 0.5 * Math.atan2(2 * sxy, sxx - syy);
      if (X[i] - r1 < x0) x0 = X[i] - r1;
      if (X[i] + r1 > x1) x1 = X[i] + r1;
      if (Y[i] - r1 < y0) y0 = Y[i] - r1;
      if (Y[i] + r1 > y1) y1 = Y[i] + r1;
    } else OR1[i] = 0;
    // Its shade: the half of the ring we see runs from the first edge point (0) round the near side to
    // the other (PI); the light falls on a stretch of the ring, and what it misses on the half we see
    // is shade, coming in from one edge, the other, or both.
    const sg = -sph * UZ[i] + cph * VZ[i] >= 0 ? 1 : -1;
    SG[i] = sg;
    const A = AL[i];
    const B = BL[i];
    const RL = Math.hypot(A, B);
    const num = tone + kappa * SL[i] * TLL[i];
    const den = RB[i] * RL;
    const c0 = den > 1e-6 ? num / den : num > 0 ? 2 : -2;
    let t0 = 0;
    let t1 = PI;
    if (c0 >= 1) t0 = PI;
    else if (c0 > -1) {
      const be = Math.acos(c0);
      const cd = (A * cph + B * sph) / RL;
      const sd = (sg * (B * cph - A * sph)) / RL;
      let d = Math.atan2(sd, cd);
      if (d < 0) d += TAU;
      if (!(cd > c0)) {
        let ls = d - be;
        if (ls < 0) ls += TAU;
        t0 = ls < PI ? ls : PI;
      }
      if (!(-cd > c0) && t0 < PI) {
        let le = d + be;
        if (le >= TAU) le -= TAU;
        t1 = le < PI ? le : PI;
      }
    }
    // (a sliver of shade right at an edge is no shape at all: it comes in only once it has some width)
    t0 *= smooth((t0 - 0.24) / 0.36);
    t1 = PI - (PI - t1) * smooth((PI - t1 - 0.24) / 0.36);
    const dk = part.dark[k];
    if (dk > 0) t0 += (PI - t0) * dk;
    const f = part.fade[k];
    if (f < 1) {
      t0 *= f;
      t1 = PI - (PI - t1) * f;
    }
    if (t0 > 0.03) any0 = true;
    if (t1 < PI - 0.03) any1 = true;
    const c0t = Math.cos(t0);
    const s0t = Math.sin(t0);
    S0X[i] = X[i] + UX[i] * (cph * c0t - sg * sph * s0t) + VX[i] * (sph * c0t + sg * cph * s0t);
    S0Y[i] = Y[i] + UY[i] * (cph * c0t - sg * sph * s0t) + VY[i] * (sph * c0t + sg * cph * s0t);
    const c1t = Math.cos(t1);
    const s1t = Math.sin(t1);
    S1X[i] = X[i] + UX[i] * (cph * c1t - sg * sph * s1t) + VX[i] * (sph * c1t + sg * cph * s1t);
    S1Y[i] = Y[i] + UY[i] * (cph * c1t - sg * sph * s1t) + VY[i] * (sph * c1t + sg * cph * s1t);
  }
  pc.x0 = x0;
  pc.y0 = y0;
  pc.x1 = x1;
  pc.y1 = y1;
  pc.fore = fore;
  pc.any0 = any0;
  pc.any1 = any1;
  pc.rx = X[o + part.root];
  pc.ry = Y[o + part.root];
  // How near it is: a limb that grows out of the body by which side of the body its root is on (so a
  // swinging arm never changes places with the chest), the rest by where they are.
  if (part.rootOn >= 0) {
    const q = part.rootOn * 12;
    pc.depth = trunk + ZH[o + part.root] - (cam.cp * BF[q + 11] - cam.sp * BF[q + 10]) + part.bias;
    pc.rooted = true;
  } else {
    pc.depth = zsum / n + part.bias;
    pc.rooted = false;
  }
}

// An oval lump (an ear): its oval on the picture, and points round its edge.
function ballGeom(part, pc, BF, cam) {
  const q = part.bone * 12;
  let [lx, ly, lz] = part.c;
  if (part.j) {
    lx += part.j[0];
    ly += part.j[1];
    lz += part.j[2];
  }
  const cx = BF[q + 9] + BF[q] * lx + BF[q + 1] * ly + BF[q + 2] * lz;
  const cy = BF[q + 10] + BF[q + 3] * lx + BF[q + 4] * ly + BF[q + 5] * lz;
  const cz = BF[q + 11] + BF[q + 6] * lx + BF[q + 7] * ly + BF[q + 8] * lz;
  let sxx = 0;
  let syy = 0;
  let sxy = 0;
  for (let c = 0; c < 3; c++) {
    const ax = BF[q + c] * part.r[c];
    const ay = -BF[q + 3 + c] * part.r[c];
    sxx += ax * ax;
    syy += ay * ay;
    sxy += ax * ay;
  }
  const m = (sxx + syy) / 2;
  const dd = Math.hypot((sxx - syy) / 2, sxy);
  const r1 = Math.sqrt(m + dd);
  const r2 = Math.sqrt(Math.max(1e-9, m - dd));
  const rot = 0.5 * Math.atan2(2 * sxy, sxx - syy);
  pc.rx = cx;
  pc.ry = -cy;
  pc.r1 = r1;
  pc.r2 = r2;
  pc.rot = rot;
  pc.x0 = cx - r1;
  pc.x1 = cx + r1;
  pc.y0 = -cy - r1;
  pc.y1 = -cy + r1;
  pc.depth = cam.cp * cz - cam.sp * cy + part.bias;
  pc.rooted = false;
  pc.fore = false;
  const cr = Math.cos(rot);
  const sr = Math.sin(rot);
  for (let k = 0; k < part.n; k++) {
    const i = pc.off + k;
    const th = (k / part.n) * TAU;
    const px = r1 * Math.cos(th);
    const py = r2 * Math.sin(th);
    X[i] = cx + px * cr - py * sr;
    Y[i] = -cy + px * sr + py * cr;
    // (straight out from the oval's edge here)
    const gx = (Math.cos(th) / r1) * cr - (Math.sin(th) / r2) * sr;
    const gy = (Math.cos(th) / r1) * sr + (Math.sin(th) / r2) * cr;
    const gl = Math.hypot(gx, gy) || 1;
    EX[i] = gx / gl;
    EY[i] = gy / gl;
  }
}

// ---------- Shapes onto the canvas's path ----------
function quad(ctx, ax, ay, bx, by, cx, cy, dx, dy) {
  // (every piece wound the same way round, so pieces that overlap fill as one)
  const area = ax * by - bx * ay + bx * cy - cx * by + cx * dy - dx * cy + dx * ay - ax * dy;
  ctx.moveTo(ax, ay);
  if (area >= 0) {
    ctx.lineTo(bx, by);
    ctx.lineTo(cx, cy);
    ctx.lineTo(dx, dy);
  } else {
    ctx.lineTo(dx, dy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(bx, by);
  }
  ctx.closePath();
}
function ovals(ctx, pc, from = 0, to = pc.n - 1) {
  for (let i = pc.off + from; i <= pc.off + to; i++) {
    if (OR1[i] > 0) {
      ctx.moveTo(X[i] + OR1[i] * Math.cos(ORT[i]), Y[i] + OR1[i] * Math.sin(ORT[i]));
      ctx.ellipse(X[i], Y[i], OR1[i], OR2[i], ORT[i], 0, TAU);
      ctx.closePath();
    }
  }
}
function ballPath(ctx, pc) {
  ctx.moveTo(pc.rx + pc.r1 * Math.cos(pc.rot), pc.ry + pc.r1 * Math.sin(pc.rot));
  ctx.ellipse(pc.rx, pc.ry, pc.r1, pc.r2, pc.rot, 0, TAU);
  ctx.closePath();
}
// A part's edge as one loop (for inking).
function loop(ctx, pc) {
  if (pc.part.kind === 'ball') return ballPath(ctx, pc);
  const o = pc.off;
  const n = pc.n;
  ctx.moveTo(X[o] + EX[o], Y[o] + EY[o]);
  for (let i = o + 1; i < o + n; i++) ctx.lineTo(X[i] + EX[i], Y[i] + EY[i]);
  for (let i = o + n - 1; i >= o; i--) ctx.lineTo(X[i] - EX[i], Y[i] - EY[i]);
  ctx.closePath();
  if (pc.fore) ovals(ctx, pc);
}
// A part's whole shape (for painting): ring to ring, so a limb that crosses itself on the picture
// (pointing at the viewer) still fills right.
function shape(ctx, pc, from = 0, to = pc.n - 1) {
  if (pc.part.kind === 'ball') return ballPath(ctx, pc);
  const o = pc.off;
  for (let i = o + from; i < o + to; i++) {
    const j = i + 1;
    quad(ctx, X[i] + EX[i], Y[i] + EY[i], X[j] + EX[j], Y[j] + EY[j], X[j] - EX[j], Y[j] - EY[j], X[i] - EX[i], Y[i] - EY[i]);
  }
  if (pc.fore) ovals(ctx, pc, from, to);
}
function shade(ctx, pc, from = 0, to = pc.n - 1) {
  const o = pc.off;
  for (let i = o + from; i < o + to; i++) {
    const j = i + 1;
    if (pc.any0) {
      const ax = X[i] + EX[i];
      const ay = Y[i] + EY[i];
      const bx = X[j] + EX[j];
      const by = Y[j] + EY[j];
      if (Math.abs(S0X[i] - ax) + Math.abs(S0Y[i] - ay) + Math.abs(S0X[j] - bx) + Math.abs(S0Y[j] - by) > 0.02) quad(ctx, ax, ay, bx, by, S0X[j], S0Y[j], S0X[i], S0Y[i]);
    }
    if (pc.any1) {
      const ax = X[i] - EX[i];
      const ay = Y[i] - EY[i];
      const bx = X[j] - EX[j];
      const by = Y[j] - EY[j];
      if (Math.abs(S1X[i] - ax) + Math.abs(S1Y[i] - ay) + Math.abs(S1X[j] - bx) + Math.abs(S1Y[j] - by) > 0.02) quad(ctx, ax, ay, bx, by, S1X[j], S1Y[j], S1X[i], S1Y[i]);
    }
  }
}

// ---------- What lies on a part's surface ----------
// A point of a tube's surface on the picture: ring `i`, `deg` round it in the body's own measure (90 the
// front). What is round the far side is brought to the edge it went behind, so a mark goes round the
// part's side like cloth does instead of showing through it.
const SP = [0, 0];
function surface(i, deg) {
  let t = SG[i] * (deg * D2R - PH[i]);
  t -= TAU * Math.floor(t / TAU);
  if (t > PI) t = t > 1.5 * PI ? 0 : PI;
  const c = Math.cos(PH[i] + SG[i] * t);
  const sn = Math.sin(PH[i] + SG[i] * t);
  SP[0] = X[i] + UX[i] * c + VX[i] * sn;
  SP[1] = Y[i] + UY[i] * c + VY[i] * sn;
  return t > 0.02 && t < PI - 0.02;
}
// (the same between two rings: a place along the part by its own measure)
const SQ = [0, 0];
function surfaceAt(pc, at, deg) {
  const part = pc.part;
  const pos = part.pos;
  const n = part.n;
  const dir = pos[n - 1] >= pos[0] ? 1 : -1;
  let k = 0;
  while (k < n - 2 && (pos[k + 1] - at) * dir < 0) k++;
  const span = pos[k + 1] - pos[k];
  const f = Math.abs(span) > 1e-6 ? clamp((at - pos[k]) / span, 0, 1) : 0;
  const seenA = surface(pc.off + k, deg);
  const ax = SP[0];
  const ay = SP[1];
  const seenB = surface(pc.off + k + 1, deg);
  SQ[0] = ax + (SP[0] - ax) * f;
  SQ[1] = ay + (SP[1] - ay) * f;
  return seenA || seenB;
}
// The near half of a ring, edge to edge (a hem, the top of a boot).
function hem(ctx, i) {
  for (let k = 0; k <= 10; k++) {
    const t = (PI * k) / 10;
    const c = Math.cos(PH[i] + SG[i] * t);
    const sn = Math.sin(PH[i] + SG[i] * t);
    const x = X[i] + UX[i] * c + VX[i] * sn;
    const y = Y[i] + UY[i] * c + VY[i] * sn;
    if (k) ctx.lineTo(x, y);
    else ctx.moveTo(x, y);
  }
}
function marks(ctx, pc, C) {
  for (const m of pc.part.marks) {
    const pts = m.pts;
    let seen = false;
    ctx.beginPath();
    if (m.dot) {
      seen = surfaceAt(pc, pts[0], pts[1]);
      if (!seen) continue;
      ctx.arc(SQ[0], SQ[1], m.dot, 0, TAU);
    } else {
      // (each side cut into short steps, so it bends round the part with it)
      const n = pts.length / 2;
      for (let k = 0; k < (m.open ? n - 1 : n); k++) {
        const a0 = pts[k * 2];
        const d0 = pts[k * 2 + 1];
        const a1 = pts[((k + 1) % n) * 2];
        const d1 = pts[((k + 1) % n) * 2 + 1];
        for (let j = 0; j < (m.open && k === n - 2 ? 5 : 4); j++) {
          const f = j / 4;
          if (surfaceAt(pc, a0 + (a1 - a0) * f, d0 + (d1 - d0) * f)) seen = true;
          if (k || j) ctx.lineTo(SQ[0], SQ[1]);
          else ctx.moveTo(SQ[0], SQ[1]);
        }
      }
      if (!m.open) ctx.closePath();
    }
    if (!seen) continue;
    if (m.fill) {
      ctx.fillStyle = m.fill;
      ctx.fill();
    }
    if (m.line) {
      ctx.strokeStyle = m.line === true ? C.line : m.line;
      ctx.lineWidth = m.w ?? LINE;
      ctx.stroke();
    }
  }
}

// ---------- The fine inside lines ----------
// Is this point of the picture inside that part's shape?
function inside(pc, x, y) {
  if (x < pc.x0 || x > pc.x1 || y < pc.y0 || y > pc.y1) return false;
  const o = pc.off;
  const n = pc.n;
  if (pc.part.kind === 'ball') {
    const c = Math.cos(pc.rot);
    const s = Math.sin(pc.rot);
    const dx = x - pc.rx;
    const dy = y - pc.ry;
    const px = (dx * c + dy * s) / pc.r1;
    const py = (-dx * s + dy * c) / pc.r2;
    return px * px + py * py < 1;
  }
  let hit = false;
  let px = X[o] - EX[o];
  let py = Y[o] - EY[o];
  for (let i = o; i < o + n; i++) {
    const vx = X[i] + EX[i];
    const vy = Y[i] + EY[i];
    if (vy > y !== py > y && x < ((px - vx) * (y - vy)) / (py - vy) + vx) hit = !hit;
    px = vx;
    py = vy;
  }
  for (let i = o + n - 1; i >= o; i--) {
    const vx = X[i] - EX[i];
    const vy = Y[i] - EY[i];
    if (vy > y !== py > y && x < ((px - vx) * (y - vy)) / (py - vy) + vx) hit = !hit;
    px = vx;
    py = vy;
  }
  return hit;
}

const gap = (P, B) => smooth((Math.abs(P.depth - B.depth) - 0.3) / 1.2);
let MODE = 0;
// How strongly part P's edge is lined where it lies over part B (0: not at all); MODE: how it fades along P.
function lineRule(P, B, bends, fine) {
  const p = P.part;
  const b = B.part;
  MODE = 4;
  if (b.kind === 'ball') return 0;
  if (p.soft) return !p.pad && (b.name === 'torso' || b.pad) ? 0.7 : 0;
  if (p.kind === 'ball') return b.name === 'head' ? 1 : 0;
  if (p.chain === b.chain) {
    if (p.chain === 'trunk' || p.chain === 'head') return 0;
    if (p.tiny || b.tiny) {
      // (fingers: lined only for a close look, and only one finger against the next; a finger runs
      // into its palm with no line)
      if (!fine || !p.tiny) return 0;
      if (b.tiny) return b.finger === p.finger ? 0 : 0.7;
      return b.seg === 2 ? 0 : gap(P, B);
    }
    if (Math.abs(p.seg - b.seg) === 1) {
      // (next to each other on one limb: only once the joint between them is well bent)
      MODE = p.seg > b.seg ? 2 : 3;
      return bends[p.chain]?.[Math.min(p.seg, b.seg)] ?? 0;
    }
    return gap(P, B);
  }
  if (b.tiny) return 0;
  if (p.tiny) return fine ? gap(P, B) : 0;
  if (p.name === 'head') {
    MODE = 0;
    return b.chain === 'trunk' ? 1 : gap(P, B);
  }
  if (p.melt) MODE = 1;
  return gap(P, B);
}
// The fine line along P's edge, over every part behind it: sets WL/WR, says whether there is any.
function lineWeights(P, order, at, bends, fine) {
  const o = P.off;
  const n = P.n;
  const ball = P.part.kind === 'ball';
  for (let i = o; i < o + n; i++) {
    WL[i] = 0;
    WR[i] = 0;
  }
  let any = false;
  for (let b = 0; b < at; b++) {
    const B = order[b];
    if (P.x0 > B.x1 + 0.5 || B.x0 > P.x1 + 0.5 || P.y0 > B.y1 + 0.5 || B.y0 > P.y1 + 0.5) continue;
    const k = lineRule(P, B, bends, fine);
    if (k < 0.03) continue;
    const w = ball ? null : P.part.w[MODE];
    // (over a limb where it grows out of the body, the line comes in gradually past its root)
    const soft = B.part.melt && B.part.chain !== P.part.chain;
    for (let i = o; i < o + n; i++) {
      const wk = ball ? k : k * w[i - o];
      if (wk < 0.03) continue;
      if (ball) {
        if (wk > WL[i] && inside(B, X[i] + EX[i] * 0.25, Y[i] + EY[i] * 0.25)) {
          WL[i] = wk;
          any = true;
        }
        continue;
      }
      const el = Math.hypot(EX[i], EY[i]) || 1;
      const ox = (EX[i] / el) * 0.25;
      const oy = (EY[i] / el) * 0.25;
      for (let side = 0; side < 2; side++) {
        const W = side ? WR : WL;
        if (wk <= W[i]) continue;
        const x = side ? X[i] - EX[i] - ox : X[i] + EX[i] + ox;
        const y = side ? Y[i] - EY[i] - oy : Y[i] + EY[i] + oy;
        if (!inside(B, x, y)) continue;
        const v = soft ? wk * smooth((Math.hypot(x - B.rx, y - B.ry) - 1.1) / 2.3) : wk;
        if (v > W[i]) {
          W[i] = v;
          any = true;
        }
      }
    }
  }
  return any;
}
function lines(ctx, P, W) {
  const o = P.off;
  const n = P.n;
  if (P.part.kind === 'ball') {
    for (let k = 0; k < n; k++) {
      const i = o + k;
      const j = o + ((k + 1) % n);
      // (a soft shape is lined only along its underside: its top runs into the chest with no edge)
      const soft = P.part.soft;
      const wa = WL[i] * W * (soft ? smooth((EY[i] - 0.05) / 0.7) : 1);
      const wb = WL[j] * W * (soft ? smooth((EY[j] - 0.05) / 0.7) : 1);
      if (wa < 0.004 && wb < 0.004) continue;
      quad(ctx, X[i] + EX[i] * wa, Y[i] + EY[i] * wa, X[j] + EX[j] * wb, Y[j] + EY[j] * wb, X[j] - EX[j] * 0.3, Y[j] - EY[j] * 0.3, X[i] - EX[i] * 0.3, Y[i] - EY[i] * 0.3);
    }
    return;
  }
  for (let i = o; i < o + n - 1; i++) {
    const j = i + 1;
    const la = Math.hypot(EX[i], EY[i]) || 1;
    const lb = Math.hypot(EX[j], EY[j]) || 1;
    const nax = EX[i] / la;
    const nay = EY[i] / la;
    const nbx = EX[j] / lb;
    const nby = EY[j] / lb;
    let wa = WL[i] * W;
    let wb = WL[j] * W;
    if (wa > 0.004 || wb > 0.004) quad(ctx, X[i] + EX[i] + nax * wa, Y[i] + EY[i] + nay * wa, X[j] + EX[j] + nbx * wb, Y[j] + EY[j] + nby * wb, X[j] + EX[j] - nbx * 0.3, Y[j] + EY[j] - nby * 0.3, X[i] + EX[i] - nax * 0.3, Y[i] + EY[i] - nay * 0.3);
    wa = WR[i] * W;
    wb = WR[j] * W;
    if (wa > 0.004 || wb > 0.004) quad(ctx, X[i] - EX[i] - nax * wa, Y[i] - EY[i] - nay * wa, X[j] - EX[j] - nbx * wb, Y[j] - EY[j] - nby * wb, X[j] - EX[j] + nbx * 0.3, Y[j] - EY[j] + nby * 0.3, X[i] - EX[i] + nax * 0.3, Y[i] - EY[i] + nay * 0.3);
  }
}

// ---------- The whole figure ----------
const BENDS = { armL: [0, 0], armR: [0, 0], legL: [0, 0], legR: [0, 0] };
const bendOf = (A, B) => {
  // (the angle between two bones' lengths, degrees)
  const d = A.R[1] * B.R[1] + A.R[4] * B.R[4] + A.R[7] * B.R[7];
  return Math.acos(clamp(d, -1, 1)) / D2R;
};

export function drawFigure(ctx, body, F, cam, opt = {}) {
  const C = paletteOf(opt.colours ?? body.build.colours);
  const breath = opt.breath ?? 0;
  const { parts, pieces, bones, bf: BF } = body;
  // The light: upper front, on the side the figure faces.
  const side = clamp(Math.sin(cam.yaw * D2R) * 1.8, -1, 1);
  const ll = Math.hypot(0.5 * side, 0.66, 0.56);
  const Lx = (0.5 * side) / ll;
  const Ly = 0.66 / ll;
  const Lz = 0.56 / ll;
  // Every bone as the viewer sees it.
  const M = cam.R;
  for (let b = 0; b < bones.length; b++) {
    const f = F[bones[b]];
    const R = f.R;
    const p = f.p;
    const q = b * 12;
    for (let r = 0; r < 3; r++) {
      const m0 = M[r * 3];
      const m1 = M[r * 3 + 1];
      const m2 = M[r * 3 + 2];
      BF[q + r * 3] = m0 * R[0] + m1 * R[3] + m2 * R[6];
      BF[q + r * 3 + 1] = m0 * R[1] + m1 * R[4] + m2 * R[7];
      BF[q + r * 3 + 2] = m0 * R[2] + m1 * R[5] + m2 * R[8];
      BF[q + 9 + r] = m0 * p[0] + m1 * p[1] + m2 * p[2];
    }
  }
  let off = 0;
  for (let i = 0; i < parts.length; i++) {
    const pc = pieces[i];
    pc.off = off;
    if (parts[i].kind === 'tube') tubeGeom(parts[i], pc, BF, cam, Lx, Ly, Lz, breath, pieces[0].depth);
    else ballGeom(parts[i], pc, BF, cam);
    off += parts[i].n;
  }

  // The ink: every part's edge, a line's width to each side. The paint that follows covers all of it
  // that falls on the body, so what is left is one outline round the whole figure.
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = C.ink;
  ctx.lineWidth = (opt.ink ?? INK) * 2;
  ctx.beginPath();
  for (let i = 0; i < pieces.length; i++) loop(ctx, pieces[i]);
  ctx.stroke();

  // The paint, the furthest part first.
  const order = body.order ?? (body.order = pieces.slice());
  for (let i = 0; i < pieces.length; i++) order[i] = pieces[i];
  // (an insertion sort: the parts are nearly in order already, and it never makes anything new)
  for (let i = 1; i < order.length; i++) {
    const p = order[i];
    let j = i - 1;
    while (j >= 0 && order[j].depth > p.depth) {
      order[j + 1] = order[j];
      j--;
    }
    order[j + 1] = p;
  }
  const trunk = pieces[0];
  const ref = trunk.depth;
  for (const S of ['L', 'R']) {
    BENDS[`arm${S}`][0] = smooth((bendOf(F[`arm${S}`], F[`fore${S}`]) - 50) / 45);
    BENDS[`arm${S}`][1] = smooth((bendOf(F[`fore${S}`], F[`hand${S}`]) - 50) / 40);
    BENDS[`leg${S}`][0] = smooth((bendOf(F[`thigh${S}`], F[`shin${S}`]) - 60) / 45);
  }
  const W = opt.line ?? LINE;
  const fine = body.fine;
  for (let i = 0; i < order.length; i++) {
    const P = order[i];
    const part = P.part;
    if (lineWeights(P, order, i, BENDS, fine)) {
      ctx.fillStyle = C.line;
      ctx.beginPath();
      lines(ctx, P, W);
      ctx.fill();
    }
    // (an arm or a leg on the far side of the body: a tone deeper, in eighths)
    const limb = part.chain !== 'trunk' && part.chain !== 'head';
    const tint = limb ? Math.round(smooth((ref - P.depth - 0.6) / 2.4) * TINTS) : 0;
    const shaded = part.kind === 'tube' && (P.any0 || P.any1) && !(part.tiny && !fine);
    if (part.bands) {
      // (dressed in bands of colour along it: each painted in turn, a fine line where one ends in a hem)
      let from = 0;
      for (const b of part.bands) {
        const CB = paletteOf(b.paint);
        ctx.fillStyle = CB.base[tint];
        ctx.beginPath();
        shape(ctx, P, from, b.at);
        ctx.fill();
        if (shaded) {
          ctx.fillStyle = CB.sh[tint];
          ctx.beginPath();
          shade(ctx, P, from, b.at);
          ctx.fill();
        }
        from = b.at;
      }
      ctx.strokeStyle = C.line;
      ctx.lineWidth = W * 0.9;
      ctx.beginPath();
      for (const b of part.bands) if (b.hem) hem(ctx, P.off + b.at);
      ctx.stroke();
    } else {
      const CP = part.paint ? paletteOf(part.paint) : C;
      ctx.fillStyle = CP.base[tint];
      ctx.beginPath();
      shape(ctx, P);
      ctx.fill();
      if (shaded) {
        ctx.fillStyle = CP.sh[tint];
        ctx.beginPath();
        shade(ctx, P);
        ctx.fill();
      }
    }
    if (part.marks) marks(ctx, P, C);
    if (part.guides && opt.guides !== false) guides(ctx, P, C);
  }
  ctx.restore();
}

// Construction lines on a part, as a mannequin has: down the middle of the front (and the back), and
// across the head where the eyes sit. They lie on the surface, so they turn with it.
function guides(ctx, P, C) {
  const g = P.part.guides;
  const o = P.off;
  const n = P.n;
  const u = P.part.u;
  ctx.strokeStyle = C.guide;
  ctx.lineWidth = 0.28;
  ctx.beginPath();
  for (const [range, sgn] of [[g.front, 1], [g.back, -1]]) {
    if (!range) continue;
    let open = false;
    for (let k = 0; k < n; k++) {
      const i = o + k;
      if (u[k] < range[0] || u[k] > range[1] || VZN[i] * sgn < 0.16) {
        open = false;
        continue;
      }
      const x = X[i] + VX[i] * sgn;
      const y = Y[i] + VY[i] * sgn;
      if (open) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      open = true;
    }
  }
  if (g.eye != null) {
    // (the ring nearest the eyes' height, the half of it that faces us)
    let best = 0;
    for (let k = 1; k < n; k++) if (Math.abs(P.part.y0[k] - g.eye) < Math.abs(P.part.y0[best] - g.eye)) best = k;
    const i = o + best;
    let open = false;
    for (let s = 0; s <= 24; s++) {
      const phi = (s / 24) * TAU;
      const c = Math.cos(phi);
      const sn = Math.sin(phi);
      if (c * UZ[i] + sn * VZ[i] < 0.004) {
        open = false;
        continue;
      }
      const x = X[i] + UX[i] * c + VX[i] * sn;
      const y = Y[i] + UY[i] * c + VY[i] * sn;
      if (open) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
      open = true;
    }
  }
  ctx.stroke();
}

// The skeleton itself, drawn over the figure (for checking a pose): a line for each bone, a dot at each joint.
export function drawBones(ctx, B, F, cam) {
  const M = cam.R;
  const P = (v) => [M[0] * v[0] + M[1] * v[1] + M[2] * v[2], -(M[3] * v[0] + M[4] * v[1] + M[5] * v[2])];
  const tip = (name, x, y, z) => {
    const f = F[name];
    return P([f.p[0] + f.R[0] * x + f.R[1] * y + f.R[2] * z, f.p[1] + f.R[3] * x + f.R[4] * y + f.R[5] * z, f.p[2] + f.R[6] * x + f.R[7] * y + f.R[8] * z]);
  };
  const segs = [['pelvis', 'spine'], ['spine', 'chest'], ['chest', 'neck'], ['neck', 'head']].map(([a, b]) => [P(F[a].p), P(F[b].p)]);
  segs.push([P(F.head.p), tip('head', 0, 15, 0)]);
  for (const S of ['L', 'R']) {
    segs.push([P(F.chest.p), P(F[`clav${S}`].p)], [P(F[`clav${S}`].p), P(F[`arm${S}`].p)], [P(F[`arm${S}`].p), P(F[`fore${S}`].p)], [P(F[`fore${S}`].p), P(F[`hand${S}`].p)], [P(F[`hand${S}`].p), tip(`hand${S}`, 0, -2.5, 0)]);
    segs.push([P(F.pelvis.p), P(F[`thigh${S}`].p)], [P(F[`thigh${S}`].p), P(F[`shin${S}`].p)], [P(F[`shin${S}`].p), P(F[`foot${S}`].p)], [P(F[`foot${S}`].p), P(F[`toe${S}`].p)], [P(F[`toe${S}`].p), tip(`toe${S}`, 0, 0, 1.6)]);
  }
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(40,110,220,0.85)';
  ctx.lineWidth = 0.35;
  ctx.beginPath();
  for (const [a, b] of segs) {
    ctx.moveTo(a[0], a[1]);
    ctx.lineTo(b[0], b[1]);
  }
  ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.strokeStyle = 'rgba(30,80,200,1)';
  ctx.lineWidth = 0.22;
  for (const [a, b] of segs) {
    for (const p of [a, b]) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], 0.42, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}
