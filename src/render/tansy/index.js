// Tansy, the Ermine Apprentice on screen (2026-12-01, redrawn as her own character; Lady Chanterelle's minion in the
// Canopy Door). Lady Chanterelle's forager-in-training: a little white ermine who copies her mistress in everything,
// takes her digging very seriously and is a touch too proud of her trowel. She moves on her own copy of the creature
// base (rig.js; body.js `ermine`: a round soft body, narrow sloping shoulders, slim arms, short legs), dressed here;
// her head, ears and tail drawn here from scratch over the mannequin's (the shared face never used). Her concept:
// tv/minion-concepts.jpg, top left.
//   look    snow-white fur shaded lilac; small round ears with pink insides; a long white tail ending in the ermine's
//           dark plum tip; a moss-green apron in one piece (bib, waist tie, round hem) with a big U pocket and a
//           little chanterelle tag; her mistress's rust bow at her neck; a woven trug on her back with a golden
//           chanterelle peeking out; little brown boots; a tiny trowel in her near paw. Her own soft mauve outline on
//           the outer edge only, face bare.
//   eyes    shiny bead eyes (deep plum, a big glint and a small one), soft lilac brows that do her acting, a pink
//           nose on a white muzzle, a small "w" mouth, pink cheeks. Faces: calm, happy (^ ^), determined, angry,
//           excited, thinking, sniff, proud, worried, hurt (> <), dizzy (beaten). Eyes shut by squashing the bead,
//           then one frame's swap to the closed line (never a cross-fade).
//   idle    a 30 s act, only while calm: digging practice (bent over, scoop, scoop, a find, a proud nod); sniffing out
//           mushrooms (on her toes, nose twitching, then a point); copying Lady Chanterelle (a prim pose, nose up, a
//           curtsey that wobbles, a giggle); checking her trug (the chanterelle taken out, admired, put back).
//   walk    a quick bouncy forager's trot, the trowel held ready, the tail streaming and swaying.
//   fight   Trowel Poke (drawn back, then a jab) and Tail Flick (a spin, the tail whipped up and over) in turn.
//   moods   hurt: a flinch, ears flicked back, > <; low on health: worried, a sweat drop; beaten: sat down hard, the
//           trowel dropped, dizzy.
import { dressRig } from './rig.js';
import { TAU, clamp, mix, sstep, win, tone, ell, smooth, pen, glow, sparkle, star, dizzy, dust, sweat, leaf, spring } from './fx.js';

const INK = '#7c6a8c';
const FUR = ['#ffffff', '#f7f4fc', '#e4ddf0', '#c6bbdb'];
const TIP = ['#7a688f', '#55456e', '#3c3052'];
const PINK = '#f6bfd0';
const NOSE = '#ee86a2';
const BEAD = ['#4a3c5e', '#241b32', '#140e1e'];
const BROW = '#b4a6c8';
const APRON = ['#adc985', '#86a65c', '#6a8a44', '#4e6a32'];
const APRON_INK = '#4e6a32';
const BOW = ['#d8704e', '#b0462f', '#842e22'];
const WOOD = ['#d2a06a', '#ac7c4c', '#7c5434'];
const GOLD = ['#ffe28e', '#f4b93c', '#d48c22'];
const BOOT = ['#b98458', '#8e5e3c', '#6c442a'];
const STEEL = ['#ffffff', '#d6dbe6', '#a2aabe'];
// (her drawn size over the base's: a minion, a little smaller than the Manor's butler)
const BIG = 1.12;
const LW = 1.6 / BIG;

const paint = (ctx, a, mode, col, w = LW, ink = INK) => {
  if (mode === 'line') {
    pen(ctx, ink, w);
    ctx.stroke();
  } else {
    ctx.fillStyle = tone(a, col);
    ctx.fill();
  }
};
// Corner cutting: a closed run of points rounded, the shape kept close.
function chaikin(pts, n = 2) {
  let q = pts;
  for (let k = 0; k < n; k++) {
    const o = [];
    for (let i = 0; i < q.length; i++) {
      const p0 = q[i];
      const p1 = q[(i + 1) % q.length];
      o.push([p0[0] * 0.75 + p1[0] * 0.25, p0[1] * 0.75 + p1[1] * 0.25], [p0[0] * 0.25 + p1[0] * 0.75, p0[1] * 0.25 + p1[1] * 0.75]);
    }
    q = o;
  }
  return q;
}
function poly(ctx, pts) {
  ctx.beginPath();
  pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
  ctx.closePath();
}
// A tapering lock (the tail, a bow's tail): a chain of points and its widths, a rounded end.
function tube(pts, W, capK = 0.6) {
  const Lp = [];
  const Rp = [];
  for (let i = 0; i < pts.length; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[Math.min(pts.length - 1, i + 1)];
    const an = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
    const hw = W[i] / 2;
    Lp.push([pts[i][0] - Math.sin(an) * hw, pts[i][1] + Math.cos(an) * hw]);
    Rp.push([pts[i][0] + Math.sin(an) * hw, pts[i][1] - Math.cos(an) * hw]);
  }
  const n = pts.length - 1;
  const tan = Math.atan2(pts[n][1] - pts[n - 1][1], pts[n][0] - pts[n - 1][0]);
  const tip = [pts[n][0] + Math.cos(tan) * W[n] * capK, pts[n][1] + Math.sin(tan) * W[n] * capK];
  return chaikin([...Lp, tip, ...[...Rp].reverse()], 2);
}
const chain = (root, angs, Ls) => {
  const pts = [root];
  for (let i = 0; i < angs.length; i++) {
    const p = pts[i];
    pts.push([p[0] + Math.cos(angs[i]) * Ls[i], p[1] + Math.sin(angs[i]) * Ls[i]]);
  }
  return pts;
};
// A bone's frame in the base's kid-box units.
function enter(ctx, a, D, bone) {
  D.frame(ctx, a, bone);
  const p = D.J[D.PIV[bone]];
  ctx.scale(D.SC, D.SC);
  ctx.translate(-p[0], -p[1]);
}
// A point in a bone's kid-box units, where it is now in the rig's space.
const ptOf = (a, D, bone, p) => D.at(a, bone, [(p[0] - D.J[D.PIV[bone]][0]) * D.SC, (p[1] - D.J[D.PIV[bone]][1]) * D.SC]);

// ---------- Her head (kid units about her neck joint) ----------
const HS = 1;
const HO = [1, -15];
const headAt = (a, D, [u, v]) => {
  const n = D.J.neck;
  return ptOf(a, D, 'head', [n[0] + (HO[0] + u) * HS, n[1] + (HO[1] + v) * HS]);
};

// ---------- Her face (every part eased: an expression always passes through an in-between) ----------
// lid: the eyes shut (0 open .. 1 shut); shut: which closed shape; bt: the brows' tilt (+ knit, - worried); bu: their
// raise; mw/ms/mo: the mouth's width, smile, openness; tg: the tongue; bl: blush; big: the beads' size.
const FACES = {
  calm: { lid: 0, shut: 'happy', bt: 0, bu: 0, mw: 0.9, ms: 0.5, mo: 0, tg: 0, bl: 0.5, big: 1 },
  happy: { lid: 1, shut: 'happy', bt: -0.2, bu: 0.5, mw: 1.1, ms: 1, mo: 0.55, tg: 0.4, bl: 0.9, big: 1 },
  giggle: { lid: 1, shut: 'happy', bt: -0.3, bu: 0.6, mw: 1, ms: 1, mo: 0.4, tg: 0, bl: 1, big: 1 },
  proud: { lid: 1, shut: 'happy', bt: 0.1, bu: 0.4, mw: 1, ms: 0.9, mo: 0, tg: 0, bl: 0.8, big: 1 },
  determined: { lid: 0, shut: 'happy', bt: 0.7, bu: -0.2, mw: 0.8, ms: 0.15, mo: 0, tg: 0, bl: 0.5, big: 0.95 },
  angry: { lid: 0, shut: 'happy', bt: 1, bu: -0.4, mw: 1, ms: -0.6, mo: 0.45, tg: 0, bl: 0.6, big: 0.92 },
  shout: { lid: 0, shut: 'happy', bt: 0.8, bu: 0, mw: 1.1, ms: 0.2, mo: 1, tg: 0.3, bl: 0.7, big: 0.95 },
  excited: { lid: 0, shut: 'happy', bt: -0.2, bu: 0.8, mw: 1.1, ms: 0.9, mo: 0.6, tg: 0.3, bl: 1, big: 1.12 },
  thinking: { lid: 0, shut: 'happy', bt: -0.4, bu: 0.5, mw: 0.5, ms: 0, mo: 0.25, tg: 0, bl: 0.5, big: 1 },
  sniff: { lid: 1, shut: 'sleep', bt: -0.1, bu: 0.3, mw: 0.6, ms: 0.4, mo: 0, tg: 0, bl: 0.7, big: 1 },
  worried: { lid: 0, shut: 'happy', bt: -0.9, bu: 0.4, mw: 0.7, ms: -0.5, mo: 0.15, tg: 0, bl: 0.6, big: 0.95 },
  hurt: { lid: 1, shut: 'squeeze', bt: -0.6, bu: 0.2, mw: 0.9, ms: -0.6, mo: 0.55, tg: 0, bl: 0.8, big: 1 },
  dizzy: { lid: 1, shut: 'dizzy', bt: -0.4, bu: 0.3, mw: 0.8, ms: -0.3, mo: 0.4, tg: 0.7, bl: 0.5, big: 1 },
};
const KEYS = ['lid', 'bt', 'bu', 'mw', 'ms', 'mo', 'tg', 'bl', 'big'];
const EYE = { y: -1.4, dx: 6, w: 3.3, h: 3.7 };

// One eye: a shiny bead. side -1 the far one, +1 the near one. Shutting squashes the bead flat; past that, the
// closed line of her mood is swapped in (one frame, never a cross-fade).
function eye(ctx, a, x, y, side, f, look) {
  const t = a.t ?? 0;
  const blink = f.lid < 0.5 ? win((t + (a.tsUid ?? 0) * 0.9) % 4.7, 4.25, 4.34, 4.42, 4.55) : 0;
  const L = Math.max(f.lid, blink);
  const open = 1 - L;
  const w = EYE.w * f.big;
  const h = EYE.h * f.big;
  if (open < 0.22) {
    const s = blink > f.lid ? 'blink' : f.shut;
    pen(ctx, tone(a, BEAD[1]), 0.95);
    ctx.beginPath();
    if (s === 'happy') {
      ctx.moveTo(x - w * 1.05, y + 0.9);
      ctx.quadraticCurveTo(x, y - h * 1.05, x + w * 1.05, y + 0.9);
    } else if (s === 'sleep') {
      ctx.moveTo(x - w * 1.05, y - 0.2);
      ctx.quadraticCurveTo(x, y + h * 0.75, x + w * 1.05, y - 0.2);
    } else if (s === 'squeeze') {
      ctx.moveTo(x + side * w * 1.1, y - 2.2);
      ctx.lineTo(x - side * w * 0.8, y + 0.1);
      ctx.lineTo(x + side * w * 1.1, y + 2.4);
    } else if (s === 'dizzy') {
      for (let i = 0; i <= 26; i++) {
        const an = (i / 26) * TAU * 2 + t * 4 * side;
        const r = (i / 26) * w * 1.05;
        const p = [x + Math.cos(an) * r, y + Math.sin(an) * r * 1.1];
        if (i) ctx.lineTo(...p);
        else ctx.moveTo(...p);
      }
    } else {
      // (a blink: a flat soft line)
      ctx.moveTo(x - w, y + 0.3);
      ctx.quadraticCurveTo(x, y + 0.9, x + w, y + 0.3);
    }
    ctx.stroke();
    return;
  }
  const ix = x + (look?.[0] ?? 0) * 0.7;
  const iy = y + (look?.[1] ?? 0) * 0.6;
  ctx.save();
  ctx.translate(ix, iy);
  ctx.scale(1, Math.max(0.12, open));
  // the bead: deep plum, lighter toward its lower edge (light through it), a fine dark rim
  const g = ctx.createLinearGradient(0, -h, 0, h);
  g.addColorStop(0, tone(a, BEAD[2]));
  g.addColorStop(0.6, tone(a, BEAD[1]));
  g.addColorStop(1, tone(a, BEAD[0]));
  ell(ctx, 0, 0, w, h);
  ctx.fillStyle = g;
  ctx.fill();
  // the glints: a big round one up at the back, a small one low at the front, a soft lower shine
  ell(ctx, -side * w * 0.32 - 0.2, -h * 0.38, w * 0.4, h * 0.36);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ell(ctx, side * w * 0.38, h * 0.42, w * 0.17, h * 0.15);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(0, h * 0.2, w * 0.7, h * 0.62, 0, 0.35, Math.PI - 0.35);
  pen(ctx, 'rgba(190,170,230,0.45)', 0.45);
  ctx.stroke();
  ctx.restore();
}
// A brow: a soft lilac comma over the eye, tilted and raised by her mood.
function brow(ctx, a, x, y, side, f) {
  ctx.save();
  ctx.translate(x, y - f.bu * 1.4);
  ctx.rotate(side * f.bt * 0.42);
  ctx.beginPath();
  ctx.moveTo(-2.4, 0.5);
  ctx.quadraticCurveTo(0, -1.1, 2.4, 0.4);
  pen(ctx, tone(a, BROW, 0.35 + 0.6 * Math.min(1, Math.abs(f.bt) + Math.abs(f.bu) * 0.5)), 1.05);
  ctx.stroke();
  ctx.restore();
}
// Her mouth under the nose: a small "w" at rest; opens, smiles and frowns by its numbers.
function mouth(ctx, a, x, y, f) {
  const w = 1.9 * f.mw;
  const cy = y - f.ms * 0.5;
  if (f.mo > 0.08) {
    const o = f.mo;
    ctx.beginPath();
    ctx.moveTo(x - w, cy);
    ctx.quadraticCurveTo(x, y + f.ms * 0.3 - o * 0.3, x + w, cy);
    ctx.quadraticCurveTo(x, y + f.ms * 0.7 + o * 2.6, x - w, cy);
    ctx.fillStyle = tone(a, '#a8506a');
    ctx.fill();
    ctx.save();
    ctx.clip();
    ell(ctx, x + 0.1, y + o * 2.1, w * 0.68, o * 0.95);
    ctx.fillStyle = tone(a, '#f48ca8');
    ctx.fill();
    ctx.restore();
    pen(ctx, tone(a, BEAD[1]), 0.55);
    ctx.stroke();
  } else {
    pen(ctx, tone(a, BEAD[1]), 0.6);
    ctx.beginPath();
    ctx.moveTo(x - w, cy - 0.2);
    ctx.quadraticCurveTo(x - w * 0.5, y + 0.9 + f.ms * 0.35, x, y - 0.1);
    ctx.quadraticCurveTo(x + w * 0.5, y + 0.9 + f.ms * 0.35, x + w, cy - 0.2);
    ctx.stroke();
  }
  if (f.tg > 0.05 && f.mo > 0.3) {
    ctx.save();
    ctx.globalAlpha *= f.tg;
    ell(ctx, x + 0.3, y + f.mo * 1.9, 0.9, 0.7);
    ctx.fillStyle = tone(a, '#f48ca8');
    ctx.fill();
    ctx.restore();
  }
}
// Her ears: small and round, set high on her head, pink inside; each flicks on its own spring.
function ear(ctx, a, mode, side) {
  const q = a.tsQ ?? {};
  const tx = (q.turn ?? 0.3) * 4;
  const ang = (a.tsEar ?? [0, 0])[side < 0 ? 0 : 1];
  const root = side < 0 ? [tx * 0.4 - 10.8, -10.4] : [tx * 0.8 + 10, -10.8];
  ctx.save();
  ctx.translate(...root);
  ctx.rotate(ang * side);
  const r = 4.5;
  ell(ctx, side * 1.2, -2.6, r, r * 0.94);
  paint(ctx, a, mode, side < 0 ? FUR[2] : FUR[1], LW / HS);
  if (mode === 'fill') {
    ell(ctx, side * 1.3, -2.3, r * 0.56, r * 0.52);
    ctx.fillStyle = tone(a, PINK);
    ctx.fill();
    glow(ctx, side * 1.6, -1.4, 2.2, '#ffa6c0', 0.5);
  }
  ctx.restore();
}
// Her skull: a soft round head, full cheeks low at the sides, a little narrower at the crown.
function skullPts() {
  const pts = [];
  for (let i = 0; i < 30; i++) {
    const an = (i / 30) * TAU - Math.PI / 2;
    const s = Math.sin(an);
    const c = Math.cos(an);
    const rx = 15.4 + Math.max(0, s) * 0.6 - Math.max(0, s - 0.55) * 6 - Math.max(0, -s - 0.6) * 1.6;
    const ry = s < 0 ? 15.4 : 14.4;
    pts.push([c * rx, s * ry]);
  }
  return pts;
}
function head(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'head');
  const n = D.J.neck;
  ctx.translate(n[0], n[1]);
  ctx.scale(HS, HS);
  ctx.translate(...HO);
  const q = a.tsQ ?? {};
  const f = a.tsF;
  const turn = q.turn ?? 0.3;
  const tx = turn * 4;
  // (both ears behind the skull's edge)
  ear(ctx, a, mode, -1);
  ear(ctx, a, mode, 1);
  smooth(ctx, skullPts());
  paint(ctx, a, mode, FUR[1], LW / HS);
  if (mode === 'fill' && f) {
    ctx.save();
    smooth(ctx, skullPts());
    ctx.clip();
    // one soft light from the upper left: a lit crown, lilac shade at the back of her head and under her chin
    glow(ctx, tx - 4, -9, 15, FUR[0], 0.95);
    glow(ctx, -17, 6, 10, FUR[2], 0.7);
    glow(ctx, tx + 2, 15, 9, FUR[2], 0.55);
    ctx.restore();
    // cheeks
    const ex = (s) => tx * 0.9 + s * EYE.dx * (s < 0 ? 1 - turn * 0.12 : 1);
    for (const s of [-1, 1]) {
      ell(ctx, ex(s) + s * 2.6, 4.6, 2.7, 1.6);
      ctx.fillStyle = tone(a, '#ff9ab6', (0.25 + 0.45 * f.bl) * (s > 0 ? 1 : 0.85));
      ctx.fill();
    }
    for (const s of [-1, 1]) eye(ctx, a, ex(s), EYE.y, s, f, q.look);
    for (const s of [-1, 1]) brow(ctx, a, ex(s) + s * 0.3, EYE.y - 5.6, s, f);
    // the muzzle: a soft white round under the eyes, its edge just a breath of lilac
    const mx = tx + 0.8 + turn * 1.2;
    smooth(ctx, [[mx - 5, 5.4], [mx - 3.8, 2.6], [mx, 1.8], [mx + 4, 2.6], [mx + 5.2, 5.6], [mx + 3.8, 8.8], [mx, 9.8], [mx - 3.8, 8.8]]);
    ctx.fillStyle = tone(a, FUR[0]);
    ctx.fill();
    pen(ctx, tone(a, FUR[2], 0.9), 0.5);
    ctx.stroke();
    // the nose: a little rounded pink triangle with a glint (it twitches when she sniffs)
    const nx = mx + 0.4 + turn * 0.6;
    const tw = q.sniff ? Math.sin((a.t ?? 0) * 30) * 0.35 : 0;
    smooth(ctx, [[nx - 2, 2.6 + tw], [nx, 2 + tw], [nx + 2, 2.6 + tw], [nx + 0.9, 4.2], [nx, 4.6], [nx - 0.9, 4.2]]);
    ctx.fillStyle = tone(a, NOSE);
    ctx.fill();
    ell(ctx, nx - 0.6, 2.8 + tw, 0.7, 0.4, -0.2);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    mouth(ctx, a, nx, 6.2, f);
    if (q.sweat) sweat(ctx, tx - 13, -8 + (q.sweat % 1) * 3, 1.2);
  }
  ctx.restore();
}

// ---------- Her apron: one piece, bib to hem ----------
// Its outline in the rig's space every frame: the bib's top on her chest, its sides down her body (chest, belly,
// hips) and the round hem below, swinging on a spring. One shape, so nothing can part when she bends.
function apronPts(a, D) {
  const J = D.J;
  const st = J.stern;
  const rb = J.ribs;
  const nv = J.navel;
  const hp = J.hip;
  const C = (p) => ptOf(a, D, 'chest', p);
  const W = (p) => ptOf(a, D, 'waistB', p);
  const T = (p) => ptOf(a, D, 'torso', p);
  const sw = a.tsHem ?? 0;
  const cx = hp[0];
  // (the hem: a round curve, lowest in the middle, swung by its spring and shifted by the lean)
  const hem = [];
  for (let i = 0; i <= 6; i++) {
    const u = i / 6;
    const x = cx - 10.4 + u * 20.8;
    const y = hp[1] + 9 + Math.sin(Math.PI * u) * 2.6;
    hem.push(T([x + sw * (2 + 3 * Math.sin(Math.PI * u)), y + Math.abs(sw) * 0.4]));
  }
  return {
    bib: [C([cx - 4.6, st[1] + 2.6]), C([cx + 4.6, st[1] + 2.6])],
    pts: [
      C([cx - 4.6, st[1] + 2.6]),
      C([cx + 4.6, st[1] + 2.6]),
      C([cx + 6.6, rb[1] - 1]),
      W([cx + 10.4, nv[1] - 1.4]),
      T([cx + 11.6, hp[1] + 2]),
      ...hem.reverse(),
      T([cx - 11.6, hp[1] + 2]),
      W([cx - 10.4, nv[1] - 1.4]),
      C([cx - 6.6, rb[1] - 1]),
    ],
    tie: [W([cx - 10.6, nv[1] - 1.6]), W([cx, nv[1] - 0.6]), W([cx + 10.6, nv[1] - 1.6])],
    pocket: T([cx + 0.6, hp[1] + 1]),
    T,
    C,
  };
}
function apron(ctx, a, mode, D) {
  const P = apronPts(a, D);
  const shape = chaikin(P.pts, 2);
  // (its straps, up from the bib's top corners round her neck, under the bow)
  const J = D.J;
  if (mode === 'fill') {
    for (const [k, s] of [[0, -1], [1, 1]]) {
      const top = ptOf(a, D, 'chest', [J.hip[0] + s * 3.4, J.stern[1] - 3.4]);
      pen(ctx, tone(a, APRON[2]), 1.5);
      ctx.beginPath();
      ctx.moveTo(...P.bib[k]);
      ctx.lineTo(...top);
      ctx.stroke();
    }
  }
  poly(ctx, shape);
  if (mode === 'line') {
    pen(ctx, APRON_INK, LW);
    ctx.stroke();
    return;
  }
  const top = P.pts[0];
  const bot = P.pocket;
  const g = ctx.createLinearGradient(top[0], top[1], bot[0], bot[1] + 12);
  g.addColorStop(0, tone(a, APRON[0]));
  g.addColorStop(0.45, tone(a, APRON[1]));
  g.addColorStop(1, tone(a, APRON[2]));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  poly(ctx, shape);
  ctx.clip();
  // soft folds down the skirt, a light on the bib, the shade at the hem
  const lt = ptOf(a, D, 'chest', [J.hip[0] - 2, J.stern[1] + 6]);
  glow(ctx, lt[0], lt[1], 6, APRON[0], 0.7);
  pen(ctx, tone(a, APRON[2], 0.55), 0.7);
  for (const dx of [-7, 7]) {
    const p0 = P.T([J.hip[0] + dx * 0.8, J.hip[1] + 1]);
    const p1 = P.T([J.hip[0] + dx * 1.05 + (a.tsHem ?? 0) * 2, J.hip[1] + 10.5]);
    ctx.beginPath();
    ctx.moveTo(...p0);
    ctx.lineTo(...p1);
    ctx.stroke();
  }
  ctx.restore();
  // the hem's darker band
  pen(ctx, tone(a, APRON[3]), 0.9);
  ctx.beginPath();
  const n = shape.length;
  // (the hem is the shape's lower run: points below the pocket)
  let started = false;
  for (let i = 0; i < n; i++) {
    const p = shape[i];
    if (p[1] > bot[1] + 5) {
      if (!started) ctx.moveTo(...p);
      else ctx.lineTo(...p);
      started = true;
    } else started = false;
  }
  ctx.stroke();
  // the waist tie across her middle
  pen(ctx, tone(a, APRON[2]), 1.3);
  ctx.beginPath();
  ctx.moveTo(...P.tie[0]);
  ctx.quadraticCurveTo(...P.tie[1], ...P.tie[2]);
  ctx.stroke();
  // the big U pocket, stitched dark, and the chanterelle tag at its top
  const c = P.pocket;
  const s = 1;
  ctx.save();
  ctx.translate(c[0], c[1]);
  const M = a.blMat('torso');
  ctx.rotate(Math.atan2(M[1], M[0]));
  // (drawn in the base's kid units, like everything else on her)
  ctx.scale(D.SC * 1.35, D.SC * 1.35);
  ctx.beginPath();
  ctx.moveTo(-4.6 * s, -2.4);
  ctx.lineTo(-4.6 * s, 2);
  ctx.quadraticCurveTo(-4.6 * s, 5, -1.8, 5);
  ctx.lineTo(1.8, 5);
  ctx.quadraticCurveTo(4.6 * s, 5, 4.6 * s, 2);
  ctx.lineTo(4.6 * s, -2.4);
  ctx.fillStyle = tone(a, APRON[2], 0.35);
  ctx.fill();
  pen(ctx, tone(a, APRON[3]), 1.2);
  ctx.stroke();
  // (the tag: a little golden chanterelle cap on a stub stem)
  ctx.beginPath();
  ctx.moveTo(-2.2, -2.2);
  ctx.quadraticCurveTo(0, -5.4, 2.2, -2.2);
  ctx.quadraticCurveTo(0, -1.4, -2.2, -2.2);
  ctx.fillStyle = tone(a, GOLD[1]);
  ctx.fill();
  ctx.fillStyle = tone(a, GOLD[0]);
  ctx.fillRect(-0.45, -2.3, 0.9, 2.2);
  ctx.restore();
}
// Her mistress's rust bow at her neck: two round loops, two short tails, a knot; it sways a little on its spring.
function bow(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'chest');
  const st = D.J.stern;
  const cx = D.J.hip[0] + 0.4;
  const cy = st[1] - 1.4;
  ctx.translate(cx, cy);
  ctx.rotate((a.tsBow ?? 0) * 0.3);
  for (const s of [-1, 1]) {
    // a tail
    poly(ctx, chaikin([[s * 0.6, 0.8], [s * 2.8, 2], [s * 3.6, 5.8 + (a.tsBow ?? 0) * s], [s * 1.6, 5.2]], 2));
    paint(ctx, a, mode, BOW[2]);
    // a loop
    poly(ctx, chaikin([[0, 0], [s * 3, -3.4], [s * 6.6, -3.2], [s * 7, 0.6], [s * 4.6, 2.6], [s * 1, 1]], 2));
    paint(ctx, a, mode, s > 0 ? BOW[1] : BOW[2]);
    if (mode === 'fill') {
      glow(ctx, s * 3.8, -1.6, 2.4, BOW[0], 0.8);
      pen(ctx, tone(a, BOW[2], 0.8), 0.45);
      ctx.beginPath();
      ctx.moveTo(s * 1.4, -0.2);
      ctx.quadraticCurveTo(s * 3.4, -1.2, s * 5.2, -0.6);
      ctx.stroke();
    }
  }
  ell(ctx, 0, 0, 1.7, 1.6);
  paint(ctx, a, mode, BOW[1]);
  if (mode === 'fill') {
    ell(ctx, -0.4, -0.5, 0.7, 0.5);
    ctx.fillStyle = tone(a, BOW[0]);
    ctx.fill();
  }
  ctx.restore();
}
// The mini trug on her back: a little woven basket behind her far shoulder, its bent handle, a golden chanterelle
// peeking out (taken out and admired in her idle act).
function trug(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'chest');
  const st = D.J.stern;
  const x = D.J.hip[0] - 13.4;
  const y = st[1] - 1;
  const out = a.tsQ?.trugOut ?? 0;
  ctx.translate(x, y);
  ctx.rotate(-0.22);
  // the handle
  ctx.beginPath();
  ctx.moveTo(-4.4, -1);
  ctx.quadraticCurveTo(-0.6, -9.4, 4.2, -1.6);
  pen(ctx, mode === 'line' ? INK : tone(a, WOOD[1]), mode === 'line' ? 1.2 + LW : 1.2);
  ctx.stroke();
  // the chanterelle, peeking out (gone while she holds it)
  if (out < 0.5) {
    poly(ctx, chaikin([[-3.4, -1.2], [-1.6, -4.6], [1.8, -4.8], [3.4, -1.6], [0.4, -0.8]], 2));
    paint(ctx, a, mode, GOLD[1]);
    if (mode === 'fill') glow(ctx, -0.6, -3.4, 2, GOLD[0], 0.9);
  }
  // the basket
  poly(ctx, chaikin([[-5.6, -1.6], [5.6, -2], [4.6, 7.6], [-4.4, 7.8]], 1));
  paint(ctx, a, mode, WOOD[1]);
  if (mode === 'fill') {
    glow(ctx, -1.6, 1, 4, WOOD[0], 0.6);
    pen(ctx, tone(a, WOOD[2], 0.8), 0.55);
    for (const yy of [1.4, 4.4]) {
      ctx.beginPath();
      ctx.moveTo(-5, yy);
      ctx.lineTo(5, yy - 0.2);
      ctx.stroke();
    }
    for (const xx of [-2.2, 1, 3.6]) {
      ctx.beginPath();
      ctx.moveTo(xx, -1.4);
      ctx.lineTo(xx - 0.4, 7.4);
      ctx.stroke();
    }
  }
  ctx.restore();
}
// A held chanterelle (her trug act): in her far paw.
// (drawn over her head, so it shows held up high in her far paw)
function heldShroom(ctx, a, mode, D) {
  const out = a.tsQ?.trugOut ?? 0;
  if (out < 0.5) return;
  ctx.save();
  const p = ptOf(a, D, 'handF', D.J.handF);
  ctx.translate(p[0], p[1] - 3 * D.SC);
  ctx.scale(D.SC * 1.5, D.SC * 1.5);
  ctx.rotate(-0.2);
  poly(ctx, chaikin([[-3.8, 0], [-1.8, -4], [2, -4.2], [3.8, -0.4], [0.4, 0.6]], 2));
  paint(ctx, a, mode, GOLD[1]);
  poly(ctx, chaikin([[-1, 0.2], [1, 0.2], [0.8, 4], [-0.8, 4]], 1));
  paint(ctx, a, mode, GOLD[0]);
  if (mode === 'fill') glow(ctx, -0.8, -2.6, 2.4, GOLD[0], 0.9);
  ctx.restore();
}
// Her tiny trowel: a wooden handle in her near paw (drawn under her paw), a pointed steel blade.
function trowel(ctx, a, mode, D) {
  if (a.tsQ?.dropped) return;
  ctx.save();
  enter(ctx, a, D, 'handN');
  const wr = D.J.wrN;
  const hd = D.J.handN;
  const an = Math.atan2(hd[1] - wr[1], hd[0] - wr[0]);
  ctx.translate(hd[0], hd[1]);
  ctx.rotate(an + (a.tsQ?.trowelAng ?? 0));
  // (the concept's trowel: a good long handle, a big pointed blade)
  ctx.scale(1.35, 1.35);
  poly(ctx, chaikin([[-3, -1.1], [3.4, -1.1], [3.4, 1.1], [-3, 1.1]], 1));
  paint(ctx, a, mode, WOOD[1]);
  poly(ctx, chaikin([[3, -2.2], [7.4, -2.4], [11.8, 0], [7.4, 2.4], [3, 2.2]], 1));
  paint(ctx, a, mode, STEEL[1]);
  if (mode === 'fill') {
    pen(ctx, tone(a, STEEL[0], 0.9), 0.5);
    ctx.beginPath();
    ctx.moveTo(4, -0.6);
    ctx.lineTo(9.6, -0.3);
    ctx.stroke();
    pen(ctx, tone(a, STEEL[2], 0.9), 0.4);
    ctx.beginPath();
    ctx.moveTo(4, 1);
    ctx.lineTo(9.4, 0.6);
    ctx.stroke();
    if (a.tsQ?.glint) sparkle(ctx, 10.4, -1.4, 2.4 * a.tsQ.glint, a.tsQ.glint);
  }
  ctx.restore();
}
// Her little brown boots: round-toed, a turned-down cuff.
function boot(ctx, a, mode, D, k) {
  ctx.save();
  enter(ctx, a, D, `foot${k}`);
  const p = D.J[`ank${k}`];
  const near = k === 'N';
  // (fitted to the base foot it hides: its sole exactly where the foot's sole was, so she stands on the ground)
  const Lg = D.spec.leg;
  const bot = p[1] + Lg.fbot;
  const heel = p[0] - Lg.heel * 1.08;
  const toe = p[0] + Lg.toe * 1.08;
  poly(ctx, chaikin([[p[0] - 4.4, p[1] - 4.4], [p[0] + 3, p[1] - 4.6], [p[0] + 3.4, p[1] - 1.2], [toe - 1.2, bot - Lg.fbot * 0.7], [toe, bot - 0.6], [toe - 0.6, bot], [heel, bot], [heel - 0.4, p[1] - 0.8]], 2));
  paint(ctx, a, mode, near ? BOOT[1] : BOOT[2]);
  if (mode === 'fill') {
    ell(ctx, (p[0] + toe) / 2 + 1, bot - Lg.fbot * 0.7, 2, 0.9, -0.15);
    ctx.fillStyle = tone(a, BOOT[0], near ? 0.8 : 0.4);
    ctx.fill();
    poly(ctx, chaikin([[p[0] - 4.4, p[1] - 4.8], [p[0] + 3, p[1] - 5], [p[0] + 3.2, p[1] - 3], [p[0] - 4.6, p[1] - 2.8]], 1));
    ctx.fillStyle = tone(a, BOOT[0], near ? 1 : 0.6);
    ctx.fill();
  }
  ctx.restore();
}
// Her tail: long and soft, carried out behind her and up, ending in the ermine's dark plum tip (a chain of five
// sprung pieces, rooted inside her rump).
function tail(ctx, a, mode, D) {
  ctx.save();
  enter(ctx, a, D, 'torso');
  const h = D.J.hip;
  const angs = a.tsTail ?? [2.6, 3.16, 3.72, 4.28, 4.84];
  const pts = chain([h[0] - 9, h[1] + 1], angs, [10, 9.6, 9, 8.2, 7.4]);
  const W = [5.4, 5, 4.8, 5.2, 7.4, 9.4];
  const shape = tube(pts, W, 0.75);
  poly(ctx, shape);
  paint(ctx, a, mode, FUR[1]);
  if (mode === 'fill') {
    ctx.save();
    poly(ctx, shape);
    ctx.clip();
    glow(ctx, pts[1][0], pts[1][1] - 1, 4, FUR[0], 0.8);
    glow(ctx, pts[2][0] + 1, pts[2][1] + 2, 4, FUR[2], 0.6);
    // the dark tip, its edge soft where white fur meets it
    const tp = pts[5];
    const tq = pts[4];
    const g = ctx.createRadialGradient(tp[0], tp[1], 0, tp[0], tp[1], 12);
    g.addColorStop(0, tone(a, TIP[1]));
    g.addColorStop(0.55, tone(a, TIP[1]));
    g.addColorStop(0.7, tone(a, TIP[0]));
    g.addColorStop(0.82, tone(a, FUR[2], 0));
    ctx.fillStyle = g;
    ctx.fillRect(tp[0] - 12, tp[1] - 12, 24, 24);
    glow(ctx, (tp[0] + tq[0]) / 2 - 0.6, (tp[1] + tq[1]) / 2 - 1, 2.4, TIP[0], 0.7);
    ctx.restore();
  }
  ctx.restore();
}

// ---------- Her act and her fight (on the base's channels) ----------
const SWINGS = ['poke', 'flick'];
const pickSwing = (m, st) => (m.move === 'tailWhip' ? 'flick' : m.move === 'daggerStab' ? 'poke' : SWINGS[(st.tsN ?? 0) % SWINGS.length]);
// The trowel held ready: the near forearm forward, the blade pointing out and down.
const READY = { shN: -18, elN: -36, hwN: 10 };
function pose(m, a, out, c) {
  const st = c.st;
  const t = c.t;
  const now = a.now ?? t;
  const dt = Math.min(0.05, Math.max(0, a.dt ?? 0));
  const q = { mood: 'calm', look: [0.2, 0], turn: 0.3, earBack: 0, earUp: 0, sweat: 0, fx: null, sniff: false, trugOut: 0, glint: 0, trowelAng: 0, dropped: false, tailUp: 0, tailWhip: 0, wag: 0 };
  a.tsQ = q;
  a.tsUid = (m.uid ?? 0) % 7;
  const go = (p, k = 1) => {
    if (k > 0.001) for (const [ch, val] of Object.entries(p)) out[ch] = (out[ch] ?? 0) + (val - (out[ch] ?? 0)) * k;
  };
  const say = (mood, k = 1) => {
    if (k > 0.4) q.mood = mood;
  };
  const walkW = m.cine ? 0 : clamp(a.walkW ?? 0, 0, 1);
  const breath = Math.sin(t * 1.8);
  const mood = m.cine?.mood;
  const frac = m.hp / m.def.hp;
  const low = m.hp > 0 && frac < 0.3;
  const since = now - (m.attackAt ?? -9);
  const anticK = m.windup > 0 ? clamp(1 - m.windup / Math.max(0.2, m.def.fight?.windup ?? 0.35), 0, 1) : 0;
  const swinging = anticK > 0 || (since >= 0 && since < 0.7);
  if (swinging && !st.tsAtk) {
    st.tsN = (st.tsN ?? (m.uid ?? 0)) + 1;
    st.tsPick = pickSwing(m, st);
  }
  st.tsAntic = swinging ? Math.max(anticK, st.tsAntic ?? 0) : 0;
  const struck = anticK <= 0 && since >= 0 && since < 0.7;
  st.tsAtk = swinging;
  const gloat = now - (m.gloatAt ?? -9);
  const hurtU = a.hurtAgo ?? 9;
  const hurt = m.hp > 0 && hurtU >= 0 && hurtU < 0.5;
  const busy = m.hp <= 0 || swinging;

  // Standing: upright and eager, chin up a touch, the trowel held ready, the far paw at her side.
  go({ tilt: -1, chest: -1.5 + breath * 0.7, head: -1 + Math.sin(t * 0.8) * 1.2, ...READY, shF: 10, elF: 16, fxN: 0.06, fxF: -0.05 }, 1);
  // Walking: a quick bouncy trot, a little lean, the far paw swinging, the tail streaming.
  if (walkW > 0.01) {
    out.shF = (out.shF ?? 0) + Math.sin(t * 8) * 14 * walkW;
    out.shN = (out.shN ?? 0) - Math.sin(t * 8) * 6 * walkW;
    out.tilt = (out.tilt ?? 0) + 4 * walkW;
    out.head = (out.head ?? 0) - 2 * walkW;
    q.turn = mix(q.turn, 0.5, walkW);
    q.tailUp = walkW;
  }
  if (m.engaged || (m.aggroUntil ?? 0) > now) say('determined');
  if (gloat >= 0 && gloat < 1.2 && m.hp > 0 && !busy) {
    // a proud little nod, the trowel twirled
    const k = win(gloat, 0, 0.2, 0.8, 1.2);
    go({ head: 8 * Math.sin(Math.min(1, gloat / 0.6) * Math.PI), tilt: -2 }, k);
    q.trowelAng = Math.sin(Math.min(1, gloat / 0.8) * Math.PI) * 0.6;
    say('proud', k);
  }
  if (m.hp <= 0) {
    // beaten: sat down hard, the trowel dropped, ears flat, dizzy
    const u = now - (st.tsDeadAt ??= now);
    go({ drop: 1, tilt: -14, head: 16, shN: 20, elN: -30, shF: 24, elF: -30, fxN: 0.6, fxF: 0.5, x: -0.02, pelvis: 0, waist: 0 });
    q.mood = 'dizzy';
    q.turn = 0.2;
    q.earBack = 1;
    q.dropped = true;
    q.fx = { kind: 'beaten', u };
  } else st.tsDeadAt = undefined;

  if (m.hp > 0) {
    if (swinging) {
      const kind = st.tsPick ?? 'poke';
      const hitK = struck ? (since < 0.06 ? sstep(since / 0.06) : 1 - sstep((since - 0.22) / 0.45)) : 0;
      const wK = struck ? (1 - hitK) * sstep(st.tsAntic) * (since < 0.06 ? 1 : 0) : sstep(anticK);
      if (kind === 'poke') {
        // Trowel Poke: drawn right back, then a lunge and a jab, blade first
        go({ shN: 30, elN: -100, hwN: -10, tilt: -8, head: -6, chest: -6, shF: -30, elF: -40 }, wK);
        go({ shN: -86, elN: -4, hwN: 0, tilt: 16, head: 6, x: 0.05, chest: 6, shF: 30, elF: 20, fxN: 0.25 }, hitK);
        say(hitK > 0.3 ? 'shout' : 'determined');
        q.glint = wK;
        q.fx = { kind: struck ? 'poke' : 'ready', u: struck ? since : now };
      } else {
        // Tail Flick: turned away, the tail swung low behind her; then spun round, the tail whipped up and over at you
        go({ turnC: -0.5, tilt: -6, head: -10, shF: 30, elF: 40 }, wK);
        go({ turnC: 0.4, tilt: 10, head: 8, x: 0.03, shF: -60, elF: -30 }, hitK);
        q.tailWhip = hitK - wK * 0.7;
        q.turn = mix(0.3, wK > 0.5 ? -0.2 : 0.8, Math.max(wK, hitK));
        say(hitK > 0.3 ? 'angry' : 'determined');
        q.fx = { kind: struck ? 'flick' : 'ready', u: struck ? since : now };
      }
    } else if (hurt) {
      // a flinch, the ears flicked back
      const k = 1 - sstep(hurtU / 0.5);
      go({ tilt: -9, head: -12, x: -0.02, shF: -40, shN: 10 }, k);
      say('hurt', k * 2);
      q.earBack = k;
      if (k > 0.3) q.fx = { kind: 'hurt', u: hurtU };
    }
    // her idle act: only when she's calm, and only a piece she has time to finish
    const calmK = (a.calm ?? 1) * (1 - walkW) * (mood || m.engaged || (m.aggroUntil ?? 0) > now || busy || hurt ? 0 : 1);
    st.tsCalm = mix(st.tsCalm ?? 0, calmK > 0.5 ? 1 : 0, 1 - Math.exp(-dt * (calmK > 0.5 ? 1.6 : 8)));
    if (st.tsCalm > 0.02 && !q.fx) idleAct(m, a, out, go, q, sstep(st.tsCalm), t, now, st);
    if (mood && !busy) q.mood = { angry: 'angry', happy: 'happy', sad: 'worried', talk: 'calm', hurt: 'hurt' }[mood] ?? q.mood;
    if (low) {
      if (!busy) q.mood = 'worried';
      q.sweat = (t * 0.6) % 1;
    }
  }
  // (dev pages: m.tsMood shows one face)
  if (m.tsMood) q.mood = m.tsMood;
  q.turn = spring(st, 'tsTurn', q.turn, 220, 28, dt);
  // The face, eased toward its mood.
  const F = FACES[q.mood] ?? FACES.calm;
  const f = (st.tsF ??= { ...FACES.calm });
  const kf = 1 - Math.exp(-dt * 14);
  for (const key of KEYS) f[key] = mix(f[key], F[key], key === 'lid' ? 1 - Math.exp(-dt * (F.lid > f.lid ? 30 : 16)) : kf);
  f.shut = F.shut;
  a.tsF = f;
  // springs: the ears, the tail (each piece trailing the one before), the apron's hem, the bow
  const kick = (st.tsLast ?? out.head ?? 0) - (out.head ?? 0) + ((st.tsLastT ?? out.tilt ?? 0) - (out.tilt ?? 0)) * 0.6;
  st.tsLast = out.head;
  st.tsLastT = out.tilt;
  const flick = (t % 5.3) / 5.3 > 0.93 ? Math.sin((((t % 5.3) / 5.3 - 0.93) / 0.07) * Math.PI) * 0.35 : 0;
  a.tsEar = [0, 1].map((e) => spring(st, `ear${e}`, -q.earBack * 0.7 + q.earUp * 0.3 + (e ? flick : 0), 120, 9, dt, kick * 0.01));
  const leanR = ((out.tilt ?? 0) + (out.pelvis ?? 0)) * (Math.PI / 180);
  const wag = q.wag ? Math.sin(t * 10) * 0.18 : 0;
  const whip = q.tailWhip;
  const dead = m.hp <= 0;
  a.tsTail = [0, 1, 2, 3, 4].map((i) => {
    // (out behind her and curling up, lower and trailing as she trots, flat on the ground when she's beaten,
    // whipped up and over her head at you in the Tail Flick)
    const rest = dead ? 3.0 + i * 0.04 : 2.6 + i * (0.56 - 0.12 * q.tailUp);
    const goal = rest - leanR * 0.5 + Math.sin(t * 1.4 + i * 0.7) * 0.05 + wag * (i + 1) * 0.4 + walkW * Math.sin(t * 8 + i * 0.8) * 0.08 * (i + 1) + whip * (1.4 + i * 0.35);
    return spring(st, `tl${i}`, goal, 90 - i * 12, 7, dt, kick * 0.012 * (i + 1));
  });
  a.tsHem = spring(st, 'hem', -leanR * 1.2 + walkW * Math.sin(t * 8) * 0.25 + Math.sin(t * 1.3) * 0.04, 80, 6, dt, kick * 0.02);
  a.tsBow = spring(st, 'bow', Math.sin(t * 1.4) * 0.05 - (out.tilt ?? 0) * 0.01, 70, 6, dt, kick * 0.012);
}
// The 30 s act (only a piece she has time to finish before she moves on, m.restUntil).
const PIECES = [
  { name: 'dig', t0: 0.4, len: 7 },
  { name: 'sniff', t0: 8.2, len: 6.4 },
  { name: 'mimic', t0: 15.4, len: 7 },
  { name: 'trug', t0: 23.2, len: 6.2 },
];
function idleAct(m, a, out, go, q, w, t, now, st) {
  const lu = (t + (m.uid % 7) * 4.3) % 30;
  const left = typeof m.restUntil === 'number' ? m.restUntil - now : Infinity;
  // (dev pages: m.tsAct = { name, u } shows one moment of the act)
  const dev = m.tsAct ? PIECES.find((p) => p.name === m.tsAct.name) : null;
  const cur = dev ?? PIECES.find((p) => lu >= p.t0 && lu < p.t0 + p.len);
  if (dev) st.tsPiece = dev.name;
  if (cur) {
    if (st.tsPiece !== cur.name) {
      const fits = left >= cur.t0 + cur.len - lu;
      if (lu - cur.t0 < 0.3 && fits) st.tsPiece = cur.name;
      else return;
    }
  } else {
    st.tsPiece = null;
    return;
  }
  const at = (k) => k * w > 0.5;
  const u = dev ? m.tsAct.u : lu - cur.t0;
  if (cur.name === 'dig') {
    // bent right over, the trowel down at the ground: scoop, scoop, scoop (dirt flicked up); a look, a proud nod
    const k = win(u, 0, 0.6, 6.3, 7);
    const scoop = u > 1 && u < 4.6 ? Math.max(0, Math.sin(((u - 1) / 1.2) * TAU)) : 0;
    const look = win(u, 4.6, 5, 5.6, 6);
    const nod = win(u, 5.8, 6, 6.2, 6.4);
    go({ tilt: 22 - 14 * look, chest: 8 - 4 * look, head: 10 + 4 * look - 10 * nod, drop: 0.12 * (1 - look), shN: -20 - 40 * scoop, elN: -30 - 40 * scoop, hwN: 20 - 30 * scoop, shF: 20, elF: 30 }, k * w);
    if (at(k)) {
      q.mood = u < 4.6 ? 'determined' : u < 5.7 ? 'excited' : 'proud';
      q.look = [0.5, 0.8];
      q.turn = 0.45;
      q.fx = { kind: 'dig', u, scoop };
    }
  } else if (cur.name === 'sniff') {
    // up on her toes, chin up, nose twitching, looking round; then her trowel points out at what she found
    const k = win(u, 0, 0.5, 5.8, 6.4);
    const look = u < 4 ? Math.sin(u * 1.6) : 0;
    const found = win(u, 4, 4.3, 5.6, 6.2);
    go({ head: -12 + 6 * found, tilt: -4 + 6 * found, chest: -4 * (1 - found), lift: 0.03 * (1 - found), shN: -18 - 70 * found, elN: -36 + 30 * found, hwN: 10 - 10 * found }, k * w);
    if (at(k)) {
      q.mood = found > 0.3 ? 'excited' : 'sniff';
      q.sniff = found < 0.3;
      q.look = found > 0.3 ? [1, -0.2] : [look, -0.6];
      q.turn = 0.3 + look * 0.25;
      q.earUp = 1;
      q.tailUp = 0.6;
      q.fx = { kind: 'sniff', u };
    }
  } else if (cur.name === 'mimic') {
    // copying Lady Chanterelle: a prim pose, nose in the air, far paw on her hip; a curtsey that wobbles; a giggle
    const k = win(u, 0, 0.6, 6.4, 7);
    const prim = win(u, 0.3, 0.8, 3.2, 3.6);
    const curt = win(u, 3.4, 3.8, 4.4, 4.8);
    const wob = u > 4.3 && u < 5.6 ? Math.sin((u - 4.3) * 15) * (1 - (u - 4.3) / 1.3) : 0;
    go({ head: -10 * prim + 8 * curt, tilt: -3 * prim + 6 * curt + wob * 6, chest: -5 * prim, drop: 0.14 * curt, shF: 30 * prim, elF: 120 * prim, fxN: -0.25 * curt, shN: -40 * prim - 20 * curt, elN: -60 * prim }, k * w);
    if (at(k)) {
      q.mood = u < 3.4 ? 'proud' : u < 4.4 ? 'calm' : u < 5.6 ? 'worried' : 'giggle';
      q.look = [0.2, -0.4 * prim];
      q.turn = 0.3 - 0.2 * prim;
      q.fx = { kind: 'mimic', u };
    }
  } else {
    // checking her trug: her far paw reaches back over her shoulder, brings out the chanterelle, she admires it,
    // and back it goes
    const k = win(u, 0, 0.5, 5.6, 6.2);
    const reach = win(u, 0.3, 0.8, 1.3, 1.8) + win(u, 4.2, 4.6, 5, 5.4);
    const hold = win(u, 1.6, 2, 4.2, 4.6);
    go({ shF: -170 * reach + 125 * hold, elF: -40 * reach + 40 * hold, head: -6 * reach - 10 * hold, tilt: -4 * reach - 3 * hold, turnC: -0.2 * reach }, k * w);
    q.trugOut = u > 1.5 && u < 4.8 ? 1 : 0;
    if (at(k)) {
      q.mood = hold > 0.3 ? (u < 3 ? 'excited' : 'happy') : 'thinking';
      q.look = hold > 0.3 ? [-1, -0.6] : [-0.8, -0.6];
      q.turn = hold > 0.3 ? -0.1 : 0.3;
      q.fx = { kind: 'trug', u };
    }
  }
}

// ---------- Effects (the rig's space, facing right) ----------
function fx(ctx, m, a, S, matOf, D) {
  const q = a.tsQ;
  if (!q?.fx) return;
  fxIn(ctx, m, a, D, q);
}
// A soft swish: a crescent of white, outlined in lilac, tapering at both ends.
function swish(ctx, cx, cy, r, a0, a1, w, al, col = '#ffffff', rim = '#c9bfdd') {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const n = 18;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const an = a0 + (a1 - a0) * u;
    const ww = w * Math.sin(Math.PI * u) ** 0.8;
    pts.push([[cx + Math.cos(an) * (r + ww / 2), cy + Math.sin(an) * (r + ww / 2)], [cx + Math.cos(an) * (r - ww / 2), cy + Math.sin(an) * (r - ww / 2)]]);
  }
  ctx.beginPath();
  pts.forEach(([p], i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  for (let i = n; i >= 0; i--) ctx.lineTo(...pts[i][1]);
  ctx.closePath();
  pen(ctx, rim, 1.2);
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();
}
// A clod of soil flicked up from her digging.
function clod(ctx, x, y, r, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, r, r * 0.8);
  ctx.fillStyle = '#8a6448';
  ctx.fill();
  ell(ctx, x - r * 0.3, y - r * 0.3, r * 0.4, r * 0.3);
  ctx.fillStyle = '#b48a64';
  ctx.fill();
  ctx.restore();
}
function fxIn(ctx, m, a, D, q) {
  const X = q.fx;
  const t = a.t ?? 0;
  const u = X.u;
  const f = a.flip ? -1 : 1;
  const hd = headAt(a, D, [6, 0]);
  const crown = headAt(a, D, [0, -18]);
  const paw = ptOf(a, D, 'handN', D.J.handN);
  if (X.kind === 'dig') {
    // soil flicked up on each scoop, falling back
    if (u > 1 && u < 4.7) {
      for (let i = 0; i < 4; i++) {
        const v = ((u - 1) / 1.2 + i * 0.13) % 1;
        clod(ctx, paw[0] + 6 + v * 10 + i * 2, paw[1] + 6 - Math.sin(Math.PI * v) * 12, 1.1 + (i % 2) * 0.5, Math.sin(Math.PI * v) * 0.9);
      }
    }
    if (u > 4.6 && u < 5.8) sparkle(ctx, paw[0] + 8, paw[1] + 2, 3 * Math.sin(Math.PI * clamp((u - 4.6) / 1.2, 0, 1)), 1, '#ffe08a');
  } else if (X.kind === 'sniff') {
    // (her nose twitches; when she spots it, a twinkle off her trowel's point)
    if (u > 4.2 && u < 5.8) sparkle(ctx, paw[0] + 12, paw[1] - 2, 2.6 * Math.sin(Math.PI * clamp((u - 4.2) / 1.6, 0, 1)), 1, '#fff2b8');
  } else if (X.kind === 'mimic') {
    if (u > 0.6 && u < 3.2) sparkle(ctx, crown[0] + 8, crown[1] + 2, 2.2 + Math.sin(t * 6) * 0.6, 0.8, '#ffe6f0');
  } else if (X.kind === 'trug') {
    if (u > 2 && u < 4.2) {
      const hf = ptOf(a, D, 'handF', D.J.handF);
      sparkle(ctx, hf[0] + 2, hf[1] - 8, 2.4 + Math.sin(t * 7) * 0.8, 0.9, '#ffe08a');
    }
  } else if (X.kind === 'ready') {
    sparkle(ctx, paw[0] + 10, paw[1] - 2, 2 + Math.sin(t * 9), 0.7);
  } else if (X.kind === 'poke') {
    // the jab: a short white streak off the blade's point, a star where it lands
    const k = clamp(u / 0.3, 0, 1);
    if (u > -0.02 && u < 0.35) {
      swish(ctx, paw[0] - 2, paw[1], 9, -0.25, 0.25, 2.6, 1 - k);
      star(ctx, paw[0] + 16 + k * 4, paw[1], 3 * (1 - k * 0.5), 0.3, 1 - k);
    }
  } else if (X.kind === 'flick') {
    // the tail's arc: a white crescent sweeping round low in front of her
    const k = clamp(u / 0.35, 0, 1);
    if (u > -0.02 && u < 0.4) {
      const hp = ptOf(a, D, 'torso', D.J.hip);
      swish(ctx, hp[0] - 2, hp[1] - 4, 20, -2.6 + k * 1.6, -1.2 + k * 1.4, 3.6, 1 - k, '#ffffff', '#b8a8d0');
    }
  } else if (X.kind === 'hurt') {
    const v = clamp(u / 0.4, 0, 1);
    for (let i = 0; i < 3; i++) star(ctx, hd[0] - 6 - v * 8 + i * 5, hd[1] - 12 - v * 6 - i * 3, 1.8 * (1 - v), i, 1 - v);
  } else if (X.kind === 'beaten') {
    dizzy(ctx, crown[0], crown[1] - 2, 9, t, 3);
    // the trowel lying on the ground beside her
    ctx.save();
    ctx.translate(10, -1);
    ctx.rotate(0.1);
    ctx.scale(D.SC, D.SC);
    ctx.fillStyle = WOOD[1];
    ctx.fillRect(-3, -1, 6, 2);
    ctx.beginPath();
    ctx.moveTo(3, -2);
    ctx.lineTo(7.4, -2.2);
    ctx.lineTo(11.4, 0);
    ctx.lineTo(7.4, 2);
    ctx.lineTo(3, 2);
    ctx.closePath();
    ctx.fillStyle = STEEL[1];
    ctx.fill();
    pen(ctx, INK, 0.6);
    ctx.stroke();
    ctx.restore();
    leaf(ctx, -10, -2, 2, 0.4, 0.7);
  }
}

const DRESS = {
  id: 'tansy',
  skin: { lt: FUR[0], base: FUR[1], sh: FUR[2], deep: FUR[3], ink: INK, guides: false, out: LW },
  liveHead: true,
  noMoves: true,
  // (the base's tail and feet: hers are her own tail and boots)
  hide: ['tail', 'footFskin', 'footNskin'],
  under: {
    // (the trug on her back, behind her whole body)
    armF: (ctx, a, mode, S, D) => trug(ctx, a, mode, D),
    handNskin: (ctx, a, mode, S, D) => trowel(ctx, a, mode, D),
  },
  under2: (ctx, m, a, S, matOf, D) => {
    for (const mode of ['line', 'fill']) tail(ctx, a, mode, D);
  },
  over: {
    torsoSkin: (ctx, a, mode, S, D) => apron(ctx, a, mode, D),
    neckSkin: (ctx, a, mode, S, D) => bow(ctx, a, mode, D),
    footFskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'F'),
    footNskin: (ctx, a, mode, S, D) => boot(ctx, a, mode, D, 'N'),
    head: (ctx, a, mode, S, D) => {
      head(ctx, a, mode, D);
      heldShroom(ctx, a, mode, D);
    },
  },
  pose,
  fx,
};
const R = dressRig('ermine', DRESS);
const rig = R.rig;
const draw0 = rig.draw;
rig.draw = (ctx, m, a) => {
  ctx.save();
  ctx.scale(BIG, BIG);
  a.gaitScale = BIG;
  draw0(ctx, m, a);
  ctx.restore();
};
rig.w = Math.round(rig.w * BIG * 1.3);
rig.h = Math.round(rig.h * BIG * 1.3);
// Her art entry, her size as drawn and her walking pace (the base's own walk at her size).
export const TANSY = {
  art: { pad: 10, walk: 8, idle: 8, attack: 5, stride: R.stride * BIG, atkMs: [80, 240, 160, 200], draw: R.still, rig, noHop: true, ownFall: true },
  w: 26,
  h: 38,
  speed: Math.round(R.speed * BIG),
};
