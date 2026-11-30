// The snowfields' generators (docs/library.md): quiet, white, soft. Its palette (made the Colours tool's way from its
// key colours: snow white, ice blue, a blush pink, and the pines, woods, reds and golds that go with them), its prop
// families (snow-laden pines and firs, snowmen, sleds, igloos, ice sculptures, a frozen pond's edge, icicles, snow
// lanterns, a log cabin, and things from any time: a hot cocoa cart, a vending machine, a snowmobile...), the saved
// picks, its backgrounds and its effects. Every family drafts from a seed (the same seed, the same piece; never
// Math.random); its spring look is the thaw, and anything lit has its night look.
import { family, paletteOf, crescentPts, pine, rock, bush, drift, snowCap, snowBand, icicles, lump, tuft, crystal, post, plank, windowAt, flag, glass, halo, glowAt, flame, glint, starShape, wheel, rope, knob, edge, rrect, archPts, oval, arc, spine, ribbonOf, sag, heartPts, starPts, sparklePts, puffPts, lumpPts, unionPts, leafPts, shift, turn, lerp, LIT, LIT_CORE, WARM, TAU, DEG } from './kit.js';
import { peaks, snowHills, pineRow, frozenLake, snowGround, hamlet, clouds, veil, auroraLamps, frame, skies, bgSet, COLD_LIGHTS } from './kitbg.js';
import { fxOf, VIEW } from './kitfx.js';

export const THEME = 'snowfields';
export const PALETTE = paletteOf('snowfields', {
  snow: [214, 0.34, 0.66],
  ice: [196, 0.78, 0.58],
  blush: [340, 0.62, 0.66],
  pine: [166, 0.34, 0.42],
  wood: [24, 0.42, 0.5],
  red: [354, 0.66, 0.56],
  gold: [42, 0.82, 0.6],
  stone: [28, 0.12, 0.56],
  cloth: [252, 0.44, 0.62],
  carrot: [22, 0.86, 0.58],
  mint: [112, 0.42, 0.55],
  deep: [232, 0.36, 0.44],
  teal: [170, 0.56, 0.5],
});
const SN = 'snowfields_snow';
const ICE = 'snowfields_ice';
const PINK = 'snowfields_blush';
const PN = 'snowfields_pine';
const WD = 'snowfields_wood';
const RED = 'snowfields_red';
const GOLD = 'snowfields_gold';
const ST = 'snowfields_stone';
const CL = 'snowfields_cloth';
const CAR = 'snowfields_carrot';
const MINT = 'snowfields_mint';
const DEEP = 'snowfields_deep';
const TEAL = 'snowfields_teal';
const COAL = '#4c3f58';
const { round, max, min, sin, cos, PI, abs } = Math;
const fam = (id, name, cat, def, draw) => family(THEME, { id, name, cat, ...def }, draw);

// ---------- shared bits of this theme ----------
// A snowman's face on a head round (x, y), R across: coal eyes with a light in them, rosy cheeks, a carrot nose, a
// smile.
function snowFace(add, x, y, R, { look = 1, smile = 1 } = {}) {
  for (const sd of [-1, 1]) {
    add({ name: 'Eye', type: 'ellipse', e: { cx: x + sd * R * 0.34 + look * R * 0.06, cy: y - R * 0.12, rx: R * 0.11, ry: R * 0.14 }, color: COAL, flat: true, outline: false });
    add({ name: 'Eye light', type: 'ellipse', e: { cx: x + sd * R * 0.34 + look * R * 0.06 - R * 0.035, cy: y - R * 0.17, rx: R * 0.04, ry: R * 0.04 }, color: '#ffffff', flat: true, outline: false });
    add({ name: 'Cheek', type: 'ellipse', e: { cx: x + sd * R * 0.52, cy: y + R * 0.14, rx: R * 0.17, ry: R * 0.11 }, ramp: PINK, tone: 0.6, flat: true, alpha: 0.55, blur: 0.8, outline: false });
  }
  const nx = x + look * R * 0.08;
  const L = R * 0.85;
  add({ name: 'Carrot nose', type: 'path', pts: [[nx - 0.4, y - R * 0.1], [nx + look * L, y + R * 0.06], [nx - 0.4, y + R * 0.2]], sharp: [1], ramp: CAR, tone: 0.75, shade: 0.5, rim: 0.4, gloss: 0.3, cast: 0.45 });
  add({ name: 'Smile', type: 'line', pts: arc(x, y + R * 0.2, R * 0.3, R * 0.22 * smile, 25, 155, 6), color: COAL, w: max(0.8, R * 0.1), taper: true });
}
// A little five-petalled flower (a crown's, a spring tuft's).
function flower(add, x, y, rr, ramp, mid = GOLD) {
  const st = starPts(x, y, rr, rr * 0.55, 5, -90);
  add({ name: 'Flower', type: 'path', pts: st.pts, ramp, tone: 0.4, shade: 0.4, rim: 0.5, gloss: 0.2, cast: 0.3 });
  add({ name: 'Flower middle', type: 'ellipse', e: { cx: x, cy: y, rx: rr * 0.32, ry: rr * 0.32 }, ramp: mid, tone: 0.5, shade: 0.3, gloss: 0.4 });
}
// An ice block (a plinth): its front, its lit top, a facet, snow on its top edge.
function iceBlock(add, r, x, y, w, h, { snow = true } = {}) {
  const b = add({ name: 'Ice block', type: 'path', pts: rrect(x - w / 2, y - h, x + w / 2, y + 0.4, 1.6), ramp: ICE, tone: 0.55, shade: 0.5, rim: 0.65, gloss: 0.55, cast: 0.3 });
  add({ name: 'Block facet', type: 'path', pts: [[x - w / 2, y - h * 0.3], [x - w * 0.1, y - h], [x + w * 0.12, y - h], [x - w / 2, y + h * 0.12]], color: '#ffffff', flat: true, alpha: 0.28, outline: false, clip: b.id });
  add({ name: 'Frost line', type: 'line', pts: [[x + w * 0.18, y - h * 0.72], [x + w * 0.3, y - h * 0.45], [x + w * 0.22, y - h * 0.2]], ramp: ICE, tone: 1.6, w: 0.7, taper: true, clip: b.id });
  if (snow) snowCap(add, r, edge(x - w / 2 + 0.6, x + w / 2 - 0.6, y - h, 5), { th: 2.2, ramp: SN, drips: 1 });
  return b;
}

export const FAMILIES = [
  // ---- trees and plants ----
  fam('pine', 'Snowy pine', 'Trees', { main: PN, accent: SN, spec: { h: [88, 124], w: [0.5, 0.62], tiers: [4, 5], lean: [-1, 1] }, seasons: ['spring'], tags: ['evergreen', 'shade', 'tree'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const w = q.h * q.w;
    pine(add, r, { h: q.h, w, tiers: round(q.tiers), ramp: PN, snowRamp: SN, trunkRamp: WD, snow: spring ? 0.32 : 1, lean: q.lean });
    if (spring) {
      tuft(add, r2, { x: -w * 0.22, w: 14, h: 7, ramp: MINT });
      tuft(add, r2, { x: w * 0.2, w: 12, h: 6, ramp: MINT });
      drift(add, r2, { x: w * 0.02, w: w * 0.36, h: 2.6, ramp: SN });
    } else drift(add, r2, { x: 0, w: w * 0.8, h: 5, ramp: SN });
    return { moves: { kind: 'sway', amount: 0.12 } };
  }),
  fam('holly', 'Holly bush', 'Bushes', { main: PN, accent: RED, spec: { w: [32, 42], h: [0.62, 0.76], tilt: [-20, 20] }, tags: ['berries', 'hide', 'bush'] }, (k) => {
    const { add, r, q } = k;
    const w = q.w;
    const h = w * q.h;
    const body = add({ name: 'Holly bush', type: 'path', pts: puffPts(r, 0, -h * 0.46, w, h * 0.92, { base: 0.5, lift: 0.3 }), ramp: PN, tone: 1.5, shade: 0.7, rim: 0.35, texture: 'leaves', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Underside', type: 'ellipse', e: { cx: w * 0.06, cy: -h * 0.1, rx: w * 0.56, ry: h * 0.3 }, ramp: PN, tone: 2.6, shade: 0, alpha: 0.4, blur: 1.6, outline: false, clip: body.id });
    // glossy spiky leaves on its face, the upper ones lit
    for (const [fx, fy] of [[-0.3, 0.5], [0.04, 0.72], [0.3, 0.52], [-0.12, 0.3], [0.2, 0.26], [-0.4, 0.22]]) {
      const x = fx * w;
      const y = -fy * h;
      const a = -90 + fx * 120 + q.tilt + r.range(-25, 25);
      const lf = add({ name: 'Holly leaf', type: 'path', pts: leafPts(x, y, r.range(8, 10), 3.8, a, r.range(-0.6, 0.6)), sharp: [0, 1, 2, 3, 4, 5, 6, 7], ramp: PN, tone: 0.75 + (1 - fy) * 0.5, shade: 0.5, rim: 0.5, gloss: 0.45, cast: 0.35 });
      add({ name: 'Midrib', type: 'line', pts: [[x, y], [x + cos(a * DEG) * 7, y + sin(a * DEG) * 7]], ramp: PN, tone: 2.2, w: 0.5, taper: true, clip: lf.id });
    }
    for (const [fx, fy] of [[-0.12, 0.5], [0.22, 0.4]]) {
      for (const [dx, dy] of [[0, 0], [2.9, 0.9], [1.2, 2.6]]) add({ name: 'Berry', type: 'ellipse', e: { cx: fx * w + dx, cy: -fy * h + dy, rx: 1.8, ry: 1.8 }, ramp: RED, tone: 0.75, shade: 0.45, rim: 0.45, gloss: 0.7, cast: 0.45 });
    }
    lump(add, r, -w * 0.12, -h * 0.86, w * 0.27, 3.4, { ramp: SN, tone: 0.1 });
    lump(add, r, w * 0.24, -h * 0.74, w * 0.19, 2.8, { ramp: SN, tone: 0.12 });
    drift(add, r, { w: w * 0.9, h: 3.5, ramp: SN });
    return { moves: { kind: 'bend', amount: 0.25 } };
  }),
  // ---- snow friends ----
  fam('snowman', 'Snowman', 'Snow friends', { main: SN, accent: RED, spec: { size: [0.95, 1.12], hat: ['top', 'bucket', 'beanie'], scarf: [RED, CL, TEAL, PINK], arms: ['up', 'wave', 'down'], mitts: [true, false], look: [-1, 1] }, seasons: ['spring'], tags: ['snowman', 'friend', 'build'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const s = q.size;
    const R1 = 13 * s;
    const R2 = 9.8 * s;
    const R3 = 7.8 * s;
    const look = q.look < 0 ? -1 : 1;
    if (spring) add({ name: 'Puddle', type: 'ellipse', e: { cx: 0, cy: 0.6, rx: R1 * 1.5, ry: 2.6 }, ramp: ICE, tone: 0.5, shade: 0.2, rim: 0.5, gloss: 0.6 });
    const ball = (cx, cy, R, name) => add({ name, type: 'path', pts: lumpPts(r, cx, cy, R, R * 0.94, 0.03, 16), ramp: SN, tone: 0.2, shade: 0.55, rim: 0.6, gloss: 0.16, cast: 0.5 });
    const y1 = -R1 * 0.92;
    const y2 = y1 - R1 * 0.8 - R2 * 0.78;
    const y3 = y2 - R2 * 0.8 - R3 * 0.8;
    ball(0, y1, R1, 'Bottom snowball');
    // (twig arms rooted inside the middle ball)
    const armAng = { up: [-150, -30], wave: [-160, -55], down: [160, 20] }[q.arms];
    for (const [i, sd] of [-1, 1].entries()) {
      const sp = spine(sd * R2 * 0.55, y2 - R2 * 0.05, 17 * s, armAng[i], sd * 18, 5);
      add({ name: 'Twig arm', type: 'path', pts: ribbonOf(sp, 2.4, 0.9), sharp: [5], ramp: WD, tone: 1.5, shade: 0.5, rim: 0.3 });
      const [fx, fy] = sp[3];
      add({ name: 'Twig', type: 'path', pts: ribbonOf(spine(fx, fy, 5.5 * s, armAng[i] + sd * 45, 0, 3), 1.2, 0.5), sharp: [3], ramp: WD, tone: 1.5, shade: 0.4 });
      if (q.mitts) {
        const [mx, my] = sp[5];
        add({ name: 'Mitten', type: 'path', pts: lumpPts(r, mx, my, 2.8 * s, 3.2 * s, 0.05, 10), ramp: q.scarf, tone: 0.8, shade: 0.5, rim: 0.4, texture: 'weave', seed: 7 + i, cast: 0.3 });
        add({ name: 'Thumb', type: 'ellipse', e: { cx: mx - sd * 2.4 * s, cy: my + 0.6, rx: 1.3 * s, ry: 1.7 * s, a: sd * 30 }, ramp: q.scarf, tone: 0.9, shade: 0.4 });
      }
    }
    ball(0, y2, R2, 'Middle snowball');
    for (const t of [0.28, 0.62]) add({ name: 'Button', type: 'ellipse', e: { cx: look * 0.6, cy: y2 - R2 * 0.3 + t * R2, rx: 1.35 * s, ry: 1.35 * s }, ramp: q.hat === 'top' ? 'plum' : WD, tone: 1.4, shade: 0.4, rim: 0.3, gloss: 0.5, cast: 0.4 });
    const hx = look * 0.8;
    ball(hx, y3, R3, 'Head');
    snowFace(add, hx, y3 + R3 * 0.08, R3, { look });
    // scarf round the neck, its tail hanging down the front
    const ny = y3 + R3 * 0.82;
    add({ name: 'Scarf tail', type: 'path', pts: [...ribbonOf(spine(hx - look * R3 * 0.35, ny + 1, 12 * s, 90 - look * 12, look * 10, 4), 4.2 * s, 3.6 * s)], ramp: q.scarf, tone: 0.95, shade: 0.55, rim: 0.4, texture: 'weave', seed: 11, cast: 0.45 });
    add({ name: 'Scarf', type: 'path', pts: [[hx - R3 * 1.02, ny - 1.4], [hx, ny - 2.6], [hx + R3 * 1.02, ny - 1.4], [hx + R3 * 0.96, ny + 2.6], [hx, ny + 3.4], [hx - R3 * 0.96, ny + 2.6]], ramp: q.scarf, tone: 0.8, shade: 0.55, rim: 0.5, texture: 'weave', seed: 12, cast: 0.45 });
    // the hat
    const ty = y3 - R3 * 0.62;
    if (q.hat === 'top') {
      add({ name: 'Hat brim', type: 'path', pts: rrect(hx - R3 * 1.05, ty - 1.2, hx + R3 * 1.05, ty + 1.4, 1.2), ramp: DEEP, tone: 1.2, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
      const c = add({ name: 'Top hat', type: 'path', pts: rrect(hx - R3 * 0.66, ty - R3 * 1.3, hx + R3 * 0.66, ty, 1.2), ramp: DEEP, tone: 1.1, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.35 });
      add({ name: 'Hat band', type: 'path', pts: rrect(hx - R3 * 0.7, ty - R3 * 0.42, hx + R3 * 0.7, ty - R3 * 0.12, 0.5), ramp: RED, tone: 0.8, shade: 0.4, rim: 0.4, clip: c.id });
      add({ name: 'Holly sprig', type: 'path', pts: leafPts(hx + R3 * 0.3, ty - R3 * 0.3, 4.4, 1.8, -35), sharp: [0, 4], ramp: PN, tone: 0.9, shade: 0.4, gloss: 0.3 });
    } else if (q.hat === 'bucket') {
      const b = add({ name: 'Bucket hat', type: 'path', pts: [[hx - R3 * 0.9, ty + 0.6], [hx - R3 * 0.68, ty - R3 * 1.05], [hx + R3 * 0.68, ty - R3 * 1.05], [hx + R3 * 0.9, ty + 0.6]], sharp: [0, 1, 2, 3], ramp: TEAL, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.4 });
      for (const f of [0.25, 0.7]) add({ name: 'Bucket rib', type: 'line', pts: [[hx - R3, ty - R3 * 1.05 * f], [hx + R3, ty - R3 * 1.05 * f]], ramp: TEAL, tone: 1.7, w: 0.8, clip: b.id });
      add({ name: 'Bucket handle', type: 'line', pts: arc(hx, ty - R3 * 0.4, R3 * 0.98, R3 * 0.7, 10, 170, 8), ramp: 'iron', tone: 1.4, w: 0.9 });
    } else {
      const d = add({ name: 'Beanie', type: 'path', pts: [...arc(hx, ty + 1.2, R3 * 1.02, R3 * 1.05, 180, 360, 12)], ramp: q.scarf, tone: 0.85, shade: 0.55, rim: 0.5, texture: 'weave', seed: 13, cast: 0.35 });
      add({ name: 'Beanie cuff', type: 'path', pts: rrect(hx - R3 * 1.08, ty - 1.6, hx + R3 * 1.08, ty + 2.6, 1.4), ramp: q.scarf, tone: 1.1, shade: 0.5, rim: 0.5, texture: 'stripes', seed: 14, cast: 0.3 });
      lump(add, r, hx + look * 1.5, ty - R3 * 1.02, 2.9 * s, 2.6 * s, { ramp: 'cream', tone: 0.3, name: 'Pom-pom' });
      void d;
    }
    if (spring) {
      for (const [i, t] of [-0.6, -0.2, 0.25].entries()) flower(add, hx + t * R3 * 1.3, ty - (q.hat === 'top' ? R3 * 0.2 : 0.4) + abs(t) * 1.2, 2.3, [PINK, 'butter', CL][i % 3]);
      tuft(add, r2, { x: -R1 * 0.8, w: 9, h: 5, ramp: MINT });
    } else drift(add, r2, { w: R1 * 2.6, h: 3.4, ramp: SN });
    return { contact: { w: round(R1 * 2.2), a: 0.22 } };
  }),
  // ---- shelters ----
  fam('igloo', 'Igloo', 'Igloos', { main: SN, accent: ICE, spec: { w: [66, 82], h: [0.46, 0.56], door: [-0.6, 0.6], extra: ['flag', 'lantern', 'chimney'] }, night: true, tags: ['shelter', 'home', 'door', 'enter'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const H = W * q.h;
    const dome = add({ name: 'Dome', type: 'path', pts: [[-W / 2, 0.5], ...arc(0, 0.5, W / 2, H, 180, 360, 18), [W / 2, 0.5]], sharp: [0, 20], ramp: SN, tone: 0.25, shade: 0.6, rim: 0.6, gloss: 0.12, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Dome shade', type: 'ellipse', e: { cx: W * 0.16, cy: -H * 0.12, rx: W * 0.5, ry: H * 0.5 }, ramp: SN, tone: 1.6, shade: 0, alpha: 0.28, blur: 2, outline: false, clip: dome.id });
    add({ name: 'Top light', type: 'ellipse', e: { cx: -W * 0.16, cy: -H * 0.8, rx: W * 0.2, ry: H * 0.14 }, color: '#ffffff', flat: true, alpha: 0.45, blur: 1.6, outline: false, clip: dome.id });
    if (q.extra === 'chimney') {
      const cx = W * 0.22;
      const cy = -H * 0.86;
      add({ name: 'Stovepipe', type: 'path', pts: rrect(cx - 2.6, cy - 12, cx + 2.6, cy + 4, 1), ramp: 'iron', tone: 1, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.35 });
      add({ name: 'Pipe cap', type: 'path', pts: rrect(cx - 4, cy - 14.6, cx + 4, cy - 11.4, 1), ramp: 'iron', tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.4, cast: 0.3 });
      snowCap(add, r, edge(cx - 4, cx + 4, cy - 14.6, 4), { th: 1.8, ramp: SN, drips: 0 });
    } else if (q.extra === 'flag') {
      flag(add, r, { x: -W * 0.08, y: -H + 1, h: 16, w: 10, fh: 7, cloth: RED, pole: WD, kind: 'pennant', wave: 1.2 });
    }
    // the tunnel and its door
    const dx = q.door * W * 0.2;
    const tw = W * 0.42;
    const th = H * 0.62;
    add({ name: 'Tunnel', type: 'path', pts: [[dx - tw / 2, 0.6], ...arc(dx, 0.6, tw / 2, th, 180, 360, 12), [dx + tw / 2, 0.6]], sharp: [0, 14], ramp: SN, tone: 0.06, shade: 0.5, rim: 0.7, gloss: 0.15, edge: 0.45, texture: 'blocks', seed: r.int(1, 99), cast: 0.6 });
    const door = add({ name: night ? 'Doorway (lit)' : 'Doorway', type: 'path', pts: [[dx - tw * 0.28, 0.4], ...arc(dx, 0.4, tw * 0.28, th * 0.68, 180, 360, 10), [dx + tw * 0.28, 0.4]], sharp: [0, 12], ...(night ? { color: LIT, flat: true } : { ramp: DEEP, tone: 1.5, shade: 0.6 }) });
    if (night) {
      add({ name: 'Warm heart', type: 'ellipse', e: { cx: dx, cy: -th * 0.18, rx: tw * 0.18, ry: th * 0.3 }, color: LIT_CORE, flat: true, alpha: 0.8, blur: 1.6, outline: false, clip: door.id });
    } else add({ name: 'Inside shadow', type: 'ellipse', e: { cx: dx - tw * 0.06, cy: -th * 0.5, rx: tw * 0.3, ry: th * 0.3 }, ramp: DEEP, tone: 2.6, alpha: 0.4, blur: 1.4, outline: false, clip: door.id });
    let glow = [];
    if (q.extra === 'lantern') {
      const lx = dx + tw * 0.62;
      add({ name: 'Lantern stick', type: 'path', pts: rrect(lx - 0.9, -21, lx + 0.9, 0.5, 0.6), ramp: WD, tone: 1.3, shade: 0.5, rim: 0.4 });
      add({ name: 'Lantern cap', type: 'path', pts: [[lx - 4, -19.6], [lx, -23.4], [lx + 4, -19.6]], sharp: [0, 1, 2], ramp: RED, tone: 0.9, shade: 0.5, rim: 0.5, cast: 0.3 });
      const gl = glass(add, { type: 'path', pts: rrect(lx - 3.2, -19.6, lx + 3.2, -12.6, 1.4) }, { night, ramp: ICE, tone: 0.3, name: 'Lantern glass' });
      if (night) flame(add, lx, -13.6, 4.6, { clip: gl.id });
      add({ name: 'Lantern foot', type: 'path', pts: rrect(lx - 3.6, -12.8, lx + 3.6, -11.4, 0.6), ramp: RED, tone: 1.1, shade: 0.4 });
      if (night) {
        halo(add, lx, -16, 9);
        glow.push(glowAt(lx, -16, 50, WARM, 0.4, 0.15));
      }
    }
    if (night) {
      halo(add, dx, -th * 0.3, tw * 0.5, { a: 0.18 });
      glow.push(glowAt(dx, -th * 0.35, 90, WARM, 0.5, 0.1));
    }
    drift(add, r, { x: -W * 0.42, w: W * 0.36, h: 4.5, ramp: SN });
    drift(add, r, { x: W * 0.44, w: W * 0.3, h: 3.6, ramp: SN });
    return { glow, ...(night ? { moves: { kind: 'flicker', at: [round(dx), round(-th * 0.35)], amount: 0.1 } } : {}) };
  }),
  // ---- lamps ----
  fam('lamppost', 'Snowy lamp post', 'Lamps', { main: 'iron', accent: GOLD, spec: { h: [72, 86], wreath: [true, false], heads: [1, 2] }, night: true, tags: ['light', 'street', 'path'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    const two = q.heads > 1.5;
    add({ name: 'Base', type: 'path', pts: [[0, 0.4], [-6.6, 0.4], [-6.6, -2.4], [-4.4, -4.4], [-3.2, -10], [0, -10.6]], mirror: true, sharp: [1, 2], ramp: 'iron', tone: 1.15, shade: 0.6, rim: 0.45, gloss: 0.25 });
    add({ name: 'Pole', type: 'path', pts: rrect(-1.7, -H + 6, 1.7, -9, 1.2), ramp: 'iron', tone: 1.05, shade: 0.6, rim: 0.5, gloss: 0.3 });
    for (const y of [-H * 0.42, -H + 12]) add({ name: 'Ring', type: 'path', pts: rrect(-3, y - 1.4, 3, y + 1.4, 1.2), ramp: GOLD, tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.35 });
    snowCap(add, r, edge(-6.4, 6.4, -2.4, 6), { th: 2, ramp: SN, drips: 0 });
    const heads = two ? [-11, 11] : [0];
    const glow = [];
    if (two) {
      add({ name: 'Crossbar', type: 'path', pts: [[-13, -H + 8], [0, -H + 4], [13, -H + 8], [13, -H + 10.4], [0, -H + 6.6], [-13, -H + 10.4]], sharp: [0, 2, 3, 5], ramp: 'iron', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
      snowCap(add, r, [[-12, -H + 7.6], [-6, -H + 5.4], [0, -H + 3.6], [6, -H + 5.4], [12, -H + 7.6]], { th: 1.8, ramp: SN, drips: 1 });
    }
    for (const hx of heads) {
      const top = two ? -H + 11 : -H - 2;
      const hy = two ? top + 1 : top;
      if (two) rope(add, [[hx, -H + 9.6], [hx, hy + 1]], { ramp: 'iron', tone: 1.6, w: 0.8, name: 'Hook' });
      const cupY = hy + 15;
      const gl = glass(add, { type: 'path', pts: [[hx - 4.4, hy + 3], [hx + 4.4, hy + 3], [hx + 3.4, cupY], [hx - 3.4, cupY]], sharp: [0, 1, 2, 3] }, { night, ramp: ICE, tone: 0.3, name: 'Lamp glass' });
      if (night) {
        flame(add, hx, cupY - 2.4, 6.4, { clip: gl.id });
      }
      add({ name: 'Glass bar', type: 'line', pts: [[hx, hy + 3], [hx, cupY]], ramp: 'iron', tone: 1.6, w: 0.8, clip: gl.id });
      add({ name: 'Lamp cup', type: 'path', pts: rrect(hx - 4.2, cupY - 0.4, hx + 4.2, cupY + 2.2, 1), ramp: 'iron', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3 });
      add({ name: 'Lamp roof', type: 'path', pts: [[hx - 6.4, hy + 3.4], [hx - 2, hy - 2.6], [hx + 2, hy - 2.6], [hx + 6.4, hy + 3.4]], sharp: [0, 3], ramp: 'iron', tone: 0.95, shade: 0.55, rim: 0.5, gloss: 0.35, cast: 0.4 });
      add({ name: 'Finial', type: 'ellipse', e: { cx: hx, cy: hy - 4, rx: 1.7, ry: 1.7 }, ramp: GOLD, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.6 });
      snowCap(add, r, [[hx - 6, hy + 2.6], [hx - 3.4, hy - 0.6], [hx, hy - 2.2], [hx + 3.4, hy - 0.6], [hx + 6, hy + 2.6]], { th: 2.2, ramp: SN, drips: 1 });
      if (night) {
        halo(add, hx, cupY - 5, 12);
        glow.push(glowAt(hx, cupY - 5, 80, WARM, 0.5, 0.15));
      }
    }
    if (q.wreath) {
      const wy = -H * 0.62;
      add({ name: 'Wreath', type: 'line', pts: [...arc(0, wy, 5.2, 5.2, 0, 360, 16)], ramp: PN, tone: 1, w: 3.6 });
      add({ name: 'Wreath light', type: 'line', pts: [...arc(0, wy, 5.6, 5.6, 190, 290, 6)], ramp: PN, tone: 0.3, w: 1.2, alpha: 0.8 });
      for (const [dx, dy] of [[-3.6, -3.6], [4.2, -2.4]]) add({ name: 'Berry', type: 'ellipse', e: { cx: dx, cy: wy + dy, rx: 1.3, ry: 1.3 }, ramp: RED, tone: 0.8, shade: 0.4, gloss: 0.6 });
      add({ name: 'Bow', type: 'path', pts: [[0, wy + 4.6], [-4.4, wy + 2.4], [-4.6, wy + 6.8], [0, wy + 5.2], [4.6, wy + 6.8], [4.4, wy + 2.4]], sharp: [0, 3], ramp: RED, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
      add({ name: 'Bow tails', type: 'path', pts: [[-0.8, wy + 5], [-2.6, wy + 10.6], [-1, wy + 10], [0, wy + 5.6], [1, wy + 10], [2.6, wy + 10.6], [0.8, wy + 5]], sharp: [1, 2, 4, 5], ramp: RED, tone: 1, shade: 0.5, rim: 0.4 });
    }
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.15 } } : {}) };
  }),
  // ---- sleds ----
  fam('sled', 'Wooden sled', 'Sleds', { main: WD, accent: RED, spec: { len: [46, 58], curl: [5.5, 7.5], runner: [RED, 'iron', TEAL], cushion: [true, false] }, tags: ['ride', 'play', 'push'] }, (k) => {
    const { add, r, q } = k;
    const L = q.len;
    const c = q.curl;
    const x0 = -L / 2;
    const x1 = L / 2 - c;
    // a runner: along the snow, curling up and back at the front
    const runner = (dy, tone, name) => {
      const cl = [[x0, -2 + dy], [x0 + 3, -1.2 + dy], ...arc(x1, -1.2 - c + dy, c, c, 90, -100, 10)];
      return add({ name, type: 'path', pts: ribbonOf(cl, 2.3, 1.8), ramp: q.runner, tone, shade: 0.55, rim: 0.5, gloss: 0.45, cast: 0.35 });
    };
    runner(-3, 1.5, 'Far runner');
    for (const t of [0.12, 0.5, 0.82]) add({ name: 'Strut', type: 'path', pts: rrect(lerp(x0, x1, t) - 1.2, -9.4, lerp(x0, x1, t) + 1.2, -2.4, 0.6), ramp: WD, tone: 1.4, shade: 0.5, rim: 0.3 });
    const deck = add({ name: 'Deck', type: 'path', pts: [[x0 - 1.4, -9.2], [x1 + 2.6, -9.2], [x1 + 4.4, -13], [x0 + 1.6, -13]], sharp: [0, 1, 2, 3], ramp: WD, tone: 0.95, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.35 });
    for (const t of [0.33, 0.66]) add({ name: 'Slat gap', type: 'line', pts: [[x0, -13 + 3.8 * t], [x1 + 4, -13 + 3.8 * t]], ramp: WD, tone: 2.4, w: 0.6, clip: deck.id });
    add({ name: 'Deck edge', type: 'path', pts: rrect(x0 - 1.6, -9.6, x1 + 2.8, -7, 0.8), ramp: WD, tone: 1.35, shade: 0.5, rim: 0.4, texture: 'grain', seed: r.int(1, 99) });
    runner(0, 1.05, 'Runner');
    if (q.cushion) {
      lump(add, r, x0 + L * 0.32, -15.2, L * 0.2, 3.4, { ramp: RED, tone: 0.8, name: 'Cushion', texture: 'weave', cast: 0.4 });
      add({ name: 'Cushion button', type: 'ellipse', e: { cx: x0 + L * 0.32, cy: -15.6, rx: 1, ry: 0.8 }, ramp: RED, tone: 1.8, shade: 0.2 });
    }
    const tip = [x1 - c * 0.85, -1.2 - c * 1.5];
    rope(add, [tip, [x1 + c * 0.6, -c * 0.6], [x1 + c * 1.6, -2.2], [x1 + c * 2.6, -1.2], [x1 + c * 3.2, -2.6]], { ramp: 'cream', tone: 1.4, w: 1.2, name: 'Pull rope' });
    drift(add, r, { x: x0 + 4, w: 16, h: 3, ramp: SN });
    drift(add, r, { x: L * 0.1, w: 22, h: 2.6, ramp: SN });
    return { tags: ['sled'] };
  }),
  // ---- ice sculptures ----
  fam('icestar', 'Ice star', 'Ice sculptures', { main: ICE, accent: SN, spec: { s: [0.95, 1.12], tilt: [-12, 12] }, tags: ['ice', 'art', 'sparkle', 'star'] }, (k) => {
    const { add, r, q } = k;
    const s = q.s;
    iceBlock(add, r, 0, 0, 22 * s, 11 * s);
    const cy = -11 * s - 15 * s;
    const st = starPts(0, cy, 15 * s, 7.4 * s, 5, -90 + q.tilt);
    const star = add({ name: 'Ice star', type: 'path', pts: st.pts, sharp: st.sharp, ramp: ICE, tone: 0.32, shade: 0.5, rim: 0.7, gloss: 0.7, cast: 0.45 });
    const inner = starPts(-0.8, cy - 0.8, 9 * s, 4.4 * s, 5, -90 + q.tilt);
    add({ name: 'Star facet', type: 'path', pts: inner.pts, sharp: inner.sharp, color: '#ffffff', flat: true, alpha: 0.32, outline: false, clip: star.id });
    for (let i = 0; i < 5; i++) {
      const a = (-90 + q.tilt + i * 72) * DEG;
      add({ name: 'Star ridge', type: 'line', pts: [[0, cy], [cos(a) * 13 * s, cy + sin(a) * 13 * s]], ramp: ICE, tone: i < 2 ? 0 : 1.2, w: 0.7, taper: true, alpha: 0.8, clip: star.id });
    }
    glint(add, -5 * s, cy - 7 * s, 3.2);
    glint(add, 7 * s, cy + 3 * s, 2.2, { a: 0.7 });
    add({ name: 'Stand', type: 'path', pts: rrect(-2.4 * s, -11 * s - 3.2 * s, 2.4 * s, -11 * s + 0.4, 1), ramp: ICE, tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.5 });
    drift(add, r, { w: 30 * s, h: 3, ramp: SN });
    return { moves: { kind: 'breakable' } };
  }),
  // ---- cabins ----
  fam('cabin', 'Log cabin', 'Cabins', { main: WD, accent: SN, spec: { w: [98, 114], wins: [1, 2], chimney: [-1, 1], shutter: [RED, TEAL, CL] }, night: true, tags: ['home', 'door', 'enter', 'warm'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const Hw = W * 0.4;
    const Hr = W * 0.3;
    const rows = 6;
    const chX = q.chimney * W * 0.26;
    // chimney behind the roof
    add({ name: 'Chimney', type: 'path', pts: rrect(chX - 6, -Hw - Hr * 1.05, chX + 6, -Hw - Hr * 0.3, 1), ramp: ST, tone: 1.1, shade: 0.6, rim: 0.4, texture: 'blocks', seed: r.int(1, 99) });
    snowCap(add, r, edge(chX - 6.5, chX + 6.5, -Hw - Hr * 1.05, 4), { th: 2.6, ramp: SN, drips: 1 });
    // the gable's upright boards, then the log wall in front of them
    add({ name: 'Gable boards', type: 'path', pts: [[-W / 2 + 6, -Hw + 1], [0, -Hw - Hr * 0.8], [W / 2 - 6, -Hw + 1]], sharp: [0, 1, 2], ramp: WD, tone: 1.35, shade: 0.6, rim: 0.3, texture: 'grain', seed: r.int(1, 99) });
    const wall = add({ name: 'Log wall', type: 'path', pts: rrect(-W / 2 + 6, -Hw, W / 2 - 6, 0.4, 0.5), ramp: WD, tone: 1.1, shade: 0.6, rim: 0.3 });
    for (let i = 0; i < rows; i++) {
      const y = -((i + 1) * Hw) / rows;
      add({ name: 'Log', type: 'path', pts: rrect(-W / 2, y, W / 2, y + Hw / rows - 0.3, Hw / rows / 2), ramp: WD, tone: 0.95 + (i % 2) * 0.18, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99), clip: wall.id });
    }
    for (const sd of [-1, 1]) {
      const cs = Array.from({ length: rows }, (_, i) => ({ x: sd * (W / 2 - 3.4), y: -((i + 0.5) * Hw) / rows, r: Hw / rows / 2 + 0.45 }));
      add({ name: 'Log ends', type: 'path', pts: unionPts(cs, 72), ramp: 'oak', tone: 0.75, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4, cast: 0.35 });
    }
    // the door
    const dX = -W * 0.14;
    const dw = 14;
    const dh = Hw * 0.7;
    const door = add({ name: 'Door', type: 'path', pts: archPts(dX - dw / 2, -dh, dX + dw / 2, 0.4, 0.6), ramp: 'oak', tone: 1.25, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    add({ name: 'Door planks', type: 'line', pts: [[dX, -dh - 2], [dX, 0]], ramp: 'oak', tone: 2.3, w: 0.6, clip: door.id });
    knob(add, dX + 4.2, -dh * 0.42, 1.1, { ramp: GOLD });
    add({ name: 'Wreath', type: 'line', pts: arc(dX, -dh * 0.66, 3.4, 3.4, 0, 360, 14), ramp: PN, tone: 1, w: 2.4 });
    add({ name: 'Bow', type: 'ellipse', e: { cx: dX, cy: -dh * 0.66 + 3.4, rx: 1.6, ry: 1.1 }, ramp: RED, tone: 0.8, shade: 0.4, gloss: 0.4 });
    const glow = [];
    windowAt(add, r, { x: W * 0.2, y: -Hw * 0.55, w: 13, h: 11, frame: 'cream', glassRamp: ICE, night, shutters: q.shutter, snowRamp: SN });
    if (night) glow.push(glowAt(W * 0.2, -Hw * 0.55, 70, WARM, 0.45));
    if (q.wins > 1.5) {
      windowAt(add, r, { x: 0, y: -Hw - Hr * 0.36, w: 8, h: 8, frame: 'cream', glassRamp: ICE, night, arch: true, bars: 'v', sill: false });
      if (night) glow.push(glowAt(0, -Hw - Hr * 0.36, 40, WARM, 0.35));
    }
    // the roof: its eaves, deep snow on it, icicles under
    const roofPts = [[-W / 2 - 4, -Hw + 3], [0, -Hw - Hr], [W / 2 + 4, -Hw + 3], [W / 2 + 1, -Hw + 5.6], [0, -Hw - Hr + 4.4], [-W / 2 - 1, -Hw + 5.6]];
    add({ name: 'Roof', type: 'path', pts: roofPts, sharp: [0, 1, 2, 3, 4, 5], ramp: WD, tone: 1.5, shade: 0.55, rim: 0.4, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
    icicles(add, r, -W / 2 - 1, -W * 0.28, -Hw + 5.4, { len: 8, ramp: ICE });
    icicles(add, r, W * 0.28, W / 2 + 1, -Hw + 5.4, { len: 8, ramp: ICE });
    const slope = (t) => [lerp(-W / 2 - 4, 0, t), lerp(-Hw + 3, -Hw - Hr, t)];
    const slope2 = (t) => [lerp(0, W / 2 + 4, t), lerp(-Hw - Hr, -Hw + 3, t)];
    snowCap(add, r, [0, 0.2, 0.4, 0.6, 0.8, 1].map(slope), { th: 5, ramp: SN, drips: 2, drip: 3.4, name: 'Roof snow' });
    snowCap(add, r, [0, 0.2, 0.4, 0.6, 0.8, 1].map(slope2), { th: 5, ramp: SN, drips: 2, drip: 3.4, name: 'Roof snow' });
    drift(add, r, { x: W * 0.36, w: W * 0.34, h: 6, ramp: SN });
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.08 } } : {}) };
  }),
  // ---- more trees and plants ----
  fam('firs', 'Little firs', 'Trees', { main: PN, accent: SN, spec: { h: [56, 70], gap: [15, 19] }, seasons: ['spring'], tags: ['evergreen', 'hide', 'tree'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const sn = season === 'spring' ? 0.32 : 1;
    pine(add, r, { x: 2, h: q.h, w: q.h * 0.58, tiers: 3, ramp: PN, snowRamp: SN, trunkRamp: WD, snow: sn, tone: 1.25, name: 'Fir' });
    pine(add, r, { x: -q.gap, h: q.h * 0.68, w: q.h * 0.48, tiers: 3, ramp: PN, snowRamp: SN, trunkRamp: WD, snow: sn, tone: 1.05, name: 'Fir' });
    pine(add, r, { x: q.gap * 1.05, h: q.h * 0.52, w: q.h * 0.42, tiers: 2, ramp: PN, snowRamp: SN, trunkRamp: WD, snow: sn, tone: 0.95, name: 'Fir' });
    if (season === 'spring') {
      tuft(add, r2, { x: -q.gap * 0.6, w: 16, h: 6, ramp: MINT });
      tuft(add, r2, { x: q.gap * 0.9, w: 12, h: 5, ramp: MINT });
    } else drift(add, r2, { w: q.gap * 3.4, h: 4.5, ramp: SN });
    return { moves: { kind: 'sway', amount: 0.14 } };
  }),
  fam('birch', 'Snowy birch', 'Trees', { main: 'cream', accent: SN, spec: { h: [84, 102], lean: [-6, 6], br: [4, 5] }, seasons: ['spring'], tags: ['tree', 'bare', 'slender'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const H = q.h;
    const tsp = spine(0, 0.4, H * 0.9, -90 + q.lean * 0.4, q.lean * 1.2, 8);
    const along = (t) => {
      const f = t * 8;
      const i = Math.min(7, Math.floor(f));
      return [lerp(tsp[i][0], tsp[i + 1][0], f - i), lerp(tsp[i][1], tsp[i + 1][1], f - i)];
    };
    const brs = round(q.br);
    const branches = [];
    for (let i = 0; i < brs; i++) {
      const t = 0.36 + (i / brs) * 0.52 + r.range(-0.03, 0.03);
      const [bx, by] = along(t);
      const sd = i % 2 ? 1 : -1;
      const ang = -90 + sd * r.range(32, 52);
      const len = H * r.range(0.24, 0.32) * (1 - t * 0.35);
      const sp = spine(bx, by, len, ang, -sd * 22, 4);
      add({ name: 'Branch', type: 'path', pts: ribbonOf(sp, 2.8, 0.9), sharp: [4], ramp: 'cream', tone: 0.75, shade: 0.5, rim: 0.4 });
      const tw = spine(sp[2][0], sp[2][1], len * 0.42, ang + sd * 34, 0, 3);
      add({ name: 'Twig', type: 'path', pts: ribbonOf(tw, 1.4, 0.5), sharp: [3], ramp: 'cream', tone: 0.9, shade: 0.4 });
      branches.push({ sp, tw, sd });
    }
    const trunk = add({ name: 'Birch trunk', type: 'path', pts: ribbonOf(tsp, 7.6, 2.2), sharp: [8], ramp: 'cream', tone: 0.45, shade: 0.65, rim: 0.5, texture: 'grain', seed: r.int(1, 99) });
    for (let i = 0; i < 6; i++) {
      const [x, y] = along(0.08 + i * 0.13 + r.range(-0.02, 0.02));
      const w = r.range(2.2, 3.4);
      add({ name: 'Bark mark', type: 'line', pts: [[x - w, y], [x + w * r.range(0.1, 0.7), y + 0.4]], ramp: 'iron', tone: 2.2, w: 1.1, taper: true, clip: trunk.id });
    }
    for (const b of branches) {
      const top = b.sp.slice(1).map(([x, y]) => [x, y - 1.2]);
      snowCap(add, r, b.sd < 0 ? [...top].reverse() : top, { th: 1.7, ramp: SN, drips: 0, over: 0.4 });
      if (season === 'spring') {
        const [tx, ty] = b.tw[3];
        for (const a of [-40, 30]) add({ name: 'New leaf', type: 'path', pts: leafPts(tx, ty, 4.6, 1.9, -90 + a + b.sd * 20), sharp: [0, 4], ramp: MINT, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.2 });
      }
    }
    if (season === 'spring') tuft(add, r2, { x: 0, w: 18, h: 6, ramp: MINT });
    else drift(add, r2, { w: 30, h: 4.5, ramp: SN });
    return { moves: { kind: 'sway', amount: 0.15 } };
  }),
  fam('shrub', 'Snow-buried shrub', 'Bushes', { main: PN, accent: SN, spec: { w: [36, 46], twigs: [4, 6] }, seasons: ['spring'], tags: ['bush', 'hide'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const w = q.w;
    const h = w * 0.58;
    const n = round(q.twigs);
    const tips = [];
    for (let i = 0; i < n; i++) {
      const x = lerp(-w * 0.3, w * 0.3, i / (n - 1));
      const sp = spine(x, -h * 0.55, h * r.range(0.5, 0.75), -90 + (x / w) * 80 + r.range(-10, 10), r.range(-24, 24), 4);
      add({ name: 'Twig', type: 'path', pts: ribbonOf(sp, 2, 0.7), sharp: [4], ramp: WD, tone: 1.5, shade: 0.4, rim: 0.3 });
      tips.push(sp[4]);
    }
    bush(add, r, { w, h, ramp: PN, tone: 1.3, snow: spring ? 0.32 : 1, snowRamp: SN });
    if (spring) {
      for (const [tx, ty] of tips) add({ name: 'Bud', type: 'ellipse', e: { cx: tx, cy: ty, rx: 1.8, ry: 1.6 }, ramp: PINK, tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.3 });
      tuft(add, r2, { x: -w * 0.3, w: 12, h: 5, ramp: MINT });
    } else {
      lump(add, r2, -w * 0.14, -h + 0.6, w * 0.3, 3.6, { ramp: SN, tone: 0.08 });
      lump(add, r2, w * 0.22, -h * 0.9, w * 0.2, 2.8, { ramp: SN, tone: 0.1 });
      drift(add, r2, { w: w * 1.1, h: 4.5, ramp: SN });
    }
  }),
  fam('snowdrops', 'Snowdrops', 'Flowers', { main: MINT, accent: 'cream', spec: { n: [3, 5], w: [26, 34] }, tags: ['flowers', 'first bloom', 'gather'] }, (k) => {
    const { add, r, q } = k;
    const n = round(q.n);
    for (let i = 0; i < n; i++) {
      const x = lerp(-q.w * 0.36, q.w * 0.36, n > 1 ? i / (n - 1) : 0.5) + r.range(-1.5, 1.5);
      const h = r.range(19, 26);
      const sd = i % 2 ? 1 : -1;
      add({ name: 'Leaf', type: 'path', pts: leafPts(x - 0.6, 0, h * 0.72, 1.9, -96 - r.range(4, 14), -0.4), sharp: [0, 4], ramp: MINT, tone: 1.05, shade: 0.5, rim: 0.4 });
      add({ name: 'Leaf', type: 'path', pts: leafPts(x + 0.6, 0, h * 0.56, 1.7, -84 + r.range(4, 12), 0.4), sharp: [0, 4], ramp: MINT, tone: 0.85, shade: 0.5, rim: 0.4 });
      const sp = spine(x, 0, h, -90 - sd * 6, sd * 62, 6);
      add({ name: 'Stem', type: 'path', pts: ribbonOf(sp, 1.4, 0.8), ramp: MINT, tone: 0.9, shade: 0.4, rim: 0.3 });
      const [tx, ty] = sp[6];
      add({ name: 'Bell', type: 'path', pts: [[tx, ty], [tx - 2.6, ty + 2.6], [tx - 2.6, ty + 6], [tx - 1.2, ty + 7.6], [tx, ty + 6.6], [tx + 1.2, ty + 7.6], [tx + 2.6, ty + 6], [tx + 2.6, ty + 2.6]], sharp: [3, 5], ramp: 'cream', tone: 0.15, shade: 0.45, rim: 0.55, gloss: 0.35, cast: 0.35 });
      add({ name: 'Bell cap', type: 'ellipse', e: { cx: tx, cy: ty + 0.9, rx: 1.3, ry: 1 }, ramp: MINT, tone: 0.7, shade: 0.3 });
    }
    drift(add, r, { w: q.w * 1.15, h: 3.6, ramp: SN });
    return { moves: { kind: 'bend', amount: 0.35 } };
  }),
  // ---- rocks ----
  fam('boulder', 'Snowy boulder', 'Rocks', { main: ST, accent: SN, spec: { w: [40, 54], h: [0.55, 0.7], small: [-1, 1] }, seasons: ['spring'], tags: ['rock', 'sit', 'climb'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const w = q.w;
    const h = w * q.h;
    const sx = q.small > 0 ? w * 0.48 : -w * 0.48;
    const big = rock(add, r, { w, h, ramp: ST, tone: 1.1, snow: spring ? 0.35 : 1, snowRamp: SN, cracks: 2 });
    rock(add, r, { x: sx, w: w * 0.42, h: h * 0.5, ramp: ST, tone: 1.3, snow: spring ? 0.3 : 0.9, snowRamp: SN, cracks: 0, name: 'Small rock' });
    if (spring) {
      add({ name: 'Moss', type: 'ellipse', e: { cx: -w * 0.18, cy: -h * 0.28, rx: w * 0.16, ry: h * 0.12 }, ramp: MINT, tone: 1, shade: 0.4, alpha: 0.85, texture: 'leaves', seed: 5, outline: false, clip: big.id });
      tuft(add, r2, { x: -w * 0.1, w: 16, h: 6, ramp: MINT });
    } else drift(add, r2, { x: -sx * 0.2, w: w * 1.2, h: 4, ramp: SN });
  }),
  fam('cairn', 'Snowy cairn', 'Rocks', { main: ST, accent: SN, spec: { n: [4, 5], scarf: [RED, CL, TEAL] }, tags: ['rock', 'marker', 'path'] }, (k) => {
    const { add, r, q } = k;
    const n = round(q.n);
    let y = 0;
    let topY = 0;
    let topX = 0;
    for (let i = 0; i < n; i++) {
      const w = 34 - i * 5.6;
      const h = 11 - i * 1.2;
      const x = r.range(-2, 2);
      add({ name: 'Stone', type: 'path', pts: lumpPts(r, x, y - h / 2, w / 2, h / 2, 0.06, 14), ramp: ST, tone: 1.05 + (i % 2) * 0.25, shade: 0.6, rim: 0.45, texture: 'speckle', seed: r.int(1, 99), cast: 0.5 });
      snowCap(add, r, edge(x - w * 0.36, x + w * 0.36, y - h + 0.8, 4), { th: 1.8, ramp: SN, drips: i === 0 ? 1 : 0 });
      topY = y - h;
      topX = x;
      y -= h * 0.86;
    }
    const sy = topY + 3.6;
    const tail = add({ name: 'Scarf tail', type: 'path', pts: ribbonOf(spine(topX + 3, sy + 1, 11, 18, 24, 4), 3.2, 2.6), ramp: q.scarf, tone: 0.95, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3, cast: 0.4 });
    add({ name: 'Scarf', type: 'path', pts: rrect(topX - 5.4, sy - 1.6, topX + 5.4, sy + 1.8, 1.4), ramp: q.scarf, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'weave', seed: 4, cast: 0.4 });
    drift(add, r, { w: 44, h: 4, ramp: SN });
    return { moves: { kind: 'cloth', parts: [tail.id], pivot: [round(topX + 3), round(sy + 1)] } };
  }),
  // ---- more snow friends ----
  fam('snowpal', 'Snow pal', 'Snow friends', { main: SN, accent: PINK, spec: { size: [0.95, 1.1], muffs: [PINK, CL, TEAL, RED], look: [-1, 1], wave: [-1, 1] }, seasons: ['spring'], tags: ['snowman', 'friend', 'build'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const s = q.size;
    const look = q.look < 0 ? -1 : 1;
    const Rx = 16 * s;
    const Ry = 12.6 * s;
    const R3 = 9.8 * s;
    if (spring) add({ name: 'Puddle', type: 'ellipse', e: { cx: 0, cy: 0.6, rx: Rx * 1.4, ry: 2.6 }, ramp: ICE, tone: 0.5, shade: 0.2, rim: 0.5, gloss: 0.6 });
    const wv = q.wave < 0 ? -1 : 1;
    const arm = (sd, up) => {
      const ax = sd * Rx * 0.95;
      const ay = -Ry * (up ? 1.5 : 0.95);
      lump(add, r, ax, ay, 4.4 * s, 3.8 * s, { ramp: SN, tone: 0.25, name: 'Snow arm' });
      add({ name: 'Mitten', type: 'path', pts: lumpPts(r, ax + sd * 2.4, ay - (up ? 3.4 : 0.6), 3.6 * s, 4 * s, 0.05, 12), ramp: q.muffs, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'weave', seed: 6, cast: 0.4 });
      add({ name: 'Thumb', type: 'ellipse', e: { cx: ax + sd * 2.4 - sd * 3.2 * s, cy: ay - (up ? 4.4 : 1.6), rx: 1.6 * s, ry: 2 * s, a: -sd * 25 }, ramp: q.muffs, tone: 0.9, shade: 0.4 });
    };
    arm(-wv, false);
    add({ name: 'Snow body', type: 'path', pts: lumpPts(r, 0, -Ry * 0.96, Rx, Ry, 0.03, 18), ramp: SN, tone: 0.2, shade: 0.55, rim: 0.6, gloss: 0.16, cast: 0.5 });
    arm(wv, true);
    const hy = -Ry * 1.86 - R3 * 0.72;
    add({ name: 'Head', type: 'path', pts: lumpPts(r, look, hy, R3, R3 * 0.93, 0.03, 16), ramp: SN, tone: 0.18, shade: 0.55, rim: 0.6, gloss: 0.16, cast: 0.5 });
    snowFace(add, look, hy + R3 * 0.12, R3, { look, smile: 1.2 });
    add({ name: 'Earmuff band', type: 'line', pts: arc(look, hy - R3 * 0.1, R3 * 1.02, R3 * 1.0, 192, 348, 10), ramp: q.muffs, tone: 1.3, w: 1.8 });
    for (const sd of [-1, 1]) lump(add, r, look + sd * R3 * 0.98, hy + R3 * 0.05, 3.4 * s, 4 * s, { ramp: q.muffs, tone: 0.7, name: 'Earmuff', texture: 'weave' });
    const by = hy + R3 * 0.98;
    add({ name: 'Bow tie', type: 'path', pts: [[look, by], [look - 4.6, by - 2.6], [look - 4.4, by + 2.8], [look, by + 0.4], [look + 4.4, by + 2.8], [look + 4.6, by - 2.6]], sharp: [0, 3], ramp: q.muffs, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.4 });
    add({ name: 'Knot', type: 'ellipse', e: { cx: look, cy: by + 0.2, rx: 1.4, ry: 1.3 }, ramp: q.muffs, tone: 1.2, shade: 0.4 });
    if (spring) flower(add, look - R3 * 0.9, hy - R3 * 0.62, 2.6, 'butter', PINK);
    else drift(add, r2, { w: Rx * 2.6, h: 3.4, ramp: SN });
    return { contact: { w: round(Rx * 2), a: 0.22 } };
  }),
  // ---- sleds and winter play ----
  fam('saucer', 'Saucer sled', 'Sleds', { main: TEAL, accent: SN, spec: { c: [TEAL, RED, CL, GOLD], R: [14, 17], tilt: [-24, -12] }, tags: ['ride', 'play', 'sled'] }, (k) => {
    const { add, r, q } = k;
    const R = q.R;
    drift(add, r, { x: R * 0.5, w: R * 2.8, h: R * 0.95, ramp: SN, name: 'Snow bank' });
    const cy = -R * 0.72;
    const body = add({ name: 'Saucer', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R * 0.66, a: q.tilt }, ramp: q.c, tone: 0.85, shade: 0.55, rim: 0.6, gloss: 0.55, cast: 0.45 });
    add({ name: 'Dish', type: 'ellipse', e: { cx: -R * 0.06, cy: cy - R * 0.04, rx: R * 0.72, ry: R * 0.44, a: q.tilt }, ramp: q.c, tone: 0.4, shade: 0.35, gloss: 0.4, clip: body.id });
    add({ name: 'Dish rim', type: 'line', pts: turn(arc(0, cy, R * 0.78, R * 0.5, 0, 360, 18), q.tilt, 0, cy), ramp: q.c, tone: 1.6, w: 0.8, clip: body.id });
    starShape(add, -R * 0.06, cy - R * 0.04, R * 0.3, { ramp: 'cream', tone: 0.2, rot: -90 + q.tilt, name: 'Star sticker' });
    for (const sd of [-1, 1]) {
      const [hx, hy] = turn([[sd * R * 0.98, cy]], q.tilt, 0, cy)[0];
      add({ name: 'Handle', type: 'line', pts: arc(hx, hy, 2.4, 2, sd < 0 ? 90 : -90, sd < 0 ? 270 : 90, 6), ramp: 'iron', tone: 1.2, w: 1.2 });
    }
    snowBand(add, r, body.id, { x0: -R, x1: R, y: cy - R * 0.46, top: cy - R - 4, amp: 1.4, waves: 3, ramp: SN });
    drift(add, r, { x: -R * 0.3, w: R * 1.6, h: 3.4, ramp: SN });
  }),
  fam('toboggan', 'Toboggan', 'Sleds', { main: WD, accent: RED, spec: { len: [60, 72], pad: [RED, CL, TEAL] }, tags: ['ride', 'play', 'sled', 'long'] }, (k) => {
    const { add, r, q } = k;
    const L = q.len;
    const x1 = L / 2 - 10;
    const cl = [[-L / 2, -2.4], [x1 - 4, -2.4]];
    for (let i = 0; i <= 14; i++) {
      const t = i / 14;
      const a = (90 - t * 290) * DEG;
      const rad = 9 * (1 - 0.48 * t);
      cl.push([x1 + cos(a) * rad, -11.4 + sin(a) * rad]);
    }
    add({ name: 'Board', type: 'path', pts: ribbonOf(cl, 3.2, 2.2), ramp: WD, tone: 1, shade: 0.55, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.35 });
    const pad = add({ name: 'Cushion', type: 'path', pts: rrect(-L / 2 + 3, -9, x1 - 4, -3.4, 2.6), ramp: q.pad, tone: 0.85, shade: 0.55, rim: 0.5, texture: 'weave', seed: r.int(1, 99), cast: 0.45 });
    for (const t of [0.3, 0.62]) add({ name: 'Cushion stripe', type: 'path', pts: rrect(lerp(-L / 2 + 3, x1 - 4, t) - 1.6, -10, lerp(-L / 2 + 3, x1 - 4, t) + 1.6, -3, 0.4), ramp: 'cream', tone: 0.3, shade: 0.3, outline: false, clip: pad.id });
    rope(add, sag([-L / 2 + 2, -5], [x1 + 2, -7], 2.4, 10), { ramp: 'cream', tone: 1.5, w: 1.1, name: 'Side rope' });
    for (const t of [0.05, 0.98]) knob(add, lerp(-L / 2 + 2, x1 + 2, t), lerp(-5, -7, t), 1.2, { ramp: 'cream', tone: 1.2, gloss: 0.3, name: 'Rope knot' });
    add({ name: 'Pull loop', type: 'line', pts: [[x1 + 4, -16], [x1 + 12, -12], [x1 + 15, -6], [x1 + 12, -2.4], [x1 + 8, -3]], ramp: 'cream', tone: 1.4, w: 1.1 });
    lump(add, r, -L * 0.3, -10, 7, 2.2, { ramp: SN, tone: 0.1, name: 'Snow on the cushion' });
    drift(add, r, { x: -L * 0.36, w: 20, h: 3.2, ramp: SN });
    drift(add, r, { x: L * 0.08, w: 26, h: 2.8, ramp: SN });
  }),
  fam('skis', 'Skis in the snow', 'Winter sports', { main: RED, accent: 'iron', spec: { c: [RED, TEAL, CL, GOLD], cross: [7, 13] }, tags: ['ski', 'sport', 'play'] }, (k) => {
    const { add, r, q } = k;
    drift(add, r, { w: 40, h: 9, ramp: SN, name: 'Snow mound' });
    for (const sd of [-1, 1]) {
      const p = turn([[sd * 9, -5], [sd * 13, -44]], sd * 14, sd * 9, -5);
      add({ name: 'Pole', type: 'line', pts: p, ramp: 'iron', tone: 1, w: 1.4 });
      add({ name: 'Pole grip', type: 'path', pts: rrect(p[1][0] - 1.6, p[1][1] - 5, p[1][0] + 1.6, p[1][1] + 1, 1.2), ramp: DEEP, tone: 1, shade: 0.5, rim: 0.4 });
      add({ name: 'Basket', type: 'line', pts: arc(lerp(p[0][0], p[1][0], 0.12), lerp(p[0][1], p[1][1], 0.12), 3, 1.1, 0, 360, 12), ramp: 'iron', tone: 1.4, w: 0.9 });
    }
    const ski = (sd) => {
      const base = [[-2.3, 0], [-2.3, -51], [-1.6, -55.2], [0, -58], [1.7, -56.6], [2.3, -52.6], [2.3, 0]];
      const pts = turn(base.map(([x, y]) => [x + sd * 4, y - 4]), -sd * q.cross, sd * 4, -4);
      const s = add({ name: 'Ski', type: 'path', pts, sharp: [0, 6], ramp: q.c, tone: 0.8 + (sd > 0 ? 0.15 : 0), shade: 0.5, rim: 0.55, gloss: 0.5, cast: 0.4 });
      add({ name: 'Ski stripe', type: 'path', pts: turn(rrect(sd * 4 - 3, -46, sd * 4 + 3, -42, 0.3), -sd * q.cross, sd * 4, -4), ramp: 'cream', tone: 0.2, shade: 0.2, outline: false, clip: s.id });
      add({ name: 'Binding', type: 'path', pts: turn(rrect(sd * 4 - 2.9, -24, sd * 4 + 2.9, -18, 1), -sd * q.cross, sd * 4, -4), ramp: 'iron', tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.35 });
    };
    ski(-1);
    ski(1);
    drift(add, r, { w: 30, h: 5, ramp: SN });
  }),
  fam('snowballs', 'Snowball pile', 'Winter play', { main: SN, accent: TEAL, spec: { pail: [TEAL, RED, 'iron', GOLD], side: [-1, 1] }, tags: ['snowball', 'play', 'throw'] }, (k) => {
    const { add, r, q } = k;
    const sd = q.side < 0 ? -1 : 1;
    const bx = sd * 22;
    const pail = add({ name: 'Pail', type: 'path', pts: [[bx - 7.4, -14], [bx - 6, 0.4], [bx + 6, 0.4], [bx + 7.4, -14]], sharp: [0, 1, 2, 3], ramp: q.pail, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.3 });
    for (const y of [-10.5, -3.5]) add({ name: 'Pail rib', type: 'line', pts: [[bx - 8, y], [bx + 8, y]], ramp: q.pail, tone: 1.7, w: 0.8, clip: pail.id });
    add({ name: 'Pail rim', type: 'path', pts: rrect(bx - 8, -15.6, bx + 8, -13.4, 1), ramp: q.pail, tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.4 });
    lump(add, r, bx, -16.4, 7.6, 3.4, { ramp: SN, tone: 0.1, name: 'Pail of snow' });
    add({ name: 'Pail handle', type: 'line', pts: arc(bx, -13, 8.4, 6.6, 200, 340, 8), ramp: 'iron', tone: 1.3, w: 0.9 });
    const balls = [[-12.5, 0, 6.4], [0, 0, 6.6], [12.5, 0, 6.2], [-6.2, -10.6, 6.2], [6.4, -10.6, 6], [0, -20.6, 5.8]];
    for (const [x, y, R] of balls) lump(add, r, x - sd * 4, y - R * 0.95, R, R * 0.95, { ramp: SN, tone: 0.2, wob: 0.04, name: 'Snowball', cast: 0.5 });
    drift(add, r, { x: -sd * 2, w: 56, h: 3.6, ramp: SN });
  }),
  fam('fort', 'Snow fort', 'Winter play', { main: SN, accent: RED, spec: { w: [56, 70], h: [17, 22], flag: [RED, TEAL, CL, GOLD] }, tags: ['fort', 'play', 'hide', 'cover'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const H = q.h;
    const n = 4;
    const pts = [[-W / 2, 0.5], [-W / 2, -H + 1.5]];
    for (let i = 0; i < n; i++) {
      const a = -W / 2 + (W * i) / n;
      const b = a + (W / n) * 0.66;
      pts.push(...arc((a + b) / 2, -H + 0.5, (b - a) / 2, 6.4, 180, 360, 7));
      if (i < n - 1) pts.push([b + (W / n) * 0.17, -H + 1.6]);
    }
    pts.push([W / 2, -H + 1.5], [W / 2, 0.5]);
    const wall = add({ name: 'Snow wall', type: 'path', pts: pts.map(([x, y]) => [x + r.range(-0.4, 0.4), y + r.range(-0.4, 0.4)]), sharp: [0, pts.length - 1], ramp: SN, tone: 0.24, shade: 0.6, rim: 0.6, gloss: 0.1, texture: 'blocks', seed: r.int(1, 99) });
    add({ name: 'Wall shade', type: 'ellipse', e: { cx: W * 0.2, cy: -H * 0.2, rx: W * 0.5, ry: H * 0.5 }, ramp: SN, tone: 1.6, alpha: 0.25, blur: 2, outline: false, clip: wall.id });
    snowBand(add, r, wall.id, { x0: -W / 2, x1: W / 2, y: -H + 2.6, top: -H - 9, amp: 1.6, waves: 6, ramp: SN, tone: 0.04, name: 'Fresh snow' });
    for (const [x, y] of [[W * 0.42, 0], [W * 0.5, -5.4]]) add({ name: 'Spare block', type: 'path', pts: rrect(x - 4.6, y - 5.4, x + 4.6, y + 0.4, 1.6), ramp: SN, tone: 0.3, shade: 0.5, rim: 0.6, cast: 0.45 });
    const cloth = flag(add, r, { x: W * 0.18, y: -H - 4, h: 22, w: 13, fh: 8, cloth: q.flag, pole: WD, kind: 'swallow', wave: 1.4, poleW: 1.4 });
    for (const [x, y, R] of [[-W * 0.36, 0, 4.6], [-W * 0.22, 0, 4.4], [-W * 0.29, -7.6, 4.2]]) lump(add, r, x, y - R * 0.95, R, R * 0.95, { ramp: SN, tone: 0.15, name: 'Snowball' });
    drift(add, r, { x: W * 0.1, w: W * 1.1, h: 3.6, ramp: SN });
    return { moves: { kind: 'cloth', parts: [cloth.id], pivot: [round(W * 0.18), round(-H - 24.5)] } };
  }),
  fam('skates', 'Skates on a post', 'Winter sports', { main: 'cream', accent: 'iron', spec: { c: ['cream', PINK, CL, TEAL], h: [42, 50] }, tags: ['skate', 'sport', 'pond', 'hang'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    post(add, r, { x: 0, h: H, w: 5, ramp: WD });
    snowCap(add, r, edge(-2.6, 2.6, -H, 3), { th: 2, ramp: SN, drips: 0 });
    add({ name: 'Peg', type: 'path', pts: rrect(1.6, -H + 8, 7, -H + 10.2, 1), ramp: WD, tone: 1, shade: 0.5, rim: 0.5, cast: 0.4 });
    const parts = [];
    const P = (s) => {
      const o = add(s);
      parts.push(o.id);
      return o;
    };
    const boot = (bx, by, tone, name) => {
      P({ name: 'Blade', type: 'path', pts: [[bx - 1, by + 2.6], [bx + 11.4, by + 2.6], [bx + 12.8, by + 1.4], [bx + 12.2, by + 0.6], [bx + 11, by + 1.4], [bx - 1, by + 1.4]], sharp: [0, 5], ramp: 'iron', tone: 0.6, shade: 0.4, rim: 0.6, gloss: 0.7 });
      for (const x of [bx + 1.4, bx + 8]) P({ name: 'Blade post', type: 'line', pts: [[x, by + 1.4], [x, by - 0.4]], ramp: 'iron', tone: 1, w: 1.1 });
      const b = P({ name, type: 'path', pts: [[bx, by], [bx, by - 12], [bx + 4, by - 12.4], [bx + 4.6, by - 6.4], [bx + 8.8, by - 4.8], [bx + 10.4, by - 2.2], [bx + 10, by]], sharp: [0, 1, 2, 6], ramp: q.c, tone, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.45 });
      for (const t of [0.3, 0.6]) P({ name: 'Laces', type: 'line', pts: [[bx + 3, by - 12 + t * 7], [bx + 5.6, by - 9.6 + t * 6]], ramp: q.c, tone: 2, w: 0.7, clip: b.id });
      P({ name: 'Cuff', type: 'path', pts: rrect(bx - 0.4, by - 13.2, bx + 4.6, by - 11, 0.8), ramp: 'cream', tone: 0.25, shade: 0.3, rim: 0.4, texture: 'weave', seed: 2 });
    };
    P({ name: 'Lace', type: 'line', pts: [[5, -H + 9], [4, -H + 12], [3.6, -H + 14.6]], ramp: 'cream', tone: 1.4, w: 0.8 });
    P({ name: 'Lace', type: 'line', pts: [[5.4, -H + 9], [8, -H + 11.6], [9.4, -H + 14]], ramp: 'cream', tone: 1.4, w: 0.8 });
    boot(5, -H + 27, 0.85, 'Far skate');
    boot(1.4, -H + 26, 0.6, 'Skate');
    drift(add, r, { w: 22, h: 3.6, ramp: SN });
    return { moves: { kind: 'pendulum', pivot: [5, round(-H + 9)], parts } };
  }),
  fam('woodpile', 'Woodpile', 'Cabins', { main: WD, accent: SN, spec: { w: [44, 54], tilt: [6, 10] }, tags: ['wood', 'fire', 'gather'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const top = -34;
    for (const sd of [-1, 1]) post(add, r, { x: sd * (W / 2 - 2), h: sd < 0 ? -top + 2 : -top - 4, w: 3.6, ramp: WD, tone: 1.4 });
    const R = W / 10.6;
    for (const [nn, row] of [[4, 0], [3, 1], [2, 2]]) {
      for (let i = 0; i < nn; i++) {
        const x = (i - (nn - 1) / 2) * R * 2.05 + r.range(-0.4, 0.4);
        const y = -R - row * R * 1.78;
        const e = add({ name: 'Log end', type: 'ellipse', e: { cx: x, cy: y, rx: R, ry: R * 0.95 }, ramp: WD, tone: 1.55, shade: 0.5, rim: 0.35, cast: 0.45 });
        add({ name: 'Cut wood', type: 'ellipse', e: { cx: x - 0.3, cy: y - 0.3, rx: R * 0.74, ry: R * 0.7 }, ramp: 'oak', tone: 0.55, shade: 0.4, rim: 0.3, texture: 'speckle', seed: 3 + i, clip: e.id });
      }
    }
    const roof = [[-W / 2 - 4, top + 4.4 - q.tilt * 0.4], [W / 2 + 4, top + 4.4 + q.tilt * 0.6]];
    add({ name: 'Lean-to roof', type: 'path', pts: [[roof[0][0], roof[0][1] - 2], [roof[1][0], roof[1][1] - 2], [roof[1][0], roof[1][1] + 1.4], [roof[0][0], roof[0][1] + 1.4]], sharp: [0, 1, 2, 3], ramp: WD, tone: 1.15, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.5 });
    snowCap(add, r, [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [lerp(roof[0][0], roof[1][0], t), lerp(roof[0][1], roof[1][1], t) - 2]), { th: 4, ramp: SN, drips: 2, drip: 3 });
    icicles(add, r, W * 0.1, W / 2 + 3, roof[1][1] + 1.2, { len: 6, ramp: ICE });
    drift(add, r, { x: -W * 0.3, w: W * 0.5, h: 3.6, ramp: SN });
    drift(add, r, { x: W * 0.32, w: W * 0.4, h: 3, ramp: SN });
  }),
  // ---- more ice sculptures ----
  fam('icecastle', 'Ice castle', 'Ice sculptures', { main: ICE, accent: SN, spec: { s: [0.95, 1.1], tall: [1, 1.2] }, tags: ['ice', 'art', 'castle', 'sparkle'] }, (k) => {
    const { add, r, q } = k;
    const s = q.s;
    const py = -9 * s;
    iceBlock(add, r, 0, 0, 40 * s, 9 * s);
    const ice = (pts, name, tone = 0.35, sharp) => add({ name, type: 'path', pts, sharp, ramp: ICE, tone, shade: 0.5, rim: 0.65, gloss: 0.6, cast: 0.4 });
    const tower = (x, w, h, name) => {
      const t = ice(rrect(x - w / 2, py - h, x + w / 2, py + 0.4, 0.8), name, 0.42);
      add({ name: 'Tower facet', type: 'path', pts: rrect(x - w / 2, py - h, x - w * 0.12, py + 1, 0.4), color: '#ffffff', flat: true, alpha: 0.25, outline: false, clip: t.id });
      ice([[x - w / 2 - 1.6, py - h + 0.6], [x, py - h - w * 1.1], [x + w / 2 + 1.6, py - h + 0.6]], 'Cone roof', 0.25, [0, 1, 2]);
      add({ name: 'Window', type: 'path', pts: archPts(x - w * 0.17, py - h * 0.72, x + w * 0.17, py - h * 0.52, 0.3), ramp: ICE, tone: 1.6, shade: 0.4, outline: false });
    };
    ice(rrect(-16 * s, py - 13 * s, 16 * s, py + 0.4, 0.6), 'Wall', 0.5);
    tower(-13 * s, 8 * s, 21 * s, 'Tower');
    tower(13 * s, 8 * s, 19 * s, 'Tower');
    tower(0, 10 * s, 30 * s * q.tall, 'Keep');
    add({ name: 'Gate', type: 'path', pts: archPts(-3 * s, py - 8 * s, 3 * s, py + 0.2, 0.4), ramp: ICE, tone: 1.4, shade: 0.5, outline: false });
    glint(add, -7 * s, py - 18 * s, 2.8);
    glint(add, 5 * s, py - 33 * s * q.tall, 2.4, { a: 0.8 });
    drift(add, r, { w: 48 * s, h: 3, ramp: SN });
    return { moves: { kind: 'breakable' } };
  }),
  fam('icecone', 'Ice-cream sculpture', 'Ice sculptures', { main: ICE, accent: PINK, spec: { s: [0.95, 1.1], scoop: [PINK, 'butter', MINT, CL] }, tags: ['ice', 'art', 'silly', 'sweet'] }, (k) => {
    const { add, r, q } = k;
    const s = q.s;
    iceBlock(add, r, 0, 0, 20 * s, 6 * s);
    const base = -6 * s;
    add({ name: 'Stand', type: 'path', pts: rrect(-4 * s, base - 4 * s, 4 * s, base + 0.4, 1.6), ramp: ICE, tone: 0.55, shade: 0.4, rim: 0.5, gloss: 0.5 });
    const cy0 = base - 3.6 * s;
    const cone = add({ name: 'Cone', type: 'path', pts: [[0, cy0], [-9 * s, cy0 - 24 * s], [-8 * s, cy0 - 25.6 * s], [8 * s, cy0 - 25.6 * s], [9 * s, cy0 - 24 * s]], sharp: [0, 1, 4], ramp: ICE, tone: 0.6, shade: 0.5, rim: 0.6, gloss: 0.5, texture: 'weave', seed: 3, cast: 0.3 });
    add({ name: 'Cone facet', type: 'path', pts: [[0, cy0], [-9 * s, cy0 - 24 * s], [-3 * s, cy0 - 24 * s]], color: '#ffffff', flat: true, alpha: 0.22, outline: false, clip: cone.id });
    const s1y = cy0 - 27 * s;
    add({ name: 'Scoop', type: 'path', pts: lumpPts(r, 0, s1y, 11 * s, 8.4 * s, 0.05, 16), ramp: ICE, tone: 0.22, shade: 0.5, rim: 0.65, gloss: 0.6, cast: 0.45 });
    add({ name: 'Drips', type: 'path', pts: [[-10.4 * s, s1y + 3], [-7 * s, s1y + 9 * s], [-5.4 * s, s1y + 6.6 * s], [-2 * s, s1y + 10.4 * s], [1 * s, s1y + 7 * s], [4.4 * s, s1y + 9.6 * s], [7.6 * s, s1y + 6.4 * s], [10.4 * s, s1y + 3], [0, s1y + 1]], ramp: ICE, tone: 0.3, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.35 });
    const s2y = s1y - 11 * s;
    add({ name: 'Top scoop', type: 'path', pts: lumpPts(r, 0.6, s2y, 8.6 * s, 7 * s, 0.05, 16), ramp: q.scoop, tone: 0.3, shade: 0.5, rim: 0.65, gloss: 0.55, cast: 0.45 });
    add({ name: 'Cherry stem', type: 'line', pts: [[1.4, s2y - 9 * s], [2.6, s2y - 12 * s], [4.4, s2y - 13.4 * s]], ramp: MINT, tone: 1, w: 0.9 });
    add({ name: 'Cherry', type: 'ellipse', e: { cx: 1, cy: s2y - 8.4 * s, rx: 2.8 * s, ry: 2.6 * s }, ramp: RED, tone: 0.6, shade: 0.45, rim: 0.5, gloss: 0.75, cast: 0.4 });
    glint(add, -4 * s, s1y - 3 * s, 2.6);
    drift(add, r, { w: 28 * s, h: 3, ramp: SN });
    return { moves: { kind: 'breakable' } };
  }),
  // ---- the frozen pond ----
  fam('pondedge', 'Frozen pond edge', 'Pond', { main: ICE, accent: SN, spec: { w: [92, 112], reeds: [3, 5], side: [-1, 1] }, tags: ['pond', 'ice', 'skate', 'slip'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    const sd = q.side < 0 ? -1 : 1;
    const bx = -sd * W * 0.34;
    drift(add, r, { x: bx, w: W * 0.42, h: 10, ramp: SN, name: 'Snowy bank' });
    for (let i = 0; i < round(q.reeds) - 1; i++) {
      const x = bx + (i - (q.reeds - 2) / 2) * 9 + r.range(-1.5, 1.5);
      tuft(add, r, { x, y: -5, w: r.range(10, 13), h: r.range(15, 21), n: 5, ramp: GOLD, tone: 1.15, lean: r.range(-0.4, 0.4), name: 'Frozen grass' });
      lump(add, r, x + r.range(-1, 1), -5.6, 4.6, 1.8, { ramp: SN, tone: 0.1, name: 'Snow in the grass' });
    }
    const ice = add({ name: 'Pond ice', type: 'path', pts: lumpPts(r, sd * W * 0.06, -3.6, W * 0.46, 5.2, 0.05, 20), ramp: ICE, tone: 0.5, shade: 0.4, rim: 0.7, gloss: 0.8 });
    add({ name: 'Sheen', type: 'path', pts: [[-W * 0.3, -6.4], [W * 0.1, -7.6], [W * 0.26, -6], [-W * 0.1, -4.8]], color: '#ffffff', flat: true, alpha: 0.4, outline: false, clip: ice.id });
    add({ name: 'Crack', type: 'line', pts: [[sd * W * 0.04, -5.4], [sd * W * 0.12, -3.8], [sd * W * 0.2, -4.6], [sd * W * 0.3, -2.6]], ramp: ICE, tone: 1.8, w: 0.8, taper: true, clip: ice.id });
    add({ name: 'Crack', type: 'line', pts: [[sd * W * 0.12, -3.8], [sd * W * 0.16, -1.4]], ramp: ICE, tone: 1.8, w: 0.6, taper: true, clip: ice.id });
    add({ name: 'Skate loop', type: 'line', pts: arc(sd * W * 0.08, -3.4, W * 0.14, 2.2, 0, 330, 14), color: '#ffffff', w: 0.7, alpha: 0.55, clip: ice.id });
    glint(add, -sd * W * 0.02, -6.2, 2.6);
    rock(add, r, { x: sd * W * 0.44, w: 16, h: 8, ramp: ST, snow: 1, snowRamp: SN, cracks: 0, name: 'Pond stone' });
    drift(add, r, { x: bx + sd * W * 0.12, w: W * 0.26, h: 3, ramp: SN, name: 'Snow lip' });
  }),
  fam('icehole', 'Ice fishing hole', 'Pond', { main: ICE, accent: WD, spec: { flag: [RED, GOLD, TEAL], pail: [TEAL, RED, 'iron'] }, tags: ['fish', 'fishing', 'pond', 'ice', 'gather'] }, (k) => {
    const { add, r, q } = k;
    const ice = add({ name: 'Ice', type: 'path', pts: lumpPts(r, 0, -3.4, 34, 5, 0.05, 18), ramp: ICE, tone: 0.55, shade: 0.4, rim: 0.7, gloss: 0.75 });
    add({ name: 'Hole', type: 'ellipse', e: { cx: 2, cy: -3.4, rx: 8.6, ry: 2.8 }, ramp: DEEP, tone: 1.2, shade: 0.5, clip: ice.id });
    add({ name: 'Water ring', type: 'line', pts: arc(2, -3.2, 5, 1.5, 0, 360, 14), ramp: ICE, tone: 0.3, w: 0.7, alpha: 0.8, clip: ice.id });
    add({ name: 'Snow rim', type: 'line', pts: arc(2, -3.4, 9.2, 3.2, 0, 360, 18), ramp: SN, tone: 0.1, w: 1.7 });
    add({ name: 'Tip-up stick', type: 'line', pts: [[-5, -1.4], [9, -6.4]], ramp: WD, tone: 1.3, w: 1.5 });
    add({ name: 'Tip-up stick', type: 'line', pts: [[-4, -6], [8, -1.2]], ramp: WD, tone: 1.5, w: 1.5 });
    const spring = add({ name: 'Flag spring', type: 'line', pts: [[2, -3.6], [3, -12], [4.4, -20]], ramp: 'iron', tone: 1, w: 0.9 });
    const fl = add({ name: 'Flag', type: 'path', pts: [[4.4, -20], [11.4, -18.2], [4.2, -15.4]], sharp: [0, 1, 2], ramp: q.flag, tone: 0.8, shade: 0.4, rim: 0.5, cast: 0.3 });
    add({ name: 'Fishing line', type: 'line', pts: [[2, -3.6], [2.4, -2.4]], color: '#f4f8ff', w: 0.6 });
    add({ name: 'Stool leg', type: 'line', pts: [[-22, -1], [-19.4, -9]], ramp: WD, tone: 1.4, w: 1.4 });
    add({ name: 'Stool leg', type: 'line', pts: [[-15, -1], [-17.4, -9]], ramp: WD, tone: 1.2, w: 1.4 });
    add({ name: 'Stool seat', type: 'ellipse', e: { cx: -18.4, cy: -9.6, rx: 5.4, ry: 1.8 }, ramp: WD, tone: 1, shade: 0.5, rim: 0.5, texture: 'grain', seed: 4, cast: 0.4 });
    lump(add, r, -18.4, -11, 4.6, 1.6, { ramp: SN, tone: 0.1 });
    const p = add({ name: 'Pail', type: 'path', pts: [[19, -11], [20, -0.6], [27, -0.6], [28, -11]], sharp: [0, 1, 2, 3], ramp: q.pail, tone: 0.85, shade: 0.55, rim: 0.5, gloss: 0.4, cast: 0.35 });
    add({ name: 'Pail rib', type: 'line', pts: [[18, -6], [29, -6]], ramp: q.pail, tone: 1.7, w: 0.8, clip: p.id });
    add({ name: 'Pail rim', type: 'path', pts: rrect(18.4, -12.2, 28.6, -10.4, 0.9), ramp: q.pail, tone: 0.6, shade: 0.4, rim: 0.5 });
    drift(add, r, { x: -28, w: 16, h: 3.4, ramp: SN });
    return { moves: { kind: 'sway', parts: [spring.id, fl.id], pivot: [2, -4], amount: 0.4 }, tags: ['fishing spot'] };
  }),
  // ---- hanging things ----
  fam('icicles', 'Icicle eave', 'Icicles', { main: ICE, accent: SN, rests: 'hang', spec: { w: [44, 60], len: [12, 18] }, tags: ['ice', 'eave', 'hang', 'drip'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    add({ name: 'Bracket', type: 'path', pts: [[-W * 0.3 - 2, 0], [-W * 0.3 + 2, 0], [-W * 0.3 + 2, 6], [-W * 0.3 - 2, 9]], sharp: [0, 1, 2, 3], ramp: WD, tone: 1.6, shade: 0.5 });
    add({ name: 'Bracket', type: 'path', pts: [[W * 0.3 - 2, 0], [W * 0.3 + 2, 0], [W * 0.3 + 2, 9], [W * 0.3 - 2, 6]], sharp: [0, 1, 2, 3], ramp: WD, tone: 1.6, shade: 0.5 });
    icicles(add, r, -W / 2 + 3, W / 2 - 3, 7.4, { len: q.len * 0.65, ramp: ICE, tone: 0.7, name: 'Back icicles' });
    plank(add, r, -W / 2, 2, W / 2, 7.6, { ramp: WD, tone: 1.2, name: 'Eave board' });
    icicles(add, r, -W / 2 + 1, W / 2 - 1, 7.4, { len: q.len, ramp: ICE, tone: 0.25 });
    snowCap(add, r, edge(-W / 2 + 0.4, W / 2 - 0.4, 2, 8), { th: 4.4, ramp: SN, drips: 2, drip: 3 });
    add({ name: 'Drop', type: 'path', pts: [[W * 0.06, 7.6 + q.len + 3], [W * 0.06 - 1.3, 7.6 + q.len + 5.4], [W * 0.06, 7.6 + q.len + 6.6], [W * 0.06 + 1.3, 7.6 + q.len + 5.4]], sharp: [0], ramp: ICE, tone: 0.3, shade: 0.3, rim: 0.5, gloss: 0.7 });
    for (const x of [-W * 0.3, W * 0.3]) knob(add, x, 4.8, 0.9, { ramp: 'iron', tone: 0.8, name: 'Nail' });
    lump(add, r, W / 2 - 4, -1.6, 5, 2.6, { ramp: SN, tone: 0.08, name: 'Snow heap' });
    glint(add, -W * 0.18, 12, 2.4);
    glint(add, W * 0.28, 11, 1.9, { a: 0.75 });
  }),
  fam('chairlift', 'Chair lift', 'Winter sports', { main: RED, accent: 'iron', rests: 'hang', spec: { c: [RED, TEAL, GOLD, CL], w: [30, 38] }, tags: ['ride', 'ski', 'hang', 'swing'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    add({ name: 'Cable', type: 'line', pts: [[-W * 0.9, -1.2], [W * 0.9, 1.2]], ramp: 'iron', tone: 1.2, w: 1.3 });
    const ids = [];
    const A = (s) => {
      const o = add(s);
      ids.push(o.id);
      return o;
    };
    A({ name: 'Grip', type: 'path', pts: rrect(-4.6, -3, 4.6, 3.4, 1.6), ramp: 'iron', tone: 0.85, shade: 0.5, rim: 0.5, gloss: 0.45 });
    A({ name: 'Hanger', type: 'path', pts: ribbonOf([[0, 3], [0, 26], [0.6, 34], [-W * 0.42, 38]], 2.4, 2.2), ramp: 'iron', tone: 1, shade: 0.5, rim: 0.5, gloss: 0.3 });
    A({ name: 'Backrest', type: 'path', pts: rrect(-W / 2, 26, W / 2, 33.6, 2.2), ramp: q.c, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.3, texture: 'stripes', seed: 2, cast: 0.4 });
    A({ name: 'Seat', type: 'path', pts: rrect(-W / 2 - 1, 36, W / 2 + 1, 40.6, 2), ramp: q.c, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.45 });
    A({ name: 'Seat frame', type: 'path', pts: rrect(-W / 2, 40.2, W / 2, 42, 0.8), ramp: 'iron', tone: 1.1, shade: 0.4, rim: 0.4 });
    A({ name: 'Safety bar', type: 'line', pts: [[-W / 2 + 1, 30], [-W / 2 + 3, 44], [W / 2 - 3, 46], [W / 2, 34]], ramp: 'iron', tone: 0.9, w: 1.3 });
    A({ name: 'Footrest', type: 'path', pts: rrect(-W * 0.36, 52, W * 0.36, 54, 0.8), ramp: 'iron', tone: 1, shade: 0.4, rim: 0.4 });
    A({ name: 'Footrest bars', type: 'line', pts: [[-W * 0.3, 46], [-W * 0.3, 52]], ramp: 'iron', tone: 1.3, w: 1 });
    A({ name: 'Footrest bars', type: 'line', pts: [[W * 0.3, 46.6], [W * 0.3, 52]], ramp: 'iron', tone: 1.3, w: 1 });
    ids.push(snowCap(add, r, edge(-W / 2 + 1, W / 2 - 1, 26, 6), { th: 2.6, ramp: SN, drips: 1 }).id);
    ids.push(snowCap(add, r, edge(-W / 2, W / 2, 36, 6), { th: 3, ramp: SN, drips: 2 }).id);
    ids.push(knob(add, -2.2, 0.2, 0.9, { ramp: 'iron', tone: 0.4 }).id, knob(add, 2.2, 0.2, 0.9, { ramp: 'iron', tone: 0.4 }).id);
    return { moves: { kind: 'pendulum', parts: ids, len: 40 } };
  }),
  // ---- more lights ----
  fam('snowlantern', 'Snow lantern', 'Lamps', { main: ST, accent: SN, spec: { w: [34, 42], legs: [3, 4] }, night: true, tags: ['light', 'garden', 'stone'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    for (const [i, sd] of [-1, 1, 0].entries()) {
      if (i === 2 && q.legs < 3.5) continue;
      const sp = sd ? [[sd * W * 0.12, -14], [sd * W * 0.22, -8], [sd * W * 0.32, -2], [sd * W * 0.36, 0.4]] : [[0, -14], [0.4, -6], [0, 0.4]];
      add({ name: 'Leg', type: 'path', pts: ribbonOf(sp, 4, 3.2), ramp: ST, tone: sd ? 1.15 : 1.5, shade: 0.55, rim: 0.4, texture: 'speckle', seed: 2 + i });
    }
    add({ name: 'Disc', type: 'path', pts: rrect(-W * 0.27, -17.4, W * 0.27, -13.4, 1.6), ramp: ST, tone: 1, shade: 0.5, rim: 0.5, texture: 'speckle', seed: 3, cast: 0.4 });
    const box = add({ name: 'Light box', type: 'path', pts: rrect(-W * 0.2, -29.6, W * 0.2, -17, 1.2), ramp: ST, tone: 1.05, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4 });
    const win = glass(add, { type: 'path', pts: archPts(-W * 0.12, -27.6, W * 0.12, -19, 0.6) }, { night, ramp: DEEP, tone: 1.5, name: 'Light window', clip: box.id });
    if (night) flame(add, 0, -20.2, 5, { clip: win.id });
    add({ name: 'Lattice', type: 'line', pts: [[0, -28], [0, -19]], ramp: ST, tone: 1.3, w: 0.9, clip: win.id });
    add({ name: 'Lattice', type: 'line', pts: [[-W * 0.12, -22.4], [W * 0.12, -22.4]], ramp: ST, tone: 1.3, w: 0.9, clip: win.id });
    const roof = [[-W / 2, -28.4], [-W * 0.3, -32.6], [-W * 0.1, -35.6], [W * 0.1, -35.6], [W * 0.3, -32.6], [W / 2, -28.4], [W * 0.44, -27.4], [0, -30.4], [-W * 0.44, -27.4]];
    add({ name: 'Roof', type: 'path', pts: roof, sharp: [0, 5, 6, 8], ramp: ST, tone: 0.95, shade: 0.55, rim: 0.5, texture: 'speckle', seed: 5, cast: 0.55 });
    add({ name: 'Finial', type: 'path', pts: [[0, -45], [-2.6, -40.6], [-2.4, -37.4], [2.4, -37.4], [2.6, -40.6]], sharp: [0], ramp: ST, tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.15, cast: 0.4 });
    snowCap(add, r, [[-W / 2 + 0.6, -28.6], [-W * 0.3, -32.8], [-W * 0.1, -35.8], [W * 0.1, -35.8], [W * 0.3, -32.8], [W / 2 - 0.6, -28.6]], { th: 5.6, ramp: SN, drips: 2, drip: 3 });
    snowCap(add, r, edge(-W * 0.26, W * 0.26, -17.4, 4), { th: 1.8, ramp: SN, drips: 1 });
    drift(add, r, { w: W * 1.05, h: 4, ramp: SN });
    const glow = [];
    if (night) {
      halo(add, 0, -23, 12, { a: 0.16 });
      glow.push(glowAt(0, -23, 70, WARM, 0.42, 0.2));
    }
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.2 } } : {}) };
  }),
  fam('icelantern', 'Ice lanterns', 'Lamps', { main: ICE, accent: 'wax', spec: { n: [2, 3], big: [17, 20] }, night: true, tags: ['light', 'ice', 'candle'] }, (k) => {
    const { add, r, q, night } = k;
    drift(add, r, { w: 52, h: 6, ramp: SN, name: 'Snow heap' });
    const glow = [];
    const sizes = [[0, 1], [-15, 0.7], [15, 0.58]].slice(0, round(q.n));
    for (const [x, s] of [...sizes].reverse()) {
      const w = q.big * s;
      const h = q.big * s * 1.15;
      const y = -4 + (s < 1 ? 1.4 : 0);
      const b = add({ name: 'Ice lantern', type: 'path', pts: rrect(x - w / 2, y - h, x + w / 2, y, 2.4), ramp: ICE, tone: 0.42, shade: 0.45, rim: 0.65, gloss: 0.6, cast: 0.4 });
      const hollow = add({ name: night ? 'Candle light' : 'Hollow', type: 'path', pts: rrect(x - w * 0.3, y - h * 0.78, x + w * 0.3, y - h * 0.12, 1.6), ...(night ? { color: LIT, flat: true, alpha: 0.85 } : { ramp: ICE, tone: 0.9, shade: 0.4 }), outline: false, clip: b.id });
      add({ name: 'Candle', type: 'path', pts: rrect(x - w * 0.12, y - h * 0.42, x + w * 0.12, y - h * 0.14, 0.8), ramp: 'wax', tone: 0.4, shade: 0.4, rim: 0.4, clip: hollow.id });
      if (night) {
        flame(add, x, y - h * 0.44, h * 0.26, { clip: hollow.id });
        glow.push(glowAt(x, y - h * 0.4, round(46 * s), WARM, 0.42, 0.25));
      } else add({ name: 'Wick', type: 'line', pts: [[x, y - h * 0.42], [x + 0.4, y - h * 0.48]], ramp: 'iron', tone: 2, w: 0.7 });
      add({ name: 'Facet', type: 'path', pts: [[x - w / 2, y - h * 0.6], [x - w * 0.15, y - h], [x + w * 0.05, y - h], [x - w / 2, y - h * 0.18]], color: '#ffffff', flat: true, alpha: 0.3, outline: false, clip: b.id });
      snowCap(add, r, edge(x - w / 2 + 1, x + w / 2 - 1, y - h, 4), { th: 1.8, ramp: SN, drips: 0 });
    }
    if (night) halo(add, 0, -16, 16, { a: 0.14 });
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.25 } } : {}) };
  }),
  // ---- things from any time ----
  fam('cocoa', 'Hot cocoa cart', 'Stalls', { main: WD, accent: RED, spec: { awn: [RED, TEAL, CL], w: [58, 66] }, night: true, tags: ['shop', 'drink', 'warm', 'food'] }, (k) => {
    const { add, r, q, night } = k;
    const W = q.w;
    const top = -27;
    add({ name: 'Handle', type: 'path', pts: ribbonOf([[W / 2, -14], [W / 2 + 8, -18], [W / 2 + 12, -20]], 1.8, 1.6), ramp: WD, tone: 1.3, shade: 0.5, rim: 0.4 });
    add({ name: 'Leg', type: 'path', pts: rrect(W * 0.36 - 1.4, -9, W * 0.36 + 1.4, 0.4, 0.8), ramp: WD, tone: 1.5, shade: 0.5 });
    for (const sd of [-1, 1]) add({ name: 'Awning post', type: 'path', pts: rrect(sd * (W / 2 - 3) - 1.2, top - 26, sd * (W / 2 - 3) + 1.2, top, 0.8), ramp: WD, tone: 1.35, shade: 0.5, rim: 0.4 });
    add({ name: 'Cart', type: 'path', pts: rrect(-W / 2, top, W / 2, -8, 2), ramp: WD, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.4 });
    const panel = add({ name: 'Front panel', type: 'path', pts: rrect(-W / 2 + 5, top + 3.6, W / 2 - 14, -11.4, 1.4), ramp: 'cream', tone: 0.35, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Painted heart', type: 'path', pts: heartPts(-W * 0.12, top + 10.4, 8), ramp: q.awn, tone: 0.7, shade: 0.4, clip: panel.id });
    wheel(add, r, { x: -W * 0.22, y: -7.4, R: 7.4, ramp: WD, hub: GOLD, spokes: 5 });
    plank(add, r, -W / 2 - 2, top - 3, W / 2 + 2, top + 0.4, { ramp: WD, tone: 0.9, name: 'Counter' });
    const ux = W * 0.3;
    const pot = add({ name: 'Cocoa pot', type: 'path', pts: rrect(ux - 6.4, top - 15, ux + 6.4, top - 2.6, 2.6), ramp: 'brass', tone: 0.8, shade: 0.55, rim: 0.55, gloss: 0.7, cast: 0.4 });
    add({ name: 'Pot band', type: 'path', pts: rrect(ux - 7, top - 11, ux + 7, top - 9, 0.4), ramp: 'brass', tone: 1.5, shade: 0.3, clip: pot.id });
    add({ name: 'Pot lid', type: 'path', pts: [[ux - 7, top - 14.6], ...arc(ux, top - 14.6, 7, 4.4, 180, 360, 8), [ux + 7, top - 14.6]], sharp: [0, 10], ramp: 'brass', tone: 0.55, shade: 0.45, rim: 0.55, gloss: 0.6, cast: 0.35 });
    knob(add, ux, top - 19.8, 1.5, { ramp: RED, tone: 0.7, name: 'Lid knob' });
    add({ name: 'Tap', type: 'path', pts: rrect(ux - 9.6, top - 7.4, ux - 6, top - 5.4, 0.6), ramp: 'brass', tone: 1, shade: 0.4, rim: 0.4 });
    for (const [mx, mc] of [[-W * 0.32, q.awn], [-W * 0.08, 'cream']]) {
      add({ name: 'Mug handle', type: 'line', pts: arc(mx + 4.2, top - 6.4, 2.2, 2.4, -90, 90, 6), ramp: mc, tone: 1.2, w: 1.2 });
      add({ name: 'Mug', type: 'path', pts: rrect(mx - 4, top - 10.4, mx + 4, top - 3, 1.4), ramp: mc, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.4 });
      lump(add, r, mx, top - 10.8, 3.4, 1.8, { ramp: 'cream', tone: 0.1, name: 'Marshmallow cream' });
    }
    const ay = top - 26;
    const scal = [];
    for (let i = 0; i <= 5; i++) {
      const x = W / 2 + 4 - ((W + 8) * i) / 5;
      scal.push([x, ay + 7]);
      if (i < 5) scal.push([x - (W + 8) / 10, ay + 10]);
    }
    const aw = add({ name: 'Awning', type: 'path', pts: [[-W / 2 - 4, ay], [W / 2 + 4, ay], ...scal], sharp: [0, 1, ...scal.map((_, i) => i + 2).filter((i) => i % 2 === 0)], ramp: q.awn, tone: 0.8, shade: 0.5, rim: 0.5, cast: 0.5 });
    for (let i = 0; i < 3; i++) {
      const x = -W / 2 - 4 + ((W + 8) * (i * 2 + 1)) / 6;
      add({ name: 'Awning stripe', type: 'path', pts: [[x - (W + 8) / 12, ay - 1], [x + (W + 8) / 12, ay - 1], [x + (W + 8) / 12, ay + 11], [x - (W + 8) / 12, ay + 11]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 0.25, shade: 0.3, outline: false, clip: aw.id });
    }
    snowCap(add, r, edge(-W / 2 - 3.6, W / 2 + 3.6, ay, 8), { th: 3.6, ramp: SN, drips: 2 });
    const glow = [];
    if (night) {
      for (let i = 0; i < 5; i++) add({ name: 'Bulb', type: 'ellipse', e: { cx: -W / 2 + (W * (i + 0.5)) / 5, cy: ay + 12.4, rx: 1.4, ry: 1.7 }, color: LIT, flat: true });
      halo(add, 0, ay + 16, 22, { a: 0.14 });
      glow.push(glowAt(0, ay + 14, 90, WARM, 0.45, 0.1));
    }
    return { glow, ...(night ? { moves: { kind: 'flicker', amount: 0.1 } } : {}) };
  }),
  fam('vending', 'Hot drinks machine', 'Machines', { main: RED, accent: 'cream', spec: { c: [RED, TEAL, CL], h: [56, 62] }, night: true, tags: ['drink', 'machine', 'shop', 'silly'] }, (k) => {
    const { add, r, q, night } = k;
    const H = q.h;
    for (const sd of [-1, 1]) add({ name: 'Foot', type: 'path', pts: rrect(sd * 10 - 2.6, -2, sd * 10 + 2.6, 0.4, 0.8), ramp: 'iron', tone: 1.2, shade: 0.4 });
    const body = add({ name: 'Machine', type: 'path', pts: rrect(-14, -H, 14, -1.4, 3), ramp: q.c, tone: 0.85, shade: 0.6, rim: 0.5, gloss: 0.3, cast: 0.3 });
    add({ name: 'Side shade', type: 'path', pts: rrect(9, -H, 15, 0, 1), ramp: q.c, tone: 1.8, alpha: 0.45, outline: false, clip: body.id });
    const head = add({ name: 'Header', type: 'path', pts: rrect(-12, -H + 2.4, 12, -H + 10.4, 1.6), ...(night ? { color: '#fff4dc', flat: true } : { ramp: 'cream', tone: 0.3, shade: 0.4, rim: 0.4 }) });
    add({ name: 'Cup sign', type: 'path', pts: rrect(-3.6, -H + 4.2, 2, -H + 8.8, 1.2), ramp: q.c, tone: 0.7, shade: 0.3, clip: head.id });
    add({ name: 'Cup handle', type: 'line', pts: arc(2.4, -H + 6.4, 1.6, 1.6, -90, 90, 5), ramp: q.c, tone: 0.9, w: 0.9 });
    const win = glass(add, { type: 'path', pts: rrect(-12, -H + 13, 5, -H + 34, 1.4) }, { night, ramp: ICE, tone: 0.4, name: 'Window', lit: '#f6f8ff' });
    const cols = [GOLD, TEAL, PINK, RED, MINT, CL];
    for (let i = 0; i < 6; i++) {
      const cx = -8.6 + (i % 3) * 5.6;
      const cy = -H + 18.6 + Math.floor(i / 3) * 9.6;
      add({ name: 'Drink', type: 'path', pts: rrect(cx - 2, cy - 3.6, cx + 2, cy + 3.4, 1.2), ramp: cols[i], tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.4, clip: win.id });
    }
    add({ name: 'Shelf', type: 'line', pts: [[-12, -H + 23.4], [5, -H + 23.4]], ramp: 'iron', tone: 1.2, w: 0.8, clip: win.id });
    for (let i = 0; i < 4; i++) add({ name: 'Button', type: 'path', pts: rrect(7.4, -H + 14 + i * 4.4, 11.6, -H + 16.8 + i * 4.4, 0.8), ramp: i === 0 ? GOLD : 'cream', tone: 0.4, shade: 0.4, rim: 0.4, gloss: 0.4 });
    add({ name: 'Coin slot', type: 'path', pts: rrect(8.4, -H + 32, 10.6, -H + 36, 0.6), ramp: 'iron', tone: 1.4, shade: 0.4 });
    add({ name: 'Tray', type: 'path', pts: rrect(-11, -14.4, 4, -7, 1.4), ramp: DEEP, tone: 1.5, shade: 0.5 });
    snowCap(add, r, edge(-14, 14, -H + 0.4, 7), { th: 3.4, ramp: SN, drips: 2 });
    drift(add, r, { x: -8, w: 24, h: 3.4, ramp: SN });
    const glow = [];
    if (night) {
      halo(add, -3.6, -H + 22, 18, { c: '#e8f0ff', core: '#ffffff', a: 0.16 });
      glow.push(glowAt(-3.6, -H + 22, 80, '#e8f0ff', 0.4));
    }
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.08 } } : {}) };
  }),
  fam('snowmobile', 'Snowmobile', 'Vehicles', { main: RED, accent: 'iron', spec: { c: [RED, TEAL, GOLD, CL] }, tags: ['ride', 'vehicle', 'fast'] }, (k) => {
    const { add, r, q } = k;
    add({ name: 'Ski strut', type: 'line', pts: [[16, -9], [20, -3]], ramp: 'iron', tone: 1.1, w: 1.8 });
    add({ name: 'Ski', type: 'path', pts: ribbonOf([[6, -1.2], [26, -1.2], [31, -2.4], [33.4, -5.4]], 2.2, 1.6), ramp: 'iron', tone: 0.8, shade: 0.45, rim: 0.55, gloss: 0.5, cast: 0.35 });
    add({ name: 'Track', type: 'path', pts: rrect(-26, -11.6, 8, -0.4, 5.4), ramp: DEEP, tone: 1.6, shade: 0.5, rim: 0.35, texture: 'stripes', seed: 2 });
    for (const x of [-20, -9, 2]) add({ name: 'Bogie wheel', type: 'ellipse', e: { cx: x, cy: -5.8, rx: 3.4, ry: 3.4 }, ramp: 'iron', tone: 0.9, shade: 0.5, rim: 0.4, gloss: 0.3 });
    const body = add({ name: 'Body', type: 'path', pts: [[-27, -9], [-24, -19], [-8, -21.4], [8, -23.4], [22, -20], [31.6, -12.4], [29, -8], [6, -8.6]], ramp: q.c, tone: 0.8, shade: 0.55, rim: 0.55, gloss: 0.55, cast: 0.4 });
    add({ name: 'Stripe', type: 'path', pts: [[-28, -15], [32, -17.4], [32, -14.6], [-28, -12.2]], sharp: [0, 1, 2, 3], ramp: 'cream', tone: 0.2, shade: 0.3, outline: false, clip: body.id });
    add({ name: 'Seat', type: 'path', pts: rrect(-25, -25.4, -5, -19.6, 3), ramp: DEEP, tone: 1, shade: 0.5, rim: 0.45, gloss: 0.3, texture: 'stripes', seed: 3, cast: 0.45 });
    add({ name: 'Windscreen', type: 'path', pts: [[3.6, -22.4], [6.6, -29], [11, -31.4], [15.4, -30], [16.6, -22.6]], sharp: [0, 4], ramp: ICE, tone: 0.3, shade: 0.3, rim: 0.6, gloss: 0.8, alpha: 0.85, cast: 0.3 });
    add({ name: 'Handlebar', type: 'line', pts: [[3, -25], [-0.6, -28.4], [-3, -28.4]], ramp: 'iron', tone: 1, w: 1.6 });
    add({ name: 'Grip', type: 'ellipse', e: { cx: -3.2, cy: -28.4, rx: 1.8, ry: 1.2 }, ramp: DEEP, tone: 1.2, shade: 0.4 });
    add({ name: 'Headlight', type: 'ellipse', e: { cx: 27.4, cy: -14.6, rx: 2.6, ry: 2 }, ramp: 'cream', tone: 0.1, shade: 0.3, rim: 0.5, gloss: 0.8 });
    snowCap(add, r, [[-23, -25.6], [-17, -26.4], [-11, -26.4], [-6.4, -25.6]], { th: 1.6, ramp: SN, drips: 0 });
    drift(add, r, { x: -16, w: 30, h: 3.4, ramp: SN });
    drift(add, r, { x: 20, w: 18, h: 2.4, ramp: SN });
  }),
  fam('mailbox', 'Snowy mailbox', 'Signs', { main: TEAL, accent: RED, spec: { c: [TEAL, RED, CL, 'iron'], h: [32, 38], letter: [true, false] }, tags: ['mail', 'letters', 'post'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    post(add, r, { x: 0, h: H, w: 4.4, ramp: WD });
    plank(add, r, -9, -H - 0.4, 9, -H + 2.4, { ramp: WD, tone: 1.3, name: 'Shelf' });
    const box = add({ name: 'Mailbox', type: 'path', pts: [[-12, -H], [-12, -H - 8], ...arc(0, -H - 8, 12, 6.4, 180, 360, 12), [12, -H - 8], [12, -H]], sharp: [0, 15], ramp: q.c, tone: 0.8, shade: 0.55, rim: 0.55, gloss: 0.45, cast: 0.35 });
    add({ name: 'Box shade', type: 'path', pts: rrect(-13, -H - 4, 13, -H + 0.4, 0.4), ramp: q.c, tone: 1.6, alpha: 0.35, outline: false, clip: box.id });
    add({ name: 'Door', type: 'path', pts: [[11, -H + 0.6], [11, -H - 8], ...arc(11, -H - 8, 2, 6.4, 270, 360, 4), [13, -H - 8], [13, -H + 0.6]], sharp: [0, 7], ramp: q.c, tone: 1.2, shade: 0.5, rim: 0.4 });
    knob(add, 12, -H - 6, 0.9, { ramp: 'brass' });
    if (q.letter) {
      add({ name: 'Letter', type: 'path', pts: turn(rrect(9, -H - 12, 17.6, -H - 6.6, 0.6), -18, 13, -H - 9), ramp: 'paper', tone: 0.2, shade: 0.3, rim: 0.4, cast: 0.35 });
      add({ name: 'Heart seal', type: 'path', pts: heartPts(14, -H - 9.6, 3), ramp: RED, tone: 0.7, shade: 0.3, gloss: 0.3 });
    }
    add({ name: 'Flag arm', type: 'path', pts: rrect(-6.4, -H - 14.6, -4.6, -H - 3, 0.8), ramp: RED, tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.3 });
    add({ name: 'Flag', type: 'path', pts: rrect(-6.4, -H - 18, -0.2, -H - 14, 0.8), ramp: RED, tone: 0.7, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
    knob(add, -5.5, -H - 4, 1, { ramp: 'iron' });
    snowCap(add, r, [[-11.4, -H - 9], [-7, -H - 13], [-2, -H - 14.4], [3, -H - 14.2], [7.6, -H - 12.6], [11.4, -H - 9]], { th: 3.4, ramp: SN, drips: 1 });
    drift(add, r, { w: 22, h: 3.6, ramp: SN });
  }),
  fam('signpost', 'Snowy signpost', 'Signs', { main: WD, accent: SN, spec: { h: [52, 60], paint: [RED, TEAL, CL] }, tags: ['sign', 'path', 'read'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    post(add, r, { x: 0, h: H, w: 4.6, ramp: WD });
    add({ name: 'Post cap', type: 'path', pts: [[-4, -H + 1], [0, -H - 4.6], [4, -H + 1]], sharp: [0, 1, 2], ramp: q.paint, tone: 0.8, shade: 0.5, rim: 0.5, cast: 0.35 });
    snowCap(add, r, [[-3.6, -H + 0.8], [-1.6, -H - 2.6], [0, -H - 4.4], [1.6, -H - 2.6], [3.6, -H + 0.8]], { th: 2.2, ramp: SN, drips: 0 });
    for (const [sd, y, len, c, icon] of [[1, -H + 6, 22, WD, 'pine'], [-1, -H + 17, 19, q.paint, 'house'], [1, -H + 28, 17, WD, 'mug']]) {
      const x0 = -sd * 2;
      const x1 = sd * len;
      const pts = [[x0, y], [x1 - sd * 4.6, y], [x1, y + 4], [x1 - sd * 4.6, y + 8], [x0, y + 8]];
      const b = add({ name: 'Arrow board', type: 'path', pts: turn(pts, sd * -3, 0, y + 4), sharp: [0, 1, 2, 3, 4], ramp: c, tone: c === WD ? 0.9 : 0.75, shade: 0.5, rim: 0.5, texture: 'grain', seed: r.int(1, 99), cast: 0.45 });
      const ix = sd * len * 0.52;
      const iy = y + 4;
      if (icon === 'pine') add({ name: 'Pine sign', type: 'path', pts: [[ix, iy - 3.4], [ix - 2.8, iy + 2], [ix + 2.8, iy + 2]], sharp: [0, 1, 2], ramp: PN, tone: 0.8, shade: 0.3, clip: b.id });
      if (icon === 'house') add({ name: 'House sign', type: 'path', pts: [[ix - 2.6, iy + 2.6], [ix - 2.6, iy - 0.6], [ix, iy - 3.2], [ix + 2.6, iy - 0.6], [ix + 2.6, iy + 2.6]], sharp: [0, 1, 2, 3, 4], ramp: 'cream', tone: 0.2, shade: 0.3, clip: b.id });
      if (icon === 'mug') add({ name: 'Mug sign', type: 'path', pts: rrect(ix - 2.2, iy - 2.2, ix + 1.6, iy + 2.4, 0.8), ramp: RED, tone: 0.7, shade: 0.3, clip: b.id });
      snowCap(add, r, turn(edge(Math.min(x0, x1 - sd * 4.6), Math.max(x0, x1 - sd * 4.6), y, 4), sd * -3, 0, y + 4), { th: 1.8, ramp: SN, drips: 1, drip: 1.8 });
    }
    drift(add, r, { w: 24, h: 4, ramp: SN });
    return { moves: { kind: 'sway', amount: 0.06 } };
  }),
  fam('fence', 'Snowy fence', 'Fences', { main: WD, accent: SN, spec: { w: [58, 70], style: ['rail', 'picket'] }, seasons: ['spring'], tags: ['fence', 'field', 'edge'] }, (k) => {
    const { add, r, r2, q, season } = k;
    const spring = season === 'spring';
    const W = q.w;
    const th = spring ? 1 : 2.4;
    if (q.style === 'rail') {
      for (const y of [-21, -10]) plank(add, r, -W / 2 - 2, y, W / 2 + 2, y + 3.8, { ramp: WD, tone: 1.1, name: 'Rail' });
      for (const x of [-W / 2 + 3, 0, W / 2 - 3]) post(add, r, { x, h: 28, w: 5, ramp: WD, tone: 1.3 });
      for (const y of [-21, -10]) snowCap(add, r, edge(-W / 2 - 1.6, W / 2 + 1.6, y, 9), { th, ramp: SN, drips: 2 });
      for (const x of [-W / 2 + 3, 0, W / 2 - 3]) snowCap(add, r, edge(x - 2.6, x + 2.6, -28, 3), { th: th * 0.9, ramp: SN, drips: 0 });
    } else {
      plank(add, r, -W / 2, -20, W / 2, -16.6, { ramp: WD, tone: 1.3, name: 'Rail' });
      plank(add, r, -W / 2, -8.6, W / 2, -5.2, { ramp: WD, tone: 1.3, name: 'Rail' });
      const n = 7;
      for (let i = 0; i < n; i++) {
        const x = -W / 2 + 3.4 + ((W - 6.8) * i) / (n - 1);
        add({ name: 'Picket', type: 'path', pts: [[x - 2.6, 0.4], [x - 2.6, -24], [x, -27.4], [x + 2.6, -24], [x + 2.6, 0.4]], sharp: [0, 2, 4], ramp: 'cream', tone: 0.55, shade: 0.5, rim: 0.45, texture: 'grain', seed: r.int(1, 99), cast: 0.35 });
        snowCap(add, r, [[x - 2.4, -24], [x - 1, -26], [x, -27], [x + 1, -26], [x + 2.4, -24]], { th: th * 0.8, ramp: SN, drips: 0, over: 0.4 });
      }
    }
    if (spring) {
      tuft(add, r2, { x: -W * 0.3, w: 14, h: 6, ramp: MINT });
      tuft(add, r2, { x: W * 0.25, w: 12, h: 5, ramp: MINT });
    } else drift(add, r2, { w: W * 1.05, h: 5, ramp: SN });
  }),
  fam('bench', 'Snowy bench', 'Benches', { main: WD, accent: 'iron', spec: { w: [46, 56], mitten: [true, false], mc: [RED, CL, TEAL] }, tags: ['bench', 'sit', 'rest'] }, (k) => {
    const { add, r, q } = k;
    const W = q.w;
    for (const sd of [-1, 1]) {
      const x = sd * (W / 2 - 4);
      add({ name: 'Iron leg', type: 'path', pts: ribbonOf([[x - sd * 1.6, 0.4], [x, -6], [x - sd * 0.6, -11], [x + sd * 0.4, -26]], 2.4, 1.8), ramp: 'iron', tone: 0.9, shade: 0.5, rim: 0.5, gloss: 0.35 });
      add({ name: 'Armrest', type: 'line', pts: [[x, -16], [x + sd * 3, -17], [x + sd * 4, -14], [x + sd * 2.4, -12]], ramp: 'iron', tone: 0.8, w: 1.6 });
    }
    for (const y of [-27, -21.6]) plank(add, r, -W / 2, y, W / 2, y + 4, { ramp: WD, tone: 1, name: 'Back slat' });
    plank(add, r, -W / 2 - 1, -13, W / 2 + 1, -9.4, { ramp: WD, tone: 0.85, name: 'Seat' });
    plank(add, r, -W / 2 - 1, -9.6, W / 2 + 1, -7.4, { ramp: WD, tone: 1.35, name: 'Seat edge' });
    snowCap(add, r, edge(-W / 2 + 0.4, W / 2 - 0.4, -27, 8), { th: 3, ramp: SN, drips: 1 });
    snowCap(add, r, edge(-W / 2 - 0.4, W / 2 + 0.4, -13, 9), { th: 4.6, ramp: SN, drips: 2, drip: 3 });
    if (q.mitten) {
      add({ name: 'Mitten', type: 'path', pts: lumpPts(r, W * 0.2, -19, 3.6, 3.2, 0.05, 12), ramp: q.mc, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'weave', seed: 5, cast: 0.45 });
      add({ name: 'Thumb', type: 'ellipse', e: { cx: W * 0.2 - 3.6, cy: -20.6, rx: 1.4, ry: 1.9, a: -30 }, ramp: q.mc, tone: 0.9, shade: 0.4 });
      add({ name: 'Mitten cuff', type: 'path', pts: rrect(W * 0.2 + 2.2, -21.6, W * 0.2 + 5, -16.6, 1), ramp: 'cream', tone: 0.3, shade: 0.3, texture: 'stripes', seed: 6 });
    }
    drift(add, r, { x: -W * 0.3, w: 18, h: 3.4, ramp: SN });
    drift(add, r, { x: W * 0.32, w: 16, h: 3, ramp: SN });
  }),
  fam('globe', 'Giant snow globe', 'Curiosities', { main: ICE, accent: GOLD, spec: { R: [20, 24], base: [WD, RED, CL], scene: ['house', 'snowman'] }, night: true, tags: ['magic', 'snow', 'glass', 'shiny'] }, (k) => {
    const { add, r, q, night } = k;
    const R = q.R;
    const cy = -10 - R * 0.92;
    add({ name: 'Base', type: 'path', pts: [[-R * 0.8, 0.4], [-R * 0.86, -4], [-R * 0.66, -10.4], [R * 0.66, -10.4], [R * 0.86, -4], [R * 0.8, 0.4]], sharp: [0, 5], ramp: q.base, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.4, texture: q.base === WD ? 'grain' : undefined, seed: 3, cast: 0.3 });
    add({ name: 'Gold band', type: 'path', pts: rrect(-R * 0.78, -6.6, R * 0.78, -4.2, 0.8), ramp: GOLD, tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.6 });
    const inside = add({ name: 'Inside', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R }, ramp: ICE, tone: 0.15, shade: 0.35, rim: 0.3 });
    add({ name: 'Snow ground', type: 'path', pts: [[-R - 2, cy + R * 0.3], [-R * 0.4, cy + R * 0.12], [R * 0.3, cy + R * 0.22], [R + 2, cy + R * 0.16], [R + 2, cy + R + 2], [-R - 2, cy + R + 2]], ramp: SN, tone: 0.1, shade: 0.4, rim: 0.5, clip: inside.id });
    const gx = R * 0.05;
    const gy = cy + R * 0.2;
    if (q.scene === 'house') {
      add({ name: 'Tiny house', type: 'path', pts: rrect(gx - 6, gy - 9, gx + 6, gy, 0.6), ramp: PINK, tone: 0.7, shade: 0.5, rim: 0.4, clip: inside.id });
      add({ name: 'Tiny roof', type: 'path', pts: [[gx - 8, gy - 8.4], [gx, gy - 15.4], [gx + 8, gy - 8.4]], sharp: [0, 1, 2], ramp: SN, tone: 0.1, shade: 0.4, rim: 0.5, clip: inside.id });
      glass(add, { type: 'path', pts: rrect(gx - 3.6, gy - 6.6, gx - 0.6, gy - 3.6, 0.4) }, { night, ramp: GOLD, tone: 0.4, name: 'Tiny window', clip: inside.id });
      add({ name: 'Tiny door', type: 'path', pts: archPts(gx + 1.2, gy - 6, gx + 4, gy, 0.2), ramp: WD, tone: 1.2, shade: 0.3, clip: inside.id });
    } else {
      add({ name: 'Tiny pine', type: 'path', pts: [[gx - 6, gy - 17], [gx - 12, gy - 1], [gx, gy - 1]], sharp: [0, 1, 2], ramp: PN, tone: 1, shade: 0.5, rim: 0.4, clip: inside.id });
      add({ name: 'Tiny snow', type: 'path', pts: [[gx - 6, gy - 17.6], [gx - 9, gy - 8.6], [gx - 6, gy - 10], [gx - 3, gy - 8.6]], ramp: SN, tone: 0.1, shade: 0.3, clip: inside.id });
      add({ name: 'Tiny snowman', type: 'ellipse', e: { cx: gx + 6, cy: gy - 3.2, rx: 3.8, ry: 3.6 }, ramp: SN, tone: 0.1, shade: 0.5, rim: 0.5, clip: inside.id });
      add({ name: 'Tiny head', type: 'ellipse', e: { cx: gx + 6, cy: gy - 8.6, rx: 2.6, ry: 2.5 }, ramp: SN, tone: 0.1, shade: 0.5, rim: 0.5, clip: inside.id });
      add({ name: 'Tiny hat', type: 'path', pts: rrect(gx + 4.2, gy - 13.4, gx + 7.8, gy - 10.6, 0.4), ramp: RED, tone: 0.8, shade: 0.4, clip: inside.id });
      starShape(add, gx - 6, cy - R * 0.6, 2.6, { ramp: GOLD, tone: 0.4, heart: false, name: 'Tiny star' });
    }
    for (const [fx, fy, s] of [[-0.5, -0.4, 1.9], [0.45, -0.5, 1.6], [0.6, 0.05, 1.4], [-0.25, -0.75, 1.3]]) glint(add, fx * R, cy + fy * R, s, { a: 0.95 });
    add({ name: 'Glass', type: 'ellipse', e: { cx: 0, cy, rx: R, ry: R }, ramp: ICE, tone: 0.05, shade: 0.3, rim: 0.9, gloss: 0.9, alpha: 0.3, cast: 0.2 });
    add({ name: 'Shine', type: 'path', pts: arc(0, cy, R * 0.78, R * 0.78, 200, 250, 6).concat(arc(0, cy, R * 0.64, R * 0.64, 250, 200, 6)), color: '#ffffff', flat: true, alpha: 0.65, outline: false });
    add({ name: 'Collar', type: 'path', pts: rrect(-R * 0.66, -12, R * 0.66, -9.4, 1), ramp: GOLD, tone: 0.5, shade: 0.4, rim: 0.5, gloss: 0.6, cast: 0.3 });
    const glow = [];
    if (night) {
      halo(add, 0, cy, R * 0.9, { c: '#d8ecff', core: '#ffffff', a: 0.12 });
      glow.push(glowAt(0, cy, 90, '#d8ecff', 0.35));
    }
    return { glow, ...(night ? { moves: { kind: 'glow', amount: 0.12 } } : {}) };
  }),
  fam('thermo', 'Giant thermometer', 'Signs', { main: 'cream', accent: RED, spec: { h: [50, 58], frame: [TEAL, RED, WD] }, tags: ['sign', 'cold', 'silly'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    post(add, r, { x: 0, h: 14, w: 4, ramp: WD });
    add({ name: 'Frame', type: 'path', pts: rrect(-9.4, -H - 1.4, 9.4, -10, 5), ramp: q.frame, tone: 0.9, shade: 0.55, rim: 0.5, gloss: 0.3, cast: 0.35 });
    add({ name: 'Board', type: 'path', pts: rrect(-7.6, -H, 7.6, -11.6, 4), ramp: 'cream', tone: 0.2, shade: 0.45, rim: 0.4 });
    for (let i = 0; i < 6; i++) add({ name: 'Tick', type: 'line', pts: [[-5.6, -21 - i * 4.4], [-3, -21 - i * 4.4]], ramp: 'cream', tone: 3, w: i % 2 ? 0.6 : 0.9 });
    const tube = add({ name: 'Tube', type: 'path', pts: rrect(-1.9, -H + 5.6, 1.9, -17, 1.9), ramp: ICE, tone: 0.2, shade: 0.35, rim: 0.6, gloss: 0.7 });
    add({ name: 'Red line', type: 'path', pts: rrect(-1, -25, 1, -16, 1), ramp: RED, tone: 0.6, shade: 0.3, clip: tube.id });
    add({ name: 'Bulb', type: 'ellipse', e: { cx: 0, cy: -16.4, rx: 4, ry: 4 }, ramp: RED, tone: 0.6, shade: 0.45, rim: 0.5, gloss: 0.7, cast: 0.35 });
    const fy = -H + 1.6;
    for (const a of [0, 60, 120]) add({ name: 'Snowflake', type: 'line', pts: [[4.6 - cos(a * DEG) * 4.6, fy - sin(a * DEG) * 4.6], [4.6 + cos(a * DEG) * 4.6, fy + sin(a * DEG) * 4.6]], ramp: ICE, tone: 0.5, w: 1.3 });
    add({ name: 'Flake heart', type: 'ellipse', e: { cx: 4.6, cy: fy, rx: 1.2, ry: 1.2 }, ramp: ICE, tone: 0.2, shade: 0.3, gloss: 0.5 });
    snowCap(add, r, [[-7.6, -H + 1.4], [-4.6, -H - 1.2], [0, -H - 1.6], [3.4, -H - 1.4]], { th: 2.6, ramp: SN, drips: 1 });
    icicles(add, r, -6, 6, -10.2, { len: 4, ramp: ICE });
    drift(add, r, { w: 22, h: 3.6, ramp: SN });
  }),
  fam('weather', 'Weather station', 'Machines', { main: 'cream', accent: 'iron', spec: { h: [56, 66], sock: [RED, GOLD] }, tags: ['wind', 'weather', 'science'] }, (k) => {
    const { add, r, q } = k;
    const H = q.h;
    add({ name: 'Pole', type: 'path', pts: rrect(-1.4, -H, 1.4, 0.4, 1), ramp: 'iron', tone: 1, shade: 0.55, rim: 0.5, gloss: 0.3 });
    for (const sd of [-1, 1]) add({ name: 'Box leg', type: 'line', pts: [[sd * 8, 0.4], [sd * 6, -16]], ramp: 'cream', tone: 1.2, w: 1.6 });
    add({ name: 'Weather box', type: 'path', pts: rrect(-10, -30, 10, -16, 1), ramp: 'cream', tone: 0.3, shade: 0.5, rim: 0.4, texture: 'stripes', seed: 2, cast: 0.35 });
    add({ name: 'Box roof', type: 'path', pts: [[-12, -29.6], [0, -35], [12, -29.6]], sharp: [0, 1, 2], ramp: 'cream', tone: 0.5, shade: 0.5, rim: 0.5, cast: 0.45 });
    snowCap(add, r, [[-11.6, -29.8], [-6, -32.4], [0, -35], [6, -32.4], [11.6, -29.8]], { th: 3, ramp: SN, drips: 1 });
    add({ name: 'Hub', type: 'ellipse', e: { cx: 0, cy: -H - 1, rx: 1.8, ry: 1.8 }, ramp: 'iron', tone: 0.7, shade: 0.4, gloss: 0.5 });
    for (const [x, y, sd] of [[-9, -H - 1.8, -1], [8, -H - 0.4, 1], [1, -H - 3.4, 1]]) {
      add({ name: 'Cup arm', type: 'line', pts: [[0, -H - 1], [x, y]], ramp: 'iron', tone: 1.2, w: 0.9 });
      add({ name: 'Cup', type: 'path', pts: arc(x, y, 2.8, 2.6, sd > 0 ? -90 : 90, sd > 0 ? 90 : 270, 8), ramp: q.sock, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, cast: 0.35 });
    }
    add({ name: 'Sock arm', type: 'line', pts: [[1, -H * 0.72], [10, -H * 0.72]], ramp: 'iron', tone: 1.1, w: 1.2 });
    add({ name: 'Sock ring', type: 'ellipse', e: { cx: 11, cy: -H * 0.72 + 3.4, rx: 1.4, ry: 3.6 }, ramp: 'iron', tone: 0.8, shade: 0.4, rim: 0.4 });
    const sock = add({ name: 'Wind sock', type: 'path', pts: [[11, -H * 0.72], [24, -H * 0.72 + 2.4], [26, -H * 0.72 + 4.4], [24, -H * 0.72 + 6], [11, -H * 0.72 + 7]], sharp: [0, 4], ramp: q.sock, tone: 0.75, shade: 0.5, rim: 0.5, texture: 'folds', seed: 4, cast: 0.35 });
    const stripes = [0.33, 0.7].map((t) => add({ name: 'Sock stripe', type: 'path', pts: rrect(11 + t * 13 - 2.2, -H * 0.72 - 1, 11 + t * 13 + 2.2, -H * 0.72 + 9, 0.3), ramp: 'cream', tone: 0.2, shade: 0.3, outline: false, clip: sock.id }).id);
    drift(add, r, { w: 26, h: 3.6, ramp: SN });
    return { moves: { kind: 'cloth', parts: [sock.id, ...stripes], pivot: [11, round(-H * 0.72 + 3.4)] } };
  }),
  fam('shovel', 'Shovel in the snow', 'Winter play', { main: TEAL, accent: WD, spec: { c: [TEAL, RED, GOLD, CL], tilt: [-16, -6] }, tags: ['dig', 'tool', 'snow'] }, (k) => {
    const { add, r, q } = k;
    drift(add, r, { x: 2, w: 40, h: 12, ramp: SN, name: 'Snow heap' });
    const blade = add({ name: 'Blade', type: 'path', pts: turn(rrect(-8, -13, 8, 2, 2.6), q.tilt, 0, -6), ramp: q.c, tone: 0.8, shade: 0.55, rim: 0.55, gloss: 0.5, cast: 0.35 });
    add({ name: 'Blade rim', type: 'line', pts: turn([[-7.4, -12], [7.4, -12]], q.tilt, 0, -6), ramp: q.c, tone: 1.6, w: 1, clip: blade.id });
    const [sx, sy] = turn([[1, -6]], q.tilt, 0, -6)[0];
    starShape(add, sx, sy, 3.2, { ramp: 'cream', tone: 0.2, rot: -90 + q.tilt, heart: false, name: 'Star sticker' });
    snowCap(add, r, turn(edge(-7.6, 7.6, -13, 4), q.tilt, 0, -6), { th: 2.4, ramp: SN, drips: 1 });
    const top = turn([[0, -46]], q.tilt, 0, -6)[0];
    add({ name: 'Shaft', type: 'path', pts: ribbonOf([turn([[0, -12]], q.tilt, 0, -6)[0], top], 2.6, 2.4), ramp: WD, tone: 1.1, shade: 0.5, rim: 0.45, texture: 'grain', seed: 4 });
    add({ name: 'D-grip', type: 'line', pts: turn(arc(0, -49.4, 4, 3.6, 0, 360, 14), q.tilt, 0, -6), ramp: DEEP, tone: 1, w: 1.8 });
    add({ name: 'Mitten', type: 'path', pts: lumpPts(r, top[0] - 3, top[1] + 3.4, 3.2, 3.8, 0.05, 12), ramp: RED, tone: 0.8, shade: 0.5, rim: 0.45, texture: 'weave', seed: 5, cast: 0.45 });
    add({ name: 'Mitten cuff', type: 'path', pts: rrect(top[0] - 6, top[1] - 1.4, top[0] - 0.2, top[1] + 0.8, 0.8), ramp: 'cream', tone: 0.3, shade: 0.3, texture: 'stripes', seed: 6 });
    drift(add, r, { x: -2, w: 30, h: 5, ramp: SN });
    lump(add, r, 15, -4.4, 4.4, 4.2, { ramp: SN, tone: 0.18, name: 'Snowball', cast: 0.5 });
  }),
];

// The saved picks: [family, seed, extra tags]. Each becomes a saved prop (and its season and night looks).
export const SAVED = [
  ['pine', 1, ['tall']], ['pine', 3, ['small']], ['firs', 1, []], ['birch', 1, []], ['holly', 2, ['festive']], ['shrub', 1, []], ['snowdrops', 1, ['spring']],
  ['boulder', 1, []], ['cairn', 4, ['scarf']],
  ['snowman', 2, ['top hat']], ['snowman', 6, ['bucket']], ['snowpal', 2, ['earmuffs']],
  ['sled', 6, []], ['saucer', 1, []], ['toboggan', 3, []], ['skis', 1, []], ['snowballs', 5, []], ['fort', 4, []], ['skates', 2, []],
  ['igloo', 1, []], ['cabin', 6, []], ['woodpile', 1, []],
  ['icestar', 5, []], ['icecastle', 4, []], ['icecone', 3, []],
  ['pondedge', 2, []], ['icehole', 4, []], ['icicles', 1, []], ['chairlift', 2, []],
  ['snowlantern', 4, []], ['lamppost', 1, ['wreath']], ['lamppost', 4, []], ['icelantern', 1, []],
  ['cocoa', 2, []], ['vending', 1, []], ['snowmobile', 1, []], ['mailbox', 1, []], ['signpost', 3, []], ['fence', 1, ['picket']], ['fence', 2, ['rail']],
  ['bench', 1, []], ['globe', 4, []], ['thermo', 3, []], ['weather', 1, []], ['shovel', 2, []],
];

// ---------- backgrounds ----------
const SKY = skies({
  dawn: ['#8a9ad8', '#e6b6cc', '#ffe6cc'],
  day: ['#7ab4ec', '#bcdcf6', '#f0f7ff'],
  golden: ['#8aa0dc', '#f0caa8', '#ffe8c4'],
  dusk: ['#4e4a96', '#b886b8', '#f8b8a8'],
  night: ['#1e2452', '#2e3a74', '#4a5a96'],
});
// (the night of the frozen lake: an aurora's green band low in the sky)
const AURORA_SKY = { ...SKY, night: { ...SKY.night, stops: [[0, '#1a2050'], [0.3, '#24386e'], [0.5, '#2a5a74'], [0.66, '#2e4878'], [1, '#4a5a96']] } };
// spring: the thaw (the hills and the near snow turn to grass, the trees lose their snow; the peaks keep theirs)
const thaw = (...ids) => ({ layers: Object.fromEntries(ids.map((id) => [id, { ramps: { [SN]: MINT } }])) });
const W = 640;
export const BACKGROUNDS = [
  () => bgSet({
    id: 'quiet_snowfield', name: 'Quiet snowfield', theme: THEME, tags: ['open', 'hills', 'snow', 'mountains'], w: W, sky: SKY,
    seasons: { spring: { layers: { ...thaw('far_hills', 'mid_hills', 'snow').layers, wood: { ramps: { [SN]: PN } } } } },
    layers: [
      { id: 'clouds', depth: 0.04, scroll: 0.1, y: 196, w: W, haze: 0.1, shapes: clouds(11, { w: W, n: 4, y: -110, size: 1.1, ramp: SN, under: CL }) },
      { id: 'mountains', depth: 0.15, scroll: 0.2, y: 244, w: W, haze: 0.5, shapes: peaks(12, { w: W, base: 26, amp: 84, n: 5, ramp: DEEP, snowRamp: SN, tone: 0.5, snowline: 0.42 }) },
      { id: 'far_hills', depth: 0.32, scroll: 0.35, y: 268, w: W, haze: 0.3, shapes: snowHills(13, { w: W, base: 22, amp: 12, ramp: SN, tone: 0.35, trees: 9, treeRamp: PN, treeSnow: SN, treeH: 15 }) },
      { id: 'mid_hills', depth: 0.5, scroll: 0.5, y: 300, w: W, haze: 0.12, shapes: snowHills(14, { w: W, base: 20, amp: 15, ramp: SN, tone: 0.25, trees: 5, treeRamp: PN, treeSnow: SN, treeH: 26, glints: 4 }) },
      { id: 'wood', depth: 0.7, scroll: 0.7, y: 330, w: W, haze: 0.04, shapes: pineRow(15, { w: W, n: 4, h: 96, hv: 0.3, ramp: PN, snowRamp: SN, trunkRamp: WD, ground: 10, detail: 2, gap: 0.5 }) },
      { id: 'snow', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: snowGround(16, { w: W, h: 26, ramp: SN, drifts: 5, glints: 7, tufts: 3, tuftRamp: GOLD }) },
    ],
    fog: [{ between: ['mountains', 'far_hills'], y: 248, h: 30, colour: '#f4f8ff', alpha: 0.42 }, { between: ['far_hills', 'mid_hills'], y: 282, h: 22, colour: '#f4f8ff', alpha: 0.24 }],
    foreground: [{ id: 'pine_frame', scroll: 1.3, y: 360, w: W, shapes: frame(17, { w: W, kind: 'pine', ramp: PN }) }],
  }),
  () => bgSet({
    id: 'snowy_pine_wood', name: 'Snowy pine wood', theme: THEME, tags: ['forest', 'pines', 'snow', 'hush'], w: W, sky: SKY,
    seasons: { spring: { layers: { far_pines: { ramps: { [SN]: PN } }, mid_pines: { ramps: { [SN]: PN } }, near_pines: { ramps: { [SN]: PN } }, ...thaw('snow').layers } } },
    layers: [
      { id: 'clouds', depth: 0.04, scroll: 0.12, y: 186, w: W, haze: 0.1, shapes: clouds(21, { w: W, n: 3, y: -100, size: 0.9, ramp: SN, under: CL, alpha: 0.85 }) },
      { id: 'far_pines', depth: 0.2, scroll: 0.25, y: 262, w: W, haze: 0.5, shapes: pineRow(22, { w: W, n: 22, h: 44, hv: 0.3, ramp: PN, snowRamp: SN, ground: 8, detail: 0 }) },
      { id: 'mid_pines', depth: 0.45, scroll: 0.45, y: 298, w: W, haze: 0.18, shapes: pineRow(23, { w: W, n: 13, h: 70, hv: 0.3, ramp: PN, snowRamp: SN, trunkRamp: WD, ground: 10, detail: 1 }) },
      { id: 'near_pines', depth: 0.72, scroll: 0.72, y: 334, w: W, haze: 0.03, shapes: pineRow(24, { w: W, n: 5, h: 128, hv: 0.25, ramp: PN, snowRamp: SN, trunkRamp: WD, ground: 12, detail: 2, gap: 0.55 }) },
      { id: 'snow', depth: 0.92, scroll: 0.92, y: 360, w: W, haze: 0, shapes: snowGround(25, { w: W, h: 24, ramp: SN, drifts: 6, glints: 8, tufts: 2, tuftRamp: GOLD }) },
    ],
    fog: [{ between: ['far_pines', 'mid_pines'], y: 268, h: 28, colour: '#eef4ff', alpha: 0.4 }, { between: ['mid_pines', 'near_pines'], y: 304, h: 22, colour: '#eef4ff', alpha: 0.22 }],
    foreground: [{ id: 'drift_frame', scroll: 1.25, y: 360, w: W, shapes: frame(26, { w: W, kind: 'drifts', ramp: PN }) }],
  }),
  () => {
    const hm = hamlet(33, { w: W, n: 3, s: 0.9, wall: WD, roof: RED, snowRamp: SN, glassRamp: GOLD, ground: 2, layer: 'shore' });
    const aur = auroraLamps(37, { w: W, layer: 'aurora', y: -170, amp: 26, n: 28, cols: ['#5af0b8', '#8af0d8', '#c8a0f8'], k: 0.3, rad: 44 });
    return bgSet({
      id: 'frozen_lake', name: 'Frozen lake', theme: THEME, tags: ['lake', 'ice', 'skate', 'aurora', 'village'], w: W, sky: AURORA_SKY,
      seasons: { spring: { layers: { ...thaw('far_shore', 'bank').layers, lake: { ramps: { [ICE]: TEAL } } } } },
      lights: { ...COLD_LIGHTS, dusk: { ...COLD_LIGHTS.dusk, lamps: [...hm.lamps.map((l) => ({ ...l, k: 0.35 })), ...aur.map((l) => ({ ...l, k: l.k * 0.3 }))] }, night: { ...COLD_LIGHTS.night, lamps: [...hm.lamps, ...aur] } },
      layers: [
        { id: 'aurora', depth: 0.01, scroll: 0.06, y: 250, w: W, haze: 0, ink: 0, shapes: veil(W, -250) },
        { id: 'mountains', depth: 0.12, scroll: 0.18, y: 236, w: W, haze: 0.5, shapes: peaks(31, { w: W, base: 30, amp: 70, n: 4, ramp: DEEP, snowRamp: SN, tone: 0.5, snowline: 0.4 }) },
        { id: 'far_shore', depth: 0.28, scroll: 0.32, y: 262, w: W, haze: 0.3, shapes: pineRow(32, { w: W, n: 18, h: 34, hv: 0.3, ramp: PN, snowRamp: SN, ground: 6, detail: 0, gap: 0.8 }) },
        { id: 'shore', depth: 0.32, scroll: 0.34, y: 268, w: W, haze: 0.22, shapes: hm.shapes },
        { id: 'lake', depth: 0.5, scroll: 0.5, y: 318, w: W, haze: 0.06, shapes: frozenLake(34, { w: W, h: 46, ramp: ICE, snowRamp: SN, tone: 0.4 }) },
        { id: 'bank', depth: 0.9, scroll: 0.9, y: 360, w: W, haze: 0, shapes: snowGround(35, { w: W, h: 22, ramp: SN, drifts: 4, glints: 6, tufts: 5, tuftRamp: GOLD }) },
      ],
      fog: [{ between: ['mountains', 'far_shore'], y: 246, h: 26, colour: '#f4f8ff', alpha: 0.4 }, { between: ['lake', 'bank'], y: 322, h: 18, colour: '#f4f8ff', alpha: 0.2 }],
      foreground: [{ id: 'grass_frame', scroll: 1.3, y: 360, w: W, shapes: frame(36, { w: W, kind: 'drifts', ramp: PN }) }],
    });
  },
];

// ---------- effects ----------
const T = { theme: THEME };
export const FX = [
  fxOf('snowfields_snowfall', 'Gentle snowfall', { ...T, dur: 4, loop: true, cat: 'weather', element: 'ice', tags: ['snow', 'weather', 'soft'] })
    .loop('Far flakes', 'drift', { a: 0.65, ...VIEW, n: 14, s0: 2.2, s1: 2.2, cycles: 1, xcycles: 0, sway: 10, swayK: 2, shape: 'mote', color: '#f4f8ff', core: '#ffffff', seed: 3 })
    .loop('Flakes', 'drift', { ...VIEW, n: 12, s0: 3.8, s1: 3.8, cycles: 2, xcycles: 0, sway: 18, swayK: 2, spin: 1, shape: 'flake', color: '#e4eeff', core: '#ffffff', seed: 5 })
    .loop('Big soft flakes', 'drift', { a: 0.9, ...VIEW, n: 5, s0: 5.6, s1: 5.6, cycles: 2, xcycles: 1, sway: 24, swayK: 2, spin: 1, shape: 'flake', color: '#f0f6ff', core: '#ffffff', seed: 9 })
    .done(),
  fxOf('snowfields_frost_sparkles', 'Frost sparkles', { ...T, dur: 4, loop: true, cat: 'ambient', element: 'ice', tags: ['frost', 'sparkle', 'ground'] })
    .loop('Sparkles in the snow', 'drift', { w: 520, h: 50, y: -16, n: 16, s0: 4.4, s1: 4.4, cycles: 0, xcycles: 0, twinkle: 1, twK: 2, shape: ['twinkle', 'sparkle'], colors: ['#ffffff', '#e0f0ff', '#fff4e0'], core: '#ffffff', seed: 7, add: true })
    .loop('Glints', 'drift', { a: 0.8, w: 520, h: 30, y: -8, n: 6, s0: 2, s1: 2, cycles: 0, xcycles: 0, twinkle: 1, twK: 3, shape: 'sparkle', color: '#d8ecff', core: '#ffffff', seed: 11 })
    .done(),
  fxOf('snowfields_blowing_snow', 'Blowing snow', { ...T, dur: 3, loop: true, cat: 'weather', element: 'wind', tags: ['wind', 'snow', 'drift'] })
    .loop('Snow on the wind', 'streaks', { a: 0.55, n: 14, w: VIEW.w, h: 120, y: -40, len: 22, thick: 1.4, angle: 6, cycles: 3, curl: 0.4, color: '#e8f2ff', core: '#ffffff', seed: 4 })
    .loop('Swept flakes', 'drift', { w: VIEW.w, h: 90, y: -30, n: 12, s0: 2.6, s1: 2.6, cycles: 0, xcycles: -3, sway: 6, swayK: 3, spin: 2, shape: 'flake', color: '#eef4ff', core: '#ffffff', seed: 8 })
    .loop('Low haze', 'wisps', { a: 0.35, y: -10, n: 5, w: VIEW.w, h: 30, s0: 34, s1: 34, stretch: 3.4, xcycles: 1, color: '#f0f6ff', core: '#ffffff', seed: 6 })
    .done(),
  fxOf('snowfields_cocoa_steam', 'Steam from a warm mug', { ...T, dur: 3, loop: true, cat: 'ambient', element: 'fire', size: 'tap', tags: ['steam', 'warm', 'drink'] })
    .loop('Steam', 'emit', { n: 6, w: 6, h: 2, s0: 4, s1: 11, rise: 26, sway: 4, cycles: 2, fin: 0.2, fout: 0.55, shape: 'cloud', color: '#fff8f0', core: '#ffffff', seed: 3 })
    .loop('A little heart', 'emit', { a: 0.85, n: 1, w: 4, h: 2, s0: 2.4, s1: 3.6, rise: 30, sway: 3, cycles: 1, fin: 0.2, fout: 0.5, shape: 'heart', color: '#f8a8c0', core: '#ffffff', seed: 5 })
    .done(),
  fxOf('snowfields_snowball_hit', 'Snowball splat', { ...T, dur: 0.7, cat: 'impact', element: 'ice', size: 'hit', tags: ['snowball', 'hit', 'play'] })
    .add('Burst', 'glow', { t0: 0, t1: 0.3, y: -16, s0: 6, s1: 24, a0: 0.9, a1: 0, color: '#e8f2ff', core: '#ffffff', ease: 'out', add: true })
    .add('Snow puffs', 'icons', { t0: 0, t1: 0.6, y: -16, n: 6, s0: 6, s1: 8, a0: 1, a1: 0, spread0: 2, spread1: 20, rise: 4, shape: 'cloud', color: '#f4f8ff', core: '#ffffff', seed: 3 })
    .add('Clumps', 'icons', { t0: 0.02, t1: 0.7, y: -16, n: 7, s0: 2.6, s1: 2, a0: 1, a1: 0.6, spread0: 3, spread1: 30, fall: 26, shape: 'cloud', color: '#ffffff', core: '#ffffff', seed: 5 })
    .add('Flakes', 'sparkles', { t0: 0.05, t1: 0.7, y: -16, n: 5, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 4, spread1: 26, color: '#d8ecff', core: '#ffffff', seed: 7 })
    .done(),
  fxOf('snowfields_frost_bloom', 'Frost bloom', { ...T, dur: 1, cat: 'magic', element: 'ice', size: 'hit', tags: ['frost', 'ice', 'cast'] })
    .add('Cold light', 'glow', { t0: 0, t1: 0.45, y: -20, s0: 8, s1: 30, a0: 0.9, a1: 0, color: '#a8d8ff', core: '#ffffff', add: true })
    .add('Frost flower', 'bloom', { t0: 0, t1: 0.6, y: -20, n: 6, s0: 6, s1: 22, a0: 1, a1: 0, open: 0.5, color: '#c8e8ff', core: '#ffffff' })
    .add('Ice crystals', 'icons', { t0: 0.04, t1: 0.9, y: -20, n: 6, s0: 4, s1: 3, a0: 1, a1: 0.3, spread0: 4, spread1: 28, shape: 'crystal', aimed: 90, color: '#a8d8ff', core: '#ffffff', seed: 13 })
    .add('Ring', 'ring', { t0: 0.05, t1: 0.6, y: -20, s0: 6, s1: 34, a0: 0.8, a1: 0, thick: 4, color: '#c8e8ff', core: '#ffffff' })
    .add('Flakes', 'sparkles', { t0: 0.12, t1: 1, y: -20, n: 6, s0: 3, s1: 2, a0: 1, a1: 0.2, spread0: 6, spread1: 30, rise: 10, color: '#e8f4ff', core: '#ffffff', seed: 17 })
    .done(),
  fxOf('snowfields_warm_up', 'Warmed by the fire', { ...T, dur: 1.4, cat: 'buff', element: 'fire', size: 'hit', tags: ['warm', 'cozy', 'buff'] })
    .add('Warm glow', 'halo', { t0: 0, t1: 1.4, y: -22, s0: 28, s1: 32, a0: 0.7, a1: 0, pulse: 0.08, cycles: 2, color: '#ffc890', core: '#fff4e0', add: true, fadeIn: 0.15 })
    .add('Little flames', 'emit', { t0: 0, t1: 1.3, y: -4, n: 6, w: 34, h: 4, s0: 4.6, s1: 2.6, rise: 38, sway: 4, cycles: 1, fin: 0.15, fout: 0.5, shape: 'flame', color: '#ffb070', core: '#fff4d0', seed: 9 })
    .add('Hearts', 'emit', { t0: 0.2, t1: 1.4, y: -10, n: 3, w: 26, h: 6, s0: 3.6, s1: 4.6, rise: 34, sway: 5, cycles: 1, fin: 0.2, fout: 0.5, shape: 'heart', color: '#f8a0b8', core: '#ffffff', seed: 11 })
    .done(),
  fxOf('snowfields_branch_poof', 'Snow off a branch', { ...T, dur: 1.2, cat: 'feedback', element: 'ice', size: 'tap', tags: ['snow', 'fall', 'shake'] })
    .add('Falling snow', 'icons', { t0: 0, t1: 1.2, y: -40, n: 8, s0: 3, s1: 2.4, a0: 1, a1: 0.5, spread0: 2, spread1: 14, fall: 46, cone: 120, aim: 90, shape: 'cloud', color: '#ffffff', core: '#ffffff', seed: 3 })
    .add('Puff', 'icons', { t0: 0, t1: 0.5, y: -40, n: 4, s0: 5, s1: 7, a0: 0.9, a1: 0, spread0: 2, spread1: 12, shape: 'cloud', color: '#f4f8ff', core: '#ffffff', seed: 5 })
    .add('Glints', 'sparkles', { t0: 0.1, t1: 1.1, y: -34, n: 4, s0: 2.6, s1: 1.8, a0: 1, a1: 0.2, spread0: 4, spread1: 18, rise: -14, color: '#e0f0ff', core: '#ffffff', seed: 7 })
    .done(),
];
