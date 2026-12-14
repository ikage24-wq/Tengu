// The Nightlight Octopus's face (2026-12-14, a new monster for the Crystal Cave's Turtle Lake in the Geode Turtle's
// slot): her eyes painted with the bosses' fine painting kit (render/bossart/kit.js), each a piece set on the front of
// her head where the rig says (base.js drawFace); the designs on a switch for the player to pick from, shown side by
// side by the studio's `styles` sheet.
// Who she is: a shy little octopus who's scared of the dark, so she wears a jar of glow-worms on her head as a
// nightlight. Her eyes catch its warm light.
//   EYE    her eyes: three on the switch
import { cr, poly, ribbon, rgba, mixHex, lin, ell, piece, clamp } from '../bossart/kit.js';
import { eyeGeom, irisAt } from '../bossart/face.js';

export const EYE_STYLES = {
  A: { label: 'A  big and worried: tall round eyes, a plum iris, the jar\'s warm light caught in each' },
  B: { label: 'B  puppy: soft downturned eyes, glossy and a little teary along the bottom' },
  C: { label: 'C  starry: nearly all iris, deep plum, little glow-worm sparkles in it' },
};
export const EYE = { style: 'C' };

const OUT = '#4a2a40';
const WHITE = '#fffaf6';
// (each design's iris: darkest at the top under the lid, warming toward the bottom where the jar's light falls)
const IRIS = {
  A: { ring: '#24121f', dk: '#2e1828', mid: '#46243c', base: '#6a3656', lt: '#c07a8e' },
  B: { ring: '#2a1418', dk: '#3a1e22', mid: '#5a2e32', base: '#8a4a48', lt: '#d49a82' },
  C: { ring: '#1c0e1e', dk: '#2a1430', mid: '#40204a', base: '#5c2e68', lt: '#a46aa8' },
};
const GLOW = '#ffe68a';

// An eye, in units: about radius 10 round the origin; sp: { look, lid, close }.
export function eyePiece(sp = {}) {
  const st = EYE.style;
  const key = `no:eye:${st}:${sp.close ?? 0}:${sp.lid ?? 0}:${(sp.look ?? [0, 0]).join(',')}`;
  return piece(key, [-14, -14, 14, 14], (P) => {
    const fam = st === 'B' ? 'tareme' : st === 'C' ? 'round' : 'wide';
    const [w, h] = st === 'A' ? [17, 21] : st === 'B' ? [19, 18] : [19, 20];
    const g = eyeGeom(fam, 0, 0, w, h, -1, { lid: clamp(sp.lid ?? 0, 0, 0.9), close: sp.close ?? 0, bot: 0 });
    if ((sp.close ?? 0) > 0.9) {
      P.add(poly(ribbon(cr(g.top, false, 4), () => 1.4, { n: 3 })), OUT);
      return;
    }
    const I = IRIS[st] ?? IRIS.A;
    const open = poly(cr([...g.top, ...g.bot.slice(1, -1)], true, 5));
    P.add(open, lin(0, -10, 0, 10, [[0, mixHex(WHITE, '#f2d6d6', 0.55)], [1, WHITE]]), true);
    const big = st === 'C' ? [0.9, 0.9] : st === 'B' ? [0.66, 0.74] : [0.7, 0.68];
    const ia = irisAt(g, { look: sp.look ?? [0, 0] }, { r: big, drop: 0.05 });
    const iris = ell(ia.x, ia.y, ia.rx, ia.ry);
    P.detail(iris, lin(ia.x, ia.y - ia.ry, ia.x, ia.y + ia.ry, [[0, I.dk], [0.4, I.mid], [0.78, I.base], [1, I.lt]]), { clip: open });
    // (the jar's warm light, low in the iris)
    P.detail(ell(ia.x, ia.y + ia.ry * 0.52, ia.rx * 0.72, ia.ry * 0.36), rgba(GLOW, st === 'C' ? 0.35 : 0.5), { clip: [open, iris], blur: 0.9 });
    // (the pupil, soft)
    if (st !== 'C') P.detail(ell(ia.x, ia.y - ia.ry * 0.05, ia.rx * 0.46, ia.ry * 0.5), rgba(I.ring, 0.75), { clip: [open, iris], blur: 0.5 });
    P.detail(iris, 'rgba(0,0,0,0)', { clip: open, stroke: I.ring, slw: 0.7 });
    // (the lid's shadow across the top of the eye)
    P.detail(poly(ribbon(g.top, () => 4.6, { n: 1 })), rgba(I.ring, 0.3), { clip: open, blur: 0.7 });
    // (the shines: a big one up, the jar's little warm one down)
    P.detail(ell(ia.x + ia.rx * 0.32, ia.y - ia.ry * 0.38, ia.rx * 0.34, ia.ry * 0.28, -0.4), '#ffffff', { clip: open });
    P.detail(ell(ia.x - ia.rx * 0.36, ia.y + ia.ry * 0.4, ia.rx * 0.15, ia.rx * 0.15), rgba(st === 'A' ? '#fff3c0' : '#ffffff', 0.95), { clip: open });
    if (st === 'C') {
      // (glow-worm sparkles in the iris)
      for (const [u, v, r] of [[-0.42, -0.1, 0.09], [0.4, 0.3, 0.07], [0.05, 0.55, 0.06], [-0.2, -0.5, 0.05]])
        P.detail(ell(ia.x + ia.rx * u, ia.y + ia.ry * v, ia.rx * r, ia.rx * r), rgba(GLOW, 0.95), { clip: [open, iris] });
    }
    if (st === 'B') {
      // (teary: a glossy line of water along the bottom lid)
      P.detail(poly(ribbon(g.bot.slice(1, -1), (u) => 0.9 + Math.sin(u * Math.PI) * 0.9, { n: 3, caps: false })), rgba('#ffffff', 0.85), { clip: open, blur: 0.3 });
    }
    // (the top lid's line, heavier toward the outer corner)
    P.detail(poly(ribbon(g.top, (u) => 0.6 + u * 0.9, { n: 3, caps: false })), '#3a1a2e');
  }, { out: OUT, lw: 1.6 });
}

// Her expressions: the eyes' look, lid or shut; brows (worry: how far their inner ends lift); the mouth; blush.
export const EXPR = {
  calm: { eye: { look: [0.2, 0.05] }, worry: 1, mouth: 'wobble', blush: 0.7 },
  blink: { eye: { close: 1 }, worry: 1, mouth: 'wobble', blush: 0.7 },
  peek1: { eye: { look: [0.55, 0.05] }, worry: 1, mouth: 'wobble', blush: 0.7 },
  peek2: { eye: { look: [-0.35, 0.1] }, worry: 1.2, mouth: 'wobble', blush: 0.7 },
  scared: { eye: { look: [0, 0] }, worry: 1.6, mouth: 'o', blush: 0.5 },
  // (her idle acts: looking up at her jar, looking back over her shoulder)
  up: { eye: { look: [0.1, -0.65] }, worry: 1.4, mouth: 'wobble', blush: 0.6 },
  back: { eye: { look: [-0.85, 0.05] }, worry: 1.6, mouth: 'o', blush: 0.5 },
  happy: { eye: { close: 1 }, worry: 0.2, mouth: 'smile', blush: 1.2 },
  ouch: { eye: { close: 1 }, worry: 1.6, mouth: 'o', blush: 0.8 },
};
export const FACES = Object.keys(EXPR);
