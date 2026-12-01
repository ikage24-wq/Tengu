// Dudley the Watch Possum (2026-12-01, Warden Nightquill's minion in the Bramble Tunnels; concept: tv/minion-concepts.jpg,
// the Bramble Tunnels' first panel). The Warden's night watchman, and the most nervous possum in the Hollow: every
// creak makes him jump, so he rings the little gold bell on his tail to sound the alarm and keep his own courage up.
// A soft grey possum with a big round head: a white face, a faint grey round shiny bead eyes under worried brows, a
// pink nose, round ears with pink insides; a navy watchman's cape with gold trim over his shoulders; a long curling
// tail with the gold bell hung near its tip; pink toes. He moves on his own copy of the cat base (catbase.js, its
// house cat: the walk, the springs, the moves), dressed here.
//   faces   nervous (rest: bead eyes under worried brows, a wobbly mouth), happy (^ ^), angry (brows knit), hurt
//           (> <), alarmed (glints shrunk and quivering), dead (X eyes, tongue out); shut eyes a line swapped in
//   idle    a 30 s act: on watch (looking left and right, ears up); a creak (he jumps, his fur puffs, a frantic ring of
//           his bell); polishing his bell; a yawn and a slow blink
//   fight   Nip (the base's bite) and Bell Bonk (his tail swung up and over, the bell clonked down on you), in turn
import { dressedCat } from './catbase.js';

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
const INK = '#5e5470';
const COL = {
  lash: '#3e3452',
  brow: '#5a5268', nose: '#f08aa4', noseLt: '#ffc0d0', mouth: '#6a3e52', tongue: '#f48ca8', blush: '#ff9ab4',
  cape: '#33407a', capeLt: '#4a5aa0', capeDk: '#242e5a', trim: '#f2c45a', trimDk: '#c4922e',
  bell: '#f2c04a', bellLt: '#fff0a8', bellDk: '#b8862a', inner: '#f6b4c8',
};

// ---------- His face, in the head's frame (side on, his nose to the right) ----------
// (remade 2026-12-01, the player: the first "looks a bit stupid and not cute": staring whites with tiny pupils and
// a hard white plate of a face. Now shiny bead eyes that do his worrying with his brows, a soft white face shaped
// to his head, a faint grey round each eye, rosy cheeks.)
const faceOf = (a) => a.dd?.face ?? ((((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.43) % 4.3) < 0.12 ? 'blink' : 'nervous');
const EYES = { near: [6.2, -0.5, 2.65, 3.05], far: [1.3, -0.5, 1.95, 2.85] };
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
      // (> < : each eye's point toward the other)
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
  // (shiny bead eyes, as Tansy's: picked 2026-12-01 over glossy irises and big sparkly eyes, which turned to muddy
  // purple rings at the game's size; a bead reads as two bright eyes at any size)
  const big = f === 'alarmed' ? 1.08 : 1;
  const RX = rx * 0.92 * big;
  const RY = ry * 0.92 * big;
  const lk = (a.dd?.look ?? 0) * rx * 0.2;
  // the bead: one dark round, lighter low down (the light through it)
  const gb = ctx.createLinearGradient(0, y - RY, 0, y + RY);
  gb.addColorStop(0, cl('#1c1428'));
  gb.addColorStop(0.65, cl('#2e2340'));
  gb.addColorStop(1, cl('#54447a'));
  ell(ctx, x + lk, y, RX, RY);
  ctx.fillStyle = gb;
  ctx.fill();
  // a big round glint high at the back, a small one low at the front (smaller and quivering when alarmed)
  const q = f === 'alarmed' ? Math.sin((a.t ?? 0) * 40) * s(0.1) : 0;
  const gl = f === 'alarmed' ? 0.8 : 1;
  ell(ctx, x + lk - RX * 0.3 + q, y - RY * 0.34, RX * 0.4 * gl, RY * 0.36 * gl);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ell(ctx, x + lk + RX * 0.36, y + RY * 0.4, RX * 0.17, RY * 0.15);
  ctx.fill();
}
// a soft round of colour fading out to nothing ([r, g, b])
function smudge(ctx, x, y, rx, ry, rgb, al) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  const c = (k) => `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${k})`;
  g.addColorStop(0, c(al));
  g.addColorStop(0.6, c(al * 0.8));
  g.addColorStop(1, c(0));
  ctx.fillStyle = g;
  ctx.fillRect(-rx, -rx, rx * 2, rx * 2);
  ctx.restore();
}
function face(ctx, a, sk, K) {
  const s = K.sc;
  const f = faceOf(a);
  const cl = (c) => K.colour(a, c);
  // (everything on his face stays on his head: the skull, the cheeks and the muzzle)
  ctx.save();
  ctx.beginPath();
  for (const k of ['skull', 'cheek', 'muzzle']) {
    const [x, y, rx, ry] = K.P.head[k];
    ctx.moveTo(s(x + rx), s(y));
    ctx.ellipse(s(x), s(y), s(rx), s(ry), 0, 0, TAU);
  }
  ctx.clip('nonzero');
  // his crown and the back of his head a deeper grey
  smudge(ctx, s(-3), s(-3), s(10), s(9.5), [150, 142, 172], 0.85);
  // the soft white face: round under his eyes, out over his cheeks and down his muzzle
  smudge(ctx, s(5.2), s(2.2), s(7.6), s(7), [255, 255, 255], 1);
  smudge(ctx, s(9.4), s(3), s(3.6), s(2.8), [255, 255, 255], 1);
  // the soft smudges round his eyes (a possum's, never a hard ring)
  // (a faint possum's grey round each eye, never a ring)
  for (const [k, [x, y, rx, ry]] of Object.entries(EYES)) smudge(ctx, s(x + 0.2), s(y + 0.4), s(rx * 1.55), s(ry * 1.45), [140, 130, 168], k === 'near' ? 0.45 : 0.38);
  ctx.restore();
  // rosy cheeks
  ell(ctx, s(7.2), s(3.4), s(1.6), s(0.9));
  ctx.fillStyle = K.tint(a, COL.blush, f === 'happy' || f === 'angry' ? 0.7 : 0.5);
  ctx.fill();
  ell(ctx, s(0.6), s(3.2), s(1.1), s(0.75));
  ctx.fill();
  for (const [k, [x, y, rx, ry]] of Object.entries(EYES)) eye(ctx, a, K, s(x), s(y), s(rx), s(ry), f, k === 'near');
  // brows: soft little grey dashes doing his worrying (up in the middle when nervous, down when cross)
  const tilt = { angry: 0.5, nervous: -0.35, alarmed: -0.55, hurt: -0.45, happy: -0.15, blink: -0.2, dead: -0.2 }[f] ?? -0.35;
  ctx.strokeStyle = cl(COL.brow);
  ctx.lineWidth = s(0.65);
  for (const [x, y, w, side] of [[6.4, -4.4, 1.5, 1], [1.6, -4.3, 1.1, -1]]) {
    ctx.save();
    ctx.translate(s(x), s(y) - (f === 'alarmed' ? s(0.6) : 0));
    ctx.rotate(-side * tilt);
    ctx.beginPath();
    ctx.moveTo(-s(w), 0);
    ctx.lineTo(s(w), 0);
    ctx.stroke();
    ctx.restore();
  }
  // the little pink nose at the tip of his snout, a glint
  ell(ctx, s(11.2), s(2.1), s(1.3), s(1));
  ctx.fillStyle = cl(COL.nose);
  ctx.fill();
  ell(ctx, s(10.9), s(1.75), s(0.5), s(0.3));
  ctx.fillStyle = cl(COL.noseLt);
  ctx.fill();
  // the mouth: a tiny wobbly "w" when nervous, a smile, a frown, open when hurt or alarmed, tongue out when beaten
  const mx = s(9.2);
  const my = s(4.4);
  ctx.strokeStyle = cl(COL.mouth);
  ctx.lineWidth = s(0.4);
  ctx.beginPath();
  if (f === 'happy') {
    ctx.moveTo(mx - s(1.1), my - s(0.1));
    ctx.quadraticCurveTo(mx, my + s(1.5), mx + s(1.1), my - s(0.1));
    ctx.closePath();
    ctx.fillStyle = cl(COL.mouth);
    ctx.fill();
    ell(ctx, mx, my + s(0.6), s(0.5), s(0.3));
    ctx.fillStyle = cl(COL.tongue);
    ctx.fill();
  } else if (f === 'hurt' || f === 'alarmed') {
    ell(ctx, mx, my + s(0.3), s(0.6), s(0.75));
    ctx.fillStyle = cl(COL.mouth);
    ctx.fill();
  } else if (f === 'angry') {
    ctx.moveTo(mx - s(1), my + s(0.5));
    ctx.quadraticCurveTo(mx, my - s(0.2), mx + s(1), my + s(0.5));
    ctx.stroke();
  } else if (f === 'dead') {
    ctx.moveTo(mx - s(0.9), my);
    ctx.lineTo(mx + s(0.9), my);
    ctx.stroke();
    ell(ctx, mx + s(0.3), my + s(0.9), s(0.55), s(0.8));
    ctx.fillStyle = cl(COL.tongue);
    ctx.fill();
  } else {
    ctx.moveTo(mx - s(1), my);
    ctx.quadraticCurveTo(mx - s(0.5), my + s(0.7), mx, my + s(0.1));
    ctx.quadraticCurveTo(mx + s(0.5), my + s(0.7), mx + s(1), my);
    ctx.stroke();
  }
}

// ---------- His pink paws (over the base's) ----------
function paw(ctx, a, mode, K, k) {
  if (mode === 'line') return;
  const Lg = a.bk.legs[k];
  const s = K.sc;
  const pw = s(K.P.paw.w);
  const ph = s(K.P.paw.h);
  const c = Math.cos(Lg.rot);
  const sn = Math.sin(Lg.rot);
  const cx = Lg.P[0] + pw * 0.14 * c - ph * 0.06 * sn;
  const cy = Lg.P[1] + pw * 0.14 * sn + ph * 0.06 * c;
  ell(ctx, cx, cy, pw * 0.48, ph * 0.46, Lg.rot);
  ctx.fillStyle = K.colour(a, k.endsWith('F') ? '#e0a0b6' : '#f4b8ca');
  ctx.fill();
  ell(ctx, cx - pw * 0.1, cy - ph * 0.15, pw * 0.22, ph * 0.16, Lg.rot);
  ctx.fillStyle = K.tint(a, '#ffffff', 0.4);
  ctx.fill();
}

// ---------- His watchman's cape: navy over his shoulders, a gold trim along its hem ----------
// (over his shoulders and back, behind his big head: its front edge tucked under his chin)
const CAPE = [[8.6, -8.2, 0, 0, 0.8], [4.2, -9.6, 0, 0, 1], [-0.6, -9.3, 0, 0, 0.3], [-4.2, -8.8, 0, 0, 0.05], [-5.4, -5, 0, 0, 0], [-3.8, -1.2, 0, 0, 0], [1, 0.4, 0, 0, 0], [6, 0, 0.3, 0, 0], [9.6, -3.4, 0.3, 0, 0]];
function cape(ctx, a, mode, K) {
  const sk = a.bk;
  const pts = CAPE.map((p) => sk.bodyPt(p));
  // (rounded: corner cutting)
  let q = pts;
  for (let k = 0; k < 2; k++) {
    const o = [];
    for (let i = 0; i < q.length; i++) {
      const p0 = q[i];
      const p1 = q[(i + 1) % q.length];
      o.push([p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25], [p0[0] * 0.25 + p1[0] * 0.75, p0[1] * 0.25 + p1[1] * 0.75]);
    }
    q = o;
  }
  K.poly(ctx, q);
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  ctx.fillStyle = K.colour(a, COL.cape);
  ctx.fill();
  ctx.save();
  K.poly(ctx, q);
  ctx.clip();
  K.glow(ctx, sk.bodyPt([3.6, -7, 0, 0, 0.8]), K.sc(4.2), 0.7, COL.capeLt);
  K.glow(ctx, sk.bodyPt([-2, 0, 0, 0, 0]), K.sc(3.6), 0.6, COL.capeDk);
  ctx.restore();
  // the gold trim along its hem
  const hem = [pts[4], pts[5], pts[6], pts[7], pts[8]];
  ctx.beginPath();
  ctx.moveTo(...hem[0]);
  for (let i = 1; i < hem.length - 1; i++) ctx.quadraticCurveTo(...hem[i], (hem[i][0] + hem[i + 1][0]) / 2, (hem[i][1] + hem[i + 1][1]) / 2);
  ctx.lineTo(...hem[hem.length - 1]);
  ctx.strokeStyle = K.colour(a, COL.trim);
  ctx.lineWidth = K.sc(1);
  ctx.lineCap = 'round';
  ctx.stroke();
  // a round gold clasp at his chest, a glint on it
  const cp = sk.bodyPt([9.2, -5.4, 0.2, 0, 0.3]);
  ell(ctx, cp[0], cp[1], K.sc(1.3), K.sc(1.3));
  ctx.fillStyle = K.colour(a, COL.trim);
  ctx.fill();
  ctx.strokeStyle = K.colour(a, COL.trimDk);
  ctx.lineWidth = K.sc(0.35);
  ctx.stroke();
  ell(ctx, cp[0] - K.sc(0.4), cp[1] - K.sc(0.4), K.sc(0.45), K.sc(0.35));
  ctx.fillStyle = '#fff6d0';
  ctx.fill();
}

// ---------- The gold bell near the tip of his tail ----------
function bell(ctx, a, mode, K) {
  const T = a.bk.tail;
  const n = T.length;
  const p = T[n - 2];
  const q = T[n - 1];
  const s = K.sc;
  const ring = a.dd?.ring ?? 0;
  ctx.translate(p[0], p[1] + s(1.4));
  ctx.rotate(Math.sin((a.t ?? 0) * 26) * 0.5 * ring + (a.dd?.swing ?? 0) * 0.3);
  void q;
  // (hung on a little loop, swinging)
  ctx.beginPath();
  ctx.moveTo(-s(2.3), s(3.4));
  ctx.quadraticCurveTo(-s(2.4), s(0.2), 0, s(0));
  ctx.quadraticCurveTo(s(2.4), s(0.2), s(2.3), s(3.4));
  ctx.quadraticCurveTo(s(2.8), s(4), 0, s(4.1));
  ctx.quadraticCurveTo(-s(2.8), s(4), -s(2.3), s(3.4));
  ctx.closePath();
  if (mode === 'line') {
    K.edge(ctx);
    return;
  }
  ctx.fillStyle = K.colour(a, COL.bell);
  ctx.fill();
  K.glow(ctx, [-s(0.8), s(1.4)], s(1.6), 0.9, COL.bellLt);
  ctx.fillStyle = K.colour(a, COL.bellDk);
  ctx.fillRect(-s(2.4), s(3.2), s(4.8), s(0.5));
  ell(ctx, 0, s(4.3), s(0.6), s(0.5));
  ctx.fill();
}

const LOOK = {
  // (the chunky little tiger cub's build, round and soft; his own head, ears and long possum's tail)
  kind: 'tigercub',
  P: {
    head: { skull: [0, 0, 11, 10.2], cheek: [-1.4, 4, 8.6, 6.4], muzzle: [8.6, 3.2, 3.6, 2.6], chin: [7, 5.4, 2.2, 1.4], nose: [11.6, 2, 1.1], whiskers: 0 },
    ears: { kind: 'round', near: [-0.8, -9], far: [-4.8, -8.4], w: 7.6, h: 7, tilt: 0.1 },
    tail: { root: [-13.4, -4.8], n: 9, seg: 3, w: [3.4, 2], base: -112, curl0: -2, curl1: 50, tip: 0 },
  },
  C: { lt: '#f0edf8', base: '#d8d4e4', sh: '#bab4ca', deep: '#9c96ae', nose: COL.nose, mouth: COL.mouth },
  CE: { base: '#968ea8', sh: '#827a96', inner: '#f6b4c8', innerFar: '#d898ae' },
  ink: INK,
  noClaws: true,
  face,
  over: {
    body: cape,
    tail: bell,
    hindF: (ctx, a, mode, K) => paw(ctx, a, mode, K, 'hindF'),
    foreF: (ctx, a, mode, K) => paw(ctx, a, mode, K, 'foreF'),
    hindN: (ctx, a, mode, K) => paw(ctx, a, mode, K, 'hindN'),
    foreN: (ctx, a, mode, K) => paw(ctx, a, mode, K, 'foreN'),
  },
  // His act (30 s) and his fight's looks, over the base's channels (x, lift, hop, pitch, arch, hipLift, crouch, sit,
  // lie, loaf, groom, reach, fly, neck, head, jaw, ears, tailUp, tailRaise, tailDrop, tailCurl, puff, flick, fpX, fpY).
  pose: (m, a, out, K, mv, mt) => {
    const d = { face: null, ring: 0, look: 0, swing: 0, fx: null };
    a.dd = d;
    const st = a.mo.rig;
    const dt = clamp(a.dt ?? 0, 0, 0.1);
    const now = a.now ?? 0;
    const dead = m.hp <= 0;
    const hurt = (a.hurtAgo ?? 9) < 0.45;
    const fighting = (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3;
    const go = (pose, w) => {
      if (w > 0.001) for (const [k, v] of Object.entries(pose)) out[k] = (out[k] ?? 0) + (v - (out[k] ?? 0)) * w;
    };
    // Bell Bonk: the base's swipe made his own: no paws, his tail swung up over his back and the bell clonked
    // down in front of him
    if (mv && mv === K.moves.swipe) {
      const wind = hold(mt, -0.2, -0.1, -0.02, 0.03);
      const hit = hold(mt, -0.02, 0.05, 0.3, 0.55);
      go({ fpX: 0, fpY: 0, pitch: -8 * wind + 8 * hit, crouch: 0.3 * wind, tailUp: -55 * wind + 38 * hit, tailCurl: -20 * wind + 40 * hit, tailRaise: Math.max(wind, hit), head: -6 * hit, jaw: 0.2 * hit }, 1);
      d.face = hit > 0.3 ? 'angry' : 'alarmed';
      d.swing = hit - wind;
      d.ring = hit;
      if (mt > 0.04 && mt < 0.4) d.fx = { kind: 'bonk', u: mt };
    } else if (mv) d.face = 'angry';
    d.face = dead ? 'dead' : hurt ? 'hurt' : d.face ?? (fighting ? 'angry' : null);
    const want = dead || hurt || mv || fighting || m.pose || m.cine ? 0 : clamp((a.calm ?? 1) * (1 - clamp(a.walkW ?? 0, 0, 1)), 0, 1);
    st.ddW = Number.isFinite(st.ddW) ? st.ddW + (want - st.ddW) * Math.min(1, dt * (want < st.ddW ? 9 : 4)) : want;
    const calm = st.ddW;
    if (calm < 0.02) {
      if (m.ddMood) d.face = m.ddMood;
      return;
    }
    const t = a.t ?? 0;
    // (dev pages: m.ddAct = lu shows that moment of the act)
    const lu = m.ddAct ?? (((t + (m.uid % 5) * 3.6) % 30) + 30) % 30;
    // on watch: head up, looking one way, then the other, ears up
    const watch = hold(lu, 0.6, 1.2, 6.2, 6.8) * calm;
    const look = Math.sin((lu - 1.2) * 1.4);
    go({ neck: -10, head: -4 + look * 6, ears: 0.8 }, watch);
    if (watch > 0.4) {
      d.look = look;
      d.face = 'nervous';
    }
    // a creak: he jumps, fur puffed, and rings his bell like mad; then a sheepish settle
    const jump = hold(lu, 8, 8.1, 8.4, 8.7) * calm;
    const ring = hold(lu, 8.3, 8.5, 10.4, 10.9) * calm;
    go({ hop: 0.14 * jump, arch: 14 * jump, puff: 1 * Math.max(jump, ring * 0.6), ears: -0.6 * jump, tailCurl: Math.sin(lu * 22) * 24 * ring, neck: -6 * ring }, Math.max(jump, ring));
    if (jump + ring > 0.3) {
      d.face = lu < 10.4 ? 'alarmed' : 'nervous';
      d.ring = ring;
      if (ring > 0.3) d.fx = { kind: 'ring', u: lu - 8.3 };
    }
    // polishing his bell: sat up, the tail brought round in front, his paw rubbing it
    const pol = hold(lu, 14, 14.8, 19.4, 20.2) * calm;
    go({ sit: 1, tailCurl: 110, tailUp: 40, neck: 10, head: 14, fpX: 0.5 + Math.sin(lu * 12) * 0.2 * (lu < 19 ? 1 : 0), fpY: 0.5 }, pol);
    if (pol > 0.4) {
      d.face = lu < 18.6 ? 'nervous' : 'happy';
      if (lu > 18.4 && lu < 19.6) d.fx = { kind: 'shine', u: lu - 18.4 };
    }
    // a big yawn and a slow blink
    const yawn = hold(lu, 24, 24.6, 26, 26.6) * calm;
    go({ jaw: 1, neck: -14, head: -16, ears: -0.4, pitch: -3 }, yawn);
    if (yawn > 0.4) d.face = 'blink';
    // (dev pages: m.ddMood shows one face)
    if (m.ddMood) d.face = m.ddMood;
  },
  // His extras, no words: a little ring of sound off the bell, a bump where the bell lands, a twinkle on it.
  fx: (ctx, m, a, K) => {
    const d = a.dd;
    const sk = a.bk;
    if (!d?.fx || !sk || m.hp <= 0) return;
    const T = sk.tail;
    const b = T[T.length - 2];
    const s = K.sc;
    const u = d.fx.u;
    if (d.fx.kind === 'ring') {
      for (let i = 0; i < 2; i++) {
        const k = ((u * 1.6 + i * 0.5) % 1);
        ctx.save();
        ctx.globalAlpha *= (1 - k) * 0.7;
        ctx.strokeStyle = '#fff2b8';
        ctx.lineWidth = s(0.7);
        ctx.beginPath();
        ctx.arc(b[0], b[1] + s(3), s(3 + k * 6), -2.6, -0.5);
        ctx.stroke();
        ctx.restore();
      }
    } else if (d.fx.kind === 'bonk') {
      const k = clamp(u / 0.3, 0, 1);
      // (motion arcs trailing the bell as the tail whips over)
      if (u < 0.22) {
        ctx.save();
        ctx.globalAlpha *= (1 - u / 0.22) * 0.8;
        ctx.strokeStyle = '#ffffff';
        ctx.lineCap = 'round';
        for (let i = 0; i < 3; i++) {
          ctx.lineWidth = s(0.9 - i * 0.2);
          ctx.beginPath();
          ctx.arc(b[0] - s(4), b[1] + s(8), s(7 + i * 2.2), -2.9, -1.9);
          ctx.stroke();
        }
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha *= 1 - k;
      ctx.strokeStyle = '#fff2b8';
      ctx.lineWidth = s(0.8);
      for (let i = 0; i < 5; i++) {
        const an = -Math.PI / 2 + (i - 2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(b[0] + Math.cos(an) * s(3 + k * 2), b[1] + s(4) + Math.sin(an) * s(3 + k * 2));
        ctx.lineTo(b[0] + Math.cos(an) * s(5 + k * 4), b[1] + s(4) + Math.sin(an) * s(5 + k * 4));
        ctx.stroke();
      }
      ctx.restore();
    } else if (d.fx.kind === 'shine') {
      const k = Math.sin(Math.PI * clamp(u / 1.2, 0, 1));
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha *= k;
      ctx.translate(b[0] + s(1.4), b[1] + s(2));
      ctx.beginPath();
      const r = s(2.4) * k;
      ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(0, 0, r, 0);
      ctx.quadraticCurveTo(0, 0, 0, r);
      ctx.quadraticCurveTo(0, 0, -r, 0);
      ctx.quadraticCurveTo(0, 0, 0, -r);
      ctx.fill();
      ctx.restore();
    }
  },
};

const D = dressedCat(LOOK);
export const DUDLEY = {
  art: { ...D.art, noHop: true, ownFall: true },
  w: Math.round(D.w),
  h: Math.round(D.h),
  speed: D.speed,
};
