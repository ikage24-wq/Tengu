// Lucette the Lullaby Firefly (2026-12-01, Mother Alder's second minion in the Root Gate; concept:
// tv/minion-concepts.jpg, the Root Gate's second panel). Mother Alder's night-light: a sleepy little firefly who hums
// lullabies to the great tree with her eyes shut, her lantern glowing soft and warm; cross her and her amber eyes open,
// glowing along the bottom. A round pink head, rosy cheeks, two feelers with glowing tips, a plum body, a green leaf
// shawl over her shoulders, see-through wings, and her lantern: a big striped bulb of warm light with an orange tip.
// She moves on her own copy of the bug base (beebase.js, its bee: always on the wing, the springs, the moves), dressed
// here. Cute first: soft rounds, closed humming eyes, rosy cheeks.
//   faces   hum (rest: eyes shut in soft arcs, a little smile), happy (^ ^, open smile), open (amber eyes), angry
//           (amber eyes under knit brows), hurt (> <), sleepy, dead (X eyes); open eyes shut as a line swapped in
//   idle    a 30 s act: humming, swaying in the air; her lantern brightening and dimming in a slow pattern, admired;
//           dozing off mid-air (sinking, her head nodding, a jolt awake); tidying her leaf shawl
//   fight   Glow Seed from afar (the base's pollen puff: a seed of light floats at you, `fight.shot: 'glowseed'`,
//           shot.js) and Bump up close (the base's jab: a bump of her lantern), in turn
import { dressedBee } from './beebase.js';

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
const INK = '#5e3a62';
const COL = {
  head: '#f69ac4', headLt: '#ffc6e0', headSh: '#d870a6', lash: '#5a2a4a', brow: '#8a3a6a', blush: '#ff6e9e',
  mouth: '#8a2e52', tongue: '#ff8aa8', amber: '#ffb83a', amberLt: '#ffe08a', amberDk: '#6a3a18',
  leaf: '#6eae5a', leafLt: '#9ad47e', leafDk: '#3e7a3a', glow: '#fff0a8', tip: '#fff6c8',
  lantern: '#ffd250', lanternLt: '#fff2a8', lanternDk: '#e8a030', stripe: '#d88a2a', sting: '#e86a2a',
};

// ---------- Her face, in the head's frame (about its middle, the face to the right) ----------
const faceOf = (a) => a.lc?.face ?? 'hum';
const EYES = { near: [2.9, -0.5, 1.6, 1.8], far: [-1.3, -0.6, 1.25, 1.7] };
function eye(ctx, a, K, x, y, rx, ry, f, near) {
  const cl = (c) => K.colour(a, c);
  const s = K.sc;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const blink = f === 'open' || f === 'angry' ? ((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.43) % 4.4 < 0.12 : false;
  if (f !== 'open' && f !== 'angry' || blink) {
    ctx.strokeStyle = cl(COL.lash);
    ctx.lineWidth = s(0.42);
    ctx.beginPath();
    if (f === 'happy') {
      ctx.moveTo(x - rx, y + s(0.3));
      ctx.quadraticCurveTo(x, y - ry * 1.05, x + rx, y + s(0.3));
    } else if (f === 'hurt') {
      const k = near ? 1 : -1;
      ctx.moveTo(x + k * rx, y - ry * 0.55);
      ctx.lineTo(x - k * rx * 0.6, y);
      ctx.lineTo(x + k * rx, y + ry * 0.55);
    } else if (f === 'dead') {
      ctx.moveTo(x - rx * 0.75, y - ry * 0.6);
      ctx.lineTo(x + rx * 0.75, y + ry * 0.6);
      ctx.moveTo(x + rx * 0.75, y - ry * 0.6);
      ctx.lineTo(x - rx * 0.75, y + ry * 0.6);
    } else {
      // humming (and sleepy, and a blink): eyes shut in a soft downward arc, two little lashes at the outer end
      ctx.moveTo(x - rx, y - s(0.1));
      ctx.quadraticCurveTo(x, y + ry * 0.8, x + rx, y - s(0.1));
      if (f !== 'blink') {
        ctx.moveTo(x + rx * 0.9, y + s(0.05));
        ctx.lineTo(x + rx * 1.25, y - s(0.35));
      }
    }
    ctx.stroke();
    return;
  }
  // open: a dark round, amber glowing up from its lower edge, a big glint
  const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
  g.addColorStop(0, cl('#2a1420'));
  g.addColorStop(0.45, cl(COL.amberDk));
  g.addColorStop(0.8, cl(COL.amber));
  g.addColorStop(1, cl(COL.amberLt));
  ell(ctx, x, y, rx, ry);
  ctx.fillStyle = g;
  ctx.fill();
  ell(ctx, x - rx * 0.3, y - ry * 0.34, rx * 0.38, ry * 0.34);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ell(ctx, x + rx * 0.34, y - ry * 0.1, rx * 0.14, ry * 0.12);
  ctx.fill();
}
function face(ctx, a, sk, K) {
  const s = K.sc;
  const f = faceOf(a);
  const cl = (c) => K.colour(a, c);
  // her head pink over the base's (her body stays plum): lit from the upper left
  const r = sk.r;
  const hg = ctx.createRadialGradient(-r * 0.25, -r * 0.4, r * 0.1, 0, 0, r);
  hg.addColorStop(0, cl(COL.headLt));
  hg.addColorStop(0.55, cl(COL.head));
  hg.addColorStop(1, cl(COL.headSh));
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = hg;
  ctx.fill();
  // rosy cheeks
  ell(ctx, s(3.6), s(2), s(1.4), s(0.8));
  ctx.fillStyle = K.tint(a, COL.blush, 0.55);
  ctx.fill();
  ell(ctx, s(-2), s(1.8), s(1.05), s(0.7));
  ctx.fill();
  for (const [k, [x, y, rx, ry]] of Object.entries(EYES)) eye(ctx, a, K, s(x), s(y), s(rx), s(ry), f, k === 'near');
  // brows when cross or hurt
  const tilt = { angry: 0.5, hurt: -0.45 }[f];
  if (tilt !== undefined) {
    ctx.strokeStyle = cl(COL.brow);
    ctx.lineWidth = s(0.4);
    ctx.lineCap = 'round';
    for (const [x, y, w, side] of [[3, -3.1, 1.05, 1], [-1.2, -3.1, 0.85, -1]]) {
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
  // the mouth: a little humming smile (a soft "o" as she sings), a big smile, a frown, open when hurt
  const mx = s(1.7);
  const my = s(3.1);
  const sing = a.lc?.sing ?? 0;
  ctx.strokeStyle = cl(COL.mouth);
  ctx.lineWidth = s(0.3);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (f === 'happy' || f === 'hurt' || sing > 0.5) {
    const o = f === 'happy' ? 0.9 : 0.7;
    ctx.moveTo(mx - s(0.8) * o, my - s(0.05));
    ctx.quadraticCurveTo(mx, my + s(1.1) * o, mx + s(0.8) * o, my - s(0.05));
    ctx.closePath();
    ctx.fillStyle = cl(COL.mouth);
    ctx.fill();
    ell(ctx, mx, my + s(0.45) * o, s(0.35), s(0.2));
    ctx.fillStyle = cl(COL.tongue);
    ctx.fill();
  } else if (f === 'angry') {
    ctx.moveTo(mx - s(0.8), my + s(0.4));
    ctx.quadraticCurveTo(mx, my - s(0.15), mx + s(0.8), my + s(0.4));
    ctx.stroke();
  } else if (f === 'dead') {
    ctx.moveTo(mx - s(0.7), my);
    ctx.lineTo(mx + s(0.7), my);
    ctx.stroke();
  } else {
    ctx.moveTo(mx - s(0.8), my);
    ctx.quadraticCurveTo(mx, my + s(0.7), mx + s(0.8), my);
    ctx.stroke();
  }
}
// ---------- Her lantern: a big striped bulb of warm light behind her, an orange tip ----------
function lantern(ctx, a, mode, K) {
  const sk = a.bk;
  const s = K.sc;
  const glow = a.lc?.glow ?? 0.6;
  const c = sk.at([-8.2, 1.6]);
  ctx.save();
  ctx.translate(...c);
  ctx.rotate(sk.th + 0.32);
  const rx = s(5.4);
  const ry = s(4.4);
  if (mode === 'line') {
    ell(ctx, 0, 0, rx, ry);
    K.edge(ctx);
    ctx.restore();
    return;
  }
  // the light round it, soft and warm, breathing with her glow
  const halo = ctx.createRadialGradient(0, 0, rx * 0.4, 0, 0, rx * 2.6);
  halo.addColorStop(0, `rgba(255,228,140,${0.35 + 0.3 * glow})`);
  halo.addColorStop(1, 'rgba(255,228,140,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(-rx * 2.6, -rx * 2.6, rx * 5.2, rx * 5.2);
  const g = ctx.createRadialGradient(-rx * 0.2, -ry * 0.2, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, K.colour(a, COL.lanternLt));
  g.addColorStop(0.6, K.colour(a, COL.lantern));
  g.addColorStop(1, K.colour(a, COL.lanternDk));
  ell(ctx, 0, 0, rx, ry);
  ctx.fillStyle = g;
  ctx.fill();
  // its soft stripes, curved round the bulb
  ctx.save();
  ell(ctx, 0, 0, rx, ry);
  ctx.clip();
  ctx.strokeStyle = K.tint(a, COL.stripe, 0.75);
  ctx.lineWidth = s(0.7);
  for (const x of [-2.6, 0, 2.6]) {
    ctx.beginPath();
    ctx.moveTo(s(x), -ry);
    ctx.quadraticCurveTo(s(x) + s(1.4), 0, s(x), ry);
    ctx.stroke();
  }
  // its glow, brightest inside
  ell(ctx, -rx * 0.2, -ry * 0.1, rx * 0.6, ry * 0.55);
  ctx.fillStyle = `rgba(255,250,210,${0.25 + 0.5 * glow})`;
  ctx.fill();
  ctx.restore();
  // the little orange tip at its back end, a soft drop
  ctx.beginPath();
  ctx.moveTo(-rx * 0.86, ry * 0.32);
  ctx.quadraticCurveTo(-rx * 1.32, ry * 0.6, -rx * 1.18, ry * 0.98);
  ctx.quadraticCurveTo(-rx * 0.96, ry * 0.86, -rx * 0.72, ry * 0.56);
  ctx.closePath();
  ctx.fillStyle = K.colour(a, COL.sting);
  ctx.fill();
  ctx.restore();
}

// ---------- Her leaf shawl over her shoulders (over the body) ----------
function shawl(ctx, a, mode, K) {
  if (mode === 'line') return;
  ctx.save();
  K.bodyPath(ctx, a);
  ctx.clip();
  K.bodyFrame(ctx, a);
  const flap = a.lc?.shawl ?? 0;
  ctx.beginPath();
  ctx.moveTo(6.6, -3.4);
  ctx.quadraticCurveTo(3.4, -7.4, -1.4, -6.6);
  ctx.quadraticCurveTo(-3.4, -1.4 + flap, -0.2, 4.6);
  ctx.quadraticCurveTo(4.4, 4.2 + flap * 0.5, 6.6, -3.4);
  ctx.closePath();
  const g = ctx.createLinearGradient(0, -7, 0, 5);
  g.addColorStop(0, K.colour(a, COL.leafLt));
  g.addColorStop(1, K.colour(a, COL.leaf));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = K.colour(a, COL.leafDk);
  ctx.lineWidth = 0.4;
  ctx.stroke();
  // its midrib and two veins
  ctx.beginPath();
  ctx.moveTo(4.4, -4.6);
  ctx.quadraticCurveTo(1.4, -1.6, 1.2, 3.4);
  ctx.moveTo(2.4, -2.2);
  ctx.lineTo(4.6, -0.4);
  ctx.moveTo(1.6, 0.6);
  ctx.lineTo(3.8, 2.2);
  ctx.stroke();
  ctx.restore();
}

// ---------- Her feelers' tips, glowing (over the base's) ----------
function antTip(ctx, a, mode, K, side) {
  if (mode === 'line') return;
  const f = a.bk.ant?.[side];
  if (!f) return;
  const glow = a.lc?.glow ?? 0.6;
  K.bloom(ctx, a, f.tip, f.r * 3.2, COL.glow, 0.35 + 0.35 * glow);
  ell(ctx, f.tip[0], f.tip[1], f.r * 1.05, f.r * 1.05);
  ctx.fillStyle = K.colour(a, COL.tip);
  ctx.fill();
}

const LOOK = {
  ink: INK,
  // (a big round head, as in her concept, a little further forward)
  P: { head: { r: 6.8, at: [9.6, -3.4] }, ant: { len: [4.4, 3.8], near: [1.6, -5.6], far: [-1.6, -5.6] } },
  // (a plum body; her head painted pink over it; pale see-through wings)
  C: { lt: '#a87ab8', base: '#7e4c92', sh: '#623878', deep: '#4a2a5e', wing: '#eef4ff', wingRim: '#c8d4ee', wingFar: '#dee6f6' },
  quietIdle: true,
  face,
  under: { body: lantern },
  over: {
    body: shawl,
    antN: (ctx, a, mode, K) => antTip(ctx, a, mode, K, 'near'),
    antF: (ctx, a, mode, K) => antTip(ctx, a, mode, K, 'far'),
  },
  // Her act (30 s) and her moves' looks, over the base's channels (x, hop, lift, pitch, crouch, tuck, land, sleep, groom,
  // head, ant, wings, buzz, sway).
  pose: (m, a, out, K, mv, mt) => {
    const t = a.t ?? 0;
    const lc = { face: null, glow: 0.55 + Math.sin(t * 1.3) * 0.15, sing: 0, shawl: Math.sin(t * 2.2) * 0.4, fx: null };
    a.lc = lc;
    const st = a.mo.rig;
    const dt = clamp(a.dt ?? 0, 0, 0.1);
    const now = a.now ?? 0;
    const dead = m.hp <= 0;
    const hurt = (a.hurtAgo ?? 9) < 0.45 || mv === K.moves.hurt;
    const fighting = (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3;
    const go = (pose, k) => {
      if (k > 0.001) for (const [c, v] of Object.entries(pose)) out[c] = (out[c] ?? 0) + (v - (out[c] ?? 0)) * k;
    };
    if (mv === K.moves.pollen) {
      // Glow Seed: her lantern flares as she sends a seed of light at you
      lc.face = 'angry';
      lc.glow = 1;
      if (mt > 0 && mt < 0.5) lc.fx = { kind: 'seed', u: mt };
    } else if (mv) lc.face = 'angry';
    lc.face = dead ? 'dead' : hurt ? 'hurt' : lc.face ?? (fighting ? 'open' : null);
    const want = dead || hurt || mv || fighting || m.pose || m.cine ? 0 : clamp((a.calm ?? 1) * (1 - clamp(a.walkW ?? 0, 0, 1)), 0, 1);
    st.lcW = Number.isFinite(st.lcW) ? st.lcW + (want - st.lcW) * Math.min(1, dt * (want < st.lcW ? 9 : 4)) : want;
    const calm = st.lcW;
    if (calm >= 0.02) {
      // (dev pages: m.lcAct = lu shows that moment of the act)
      const lu = m.lcAct ?? (((t + (m.uid % 5) * 3.6) % 30) + 30) % 30;
      // humming a lullaby, swaying in the air
      const hum = hold(lu, 0.5, 1.2, 6.6, 7.4) * calm;
      go({ sway: Math.sin(lu * 1.6) * 1, head: Math.sin(lu * 1.6) * 6 }, hum);
      if (hum > 0.4) {
        lc.sing = Math.sin(lu * 3.2) > 0 ? 1 : 0;
        lc.fx = { kind: 'motes', u: lu };
      }
      // her lantern: bright, dim, bright, dim, bright, and a happy look back at it
      const show = hold(lu, 8.6, 9, 13.4, 14) * calm;
      if (show > 0.3) {
        lc.glow = 0.3 + 0.7 * (Math.sin((lu - 9) * 4.4) * 0.5 + 0.5);
        lc.face = lu > 12.4 ? 'happy' : 'open';
        go({ head: lu > 12.4 ? -14 : 0, pitch: -4 }, show);
      }
      // dozing off mid-air: sinking, her head nodding, then a jolt awake
      const doze = hold(lu, 16, 16.6, 20.6, 21);
      const sink = clamp((lu - 16.6) / 3.6, 0, 1) * (lu < 20.6 ? 1 : 0);
      go({ lift: -sink * 3.4, head: 14 * sink + Math.sin(lu * 2) * 3 * sink, wings: -0.4 * sink }, doze * calm);
      if (doze * calm > 0.4) {
        lc.face = lu < 20.6 ? 'sleepy' : 'open';
        lc.glow = 0.25 + 0.2 * (1 - sink);
        if (lu > 20.6) lc.fx = { kind: 'jolt', u: lu - 20.6 };
        else lc.fx = { kind: 'snooze', u: lu };
      }
      // tidying her leaf shawl (the base's groom: her front feet over her shoulders)
      const tidy = hold(lu, 24, 24.6, 27.6, 28.2) * calm;
      go({ groom: 1, head: 8 }, tidy);
      if (tidy > 0.4) {
        lc.face = 'hum';
        lc.shawl = Math.sin(lu * 10) * 1.2;
      }
    }
    if (m.lcMood) lc.face = m.lcMood;
  },
  // Her extras, no words: little motes of light drifting up as she hums; a slow drift of motes as she dozes; a burst
  // of light from her lantern as she sends a glow seed.
  fx: (ctx, m, a, S, K) => {
    const lc = a.lc;
    const sk = a.bk;
    if (!lc?.fx || !sk || m.hp <= 0) return;
    const s = K.sc;
    const t = a.t ?? 0;
    const mote = (x, y, r, al) => {
      if (al <= 0.01) return;
      K.bloom(ctx, a, [x, y], r * 3, COL.glow, al * 0.6);
      ell(ctx, x, y, r, r);
      ctx.fillStyle = `rgba(255,246,200,${al})`;
      ctx.fill();
    };
    if (lc.fx.kind === 'motes' || lc.fx.kind === 'snooze') {
      const base = sk.at([-8.2, 1.6]);
      const n = lc.fx.kind === 'snooze' ? 2 : 3;
      for (let i = 0; i < n; i++) {
        const u = (t * (lc.fx.kind === 'snooze' ? 0.25 : 0.45) + i / n) % 1;
        mote(base[0] - s(2) + i * s(3) + Math.sin(u * 6 + i) * s(1.6), base[1] - s(4) - u * s(16), s(0.7), Math.sin(Math.PI * u) * 0.9);
      }
    } else if (lc.fx.kind === 'seed') {
      const k = clamp(lc.fx.u / 0.4, 0, 1);
      K.bloom(ctx, a, sk.at([-8.2, 1.6]), s(10 + k * 6), COL.glow, (1 - k) * 0.8);
    } else if (lc.fx.kind === 'jolt') {
      const k = clamp(lc.fx.u / 0.4, 0, 1);
      for (let i = 0; i < 3; i++) {
        const an = -Math.PI / 2 + (i - 1) * 0.6;
        mote(sk.hc[0] + Math.cos(an) * s(7 + k * 4), sk.hc[1] + Math.sin(an) * s(7 + k * 4), s(0.6), 1 - k);
      }
    }
  },
};

const D = dressedBee(LOOK);
export const LUCETTE = {
  art: { ...D.art, noHop: true, ownFall: true },
  w: Math.round(D.w),
  h: Math.round(D.h),
  speed: D.speed,
};
