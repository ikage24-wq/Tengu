// Rufus the Toadstool (2026-12-01, Lady Chanterelle's second minion in the Canopy Door; concept: tv/minion-concepts.jpg,
// top right). A grumpy little toadstool who never asked to be in anyone's kitchen garden: he sulks, he huffs, and
// he is secretly very proud of his spots. A big red cap with cream spots and a frilly gill fringe under its rim; a
// round cream face with sulky heavy-lidded half-moon eyes under thick brown brows, and a pout; little stubby arms
// and feet; a small brown satchel on a strap. He moves on his own copy of the veggie critter base (veggiebase.js,
// its mushroom: the waddle, the cap's sway, the spores, the moves), dressed here.
//   faces   sulk (rest), happy (^ ^, a rare smile), angry (brows knit, teeth), hurt (brows up, an "o"), focus
//           (in a move), blink and dead; the lids close as a line swapped in (never a cross-fade)
//   idle    a 30 s act: a huff (arms folded, turned away, a puff of spores off his cap); an impatient stomp; a nap
//           sitting down, cap drooping; polishing his spots with his arm, and a tiny proud smile when they shine
//   fight   Spore Puff from afar (his shot a little cloud of golden spores, `fight.shot: 'spore'`, drawn by
//           shot.js) and Cap Bonk up close (the base's bonk), in turn
import { dressedVeggie } from './veggiebase.js';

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
// (his drawn size over the base's; his step scaled with it so his feet stay planted)
const BIG = 1.3;
const INK = '#7a4652';
const COL = {
  eye: '#2e2030', white: '#fffaf2', lid: '#8a5446', brow: '#7a4a36', blush: '#ff9a9a', mouth: '#7a3a3e', tongue: '#f28a96',
  spot: '#fbe8cc', spotSh: '#ecd0aa', gill: '#ecd2cc', gillSh: '#b8959c',
  bag: '#9a4a34', bagLt: '#c46a4c', bagDk: '#6e3224', strap: '#7a3a2a', buckle: '#f2c45a',
  spore: '#ffe08a', sporeEdge: '#e8b84a',
};

// ---------- His face (the body's own units, about the face) ----------
// One eye: a sulky half-moon (the heavy lid straight across its top, the iris peeking up under it). side +1 the near
// one (nearer his nose), -1 the far one.
function eye(ctx, a, K, x, y, side, f) {
  const r = 1.75;
  ctx.lineCap = 'round';
  if (f === 'happy') {
    ctx.strokeStyle = K.colour(a, COL.eye);
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(x - r, y + 0.4);
    ctx.quadraticCurveTo(x, y - r * 1.1, x + r, y + 0.4);
    ctx.stroke();
    return;
  }
  if (f === 'hurt' || f === 'dead') {
    ctx.strokeStyle = K.colour(a, COL.eye);
    ctx.lineWidth = 0.45;
    ctx.beginPath();
    if (f === 'hurt') {
      ctx.moveTo(x + side * r, y - 1);
      ctx.lineTo(x - side * r * 0.6, y);
      ctx.lineTo(x + side * r, y + 1);
    } else {
      ctx.moveTo(x - r * 0.8, y - 0.8);
      ctx.lineTo(x + r * 0.8, y + 0.8);
      ctx.moveTo(x + r * 0.8, y - 0.8);
      ctx.lineTo(x - r * 0.8, y + 0.8);
    }
    ctx.stroke();
    return;
  }
  if (f === 'blink') {
    ctx.strokeStyle = K.colour(a, COL.lid);
    ctx.lineWidth = 0.55;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.quadraticCurveTo(x, y + 0.5, x + r, y);
    ctx.stroke();
    return;
  }
  // (how far the lid is down: sulking heavy, angry a narrow slit, wide when startled)
  const lid = f === 'angry' ? 0.25 : f === 'focus' ? 0.1 : f === 'wide' ? -0.6 : 0;
  const top = y + lid * r;
  ctx.save();
  // the white: the lower half of a round eye, under the lid
  ctx.beginPath();
  ctx.moveTo(x - r, top);
  ctx.lineTo(x + r, top);
  ctx.ellipse(x, y, r, r * 1.05, 0, Math.max(0, Math.asin(clamp((top - y) / r, -1, 1))), Math.PI - Math.max(0, Math.asin(clamp((top - y) / r, -1, 1))));
  ctx.closePath();
  ctx.fillStyle = K.colour(a, COL.white);
  ctx.fill();
  ctx.clip();
  // the iris, looking up from under the lid, and its glint
  const lk = clamp(a.bk?.look ?? 0, -1, 1);
  ell(ctx, x + side * 0.2 + lk * 0.3, y + 0.15, r * 0.72, r * 0.82);
  ctx.fillStyle = K.colour(a, COL.eye);
  ctx.fill();
  ell(ctx, x + side * 0.2 + lk * 0.3 - 0.35, y - 0.05, 0.32, 0.3);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
  // the heavy lid: a thick soft line straight across, a touch lower at its outer end
  ctx.strokeStyle = K.colour(a, COL.lid);
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.moveTo(x - r * 1.1, top + (side < 0 ? 0.15 : -0.05));
  ctx.lineTo(x + r * 1.1, top + (side > 0 ? 0.15 : -0.05));
  ctx.stroke();
}
// A thick brown brow: flat and low when sulking, knit down to his nose when angry, up when hurt or happy.
function brow(ctx, a, K, x, y, side, f) {
  const tilt = { angry: 0.45, sulk: 0.12, focus: 0.3, hurt: -0.35, happy: -0.15, wide: -0.2, dead: -0.2 }[f] ?? 0.12;
  const up = { hurt: 0.5, happy: 0.5, wide: 0.7, angry: -0.2 }[f] ?? 0;
  ctx.save();
  ctx.translate(x, y - up);
  ctx.rotate(-side * tilt);
  ctx.beginPath();
  ctx.moveTo(-1.5, 0);
  ctx.lineTo(1.5, 0);
  ctx.strokeStyle = K.colour(a, COL.brow);
  ctx.lineWidth = 0.95;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.restore();
}
function mouth(ctx, a, K, x, y, f) {
  ctx.strokeStyle = K.colour(a, COL.mouth);
  ctx.lineWidth = 0.38;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (f === 'happy') {
    // a rare smile, open, a little tongue
    ctx.moveTo(x - 1, y - 0.2);
    ctx.quadraticCurveTo(x, y + 1.3, x + 1, y - 0.2);
    ctx.closePath();
    ctx.fillStyle = K.colour(a, COL.mouth);
    ctx.fill();
    ell(ctx, x, y + 0.6, 0.45, 0.25);
    ctx.fillStyle = K.colour(a, COL.tongue);
    ctx.fill();
  } else if (f === 'hurt' || f === 'wide') {
    ell(ctx, x, y + 0.3, 0.55, 0.65);
    ctx.fillStyle = K.colour(a, COL.mouth);
    ctx.fill();
  } else if (f === 'angry') {
    // a cross frown, a line of teeth
    ctx.moveTo(x - 1, y + 0.5);
    ctx.quadraticCurveTo(x, y - 0.4, x + 1, y + 0.5);
    ctx.lineTo(x - 1, y + 0.5);
    ctx.fillStyle = K.colour(a, COL.mouth);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 0.6, y + 0.05, 1.2, 0.22);
  } else if (f === 'dead') {
    ctx.moveTo(x - 0.8, y + 0.4);
    ctx.quadraticCurveTo(x, y - 0.1, x + 0.8, y + 0.4);
    ctx.stroke();
  } else {
    // the pout: a small down-turned mouth, the lower lip pushed out a touch
    ctx.moveTo(x - 0.9, y + 0.45);
    ctx.quadraticCurveTo(x, y - 0.25, x + 0.9, y + 0.45);
    ctx.stroke();
    ctx.lineWidth = 0.28;
    ctx.beginPath();
    ctx.moveTo(x - 0.4, y + 0.75);
    ctx.quadraticCurveTo(x, y + 0.95, x + 0.4, y + 0.75);
    ctx.stroke();
  }
}
const faceOf = (a) => a.rf?.face ?? ((((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.43) % 5.1) < 0.13 ? 'blink' : 'sulk');
function face(ctx, a, bk, K) {
  const F = K.P.face;
  K.frameAt(ctx, a, F.y);
  const lk = clamp(bk.look ?? 0, -1.2, 1.2);
  ctx.translate(F.x + lk * 0.7, F.y);
  const f = faceOf(a);
  // cheeks (a soft flush, deeper when cross or pleased)
  const bl = f === 'angry' || f === 'happy' ? 0.7 : 0.4;
  ctx.fillStyle = K.tint(a, COL.blush, bl);
  ell(ctx, -4.4, 2, 1.3, 0.65);
  ctx.fill();
  ell(ctx, 3.8, 1.9, 1.1, 0.6);
  ctx.fill();
  eye(ctx, a, K, 2.1, -0.2, 1, f);
  eye(ctx, a, K, -2.7, -0.1, -1, f);
  brow(ctx, a, K, 2.2, -2.5, 1, f);
  brow(ctx, a, K, -2.8, -2.4, -1, f);
  mouth(ctx, a, K, -0.3, 2.8, f);
}

// ---------- His satchel, peeking out behind him at his hip ----------
function satchel(ctx, a, mode, K) {
  K.frameAt(ctx, a, -3);
  ctx.translate(-6.4, -1.6);
  ctx.rotate(0.15 + (a.S?.wiggle ?? 0) * 0.02);
  ctx.scale(0.8, 0.8);
  ctx.beginPath();
  ctx.moveTo(-2.6, -2);
  ctx.lineTo(2.6, -2);
  ctx.quadraticCurveTo(3.2, 1.6, 2.2, 2.8);
  ctx.lineTo(-2.2, 2.8);
  ctx.quadraticCurveTo(-3.2, 1.6, -2.6, -2);
  ctx.closePath();
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  ctx.fillStyle = K.colour(a, COL.bag);
  ctx.fill();
  // its flap and buckle
  ctx.beginPath();
  ctx.moveTo(-2.7, -2.1);
  ctx.lineTo(2.7, -2.1);
  ctx.lineTo(2.4, 0.4);
  ctx.quadraticCurveTo(0, 1.4, -2.4, 0.4);
  ctx.closePath();
  ctx.fillStyle = K.colour(a, COL.bagLt);
  ctx.fill();
  ctx.fillStyle = K.colour(a, COL.buckle);
  ctx.fillRect(-0.4, 0.4, 0.8, 0.7);
}

// ---------- His cap: cream spots and the gill fringe under its rim (over the base's cap) ----------
// (as in his concept: a few big soft spots)
const SPOTS = [[-5.6, -6.4, 3.6, 2.6, -0.45], [5, -8, 3.2, 2.1, 0.35], [10.4, -1.8, 1.7, 2.4, 0.55], [-11.4, -0.8, 1.4, 2.1, -0.5]];
function capBits(ctx, a, mode, K) {
  const c = a.bk.cap;
  K.capFrame(ctx, a);
  if (mode === 'line') return;
  // the spots, clipped to the cap
  ctx.save();
  ctx.beginPath();
  K.trace(ctx, c.shape.map(([x, y]) => {
    const dx = x - c.at[0];
    const dy = y - c.at[1];
    return [dx * Math.cos(-c.ang) - dy * Math.sin(-c.ang), dx * Math.sin(-c.ang) + dy * Math.cos(-c.ang)];
  }));
  ctx.clip();
  for (const [x, y, rx, ry, r] of SPOTS) {
    ell(ctx, x, y, rx, ry, r);
    ctx.fillStyle = K.colour(a, COL.spot);
    ctx.fill();
    ctx.strokeStyle = K.tint(a, COL.spotSh, 0.9);
    ctx.lineWidth = 0.35;
    ctx.stroke();
    ell(ctx, x - rx * 0.25, y - ry * 0.3, rx * 0.4, ry * 0.3, r);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fill();
  }
  // a shine when he's polished them
  const sh = a.rf?.shine ?? 0;
  if (sh > 0.01) {
    // (a soft gleam sweeping the dome, never a hard white patch)
    const g = ctx.createRadialGradient(-2, -9, 0, -2, -9, 5);
    g.addColorStop(0, `rgba(255,255,255,${0.55 * sh})`);
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ell(ctx, -2, -9, 5, 2.2, -0.2);
    ctx.fill();
  }
  ctx.restore();
}
// The gills: a frill of soft pale gills tucked under the cap's rim, from one edge to the other, their scalloped
// points hanging just below it; fine gill lines running up under the cap. Drawn under the cap (its top edge hidden
// up inside it), in both passes, so only its outer edge is outlined, like the rest of him.
function gills(ctx, a, mode, K) {
  K.capFrame(ctx, a);
  // (the rim's line, lowest in the middle, curling up to the cap's edges)
  const rim = (x) => 2.4 - (x / 13) ** 2 * 2.1;
  const W = 12.6;
  const n = 14;
  ctx.beginPath();
  ctx.moveTo(-W, rim(-W) - 1.4);
  for (let i = 0; i <= n; i++) {
    const x = -W + (2 * W * i) / n;
    ctx.lineTo(x, rim(x) - 1.4);
  }
  // the scalloped points, right to left, each a soft round tooth
  for (let i = n; i > 0; i--) {
    const x0 = -W + (2 * W * i) / n;
    const x1 = -W + (2 * W * (i - 1)) / n;
    const xm = (x0 + x1) / 2;
    const deep = 1.5 * (1 - Math.abs(xm / W) ** 3 * 0.5);
    ctx.quadraticCurveTo(xm, rim(xm) + deep * 1.9, x1, rim(x1) + 0.2);
  }
  ctx.closePath();
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  // (dark up inside the cap, pale on the hanging points)
  const g = ctx.createLinearGradient(0, -0.6, 0, 2.6);
  g.addColorStop(0, K.colour(a, COL.gillSh));
  g.addColorStop(1, K.colour(a, COL.gill));
  ctx.fillStyle = g;
  ctx.fill();
  // (a fine mauve edge along the scallops, so they part from his cream face)
  ctx.strokeStyle = K.colour(a, COL.gillSh);
  ctx.lineWidth = 0.45;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.save();
  ctx.clip();
  // fine gill lines, fanning up into the dark under the cap
  ctx.strokeStyle = K.tint(a, COL.gillSh, 0.75);
  ctx.lineWidth = 0.3;
  for (let i = 1; i < n; i++) {
    const x = -W + (2 * W * i) / n;
    ctx.beginPath();
    ctx.moveTo(x * 0.9, rim(x) - 1.4);
    ctx.lineTo(x, rim(x) + 0.6);
    ctx.stroke();
  }
  ctx.restore();
}

const LOOK = {
  kind: 'mushroom',
  P: {
    // (his body: a round ball of a face under the cap, as in his concept)
    body: (() => {
      const pts = [];
      for (let i = 0; i < 16; i++) {
        const an = (i / 16) * TAU - Math.PI / 2;
        const s = Math.sin(an);
        pts.push([Math.cos(an) * (7 + Math.max(0, s) * 0.4), -7.6 + s * 7.6 + Math.max(0, s) * 0.3]);
      }
      return pts;
    })(),
    top: 15.2,
    face: { x: 1.8, y: -5.6, h: 5.2 },
    // (his little arms low at his sides, clear of his face)
    arm: { N: [5.8, -3.4], F: [-5.6, -3.6], up: { N: [6.2, -8.4], F: [-6, -8.6] }, len: 4.2, r: [1.6, 1.4] },
    // (the cap: a broad deep dome, wider than he is, its rim curling under)
    cap: {
      at: [0, -14],
      pts: [[0, -12.4], [5.4, -11.6], [10, -8.4], [12.6, -3.6], [13, 0.4], [9.4, 2], [3.8, 2.5], [-3.8, 2.5], [-9.4, 2], [-13, 0.4], [-12.6, -3.6], [-10, -8.4], [-5.4, -11.6]],
      w: 26,
    },
    crownH: 11.6,
    gait: { cycle: 7.6 * BIG },
    moves: ['spore', 'bonk'],
  },
  C: { lt: '#fffaf0', base: '#f8ecd6', sh: '#e8d2b2', deep: '#c9aa88' },
  CK: { lt: '#f07a62', base: '#d8463a', sh: '#b0302c', deep: '#862426' },
  CLeg: { lt: '#fffaf0', base: '#f4e4c8', sh: '#e2c8a4', deep: '#c4a280' },
  ink: INK,
  spore: [COL.spore, COL.sporeEdge],
  face,
  under: { body: satchel, cap: gills },
  over: { cap: capBits },
  quietIdle: ['stretch', 'sway'],
  // (his fall onto his back, quick and firm: the base's slow ease left him half tipped at standing height, hovering,
  // until he poofed; now he's down on the floor as the knock-up lands)
  channels: { lie: [480, 44] },
  // His act, about 30 s (on the base's channels: x, lift, hop, lean, bend, crouch, sink, sit, lie, armN, armF, crown,
  // capTilt, capDrop, mouth, look, wiggle, shake, tuck).
  pose: (m, a, out, K, mv) => {
    const b = { face: null, huff: -1, stomp: -1, z: 0, shine: 0, rub: 0 };
    a.rf = b;
    const st = a.mo.rig;
    const dt = clamp(a.dt ?? 0, 0, 0.1);
    const dead = m.hp <= 0;
    const hurt = (a.hurtAgo ?? 9) < 0.45;
    const now = a.now ?? 0;
    const fighting = (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3;
    const napping = (m.habit?.kind === 'nap' && now < (m.habit.until ?? 0)) || m.pose === 'sleep';
    const want = dead || hurt || mv || fighting || napping ? 0 : clamp((a.calm ?? 1) * (1 - clamp(a.walkW ?? 0, 0, 1)) * (a.moving ? 0 : 1) * (m.pose || m.cine ? 0 : 1), 0, 1);
    st.rfW = Number.isFinite(st.rfW) ? st.rfW + (want - st.rfW) * Math.min(1, dt * (want < st.rfW ? 9 : 4)) : want;
    const calm = st.rfW;
    b.face = dead ? 'dead' : hurt ? 'hurt' : mv ? (mv.name === 'bonk' ? 'angry' : 'focus') : napping ? 'blink' : fighting ? 'angry' : null;
    if (m.rfMood) b.face = m.rfMood;
    if (calm < 0.02) return;
    const go = (pose, w) => {
      if (w > 0.001) for (const [k, v] of Object.entries(pose)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
    };
    const t = a.t ?? 0;
    // (dev pages: m.rfAct = lu shows that moment of the act)
    const lu = m.rfAct ?? (((t + (m.uid % 5) * 3.6) % 30) + 30) % 30;
    // a huff: arms folded high, turned away, cap tipped, a puff of spores off his cap
    const huff = hold(lu, 0.8, 1.3, 5.2, 5.8) * calm;
    go({ armN: 120, armF: 120, tuck: 0.6, look: -1, lean: -6, capTilt: -8 }, huff);
    if (huff > 0.4) {
      b.face = lu < 3 ? 'sulk' : 'angry';
      if (lu > 2.4 && lu < 3.6) b.huff = (lu - 2.4) / 1.2;
    }
    // an impatient stomp: one foot, three times, his cap bouncing
    const stomp = hold(lu, 7.2, 7.5, 10.2, 10.6) * calm;
    const beat = Math.max(0, Math.sin((lu - 7.5) * 7));
    go({ hop: beat * 0.6, lean: 4, capDrop: beat * 0.6, armN: 30, armF: 30 }, stomp);
    if (stomp > 0.4) {
      b.face = 'angry';
      b.stomp = beat > 0.9 ? 1 : -1;
    }
    // a nap sitting down, cap drooping, a slow breath
    const nap = hold(lu, 12.6, 13.4, 19.2, 19.9) * calm;
    go({ sit: 1, droop: 0.9, capDrop: 0.5, capTilt: 10, armN: 8, armF: 8, lift: Math.sin(lu * 1.3) * 0.3 }, nap);
    if (nap > 0.4) {
      b.face = 'blink';
      b.z = nap;
    }
    // polishing his spots with his arm, then a tiny proud smile when they shine
    const pol = hold(lu, 22, 22.5, 26.4, 27) * calm;
    const rub = lu < 25 ? Math.sin(lu * 13) : 0;
    go({ armN: 140 + rub * 12, capTilt: rub * 3 + 4, lean: -3, look: 0.4 }, pol);
    if (pol > 0.4) {
      b.face = lu < 25 ? 'focus' : 'happy';
      b.shine = hold(lu, 24.8, 25.1, 26.2, 26.8);
    }
  },
  // His extras (no words): a puff of spores off his cap as he huffs, a thump of dust as he stomps, a slow drift of
  // spores as he naps (his "z"), a twinkle off his polished spots.
  fx: (ctx, m, a, S, K) => {
    const b = a.rf;
    const bk = a.bk;
    if (!b || !bk || m.hp <= 0) return;
    const t = a.t ?? 0;
    const cap = bk.cap.at;
    if (b.huff >= 0) {
      const u = b.huff;
      for (let i = 0; i < 4; i++) K.puff(ctx, cap[0] - 4 + i * 2.6, cap[1] - 8 - u * 6 - i * 0.8, 1.2 + u * 1.4, (1 - u) * 0.55, '#fff4cc', '#f4d890');
    }
    if (b.stomp > 0) K.puff(ctx, 2, -0.6, 2.4, 0.6);
    if (b.z > 0.3) {
      for (let i = 0; i < 3; i++) {
        const u = (t * 0.3 + i / 3) % 1;
        K.puff(ctx, cap[0] + 4 + i * 2 + Math.sin(u * 5 + i) * 1.2, cap[1] - 10 - u * 10, 0.7, b.z * Math.sin(Math.PI * u) * 0.8, COL.spore, COL.sporeEdge);
      }
    }
    if (b.shine > 0.05) K.twinkle(ctx, cap[0] - 1, cap[1] - 11, 2.4 * b.shine, t * 2, '#ffffff');
  },
};

const D = dressedVeggie(LOOK);
const rig = D.art.rig;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIG, BIG);
  draw0(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round((rig.w ?? D.w) * BIG);
rig.h = Math.round((rig.h ?? D.h) * BIG);
export const RUFUS = {
  art: { ...D.art, stride: D.art.stride * BIG, rig, noHop: true, ownFall: true },
  w: Math.round(D.w * BIG),
  h: Math.round(D.h * BIG),
  speed: Math.round(D.speed * BIG),
};
