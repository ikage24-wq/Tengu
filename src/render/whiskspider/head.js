// The Whisk Spider's face (2026-12-14, a new monster for the Tanuki Tea Terraces in the Kettle Tanuki's slot): its
// eyes painted with the bosses' fine painting kit (render/bossart/kit.js) the way Chanterelle's and the Goat Kid's were,
// each eye a piece of its own set on its round head-body where the rig says (base.js drawCeph); the designs on
// switches for the player to pick from, shown side by side by the studio's `styles` sheet.
// Who it is: a round, fluffy jumping spider whose body is matcha froth and whose abdomen is a bamboo tea whisk. It
// pounces from tier to tier on the Kettle Steps and whisks up a froth at you.
// Where its eyes sit (the player's pick, layout C, after "eyes wrong" on the first try put one on its side): the big
// pair side by side on its face, both whole, and a little row of three tiny eyes over them like a tiara.
//   EYE    the eyes' design: four on the switch
//   TOP    what crowns its froth: three on the switch
import { cr, poly, ribbon, rgba, mixHex, lin, ell, piece, clamp, TAU } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

// Where the eyes sit (lon, along the face, degrees from straight ahead toward us; lat, up; size of the head-body's radius)
export const EYE_LAYOUT = { big: [[36, 10], [70, 10]], r: 0.27, small: [[24, 40, 0.07], [44, 44, 0.075], [64, 42, 0.07]] };

export const EYE_STYLES = {
  A: { label: 'A  night glass: huge glossy black eyes, a big round glint and a few tiny star points' },
  B: { label: 'B  matcha: bright leaf-green irises, round dark pupils, a soft glint' },
  C: { label: 'C  roasted: warm hojicha-brown irises with a honey glow low in them' },
  D: { label: 'D  teacup rims: dark eyes whose glint is a little curved ring, like the rim of a cup catching the light' },
};
export const EYE = { style: 'A' };
export const TOP_STYLES = {
  A: { label: 'A  bubbles: a few froth bubbles on its crown' },
  B: { label: 'B  whipped peak: a soft curl of whisked foam standing up off its crown' },
  C: { label: 'C  tea leaf: one fresh tea leaf stuck to its crown, a bubble beside it' },
};
export const TOP = { style: 'C' };

const OUT = '#3a2b24';
const WHITE = '#fffaf2';
const IRIS = {
  night: { ring: '#120e0a', dk: '#181310', mid: '#221b15', base: '#2e251c', lt: '#5a4a38', pupil: '#0c0907' },
  matcha: { ring: '#1e3a14', dk: '#2c5a1c', mid: '#3f8228', base: '#66ad3e', lt: '#c4ee8a', pupil: '#10200a' },
  hojicha: { ring: '#3a2210', dk: '#5a3416', mid: '#7e4a1e', base: '#a8692c', lt: '#f0c070', pupil: '#1c1008' },
};
const STY = {
  A: { iris: 'night', ir: [0.7, 0.7], glint: 'stars', pupil: false },
  B: { iris: 'matcha', ir: [0.56, 0.56], glint: 'soft', pupil: true },
  C: { iris: 'hojicha', ir: [0.56, 0.56], glint: 'soft', pupil: true },
  D: { iris: 'night', ir: [0.7, 0.7], glint: 'ring', pupil: false },
};

// An eye, in units: radius 10 round the origin; sp: { look, lid, close }. small: a tiny eye, just dark with a glint.
export function eyePiece(small = false, sp = {}) {
  const es = EYE.style;
  const S = STY[es] ?? STY.A;
  const IR = IRIS[S.iris];
  const key = `ws:eye:${es}:${small ? 1 : 0}:${sp.close ?? 0}:${sp.lid ?? 0}:${(sp.look ?? [0, 0]).join(',')}`;
  return piece(key, [-13, -13, 13, 13], (P) => {
    const g = eyeGeom('round', 0, 0, 18, 19, -1, { lid: clamp(sp.lid ?? 0, 0, 0.9), close: sp.close ?? 0, bot: 0 });
    if ((sp.close ?? 0) > 0.9) {
      // shut: a happy arc
      P.add(poly(ribbon(cr(g.top, false, 4), () => 1.3, { n: 3 })), OUT);
      return;
    }
    const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
    if (small) {
      P.add(open, lin(0, -9, 0, 9, [[0, '#2a221a'], [1, '#463a2c']]), true);
      P.detail(ell(3, -3.6, 3.6, 3.4), '#ffffff', { clip: open });
      return;
    }
    P.add(open, lin(0, -9, 0, 9, [[0, mixHex(WHITE, '#d8e0c0', 0.5)], [1, WHITE]]), true);
    const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: S.ir, drop: 0.04 });
    const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
    P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, IR.dk], [0.4, IR.mid], [0.76, IR.base], [1, IR.lt]]), { clip: open });
    P.detail(ell(ia.x, ia.y + ia.ry * 0.5, ia.rx * 0.78, ia.ry * 0.4), rgba(IR.lt, 0.6), { clip: [open, iris], blur: 0.8 });
    for (let k = 0; k < 12; k++) {
      const an = (k / 12) * TAU + 0.3;
      const at = (r) => [ia.x + Math.cos(an) * ia.rx * r, ia.y + Math.sin(an) * ia.ry * r];
      P.stroke([at(0.55), at(0.9)], rgba(IR.lt, 0.12 + (Math.sin(an) > 0 ? 0.16 : 0)), 0.32, { clip: [open, iris] });
    }
    P.detail(iris, 'rgba(0,0,0,0)', { clip: open, stroke: IR.ring, slw: 0.7 });
    if (S.pupil) P.detail(ell(ia.x, ia.y, ia.rx * 0.48, ia.ry * 0.5), IR.pupil, { clip: open });
    P.detail(poly(ribbon(g.top, () => 4.4, { n: 1 })), rgba(IR.ring, 0.3), { clip: open, blur: 0.7 });
    const gx = ia.x + ia.rx * 0.3;
    const gy = ia.y - ia.ry * 0.36;
    if (S.glint === 'stars') {
      P.detail(ell(gx, gy, ia.rx * 0.34, ia.ry * 0.3, -0.4), '#ffffff', { clip: open });
      P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.42, ia.rx * 0.14, ia.rx * 0.14), rgba('#ffffff', 0.9), { clip: open });
      for (const [dx, dy, r] of [[-0.42, -0.3, 0.06], [0.12, 0.3, 0.05], [0.5, 0.18, 0.045]]) P.detail(ell(ia.x + ia.rx * dx, ia.y + ia.ry * dy, ia.rx * r, ia.rx * r), rgba('#fff3c0', 0.85), { clip: open });
    } else if (S.glint === 'ring') {
      // a curved ring of a glint, a cup's rim catching the light
      const rim = cr([[gx - ia.rx * 0.36, gy + ia.ry * 0.06], [gx - ia.rx * 0.1, gy - ia.ry * 0.2], [gx + ia.rx * 0.22, gy - ia.ry * 0.12], [gx + ia.rx * 0.36, gy + ia.ry * 0.12]], false, 4);
      P.detail(poly(ribbon(rim, (u) => 1.3 * Math.sin(Math.PI * clamp(u, 0.05, 0.95)) + 0.3, { n: 3 })), '#ffffff', { clip: open });
      P.detail(ell(gx, gy + ia.ry * 0.12, ia.rx * 0.1, ia.rx * 0.1), '#ffffff', { clip: open });
      P.detail(ell(ia.x - ia.rx * 0.38, ia.y + ia.ry * 0.42, ia.rx * 0.12, ia.rx * 0.12), rgba('#ffffff', 0.85), { clip: open });
    } else {
      P.detail(ell(gx, gy, ia.rx * 0.28, ia.ry * 0.24), '#ffffff', { clip: open });
      P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.4, ia.rx * 0.12, ia.rx * 0.12), rgba('#ffffff', 0.8), { clip: open });
    }
    P.detail(poly(ribbon(g.top, (u) => 0.6 + u * 0.8, { n: 3, caps: false })), '#2a2018');
  }, { out: OUT, lw: 1.6 });
}

// Its expressions: the big eyes' look, lid or shut; the mouth; blush.
export const EXPR = {
  calm: { eye: { look: [0.15, 0.05] }, mouth: 'w', blush: 0.7 },
  // (walking: looking about as it goes, ahead, down at its step, up)
  peek1: { eye: { look: [0.55, 0.05] }, mouth: 'w', blush: 0.7 },
  peek2: { eye: { look: [0.3, 0.35] }, mouth: 'w', blush: 0.7 },
  peek3: { eye: { look: [0.2, -0.3] }, mouth: 'flat', blush: 0.7 },
  // (blowing its bubble: puffed up first, then blowing)
  puff: { eye: { look: [0.3, 0.05], lid: 0.3 }, mouth: 'flat', blush: 1.5 },
  blow: { eye: { look: [0.5, 0.05], lid: 0.15 }, mouth: 'o', blush: 1.2 },
  blink: { eye: { close: 1 }, mouth: 'w', blush: 0.7 },
  focus: { eye: { look: [0.5, 0.1], lid: 0.22 }, mouth: 'flat', blush: 0.6 },
  happy: { eye: { close: 1 }, mouth: 'o', blush: 1.2 },
  whisk: { eye: { look: [0.4, 0.05], lid: 0.1 }, mouth: 'o', blush: 1 },
  ouch: { eye: { close: 1 }, mouth: 'o', blush: 0.8 },
};
export const FACES = Object.keys(EXPR);
