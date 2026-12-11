// The bases' hands (2026-12-12, the player: "Need fingers for humanoid characters like fubuki"): the people-shaped
// bases' mitten swapped for a real hand, built the way Lady Fubuki's are (render/fubuki/hands.js): four fingers and a
// thumb, each finger in three joints (knuckle, middle, tip), each joint on its own spring, the knuckle firmest and the
// tip loosest, so a finger curls in a short wave and its tip settles last. Plain mannequin skin: no nails, no glow, no
// markings (a base is never a finished character); a monster built on a copy dresses them (gloves, nails, rings).
// Named hand shapes only, never a mitten; the rig asks for one each frame (`a.blHandWant` { F, N }, or `m.handTest`
// for a sheet) and the fingers spring toward it.
//
// makeFingers({ C, colour, edge, build }) -> { step(a, want), draw(ctx, a, mode, k, frame) }
//   C       the base's colours { lt, base, sh, deep }
//   colour  (a, c) -> c lit by a hit's flash; edge(ctx) strokes the outline in the base's ink
//   build   { len, w }: the fingers' length and fullness against the hand's size (a kid's short and chubby, a
//           lady's long and slim, a brute's thick)
//   frame   { M, c, r, wrist }: the hand's bone frame, its middle in that frame, its size, the arm's half-width at the
//           wrist (the back of the hand starts that wide)
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, u) => a + (b - a) * u;
const rgbaOf = (c, al) => {
  if (c[0] === '#') {
    const n = parseInt(c.slice(1, 7), 16);
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${al})`;
  }
  const m = c.match(/\d+(\.\d+)?/g) ?? [0, 0, 0];
  return `rgba(${m[0]},${m[1]},${m[2]},${al})`;
};
function soft(ctx, x, y, r, col, al) {
  if (al <= 0.01 || r <= 0) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgbaOf(col, al));
  g.addColorStop(1, rgbaOf(col, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const stroke = (ctx, pts, col, w) => {
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.strokeStyle = col;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.stroke();
};
function spring(st, key, goal, k, c, dt) {
  const v = (st[key + 'V'] ?? 0) + ((goal - (st[key] ?? goal)) * k - (st[key + 'V'] ?? 0) * c) * dt;
  st[key + 'V'] = v;
  st[key] = (st[key] ?? goal) + v * dt;
  return st[key];
}

// The hand shapes: the thumb, then index to little finger, each one curl (0 straight, 1 folded) or [knuckle, middle,
// tip]; s spreads them (below 0 closes them together).
export const HAND_SHAPES = {
  // (at rest: the fingers softly curved, the little finger a touch further)
  relaxed: { c: [[0.2, 0.15, 0.1], [0.1, 0.16, 0.1], [0.14, 0.2, 0.12], [0.18, 0.24, 0.15], [0.22, 0.26, 0.16]], s: -0.05 },
  open: { c: [0, 0, 0, 0, 0], s: 1 },
  fist: { c: [1, 1, 1, 1, 1], s: -0.4 },
  point: { c: [0.85, 0, 1, 1, 1], s: -0.2 },
  // (round a handle: every finger closed on it, the thumb over them)
  grip: { c: [0.7, 0.78, 0.84, 0.88, 0.92], s: -0.3 },
  limp: { c: [0.15, 0.3, 0.35, 0.4, 0.45], s: 0.25 },
  flat: { c: [[0.1, 0.05, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0], [0.02, 0.02, 0]], s: 0.05 },
  // (a palm pushed out, casting: straight and a little apart)
  cast: { c: [[0.05, 0, 0], [0, 0.04, 0.04], [0.02, 0.05, 0.05], [0.04, 0.08, 0.06], [0.08, 0.1, 0.08]], s: 0.7 },
};
const JOINT_SHARE = [1, 1, 0.85];
// (the hand's outline against the body's)
const HAND_LINE = 0.45;
// (the shaded rim round each piece, against the hand's size)
const RIM = 0.07;
// (how far down the back of the hand it fades in from the wrist, against the hand's size)
const FADE = 0.25;
export const jointsOf = (v) => (Array.isArray(v) ? v : JOINT_SHARE.map((k) => v * k));
export const asShape = (v) => (typeof v === 'string' ? HAND_SHAPES[v] ?? HAND_SHAPES.relaxed : v ?? HAND_SHAPES.relaxed);

// the fingers (index toward the thumb at +x), against the hand's size
const DIGITS = [
  { x: 0.44, len: 1.04, w: 0.36, ang: 0.06 },
  { x: 0.15, len: 1.14, w: 0.37, ang: 0.02 },
  { x: -0.15, len: 1.07, w: 0.36, ang: -0.03 },
  { x: -0.44, len: 0.88, w: 0.32, ang: -0.1 },
];

// One finger from its knuckle along its three joints, seen from the back of the hand: each bone shortens as it turns
// away, the finger curving a little sideways as it curls, tapering to a round tip; `inset` draws it that much thinner
// all round on the same centre line (its inside, over its shaded rim). -> its tip, its direction, its middle
function digit(ctx, kx, ky0, ang, len, w0, w1, curl, inset = 0) {
  const J = jointsOf(curl);
  const x0 = kx - Math.sin(ang) * w0 * 0.45;
  const y0 = ky0 - Math.cos(ang) * w0 * 0.45;
  const th1 = J[0] * 1.35;
  const th2 = th1 + J[1] * 1.6;
  const th3 = th2 + J[2] * 1.1;
  const L3 = [len * 0.44, len * 0.32, len * 0.24];
  const seg = [L3[0] * Math.cos(th1), L3[1] * Math.cos(th2), L3[2] * Math.cos(th3)];
  const root = w0 * 0.45;
  const cu = clamp((J[0] + J[1] + J[2] * 0.85) / 2.85, 0, 1);
  const wt = mix(w1, w0 * 0.98, clamp(cu * 1.3, 0, 1));
  const dx = Math.sin(ang);
  const dy = Math.cos(ang);
  const nx = dy;
  const ny = -dx;
  const side = (q) => -Math.sin(q) * 0.2;
  const cen = [[0, 0]];
  let along = root;
  let across = 0;
  for (let q = 0; q < 3; q++) {
    // (a soft max: a curling finger eases onto its shortest reach instead of stopping on it with a kink)
    const ax = along + seg[q];
    const bx = root + w0 * (0.3 + 0.25 * q);
    along = (ax + bx + Math.sqrt((ax - bx) ** 2 + (w0 * 0.2) ** 2)) / 2;
    across += L3[q] * side([th1, th2, th3][q]);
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
  const edgeAt = (f, sd) => {
    const [u, v] = at(f);
    const w = mix(w0, wt, f) / 2 - inset;
    return P(u, v + w * sd);
  };
  for (let i = 0; i <= N; i++) pts.push(edgeAt(i / N, 1));
  const [tu, tv] = at(1);
  const tip = P(tu, tv);
  const ta = Math.atan2(ny, nx);
  for (let i = 1; i < 12; i++) {
    const t = ta + (Math.PI * i) / 12;
    pts.push([tip[0] + Math.cos(t) * (wt / 2 - inset), tip[1] + Math.sin(t) * (wt / 2 - inset)]);
  }
  for (let i = N; i >= 0; i--) pts.push(edgeAt(i / N, -1));
  const ba = ta + Math.PI;
  for (let i = 1; i < 12; i++) {
    const t = ba + (Math.PI * i) / 12;
    pts.push([x0 + Math.cos(t) * (w0 / 2 - inset), y0 + Math.sin(t) * (w0 / 2 - inset)]);
  }
  ctx.moveTo(...pts[0]);
  for (const p of pts.slice(1)) ctx.lineTo(...p);
  ctx.closePath();
  return { tip, dx, dy, mid: P(...cen[1]) };
}

export function makeFingers({ C, colour, edge, build = { len: 1, w: 1 } }) {
  // Each frame (once, however many passes draw the hands): every joint of every finger springs toward its shape.
  function step(a, want) {
    // (kept where the rig keeps its own springs, a.mo: the drawing state `a` itself may be new every frame)
    const st = ((a.mo ?? a).blHandSt ??= {});
    const now = a.now ?? a.t ?? 0;
    if (st.at === now && a.blHands) return;
    const dt = st.at == null ? 1 : clamp(now - st.at, 0, 1 / 20);
    st.at = now;
    const out = {};
    for (const side of ['F', 'N']) {
      const sh = asShape(want?.[side]);
      const c = [];
      const j = [];
      for (let i = 0; i < 5; i++) {
        const goal = jointsOf(sh.c[i]);
        const base = i === 0 ? 60 : 64 + i * 12;
        const js = goal.map((g, q) => {
          const k = base * [1.1, 0.85, 0.65][q];
          // (well damped: they curl in a short cascade and settle without wobbling; a first frame lands on its shape)
          if (dt >= 1) return (st[`h${side}${i}_${q}`] = g);
          return clamp(spring(st, `h${side}${i}_${q}`, g, k, 2 * Math.sqrt(k) * [0.92, 0.88, 0.84][q], dt), -0.02, 1.02);
        });
        j.push(js);
        c.push((js[0] + js[1] + js[2] * 0.85) / 2.85);
      }
      const s = dt >= 1 ? (st[`hs${side}`] = sh.s) : spring(st, `hs${side}`, sh.s, 120, 2 * Math.sqrt(120) * 0.95, dt);
      out[side] = { c, j, s };
    }
    a.blHands = out;
  }

  function draw(ctx, a, mode, k, { M, c: hc, r: r0, wrist = null }) {
    const hd = a.blHands?.[k] ?? { c: HAND_SHAPES.relaxed.c.map((v) => jointsOf(v)[0]), j: HAND_SHAPES.relaxed.c.map(jointsOf), s: HAND_SHAPES.relaxed.s };
    const [cx, cy] = hc;
    const r = r0 * 1.08;
    const ky = cy + r * 0.05;
    const far = k === 'F';
    ctx.save();
    ctx.transform(...M);
    const sp = hd.s;
    const fist = clamp((hd.c[1] + hd.c[2] + hd.c[3] + hd.c[4]) / 4, 0, 1);
    // the back of the hand, from the wrist to the knuckles; its wrist end as wide as the arm there, so the arm runs on
    // into it with no step
    const pw = 0.62 * build.w;
    const top = cy - r * 0.95;
    const tw = wrist ? Math.min(wrist * 1.02, r * pw * 1.05) : r * pw * 0.78;
    const palm = (e = 0) => {
      const kb = r * (0.08 + fist * 0.08);
      // (inset: drawn shrunk by e at its sides and knuckles, its wrist end kept where it is: no rim across the wrist,
      // where it runs on from the arm)
      ctx.save();
      ctx.translate(cx, top);
      ctx.scale(1 - e / (r * pw * 1.15), 1 - e / (ky - top));
      ctx.translate(-cx, -top);
      // (straight down through the wrist's fade, inside the arm, then out to the knuckles)
      const fy = top + r * FADE;
      ctx.moveTo(cx - tw, top);
      ctx.lineTo(cx - tw, fy);
      ctx.bezierCurveTo(cx - r * pw * 1.15, cy - r * 0.5, cx - r * pw * 1.2, cy - r * 0.15, cx - r * pw, ky - r * 0.02);
      ctx.quadraticCurveTo(cx, ky + kb, cx + r * pw, ky - r * 0.02);
      ctx.bezierCurveTo(cx + r * pw * 1.2, cy - r * 0.15, cx + r * pw * 1.05, cy - r * 0.52, cx + tw, fy);
      ctx.lineTo(cx + tw, top);
      ctx.closePath();
      ctx.restore();
    };
    const fingerAt = (i) => {
      const f = DIGITS[i];
      return { x: cx + f.x * r * build.w * (1 + sp * 0.12), y: ky - Math.abs(f.x) * r * 0.08, ang: f.ang * (1 + sp * 2.2) + sp * f.x * 0.25, len: f.len * r * build.len, w: f.w * r * build.w, curl: hd.c[i + 1], joints: hd.j?.[i + 1] ?? hd.c[i + 1] };
    };
    const finger = (i, e = 0) => {
      const f = fingerAt(i);
      return digit(ctx, f.x, f.y, f.ang, f.len, f.w, f.w * 0.86, f.joints, e);
    };
    const tc = hd.c[0];
    const tj = jointsOf(hd.j?.[0] ?? tc);
    const thumbAt = [cx + r * 0.46 * build.w, cy - r * 0.42];
    const thumb = (e = 0) => digit(ctx, thumbAt[0], thumbAt[1], mix(0.75 + sp * 0.25, -0.55, clamp(tj[0], 0, 1)), r * 0.66 * build.len * (1 - tc * 0.12), r * 0.42 * build.w, r * 0.36 * build.w, [tj[0] * 0.3, tj[1] * 0.4, tj[2] * 0.4], e);
    const order = [3, 2, 1, 0];
    const pieces = [...order.map((i) => (e) => finger(i, e)), thumb, palm];
    if (mode === 'line') {
      ctx.beginPath();
      for (const p of pieces) p();
      // (the hand's ink thinner than the body's: at the body's weight it closed round the fingers like a halo, as on
      // Lady Fubuki's first hands; it still runs on from the arm's outline at the wrist)
      edge(ctx, HAND_LINE);
      ctx.restore();
      return;
    }
    const col = colour(a, far ? C.sh : C.base);
    const shade = colour(a, far ? C.deep : C.sh);
    const deep = colour(a, C.deep);
    // (a shaded rim round every piece, its inside laid over it, as on the arms: so a hand held over the body, where it
    // has no ink, still reads, and the fingers part from each other)
    // (the back of the hand fades in from its wrist end, over the arm's: no edge across the wrist)
    // (it lies inside the arm all through the fade, so only the arm shows through it)
    const fillPalm = (cl, e) => {
      const g = ctx.createLinearGradient(0, top, 0, top + r * FADE);
      g.addColorStop(0, rgbaOf(cl, 0));
      g.addColorStop(1, rgbaOf(cl, 1));
      ctx.beginPath();
      palm(e);
      ctx.fillStyle = g;
      ctx.fill();
    };
    // (the thumb's root hidden inside the wrist's fade, where the back of the hand would let it show through; out past
    // the wrist's sides it's whole)
    const belowFade = () => {
      ctx.beginPath();
      ctx.rect(cx - r * 4, top + r * FADE, r * 8, r * 8);
      ctx.rect(cx + tw, top - r * 2, r * 4, r * 4);
      ctx.rect(cx - tw - r * 4, top - r * 2, r * 4, r * 4);
      ctx.clip('nonzero');
    };
    for (let n = 0; n < pieces.length; n++) {
      if (n === 5) {
        fillPalm(shade, 0);
        continue;
      }
      ctx.save();
      if (n === 4) belowFade();
      ctx.beginPath();
      pieces[n](0);
      ctx.fillStyle = shade;
      ctx.fill();
      ctx.restore();
    }
    const e = r * RIM;
    for (let n = 0; n < pieces.length; n++) {
      let info = null;
      ctx.save();
      if (n === 4) belowFade();
      if (n === 5) fillPalm(col, e);
      else {
        ctx.beginPath();
        info = pieces[n](e);
        ctx.fillStyle = col;
        ctx.fill();
      }
      ctx.beginPath();
      pieces[n](e);
      ctx.clip();
      if (n === 5) {
        // (the back of the hand: lit at its upper side, below the wrist's fade, a soft shade toward the little finger's)
        soft(ctx, cx + r * 0.2, cy - r * 0.12, r * 0.58, C.lt, far ? 0.3 : 0.6);
        soft(ctx, cx - r * 0.7, cy + r * 0.2, r * 0.9, deep, 0.3);
        ctx.restore();
        continue;
      }
      const f = n < 4 ? fingerAt(order[n]) : null;
      const b0 = f ? [f.x, f.y] : thumbAt;
      const w = f ? f.w : r * 0.42 * build.w;
      const cu = f ? f.curl : tc;
      const nx = info.dy;
      const ny = -info.dx;
      // a soft shade down its far side, a light down its near, a faint knuckle crease (faded as it folds, never popping)
      stroke(ctx, [[b0[0] - nx * w * 0.42, b0[1] - ny * w * 0.42], [info.tip[0] - nx * w * 0.4, info.tip[1] - ny * w * 0.4]], rgbaOf(shade, 0.5), r * 0.07);
      stroke(ctx, [[b0[0] + nx * w * 0.14, b0[1] + ny * w * 0.14], [mix(b0[0], info.tip[0], 0.7) + nx * w * 0.14, mix(b0[1], info.tip[1], 0.7) + ny * w * 0.14]], rgbaOf(C.lt, far ? 0.35 : 0.7), r * 0.05);
      const crease = clamp((0.34 - cu) / 0.08, 0, 1);
      stroke(ctx, [[info.mid[0] - nx * w * 0.28, info.mid[1] - ny * w * 0.28], [info.mid[0] + nx * w * 0.28, info.mid[1] + ny * w * 0.28]], rgbaOf(shade, 0.55 * crease), r * 0.03);
      ctx.restore();
    }
    ctx.restore();
  }
  return { step, draw };
}

// For a base with a move set of its own (the mermaid, the arachne, the scorpion-taur): the hands its move asks for,
// from its table (move name -> a shape, or { N, F }); travelling, its `travel` shape; at rest, `rest`.
export function movesWant(m, a, name, table, { travel = null, rest = 'relaxed' } = {}) {
  const both = (v) => (typeof v === 'string' ? { F: v, N: v } : v);
  if (m.handTest) return both(m.handTest);
  if (m.hp <= 0) return { F: 'limp', N: 'limp' };
  if (name && table[name]) return both(table[name]);
  if ((a.hurtAgo ?? 9) < 0.35 || (m.flash ?? 0) > 0) return { F: 'open', N: 'open' };
  return both(travel ?? rest);
}

// What a base's hands do on their own, from what it's doing: a held weapon gripped, fists to fight, an open palm to
// cast or when hit, limp once beaten, soft at rest.
export function handWant(m, a, { caster = false } = {}) {
  if (m.handTest) return typeof m.handTest === 'string' ? { F: m.handTest, N: m.handTest } : m.handTest;
  if (m.hp <= 0) return { F: 'limp', N: 'limp' };
  const hurt = (a.hurtAgo ?? 9) < 0.35 || (m.flash ?? 0) > 0;
  if (hurt) return { F: 'open', N: a.blWeapon ? 'grip' : 'open' };
  const fighting = Boolean(a.blMove) || (m.windup ?? 0) > 0 || Boolean(m.guard);
  const N = a.blWeapon ? 'grip' : fighting ? (caster ? 'cast' : 'fist') : 'relaxed';
  const F = fighting ? (caster ? 'cast' : 'fist') : 'relaxed';
  return { F, N };
}
