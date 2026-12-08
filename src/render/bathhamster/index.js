// The Bath Hamster (2026-12-08, the player's pick, in the Steam Capybara's place on Serpent Springs; concept:
// tv/studio/concept/hamster-concept.png, "Cheeks Full"). Snow-white winter hamsters, fresh out of Grandma's baths with
// a towel round their heads, cheeks stuffed with her bath salts. Tiny, round and busy; like the Lamias, they never pay.
// It moves on its own copy of the rodent base (rodentbase.js, its hamster: the scurry, the springs, the moves), dressed
// here. Cute first: one glossy bubble of an eye, a round white coat, a soft grey stripe down its back, pink paws.
//   look    a snow-white winter coat (a dwarf hamster's winter white), shaded lilac; a soft grey stripe from the crown
//           down its back; pink nose, ears and paws; its own eyes ("bubble eyes": one big glossy black bead a side, a
//           big round glint up front, a curved sheen along its lower back edge like a soap bubble's, a pin of light; no
//           lashes, no brows); a pink blush; a peach bath towel wrapped round its head, a twisted tuck on top like a
//           little bun, a pale woven edge, its ears poking out at the front and back. Its own soft lilac-grey outline,
//           outer edge only.
//   faces   idle, blink, happy (^), alarm (eep: wide, a white ring), angry (a flat cross lid), stuffed (^, cheeks
//           full), hurt (>), doze (a soft closed curve), dead (a swirl)
import { dressedRodent } from './rodentbase.js';
import { hold } from '../mobs/kidrig.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const INK = '#7c6f8e';
export const HAM_COL = {
  eye: '#231a2c', eyeL: '#4f3e62', blush: '#ffb0bf', stripe: '#9c94aa',
  paw: '#ffb7c0', pawD: '#f08a9a',
  towel: '#ffcdb4', towelD: '#f2a98c', towelL: '#ffe6d8', towelEdge: '#fff6ee', towelInk: '#c7876e',
};
const C = HAM_COL;

// ---------- its face, in the head's frame (side on, its nose to the right) ----------
const faceOf = (a) => a.hb?.face ?? ((((a.t ?? 0) + (a.mo?.uid ?? 0) * 0.37) % 4.2) < 0.12 ? 'blink' : 'idle');
// (the near eye: centre, radii, in head units)
const EYE = [3.7, -1.3, 2.05, 2.25];
function face(ctx, a, sk, K) {
  const s = K.sc;
  const cl = (c) => K.colour(a, c);
  const f = faceOf(a);
  const [ex, ey] = [s(EYE[0]), s(EYE[1])];
  const rx = s(EYE[2]) * (f === 'alarm' ? 1.12 : 1);
  const ry = s(EYE[3]) * (f === 'alarm' ? 1.12 : 1);
  // the blush, low on its cheek (puffing out with the pouch)
  const pf = 1 + (sk.cheeks ?? 0) * 0.35;
  // (the back of its head lifted to its coat's white, so the head and body read as one ball)
  K.glow(ctx, [s(-4.6), s(3.2)], s(4.4), 0.85, K.C.base);
  // its buck teeth given a soft edge (white on white otherwise), and a little smile curling back from the lip
  const jaw = sk.jaw ?? 0;
  const th0 = s(1.3);
  const tH = th0 * (0.55 + 0.45 * jaw);
  const [tx, ty] = [s(7.5), s(4.3)];
  ctx.lineJoin = 'round';
  ctx.strokeStyle = cl(K.C.guide);
  ctx.lineWidth = s(0.26);
  for (const ox of [-0.62, 0.06]) {
    const x0 = tx + ox * s(1.2) * (th0 / s(1.5)) - s(0.2);
    const wT = s(0.62) * (th0 / s(1.5));
    const y0 = ty - s(0.4);
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0, y0 + tH - wT * 0.4);
    ctx.quadraticCurveTo(x0, y0 + tH, x0 + wT * 0.5, y0 + tH);
    ctx.quadraticCurveTo(x0 + wT, y0 + tH, x0 + wT, y0 + tH - wT * 0.4);
    ctx.lineTo(x0 + wT, y0);
    ctx.stroke();
  }
  if (jaw < 0.3) {
    ctx.beginPath();
    ctx.moveTo(tx - s(0.95), ty - s(0.5));
    ctx.quadraticCurveTo(tx - s(1.5), ty + s(0.5), tx - s(2.3), ty - s(0.1));
    ctx.strokeStyle = K.tint(a, K.C.mouth, 0.75 * (1 - jaw / 0.3));
    ctx.lineCap = 'round';
    ctx.lineWidth = s(0.36);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(s(2.2), s(2.4) + (pf - 1) * s(1), s(2.1) * pf, s(1.25) * pf, 0, 0, TAU);
  ctx.fillStyle = K.tint(a, C.blush, f === 'angry' ? 0.3 : 0.6);
  ctx.fill();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = cl(C.eye);
  ctx.lineWidth = s(0.55);
  ctx.beginPath();
  if (f === 'blink' || f === 'doze') {
    ctx.moveTo(ex - rx, ey + s(0.2));
    ctx.quadraticCurveTo(ex, ey + s(f === 'doze' ? 1.2 : 0.9), ex + rx, ey + s(0.2));
    ctx.stroke();
    return;
  }
  if (f === 'happy' || f === 'stuffed') {
    ctx.moveTo(ex - rx, ey + s(0.7));
    ctx.quadraticCurveTo(ex, ey - ry * 1.1, ex + rx, ey + s(0.7));
    ctx.stroke();
    return;
  }
  if (f === 'hurt') {
    ctx.moveTo(ex + rx * 0.8, ey - ry * 0.75);
    ctx.lineTo(ex - rx * 0.6, ey);
    ctx.lineTo(ex + rx * 0.8, ey + ry * 0.75);
    ctx.stroke();
    return;
  }
  if (f === 'dead') {
    for (let i = 0; i <= 16; i++) {
      const an = i * 0.82;
      const r = s(0.15) + i * s(0.11);
      const px = ex + Math.cos(an) * r;
      const py = ey + Math.sin(an) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.lineWidth = s(0.42);
    ctx.stroke();
    return;
  }
  // the bead: glossy black, a big round glint up front, a curved sheen low at the back, a pin of light
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU);
  const g = ctx.createRadialGradient(ex - rx * 0.2, ey - ry * 0.3, rx * 0.1, ex, ey, ry);
  g.addColorStop(0, cl(C.eyeL));
  g.addColorStop(1, cl(C.eye));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.ellipse(ex + rx * 0.3, ey - ry * 0.34, rx * 0.36, ry * 0.36, 0, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(ex - rx * 0.72, ey + ry * 0.12);
  ctx.quadraticCurveTo(ex - rx * 0.6, ey + ry * 0.66, ex, ey + ry * 0.78);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = s(0.32);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ex - rx * 0.34, ey - ry * 0.46, s(0.26), 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  ctx.fill();
  // (cross: a flat lid over the top of the bead)
  if (f === 'angry') {
    ctx.beginPath();
    ctx.moveTo(ex - rx * 1.2, ey - ry * 1.3);
    ctx.lineTo(ex + rx * 1.2, ey - ry * 1.3);
    ctx.lineTo(ex + rx * 1.2, ey - ry * 0.15);
    ctx.lineTo(ex - rx * 1.2, ey - ry * 0.5);
    ctx.closePath();
    ctx.fillStyle = cl(K.C.base);
    ctx.fill();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.ellipse(ex, ey, rx, ry, 0, 0, TAU);
  ctx.strokeStyle = cl(C.eye);
  ctx.lineWidth = s(0.3);
  ctx.stroke();
  if (f === 'angry') {
    ctx.beginPath();
    ctx.moveTo(ex - rx * 1.05, ey - ry * 0.5);
    ctx.lineTo(ex + rx * 1.05, ey - ry * 0.15);
    ctx.lineWidth = s(0.5);
    ctx.stroke();
  }
  if (f === 'alarm') {
    ctx.beginPath();
    ctx.ellipse(ex, ey, rx + s(0.55), ry + s(0.55), 0, 0, TAU);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = s(0.4);
    ctx.stroke();
  }
}

// ---------- the soft grey stripe from its crown down its back ----------
function stripe(ctx, a, mode, K) {
  if (mode === 'line') return;
  const sk = a.bk;
  const s = K.sc;
  const pts = [[5.4, -4.6], [2.4, -6.2], [-1, -6.7], [-4.4, -6.2], [-7, -4.2], [-8.2, -1.4]].map((p) => sk.at(p));
  ctx.save();
  K.bodyPath(ctx, a);
  ctx.clip();
  // (the head and body one ball: the coat lifted round where the head sits, so no grey ring shows at its back)
  K.glow(ctx, sk.hp, s(9.5), 0.75, K.C.base);
  // (soft-edged, a run of soft spots, never a hard band that reads as a second outline)
  for (let i = 0; i < pts.length - 1; i++) {
    for (let k = 0; k < 6; k++) {
      const u = k / 6;
      const p = [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * u, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * u];
      const fade = 1 - Math.abs((i + u) / (pts.length - 1) - 0.45) * 1.1;
      K.glow(ctx, p, s(1.55), 0.5 * fade, C.stripe);
    }
  }
  ctx.restore();
}

// ---------- pink paws, over each leg's paw ----------
const paw = (k) => (ctx, a, mode, K) => {
  if (mode === 'line') return;
  const Lg = a.bk.legs[k];
  ctx.beginPath();
  K.pawPath(Lg, !Lg.hind)(ctx, 0);
  ctx.fillStyle = K.colour(a, k.endsWith('F') ? C.pawD : C.paw);
  ctx.fill();
};

// ---------- the towel round its head (in the head's frame; its ears poke out front and back) ----------
// (centre and its loop, in head units: a dome with a soft flat bottom hugging the skull)
const TW = [-1.6, -6.2];
const TW_LOOP = [[-6.2, 1.8], [-6.4, -0.8], [-4, -3.2], [-0.2, -4], [3.6, -3.4], [6, -1.2], [6.2, 1.6], [3, 2.6], [-2.8, 2.6]];
function loopPath(ctx, pts, s, o = [0, 0]) {
  const P = pts.map(([x, y]) => [s(x + o[0]), s(y + o[1])]);
  const n = P.length;
  const mid = (i) => [(P[i % n][0] + P[(i + 1) % n][0]) / 2, (P[i % n][1] + P[(i + 1) % n][1]) / 2];
  ctx.moveTo(...mid(n - 1));
  for (let i = 0; i < n; i++) ctx.quadraticCurveTo(...P[i], ...mid(i));
  ctx.closePath();
}
// the twisted tuck on top, like a little bun
const BUN = [[-1.2, -3.4], [-0.6, -5.8], [1.4, -6.8], [3.2, -5.8], [3, -3.6], [1, -3]];
function towel(ctx, a, mode, K) {
  const s = K.sc;
  const tw = a.hb?.towel ?? 0;
  ctx.save();
  K.headFrame(ctx, a);
  ctx.translate(s(TW[0]), s(TW[1]));
  ctx.rotate(-0.14 + tw * 0.25);
  ctx.scale(0.86, 0.86);
  ctx.beginPath();
  loopPath(ctx, TW_LOOP, s);
  loopPath(ctx, BUN, s);
  if (mode === 'line') {
    K.edge(ctx);
    ctx.restore();
    return;
  }
  ctx.fillStyle = K.colour(a, C.towel);
  ctx.fill('nonzero');
  // the wrap: shade underneath, two folds round it, a highlight, the pale woven edge along its bottom
  ctx.save();
  ctx.beginPath();
  loopPath(ctx, TW_LOOP, s);
  ctx.clip();
  K.glow(ctx, [s(1.4), s(2.6)], s(6.4), 0.55, C.towelD);
  K.glow(ctx, [s(-2.4), s(-2.2)], s(3.2), 0.6, C.towelL);
  ctx.lineCap = 'round';
  ctx.strokeStyle = K.tint(a, C.towelInk, 0.55);
  ctx.lineWidth = s(0.32);
  for (const k of [0, 1]) {
    ctx.beginPath();
    ctx.moveTo(s(-6.4), s(0.6 - k * 2.2));
    ctx.quadraticCurveTo(s(-1), s(-1 - k * 2.2), s(6.2), s(0.2 - k * 2.4));
    ctx.stroke();
  }
  ctx.strokeStyle = K.colour(a, C.towelEdge);
  ctx.lineWidth = s(0.8);
  ctx.beginPath();
  ctx.moveTo(s(-6.2), s(1.8));
  ctx.quadraticCurveTo(s(0), s(3), s(6.2), s(1.6));
  ctx.stroke();
  ctx.restore();
  // its own soft line along the bottom edge, where it sits on the fur
  ctx.beginPath();
  ctx.moveTo(s(-6.2), s(1.8));
  ctx.quadraticCurveTo(s(-2.8), s(2.8), s(0), s(2.7));
  ctx.quadraticCurveTo(s(3), s(2.7), s(6.2), s(1.6));
  ctx.strokeStyle = K.colour(a, C.towelInk);
  ctx.lineWidth = s(0.36);
  ctx.stroke();
  // the bun: paler, a spiral of the twist
  ctx.beginPath();
  loopPath(ctx, BUN, s);
  ctx.fillStyle = K.colour(a, C.towelL);
  ctx.fill();
  ctx.strokeStyle = K.colour(a, C.towelInk);
  ctx.lineWidth = s(0.32);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(s(0), s(-3.6));
  ctx.quadraticCurveTo(s(0.4), s(-5.8), s(1.8), s(-5.6));
  ctx.quadraticCurveTo(s(2.8), s(-5), s(2), s(-4.2));
  ctx.strokeStyle = K.tint(a, C.towelInk, 0.6);
  ctx.lineWidth = s(0.28);
  ctx.stroke();
  ctx.restore();
}

// ---------- its own moves (units: x, hop in body heights; angles in degrees; see the rodent table) ----------
// Bath Bomb: up on its haunches hugging a pastel bath bomb, wound back, lobbed at you; it lands in a fizz of bubbles
// and it claps its paws, delighted. Towel Roll: tucked into a fluffy ball, towel and all, it bowls into you, boings off,
// bounces twice and pops out with a shake. Cheek Pop: cheeks puffed to bursting, it leans back and spits two volleys of
// bath-salt crystals ("ptoo!"), then wipes its mouth, smug.
const MOVES = {
  bathBomb: {
    anticT: 0.34,
    keys: [
      [0, { sit: 0.7, hold: 0.32, throwArm: -0.3, crouch: 0.15, pitch: -13, head: -14, ears: 0.7, cheeks: 0.25, tailUp: 8, curl: 0.25 }],
      [0.05, { sit: 0.55, hold: 0.4, throwArm: 1, pitch: 9, head: 12, x: 0.05, ears: 0.05, jaw: 0.5, curl: -0.25 }, 'out'],
      [0.11, { sit: 0.55, hold: 0.5, throwArm: 0.85, pitch: 12, head: 14, x: 0.06, crouch: 0.12, jaw: 0.3, curl: -0.3 }, 'out'],
      [0.2, { sit: 0.5, hold: 0.45, throwArm: 0.45, pitch: 4, head: 5, x: 0.05, jaw: 0.1 }, 'io'],
      [0.3, { sit: 0.7, hold: 0.55, throwArm: 0, pitch: -5, head: -8, ears: 0.8, jaw: 0.7, x: 0.04, lift: 0.1 }, 'io'],
      [0.38, { sit: 0.75, hold: 0.62, pitch: -3, head: -4, ears: 0.9, jaw: 0.8, hop: 0.05, x: 0.04 }, 'out'],
      [0.46, { sit: 0.7, hold: 0.5, pitch: -4, head: -6, ears: 0.7, jaw: 0.6, hop: 0, crouch: 0.12, x: 0.04 }, 'in'],
      [0.54, { sit: 0.75, hold: 0.62, pitch: -2, head: -3, ears: 0.9, jaw: 0.8, hop: 0.04, x: 0.04 }, 'out'],
      [0.62, { sit: 0.65, hold: 0.5, pitch: -3, head: -5, ears: 0.6, jaw: 0.4, hop: 0, crouch: 0.1, x: 0.03 }, 'in'],
      [0.78, { sit: 0.3, hold: 0.2, pitch: 0, head: 0, ears: 0.3, jaw: 0, x: 0.02 }, 'io'],
      [1.05, {}],
    ],
    ham: 'bomb',
  },
  towelRoll: {
    anticT: 0.3,
    keys: [
      [0, { ball: 0.85, curl: 2.5, crouch: 0.2, x: 0.08, pitch: -6, head: 36, reach: -0.9, ears: -1, tailUp: 20 }],
      [0.07, { ball: 1, curl: 2.8, x: 0.34, hop: 0.05, crouch: 0, head: 40, reach: -1, ears: -1 }, 'out'],
      [0.12, { ball: 1, curl: 3, x: 0.37, hop: 0, crouch: 0.35, head: 40, reach: -1, ears: -1 }, 'io'],
      [0.27, { ball: 1, curl: 2.6, x: 0.15, hop: 0.55, crouch: 0, head: 40, reach: -1, ears: -1 }, 'io'],
      [0.42, { ball: 1, curl: 2.8, x: 0.05, hop: 0, crouch: 0.35, head: 40, reach: -1, ears: -1 }, 'io'],
      [0.51, { ball: 0.95, curl: 2.5, x: 0.04, hop: 0.14, crouch: 0, head: 38, reach: -1, ears: -1 }, 'io'],
      [0.6, { ball: 0.8, curl: 2, x: 0.04, hop: 0, crouch: 0.3, head: 30, reach: -0.8, ears: -0.9 }, 'io'],
      [0.72, { ball: 0, curl: -0.25, sit: 0.55, crouch: 0, head: -16, reach: 0.1, ears: 0.9, pitch: -7, x: 0.03, lift: 0.12 }, 'io'],
      [0.82, { sit: 0.45, head: 12, ears: 0.2, pitch: 3, x: 0.03 }, 'io'],
      [0.9, { sit: 0.42, head: -9, ears: 0.8, pitch: -2, x: 0.03 }, 'io'],
      [0.98, { sit: 0.38, head: 6, ears: 0.3, pitch: 1, x: 0.03 }, 'io'],
      [1.08, { sit: 0.3, head: -2, ears: 0.6, x: 0.02 }, 'io'],
      [1.38, {}],
    ],
    // (one roll forward into you, starting in the wind-up, half back up off you, half forward again to land)
    spin: [[-0.28, 0.12, 1], [0.12, 0.42, -0.5], [0.42, 0.74, 0.5]],
    ham: 'roll',
  },
  cheekPop: {
    anticT: 0.4,
    keys: [
      [0, { sit: 0.75, hold: 0.42, cheeks: 1, pitch: -11, head: -18, reach: -0.45, ears: 0.6, crouch: 0.1, curl: 0.35, tailUp: 12, lift: 0.12 }],
      [0.04, { sit: 0.5, hold: 0.3, cheeks: 0.35, pitch: 11, head: 17, reach: 1, jaw: 1, ears: -0.7, x: 0.05, curl: -0.35 }, 'out'],
      [0.1, { sit: 0.52, hold: 0.3, cheeks: 0.55, pitch: 6, head: 6, reach: 0.4, jaw: 0.15, ears: -0.2, x: 0.05 }, 'io'],
      [0.16, { sit: 0.5, hold: 0.3, cheeks: 0, pitch: 10, head: 15, reach: 0.9, jaw: 1, ears: -0.6, x: 0.06, curl: -0.3 }, 'out'],
      [0.27, { sit: 0.58, hold: 0.5, cheeks: 0, pitch: -5, head: -6, reach: -0.1, jaw: 0.1, ears: 0.4, x: 0.04, crouch: 0.12 }, 'io'],
      [0.36, { sit: 0.7, hold: 0.9, wash: 0.8, pitch: -1, head: 7, jaw: 0, ears: 0.5, x: 0.03 }, 'io'],
      [0.58, { sit: 0.72, hold: 0.9, wash: 0.8, pitch: -1, head: 5, ears: 0.5, x: 0.03 }],
      [0.7, { sit: 0.6, hold: 0.45, wash: 0, pitch: -3, head: -10, ears: 0.8, x: 0.03, lift: 0.1 }, 'io'],
      [0.92, { sit: 0.15, hold: 0.1, head: 0, ears: 0.3, x: 0.01 }, 'io'],
      [1.15, {}],
    ],
    ham: 'pop',
  },
};

// ---------- its idle acts: every so often, standing about on its own, it does one of four things ----------
// wash (scrubs its face, then pats its towel straight), stuff (crams its cheeks full, nibble by nibble), nap (tucked
// in a ball, a soap bubble swelling and popping at its nose), snow (belly down, wriggling side to side in the snow)
const ACT_EVERY = 26;
const ACT_AT = 11;
const nib = (u, f) => 0.5 - 0.5 * Math.cos(u * f);
const ACTS = [
  {
    name: 'wash',
    len: 6,
    at: (u) => {
      const sc = hold(u, 0.4, 0.8, 3.1, 3.5);
      const pat = hold(u, 3.4, 3.7, 5, 5.4);
      return {
        ch: { sit: 1, hold: 1 - pat * 0.15, wash: sc, head: 6 + Math.sin(u * 3) * 5 * sc - pat * 12, ears: 0.3 + pat * 0.6, pitch: -1 - pat * 3, curl: 0.1, nose: sc * 0.6 },
        face: sc > 0.5 ? 'happy' : u > 5.1 ? 'happy' : 'idle',
        towel: pat * (0.5 * Math.sin(u * 13)) * (1 - (u - 3.4) / 2.4) + sc * 0.08 * Math.sin(u * 15),
      };
    },
  },
  {
    name: 'stuff',
    len: 5,
    at: (u) => {
      const eat = hold(u, 0.3, 0.6, 3.6, 4);
      const full = Math.min(1, Math.max(0, (u - 0.6) / 3)) * hold(u, 0, 0.1, 4.2, 4.9);
      return {
        ch: { sit: 1, hold: 0.5 + eat * 0.5, head: 9 + nib(u, 16) * 2, jaw: eat * nib(u, 16) * 0.6, cheeks: full, nose: 0.5 + 0.5 * Math.sin(u * 30), ears: 0.3, curl: 0.15 },
        face: u > 3.7 ? 'stuffed' : u > 2.2 && nib(u, 3) > 0.8 ? 'blink' : null,
      };
    },
  },
  {
    name: 'nap',
    len: 8,
    at: (u) => {
      const br = Math.sin(u * 2.6);
      return { ch: { ball: 0.85, curl: 2.7 + br * 0.05, lift: br * 0.1, pitch: 4, head: 34, reach: -0.9, ears: -0.7, tailUp: 30, nose: 0 }, face: u > 0.6 && u < 7.4 ? 'doze' : 'blink', snore: u > 1 && u < 7.2 ? ((u - 1) % 2.4) / 2.4 : -1 };
    },
  },
  {
    name: 'snow',
    len: 3.8,
    at: (u) => {
      const w = hold(u, 0.25, 0.6, 3, 3.4);
      return { ch: { crouch: 0.6 * w, curl: 0.3 + 0.12 * Math.sin(u * 11), pitch: (4 + Math.sin(u * 9) * 8) * w, head: Math.sin(u * 9 + 1) * 10 * w, x: Math.sin(u * 9) * 0.03 * w, ears: -0.3, jaw: 0.4 * w, tailUp: 10 * w }, face: 'happy', flakes: w };
    },
  },
];
const actNow = (m, a) => {
  // (dev pages: m.hbAct = { name, at } plays that act from `at`)
  if (m.hbAct) {
    const A = ACTS.find((x) => x.name === m.hbAct.name);
    const u = (a.t ?? 0) - m.hbAct.at;
    return A && u >= 0 && u < A.len ? { A, u, w: hold(u, 0, 0.45, A.len - 0.5, A.len) } : null;
  }
  const t = (a.t ?? 0) + (m.uid % 13) * 2.1;
  const n = Math.floor(t / ACT_EVERY);
  const u = t - n * ACT_EVERY - ACT_AT;
  const A = ACTS[(n + m.uid) % ACTS.length];
  return u >= 0 && u < A.len ? { A, u, w: hold(u, 0, 0.45, A.len - 0.5, A.len) } : null;
};

// ---------- its effects (deterministic in the move's time: no random) ----------
const hash = (n) => {
  const q = Math.sin(n * 12.9898) * 43758.5453;
  return q - Math.floor(q);
};
const BOMB = ['#bfeee0', '#ffc6dc', '#d9ccff'];
function bomb(ctx, x, y, r, spin, K, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  const g = ctx.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, K.colour(a, BOMB[0]));
  g.addColorStop(0.5, K.colour(a, BOMB[1]));
  g.addColorStop(1, K.colour(a, BOMB[2]));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = K.colour(a, '#b59ac4');
  ctx.lineWidth = r * 0.16;
  ctx.stroke();
  // (a white swirl, a pin of light)
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.5, -2.4, 0.9);
  ctx.strokeStyle = 'rgba(255,255,255,0.85)';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.2;
  ctx.stroke();
  ctx.restore();
  K.glow(ctx, [x - r * 0.35, y - r * 0.4], r * 0.45, 0.9, '#ffffff');
}
function bubble(ctx, x, y, r, al) {
  if (r <= 0.05 || al <= 0.01) return;
  ctx.globalAlpha = al;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
  ctx.strokeStyle = '#b8a8d8';
  ctx.lineWidth = Math.max(0.3, r * 0.2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x - r * 0.35, y - r * 0.35, r * 0.28, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
// (a soft twinkle: a round dot with four short rounded rays, never spiky)
function twinkle(ctx, x, y, r, al, col) {
  if (al <= 0.01) return;
  ctx.globalAlpha = al;
  ctx.strokeStyle = col;
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.55;
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.lineTo(x + r, y);
  ctx.moveTo(x, y - r);
  ctx.lineTo(x, y + r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r * 0.45, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
const SALT = ['#ffffff', '#ffd6e4', '#e3d8ff', '#d4f3ea'];
function crystal(ctx, x, y, r, rot, col, K, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const q = (i * TAU) / 6;
    const rr = r * (i % 3 === 0 ? 1.25 : 0.85);
    i ? ctx.lineTo(Math.cos(q) * rr, Math.sin(q) * rr) : ctx.moveTo(Math.cos(q) * rr, Math.sin(q) * rr);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.fillStyle = K.colour(a, col);
  ctx.fill();
  ctx.strokeStyle = K.colour(a, '#b8a6cc');
  ctx.lineWidth = r * 0.3;
  ctx.stroke();
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-r * 0.3, -r * 0.3, r * 0.3, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
// a thrown thing's place, k 0..1 through its flight from p0 to p1, over an arc `h` high
const arc = (p0, p1, k, h) => [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k - h * 4 * k * (1 - k)];
function fx(ctx, m, a, K) {
  const sk = a.bk;
  const s = K.sc;
  const mv = a.rdMove?.mv;
  const t = a.rdMove?.t ?? 0;
  ctx.save();
  const BR = s(3);
  const hand = () => [sk.legs.foreN.P[0] + BR * 0.8, sk.legs.foreN.P[1] - BR * 0.7];
  if (mv?.ham === 'bomb') {
    const st = a.mo.rig;
    const LAND = 0.16;
    if (t < 0.03) {
      st.hbFrom = hand();
      bomb(ctx, ...st.hbFrom, BR, t * 2, K, a);
    } else {
      const p0 = st.hbFrom ?? hand();
      const p1 = [p0[0] + s(24), -BR];
      const k = (t - 0.03) / (LAND - 0.03);
      if (k < 1) bomb(ctx, ...arc(p0, p1, k, s(7)), BR, k * 7, K, a);
      else {
        // (it lands and fizzes away: shrinking, a ring of bubbles bursting out and floating up, soft twinkles)
        const f = (t - LAND) / 0.75;
        if (f < 1) {
          const sh = 1 - f;
          for (let i = 0; i < 3; i++) K.glow(ctx, [p1[0] + s((i - 1) * 4), p1[1] - s(2 + f * 5) - s(i % 2) * 2], s(5 + 4 * f), 0.55 * (1 - f) ** 1.5, BOMB[i]);
          if (sh > 0.15) bomb(ctx, p1[0], p1[1] + BR * (1 - sh), BR * sh, f * 3, K, a);
          for (let i = 0; i < 9; i++) {
            const q = Math.PI + (i / 8) * Math.PI;
            const e = 1 - (1 - Math.min(1, f * 1.6)) ** 3;
            const d = s(3 + 6 * hash(i + 1)) * e;
            const bx = p1[0] + Math.cos(q) * d + Math.sin(f * 8 + i) * s(0.6);
            const by = p1[1] + Math.sin(q) * d * 0.8 - f * s(9) * (0.5 + hash(i + 7));
            bubble(ctx, bx, by, s(1 + 1.2 * hash(i + 3)) * (1 - f * 0.4), Math.min(1, (1 - f) * 1.6));
          }
          for (let i = 0; i < 3; i++) {
            const tw = Math.max(0, 1 - Math.abs(f * 3 - i * 0.7 - 0.3) * 1.6);
            twinkle(ctx, p1[0] + s(-5 + i * 5), p1[1] - s(5 + 3 * hash(i + 11)), s(1.1) * tw, tw, i === 1 ? '#ffe9a8' : '#ffd0e2');
          }
        }
      }
    }
  } else if (mv?.ham === 'pop') {
    // (two volleys of salt crystals fanned from its mouth, bouncing once and fading, a little white "ptoo" puff each)
    for (const [t0, n, seed] of [[0.04, 5, 1], [0.16, 3, 9]]) {
      const u = t - t0;
      if (u < 0 || u > 0.7) continue;
      const [mx, my] = st0(a, sk, t0, seed);
      for (let i = 0; i < 3; i++) bubble(ctx, mx + s(1 + i * 1.2) + u * s(10), my + s((i - 1) * 1.1), s(0.9 - i * 0.15) * (1 + u * 2), Math.max(0, 1 - u * 4) * 0.9);
      for (let i = 0; i < n; i++) {
        const ang = -0.55 + (i / Math.max(1, n - 1)) * 0.8 + (hash(seed + i) - 0.5) * 0.15;
        const sp = s(70 + 30 * hash(seed + i + 4));
        let x = mx + Math.cos(ang) * sp * u;
        let y = my + Math.sin(ang) * sp * u + 0.5 * s(260) * u * u;
        if (y > -s(0.8)) y = -s(0.8) - Math.abs(Math.sin((y + s(0.8)) / s(5))) * s(2.4);
        const al = Math.min(1, (0.7 - u) * 4);
        ctx.globalAlpha = al;
        crystal(ctx, x, y, s(1.25 + 0.45 * hash(seed + i + 2)), u * 12 + i, SALT[(i + seed) % SALT.length], K, a);
        if (i === 1) twinkle(ctx, x + s(1.5), y - s(1.5), s(0.8), al * Math.max(0, Math.sin(u * 18)), '#ffffff');
      }
    }
  } else if (mv?.ham === 'roll') {
    // (snow flung up behind it as it rolls in, a burst of suds where it hits you, a puff where it lands)
    const back = [sk.pivot[0] - s(6), -s(1)];
    if (t > -0.1 && t < 0.2) {
      for (let i = 0; i < 6; i++) {
        const u = ((t + 0.1) * 3 + i / 6) % 1;
        twinkle(ctx, back[0] - u * s(9) - s(i % 3), back[1] - u * s(7) * (0.6 + hash(i)) + u * u * s(5), s(0.6), (1 - u) * 0.8, '#ffffff');
      }
    }
    for (const [t0, big] of [[0.07, 1], [0.42, 0.55]]) {
      const u = (t - t0) / 0.6;
      if (u < 0 || u > 1) continue;
      const at = big === 1 ? [sk.pivot[0] + s(10), sk.pivot[1]] : [sk.pivot[0], -s(1)];
      for (let i = 0; i < (big === 1 ? 7 : 4); i++) {
        const q = -Math.PI * (0.1 + 0.8 * (i / 6)) + (big === 1 ? 0.3 : 0);
        const e = 1 - (1 - Math.min(1, u * 1.8)) ** 3;
        const d = s(4 + 4 * hash(i + t0 * 10)) * e * big;
        bubble(ctx, at[0] + Math.cos(q) * d, at[1] + Math.sin(q) * d - u * s(4), s(0.7 + 0.8 * hash(i + 5)) * big, (1 - u) * 0.95);
      }
      if (big === 1) twinkle(ctx, at[0] + s(2), at[1] - s(4), s(1.4) * (1 - u), 1 - u, '#ffe9a8');
    }
  }
  // (idle acts: the nap's soap bubble at its nose; snow kicked up while it wriggles)
  const c = a.hb;
  if (c?.snore >= 0) {
    const [nx, ny] = sk.headPt([9, 0.6]);
    const k = c.snore;
    const r = s(0.6 + 2.4 * Math.min(1, k / 0.85));
    if (k < 0.85) bubble(ctx, nx + r * 0.6, ny - r * 0.2, r, 0.9 * c.actW);
    else for (let i = 0; i < 4; i++) twinkle(ctx, nx + s(2.5) + Math.cos(i * 1.57 + 0.78) * s(3) * (k - 0.85) * 8, ny + Math.sin(i * 1.57 + 0.78) * s(3) * (k - 0.85) * 8, s(0.5), (1 - (k - 0.85) / 0.15) * c.actW, '#ffffff');
  }
  if (c?.flakes > 0.05) {
    for (let i = 0; i < 6; i++) {
      const u = ((a.t ?? 0) * 0.9 + i / 6) % 1;
      const x = sk.pivot[0] + s(-8 + 16 * hash(i + 2)) + Math.sin(u * 6 + i) * s(1.5);
      twinkle(ctx, x, -s(1) - u * s(10), s(0.55), c.flakes * (1 - u) * 0.9, '#ffffff');
    }
  }
  ctx.restore();
}
// (where its mouth was when it spat, kept so a volley flies from where it left)
function st0(a, sk, t0, seed) {
  const st = a.mo.rig;
  const key = `hbM${seed}`;
  const t = a.rdMove?.t ?? 0;
  if (t < t0 + 1 / 30 || !st[key]) st[key] = [sk.mouth[0] + 0, sk.mouth[1]];
  return st[key];
}

const LOOK = {
  kind: 'hamster',
  // (its ears moved apart so they poke out of the towel, the far one behind, the near one in front of the tuck)
  P: { scale: 1.2, ears: { near: [4.4, -5.2], far: [-5.8, -4.8], ang: -78 }, head: { pouch: 1 } },
  C: { lt: '#ffffff', base: '#fbf7f2', sh: '#e9e3f0', deep: '#c6bcd8', guide: '#bcaecb', nose: '#ff9fb2', inner: '#ffc2cc', tooth: '#ffffff', mouth: '#a5546c' },
  ink: INK,
  face,
  over: {
    body: stripe,
    // (over the near ear's root: the ear pokes out from under the towel's front edge)
    earN: towel,
    foreN: paw('foreN'),
    // (its little hands, when held up: pink paws)
    hands: (ctx, a, mode, K) => {
      if (mode === 'line') return;
      const u = clamp((a.bk.hk - 0.45) / 0.3, 0, 1);
      const up = u * u * (3 - 2 * u);
      if (up <= 0.01) return;
      ctx.globalAlpha *= up;
      ctx.beginPath();
      K.pawPath(a.bk.legs.foreN, true)(ctx, 0);
      ctx.fillStyle = K.colour(a, C.paw);
      ctx.fill();
      ctx.strokeStyle = K.colour(a, C.pawD);
      ctx.lineWidth = K.sc(0.3);
      ctx.stroke();
    },
    foreF: paw('foreF'),
    hindN: paw('hindN'),
    hindF: paw('hindF'),
  },
  moves: MOVES,
  fx,
  // its face and towel for the move it is in, its idle acts, and its look on dev pages (m.sheetPose, m.hbMood)
  pose: (m, a, out, K, mv, mt) => {
    const c = { face: null, towel: 0, snore: -1, flakes: 0, actW: 0 };
    a.hb = c;
    const go = (pose, w = 1) => {
      for (const [ch, v] of Object.entries(pose)) out[ch] = (out[ch] ?? 0) + (v - (out[ch] ?? 0)) * w;
    };
    const alive = m.hp > 0;
    const angry = alive && (m.aggroUntil ?? 0) > (a.now ?? 0);
    if (alive && !mv) {
      const act = angry ? null : actNow(m, a);
      if (act) {
        const w = act.w * (1 - (a.walkW ?? 0));
        const r = act.A.at(act.u);
        go(r.ch, w);
        c.actW = w;
        if (w > 0.5 && r.face) c.face = r.face;
        c.towel = (r.towel ?? 0) * w;
        c.snore = r.snore ?? -1;
        c.flakes = (r.flakes ?? 0) * w;
      } else if (angry) {
        // (on your heels: huffy, cheeks a little puffed)
        go({ cheeks: 0.25, ears: -0.2 });
        c.face = 'angry';
      }
    }
    // faces through its moves; the towel jolts with every bump and settles
    const jolt = (t0) => (mt > t0 ? Math.sin((mt - t0) * 30) * Math.exp(-(mt - t0) * 7) : 0);
    if (mv === MOVES.bathBomb) {
      c.face = mt < 0.24 ? 'angry' : 'happy';
      c.towel = 0.35 * jolt(0.02) + 0.2 * jolt(0.38) + 0.2 * jolt(0.54);
    } else if (mv === MOVES.towelRoll) {
      c.face = mt < 0.66 ? 'angry' : mt < 1.1 ? 'happy' : null;
      c.towel = 0.5 * jolt(0.12) + 0.4 * jolt(0.42) + 0.4 * jolt(0.74);
    } else if (mv === MOVES.cheekPop) {
      c.face = mt < 0 ? 'stuffed' : mt < 0.26 ? 'angry' : mt < 0.62 ? 'blink' : 'happy';
      c.towel = 0.35 * jolt(0.04) + 0.25 * jolt(0.16);
    } else if (mv === K.moves.wash) c.face = 'happy';
    if (m.sheetPose === 'sit') go({ sit: 1, hold: 0.4 });
    if (m.sheetPose === 'ball') go({ ball: 1 });
    if (m.sheetPose === 'stuffed') go({ cheeks: 1 });
    if (m.sheetPose === 'wash') go({ sit: 1, hold: 1, wash: 1, head: 6 });
    if (!alive) c.face = 'dead';
    else if ((a.hurtAgo ?? 9) < 0.45) c.face = 'hurt';
    if (m.hbMood ?? m.sheetFace) c.face = m.hbMood ?? m.sheetFace;
  },
};

const D = dressedRodent(LOOK);
export const BATH_HAMSTER = {
  art: { ...D.art, noHop: true },
  w: Math.round(D.w),
  h: Math.round(D.h),
  speed: D.speed,
};
