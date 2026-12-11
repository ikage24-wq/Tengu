// Lady Fubuki's head (2026-12-10, from scratch; the player: "a sassy bossy boss, that is gate keeping the summer area",
// "she is the owner and boss of the area", made the way Lady Chanterelle was). Painted with the bosses' fine painting kit
// (render/bossart/kit.js, render/bossart/hair.js) in her own design units (her face about 40 wide, its middle at the
// origin), one light from the upper right. Nothing of it is another boss's: her own face shape, eyes, lashes, brows,
// lips, hair and expressions.
//   face   a grown woman's, still soft: a smooth forehead, high cheekbones, the cheeks narrowing under them to a short
//          soft V of a jaw and a small neat chin; snow-white skin with cool lilac shade and a frosty pink blush
//   eyes   her own (four samples, EYE_STYLES): sun-gold in a snow-white face (the summer she keeps to herself), an
//          icy-lilac shadow on her lids with a fleck of gold, a thick winged lash line with three swept lashes at
//          the outer corner, two small lower lashes
//   brows  slim and high, arched, tapering to a fine tail; one always ready to cock
//   nose   small and neat: a soft shade down the far side of the bridge, a lit tip
//   lips   berry lipstick: a cupid's-bow upper lip, a fuller lower lip with a gloss
//   hair   deep winter indigo frosting to ice-white at every tip, as if snow settled there (four samples, HAIR_STYLES)
import { cr, poly, ribbon, sideOf, swell, taper, rgba, mixHex, lin, rad, ell, piece, drawPiece, star4, hlock, clamp, lerp, TAU, Painter } from '../bossart/kit.js';
import { clump, paintGroup, shine, castOnFace } from '../bossart/hair.js';

export const G = 0.56;
// (fine lines: her head is drawn about this many times the base's size (her BIGK times its own scale, index.js), so
// its lines are thinned to match)
const BIGK = 1.3;
const LWD = 2 / (1.3 * G) / BIGK;

export const T = {
  out: '#8f7aa6',
  SK: { hi: '#ffffff', base: '#f9f8ff', sh1: '#e6e4f7', sh2: '#cdc9ea', deep: '#a7a0cf', blush: '#f7a0c2', lip: '#cf4a80', lipLt: '#f286b0', lipDk: '#7c1e4e', mouth: '#4a1030', tongue: '#ff8fae' },
  // (deep winter indigo, lighter periwinkle on top, frosting to ice-white at the tips; outlined in its own soft indigo)
  HR: { hi: '#eef0ff', lt: '#8a90de', base: '#5153ad', sh1: '#3a388c', sh2: '#2a2668', deep: '#1b1646', rim: '#bccaff', out: '#3e3888', frost: '#f4f8ff', frostSh: '#b8c6f0' },
  LASH: '#1f1842',
  SHADOW: '#b7a4ec',
  SHIMMER: '#ffe39a',
};

// ---------- Her face shape: high cheekbones, a short soft V to a small neat chin ----------
const HEAD_PTS = (() => {
  const upR = [[0, -24.6], [11, -23], [17.4, -17.4], [19.8, -8.4], [20, 1]];
  const lowR = [[19.4, 7.6], [17.6, 13.4], [14.2, 18.8], [9.4, 22.8], [4.6, 25.2], [1.6, 26.1]];
  const lowL = lowR.map(([x, y]) => [-x, y]).reverse();
  const upL = upR.slice(1).map(([x, y]) => [-x, y]).reverse();
  return cr([...upR, ...lowR, [0, 26.4], ...lowL, ...upL], true, 3);
})();
export const HEAD = () => poly(HEAD_PTS);

// ---------- Eyes (four samples, one to be picked) ----------
//   shape  cat (long, the outer corner swept high) | diva (big, the lid arched high) | heavy (a low flat lid: bored)
//          | sharp (the inner corner low, the outer lifted: a queen's)
//   look   sun (a gold collarette and fine rays) | burst (bright rays bursting from the pupil) | frost (a six-armed ice
//          crystal round the pupil) | frostring (an ice ring through a warm iris)
//   glint  gem (a rounded diamond) | sparkle (a four-point twinkle) | round
const IRIS = {
  gold: { dk: '#5a2a06', mid: '#b8661a', base: '#f0a838', lt: '#ffe49a', pupil: '#2a1004', ring: '#4a2206', gold: '#fff3c0', amber: '#ff8a3c' },
  honey: { dk: '#6a3008', mid: '#d07a1c', base: '#ffbe48', lt: '#fff0b0', pupil: '#2e1204', ring: '#56280a', gold: '#ffffff', amber: '#ff9a4a' },
  violet: { dk: '#1e1250', mid: '#4636a6', base: '#8270dc', lt: '#dcd6ff', pupil: '#140a36', ring: '#1a1044', gold: '#ffffff', amber: '#c0b0ff' },
  amber: { dk: '#4a1c08', mid: '#a04a18', base: '#e2862e', lt: '#ffd28a', pupil: '#220c04', ring: '#3a1606', gold: '#e2f6ff', amber: '#ffb060' },
};
export const EYE_STYLES = {
  A: { label: 'A  boss glare: long cat-eye, sun gold', shape: 'cat', iris: IRIS.gold, look: 'sun', glint: 'gem', ir: 1, slit: 0.82 },
  B: { label: 'B  diva: big and swept up, honey starburst', shape: 'diva', iris: IRIS.honey, look: 'burst', glint: 'sparkle', ir: 1.1 },
  C: { label: 'C  unimpressed: heavy lids, ice violet', shape: 'heavy', iris: IRIS.violet, look: 'frost', glint: 'round', ir: 1 },
  D: { label: 'D  queen: sharp and lifted, amber with an ice ring', shape: 'sharp', iris: IRIS.amber, look: 'frostring', glint: 'gem', ir: 0.96 },
};
// (the player, 2026-12-10: "lets try hair d and eye c")
export const EYE = { style: 'C' };
const ES = () => EYE_STYLES[EYE.style] ?? EYE_STYLES.A;
const EYE_Y = 6.4;
const EYES = [[-9.2, -1], [9.2, 1]];

function eyeShape(x, y, o, sp) {
  const E = eyeShape0(x, y, o, sp);
  // (a lid lowered past the lower lid lies along it: a shut eye, never a fold)
  const botR = E.bot.slice().reverse();
  E.top = E.top.map(([px, py], i) => [px, Math.min(py, botR[i][1] - 0.04)]);
  return E;
}
function eyeShape0(x, y, o, sp) {
  const w = 12.2;
  const h = 12.4 * (sp.wide ?? 1);
  const L = (sp.lid ?? 0) * h;
  const b = (sp.bot ?? 0) * h;
  const lift = (sp.lift ?? 0) * h;
  const s = ES().shape;
  let inner;
  let outer;
  let top;
  let bot;
  if (s === 'diva') {
    const H = h * 1.08;
    inner = [x - o * w * 0.48, y + H * 0.1];
    outer = [x + o * w * 0.6, y - H * 0.2 - lift];
    top = [inner, [x - o * w * 0.32, y - H * 0.42 + L * 0.8], [x + o * w * 0.06, y - H * 0.54 + L], [x + o * w * 0.42, y - H * 0.46 + L * 0.9], outer];
    bot = [outer, [x + o * w * 0.42, y + H * 0.32 - b], [x, y + H * 0.44 - b], [x - o * w * 0.34, y + H * 0.38 - b], inner];
    return { w, h: H, inner, outer, top, bot };
  }
  if (s === 'heavy') {
    inner = [x - o * w * 0.5, y + h * 0.08];
    outer = [x + o * w * 0.58, y - h * 0.04 - lift];
    top = [inner, [x - o * w * 0.3, y - h * 0.26 + L * 0.8], [x + o * w * 0.08, y - h * 0.32 + L], [x + o * w * 0.42, y - h * 0.28 + L * 0.9], outer];
    bot = [outer, [x + o * w * 0.4, y + h * 0.3 - b], [x, y + h * 0.4 - b], [x - o * w * 0.34, y + h * 0.32 - b], inner];
    return { w, h, inner, outer, top, bot };
  }
  if (s === 'sharp') {
    inner = [x - o * w * 0.48, y + h * 0.22];
    outer = [x + o * w * 0.64, y - h * 0.26 - lift];
    top = [inner, [x - o * w * 0.34, y - h * 0.16 + L * 0.8], [x - o * w * 0.02, y - h * 0.42 + L], [x + o * w * 0.4, y - h * 0.44 + L * 0.9], outer];
    bot = [outer, [x + o * w * 0.4, y + h * 0.22 - b], [x, y + h * 0.36 - b], [x - o * w * 0.3, y + h * 0.36 - b], inner];
    return { w, h, inner, outer, top, bot };
  }
  // cat: long, the inner corner a little low, the outer corner swept high, the lid's arc highest toward the outside
  inner = [x - o * w * 0.5, y + h * 0.16];
  outer = [x + o * w * 0.66, y - h * 0.3 - lift];
  top = [inner, [x - o * w * 0.28, y - h * 0.28 + L * 0.8], [x + o * w * 0.1, y - h * 0.44 + L], [x + o * w * 0.46, y - h * 0.44 + L * 0.9], outer];
  bot = [outer, [x + o * w * 0.42, y + h * 0.18 - b], [x + o * w * 0.02, y + h * 0.36 - b], [x - o * w * 0.32, y + h * 0.36 - b], inner];
  return { w, h, inner, outer, top, bot };
}
const normalAt = (pts, i, o) => {
  const a0 = pts[Math.max(0, i - 1)];
  const b0 = pts[Math.min(pts.length - 1, i + 1)];
  const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
  return [o * (b0[1] - a0[1]) / l, -o * (b0[0] - a0[0]) / l];
};
const bandOf = (mid, wid) => {
  const Lp = [];
  const Rp = [];
  for (let i = 0; i < mid.length; i++) {
    const a0 = mid[Math.max(0, i - 1)];
    const b0 = mid[Math.min(mid.length - 1, i + 1)];
    const l = Math.hypot(b0[0] - a0[0], b0[1] - a0[1]) || 1;
    const nx = -(b0[1] - a0[1]) / l;
    const ny = (b0[0] - a0[0]) / l;
    Lp.push([mid[i][0] + nx * wid[i] * 0.5, mid[i][1] + ny * wid[i] * 0.5]);
    Rp.push([mid[i][0] - nx * wid[i] * 0.5, mid[i][1] - ny * wid[i] * 0.5]);
  }
  return poly(cr([...Lp, ...Rp.reverse()], true, 3));
};
// one swept lash: from a point on the lash line, curving up and out, thinning to a clean point
const sweptLash = (P, p0, o, len, rise, w0) => {
  const line = [p0, [p0[0] + o * len * 0.45, p0[1] - rise * 0.55], [p0[0] + o * len, p0[1] - rise]];
  P.detail(poly(ribbon(line, (u) => w0 * (1 - u) ** 1.2 + 0.04, { n: 6, caps: false })), T.LASH);
};

function openEye(P, clip, x, y, o, sp) {
  const E = eyeShape(x, y, o, sp);
  const st = ES();
  const EY = st.iris;
  const { SK } = T;
  const top = cr(E.top, false, 6);
  const bot = cr(E.bot, false, 6);
  const white = poly([...top, ...bot.slice(1)]);
  // her icy-lilac eyeshadow over the lid, deepest at the outer corner, a fleck of gold shimmer in its middle
  P.detail(poly(ribbon(top.map(([px, py]) => [px, py - 2.2]), (u) => 2.2 + 2.6 * u ** 1.4, { n: 1 })), lin(E.inner[0], 0, E.outer[0], 0, [[0, rgba(T.SHADOW, 0.1)], [0.6, rgba(T.SHADOW, 0.42)], [1, rgba(T.SHADOW, 0.6)]]), { clip, blur: 1.1 });
  const mid = top[Math.round(top.length * 0.5)];
  P.detail(ell(mid[0], mid[1] - 2.4, 1.6, 0.8), rgba(T.SHIMMER, 0.5), { clip, blur: 0.6 });
  P.detail(white, lin(x, y - E.h * 0.5, x, y + E.h * 0.5, [[0, '#e4e3f4'], [0.35, '#ffffff'], [1, '#f6f6ff']]), { clip });
  // the iris
  const look = sp.look ?? [0, 0];
  const ir = 5.2 * (sp.ik ?? 1) * (st.ir ?? 1);
  const ix = x + look[0] * E.w * 0.5 + o * 0.3;
  const iy = y + look[1] * E.h * 0.5 + E.h * 0.05;
  const ry = ir * 1.12;
  const iris = ell(ix, iy, ir, ry);
  const W = [white];
  const WI = [white, iris];
  P.detail(iris, rad(ix, iy - ry * 0.5, ir * 1.4, [[0, EY.dk], [0.36, EY.mid], [0.72, EY.base], [1, EY.lt]]), { clip: W });
  P.detail(ell(ix, iy + ry * 0.44, ir * 0.8, ry * 0.4), rgba(EY.lt, 0.7), { clip: WI, blur: 0.5 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.dk, 0.8), slw: 1.2, blur: 0.45 });
  if (st.look === 'sun') {
    // fine rays from a wavy gold collarette, light and dark in turn
    for (let k = 0; k < 28; k++) {
      const an = (k / 28) * TAU + 0.11;
      const r0 = 0.48 + ((k * 7) % 5) * 0.012;
      const r1 = 0.76 + ((k * 11) % 7) * 0.025;
      P.stroke([[ix + Math.cos(an) * ir * r0, iy + Math.sin(an) * ry * r0], [ix + Math.cos(an) * ir * r1, iy + Math.sin(an) * ry * r1]], k % 2 ? rgba(EY.dk, 0.3) : rgba(EY.lt, 0.45), k % 2 ? 0.2 : 0.24, { clip: WI });
    }
    const coll = [];
    for (let k = 0; k <= 48; k++) {
      const an = (k / 48) * TAU;
      const rr = 0.5 + 0.04 * Math.sin(an * 8);
      coll.push([ix + Math.cos(an) * ir * rr, iy + 0.3 + Math.sin(an) * ry * rr]);
    }
    const cp = poly(coll);
    P.detail(cp, rad(ix, iy + 0.3, ir * 0.55, [[0, rgba(EY.amber, 0.9)], [0.7, rgba(EY.amber, 0.5)], [1, rgba(EY.amber, 0)]]), { clip: WI, blur: 0.25 });
    P.detail(cp, 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.gold, 0.6), slw: 0.28 });
  } else if (st.look === 'burst') {
    // soft bright rays bursting out from the pupil, each narrowing to a point
    for (let k = 0; k < 14; k++) {
      const an = (k / 14) * TAU + 0.2;
      const r1 = k % 2 ? 0.74 : 0.92;
      P.detail(poly(ribbon([[ix + Math.cos(an) * ir * 0.4, iy + Math.sin(an) * ry * 0.4], [ix + Math.cos(an) * ir * r1, iy + Math.sin(an) * ry * r1]], (u) => 0.7 * (1 - u) + 0.05, { n: 2, caps: false })), rgba(EY.lt, 0.55), { clip: WI, blur: 0.15 });
    }
    P.detail(ell(ix, iy + 0.2, ir * 0.56, ry * 0.56), rad(ix, iy + 0.2, ir * 0.6, [[0, rgba(EY.amber, 0.8)], [1, rgba(EY.amber, 0)]]), { clip: WI, blur: 0.3 });
  } else if (st.look === 'frost') {
    // a six-armed ice crystal round the pupil: each arm a soft fine line with two little side arms
    for (let k = 0; k < 6; k++) {
      const an = (k / 6) * TAU + Math.PI / 6;
      const c = Math.cos(an);
      const sn = Math.sin(an);
      const at = (r) => [ix + c * ir * r, iy + sn * ry * r];
      P.stroke([at(0.42), at(0.86)], rgba(EY.lt, 0.7), 0.3, { clip: WI });
      for (const [r, sd] of [[0.62, 1], [0.62, -1], [0.74, 1], [0.74, -1]]) {
        const p0 = at(r);
        const an2 = an + sd * 0.7;
        P.stroke([p0, [p0[0] + Math.cos(an2) * ir * 0.13, p0[1] + Math.sin(an2) * ry * 0.13]], rgba(EY.lt, 0.55), 0.22, { clip: WI });
      }
    }
    P.detail(ell(ix, iy + 0.2, ir * 0.5, ry * 0.5), 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.gold, 0.55), slw: 0.3 });
  } else if (st.look === 'frostring') {
    // fine fibres, and a pale ice ring through the warm iris
    for (let k = 0; k < 24; k++) {
      const an = (k / 24) * TAU + 0.07;
      P.stroke([[ix + Math.cos(an) * ir * 0.46, iy + Math.sin(an) * ry * 0.46], [ix + Math.cos(an) * ir * 0.88, iy + Math.sin(an) * ry * 0.88]], k % 2 ? rgba(EY.dk, 0.28) : rgba(EY.lt, 0.4), 0.22, { clip: WI });
    }
    P.detail(ell(ix, iy + 0.2, ir * 0.66, ry * 0.66), 'rgba(0,0,0,0)', { clip: WI, stroke: rgba(EY.gold, 0.75), slw: 0.5, blur: 0.12 });
  }
  P.detail(poly(ribbon(cr([[ix - ir * 0.6, iy + ry * 0.56], [ix, iy + ry * 0.86], [ix + ir * 0.6, iy + ry * 0.56]], false, 6), swell(0.65, 0.03), { n: 1 })), rgba(EY.lt, 0.85), { clip: WI, blur: 0.3 });
  P.detail(iris, 'rgba(0,0,0,0)', { clip: W, stroke: EY.ring, slw: 0.7 });
  // the pupil (the cat-eye's a little narrow: a sharp look)
  const prx = ir * 0.36 * (st.slit ?? 1);
  P.detail(ell(ix, iy + 0.3, prx, ry * 0.44), rad(ix, iy + 0.1, ry * 0.5, [[0, EY.pupil], [0.75, EY.pupil], [1, EY.dk]]), { clip: W });
  // glints
  const gx = ix - o * ir * 0.32;
  const gy = iy - ry * 0.42;
  if (st.glint === 'sparkle') {
    star4(P, gx, gy, ir * 0.44, '#ffffff', 0, { clip: W });
    P.detail(ell(gx, gy, ir * 0.15, ir * 0.15), '#ffffff', { clip: W });
    star4(P, ix + o * ir * 0.42, iy + ry * 0.36, ir * 0.2, 'rgba(255,255,255,0.9)', 0.4, { clip: W });
  } else if (st.glint === 'round') {
    P.detail(ell(gx, gy, ir * 0.3, ir * 0.3), '#ffffff', { clip: W });
    P.detail(ell(ix + o * ir * 0.38, iy + ry * 0.36, ir * 0.13, ir * 0.13), rgba('#ffffff', 0.9), { clip: W });
  } else {
    // a rounded diamond of light, a small round light low opposite
    P.detail(poly(cr([[gx, gy - 1.9], [gx + o * 1.3, gy], [gx, gy + 1.5], [gx - o * 1.2, gy]], true, 3)), '#ffffff', { clip: W });
    P.detail(ell(ix + o * ir * 0.4, iy + ry * 0.38, ir * 0.13, ir * 0.13), rgba('#ffffff', 0.9), { clip: W });
  }
  // the shade the lid and lashes cast across the top of the eye
  P.detail(poly(ribbon(top, () => E.h * 0.26, { n: 1 })), rgba(EY.dk, 0.4), { clip: W, blur: 0.6 });
  // ---- the lash line: thick and winged, swelling toward the outer corner and running on past it into a
  // tapering wing; three swept lashes fanning up and out from its outer third ----
  const N = top.length;
  const heavy = st.shape === 'heavy';
  const th = (u) => (heavy ? 0.5 : 0.6) + (heavy ? 1.1 : 1.45) * u + 0.3 * Math.sin(Math.PI * u);
  const lashMid = [];
  const lashW = [];
  for (let i = 0; i < N; i++) {
    const n = normalAt(top, i, o);
    const t = th(i / (N - 1));
    lashMid.push([top[i][0] + n[0] * t * 0.5, top[i][1] + n[1] * t * 0.5]);
    lashW.push(t);
  }
  const e0 = lashMid[N - 1];
  const tE = lashW[N - 1];
  const wing = st.shape === 'diva' ? [[[1.2, -0.7], 0.7], [[2.2, -1.5], 0.4], [[2.8, -2.2], 0.05]] : heavy ? [[[1, -0.2], 0.6], [[1.8, -0.5], 0.3], [[2.3, -0.8], 0.05]] : [[[1.5, -0.7], 0.75], [[2.9, -1.6], 0.45], [[4, -2.5], 0.18], [[4.5, -3.1], 0.04]];
  for (const [[dx, dy], k] of wing) {
    lashMid.push([e0[0] + o * dx, e0[1] + dy]);
    lashW.push(tE * k);
  }
  P.detail(bandOf(lashMid, lashW), lin(E.inner[0], 0, E.outer[0], 0, [[0, mixHex(T.LASH, SK.deep, 0.4)], [0.3, T.LASH], [1, T.LASH]]));
  const fan = st.shape === 'diva' ? [[0.58, 2.2, 2.6, 0.62], [0.74, 2.6, 2.9, 0.7], [0.88, 2.8, 2.6, 0.66]] : heavy ? [[0.78, 1.6, 1.3, 0.5], [0.92, 1.8, 1.2, 0.5]] : [[0.66, 1.8, 2.2, 0.55], [0.8, 2.3, 2.5, 0.62], [0.92, 2.5, 2.2, 0.6]];
  for (const [u, len, rise, w0] of fan) {
    const i = Math.round(u * (N - 1));
    const n = normalAt(top, i, o);
    const p0 = [top[i][0] + n[0] * lashW[i] * 0.7, top[i][1] + n[1] * lashW[i] * 0.7];
    sweptLash(P, p0, o, len, rise, w0);
  }
  // the lash line's sheen
  const s0 = Math.round(N * 0.35);
  P.detail(poly(ribbon(lashMid.slice(s0, N - 1).map(([px, py], i) => {
    const n = normalAt(top, s0 + i, o);
    return [px + n[0] * lashW[s0 + i] * 0.28, py + n[1] * lashW[s0 + i] * 0.28];
  }), swell(0.2, 0.01), { n: 1 })), rgba('#9a8ad0', 0.45), { blur: 0.15 });
  // the lid crease (high and long: a grown-up's), the lower lid, its waterline, the inner corner, two small lower
  // lashes at the outer corner
  P.stroke(cr(E.top.slice(1, 5).map(([px, py]) => [px, py - 2.6]), false, 4), rgba(SK.deep, 0.65), 0.38);
  P.stroke(cr(E.bot.slice(0, 4), false, 4), rgba(SK.deep, 0.6), 0.4);
  P.detail(poly(ribbon(cr(E.bot.slice(1, 4), false, 4).map(([px, py]) => [px, py - 0.3]), swell(0.3, 0.02), { n: 1 })), rgba('#ffffff', 0.32));
  P.detail(ell(E.inner[0] + o * 0.6, E.inner[1] - 0.2, 0.9, 0.6), rgba('#f2a6c0', 0.7));
  for (const u of [0.12, 0.26]) {
    const p0 = bot[Math.round(u * (bot.length - 1))];
    P.detail(poly(ribbon([p0, [p0[0] + o * 0.5, p0[1] + 0.9], [p0[0] + o * 0.9, p0[1] + 1.5]], (v) => 0.42 * (1 - v) + 0.03, { n: 3, caps: false })), rgba(T.LASH, 0.75));
  }
  P.detail(poly(ribbon(bot.slice(0, Math.round(bot.length * 0.4)), (u) => 0.5 * (1 - u) ** 0.8 + 0.04, { n: 1 })), rgba(T.LASH, 0.6));
}
function closedEye(P, x, y, o, kind) {
  const w = 12;
  const L = T.LASH;
  if (kind === 'happy') {
    // a smug arc, its outer end flicked into her wing
    P.stroke(cr([[x - o * w * 0.5, y + 1.6], [x, y - 2.2], [x + o * w * 0.52, y + 0.6]], false, 5), L, 1.4);
    P.stroke(cr([[x + o * w * 0.48, y + 0.6], [x + o * w * 0.66, y - 0.4], [x + o * w * 0.8, y - 1.6]], false, 3), L, 0.9);
  } else if (kind === 'scoff') {
    // shut and drooping, lashes down: nose in the air
    P.stroke(cr([[x - o * w * 0.5, y], [x, y + 2.2], [x + o * w * 0.58, y + 0.8]], false, 5), L, 1.4);
    for (const u of [0.35, 0.6, 0.85]) P.stroke([[x + o * w * (u - 0.5), y + 1.4 + Math.sin(u * Math.PI) * 0.8], [x + o * w * (u - 0.46), y + 3 + Math.sin(u * Math.PI) * 0.8]], L, 0.5);
  } else if (kind === 'hurt') {
    // > <, each pointing to the nose
    P.stroke([[x + o * w * 0.45, y - 2.2], [x - o * w * 0.3, y + 0.4], [x + o * w * 0.45, y + 2.8]], L, 1.3);
  } else if (kind === 'dizzy') {
    const pts = [];
    for (let k = 0; k <= 30; k++) {
      const an = (k / 30) * TAU * 1.8;
      const r = 0.6 + (k / 30) * 3.8;
      pts.push([x + Math.cos(an) * r, y + Math.sin(an) * r]);
    }
    P.stroke(pts, L, 0.9);
  } else {
    P.stroke(cr([[x - o * w * 0.5, y + 0.4], [x, y + 2], [x + o * w * 0.58, y + 0.6]], false, 5), L, 1.3);
    P.stroke(cr([[x + o * w * 0.54, y + 0.6], [x + o * w * 0.72, y - 0.2], [x + o * w * 0.84, y - 1.2]], false, 3), L, 0.85);
  }
}
// Her brows: slim and high, a smooth arch peaking two thirds along, a soft rounded head tapering to a fine tail.
// b: raised + / drawn down -; tw: her near (right) brow cocked higher; pinch: the inner ends drawn down (cross).
function brows(P, clip, b, tw, pinch = 0) {
  const { HR } = T;
  for (const [x, o] of EYES) {
    const cock = o > 0 ? tw : 0;
    const y0 = EYE_Y - 9.6 - b * 0.9 - cock * 1;
    const inner = [x - o * 5.4, y0 + 1.2 + pinch * 1.1];
    const peak = [x + o * 2.2, y0 - 1.2 - cock * 0.3];
    const tail = [x + o * 7, y0 + 0.8];
    const line = cr([inner, [x - o * 1.6, y0 - 0.5], peak, [x + o * 5, y0 - 0.4], tail], false, 6);
    const shape = poly(ribbon(line, (u) => (u < 0.2 ? lerp(1.05, 1.15, u / 0.2) : lerp(1.15, 0.12, ((u - 0.2) / 0.8) ** 1.3)), { n: 1 }));
    P.detail(shape, lin(0, y0 - 2, 0, y0 + 2, [[0, mixHex(HR.base, HR.lt, 0.2)], [1, HR.sh1]]), { clip });
    P.stroke(line.slice(2, Math.round(line.length * 0.6)), rgba(HR.rim, 0.35), 0.18, { clip: [clip, shape] });
  }
}
// Her lips (berry lipstick), from their shape: w half the width, jaw how open, cL/cR each corner up + or down -,
// dx pushed aside (a pout or smirk), teeth, tongue (how much shows).
const MOUTH_Y = 18.4;
function lips(P, clip, M) {
  const { SK } = T;
  const y = MOUTH_Y;
  const { w, jaw = 0, cL = 0, cR = 0, dx = 0 } = M;
  const Lc = [dx - w, y - cL];
  const Rc = [dx + w, y - cR];
  const line = [Lc, [dx - w * 0.45, y + 0.3 - cL * 0.25], [dx, y + 0.15], [dx + w * 0.45, y + 0.3 - cR * 0.25], Rc];
  // the upper lip: a cupid's bow over the line
  const bow = [Rc, [dx + w * 0.55, y - 0.85 - cR * 0.3], [dx + 0.45, y - 1.05], [dx, y - 0.72], [dx - 0.45, y - 1.05], [dx - w * 0.55, y - 0.85 - cL * 0.3], Lc];
  const open = jaw > 0.015;
  const bottom = y + jaw * 4.4;
  if (open) {
    const mo = poly(cr([...line, [dx + w * 0.86, (y + bottom) * 0.5], [dx + w * 0.42, bottom - 0.1], [dx, bottom], [dx - w * 0.42, bottom - 0.1], [dx - w * 0.86, (y + bottom) * 0.5]], true, 4));
    P.detail(mo, SK.mouth, { clip });
    if ((M.teeth ?? 0) > 0.02) P.detail(poly([[dx - w, y - 1], [dx + w, y - 1], [dx + w, y + 1.2], [dx - w, y + 1.2]]), '#ffffff', { clip: [clip, mo], alpha: Math.min(1, M.teeth) });
    if ((M.tongue ?? 0) > 0.02) P.detail(ell(dx, bottom - 0.5, w * 0.5, 0.9), rgba(SK.tongue, 0.95 * Math.min(1, M.tongue)), { clip: [clip, mo] });
    // the lower lip under the opening
    const lowLip = poly(cr([[dx - w * 0.9, (y + bottom) * 0.5], [dx - w * 0.42, bottom + 0.1], [dx, bottom + 0.2], [dx + w * 0.42, bottom + 0.1], [dx + w * 0.9, (y + bottom) * 0.5], [dx + w * 0.5, bottom + 1.3], [dx, bottom + 1.6], [dx - w * 0.5, bottom + 1.3]], true, 3));
    P.detail(lowLip, lin(0, bottom, 0, bottom + 1.6, [[0, SK.lip], [1, SK.lipLt]]), { clip });
    P.detail(ell(dx + 0.6, bottom + 0.9, 1, 0.3), rgba('#ffffff', 0.5), { clip, blur: 0.15 });
  } else {
    const low = poly(cr([...line, [dx + w * 0.55, y + 1.5], [dx, y + 2], [dx - w * 0.55, y + 1.5]], true, 4));
    P.detail(low, lin(0, y, 0, y + 2, [[0, SK.lip], [1, SK.lipLt]]), { clip });
    P.detail(ell(dx + 0.7, y + 1.05, 1.1, 0.34), rgba('#ffffff', 0.55), { clip, blur: 0.15 });
  }
  const up = poly(cr([...bow, ...line.slice(1, -1)], true, 3));
  P.detail(up, lin(0, y - 1.1, 0, y + 0.3, [[0, SK.lipDk], [1, SK.lip]]), { clip });
  P.stroke(cr(line, false, 5), rgba(SK.lipDk, 0.9), 0.5, { clip });
  for (const c of [Lc, Rc]) P.detail(ell(c[0], c[1], 0.32, 0.26), rgba(SK.lipDk, 0.8), { clip });
}
const MOUTHS = {
  // closed
  smirk: { w: 3.6, cL: 0, cR: 1.1, dx: 0.3 },
  flat: { w: 3.4, cL: -0.15, cR: -0.15 },
  pout: { w: 2.4, cL: -0.2, cR: 0.1, dx: 1 },
  frown: { w: 3.4, cL: -0.8, cR: -0.8 },
  pleased: { w: 3.6, cL: 0.7, cR: 0.7 },
  wave: { w: 3.2, cL: -0.3, cR: 0.3 },
  // open
  laugh: { w: 3.6, jaw: 0.8, cL: 0.6, cR: 0.9, teeth: 1, tongue: 1 },
  shout: { w: 3.8, jaw: 1, teeth: 1, tongue: 1 },
  o: { w: 1.8, jaw: 0.6 },
  // (lips pursed to blow, a small round hole, no tongue: her puff on her nails)
  pursed: { w: 1.5, jaw: 0.42 },
  grit: { w: 3.4, jaw: 0.36, cL: -0.3, cR: -0.3, teeth: 1 },
  'say-m': { w: 3, cL: 0, cR: 0 },
  'say-s': { w: 2.6, jaw: 0.34, teeth: 1 },
  'say-a': { w: 3, jaw: 0.72, tongue: 1 },
  'say-o': { w: 1.8, jaw: 0.6 },
  'say-e': { w: 3.4, jaw: 0.36, teeth: 1 },
  'say-!': { w: 3.8, jaw: 1, teeth: 1, tongue: 1 },
};
// Each expression: eye (lid lowered, outer corner's lift, lower lid bot, look, wide, iris size ik) or closed; mouth;
// brow (raised +, down -), tw (her near brow cocked), pinch; blush.
const EXPR = {
  boss: { eye: { lid: 0.14, lift: 0.04, bot: 0.04, look: [0.12, 0] }, mouth: 'smirk', brow: 0.1, tw: 0.9, blush: 0.4 },
  unimpressed: { eye: { lid: 0.34, bot: 0.08, look: [-0.18, 0.04] }, mouth: 'flat', brow: -0.1, tw: 0.4, blush: 0.3 },
  tsk: { eye: { lid: 0.24, lift: 0.06, bot: 0.08, look: [-0.26, 0] }, mouth: 'pout', brow: -0.2, tw: 1.3, blush: 0.4 },
  cross: { eye: { lid: 0.2, lift: 0.1 }, mouth: 'frown', brow: -0.8, tw: 0, pinch: 1, blush: 0.5 },
  shout: { eye: { lid: 0.04, lift: 0.08, wide: 1.06, ik: 0.9 }, mouth: 'shout', brow: -0.9, tw: 0, pinch: 1, blush: 0.7 },
  // (a little puff on her nails: still half-lidded, her lips pursed in a small o)
  puff: { eye: { lid: 0.36, bot: 0.08, look: [-0.22, 0.06] }, mouth: 'pursed', brow: -0.05, tw: 0.4, blush: 0.35 },
  gasp: { eye: { lid: 0, wide: 1.12, ik: 0.84 }, mouth: 'o', brow: 1.2, tw: 0, blush: 0.6 },
  laugh: { closed: 'happy', mouth: 'laugh', brow: 0.5, tw: 0.4, blush: 0.75 },
  scoff: { closed: 'scoff', mouth: 'smirk', brow: 0.3, tw: 1.2, blush: 0.45 },
  pleased: { closed: 'happy', mouth: 'pleased', brow: 0.4, tw: 0, blush: 0.8 },
  hurt: { closed: 'hurt', mouth: 'grit', brow: 1, tw: 0, blush: 0.4 },
  dizzy: { closed: 'dizzy', mouth: 'wave', brow: 0.6, tw: 0, blush: 0.4 },
};
export const FACES = Object.keys(EXPR);

// ---------- Hair (four samples on the same face, one to be picked) ----------
// Each style: its back (behind her head and shoulders), its front clumps (over her face, painted together so their
// lines stay inside them), its crown (the hair over the top of the head under the front), and whether her ears show.
// Every lock frosts to ice-white at its tip.
const FY = [-44, 56];
const frostTip = (P, R, c, from = 0.6) => {
  const a = c.line[0];
  const b = c.line[c.line.length - 1];
  P.detail(c.path, lin(a[0], a[1], b[0], b[1], [[0, rgba(R.frost, 0)], [from, rgba(R.frost, 0)], [lerp(from, 1, 0.65), rgba(R.frost, 0.5)], [1, rgba(R.frost, 0.88)]]), { clip: c.path, blur: 0.3 });
};
const frostLock = (P, R, line, w, o = {}) => {
  const shape = hlock(P, R, line, w, { fy: FY, ...o });
  const a = line[0];
  const b = line[line.length - 1];
  P.detail(shape, lin(a[0], a[1], b[0], b[1], [[0, rgba(R.frost, 0)], [o.from ?? 0.6, rgba(R.frost, 0)], [0.85, rgba(R.frost, 0.65)], [1, rgba(R.frost, 0.95)]]), { clip: shape, blur: 0.3 });
  return shape;
};
// the crown over the top of her head, from the hairline (`edge`, left to right) up over the top
const crownOf = (P, R, edge, top = -33.4) => {
  const crown = [[edge[edge.length - 1][0] + 3, edge[edge.length - 1][1] - 4], [23.6, -15], [20, -25], [11.6, top + 3.6], [0, top], [-11.6, top + 3.6], [-20, -25], [-23.6, -15], [edge[0][0] - 3, edge[0][1] - 4]];
  const cap = poly(cr([...edge, ...crown], true, 5));
  P.add(cap, lin(0, top, 0, 4, [[0, mixHex(R.base, R.lt, 0.35)], [0.5, R.base], [1, mixHex(R.base, R.sh1, 0.4)]]), true, { lc: R.out });
  P.detail(cap, lin(-25, 0, 25, 0, [[0, rgba(R.sh1, 0.45)], [0.3, rgba(R.sh1, 0)], [0.75, rgba(R.sh1, 0)], [1, rgba(R.sh1, 0.3)]]), { clip: cap });
  // the ring of shine and the rim of light along the top
  const arcY = (dx) => -23.5 + 6 * (dx / 20) ** 2;
  const band = [];
  for (let k = 0; k <= 36; k++) band.push([-18 + k, arcY(-18 + k)]);
  const fade = (a, col) => lin(-18, 0, 18, 0, [[0, rgba(col, 0)], [0.2, rgba(col, a)], [0.8, rgba(col, a)], [1, rgba(col, 0)]]);
  P.detail(poly(cr(ribbon(band, () => 3.8, { n: 1 }), true, 2)), fade(0.4, R.hi), { clip: cap, blur: 0.8 });
  P.detail(poly(cr(ribbon(band, () => 1.1, { n: 1 }), true, 2)), fade(0.6, '#ffffff'), { clip: cap, blur: 0.3 });
  P.band(cap, [[4, top + 0.6], [12, top + 3.4], [19, -24.6]], swell(1.2, 0.05), rgba(R.rim, 0.6), { blur: 0.35 });
  return cap;
};
// a human ear by her cheek (shown when her hair is up or tucked), and its earring: a gold stud and a drop of clear ice
function ear(P, s, earring = true) {
  const { SK } = T;
  const ex = s * 19.6;
  const pts = [[ex - s * 1.2, -1.6], [ex + s * 1.4, -2.4], [ex + s * 3.4, 0.4], [ex + s * 3.2, 5.6], [ex + s * 1.6, 9.4], [ex - s * 0.6, 10.2], [ex - s * 1.4, 6]];
  const shape = poly(cr(pts, true, 4));
  P.add(shape, lin(ex, -2, ex, 10, [[0, SK.base], [1, SK.sh1]]), true, { lc: T.out });
  P.stroke(cr([[ex + s * 0.4, 0.4], [ex + s * 2, 1.4], [ex + s * 2.1, 5], [ex + s * 0.9, 7.4]], false, 4), rgba(SK.deep, 0.6), 0.4, { clip: shape });
  P.detail(ell(ex + s * 0.6, 3.8, 0.9, 2), rgba(SK.sh2, 0.6), { clip: shape, blur: 0.4 });
  if (!earring) return;
  const sx = ex + s * 0.6;
  const sy = 9.4;
  P.add(ell(sx, sy, 0.75, 0.75), lin(sx, sy - 0.8, sx, sy + 0.8, [[0, '#fff2b8'], [1, '#c8962c']]), true, { lc: '#7a5214', lw: LWD * 0.6 });
  P.stroke([[sx, sy + 0.7], [sx, sy + 2.6]], '#d8b060', 0.35);
  const drop = poly(cr([[sx, sy + 2.4], [sx + 1.5, sy + 5.4], [sx + 1.2, sy + 7.2], [sx, sy + 7.8], [sx - 1.2, sy + 7.2], [sx - 1.5, sy + 5.4]], true, 3));
  P.add(drop, lin(sx, sy + 2.4, sx, sy + 7.8, [[0, '#f4fbff'], [0.5, '#bfe2ff'], [1, '#8ec4f2']]), true, { lc: '#5a8cc8', lw: LWD * 0.6 });
  P.detail(ell(sx - 0.5, sy + 4.8, 0.4, 0.9, 0.3), rgba('#ffffff', 0.9), { clip: drop });
  P.detail(ell(sx + 0.5, sy + 6.6, 0.8, 0.4), rgba('#5a8cc8', 0.35), { clip: drop, blur: 0.2 });
}

export const HAIR_STYLES = {
  // A: a deep side part, a big glossy swoop over her forehead, long glamorous waves past her shoulders
  A: {
    label: 'A  big glam waves, side swoop',
    ears: false,
    back(P, R) {
      const mass = poly(cr([[0, -36], [14, -34], [25, -26], [30, -12], [31, 4], [33, 18], [31, 32], [34, 44], [28, 54], [16, 50], [0, 30], [-16, 50], [-27, 52], [-31, 40], [-29, 26], [-31, 10], [-29, -6], [-25, -24], [-14, -34]], true, 5));
      P.add(mass, lin(0, -36, 0, 54, [[0, mixHex(R.base, R.sh1, 0.5)], [1, mixHex(R.sh1, R.sh2, 0.6)]]), true, { lc: R.out });
      for (const s of [-1, 1]) {
        frostLock(P, R, [[s * 22, -18], [s * 29, 0], [s * 26, 16], [s * 31, 32], [s * 27, 50]], taper(11, 2.2, 0.35), { shade: -s, gy: [2, 12], strands: 1, gloss: 0.6 });
        frostLock(P, R, [[s * 16, -14], [s * 22, 6], [s * 19, 22], [s * 23, 38], [s * 19, 50]], taper(9, 1.8, 0.35), { shade: -s, gy: [6, 16], strands: 1, gloss: 0.5 });
      }
    },
    edge: [[-20.2, -2], [-18, -10], [-13, -16.6], [-7, -20.2], [0, -21], [7.4, -20], [13, -16.4], [17.8, -9.6], [20.2, -1]],
    front: () => [
      // the side waves framing her face, S-curving down past her jaw
      clump([[-19.6, -14], [-22.4, -2], [-20, 10], [-23.4, 22], [-21, 36]], (u) => taper(8.4, 1.2, 0.3)(u), 1),
      clump([[19.6, -12], [22.2, 0], [20.2, 12], [23.6, 24], [21.4, 38]], (u) => taper(8.4, 1.2, 0.3)(u), -1),
      // the small lock to the near side of her part
      clump([[-7.4, -29], [-13, -24], [-17.6, -15.4], [-20, -6]], 6.4, 1, 0.9, 2),
      // the big swoop from the part across her forehead, ending above her near brow
      clump([[-6.2, -30], [3, -25.6], [12, -18.6], [17.6, -10.4], [19.4, -4]], 8.4, -1, 0.9, 2.1),
      clump([[-5.4, -27.4], [2.4, -21.6], [9.4, -16.4], [13.6, -11.4]], 7, -1, 0.92, 2),
      clump([[-4, -24.8], [1.6, -19.4], [5.6, -15.4], [7.6, -12.8]], 5.4, -1, 0.92, 2),
    ],
    ring: -19,
  },
  // B: swept up off her face into a tall glossy French twist with ice pins, two curled tendrils at her temples
  B: {
    label: 'B  power updo, curled tendrils',
    ears: true,
    back(P, R) {
      // the twist: a tall roll up the back of her head, its edge spiralling, and the coil of its top
      const twist = poly(cr([[-12, -24], [-16, -36], [-12, -48], [-2, -54], [8, -52], [13, -42], [12, -28], [6, -20]], true, 5));
      P.add(twist, lin(-14, -50, 12, -24, [[0, mixHex(R.base, R.lt, 0.3)], [0.55, R.base], [1, R.sh1]]), true, { lc: R.out });
      for (const [a, b, c] of [[[-11, -26], [-8, -38], [-3, -50]], [[-6, -24], [-2, -36], [4, -48]], [[0, -22], [5, -34], [9, -44]]]) {
        P.stroke(cr([a, b, c], false, 6), rgba(R.sh2, 0.55), 0.5, { clip: twist });
        P.detail(poly(ribbon([[a[0] + 2, a[1] - 2], [b[0] + 2, b[1]], [c[0] + 1.5, c[1] + 1]], swell(1.4, 0.05), { n: 6 })), rgba(R.hi, 0.35), { clip: twist, blur: 0.4 });
      }
      P.detail(ell(-4, -50, 6, 3.2, -0.3), rgba(R.hi, 0.35), { clip: twist, blur: 0.8 });
      // two ice hairpins crossing through it, rounded at both ends
      for (const [x0, y0, x1, y1] of [[-13, -45, 9, -39], [-12, -35, 10, -45]]) {
        const pin = poly(ribbon([[x0, y0], [(x0 + x1) / 2, (y0 + y1) / 2 - 0.6], [x1, y1]], (u) => 1.5 - u * 0.5, { n: 4 }));
        P.add(pin, lin(x0, y0, x1, y1, [[0, '#ffffff'], [0.5, '#cfe8ff'], [1, '#9cc8f4']]), true, { lc: '#5a8cc8', lw: LWD * 0.7 });
        P.detail(poly(ribbon([[x0 + 1, y0 - 0.2], [x1 - 1, y1 - 0.4]], swell(0.35, 0.02), { n: 2 })), rgba('#ffffff', 0.9), { clip: pin });
        P.add(ell(x0, y0, 1.6, 1.6), lin(x0, y0 - 1.6, x0, y0 + 1.6, [[0, '#fff2b8'], [1, '#c8962c']]), true, { lc: '#7a5214', lw: LWD * 0.6 });
      }
      ear(P, -1);
      ear(P, 1);
    },
    edge: [[-19.8, 1], [-18.2, -8], [-14.2, -16], [-7.6, -20.8], [0, -21.6], [7.6, -20.8], [14.2, -16], [18.2, -8], [19.8, 1]],
    // no fringe: the front is the hair swept back over the crown (drawn as the crown) and her tendrils
    front: () => [],
    swept: true,
    tendrils: true,
    ring: -20,
  },
  // C: a high ponytail tied with a gold sun clasp, curtain bangs from a middle part, a long frosted tail
  C: {
    label: 'C  high ponytail, curtain bangs',
    ears: false,
    back(P, R) {
      const mass = poly(cr([[0, -35], [14, -33], [22, -24], [24, -8], [22, 8], [17, 14], [0, 12], [-17, 14], [-22, 8], [-24, -8], [-22, -24], [-14, -33]], true, 5));
      P.add(mass, lin(0, -35, 0, 14, [[0, mixHex(R.base, R.sh1, 0.4)], [1, R.sh2]]), true, { lc: R.out });
      // the tail: a full fall of hair up from the tie, arching over and pouring down behind her far shoulder in a
      // long wave, three big clumps over one mass (the dominant one outside), each frosting at its tip
      const tail = [
        clump([[9, -37], [20, -43], [28, -38], [30, -24], [28, -8], [31, 8], [28, 24]], (u) => taper(7.6, 1, 0.28)(u), -1),
        clump([[9, -37], [22, -45], [33, -38], [36, -20], [33, -2], [37, 16], [33, 34], [29, 42]], (u) => taper(11, 1.2, 0.26, 0.1)(u), -1),
        clump([[10, -36], [24, -42], [32, -32], [32, -14], [30, 4], [34, 22], [31, 36]], (u) => taper(8, 1, 0.28)(u), -1),
      ];
      paintGroup(P, R, tail, { mass: true, lines: true });
      for (const c of tail) frostTip(P, R, c, 0.5);
      shine(P, tail, -40, 30, 0.1, R.hi);
      // the clasp: a little gold sun, its rounded rays
      const cx = 8;
      const cy = -36;
      const rays = [];
      for (let k = 0; k < 16; k++) {
        const an = (k / 16) * TAU;
        const r = k % 2 ? 3.4 : 4.6;
        rays.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
      }
      const sun = poly(cr(rays, true, 3));
      P.add(sun, lin(cx, cy - 4.6, cx, cy + 4.6, [[0, '#fff4c0'], [0.5, '#f6c850'], [1, '#c8902c']]), true, { lc: '#8a5a18', lw: LWD * 0.7 });
      P.add(ell(cx, cy, 2.2, 2.2), rad(cx - 0.6, cy - 0.6, 2.4, [[0, '#ffffff'], [0.4, '#ffe08a'], [1, '#e0a030']]), true, { lc: '#8a5a18', lw: LWD * 0.6 });
    },
    edge: [[-20.2, -2], [-18, -10], [-13, -16.6], [-7, -20.4], [0, -21.4], [7, -20.4], [13, -16.6], [18, -10], [20.2, -2]],
    front: () => [-1, 1].flatMap((s) => [
      // slim locks in front of her ears, down to her jaw
      clump([[s * 18.6, -12], [s * 20.8, 0], [s * 20, 12], [s * 18, 22]], (u) => taper(5.2, 0.8, 0.3)(u), -s),
      // curtain bangs, parting in the middle and sweeping out to her temples
      clump([[s * 0.8, -29.6], [s * 7, -25], [s * 12.6, -18], [s * 16.2, -10], [s * 17.2, -4.6]], 7.6, s, 0.9, 2),
      clump([[s * 1.4, -27.6], [s * 5.6, -22.4], [s * 9.2, -16.4], [s * 11, -11.6]], 6, s, 0.92, 2),
    ]),
    ring: -19,
  },
  // D: a full chin-length bob from a deep side part, curled under, the near side tucked behind her ear
  D: {
    label: 'D  snow bob, tucked behind one ear',
    ears: 'near',
    // (short hair: the frost only touches its very ends, never a white patch by her cheek)
    frostFrom: 0.74,
    back(P, R) {
      const mass = poly(cr([[0, -35], [14, -33], [23, -24], [25, -8], [24, 10], [21, 22], [12, 20], [0, 16], [-12, 22], [-24, 28], [-28, 16], [-27, -2], [-24, -22], [-14, -33]], true, 5));
      P.add(mass, lin(0, -35, 0, 28, [[0, mixHex(R.base, R.sh1, 0.45)], [1, R.sh2]]), true, { lc: R.out });
      ear(P, 1);
    },
    edge: [[-20.2, -2], [-18, -10], [-13, -16.6], [-7, -20.4], [0, -21], [6.4, -20.4], [12.6, -16.6], [17.8, -10], [20, -2]],
    front: () => [
      // the full far side: big clumps swelling past her cheek and curling in under her jaw
      clump([[-17, -20], [-24, -8], [-26.4, 6], [-24.4, 18], [-19.6, 25.4], [-16.4, 24.4]], (u) => taper(10, 1.2, 0.25, 0.1)(u), 1),
      clump([[-12, -24], [-20, -10], [-22, 4], [-20.6, 16], [-16.4, 22.4], [-13.6, 21.6]], (u) => taper(8.6, 1, 0.25, 0.1)(u), 1),
      // the near side swept back behind her ear, a short curl below it
      clump([[17, -18], [20.4, -8], [21.4, -1], [20, 3]], (u) => taper(7.6, 1.2, 0.3)(u), -1),
      clump([[21.4, 7.6], [23.2, 13.6], [22.4, 19.6], [19, 23.4]], (u) => taper(4.2, 0.6, 0.3)(u), -1),
      // the deep side part's fringe, sweeping across her forehead to the far temple, clear of her eyes
      clump([[6.4, -30], [-2, -25.6], [-10.6, -19.4], [-16.4, -11], [-18.2, -4.6]], 8.4, 1, 0.9, 2.1),
      clump([[5.8, -27.6], [-0.6, -22.4], [-7, -16.4], [-11, -11.2]], 7, 1, 0.92, 2),
      clump([[7.6, -28.4], [11.4, -22.4], [14.6, -15.6], [16.2, -9.4]], 6, -1, 0.92, 2),
    ],
    ring: -19,
  },
};
export const HAIR = { style: 'D' };
const HS_ = () => HAIR_STYLES[HAIR.style] ?? HAIR_STYLES.A;

function backPiece() {
  const { HR } = T;
  return piece(`fb:back:${HAIR.style}`, [-44, -60, 44, 60], (P) => HS_().back(P, HR), { out: HR.out, lw: LWD });
}
function frontPiece() {
  const { HR } = T;
  const st = HS_();
  return piece(`fb:front:${HAIR.style}`, [-32, -46, 32, 44], (P) => {
    crownOf(P, HR, st.edge, st.swept ? -34.6 : -33.4);
    if (st.swept) {
      // the hair swept back from her hairline over the crown: soft grooves running up and back, lit between
      const cap = poly(cr([...st.edge, [22.6, -4], [23.6, -15], [20, -25], [11.6, -31], [0, -34.6], [-11.6, -31], [-20, -25], [-23.6, -15], [-22.6, -4]], true, 5));
      for (const x0 of [-16, -10, -4, 2, 8, 14]) {
        const line = cr([[x0 * 1.2, -18 + Math.abs(x0) * 0.2], [x0 * 0.9, -26], [x0 * 0.5, -32]], false, 6);
        P.stroke(line, rgba(HR.sh2, 0.5), 0.45, { clip: cap });
        P.detail(poly(ribbon(line.map(([x, y]) => [x + 1.4, y]), swell(0.9, 0.04), { n: 1 })), rgba(HR.lt, 0.3), { clip: cap, blur: 0.3 });
      }
    }
    const cl = st.front();
    if (cl.length) {
      paintGroup(P, HR, cl, { fill: (ctx) => {
        const g = ctx.createLinearGradient(0, -34, 0, 40);
        g.addColorStop(0, mixHex(HR.base, HR.lt, 0.35));
        g.addColorStop(0.35, HR.base);
        g.addColorStop(0.75, mixHex(HR.base, HR.sh1, 0.45));
        g.addColorStop(1, mixHex(HR.base, HR.sh1, 0.7));
        return g;
      }, edge: HEAD(), lines: true });
      // (only the long locks frost at their tips; a short fringe ending on her forehead stays indigo, never white
      // blobs over her brow)
      for (const c of cl) if (c.line[c.line.length - 1][1] > 8) frostTip(P, HR, c, st.frostFrom ?? 0.55);
      shine(P, cl, st.ring, 22, 0.06, HR.hi);
    }
    if (st.tendrils) {
      for (const s of [-1, 1]) {
        const line = [[s * 17.6, -14], [s * 21, -2], [s * 19, 10], [s * 22.4, 20], [s * 20.4, 30]];
        frostLock(P, HR, line, taper(3.6, 0.7, 0.3), { shade: -s, gy: [-8, 2], strands: 1, gloss: 0.7, from: 0.5 });
      }
    }
  }, { out: HR.out, lw: LWD });
}

// ---------- Her floating ice tiara (2026-12-10) ----------
// The player's own idea: no band at all, a tiara of separate little pieces of ice floating in a row over her hair, on
// the line they dotted on her head (high at the hair's outer edge, dipping to just above her hairline over each brow,
// a peak in the middle). The middle holds her one warm accent, the summer room's little gold sun, with the biggest
// piece of ice floating over it. Each piece sits in a faint cold glow, so it reads as magic held in place, not stuck on.
// Clear ice lit from the upper right (pale top, glacier-blue base, soft blue outline, a crisp white glint), every
// edge rounded, never a needle. The pieces are ice pearls, growing toward the middle (the player's pick, 2026-12-10,
// over ice diamonds and little snowflakes; band tiaras before them were passed over).
const ICE = { hi: '#ffffff', lt: '#eef8ff', base: '#c4e2fa', sh: '#8ebee8', deep: '#5c8cc4', out: '#5a86c0' };
const GOLD = { hi: '#fff4c0', base: '#f2c450', sh: '#c8902c', out: '#8a5a18' };
const iceFill = (y0, y1) => lin(0, y0, 0, y1, [[0, ICE.lt], [0.45, ICE.base], [1, ICE.sh]]);
// the player's dots (head units, measured off their picture and made even left to right): x, y, size
const TDOTS = [[11.8, -17.7, 1.3], [16, -18.6, 1.15], [20.2, -20.2, 1], [23.2, -22.1, 0.82]].flatMap(([x, y, r]) => [[-x, y, r], [x, y, r]]);
const TPEAK = [0, -23.2];
const TTOP = [0, -27.6, 1.9];
function glow(P, x, y, r, warm = false) {
  const c0 = warm ? '#fff2c4' : '#eaf6ff';
  const c1 = warm ? '#ffd98a' : '#d4ecff';
  P.detail(ell(x, y, r * 2.2, r * 2.2), rad(x, y, r * 2.2, [[0, rgba(c0, 0.55)], [0.5, rgba(c1, 0.2)], [1, rgba(c1, 0)]]));
}
function glint(P, clip, x, y, rx, ry, rot = 0.4) {
  P.detail(ell(x, y, rx, ry, rot), rgba('#ffffff', 0.95), { clip, blur: 0.06 });
}
// (clear ice: lit at the upper right, the light passing through and glowing again inside the lower left, a cool
// shade under the glint, a crisp glint and a smaller second one)
function pearl(P, x, y, r) {
  const sh = ell(x, y, r, r);
  P.add(sh, rad(x + r * 0.35, y - r * 0.35, r * 1.3, [[0, ICE.hi], [0.35, ICE.lt], [0.75, ICE.base], [1, ICE.sh]]), true, { lc: ICE.out, lw: LWD * 0.6 });
  P.detail(ell(x + r * 0.1, y + r * 0.05, r * 0.62, r * 0.5, 0.5), rgba(ICE.sh, 0.32), { clip: sh, blur: r * 0.2 });
  P.detail(poly(ribbon([[x - r * 0.78, y + r * 0.05], [x - r * 0.5, y + r * 0.6], [x + r * 0.05, y + r * 0.8]], swell(r * 0.26, 0.1), { n: 4 })), rgba('#ffffff', 0.55), { clip: sh, blur: r * 0.08 });
  glint(P, sh, x + r * 0.36, y - r * 0.38, r * 0.26, r * 0.18);
  glint(P, sh, x + r * 0.62, y - r * 0.02, r * 0.08, r * 0.08, 0);
}
// the summer room's little sun: soft rounded rays, a glowing heart, a glint, in its own warm glow
function sunGem(P, x, y, r) {
  const rays = [];
  for (let k = 0; k < 16; k++) {
    const an = (k / 16) * TAU;
    const rr = k % 2 ? r * 0.78 : r;
    rays.push([x + Math.cos(an) * rr, y + Math.sin(an) * rr]);
  }
  const body = poly(cr(rays, true, 4));
  P.add(body, lin(x + r * 0.4, y - r, x - r * 0.4, y + r, [[0, GOLD.hi], [0.45, GOLD.base], [1, GOLD.sh]]), true, { lc: GOLD.out, lw: LWD * 0.6 });
  const heart = ell(x, y, r * 0.52, r * 0.52);
  P.add(heart, rad(x + r * 0.12, y - r * 0.14, r * 0.62, [[0, '#ffffff'], [0.35, '#fff0b0'], [0.8, '#f0b840'], [1, '#d89028']]), true, { lc: GOLD.out, lw: LWD * 0.5 });
  glint(P, heart, x + r * 0.18, y - r * 0.2, r * 0.14, r * 0.1);
}
// Every floating piece: where it sits and how big; the sun at the peak counts as one.
const TITEMS = [...TDOTS.map(([x, y, r]) => ({ x, y, r, kind: 'pearl' })), { x: TTOP[0], y: TTOP[1], r: TTOP[2], kind: 'pearl' }, { x: TPEAK[0], y: TPEAK[1], r: 1.8, kind: 'sun' }];
function itemPiece(i, it) {
  const b = it.r * 2.6 + 0.6;
  return piece(`fb:tdot:${i}`, [it.x - b, it.y - b, it.x + b, it.y + b], (P) => {
    glow(P, it.x, it.y, it.kind === 'sun' ? 1.6 : it.r, it.kind === 'sun');
    if (it.kind === 'sun') sunGem(P, it.x, it.y, it.r);
    else pearl(P, it.x, it.y, it.r);
  }, { out: ICE.out, lw: LWD });
}
// their soft shadows on her hair (and the brow of her forehead), cast down and a little left from the upper-right
// light; they stay still while the pieces bob, which is what makes the ice read as floating
// (a shadow falling on bare forehead, below the hairline and clear of every fringe lock, is a soft skin shade instead,
// never a navy smudge on her skin)
function inPoly(pts, x, y) {
  let hit = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
}
function onSkin(x, y) {
  const st = HS_();
  const e = st.edge;
  if (x <= e[0][0] || x >= e[e.length - 1][0]) return false;
  let ey = e[0][1];
  for (let k = 1; k < e.length; k++) if (x <= e[k][0]) {
    ey = lerp(e[k - 1][1], e[k][1], (x - e[k - 1][0]) / (e[k][0] - e[k - 1][0]));
    break;
  }
  return y > ey && !st.front().some((c) => inPoly(c.pts, x, y));
}
function shadowPiece() {
  return piece(`fb:tshadow:${HAIR.style}`, [-29, -32, 29, -10], (P) => {
    for (const it of TITEMS) {
      const r = it.r;
      const x = it.x - 0.6;
      const y = it.y + 2.1 + r * 0.4;
      P.detail(ell(x, y, r * 1.05, r * 0.5), onSkin(x, y) ? rgba(T.SK.deep, 0.42) : rgba(T.HR.deep, 0.5), { blur: 0.5 });
    }
  }, { out: ICE.out, lw: LWD });
}
// A ripple of slow bobbing outward from the middle (each piece a little behind the one inside it, a fixed speed: one
// phase per piece, never time times a changing speed), and every few seconds a soft twinkle sweeping along the row.
const BOB_PERIOD = 2.8;
const BOB = 0.38;
const TWINKLE_EVERY = 4.6;
const TWINKLE_SWEEP = 1.3;
function drawTiara(ctx, mode, flash, t) {
  drawPiece(ctx, shadowPiece(), mode, flash);
  const tw = (t % TWINKLE_EVERY) / TWINKLE_SWEEP;
  const sweepX = lerp(-30, 30, tw);
  TITEMS.forEach((it, i) => {
    const ph = (t / BOB_PERIOD) * TAU - Math.abs(it.x) * 0.16 - (it.kind === 'sun' ? 0.6 : 0);
    const dy = Math.sin(ph) * BOB;
    ctx.save();
    ctx.translate(0, dy);
    drawPiece(ctx, itemPiece(i, it), mode, flash);
    // the twinkle: a soft round bloom of light as the sweep passes over the piece (smooth, never a spiky star)
    if (tw < 1) {
      const k = Math.exp(-(((it.x - sweepX) / 3.2) ** 2));
      // (drawn every frame of a sweep, faded to nothing away from it, so the drawing keeps the same strokes)
      {
        const R = it.r * (1.2 + k * 0.6);
        const g = ctx.createRadialGradient(it.x + it.r * 0.3, it.y - it.r * 0.3, 0, it.x + it.r * 0.3, it.y - it.r * 0.3, R);
        g.addColorStop(0, `rgba(255,255,255,${0.85 * k})`);
        g.addColorStop(0.35, `rgba(236,248,255,${0.4 * k})`);
        g.addColorStop(1, 'rgba(236,248,255,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(it.x + it.r * 0.3, it.y - it.r * 0.3, R, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  });
}

// ---------- Her face ----------
// (`lsx`: the way she faces, 1 to -1, eased through 0 as she turns to face us: her head is drawn the same way round both
// ways (index.js), so only her eyes' sideways glance turns with her, always toward where she faces)
export function facePiece(name, blink = false, say = null, lsx = 1) {
  const ex0 = EXPR[name] ?? EXPR.boss;
  const ex = lsx !== 1 && ex0.eye?.look ? { ...ex0, eye: { ...ex0.eye, look: [ex0.eye.look[0] * lsx, ex0.eye.look[1]] } } : ex0;
  const { SK } = T;
  return piece(`fb:face:${EYE.style}:${HAIR.style}:${name}:${blink ? 1 : 0}:${say ?? ''}:${lsx}`, [-24, -27, 24, 30], (P) => {
    const head = HEAD();
    P.add(head, lin(0, -24, 0, 26, [[0, SK.hi], [0.55, SK.base], [1, mixHex(SK.base, SK.sh1, 0.5)]]), true, { stroke: rgba(SK.deep, 0.28), slw: 0.5 });
    // lit from the upper right: the light across the forehead and that cheekbone, the shade down the far side
    P.glow(head, 7, -7, 22, SK.hi, 0.6);
    P.band(head, [[-19, -8], [-19.6, 2], [-18, 11], [-13, 19]], swell(3.4, 0.3), rgba(SK.sh1, 0.55), { blur: 1.2 });
    // high cheekbones: light on them, a soft hollow under each running toward the jaw, light on the chin
    P.glow(head, 12.4, 8.6, 6.4, SK.hi, 0.6);
    for (const sd of [-1, 1]) P.band(head, [[sd * 18.6, 9], [sd * 16, 15], [sd * 11.4, 20.6], [sd * 6, 24]], swell(2.2, 0.2), rgba(SK.sh1, sd < 0 ? 0.5 : 0.3), { blur: 1.1 });
    P.detail(ell(0.6, 23.6, 3, 1.5), rad(0.6, 23.6, 3, [[0, rgba(SK.hi, 0.8)], [1, rgba(SK.hi, 0)]]), { clip: head });
    P.detail(ell(0.3, 21.2, 2.4, 0.8), rgba(SK.sh1, 0.35), { clip: head, blur: 0.6 });
    // the hair's shadow on her forehead and cheeks
    const cl = HS_().front();
    if (cl.length) castOnFace(P, cl, head, rgba(SK.sh2, 0.5));
    else P.band(head, [[-18, -6], [-12, -16], [0, -20.4], [12, -16], [18, -6]], swell(2.4, 0.2), rgba(SK.sh2, 0.35), { blur: 1 });
    // a cool rim of light down the lit cheek
    P.band(head, [[19.6, -4], [19.6, 6], [17.4, 13.6], [13.4, 19]], swell(1, 0.1), rgba('#f2f6ff', 0.85), { blur: 0.5 });
    // blush: soft and high on her cheekbones
    for (const [bx] of EYES) P.detail(ell(bx * 1.18, 13.6, 4.8, 2.2, bx > 0 ? -0.12 : 0.12), rgba(SK.blush, ex.blush * 0.75), { clip: head, blur: 1.2 });
    const kind = blink ? 'down' : ex.closed;
    for (const [x, o] of EYES) {
      if (kind) closedEye(P, x, EYE_Y, o, kind);
      else openEye(P, head, x, EYE_Y, o, ex.eye);
    }
    brows(P, head, ex.brow ?? 0, ex.tw ?? 0, ex.pinch ?? 0);
    // her nose: small and neat, a soft shade down the far side of the bridge, a lit tip, two faint nostrils
    P.band(head, [[-1.2, 4], [-1.6, 8.4], [-1.4, 11.6]], swell(1.2, 0.1), rgba(SK.sh2, 0.45), { blur: 0.6 });
    P.detail(ell(0.4, 13.6, 2.2, 0.8), rgba(SK.sh2, 0.5), { clip: head, blur: 0.5 });
    for (const sd of [-1, 1]) P.detail(ell(0.4 + sd * 1.1, 13, 0.5, 0.28, sd * 0.3), rgba(SK.deep, 0.55), { clip: head, blur: 0.12 });
    P.detail(ell(1, 11.8, 1, 0.55), rgba('#ffffff', 0.85), { clip: head, blur: 0.2 });
    lips(P, head, MOUTHS[say ?? ex.mouth] ?? MOUTHS.smirk);
  }, { out: T.out, lw: LWD });
}

// Her sunglasses, lounging (index.js lounge(); 2026-12-11, the player: "fubiki laying on a beach chair with tinted glasses
// on"): cat-eye lenses tinted night-blue to rose, her eyes faintly through them, a thin gold frame swept up at the
// outer corners, a glint across each lens; the arms run back under her hair.
function glassesPiece() {
  return piece('fb:glasses', [-24, -6, 24, 16], (P) => {
    const gold = ['#fff2b8', '#f0c860', '#b8862e'];
    for (const sd of [-1, 1]) {
      const cx = sd * 9.6;
      // (the lens, its outer top corner swept up: the cat-eye)
      const lens = poly(cr([[cx - sd * 6.4, 2.4], [cx - sd * 1, 0.6], [cx + sd * 5.4, -0.2], [cx + sd * 8.6, -1.8], [cx + sd * 7.8, 3.6], [cx + sd * 5, 9.8], [cx, 11.4], [cx - sd * 4.8, 10.2], [cx - sd * 7, 6]], true, 6));
      P.add(lens, lin(0, -1, 0, 11.4, [[0, rgba('#1c1a52', 0.94)], [0.5, rgba('#4a2f86', 0.86)], [1, rgba('#d0609e', 0.74)]]), true, { lc: gold[2], lw: 0.7 });
      // its glint, a soft streak across the upper lens
      P.band(lens, [[cx - sd * 5, 6], [cx + sd * 3, -0.4]], swell(1.6, 0.2), rgba('#ffffff', 0.45), { clip: lens, blur: 0.4 });
      P.detail(ell(cx + sd * 4.6, 7.6, 1, 0.6), rgba('#ffffff', 0.5), { clip: lens });
      // the gold rim along its top, catching the light
      P.stroke(cr([[cx - sd * 6.2, 2.2], [cx - sd * 1, 0.4], [cx + sd * 5.4, -0.4], [cx + sd * 8.6, -2]], false, 5), gold[1], 0.9);
      P.stroke(cr([[cx - sd * 3, 1.2], [cx + sd * 4, -0.2]], false, 3), rgba(gold[0], 0.9), 0.4);
      // the arm, back under her hair
      P.stroke([[cx + sd * 8.2, 0], [cx + sd * 11.6, -0.6]], gold[1], 0.9);
    }
    // the bridge over her nose
    P.stroke(cr([[-3.4, 2.2], [0, 1.2], [3.4, 2.2]], false, 4), gold[1], 0.9);
  }, { out: T.out, lw: LWD });
}

// ---------- Drawing her head (in its own frame, its middle at the origin) ----------
// q: { face, mouth }
export function drawHeadBack(ctx, a, mode, q, flash) {
  drawPiece(ctx, backPiece(), mode, flash);
}
export function drawHeadFront(ctx, a, mode, q, flash) {
  const t = a.t ?? 0;
  const f = FACES.includes(q.face) ? q.face : 'boss';
  const blink = !EXPR[f].closed && (t % 5.1) < 0.12;
  drawPiece(ctx, facePiece(f, blink, q.mouth ?? null, q.lsx ?? 1), mode, flash);
  // (the hair's outline over her face first, in the fill pass, the face's fill having covered it there)
  if (mode === 'fill') {
    ctx.save();
    ctx.clip(HEAD());
    drawPiece(ctx, frontPiece(), 'line', 0);
    ctx.restore();
  }
  drawPiece(ctx, frontPiece(), mode, flash);
  if (q.glasses) drawPiece(ctx, glassesPiece(), mode, flash);
  // (the floating tiara has no thick outer outline: each piece keeps its own fine edge, and at her hair's edge that
  // outline would stick out past her silhouette as a dark bump)
  if (mode !== 'line') drawTiara(ctx, mode, flash, t);
}

// Her head card (tests/human-heads.test.js, 2026-12-11: the head check reads characters on the dressed rig too): what
// her head is meant to be, measured against the best bosses'. Written as she is, so the check says where she falls short.
export const HEAD_CARD = {
  id: 'fubuki',
  face: /^fb:face:[^:]+:[^:]+:boss:0:/,
  head: /^fb:face:/,
  hair: /^fb:(back|front|tdot|tshadow):/,
  eyes: EYES.map(([x]) => [x, EYE_Y]),
  shape: { cheeks: 'mid', words: 'a grown woman\'s face: high cheekbones, a short soft V to a small neat chin' },
  // (eye C, unimpressed: heavy lids over ice violet, a round glint)
  eye: { family: 'almond', turn: 'level', glint: ES().glint, open: (() => { const E = eyeShape(EYES[1][0], EYE_Y, 1, {}); return [...E.top, ...E.bot]; })() },
  colours: { skin: T.SK.base, hair: T.HR.base, hairShadow: T.HR.sh2 },
  faces: FACES,
  facePiece: (name) => facePiece(name),
  tongue: { dark: T.SK.tongue, faces: ['shout', 'laugh'] },
  collar: /^fb:collar$/,
};
