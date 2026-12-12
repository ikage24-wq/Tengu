// The Windwatch Meerkat's gear (2026-12-12): what a lookout for a wind that never comes would carry.
//   jumper    an old windsock off the canyon's poles, cut down and pulled on like a jumper: the canyon sock's own
//             white and coral stripes round its chest and shoulders, the sock's grey ring for a collar where its
//             head comes out, the cut end a plain hem at its middle (its banded back and haunch bare behind it)
//   pinwheel  a paper pinwheel on a stick, pushed into the jumper's back: four curled vanes, coral and white, on a
//             brass pin. It wobbles on its stick as the meerkat goes; now and then a breath of air turns it half
//             round and dies away (never a wind).
// Painted on the bosses' kit as pieces (cached by key, never by time); the rig places them.
import { cr, poly, ribbon, rgba, lin, ell, piece, drawPiece, TAU } from '../bossart/kit.js';

// The canyon windsock's colours (render/windycanyon/pieces.js: white, RED[2] coral, its grey ring), a step softer.
export const G = {
  white: { hi: '#ffffff', base: '#fbf5f0', sh: '#eadad2', sh2: '#d8c2b8' },
  coral: { hi: '#ffb29a', base: '#ef8466', sh: '#d86a50', sh2: '#b85640' },
  ring: { hi: '#f6f4fa', base: '#d8d2e0', sh: '#aca4b8', dk: '#8a8298' },
  stick: { hi: '#f6e2bc', base: '#dcb886', sh: '#b48c5e' },
  brass: { hi: '#fff3c4', base: '#f0c66a', sh: '#c8963e' },
  out: '#7a5a52',
};

// ---------- The pinwheel ----------
// Units: PK game px to one; the stick's foot at the origin, the stick up along -y to the hub at (0, -STICK); its
// face toward us at v 0 (seen from the side of the meerkat), edge-on at v 1 (the meerkat facing us), painted at a
// few steps and never stretched.
export const PK = 0.4;
export const STICK = 15;
const R = 10.5;
// (the stick: a thin dowel, lit down one side; the same from every side)
export function stickPiece() {
  return piece('ww:pinstick', [-3, -STICK - 1, 3, 3], (P) => {
    const stick = poly(ribbon([[0, 1.5], [0, -STICK + 2]], () => 2.4));
    P.add(stick, lin(-1.2, 0, 1.2, 0, [[0, G.stick.hi], [0.5, G.stick.base], [1, G.stick.sh]]), true, { lw: 1.4 / PK });
  }, { out: G.out, lw: 1.4 / PK });
}
export function pinwheelPiece(v = 0) {
  return piece(`ww:pinwheel:${v}`, [-14, -STICK - 14, 14, -STICK + 14], (P) => {
    const k = Math.max(0.14, Math.cos((v * Math.PI) / 2));
    const X = ([x, y]) => [x * k, y];
    const hy = -STICK;
    // four vanes, each a square's corner cut and curled to the pin: its tip out at angle a, its fold back in to the
    // pin; coral and white in turn, the curled half of each in its own shade (one light from the upper right)
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 4 + (i * TAU) / 4 + 0.18;
      const d = (an, r) => X([Math.cos(an) * r, hy + Math.sin(an) * r]);
      const tip = d(a, R);
      const fold = d(a + 0.5, R * 0.18);
      const shape = poly(cr([d(a - 0.5, R * 0.12), d(a - 0.36, R * 0.62), tip, d(a + 0.42, R * 0.6), fold], true, 5));
      const col = i % 2 ? G.white : G.coral;
      P.add(shape, lin(tip[0], tip[1], 0, hy, [[0, col.hi], [0.55, col.base], [1, col.sh]]), true, { lw: 1.4 / PK });
      // (the curl: the half behind the fold in shade, a soft line along the fold)
      const curl = poly(cr([d(a, 0.6), tip, d(a + 0.42, R * 0.6), fold], true, 4));
      P.detail(curl, rgba(col.sh2, 0.5), { clip: shape, blur: 0.6 });
      P.stroke(cr([d(a + 0.1, 1.4), d(a + 0.05, R * 0.78)], false, 3), rgba(col.sh2, 0.6), 0.7, { clip: shape });
    }
    // the brass pin
    const pin = ell(0, hy, 1.9 * Math.max(0.5, k), 1.9);
    P.add(pin, lin(0, hy - 2, 0, hy + 2, [[0, G.brass.hi], [0.5, G.brass.base], [1, G.brass.sh]]), true, { lw: 1.2 / PK });
    P.detail(ell(0.5 * k, hy - 0.6, 0.6 * k + 0.2, 0.5), rgba(G.brass.hi, 0.95));
  }, { out: G.out, lw: 1.4 / PK });
}
// The pinwheel drawn at its stick's foot (game px), turned `ang` (radians from straight up), seen at `v`; its vanes
// turned `spin` round the pin (only face on: seen edge-on it never turns).
export function drawPinwheel(ctx, mode, foot, ang, v, flash = 0, spin = 0) {
  ctx.save();
  ctx.translate(foot[0], foot[1]);
  ctx.rotate(ang);
  ctx.scale(PK, PK);
  drawPiece(ctx, stickPiece(), mode, flash);
  const vq = Math.round(Math.min(1, Math.max(0, v)) * 4) / 4;
  if (vq === 0 && spin) {
    ctx.translate(0, -STICK);
    ctx.rotate(spin);
    ctx.translate(0, STICK);
  }
  drawPiece(ctx, pinwheelPiece(vq), mode, flash);
  ctx.restore();
}
