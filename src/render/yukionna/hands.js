// The new Yuki-onna's hands (2026-12-10): bare, snow white, young and soft (rounder and a little shorter in the
// finger than Lady Fubuki's long slim ones), every finger in three joints (knuckle, middle, tip), each joint on its own
// spring, the knuckle firmest and the tip loosest, so a finger curls in a wave from its knuckle and its tip settles last
// (the way Lady Chanterelle's and Lady Fubuki's are built; her own shapes and proportions here). Her holiday manicure:
// round nails painted coral like her kimono's lining, a little white shine on each. Named hand shapes only, never a
// mitten.
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const rgbaOf = (hex, al) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
};
const flashed = (a, c) => {
  const f = clamp((a.flash ?? 0) * 6, 0, 0.85);
  if (f <= 0.01 || c[0] !== '#') return c;
  const n = parseInt(c.slice(1), 16);
  const m = (v) => Math.round(v + (255 - v) * f);
  return `rgb(${m((n >> 16) & 255)},${m((n >> 8) & 255)},${m(n & 255)})`;
};
function glow(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const line = (ctx, pts, col, w) => {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
};
// (a joint on a damped spring)
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}

// Her hand shapes: the thumb then index to little finger, each one curl or [knuckle, middle, tip]; s spreads them.
export const HAND_SHAPES = {
  // (soft and loose, the little finger curled a touch more: a sleepy hand)
  relaxed: { c: [[0.18, 0.15, 0.1], [0.1, 0.16, 0.12], [0.14, 0.2, 0.14], [0.2, 0.24, 0.16], [0.26, 0.28, 0.18]], s: 0 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  // (round her fan's sticks, the fingers wrapped and the thumb over the front)
  grip: { c: [[0.55, 0.5, 0.4], [0.72, 0.8, 0.7], [0.78, 0.84, 0.74], [0.82, 0.88, 0.76], [0.86, 0.9, 0.78]], s: -0.3 },
  // (laid flat on her obi, the fingers together and a little bent at their tips)
  flat: { c: [[0.1, 0.05, 0], [0.04, 0.06, 0.1], [0.04, 0.06, 0.1], [0.06, 0.08, 0.1], [0.08, 0.1, 0.12]], s: -0.2 },
  // (over her mouth for a yawn: cupped, fingers together)
  cup: { c: [[0.3, 0.2, 0.1], [0.2, 0.3, 0.25], [0.22, 0.32, 0.26], [0.24, 0.34, 0.28], [0.28, 0.36, 0.3]], s: -0.35 },
  // (a lazy little wave: spread, the fingers swaying)
  wave: { c: [[0.05, 0.05, 0], [0, 0.04, 0.06], [0.02, 0.05, 0.06], [0.04, 0.07, 0.08], [0.08, 0.1, 0.1]], s: 0.8 },
  // (flung open in a fan sweep or a fright)
  splay: { c: [[0, 0, 0], [0, 0, 0.05], [0, 0, 0.04], [0, 0.02, 0.05], [0.04, 0.05, 0.08]], s: 1.4 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
};
const JOINT_SHARE = [1, 1, 0.85];
export const jointsOf = (v) => (Array.isArray(v) ? v : JOINT_SHARE.map((k) => v * k));
export const asShape = (v) => (typeof v === 'string' ? HAND_SHAPES[v] ?? HAND_SHAPES.relaxed : v ?? HAND_SHAPES.relaxed);
// Two hand shapes mixed, joint by joint: w 0 is A, 1 is B.
export function blendShape(A, B, w) {
  const a = asShape(A);
  const b = asShape(B);
  return {
    c: a.c.map((v, i) => {
      const jb = jointsOf(b.c[i]);
      return jointsOf(v).map((x, q) => mix(x, jb[q], w));
    }),
    s: mix(a.s, b.s, w),
    k: mix(a.k ?? 1, b.k ?? 1, w),
  };
}
// fingers (index toward the thumb at +x): young and soft, a little short and round-tipped
const DIGITS = [
  { x: 0.42, len: 0.98, w: 0.38, ang: 0.07 },
  { x: 0.14, len: 1.08, w: 0.39, ang: 0.02 },
  { x: -0.15, len: 1.0, w: 0.37, ang: -0.04 },
  { x: -0.42, len: 0.8, w: 0.33, ang: -0.12 },
];
const NAIL = { base: '#ff7f6e', lt: '#ffb4a2', out: '#c2544c' };

// One finger from its knuckle along its three joints, seen from the back of the hand: each bone shortens as it turns
// away, the finger leaning a little sideways as it curls, round at its tip. -> its tip, its direction
function digit(ctx, kx, ky0, ang, len, w0, w1, curl) {
  const J = jointsOf(curl);
  const x0 = kx - Math.sin(ang) * w0 * 0.45;
  const y0 = ky0 - Math.cos(ang) * w0 * 0.45;
  const th1 = J[0] * 1.35;
  const th2 = th1 + J[1] * 1.6;
  const th3 = th2 + J[2] * 1.1;
  const L3 = [len * 0.45, len * 0.31, len * 0.24];
  const seg = [L3[0] * Math.cos(th1), L3[1] * Math.cos(th2), L3[2] * Math.cos(th3)];
  const root = w0 * 0.45;
  const cu = clamp((J[0] + J[1] + J[2] * 0.85) / 2.85, 0, 1);
  const wt = mix(w1, w0 * 0.98, clamp(cu * 1.3, 0, 1));
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const nx = dy;
  const ny = -dx;
  const cen = [[0, 0]];
  let along = root;
  let across = 0;
  for (let q = 0; q < 3; q++) {
    // (a soft max: a curling finger eases onto its shortest reach, never stopping on it with a kink)
    const ax = along + seg[q];
    const bx = root + w0 * (0.3 + 0.25 * q);
    along = (ax + bx + Math.sqrt((ax - bx) ** 2 + (w0 * 0.2) ** 2)) / 2;
    across += L3[q] * -Math.sin([th1, th2, th3][q]) * 0.18;
    cen.push([along, across]);
  }
  const P = (u, v) => [x0 + dx * u + nx * v, y0 + dy * u + ny * v];
  const N = 12;
  const at = (f) => {
    const t = f * 3;
    const q = Math.min(2, Math.floor(t));
    const r = t - q;
    return [mix(cen[q][0], cen[q + 1][0], r), mix(cen[q][1], cen[q + 1][1], r)];
  };
  const pts = [];
  // (a soft finger: a touch fuller at its middle joint)
  const edge = (f, sd) => {
    const [u, v] = at(f);
    const w = (mix(w0, wt, f) / 2) * (1 + Math.sin(f * Math.PI) * 0.05);
    return P(u, v + w * sd);
  };
  for (let i = 0; i <= N; i++) pts.push(edge(i / N, 1));
  const [tu, tv] = at(1);
  const tip = P(tu, tv);
  const ta = Math.atan2(ny, nx);
  for (let i = 1; i < 12; i++) {
    const t = ta + (Math.PI * i) / 12;
    pts.push([tip[0] + (Math.cos(t) * wt) / 2, tip[1] + (Math.sin(t) * wt) / 2]);
  }
  for (let i = N; i >= 0; i--) pts.push(edge(i / N, -1));
  const ba = ta + Math.PI;
  for (let i = 1; i < 12; i++) {
    const t = ba + (Math.PI * i) / 12;
    pts.push([x0 + (Math.cos(t) * w0) / 2, y0 + (Math.sin(t) * w0) / 2]);
  }
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  return { tip, dx, dy, mid: P(...cen[1]), wt };
}

export function makeHands({ ink, lw, skin }) {
  const paint = (ctx, a, mode, col) => {
    if (mode === 'line') {
      ctx.lineWidth = lw;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = ink;
      ctx.stroke();
    } else {
      ctx.fillStyle = flashed(a, col);
      ctx.fill();
    }
  };
  // Each frame: every joint of every finger springs toward the shape asked for (`want` { F, N } names or shapes).
  function handRig(m, a, dt, want = null) {
    const st = (a.mo ? (a.mo.ykHandSt ??= {}) : (a.ykHandSt ??= {}));
    const test = m.handTest;
    const tg = test ? (typeof test === 'string' ? { F: test, N: test } : test) : m.hp <= 0 ? { F: 'limp', N: 'limp' } : (want ?? { F: 'relaxed', N: 'relaxed' });
    const out = {};
    for (const side of ['F', 'N']) {
      const sh = asShape(tg[side]);
      const c = [];
      const j = [];
      for (let i = 0; i < 5; i++) {
        const goal = jointsOf(sh.c[i]);
        const base = (i === 0 ? 58 : 60 + i * 12) * (sh.k ?? 1);
        const js = goal.map((g, q) => {
          const k = base * [1.1, 0.85, 0.65][q];
          // (well damped: they curl in a short cascade and settle without wobbling)
          return clamp(spring(st, `${side}${i}_${q}`, g, k, 2 * Math.sqrt(k) * [0.92, 0.88, 0.84][q], dt), -0.02, 1.02);
        });
        j.push(js);
        c.push((js[0] + js[1] + js[2] * 0.85) / 2.85);
      }
      out[side] = { c, j, s: spring(st, `s${side}`, sh.s, 110, 2 * Math.sqrt(110) * 0.95, dt) };
    }
    a.ykHands = out;
  }

  function hand(ctx, a, mode, side) {
    const hs = a.blShapes?.[`hand${side}`];
    if (!hs) return;
    const R0 = HAND_SHAPES.relaxed;
    const hd = a.ykHands?.[side] ?? { c: R0.c.map((v) => jointsOf(v)[0]), j: R0.c.map(jointsOf), s: R0.s };
    const [cx, cy] = hs.c;
    const r = hs.r * 1.08;
    const ky = cy + r * 0.04;
    ctx.save();
    ctx.transform(...hs.M);
    const sp = hd.s;
    const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
    // the back of the hand: soft and a little round, from the wrist to the knuckles
    const palm = () => {
      const kb = r * (0.1 + fist * 0.08);
      ctx.moveTo(cx - r * 0.44, cy - r * 0.95);
      ctx.bezierCurveTo(cx - r * 0.74, cy - r * 0.6, cx - r * 0.78, cy - r * 0.12, cx - r * 0.6, ky - r * 0.02);
      ctx.quadraticCurveTo(cx, ky + kb, cx + r * 0.6, ky - r * 0.02);
      ctx.bezierCurveTo(cx + r * 0.78, cy - r * 0.12, cx + r * 0.66, cy - r * 0.62, cx + r * 0.44, cy - r * 0.95);
      ctx.closePath();
    };
    const fingerAt = (i) => {
      const f = DIGITS[i];
      return { x: cx + f.x * r * (1 + sp * 0.12), y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r, w: f.w * r, curl: hd.c[i + 1], joints: hd.j?.[i + 1] ?? hd.c[i + 1] };
    };
    const finger = (i) => {
      const f = fingerAt(i);
      return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.9, f.joints);
    };
    const tc = hd.c[0];
    const tj = jointsOf(hd.j?.[0] ?? tc);
    const thumb = () => digit(ctx, cx + r * 0.46, cy - r * 0.42, mix(0.75 + sp * 0.25, -0.55, clamp(tj[0], 0, 1)), r * 0.62 * (1 - tc * 0.12), r * 0.44, r * 0.38, [tj[0] * 0.3, tj[1] * 0.4, tj[2] * 0.4]);
    const order = [3, 2, 1, 0];
    const pieces = [...order.map((i) => () => finger(i)), thumb, palm];
    const far = side === 'F';
    const col = far ? skin.sh : skin.base;
    if (mode === 'line') {
      ctx.beginPath();
      for (const p of pieces) p();
      paint(ctx, a, mode, col);
      ctx.restore();
      return;
    }
    for (let n = 0; n < pieces.length; n++) {
      ctx.beginPath();
      const info = pieces[n]();
      paint(ctx, a, mode, col);
      ctx.save();
      ctx.beginPath();
      pieces[n]();
      ctx.clip();
      if (n === 5) {
        // (lit at the upper right, a cool lilac shade toward the little finger's side, a faint warm flush at the knuckles)
        glow(ctx, cx + r * 0.2, cy - r * 0.3, r * 0.7, '#ffffff', 0.7);
        glow(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, skin.deep, 0.35);
        glow(ctx, cx, ky - r * 0.05, r * 0.5, '#ffb3c4', 0.22);
        ctx.restore();
        continue;
      }
      const f = n < 4 ? fingerAt(order[n]) : null;
      const b0 = f ? [f.x, f.y] : [cx + r * 0.46, cy - r * 0.42];
      const w = f ? f.w : r * 0.44;
      const cu = f ? f.curl : tc;
      const nx = info.dy;
      const ny = -info.dx;
      // a soft shade down its far side, a light down its near, a faint knuckle crease
      line(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], rgbaOf(skin.deep, 0.42), r * 0.07);
      line(ctx, [[b0[0] + nx * w * 0.14, b0[1] + ny * w * 0.14], [mix(b0[0], info.tip[0], 0.7) + nx * w * 0.14, mix(b0[1], info.tip[1], 0.7) + ny * w * 0.14]], 'rgba(255,255,255,0.75)', r * 0.05);
      // (the crease and the nail fade as the finger folds, never popping off; drawn every frame, faded to nothing when
      // not wanted, so the hand keeps the same strokes frame to frame)
      const crease = clamp((0.34 - cu) / 0.08, 0, 1);
      line(ctx, [[info.mid[0] - nx * w * 0.28, info.mid[1] - ny * w * 0.28], [info.mid[0] + nx * w * 0.28, info.mid[1] + ny * w * 0.28]], rgbaOf(skin.sh, 0.6 * crease), r * 0.03);
      // a faint warm flush at the fingertip
      glow(ctx, info.tip[0], info.tip[1], w * 0.8, '#ffc0cc', 0.3);
      ctx.restore();
      // the nail, on the fingers not folded into the palm: round, coral, a little white shine
      const nailA = clamp((0.6 - cu) / 0.1, 0, 1);
      {
        ctx.save();
        ctx.globalAlpha *= nailA;
        const d = n < 4 ? 1 : 0.9;
        const nxp = info.tip[0] - info.dx * w * 0.24;
        const nyp = info.tip[1] - info.dy * w * 0.24;
        const rot = Math.atan2(-info.dx, info.dy);
        ctx.beginPath();
        ctx.ellipse(nxp, nyp, w * 0.25 * d, w * 0.3 * d, rot, 0, TAU);
        const g = ctx.createLinearGradient(nxp - info.dx * w * 0.3, nyp - info.dy * w * 0.3, nxp + info.dx * w * 0.3, nyp + info.dy * w * 0.3);
        g.addColorStop(0, flashed(a, NAIL.base));
        g.addColorStop(1, flashed(a, NAIL.lt));
        ctx.fillStyle = g;
        ctx.fill();
        ctx.strokeStyle = rgbaOf(NAIL.out, 0.6);
        ctx.lineWidth = w * 0.06;
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(nxp + nx * w * 0.08 - info.dx * w * 0.05, nyp + ny * w * 0.08 - info.dy * w * 0.05, w * 0.05, w * 0.1, rot, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }
  return { handRig, hand };
}
