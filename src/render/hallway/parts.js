// The Endless Hallway's pieces (2026-11-28, the manor's rework; render/hallway/index.js places them),
// painted once each with the bosses' fine painting kit. The corridor's three halls (the Portrait
// Corridor in wine, the Clock Corridor in midnight blue, the Linen Corridor in sage), their side tables,
// grandfather clocks, washing lines and baskets; the things to hop on the run (a footstool, rolled rugs,
// a fallen chair, a laundry basket, a toppled clock, a pile of linen); the landings up a few steps with
// their levers; the doors and the endless mirrors beside them; Madame Velvet's tea trolley.
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';

export const OUT = '#2a1620';
export const GILT = ['#fff4cc', '#f4d488', '#d4a24a', '#9a6a28', '#5e3e14'];
export const WOOD = ['#a06a4a', '#7e4e36', '#5e3628', '#40221a', '#28140e'];
const IRON = ['#7a6a8a', '#4e4260', '#2e2640'];
const LINEN = ['#fffaf2', '#f2e8dc', '#d8c8b8'];
export const HALLS = [
  { x0: 0, x1: 1180, name: 'portrait', wall: ['#8a3a5a', '#6e2a48', '#521c36'], motif: '#c0608a' },
  { x0: 1180, x1: 2100, name: 'clock', wall: ['#3e5288', '#2e3e6e', '#1e2a52'], motif: '#6a82c0' },
  { x0: 2100, x1: 2930, name: 'linen', wall: ['#6e8262', '#56684c', '#3e4e38'], motif: '#98b08a' },
];
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- On the walls ----------
// A side table against the wall with a vase of flowers and a little lamp. Origin on the floor.
export function tablePiece(kind) {
  return piece(`hw:table${kind}`, [-40, -110, 40, 2], (P) => {
    P.add(rect(-34, -44, 68, 7), lin(0, -44, 0, -37, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
    P.add(rect(-30, -37, 60, 10), lin(0, -37, 0, -27, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2 });
    P.add(ell(0, -32, 3, 2), GILT[2], false);
    for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 26, -27], [s * 30, -14], [s * 24, 0]], false, 4), () => 4, {})), lin(0, -27, 0, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.1 });
    const vase = poly(cr([[-7, -44], [7, -44], [10, -54], [5, -64], [-5, -64], [-10, -54]], true, 3));
    P.add(vase, lin(-10, 0, 10, 0, kind ? [[0, '#e8f0ff'], [1, '#8a9ad0']] : [[0, '#ffe0ea'], [1, '#c88aa8']]), true, { lw: 1.2 });
    const r = rng(7 + kind);
    for (let k = 0; k < 7; k++) {
      const a = Math.PI + 0.3 + (k / 6) * (Math.PI - 0.6);
      const x = Math.cos(a) * 18;
      const y = -72 + Math.sin(a) * 16;
      P.stroke([[0, -62], [x * 0.9, y + 4]], '#4e8a5e', 1.2);
      P.add(ell(x, y, 4.6, 4.2), rad(x - 1, y - 1, 5, [[0, kind ? '#fff4c8' : '#ffc4da'], [1, kind ? '#e8b040' : '#d8406a']]), true, { lw: 0.9 });
    }
  }, { out: OUT, lw: 1.6 });
}
// A grandfather clock: a tall walnut case, a hood with a carved crest, a painted dial with a moon, a
// glass door over the pendulum (the hands and pendulum are drawn live). Origin on the floor.
export const CLOCK = { dialY: -150, r: 14, pendY: -122 };
export function clockPiece() {
  return piece('hw:clock', [-26, -200, 26, 2], (P) => {
    const base = rect(-20, -40, 40, 40);
    P.add(base, lin(-20, 0, 20, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    P.add(rect(-14, -34, 28, 26), 'rgba(0,0,0,0)', true, { lw: 1, lc: rgba(GILT[3], 0.8) });
    const trunk = rect(-15, -124, 30, 84);
    P.add(trunk, lin(-15, 0, 15, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.5 });
    const glass = poly([[-9, -48], [-9, -110], [9, -110], [9, -48]]);
    P.add(glass, lin(0, -110, 0, -48, [[0, '#2a1a24'], [1, '#3a2632']]), true, { lw: 1.1, lc: GILT[3] });
    P.band(glass, [[-6, -108], [-6, -52]], 1.4, rgba('#ffffff', 0.18));
    const hood = rect(-22, -176, 44, 52);
    P.add(hood, lin(-22, 0, 22, 0, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1.6 });
    P.add(poly(cr([[-24, -176], [-10, -190], [0, -198], [10, -190], [24, -176]], true, 3)), lin(0, -198, 0, -176, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
    P.add(ell(0, -186, 4, 4), GILT[1], true, { lw: 0.9 });
    const dial = ell(0, CLOCK.dialY, CLOCK.r, CLOCK.r);
    P.add(dial, rad(-3, CLOCK.dialY - 4, 16, [[0, '#fffcf2'], [1, '#e8dcc8']]), true, { lw: 1.2, lc: GILT[3] });
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * TAU;
      P.add(ell(Math.cos(a) * 11, CLOCK.dialY + Math.sin(a) * 11, 0.9, 0.9), '#3a2a30', false);
    }
    // the moon's face in the arch over the dial: a crescent
    const arch = ell(0, CLOCK.dialY - 16, 9, 5);
    P.add(arch, '#3a4a8a', false, { clip: rect(-10, CLOCK.dialY - 22, 20, 7) });
    P.add(ell(-2, CLOCK.dialY - 18, 3, 3), '#fff2c8', false);
    for (const s of [-1, 1]) P.add(rect(s * 19 - 2, -174, 4, 48), lin(0, -174, 0, -126, [[0, GILT[1]], [1, GILT[3]]]), true, { lw: 0.8 });
  }, { out: OUT, lw: 1.6 });
}
// A family portrait on the corridor wall: a carved gilt frame (the sitter is drawn into it, clipped).
export function hallFramePiece() {
  return piece('hw:frame', [-40, -50, 40, 50], (P) => {
    P.add(rect(-36, -46, 72, 92), lin(-36, -46, 36, 46, [[0, GILT[0]], [0.4, GILT[1]], [1, GILT[3]]]), true, { lw: 1.8 });
    for (let k = 0; k < 20; k++) {
      const u = k / 20;
      P.add(ell(-32 + u * 64, -42, 1.4, 1.4), GILT[3], false);
      P.add(ell(-32 + u * 64, 42, 1.4, 1.4), GILT[3], false);
    }
    P.add(rect(-28, -38, 56, 76), lin(0, -38, 0, 38, [[0, '#4a3a6a'], [1, '#2a1e40']]), true, { lw: 1.2 });
    P.add(poly(cr([[-8, -46], [0, -54], [8, -46]], true, 2)), GILT[1], true, { lw: 1 });
  }, { out: OUT, lw: 1.8 });
}
// A candle sconce. Origin at its plate.
export function sconcePiece() {
  return piece('hw:sconce', [-18, -26, 18, 14], (P) => {
    P.add(poly(cr([[-5, 12], [5, 12], [4, -2], [-4, -2]], true, 2)), lin(-5, 0, 5, 0, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.1 });
    for (const s of [-1, 1]) {
      P.stroke(cr([[0, 4], [s * 9, 2], [s * 12, -5]], false, 4), GILT[2], 2.2);
      P.add(ell(s * 12, -6, 4.4, 1.8), GILT[1], true, { lw: 0.9 });
      P.add(rect(s * 12 - 1.8, -17, 3.6, 11), '#fff8ee', true, { lw: 0.8 });
    }
  }, { out: OUT, lw: 1.4 });
}
// A wicker laundry basket on the floor (decor). Origin on the floor.
export function basketPiece(full) {
  return piece(`hw:basket${full ? 1 : 0}`, [-30, -40, 30, 2], (P) => {
    const b = poly(cr([[-24, -26], [24, -26], [20, 0], [-20, 0]], true, 2));
    P.add(b, lin(-24, 0, 24, 0, [[0, '#e8c890'], [0.5, '#d4a870'], [1, '#a87a48']]), true, { lw: 1.6 });
    for (let y = -22; y < 0; y += 5) P.stroke([[-22, y], [22, y]], rgba('#8a5a30', 0.5), 1, { clip: b });
    for (let x = -18; x < 22; x += 6) P.stroke([[x, -26], [x * 0.85, 0]], rgba('#8a5a30', 0.35), 0.8, { clip: b });
    P.add(rect(-26, -29, 52, 5), '#d4a870', true, { lw: 1.2 });
    if (full) for (const [x, c] of [[-12, '#ffd6e0'], [2, LINEN[0]], [14, '#d6e8ff']]) P.add(poly(cr([[x - 10, -28], [x - 6, -38], [x + 6, -36], [x + 10, -28]], true, 3)), c, true, { lw: 1 });
  }, { out: OUT, lw: 1.6 });
}

// ---------- The things to hop ----------
// Each drawn to fill its step in the floor: `w` wide (from its left), its top `h` up.
export function hopPiece(kind, w, h) {
  return piece(`hw:hop${kind}${w}${h}`, [-10, -h - 16, w + 10, 2], (P) => {
    if (kind === 'stool') {
      const top = poly(cr([[0, -h + 8], [2, -h + 2], [w / 2, -h - 3], [w - 2, -h + 2], [w, -h + 8], [w / 2, -h + 10]], true, 3));
      for (const x of [3, w - 3]) P.add(poly(ribbon(cr([[x, -h + 8], [x + (x < w / 2 ? -3 : 3), -h / 2], [x, 0]], false, 4), () => 3, {})), lin(0, -h, 0, 0, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1 });
      P.add(top, rad(w / 2 - 3, -h - 1, w * 0.7, [[0, '#e86a8a'], [1, '#8a2a4a']]), true, { lw: 1.4 });
      P.add(ell(w / 2, -h + 2, 1.6, 1.6), GILT[1], false);
      P.add(rect(0, -h + 8, w, 3), GILT[2], true, { lw: 0.8 });
    } else if (kind === 'rug') {
      // a rug rolled up on itself: a long cylinder, its spiral end showing
      const body = poly(cr([[h / 2, -h], [w - h / 2, -h], [w, -h / 2], [w - h / 2, 0], [h / 2, 0]], true, 3));
      P.add(body, lin(0, -h, 0, 0, [[0, '#c84a5a'], [0.5, '#a83a4a'], [1, '#6a1e2e']]), true, { lw: 1.4 });
      for (let x = h; x < w - h; x += 10) P.stroke([[x, -h + 2], [x + 4, -2]], rgba(GILT[1], 0.55), 1.2, { clip: body });
      const end = ell(h / 2, -h / 2, h / 2, h / 2);
      P.add(end, '#e8c08a', true, { lw: 1.2 });
      for (let k = 1; k < 4; k++) P.add(ell(h / 2, -h / 2, (h / 2) * (k / 4), (h / 2) * (k / 4)), 'rgba(0,0,0,0)', true, { lw: 0.8, lc: '#8a2a3a' });
    } else if (kind === 'chair') {
      // a dining chair fallen on its back: the seat on edge, the back along the floor, legs in the air
      P.add(rect(0, -8, w, 8), lin(0, -8, 0, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.3 });
      for (let k = 0; k < 4; k++) P.stroke([[6 + k * 10, -8], [6 + k * 10, -2]], WOOD[3], 2);
      const seat = rect(w - 14, -h, 12, h - 6);
      P.add(seat, lin(0, -h, 0, 0, [[0, '#c0506a'], [1, '#7a2440']]), true, { lw: 1.3 });
      for (const y of [-h + 4, -h + 14]) P.add(poly(ribbon([[w - 14, y], [w - 34, y - 6]], () => 3, {})), WOOD[2], true, { lw: 1 });
      P.add(poly(cr([[w - 16, -h - 2], [w, -h - 2], [w + 2, -h + 3], [w - 16, -h + 3]], true, 2)), WOOD[1], true, { lw: 1 });
    } else if (kind === 'basket') {
      const b = poly(cr([[2, -h + 2], [w - 2, -h + 2], [w - 6, 0], [6, 0]], true, 2));
      P.add(b, lin(0, 0, w, 0, [[0, '#e8c890'], [0.5, '#d4a870'], [1, '#a87a48']]), true, { lw: 1.4 });
      for (let y = -h + 6; y < 0; y += 5) P.stroke([[2, y], [w - 2, y]], rgba('#8a5a30', 0.5), 1, { clip: b });
      P.add(rect(0, -h, w, 4), '#d4a870', true, { lw: 1.1 });
      for (const [x, c] of [[w * 0.3, '#ffd6e0'], [w * 0.6, LINEN[0]]]) P.add(poly(cr([[x - 9, -h], [x - 5, -h - 9], [x + 6, -h - 7], [x + 9, -h]], true, 3)), c, true, { lw: 1 });
    } else if (kind === 'clock') {
      // a grandfather clock toppled on its back: the case along the floor, the hood with its dial
      const caseP = rect(0, -h, w - 20, h);
      P.add(caseP, lin(0, -h, 0, 0, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(rect(8, -h + 5, w - 40, h - 10), lin(0, -h, 0, 0, [[0, '#3a2632'], [1, '#2a1a24']]), true, { lw: 0.9, lc: GILT[3] });
      const hood = rect(w - 22, -h - 4, 22, h + 4);
      P.add(hood, lin(0, -h, 0, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
      P.add(ell(w - 11, -h / 2 - 2, 7, 7), '#fffcf2', true, { lw: 1, lc: GILT[3] });
      P.stroke([[w - 11, -h / 2 - 2], [w - 8, -h / 2 - 6]], '#3a2a30', 1);
      P.stroke([[w - 11, -h / 2 - 2], [w - 15, -h / 2]], '#3a2a30', 1);
    } else {
      // a pile of folded linen, ribbon-tied
      const cols = [LINEN[0], '#ffd6e0', '#d6e8ff', '#fff0c8'];
      const n = Math.max(3, Math.round(h / 6));
      for (let k = 0; k < n; k++) {
        const y0 = -((k + 1) * h) / n;
        const inset = k * 2 + (k % 2) * 3;
        const f = poly(cr([[inset, y0 + h / n], [inset + 1, y0 + 1], [w - inset - 1, y0], [w - inset, y0 + h / n]], true, 2));
        P.add(f, lin(0, y0, 0, y0 + h / n, [[0, cols[k % 4]], [1, mixHex(cols[k % 4], '#a89880', 0.3)]]), true, { lw: 1 });
      }
      P.stroke([[w / 2, -h], [w / 2, 0]], '#e86a8a', 1.6);
      P.add(ell(w / 2 - 3, -h - 2, 3, 2), '#e86a8a', true, { lw: 0.8 });
      P.add(ell(w / 2 + 3, -h - 2, 3, 2), '#e86a8a', true, { lw: 0.8 });
    }
  }, { out: OUT, lw: 1.5 });
}

// ---------- A landing ----------
// A carved walnut dais (x0..x1 its flat top, `h` up), a few steps up and down at each end on the slope,
// a brass rail behind, the lever's plate on the wall (the lever is the room's own object, drawn apart).
export function landingPiece(a0, x0, x1, a1, h) {
  return piece(`hw:landing${x0}`, [a0 - 6, -h - 60, a1 + 6, 2], (P) => {
    const body = poly([[a0, 0], [x0, -h], [x1, -h], [a1, 0]]);
    P.add(body, lin(0, -h, 0, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    for (let x = x0 + 16; x < x1 - 6; x += 28) P.add(rect(x - 8, -h + 10, 16, h - 16), 'rgba(0,0,0,0)', true, { lw: 1, lc: rgba(GILT[3], 0.7) });
    // the steps on each slope
    const steps = (sx, ex, dir) => {
      for (let k = 0; k < 4; k++) {
        const u0 = k / 4;
        const u1 = (k + 1) / 4;
        const xa = lerp(sx, ex, u0);
        const xb = lerp(sx, ex, u1);
        const y = -h * (dir > 0 ? (k + 0.5) / 4 : 1 - (k + 0.5) / 4);
        P.add(rect(Math.min(xa, xb) - 1, y - 2, Math.abs(xb - xa) + 2, 4), lin(0, y - 2, 0, y + 2, [[0, '#d8a880'], [1, WOOD[1]]]), true, { lw: 1 });
      }
    };
    steps(a0, x0, 1);
    steps(x1, a1, -1);
    P.add(rect(x0 - 2, -h - 3, x1 - x0 + 4, 5), lin(0, -h - 3, 0, -h + 2, [[0, GILT[0]], [1, GILT[2]]]), true, { lw: 1.2 });
    // the brass rail behind
    for (let x = x0 + 6; x < x1 - 4; x += 14) P.stroke([[x, -h - 2], [x, -h - 30]], GILT[3], 1.8);
    P.add(rect(x0, -h - 34, x1 - x0, 4), lin(0, -h - 34, 0, -h - 30, [[0, GILT[0]], [1, GILT[2]]]), true, { lw: 1 });
  }, { out: OUT, lw: 1.6 });
}
// A lever on its carved plate. `on`: pulled (handle down, a green gem lit). Origin on the floor.
export function leverPiece(on) {
  return piece(`hw:lever${on ? 1 : 0}`, [-20, -64, 26, 2], (P) => {
    const post = poly(cr([[-7, 0], [-6, -30], [-9, -34], [9, -34], [6, -30], [7, 0]], true, 2));
    P.add(post, lin(-9, 0, 9, 0, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1.4 });
    P.add(rect(-11, -40, 22, 8), lin(0, -40, 0, -32, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.2 });
    P.add(ell(0, -36, 4, 4), on ? '#7ae0a0' : '#e8506a', true, { lw: 0.9 });
    const ang = on ? 0.9 : -0.9;
    const tip = [Math.sin(ang) * 22, -40 - Math.cos(ang) * 22];
    P.add(poly(ribbon([[0, -40], tip], () => 3.4, {})), lin(0, -64, 0, -40, [[0, GILT[0]], [1, GILT[2]]]), true, { lw: 1.1 });
    P.add(ell(tip[0], tip[1], 5, 5), rad(tip[0] - 1.4, tip[1] - 1.4, 5, [[0, on ? '#c8ffd8' : '#ffb0c0'], [1, on ? '#3aa86a' : '#c8304e']]), true, { lw: 1.1 });
  }, { out: OUT, lw: 1.5 });
}

// ---------- A door and its endless mirror ----------
// A tall double door in a carved frame with a pediment; the leaves are drawn live (they swing open).
// Origin at the floor, the doorway's middle.
export const DOOR = { w: 56, h: 150 };
export function doorFramePiece() {
  const { w, h } = DOOR;
  return piece('hw:doorframe', [-w / 2 - 22, -h - 46, w / 2 + 22, 2], (P) => {
    for (const s of [-1, 1]) {
      const jamb = rect(s > 0 ? w / 2 : -w / 2 - 14, -h, 14, h);
      P.add(jamb, lin(0, 0, 0, -h, [[0, WOOD[2]], [1, WOOD[1]]]), true, { lw: 1.5 });
      P.add(rect(s > 0 ? w / 2 + 3 : -w / 2 - 11, -h + 10, 8, h - 20), 'rgba(0,0,0,0)', true, { lw: 1, lc: rgba(GILT[3], 0.7) });
    }
    P.add(rect(-w / 2 - 20, -h - 14, w + 40, 14), lin(0, -h - 14, 0, -h, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5 });
    const ped = poly([[-w / 2 - 22, -h - 14], [0, -h - 44], [w / 2 + 22, -h - 14]]);
    P.add(ped, lin(0, -h - 44, 0, -h - 14, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.5 });
    P.add(ell(0, -h - 24, 7, 6), rad(-2, -h - 26, 7, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1 });
    // the dark of the doorway beyond the leaves, and a warm light from the next hall
    P.add(rect(-w / 2, -h, w, h), lin(0, -h, 0, 0, [[0, '#1a0e14'], [1, '#3a2228']]), false);
  }, { out: OUT, lw: 1.6 });
}
export function doorLeafPiece() {
  const { w, h } = DOOR;
  return piece('hw:doorleaf', [-2, -h - 2, w / 2 + 2, 2], (P) => {
    const leaf = rect(0, -h, w / 2, h);
    P.add(leaf, lin(0, 0, w / 2, 0, [[0, '#8a4a5a'], [0.5, '#a85a6a'], [1, '#6a3044']]), true, { lw: 1.5 });
    for (const [y, hh] of [[-h + 10, 54], [-h + 72, 30], [-h + 110, 32]]) {
      P.add(rect(5, y, w / 2 - 10, hh), lin(0, y, 0, y + hh, [[0, '#b86a7a'], [1, '#7a3a4e']]), true, { lw: 1, lc: GILT[3] });
    }
    P.add(ell(w / 2 - 6, -h * 0.48, 2.6, 2.6), GILT[1], true, { lw: 0.8 });
  }, { out: OUT, lw: 1.5 });
}
// A tall gilt mirror beside a door: in it the hall again, a frame inside a frame inside a frame,
// smaller and dimmer, endlessly. Origin at its foot (the floor).
export function mirrorPiece() {
  return piece('hw:mirror', [-34, -230, 34, 2], (P) => {
    const fr = poly(cr([[-30, -40], [-30, -190], [-20, -214], [0, -224], [20, -214], [30, -190], [30, -40]], true, 3));
    P.add(fr, lin(-30, -220, 30, -40, [[0, GILT[0]], [0.4, GILT[1]], [1, GILT[3]]]), true, { lw: 1.8 });
    const glass = poly(cr([[-22, -46], [-22, -186], [-14, -204], [0, -212], [14, -204], [22, -186], [22, -46]], true, 3));
    P.add(glass, lin(0, -212, 0, -46, [[0, '#6a5a9a'], [1, '#3a2e5e']]), true, { lw: 1.2 });
    // the hall reflected again and again: nested frames, each smaller, dimmer, a little lower
    for (let k = 1; k <= 7; k++) {
      const s = Math.pow(0.78, k);
      const cy = -128 + (1 - s) * 30;
      const p = poly(cr([[-22 * s, cy + 82 * s], [-22 * s, cy - 58 * s], [-14 * s, cy - 76 * s], [0, cy - 84 * s], [14 * s, cy - 76 * s], [22 * s, cy - 58 * s], [22 * s, cy + 82 * s]], true, 3));
      P.detail(p, 'rgba(0,0,0,0)', { stroke: rgba(GILT[1], 0.85 - k * 0.1), slw: 1.6 * s + 0.4, clip: glass });
      P.detail(rect(-22 * s, cy + 40 * s, 44 * s, 6 * s), rgba('#c84a5a', 0.6 - k * 0.07), { clip: glass });
    }
    P.band(glass, [[-16, -190], [-6, -60]], 3, rgba('#ffffff', 0.2));
    P.band(glass, [[12, -180], [16, -150]], 1.6, rgba('#ffffff', 0.35));
    P.add(rect(-34, -44, 68, 8), lin(0, -44, 0, -36, [[0, GILT[1]], [1, GILT[3]]]), true, { lw: 1.4 });
    for (const s of [-1, 1]) P.add(poly(ribbon(cr([[s * 28, -36], [s * 32, -18], [s * 26, 0]], false, 4), () => 4, {})), lin(0, -36, 0, 0, [[0, GILT[2]], [1, GILT[3]]]), true, { lw: 1.1 });
    P.add(poly(cr([[0, -224], [-10, -232], [0, -240], [10, -232]], true, 3)), GILT[1], true, { lw: 1 });
  }, { out: OUT, lw: 1.8 });
}

// ---------- Madame Velvet's tea trolley ----------
// Two tiers on a gilt frame, a curled push handle, a fine teapot, cups stacked on saucers, a cake
// stand, a lace cloth; its wheels are drawn live (turning). Origin on the floor, its middle.
export const TROLLEY = { w: 84, wheelY: -9, wheelR: 9, wheels: [-30, 30] };
export function trolleyPiece() {
  return piece('hw:trolley', [-52, -96, 52, 2], (P) => {
    // the frame: posts, two shelves, the handle
    for (const x of [-36, 36]) P.add(rect(x - 2, -66, 4, 54), lin(x - 2, 0, x + 2, 0, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1 });
    for (const y of [-66, -30]) {
      const sh = rect(-42, y, 84, 6);
      P.add(sh, lin(0, y, 0, y + 6, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
      P.add(rect(-42, y + 6, 84, 2), GILT[2], false);
    }
    // the lace cloth on the top shelf
    for (let k = 0; k < 9; k++) P.add(ell(-38 + k * 9.5, -59, 4.6, 3.2), '#fffaf6', true, { lw: 0.8 });
    P.stroke(cr([[38, -66], [46, -72], [50, -84], [44, -90], [40, -84]], false, 5), GILT[2], 2.6);
    // the teapot: plump, a lid with a knob, a curved spout and handle, a rose on its side
    const pot = poly(cr([[-26, -67], [-30, -76], [-26, -86], [-14, -90], [-2, -86], [2, -76], [-2, -67]], true, 4));
    P.add(pot, rad(-18, -84, 18, [[0, '#ffffff'], [0.6, '#eee6f6'], [1, '#c8b8dc']]), true, { lw: 1.3 });
    P.add(ell(-14, -91, 8, 2.6), '#e8dcf4', true, { lw: 1 });
    P.add(ell(-14, -94, 2.4, 2.4), GILT[1], true, { lw: 0.8 });
    P.add(poly(ribbon(cr([[-28, -78], [-36, -84], [-40, -92]], false, 4), (u) => 4 - u * 2, {})), '#eee6f6', true, { lw: 1 });
    P.stroke(cr([[0, -84], [7, -82], [7, -74], [0, -72]], false, 4), '#d8cce8', 2.4);
    P.add(ell(-16, -78, 3.4, 3.4), '#ff8fb0', true, { lw: 0.8 });
    // a stack of cups on saucers
    for (let k = 0; k < 3; k++) {
      const y = -68 - k * 7;
      P.add(ell(16, y + 1, 9, 2), '#f6eefc', true, { lw: 0.9 });
      P.add(poly(cr([[9, y - 5], [23, y - 5], [21, y], [11, y]], true, 2)), lin(9, 0, 23, 0, [[0, '#ffffff'], [1, '#d0c0e4']]), true, { lw: 0.9 });
    }
    // the cake stand on the lower shelf
    P.add(ell(-14, -34, 16, 3), '#f6eefc', true, { lw: 1 });
    for (const [x, c] of [[-22, '#ffb6cc'], [-14, '#fff0c8'], [-6, '#c8e8ff']]) {
      P.add(poly(cr([[x - 4, -37], [x + 4, -37], [x + 3, -43], [x - 3, -43]], true, 2)), c, true, { lw: 0.8 });
      P.add(ell(x, -44, 2.4, 1.6), '#ff6a8a', false);
    }
    P.add(ell(16, -34, 12, 3), '#f6eefc', true, { lw: 1 });
    for (let k = 0; k < 3; k++) P.add(ell(12 + k * 4, -38 - k * 1.4, 5, 1.6), '#ffffff', true, { lw: 0.7 });
  }, { out: OUT, lw: 1.6 });
}
export function wheelPiece() {
  const { wheelR: r } = TROLLEY;
  return piece('hw:wheel', [-r - 2, -r - 2, r + 2, r + 2], (P) => {
    const rim = ell(0, 0, r, r);
    const hole = ell(0, 0, r - 2.6, r - 2.6);
    const ring = new Path2D();
    ring.addPath(rim);
    ring.addPath(hole);
    P.add(ring, lin(-r, -r, r, r, [[0, GILT[1]], [1, GILT[3]]]), true, { rule: 'evenodd', lw: 1.2 });
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      P.stroke([[0, 0], [Math.cos(a) * (r - 2.6), Math.sin(a) * (r - 2.6)]], GILT[2], 1.4);
    }
    P.add(ell(0, 0, 2.6, 2.6), GILT[0], true, { lw: 0.9 });
  }, { out: OUT, lw: 1.4 });
}
export { star4, rgba };
