// Cake and cookie town's generators (docs/library.md, pack 8 "Whimsy"): cookie houses, icing roofs. Its palette (the
// Colours tool's way: each ramp from one of its bakes' colours, lit warm and shaded cool, a soft ink), its prop
// families (cookie houses, cake towers, cupcake cottages, biscuit fences, candle lamps, dessert benches, a doughnut
// fountain, bakery stalls, teacup topiaries, buttercream bushes, the pantry's jars and sacks, hanging bakery signs, a
// wafer bridge, a cookie windmill, cupcake lantern strings), its background sets and its effects. Built on the
// pack's kit (../candy_land/kit.js). Every draft a pure function of its seed (never Math.random).
import { propFamily, paletteOf, rngOf, oval, arc, rrect, topRound, archBox, dome, spine, ribbonOf, spiral, star, heart, puffs, scallops, edgeBand, dripEdge, wave, rod, tuft, rosette, blob, shift, turn, snowCap, glint, sprinkles, stripesIn, bow, glowAt, lerp, clamp, r1, DEG, builder } from '../candy_land/kit.js';
import { ridgeTop, stripUnder, bandUnder, topAt, placesAlong, wrapEach, peaksTop, capsOf, cloudShape, layerOf, lightsOf, skyOf } from '../candy_land/kitbg.js';
import { fx, drift, emit, burst, glyph, glow, ring, sparkles, swirl, halo, puffsL, textL } from '../candy_land/kitfx.js';

const T = 'cake_town';
const { cos, sin, abs, min, max, round, PI } = Math;

export const PALETTE = paletteOf('cake', {
  cookie: '#e4aa68',
  ginger: '#a8643a',
  choc: '#7a4a48',
  jam: '#e04a64',
  pink: { c: '#ffc4dc', light: true, s: 0.75, l: 0.8 },
  mint: '#86d6b4',
  lemon: '#ffd866',
  blue: '#8cb8f4',
  lilac: '#c4a4ee',
  icing: { c: '#fff8f4', light: true, s: 0.3, l: 0.86 },
});
const ROOFS = ['cake_pink', 'cake_mint', 'cake_blue', 'cake_lilac', 'cake_choc'];
const SNOW = { ramp: 'cake_icing', tone: 0.05, shade: 0.3, rim: 0.4 };
const WHITE = { color: '#ffffff', flat: true, outline: false };

// ---------- shared little parts ----------
// A window of sugar glass in an icing frame, with its cross of piped icing; lit warm at night. Returns the glass.
function sugarWindow(B, x, y, w, h, o, { round: isRound = false, arch = false } = {}) {
  const lit = o.night;
  const frame = isRound ? B.ell('Icing frame', x, y, w / 2 + 1.4, h / 2 + 1.4, { ramp: 'cake_icing', tone: 0.15, shade: 0.35, rim: 0.4 })
    : B.path('Icing frame', arch ? archBox(x - w / 2 - 1.4, y - h / 2 - 1.4, x + w / 2 + 1.4, y + h / 2 + 1.4) : rrect(x - w / 2 - 1.4, y - h / 2 - 1.4, x + w / 2 + 1.4, y + h / 2 + 1.4, 1.6), { soft: false, ramp: 'cake_icing', tone: 0.15, shade: 0.35, rim: 0.4 });
  void frame;
  const gl = { ...(lit ? { color: '#ffe6a0', shade: 0.15, gloss: 0.2 } : { ramp: 'cake_lemon', tone: 0.35, shade: 0.4, gloss: 0.7 }), outline: false };
  const g = isRound ? B.ell('Sugar glass', x, y, w / 2, h / 2, gl) : B.path('Sugar glass', arch ? archBox(x - w / 2, y - h / 2, x + w / 2, y + h / 2) : rrect(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 1), { soft: false, ...gl });
  B.line('Icing cross', [[x, y - h / 2], [x, y + h / 2]], { ramp: 'cake_icing', tone: 0.15, w: 1, clip: g });
  B.line('Icing cross', [[x - w / 2, y + (arch ? h * 0.08 : 0)], [x + w / 2, y + (arch ? h * 0.08 : 0)]], { ramp: 'cake_icing', tone: 0.15, w: 1, clip: g });
  return g;
}
// A gumdrop (the town's favourite trim).
function gumdrop(B, x, y, w, h, ramp, seed = 3, cast = 0.3) {
  return B.path('Gumdrop', dome(x, y, w, h, 0.4), { ramp, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.45, texture: 'speckle', seed, cast });
}
// A macaron seen from the side: two shells and their filling.
function macaron(B, x, y, w, ramp, fill = 'cake_icing') {
  const h = w * 0.26;
  B.path('Macaron shell', [[x - w / 2, y], ...arc(x, y, w / 2, h * 1.1, 180, 360, 8).slice(1, -1), [x + w / 2, y]], { ramp, tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
  B.path('Macaron filling', rrect(x - w * 0.46, y - 0.2, x + w * 0.46, y + h * 0.55, h * 0.25), { soft: false, ramp: fill, tone: 0.3, shade: 0.4, cast: 0.25 });
  B.path('Macaron shell', [[x - w / 2, y + h * 0.5], [x + w / 2, y + h * 0.5], ...arc(x, y + h * 0.5, w / 2, h * 0.9, 0, 180, 8).slice(1, -1)], { ramp, tone: 1.1, shade: 0.5, rim: 0.3, texture: 'speckle', seed: 2 });
}
// A cupcake: pleated paper, a swirl of frosting, a cherry (or sprinkles).
function cupcake(B, x, y, w, paper, frost, top = 'cherry') {
  const h = w * 0.7;
  const wrap = B.path('Cupcake paper', [[x - w * 0.36, y], [x - w / 2, y - h * 0.55], [x + w / 2, y - h * 0.55], [x + w * 0.36, y]], { sharp: [0, 1, 2, 3], ramp: paper, tone: 0.8, shade: 0.5, rim: 0.4 });
  for (let i = 1; i < 4; i++) B.line('Pleat', [[x - w * 0.36 + (w * 0.72 * i) / 4, y], [x - w / 2 + (w * i) / 4, y - h * 0.55]], { ramp: paper, tone: 1.9, w: 0.6, clip: wrap });
  const fr = B.path('Frosting', [[x - w * 0.56, y - h * 0.5], ...arc(x - w * 0.3, y - h * 0.62, w * 0.28, h * 0.22, 180, 300, 4).slice(1), ...arc(x, y - h * 0.86, w * 0.3, h * 0.3, 200, 340, 6), ...arc(x + w * 0.3, y - h * 0.62, w * 0.28, h * 0.22, 240, 360, 4).slice(0, -1), [x + w * 0.56, y - h * 0.5], [x, y - h * 0.42]], { sharp: [0, 15], ramp: frost, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.3 });
  void fr;
  if (top === 'cherry') B.ell('Cherry', x + w * 0.05, y - h * 1.12, w * 0.13, w * 0.13, { ramp: 'cake_jam', tone: 0.8, gloss: 0.8, rim: 0.4 });
  else B.path('Star', star(x, y - h * 1.12, w * 0.15, w * 0.07, 5), { ramp: 'cake_lemon', tone: 0.6, gloss: 0.4, rim: 0.4 });
}

// ---------- the families ----------
const cookiehouse = propFamily({
  id: 'cookiehouse', name: 'Cookie house', cat: 'Cookie houses', theme: T,
  spec: { style: ['gable', 'round', 'tall'], w: [46, 58], roof: ROOFS, wall: ['cake_ginger', 'cake_cookie'], door: ['cake_choc', 'cake_jam', 'cake_mint'], deco: ['heart', 'gumdrops', 'cane'] },
  seasons: ['winter'],
  night: true,
  tags: ['house', 'building', 'home'],
  make(B, q, r, o) {
    const W = q.style === 'tall' ? q.w * 0.78 : q.w;
    const Hw = q.style === 'tall' ? W * 1.12 : W * 0.6;
    const roofR = q.roof === q.wall ? 'cake_pink' : q.roof;
    const lit = [];
    if (q.style === 'round') {
      // chimney behind the dome
      B.path('Wafer chimney', rrect(W * 0.14, -Hw - W * 0.42, W * 0.28, -Hw - W * 0.1, 1.4), { soft: false, ramp: 'cake_cookie', tone: 0.7, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3 });
      B.path('Chimney icing', [...dome(W * 0.21, -Hw - W * 0.41, W * 0.19, 2.6, 0.2, 6), ...dripEdge(W * 0.115, W * 0.305, -Hw - W * 0.41, [{ x: W * 0.17, len: 2, w: 2 }], 0.2)], { ramp: 'cake_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
      const wall = B.path('Cookie wall', topRound(-W / 2, -Hw, W / 2, 0, W * 0.22), { soft: false, ramp: q.wall, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4 });
      void wall;
      // the dome roof of candy buttons, icing dripping from its edge
      const rf = B.path('Candy-button roof', dome(0, -Hw + 3, W + 8, W * 0.5, 0.15, 14), { ramp: roofR, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.3, texture: 'tiles', seed: 5, cast: 0.35 });
      void rf;
      B.path('Roof icing', [...scallops(-W / 2 - 4, W / 2 + 4, -Hw + 3, 0.6, 1, -1), ...dripEdge(-W / 2 - 4, W / 2 + 4, -Hw + 4.6, [{ x: -W * 0.3, len: 3.4, w: 4 }, { x: W * 0.02, len: 4.6, w: 4.4 }, { x: W * 0.32, len: 3, w: 3.6 }], 0.6)], { ramp: 'cake_icing', tone: 0.1, shade: 0.35, rim: 0.4, gloss: 0.2, cast: 0.3 });
      lit.push(sugarWindow(B, -W * 0.22, -Hw * 0.5, W * 0.2, W * 0.2, o, { round: true }));
      if (o.season === 'winter') B.path('Snow', snowCap(arc(0, -Hw + 3, W / 2 + 3, W * 0.5, 200, 340, 12), 2.8, 6), SNOW);
      B.path('Gumdrop', dome(0, -Hw - W * 0.47, 9, 7, 0.4), { ramp: 'cake_jam', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.5, texture: 'speckle', seed: 9 });
    } else {
      const Hr = q.style === 'tall' ? W * 0.6 : W * 0.46;
      const eaveY = -Hw + 1;
      const peakY = -Hw - Hr;
      // chimney (behind the roof)
      const cx0 = q.style === 'tall' ? -W * 0.32 : W * 0.2;
      B.path('Wafer chimney', rrect(cx0 - 3.6, peakY + Hr * 0.2, cx0 + 3.6, eaveY - Hr * 0.25, 1.2), { soft: false, ramp: 'cake_cookie', tone: 0.7, shade: 0.5, rim: 0.4, texture: 'weave', seed: 3 });
      B.path('Chimney icing', [...dome(cx0, peakY + Hr * 0.22, 9.6, 2.6, 0.2, 6), ...dripEdge(cx0 - 4.8, cx0 + 4.8, peakY + Hr * 0.22, [{ x: cx0 - 1.6, len: 2.2, w: 2 }], 0.2)], { ramp: 'cake_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
      // the walls: one gingerbread house front (a gable)
      B.path('Gingerbread wall', [[-W / 2, 0], [-W / 2, eaveY], [0, peakY + 4], [W / 2, eaveY], [W / 2, 0]], { soft: false, ramp: q.wall, tone: 0.8, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4 });
      // the roof: a thick candy-button lid over the gable, icing piped along its edges
      const ov = 5;
      const th = q.style === 'tall' ? 7 : 7.5;
      const L0 = [-W / 2 - ov, eaveY + 2.4];
      const P0 = [0, peakY - 1];
      const R0 = [W / 2 + ov, eaveY + 2.4];
      const ang = Math.atan2(P0[1] - L0[1], P0[0] - L0[0]);
      const nx = -sin(ang);
      const ny = cos(ang);
      const roofPts = [L0, P0, R0, [R0[0] + nx * th * 0.1 - 1.2, R0[1] + th * 0.9], [0, P0[1] + th / max(0.4, cos(ang))], [L0[0] + 1.2 - nx * th * 0.1, L0[1] + th * 0.9]];
      B.path('Candy-button roof', roofPts, { soft: false, ramp: roofR, tone: 0.75, shade: 0.5, rim: 0.5, gloss: 0.25, texture: 'tiles', seed: 5, cast: 0.4 });
      B.path('Icing edge', edgeBand([L0[0] + 0.6, L0[1] + th * 0.9], [0, P0[1] + th / max(0.4, cos(ang))], 2.6, 6, 0.9), { ramp: 'cake_icing', tone: 0.1, shade: 0.3, rim: 0.4, cast: 0.3 });
      B.path('Icing edge', edgeBand([0, P0[1] + th / max(0.4, cos(ang))], [R0[0] - 0.6, R0[1] + th * 0.9], 2.6, 6, 0.9), { ramp: 'cake_icing', tone: 0.1, shade: 0.3, rim: 0.4, cast: 0.3 });
      B.line('Ridge icing', [L0, P0, R0], { ramp: 'cake_icing', tone: 0.1, w: 1.6 });
      if (o.season === 'winter') {
        B.path('Snow', snowCap([[L0[0] + 2, L0[1] - 1], [lerp(L0[0], 0, 0.5), lerp(L0[1], P0[1], 0.5) - 0.8], [0, P0[1] - 0.6]], 2.4, 3), SNOW);
        B.path('Snow', snowCap([[0, P0[1] - 0.6], [lerp(0, R0[0], 0.5), lerp(P0[1], R0[1], 0.5) - 0.8], [R0[0] - 2, R0[1] - 1]], 2.4, 4), SNOW);
      }
      // gable window, then the lower windows
      const gy = eaveY - Hr * 0.36;
      lit.push(sugarWindow(B, 0, gy, Hr * 0.36, Hr * 0.36, o, { round: true }));
      if (q.style === 'tall') {
        lit.push(sugarWindow(B, -W * 0.22, -Hw * 0.66, W * 0.22, W * 0.26, o, { arch: true }));
        lit.push(sugarWindow(B, W * 0.22, -Hw * 0.66, W * 0.22, W * 0.26, o, { arch: true }));
        B.path('Icing balcony', edgeBand([-W * 0.4, -Hw * 0.5], [W * 0.4, -Hw * 0.5], 2.4, 8, 0.8), { ramp: 'cake_icing', tone: 0.12, shade: 0.3, rim: 0.4, cast: 0.3 });
      }
      if (q.deco === 'heart') B.path('Heart cookie', heart(0, peakY - 4.5, 8, 7.2), { ramp: 'cake_jam', tone: 0.75, shade: 0.45, rim: 0.5, gloss: 0.5, cast: 0.3 });
      else if (q.deco === 'gumdrops') gumdrop(B, 0, peakY + 0.5, 8, 6.4, 'cake_lemon', 7);
    }
    // the door, its icing frame, its knob
    const dw = W * (q.style === 'tall' ? 0.34 : 0.27);
    const dh = q.style === 'round' ? Hw * 0.62 : q.style === 'tall' ? Hw * 0.34 : Hw * 0.66;
    const dx = q.style === 'round' ? W * 0.14 : 0;
    B.path('Icing door frame', archBox(dx - dw / 2 - 1.6, -dh - 1.6, dx + dw / 2 + 1.6, 0), { soft: false, ramp: 'cake_icing', tone: 0.15, shade: 0.35, rim: 0.4 });
    const door = B.path('Chocolate door', archBox(dx - dw / 2, -dh, dx + dw / 2, 0), { soft: false, ramp: q.door, tone: 0.9, shade: 0.5, rim: 0.4, texture: 'blocks', seed: 6 });
    B.ell('Knob', dx + dw * 0.26, -dh * 0.42, 1.2, 1.2, { ramp: 'cake_lemon', tone: 0.4, gloss: 0.7, clip: door });
    if (o.night) B.path('Door light', archBox(dx - dw / 2 + 1.4, -dh + 1.4, dx + dw / 2 - 1.4, -1), { soft: false, color: '#ffd890', alpha: 0.35, flat: true, outline: false, clip: door });
    if (q.style === 'gable') {
      lit.push(sugarWindow(B, -W * 0.32, -Hw * 0.52, W * 0.18, W * 0.18, o));
      lit.push(sugarWindow(B, W * 0.32, -Hw * 0.52, W * 0.18, W * 0.18, o));
    }
    // piped icing on the corners, gumdrops or a cane by the door
    B.line('Piped corner', [[-W / 2 + 0.8, -1], [-W / 2 + 0.8, -Hw * (q.style === 'round' ? 0.7 : 0.98)]], { ramp: 'cake_icing', tone: 0.1, w: 1.3 });
    B.line('Piped corner', [[W / 2 - 0.8, -1], [W / 2 - 0.8, -Hw * (q.style === 'round' ? 0.7 : 0.98)]], { ramp: 'cake_icing', tone: 0.1, w: 1.3 });
    if (q.deco === 'cane') {
      const x = dx - dw / 2 - 5;
      const id = B.path('Candy cane', ribbonOf([[x, 0], [x, -12], ...arc(x + 2.6, -12, 2.6, 2.6, 180, 360, 5).slice(1)], 2.4, 2.2), { ramp: 'cake_icing', tone: 0.3, shade: 0.5, rim: 0.4, cast: 0.3 });
      stripesIn(B, id, [x - 3, -17, x + 7, 1], { bw: 1.2, gap: 3, ramp: 'cake_jam' });
    }
    gumdrop(B, -W / 2 + 3, 0, 9, 7, 'cake_mint', 11);
    gumdrop(B, W / 2 - 3, 0, 8, 6.4, 'cake_lilac', 12);
    if (o.season === 'winter') B.path('Snow drift', [[-W / 2 - 4, 0], [-W / 4, -2.6], [W / 5, -2], [W / 2 + 4, 0]], { sharp: [0, 3], ...SNOW });
    const glows = o.night ? [{ x: 0, y: r1(-Hw * 0.45), r: W * 1.3, c: '#ffd890', k: 0.42, flicker: 0.06 }] : null;
    return { name: q.style === 'round' ? 'Round cookie cottage' : q.style === 'tall' ? 'Tall gingerbread house' : 'Gingerbread house', cat: 'Cookie houses', main: q.wall, accent: roofR, contact: { w: W + 10, a: 0.3 }, ...(glows ? { glow: glows, moves: { kind: 'glow', at: [0, r1(-Hw * 0.45)], amount: 0.06 } } : {}), tags: ['house', 'building', 'home', 'gingerbread', 'door'] };
  },
});

const caketower = propFamily({
  id: 'caketower', name: 'Cake tower', cat: 'Cake towers', theme: T,
  spec: { tiers: [3, 4], w: [40, 52], top: ['candle', 'cherry', 'flag'], scheme: ['pink', 'choc', 'lemon', 'mint'] },
  seasons: ['winter'],
  night: true,
  tags: ['tower', 'cake', 'building'],
  make(B, q, r, o) {
    const n = clamp(round(q.tiers), 3, 4);
    const schemes = { pink: ['cake_pink', 'cake_icing', 'cake_jam'], choc: ['cake_choc', 'cake_pink', 'cake_icing'], lemon: ['cake_lemon', 'cake_icing', 'cake_blue'], mint: ['cake_mint', 'cake_icing', 'cake_lilac'] };
    const cols = schemes[q.scheme];
    let y = 0;
    let w = q.w;
    const lit = [];
    for (let i = 0; i < n; i++) {
      const h = (n === 4 ? 13 : 15) - i * 0.6;
      const body = cols[i % 2 ? 1 : 0];
      const frost = cols[i % 2 ? 0 : 1];
      const id = B.path('Cake tier', rrect(-w / 2, y - h, w / 2, y, 2), { soft: false, ramp: body, tone: 0.75, shade: 0.55, rim: 0.45, ...(i ? { cast: 0.35 } : {}) });
      B.ell('Tier top', 0, y - h, w / 2, 2.2, { ramp: frost, tone: 0.25, shade: 0.25, rim: 0.4 });
      // the frosting over its top edge, dripping
      const nd = 3 + (w > 40 ? 1 : 0);
      const dr = Array.from({ length: nd }, (_, k) => ({ x: lerp(-w * 0.36, w * 0.36, (k + 0.5) / nd) + (r() - 0.5) * 3, len: 2 + r() * 3.4, w: 3 + r() * 1.6 }));
      B.path('Drip frosting', [[-w / 2, y - h - 0.4], [w / 2, y - h - 0.4], ...dripEdge(-w / 2, w / 2, y - h + 2.2, dr, 0.3).slice(0)], { sharp: [0, 1], ramp: frost, tone: 0.3, shade: 0.35, rim: 0.4, gloss: 0.3, clip: undefined });
      // a piped border of beads at its foot
      B.path('Piped border', [[-w / 2 - 0.6, y + 0.6], ...scallops(-w / 2 - 0.6, w / 2 + 0.6, y - 1.2, 1.4, max(5, round(w / 4.4)), -1, 4), [w / 2 + 0.6, y + 0.6]], { sharp: [0], ramp: cols[2], tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.2 });
      // windows (arched) and, at the bottom, a door
      if (i === 0) {
        const door = B.path('Door', archBox(-4.4, y - h + 3, 4.4, y - 1.4), { soft: false, ramp: 'cake_choc', tone: 0.9, shade: 0.5, rim: 0.3, texture: 'blocks', seed: 2, clip: id });
        void door;
        lit.push(sugarWindow(B, -w * 0.3, y - h * 0.5, 4.6, 6.2, o, { arch: true }));
        lit.push(sugarWindow(B, w * 0.3, y - h * 0.5, 4.6, 6.2, o, { arch: true }));
      } else if (i < n - 1 || n === 3) {
        lit.push(sugarWindow(B, (i % 2 ? -1 : 1) * w * 0.18, y - h * 0.48, 4.2, 5.6, o, { arch: true }));
      }
      if (o.season === 'winter') B.path('Snow', snowCap([[-w / 2 + 1, y - h - 0.8], [0, y - h - 1.6], [w / 2 - 1, y - h - 0.8]], 1.6, 3 + i), SNOW);
      y -= h + 1.2;
      w *= 0.76;
    }
    let glowY = y - 6;
    if (q.top === 'candle') {
      const c = B.path('Candle', rrect(-1.8, y - 13, 1.8, y + 1, 0.8), { soft: false, ramp: 'cake_blue', tone: 0.6, shade: 0.5, rim: 0.5 });
      stripesIn(B, c, [-3, y - 14, 3, y + 2], { bw: 1, gap: 2.6, ang: -40, ramp: 'cake_icing', tone: 0.1 });
      B.line('Wick', [[0, y - 13], [0.3, y - 15]], { ramp: 'cake_choc', tone: 2, w: 0.6 });
      B.path('Flame', [[0, y - 21.6], [1.9, y - 17.4], [1.2, y - 15], [0, y - 14.4], [-1.2, y - 15], [-1.9, y - 17.4]], { sharp: [0], color: o.night ? '#ffe9a0' : '#ffd060', shade: 0.2, outline: false, gloss: 0.4 });
      glowY = y - 17;
    } else if (q.top === 'cherry') {
      B.line('Cherry stem', [[0.6, y - 6], [2, y - 11], [4.6, y - 13]], { ramp: 'cake_mint', tone: 2.2, w: 1 });
      B.ell('Cherry', 0, y - 4.6, 4.8, 4.4, { ramp: 'cake_jam', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.8, cast: 0.35 });
    } else {
      B.line('Flag pole', [[0, y + 1], [0, y - 18]], { ramp: 'cake_cookie', tone: 1.4, w: 1.3 });
      B.path('Pennant', [[0.6, y - 18], [10, y - 15.4], [0.6, y - 12.6]], { sharp: [0, 1, 2], ramp: 'cake_jam', tone: 0.7, shade: 0.4, rim: 0.4, texture: 'folds', seed: 3 });
    }
    return { name: q.top === 'candle' ? 'Birthday cake tower' : q.top === 'flag' ? 'Cake castle tower' : 'Cherry cake tower', cat: 'Cake towers', main: cols[0], accent: cols[1], contact: { w: q.w + 6, a: 0.3 }, ...(o.night ? { glow: [{ x: 0, y: r1(glowY), r: 50, c: '#ffd890', k: 0.45, flicker: q.top === 'candle' ? 0.15 : 0.05 }, { x: 0, y: -10, r: q.w, c: '#ffd890', k: 0.3, flicker: 0.04 }], moves: { kind: q.top === 'candle' ? 'flicker' : 'glow', at: [0, r1(glowY)], amount: 0.12 } } : {}), tags: ['tower', 'cake', 'building', 'tall', 'windows'] };
  },
});

const cupcakehouse = propFamily({
  id: 'cupcakehouse', name: 'Cupcake cottage', cat: 'Cupcake cottages', theme: T,
  spec: { w: [40, 52], paper: ['cake_blue', 'cake_mint', 'cake_lilac', 'cake_lemon'], frost: ['cake_pink', 'cake_icing', 'cake_choc', 'cake_lemon'], top: ['cherry', 'candle', 'star'] },
  seasons: ['winter'],
  night: true,
  tags: ['house', 'cupcake', 'home'],
  make(B, q, r, o) {
    const W = q.w;
    const H = W * 0.62;
    const frost = q.frost === q.paper ? 'cake_pink' : q.frost;
    // the paper case: pleated, wider at the top
    const wrap = B.path('Cupcake case', [[-W * 0.38, 0], [-W / 2, -H], [W / 2, -H], [W * 0.38, 0]], { sharp: [0, 1, 2, 3], ramp: q.paper, tone: 0.8, shade: 0.55, rim: 0.45 });
    for (let i = 1; i < 7; i++) {
      if (i === 3 || i === 4) continue;
      B.line('Pleat', [[-W * 0.38 + (W * 0.76 * i) / 7, 0], [-W / 2 + (W * i) / 7, -H]], { ramp: q.paper, tone: 1.9, w: 0.8, clip: wrap });
    }
    B.path('Case rim', [[-W / 2 - 1, -H + 2.4], ...scallops(-W / 2 - 1, W / 2 + 1, -H + 0.6, 1.4, 9, -1, 4), [W / 2 + 1, -H + 2.4]], { sharp: [0], ramp: q.paper, tone: 0.4, shade: 0.4, rim: 0.4 });
    // door and window
    B.path('Icing door frame', archBox(-W * 0.14 - 1.4, -H * 0.66 - 1.4, W * 0.14 + 1.4, 0), { soft: false, ramp: 'cake_icing', tone: 0.15, shade: 0.35, rim: 0.4 });
    const door = B.path('Door', archBox(-W * 0.14, -H * 0.66, W * 0.14, 0), { soft: false, ramp: 'cake_choc', tone: 0.9, shade: 0.5, rim: 0.3, texture: 'blocks', seed: 3 });
    B.ell('Knob', W * 0.07, -H * 0.3, 1.2, 1.2, { ramp: 'cake_lemon', tone: 0.4, gloss: 0.7, clip: door });
    sugarWindow(B, W * 0.3, -H * 0.56, W * 0.16, W * 0.16, o, { round: true });
    // the frosting roof: three soft swirls stacked, sprinkles, the topper
    const tiers = [[W * 0.58, H * 0.34, -H - 1], [W * 0.46, H * 0.3, -H - H * 0.36], [W * 0.3, H * 0.26, -H - H * 0.66]];
    let fid;
    tiers.forEach(([rx, ry, cy], i) => {
      fid = B.path('Frosting swirl', [[-rx, cy + 1.6], ...arc(0, cy, rx, ry, 180, 360, 12).slice(1, -1), [rx, cy + 1.6], ...scallops(-rx, rx, cy + 1.6, 1.8, 5, 1, 4).reverse()], { sharp: [0], ramp: frost, tone: 0.45 + i * 0.06, shade: 0.5, rim: 0.5, gloss: 0.3, cast: 0.35 });
    });
    sprinkles(B, r, 0, -H - H * 0.4, W * 0.36, H * 0.18, 6, ['cake_jam', 'cake_blue', 'cake_lemon', 'cake_mint'], { len: 1.6, w: 1.3, gap: 4 });
    const ty = -H - H * 0.66 - H * 0.26;
    if (q.top === 'cherry') {
      B.line('Cherry stem', [[0.6, ty - 4], [2, ty - 9], [4.6, ty - 11]], { ramp: 'cake_mint', tone: 2.2, w: 1 });
      B.ell('Cherry', 0, ty - 3, 4.6, 4.2, { ramp: 'cake_jam', tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.8, cast: 0.35 });
    } else if (q.top === 'candle') {
      const c = B.path('Candle', rrect(-1.6, ty - 10, 1.6, ty + 1, 0.8), { soft: false, ramp: 'cake_pink', tone: 0.5, shade: 0.5, rim: 0.5 });
      stripesIn(B, c, [-3, ty - 11, 3, ty + 2], { bw: 1, gap: 2.4, ang: -40, ramp: 'cake_icing', tone: 0.1 });
      B.path('Flame', [[0, ty - 17.6], [1.7, ty - 13.6], [1, ty - 11.4], [0, ty - 10.8], [-1, ty - 11.4], [-1.7, ty - 13.6]], { sharp: [0], color: o.night ? '#ffe9a0' : '#ffd060', shade: 0.2, outline: false, gloss: 0.4 });
    } else {
      B.path('Sugar star', star(0, ty - 4, 5.2, 2.6, 5), { ramp: 'cake_lemon', tone: 0.6, shade: 0.4, rim: 0.5, gloss: 0.5, cast: 0.3 });
    }
    if (o.season === 'winter') B.path('Snow', snowCap(arc(0, -H - H * 0.66, W * 0.3, H * 0.26, 200, 340, 8), 2.2, 5), SNOW);
    void fid;
    return { name: 'Cupcake cottage', cat: 'Cupcake cottages', main: q.paper, accent: frost, contact: { w: W * 0.95, a: 0.3 }, ...(o.night ? { glow: [{ x: r1(W * 0.3), y: r1(-H * 0.56), r: W * 1.2, c: '#ffd890', k: 0.42, flicker: 0.06 }], moves: { kind: 'glow', at: [r1(W * 0.3), r1(-H * 0.56)], amount: 0.06 } } : {}), tags: ['house', 'cupcake', 'home', 'door'] };
  },
});

const biscuitfence = propFamily({
  id: 'biscuitfence', name: 'Biscuit fence', cat: 'Biscuit fences', theme: T,
  spec: { pickets: [4, 6], h: [22, 30], dip: ['cake_pink', 'cake_choc', 'cake_icing', 'cake_mint'], deco: ['hearts', 'none', 'bows'] },
  seasons: ['winter'],
  tags: ['fence', 'biscuit', 'border'],
  make(B, q, r, o) {
    const n = clamp(round(q.pickets), 4, 6);
    const gap = 8.6;
    const xs = Array.from({ length: n }, (_, i) => (i - (n - 1) / 2) * gap);
    const W = (n - 1) * gap;
    for (const y of [-q.h * 0.3, -q.h * 0.66]) B.path('Wafer rail', rrect(-W / 2 - 4, y - 2.2, W / 2 + 4, y + 2.2, 1.2), { soft: false, ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.4, texture: 'weave', seed: 2 });
    xs.forEach((x, i) => {
      const h = q.h * (1 + (i % 2 ? -0.05 : 0.03));
      const id = B.path('Finger biscuit', topRound(x - 2.8, -h, x + 2.8, 0, 2.8), { soft: false, ramp: 'cake_cookie', tone: 0.8, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 4 + i, cast: 0.3 });
      const dipY = -h * 0.66;
      B.path('Dipped tip', [[x - 3.5, -h - 1], [x + 3.5, -h - 1], [x + 3.5, dipY], ...wave(x + 3.5, x - 3.5, dipY, 0.8, 1, i)], { soft: false, ramp: q.dip, tone: 0.55, shade: 0.45, rim: 0.45, gloss: 0.4, clip: id });
      if (o.season === 'winter') B.path('Snow', snowCap(arc(x, -h + 2.8, 3.3, 3.3, 200, 340, 6), 1.3, 2 + i), SNOW);
    });
    if (q.deco === 'hearts') [1, n - 2].forEach((k) => B.path('Icing heart', heart(xs[k], -q.h * 0.48, 4.4, 4), { ramp: 'cake_jam', tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 }));
    else if (q.deco === 'bows') [0, n - 1].forEach((k) => bow(B, xs[k], -q.h * 0.66, 6.4, 'cake_jam', { cast: 0.25 }));
    if (o.season === 'winter') {
      B.path('Snow on the rail', snowCap([[-W / 2 - 3, -q.h * 0.66 - 2.2], [0, -q.h * 0.66 - 2.4], [W / 2 + 3, -q.h * 0.66 - 2.2]], 1.4, 7), SNOW);
      B.path('Snow drift', [[-W / 2 - 5, 0], [-W / 4, -2.4], [W / 4, -2], [W / 2 + 5, 0]], { sharp: [0, 3], ...SNOW });
    }
    return { name: q.dip === 'cake_choc' ? 'Choc-dipped biscuit fence' : 'Biscuit fence', cat: 'Biscuit fences', main: 'cake_cookie', accent: q.dip, contact: { w: W + 10, a: 0.22 }, tags: ['fence', 'biscuit', 'border'] };
  },
});

const candlelamp = propFamily({
  id: 'candlelamp', name: 'Candle lamp', cat: 'Lamps', theme: T,
  spec: { kind: ['candle', 'lantern'], h: [50, 66], colour: ['cake_blue', 'cake_pink', 'cake_mint', 'cake_lilac'] },
  seasons: ['winter'],
  night: true,
  tags: ['lamp', 'light'],
  make(B, q, r, o) {
    const H = q.h;
    // a little round cake for its foot
    B.path('Cake foot', rrect(-8, -7, 8, 0, 2), { soft: false, ramp: 'cake_pink', tone: 0.6, shade: 0.55, rim: 0.45 });
    B.path('Foot frosting', [[-8, -7.3], [8, -7.3], ...dripEdge(-8, 8, -5.6, [{ x: -3, len: 2.2, w: 2.6 }, { x: 3.4, len: 2.8, w: 2.8 }], 0.2)], { sharp: [0, 1], ramp: 'cake_icing', tone: 0.2, shade: 0.35, rim: 0.4 });
    B.path('Piped border', [[-8.6, 0.6], ...scallops(-8.6, 8.6, -1, 1.2, 6, -1, 4), [8.6, 0.6]], { sharp: [0], ramp: 'cake_jam', tone: 0.6, shade: 0.4, rim: 0.4 });
    for (const [x, c] of [[-5.6, 'cake_lemon'], [5.6, 'cake_lilac']]) B.path('Sugar rose', rosette(x, -7.6, 2.2, 1, 5, -90, 1, 0.8), { ramp: c, tone: 0.4, shade: 0.3, rim: 0.4 });
    let fy;
    if (q.kind === 'candle') {
      const c = B.path('Birthday candle', rrect(-4.4, -H, 4.4, -6.6, 1.8), { soft: false, ramp: q.colour, tone: 0.55, shade: 0.55, rim: 0.5, gloss: 0.25 });
      stripesIn(B, c, [-6, -H - 2, 6, -6], { bw: 2.2, gap: 5.6, ang: -38, ramp: 'cake_icing', tone: 0.1 });
      B.path('Wax drip', [[-4.4, -H + 0.4], [4.4, -H + 0.4], [4.4, -H + 3], [2.8, -H + 3.6], [2, -H + 8.4], [0.6, -H + 8.8], [0, -H + 3.6], [-2.8, -H + 4.8], [-4.4, -H + 3]], { ramp: 'cake_icing', tone: 0.2, shade: 0.3, rim: 0.4, gloss: 0.3 });
      B.line('Wick', [[0, -H], [0.4, -H - 3]], { ramp: 'cake_choc', tone: 2, w: 0.8 });
      bow(B, 0, -16, 7, 'cake_jam', { cast: 0.3 });
      fy = -H - 7;
      if (o.night) {
        B.path('Flame', [[0, -H - 14], [3, -H - 7.6], [1.8, -H - 3.6], [0, -H - 2.8], [-1.8, -H - 3.6], [-3, -H - 7.6]], { sharp: [0], color: '#ffe48a', shade: 0.2, outline: false });
        B.ell('Flame heart', 0, -H - 6, 1.2, 2.4, { color: '#fffbe8', flat: true, outline: false, blur: 0.4 });
      } else B.line('Smoke curl', spiral(1.4, -H - 6, 0.4, 2.4, 1.1, 90), { ramp: 'cake_icing', tone: 0.6, w: 0.8, alpha: 0.7 });
    } else {
      // a cinnamon-stick post and a sugar-glass lantern hanging from its hook
      B.path('Cinnamon post', rrect(-2.2, -H, 2.2, -6.6, 1), { soft: false, ramp: 'cake_ginger', tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: 4 });
      B.line('Hook', [[0, -H + 1], [0, -H - 3], [6, -H - 4], [8.4, -H - 2]], { ramp: 'cake_choc', tone: 1.4, w: 1.4 });
      B.line('Hanger', [[8.4, -H - 2], [8.4, -H + 2]], { ramp: 'cake_choc', tone: 1.4, w: 0.8 });
      B.path('Lantern cap', dome(8.4, -H + 3, 9, 3.6, 0.2, 8), { ramp: q.colour, tone: 0.6, shade: 0.5, rim: 0.5, gloss: 0.3 });
      const g = B.path('Sugar-glass lantern', rrect(4.6, -H + 3, 12.2, -H + 13, 2), { soft: false, ...(o.night ? { color: '#ffe6a0', shade: 0.15 } : { ramp: 'cake_lemon', tone: 0.3, shade: 0.4, gloss: 0.7, alpha: 0.92 }) });
      B.ell('Candle inside', 8.4, -H + 9.4, 1.3, 2.4, o.night ? { color: '#fff4c8', flat: true, outline: false, blur: 0.5, clip: g } : { ramp: 'cake_icing', tone: 0.3, outline: false, clip: g });
      B.path('Lantern base', rrect(4, -H + 12.6, 12.8, -H + 15, 1), { soft: false, ramp: q.colour, tone: 0.8, shade: 0.5, rim: 0.4 });
      B.path('Glass glint', glint(6.4, -H + 6, 1.2), WHITE);
      bow(B, 0, -H * 0.42, 7, 'cake_jam', { cast: 0.3 });
      fy = -H + 8;
    }
    if (o.season === 'winter') B.path('Snow', snowCap([[-7.6, -7.6], [0, -8.2], [7.6, -7.6]], 1.4, 3), SNOW);
    const gx = q.kind === 'lantern' ? 8.4 : 0;
    return { name: q.kind === 'candle' ? 'Birthday-candle lamp' : 'Sugar-glass lantern post', cat: 'Lamps', main: q.colour, accent: 'cake_icing', contact: { w: 18, a: 0.28 }, ...(o.night ? { glow: glowAt(gx, fy, 72, '#ffdc98', 0.55, 0.16), moves: { kind: 'flicker', at: [gx, r1(fy)], amount: 0.16 } } : q.kind === 'lantern' ? { moves: { kind: 'pendulum', pivot: [8.4, r1(-H - 2)], parts: [], len: 14, period: 1.3 } } : {}), tags: ['lamp', 'light', q.kind] };
  },
});

const dessertbench = propFamily({
  id: 'dessertbench', name: 'Dessert bench', cat: 'Benches', theme: T,
  spec: { seat: ['eclair', 'swissroll', 'wafer'], w: [46, 56], feet: ['cake_pink', 'cake_lilac', 'cake_mint', 'cake_lemon'] },
  seasons: ['winter'],
  tags: ['bench', 'sit'],
  make(B, q, r, o) {
    const W = q.w;
    const sy = -10;
    // the back
    if (q.seat === 'eclair') {
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * (W * 0.24);
        B.path('Ladyfinger', rrect(x - 3.2, sy - 19, x + 3.2, sy - 2, 3.2), { soft: false, ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 5 + i });
      }
    } else if (q.seat === 'swissroll') {
      B.path('Back roll', rrect(-W / 2 + 2, sy - 17, W / 2 - 2, sy - 6, 5.2), { soft: false, ramp: 'cake_cookie', tone: 0.75, shade: 0.5, rim: 0.45, texture: 'speckle', seed: 3 });
      B.ell('Roll end', -W / 2 + 7, sy - 11.5, 5.4, 5.4, { ramp: 'cake_cookie', tone: 0.3, shade: 0.4, rim: 0.4 });
      B.line('Jam swirl', spiral(-W / 2 + 7, sy - 11.5, 0.4, 4.4, 2), { ramp: 'cake_jam', tone: 0.8, w: 1.4 });
    } else {
      const wb = B.path('Wafer back', rrect(-W / 2 + 3, sy - 17, W / 2 - 3, sy - 5, 1.6), { soft: false, ramp: 'cake_cookie', tone: 0.7, shade: 0.5, rim: 0.45, texture: 'weave', seed: 3 });
      B.path('Cream layer', rrect(-W / 2 + 3, sy - 11.8, W / 2 - 3, sy - 9.6, 0.4), { soft: false, ramp: 'cake_pink', tone: 0.35, shade: 0.3, outline: false, clip: wb });
    }
    // the feet: macarons
    for (const x of [-W / 2 + 7, W / 2 - 7]) macaron(B, x, -5.2, 13, q.feet);
    // the seat
    if (q.seat === 'eclair') {
      const id = B.path('Eclair', rrect(-W / 2, sy - 6, W / 2, sy + 2, 4), { soft: false, ramp: 'cake_cookie', tone: 0.7, shade: 0.55, rim: 0.5, texture: 'speckle', seed: 2, cast: 0.35 });
      B.path('Chocolate glaze', [[-W / 2 - 1, sy - 7], [W / 2 + 1, sy - 7], [W / 2 + 1, sy - 3.2], ...wave(W / 2, -W / 2, sy - 2.4, 0.7, 4, 0.5)], { soft: false, ramp: 'cake_choc', tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.7, clip: id });
      B.line('Piped cream', wave(-W / 2 + 4, W / 2 - 4, sy - 5.4, 0.8, 6), { ramp: 'cake_icing', tone: 0.1, w: 1.2, clip: id });
    } else if (q.seat === 'swissroll') {
      B.path('Swiss roll', rrect(-W / 2, sy - 6, W / 2, sy + 2.4, 4.2), { soft: false, ramp: 'cake_cookie', tone: 0.65, shade: 0.55, rim: 0.5, texture: 'speckle', seed: 4, cast: 0.35 });
      B.ell('Roll end', W / 2 - 4, sy - 1.8, 4, 4.2, { ramp: 'cake_cookie', tone: 0.25, shade: 0.4, rim: 0.4 });
      B.line('Jam swirl', spiral(W / 2 - 4, sy - 1.8, 0.3, 3.4, 1.8), { ramp: 'cake_jam', tone: 0.8, w: 1.2 });
      B.path('Sugar dust', [[-W / 2 + 4, sy - 5.6], [W * 0.2, sy - 6.2], [W * 0.1, sy - 4.6], [-W * 0.3, sy - 4.4]], { color: '#fffaf6', alpha: 0.5, flat: true, outline: false });
    } else {
      const id = B.path('Wafer seat', rrect(-W / 2, sy - 6, W / 2, sy + 2, 1.6), { soft: false, ramp: 'cake_cookie', tone: 0.65, shade: 0.55, rim: 0.5, texture: 'weave', seed: 6, cast: 0.35 });
      B.path('Cream layer', rrect(-W / 2, sy - 2.6, W / 2, sy - 1, 0.4), { soft: false, ramp: 'cake_pink', tone: 0.3, shade: 0.3, outline: false, clip: id });
    }
    B.path('Glint', glint(-W * 0.28, sy - 4.6, 1.4), WHITE);
    if (o.season === 'winter') B.path('Snow', snowCap([[-W / 2 + 2, sy - 6.4], [0, sy - 7], [W / 2 - 2, sy - 6.4]], 1.6, 3), SNOW);
    return { name: q.seat === 'eclair' ? 'Eclair bench' : q.seat === 'swissroll' ? 'Swiss-roll bench' : 'Wafer bench', cat: 'Benches', main: 'cake_cookie', accent: q.feet, contact: { w: W + 4, a: 0.3 }, tags: ['bench', 'sit', 'rest', q.seat] };
  },
});

const donutfountain = propFamily({
  id: 'donutfountain', name: 'Doughnut fountain', cat: 'Fountains', theme: T,
  spec: { w: [62, 78], glaze: ['cake_pink', 'cake_choc', 'cake_lemon', 'cake_mint'], milk: ['cake_icing', 'cake_pink', 'cake_blue'] },
  seasons: ['winter'],
  tags: ['fountain', 'water', 'doughnut'],
  make(B, q, r, o) {
    const W = q.w;
    const H = W * 0.24;
    // the big doughnut basin, seen a little from above
    B.ell('Doughnut', 0, -H * 0.62, W / 2, H * 0.68, { ramp: 'cake_cookie', tone: 0.8, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 2 });
    const gl = B.path('Glaze', [...arc(0, -H * 0.72, W / 2 - 1.2, H * 0.58, 180, 360, 16), ...dripEdge(-W / 2 + 1.2, W / 2 - 1.2, -H * 0.72 + 1, Array.from({ length: 5 }, (_, i) => ({ x: lerp(-W * 0.38, W * 0.38, i / 4) + (r() - 0.5) * 4, len: 2.6 + r() * 3.4, w: 4 + r() * 2 })), 0.6)], { ramp: q.glaze, tone: 0.5, shade: 0.45, rim: 0.5, gloss: 0.6 });
    sprinkles(B, r, 0, -H * 0.98, W * 0.4, H * 0.22, 7, ['cake_jam', 'cake_blue', 'cake_lemon', 'cake_mint', 'cake_icing'].filter((c) => c !== q.glaze), { clip: gl, len: 1.6, w: 1.3, gap: 5 });
    // the milk in its hole, a ripple ring
    const milk = o.season === 'winter' ? 'cake_blue' : q.milk;
    const pool = B.ell('Milk pool', 0, -H * 0.82, W * 0.24, H * 0.3, { ramp: milk, tone: o.season === 'winter' ? 0.2 : 0.3, shade: 0.4, rim: 0.4, gloss: 0.6 });
    B.line('Ripple', arc(0, -H * 0.82, W * 0.15, H * 0.18, 0, 360, 16), { ramp: milk, tone: 1.4, w: 0.8, alpha: 0.7, clip: pool });
    // the pedestal: two small doughnuts stacked, a cherry spout
    const py = -H * 0.82;
    B.ell('Small doughnut', 0, py - 6, W * 0.16, 5.2, { ramp: 'cake_cookie', tone: 0.7, shade: 0.5, rim: 0.45, cast: 0.35 });
    B.ell('Small glaze', 0, py - 7.6, W * 0.15, 3.6, { ramp: 'cake_choc', tone: 0.7, shade: 0.4, rim: 0.4, gloss: 0.6 });
    B.ell('Small doughnut', 0, py - 14.6, W * 0.12, 4.2, { ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.45, cast: 0.35 });
    B.ell('Small glaze', 0, py - 15.8, W * 0.11, 2.8, { ramp: q.glaze === 'cake_pink' ? 'cake_mint' : 'cake_pink', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.6 });
    B.ell('Cherry spout', 0, py - 21, 3.6, 3.4, { ramp: 'cake_jam', tone: 0.8, gloss: 0.8, rim: 0.5, cast: 0.3 });
    if (o.season !== 'winter') {
      // a soft spray of milk over the cherry, falling back in two plump arcs, a few drops
      // a soft bell of milk falling from the cherry into the hole, see-through, a plume on top, two drops
      B.path('Milk bell', [[-W * 0.22, py + 1], ...arc(0, py - 6, W * 0.22, 22, 180, 360, 12).slice(1, -1), [W * 0.22, py + 1]], { ramp: milk, tone: 0.1, shade: 0.25, rim: 0.7, alpha: 0.5, outline: false });
      B.line('Bell edge', arc(0, py - 6, W * 0.22, 22, 200, 340, 10), { ramp: milk, tone: 0.05, w: 1.3, alpha: 0.85 });
      B.path('Milk plume', [[-2.6, py - 25], [-3.4, py - 30], [0, py - 34.5], [3.4, py - 30], [2.6, py - 25]], { ramp: milk, tone: 0.1, shade: 0.3, rim: 0.5, alpha: 0.92 });
      for (const d of [-1, 1]) B.ell('Milk drop', d * W * 0.27, py - 12, 1.3, 1.7, { ramp: milk, tone: 0.1, gloss: 0.5, alpha: 0.9 });
    } else {
      B.path('Snow', snowCap(arc(0, -H * 0.72, W / 2 - 2, H * 0.56, 200, 340, 12), 2, 4), SNOW);
      B.path('Ice glint', glint(-W * 0.1, -H * 0.86, 2), WHITE);
    }
    B.path('Glint', glint(-W * 0.3, -H * 0.9, 1.8), WHITE);
    return { name: o.season === 'winter' ? 'Doughnut fountain (frozen)' : 'Doughnut fountain', cat: 'Fountains', main: 'cake_cookie', accent: q.glaze, contact: { w: W, a: 0.28 }, moves: { kind: 'water', ripple: true }, tags: ['fountain', 'water', 'doughnut', 'gathering spot'] };
  },
});

const bakestall = propFamily({
  id: 'bakestall', name: 'Bakery stall', cat: 'Stalls', theme: T,
  spec: { w: [58, 72], awning: ['cake_pink', 'cake_mint', 'cake_blue', 'cake_lilac'], goods: ['cakes', 'cupcakes', 'cookies'] },
  seasons: ['winter'],
  night: true,
  tags: ['stall', 'shop', 'market'],
  make(B, q, r, o) {
    const W = q.w;
    const H = 48;
    const cy = -17;
    // posts (candy sticks), the counter, the goods, the awning over it all
    for (const x of [-W / 2 + 3, W / 2 - 3]) {
      const id = B.path('Candy post', rod(x, 0, x, -H, 3), { ramp: 'cake_icing', tone: 0.4, shade: 0.5, rim: 0.4 });
      stripesIn(B, id, [x - 3, -H - 2, x + 3, 2], { bw: 1.4, gap: 3.8, ramp: q.awning === 'cake_pink' ? 'cake_jam' : q.awning });
    }
    B.path('Back board', rrect(-W / 2 + 4, -H + 6, W / 2 - 4, cy, 1.4), { soft: false, ramp: 'cake_cookie', tone: 1.3, shade: 0.4, rim: 0.2, texture: 'grain', seed: 3 });
    B.path('Counter', rrect(-W / 2 + 1, cy, W / 2 - 1, 0, 1.6), { soft: false, ramp: 'cake_cookie', tone: 0.8, shade: 0.55, rim: 0.45, texture: 'grain', seed: 5 });
    B.path('Counter top', rrect(-W / 2 - 1, cy - 2.6, W / 2 + 1, cy + 1, 1.2), { soft: false, ramp: 'cake_choc', tone: 0.8, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.3 });
    B.path('Icing trim', edgeBand([-W / 2 - 1, cy + 1], [W / 2 + 1, cy + 1], 2, 10, 0.8), { ramp: 'cake_icing', tone: 0.12, shade: 0.3, rim: 0.3 });
    // a cookie sign on the counter's front
    B.ell('Cookie sign', 0, cy / 2 + 1, 8, 6, { ramp: 'cake_cookie', tone: 0.5, shade: 0.4, rim: 0.4, texture: 'speckle', seed: 8 });
    B.path('Icing heart', heart(0, cy / 2 + 1, 6.4, 5.6), { ramp: 'cake_jam', tone: 0.7, shade: 0.35, rim: 0.4, gloss: 0.5 });
    // the goods
    if (q.goods === 'cakes') {
      B.path('Cake stand', [[-14, cy - 2.4], [-14, cy - 3.4], [-6, cy - 3.4], [-6, cy - 2.4], [-9, cy - 2.4], [-9.6, cy - 8], [-10.4, cy - 8], [-11, cy - 2.4]], { soft: false, ramp: 'cake_icing', tone: 0.3, shade: 0.4, rim: 0.4 });
      B.path('Layer cake', rrect(-15, cy - 16, -5, cy - 8, 1.6), { soft: false, ramp: 'cake_pink', tone: 0.5, shade: 0.5, rim: 0.4, cast: 0.3 });
      B.path('Cake frosting', [[-15.4, cy - 16.4], [-4.6, cy - 16.4], ...dripEdge(-15.4, -4.6, cy - 14.6, [{ x: -12, len: 2, w: 2.4 }, { x: -7.4, len: 2.6, w: 2.4 }], 0.2)], { sharp: [0, 1], ramp: 'cake_icing', tone: 0.15, shade: 0.3, rim: 0.4 });
      B.ell('Cherry', -10, cy - 18, 1.8, 1.8, { ramp: 'cake_jam', tone: 0.8, gloss: 0.8 });
      cupcake(B, 6, cy - 2.6, 8, 'cake_mint', 'cake_pink');
      cupcake(B, 15, cy - 2.6, 7, 'cake_lilac', 'cake_lemon', 'star');
    } else if (q.goods === 'cupcakes') {
      cupcake(B, -14, cy - 2.6, 8, 'cake_blue', 'cake_pink');
      cupcake(B, -4, cy - 2.6, 8.4, 'cake_mint', 'cake_choc');
      cupcake(B, 6, cy - 2.6, 8, 'cake_lilac', 'cake_icing', 'star');
      cupcake(B, 15, cy - 2.6, 7.4, 'cake_lemon', 'cake_pink');
    } else {
      const jar = B.path('Cookie jar', rrect(-16, cy - 15, -5, cy - 2.6, 3), { soft: false, ramp: 'cake_blue', tone: 0.2, shade: 0.4, rim: 0.5, gloss: 0.7, alpha: 0.9 });
      for (let i = 0; i < 3; i++) B.ell('Cookie in the jar', -10.5 + (i - 1) * 3, cy - 5.6 - i * 2.6, 3.4, 2.2, { ramp: 'cake_cookie', tone: 0.6, shade: 0.4, clip: jar, texture: 'speckle', seed: i });
      B.path('Jar lid', rrect(-17, cy - 17.6, -4, cy - 14.4, 1.2), { soft: false, ramp: 'cake_jam', tone: 0.7, shade: 0.4, rim: 0.4, texture: 'weave', seed: 2 });
      for (let i = 0; i < 3; i++) B.ell('Cookie', 3 + i * 6, cy - 4.2 - (i % 2) * 1.4, 3.6, 3.4, { ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 5 + i, cast: 0.3 });
    }
    // the awning: stripes, a scalloped edge
    const aw = B.path('Awning', [[-W / 2 - 4, -H + 9], [-W / 2 + 2, -H - 4], [W / 2 - 2, -H - 4], [W / 2 + 4, -H + 9], ...scallops(W / 2 + 4, -W / 2 - 4, -H + 9, 3.2, 7, 1, 5).slice(1)], { sharp: [0, 1, 2, 3], ramp: q.awning, tone: 0.55, shade: 0.5, rim: 0.5, cast: 0.4 });
    stripesIn(B, aw, [-W / 2 - 6, -H - 6, W / 2 + 6, -H + 14], { bw: 4.4, gap: 8.8, ang: 90, ramp: 'cake_icing', tone: 0.1 });
    B.path('Awning top', rrect(-W / 2 + 1, -H - 6, W / 2 - 1, -H - 2.6, 1.6), { soft: false, ramp: q.awning, tone: 1.1, shade: 0.4, rim: 0.5 });
    if (o.season === 'winter') B.path('Snow', snowCap([[-W / 2 + 2, -H - 6], [0, -H - 6.6], [W / 2 - 2, -H - 6]], 2.2, 4), SNOW);
    if (o.night) {
      B.line('Fairy-light string', [[-W / 2 + 3, -H + 8], [-W / 4, -H + 12], [0, -H + 13], [W / 4, -H + 12], [W / 2 - 3, -H + 8]], { ramp: 'cake_choc', tone: 1.6, w: 0.7 });
      for (const [x, y] of [[-W / 4, -H + 12.6], [W / 4, -H + 12.6]]) B.ell('Fairy light', x, y + 1.4, 1.4, 1.8, { color: '#fff0b0', flat: true, outline: false });
    }
    return { name: q.goods === 'cakes' ? 'Cake stall' : q.goods === 'cupcakes' ? 'Cupcake stall' : 'Cookie stall', cat: 'Stalls', main: 'cake_cookie', accent: q.awning, contact: { w: W + 4, a: 0.3 }, ...(o.night ? { glow: [{ x: 0, y: r1(-H + 13), r: W * 1.2, c: '#ffe0a0', k: 0.42, flicker: 0.1 }], moves: { kind: 'flicker', at: [0, r1(-H + 13)], amount: 0.1 } } : {}), tags: ['stall', 'shop', 'market', 'trade', q.goods] };
  },
});

const topiary = propFamily({
  id: 'topiary', name: 'Teacup topiary', cat: 'Topiaries', theme: T,
  spec: { crown: ['rosettes', 'macarons', 'cakepop'], cup: ['cake_blue', 'cake_pink', 'cake_mint', 'cake_lilac'], h: [36, 48] },
  seasons: ['spring', 'winter'],
  tags: ['plant', 'topiary', 'pot'],
  make(B, q, r, o) {
    const H = q.h;
    // the saucer and the teacup it's planted in
    B.ell('Saucer', 0, -1.6, 13, 2.6, { ramp: 'cake_icing', tone: 0.3, shade: 0.5, rim: 0.4 });
    B.line('Cup handle', arc(9, -7.6, 3.6, 3.2, -80, 90, 8), { ramp: q.cup, tone: 1.2, w: 1.6 });
    const cupId = B.path('Teacup', [[-9.6, -12], [9.6, -12], [8.4, -5.4], [5.6, -2.6], [-5.6, -2.6], [-8.4, -5.4]], { ramp: q.cup, tone: 0.5, shade: 0.55, rim: 0.5, gloss: 0.5, cast: 0.3 });
    B.line('Gold band', [[-9.4, -10.6], [9.4, -10.6]], { ramp: 'cake_lemon', tone: 0.6, w: 1, clip: cupId });
    B.path('Little heart', heart(-2, -7, 4, 3.6), { ramp: 'cake_jam', tone: 0.6, shade: 0.3, outline: false, clip: cupId });
    B.ell('Chocolate soil', 0, -12, 9.2, 1.6, { ramp: 'cake_choc', tone: 1.2, shade: 0.3 });
    // the cinnamon-stick trunk
    B.path('Cinnamon trunk', rrect(-1.6, -H + 8, 1.6, -12, 0.8), { soft: false, ramp: 'cake_ginger', tone: 0.8, shade: 0.5, rim: 0.4, texture: 'grain', seed: 3 });
    const cy = -H;
    if (q.crown === 'rosettes') {
      const ball = B.ell('Rosette ball', 0, cy, 11.6, 11, { ramp: 'cake_mint', tone: 0.8, shade: 0.55, rim: 0.4, texture: 'leaves', seed: 4, cast: 0.3 });
      void ball;
      const spots = [[-5, -5, 'cake_pink'], [4.6, -4, 'cake_icing'], [0, 1.4, 'cake_lilac'], [-6, 4.4, 'cake_lemon'], [6, 5, 'cake_pink']];
      for (const [dx, dy, ramp] of spots) {
        B.ell('Piped rosette', dx, cy + dy, 3.4, 3.2, { ramp, tone: 0.45, shade: 0.4, rim: 0.4, cast: 0.3 });
        B.line('Rosette swirl', spiral(dx, cy + dy, 0.3, 2.6, 1.4, dx * 30), { ramp, tone: 1.6, w: 0.7 });
      }
    } else if (q.crown === 'macarons') {
      const cols = ['cake_pink', 'cake_mint', 'cake_lilac', 'cake_lemon'];
      for (let i = 0; i < 4; i++) macaron(B, 0, cy + 9 - i * 6.2, 15 - i * 2.4, cols[(i + round(H)) % 4]);
    } else {
      B.ell('Cake pop', 0, cy, 11, 10.6, { ramp: 'cake_pink', tone: 0.6, shade: 0.55, rim: 0.5, gloss: 0.5, cast: 0.3 });
      B.line('Choc drizzle', wave(-10, 10, cy - 2, 2, 3.5), { ramp: 'cake_choc', tone: 0.8, w: 1.6 });
      B.line('Choc drizzle', wave(-9, 9, cy + 4, 1.6, 3), { ramp: 'cake_choc', tone: 0.8, w: 1.3 });
      sprinkles(B, r, 0, cy - 4, 7, 4, 5, ['cake_lemon', 'cake_blue', 'cake_icing'], { len: 1.4, w: 1.1, gap: 3.4 });
    }
    B.path('Glint', glint(-4.6, cy - 6, 1.4), WHITE);
    bow(B, 0, -H + 12, 7, 'cake_jam', { cast: 0.25 });
    if (o.season === 'spring') for (const [dx, dy, c] of [[-8, -6, 'cake_pink'], [7, -8, 'cake_icing'], [2, -11, 'cake_lemon']]) {
      B.path('Sugar blossom', rosette(dx, cy + dy, 2.8, 1.2, 5, -90, 1, 0.75), { ramp: c, tone: 0.4, shade: 0.3, rim: 0.4 });
    }
    if (o.season === 'winter') B.path('Snow', snowCap(arc(0, cy, 11, 10.6, 205, 335, 10), 2, 5), SNOW);
    return { name: q.crown === 'rosettes' ? 'Rosette topiary in a teacup' : q.crown === 'macarons' ? 'Macaron tower in a teacup' : 'Cake-pop tree in a teacup', cat: 'Topiaries', main: q.cup, accent: 'cake_mint', contact: { w: 24, a: 0.26 }, moves: { kind: 'sway', pivot: [0, -12], amp: 0.8, period: 3.6 }, tags: ['plant', 'topiary', 'pot', 'decoration'] };
  },
});

const rosettebush = propFamily({
  id: 'rosettebush', name: 'Buttercream bush', cat: 'Buttercream bushes', theme: T,
  spec: { w: [36, 52], scheme: ['pinks', 'pastels', 'lemons'] },
  seasons: ['spring', 'autumn', 'winter'],
  tags: ['bush', 'plant', 'buttercream'],
  make(B, q, r, o) {
    const W = q.w;
    const H = W * 0.56;
    const leaf = o.season === 'autumn' ? 'cake_ginger' : o.season === 'winter' ? 'cake_icing' : 'cake_mint';
    B.path('Leaf mound', puffs(0, -H * 0.5, W / 2, H / 2, 7, 0.22, { flat: true, seed: 4 }), { ramp: leaf, tone: 1.1, shade: 0.55, rim: 0.4, texture: 'leaves', seed: 5 });
    const schemes = { pinks: ['cake_pink', 'cake_jam', 'cake_icing'], pastels: ['cake_lilac', 'cake_blue', 'cake_pink'], lemons: ['cake_lemon', 'cake_icing', 'cake_pink'] };
    let cols = schemes[q.scheme];
    if (o.season === 'autumn') cols = ['cake_lemon', 'cake_jam', 'cake_cookie'];
    const n = W > 44 ? 6 : 5;
    const spots = [];
    for (let i = 0; i < n * 5 && spots.length < n; i++) {
      const x = (r() * 2 - 1) * W * 0.36;
      const y = -H * 0.5 + (r() * 2 - 1) * H * 0.28 - (1 - abs(x) / (W * 0.5)) * H * 0.12;
      if (spots.some(([px, py]) => Math.hypot(px - x, py - y) < 8.6)) continue;
      spots.push([x, y]);
    }
    spots.sort((a, b) => a[1] - b[1]);
    spots.forEach(([x, y], i) => {
      const ramp = cols[i % cols.length];
      const R = 4.2 + (i % 2) * 0.8;
      B.path('Piped rosette', rosette(x, y, R, R * 0.7, 7, i * 23, 0.9, 0.9), { ramp, tone: 0.45, shade: 0.45, rim: 0.45, cast: 0.3 });
      B.line('Rosette swirl', spiral(x, y, 0.3, R * 0.66, 1.6, i * 70), { ramp, tone: 1.5, w: 0.8 });
    });
    B.path('Glint', glint(spots[0][0] - 2, spots[0][1] - 2, 1.3), WHITE);
    if (o.season === 'spring') for (let i = 0; i < 3; i++) B.path('Sugar bud', heart(-W * 0.3 + i * W * 0.3, -H * 0.9 - (i % 2) * 2, 3.4, 3), { ramp: 'cake_icing', tone: 0.2, shade: 0.3, rim: 0.4 });
    if (o.season === 'winter') B.path('Snow', snowCap(arc(0, -H * 0.5, W / 2, H / 2, 200, 340, 12), 2.2, 6), SNOW);
    return { name: 'Buttercream rosette bush', cat: 'Buttercream bushes', main: leaf, accent: cols[0], contact: { w: W * 0.9, a: 0.24 }, moves: { kind: 'bend', amp: 2, stiff: 0.7 }, tags: ['bush', 'plant', 'buttercream', 'flowers'] };
  },
});

const pantry = propFamily({
  id: 'pantry', name: 'Pantry things', cat: 'Jars and sacks', theme: T,
  spec: { kind: ['jars', 'sack', 'mixed'], jam: ['cake_jam', 'cake_lemon', 'cake_lilac', 'cake_mint'] },
  tags: ['jars', 'sack', 'kitchen'],
  make(B, q, r) {
    const jar = (x, w, h, ramp, cloth) => {
      const g = B.path('Jam jar', rrect(x - w / 2, -h, x + w / 2, 0, w * 0.22), { soft: false, ramp: 'cake_blue', tone: 0.15, shade: 0.4, rim: 0.5, gloss: 0.7, alpha: 0.9, cast: 0.3 });
      B.path('Jam', rrect(x - w / 2, -h * 0.72, x + w / 2, 0, w * 0.2), { soft: false, ramp, tone: 1, shade: 0.4, outline: false, clip: g });
      B.path('Label', rrect(x - w * 0.32, -h * 0.5, x + w * 0.32, -h * 0.22, 1), { soft: false, ramp: 'cake_icing', tone: 0.1, shade: 0.2, outline: false, clip: g });
      B.path('Label heart', heart(x, -h * 0.36, w * 0.24, w * 0.2), { ramp, tone: 0.8, shade: 0.2, outline: false });
      B.path('Gingham cloth', [[x - w / 2 - 2, -h + 1.4], [x - w / 2 - 1, -h - 2.4], [x, -h - 3.6], [x + w / 2 + 1, -h - 2.4], [x + w / 2 + 2, -h + 1.4], [x + w * 0.3, -h + 2.6], [x, -h + 1.4], [x - w * 0.3, -h + 2.6]], { ramp: cloth, tone: 0.45, shade: 0.4, rim: 0.4, texture: 'weave', seed: 3 });
      B.line('String', [[x - w / 2 - 0.6, -h + 0.2], [x + w / 2 + 0.6, -h + 0.2]], { ramp: 'cake_choc', tone: 1.2, w: 0.9 });
    };
    if (q.kind === 'jars') {
      jar(-9, 10, 14, q.jam, 'cake_pink');
      jar(3, 11, 16, q.jam === 'cake_jam' ? 'cake_lemon' : 'cake_jam', 'cake_blue');
      jar(13.4, 8, 11, 'cake_lilac', 'cake_mint');
    } else {
      // a flour sack, tied at the top
      const sx = q.kind === 'mixed' ? -7 : 0;
      B.path('Flour sack', [[sx - 11, 0], [sx - 12.4, -10], [sx - 8.6, -20], [sx - 3.6, -24], [sx + 3.6, -24], [sx + 8.6, -20], [sx + 12.4, -10], [sx + 11, 0]], { ramp: 'cake_icing', tone: 0.45, shade: 0.55, rim: 0.45, texture: 'weave', seed: 2 });
      B.path('Sack top', [[sx - 3.4, -24], [sx - 5.6, -29], [sx - 1.4, -27.4], [sx, -30], [sx + 1.4, -27.4], [sx + 5.6, -29], [sx + 3.4, -24]], { ramp: 'cake_icing', tone: 0.3, shade: 0.4, rim: 0.4, texture: 'folds', seed: 3 });
      B.line('Tie', [[sx - 4, -24], [sx + 4, -24]], { ramp: 'cake_jam', tone: 0.8, w: 1.6 });
      B.path('Wheat-free heart', heart(sx, -12, 9, 8), { ramp: 'cake_jam', tone: 0.6, shade: 0.3, outline: false });
      B.path('Flour puff', [[sx + 6, -1], [sx + 10, -3.6], [sx + 15, -2.6], [sx + 17, 0]], { color: '#fffaf4', alpha: 0.7, flat: true, outline: false });
      if (q.kind === 'mixed') {
        jar(12, 9, 13, q.jam, 'cake_pink');
        B.path('Rolling pin', rod(-2, -2.2, 22, -2.2, 4.2), { ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.4, texture: 'grain', seed: 4, cast: 0.3 });
        for (const x of [-4.4, 24.4]) B.path('Pin handle', rod(x - 1.6, -2.2, x + 1.6, -2.2, 2.4), { ramp: 'cake_jam', tone: 0.7, shade: 0.4, rim: 0.4 });
      } else {
        B.ell('Egg', 14, -3.6, 3.2, 3.8, { ramp: 'cake_icing', tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
        B.ell('Egg', 19, -3, 2.8, 3.2, { ramp: 'cake_cookie', tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
      }
    }
    return { name: q.kind === 'jars' ? 'Jam jars' : q.kind === 'sack' ? 'Flour sack and eggs' : 'Flour sack, jam and rolling pin', cat: 'Jars and sacks', main: 'cake_icing', accent: q.jam, contact: { w: 38, a: 0.26 }, ...(q.kind === 'jars' ? { moves: { kind: 'breakable', pieces: 5 } } : {}), tags: ['jars', 'sack', 'kitchen', 'pantry'] };
  },
});

const cakesign = propFamily({
  id: 'cakesign', name: 'Bakery sign', cat: 'Signs', theme: T,
  spec: { shape: ['slice', 'cupcake', 'cookie'], h: [44, 54], colour: ['cake_pink', 'cake_mint', 'cake_lilac'] },
  seasons: ['winter'],
  tags: ['sign', 'shop'],
  make(B, q, r, o) {
    const H = q.h;
    // a striped post with an arm; the board hangs from two little chains
    const id = B.path('Candy post', rod(0, 0, 0, -H, 3.4), { ramp: 'cake_icing', tone: 0.4, shade: 0.5, rim: 0.4 });
    stripesIn(B, id, [-3, -H - 2, 3, 2], { bw: 1.6, gap: 4.2, ramp: 'cake_jam' });
    B.path('Arm', rrect(-1, -H - 1.4, 24, -H + 1.8, 1.2), { soft: false, ramp: 'cake_choc', tone: 0.8, shade: 0.45, rim: 0.45 });
    B.ell('Finial', 0, -H - 3, 3, 3, { ramp: 'cake_jam', tone: 0.7, gloss: 0.6, rim: 0.4 });
    B.line('Bracket curl', [[0.8, -H + 9], [4, -H + 6.4], [7.4, -H + 4], [9, -H + 2.2]], { ramp: 'cake_choc', tone: 1.2, w: 1.4 });
    B.line('Bracket curl', spiral(3.4, -H + 8.2, 0.3, 2.2, 1.1, 90), { ramp: 'cake_choc', tone: 1.2, w: 1.2 });
    bow(B, 0, -H * 0.36, 7, q.colour === 'cake_pink' ? 'cake_jam' : q.colour, { cast: 0.3 });
    const bx = 13;
    const by = -H + 13;
    B.line('Chain', [[bx - 6, -H + 1.8], [bx - 6, by - 7]], { ramp: 'cake_choc', tone: 1.4, w: 0.8 });
    B.line('Chain', [[bx + 6, -H + 1.8], [bx + 6, by - 7]], { ramp: 'cake_choc', tone: 1.4, w: 0.8 });
    const parts = [];
    const add = (sid) => parts.push(sid);
    if (q.shape === 'slice') {
      add(B.path('Cake-slice board', [[bx - 10, by + 6], [bx + 10, by + 6], [bx + 10, by - 6], [bx - 10, by - 1]], { soft: false, ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.45, cast: 0.3 }));
      add(B.path('Jam layer', [[bx - 10, by + 2], [bx + 10, by + 2], [bx + 10, by - 0.4], [bx - 10, by + 1.2]], { soft: false, ramp: 'cake_jam', tone: 0.7, shade: 0.3, outline: false }));
      add(B.path('Frosting', [[bx - 10.6, by - 1.4], [bx + 10.6, by - 6.8], [bx + 10.6, by - 4], ...wave(bx + 10, bx - 10, by + 0.4, 0.6, 2).slice(1)], { soft: false, ramp: q.colour, tone: 0.4, shade: 0.4, rim: 0.4 }));
      add(B.ell('Cherry', bx + 6, by - 8, 2.2, 2.2, { ramp: 'cake_jam', tone: 0.8, gloss: 0.8 }));
    } else if (q.shape === 'cupcake') {
      add(B.path('Cupcake board', [[bx - 7, by + 7], [bx - 9, by - 1], [bx + 9, by - 1], [bx + 7, by + 7]], { ramp: q.colour, tone: 0.6, shade: 0.5, rim: 0.45, cast: 0.3 }));
      add(B.path('Frosting board', [[bx - 10.4, by - 0.4], ...arc(bx, by - 2, 10.4, 6.4, 180, 360, 10).slice(1, -1), [bx + 10.4, by - 0.4]], { ramp: 'cake_icing', tone: 0.25, shade: 0.45, rim: 0.45 }));
      add(B.ell('Cherry', bx, by - 9, 2.4, 2.4, { ramp: 'cake_jam', tone: 0.8, gloss: 0.8 }));
      add(B.line('Pleat', [[bx - 3, by + 7], [bx - 3.8, by - 1]], { ramp: q.colour, tone: 1.8, w: 0.6 }));
      add(B.line('Pleat', [[bx + 3, by + 7], [bx + 3.8, by - 1]], { ramp: q.colour, tone: 1.8, w: 0.6 }));
    } else {
      add(B.ell('Cookie board', bx, by, 10.4, 8.6, { ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.45, texture: 'speckle', seed: 3, cast: 0.3 }));
      add(B.ell('Icing face', bx, by, 7.6, 6, { ramp: q.colour, tone: 0.4, shade: 0.35, rim: 0.3 }));
      add(B.path('Icing heart', heart(bx, by, 7, 6), { ramp: 'cake_jam', tone: 0.7, shade: 0.3, rim: 0.4, gloss: 0.5 }));
    }
    if (o.season === 'winter') B.path('Snow', snowCap([[-1, -H - 1.6], [12, -H - 2], [24, -H - 1.6]], 1.4, 3), SNOW);
    return { name: q.shape === 'slice' ? 'Cake-slice shop sign' : q.shape === 'cupcake' ? 'Cupcake shop sign' : 'Cookie shop sign', cat: 'Signs', main: 'cake_cookie', accent: q.colour, contact: { w: 12, a: 0.24 }, moves: { kind: 'pendulum', pivot: [bx, r1(-H + 1.8)], parts, len: 14, period: 1.4 }, tags: ['sign', 'shop', 'hanging sign'] };
  },
});

const waferbridge = propFamily({
  id: 'waferbridge', name: 'Wafer bridge', cat: 'Bridges', theme: T,
  spec: { w: [80, 100], rail: ['cake_jam', 'cake_mint', 'cake_lilac'] },
  seasons: ['winter'],
  tags: ['bridge', 'path'],
  make(B, q, r, o) {
    const W = q.w;
    const rise = W * 0.14;
    const deckTop = (x) => -10 - rise * (1 - (x / (W / 2)) ** 2);
    const N = 14;
    const top = Array.from({ length: N + 1 }, (_, i) => {
      const x = -W / 2 + (W * i) / N;
      return [x, deckTop(x)];
    });
    // railing posts first (behind the deck's front edge), then the deck, its icing drips, the front rail
    const posts = [-0.42, -0.14, 0.14, 0.42].map((u) => u * W);
    for (const x of posts) {
      const y = deckTop(x);
      const id = B.path('Biscuit post', topRound(x - 2, y - 15, x + 2, y + 1, 2), { soft: false, ramp: 'cake_cookie', tone: 0.75, shade: 0.5, rim: 0.4, texture: 'speckle', seed: 3 });
      void id;
      B.ell('Gumdrop cap', x, y - 15.6, 2.8, 2.4, { ramp: q.rail, tone: 0.6, gloss: 0.5, rim: 0.4 });
    }
    B.line('Ribbon rail', posts.map((x) => [x, deckTop(x) - 12]), { ramp: q.rail, tone: 0.6, w: 2.4 });
    const deck = B.path('Wafer deck', [...top, ...top.slice().reverse().map(([x, y]) => [x, y + 6.4])], { sharp: [0, N, N + 1, 2 * N + 1], ramp: 'cake_cookie', tone: 0.6, shade: 0.5, rim: 0.5, texture: 'weave', seed: 4 });
    B.line('Cream seam', top.map(([x, y]) => [x, y + 3.2]), { ramp: 'cake_pink', tone: 0.3, w: 1.4, clip: deck });
    // icing dripping from its underside, and its two biscuit feet
    const under = top.map(([x, y]) => [x, y + 6.4]);
    B.path('Icing drips', [...under.map(([x, y]) => [x, y - 0.6]), ...under.slice().reverse().map(([x, y], i) => [x, y + 1.4 + (i % 3 === 1 ? 2.6 + (i % 2) : 0)])], { sharp: [0, N, N + 1, 2 * N + 1], ramp: 'cake_icing', tone: 0.12, shade: 0.35, rim: 0.3 });
    for (const d of [-1, 1]) B.path('Biscuit foot', rrect(d * W / 2 - 7, -8, d * W / 2 + 7, 0, 2.4), { soft: false, ramp: 'cake_ginger', tone: 0.7, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 5 + d });
    if (o.season === 'winter') B.path('Snow', snowCap(top.slice(1, -1).map(([x, y]) => [x, y - 0.4]), 2, 6), SNOW);
    return { name: 'Wafer bridge', cat: 'Bridges', main: 'cake_cookie', accent: q.rail, contact: { w: W, a: 0.22 }, tags: ['bridge', 'path', 'walk on', 'wafer'] };
  },
});

const windmill = propFamily({
  id: 'windmill', name: 'Cookie windmill', cat: 'Windmills', theme: T,
  spec: { h: [56, 70], roof: ['cake_pink', 'cake_blue', 'cake_mint', 'cake_lilac'], sails: ['wafer', 'cookie'] },
  seasons: ['winter'],
  night: true,
  tags: ['windmill', 'building'],
  make(B, q, r, o) {
    const H = q.h;
    B.path('Gingerbread tower', [[-12, 0], [-8.4, -H], [8.4, -H], [12, 0]], { soft: false, ramp: 'cake_ginger', tone: 0.8, shade: 0.55, rim: 0.45, texture: 'speckle', seed: 3 });
    for (const y of [-H * 0.36, -H * 0.7]) B.line('Piped band', wave(-11 + (y / -H) * 3.4, 11 - (y / -H) * 3.4, y, 0.6, 3), { ramp: 'cake_icing', tone: 0.1, w: 1.3 });
    B.path('Door', archBox(-3.6, -11, 3.6, 0), { soft: false, ramp: 'cake_choc', tone: 0.9, shade: 0.5, rim: 0.3, texture: 'blocks', seed: 2 });
    sugarWindow(B, 0, -H * 0.55, 6, 6, o, { round: true });
    B.path('Icing roof', [...dome(0, -H + 1, 22, 12, 0.25, 10), ...dripEdge(-11, 11, -H + 1.6, [{ x: -5, len: 2.6, w: 3 }, { x: 4, len: 3.4, w: 3.2 }], 0.3)], { ramp: q.roof, tone: 0.5, shade: 0.5, rim: 0.5, gloss: 0.3, texture: 'tiles', seed: 4, cast: 0.35 });
    if (o.season === 'winter') B.path('Snow', snowCap(arc(0, -H + 1, 11, 12, 200, 340, 8), 2, 3), SNOW);
    // the sails on their hub: they turn in the wind
    const hx = 0;
    const hy = -H + 4;
    const parts = [];
    for (let i = 0; i < 4; i++) {
      const a = 45 + i * 90;
      const sail = turn(rrect(2.6, -3.4, 24, 3.4, 1.6), a, 0, 0).map(([x, y]) => [x + hx, y + hy]);
      parts.push(B.path(q.sails === 'wafer' ? 'Wafer sail' : 'Cookie sail', sail, { soft: false, ramp: 'cake_cookie', tone: 0.55, shade: 0.45, rim: 0.45, texture: q.sails === 'wafer' ? 'weave' : 'speckle', seed: 5 + i, cast: 0.3 }));
    }
    parts.push(B.ell('Candy hub', hx, hy, 3.4, 3.4, { ramp: 'cake_jam', tone: 0.7, gloss: 0.7, rim: 0.5, cast: 0.3 }));
    parts.push(B.line('Hub swirl', spiral(hx, hy, 0.3, 2.6, 1.4), { ramp: 'cake_icing', tone: 0.1, w: 0.8 }));
    return { name: q.sails === 'wafer' ? 'Wafer-sail windmill' : 'Cookie-sail windmill', cat: 'Windmills', main: 'cake_ginger', accent: q.roof, contact: { w: 28, a: 0.28 }, ...(o.night ? { glow: [{ x: 0, y: r1(-H * 0.55), r: 46, c: '#ffd890', k: 0.42, flicker: 0.06 }] } : {}), moves: { kind: 'turn', pivot: [hx, r1(hy)], parts, blades: 4, speed: 2 }, tags: ['windmill', 'building', 'turns'] };
  },
});

const lanternstring = propFamily({
  id: 'lanternstring', name: 'Cupcake lantern string', cat: 'Hanging lights', theme: T,
  spec: { n: [3, 4], w: [50, 70] },
  night: true,
  tags: ['lights', 'hanging', 'festive'],
  make(B, q, r, o) {
    const n = clamp(round(q.n), 3, 4);
    const W = q.w;
    const sag = 9;
    const at = (u) => [lerp(-W / 2, W / 2, u), sag * sin(u * PI)];
    B.line('String', Array.from({ length: 13 }, (_, i) => at(i / 12)), { ramp: 'cake_choc', tone: 1.4, w: 1 });
    for (const x of [-W / 2, W / 2]) B.ell('Hook', x, 0, 1.6, 1.6, { ramp: 'cake_choc', tone: 1, gloss: 0.5 });
    const papers = ['cake_pink', 'cake_mint', 'cake_lilac', 'cake_lemon'];
    const frosts = ['cake_icing', 'cake_pink', 'cake_lemon', 'cake_blue'];
    for (let i = 0; i < n; i++) {
      const [x, y] = at((i + 1) / (n + 1));
      B.line('Cord', [[x, y], [x, y + 4]], { ramp: 'cake_choc', tone: 1.4, w: 0.7 });
      const p = B.path('Paper lantern', [[x - 4.4, y + 9], [x - 5.6, y + 16.4], [x - 3.6, y + 18], [x + 3.6, y + 18], [x + 5.6, y + 16.4], [x + 4.4, y + 9]], o.night ? { color: '#ffe8a8', shade: 0.2, rim: 0.3 } : { ramp: papers[i % 4], tone: 0.55, shade: 0.5, rim: 0.4 });
      B.line('Pleat', [[x - 1.6, y + 9], [x - 1.8, y + 18]], { ramp: papers[i % 4], tone: 1.6, w: 0.6, clip: p });
      B.line('Pleat', [[x + 1.6, y + 9], [x + 1.8, y + 18]], { ramp: papers[i % 4], tone: 1.6, w: 0.6, clip: p });
      B.path('Frosting top', [[x - 5.4, y + 9.6], ...arc(x, y + 8.6, 5.4, 4.8, 180, 360, 8).slice(1, -1), [x + 5.4, y + 9.6], ...scallops(x + 5.4, x - 5.4, y + 9.6, 1, 3, 1, 4).slice(1)], { sharp: [0], ramp: frosts[i % 4], tone: 0.35, shade: 0.45, rim: 0.45, cast: 0.3 });
      B.ell('Cherry', x, y + 3.6, 1.6, 1.6, { ramp: 'cake_jam', tone: 0.8, gloss: 0.7 });
    }
    return { name: 'Cupcake lantern string', cat: 'Hanging lights', rests: 'hang', layer: 'mid', main: 'cake_pink', accent: 'cake_icing', ...(o.night ? { glow: Array.from({ length: n }, (_, i) => { const [x, y] = at((i + 1) / (n + 1)); return { x: r1(x), y: r1(y + 14), r: 30, c: '#ffe0a0', k: 0.4, flicker: 0.1 }; }) } : {}), moves: { kind: 'rope', pivot: [0, 0], len: 18, period: 1.8 }, tags: ['lights', 'hanging', 'festive', 'lanterns'] };
  },
});

export const FAMILIES_PROPS = [cookiehouse, caketower, cupcakehouse, biscuitfence, candlelamp, dessertbench, donutfountain, bakestall, topiary, rosettebush, pantry, cakesign, waferbridge, windmill, lanternstring];

// ---------- backgrounds ----------
const SKY = skyOf({
  dawn: ['#a8a0e0', '#ffc4d4', '#ffe8cc'],
  day: ['#86c8f8', '#c8eaff', '#fff6ec'],
  golden: ['#a8a0e0', '#ffc8a8', '#ffe8b0'],
  dusk: ['#6a5ab4', '#e08ab8', '#ffc0a0'],
  night: ['#2a2c62', '#463a86', '#7e5aa0'],
}, { moon: '#fff6e8' });
const LIGHTS = lightsOf({ dawn: '#ffd0c8', golden: '#ffd89a', dusk: '#ffa8b8', night: '#7a6ad0', nightTint: '#4a4294' });

// A far cookie house: a wall, a roof (gable or dome), a door and a window or two; its windows' places told back.
function farHouse(B, x, y, w, h, wall, roof, kind, near) {
  const win = [];
  if (kind === 'dome') {
    B.path('Cookie wall', topRound(x - w / 2, y - h, x + w / 2, y + 4, w * 0.2), { soft: false, ramp: wall, tone: 0.8, shade: 0.45, rim: 0.3, ...(near ? { texture: 'speckle', seed: 3 } : {}) });
    B.path('Dome roof', dome(x, y - h + 2, w + 6, w * 0.5, 0.15, 10), { ramp: roof, tone: 0.7, shade: 0.45, rim: 0.4, ...(near ? { texture: 'tiles', seed: 4 } : {}) });
    B.path('Icing', edgeBand([x - w / 2 - 3, y - h + 2], [x + w / 2 + 3, y - h + 2], 2.2, 6, 0.8), { ramp: 'cake_icing', tone: 0.1, shade: 0.3 });
  } else {
    B.path('Gingerbread wall', [[x - w / 2, y + 4], [x - w / 2, y - h], [x, y - h - w * 0.42], [x + w / 2, y - h], [x + w / 2, y + 4]], { soft: false, ramp: wall, tone: 0.8, shade: 0.45, rim: 0.3, ...(near ? { texture: 'speckle', seed: 3 } : {}) });
    B.path('Roof', [[x - w / 2 - 4, y - h + 3], [x, y - h - w * 0.5], [x + w / 2 + 4, y - h + 3], [x + w / 2 + 1, y - h + 6], [x, y - h - w * 0.36], [x - w / 2 - 1, y - h + 6]], { soft: false, ramp: roof, tone: 0.7, shade: 0.45, rim: 0.4, ...(near ? { texture: 'tiles', seed: 4 } : {}) });
    B.line('Icing edge', [[x - w / 2 - 3, y - h + 5], [x, y - h - w * 0.38], [x + w / 2 + 3, y - h + 5]], { ramp: 'cake_icing', tone: 0.1, w: near ? 1.8 : 1.3 });
  }
  B.path('Door', archBox(x - w * 0.12, y - h * 0.5, x + w * 0.12, y + 4), { soft: false, ramp: 'cake_choc', tone: 1, shade: 0.4 });
  for (const dx of [-0.3, 0.3]) {
    B.path('Window', rrect(x + dx * w - w * 0.08, y - h * 0.62, x + dx * w + w * 0.08, y - h * 0.38, 0.8), { soft: false, ramp: 'cake_lemon', tone: 0.4, shade: 0.3, outline: false });
    win.push([x + dx * w, y - h * 0.5]);
  }
  return win;
}
function cakeFrame(seed, kind = 'lamp') {
  const r = rngOf(seed);
  const fg = builder();
  const C = { ramp: 'cake_choc', tone: 2, shade: 0.3 };
  fg.path('Bush', puffs(60, -10, 90, 50, 7, 0.24, { flat: true, seed: 3 }), C);
  fg.path('Gumdrop', dome(170, 34, 80, 60, 0.4), { ...C, tone: 1.8 });
  fg.path('Grass', tuft(r, 380, 70, 20, 5, 0, 8), { ...C, tone: 1.9 });
  if (kind === 'lamp') {
    fg.path('Lamp post', rrect(996, -150, 1008, 40, 4), { ...C, tone: 1.8 });
    fg.path('Lamp', [[984, -150], [1002, -176], [1020, -150], [1014, -140], [990, -140]], C);
    fg.ell('Lamp glass', 1002, -158, 7, 8, { ramp: 'cake_lemon', tone: 1.8, shade: 0.2, alpha: 0.8 });
  } else {
    fg.path('Cupcake', [[970, 40], [962, -40], [1046, -40], [1038, 40]], { ...C, tone: 1.8 });
    fg.path('Frosting', puffs(1004, -60, 56, 34, 6, 0.26, { flat: true, seed: 6 }), C);
  }
  fg.path('Bush', puffs(1090, -4, 60, 40, 6, 0.24, { flat: true, seed: 9 }), C);
  return [{ id: 'frame', name: 'Bakery frame', scroll: 1.35, y: 360, w: 1120, ink: 0.55, shapes: fg.shapes }];
}
function bgCookieTown() {
  const W = 640;
  const c = builder();
  [[100, -156, 48, 13], [330, -178, 40, 11], [520, -146, 54, 14]].forEach(([x, y, rx, ry], i) => cloudShape(c, x, y, rx, ry, 5 + i, { ramp: 'cake_icing', tone: 0.08, alpha: 0.92 }));
  // far: soft sponge hills with cream on top
  const f = builder();
  const ft = ridgeTop(W, -46, [[2, 14, 0.8], [3, 8, 2.4], [5, 3, 0.2]]);
  f.path('Sponge hills', stripUnder(ft), { ramp: 'cake_cookie', tone: 0.6, shade: 0.35, rim: 0.3 });
  f.path('Cream', bandUnder(ft, 4, placesAlong(W, 7, 60, 21).map((x) => ({ x, len: 5 + (x % 5), w: 12 }))), { ramp: 'cake_icing', tone: 0.1, shade: 0.25 });
  // mid: the town on its frosting hill
  const m = builder();
  const mt = ridgeTop(W, -16, [[2, 6, 1.2], [3, 3, 0.4]]);
  const houses = [[60, 30, 26, 'cake_ginger', 'cake_pink', 'gable'], [150, 26, 22, 'cake_cookie', 'cake_mint', 'dome'], [250, 34, 30, 'cake_ginger', 'cake_blue', 'gable'], [350, 28, 24, 'cake_cookie', 'cake_lilac', 'dome'], [445, 32, 26, 'cake_ginger', 'cake_pink', 'gable'], [550, 28, 22, 'cake_cookie', 'cake_mint', 'gable']];
  const lamps = [];
  for (const [x, w, h, wall, roof, kind] of houses) for (const [wx, wy] of farHouse(m, x, topAt(mt, x) + 2, w, h, wall, roof, kind, false)) lamps.push({ layer: 'town', x: r1(wx), y: r1(wy), r: 10, c: '#ffd890', k: 0.55 });
  m.path('Frosting hill', stripUnder(mt), { ramp: 'cake_mint', tone: 0.8, shade: 0.4, rim: 0.35 });
  m.path('Piped edge', bandUnder(mt, 2.4, placesAlong(W, 8, 60, 22).map((x) => ({ x, len: 3 + (x % 3), w: 8 }))), { ramp: 'cake_icing', tone: 0.1, shade: 0.25 });
  // near: the lane, a biscuit fence, rosette bushes
  const g = builder();
  const gt = ridgeTop(W, -6, [[3, 2, 0.6], [5, 1.4, 1.9]]);
  wrapEach(W, placesAlong(W, 3, 180, 31, 60), 50, (x) => {
    for (let i = -3; i <= 3; i++) g.path('Finger biscuit', topRound(x + i * 8 - 2.6, topAt(gt, x) - 20, x + i * 8 + 2.6, topAt(gt, x) + 4, 2.6), { soft: false, ramp: 'cake_cookie', tone: 0.8, shade: 0.5, rim: 0.4 });
    g.path('Wafer rail', rrect(x - 30, topAt(gt, x) - 14, x + 30, topAt(gt, x) - 10, 1), { soft: false, ramp: 'cake_cookie', tone: 0.6, shade: 0.4, rim: 0.3, texture: 'weave', seed: 2 });
  });
  wrapEach(W, placesAlong(W, 5, 100, 32, 26), 22, (x, i) => {
    g.path('Rosette bush', puffs(x, topAt(gt, x) - 7, 20, 11, 6, 0.24, { flat: true, seed: 40 + i }), { ramp: 'cake_mint', tone: 1, shade: 0.45, rim: 0.4, texture: 'leaves', seed: 41 + i });
    for (const dx of [-8, 2, 10]) g.ell('Rosette', x + dx, topAt(gt, x) - 10 - (dx === 2 ? 4 : 0), 3.4, 3, { ramp: ['cake_pink', 'cake_icing', 'cake_lilac'][(i + dx + 30) % 3], tone: 0.4, shade: 0.4, rim: 0.4 });
  });
  g.path('Lane', stripUnder(gt), { ramp: 'cake_pink', tone: 0.75, shade: 0.4, rim: 0.4, texture: 'blocks', seed: 33 });
  return {
    id: 'cake_cookie_town', name: 'Cookie town', theme: T, tags: ['town', 'houses', 'lane'], w: W, h: 360,
    sky: SKY,
    layers: [
      layerOf('clouds', 'Whipped-cream clouds', c, { depth: 0.05, scroll: 0.1, y: 226, haze: 0.08, ink: 0 }),
      layerOf('hills', 'Sponge hills', f, { depth: 0.3, scroll: 0.3, y: 262, haze: 0.38 }),
      layerOf('town', 'The town', m, { depth: 0.6, scroll: 0.55, y: 310, haze: 0.08 }),
      layerOf('lane', 'The lane', g, { depth: 0.88, scroll: 0.85, y: 350, haze: 0 }),
    ],
    fog: [{ between: ['hills', 'town'], y: 276, h: 28, colour: '#fff4f0', alpha: 0.3 }],
    foreground: cakeFrame(3, 'lamp'),
    lights: { ...LIGHTS, dusk: { ...LIGHTS.dusk, lamps: lamps.map((l) => ({ ...l, k: 0.35 })) }, night: { ...LIGHTS.night, lamps } },
    glows: [],
    seasons: {
      autumn: { swap: { cake_mint: 'cake_ginger' } },
      winter: { swap: { cake_mint: 'cake_icing', cake_cookie: 'cake_icing' }, sky: { day: { stops: ['#9ac4ee', '#d8eaff', '#fff8f8'], sun: { x: 0.24, y: 0.16, r: 22, c: '#fff8f0' } } } },
    },
  };
}
function bgLayerCliffs() {
  const W = 640;
  const c = builder();
  [[80, -160, 44, 12], [300, -180, 52, 13], [540, -150, 40, 11]].forEach(([x, y, rx, ry], i) => cloudShape(c, x, y, rx, ry, 15 + i, { ramp: i === 1 ? 'cake_pink' : 'cake_icing', tone: 0.12, alpha: 0.9 }));
  // a mesa of cake: its layers (sponge, cream, jam) clipped inside it, icing over its top
  const mesa = (B, x, y, w, h, cols, k) => {
    const id = B.path('Cake cliff', [[x - w / 2, y + 30], [x - w / 2, y - h + 6], ...arc(x - w / 2 + 6, y - h + 6, 6, 6, 180, 270, 3).slice(1), [x + w / 2 - 6, y - h], ...arc(x + w / 2 - 6, y - h + 6, 6, 6, 270, 360, 3).slice(1), [x + w / 2, y + 30]], { sharp: [0, 10], ramp: cols[0], tone: 0.7 + k * 0.1, shade: 0.45, rim: 0.35 });
    for (let i = 1; i < 4; i++) B.path('Cream layer', rrect(x - w / 2 - 2, y - h + (h * i) / 4 - 2, x + w / 2 + 2, y - h + (h * i) / 4 + 1.6, 0.5), { soft: false, ramp: i === 2 ? cols[1] : 'cake_icing', tone: i === 2 ? 0.7 : 0.2, shade: 0.3, outline: false, clip: id });
    const top = [[x - w / 2, y - h + 4], [x - w / 2 + 3, y - h + 0.4], [x + w / 2 - 3, y - h + 0.4], [x + w / 2, y - h + 4]];
    B.path('Icing top', [...top.map(([px, py]) => [px, py - 1.2]), ...dripEdge(x - w / 2, x + w / 2, y - h + 4, Array.from({ length: 4 }, (_, j) => ({ x: x - w / 2 + (w * (j + 0.5)) / 4, len: 4 + ((j * 7 + k) % 5) * 1.6, w: 7 })), 0.6)], { sharp: [0, 3], ramp: 'cake_icing', tone: 0.1, shade: 0.3, rim: 0.4 });
  };
  const far = builder();
  [[80, 120, 70], [250, 130, 92], [420, 110, 64], [565, 120, 84]].forEach(([x, w, h]) => mesa(far, x, 0, w, h, ['cake_cookie', 'cake_jam'], 0));
  const fg0 = ridgeTop(W, 2, [[3, 3, 0.4], [5, 2, 1.3]]);
  far.path('Sponge ground', stripUnder(fg0), { ramp: 'cake_lemon', tone: 0.9, shade: 0.35, rim: 0.3 });
  const mid = builder();
  [[140, 130, 92, 'cake_choc'], [470, 150, 104, 'cake_choc']].forEach(([x, w, h, ramp]) => {
    mesa(mid, x, 0, w, h, [ramp, 'cake_pink'], 1);
    mid.ell('Cherry', x + w * 0.18, -h - 6, 7, 6.6, { ramp: 'cake_jam', tone: 0.8, shade: 0.45, rim: 0.5, gloss: 0.7 });
    mid.line('Cherry stem', [[x + w * 0.18 + 1, -h - 12], [x + w * 0.18 + 4, -h - 20], [x + w * 0.18 + 9, -h - 23]], { ramp: 'cake_mint', tone: 2, w: 1.6 });
    cupcake(mid, x - w * 0.22, -h + 1, 16, 'cake_blue', 'cake_pink');
  });
  // the caramel lake and its frosting shore
  const lk = builder();
  const lt = ridgeTop(W, -10, [[2, 1, 0.5]]);
  lk.path('Caramel lake', stripUnder(lt, 60), { ramp: 'cake_cookie', tone: 1, shade: 0.3, rim: 0.5, gloss: 0.5 });
  placesAlong(W, 6, 90, 51, 30).forEach((x, i) => lk.line('Shine', [[x - 18, -3 + (i % 2) * 5], [x - 4, -5 + (i % 2) * 5], [x + 10, -2.6 + (i % 2) * 5], [x + 22, -4.4 + (i % 2) * 5]], { ramp: 'cake_cookie', tone: 0.15, w: 1.6, alpha: 0.75 }));
  const g = builder();
  const gt = ridgeTop(W, -5, [[3, 2.6, 1.1], [5, 1.6, 0.3]]);
  g.path('Frosting shore', stripUnder(gt), { ramp: 'cake_pink', tone: 0.75, shade: 0.45, rim: 0.4 });
  g.path('Piped edge', bandUnder(gt, 2.6, placesAlong(W, 10, 40, 52).map((x) => ({ x, len: 3 + (x % 4), w: 8 }))), { ramp: 'cake_icing', tone: 0.1, shade: 0.25, rim: 0.3 });
  wrapEach(W, placesAlong(W, 5, 110, 53, 14), 9, (x, i) => g.path('Gumdrop', dome(x, topAt(gt, x) + 4, 14, 11, 0.4), { ramp: ['cake_lemon', 'cake_mint', 'cake_lilac'][i % 3], tone: 0.8, shade: 0.5, rim: 0.5, gloss: 0.4, texture: 'speckle', seed: 60 + i }));
  return {
    id: 'cake_layer_cliffs', name: 'Layer-cake cliffs', theme: T, tags: ['cliffs', 'lake', 'cake'], w: W, h: 360,
    sky: SKY,
    layers: [
      layerOf('clouds', 'Clouds', c, { depth: 0.05, scroll: 0.1, y: 226, haze: 0.08, ink: 0 }),
      layerOf('far_cliffs', 'Far cake cliffs', far, { depth: 0.3, scroll: 0.3, y: 282, haze: 0.3 }),
      layerOf('mid_cliffs', 'Chocolate cake cliffs', mid, { depth: 0.55, scroll: 0.5, y: 312, haze: 0.1 }),
      layerOf('lake', 'Caramel lake', lk, { depth: 0.72, scroll: 0.7, y: 326, haze: 0 }),
      layerOf('shore', 'Frosting shore', g, { depth: 0.9, scroll: 0.88, y: 352, haze: 0 }),
    ],
    fog: [{ between: ['far_cliffs', 'mid_cliffs'], y: 286, h: 30, colour: '#fff4f0', alpha: 0.3 }],
    foreground: cakeFrame(7, 'cupcake'),
    lights: LIGHTS,
    glows: [],
    seasons: {
      autumn: { swap: { cake_pink: 'cake_lemon', cake_mint: 'cake_ginger' } },
      winter: { swap: { cake_pink: 'cake_icing', cake_cookie: 'cake_blue' } },
    },
  };
}
function bgBakerySquare() {
  const W = 640;
  const c = builder();
  [[140, -170, 46, 12], [420, -150, 54, 14]].forEach(([x, y, rx, ry], i) => cloudShape(c, x, y, rx, ry, 25 + i, { ramp: 'cake_icing', tone: 0.1, alpha: 0.9 }));
  // far: the old town's roofs and a cake tower
  const f = builder();
  const ft = ridgeTop(W, -6, [[2, 2, 0.3]]);
  [[40, 30, 34], [100, 26, 28], [160, 34, 40], [440, 30, 32], [500, 28, 38], [570, 34, 30]].forEach(([x, w, h], i) => farHouse(f, x, topAt(ft, x) + 2, w, h, i % 2 ? 'cake_cookie' : 'cake_ginger', ROOFS[i % 4], i % 3 === 1 ? 'dome' : 'gable', false));
  let y = 0;
  let w = 110;
  [['cake_pink', 26], ['cake_icing', 24], ['cake_lemon', 22], ['cake_pink', 20]].forEach(([ramp, h], i) => {
    f.path('Cake tier', rrect(300 - w / 2, y - h, 300 + w / 2, y + (i ? 0 : 6), 3), { soft: false, ramp, tone: 0.7, shade: 0.45, rim: 0.35 });
    f.path('Frosting', [[300 - w / 2, y - h - 0.6], [300 + w / 2, y - h - 0.6], ...dripEdge(300 - w / 2, 300 + w / 2, y - h + 3, [0.2, 0.45, 0.7, 0.9].map((u) => ({ x: 300 - w / 2 + w * u, len: 4, w: 6 })), 0.5)], { sharp: [0, 1], ramp: i % 2 ? 'cake_pink' : 'cake_icing', tone: 0.2, shade: 0.3 });
    for (const dx of [-0.25, 0.25]) f.path('Window', archBox(300 + dx * w - 4, y - h * 0.72, 300 + dx * w + 4, y - h * 0.22), { soft: false, ramp: 'cake_lemon', tone: 0.4, shade: 0.3, outline: false });
    y -= h + 1;
    w *= 0.76;
  });
  f.path('Candle', rrect(296, y - 20, 304, y + 1, 2), { soft: false, ramp: 'cake_blue', tone: 0.6, shade: 0.4 });
  f.path('Flame', [[300, y - 33], [304, y - 25], [300, y - 21], [296, y - 25]], { color: '#ffd870', shade: 0.2, outline: false });
  f.path('Town ground', stripUnder(ft), { ramp: 'cake_mint', tone: 1, shade: 0.35 });
  wrapEach(W, placesAlong(W, 8, 70, 74, 24), 22, (x, i) => f.path('Hedge', puffs(x, topAt(ft, x) - 4, 24, 9, 6, 0.24, { flat: true, seed: 75 + i }), { ramp: 'cake_mint', tone: 0.8, shade: 0.4, rim: 0.3 }));
  // mid: bunting across the square and the stalls' awnings
  const m = builder();
  const flags = ['cake_jam', 'cake_lemon', 'cake_mint', 'cake_blue', 'cake_lilac', 'cake_pink'];
  for (let k = 0; k < 2; k++) {
    const x0 = k * 320 + 14;
    const x1 = x0 + 292;
    const at = (u) => [lerp(x0, x1, u), -112 + sin(u * PI) * 22];
    m.line('Bunting string', Array.from({ length: 13 }, (_, i) => at(i / 12)), { ramp: 'cake_choc', tone: 1.2, w: 1.2 });
    for (let i = 1; i < 12; i++) {
      const [bx, by] = at(i / 12);
      m.path('Pennant', [[bx - 5, by], [bx + 5, by], [bx, by + 11]], { sharp: [0, 1, 2], ramp: flags[(i + k) % 6], tone: 0.6, shade: 0.4, rim: 0.4 });
    }
  }
  const pz = ridgeTop(W, -46, [[2, 1.5, 0.3]]);
  m.path('Pink cobbles', stripUnder(pz), { ramp: 'cake_pink', tone: 0.8, shade: 0.4, rim: 0.35, texture: 'blocks', seed: 76 });
  m.path('Piped kerb', bandUnder(pz, 2.4, placesAlong(W, 10, 50, 77).map((x) => ({ x, len: 2.4, w: 6 }))), { ramp: 'cake_icing', tone: 0.12, shade: 0.25 });
  const awn = [['cake_pink', 70], ['cake_mint', 230], ['cake_lilac', 410], ['cake_blue', 570]];
  awn.forEach(([ramp, x], k) => {
    const aw = m.path('Awning', [[x - 46, -40], [x - 40, -56], [x + 40, -56], [x + 46, -40], ...scallops(x + 46, x - 46, -40, 3.4, 8, 1, 5).slice(1)], { sharp: [0, 1, 2, 3], ramp, tone: 0.55, shade: 0.45, rim: 0.45 });
    stripesIn(m, aw, [x - 48, -58, x + 48, -34], { bw: 5, gap: 10, ang: 90, ramp: 'cake_icing', tone: 0.1 });
    m.path('Stall', rrect(x - 40, -40, x + 40, 6, 1.6), { soft: false, ramp: 'cake_cookie', tone: 0.9, shade: 0.45, rim: 0.3, texture: 'grain', seed: 7 });
    m.path('Counter', rrect(x - 42, -18, x + 42, -14, 1), { soft: false, ramp: 'cake_choc', tone: 0.8, shade: 0.35, rim: 0.4 });
    [-24, 0, 24].forEach((dx, j) => cupcake(m, x + dx, -18, 10, flags[(k * 3 + j) % 6], j === 1 ? 'cake_icing' : 'cake_pink'));
  });
  // near: cookie cobbles
  const g = builder();
  const gt = ridgeTop(W, -4, [[4, 1, 0.4]]);
  g.path('Cookie cobbles', stripUnder(gt), { ramp: 'cake_cookie', tone: 0.6, shade: 0.4, rim: 0.4, texture: 'blocks', seed: 71 });
  return {
    id: 'cake_bakery_square', name: 'Bakery square', theme: T, tags: ['square', 'market', 'town', 'stalls'], w: W, h: 360,
    sky: SKY,
    layers: [
      layerOf('clouds', 'Clouds', c, { depth: 0.05, scroll: 0.1, y: 222, haze: 0.08, ink: 0 }),
      layerOf('old_town', 'The old town and its cake tower', f, { depth: 0.3, scroll: 0.3, y: 268, haze: 0.34 }),
      layerOf('square', 'Bunting and stalls', m, { depth: 0.65, scroll: 0.6, y: 330, haze: 0.04 }),
      layerOf('cobbles', 'Cookie cobbles', g, { depth: 0.9, scroll: 0.88, y: 352, haze: 0 }),
    ],
    fog: [{ between: ['old_town', 'square'], y: 262, h: 26, colour: '#fff4f0', alpha: 0.26 }],
    foreground: cakeFrame(11, 'lamp'),
    lights: { ...LIGHTS, night: { ...LIGHTS.night, lamps: [70, 230, 410, 570].map((x) => ({ layer: 'square', x, y: -30, r: 40, c: '#ffd890', k: 0.45 })) }, dusk: { ...LIGHTS.dusk, lamps: [70, 230, 410, 570].map((x) => ({ layer: 'square', x, y: -30, r: 34, c: '#ffd890', k: 0.25 })) } },
    glows: [],
    seasons: {
      autumn: { swap: { cake_mint: 'cake_ginger' } },
      winter: { swap: { cake_cookie: 'cake_icing', cake_mint: 'cake_icing', cake_pink: 'cake_icing' }, sky: { day: { stops: ['#9ac4ee', '#d8eaff', '#fff8f8'], sun: { x: 0.24, y: 0.16, r: 22, c: '#fff8f0' } } } },
    },
  };
}
const bgFamily = (id, name, make) => ({ id, name, kind: 'background', cat: 'Backgrounds', draft: () => make() });
export const FAMILIES_BG = [bgFamily('bg_cookie_town', 'Cookie town', bgCookieTown), bgFamily('bg_layer_cliffs', 'Layer-cake cliffs', bgLayerCliffs), bgFamily('bg_bakery_square', 'Bakery square', bgBakerySquare)];
export const BACKGROUNDS = [bgCookieTown, bgLayerCliffs, bgBakerySquare];
export const FAMILIES = [...FAMILIES_PROPS, ...FAMILIES_BG];

// ---------- effects ----------
const FXT = { theme: T };
const BAKE = ['#ffc4dc', '#86d6b4', '#ffd866', '#8cb8f4', '#c4a4ee'];
export const FX = [
  fx('cake_flour_dust', 'Flour dust in the light', { ...FXT, dur: 5, loop: true, cat: 'ambient', element: 'candy', size: 'big', tags: ['flour', 'motes', 'bakery'], layers: [
    drift(5, { name: 'Flour motes', shape: 'mote', colors: ['#fffaf2', '#fff0e0'], n: 14, w: 240, h: 150, y: -60, s0: 2.6, s1: 2.6, cycles: 1, xcycles: 1, sway: 6, swayK: 2, twinkle: 0.4, twK: 2, a0: 0.85, a1: 0.85, seed: 3 }),
    drift(5, { name: 'Sugar glints', shape: 'sparkle', colors: ['#ffffff', '#fff4d8'], n: 6, w: 240, h: 150, y: -60, s0: 3, s1: 3, cycles: 1, xcycles: 0, sway: 4, swayK: 1, twinkle: 1, twK: 3, seed: 7 }),
  ] }),
  fx('cake_sprinkle_shower', 'Sprinkle shower', { ...FXT, dur: 3, loop: true, cat: 'weather', element: 'candy', size: 'big', tags: ['sprinkles', 'rain', 'party'], layers: [
    drift(3, { name: 'Sprinkles', shape: 'confetti', colors: BAKE, n: 18, w: 260, h: 170, y: -70, s0: 4, s1: 4, cycles: 2, xcycles: 0, sway: 6, swayK: 2, spin: 3, seed: 5 }),
  ] }),
  fx('cake_oven_warmth', 'Warm oven air', { ...FXT, dur: 4, loop: true, cat: 'ambient', element: 'candy', size: 'hit', tags: ['steam', 'warm', 'bakery'], layers: [
    emit(4, { name: 'Sweet steam', shape: 'wisp', colors: ['#fff6ee', '#ffe8f0'], n: 5, w: 30, h: 4, y: -10, s0: 5, s1: 9, rise: 46, sway: 6, cycles: 2, fin: 0.2, fout: 0.5, a0: 0.75, a1: 0.75, seed: 3 }),
    emit(4, { name: 'Little hearts', shape: 'heart', colors: ['#ffc4dc', '#ffa8c8'], n: 3, w: 26, h: 4, y: -18, s0: 2, s1: 3, rise: 40, sway: 4, cycles: 2, seed: 9 }),
  ] }),
  fx('cake_icing_splat', 'Icing splat', { ...FXT, dur: 0.8, cat: 'impact', element: 'candy', size: 'hit', tags: ['hit', 'icing', 'splat'], layers: [
    glow({ t1: 0.3, s0: 4, s1: 20, color: '#fff4f0', core: '#ffffff', a0: 1 }),
    burst({ name: 'Icing puffs', t1: 0.7, n: 6, shape: 'cloud', colors: ['#fff8f4', '#ffe4ee'], s0: 4, s1: 6, spread0: 2, spread1: 18, seed: 4 }),
    burst({ t1: 0.8, n: 7, shape: 'drop', colors: ['#ffd8e8', '#fff8f4', '#ffc4dc'], s0: 3.4, s1: 2.6, spread0: 4, spread1: 30, fall: 14, aimed: 90, seed: 8 }),
    ring({ t1: 0.45, s0: 4, s1: 26, thick: 4, color: '#ffc4dc', core: '#fff8f4' }),
  ] }),
  fx('cake_candle_wish', 'Birthday wish', { ...FXT, dur: 2, loop: true, cat: 'buff', element: 'holy', size: 'hit', tags: ['buff', 'wish', 'candle'], layers: [
    halo({ t1: 2, s0: 22, s1: 22, color: '#ffd890', core: '#fff8e0', squash: 0.3, rim: true, cycles: 2, a0: 0.7, a1: 0.7 }),
    glyph({ t0: 0, t1: 2, ease: 'linear', shape: 'flame', s0: 6, s1: 6, y: -28, color: '#ffc860', core: '#fff8d8', bob: 1.4, bobK: 4, fadeOut: 0, a0: 0.95, a1: 0.95 }),
    emit(2, { name: 'Wish sparkles', shape: ['sparkle', 'star'], colors: ['#fff0b0', '#ffd8e8'], n: 5, w: 30, h: 6, y: -8, s0: 2, s1: 3.4, rise: 34, sway: 3, cycles: 2, seed: 4 }),
  ] }),
  fx('cake_cookie_pickup', 'Cookie-coin pickup', { ...FXT, dur: 0.9, cat: 'pickup', element: 'candy', size: 'tap', tags: ['pickup', 'cookie', 'gather'], layers: [
    glyph({ t1: 0.9, shape: 'coin', s0: 3, s1: 7.4, y: -10, color: '#d8945a', core: '#fff0dc', flip: 2, bob: 1.6, bobK: 1 }),
    sparkles({ t1: 0.8, n: 6, s0: 3, s1: 2, spread0: 4, spread1: 20, y: -10, color: '#fff0c0', seed: 3 }),
  ] }),
  fx('cake_party_pop', 'Party pop', { ...FXT, dur: 1.4, cat: 'feedback', element: 'candy', size: 'big', tags: ['celebrate', 'confetti', 'level up'], layers: [
    glow({ t1: 0.5, s0: 6, s1: 36, color: '#ffd8e8', core: '#ffffff', a0: 0.9 }),
    burst({ t1: 1.4, n: 16, shape: 'confetti', colors: BAKE, s0: 4.4, s1: 3.6, spread0: 6, spread1: 52, rise: 10, fall: 26, spin: 2, seed: 12 }),
    burst({ t0: 0.05, t1: 1.2, n: 5, shape: 'star', colors: ['#ffd866', '#ffffff'], s0: 4, s1: 3, spread0: 4, spread1: 40, seed: 13 }),
    textL({ t0: 0.1, t1: 1.4, text: 'Yum!', s0: 4, s1: 10, y: -30, color: '#ff9ac0', core: '#fff4f8', wave: 1, waveK: 2 }),
  ] }),
  fx('cake_sweet_mend', 'Sweet mend', { ...FXT, dur: 1.6, cat: 'heal', element: 'candy', size: 'hit', tags: ['heal', 'hearts'], layers: [
    glow({ t1: 1.3, s0: 10, s1: 30, color: '#ffc4dc', core: '#fff8f4', a0: 0.6 }),
    emit(1.6, { name: 'Rising hearts', shape: ['heart', 'sparkle'], colors: ['#ffa8c8', '#ffc4dc', '#ffffff'], n: 7, w: 40, h: 8, y: -6, s0: 2.4, s1: 4, rise: 50, sway: 5, cycles: 1, once: true, seed: 21 }),
    ring({ t1: 0.8, s0: 6, s1: 30, thick: 4, color: '#ffc4dc', squash: 0.35 }),
  ] }),
];

// ---------- the saved picks ----------
export const SAVED = [
  ['cookiehouse', 1, ['winter'], [], true],
  ['cookiehouse', 2, ['winter'], [], true],
  ['cookiehouse', 4, ['winter'], [], true],
  ['caketower', 1, ['winter'], [], true],
  ['caketower', 2, [], [], true],
  ['cupcakehouse', 1, ['winter'], [], true],
  ['cupcakehouse', 2, [], [], true],
  ['biscuitfence', 1, ['winter']],
  ['biscuitfence', 2, []],
  ['candlelamp', 1, ['winter'], [], true],
  ['candlelamp', 2, [], [], true],
  ['dessertbench', 1, ['winter']],
  ['dessertbench', 2, []],
  ['dessertbench', 3, []],
  ['donutfountain', 1, ['winter']],
  ['bakestall', 1, ['winter'], [], true],
  ['bakestall', 2, [], [], true],
  ['topiary', 1, ['spring', 'winter']],
  ['topiary', 2, []],
  ['topiary', 3, []],
  ['rosettebush', 1, ['spring', 'autumn', 'winter']],
  ['rosettebush', 2, []],
  ['pantry', 1, []],
  ['pantry', 2, []],
  ['cakesign', 1, ['winter']],
  ['cakesign', 2, []],
  ['waferbridge', 1, ['winter']],
  ['windmill', 1, ['winter'], [], true],
  ['lanternstring', 1, [], [], true],
];
