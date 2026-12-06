// Manor Hill's props (2026-11-28; render/manorgate/index.js draws them): the round fountain with its
// little stone lady holding a marigold, the pumpkin coach, the great iron gates between their lantern
// piers (their two leaves apart, so they can swing), Mr. Pumpkins' lodge, the lamp posts, the woods'
// edge with its willow over the stream, the cypresses, the hedges along the back of the court and the
// terrace. Each painted once in world units with the bosses' fine painting kit.
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';
import { STONE, IVY, ROSE, GOLD, OUT, COURT, TERR, LANE, leaf, rose, urn, ivy, heart, balustrade, newel, blocks, climbingRose } from './ground.js';

const IRON = ['#8a78b0', '#5e4e86', '#40345e', '#2c2444'];
const PUMP = ['#ffe2b0', '#ffc070', '#f69a44', '#d8722a', '#a2501e', '#6e3416'];
const WOOD = ['#9a7aa0', '#7a5a82', '#5a4064', '#3e2c48'];
export const WARM = '#ffd99a';

function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);

// ---------- Placements (world) ----------
export const FOUNTAIN = { x: 950, y: COURT };
export const COACH = { x: 1112, y: COURT };
export const GATE = { x: 1680, y: TERR, half: 104, pierH: 168, archY: TERR - 186 };
export const LODGE = { x: 1874, y: TERR };
export const LAMPS = [[160, LANE], [566, LANE], [858, COURT], [1190, COURT], [1476, TERR]];
export const LAMP_H = 118;

// ---------- The fountain ----------
// A round basin on a moulded plinth, a fluted stem, a shell bowl, a smaller bowl, and on top a little
// stone lady holding up a marigold (the hostess, long ago). The water is drawn live.
export function fountainPiece() {
  const { x, y } = FOUNTAIN;
  return piece('mg:fountain', [x - 96, y - 196, x + 96, y + 4], (P) => {
    // the basin
    const rim = poly(cr([[x - 86, y - 36], [x + 86, y - 36], [x + 90, y - 30], [x + 86, y - 24], [x - 86, y - 24], [x - 90, y - 30]], true, 3));
    const bowl = poly(cr([[x - 82, y - 28], [x + 82, y - 28], [x + 78, y - 6], [x + 70, y], [x - 70, y], [x - 78, y - 6]], true, 3));
    P.add(bowl, lin(x - 82, 0, x + 82, 0, [[0, STONE.sh], [0.35, STONE.lt], [0.7, STONE.base], [1, STONE.deep]]));
    for (let i = 1; i < 8; i++) {
      const px = lerp(x - 70, x + 70, i / 8);
      P.stroke([[px, y - 24], [px + (px - x) * 0.04, y - 3]], rgba(STONE.deep, 0.45), 1.2, { clip: bowl });
    }
    P.band(bowl, [[x - 80, y - 8], [x + 80, y - 8]], 4, rgba(STONE.deep, 0.35));
    P.add(rim, lin(0, y - 36, 0, y - 24, [[0, STONE.hi], [1, STONE.lt]]));
    // the water in the basin, a lighter rim of light
    P.detail(ell(x, y - 33, 80, 3.4), lin(0, y - 36, 0, y - 30, [[0, '#cfe4ff'], [1, '#8aa8e6']]));
    // the stem
    const stem = poly(cr([[x - 10, y - 36], [x - 7, y - 60], [x - 12, y - 84], [x - 6, y - 96], [x + 6, y - 96], [x + 12, y - 84], [x + 7, y - 60], [x + 10, y - 36]], true, 3));
    P.add(stem, lin(x - 12, 0, x + 12, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]));
    for (const dx of [-4, 0, 4]) P.stroke([[x + dx, y - 40], [x + dx * 0.7, y - 58]], rgba(STONE.sh, 0.6), 1, { clip: stem });
    // the scalloped shell bowl
    const shell = [];
    for (let i = 0; i <= 12; i++) {
      const a = Math.PI + (i / 12) * Math.PI;
      shell.push([x + Math.cos(a) * 50, y - 96 + Math.sin(a) * -10 + (i % 2 ? 2 : 0)]);
    }
    const sb = poly(cr([[x - 50, y - 98], ...shell.slice(1, -1).map(([sx, sy]) => [sx, sy + 8]), [x + 50, y - 98], [x + 22, y - 86], [x - 22, y - 86]], true, 3));
    P.add(sb, lin(0, y - 104, 0, y - 86, [[0, STONE.lt], [1, STONE.sh]]));
    for (let i = 1; i < 8; i++) P.stroke([[x + (i - 4) * 5, y - 87], [x + (i - 4) * 12, y - 100]], rgba(STONE.sh, 0.7), 1, { clip: sb });
    P.add(ell(x, y - 100, 50, 5), lin(0, y - 105, 0, y - 95, [[0, STONE.hi], [1, STONE.lt]]));
    P.detail(ell(x, y - 100, 44, 3), '#a8c2f4');
    // the small bowl
    P.add(poly(cr([[x - 5, y - 100], [x - 4, y - 118], [x + 4, y - 118], [x + 5, y - 100]], true, 2)), STONE.lt);
    P.add(ell(x, y - 122, 24, 6), lin(0, y - 128, 0, y - 116, [[0, STONE.hi], [1, STONE.sh]]));
    P.detail(ell(x, y - 123, 20, 2.6), '#b8d0f8');
    // the little stone lady: a bell skirt in soft folds, a bodice, puffed sleeves, a bun, one arm up
    // holding a marigold (the only thing on her in colour, kept gold by the party)
    const ly = y - 124;
    const skirt = poly(cr([[x - 16, ly], [x - 12, ly - 14], [x - 6, ly - 26], [x + 6, ly - 26], [x + 12, ly - 14], [x + 16, ly]], true, 4));
    P.add(skirt, lin(x - 16, 0, x + 16, 0, [[0, STONE.hi], [0.5, STONE.lt], [1, STONE.sh]]));
    for (const dx of [-8, -2, 4, 10]) P.stroke(cr([[x + dx * 0.5, ly - 24], [x + dx * 0.8, ly - 12], [x + dx, ly]], false, 3), rgba(STONE.sh, 0.7), 1, { clip: skirt });
    const body = poly(cr([[x - 6, ly - 26], [x - 5, ly - 38], [x + 5, ly - 38], [x + 6, ly - 26]], true, 3));
    P.add(body, STONE.lt);
    P.add(ell(x - 7, ly - 36, 4, 3.4), STONE.lt);
    P.add(ell(x + 7, ly - 36, 4, 3.4), STONE.base);
    P.add(poly(ribbon([[x + 8, ly - 36], [x + 12, ly - 44], [x + 13, ly - 53]], () => 3, {})), STONE.base);
    P.add(poly(ribbon([[x - 8, ly - 35], [x - 10, ly - 30], [x - 6, ly - 26]], () => 3, {})), STONE.lt);
    P.add(ell(x, ly - 45, 6.5, 7), lin(x - 7, 0, x + 7, 0, [[0, STONE.hi], [1, STONE.base]]));
    P.add(ell(x - 1, ly - 52, 4, 3.2), STONE.lt);
    P.stroke(cr([[x - 4, ly - 45], [x - 2, ly - 43.5], [x, ly - 45]], false, 3), rgba(STONE.deep, 0.6), 0.8);
    // the marigold
    const mx = x + 13;
    const my = ly - 58;
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * TAU;
      P.add(ell(mx + Math.cos(a) * 3.6, my + Math.sin(a) * 3.6, 2.8, 2.2, a), k % 2 ? '#ffb040' : '#ffc860', true, { lw: 0.8, lc: '#b86a1e' });
    }
    P.add(ell(mx, my, 2.6, 2.6), rad(mx - 0.6, my - 0.6, 3, [[0, '#ffe6a0'], [1, '#e8862a']]), true, { lw: 0.8, lc: '#b86a1e' });
    // moss in the basin's shade, a rose or two in the water
    P.band(bowl, [[x - 70, y - 2], [x + 70, y - 2]], 5, rgba(IVY[2], 0.35));
    for (const [dx, c] of [[-50, 1], [38, 0]]) {
      P.add(ell(x + dx, y - 33, 7, 2), IVY[2], true, { lw: 0.8, lc: IVY[4] });
      rose(P, x + dx + 2, y - 35, 2.6, c);
    }
  }, { out: OUT, lw: 2 });
}

// ---------- The pumpkin coach ----------
// A great ribbed pumpkin on a curled gold chassis, a curtained window lit from inside, a little door
// with a heart, gold curls on top round the stalk, big spoked wheels, a lantern on its hook.
export function coachPiece() {
  const { x, y } = COACH;
  return piece('mg:coach', [x - 86, y - 150, x + 86, y + 4], (P) => {
    // the far wheels, a shade darker
    for (const wx of [-50, 52]) wheel(P, x + wx + 6, y - 26, 22, true);
    // the chassis: curled gold springs
    for (const s of [-1, 1]) {
      P.stroke(cr([[x + s * 52, y - 30], [x + s * 44, y - 44], [x + s * 30, y - 40], [x + s * 32, y - 30], [x + s * 40, y - 34]], false, 5), GOLD[3], 4);
      P.stroke(cr([[x + s * 52, y - 30], [x + s * 44, y - 44], [x + s * 30, y - 40], [x + s * 32, y - 30], [x + s * 40, y - 34]], false, 5), GOLD[1], 1.6);
    }
    // the pumpkin: ribs as overlapping lobes, lit up left by the moon, warm under from the lantern
    const cy = y - 84;
    const lobes = [[-46, 30, 48], [46, 30, 48], [-26, 34, 54], [26, 34, 54], [0, 34, 56]];
    for (const [dx, rx, ry] of lobes) {
      const p = ell(x + dx, cy, rx, ry);
      P.add(p, rad(x + dx - rx * 0.35, cy - ry * 0.45, Math.max(rx, ry) * 1.3, [[0, PUMP[1]], [0.45, PUMP[2]], [0.85, PUMP[3]], [1, PUMP[4]]]), true, { lw: 2 });
      P.band(p, cr([[x + dx - rx * 0.55, cy + ry * 0.2], [x + dx - rx * 0.62, cy - ry * 0.3], [x + dx - rx * 0.3, cy - ry * 0.75]], false, 4), rx * 0.18, rgba(PUMP[0], 0.55));
    }
    // the window: a round frame, a lit glass, lace curtains tied back
    const win = ell(x, cy - 6, 20, 24);
    P.add(ell(x, cy - 6, 24, 28), lin(0, cy - 34, 0, cy + 22, [[0, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.6 });
    P.add(win, rad(x, cy - 2, 26, [[0, '#fff3cc'], [0.6, '#ffd38a'], [1, '#e8a060']]));
    for (const s of [-1, 1]) {
      const cur = poly(cr([[x + s * 20, cy - 28], [x + s * 6, cy - 26], [x + s * 10, cy - 8], [x + s * 18, cy + 8], [x + s * 21, cy - 4]], true, 4));
      P.add(cur, rgba('#fff6fa', 0.92), true, { lw: 1, lc: '#c8a0b8', clip: win, lineClip: win });
      P.stroke([[x + s * 12, cy - 8], [x + s * 18, cy - 10]], ROSE[2], 1.6, { clip: win });
    }
    P.stroke([[x, cy - 30], [x, cy + 18]], GOLD[3], 1.4, { clip: win });
    // gold curls and the stalk on top
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const bx = x + s * (12 + k * 18);
      const by = cy - 50 + k * 6;
      P.stroke(cr([[bx, by + 4], [bx + s * 2, by - 6], [bx + s * 8, by - 8], [bx + s * 9, by - 2], [bx + s * 5, by]], false, 5), GOLD[2], 2.6);
      P.stroke(cr([[bx, by + 4], [bx + s * 2, by - 6], [bx + s * 8, by - 8]], false, 5), GOLD[0], 1);
    }
    const stalk = poly(cr([[x - 5, cy - 52], [x - 4, cy - 62], [x + 2, cy - 72], [x + 9, cy - 74], [x + 6, cy - 68], [x + 4, cy - 60], [x + 5, cy - 52]], true, 4));
    P.add(stalk, lin(x - 5, 0, x + 9, 0, [[0, '#9ad08a'], [1, '#4e8a5e']]));
    leaf(P, x - 12, cy - 60, 6, -1.0, IVY[1]);
    // a vine curl hanging off the stalk
    P.stroke(cr([[x + 6, cy - 60], [x + 18, cy - 62], [x + 22, cy - 54], [x + 17, cy - 50], [x + 15, cy - 55]], false, 5), IVY[3], 1.3);
    // the door with a heart, a little step
    const door = poly(cr([[x + 36, cy - 14], [x + 52, cy - 10], [x + 54, cy + 30], [x + 34, cy + 32]], true, 3));
    P.add(door, lin(0, cy - 14, 0, cy + 32, [[0, PUMP[3]], [1, PUMP[4]]]), true, { lw: 1.4 });
    heart(P, x + 44, cy + 6, 5, { jewel: false });
    P.add(rect(x + 30, y - 32, 26, 5), GOLD[2]);
    // the lantern on its hook
    P.stroke(cr([[x + 66, cy - 6], [x + 76, cy - 12], [x + 78, cy - 4]], false, 4), IRON[2], 2);
    const lan = poly([[x + 72, cy - 2], [x + 84, cy - 2], [x + 82, cy + 14], [x + 74, cy + 14]]);
    P.add(lan, rad(x + 78, cy + 6, 10, [[0, '#fff6d0'], [1, '#ffc060']]), true, { lw: 1.4, lc: IRON[3] });
    P.add(poly([[x + 70, cy - 2], [x + 78, cy - 9], [x + 86, cy - 2]]), IRON[2], true, { lw: 1.2 });
    // the near wheels
    for (const wx of [-50, 52]) wheel(P, x + wx, y - 24, 23, false);
  }, { out: OUT, lw: 2 });
}
function wheel(P, x, y, r, far) {
  const c = far ? [IRON[2], IRON[3]] : [IRON[1], IRON[2]];
  const rim = ell(x, y, r, r);
  const hole = ell(x, y, r - 4, r - 4);
  const ring = new Path2D();
  ring.addPath(rim);
  ring.addPath(hole);
  P.add(ring, c[0], true, { rule: 'evenodd', lw: 1.6 });
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * TAU;
    P.stroke([[x + Math.cos(a) * 4, y + Math.sin(a) * 4], [x + Math.cos(a) * (r - 4), y + Math.sin(a) * (r - 4)]], c[1], 2);
  }
  P.add(ell(x, y, 5.5, 5.5), far ? GOLD[3] : GOLD[2], true, { lw: 1.2 });
  if (!far) {
    P.band(ring, cr([[x - r * 0.7, y - r * 0.5], [x - r * 0.2, y - r * 0.95], [x + r * 0.4, y - r * 0.85]], false, 4), 1.6, rgba(IRON[0], 0.9));
    // ivy twined round the wheel, a hundred years waiting
    for (let k = 0; k < 4; k++) leaf(P, x + Math.cos(2 + k * 0.5) * (r - 2), y + Math.sin(2 + k * 0.5) * (r - 2), 3.2, k, IVY[2]);
  }
}

// ---------- The gates ----------
// Two stone piers (rusticated, a cornice, a lantern cage, a stone pineapple-urn on top), an iron arch
// over the way with scrolls and the gold heart crest; the leaves are pieces of their own.
export function gatePiece() {
  const { x, y, half, pierH, archY } = GATE;
  return piece('mg:gate', [x - half - 40, archY - 40, x + half + 40, y + 4], (P) => {
    // the arch: two bars with scrolls between, a little crown of spikes
    const arch = (r, dy) => {
      const pts = [];
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        pts.push([x - half + 18 + u * (half - 18) * 2, archY + 70 + dy - Math.sin(u * Math.PI) * r]);
      }
      return pts;
    };
    const outer = arch(62, 0);
    const inner = arch(48, 16);
    P.stroke(outer, IRON[3], 6);
    P.stroke(outer, IRON[1], 2);
    P.stroke(inner, IRON[3], 4);
    P.stroke(inner, IRON[1], 1.4);
    for (let i = 1; i < 12; i++) {
      const [ox, oy] = outer[i * 2];
      const [ix, iy] = inner[i * 2];
      const mx = (ox + ix) / 2;
      const my = (oy + iy) / 2;
      const s = i % 2 ? 1 : -1;
      P.stroke(cr([[ox, oy], [mx + s * 5, my - 2], [mx, my + 3], [mx - s * 3, my], [ix, iy]], false, 4), IRON[2], 1.8);
    }
    for (let i = 2; i < 23; i += 3) {
      const [ox, oy] = outer[i];
      P.stroke([[ox, oy], [ox, oy - 9]], IRON[3], 2);
      P.add(poly([[ox - 2.4, oy - 8], [ox, oy - 14], [ox + 2.4, oy - 8]]), GOLD[2], true, { lw: 0.9, lc: GOLD[4] });
    }
    // the crest at the crown, in a gold wreath
    const hy = archY + 6;
    P.stroke(cr([[x - 34, hy + 20], [x - 30, hy + 4], [x - 18, hy - 8]], false, 5), GOLD[3], 3);
    P.stroke(cr([[x + 34, hy + 20], [x + 30, hy + 4], [x + 18, hy - 8]], false, 5), GOLD[3], 3);
    for (const s of [-1, 1]) for (let k = 0; k < 4; k++) leaf(P, x + s * (32 - k * 4), hy + 16 - k * 7, 4, s * (0.4 + k * 0.3), '#e8c46a');
    heart(P, x, hy + 2, 22);
    // the piers
    for (const s of [-1, 1]) pier(P, x + s * half, y, pierH, s);
    // a low wall-stub tying each pier to the terrace's balustrade
  }, { out: OUT, lw: 2.2 });
}
function pier(P, px, y, h, s) {
  const w = 44;
  const top = y - h;
  const shaft = rect(px - w / 2, top + 30, w, h - 30);
  blocks(P, shaft, px - w / 2, px + w / 2, top + 30, y, 61 + s * 7, { ch: 22, bw: 44 });
  P.add(shaft, 'rgba(0,0,0,0)', true, { lw: 2 });
  // rustication grooves, a plinth, a cornice
  P.add(rect(px - w / 2 - 6, y - 26, w + 12, 26), lin(0, y - 26, 0, y, [[0, STONE.lt], [1, STONE.sh]]));
  P.add(rect(px - w / 2 - 8, top + 22, w + 16, 10), lin(0, top + 22, 0, top + 32, [[0, STONE.hi], [1, STONE.base]]));
  P.add(rect(px - w / 2 - 4, top + 14, w + 8, 9), STONE.lt);
  // a panel with the heart in it
  const pan = rect(px - 13, top + 70, 26, 46);
  P.add(pan, lin(0, top + 70, 0, top + 116, [[0, STONE.base], [1, STONE.sh]]), true, { lw: 1.4 });
  heart(P, px, top + 93, 7, { jewel: false });
  // the lantern cage on top: an iron box with a little roof, its light drawn live
  const lt = top - 12;
  P.add(rect(px - 11, lt, 22, 26), rgba('#fff2c8', 0.9), true, { lw: 1.6, lc: IRON[3] });
  for (const dx of [-11, 0, 11]) P.stroke([[px + dx, lt], [px + dx, lt + 26]], IRON[2], dx ? 2.4 : 1.2);
  P.add(poly(cr([[px - 15, lt + 1], [px, lt - 12], [px + 15, lt + 1]], true, 2)), IRON[2], true, { lw: 1.4, lc: IRON[3] });
  P.add(ell(px, lt - 14, 2.6, 2.6), GOLD[2], true, { lw: 0.9 });
  // ivy on the inner face, roses at the foot
  ivy(P, px - s * 16, top + 34, 120, 71 + s, { clip: shaft });
  climbingRose(P, px + s * 24, y - 70, y, 81 + s * 3);
}
// One gate leaf, closed, hinged on its outer edge (x = 0) and reaching `w` to the middle; drawn turned
// live (index.js) as it swings. Box: x 0..w, y from the ground (0) up to -h.
export const LEAF = { w: 82, h: 118 };
export function leafPiece() {
  const { w, h } = LEAF;
  return piece('mg:leaf', [-4, -h - 26, w + 4, 2], (P) => {
    const iron = (pts, lw = 2.2) => {
      P.stroke(pts, IRON[3], lw + 1.4);
      P.stroke(pts, IRON[1], lw * 0.45);
    };
    // frame
    iron([[2, 0], [2, -h]], 3.4);
    iron([[w - 2, 0], [w - 2, -h - 16]], 3.4);
    iron([[2, -8], [w - 2, -8]], 2.6);
    iron([[2, -h * 0.34], [w - 2, -h * 0.34]], 2.4);
    iron([[2, -h], ...Array.from({ length: 9 }, (_, i) => [2 + ((w - 4) * (i + 1)) / 9, -h - Math.sin(((i + 1) / 9) * Math.PI * 0.5) * 16])], 2.6);
    // bars with gold spear tips
    for (let i = 1; i < 8; i++) {
      const bx = 2 + ((w - 4) * i) / 8;
      const tip = -h - Math.sin((i / 8) * Math.PI * 0.5) * 16 - 8;
      iron([[bx, -8], [bx, tip + 6]], 1.8);
      P.add(poly(cr([[bx - 3, tip + 8], [bx, tip], [bx + 3, tip + 8], [bx, tip + 6]], true, 2)), GOLD[2], true, { lw: 0.9, lc: GOLD[4] });
    }
    // scrolls between the low rails: hearts made of two curls
    for (let i = 0; i < 3; i++) {
      const cx = 16 + i * 30;
      const cy = -h * 0.17;
      for (const s of [-1, 1]) iron(cr([[cx, cy + 14], [cx + s * 10, cy + 2], [cx + s * 9, cy - 8], [cx + s * 3, cy - 9], [cx, cy - 3]], false, 5), 1.4);
      P.add(ell(cx, cy - 3, 2.4, 2.4), GOLD[2], true, { lw: 0.8, lc: GOLD[4] });
    }
    // a big curl in the upper panel and a gold rosette
    iron(cr([[w * 0.2, -h * 0.4], [w * 0.15, -h * 0.62], [w * 0.4, -h * 0.75], [w * 0.62, -h * 0.62], [w * 0.5, -h * 0.5], [w * 0.38, -h * 0.58]], false, 5), 1.6);
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * TAU;
      P.add(ell(w * 0.78 + Math.cos(a) * 4, -h * 0.6 + Math.sin(a) * 4, 2.6, 1.6, a), GOLD[1], true, { lw: 0.7, lc: GOLD[4] });
    }
    P.add(ell(w * 0.78, -h * 0.6, 2.4, 2.4), ROSE[2], true, { lw: 0.8, lc: ROSE[4] });
  }, { out: OUT, lw: 1.4 });
}

// ---------- Mr. Pumpkins' lodge ----------
// A little stone gatekeeper's cottage under a great pumpkin for a roof, a round window lit warm, a
// green door with a brass knocker, a window box of marigolds, a lantern, two small pumpkins on the
// step and a letterbox for the invitations.
export function lodgePiece() {
  const { x, y } = LODGE;
  return piece('mg:lodge', [x - 76, y - 186, x + 76, y + 4], (P) => {
    const wall = poly(cr([[x - 50, y], [x - 50, y - 84], [x + 50, y - 84], [x + 50, y]], true, 1));
    blocks(P, wall, x - 52, x + 52, y - 86, y, 91, { ch: 14, bw: 28, tone: -0.05 });
    P.add(wall, 'rgba(0,0,0,0)', true, { lw: 2 });
    P.detail(wall, lin(0, y - 84, 0, y - 60, [[0, 'rgba(40,24,60,0.45)'], [1, 'rgba(40,24,60,0)']]));
    // the pumpkin roof: lobes like the coach's, a curly stalk chimney with a wisp
    const ry = y - 104;
    for (const [dx, rx, rr] of [[-36, 24, 34], [36, 24, 34], [-18, 27, 39], [18, 27, 39], [0, 28, 41]]) {
      const p = ell(x + dx, ry, rx, rr * 0.82);
      P.add(p, rad(x + dx - rx * 0.4, ry - rr * 0.5, rr * 1.3, [[0, PUMP[1]], [0.5, PUMP[2]], [0.9, PUMP[3]], [1, PUMP[4]]]), true, { lw: 2 });
      P.band(p, cr([[x + dx - rx * 0.6, ry + 4], [x + dx - rx * 0.6, ry - rr * 0.35], [x + dx - rx * 0.25, ry - rr * 0.7]], false, 4), rx * 0.16, rgba(PUMP[0], 0.5));
    }
    const stalk = poly(cr([[x - 6, ry - 28], [x - 5, ry - 44], [x + 2, ry - 54], [x + 11, ry - 56], [x + 8, ry - 48], [x + 5, ry - 40], [x + 6, ry - 28]], true, 4));
    P.add(stalk, lin(x - 6, 0, x + 11, 0, [[0, '#9ad08a'], [1, '#4e8a5e']]));
    leaf(P, x + 14, ry - 36, 7, 0.9, IVY[1]);
    leaf(P, x - 14, ry - 32, 6, -0.9, IVY[2]);
    // the round window
    const wx = x - 24;
    const wy = y - 48;
    P.add(ell(wx, wy, 15, 15), lin(0, wy - 15, 0, wy + 15, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
    const glass = ell(wx, wy, 11, 11);
    P.add(glass, rad(wx, wy, 13, [[0, '#fff4cc'], [0.6, '#ffd388'], [1, '#e8a060']]));
    P.stroke([[wx - 11, wy], [wx + 11, wy]], WOOD[2], 1.6, { clip: glass });
    P.stroke([[wx, wy - 11], [wx, wy + 11]], WOOD[2], 1.6, { clip: glass });
    // the window box of marigolds
    P.add(rect(wx - 18, wy + 13, 36, 9), lin(0, wy + 13, 0, wy + 22, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.4 });
    for (let k = 0; k < 6; k++) {
      const fx = wx - 15 + k * 6;
      const fy = wy + 10 - (k % 2) * 3;
      for (let j = 0; j < 6; j++) {
        const a = (j / 6) * TAU;
        P.add(ell(fx + Math.cos(a) * 2, fy + Math.sin(a) * 2, 1.8, 1.4, a), j % 2 ? '#ffb040' : '#ffcc66', true, { lw: 0.6, lc: '#b86a1e' });
      }
    }
    // the door, rounded, green with a brass knocker
    const door = poly([[x + 6, y], [x + 6, y - 46], ...Array.from({ length: 9 }, (_, i) => {
      const a = Math.PI + (i / 8) * Math.PI;
      return [x + 21 + Math.cos(a) * 15, y - 46 + Math.sin(a) * 14];
    }), [x + 36, y - 46], [x + 36, y]]);
    P.add(door, lin(x + 6, 0, x + 36, 0, [[0, '#7ab48a'], [1, '#4a7a62']]), true, { lw: 1.8 });
    for (const dx of [14, 21, 28]) P.stroke([[x + dx, y - 54], [x + dx, y - 2]], rgba('#2e5a48', 0.6), 1, { clip: door });
    P.add(ell(x + 21, y - 36, 3.4, 3.4), 'rgba(0,0,0,0)', true, { lw: 1.4, lc: GOLD[3] });
    P.add(ell(x + 31, y - 22, 1.8, 1.8), GOLD[1], true, { lw: 0.8 });
    P.add(rect(x + 2, y - 4, 38, 5), STONE.lt, true, { lw: 1.2 });
    // the letterbox on its post, an invitation peeking out
    P.add(rect(x + 47, y - 40, 3, 40), WOOD[2], true, { lw: 1 });
    P.add(poly(cr([[x + 40, y - 40], [x + 40, y - 52], [x + 48, y - 57], [x + 58, y - 52], [x + 58, y - 40]], true, 2)), lin(0, y - 57, 0, y - 40, [[0, ROSE[2]], [1, ROSE[3]]]), true, { lw: 1.4 });
    P.add(poly([[x + 44, y - 50], [x + 54, y - 51], [x + 53, y - 45], [x + 45, y - 44]]), '#fff8f0', true, { lw: 0.8 });
    P.add(ell(x + 49, y - 47.5, 1.4, 1.4), ROSE[3]);
    // two little pumpkins by the step
    for (const [dx, r] of [[-6, 8], [-40, 10]]) {
      for (const [ox, rx] of [[-r * 0.45, r * 0.6], [r * 0.45, r * 0.6], [0, r * 0.7]]) P.add(ell(x + dx + ox, y - r * 0.8, rx, r * 0.8), rad(x + dx + ox - 2, y - r, r * 1.2, [[0, PUMP[1]], [1, PUMP[3]]]), true, { lw: 1.2 });
      P.add(poly(ribbon([[x + dx, y - r * 1.5], [x + dx + 2, y - r * 1.9]], () => 2.4, {})), '#6aa070', true, { lw: 1 });
    }
  }, { out: OUT, lw: 2 });
}

// ---------- A lamp post ----------
// A slim iron post with a fluted base, a scrolled arm, a glass lantern with a little roof. Origin on
// its foot; the light is drawn live.
export function lampPiece() {
  return piece('mg:lamp', [-20, -LAMP_H - 30, 20, 2], (P) => {
    const base = poly(cr([[-8, 0], [-6, -10], [-3, -18], [3, -18], [6, -10], [8, 0]], true, 3));
    P.add(base, lin(-8, 0, 8, 0, [[0, IRON[1]], [1, IRON[3]]]));
    P.add(rect(-2.2, -LAMP_H + 10, 4.4, LAMP_H - 26), lin(-2, 0, 2, 0, [[0, IRON[1]], [1, IRON[2]]]));
    P.band(rect(-2.2, -LAMP_H + 10, 4.4, LAMP_H - 26), [[-1, -LAMP_H + 12], [-1, -18]], 1, rgba(IRON[0], 0.9));
    for (const s of [-1, 1]) P.stroke(cr([[0, -LAMP_H + 26], [s * 8, -LAMP_H + 22], [s * 9, -LAMP_H + 14], [s * 5, -LAMP_H + 14]], false, 4), IRON[2], 1.8);
    // the lantern
    const lt = -LAMP_H;
    const glass = poly([[-8, lt - 4], [8, lt - 4], [6, lt + 12], [-6, lt + 12]]);
    P.add(glass, rad(0, lt + 4, 12, [[0, '#fffbe6'], [0.6, '#ffe2a0'], [1, '#ffc070']]), true, { lw: 1.6, lc: IRON[3] });
    P.stroke([[0, lt - 4], [0, lt + 12]], IRON[2], 1);
    P.add(rect(-7, lt + 11, 14, 3), IRON[2], true, { lw: 1 });
    P.add(poly(cr([[-11, lt - 3], [0, lt - 14], [11, lt - 3]], true, 2)), IRON[2], true, { lw: 1.4, lc: IRON[3] });
    P.add(ell(0, lt - 16, 2.2, 2.2), GOLD[2], true, { lw: 0.8 });
    // a ribbon bow, the party's
    P.add(poly(cr([[0, lt + 24], [-6, lt + 20], [-7, lt + 26]], true, 2)), ROSE[2], true, { lw: 0.8 });
    P.add(poly(cr([[0, lt + 24], [6, lt + 20], [7, lt + 26]], true, 2)), ROSE[2], true, { lw: 0.8 });
    P.add(ell(0, lt + 24, 1.6, 1.6), ROSE[3]);
  }, { out: OUT, lw: 1.8 });
}

// ---------- The woods' edge ----------
// Two big old trees of Mossy Woods leaning in at the left, and a weeping willow over the stream: leaf
// masses lit by the moon on their upper right, the willow's crown pouring down in long fronds of little
// leaves, darker ones behind, paler in front, their tips just over the water.
const TREE = ['#6aa89a', '#4a8680', '#336a6a', '#244e56', '#183844'];
const WIL = { back: ['#4e7e74', '#3a665e', '#2a5048'], front: ['#7ab4a0', '#5a9482', '#427868'], hi: '#b4e0c8', line: '#244a44' };
function clump(P, cx, cy, r0, c0, r) {
  // the outline: a ring of small round puffs (leaf clusters), bigger on top, flatter underneath
  const p = new Path2D();
  const n = 9;
  for (let k = 0; k < n; k++) {
    const a = (k / n) * TAU - Math.PI / 2;
    const under = Math.max(0, Math.sin(a));
    const pr = r0 * (0.4 - under * 0.12 + (r() - 0.5) * 0.06);
    p.addPath(ell(cx + Math.cos(a) * r0 * 0.66, cy + Math.sin(a) * r0 * 0.56, pr, pr * 0.92));
  }
  p.addPath(ell(cx, cy, r0 * 0.72, r0 * 0.62));
  P.add(p, rad(cx + r0 * 0.35, cy - r0 * 0.45, r0 * 1.5, [[0, c0[0]], [0.35, c0[1]], [0.75, c0[2]], [1, c0[3]]]), true, { lw: 1.8, lc: '#1e3440' });
  // leaf texture: little lit scallops on the moonward side, a shade in the hollow
  for (let k = 0; k < 6; k++) {
    const a = -1.4 + k * 0.42;
    P.detail(ell(cx + Math.cos(a) * r0 * 0.62, cy + Math.sin(a) * r0 * 0.6, r0 * 0.2, r0 * 0.12, a + 1.4), rgba(c0[0], 0.5), { clip: p });
  }
  P.detail(ell(cx - r0 * 0.3, cy + r0 * 0.4, r0 * 0.6, r0 * 0.3), rgba(c0[4] ?? c0[3], 0.5), { clip: p, blur: 3 });
}
export function woodsPiece() {
  return piece('mg:woods', [-80, 500, 420, LANE + 12], (P) => {
    const r = rng(5);
    const tree = (x, y, h, r0, c0) => {
      const trunk = poly(cr([[x - 16, y], [x - 11, y - h * 0.4], [x - 8, y - h * 0.7], [x + 7, y - h * 0.7], [x + 10, y - h * 0.4], [x + 18, y]], true, 4));
      P.add(trunk, lin(x - 16, 0, x + 18, 0, [[0, WOOD[3]], [0.6, WOOD[2]], [1, WOOD[1]]]));
      P.band(trunk, [[x + 5, y - h * 0.65], [x + 11, y - 4]], 2.5, rgba(WOOD[0], 0.6));
      // a branch reaching out under the crown
      P.add(poly(ribbon([[x + 4, y - h * 0.55], [x + r0 * 0.4, y - h * 0.66], [x + r0 * 0.7, y - h * 0.7]], (u) => 9 * (1 - u) + 2, {})), WOOD[2]);
      const clumps = [];
      for (let i = 0; i < 8; i++) {
        const a = Math.PI + (i / 7) * Math.PI;
        clumps.push([x + Math.cos(a) * r0 * 0.78 + (r() - 0.5) * 12, y - h * 0.74 + Math.sin(a) * r0 * 0.5 + (r() - 0.5) * 8, r0 * (0.4 + r() * 0.12)]);
      }
      clumps.push([x - r0 * 0.4, y - h * 0.6, r0 * 0.46], [x + r0 * 0.45, y - h * 0.62, r0 * 0.44], [x, y - h * 0.8, r0 * 0.52], [x + r0 * 0.05, y - h * 0.62, r0 * 0.4]);
      for (const [cx, cy, cr0] of clumps) clump(P, cx, cy, cr0, c0, r);
    };
    tree(-24, LANE, 440, 150, TREE);
    tree(112, LANE, 300, 96, ['#7ab8a4', '#589686', '#407a70', '#2e5e5a', '#20464a']);
    // the willow: a leaning trunk, a crown of soft clumps, fronds pouring down from it
    const wx = 226;
    const trunk = poly(cr([[wx - 14, LANE], [wx - 6, LANE - 60], [wx + 14, LANE - 120], [wx + 46, LANE - 168], [wx + 58, LANE - 160], [wx + 30, LANE - 112], [wx + 14, LANE - 56], [wx + 16, LANE]], true, 4));
    P.add(trunk, lin(wx - 14, 0, wx + 50, 0, [[0, WOOD[3]], [1, WOOD[1]]]));
    P.band(trunk, [[wx + 8, LANE - 10], [wx + 24, LANE - 110], [wx + 50, LANE - 160]], 2.4, rgba(WOOD[0], 0.6));
    const cx = wx + 78;
    const cy = LANE - 168;
    const frond = (sx, sy, len, bend, cols, seed) => {
      const fr = rng(seed);
      const line = cr([[sx, sy], [sx + bend * 0.4, sy + len * 0.35], [sx + bend * 0.8, sy + len * 0.7], [sx + bend, sy + len]], false, 6);
      const stem = poly(ribbon(line, (u) => 3.2 * (1 - u) + 1, { n: 6 }));
      P.add(stem, cols[1], true, { lw: 1, lc: WIL.line });
      // little narrow leaves down both sides, overlapping, shorter toward the tip
      for (let i = 1; i < line.length; i++) {
        const [lx, ly] = line[i];
        const u = i / line.length;
        for (const s of [-1, 1]) {
          const sz = 6.4 - u * 2.6 + fr() * 0.8;
          const a = s * (0.42 + fr() * 0.2) + bend * 0.002;
          const p = ell(lx + s * 2.6, ly + 2, sz * 0.5, sz, a);
          P.add(p, fr() < 0.3 ? cols[0] : cols[1], true, { lw: 0.8, lc: WIL.line });
          if (s > 0 && fr() < 0.5) P.detail(ell(lx + s * 2.6, ly, sz * 0.12, sz * 0.6, a), rgba(WIL.hi, 0.55));
        }
      }
    };
    // the back fronds, darker, then the crown, then the front fronds over it
    for (let i = 0; i < 16; i++) {
      const u = i / 15;
      const sx = cx + (u - 0.5) * 220;
      frond(sx, cy + 14 + Math.abs(u - 0.5) * 50, 80 + Math.sin(u * Math.PI) * 70 + r() * 16, (u - 0.5) * 26, WIL.back, 100 + i);
    }
    for (const [dx, dy, rr] of [[-92, 24, 40], [-50, -4, 50], [0, -18, 56], [52, -6, 50], [96, 22, 40], [-20, 18, 48], [34, 20, 46]]) clump(P, cx + dx, cy + dy, rr, ['#94c8ae', '#68a08a', '#4a8270', '#34665a', '#244c44'], r);
    for (let i = 0; i < 14; i++) {
      const u = i / 13;
      const sx = cx + (u - 0.5) * 200 + (r() - 0.5) * 8;
      frond(sx, cy + 24 + Math.abs(u - 0.5) * 36, 60 + Math.sin(u * Math.PI) * 80 + r() * 20, (u - 0.5) * 32, WIL.front, 200 + i);
    }
  }, { out: OUT, lw: 1.8 });
}
// A tall cypress (behind the court and terrace): a flame of dark green, lit along its right side.
export function cypressPiece(h) {
  return piece(`mg:cypress${h}`, [-h * 0.2, -h - 4, h * 0.2, 4], (P) => {
    const pts = [[0, -h], [h * 0.07, -h * 0.82], [h * 0.13, -h * 0.55], [h * 0.14, -h * 0.25], [h * 0.09, 0], [-h * 0.09, 0], [-h * 0.14, -h * 0.25], [-h * 0.13, -h * 0.55], [-h * 0.07, -h * 0.82]];
    const p = poly(cr(pts, true, 4));
    P.add(p, lin(-h * 0.14, 0, h * 0.14, 0, [[0, '#2a4a52'], [0.6, '#3a6264'], [1, '#5a8a84']]), true, { lw: 1.8, lc: '#1e3640' });
    for (let k = 1; k < 9; k++) {
      const y = -h + (h * k) / 9;
      P.band(p, [[-h * 0.1, y + 6], [0, y], [h * 0.12, y + 8]], 2, rgba('#86b8a8', 0.45));
    }
  }, { out: OUT, lw: 1.8 });
}
// A clipped hedge with roses along the back of a floor, x0..x1 standing on y.
export function hedgePiece(key, x0, x1, y, h, seed) {
  return piece(key, [x0 - 8, y - h - 14, x1 + 8, y + 2], (P) => {
    const r = rng(seed);
    const pts = [[x0, y]];
    for (let x = x0; x <= x1; x += 12) pts.push([x, y - h + Math.sin(x * 0.2 + seed) * 2.6 - (r() * 2)]);
    pts.push([x1, y]);
    const p = poly(cr(pts, false, 3));
    P.add(p, lin(0, y - h, 0, y, [[0, IVY[1]], [0.35, IVY[2]], [1, IVY[4]]]), true, { lw: 1.8, lc: '#2e5a4a' });
    for (let x = x0 + 6; x < x1; x += 9) P.detail(ell(x, y - h + 4 + r() * 6, 4, 2.4, r() - 0.5), rgba(IVY[0], 0.5), { clip: p });
    for (let x = x0 + 10; x < x1 - 6; x += 16 + r() * 12) rose(P, x, y - h * (0.35 + r() * 0.5), 3.2 + r() * 1.4, Math.floor(r() * 3), p);
  }, { out: OUT, lw: 1.8 });
}
// The terrace's balustrade along its back, between the stair's top post and the gates and beyond.
export function terraceRailPiece(key, x0, x1) {
  return piece(key, [x0 - 30, TERR - 110, x1 + 30, TERR + 2], (P) => {
    balustrade(P, x0, TERR, x1, TERR, { h: 40, step: 15 });
  }, { out: OUT, lw: 2 });
}
export { newel, urn };
