// The Moss Owlet's head (2026-12-12, remade from scratch for Mossy Woods, Lv 11): a downy owlet chick in its first
// rain-cloud grey fluff that has caught the woods' sadness ("Sad Is Catching": the weeping willow, the poetry readings,
// the line of hankies). Painted with the bosses' fine painting kit (render/bossart/kit.js) the way Lady Fubuki's and
// the Glass Snail's heads were; its eyes and its moss tufts are offered on two switches (EYE_STYLES, HAIR_STYLES) for
// the player to pick from, drawn in this real head by the studio's `styles` job.
// Its design units: the head about 43 wide, its middle at the origin, y down, facing right (+x) in a three-quarter view,
// one light from the upper right. The rig draws it at FK game px to a unit (base.js, the head's frame).
//   head    big and round, no neck: an owl's broad round head sitting straight on its fluffy body; rain-cloud blue-grey
//           down, lit on the crown, a soft fluffy wisp or two on top
//   disc    an owl's facial disc: a cream heart (two round lobes round the eyes meeting in a soft V between them and a
//           point under the beak), its ruff a soft warm rim; in three-quarter view slid toward the front, the far lobe
//           narrower
//   eyes    big and round in the disc, wet, worried (their outer corners drooping, the feather brows' inner ends up)
//   brows   pale feather brows from the V of the disc out over each eye: they act (sad, cross, surprised, pleased)
//   beak    a small peach hook, half hidden in soft cream whisker feathers
//   tufts   an owl's ear tufts, here two long drooping strands of moss from the top of its head (a tiny weeping willow
//           of its own), growing from a little cushion of moss on its crown
import { cr, poly, ribbon, swell, rgba, mixHex, lin, rad, ell, piece, drawPiece, pieceArt, PIECE_LOG, lerp, clamp, TAU, sideOf } from '../bossart/kit.js';

// game px to one of its units (its head 43 units wide: about 16 px)
export const FK = 0.42;
// (its lines: the rig's 2 px line, in its units)
const LWD = 2 / FK;

export const T = {
  out: '#6d7896',
  DOWN: { hi: '#eef2fa', lt: '#d5ddec', base: '#b6c1d8', sh1: '#98a3c1', sh2: '#7d88aa', deep: '#666f92' },
  DISC: { hi: '#ffffff', lt: '#f9f7f4', base: '#ece8e4', sh: '#dcd6d6', rim: '#b6b0ba', deep: '#948ca0' },
  BEAK: { hi: '#fff2e2', lt: '#ffdfc0', base: '#f4c296', sh: '#d99c74', deep: '#a8705a' },
  BLUSH: '#ff98b0',
  // (the woods' own moss and willow greens, render/woods/pieces.js MOSS and WILL, so it belongs there)
  MOSS: { hi: '#e8f8c4', lt: '#bce48e', base: '#90cc6e', sh1: '#66aa5e', sh2: '#4a8650', deep: '#3c7046', out: '#5a8a5c' },
  WILL: ['#f2fbe4', '#d2ecb6', '#aedc9e', '#84c496', '#5e9e86'],
};

const L2 = (a, b, u) => [lerp(a[0], b[0], u), lerp(a[1], b[1], u)];
// (quantised turn steps: its face and eyes painted at a few turns round to face us, never cross-faded)
const qf = (f, n) => Math.round(clamp(f, 0, 1) * n) / n;

// ---------- Its head: big, broad and round ----------
const HEAD_U = cr([[0, -18.6], [10.4, -17.8], [17.8, -12.8], [21.6, -4.6], [21.4, 4.4], [17.8, 12], [10, 17.2], [0, 18.8], [-10, 17.4], [-17.8, 12.2], [-21.6, 4.2], [-21.6, -4.8], [-18, -13], [-10.6, -17.8]], true, 4);
export const HEAD = () => poly(HEAD_U);
export const HEAD_PTS = HEAD_U.map(([x, y]) => [x * FK, y * FK]);
// where the facial disc sits: slid toward the front in three-quarter view, in the middle facing us
const discX = (q) => lerp(3.6, 0, q);
// the disc: two round lobes round the eyes, a soft V between them on top, a point under the beak
function discPts(q) {
  const cx = discX(q);
  const wn = lerp(15.6, 14.8, q);
  const wf = lerp(12, 14.8, q);
  return cr([
    [cx + lerp(0.4, 0, q), -7.4],
    [cx + wf * 0.44, -11.6], [cx + wf * 0.88, -9.6], [cx + wf * 1.04, -2.6], [cx + wf * 0.94, 5.2], [cx + wf * 0.52, 11.6],
    [cx + lerp(0.7, 0, q), 14.6],
    [cx - wn * 0.52, 11.6], [cx - wn * 0.94, 5.2], [cx - wn * 1.04, -2.6], [cx - wn * 0.88, -9.6], [cx - wn * 0.44, -11.6],
  ], true, 6);
}
// the eyes' middles in the head (the near one toward us, the far one past the beak, a little smaller, foreshortened)
export const eyeAt = (which, q) => (which === 'N' ? [discX(q) - lerp(6.9, 7.3, q), -0.6] : [discX(q) + lerp(6.4, 7.3, q), -0.9]);
export const eyeScale = (which, q) => (which === 'N' ? [1, 1] : [lerp(0.8, 1, q), lerp(0.94, 1, q)]);

// ---------- Its expressions (each a face and its eyes) ----------
// eye: lid (0 open .. 1 shut), droop (the outer corner lower: sad), bot (the lower lid up: smiling, squinting),
// look ([x, y] where the irises turn, -1..1), tear (a tear welling on the lower lid); closed: a shut drawing instead
// (swapped in at once, never faded). brow: how its feather brows sit: [inner end up, outer end up] in units.
const EXPR = {
  // (its usual: gently mournful, the woods' sadness caught)
  calm: { eye: { lid: 0.16, droop: 0.22, look: [0.18, 0.1] }, brow: [2.4, -1.4], mouth: 'shut', blush: 0.7 },
  sniffle: { eye: { lid: 0.3, droop: 0.3, look: [0.1, 0.3], tear: 1 }, brow: [3.6, -2], mouth: 'wobble', blush: 0.95 },
  happy: { closed: 'happy', brow: [0.6, 1], mouth: 'open', blush: 1 },
  cross: { eye: { lid: 0.34, droop: -0.18, look: [0.4, 0.1] }, brow: [-2.6, 1.6], mouth: 'shut', blush: 0.8 },
  wide: { eye: { lid: 0, droop: 0.05, look: [0.1, -0.1] }, brow: [3, 2.2], mouth: 'open', blush: 0.6 },
  hurt: { closed: 'squeeze', brow: [3.4, -2.2], mouth: 'wobble', blush: 0.8 },
  // (its Hoo Lament: eyes screwed shut, its beak wide in a wail, flushed)
  wail: { closed: 'squeeze', brow: [4, -2.6], mouth: 'open', blush: 1 },
  blink: { closed: 'down', brow: [2.4, -1.4], mouth: 'shut', blush: 0.7 },
};
export const FACES = Object.keys(EXPR);
export const exprOf = (name) => EXPR[name] ?? EXPR.calm;

// ---------- Eyes ----------
// Four styles for the player to pick from (2026-12-12), each painted at full finish in this head.
export const EYE_STYLES = {
  A: { label: 'A  puddle: all glossy dark like a chick’s, a big window glint, wet along the lower lid' },
  B: { label: 'B  willow: a willow-green owl iris with a gold ring round a big pupil' },
  C: { label: 'C  moonstone: a pale misty silver-blue iris, heavier lids, a tear always welling' },
  D: { label: 'D  sorrow: warm brown under heavy sad lids, a soft lower lid, sleepy and heartbroken' },
};
export const EYE = { style: 'A' }; // picked by the player 2026-12-12: A puddle
const ES = () => (EYE_STYLES[EYE.style] ? EYE.style : 'A');
// each style's make: its iris colours (ring, dark top, middle, bottom glow), pupil, lids
const ST = {
  A: { ir: ['#1c1630', '#2a2142', '#3a2f5c', '#66609a'], pupil: 0.62, pupilC: '#120d20', size: 0.92, lid: 0, droop: 0.04, rim: '#2c2440', glint: 'window', wet: 1, fibres: 0 },
  B: { ir: ['#24452c', '#3f6e3a', '#78a845', '#d8e070'], gold: '#f1c84a', pupil: 0.5, pupilC: '#141c12', size: 0.8, lid: 0.04, droop: 0.06, rim: '#2a3a2a', glint: 'round', wet: 0.5, fibres: 1 },
  C: { ir: ['#3e4a66', '#7d8eae', '#b9c8de', '#eef4fb'], pupil: 0.46, pupilC: '#232a3e', size: 0.78, lid: 0.16, droop: 0.1, rim: '#3a3f58', glint: 'round', wet: 0.8, fibres: 1, tear: 0.7 },
  D: { ir: ['#3a2214', '#6a3e22', '#a86a3a', '#e8b878'], pupil: 0.48, pupilC: '#1e120a', size: 0.82, lid: 0.3, droop: 0.12, bot: 0.1, rim: '#3a2a26', glint: 'round', wet: 0.6, fibres: 0.6 },
};
const EW = 13;
const EH = 13.6;

// The opening of an eye (its middle at the origin): a round eye, its top lid lowered by `lid` and tipped by `droop`
// (o = +1: the near eye, its inner corner toward +x; -1 the far one); the lower lid raised by `bot`.
function openingOf(o, lid, droop, bot) {
  const rx = EW / 2;
  const ry = EH / 2;
  const N = 28;
  const top = [];
  const low = [];
  for (let i = 0; i <= N; i++) {
    const x = -rx + (2 * rx * i) / N;
    const e = Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
    // u: 0 at the outer corner, 1 at the inner
    const u = ((o * x) / rx + 1) / 2;
    const lidY = -ry + lid * EH + droop * EH * (0.55 - u) * 0.9 - Math.sin(Math.PI * u) * EH * 0.05;
    const botY = ry - bot * EH * (0.4 + 0.6 * Math.sin(Math.PI * u));
    const yt = Math.max(-ry * e, lidY);
    const yb = Math.min(ry * e, botY);
    top.push([x, Math.min(yt, yb)]);
    low.push([x, Math.max(yt, yb)]);
  }
  return { top, low, pts: [...top, ...low.reverse()], rx, ry };
}

// A shut eye: the lid down in a soft curve ('down': a blink, 'happy': a smiling arc, 'squeeze': > < pointing in).
function shutEye(P, o, kind, S) {
  const rim = S.rim;
  if (kind === 'happy') {
    P.stroke(cr([[-5.4, 1.6], [-2.6, -1.8], [0, -2.6], [2.6, -1.8], [5.4, 1.6]], false, 5), rim, 1.5);
    return;
  }
  if (kind === 'squeeze') {
    // (> < pointing in toward the beak)
    const k = o;
    P.stroke(cr([[-4.8 * k, -3.4], [2.6 * k, -0.2], [-4.6 * k, 3]], false, 4), rim, 1.5);
    return;
  }
  // the blink: the lid closed, its edge a soft curve drooping at the outer corner, the lid's down over the eye
  const lidShape = ell(0, 0, EW / 2, EH / 2);
  P.detail(lidShape, lin(0, -EH / 2, 0, EH / 2, [[0, T.DOWN.base], [1, T.DOWN.sh1]]));
  P.stroke(cr([[-5.6 * o, 2.6], [-2.6 * o, 3.6], [0.6 * o, 3.4], [3.6 * o, 2.2], [5.4 * o, 0.8]], false, 5), rim, 1.3);
}

// The eye in its style: the round socket shade in the disc, the iris (or the glossy dark of a chick's eye), the pupil,
// the glints, the lid and its rim, the wet shine and a tear.
// (layer: 'all' the whole eye in one picture, as eyePiece paints it; in play (drawEye) it comes in layers instead, so
// a glance never paints a new picture: 'back' the socket and the white, 'shade' the lid's shade, 'top' the rims, the
// lid, the wet and a tear, each painted once for its mood and lids; the iris and the glints painted once and moved to
// where the eye looks, clipped to the opening as here.)
const lidsOf = (S, ex) => [clamp((S.lid ?? 0) + (ex.lid ?? 0), 0, 0.96), (S.droop ?? 0) + (ex.droop ?? 0), (S.bot ?? 0) + (ex.bot ?? 0)];
const irisR = (S) => (S.size * Math.min(EW, EH)) / 2;
const irisAt = (S, [lx, ly]) => {
  const ir = irisR(S);
  return [lx * (EW / 2 - ir) * 0.9, ly * (EH / 2 - ir) * 0.9 + 0.3];
};
// the iris, its glow, ring and pupil (clipped to the opening W where one is given)
function paintIris(P, S, ix, iy, W) {
  const ir = irisR(S);
  const iris = ell(ix, iy, ir, ir * 1.02);
  const WI = W ? [W, iris] : iris;
  const [ring, dk, mid, low2] = S.ir;
  P.detail(iris, lin(ix, iy - ir, ix, iy + ir, [[0, dk], [0.45, mid], [1, low2]]), { clip: W });
  // the iris's glow from below (light through the wet lens)
  P.detail(ell(ix, iy + ir * 0.45, ir * 0.78, ir * 0.42), rgba(low2, 0.55), { clip: WI, blur: 0.9 });
  if (S.gold) P.detail(ell(ix, iy + 0.1, ir * 0.72, ir * 0.72), 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(S.gold, 0.85), slw: 1.3, blur: 0.25 });
  if (S.fibres) {
    for (let k = 0; k < 16; k++) {
      const an = (k / 16) * TAU + 0.15;
      const at = (r) => [ix + Math.cos(an) * ir * r, iy + Math.sin(an) * ir * r];
      P.stroke([at(S.pupil * 1.05), at(0.88 + (k % 3) * 0.03)], rgba('#ffffff', (0.14 + (Math.sin(an) > 0 ? 0.14 : 0)) * S.fibres), 0.34, { clip: WI });
    }
  }
  // the ring round the iris
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(ring, 0.6), slw: 2, blur: 0.5 });
  // the pupil
  P.detail(ell(ix + 0.1, iy + 0.1, ir * S.pupil, ir * S.pupil * 1.04), rad(ix, iy, ir * S.pupil * 1.1, [[0, S.pupilC], [0.8, S.pupilC], [1, mixHex(S.pupilC, dk, 0.6)]]), { clip: W });
}
// the glints: a big soft window up toward the light, a small one low on the other side
function paintGlints(P, S, ix, iy, W) {
  const ir = irisR(S);
  const gx = ix + ir * 0.34;
  const gy = iy - ir * 0.36;
  if (S.glint === 'window') {
    P.detail(poly(cr([[gx - 2.2, gy - 1.6], [gx + 1.6, gy - 2.2], [gx + 2.4, gy + 1.2], [gx - 1.4, gy + 1.9]], true, 4)), '#ffffff', { clip: W });
    P.detail(ell(gx - 0.4, gy - 0.4, 1, 0.8), rgba('#ffffff', 0.9), { clip: W, blur: 0.3 });
  } else {
    P.detail(ell(gx, gy, ir * 0.27, ir * 0.25), '#ffffff', { clip: W });
  }
  P.detail(ell(ix - ir * 0.42, iy + ir * 0.44, ir * 0.14, ir * 0.12), rgba('#ffffff', 0.9), { clip: W });
}
function paintEye(P, o, st, ex, look, layer = 'all') {
  const S = ST[st];
  const [lid, droop, bot] = lidsOf(S, ex);
  const all = layer === 'all';
  if (all || layer === 'back') {
    // the socket: a soft shade round the eye in the cream disc (an owl's eye sits in a ring of finer feathers)
    P.detail(ell(0.2 * o, 0.6, EW * 0.64, EH * 0.62), rgba(T.DISC.sh, 0.55), { blur: 1.2 });
    P.detail(ell(0, 0.2, EW * 0.56, EH * 0.55), rgba(T.DISC.rim, 0.22), { blur: 0.8 });
  }
  const { top, low, pts, ry } = openingOf(o, lid, droop, bot);
  const W = poly(pts);
  // the white round the iris (an owl's shows almost none: a soft pale rim)
  if (all || layer === 'back') P.detail(W, lin(0, -ry, 0, ry, [[0, '#d9dcea'], [0.5, '#f4f4fa'], [1, '#ffffff']]));
  const [ix, iy] = irisAt(S, look);
  if (all) paintIris(P, S, ix, iy, W);
  // the lid's shade over the top of the eye
  if (all || layer === 'shade') P.detail(poly(ribbon(top, () => EH * 0.34, { n: 1 })), rgba('#3a3458', 0.3), { clip: W, blur: 0.9 });
  if (all) paintGlints(P, S, ix, iy, W);
  if (!all && layer !== 'top') return;
  // wet along the lower lid: a thin bright shine, the eye brimming
  if (S.wet) P.detail(poly(ribbon(low.slice(4, -4), swell(1.3, 0.05), { n: 1 })), rgba('#e6f2ff', 0.75 * S.wet), { clip: W, blur: 0.35 });
  // the rim: the lid line strong (thicker toward the outer corner), the lower line soft
  P.detail(poly(ribbon(top, (u) => lerp(o > 0 ? 1.9 : 0.9, o > 0 ? 0.9 : 1.9, u) + 0.25 * Math.sin(Math.PI * u), { n: 1 })), S.rim);
  P.detail(poly(ribbon(low.slice(3, -3), swell(0.7, 0.08), { n: 1 })), rgba(S.rim, 0.55), { blur: 0.15 });
  // the lid above the line, the down coming down over the eye
  if (lid > 0.02 || droop > 0) {
    const above = poly([...top, [EW / 2 + 1, -EH / 2 - 2], [-EW / 2 - 1, -EH / 2 - 2]]);
    P.detail(above, lin(0, -EH / 2, 0, EH * 0.2, [[0, T.DOWN.lt], [1, T.DOWN.base]]), { clip: ell(0, 0, EW / 2 + 0.6, EH / 2 + 0.6) });
    P.detail(poly(ribbon(top, () => 1.6, { n: 1 })), rgba(T.DOWN.sh2, 0.5), { clip: above, blur: 0.4 });
  }
  // a tear welling at the inner corner of the lower lid
  const tear = Math.max(S.tear ?? 0, ex.tear ?? 0);
  if (tear > 0) {
    const ic = low[o > 0 ? low.length - 4 : 3];
    const tx = ic[0] - o * 0.6;
    const ty = ic[1] + 0.8;
    P.detail(poly(cr([[tx, ty - 2.2 * tear], [tx + 1.5, ty + 0.4], [tx, ty + 1.7], [tx - 1.5, ty + 0.4]], true, 5)), lin(tx, ty - 2, tx, ty + 2, [[0, rgba('#dff0ff', 0.9)], [1, rgba('#9cc8f0', 0.95)]]), { stroke: rgba('#6fa0d4', 0.8), slw: 0.4 });
    P.detail(ell(tx + 0.4, ty - 0.2, 0.5, 0.6), '#ffffff');
  }
}

// (gaze: where it's looking just now, [x, y] -1..1 on top of its mood's look, its eyes glancing about; lid: its lids
// heavy with sleep, 0..1 on top of its mood's. Both in eighths, so a glance moves the irises in small even steps.)
// (back: its head turned right round, looking behind it: its mood's look turns the other way)
function eyeOf(which, name, blink, f, gaze, lidUp, back) {
  const st = ES();
  const ex = exprOf(name);
  const q = qf(f, 8);
  // (the far eye looks the same way as the near one; facing us both look straight out)
  const o = which === 'F' ? -1 : 1;
  const e0 = ex.eye ?? {};
  const g8 = (v) => Math.round(clamp(v, -1, 1) * 8) / 8;
  const gx = g8(gaze?.[0] ?? 0);
  const gy = g8(gaze?.[1] ?? 0);
  const lu = Math.round(clamp(lidUp, 0, 0.9) * 10) / 10;
  const e = lu ? { ...e0, lid: lerp(e0.lid ?? 0, 0.92, lu) } : e0;
  const look = [clamp((e.look?.[0] ?? 0.15) * (1 - q) * (back ? -1 : 1) + gx * 0.7, -0.85, 0.85), clamp((e.look?.[1] ?? 0.05) + gy * 0.6, -0.8, 0.8)];
  // (a blink: the lids come down in two steps, then the shut drawing is swapped in, never faded: blink 1, 2, 3)
  const stage = blink === true ? 3 : Number(blink) || 0;
  const kind = stage >= 3 ? 'down' : ex.closed;
  const lidK = !kind && stage > 0 ? (stage === 1 ? 0.45 : 0.8) : 0;
  const ee = lidK ? { ...e, lid: lerp(e.lid ?? 0, 1, lidK) } : e;
  return { st, o, q, gx, gy, lu, look, stage, kind, lidK, ee };
}
// The whole eye in one picture (Tengu Studio's sheets; in play drawEye draws it in layers, looking the same).
export function eyePiece(which, name = 'calm', blink = false, f = 0, gaze = null, lidUp = 0, back = false) {
  const { st, o, q, gx, gy, lu, look, stage, kind, lidK, ee } = eyeOf(which, name, blink, f, gaze, lidUp, back);
  return piece(`mo:eye:${st}:${which}:${name}:${kind ?? 'o'}${lidK ? `b${stage}` : ''}:${q}:${gx},${gy},${lu}${back ? ':back' : ''}`, [-10, -10, 10, 11], (P) => {
    if (kind) shutEye(P, o, kind, ST[st]);
    else paintEye(P, o, st, ee, look);
  }, { out: T.out, lw: LWD });
}
// The eye in play, in layers (2026-12-13): one picture for every glance, lid and turn of its head made the game paint
// new ones all the time (the speed test), so each layer is painted once and the iris and glints moved to where it
// looks. The same pictures as eyePiece's, pixel for pixel but for rounding.
const eyeLayer = (st, which, name, tag, lu, ee, o, layer) =>
  piece(`mo:eye-${layer}:${st}:${which}:${name}:${tag}:${lu}`, [-10, -10, 10, 11], (P) => paintEye(P, o, st, ee, [0, 0], layer), { out: T.out, lw: LWD });
const irisPiece = (st, part) =>
  piece(`mo:eye-${part}:${st}`, [-10, -10, 10, 10], (P) => (part === 'iris' ? paintIris : paintGlints)(P, ST[st], 0, 0, null), { out: T.out, lw: LWD });
function drawEye(ctx, which, name, blink, f, gaze, lidUp, back, flash) {
  const { st, o, lu, look, stage, kind, lidK, ee } = eyeOf(which, name, blink, f, gaze, lidUp, back);
  if (kind) return drawPiece(ctx, piece(`mo:eye-shut:${st}:${which}:${kind}`, [-10, -10, 10, 11], (P) => shutEye(P, o, kind, ST[st]), { out: T.out, lw: LWD }), 'fill', flash);
  const S = ST[st];
  const tag = lidK ? `b${stage}` : 'o';
  const [lid, droop, bot] = lidsOf(S, ee);
  const { pts } = openingOf(o, lid, droop, bot);
  const [ix, iy] = irisAt(S, look);
  const moved = (part) => {
    ctx.save();
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.clip();
    ctx.translate(ix, iy);
    drawPiece(ctx, irisPiece(st, part), 'fill', flash);
    ctx.restore();
  };
  drawPiece(ctx, eyeLayer(st, which, name, tag, lu, ee, o, 'back'), 'fill', flash);
  moved('iris');
  drawPiece(ctx, eyeLayer(st, which, name, tag, lu, ee, o, 'shade'), 'fill', flash);
  moved('glint');
  drawPiece(ctx, eyeLayer(st, which, name, tag, lu, ee, o, 'top'), 'fill', flash);
}

// ---------- Its face: the head's down, the disc, beak, brows and blush ----------
function brow(P, clip, q, o, [inner, outer], x0) {
  // from the V of the disc out over the eye: a soft feather brow, its inner end tucked in the V; o = +1 the near brow
  // (running out to -x), -1 the far one (out to +x)
  // (soft blue-grey feather brows on the pale disc just over the eyes, a white edge on top: they read at game size)
  const cx = discX(q);
  const far = o < 0;
  const reach = far ? lerp(10, 12.4, q) : 12.4;
  const a = [cx + lerp(0.4, 0, q) - o * 1, -7.8 - inner * 0.8];
  const b = [cx - o * reach * 0.5, -10.6 - (inner + outer) * 0.45];
  const c = [cx - o * reach * 0.96, -8 - outer * 0.8];
  const line = [a, b, c];
  const wf = (u) => lerp(3.2, 1.5, u) * Math.sin(Math.PI * lerp(0.22, 1, u)) + 0.45;
  const shape = poly(cr(ribbon(line, wf, { n: 8 }), true, 3));
  P.detail(shape, lin(0, -13, 0, -7, [[0, T.DOWN.base], [1, T.DOWN.sh1]]), { clip });
  P.detail(poly(ribbon(sideOf(line, wf, 0.6), (u) => wf(u) * 0.4, { n: 1 })), rgba('#ffffff', 0.8), { clip: [clip, shape], blur: 0.25 });
  P.detail(poly(ribbon(sideOf(line, wf, -0.7), (u) => wf(u) * 0.3, { n: 1 })), rgba(T.DOWN.sh2, 0.6), { clip: [clip, shape], blur: 0.25 });
  // its feathery end: two soft barbs
  for (const k of [0.55, 0.85]) {
    const p = L2(b, c, k);
    P.stroke([p, [p[0] - o * 1.1, p[1] + 1]], rgba(T.DOWN.sh2, 0.5), 0.4, { clip: [clip, shape] });
  }
}
// One willow frond of moss: a thin moss stem along `line`, narrow pointed willow leaves hanging from it all along,
// alternating, the last one its tip (the woods' own willow, small).
function willowFrond(P, line, { stemW = 2.2, every = 3.2, leafL = 6.4, leafW = 2.5, s = 1 } = {}) {
  const M = T.MOSS;
  const W = T.WILL;
  const stem = poly(cr(ribbon(line, (u) => lerp(stemW, stemW * 0.35, u), { n: 10 }), true, 3));
  P.add(stem, lin(line[0][0], line[0][1], line[line.length - 1][0], line[line.length - 1][1], [[0, M.sh1], [1, M.base]]), true, { lw: LWD * 0.55 });
  const c = cr(line, false, 12);
  let run = 0;
  let side = s;
  const leaf = (p, d, len, w, col) => {
    const tip = [p[0] + d[0] * len, p[1] + d[1] * len];
    const n = [-d[1], d[0]];
    const mid = L2(p, tip, 0.42);
    const sh = poly(cr([p, [mid[0] + n[0] * w, mid[1] + n[1] * w], tip, [mid[0] - n[0] * w * 0.8, mid[1] - n[1] * w * 0.8]], true, 5));
    P.add(sh, col, true, { lw: LWD * 0.5, lc: W[4] });
    P.stroke([L2(p, tip, 0.1), L2(p, tip, 0.72)], rgba(W[4], 0.5), 0.3, { clip: sh });
    P.detail(poly(cr([L2(p, tip, 0.15), [mid[0] - n[0] * w * 0.4, mid[1] - n[1] * w * 0.4], L2(p, tip, 0.8)], true, 3)), rgba('#ffffff', 0.35), { clip: sh, blur: 0.2 });
  };
  for (let i = 1; i < c.length; i++) {
    run += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]);
    if (run < every || i > c.length - 3) continue;
    run = 0;
    const p = c[i];
    const t = [c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]];
    const tl = Math.hypot(...t) || 1;
    // (each leaf hangs: along the stem, pulled down by its weight, out to its side)
    const u = i / (c.length - 1);
    let d = [t[0] / tl * 0.55 + side * (-t[1] / tl) * 0.45, t[1] / tl * 0.55 + side * (t[0] / tl) * 0.45 + 0.55];
    const dl = Math.hypot(...d) || 1;
    d = [d[0] / dl, d[1] / dl];
    leaf(p, d, leafL * lerp(1, 0.8, u), leafW * lerp(1, 0.85, u), W[1 + ((i >> 2) % 2)]);
    side = -side;
  }
  // the tip: one last leaf hanging straight on
  const e = c[c.length - 1];
  const e0 = c[c.length - 3];
  const td = [e[0] - e0[0], e[1] - e0[1]];
  const tl = Math.hypot(...td) || 1;
  leaf(e, [td[0] / tl, td[1] / tl], leafL * 0.9, leafW * 0.9, W[1]);
}
function beak(P, clip, q, mouth) {
  const B = T.BEAK;
  const cx = discX(q) + lerp(1.1, 0, q);
  const y0 = 3;
  const open = mouth === 'open' ? 1 : 0;
  // the whisker feathers round its root: soft cream fans either side
  for (const s of [-1, 1]) {
    const k = s > 0 ? lerp(0.8, 1, q) : 1;
    P.detail(poly(cr([[cx, y0 - 1.6], [cx + s * 4.6 * k, y0 + 0.2], [cx + s * 5.4 * k, y0 + 2.8], [cx + s * 2.8 * k, y0 + 3.6], [cx, y0 + 2.2]], true, 4)), lin(0, y0 - 2, 0, y0 + 4, [[0, T.DISC.hi], [1, T.DISC.lt]]), { clip, blur: 0.25 });
    P.stroke(cr([[cx + s * 1.4 * k, y0 + 1], [cx + s * 3.6 * k, y0 + 1.8], [cx + s * 4.6 * k, y0 + 2.6]], false, 3), rgba(T.DISC.rim, 0.45), 0.35, { clip });
  }
  // the lower half (a little open when it calls)
  if (open) P.detail(poly(cr([[cx - 1.6, y0 + 3.2], [cx + 1.6, y0 + 3.2], [cx + 0.8, y0 + 6.2], [cx - 0.6, y0 + 6]], true, 3)), lin(0, y0 + 3, 0, y0 + 6, [[0, '#8a4458'], [1, '#c26a7a']]));
  // the hook: wide at the root, curving down to a soft point
  const hook = poly(cr([[cx - 2.4, y0], [cx, y0 - 0.9], [cx + 2.4, y0], [cx + 1.9, y0 + 2.6], [cx + 0.5, y0 + 5 + open * 0.4], [cx - 0.4, y0 + 5.2 + open * 0.4], [cx - 1.9, y0 + 2.6]], true, 4));
  P.detail(hook, lin(cx, y0 - 1, cx, y0 + 5.4, [[0, B.lt], [0.5, B.base], [1, B.sh]]), { stroke: B.deep, slw: 0.55 });
  P.detail(poly(cr([[cx + 0.2, y0 - 0.2], [cx + 1.6, y0 + 0.6], [cx + 0.9, y0 + 3.2], [cx + 0.2, y0 + 2]], true, 3)), rgba(B.hi, 0.75), { clip: hook, blur: 0.25 });
  P.detail(ell(cx - 0.8, y0 + 2.4, 0.9, 2.2), rgba(B.sh, 0.5), { clip: hook, blur: 0.4 });
}
function mouthWobble(P, clip, q) {
  // (a trembling lip under the beak: the sniffles)
  const cx = discX(q) + lerp(1.1, 0, q);
  P.stroke(cr([[cx - 2.6, 10.2], [cx - 1.3, 9.6], [cx, 10.2], [cx + 1.3, 9.6], [cx + 2.6, 10.2]], false, 4), rgba(T.BEAK.deep, 0.8), 0.5, { clip });
}

export function facePiece(name = 'calm', f = 0) {
  const ex = exprOf(name);
  const q = qf(f, 8);
  const D = T.DOWN;
  const DI = T.DISC;
  return piece(`mo:face:${name}:${q}`, [-24, -22, 24, 22], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -19, 0, 19, [[0, D.hi], [0.32, D.lt], [1, D.base]]));
    // lit from the upper right: the crown and that side in light, the back of the head (the near side, turned from
    // the light) and the nape in soft shade; facing us both sides alike
    P.glow(head, lerp(7, 0, q), -11, 19, D.hi, 0.85);
    P.band(head, [[-19.6, -10], [-21.2, -1], [-19.4, 8], [-13, 15]], swell(7.4, 0.3), rgba(D.sh1, lerp(0.6, 0.38, q)), { blur: 1.8 });
    if (q > 0) P.band(head, [[19.6, -10], [21.2, -1], [19.4, 8], [13, 15]], swell(7.4, 0.3), rgba(D.sh1, 0.38 * q), { blur: 1.8 });
    P.band(head, [[-14, 16.4], [0, 18.6], [14, 16.4]], swell(4.4, 0.2), rgba(D.sh2, 0.32), { blur: 1.4 });
    P.band(head, [[19.6, -9], [21, -2], [20.2, 5]], swell(1.2, 0.1), rgba('#ffffff', 0.75 * (1 - q)), { blur: 0.5 });
    // fine down: a few soft barred marks on the side of the head (an owlet's first fluff is faintly barred)
    for (const [x, y] of [[-17, -2], [-16, 4.2], [-13.4, 9.6], [-18.6, -7.6]]) {
      const xx = lerp(x, x * 0.7, q);
      P.stroke(cr([[xx - 1.6, y], [xx, y + 0.8], [xx + 1.6, y]], false, 3), rgba(D.sh2, 0.32), 0.5, { clip: head, blur: 0.2 });
    }
    // the facial disc
    const disc = poly(discPts(q));
    const cx = discX(q);
    // (a soft shade of deeper down round the disc, so the pale face sits in the grey head)
    P.detail(disc, 'rgba(0,0,0,0)', { clip: head, stroke: rgba(D.sh1, 0.5), slw: 5, blur: 1.6 });
    P.detail(disc, lin(cx, -15, cx, 15, [[0, DI.hi], [0.45, DI.lt], [1, DI.base]]), { clip: head });
    P.glow(disc, cx + 6, -6, 12, '#ffffff', 0.6);
    // the ruff round it: a soft warm rim, strongest on the near side, the far lobe's edge soft against the head's edge
    // (its edge soft, the down of the head running into it; a fine ruff line round it, firmer on the near side)
    P.detail(disc, 'rgba(0,0,0,0)', { clip: head, stroke: rgba(D.lt, 0.9), slw: 2.6, blur: 0.9 });
    P.detail(disc, 'rgba(0,0,0,0)', { clip: head, stroke: rgba(DI.rim, 0.5), slw: 0.9, blur: 0.2 });
    P.band(disc, cr([[cx - 13.4, -8.6], [cx - 15.8, -1.4], [cx - 14.6, 6], [cx - 8.6, 12.2]], false, 4), swell(3, 0.2), rgba(DI.sh, 0.7), { blur: 0.9 });
    P.band(disc, cr([[cx - 5, 13.8], [cx, 15.2], [cx + 5, 13.8]], false, 3), swell(2.4, 0.2), rgba(DI.sh, 0.6), { blur: 0.8 });
    // the ruff's fine feathers: short soft lines in from the rim
    for (let k = 0; k < 9; k++) {
      const u = k / 8;
      const an = lerp(-2.4, 2.4, u) + Math.PI / 2;
      const r0 = 12.6;
      const sx = an > Math.PI / 2 ? lerp(1.14, 1, q) : lerp(0.88, 1, q);
      const p0 = [cx + Math.cos(an) * r0 * sx, 1 + Math.sin(an) * r0 * 0.98];
      const p1 = [cx + Math.cos(an) * (r0 - 2.6) * sx, 1 + Math.sin(an) * (r0 - 2.6) * 0.98];
      P.stroke([p0, p1], rgba(DI.rim, 0.32), 0.4, { clip: disc });
    }
    // where the brows meet: the V's soft shadow running up the forehead in a pale stripe
    P.detail(poly(cr([[cx - 1.6, -10], [cx + 1.6, -10], [cx + 0.9, -16.6], [cx - 0.9, -16.6]], true, 3)), rgba(DI.lt, 0.7), { clip: head, blur: 0.8 });
    // the blush: soft pink under each eye (the far one round the side, smaller; alike facing us)
    const [nx] = eyeAt('N', q);
    const [fx] = eyeAt('F', q);
    P.detail(ell(nx - 1.4, 8.2, 4.4, 2.6), rgba(T.BLUSH, ex.blush * 0.55), { clip: disc, blur: 1.4 });
    P.detail(ell(fx + 1.2, 7.8, lerp(3.2, 4.4, q), 2.5), rgba(T.BLUSH, ex.blush * 0.5), { clip: disc, blur: 1.3 });
    P.detail(ell(nx - 2.6, 7.6, 0.8, 0.45), rgba('#ffffff', 0.7 * ex.blush), { clip: disc, blur: 0.15 });
    // brows, beak, mouth
    brow(P, head, q, 1, ex.brow);
    brow(P, head, q, -1, ex.brow);
    beak(P, head, q, ex.mouth);
    if (ex.mouth === 'wobble') mouthWobble(P, head, q);
  }, { out: T.out, lw: LWD });
}

// ---------- Moss tufts ----------
// Four styles for the player to pick from (2026-12-12), each painted at full finish in this head.
export const HAIR_STYLES = {
  A: { label: 'A  willow: two long drooping strands of moss from a little cushion on its crown, leafy to the tips' },
  B: { label: 'B  lop: a soft cap of moss with two broad floppy moss ears hanging down to its cheeks' },
  C: { label: 'C  sprout: a cushion of moss with one little seedling growing out of it, drooping sadly' },
  D: { label: 'D  nightcap: a soft dome of moss over its crown, its long tip drooping down behind its head' },
};
export const HAIR = { style: 'C' }; // picked by the player 2026-12-12: C sprout
const HS = () => (HAIR_STYLES[HAIR.style] ? HAIR.style : 'A');

// Moss's texture, painted into a shape: short soft ticks of light (on the lit side) and shade (on the other), laid
// along `line` in staggered rows the way a cushion of moss's little sprigs catch the light; never dots or beads.
function mossTexture(P, clip, line, w, { s = 1, rows = 7, from = 0.08, to = 0.86 } = {}) {
  const M = T.MOSS;
  const c = cr(line, false, 10);
  const N = c.length;
  for (let i = 0; i < rows; i++) {
    const u = lerp(from, to, rows > 1 ? i / (rows - 1) : 0.5);
    const j = Math.min(N - 2, Math.round(u * (N - 1)));
    const p = c[j];
    const q = c[j + 1];
    const dl = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const d = [(q[0] - p[0]) / dl, (q[1] - p[1]) / dl];
    const nr = [-d[1], d[0]];
    const ww = w(u);
    const across = i % 2 ? [-0.3, 0.12] : [-0.1, 0.32];
    for (const k of across) {
      const o = [p[0] + nr[0] * k * ww, p[1] + nr[1] * k * ww];
      const len = Math.max(1.2, ww * 0.34);
      const lit = k * s < 0;
      const tip = [o[0] + d[0] * len + nr[0] * len * 0.25 * (lit ? -1 : 1), o[1] + d[1] * len + nr[1] * len * 0.25 * (lit ? -1 : 1)];
      const mid = L2(o, tip, 0.5).map((v, m) => v + nr[m] * 0.4 * (lit ? -1 : 1));
      P.detail(poly(ribbon([o, mid, tip], swell(Math.max(0.5, ww * 0.1), 0.05), { n: 5 })), lit ? rgba(M.hi, 0.6) : rgba(M.sh2, 0.34), { clip, blur: 0.15 });
    }
  }
}
// a little sprig of moss out of an edge at `p`, leaning along `d` and bending over (`bend` its side): a soft round
// leaf, never a spike
function mossSprig(P, p, d, len = 3, wid = 1.8, bend = 1) {
  const M = T.MOSS;
  const nr = [-d[1], d[0]];
  const tip = [p[0] + d[0] * len + nr[0] * len * 0.35 * bend, p[1] + d[1] * len + nr[1] * len * 0.35 * bend];
  const m = L2(p, tip, 0.55);
  const leaf = poly(cr([[p[0] + nr[0] * wid * 0.3, p[1] + nr[1] * wid * 0.3], [m[0] + nr[0] * wid * 0.62, m[1] + nr[1] * wid * 0.62], tip, [m[0] - nr[0] * wid * 0.62, m[1] - nr[1] * wid * 0.62], [p[0] - nr[0] * wid * 0.3, p[1] - nr[1] * wid * 0.3]], true, 5));
  P.add(leaf, lin(p[0], p[1], tip[0], tip[1], [[0, M.base], [1, M.lt]]), true, { lw: LWD * 0.6 });
  P.stroke([L2(p, tip, 0.1), L2(p, tip, 0.7)], rgba(M.sh1, 0.5), 0.3, { clip: leaf });
}
// A soft shape of moss along `line` (w(u) its full width, tapering to a clean point): one smooth shape, its edge only
// gently waved (`lobes` broad soft lobes, never a row of bumps), lit from the upper right (`s` the side away from the
// light), moss's sprig texture painted in, and a sprig or two standing out of its top edge.
function mossShape(P, line, w, { s = 1, lobes = 2.5, wave = 0.12, rows = 7, sprigs = [], tone = 0 } = {}) {
  const M = T.MOSS;
  const lw = (u) => w(u) * (1 + wave * Math.sin(u * lobes * TAU) * (1 - u));
  const path = poly(cr(ribbon(line, lw, { n: 12 }), true, 3));
  const a = line[0];
  const b = line[line.length - 1];
  P.add(path, lin(a[0], a[1], b[0], b[1], [[0, mixHex(M.base, M.sh1, 0.12 + tone)], [0.55, mixHex(M.base, M.lt, 0.35 - tone)], [1, mixHex(M.lt, M.hi, 0.2)]]), true, { lw: LWD * 0.8 });
  // shade along the side away from the light, a light edge along the other
  P.detail(poly(ribbon(sideOf(line, lw, s * 0.55), (u) => lw(u) * 0.5, { n: 1 })), rgba(M.sh1, 0.62), { clip: path, blur: 0.9 });
  P.detail(poly(ribbon(sideOf(line, lw, -s * 0.7), (u) => lw(u) * 0.2 + 0.1, { n: 1 })), rgba(M.hi, 0.72), { clip: path, blur: 0.5 });
  mossTexture(P, path, line, lw, { s, rows });
  // sprigs standing out of its lit edge (u along it, leaning out)
  const edge = sideOf(line, lw, -s * 0.9, 14);
  for (const [u, lean, len] of sprigs) {
    const j = Math.min(edge.length - 2, Math.round(u * (edge.length - 1)));
    const p = edge[j];
    const q = edge[j + 1];
    const dl = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
    const d = [(q[0] - p[0]) / dl, (q[1] - p[1]) / dl];
    const out = [d[1] * s, -d[0] * s];
    const dir = [out[0] * (1 - lean) + d[0] * lean, out[1] * (1 - lean) + d[1] * lean];
    const dn = Math.hypot(dir[0], dir[1]) || 1;
    mossSprig(P, [p[0] - out[0] * 0.6, p[1] - out[1] * 0.6], [dir[0] / dn, dir[1] / dn], len ?? 3);
  }
  return path;
}
// A dome of moss sitting on its crown (cx its middle, rx half its width, h its height): its underside follows the top of
// the head (so it sits on it, never a flat lid), its top a soft dome; sprig texture; a few sprigs on top.
const headTopAt = (x) => -18.7 * Math.sqrt(Math.max(0, 1 - (x / 21.8) ** 2));
function mossDome(P, cx, rx, h, { sprigs = 2, lean = 0, lumps = 3 } = {}) {
  const M = T.MOSS;
  const bot = [];
  const top = [];
  const n = 10;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const x = cx + lerp(-rx, rx, t);
    const y0 = headTopAt(x) + 2.2;
    bot.push([x, y0]);
    const rise = h * Math.sin(Math.PI * t) ** 0.75 * (0.86 + 0.2 * Math.abs(Math.sin(t * Math.PI * lumps)) ** 0.7);
    top.push([x + lean * Math.sin(Math.PI * t), headTopAt(x) - rise + 0.6]);
  }
  const path = poly(cr([...top, ...bot.reverse()], true, 3));
  const ytop = headTopAt(cx) - h;
  P.add(path, lin(cx, ytop, cx, ytop + h + 3, [[0, M.hi], [0.4, M.lt], [1, mixHex(M.base, M.sh1, 0.2)]]), true, { lw: LWD * 0.8 });
  P.glow(path, cx + rx * 0.35, ytop + h * 0.3, rx * 0.7, M.hi, 0.5);
  // the shade where it sits on the head, and moss's texture
  P.detail(poly(cr(bot.map(([x, y]) => [x, y - 1.2]).concat(bot.slice().reverse().map(([x, y]) => [x, y + 2])), true, 2)), rgba(M.sh2, 0.45), { clip: path, blur: 1 });
  const mid = top.map(([x, y], i) => [x, lerp(y, bot[bot.length - 1 - i][1], 0.45)]);
  mossTexture(P, path, mid, () => h * 0.9, { s: 1, rows: 6, from: 0.12, to: 0.88 });
  for (let k = 0; k < sprigs; k++) {
    const t = lerp(0.3, 0.72, sprigs > 1 ? k / (sprigs - 1) : 0.5);
    const i = Math.round(t * n);
    const [x, y] = top[i];
    const lean0 = (t - 0.5) * 1.2;
    const dir = [Math.sin(lean0), -Math.cos(lean0)];
    mossSprig(P, [x, y + 0.9], dir, 3 - Math.abs(t - 0.5) * 1.4, 2, t < 0.5 ? -1 : 1);
  }
  return path;
}

// The tufts' pieces: 'F' the far one (behind the head), 'N' the near one (over its side), 'C' the cap of moss on its
// crown (over the head). In three-quarter view the near tuft grows from the top of its head behind the near eye, the
// far one past the far eye; facing us, both alike either side.
const tuftRoot = (which, q) => (which === 'N' ? [lerp(-10.4, -9.6, q), -16.4] : [lerp(12.6, 9.6, q), lerp(-15.6, -16.4, q)]);
function tuftShape(P, st, which, q) {
  const s = which === 'N' ? -1 : 1;
  const [rx0, ry0] = tuftRoot(which, q);
  if (st === 'A') {
    // willow: a moss frond up out of the cushion, arching over and hanging down beside its head like a willow's
    const out = which === 'N' ? 1 : lerp(0.8, 1, q);
    const line = [[rx0, ry0], [rx0 + s * 3.6 * out, ry0 - 4], [rx0 + s * 10.4 * out, ry0 - 3.4], [rx0 + s * 16 * out, ry0 + 3.6], [rx0 + s * 18 * out, ry0 + 14], [rx0 + s * 17.4 * out, ry0 + 26]];
    willowFrond(P, line, { s });
  } else if (st === 'B') {
    // lop: a broad floppy ear of moss, out from under the cap and hanging down beside its cheek, its lower edge in two
    // soft lobes
    const out = which === 'N' ? 1 : lerp(0.78, 1, q);
    const line = [[rx0 + s * 1, ry0 + 2.6], [rx0 + s * 7.4 * out, ry0 + 0.4], [rx0 + s * 12.8 * out, ry0 + 4.8], [rx0 + s * 14.6 * out, ry0 + 12.4], [rx0 + s * 13.4 * out, ry0 + 19.6]];
    mossShape(P, line, (u) => lerp(9.4, 0.6, u ** 1.6) * (0.8 + 0.3 * Math.sin(Math.PI * Math.min(1, u * 1.3))), { s: -s, lobes: 1.6, wave: 0.1, rows: 6 });
  } else if (st === 'C') {
    // sprout: no ear tufts (the seedling on the cap is the whole of it)
    return;
  } else {
    // nightcap: the drooping tip of the cap hangs behind its head (the far piece), a little ball of moss at its end
    if (which === 'N') return;
    const line = [[lerp(-4, 0, q), -19.6], [-12.4, -24.2], [-21.6, -21.2], [-26.6, -12.4], [-27.6, -3], [-25.6, 4.4]];
    mossShape(P, line, (u) => lerp(10.6, 2, u ** 1.1), { s: 1, lobes: 1.5, wave: 0.06, rows: 7 });
    const M = T.MOSS;
    const ball = ell(-25.2, 6.6, 3.6, 3.4);
    P.add(ball, rad(-25.2, 6.6, 3.8, [[0, M.lt], [0.6, M.base], [1, M.sh1]], -24.2, 5.4), true, { lw: LWD * 0.7 });
    P.detail(ell(-24.2, 5.2, 1.5, 1), rgba(M.hi, 0.7), { clip: ball, blur: 0.4 });
    mossSprig(P, [-25.6, 9.4], [-0.3, 0.95], 2.4, 1.2);
  }
}
function capShape(P, st, q) {
  const cx = lerp(1.6, 0, q);
  if (st === 'A') mossDome(P, cx, 10.4, 4.6, { sprigs: 2, lumps: 2 });
  else if (st === 'B') mossDome(P, cx, 15.6, 5.6, { sprigs: 2 });
  else if (st === 'C') {
    // sprout: a cushion of moss, a seedling out of its top: a slim stem leaning toward its near side, two round leaves
    // drooping from its tip like sad ears (the seedling is drawn live on its own: sproutStemPiece, sproutLeafPiece)
    mossDome(P, cx, 11.4, 5, { sprigs: 0 });
  } else {
    // nightcap: a soft dome of moss pulled down over its crown, its rim just above the brows
    mossDome(P, cx - 1, 17.6, 7.4, { sprigs: 0, lean: -2 });
  }
}
// The sprout, live (2026-12-12, the player: "make the monsters have more life they feel lifeless now"): its stem and
// its two leaves are pieces of their own, so the stem sways on its base and each leaf droops, perks and flops on the
// stem's tip like a soft ear (base.js springs them). Head units; the stem drawn from its base, each leaf from where
// it joins the stem, at rest.
function sproutGeo(q) {
  const cx = lerp(1.6, 0, q);
  const lean = lerp(1, 0, q);
  const base = [cx - 0.4 * lean, -22.4];
  const top = [cx - 5.2 * lean, lerp(-30.2, -31.6, q)];
  const stem = [base, [cx - 0.2 * lean, -27.4], [cx - 2.2 * lean, lerp(-31.4, -30.6, q)], top];
  const leaves = [[-1, -1, lerp(9.4, 8.6, q), lerp(0.84, 0.72, q)], [1, 1, lerp(7.6, 8.6, q), lerp(0.66, 0.72, q)]].map(([dx, sgn, len, dn]) => ({ a: [top[0] + dx * 0.4, top[1] + 0.2], sgn, len, d: [sgn * Math.sqrt(1 - dn * dn), dn] }));
  return { base, top, stem, leaves };
}
export function sproutStemPiece(f = 0) {
  const q = qf(f, 8);
  const G = sproutGeo(q);
  const stem = G.stem.map(([x, y]) => [x - G.base[0], y - G.base[1]]);
  return piece(`mo:sprout:stem:${q}`, [-10, -12, 6, 3], (P) => {
    const M = T.MOSS;
    const sp = poly(cr(ribbon(stem, (u) => lerp(1.9, 1.3, u), { n: 8 }), true, 3));
    P.add(sp, lin(0, 0.4, 0, -8.6, [[0, M.base], [1, M.lt]]), true, { lw: LWD * 0.7 });
    P.detail(poly(ribbon(sideOf(stem, () => 1.8, 0.45), () => 0.6, { n: 1 })), rgba(M.sh1, 0.6), { clip: sp, blur: 0.2 });
  }, { out: T.MOSS.out, lw: LWD });
}
// (which: 'N' the leaf drooping back from the tip, 'F' the one drooping forward; facing us they are a pair)
export function sproutLeafPiece(which, f = 0) {
  const q = qf(f, 8);
  const L = sproutGeo(q).leaves[which === 'N' ? 0 : 1];
  return piece(`mo:sprout:leaf:${which}:${q}`, [-13, -9, 13, 13], (P) => {
    const M = T.MOSS;
    const { sgn, len } = L;
    const a = [0, 0];
    const t = [L.d[0] * len, L.d[1] * len];
    const mid = L2(a, t, 0.42);
    const nr = [-(t[1] - a[1]) / len, (t[0] - a[0]) / len];
    const bw = len * 0.42;
    const leaf = poly(cr([a, [mid[0] - nr[0] * bw * sgn, mid[1] - nr[1] * bw * sgn], t, [mid[0] + nr[0] * bw * 0.35 * sgn, mid[1] + nr[1] * bw * 0.35 * sgn]], true, 5));
    P.add(leaf, lin(a[0], a[1], t[0], t[1], [[0, M.base], [0.6, M.lt], [1, mixHex(M.lt, M.hi, 0.4)]]), true, { lw: LWD * 0.7 });
    P.detail(poly(cr([a, [mid[0] + nr[0] * bw * 0.3 * sgn, mid[1] + nr[1] * bw * 0.3 * sgn], t, mid], true, 3)), rgba(M.sh1, 0.4), { clip: leaf, blur: 0.6 });
    P.stroke([L2(a, t, 0.08), L2(a, t, 0.5).map((v, k) => v - nr[k] * bw * 0.12 * sgn), L2(a, t, 0.86)], rgba(M.sh2, 0.5), 0.35, { clip: leaf });
    P.detail(ell(...L2(a, t, 0.5).map((v, k) => v - nr[k] * bw * 0.45 * sgn), len * 0.16, len * 0.08), rgba(M.hi, 0.6), { clip: leaf, blur: 0.4 });
  }, { out: T.MOSS.out, lw: LWD });
}

export function tuftPiece(which, f = 0) {
  const st = HS();
  const q = qf(f, 8);
  return piece(`mo:tuft:${st}:${which}:${q}`, [-34, -28, 34, 26], (P) => {
    if (which === 'C') capShape(P, st, q);
    else tuftShape(P, st, which, q);
  }, { out: T.MOSS.out, lw: LWD });
}

// ---------- Drawing (the rig calls these in its head frame, game px) ----------
const flashOf = (a) => Math.min(0.85, (a.flash ?? 0) * 6);
// A piece drawn the other way round (its head turned right round, looking behind it) without turning the canvas over:
// its picture flipped once into a picture of its own and drawn where a mirror would put it, so the piece keeps its own
// axes (the jitter probe follows a piece by them, and read a mirrored canvas as a jump).
const LODS = [1.5, 3, 6, 12, 20]; // (as kit.js picks a piece's detail)
const FLIPS = new WeakMap();
const canvasLike = (w, h) => (typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : typeof document !== 'undefined' ? Object.assign(document.createElement('canvas'), { width: w, height: h }) : null);
function flipOf(c, white = false) {
  let memo = FLIPS.get(c);
  if (!memo) FLIPS.set(c, (memo = {}));
  const k = white ? 'white' : 'plain';
  if (!memo[k]) {
    const o = canvasLike(c.width, c.height);
    const g = o?.getContext('2d');
    if (!g) return null;
    g.translate(c.width, 0);
    g.scale(-1, 1);
    g.drawImage(c, 0, 0);
    if (white) {
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = '#ffffff';
      g.fillRect(0, 0, c.width, c.height);
    }
    memo[k] = o;
  }
  return memo[k];
}
function drawPieceBack(ctx, pc, mode, flash = 0) {
  const T = typeof ctx.getTransform === 'function' ? ctx.getTransform() : null;
  const s = T && Number.isFinite(T.a) ? Math.hypot(T.a, T.b) : 3;
  const L = pieceArt(pc, LODS.find((v) => v >= s * 0.92) ?? LODS[LODS.length - 1]);
  const c = mode === 'line' ? L.line : L.fill;
  const f = c && flipOf(c);
  if (!f) {
    // (no pictures to flip: mirrored as it is)
    ctx.save();
    ctx.scale(-1, 1);
    drawPiece(ctx, pc, mode, flash);
    ctx.restore();
    return;
  }
  pc.drawn = (pc.drawn ?? 0) + 1;
  if (PIECE_LOG.on && mode !== 'line' && T) PIECE_LOG.list.push({ pc, m: T.scale(-1, 1), a: ctx.globalAlpha });
  ctx.drawImage(f, -(L.x + L.w), L.y, L.w, L.h);
  const w = mode === 'fill' && flash > 0.01 ? flipOf(c, true) : null;
  if (w) {
    ctx.save();
    ctx.globalAlpha *= flash;
    ctx.drawImage(w, -(L.x + L.w), L.y, L.w, L.h);
    ctx.restore();
  }
}
// the head's outline (the rig's outline pass) and its painting (the fill pass), the eyes over it
// (back: its head turned right round, looking behind it. Its face is drawn the other way round, but its eyes are
// not: each eye is drawn where the mirror puts it, as the other eye's piece (the mirror image of its shape), so
// both keep their light from the same side and neither jumps as its head turns past facing us.)
export function drawHead(ctx, a, mode, name = 'calm', blink = false, f = 0, gaze = null, lidUp = 0, back = false) {
  ctx.save();
  ctx.scale(FK, FK);
  const fl = mode === 'fill' ? flashOf(a) : 0;
  (back ? drawPieceBack : drawPiece)(ctx, facePiece(name, f), mode, fl);
  if (mode === 'fill') {
    const q = qf(f, 8);
    // (drawn in the same order where they show, whichever way round its head is)
    for (const which of back ? ['N', 'F'] : ['F', 'N']) {
      const [ex, ey] = eyeAt(which, q);
      const [kx, ky] = eyeScale(which, q);
      ctx.save();
      ctx.translate(back ? -ex : ex, ey);
      ctx.scale(kx, ky);
      drawEye(ctx, back ? (which === 'N' ? 'F' : 'N') : which, name, blink, f, gaze, lidUp, back, fl);
      ctx.restore();
    }
  }
  ctx.restore();
}
// the sprout over the cap, live: sw = { sway, droopN, droopF } in radians (its stem leaning on its base, each leaf
// drooping more (+) or perking up (-) from its rest); each piece with its own outline
export function drawSprout(ctx, a, f, sw) {
  ctx.save();
  ctx.scale(FK, FK);
  const G = sproutGeo(qf(f, 8));
  const fl = flashOf(a);
  const own = (pc) => {
    drawPiece(ctx, pc, 'line');
    drawPiece(ctx, pc, 'fill', fl);
  };
  ctx.translate(...G.base);
  ctx.rotate(sw.sway);
  own(sproutStemPiece(f));
  for (const [k, L] of [['N', G.leaves[0]], ['F', G.leaves[1]]]) {
    ctx.save();
    ctx.translate(L.a[0] - G.base[0], L.a[1] - G.base[1]);
    ctx.rotate(k === 'N' ? -sw.droopN : sw.droopF);
    own(sproutLeafPiece(k, f));
    ctx.restore();
  }
  ctx.restore();
}
// a tuft (or the cap): its own outline drawn in its own pass, so it keeps its edge over the head
export function drawTuft(ctx, a, mode, which, f = 0) {
  ctx.save();
  ctx.scale(FK, FK);
  const pc = tuftPiece(which, f);
  if (which === 'F') drawPiece(ctx, pc, mode, mode === 'fill' ? flashOf(a) : 0);
  else if (mode === 'fill') {
    drawPiece(ctx, pc, 'line');
    drawPiece(ctx, pc, 'fill', flashOf(a));
  }
  ctx.restore();
}
