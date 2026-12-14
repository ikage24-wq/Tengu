// The Prism Scorpion's face (2026-12-14, a new monster for the Crystal Cave in the Gem Mimic's slot): its eyes
// painted with the bosses' fine painting kit (render/bossart/kit.js) the way the Whisk Spider's were, each a piece of
// its own set on the front of its body where the rig says (base.js drawFace); the designs on switches for the player
// to pick from, shown side by side by the studio's `styles` sheet.
// Who it is: a little sun-tanned scorpion who lounges in the cave's one sunbeam in tiny sunglasses, its tail's tip a
// crystal prism it focuses the sunbeam through like a magnifying glass.
// The player on the first try ("not bad could fix eyes"): the shades hid its eyes and the two lenses overlapped;
// every design here gives it real eyes, a pair side by side on its face, both whole.
//   EYE    how its eyes and its sunglasses go together: three on the switch
import { cr, poly, ribbon, rgba, mixHex, lin, ell, piece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const EYE_STYLES = {
  A: { label: 'A  shades up: big shiny eyes, its sunglasses pushed up on top of its head' },
  B: { label: 'B  peeking over: the shades slipped down its face, big eyes peeking over the top of them' },
  C: { label: 'C  eyes only: big shiny eyes, no shades (it puts them on to sunbathe)' },
};
export const EYE = { style: 'B' };
//   SHADES  its sunglasses' lenses: four on the switch
//   PRISM_LOOK  its tail's crystal: three on the switch
export const SHADES_STYLES = {
  A: { label: 'A  round: little round lenses in a pink frame' },
  B: { label: 'B  hearts: heart-shaped lenses in a pink frame' },
  C: { label: 'C  stars: soft five-point star lenses in a gold frame' },
  D: { label: 'D  cat-eye: lenses swept up at the outer corners, a lilac frame' },
};
export const SHADES = { style: 'B' };
export const PRISM_LOOK_STYLES = {
  A: { label: 'A  clear: clear glass, a rainbow on the face the light leaves by' },
  B: { label: 'B  rose quartz: soft pink crystal, the rainbow on it' },
  C: { label: 'C  sun citrine: warm golden crystal, glowing like it has the sunbeam in it' },
};
export const PRISM_LOOK = { style: 'A' };
// The frames' colours and the prisms' (glass, its shaded faces, its lit corner)
export const FRAME = { A: '#ff7fae', B: '#ff7fae', C: '#ffc94a', D: '#b48cff' };
export const PRISM_COLS = {
  A: { glass: '#e6f8ff', sh: '#a9d8f0', side1: '#cfeefc', side2: '#c4e6f8', lt: '#ffffff' },
  B: { glass: '#ffe2ee', sh: '#f2a8c6', side1: '#ffd0e2', side2: '#f8c2d8', lt: '#ffffff' },
  C: { glass: '#fff0bf', sh: '#f0c060', side1: '#ffe08a', side2: '#f8d070', lt: '#fffbe8' },
};

const OUT = '#4a3040';
const WHITE = '#fffaf4';
const IR = { ring: '#1a1020', dk: '#21152a', mid: '#2e2038', base: '#3e2c4a', lt: '#7a5a8a' };

// An eye, in units: radius 10 round the origin; sp: { look, lid, close }.
export function eyePiece(sp = {}) {
  const key = `ps:eye:${sp.close ?? 0}:${sp.lid ?? 0}:${(sp.look ?? [0, 0]).join(',')}`;
  return piece(key, [-13, -13, 13, 13], (P) => {
    const g = eyeGeom('round', 0, 0, 18, 19, -1, { lid: clamp(sp.lid ?? 0, 0, 0.9), close: sp.close ?? 0, bot: 0 });
    if ((sp.close ?? 0) > 0.9) {
      P.add(poly(ribbon(cr(g.top, false, 4), () => 1.4, { n: 3 })), OUT);
      return;
    }
    const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
    P.add(open, lin(0, -9, 0, 9, [[0, mixHex(WHITE, '#f0d8c8', 0.5)], [1, WHITE]]), true);
    const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: [0.7, 0.72], drop: 0.04 });
    const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
    P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.45, IR.mid], [0.8, IR.base], [1, IR.lt]]), { clip: open });
    P.detail(ell(ia.x, ia.y + ia.ry * 0.5, ia.rx * 0.75, ia.ry * 0.38), rgba('#ffb98a', 0.45), { clip: [open, iris], blur: 0.8 });
    P.detail(iris, 'rgba(0,0,0,0)', { clip: open, stroke: IR.ring, slw: 0.7 });
    P.detail(poly(ribbon(g.top, () => 4.4, { n: 1 })), rgba(IR.ring, 0.3), { clip: open, blur: 0.7 });
    P.detail(ell(ia.x + ia.rx * 0.3, ia.y - ia.ry * 0.36, ia.rx * 0.34, ia.ry * 0.3, -0.4), '#ffffff', { clip: open });
    P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.42, ia.rx * 0.14, ia.rx * 0.14), rgba('#ffffff', 0.9), { clip: open });
    P.detail(poly(ribbon(g.top, (u) => 0.6 + u * 0.8, { n: 3, caps: false })), '#2a1820');
  }, { out: OUT, lw: 1.6 });
}

// Its expressions: the eyes' look, lid or shut; the mouth; blush.
export const EXPR = {
  calm: { eye: { look: [0.25, 0.05] }, mouth: 'smile', blush: 0.7 },
  blink: { eye: { close: 1 }, mouth: 'smile', blush: 0.7 },
  smug: { eye: { look: [0.3, 0.1], lid: 0.35 }, mouth: 'smile', blush: 0.9 },
  // (walking: looking about as it goes)
  peek1: { eye: { look: [0.55, 0.05] }, mouth: 'smile', blush: 0.7 },
  peek2: { eye: { look: [0.25, 0.35] }, mouth: 'smile', blush: 0.7 },
  peek3: { eye: { look: [0.1, -0.3] }, mouth: 'flat', blush: 0.7 },
  focus: { eye: { look: [0.5, 0.1], lid: 0.22 }, mouth: 'flat', blush: 0.6 },
  happy: { eye: { close: 1 }, mouth: 'o', blush: 1.2 },
  ouch: { eye: { close: 1 }, mouth: 'o', blush: 0.8 },
};
export const FACES = Object.keys(EXPR);
