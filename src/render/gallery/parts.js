// The Portrait Gallery's pieces (2026-11-28, the manor's rework; render/gallery/index.js places them),
// painted once each with the bosses' fine painting kit. Its own look: wine-red damask, dark polished
// wood, gilt. The family of the house, painted chibi-sweet, each their own face and hair: Lord Ambrose
// (a top hat, a curled moustache), little Marigold (golden ringlets, a big pink bow: the hostess as a
// girl), Dame Primrose (a white bun under a lace cap, round spectacles), Master Pip (a sailor cap and
// collar, a freckled grin). Their keepsakes: the moon, the rose, the key, the teacup. The frames, the
// balconies, the gliding landscape paintings, the velvet bell-pull cords, busts, sconces, the
// chandelier.
import { TAU, lerp, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, star4 } from '../bossart/kit.js';

export const OUT = '#3a1e30';
export const GILT = ['#fff6d2', '#f6da8e', '#dcae52', '#a8782e', '#6e4a1c'];
export const WINE = ['#a83a66', '#8a2a52', '#6e1e42', '#521634', '#3a0e26'];
export const WOOD = ['#9a6a4e', '#7a4e38', '#5a3628', '#3e2218', '#28140e'];
export const MARBLE = ['#fbf8ff', '#ece4f4', '#d2c6e2', '#aa9cc4'];

const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
function rng(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

// ---------- The keepsakes ----------
// (the family themselves: render/gallery/family.js)
// The keepsakes, held up at (x, y): 'moon' a crescent moon charm, 'rose' a red rose, 'key' a gold key
// with a heart bow, 'cup' a lilac teacup.
export function keepsake(P, kind, x, y, s = 1) {
  const S = (v) => v * s;
  if (kind === 'moon') {
    const p = new Path2D();
    p.addPath(ell(x, y, S(10), S(10)));
    P.add(p, rad(x - S(3), y - S(3), S(12), [[0, '#fffbe0'], [0.6, '#ffe48a'], [1, '#e8b848']]), true, { lw: 1.3, lc: GILT[4] });
    P.add(ell(x + S(5), y - S(3), S(8.6), S(8.6)), '#5a3a6a', false, { clip: p });
    star4(P, x + S(10), y - S(10), S(3), '#fff6c8');
  } else if (kind === 'rose') {
    P.stroke([[x, y + S(4)], [x - S(2), y + S(18)]], '#4e8a5e', S(2));
    P.add(ell(x - S(5), y + S(12), S(4), S(2.4), -0.6), '#6aa878', true, { lw: 0.9 });
    P.add(ell(x, y, S(8), S(7.4)), rad(x - S(2), y - S(2), S(9), [[0, '#ff9ab8'], [0.6, '#e8506a'], [1, '#a82a4a']]), true, { lw: 1.2, lc: '#7a1e3a' });
    P.stroke(cr([[x - S(4), y], [x - S(1), y - S(4)], [x + S(4), y - S(1)], [x + S(1), y + S(3)], [x - S(1), y]], false, 3), rgba('#7a1e3a', 0.7), S(0.9));
  } else if (kind === 'key') {
    const g = lin(x - S(8), 0, x + S(8), 0, [[0, GILT[0]], [0.5, GILT[1]], [1, GILT[3]]]);
    P.add(poly(cr([[x, y + S(2)], [x - S(8), y - S(5)], [x - S(6), y - S(11)], [x, y - S(8)], [x + S(6), y - S(11)], [x + S(8), y - S(5)]], true, 3)), g, true, { lw: 1.2, lc: GILT[4] });
    P.add(rect(x - S(1.6), y + S(1), S(3.2), S(18)), g, true, { lw: 1.1, lc: GILT[4] });
    P.add(rect(x + S(1), y + S(12), S(6), S(3)), g, true, { lw: 1, lc: GILT[4] });
    P.add(rect(x + S(1), y + S(17), S(4), S(2.6)), g, true, { lw: 1, lc: GILT[4] });
  } else {
    const cup = poly(cr([[x - S(10), y - S(5)], [x + S(10), y - S(5)], [x + S(8), y + S(4)], [x + S(3), y + S(8)], [x - S(3), y + S(8)], [x - S(8), y + S(4)]], true, 3));
    P.add(cup, lin(x - S(10), 0, x + S(10), 0, [[0, '#f6eeff'], [0.6, '#d8c6f4'], [1, '#a890d8']]), true, { lw: 1.2, lc: '#5a4a8a' });
    P.stroke(cr([[x + S(9), y - S(2)], [x + S(15), y - S(1)], [x + S(13), y + S(5)], [x + S(7), y + S(4)]], false, 4), '#a890d8', S(1.8));
    P.add(ell(x, y + S(9), S(13), S(2.4)), '#e8dcfa', true, { lw: 1, lc: '#5a4a8a' });
    P.add(ell(x - S(3), y + S(1), S(2.4), S(2)), '#ff9ab8', false);
    for (let k = 0; k < 2; k++) P.stroke(cr([[x - S(3) + k * S(5), y - S(8)], [x - S(1) + k * S(5), y - S(13)], [x - S(3) + k * S(5), y - S(17)]], false, 3), rgba('#ffffff', 0.7), S(1));
  }
}
export const KEEPSAKES = ['moon', 'rose', 'key', 'cup'];
export const keepsakePiece = (kind, s = 1) => piece(`gb:keep${kind}${s}`, [-22 * s, -22 * s, 22 * s, 26 * s], (P) => keepsake(P, kind, 0, 0, s), { out: OUT, lw: 1.4 });
// One of the family's own portraits, without its sitter (render/gallery/family.js, drawn over it clipped
// to the oval): a carved gilt oval with acanthus leaves round it, a row of beads, a wine velvet liner,
// a shell crest with a ribbon bow on top, an engraved name plate under; inside, each their own painted
// ground: Lord Ambrose before his library, little Marigold in the rose garden, Dame Primrose in her
// lace-curtained parlour, Master Pip by the sea. Centred on (0, 0).
export const PORTRAIT = { w: 40, h: 54 };
const NAMES = ['Lord Ambrose', 'Little Marigold', 'Dame Primrose', 'Master Pip'];
export function portraitPiece(who) {
  const { w, h } = PORTRAIT;
  return piece(`gb:frame${who}`, [-w - 20, -h - 36, w + 20, h + 30], (P) => {
    // acanthus leaves round the outside, each with a vein and a lit edge
    for (let k = 0; k < 18; k++) {
      const a = (k / 18) * TAU;
      const cx = Math.cos(a) * (w + 11);
      const cy = Math.sin(a) * (h + 11);
      const lf = poly(cr([[0, -7], [4, -3], [3.4, 3], [0, 6], [-3.4, 3], [-4, -3]].map(([px, py]) => [cx + px * Math.cos(a + Math.PI / 2) - py * Math.sin(a + Math.PI / 2), cy + px * Math.sin(a + Math.PI / 2) + py * Math.cos(a + Math.PI / 2)]), true, 3));
      P.add(lf, lin(cx - 6, cy - 6, cx + 6, cy + 6, [[0, GILT[0]], [0.5, GILT[2]], [1, GILT[3]]]), true, { lw: 1.2 });
      P.stroke([[cx, cy], [cx + Math.cos(a) * 5, cy + Math.sin(a) * 5]], rgba(GILT[4], 0.6), 0.7);
    }
    const outer = ell(0, 0, w + 10, h + 10);
    P.add(outer, lin(-w, -h, w, h, [[0, GILT[0]], [0.3, GILT[1]], [0.65, GILT[2]], [1, GILT[3]]]), true, { lw: 2 });
    P.detail(ell(0, 0, w + 8, h + 8), 'rgba(0,0,0,0)', { stroke: rgba(GILT[0], 0.8), slw: 1.2 });
    P.detail(ell(0, 0, w + 3.4, h + 3.4), 'rgba(0,0,0,0)', { stroke: rgba(GILT[4], 0.6), slw: 1 });
    for (let k = 0; k < 40; k++) {
      const a = (k / 40) * TAU;
      const bx = Math.cos(a) * (w + 6);
      const by = Math.sin(a) * (h + 6);
      P.add(ell(bx, by, 1.6, 1.6), rad(bx - 0.5, by - 0.5, 1.8, [[0, GILT[0]], [1, GILT[3]]]), false);
    }
    // rosettes at the four slants
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const x = sx * (w + 7) * 0.72;
      const y = sy * (h + 7) * 0.72;
      for (let k = 0; k < 6; k++) P.add(ell(x + Math.cos((k / 6) * TAU) * 2.4, y + Math.sin((k / 6) * TAU) * 2.4, 1.8, 1.8), GILT[1], true, { lw: 0.6 });
      P.add(ell(x, y, 1.6, 1.6), WINE[1], false);
    }
    // the velvet liner, then the painting's own ground
    P.add(ell(0, 0, w + 2, h + 2), lin(0, -h, 0, h, [[0, WINE[2]], [1, WINE[4]]]), true, { lw: 1.2 });
    const inner = ell(0, 0, w, h);
    const grounds = [
      [['#5a4a7a', '#2a2040'], () => {
        // the library: shelves of books, a lamp's warm glow
        for (let r = 0; r < 4; r++) {
          P.add(rect(-w, -h + 8 + r * 24, 2 * w, 3), '#3a2418', false, { clip: inner });
          for (let k = 0; k < 12; k++) P.add(rect(-w + 2 + k * 7, -h + 11 + r * 24 - (k % 3) * 2, 5, 20 + (k % 3) * 2 - 2), ['#8a3a4a', '#3a5a7a', '#6a5a2a', '#4a6a4a'][(k + r) % 4], false, { clip: inner, alpha: 0.55 });
        }
        P.glow(inner, 22, -20, 30, '#ffd8a0', 0.35);
      }],
      [['#c8e0f0', '#5a7aa0'], () => {
        // the rose garden under a soft sky
        P.add(rect(-w, 10, 2 * w, h), lin(0, 10, 0, h, [[0, '#5a9a6a'], [1, '#2e5a3e']]), false, { clip: inner });
        const r = rng(3);
        for (let k = 0; k < 14; k++) P.add(ell(-w + r() * 2 * w, 8 + r() * 30, 4, 3.4), r() < 0.5 ? '#ff9ab8' : '#ffd0e0', false, { clip: inner, alpha: 0.75 });
        P.glow(inner, -20, -30, 34, '#ffffff', 0.4);
      }],
      [['#a890c8', '#4a3a6a'], () => {
        // the parlour: a window with a lace curtain, a lamp
        P.add(rect(-w + 6, -h + 8, 34, 52), lin(0, -h, 0, 0, [[0, '#2a3a7a'], [1, '#6a7ac0']]), true, { lw: 1, clip: inner, lineClip: inner });
        P.add(ell(-w + 30, -h + 22, 5, 5), '#fff4e0', false, { clip: inner });
        for (let k = 0; k < 6; k++) P.add(ell(-w + 10 + k * 5, -h + 12 + (k % 2) * 3, 3, 2.4), rgba('#ffffff', 0.5), false, { clip: inner });
        P.add(rect(-w + 6, -h + 8, 34, 52), lin(-w, 0, -w + 40, 0, [[0, rgba('#ffffff', 0.35)], [1, rgba('#ffffff', 0.05)]]), false, { clip: inner });
        P.glow(inner, 24, -10, 30, '#ffe0b0', 0.3);
      }],
      [['#9ad0f0', '#3a6aa8'], () => {
        // the sea: a horizon, waves, a little sailboat
        P.add(rect(-w, 0, 2 * w, h), lin(0, 0, 0, h, [[0, '#4a8ad0'], [1, '#2a4a8a']]), false, { clip: inner });
        for (let k = 0; k < 4; k++) P.stroke(cr([[-w, 8 + k * 9], [-w / 2, 5 + k * 9], [0, 8 + k * 9], [w / 2, 5 + k * 9], [w, 8 + k * 9]], false, 3), rgba('#ffffff', 0.35), 1, { clip: inner });
        P.add(poly([[24, -4], [24, -26], [36, -4]]), '#ffffff', true, { lw: 0.8, clip: inner, lineClip: inner });
        P.add(poly([[18, -2], [38, -2], [34, 2], [22, 2]]), '#c8503a', true, { lw: 0.8, clip: inner, lineClip: inner });
        P.glow(inner, -18, -26, 26, '#ffffff', 0.5);
      }],
    ];
    const [g, extra] = grounds[who];
    P.add(inner, rad(-w * 0.3, -h * 0.4, h * 1.6, [[0, g[0]], [1, g[1]]]), true, { lw: 1.6 });
    extra();
    // brush texture over the ground
    const r = rng(11 + who);
    for (let k = 0; k < 14; k++) {
      const x = -w + r() * 2 * w;
      const y = -h + r() * 2 * h;
      P.stroke([[x, y], [x + 8 + r() * 8, y - 2 + r() * 4]], rgba('#ffffff', 0.08), 2.4, { clip: inner });
    }
    // the shell crest and its bow
    const sc = poly(cr([[0, -h - 6], [-14, -h - 14], [-12, -h - 24], [0, -h - 28], [12, -h - 24], [14, -h - 14]], true, 3));
    P.add(sc, lin(0, -h - 28, 0, -h - 6, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.4 });
    for (let k = -2; k <= 2; k++) P.stroke([[0, -h - 8], [k * 5, -h - 25]], rgba(GILT[4], 0.6), 0.8, { clip: sc });
    for (const sd of [-1, 1]) {
      P.add(poly(cr([[sd * 4, -h - 8], [sd * 16, -h - 4], [sd * 20, -h + 2], [sd * 12, -h - 2]], true, 3)), lin(0, -h - 8, 0, -h + 2, [[0, '#ffb6cc'], [1, '#c8507a']]), true, { lw: 1 });
    }
    P.add(ell(0, -h - 7, 3, 3), '#e8708e', true, { lw: 0.9 });
    // the name plate, engraved
    const plate = poly(cr([[-30, h + 13], [30, h + 13], [33, h + 19], [30, h + 25], [-30, h + 25], [-33, h + 19]], true, 2));
    P.add(plate, lin(0, h + 13, 0, h + 25, [[0, GILT[0]], [0.5, GILT[1]], [1, GILT[3]]]), true, { lw: 1.3 });
    P.detail(plate, 'rgba(0,0,0,0)', {
      draw: (ctx) => {
        ctx.font = 'italic bold 7.2px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = rgba(GILT[4], 0.95);
        ctx.fillText(NAMES[who], 0, h + 19.4);
        ctx.fillStyle = rgba('#ffffff', 0.35);
        ctx.fillText(NAMES[who], 0.3, h + 19.9);
      },
    });
  }, { out: OUT, lw: 2 });
}

// ---------- The great family portrait ----------
// Two floors tall over the atrium: a deep carved gilt frame, the family together in front of a painted
// window onto the moonlit garden, a velvet drape; each with their keepsake held up (drawn live: who
// holds which changes each run). Centred on (x, y) the painting's middle; `GREAT` gives its size.
export const GREAT = { w: 300, h: 250 };
// (each of the family's chin in the painting, by their place left to right: their keepsake is held up
// at their chest)
// (each of the family's chin in the painting, by their place left to right, and their size)
export const GREAT_SITTERS = [[-96, 34, 0.86], [-32, 38, 0.76], [32, 32, 0.82], [96, 40, 0.72]];
export function greatPiece() {
  const { w, h } = GREAT;
  const hw = w / 2;
  const hh = h / 2;
  return piece('gb:great', [-hw - 34, -hh - 60, hw + 34, hh + 50], (P) => {
    // the frame: three mouldings, corner cartouches, a crest on top
    const f0 = rect(-hw - 28, -hh - 28, w + 56, h + 56);
    P.add(f0, lin(-hw, -hh, hw, hh, [[0, GILT[1]], [0.5, GILT[2]], [1, GILT[3]]]), true, { lw: 2.2 });
    const f1 = rect(-hw - 18, -hh - 18, w + 36, h + 36);
    P.add(f1, lin(-hw, -hh, hw, hh, [[0, GILT[0]], [0.5, GILT[1]], [1, GILT[2]]]), true, { lw: 1.4 });
    for (let k = 0; k < 40; k++) {
      const u = k / 40;
      for (const [x, y] of [[-hw - 23 + u * (w + 46), -hh - 23], [-hw - 23 + u * (w + 46), hh + 23]]) P.add(ell(x, y, 2.4, 2.4), k % 2 ? GILT[0] : GILT[3], false);
    }
    // carved leaves running round the frame
    const leafAt = (x, y, a, s) => {
      const lf = poly(cr([[0, -6], [3.6, -2.4], [3, 3], [0, 6], [-3, 3], [-3.6, -2.4]].map(([px, py]) => [x + (px * Math.cos(a) - py * Math.sin(a)) * s, y + (px * Math.sin(a) + py * Math.cos(a)) * s]), true, 3));
      P.add(lf, lin(x - 6, y - 6, x + 6, y + 6, [[0, GILT[0]], [0.5, GILT[2]], [1, GILT[3]]]), true, { lw: 1 });
    };
    for (let k = 0; k < 22; k++) {
      const u = (k + 0.5) / 22;
      leafAt(-hw - 9 + u * (w + 18), -hh - 9, Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 1);
      leafAt(-hw - 9 + u * (w + 18), hh + 9, Math.PI / 2 + (k % 2 ? 0.5 : -0.5), 1);
    }
    for (let k = 0; k < 18; k++) {
      const u = (k + 0.5) / 18;
      leafAt(-hw - 9, -hh - 9 + u * (h + 18), k % 2 ? 0.5 : -0.5, 1);
      leafAt(hw + 9, -hh - 9 + u * (h + 18), k % 2 ? 0.5 : -0.5, 1);
    }
    // shells at the corners
    for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const cx = sx * (hw + 20);
      const cy = sy * (hh + 20);
      const sh = poly(cr([[cx, cy + sy * 8], [cx - 14, cy - sy * 2], [cx - 10, cy - sy * 12], [cx, cy - sy * 16], [cx + 10, cy - sy * 12], [cx + 14, cy - sy * 2]], true, 3));
      P.add(sh, lin(cx - 14, cy - 14, cx + 14, cy + 14, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.4 });
      for (let k = -2; k <= 2; k++) P.stroke([[cx, cy + sy * 6], [cx + k * 5, cy - sy * 13]], rgba(GILT[4], 0.6), 0.8, { clip: sh });
      P.add(ell(cx, cy + sy * 6, 3.4, 3.4), WINE[1], true, { lw: 1 });
    }
    const crest = poly(cr([[0, -hh - 62], [-30, -hh - 40], [-40, -hh - 26], [40, -hh - 26], [30, -hh - 40]], true, 3));
    P.add(crest, lin(0, -hh - 62, 0, -hh - 26, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.6 });
    P.add(ell(0, -hh - 40, 8, 8), WINE[1], true, { lw: 1.2 });
    // the painting
    const canvas = rect(-hw, -hh, w, h);
    P.add(canvas, lin(0, -hh, 0, hh, [[0, '#4a3a6e'], [0.6, '#6a4a7a'], [1, '#3a2a4a']]), true, { lw: 1.4 });
    // a painted window onto the moonlit garden, a drape, a column
    const win = poly([[-60, -hh + 20], [-60, -hh + 60], ...Array.from({ length: 11 }, (_, i) => [-10 + Math.cos(Math.PI + (i / 10) * Math.PI) * 50, -hh + 60 + Math.sin(Math.PI + (i / 10) * Math.PI) * 40]), [40, -hh + 60], [40, -hh + 20]]);
    for (let x = -hw; x < hw; x += 16) P.add(rect(x, -hh, 7, h), rgba('#8a6aa8', 0.25), false, { clip: canvas });
    P.add(rect(-hw, -hh + 150, w, 4), rgba(GILT[2], 0.6), false, { clip: canvas });
    P.add(rect(-66, -hh + 14, 112, 142), lin(-66, 0, 46, 0, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2, clip: canvas, lineClip: canvas });
    P.add(rect(-60, -hh + 20, 100, 130), lin(0, -hh + 20, 0, -hh + 150, [[0, '#2a2a5a'], [1, '#5a5a9a']]), false, { clip: canvas });
    P.add(ell(-30, -hh + 56, 14, 14), '#fff2d8', false, { clip: canvas });
    P.glow(canvas, -30, -hh + 56, 30, '#fff2d8', 0.3);
    P.add(rect(-60, -hh + 110, 100, 40), '#2e4a4a', false, { clip: canvas });
    for (const x of [-60, -10, 40]) P.add(rect(x - 2, -hh + 20, 4, 130), WOOD[2], false, { clip: canvas });
    for (const y of [-hh + 64, -hh + 108]) P.add(rect(-60, y - 2, 100, 4), WOOD[2], false, { clip: canvas });
    for (const sd of [-1, 1]) {
      const cx = sd < 0 ? -70 : 50;
      P.add(poly(cr([[cx - 12, -hh + 10], [cx + 12, -hh + 10], [cx + 8, -hh + 80], [cx + 12, -hh + 158], [cx - 12, -hh + 158], [cx - 8, -hh + 80]], true, 3)), lin(cx - 12, 0, cx + 12, 0, [[0, WINE[3]], [0.5, WINE[0]], [1, WINE[2]]]), true, { lw: 1, clip: canvas, lineClip: canvas });
      P.add(ell(cx, -hh + 84, 8, 4), GILT[1], false, { clip: canvas });
    }
    P.add(poly(cr([[-hw, -hh], [-hw + 70, -hh], [-hw + 60, -hh + 60], [-hw + 26, -hh + 150], [-hw, -hh + 170]], true, 4)), lin(-hw, 0, -hw + 70, 0, [[0, WINE[3]], [0.5, WINE[1]], [1, WINE[2]]]), true, { lw: 1.2, clip: canvas, lineClip: canvas });
    P.add(rect(hw - 56, -hh, 30, h), lin(hw - 56, 0, hw - 26, 0, [[0, '#b4a4d4'], [1, '#7a6aa0']]), true, { lw: 1.2, clip: canvas, lineClip: canvas });
    void win;
    // (the family stand in front of all this, behind their settee: render/gallery/family.js and settlePiece)
    // varnish: a soft light from the upper left, a darker edge
    P.detail(canvas, rad(-hw * 0.4, -hh * 0.5, w, [[0, 'rgba(255,240,220,0.12)'], [0.6, 'rgba(255,240,220,0)'], [1, 'rgba(20,10,20,0.4)']]), { clip: canvas });
    // the brass plate, engraved
    const plate = poly(cr([[-70, hh + 30], [70, hh + 30], [76, hh + 38], [70, hh + 46], [-70, hh + 46], [-76, hh + 38]], true, 2));
    P.add(plate, lin(0, hh + 30, 0, hh + 46, [[0, GILT[0]], [0.5, GILT[1]], [1, GILT[3]]]), true, { lw: 1.4 });
    P.detail(plate, 'rgba(0,0,0,0)', {
      draw: (ctx) => {
        ctx.font = 'italic bold 9px Georgia, serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = rgba(GILT[4], 0.95);
        ctx.fillText('The Family of the House', 0, hh + 38.4);
      },
    });
  }, { out: OUT, lw: 2.2 });
}

// The settee in the family portrait, in front of them: a long carved gilt frame, wine velvet buttoned
// in diamonds, a cushion at each end; the canvas's bottom edge in the portrait's own units.
export function settlePiece() {
  const { w, h } = GREAT;
  const hw = w / 2;
  const hh = h / 2;
  return piece('gb:settee', [-hw, hh - 70, hw, hh], (P) => {
    const top = hh - 46;
    const back = poly(cr([[-hw + 6, hh], [-hw + 8, top + 8], [-hw + 30, top - 4], [-60, top + 2], [0, top - 10], [60, top + 2], [hw - 30, top - 4], [hw - 8, top + 8], [hw - 6, hh]], true, 4));
    P.add(back, lin(0, top - 10, 0, hh, [[0, GILT[1]], [0.12, GILT[3]], [0.14, WINE[0]], [0.6, WINE[1]], [1, WINE[3]]]), true, { lw: 1.8 });
    // buttons in a diamond tufting
    for (let r = 0; r < 3; r++) for (let k = 0; k < 14; k++) {
      const x = -hw + 26 + k * 19 + (r % 2) * 9.5;
      const y = top + 14 + r * 11;
      if (x > hw - 20) continue;
      P.add(ell(x, y, 1.6, 1.6), GILT[1], false);
      P.stroke([[x, y], [x + 9.5, y + 11]], rgba(WINE[4], 0.4), 0.8);
      P.stroke([[x, y], [x - 9.5, y + 11]], rgba(WINE[4], 0.4), 0.8);
    }
    P.band(back, cr([[-hw + 30, top - 2], [-60, top + 4], [0, top - 8], [60, top + 4], [hw - 30, top - 2]], false, 4), 2.4, rgba(GILT[0], 0.8));
    for (const sd of [-1, 1]) {
      const cu = ell(sd * (hw - 34), hh - 20, 20, 14);
      P.add(cu, rad(sd * (hw - 38), hh - 26, 22, [[0, '#ffd6e6'], [0.6, '#e8709e'], [1, '#a83a66']]), true, { lw: 1.4 });
      for (let k = 0; k < 4; k++) P.add(ell(sd * (hw - 34) + (k - 1.5) * 9, hh - 7, 3, 4), GILT[1], true, { lw: 0.7 });
    }
  }, { out: OUT, lw: 1.8 });
}

// ---------- A balcony floor ----------
// Polished dark wood with a gilt nosing, carved brackets under it, a tassel garland hung along its
// face; at its open end over the atrium, a newel post with a gilt finial. Origin at its top-left.
export function balconyPiece(w, openLeft, openRight) {
  return piece(`gb:balc${w}${openLeft ? 1 : 0}${openRight ? 1 : 0}`, [-20, -70, w + 20, 46], (P) => {
    const slab = rect(0, 0, w, 22);
    P.add(slab, lin(0, 0, 0, 22, [[0, WOOD[1]], [0.4, WOOD[2]], [1, WOOD[3]]]), true, { lw: 2 });
    P.add(rect(-3, -3, w + 6, 6), lin(0, -3, 0, 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
    P.stroke([[0, -1.5], [w, -1.5]], rgba('#ffe8c8', 0.55), 1.2);
    P.add(rect(0, 18, w, 4), lin(0, 18, 0, 22, [[0, GILT[1]], [1, GILT[3]]]), true, { lw: 1 });
    for (let x = 14; x < w; x += 28) P.add(ell(x, 9, 4, 3), rgba(GILT[2], 0.8), false);
    // brackets
    for (let x = 30; x < w - 10; x += 120) {
      const br = poly(cr([[x - 10, 22], [x + 10, 22], [x + 8, 30], [x + 2, 40], [x - 2, 40], [x - 8, 30]], true, 3));
      P.add(br, lin(x - 10, 0, x + 10, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(ell(x, 31, 3, 3), GILT[2], false);
    }
    // a garland of tassels along the face
    for (let x = 0; x < w - 20; x += 60) {
      P.stroke(cr([[x + 4, 22], [x + 30, 32], [x + 56, 22]], false, 6), rgba(WINE[1], 0.95), 2.6);
      P.add(ell(x + 30, 36, 3, 5), GILT[1], true, { lw: 0.9 });
    }
    // the rail behind, gilt and slender, and newel posts at the open ends
    for (let x = 8; x < w - 4; x += 14) P.stroke([[x, -2], [x, -34]], GILT[2], 2.2);
    P.add(rect(0, -40, w, 6), lin(0, -40, 0, -34, [[0, GILT[0]], [1, GILT[2]]]), true, { lw: 1.4 });
    for (const [on, px] of [[openLeft, 4], [openRight, w - 4]]) {
      if (!on) continue;
      P.add(rect(px - 6, -48, 12, 48), lin(px - 6, 0, px + 6, 0, [[0, WOOD[0]], [1, WOOD[3]]]), true, { lw: 1.4 });
      P.add(ell(px, -54, 7, 7), rad(px - 2, -56, 8, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.2 });
    }
  }, { out: OUT, lw: 2 });
}

// ---------- A gliding painting ----------
// A landscape in a gilt frame riding a picture rail across the atrium on two cords; you stand on its
// top. `kind` picks the painting (a moonlit lake, the rose garden, the manor on its hill).
export const GLIDER = { w: 110, h: 70 };
export function gliderPiece(kind) {
  const { w, h } = GLIDER;
  return piece(`gb:glider${kind}`, [-6, -4, w + 6, h + 6], (P) => {
    const fr = rect(0, 0, w, h);
    P.add(fr, lin(0, 0, w, h, [[0, GILT[0]], [0.5, GILT[1]], [1, GILT[3]]]), true, { lw: 2 });
    const c = rect(9, 9, w - 18, h - 18);
    if (kind === 0) {
      P.add(c, lin(0, 9, 0, h - 9, [[0, '#2a2e6a'], [0.6, '#4a5aa0'], [1, '#2a3a6a']]), true, { lw: 1.2 });
      P.add(ell(w * 0.7, 22, 7, 7), '#fff2d8', false);
      P.add(rect(9, 40, w - 18, h - 49), lin(0, 40, 0, h - 9, [[0, '#6a86c8'], [1, '#3a4a8a']]), false, { clip: c });
      P.add(rect(w * 0.7 - 2, 42, 4, 14), rgba('#fff2d8', 0.6), false, { clip: c });
      P.add(poly(cr([[9, 40], [30, 28], [50, 40]], true, 3)), '#2e3a5a', false, { clip: c });
    } else if (kind === 1) {
      P.add(c, lin(0, 9, 0, h - 9, [[0, '#3a3a6a'], [1, '#2e5a4a']]), true, { lw: 1.2 });
      for (let k = 0; k < 7; k++) P.add(ell(16 + k * 13, h - 20 - (k % 2) * 5, 6, 5), '#3e7a62', false, { clip: c });
      for (let k = 0; k < 7; k++) P.add(ell(16 + k * 13, h - 22 - (k % 2) * 5, 2.4, 2.4), '#ff9ab8', false, { clip: c });
    } else {
      P.add(c, lin(0, 9, 0, h - 9, [[0, '#4a3a7a'], [1, '#8a6aa8']]), true, { lw: 1.2 });
      P.add(poly([[20, h - 9], [w / 2, 30], [w - 20, h - 9]]), '#3a2e5a', false, { clip: c });
      P.add(rect(w / 2 - 18, 28, 36, 14), '#2a2248', false, { clip: c });
      for (let k = 0; k < 4; k++) P.add(rect(w / 2 - 14 + k * 8, 33, 4, 5), '#ffd99a', false, { clip: c });
    }
    P.detail(c, rad(20, 15, w, [[0, 'rgba(255,240,220,0.14)'], [1, 'rgba(20,10,20,0.3)']]), { clip: c });
    // the top edge you stand on: a wider gilt moulding
    P.add(rect(-4, -3, w + 8, 7), lin(0, -3, 0, 4, [[0, GILT[0]], [1, GILT[2]]]), true, { lw: 1.6 });
    for (const x of [12, w - 12]) P.add(ell(x, h + 2, 5, 3.4), GILT[2], true, { lw: 1 });
  }, { out: OUT, lw: 2 });
}

// ---------- A marble bust on a plinth, a sconce, a console of roses ----------
export function bustPiece(kind) {
  return piece(`gb:bust${kind}`, [-30, -150, 30, 2], (P) => {
    const pl = poly(cr([[-18, 0], [-18, -6], [-13, -10], [-13, -78], [-18, -82], [-18, -88], [18, -88], [18, -82], [13, -78], [13, -10], [18, -6], [18, 0]], true, 1));
    P.add(pl, lin(-18, 0, 18, 0, [[0, MARBLE[0]], [0.5, MARBLE[1]], [1, MARBLE[3]]]), true, { lw: 1.8 });
    for (const dx of [-6, 0, 6]) P.stroke([[dx, -76], [dx, -12]], rgba(MARBLE[3], 0.6), 1);
    const sh = poly(cr([[-24, -88], [-20, -104], [-8, -110], [8, -110], [20, -104], [24, -88]], true, 3));
    P.add(sh, lin(-24, 0, 24, 0, [[0, MARBLE[0]], [1, MARBLE[2]]]), true, { lw: 1.6 });
    P.add(ell(0, -126, 14, 16), rad(-4, -132, 18, [[0, MARBLE[0]], [1, MARBLE[2]]]), true, { lw: 1.6 });
    if (kind === 0) for (let k = 0; k < 6; k++) P.add(ell(-12 + k * 5, -140 + Math.abs(k - 2.5) * 2, 4, 4), MARBLE[1], true, { lw: 1 });
    else {
      // a bun tied with a ribbon
      P.add(ell(0, -146, 9, 7), rad(-2, -148, 9, [[0, MARBLE[0]], [1, MARBLE[2]]]), true, { lw: 1.2 });
      P.add(poly(cr([[-14, -132], [-12, -140], [12, -140], [14, -132], [0, -136]], true, 3)), MARBLE[1], true, { lw: 1.2 });
      for (const sg of [-1, 1]) P.add(ell(sg * 7, -139, 5, 2.6, sg * 0.5), '#ffc4da', true, { lw: 0.9 });
    }
    for (const sg of [-1, 1]) P.stroke(cr([[sg * 7, -126], [sg * 4, -128], [sg * 1, -126]], false, 3), rgba(MARBLE[3], 0.9), 1.2);
    P.stroke(cr([[-3, -119], [0, -117.6], [3, -119]], false, 3), rgba(MARBLE[3], 0.9), 1.1);
    // a little laurel of roses at its shoulder
    for (let k = 0; k < 3; k++) P.add(ell(-16 + k * 5, -96 - k * 3, 3, 3), '#ff9ab8', true, { lw: 0.8 });
  }, { out: OUT, lw: 1.8 });
}
export function sconcePiece() {
  return piece('gb:sconce', [-20, -40, 20, 20], (P) => {
    P.add(poly(cr([[-6, 14], [6, 14], [4, -2], [-4, -2]], true, 2)), lin(-6, 0, 6, 0, [[0, GILT[0]], [1, GILT[3]]]), true, { lw: 1.2 });
    for (const sg of [-1, 1]) {
      P.stroke(cr([[0, 4], [sg * 10, 2], [sg * 14, -6]], false, 4), GILT[2], 2.4);
      P.add(ell(sg * 14, -7, 5, 2), GILT[1], true, { lw: 1 });
      P.add(rect(sg * 14 - 2, -20, 4, 13), '#fff8ee', true, { lw: 1 });
    }
  }, { out: OUT, lw: 1.6 });
}
export function consolePiece() {
  return piece('gb:console', [-70, -120, 70, 2], (P) => {
    P.add(rect(-62, -52, 124, 8), lin(0, -52, 0, -44, [[0, MARBLE[0]], [1, MARBLE[2]]]), true, { lw: 1.6 });
    for (const sg of [-1, 1]) P.add(poly(ribbon(cr([[sg * 52, -44], [sg * 56, -30], [sg * 46, -14], [sg * 50, 0]], false, 5), () => 7, {})), lin(0, -44, 0, 0, [[0, GILT[1]], [1, GILT[3]]]), true, { lw: 1.4 });
    P.add(rect(-58, -44, 116, 10), lin(0, -44, 0, -34, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.4 });
    // the vase and its roses
    P.add(poly(cr([[-10, -52], [10, -52], [14, -66], [8, -78], [-8, -78], [-14, -66]], true, 3)), lin(-14, 0, 14, 0, [[0, '#e8f0ff'], [1, '#8a9ad0']]), true, { lw: 1.4 });
    const r = rng(9);
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + 0.25 + (k / 8) * (Math.PI - 0.5);
      const x = Math.cos(a) * 26;
      const y = -86 + Math.sin(a) * 22;
      P.add(ell(x * 0.9, y + 6, 5, 3, a), '#4e8a5e', true, { lw: 0.8 });
      P.add(ell(x, y, 5.4 + r(), 5), rad(x - 1, y - 1, 6, [[0, '#ffc4da'], [1, '#d8406a']]), true, { lw: 1, lc: '#7a1e3a' });
    }
  }, { out: OUT, lw: 1.8 });
}
export { star4, mixHex, rgba, cr, poly, ell, lin, rad };
