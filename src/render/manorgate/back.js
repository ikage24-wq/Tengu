// Manor Hill's far view (2026-11-28; render/manorgate/index.js draws it behind everything): a huge moon,
// two rolls of far hills, the manor's own hill, and Lady Marigold's manor on top, looming behind the
// gates: two wings under mansard roofs with dormers, a taller centre with the Mirrored Ballroom's three
// round windows high up, two towers with pointed caps and gold finials, brick chimneys and the party
// lights strung along the roof garden (Marigold's roof), rows of arched windows lit warm, the great door
// glowing on the axis of the gates. Painted once in its own units with the bosses' fine painting kit and
// drawn small and hazy, far up the hill, moving with the view a little (parallax).
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, piece, star4 } from '../bossart/kit.js';
import { GOLD, ROSE } from './ground.js';

const WALL = ['#8a7ac0', '#6e5ea8', '#56488e', '#40346e', '#2e2654'];
const ROOF = ['#5a5290', '#443c78', '#322c5e', '#242048'];
const BRICK = ['#c08a8e', '#9a6a76', '#74505e'];
const LIT = ['#fff6d6', '#ffe4a0', '#ffc878', '#e89a5a'];
const OUT = '#2e2650';

const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
// An arched window lit from inside: a warm glass, mullions, a sill; `lit` 0 for a dark one.
function win(P, x, y, w, h, lit = 1) {
  const pts = [[x - w / 2, y + h / 2], [x - w / 2, y - h / 2 + w / 2]];
  for (let i = 1; i < 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    pts.push([x + Math.cos(a) * (w / 2), y - h / 2 + w / 2 + Math.sin(a) * (w / 2)]);
  }
  pts.push([x + w / 2, y - h / 2 + w / 2], [x + w / 2, y + h / 2]);
  const p = poly(pts);
  P.add(p, lit ? rad(x, y + h * 0.1, h * 0.8, [[0, LIT[0]], [0.5, LIT[1]], [1, LIT[3]]]) : lin(0, y - h / 2, 0, y + h / 2, [[0, '#4a4078'], [1, '#2e2858']]), true, { lw: 1.6 });
  P.stroke([[x, y - h / 2 + 2], [x, y + h / 2]], rgba(OUT, 0.7), 1.4, { clip: p });
  P.stroke([[x - w / 2, y + 2], [x + w / 2, y + 2]], rgba(OUT, 0.7), 1.4, { clip: p });
  if (lit) {
    // the curtains, tied back
    for (const s of [-1, 1]) P.detail(poly(cr([[x + s * w / 2, y - h / 2 + w * 0.4], [x + s * w * 0.2, y - h / 2 + w * 0.5], [x + s * w * 0.32, y + h * 0.1], [x + s * w / 2, y + h * 0.3]], true, 3)), rgba(ROSE[3], 0.55), { clip: p });
  }
  P.add(rect(x - w / 2 - 3, y + h / 2, w + 6, 3.5), WALL[0], true, { lw: 1 });
}
function roundWin(P, x, y, r) {
  P.add(ell(x, y, r + 4, r + 4), lin(0, y - r, 0, y + r, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.6 });
  const g = ell(x, y, r, r);
  P.add(g, rad(x - r * 0.2, y - r * 0.2, r * 1.2, [[0, '#fff0f8'], [0.5, '#e8bce0'], [1, '#a47ac8']]));
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * TAU;
    P.stroke([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r]], rgba(GOLD[3], 0.8), 1, { clip: g });
  }
  P.add(ell(x, y, r * 0.22, r * 0.22), rad(x, y, r * 0.24, [[0, '#ffb0c0'], [1, '#e0405e']]), true, { lw: 1 });
}
function mansard(P, x0, x1, y, h, inset) {
  const p = poly(cr([[x0 - 6, y], [x0 + inset, y - h], [x1 - inset, y - h], [x1 + 6, y]], true, 1));
  P.add(p, lin(0, y - h, 0, y, [[0, ROOF[1]], [1, ROOF[3]]]), true, { lw: 2 });
  for (let k = 1; k < 5; k++) P.stroke([[x0 + (inset * k) / 5, y - (h * k) / 5], [x1 - (inset * k) / 5, y - (h * k) / 5]], rgba(ROOF[0], 0.6), 1, { clip: p });
  // moonlit rim along the ridge
  P.stroke([[x0 + inset, y - h], [x1 - inset, y - h]], rgba('#e8dcff', 0.7), 2);
  P.stroke([[x1 - inset, y - h], [x1 + 6, y]], rgba('#e8dcff', 0.45), 2);
}
function chimney(P, x, y, h) {
  const p = rect(x - 8, y - h, 16, h);
  P.add(p, lin(x - 8, 0, x + 8, 0, [[0, BRICK[0]], [1, BRICK[2]]]), true, { lw: 1.6 });
  for (let k = 1; k < h / 6; k++) P.stroke([[x - 8, y - k * 6], [x + 8, y - k * 6]], rgba(BRICK[2], 0.6), 0.8, { clip: p });
  P.add(rect(x - 10, y - h - 4, 20, 5), BRICK[1], true, { lw: 1.2 });
}
function dormer(P, x, y) {
  const p = poly([[x - 12, y], [x - 12, y - 22], [x, y - 34], [x + 12, y - 22], [x + 12, y]]);
  P.add(p, WALL[1], true, { lw: 1.6 });
  P.add(poly([[x - 15, y - 21], [x, y - 37], [x + 15, y - 21]]), ROOF[2], true, { lw: 1.4 });
  win(P, x, y - 10, 12, 18, 1);
}
function tower(P, x, base, top) {
  const w = 64;
  const p = rect(x - w / 2, top, w, base - top);
  P.add(p, lin(x - w / 2, 0, x + w / 2, 0, [[0, WALL[3]], [0.5, WALL[2]], [1, WALL[1]]]), true, { lw: 2 });
  for (let k = 0; k < 3; k++) win(P, x, top + 50 + k * 84, 18, 40, k === 1 ? 1 : 0.9);
  P.add(rect(x - w / 2 - 5, top - 6, w + 10, 8), WALL[0], true, { lw: 1.4 });
  const cap = poly(cr([[x - w / 2 - 8, top - 4], [x - w * 0.3, top - 40], [x - 6, top - 104], [x, top - 118], [x + 6, top - 104], [x + w * 0.3, top - 40], [x + w / 2 + 8, top - 4]], true, 4));
  P.add(cap, lin(x - w / 2, 0, x + w / 2, 0, [[0, ROOF[3]], [0.6, ROOF[1]], [1, ROOF[0]]]), true, { lw: 2 });
  for (let k = 1; k < 6; k++) P.stroke([[x - w / 2 + k * 4, top - 4 - k * 18], [x + w / 2 - k * 4, top - 4 - k * 18]], rgba(ROOF[0], 0.5), 1, { clip: cap });
  P.add(ell(x, top - 122, 4, 4), GOLD[1], true, { lw: 1.2, lc: GOLD[4] });
  P.add(poly([[x - 1.5, top - 126], [x, top - 140], [x + 1.5, top - 126]]), GOLD[2], true, { lw: 1 });
}
// The manor, base centre at (0, 0), y up negative.
export function manorPiece() {
  return piece('mg:manor', [-430, -470, 430, 30], (P) => {
    // the grand steps and terrace it stands on
    P.add(poly([[-200, 0], [200, 0], [230, 26], [-230, 26]]), lin(0, 0, 0, 26, [[0, '#a898d4'], [1, '#6e60a0']]), true, { lw: 2 });
    for (let k = 1; k < 4; k++) P.stroke([[-200 - k * 8, k * 6.5], [200 + k * 8, k * 6.5]], rgba('#e8dcff', 0.5), 1.2);
    // wings
    for (const s of [-1, 1]) {
      const x0 = s < 0 ? -340 : 130;
      const x1 = s < 0 ? -130 : 340;
      const wall = rect(x0, -210, x1 - x0, 210);
      P.add(wall, lin(-340, 0, 340, 0, [[0, WALL[3]], [0.55, WALL[2]], [1, WALL[1]]]), true, { lw: 2 });
      P.add(rect(x0 - 4, -214, x1 - x0 + 8, 8), WALL[0], true, { lw: 1.4 });
      P.add(rect(x0 - 2, -112, x1 - x0 + 4, 5), WALL[1], true, { lw: 1 });
      for (let i = 0; i < 4; i++) {
        const wx = lerp(x0 + 30, x1 - 30, i / 3);
        win(P, wx, -160, 24, 56, (i + (s > 0 ? 1 : 0)) % 3 ? 1 : 0.85);
        win(P, wx, -56, 26, 64, 1);
      }
      mansard(P, x0, x1, -214, 56, 22);
      for (let i = 0; i < 3; i++) dormer(P, lerp(x0 + 44, x1 - 44, i / 2), -224);
      chimney(P, x0 + (s < 0 ? 30 : x1 - x0 - 30), -262, 34);
    }
    // towers at the wing ends
    tower(P, -360, 0, -300);
    tower(P, 360, 0, -300);
    // the centre: taller, the ballroom's round windows up top, a pediment with the heart
    const ctr = rect(-130, -300, 260, 300);
    P.add(ctr, lin(-130, 0, 130, 0, [[0, WALL[2]], [0.5, WALL[1]], [1, WALL[0]]]), true, { lw: 2 });
    for (const px of [-130, -60, 60, 130]) P.add(rect(px - 7, -300, 14, 300), lin(px - 7, 0, px + 7, 0, [[0, WALL[1]], [1, WALL[0]]]), true, { lw: 1.2 });
    P.add(rect(-136, -306, 272, 9), WALL[0], true, { lw: 1.4 });
    for (const wx of [-95, 95]) {
      win(P, wx, -170, 28, 70, 1);
      win(P, wx, -64, 28, 70, 1);
    }
    for (const wx of [-30, 30]) win(P, wx, -170, 26, 70, 1);
    for (const wx of [-90, 0, 90]) roundWin(P, wx, -250, 22);
    // the balcony over the door
    P.add(rect(-56, -122, 112, 8), WALL[0], true, { lw: 1.4 });
    for (let k = 0; k < 13; k++) P.stroke([[-52 + k * 8.6, -122], [-52 + k * 8.6, -138]], '#d8ccf2', 2);
    P.add(rect(-58, -142, 116, 5), WALL[0], true, { lw: 1.2 });
    // the great door, glowing
    const door = poly([[-30, 0], [-30, -66], ...Array.from({ length: 11 }, (_, i) => {
      const a = Math.PI + (i / 10) * Math.PI;
      return [Math.cos(a) * 30, -66 + Math.sin(a) * 30];
    }), [30, -66], [30, 0]]);
    P.add(door, rad(0, -40, 80, [[0, LIT[0]], [0.5, LIT[1]], [1, LIT[2]]]), true, { lw: 2 });
    P.stroke([[0, -96], [0, 0]], rgba('#a06a3a', 0.6), 1.6, { clip: door });
    // the pediment and the roof garden over the centre
    const ped = poly([[-150, -306], [0, -366], [150, -306]]);
    P.add(ped, lin(0, -366, 0, -306, [[0, WALL[0]], [1, WALL[2]]]), true, { lw: 2 });
    P.add(ell(0, -328, 14, 12), rad(0, -330, 14, [[0, GOLD[0]], [1, GOLD[2]]]), true, { lw: 1.4, lc: GOLD[4] });
    // the roof garden behind the pediment: a balustrade, two topiaries, hedges
    for (const s of [-1, 1]) {
      P.add(ell(s * 100, -326, 12, 16), lin(0, -342, 0, -310, [[0, '#7ab89a'], [1, '#3e7468']]), true, { lw: 1.6 });
      chimney(P, s * 118, -306, 46);
    }
    // a lit moon rim along the right edges
    P.stroke([[340, -210], [340, 0]], rgba('#f0e8ff', 0.4), 3);
    P.stroke([[130, -300], [130, -214]], rgba('#f0e8ff', 0.4), 3);
  }, { out: OUT, lw: 2 });
}
// The moon: a soft full disc with faint seas and a lit limb, radius 1 unit = 100.
export function moonPiece() {
  return piece('mg:moon', [-104, -104, 104, 104], (P) => {
    const d = ell(0, 0, 100, 100);
    P.add(d, rad(-26, -30, 130, [[0, '#fffbf0'], [0.55, '#fbeedc'], [1, '#ecd2c6']]), false);
    for (const [x, y, r, a] of [[-34, -18, 26, 0.16], [30, 30, 20, 0.14], [16, -46, 12, 0.12], [-40, 44, 14, 0.12], [48, -6, 9, 0.1]]) P.detail(ell(x, y, r, r * 0.86), rgba('#c8a8a8', a), { clip: d, blur: 2 });
    P.detail(ell(0, 0, 100, 100), 'rgba(0,0,0,0)', { stroke: rgba('#fff6ea', 0.8), slw: 2 });
  }, { out: OUT, lw: 0 });
}
