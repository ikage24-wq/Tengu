// Wicket the Watch Bat (2026-12-01, Warden Nightquill's second minion in the Bramble Tunnels; concept:
// tv/minion-concepts.jpg, the Bramble Tunnels' second panel). The Warden's look-out: a small caramel bat who patrols
// the dark tunnels on the wing, pinging every corner to be sure, and is very proud of his navy sash. Big round bead
// eyes with a crescent-moon glint, a pale muzzle with one little fang, tall pointed ears with pink insides, a fluffy
// cream collar, a navy sash with a gold ring, leathery wings. He moves on his own copy of the bird base (birdbase.js,
// its songbird: always on the wing, hovering when still; the springs, the moves), dressed here. Cute first (the
// player turned down a first Dudley as "a bit stupid and not cute"): bead eyes, soft shapes, rosy cheeks.
//   faces   calm (rest), happy (^ ^), angry (brows knit), hurt (> <), alarmed, blink, dead (X eyes); the eyes shut as a
//           line swapped in, never a cross-fade
//   idle    a 30 s act: on watch (hovering, ears turning one way then the other); a ping (ears up, mouth open, soft
//           rings of sound); grooming a wing; a yawn
//   fight   Ping from afar (the base's call: soft rings of sound fly at you, `fight.shot: 'ping'`, shot.js) and Nibble
//           up close (the base's peck: his one fang), in turn
import { dressedBird } from './birdbase.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const ell = (ctx, x, y, rx, ry, r = 0) => {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, r, 0, TAU);
};
const hold = (x, a0, a1, b0, b1) => {
  const e = (u) => u * u * (3 - 2 * u);
  return x <= a0 || x >= b1 ? 0 : x < a1 ? e((x - a0) / (a1 - a0)) : x <= b0 ? 1 : e((b1 - x) / (b1 - b0));
};
const add = (p, q) => [p[0] + q[0], p[1] + q[1]];
const mul = (p, k) => [p[0] * k, p[1] * k];
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const INK = '#5e3a2e';
const COL = {
  lash: '#3a2420', brow: '#6a4230', muzzle: '#f8e6cc', muzzleSh: '#e8cba8', nose: '#5a3038', noseLt: '#8a5a62',
  mouth: '#6a3038', tongue: '#f08a9a', fang: '#ffffff', blush: '#ff9a8a', inner: '#f4b0c0', innerDk: '#d890a4',
  membrane: '#8e5a40', membraneLt: '#b07a58', membraneDk: '#6c4230', finger: '#5e3626',
  collar: '#fbeed6', collarSh: '#e8d0b0', sash: '#2e3a70', sashLt: '#46569a', ring: '#f2c45a', ringDk: '#c4922e',
};

// ---------- His face, in the head's frame (side on, his nose to the right) ----------
const faceOf = (a) => a.wk?.face ?? ((((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.43) % 4.1) < 0.12 ? 'blink' : 'calm');
const EYES = { near: [4.6, -1.4, 2.55, 2.85], far: [0.2, -1.4, 1.85, 2.6] };
function eye(ctx, a, K, x, y, rx, ry, f, near) {
  const s = K.sc;
  const cl = (c) => K.colour(a, c);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (f === 'happy' || f === 'blink' || f === 'dead' || f === 'hurt') {
    ctx.strokeStyle = cl(COL.lash);
    ctx.lineWidth = s(0.6);
    ctx.beginPath();
    if (f === 'happy') {
      ctx.moveTo(x - rx, y + s(0.5));
      ctx.quadraticCurveTo(x, y - ry * 1.05, x + rx, y + s(0.5));
    } else if (f === 'blink') {
      ctx.moveTo(x - rx, y + s(0.2));
      ctx.quadraticCurveTo(x, y + s(0.9), x + rx, y + s(0.2));
    } else if (f === 'hurt') {
      const k = near ? 1 : -1;
      ctx.moveTo(x + k * rx, y - ry * 0.55);
      ctx.lineTo(x - k * rx * 0.6, y);
      ctx.lineTo(x + k * rx, y + ry * 0.55);
    } else {
      ctx.moveTo(x - rx * 0.75, y - ry * 0.6);
      ctx.lineTo(x + rx * 0.75, y + ry * 0.6);
      ctx.moveTo(x + rx * 0.75, y - ry * 0.6);
      ctx.lineTo(x - rx * 0.75, y + ry * 0.6);
    }
    ctx.stroke();
    return;
  }
  const k = f === 'alarmed' ? 1.08 : 1;
  const RX = rx * k;
  const RY = ry * k;
  const lk = (a.wk?.look ?? 0) * rx * 0.2;
  // the bead: one dark warm round, lighter low down
  const g = ctx.createLinearGradient(0, y - RY, 0, y + RY);
  g.addColorStop(0, cl('#1e1418'));
  g.addColorStop(0.65, cl('#30202a'));
  g.addColorStop(1, cl('#5c4050'));
  ell(ctx, x + lk, y, RX, RY);
  ctx.fillStyle = g;
  ctx.fill();
  // the crescent-moon glint high at the back (a round cut by a round), a small dot low at the front
  const gx = x + lk - RX * 0.28;
  const gy = y - RY * 0.32;
  const gr = RX * (f === 'alarmed' ? 0.34 : 0.42);
  ctx.save();
  ell(ctx, x + lk, y, RX, RY);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(gx, gy, gr, 0, TAU);
  ctx.arc(gx + gr * 0.42, gy - gr * 0.12, gr * 0.82, 0, TAU, true);
  ctx.fillStyle = '#ffffff';
  ctx.fill('evenodd');
  ctx.restore();
  ell(ctx, x + lk + RX * 0.36, y + RY * 0.4, RX * 0.15, RY * 0.13);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
function face(ctx, a, sk, K) {
  const s = K.sc;
  const f = faceOf(a);
  const cl = (c) => K.colour(a, c);
  // his fluffy cream collar: one soft ruff round the bottom of his head, its lower edge in little scallops
  ctx.beginPath();
  ctx.moveTo(s(-6.6), s(4.6));
  ctx.quadraticCurveTo(s(0.5), s(8.2), s(7.4), s(5.6));
  const n = 7;
  for (let i = n; i > 0; i--) {
    const x0 = -6.6 + (14 * i) / n;
    const x1 = -6.6 + (14 * (i - 1)) / n;
    const yb = (x) => 7.6 - ((x - 0.4) / 7) ** 2 * 2.4;
    ctx.quadraticCurveTo(s((x0 + x1) / 2), s(yb((x0 + x1) / 2) + 1.4), s(x1), s(yb(x1)));
  }
  ctx.closePath();
  ctx.fillStyle = cl(COL.collar);
  ctx.fill();
  ctx.strokeStyle = cl(COL.collarSh);
  ctx.lineWidth = s(0.4);
  ctx.stroke();
  // the pale muzzle, soft at its edge
  ell(ctx, s(6.6), s(2.6), s(3.6), s(2.8), -0.1);
  ctx.fillStyle = cl(COL.muzzle);
  ctx.fill();
  ell(ctx, s(5.6), s(4.2), s(2.2), s(0.9), -0.1);
  ctx.fillStyle = K.tint(a, COL.muzzleSh, 0.6);
  ctx.fill();
  // rosy cheeks
  ell(ctx, s(3.4), s(2.4), s(1.5), s(0.85));
  ctx.fillStyle = K.tint(a, COL.blush, f === 'happy' || f === 'angry' ? 0.6 : 0.42);
  ctx.fill();
  for (const [k, [x, y, rx, ry]] of Object.entries(EYES)) eye(ctx, a, K, s(x), s(y), s(rx), s(ry), f, k === 'near');
  // brows: only when he's cross or worried, little brown dashes
  const tilt = { angry: 0.5, hurt: -0.45, alarmed: -0.5 }[f];
  if (tilt !== undefined) {
    ctx.strokeStyle = cl(COL.brow);
    ctx.lineWidth = s(0.65);
    ctx.lineCap = 'round';
    for (const [x, y, w, side] of [[4.8, -5.4, 1.5, 1], [0.4, -5.2, 1.1, -1]]) {
      ctx.save();
      ctx.translate(s(x), s(y));
      ctx.rotate(-side * tilt);
      ctx.beginPath();
      ctx.moveTo(-s(w), 0);
      ctx.lineTo(s(w), 0);
      ctx.stroke();
      ctx.restore();
    }
  }
  // the little nose: a soft dark heart at the tip of his muzzle, a glint
  const nx = s(9.6);
  const ny = s(1.6);
  ctx.beginPath();
  ctx.moveTo(nx, ny + s(0.9));
  ctx.quadraticCurveTo(nx - s(1.5), ny + s(0.1), nx - s(0.7), ny - s(0.6));
  ctx.quadraticCurveTo(nx, ny - s(0.7), nx + s(0.2), ny - s(0.2));
  ctx.quadraticCurveTo(nx + s(0.9), ny - s(0.7), nx + s(1), ny);
  ctx.quadraticCurveTo(nx + s(1), ny + s(0.4), nx, ny + s(0.9));
  ctx.fillStyle = cl(COL.nose);
  ctx.fill();
  ell(ctx, nx - s(0.5), ny - s(0.2), s(0.35), s(0.22));
  ctx.fillStyle = cl(COL.noseLt);
  ctx.fill();
  // the mouth and his one little fang
  const mx = s(7.6);
  const my = s(4.1);
  const open = a.wk?.open ?? 0;
  ctx.strokeStyle = cl(COL.mouth);
  ctx.lineWidth = s(0.4);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (open > 0.15 || f === 'hurt' || f === 'alarmed' || f === 'happy') {
    const o = Math.max(open, f === 'happy' ? 0.6 : 0.5);
    ctx.moveTo(mx - s(1.2), my - s(0.1));
    ctx.quadraticCurveTo(mx, my + s(2.2) * o, mx + s(1.2), my - s(0.1));
    ctx.closePath();
    ctx.fillStyle = cl(COL.mouth);
    ctx.fill();
    ell(ctx, mx, my + s(0.9) * o, s(0.55), s(0.3) * o);
    ctx.fillStyle = cl(COL.tongue);
    ctx.fill();
  } else if (f === 'angry') {
    ctx.moveTo(mx - s(1.1), my + s(0.5));
    ctx.quadraticCurveTo(mx, my - s(0.2), mx + s(1.1), my + s(0.5));
    ctx.stroke();
  } else if (f === 'dead') {
    ctx.moveTo(mx - s(1), my);
    ctx.lineTo(mx + s(1), my);
    ctx.stroke();
  } else {
    ctx.moveTo(mx - s(1.1), my);
    ctx.quadraticCurveTo(mx, my + s(0.8), mx + s(1.1), my);
    ctx.stroke();
  }
  // (the fang, at the front of his mouth, always showing)
  ctx.beginPath();
  ctx.moveTo(mx + s(0.3), my + s(0.1));
  ctx.lineTo(mx + s(0.9), my + s(0.1));
  ctx.lineTo(mx + s(0.6), my + s(1.1));
  ctx.closePath();
  ctx.fillStyle = cl(COL.fang);
  ctx.fill();
  ctx.strokeStyle = K.tint(a, COL.mouth, 0.5);
  ctx.lineWidth = s(0.2);
  ctx.stroke();
}

// ---------- His ears: tall and pointed, rounded at the tip, pink inside (in the head's frame) ----------
function ear(ctx, a, mode, K, side) {
  const s = K.sc;
  K.headFrame(ctx, a);
  const near = side === 'near';
  const turn = (a.wk?.ear ?? 0) * (near ? 1 : 0.8);
  ctx.translate(s(near ? 1.6 : -2.6), s(-6.4));
  ctx.rotate((near ? 0.22 : -0.1) + turn);
  const shape = () => {
    ctx.beginPath();
    ctx.moveTo(-s(2.8), s(1.4));
    ctx.quadraticCurveTo(-s(3.4), -s(5), -s(0.6), -s(9.4));
    ctx.quadraticCurveTo(s(0.4), -s(10.4), s(1.2), -s(9.2));
    ctx.quadraticCurveTo(s(3.4), -s(4.6), s(2.8), s(1.4));
    ctx.closePath();
  };
  shape();
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  ctx.fillStyle = K.colour(a, near ? K.C.base : K.C.sh);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-s(1.4), s(0.6));
  ctx.quadraticCurveTo(-s(1.9), -s(4.4), -s(0.3), -s(7.6));
  ctx.quadraticCurveTo(s(0.3), -s(8.2), s(0.7), -s(7.4));
  ctx.quadraticCurveTo(s(1.9), -s(4), s(1.4), s(0.6));
  ctx.closePath();
  ctx.fillStyle = K.colour(a, near ? COL.inner : COL.innerDk);
  ctx.fill();
}

// ---------- His wings: leathery, on the base's wing bones ----------
// The membrane from his side out along the arm to the wrist and the long finger to the tip, its trailing edge
// scalloped between three fingers; the fingers drawn as soft darker lines.
function wing(ctx, a, mode, side, wg, K) {
  const s = K.sc;
  const far = side === 'far';
  const span = Math.hypot(wg.tip[0] - wg.wrist[0], wg.tip[1] - wg.wrist[1]);
  const arm = Math.hypot(wg.wrist[0] - wg.root[0], wg.wrist[1] - wg.root[1]);
  const open = clamp(wg.open ?? 1, 0, 1);
  const f1 = add(lerp2(wg.wrist, wg.tip, 0.72), mul(wg.c2, span * (0.2 + 0.32 * open)));
  const f2 = add(lerp2(wg.wrist, wg.tip, 0.28), mul(wg.c2, span * (0.28 + 0.42 * open)));
  const body = add(lerp2(wg.root, wg.wrist, 0.28), mul(wg.c1, arm * (0.4 + 0.5 * open) + s(1.5)));
  // (a scallop: from p to q, its middle drawn in toward the wrist)
  const scallop = (p, q, k) => {
    const m = lerp2(p, q, 0.5);
    return lerp2(m, wg.wrist, k);
  };
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(...wg.root);
    ctx.quadraticCurveTo(...add(lerp2(wg.root, wg.wrist, 0.5), mul(wg.c1, -s(1))), ...wg.wrist);
    ctx.quadraticCurveTo(...add(lerp2(wg.wrist, wg.tip, 0.5), mul(wg.c2, -s(0.8))), ...wg.tip);
    ctx.quadraticCurveTo(...scallop(wg.tip, f1, 0.22), ...f1);
    ctx.quadraticCurveTo(...scallop(f1, f2, 0.24), ...f2);
    ctx.quadraticCurveTo(...scallop(f2, body, 0.2), ...body);
    ctx.quadraticCurveTo(...lerp2(body, wg.root, 0.5), ...wg.root);
    ctx.closePath();
  };
  path();
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  const g = ctx.createLinearGradient(...wg.wrist, ...f2);
  g.addColorStop(0, K.colour(a, far ? COL.membraneDk : COL.membrane));
  g.addColorStop(1, K.colour(a, far ? COL.membrane : COL.membraneLt));
  ctx.fillStyle = g;
  ctx.fill();
  // the fingers and the arm bone, soft darker lines
  ctx.strokeStyle = K.colour(a, COL.finger);
  ctx.lineCap = 'round';
  ctx.lineWidth = s(0.55);
  ctx.beginPath();
  for (const p of [f1, f2]) {
    ctx.moveTo(...wg.wrist);
    ctx.lineTo(...p);
  }
  ctx.stroke();
  ctx.lineWidth = s(0.8);
  ctx.beginPath();
  ctx.moveTo(...wg.root);
  ctx.lineTo(...wg.wrist);
  ctx.lineTo(...wg.tip);
  ctx.stroke();
  // a little thumb claw at the wrist
  ell(ctx, wg.wrist[0], wg.wrist[1], s(0.7), s(0.6));
  ctx.fillStyle = K.colour(a, COL.finger);
  ctx.fill();
}

// ---------- His navy sash (over his body) ----------
function sash(ctx, a, mode, K) {
  if (mode === 'line') return;
  const sk = a.bk;
  const s = K.sc;
  const pts = [sk.at([7.4, -1.6]), sk.at([2, 1.8]), sk.at([-4, 3.6]), sk.at([-9, 2.6])];
  ctx.save();
  K.bodyPath(ctx, a);
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  ctx.bezierCurveTo(...pts[1], ...pts[2], ...pts[3]);
  ctx.strokeStyle = K.colour(a, COL.sash);
  ctx.lineWidth = s(2.6);
  ctx.lineCap = 'butt';
  ctx.stroke();
  ctx.strokeStyle = K.colour(a, COL.sashLt);
  ctx.lineWidth = s(0.5);
  ctx.stroke();
  ctx.restore();
  // its end hanging down, and the gold ring on it
  const r = sk.at([1.6, 2.2]);
  const sw = a.wk?.swing ?? 0;
  ctx.beginPath();
  ctx.moveTo(r[0] - s(0.9), r[1]);
  ctx.quadraticCurveTo(r[0] - s(1.2) + sw * s(1.2), r[1] + s(3), r[0] - s(0.4) + sw * s(2), r[1] + s(5.4));
  ctx.lineTo(r[0] + s(1) + sw * s(2), r[1] + s(5));
  ctx.quadraticCurveTo(r[0] + s(0.6) + sw * s(1.2), r[1] + s(2.6), r[0] + s(0.9), r[1]);
  ctx.closePath();
  ctx.fillStyle = K.colour(a, COL.sash);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(r[0], r[1], s(1.3), 0, TAU);
  ctx.arc(r[0], r[1], s(0.7), 0, TAU, true);
  ctx.fillStyle = K.colour(a, COL.ring);
  ctx.fill('evenodd');
  ctx.strokeStyle = K.colour(a, COL.ringDk);
  ctx.lineWidth = s(0.25);
  ctx.stroke();
}

const LOOK = {
  kind: 'songbird',
  noBeak: true,
  alwaysFly: true,
  P: {
    // (a round furry bat: a big round head, a round little body, a short stub of a tail, small feet)
    head: { r: 9, rx: 9.2 },
    call: 'none',
    body: [[8, -3.6], [6.2, -7.4], [1.8, -8.6], [-3.2, -8.2], [-7.4, -6], [-9.4, -2.6], [-9, 1.2], [-6.6, 4.6], [-2.6, 6.8], [2, 7.2], [6.2, 5.4], [8.8, 1.4]],
    // (no tail to speak of; small feet, tucked up on the wing)
    tail: { len: 1.2, w: 1.6, n: 2, spread: 1 },
    foot: { kind: 'toes', toe: 1.6, up: 0.7 },
    // (a bat's short little legs, not a songbird's)
    leg: { top: [0.4, 3], bones: [[1.2, 1.8], [-1, 2], [0.4, 2]], w: [5, 3, 1.5, 1.4] },
    // (big wings: a long arm and a long hand finger)
    wing: { up: [-104, 7.6, 4, 13.4], w: [6.4, 7.4, 3] },
    // (a soft, unhurried beat for a hovering bat: the songbird's quick one flickered at 60 frames a second)
    flap: 3.2,
  },
  C: { lt: '#e8b884', base: '#c88a54', sh: '#a66c40', deep: '#865230', leg: '#a66c40', guide: '#c88a54' },
  ink: INK,
  face,
  wing,
  under: { head: (ctx, a, mode, K) => ear(ctx, a, mode, K, 'far') },
  over: {
    head: (ctx, a, mode, K) => ear(ctx, a, mode, K, 'near'),
    body: (ctx, a, mode, K) => {
      sash(ctx, a, mode, K);
    },
  },
  // His act (30 s) and his moves' looks, over the base's channels (x, lift, hop, pitch, crouch, sit, sleep, fluff,
  // reach, head, beak, wingN, wingF, flap, tailUp, spread, talon, hover).
  pose: (m, a, out, K, mv, mt) => {
    const w = { face: null, look: 0, ear: 0, open: 0, swing: 0, fx: null };
    a.wk = w;
    const st = a.mo.rig;
    const dt = clamp(a.dt ?? 0, 0, 0.1);
    const now = a.now ?? 0;
    const t = a.t ?? 0;
    const dead = m.hp <= 0;
    const hurt = (a.hurtAgo ?? 9) < 0.45;
    const fighting = (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3;
    const go = (pose, k) => {
      if (k > 0.001) for (const [c, v] of Object.entries(pose)) out[c] = (out[c] ?? 0) + (v - (out[c] ?? 0)) * k;
    };
    w.swing = Math.sin(t * 3.1) * 0.6;
    // (fur, not feathers: never the base's fluffed-feather rounds)
    out.fluff = 0;
    // Ping (the base's call): ears up, mouth wide, the rings of sound
    if (mv && mv === K.moves.call) {
      const k = hold(mt, -0.2, 0.0, 0.3, 0.5);
      go({ head: -8, pitch: -4 }, k);
      w.open = k;
      w.ear = -0.25 * k;
      w.face = 'angry';
      if (mt > 0 && mt < 0.5) w.fx = { kind: 'ping', u: mt };
    } else if (mv) {
      // Nibble (the base's peck): a lunge, his fang first
      w.face = 'angry';
      w.open = hold(mt, -0.1, 0.02, 0.1, 0.25) * 0.7;
    }
    // beaten: down on the floor, tipped forward onto his tummy, wings flopped out
    if (dead) go({ sit: 1, pitch: 34, head: -10, wingN: -0.35, wingF: -0.35, crouch: 0.6, hover: 0 }, 1);
    w.face = dead ? 'dead' : hurt ? 'hurt' : w.face ?? (fighting ? 'angry' : null);
    const want = dead || hurt || mv || fighting || m.pose || m.cine ? 0 : clamp((a.calm ?? 1) * (1 - clamp(a.walkW ?? 0, 0, 1)), 0, 1);
    st.wkW = Number.isFinite(st.wkW) ? st.wkW + (want - st.wkW) * Math.min(1, dt * (want < st.wkW ? 9 : 4)) : want;
    const calm = st.wkW;
    if (calm >= 0.02) {
      // (dev pages: m.wkAct = lu shows that moment of the act)
      const lu = m.wkAct ?? (((t + (m.uid % 5) * 3.6) % 30) + 30) % 30;
      // on watch: hovering, looking one way then the other, ears turning after
      const watch = hold(lu, 0.6, 1.2, 6.4, 7) * calm;
      const look = Math.sin((lu - 1.2) * 1.3);
      go({ head: look * 6 }, watch);
      if (watch > 0.4) {
        w.look = look;
        w.ear = look * 0.18;
      }
      // a ping: ears up, mouth open, rings of sound off into the dark
      const ping = hold(lu, 9, 9.3, 11, 11.4) * calm;
      go({ head: -6, pitch: -3 }, ping);
      if (ping > 0.4) {
        w.open = 0.6;
        w.ear = -0.2;
        w.fx = { kind: 'ping', u: (lu - 9.3) % 0.8 };
      }
      // grooming a wing: the near wing brought round in front, his head down to it
      const groom = hold(lu, 15, 15.6, 19.4, 20) * calm;
      go({ wingN: 0.2, head: 16 + Math.sin(lu * 9) * 4, pitch: 6 }, groom);
      if (groom > 0.4) w.face = 'blink';
      // a yawn, a stretch of both wings
      const yawn = hold(lu, 23.6, 24.2, 25.4, 26) * calm;
      go({ head: -10, wingN: 1, wingF: 1 }, yawn);
      if (yawn > 0.4) {
        w.face = 'blink';
        w.open = 1;
      }
    }
    if (m.wkMood) w.face = m.wkMood;
  },
  // His extras, no words: soft rings of sound when he pings.
  fx: (ctx, m, a, K) => {
    const w = a.wk;
    const sk = a.bk;
    if (!w?.fx || !sk || m.hp <= 0) return;
    const s = K.sc;
    if (w.fx.kind === 'ping') {
      const mouth = [sk.hp[0] + Math.cos(sk.ha) * s(8) - Math.sin(sk.ha) * s(4), sk.hp[1] + Math.sin(sk.ha) * s(8) + Math.cos(sk.ha) * s(4)];
      for (let i = 0; i < 3; i++) {
        const k = clamp(w.fx.u * 2 - i * 0.25, 0, 1);
        if (k <= 0 || k >= 1) continue;
        ctx.save();
        ctx.globalAlpha *= (1 - k) * 0.9;
        ctx.strokeStyle = '#b8d4ff';
        ctx.lineWidth = s(0.9);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(mouth[0], mouth[1], s(2 + k * 9), -0.7, 0.7);
        ctx.stroke();
        ctx.restore();
      }
    }
  },
};

const D = dressedBird(LOOK);
export const WICKET = {
  art: { ...D.art, noHop: true, ownFall: true },
  w: Math.round(D.w),
  h: Math.round(D.h),
  speed: D.speed,
};
