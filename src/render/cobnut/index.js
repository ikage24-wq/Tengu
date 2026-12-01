// Cobnut the Acorn Keykeeper (2026-12-01, Mother Alder's minion in the Root Gate; concept: tv/minion-concepts.jpg,
// the Root Gate's first panel). The keeper of the Root Gate's keys: a plump rusty squirrel who never lets go of his
// favourite acorn and jingles the key ring on his belt to show everyone how important he is. (The Root Gate's keys drop
// from him: world/dungeon.js.) Glossy bead eyes in cream eye-rings, a cream muzzle and belly, tall tufted ears, a huge
// curling tail with a pale stripe, a little green leaf neckerchief, a brown belt with a gold ring of keys at his hip;
// he sits up hugging a big acorn. He moves on his own copy of the rodent base (rodentbase.js, its squirrel: the bounds,
// the springs, the moves), dressed here. Cute first: bead eyes, soft shapes, rosy cheeks.
//   faces   calm (rest), happy (^ ^), angry (brows knit), hurt (> <), proud, blink, dead (X eyes)
//   idle    a 30 s act, sat up with his acorn: jingling his keys proudly; polishing his acorn on his tummy; a nibble of
//           it (just a little one); a big fluff of his tail
//   fight   Acorn Bonk (the base's bite made his own: the acorn raised over his head and brought down on you) and Tail
//           Swat (the base's tail whip), in turn
import { dressedRodent } from './rodentbase.js';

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
const lerp2 = (p, q, u) => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];
const INK = '#6a3622';
const COL = {
  lash: '#3a2018', brow: '#7a3e22', ring: '#fbe8c8', cream: '#fbe6c6', creamSh: '#ecc9a0', blush: '#ff9a8a',
  mouth: '#6e3226', tongue: '#f08a9a', leaf: '#7cb55a', leafLt: '#a6d47e', leafDk: '#4e8a3a',
  belt: '#6a3e26', beltLt: '#8a5636', gold: '#f2c45a', goldDk: '#c4922e', key: '#d8a840',
  acorn: '#c88a4a', acornLt: '#e8b070', acornDk: '#9a6232', cap: '#7a5232', capLt: '#9a6c44', capDk: '#5a3a22',
};

// ---------- His face, in the head's frame (side on, his nose to the right) ----------
const faceOf = (a) => a.cb?.face ?? ((((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.43) % 4.6) < 0.12 ? 'blink' : 'calm');
const EYES = { near: [3.8, -1.4, 2.2, 2.5], far: [-0.4, -1.4, 1.6, 2.3] };
function eye(ctx, a, K, x, y, rx, ry, f, near) {
  const s = K.sc;
  const cl = (c) => K.colour(a, c);
  // the cream eye-ring round it, always
  ell(ctx, x, y, rx + s(0.8), ry + s(0.8));
  ctx.fillStyle = cl(COL.ring);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (f === 'happy' || f === 'blink' || f === 'dead' || f === 'hurt' || f === 'proud') {
    ctx.strokeStyle = cl(COL.lash);
    ctx.lineWidth = s(0.6);
    ctx.beginPath();
    if (f === 'happy' || f === 'proud') {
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
  const lk = (a.cb?.look ?? 0) * rx * 0.2;
  // the glossy bead: dark, lighter low down, a big round glint and a small one
  const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
  g.addColorStop(0, cl('#1e1210'));
  g.addColorStop(0.65, cl('#30201a'));
  g.addColorStop(1, cl('#5c3c30'));
  ell(ctx, x + lk, y, rx, ry);
  ctx.fillStyle = g;
  ctx.fill();
  ell(ctx, x + lk - rx * 0.3, y - ry * 0.34, rx * 0.4, ry * 0.36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ell(ctx, x + lk + rx * 0.36, y + ry * 0.4, rx * 0.17, ry * 0.15);
  ctx.fill();
}
function face(ctx, a, sk, K) {
  const s = K.sc;
  const f = faceOf(a);
  const cl = (c) => K.colour(a, c);
  const [mx, my, mrx, mry] = K.P.head.muzzle;
  // his green leaf neckerchief: a band round the bottom of his head, its leafy knot at the back
  const ky = K.P.head.skull[1] * 0.86;
  ctx.beginPath();
  ctx.moveTo(s(-6.6), s(ky - 2.2));
  ctx.quadraticCurveTo(s(-2), s(ky + 1.6), s(3.4), s(ky + 0.4));
  ctx.lineTo(s(3), s(ky - 1.2));
  ctx.quadraticCurveTo(s(-2), s(ky - 0.2), s(-6.2), s(ky - 3.8));
  ctx.closePath();
  ctx.fillStyle = cl(COL.leaf);
  ctx.fill();
  ctx.strokeStyle = cl(COL.leafDk);
  ctx.lineWidth = s(0.35);
  ctx.stroke();
  for (const [dx, dy, r] of [[-7, -2.6, 0.5], [-7.4, -0.6, -0.5]]) {
    ctx.save();
    ctx.translate(s(dx), s(ky + dy));
    ctx.rotate(r);
    ctx.beginPath();
    ctx.moveTo(0, -s(1.2));
    ctx.quadraticCurveTo(-s(2.6), 0, 0, s(1.2));
    ctx.quadraticCurveTo(s(1.2), 0, 0, -s(1.2));
    ctx.fillStyle = cl(COL.leafLt);
    ctx.fill();
    ctx.strokeStyle = cl(COL.leafDk);
    ctx.stroke();
    ctx.restore();
  }
  // the cream muzzle and chin (over the base's)
  ell(ctx, s(mx + 0.2), s(my + 0.3), s(mrx + 0.3), s(mry + 0.2));
  ctx.fillStyle = cl(COL.cream);
  ctx.fill();
  // rosy cheeks
  ell(ctx, s(2.6), s(2.8), s(1.5), s(0.85));
  ctx.fillStyle = K.tint(a, COL.blush, f === 'happy' || f === 'angry' || f === 'proud' ? 0.6 : 0.42);
  ctx.fill();
  for (const [k, [x, y, rx, ry]] of Object.entries(EYES)) eye(ctx, a, K, s(x), s(y), s(rx), s(ry), f, k === 'near');
  // brows when cross or hurt
  const tilt = { angry: 0.5, hurt: -0.45 }[f];
  if (tilt !== undefined) {
    ctx.strokeStyle = cl(COL.brow);
    ctx.lineWidth = s(0.65);
    ctx.lineCap = 'round';
    for (const [x, y, w, side] of [[3.9, -5.2, 1.4, 1], [-0.3, -5, 1, -1]]) {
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
  // the nose: a soft dark round at the tip of his muzzle, a glint
  const [nx, ny, nr] = K.P.head.nose;
  ell(ctx, s(nx), s(ny), s(nr * 1.1), s(nr * 0.85));
  ctx.fillStyle = cl('#4a2a20');
  ctx.fill();
  ell(ctx, s(nx - nr * 0.35), s(ny - nr * 0.3), s(nr * 0.35), s(nr * 0.22));
  ctx.fillStyle = cl('#8a5a4a');
  ctx.fill();
  // the mouth: a little "w"; open and happy, a frown, open when hurt, a line when beaten
  const wx = s(mx + 1.6);
  const wy = s(my + 1.6);
  ctx.strokeStyle = cl(COL.mouth);
  ctx.lineWidth = s(0.4);
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (f === 'happy' || f === 'hurt') {
    ctx.moveTo(wx - s(1), wy - s(0.1));
    ctx.quadraticCurveTo(wx, wy + s(1.5), wx + s(1), wy - s(0.1));
    ctx.closePath();
    ctx.fillStyle = cl(COL.mouth);
    ctx.fill();
    ell(ctx, wx, wy + s(0.6), s(0.45), s(0.25));
    ctx.fillStyle = cl(COL.tongue);
    ctx.fill();
  } else if (f === 'angry') {
    ctx.moveTo(wx - s(1), wy + s(0.5));
    ctx.quadraticCurveTo(wx, wy - s(0.2), wx + s(1), wy + s(0.5));
    ctx.stroke();
  } else if (f === 'dead') {
    ctx.moveTo(wx - s(0.9), wy);
    ctx.lineTo(wx + s(0.9), wy);
    ctx.stroke();
  } else {
    ctx.moveTo(wx - s(1), wy);
    ctx.quadraticCurveTo(wx - s(0.5), wy + s(0.7), wx, wy + s(0.1));
    ctx.quadraticCurveTo(wx + s(0.5), wy + s(0.7), wx + s(1), wy);
    ctx.stroke();
  }
}

// ---------- His cream belly and the stripe down his tail ----------
function belly(ctx, a, mode, K) {
  if (mode === 'line') return;
  const sk = a.bk;
  ctx.save();
  K.bodyPath(ctx, a);
  ctx.clip();
  const c = sk.at([2, 3.4]);
  const g = ctx.createRadialGradient(c[0], c[1], 0, c[0], c[1], K.sc(7));
  g.addColorStop(0, K.colour(a, COL.cream));
  g.addColorStop(0.6, K.tint(a, COL.cream, 0.85));
  g.addColorStop(1, K.tint(a, COL.cream, 0));
  ctx.fillStyle = g;
  ctx.fillRect(c[0] - K.sc(8), c[1] - K.sc(8), K.sc(16), K.sc(16));
  ctx.restore();
}

// ---------- His belt and his ring of keys (over his body) ----------
function belt(ctx, a, mode, K) {
  if (mode === 'line') return;
  const sk = a.bk;
  const s = K.sc;
  ctx.save();
  K.bodyPath(ctx, a);
  ctx.clip();
  const top = sk.at([-3.6, -8.6]);
  const mid = sk.at([-2.2, -1]);
  const bot = sk.at([-1.6, 7.4]);
  ctx.beginPath();
  ctx.moveTo(...top);
  ctx.quadraticCurveTo(...mid, ...bot);
  ctx.strokeStyle = K.colour(a, COL.belt);
  ctx.lineWidth = s(2.4);
  ctx.stroke();
  ctx.strokeStyle = K.colour(a, COL.beltLt);
  ctx.lineWidth = s(0.5);
  ctx.stroke();
  ctx.restore();
  // the gold ring low at his hip and three keys hanging off it, swinging
  const r = sk.at([-1.4, 3]);
  const sw = a.cb?.jingle ?? 0;
  for (let i = 0; i < 3; i++) {
    const an = Math.PI / 2 + (i - 1) * 0.62 + sw * (0.5 + i * 0.12);
    const p0 = [r[0] + Math.cos(an) * s(1.4), r[1] + Math.sin(an) * s(1.4)];
    const p1 = [r[0] + Math.cos(an) * s(3.5), r[1] + Math.sin(an) * s(3.5)];
    ctx.strokeStyle = K.colour(a, i === 1 ? COL.gold : COL.key);
    ctx.lineWidth = s(0.75);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(...p0);
    ctx.lineTo(...p1);
    ctx.stroke();
    // (each key's bit, a little notch at its end)
    ctx.beginPath();
    ctx.moveTo(...p1);
    ctx.lineTo(p1[0] + Math.cos(an - Math.PI / 2) * s(1), p1[1] + Math.sin(an - Math.PI / 2) * s(1));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(r[0], r[1], s(1.6), 0, TAU);
  ctx.arc(r[0], r[1], s(0.9), 0, TAU, true);
  ctx.fillStyle = K.colour(a, COL.gold);
  ctx.fill('evenodd');
  ctx.strokeStyle = K.colour(a, COL.goldDk);
  ctx.lineWidth = s(0.25);
  ctx.stroke();
}
// ---------- His big acorn: hugged in his paws, or held in his mouth as he bounds along ----------
function acorn(ctx, a, mode, K) {
  if (mode === 'line') return;
  const sk = a.bk;
  const s = K.sc;
  const up = clamp((sk.hk - 0.2) / 0.65, 0, 1);
  const pa = sk.legs.foreN.P;
  const pf = sk.legs.foreF.P;
  const inPaws = lerp2(pa, pf, 0.4);
  // (hugged low on his tummy, his paws round it; carried in his mouth as he bounds)
  // (Acorn Bonk: worn on top of his head like a helmet, for a headbutt)
  // (it glides from one place to the next, never jumps: eased weights for paws and helmet)
  const ease = (x) => x * x * (3 - 2 * x);
  const hw = ease(clamp(a.cb?.helm ?? 0, 0, 1));
  const uw = ease(up);
  const low = [sk.mouth[0] + s(1.2), sk.mouth[1] + s(0.8)];
  const paws = [inPaws[0] - s(0.2), inPaws[1] + s(0.9)];
  const head = sk.headPt([1.4, -K.P.head.skull[1] - 2.2]);
  const held = lerp2(low, paws, uw);
  const at = lerp2(held, head, hw);
  const big = 0.62 + 0.38 * uw + (0.95 - (0.62 + 0.38 * uw)) * hw;
  const r = s(3.3) * big;
  ctx.save();
  ctx.translate(...at);
  ctx.rotate((a.cb?.spin ?? 0) * (1 - hw) + sk.ha * hw);
  // the nut
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 0.86, r * 1.02, 0, 0, TAU);
  const g = ctx.createLinearGradient(-r, 0, r, 0);
  g.addColorStop(0, K.colour(a, COL.acornLt));
  g.addColorStop(0.6, K.colour(a, COL.acorn));
  g.addColorStop(1, K.colour(a, COL.acornDk));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = K.colour(a, INK);
  ctx.lineWidth = s(0.45);
  ctx.stroke();
  ell(ctx, -r * 0.32, r * 0.1, r * 0.2, r * 0.42, -0.2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
  // its cap, criss-crossed, and its little stem
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.42, r * 1.08, r * 0.62, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(r * 1.1, -r * 0.2, 0, -r * 0.18);
  ctx.quadraticCurveTo(-r * 1.1, -r * 0.2, -r * 1.08, -r * 0.42);
  ctx.closePath();
  ctx.fillStyle = K.colour(a, COL.cap);
  ctx.fill();
  ctx.strokeStyle = K.colour(a, INK);
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = K.colour(a, COL.capDk);
  ctx.lineWidth = s(0.3);
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath();
    ctx.moveTo(i * r * 0.36 - r * 0.5, -r);
    ctx.lineTo(i * r * 0.36 + r * 0.5, 0);
    ctx.moveTo(i * r * 0.36 + r * 0.5, -r);
    ctx.lineTo(i * r * 0.36 - r * 0.5, 0);
    ctx.stroke();
  }
  ctx.restore();
  ctx.strokeStyle = K.colour(a, COL.capDk);
  ctx.lineWidth = s(0.6);
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.98);
  ctx.quadraticCurveTo(r * 0.1, -r * 1.3, r * 0.35, -r * 1.4);
  ctx.stroke();
  // his little paws round its sides, hugging it (only when he's holding it up)
  const pk = clamp((uw * (1 - hw) - 0.3) / 0.4, 0, 1);
  if (pk > 0.01) {
    for (const sx of [-1, 1]) {
      ell(ctx, sx * r * 0.86, r * 0.1, r * 0.34 * pk, r * 0.42 * pk, sx * 0.4);
      ctx.fillStyle = K.colour(a, sx < 0 ? K.C.sh : K.C.base);
      ctx.fill();
      ctx.strokeStyle = K.colour(a, INK);
      ctx.lineWidth = s(0.4);
      ctx.stroke();
    }
  }
  ctx.restore();
}

const LOOK = {
  kind: 'squirrel',
  // (his own nut is the big acorn drawn here; the base's little thrown nut never shows)
  P: { nut: 'none' },
  C: { lt: '#f6c896', base: '#d8783e', sh: '#b85e2c', deep: '#8e4422', guide: '#d8783e', nose: '#4a2a20', inner: '#f2b8a4', tooth: '#ffffff', mouth: COL.mouth },
  ink: INK,
  face,
  over: {
    body: (ctx, a, mode, K) => {
      belly(ctx, a, mode, K);
      belt(ctx, a, mode, K);
    },
    // (the acorn over his held-up paws, his own little paws drawn round its sides)
    hands: acorn,
  },
  // His act (30 s) and his fight's looks, over the base's channels (x, lift, hop, pitch, crouch, curl, sit, ball, free,
  // flop, head, reach, jaw, nose, cheeks, ears, hold, wash, throwArm, tailUp, swish).
  pose: (m, a, out, K, mv, mt) => {
    const c = { face: null, look: 0, jingle: Math.sin((a.t ?? 0) * 2.3) * 0.08, spin: 0, flutter: Math.sin((a.t ?? 0) * 3) };
    a.cb = c;
    const st = a.mo.rig;
    const dt = clamp(a.dt ?? 0, 0, 0.1);
    const now = a.now ?? 0;
    const t = a.t ?? 0;
    const dead = m.hp <= 0;
    const hurt = (a.hurtAgo ?? 9) < 0.45;
    const walkW = clamp(a.walkW ?? 0, 0, 1);
    const fighting = (m.aggroUntil ?? 0) > now || now - (m.attackAt ?? -99) < 4 || (a.hurtAgo ?? 9) < 3;
    const go = (pose, k) => {
      if (k > 0.001) for (const [ch, v] of Object.entries(pose)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * k;
    };
    // standing about he sits up on his haunches, hugging his acorn (as in his concept)
    // (a move eases him up off his haunches and back down after, never a jump: st.cbMv follows it)
    st.cbMv = Number.isFinite(st.cbMv) ? st.cbMv + ((mv ? 1 : 0) - st.cbMv) * Math.min(1, dt * 9) : mv ? 1 : 0;
    const mvW = st.cbMv * st.cbMv * (3 - 2 * st.cbMv);
    if (!dead) go({ sit: 1, hold: 0.5, curl: 0.1, tailUp: 75 }, (1 - walkW) * (m.pose ? 0 : 1) * (1 - mvW));
    // Acorn Bonk: the base's bite made his own: sat up, the acorn raised high over his head, then brought down on you
    if (mv && mv === K.moves.bite) {
      // (the acorn popped on top of his head like a helmet; a lean back; then a headbutt, chin tucked, acorn first)
      const wind = hold(mt, -0.3, -0.1, -0.02, 0.04);
      const hit = hold(mt, -0.02, 0.06, 0.24, 0.45);
      go({ sit: 0, hold: 0, pitch: -8 * wind + 12 * hit, head: -14 * wind + 26 * hit, reach: -0.3 * wind + 0.5 * hit, crouch: 0.3 * wind, jaw: 0 }, mvW);
      c.helmGoal = mt < 0.45 ? 1 : 0;
      c.face = hit > 0.3 ? 'angry' : 'proud';
      if (mt > 0.02 && mt < 0.35) c.fx = { kind: 'bonk', u: mt };
    } else if (mv) c.face = 'angry';
    // (the acorn goes up onto his head and back down over a few frames: st.cbHelm follows the goal)
    st.cbHelm = Number.isFinite(st.cbHelm) ? st.cbHelm + ((c.helmGoal ?? 0) - st.cbHelm) * Math.min(1, dt * 12) : 0;
    c.helm = st.cbHelm;
    c.face = dead ? 'dead' : hurt ? 'hurt' : c.face ?? (fighting ? 'angry' : null);
    const want = dead || hurt || mv || fighting || m.pose || m.cine ? 0 : clamp((a.calm ?? 1) * (1 - walkW), 0, 1);
    st.cbW = Number.isFinite(st.cbW) ? st.cbW + (want - st.cbW) * Math.min(1, dt * (want < st.cbW ? 9 : 4)) : want;
    const calm = st.cbW;
    if (calm >= 0.02) {
      // (dev pages: m.cbAct = lu shows that moment of the act)
      const lu = m.cbAct ?? (((t + (m.uid % 5) * 3.6) % 30) + 30) % 30;
      // jingling his keys: a proud little bounce on his haunches, chin up, the keys swinging
      const jing = hold(lu, 0.8, 1.2, 5.4, 6) * calm;
      go({ hop: Math.abs(Math.sin((lu - 1.2) * 6)) * 0.06, head: -8, ears: 0.6 }, jing);
      if (jing > 0.4) {
        c.face = 'proud';
        c.jingle = Math.sin(lu * 12) * 0.9;
        c.fx = { kind: 'jingle', u: lu };
      }
      // polishing his acorn on his tummy, then holding it up to admire it
      const pol = hold(lu, 8.4, 8.9, 13.2, 13.8) * calm;
      const rub = lu < 11.6 ? Math.sin(lu * 14) : 0;
      go({ hold: 0.5 + 0.1 * rub, pitch: 4 * rub, head: lu < 11.6 ? 14 : -6 }, pol);
      if (pol > 0.4) {
        c.spin = rub * 0.25;
        c.face = lu < 11.6 ? 'calm' : 'happy';
        c.look = lu < 11.6 ? 0.4 : 0;
        if (lu > 11.6 && lu < 13) c.fx = { kind: 'shine', u: lu - 11.6 };
      }
      // a nibble of his acorn (just a little one)
      const nib = hold(lu, 16.4, 16.9, 20, 20.6) * calm;
      const ch = 0.5 - 0.5 * Math.cos(lu * 17);
      go({ hold: 1, head: 10 + ch * 2, jaw: ch * 0.6, cheeks: 0.3 + ch * 0.2, nose: 0.5 + 0.5 * Math.sin(lu * 30) }, nib);
      if (nib > 0.4) c.face = 'happy';
      // a big fluff of his tail
      const fl = hold(lu, 24, 24.4, 26, 26.6) * calm;
      go({ swish: Math.sin(lu * 9) * 1, tailUp: 20 }, fl);
      if (fl > 0.4) c.face = 'happy';
    }
    if (m.cbMood) c.face = m.cbMood;
  },
  // His extras, no words: little sparkles off his keys as they jingle, a bump where the acorn lands, a shine on it.
  fx: (ctx, m, a, K) => {
    const c = a.cb;
    const sk = a.bk;
    if (!c?.fx || !sk || m.hp <= 0) return;
    const s = K.sc;
    const twinkle = (x, y, r, al) => {
      if (al <= 0.01) return;
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.fillStyle = '#fff6c8';
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
      ctx.restore();
    };
    if (c.fx.kind === 'jingle') {
      const r = sk.at([-1.4, 8.6]);
      for (let i = 0; i < 2; i++) twinkle(r[0] - s(2) + i * s(4), r[1] + Math.sin(c.fx.u * 9 + i) * s(1), s(1.2), 0.5 + 0.5 * Math.sin(c.fx.u * 11 + i * 2));
    } else if (c.fx.kind === 'shine') {
      const p = lerp2(sk.legs.foreN.P, sk.legs.foreF.P, 0.4);
      twinkle(p[0] + s(1.4), p[1] - s(4), s(2.2) * Math.sin(Math.PI * clamp(c.fx.u / 1.4, 0, 1)), 1);
    } else if (c.fx.kind === 'bonk') {
      const p = sk.headPt([4, -K.P.head.skull[1] - 4]);
      const k = clamp(c.fx.u / 0.3, 0, 1);
      ctx.save();
      ctx.globalAlpha *= 1 - k;
      ctx.strokeStyle = '#fff2c8';
      ctx.lineWidth = s(0.8);
      ctx.lineCap = 'round';
      for (let i = 0; i < 5; i++) {
        const an = -Math.PI / 2 + (i - 2) * 0.5;
        ctx.beginPath();
        ctx.moveTo(p[0] + Math.cos(an) * s(2 + k * 2), p[1] + Math.sin(an) * s(2 + k * 2));
        ctx.lineTo(p[0] + Math.cos(an) * s(4 + k * 4), p[1] + Math.sin(an) * s(4 + k * 4));
        ctx.stroke();
      }
      ctx.restore();
    }
  },
};

const D = dressedRodent(LOOK);
export const COBNUT = {
  art: { ...D.art, noHop: true, ownFall: true },
  w: Math.round(D.w),
  h: Math.round(D.h),
  speed: D.speed,
};
