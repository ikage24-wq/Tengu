// The Aquarium's generators (docs/library.md, pack 13 "Fun places"): glass tunnels, blue light, soft glows. Its
// palette (made the Colours tool's way from its key colours: deep water blue, ice blue and shell pink, with coral,
// teal, sand, kelp green, violet, gold, steel and navy), its prop families (tanks: tall columns, wall tanks, portholes,
// desk tanks and glow tanks; glass tunnel arches; coral displays; benches; kelp; sunken treasures; bubble columns; a
// touch pool; plaques, desks and gift shelves; bubble lamps; and the pack's kiosk and bin in its own style), its
// background sets and its effects. No fish or sea animals: they're rigged creatures (docs/library.md), never props.
// Every draft a pure function of its seed (never Math.random); PICKS are the ones kept.
import { paletteOf, family, rrect, rect, arc, band, tube, smoothLine, starPts, heartPts, sym, scallopEdge, M, glowAt, post, bulbs, icon, signBoard, unionPts, leafPts, lumpPts, seeded, lerp, DEG } from '../theme_park/funkit.js';
import { stallFamily, binFamily, fenceFamily } from '../theme_park/funmade.js';
import { cloudsLayer, seaLayer, hillsLayer, rowLayer, handLayer, frameLayer, SKIES, roomSky, INDOOR_LIGHT, OUTDOOR_LIGHT, bgSet, bgFamily, seasonSwaps, palmSil, fxOf, L } from '../theme_park/funscene.js';

const TH = 'aquarium';
const K = (k) => `${TH}_${k}`;
export const PALETTE = paletteOf(TH, {
  deep: '#2a7ed0',
  ice: '#9ae6f8',
  pink: '#f0a2d4',
  coral: '#ff8a76',
  teal: '#24aaa8',
  sand: '#e4cca8',
  kelp: '#4aa86c',
  violet: '#8c7ae2',
  gold: '#ffd25a',
  steel: '#7a88b4',
  navy: '#3c4c94',
  stone: '#bcb0a4',
  snow: '#cad8f0',
});
const S = {
  theme: TH,
  wood: K('sand'),
  bark: K('sand'),
  metal: K('steel'),
  paint: K('navy'),
  paints: [K('navy'), K('teal')],
  paint2: K('ice'),
  trim: K('pink'),
  cloth: [K('deep'), 'cream'],
  clothPairs: [[K('deep'), 'cream'], [K('pink'), 'cream'], [K('teal'), K('ice')]],
  glass: K('ice'),
  leaf: K('kelp'),
  autumn: K('coral'),
  snow: K('snow'),
  stone: K('stone'),
  gold: K('gold'),
  bulb: K('ice'),
  bulbCols: [K('ice'), K('pink')],
  glowC: '#a8ecff',
  icons: ['wave', 'shell', 'drop'],
  lamp: K('ice'),
  inside: K('navy'),
};
const GLOW = '#9ae8ff';

// ---------- what lives in a tank (never fish) ----------
function kelpStrand(add, x, y, h, { lean = 0, ramp = K('kelp'), tone = 1, w = 2.2 } = {}) {
  const line = smoothLine([[x, y], [x + lean * 0.3 + 2, y - h * 0.35], [x + lean * 0.6 - 2, y - h * 0.7], [x + lean, y - h]], 4);
  const k = add({ name: 'Kelp', type: 'path', pts: tube(line, w, w * 0.5), ramp, tone, shade: 0.45, rim: 0.4, cast: 0.2 });
  for (let i = 3; i < line.length - 2; i += 4) add({ name: 'Kelp leaf', type: 'path', pts: leafPts(line[i][0], line[i][1], h * 0.18, w * 0.8, i % 8 < 4 ? -40 : -140, 0.5), ramp, tone: tone - 0.15, shade: 0.4, rim: 0.3 });
  return k;
}
function coralBranch(add, r, x, y, s, ramp) {
  const ids = [];
  const branch = (bx, by, a, len, w, depth) => {
    const ex = bx + Math.cos(a * DEG) * len;
    const ey = by + Math.sin(a * DEG) * len;
    ids.push(add({ name: 'Coral branch', type: 'path', pts: tube([[bx, by], [lerp(bx, ex, 0.5) + r.range(-1, 1), lerp(by, ey, 0.5)], [ex, ey]], w, w * 0.75), ramp, tone: 0.8 + depth * 0.1, shade: 0.45, rim: 0.45, gloss: 0.2, cast: 0.25 }).id);
    if (depth < 2) {
      branch(ex, ey, a - r.range(22, 34), len * 0.66, w * 0.75, depth + 1);
      branch(ex, ey, a + r.range(22, 34), len * 0.62, w * 0.75, depth + 1);
    } else add({ name: 'Coral tip', type: 'ellipse', e: { cx: ex, cy: ey, rx: w * 1.05, ry: w * 1.05 }, ramp, tone: 0.4, shade: 0.3, gloss: 0.4, outline: false });
  };
  branch(x, y, -90, 9 * s, 2.2 * s, 0);
  return ids;
}
function bubbleCol(add, x, y0, y1, ramp = K('ice')) {
  const n = Math.max(3, Math.round((y0 - y1) / 10));
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    const bx = x + Math.sin(t * 9) * 1.6;
    const by = lerp(y0, y1, t);
    const rr = 1 + t * 1.4;
    add({ name: 'Bubble', type: 'ellipse', e: { cx: bx, cy: by, rx: rr, ry: rr }, ramp, tone: 0.2, shade: 0.2, rim: 0.6, gloss: 0.7, alpha: 0.75, outline: false });
  }
}
function sandBed(add, r, x0, x1, y, clip) {
  return add({ name: 'Sand', type: 'path', soft: false, pts: [[x0 - 2, y + 4], [x0 - 2, y - 2], ...Array.from({ length: 9 }, (_, i) => [lerp(x0, x1, i / 8), y - 2.4 - Math.sin(i * 1.3) * 1.4]), [x1 + 2, y - 2], [x1 + 2, y + 4]], ramp: K('sand'), tone: 0.8, shade: 0.4, texture: 'speckle', seed: r.int(1, 99), outline: false, ...(clip ? { clip } : {}) });
}

// ---------- tanks ----------
const tank = family({
  theme: TH, id: 'tank', name: 'Tank', cat: 'Tanks', tags: ['tank', 'water', 'glass'], main: K('navy'), accent: K('ice'), night: true,
  spec: { style: ['column', 'wall', 'porthole', 'desk', 'glow', 'cube', 'arch'], fill: ['kelp', 'coral', 'rocks'] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    const water = night ? K('deep') : K('ice');
    const wTone = night ? 1.1 : 0.7;
    let nm = 'Tank';
    let rests = 'floor';
    const inside = (x0, x1, yb, yt, clip) => {
      sandBed(add, r, x0, x1, yb, clip);
      if (q.fill === 'kelp') {
        for (let i = 0; i < 3; i++) kelpStrand(add, lerp(x0 + 4, x1 - 4, i / 2), yb - 1, (yb - yt) * r.range(0.55, 0.85), { lean: r.range(-4, 4), tone: 0.9 + i * 0.1 });
      } else if (q.fill === 'coral') {
        coralBranch(add, r, lerp(x0, x1, 0.3), yb - 1, Math.min(1.2, (x1 - x0) / 30), K('coral'));
        coralBranch(add, r, lerp(x0, x1, 0.72), yb - 1, Math.min(1, (x1 - x0) / 36), K('pink'));
      } else {
        add({ name: 'Rock arch', type: 'path', pts: [[lerp(x0, x1, 0.1), yb], [lerp(x0, x1, 0.18), yb - 12], [lerp(x0, x1, 0.4), yb - 17], [lerp(x0, x1, 0.62), yb - 15], [lerp(x0, x1, 0.82), yb - 8], [lerp(x0, x1, 0.9), yb], [lerp(x0, x1, 0.66), yb], [lerp(x0, x1, 0.6), yb - 7], [lerp(x0, x1, 0.44), yb - 8], [lerp(x0, x1, 0.38), yb]], sharp: [0, 5, 6, 9], ...M.stone(K('stone'), r, 0.9), cast: 0.3, ...(clip ? { clip } : {}) });
        kelpStrand(add, lerp(x0, x1, 0.86), yb - 1, (yb - yt) * 0.5, { lean: -3, tone: 1 });
      }
      bubbleCol(add, lerp(x0, x1, 0.6), yb - 6, yt + 6);
    };
    if (q.style === 'column') {
      add({ name: 'Base', type: 'path', soft: false, pts: rrect(-17, -10, 17, 0, 2.4), ...M.metal(K('navy'), 1), cast: 0.25 });
      add({ name: 'Base trim', type: 'path', soft: false, pts: rrect(-18, -11.6, 18, -8.6, 1.4), ...M.metal(K('gold'), 0.9) });
      const gl = add({ name: 'Tank water', type: 'path', soft: false, pts: rrect(-14, -96, 14, -11, 6), ramp: water, tone: wTone, shade: 0.5, rim: 0.6, gloss: 0.3, alpha: 0.95, cast: 0.3 });
      inside(-14, 14, -12, -94, gl.id);
      add({ name: 'Glass shine', type: 'path', soft: false, pts: rrect(-11, -92, -7.6, -16, 1.6), ramp: 'cream', tone: 0, flat: true, alpha: 0.35, outline: false, clip: gl.id });
      add({ name: 'Cap', type: 'path', soft: false, pts: rrect(-16, -102, 16, -94, 3), ...M.metal(K('navy'), 0.95), cast: 0.35 });
      add({ name: 'Cap light', type: 'path', soft: false, pts: rrect(-12, -95.4, 12, -93.4, 0.8), ramp: K('ice'), tone: night ? 0 : 0.5, shade: 0.2, gloss: 0.6, outline: false });
      if (night) glow.push(glowAt(0, -60, 70, GLOW, 0.4));
      nm = 'Column tank';
    } else if (q.style === 'wall' || q.style === 'glow') {
      const W = 60;
      add({ name: 'Cabinet', type: 'path', soft: false, pts: rrect(-W / 2 - 2, -22, W / 2 + 2, 0, 2), ...M.paint(K('navy'), 1), cast: 0.25 });
      for (const x of [-W / 4, W / 4]) add({ name: 'Cabinet door', type: 'path', soft: false, pts: rrect(x - 12, -19, x + 12, -3, 1.4), ...M.paint(K('navy'), 0.8), outline: false });
      add({ name: 'Frame', type: 'path', soft: false, pts: rrect(-W / 2 - 3, -66, W / 2 + 3, -21, 2.4), ...M.metal(K('steel'), 1), cast: 0.3 });
      const gl = add({ name: 'Tank water', type: 'path', soft: false, pts: rrect(-W / 2, -63, W / 2, -24, 1.4), ramp: q.style === 'glow' ? K('navy') : water, tone: q.style === 'glow' ? (night ? 1.6 : 1.2) : wTone, shade: 0.45, rim: 0.5, gloss: 0.3 });
      if (q.style === 'glow') {
        sandBed(add, r, -W / 2, W / 2, -25, gl.id);
        for (const [x, y, s2] of [[-18, -48, 3.4], [-6, -40, 2.4], [4, -54, 3], [16, -44, 2.6], [22, -56, 2], [-12, -56, 2]]) add({ name: 'Glow sparkle', type: 'path', soft: false, pts: starPts(x, y, s2, 0.3, 4), ramp: K('ice'), tone: night ? 0 : 0.3, shade: 0.1, flat: true, outline: false, clip: gl.id });
        for (let i = 0; i < 3; i++) kelpStrand(add, -20 + i * 18, -26, 22 + i * 4, { lean: (i - 1) * 3, ramp: K('teal'), tone: 0.6 });
        if (night) for (const x of [-15, 12]) glow.push(glowAt(x, -46, 46, '#b8f0ff', 0.45));
        nm = 'Glow tank';
      } else {
        inside(-W / 2, W / 2, -25, -63, gl.id);
        nm = 'Wall tank';
      }
      add({ name: 'Glass shine', type: 'path', soft: false, pts: [[-W / 2 + 6, -63], [-W / 2 + 12, -63], [-W / 2 + 2, -24], [-W / 2 - 4, -24]], ramp: 'cream', tone: 0, flat: true, alpha: 0.3, outline: false, clip: gl.id });
      add({ name: 'Hood', type: 'path', soft: false, pts: rrect(-W / 2 - 4, -71, W / 2 + 4, -64, 2), ...M.paint(K('navy'), 0.95), cast: 0.35 });
      add({ name: 'Plaque', type: 'path', soft: false, pts: rrect(-8, -14, 8, -8, 1.2), ...M.metal(K('gold'), 0.8) });
      if (night && q.style === 'wall') glow.push(glowAt(0, -44, 64, GLOW, 0.4));
    } else if (q.style === 'porthole') {
      rests = 'wall';
      add({ name: 'Wall panel', type: 'path', soft: false, pts: rrect(-24, -54, 24, -6, 3), ...M.paint(K('navy'), 1.1), cast: 0.2 });
      add({ name: 'Porthole ring', type: 'ellipse', e: { cx: 0, cy: -30, rx: 19, ry: 19 }, ...M.metal(K('gold'), 0.9), cast: 0.35 });
      const gl = add({ name: 'Porthole water', type: 'ellipse', e: { cx: 0, cy: -30, rx: 15, ry: 15 }, ramp: water, tone: wTone, shade: 0.45, rim: 0.5, gloss: 0.3 });
      inside(-15, 15, -16, -44, gl.id);
      for (let i = 0; i < 8; i++) {
        const a = i * 45 * DEG;
        add({ name: 'Bolt', type: 'ellipse', e: { cx: Math.cos(a) * 17, cy: -30 + Math.sin(a) * 17, rx: 0.9, ry: 0.9 }, ramp: K('gold'), tone: 1.3, shade: 0.3, gloss: 0.5, outline: false });
      }
      add({ name: 'Glass shine', type: 'path', pts: band(0, -30, 10, 13, 200, 250, 6), ramp: 'cream', tone: 0, flat: true, alpha: 0.4, outline: false });
      if (night) glow.push(glowAt(0, -30, 50, GLOW, 0.45));
      nm = 'Porthole tank';
    } else if (q.style === 'cube') {
      add({ name: 'Pedestal', type: 'path', soft: false, pts: rrect(-12, -34, 12, 0, 2), ...M.paint(K('teal'), 0.9), cast: 0.25 });
      add({ name: 'Pedestal band', type: 'path', soft: false, pts: rrect(-12.6, -24, 12.6, -20, 1), ...M.metal(K('gold'), 0.85) });
      icon(add, 'wave', 0, -11, 9, { ramp: K('ice'), tone: 0.5 });
      add({ name: 'Cube frame', type: 'path', soft: false, pts: rrect(-17, -70, 17, -33, 2), ...M.metal(K('steel'), 0.9), cast: 0.3 });
      const gl = add({ name: 'Tank water', type: 'path', soft: false, pts: rrect(-15, -68, 15, -35, 1.2), ramp: water, tone: wTone, shade: 0.45, rim: 0.5, gloss: 0.3 });
      inside(-15, 15, -36, -68, gl.id);
      add({ name: 'Glass shine', type: 'path', soft: false, pts: [[-11, -68], [-7, -68], [-14, -36], [-16, -40]], ramp: 'cream', tone: 0, flat: true, alpha: 0.3, outline: false, clip: gl.id });
      add({ name: 'Lid', type: 'path', soft: false, pts: rrect(-18, -74, 18, -69, 2), ...M.metal(K('navy'), 0.95), cast: 0.35 });
      if (night) glow.push(glowAt(0, -52, 50, GLOW, 0.4));
      nm = 'Cube tank';
    } else if (q.style === 'arch') {
      const W = 72;
      add({ name: 'Arch frame', type: 'path', pts: [[-W / 2 - 4, 0], [-W / 2 - 4, -46], ...arc(0, -46, W / 2 + 4, 30, 180, 360, 16).slice(1, -1), [W / 2 + 4, -46], [W / 2 + 4, 0]], sharp: [0, 17], ...M.paint(K('navy'), 1), cast: 0.25 });
      const gl = add({ name: 'Tank water', type: 'path', pts: [[-W / 2, -6], [-W / 2, -46], ...arc(0, -46, W / 2, 26, 180, 360, 16).slice(1, -1), [W / 2, -46], [W / 2, -6]], sharp: [0, 17], ramp: water, tone: wTone, shade: 0.45, rim: 0.5, gloss: 0.3 });
      inside(-W / 2, W / 2, -7, -70, gl.id);
      kelpStrand(add, -W / 2 + 8, -8, 50, { lean: 6, tone: 0.95 });
      add({ name: 'Keystone', type: 'path', soft: false, pts: rrect(-6, -80, 6, -70, 1.6), ...M.metal(K('gold'), 0.8), cast: 0.35 });
      icon(add, 'shell', 0, -75, 7, { ramp: K('pink') });
      add({ name: 'Sill', type: 'path', soft: false, pts: rrect(-W / 2 - 6, -6, W / 2 + 6, 0, 1.4), ...M.wood(K('sand'), r, 0.8), cast: 0.35 });
      if (night) glow.push(glowAt(0, -40, 70, GLOW, 0.4));
      nm = 'Arched window tank';
    } else {
      add({ name: 'Desk', type: 'path', soft: false, pts: rrect(-20, -26, 20, 0, 2), ...M.wood(K('sand'), r, 1), cast: 0.25 });
      add({ name: 'Drawer', type: 'path', soft: false, pts: rrect(-16, -22, 16, -14, 1.2), ...M.wood(K('sand'), r, 0.8), outline: false });
      add({ name: 'Knob', type: 'ellipse', e: { cx: 0, cy: -18, rx: 1.4, ry: 1.4 }, ...M.metal(K('gold'), 0.8) });
      const gl = add({ name: 'Bowl', type: 'path', pts: [...arc(0, -42, 14, 14, -150, 150, 16)], ramp: water, tone: wTone, shade: 0.45, rim: 0.6, gloss: 0.4, alpha: 0.92, cast: 0.3 });
      inside(-12, 12, -30, -52, gl.id);
      add({ name: 'Bowl rim', type: 'path', pts: band(0, -42, 12, 14, -150, -30, 8, 1), ...M.glass('cream', 0.4) });
      add({ name: 'Bowl stand', type: 'path', soft: false, pts: rrect(-8, -30, 8, -26, 1.4), ...M.metal(K('steel'), 1) });
      if (night) glow.push(glowAt(0, -42, 40, GLOW, 0.4));
      nm = 'Round desk tank';
    }
    return { name: nm, tags: [q.style, q.fill], glow, rests, moves: { kind: 'glow', amount: 0.1 }, contact: rests === 'wall' ? undefined : { w: 50, a: 0.28 } };
  },
});

// ---------- glass tunnel ----------
const tunnel = family({
  theme: TH, id: 'tunnel', name: 'Glass tunnel', cat: 'Tunnels', tags: ['tunnel', 'glass', 'big'], main: K('steel'), accent: K('ice'), night: true,
  spec: { style: ['arch', 'entrance'], w: [96, 116] },
  draw(k) {
    const { q, r, add, night } = k;
    const W = Math.round(q.w);
    const hw = W / 2;
    const glow = [];
    const water = night ? K('deep') : K('ice');
    const tH = 72;
    // the water around the glass, the arch of glass, its ribs, the walkway
    const wt = add({ name: 'Water beyond', type: 'path', soft: false, pts: rrect(-hw - 10, -tH - 22, hw + 10, -4, 4), ramp: water, tone: night ? 1.3 : 0.95, shade: 0.4, rim: 0.4, gloss: 0.2 });
    sandBed(add, r, -hw - 10, hw + 10, -6, wt.id);
    kelpStrand(add, -hw + 2, -6, 60, { lean: 6, tone: 0.9 });
    kelpStrand(add, hw - 4, -6, 52, { lean: -6, tone: 1 });
    coralBranch(add, r, -hw * 0.4, -6, 0.9, K('coral'));
    bubbleCol(add, hw * 0.3, -14, -tH);
    const glass = add({ name: 'Tunnel glass', type: 'path', pts: [[-hw, 0], [-hw, -tH * 0.5], ...arc(0, -tH * 0.5, hw, tH * 0.5, 180, 360, 18).slice(1, -1), [hw, -tH * 0.5], [hw, 0]], sharp: [0, 19], ramp: K('ice'), tone: 0.2, shade: 0.2, alpha: 0.35, outline: false });
    void glass;
    for (const t of [0.18, 0.5, 0.82]) {
      const a = (180 + t * 180) * DEG;
      add({ name: 'Glass shine', type: 'path', pts: tube([[Math.cos(a) * hw * 0.92, -tH * 0.5 + Math.sin(a) * tH * 0.46], [Math.cos(a + 0.2) * hw * 0.9, -tH * 0.5 + Math.sin(a + 0.2) * tH * 0.44]], 1.4), ramp: 'cream', tone: 0, flat: true, alpha: 0.5, outline: false });
    }
    for (const sx of [-1, 1]) add({ name: 'Rib', type: 'path', pts: tube([[sx * hw, 0], [sx * hw, -tH * 0.5], ...arc(0, -tH * 0.5, hw, tH * 0.5, sx > 0 ? 0 : 180, sx > 0 ? -90 : -90, 8).slice(1)], 2.4), ...M.metal(K('steel'), 0.9), cast: 0.3 });
    add({ name: 'Rib', type: 'path', pts: tube([[-hw * 0.5, -tH * 0.5 - tH * 0.43], [hw * 0.5, -tH * 0.5 - tH * 0.43]], 1.2), ...M.metal(K('steel'), 1.1) });
    // the walkway and its handrail
    add({ name: 'Walkway', type: 'path', soft: false, pts: rrect(-hw - 4, -5, hw + 4, 0, 1.2), ...M.stone(K('stone'), r, 0.8), texture: 'tiles' });
    add({ name: 'Handrail', type: 'path', soft: false, pts: rrect(-hw + 4, -20, hw - 4, -18, 0.8), ...M.metal(K('gold'), 0.8) });
    for (const x of [-hw + 6, 0, hw - 6]) add({ name: 'Rail post', type: 'path', soft: false, pts: rrect(x - 0.8, -20, x + 0.8, -5, 0.3), ...M.metal(K('steel'), 1) });
    bulbs(add, { pts: [[-hw + 6, -6.5], [hw - 6, -6.5]], n: 8, ramp: K('ice'), night, glow, glowC: GLOW, r0: 1, every: 2, k: 0.3 });
    if (q.style === 'entrance') {
      for (const sx of [-1, 1]) add({ name: 'Entrance wall', type: 'path', soft: false, pts: rrect(sx > 0 ? hw - 2 : -hw - 16, -tH - 18, sx > 0 ? hw + 16 : -hw + 2, 0, 2), ...M.paint(K('navy'), 1), cast: 0.25 });
      const sg = add({ name: 'Wave sign', type: 'path', pts: [[-hw + 4, -tH - 14], [-hw * 0.5, -tH - 22], [0, -tH - 16], [hw * 0.5, -tH - 22], [hw - 4, -tH - 14], [hw - 4, -tH - 4], [-hw + 4, -tH - 4]], sharp: [0, 4, 5, 6], ...M.paint(K('teal'), 0.85), cast: 0.4 });
      void sg;
      icon(add, 'wave', -14, -tH - 10, 10, { ramp: 'cream', tone: 0.2 });
      icon(add, 'shell', 0, -tH - 10, 9, { ramp: K('pink') });
      icon(add, 'drop', 14, -tH - 10, 8, { ramp: K('ice') });
      if (night) glow.push(glowAt(0, -tH - 10, 50, GLOW, 0.4));
    }
    if (night) glow.push(glowAt(0, -tH * 0.4, hw * 1.4, GLOW, 0.3));
    return { name: q.style === 'entrance' ? 'Tunnel entrance' : 'Glass tunnel arch', tags: [q.style], glow, contact: { w: W + 10, a: 0.22 } };
  },
});

// ---------- coral displays ----------
const coral = family({
  theme: TH, id: 'coral', name: 'Coral display', cat: 'Coral', tags: ['coral', 'display', 'reef'], main: K('coral'), accent: K('stone'), night: true,
  spec: { style: ['branch', 'fan', 'brain', 'tubes', 'garden'], col: [0, 1, 2] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    const c = [K('coral'), K('pink'), K('violet')][q.col];
    const moves = [];
    // the plinth and its rock
    add({ name: 'Plinth', type: 'path', soft: false, pts: rrect(-18, -10, 18, 0, 2), ...M.paint(K('navy'), 1), cast: 0.25 });
    add({ name: 'Plinth trim', type: 'path', soft: false, pts: rrect(-19, -11.4, 19, -8.8, 1.2), ...M.metal(K('gold'), 0.85) });
    const rock = add({ name: 'Rock', type: 'path', pts: lumpPts(r, 0, -15, 15, 6, 0.1, 14, -10), ...M.stone(K('stone'), r, 0.9), cast: 0.3 });
    void rock;
    let nm = 'Coral display';
    if (q.style === 'branch') {
      moves.push(...coralBranch(add, r, -4, -18, 1.4, c));
      moves.push(...coralBranch(add, r, 8, -17, 1, K('gold')));
      nm = 'Branching coral';
    } else if (q.style === 'fan') {
      const fan = add({ name: 'Sea fan', type: 'path', pts: [[0, -18], [-14, -30], [-16, -46], [-8, -56], [4, -58], [14, -50], [16, -34], [8, -22]], ramp: c, tone: 0.8, shade: 0.5, rim: 0.5, texture: 'weave', seed: r.int(1, 99), cast: 0.3 });
      moves.push(fan.id);
      for (const a of [-140, -115, -90, -65, -40]) moves.push(add({ name: 'Fan rib', type: 'line', pts: [[0, -18], [Math.cos(a * DEG) * 22, -24 + Math.sin(a * DEG) * 30]], ramp: c, tone: 1.6, w: 0.9, clip: fan.id }).id);
      moves.push(add({ name: 'Fan stem', type: 'path', pts: tube([[0, -14], [0, -20]], 1.6), ramp: c, tone: 1.4, shade: 0.4 }).id);
      nm = 'Sea fan';
    } else if (q.style === 'brain') {
      const b = add({ name: 'Brain coral', type: 'path', pts: lumpPts(r, 0, -26, 15, 12, 0.06, 18, -16), ramp: c, tone: 0.75, shade: 0.55, rim: 0.5, gloss: 0.2, cast: 0.3 });
      for (let i = 0; i < 4; i++) add({ name: 'Groove', type: 'line', pts: smoothLine(Array.from({ length: 6 }, (_, j) => [-13 + j * 5.2, -34 + i * 5 + Math.sin(j * 1.6 + i) * 1.6]), 3), ramp: c, tone: 1.8, w: 0.8, clip: b.id });
      coralBranch(add, r, 13, -18, 0.6, K('gold'));
      nm = 'Brain coral';
    } else if (q.style === 'garden') {
      add({ name: 'Wide rock', type: 'path', pts: lumpPts(r, 0, -16, 26, 7, 0.1, 16, -10), ...M.stone(K('stone'), r, 0.85), cast: 0.3 });
      moves.push(...coralBranch(add, r, -14, -20, 0.9, K('pink')));
      add({ name: 'Brain coral', type: 'path', pts: lumpPts(r, 4, -24, 8, 6, 0.06, 14, -19), ramp: K('gold'), tone: 0.75, shade: 0.5, rim: 0.5, cast: 0.3 });
      for (let i = 0; i < 3; i++) moves.push(add({ name: 'Tube coral', type: 'path', pts: tube([[14 + i * 3.4, -20], [15 + i * 4, -30 - i * 3]], 1.6, 2), ramp: K('teal'), tone: 0.8, shade: 0.45, rim: 0.45, cast: 0.3 }).id);
      kelpStrand(add, -24, -14, 30, { lean: -4, tone: 0.9, w: 1.8 });
      nm = 'Coral garden';
    } else {
      for (let i = 0; i < 5; i++) {
        const x = -10 + i * 5;
        const h = r.range(14, 26);
        const t = add({ name: 'Tube coral', type: 'path', pts: tube([[x, -16], [x + (i - 2) * 1.6, -16 - h]], 2.2, 2.6), ramp: [c, K('gold'), c, K('teal'), c][i], tone: 0.85, shade: 0.45, rim: 0.45, gloss: 0.2, cast: 0.3 });
        moves.push(t.id);
        add({ name: 'Tube tip', type: 'ellipse', e: { cx: x + (i - 2) * 1.6, cy: -16 - h, rx: 2.6, ry: 1.2 }, ramp: [c, K('gold'), c, K('teal'), c][i], tone: 0.3, shade: 0.2, outline: false });
      }
      nm = 'Tube coral';
    }
    add({ name: 'Shell', type: 'path', pts: [[10, -10], [7.5, -13], [10.5, -15.6], [13.5, -13]], ramp: 'cream', tone: 0.4, shade: 0.4, gloss: 0.3, cast: 0.3 });
    if (night) glow.push(glowAt(0, -30, 46, c === K('violet') ? '#c8b8ff' : '#ffb8c8', 0.35));
    return { name: nm, tags: [q.style], glow, moves: q.style === 'fan' || q.style === 'tubes' ? { kind: 'bend', parts: moves, amount: 0.25 } : { kind: 'glow', amount: 0.1, at: 'night' }, contact: { w: 40, a: 0.25 } };
  },
});

// ---------- benches ----------
const bench = family({
  theme: TH, id: 'bench', name: 'Viewing bench', cat: 'Benches', tags: ['bench', 'sit', 'rest'], main: K('navy'), accent: K('ice'),
  spec: { style: ['cushion', 'round', 'wave'], col: [0, 1, 2] },
  draw(k) {
    const { q, r, add } = k;
    const c = [K('teal'), K('pink'), K('deep')][q.col];
    let nm = 'Viewing bench';
    if (q.style === 'cushion') {
      add({ name: 'Bench base', type: 'path', soft: false, pts: rrect(-28, -9, 28, 0, 1.6), ...M.paint(K('navy'), 1), cast: 0.25 });
      for (const x of [-20, 20]) add({ name: 'Foot', type: 'path', soft: false, pts: rrect(x - 3, -1.6, x + 3, 0, 0.6), ...M.metal(K('gold'), 0.9) });
      add({ name: 'Cushion', type: 'path', soft: false, pts: rrect(-29, -15, 29, -8, 3.4), ...M.soft(c, 0.85), rim: 0.55, gloss: 0.25, cast: 0.35 });
      for (const x of [-14, 0, 14]) add({ name: 'Button', type: 'ellipse', e: { cx: x, cy: -11.6, rx: 1, ry: 0.9 }, ramp: c, tone: 2, shade: 0.2, gloss: 0.4, outline: false });
      add({ name: 'Piping', type: 'line', pts: [[-28, -14.6], [28, -14.6]], ramp: K('ice'), tone: 0.6, w: 1 });
      icon(add, 'wave', 0, -4.6, 6, { ramp: K('ice'), tone: 0.6 });
      nm = 'Cushioned bench';
    } else if (q.style === 'round') {
      add({ name: 'Pillar', type: 'path', soft: false, pts: rrect(-7, -70, 7, -12, 2), ...M.paint(K('teal'), 0.9), cast: 0.25 });
      for (let i = 0; i < 3; i++) add({ name: 'Wave band', type: 'path', pts: tube(smoothLine([[-7, -60 + i * 14], [-3, -62 + i * 14], [1, -59 + i * 14], [5, -62 + i * 14], [7, -60 + i * 14]], 3), 0.9), ramp: K('ice'), tone: 0.4, shade: 0.3 });
      add({ name: 'Pillar cap', type: 'path', soft: false, pts: rrect(-9, -74, 9, -69, 1.6), ...M.metal(K('gold'), 0.85) });
      add({ name: 'Ring seat base', type: 'path', soft: false, pts: rrect(-26, -9, 26, 0, 3), ...M.paint(K('navy'), 1), cast: 0.25 });
      add({ name: 'Ring cushion', type: 'path', soft: false, pts: rrect(-27, -15, 27, -8, 3.4), ...M.soft(c, 0.85), rim: 0.55, gloss: 0.25, cast: 0.35 });
      for (let i = 0; i < 4; i++) add({ name: 'Seat seam', type: 'line', pts: [[-27 + 10.8 * (i + 1), -14.6], [-27 + 10.8 * (i + 1), -8.4]], ramp: c, tone: 1.8, w: 0.7 });
      nm = 'Round pillar bench';
    } else {
      const top = [[-30, -11], [-22, -15], [-12, -11], [-2, -15], [8, -11], [18, -15], [28, -11]];
      add({ name: 'Wave bench', type: 'path', pts: [...smoothLine(top, 4), [30, -9], [28, 0], [-28, 0], [-30, -9]], ...M.paint(c, 0.85), gloss: 0.3, cast: 0.25 });
      add({ name: 'Wave crest', type: 'path', pts: tube(smoothLine(top, 4).map(([x, y]) => [x, y + 1.6]), 1.2), ramp: K('ice'), tone: 0.3, shade: 0.3, outline: false });
      for (const x of [-18, 0, 18]) add({ name: 'Leg arch', type: 'path', pts: [...arc(x, 0, 5, 5, 180, 360, 8)], ramp: K('navy'), tone: 1.8, flat: true, outline: false });
      icon(add, 'shell', 24, -5, 5, { ramp: K('pink') });
      nm = 'Wave bench';
    }
    return { name: nm, tags: [q.style], contact: { w: 58, a: 0.28 } };
  },
});

// ---------- kelp and seagrass ----------
const kelp = family({
  theme: TH, id: 'kelp', name: 'Kelp', cat: 'Plants', tags: ['kelp', 'plant', 'water'], main: K('kelp'), accent: K('sand'),
  spec: { style: ['tall', 'tuft', 'pot'], h: [56, 84] },
  draw(k) {
    const { q, r, add } = k;
    const H = Math.round(q.h);
    const ids = [];
    let nm = 'Kelp';
    if (q.style === 'pot') {
      add({ name: 'Glass vase', type: 'path', pts: sym([[0, -26], [-9, -26], [-12, -18], [-11, -6], [-8, 0], [0, 0]]), ...M.glass(K('ice'), 0.5), cast: 0.3 });
      add({ name: 'Pebbles', type: 'path', pts: [[-10.5, -2], [-11, -6], [-6, -8], [0, -7], [6, -8], [11, -6], [10.5, -2], [8, 0], [-8, 0]], ...M.stone(K('stone'), r, 0.8), outline: false });
    }
    const base = q.style === 'pot' ? -8 : 0;
    const n = q.style === 'tuft' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const x = (i - (n - 1) / 2) * (q.style === 'tuft' ? 3 : 4.4);
      const h = (q.style === 'tuft' ? H * 0.42 : H) * r.range(0.7, 1);
      const before = k.data.shapes.length;
      kelpStrand(add, x, base, h, { lean: (i - (n - 1) / 2) * 3 + r.range(-2, 2), tone: 0.85 + (i % 2) * 0.2, w: q.style === 'tuft' ? 1.6 : 2.2, ramp: i === 1 ? K('teal') : K('kelp') });
      for (let j = before; j < k.data.shapes.length; j++) ids.push(k.data.shapes[j].id);
    }
    if (q.style !== 'pot') {
      add({ name: 'Rock', type: 'path', pts: lumpPts(r, -6, -3, 9, 4, 0.1, 12, 0), ...M.stone(K('stone'), r, 0.9), cast: 0.3 });
      icon(add, 'shell', 9, -3, 5, { ramp: K('pink') });
    }
    nm = { tall: 'Tall kelp', tuft: 'Seagrass tuft', pot: 'Kelp in a vase' }[q.style];
    return { name: nm, tags: [q.style], moves: { kind: 'bend', parts: ids, amount: 0.4 }, contact: { w: 26, a: 0.24 } };
  },
});

// ---------- sunken treasures ----------
const treasure = family({
  theme: TH, id: 'treasure', name: 'Sunken treasure', cat: 'Decor', tags: ['decor', 'treasure'], main: K('sand'), accent: K('gold'), night: true,
  spec: { style: ['chest', 'helmet', 'anchor', 'shells', 'jar'] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    let nm = 'Sunken treasure';
    add({ name: 'Sand mound', type: 'path', pts: [[-22, 0], [-16, -4], [-4, -6], [10, -5], [22, 0]], ...M.stone(K('sand'), r, 0.8), texture: 'speckle' });
    if (q.style === 'chest') {
      add({ name: 'Chest', type: 'path', soft: false, pts: rrect(-14, -18, 14, -3, 1.6), ...M.wood(K('sand'), r, 1.2), cast: 0.3 });
      for (const x of [-9, 9]) add({ name: 'Strap', type: 'path', soft: false, pts: rect(x - 1.4, -18, x + 1.4, -3), ...M.metal(K('gold'), 0.9), outline: false });
      add({ name: 'Open lid', type: 'path', pts: [[-14, -18], [-15, -28], [-10, -33], [14, -28], [14, -18]], sharp: [0, 4], ...M.wood(K('sand'), r, 1), cast: 0.35 });
      add({ name: 'Treasure', type: 'path', pts: unionPts([{ x: -6, y: -19, r: 4 }, { x: 1, y: -21, r: 5 }, { x: 8, y: -19, r: 4 }], 20, -17), ...M.metal(K('gold'), 0.6), cast: 0.3 });
      add({ name: 'Gem', type: 'path', pts: [[-2, -24], [1, -27], [4, -24], [1, -20]], sharp: [0, 1, 2, 3], ramp: K('pink'), tone: 0.6, shade: 0.3, gloss: 0.7 });
      add({ name: 'Gem', type: 'path', pts: [[6, -22.5], [8, -25], [10, -22.5], [8, -20]], sharp: [0, 1, 2, 3], ramp: K('ice'), tone: 0.5, shade: 0.3, gloss: 0.7 });
      add({ name: 'Lock', type: 'path', soft: false, pts: rrect(-2, -15, 2, -10.5, 0.8), ...M.metal(K('gold'), 0.7) });
      add({ name: 'Pearl string', type: 'path', pts: tube(smoothLine([[10, -18], [15, -14], [17, -6], [20, -2]], 3), 0.9), ramp: 'cream', tone: 0.3, shade: 0.3, gloss: 0.7 });
      if (night) glow.push(glowAt(1, -22, 40, '#ffe6a6', 0.45));
      nm = 'Treasure chest';
    } else if (q.style === 'helmet') {
      add({ name: 'Collar', type: 'path', soft: false, pts: rrect(-14, -10, 14, -3, 2), ...M.metal(K('gold'), 0.95), cast: 0.3 });
      add({ name: 'Diving helmet', type: 'path', pts: [...arc(0, -18, 13, 15, 180, 360, 16), [13, -10], [-13, -10]], ...M.metal(K('gold'), 0.8), cast: 0.3 });
      add({ name: 'Front window', type: 'ellipse', e: { cx: 0, cy: -20, rx: 6.4, ry: 6.4 }, ...M.metal(K('steel'), 0.8) });
      add({ name: 'Window glass', type: 'ellipse', e: { cx: 0, cy: -20, rx: 4.8, ry: 4.8 }, ...M.glass(K('deep'), 0.7) });
      for (const sx of [-1, 1]) add({ name: 'Side window', type: 'ellipse', e: { cx: sx * 10, cy: -18, rx: 2, ry: 3 }, ...M.glass(K('deep'), 0.8) });
      kelpStrand(add, 16, -2, 22, { lean: -4, tone: 0.9 });
      nm = 'Old diving helmet';
    } else if (q.style === 'anchor') {
      icon(add, 'anchor', 0, -20, 34, { ramp: K('steel') });
      add({ name: 'Chain', type: 'path', pts: tube(smoothLine([[0, -36], [8, -38], [14, -30], [18, -8], [22, -2]], 3), 0.9), ramp: K('steel'), tone: 1.2, shade: 0.4, texture: 'scales', seed: 3 });
      for (const x of [-12, 14]) add({ name: 'Starry shell', type: 'path', pts: starPts(x, -4, 3, 0.55), ramp: K('coral'), tone: 0.8, shade: 0.4, rim: 0.3 });
      nm = 'Old anchor';
    } else if (q.style === 'jar') {
      const jar = add({ name: 'Glass jar', type: 'path', pts: sym([[0, -34], [-6, -34], [-7, -31], [-12, -26], [-13, -8], [-10, -3], [0, -3]]), ...M.glass(K('ice'), 0.45), cast: 0.3 });
      for (const [x, y, c] of [[-6, -8, K('teal')], [2, -7, K('pink')], [7, -9, K('ice')], [-3, -13, K('violet')], [5, -14, K('gold')]]) add({ name: 'Sea glass', type: 'path', pts: lumpPts(r, x, y, 3, 2.4, 0.15, 8), ramp: c, tone: 0.6, shade: 0.3, gloss: 0.6, alpha: 0.9, outline: false, clip: jar.id });
      add({ name: 'Cork', type: 'path', soft: false, pts: rrect(-5.6, -38, 5.6, -33, 1.4), ...M.wood(K('sand'), r, 1) });
      add({ name: 'Ribbon', type: 'path', soft: false, pts: rrect(-7, -32, 7, -30, 0.6), ramp: K('pink'), tone: 0.8, shade: 0.3 });
      add({ name: 'Label', type: 'path', soft: false, pts: rrect(-8, -24, 8, -17, 1), ...M.paint('cream', 0.3) });
      icon(add, 'wave', 0, -20.5, 6, { ramp: K('deep') });
      nm = 'Sea glass jar';
    } else {
      icon(add, 'shell', -9, -8, 12, { ramp: K('pink') });
      icon(add, 'shell', 8, -6, 9, { ramp: K('coral') });
      add({ name: 'Conch', type: 'path', pts: [[-2, -4], [2, -14], [8, -16], [12, -10], [6, -6], [3, -2]], ...M.plastic('cream', 0.5), cast: 0.3 });
      add({ name: 'Conch spiral', type: 'line', pts: [[3, -13], [7, -13], [9, -10]], ramp: K('pink'), tone: 1.2, w: 0.8 });
      add({ name: 'Pearl', type: 'ellipse', e: { cx: 16, cy: -3, rx: 2.4, ry: 2.4 }, ...M.plastic('cream', 0.2) });
      add({ name: 'Starry shell', type: 'path', pts: starPts(-18, -3, 3.4, 0.55), ramp: K('gold'), tone: 0.8, shade: 0.4, rim: 0.3 });
      nm = 'Shell pile';
    }
    return { name: nm, tags: [q.style], glow, contact: { w: 40, a: 0.24 } };
  },
});

// ---------- bubble column, touch pool ----------
const feature = family({
  theme: TH, id: 'feature', name: 'Aquarium feature', cat: 'Features', tags: ['feature', 'water'], main: K('navy'), accent: K('ice'), night: true,
  spec: { style: ['bubbles', 'touchpool', 'jellylamp', 'sconce', 'pillar'], col: [0, 1, 2] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    const c = [K('ice'), K('pink'), K('violet')][q.col];
    let nm = 'Feature';
    let moves;
    if (q.style === 'bubbles') {
      add({ name: 'Base', type: 'path', soft: false, pts: rrect(-10, -8, 10, 0, 2), ...M.metal(K('navy'), 1), cast: 0.25 });
      const t = add({ name: 'Bubble tube', type: 'path', soft: false, pts: rrect(-6, -88, 6, -8, 6), ramp: c, tone: night ? 0.3 : 0.6, shade: 0.4, rim: 0.6, gloss: 0.5, alpha: 0.85 });
      for (let i = 0; i < 8; i++) add({ name: 'Bubble', type: 'ellipse', e: { cx: Math.sin(i * 1.7) * 2.4, cy: -14 - i * 9.4, rx: 1.4 + (i % 3) * 0.6, ry: 1.4 + (i % 3) * 0.6 }, ramp: 'cream', tone: 0.1, shade: 0.2, gloss: 0.6, alpha: 0.85, outline: false, clip: t.id });
      add({ name: 'Cap', type: 'path', soft: false, pts: rrect(-8, -94, 8, -87, 2.4), ...M.metal(K('gold'), 0.85), cast: 0.3 });
      if (night) glow.push(glowAt(0, -50, 50, c === K('pink') ? '#ffc8e8' : GLOW, 0.5));
      moves = { kind: 'glow', amount: 0.15 };
      nm = 'Bubble column';
    } else if (q.style === 'touchpool') {
      add({ name: 'Pool wall', type: 'path', soft: false, pts: rrect(-32, -16, 32, 0, 3), ...M.stone(K('stone'), r, 0.9), texture: 'blocks', cast: 0.25 });
      add({ name: 'Pool rim', type: 'path', soft: false, pts: rrect(-34, -19, 34, -15, 2), ...M.paint(K('teal'), 0.85), cast: 0.35 });
      add({ name: 'Water', type: 'ellipse', e: { cx: 0, cy: -18.4, rx: 30, ry: 2.6 }, ramp: K('ice'), tone: 0.7, shade: 0.3, gloss: 0.5, outline: false });
      for (const [x, s2] of [[-18, 7], [12, 9]]) add({ name: 'Pool rock', type: 'path', pts: lumpPts(r, x, -19, s2, s2 * 0.5, 0.1, 12, -17.6), ...M.stone(K('stone'), r, 0.8), cast: 0.3 });
      icon(add, 'shell', -4, -20, 6, { ramp: K('pink') });
      add({ name: 'Starry shell', type: 'path', pts: starPts(22, -20, 3.6, 0.55), ramp: K('coral'), tone: 0.8, shade: 0.4, rim: 0.3 });
      const sg = signBoard(add, r, { x: 0, y: -8, w: 22, h: 8, board: 'cream', frame: K('navy'), icon: 'heart', iconRamp: K('pink') });
      void sg;
      nm = 'Touch pool';
    } else if (q.style === 'sconce') {
      add({ name: 'Back plate', type: 'path', soft: false, pts: rrect(-6, -44, 6, -24, 3), ...M.metal(K('gold'), 0.9), cast: 0.25 });
      add({ name: 'Arm', type: 'path', pts: tube(smoothLine([[0, -28], [4, -26], [8, -30]], 3), 1), ...M.metal(K('gold'), 0.85) });
      const sh = add({ name: 'Shell shade', type: 'path', pts: [[8, -22], [0, -32], [2, -40], [8, -43], [14, -40], [16, -32]], sharp: [0], ramp: c, tone: night ? 0.15 : 0.55, shade: 0.4, rim: 0.6, gloss: 0.4, cast: 0.3 });
      for (const u of [-0.5, 0, 0.5]) add({ name: 'Shell rib', type: 'line', pts: [[8, -23], [8 + u * 12, -41]], ramp: c, tone: 1.2, w: 0.6, clip: sh.id });
      if (night) glow.push(glowAt(8, -32, 46, c === K('pink') ? '#ffc8e8' : GLOW, 0.5));
      moves = { kind: 'glow', amount: 0.12 };
      nm = 'Shell wall lamp';
      return { name: nm, tags: [q.style], glow, moves, rests: 'wall' };
    } else if (q.style === 'pillar') {
      add({ name: 'Pillar foot', type: 'path', soft: false, pts: rrect(-11, -8, 11, 0, 2), ...M.stone(K('stone'), r, 0.9), cast: 0.25 });
      const pl = add({ name: 'Pillar', type: 'path', soft: false, pts: rrect(-8, -84, 8, -7, 2), ...M.paint(K('teal'), 0.85), cast: 0.25 });
      for (let i = 0; i < 4; i++) add({ name: 'Wave band', type: 'path', pts: tube(smoothLine([[-9, -70 + i * 16], [-4, -73 + i * 16], [0, -70 + i * 16], [4, -73 + i * 16], [9, -70 + i * 16]], 3), 1.1), ramp: K('ice'), tone: 0.4, shade: 0.3, clip: pl.id });
      add({ name: 'Capital', type: 'path', soft: false, pts: rrect(-12, -90, 12, -83, 2), ...M.stone(K('stone'), r, 0.7), cast: 0.35 });
      icon(add, 'shell', 0, -96, 11, { ramp: K('pink') });
      kelpStrand(add, 9, -1, 40, { lean: 4, tone: 1, w: 1.8 });
      nm = 'Wave pillar';
    } else {
      // a floor lamp shaped like a soft bell of light on a stem (a lamp, not a creature)
      add({ name: 'Lamp foot', type: 'path', pts: [[-8, 0], [-7, -3], [7, -3], [8, 0]], ...M.metal(K('gold'), 0.9), cast: 0.2 });
      add({ name: 'Stem', type: 'path', soft: false, pts: rrect(-1, -50, 1, -3, 0.5), ...M.metal(K('gold'), 0.9) });
      add({ name: 'Bell shade', type: 'path', pts: [[-14, -50], [-13, -60], [-7, -67], [7, -67], [13, -60], [14, -50], [8, -52], [0, -50], [-8, -52]], ramp: c, tone: night ? 0.15 : 0.6, shade: 0.4, rim: 0.6, gloss: 0.5, alpha: 0.9, cast: 0.3 });
      for (const x of [-9, -3, 3, 9]) add({ name: 'Bead string', type: 'path', pts: tube([[x, -51], [x * 1.1, -40]], 0.6), ramp: c, tone: night ? 0.2 : 0.5, shade: 0.3, alpha: 0.85, outline: false });
      if (night) glow.push(glowAt(0, -56, 60, c === K('pink') ? '#ffc8e8' : GLOW, 0.5));
      moves = { kind: 'glow', amount: 0.15 };
      nm = 'Bell lamp';
    }
    return { name: nm, tags: [q.style], glow, moves, contact: { w: q.style === 'touchpool' ? 70 : 22, a: 0.26 } };
  },
});

// ---------- plaques, desks, gift shelves ----------
const fittings = family({
  theme: TH, id: 'fitting', name: 'Aquarium fitting', cat: 'Fittings', tags: ['furniture', 'indoor'], main: K('navy'), accent: K('gold'), night: true,
  spec: { style: ['plaque', 'desk', 'shelf', 'mural', 'arrows'] },
  draw(k) {
    const { q, r, add, night } = k;
    const glow = [];
    let nm = 'Fitting';
    let rests = 'floor';
    if (q.style === 'plaque') {
      rests = 'wall';
      add({ name: 'Plaque', type: 'path', soft: false, pts: rrect(-18, -40, 18, -14, 3), ...M.paint(K('teal'), 0.85), cast: 0.3 });
      add({ name: 'Plaque frame', type: 'line', pts: rrect(-16, -38, 16, -16, 2), ramp: K('gold'), tone: 0.8, w: 1.2 });
      icon(add, 'wave', -8, -27, 10, { ramp: K('ice') });
      for (let i = 0; i < 3; i++) add({ name: 'Text line', type: 'line', pts: [[0, -33 + i * 5], [12 - (i % 2) * 3, -33 + i * 5]], ramp: 'cream', tone: 0.3, w: 1.1, alpha: 0.85 });
      add({ name: 'Spot lamp', type: 'path', pts: [[-4, -48], [4, -48], [6, -44], [-6, -44]], sharp: [0, 1], ...M.metal(K('gold'), 0.85) });
      if (night) glow.push(glowAt(0, -32, 34, '#fff2c8', 0.4));
      nm = 'Info plaque';
    } else if (q.style === 'desk') {
      add({ name: 'Desk', type: 'path', soft: false, pts: rrect(-30, -28, 30, 0, 2), ...M.paint(K('navy'), 1), cast: 0.25 });
      add({ name: 'Wave front', type: 'path', pts: [[-30, -12], [-20, -16], [-10, -12], [0, -16], [10, -12], [20, -16], [30, -12], [30, 0], [-30, 0]], ...M.paint(K('teal'), 0.85), outline: false });
      add({ name: 'Desk top', type: 'path', soft: false, pts: rrect(-32, -31, 32, -27, 1.4), ...M.wood(K('sand'), r, 0.7), cast: 0.4 });
      add({ name: 'Ticket machine', type: 'path', soft: false, pts: rrect(-24, -40, -12, -31, 1.4), ...M.metal(K('steel'), 0.9) });
      add({ name: 'Screen', type: 'path', soft: false, pts: rrect(-22, -38.4, -14, -34, 0.8), ramp: night ? K('ice') : K('deep'), tone: night ? 0.2 : 0.8, shade: 0.2, gloss: 0.5, outline: false });
      add({ name: 'Brochures', type: 'path', soft: false, pts: rrect(8, -36, 22, -31, 0.8), ...M.paint(K('pink'), 0.7) });
      icon(add, 'shell', 15, -33.5, 4, { ramp: 'cream', tone: 0.2 });
      add({ name: 'Bell', type: 'path', pts: [[0, -31], [0.5, -33.4], [2.6, -35], [4.7, -33.4], [5.2, -31]], ...M.metal(K('gold'), 0.7) });
      if (night) glow.push(glowAt(-18, -36, 26, GLOW, 0.4));
      nm = 'Ticket desk';
    } else if (q.style === 'mural') {
      rests = 'wall';
      const mp = add({ name: 'Mural', type: 'path', soft: false, pts: rrect(-40, -70, 40, -10, 3), ramp: K('deep'), tone: 0.8, shade: 0.4, rim: 0.4, cast: 0.25 });
      add({ name: 'Painted sea', type: 'path', pts: [[-42, -30], [-26, -36], [-10, -30], [6, -36], [22, -30], [42, -36], [42, -8], [-42, -8]], ramp: K('teal'), tone: 0.9, shade: 0.3, outline: false, clip: mp.id });
      add({ name: 'Painted sun', type: 'ellipse', e: { cx: 24, cy: -56, rx: 7, ry: 7 }, ramp: K('gold'), tone: 0.6, shade: 0.3, outline: false, clip: mp.id });
      for (const [x, h] of [[-28, 26], [-20, 20], [30, 22]]) kelpStrand(add, x, -11, h, { lean: 3, tone: 0.8, w: 1.8 });
      coralBranch(add, r, 4, -11, 0.9, K('pink'));
      for (const [x, y] of [[-10, -54], [-2, -48], [6, -56]]) add({ name: 'Painted bubble', type: 'ellipse', e: { cx: x, cy: y, rx: 2.2, ry: 2.2 }, ramp: K('ice'), tone: 0.3, shade: 0.2, gloss: 0.5, outline: false, clip: mp.id });
      add({ name: 'Mural frame', type: 'line', pts: rrect(-40, -70, 40, -10, 3).concat([[-37, -70]]), ramp: K('gold'), tone: 0.9, w: 1.6 });
      nm = 'Sea mural';
    } else if (q.style === 'arrows') {
      add({ name: 'Post', type: 'path', soft: false, pts: rrect(-2, -54, 2, 0, 0.8), ...M.metal(K('steel'), 1), cast: 0.2 });
      add({ name: 'Foot', type: 'path', soft: false, pts: rrect(-8, -3, 8, 0, 1), ...M.metal(K('navy'), 1) });
      for (let i = 0; i < 3; i++) {
        const dir = i % 2 ? -1 : 1;
        const y = -48 + i * 12;
        const x0 = dir > 0 ? -1 : -21;
        const pts = dir > 0 ? [[x0, y - 4], [x0 + 18, y - 4], [x0 + 22, y], [x0 + 18, y + 4], [x0, y + 4]] : [[x0 + 4, y - 4], [x0 + 22, y - 4], [x0 + 22, y + 4], [x0 + 4, y + 4], [x0, y]];
        add({ name: 'Wave arrow', type: 'path', soft: false, pts, ...M.paint([K('teal'), K('pink'), K('deep')][i], 0.85), cast: 0.4 });
        icon(add, ['wave', 'shell', 'drop'][i], x0 + 11, y, 6, { ramp: 'cream', tone: 0.25 });
      }
      nm = 'Way-to signpost';
    } else {
      add({ name: 'Shelf case', type: 'path', soft: false, pts: rrect(-24, -60, 24, 0, 2), ...M.wood(K('sand'), r, 1.1), cast: 0.25 });
      add({ name: 'Back', type: 'path', soft: false, pts: rrect(-21, -57, 21, -3, 1), ramp: K('deep'), tone: 1.4, shade: 0.3, outline: false });
      for (const y of [-40, -21]) add({ name: 'Shelf', type: 'path', soft: false, pts: rrect(-22, y, 22, y + 2.4, 0.6), ...M.wood(K('sand'), r, 0.8), cast: 0.35 });
      // snow globes, shell boxes, mugs
      for (const x of [-14, 0, 14]) {
        add({ name: 'Globe base', type: 'path', soft: false, pts: rrect(x - 4, -44, x + 4, -40, 1), ...M.wood(K('sand'), r, 1.3) });
        add({ name: 'Water globe', type: 'ellipse', e: { cx: x, cy: -48.5, rx: 5, ry: 5 }, ...M.glass(K('ice'), 0.45) });
        add({ name: 'Little coral', type: 'path', pts: tube([[x, -45], [x - 1, -50]], 1), ramp: K('coral'), tone: 0.8, shade: 0.3, outline: false });
      }
      for (const x of [-13, 3]) add({ name: 'Mug', type: 'path', soft: false, pts: rrect(x - 4, -29, x + 4, -21, 1.4), ...M.plastic([K('pink'), K('teal')][x < 0 ? 0 : 1], 0.8) });
      add({ name: 'Shell box', type: 'path', soft: false, pts: rrect(10, -27, 20, -21, 1), ...M.paint(K('violet'), 0.8) });
      icon(add, 'shell', 15, -24, 4, { ramp: 'cream', tone: 0.2 });
      icon(add, 'star', 0, -10, 8, { ramp: K('gold') });
      nm = 'Gift shelf';
    }
    return { name: nm, tags: [q.style], glow, rests, contact: rests === 'wall' ? undefined : { w: 56, a: 0.26 } };
  },
});

const STALL_KINDS = {
  tickets: {
    name: 'Ticket booth', icon: 'ticket', iconRamp: K('pink'), topper: 'wave', tags: ['tickets'],
    goods(add, r, x0, x1, y) {
      add({ name: 'Ticket roll', type: 'ellipse', e: { cx: x1 - 6, cy: y - 3.2, rx: 3.4, ry: 3.2 }, ramp: K('gold'), tone: 0.7, shade: 0.45, rim: 0.5, gloss: 0.3, cast: 0.3 });
      add({ name: 'Ticket strip', type: 'path', pts: [[x1 - 9, y - 1.6], [x1 - 17, y - 1.2], [x1 - 18, y], [x1 - 9, y]], ramp: K('gold'), tone: 0.5, shade: 0.3 });
    },
  },
  gifts: {
    name: 'Gift kiosk', icon: 'shell', iconRamp: K('pink'), topper: 'shell', tags: ['shop', 'gifts'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const x = lerp(x0 + 6, x1 - 6, i / 2);
        add({ name: 'Water globe', type: 'ellipse', e: { cx: x, cy: y - 5, rx: 4, ry: 4 }, ...M.glass(K('ice'), 0.45) });
        add({ name: 'Globe base', type: 'path', soft: false, pts: rrect(x - 3.4, y - 2, x + 3.4, y, 0.8), ...M.wood(K('sand'), r, 1.2) });
      }
    },
  },
  snacks: {
    name: 'Snack counter', icon: 'drop', iconRamp: K('ice'), topper: 'wave', tags: ['food'],
    goods(add, r, x0, x1, y) {
      for (let i = 0; i < 3; i++) {
        const cx = lerp(x0 + 6, x1 - 6, i / 2);
        add({ name: 'Cup', type: 'path', soft: false, pts: [[cx - 2.6, y - 8], [cx + 2.6, y - 8], [cx + 2, y], [cx - 2, y]], ...M.paint([K('pink'), K('teal'), K('ice')][i], 0.8) });
        add({ name: 'Straw', type: 'line', pts: [[cx + 0.6, y - 8], [cx + 1.6, y - 13]], ramp: K('gold'), tone: 0.8, w: 0.9 });
      }
    },
  },
};

export const FAMILIES = [
  tank,
  tunnel,
  coral,
  bench,
  kelp,
  treasure,
  feature,
  fittings,
  stallFamily(S, { kinds: STALL_KINDS, roofs: ['awning', 'dome', 'topper'], bodies: ['counter', 'round', 'booth'] }),
  binFamily(S, { styles: ['dome', 'trio'], outdoor: false }),
  fenceFamily(S, { styles: ['queue', 'railing'], outdoor: false }),
];

// ---------- backgrounds ----------
const tankSky = roomSky(['#7ad8f4', '#3aa6e0', '#2a6ec0'], { dawn: ['#86cdf0', '#3e9ed8', '#2c68b8'], golden: ['#8ad6e8', '#48a6d4', '#2e6cb4'], dusk: ['#5a8ad8', '#3a68b8', '#2c4c96'], night: ['#2e4e9a', '#26408a', '#1e3474'] });
const bigTank = bgFamily(TH, 'big_tank', 'The big tank', (sd, seed) => {
  const lamps = [];
  const rays = handLayer({
    id: 'rays', name: 'Light from above', depth: 0.05, scroll: 0.1, y: 120, w: 640, haze: 0, ink: 0,
    draw(add) {
      for (const [x, w] of [[80, 40], [230, 26], [380, 48], [540, 30]]) add({ name: 'Light shaft', type: 'path', soft: false, pts: [[x - w / 2, -130], [x + w / 2, -130], [x + w * 1.4, 160], [x + w * 0.2, 160]], ramp: 'cream', tone: 0, flat: true, alpha: 0.22, outline: false, blur: 3 });
    },
  });
  return bgSet({
    theme: TH, id: 'big_tank', name: 'The big tank', tags: ['aquarium', 'tank', 'underwater', 'indoor'], seed,
    sky: tankSky,
    light: INDOOR_LIGHT,
    layers: [
      rays,
      hillsLayer(sd + 2, { id: 'far_rocks', name: 'Far rocks', depth: 0.15, scroll: 0.18, y: 250, ramp: K('deep'), tone: 0.6, amp: 26, haze: 0.5, waves: [1, 2, 4] }),
      rowLayer(sd + 3, {
        id: 'reef', name: 'Reef and kelp', depth: 0.4, scroll: 0.4, y: 286, w: 640, haze: 0.2, ink: 0.2, n: 7, gap: 80, ground: K('sand'), groundTone: 0.8, amp: 5,
        draw(add, r, x, i) {
          if (i % 2) for (let j = 0; j < 3; j++) kelpStrand(add, x + j * 7, 2, r.range(60, 100), { lean: r.range(-10, 10), tone: 1 + j * 0.1, w: 2.6 });
          else {
            const s = r.range(1.6, 2.2);
            coralBranch(add, r, x, 2, s, [K('coral'), K('pink'), K('violet')][i % 3]);
            lamps.push({ layer: 'reef', x: r1(x), y: -16, r: 28, c: '#ffb8d8', k: 0.5 });
          }
        },
      }),
      rowLayer(sd + 4, {
        id: 'floor', name: 'Tank floor', depth: 0.72, scroll: 0.72, y: 330, w: 640, haze: 0, ink: 0.45, n: 6, gap: 90, ground: K('sand'), groundTone: 0.7, amp: 3,
        draw(add, r, x, i) {
          if (i % 3 === 0) add({ name: 'Boulder', type: 'path', pts: lumpPts(r, x, -8, 22, 12, 0.08, 14, 2), ramp: K('stone'), tone: 0.9, shade: 0.45, rim: 0.4, texture: 'speckle', seed: r.int(1, 99) });
          else if (i % 3 === 1) {
            add({ name: 'Brain coral', type: 'path', pts: lumpPts(r, x, -8, 14, 9, 0.06, 16, 2), ramp: K('gold'), tone: 0.8, shade: 0.45, rim: 0.4 });
            lamps.push({ layer: 'floor', x: r1(x), y: -8, r: 22, c: '#ffe6a6', k: 0.4 });
          } else for (let j = 0; j < 4; j++) add({ name: 'Seagrass', type: 'path', pts: leafPts(x + j * 3, 2, r.range(14, 22), 1.8, -90 + (j - 1.5) * 14, 0.3), ramp: K('kelp'), tone: 1, shade: 0.4, rim: 0.3 });
        },
      }),
    ],
    fog: [{ between: ['far_rocks', 'reef'], y: 262, h: 40, colour: '#a8ecff', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, {
      ramp: K('navy'), n: 2, gap: 450, w: 1100,
      draw(add, r, x) {
        add({ name: 'Window frame', type: 'path', soft: false, pts: rrect(x - 14, -380, x + 14, 10, 4), ramp: K('navy'), tone: 2, shade: 0.3 });
        add({ name: 'Frame bolt', type: 'ellipse', e: { cx: x, cy: -60, rx: 4, ry: 4 }, ramp: K('gold'), tone: 1.6, shade: 0.3 });
      },
    })],
    lamps,
  });
});
const glassTunnel = bgFamily(TH, 'glass_tunnel', 'Glass tunnel', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'glass_tunnel', name: 'Glass tunnel', tags: ['aquarium', 'tunnel', 'underwater', 'indoor'], seed,
    sky: tankSky,
    light: INDOOR_LIGHT,
    layers: [
      hillsLayer(sd + 2, { id: 'far_rocks', name: 'Far rocks', depth: 0.12, scroll: 0.16, y: 240, ramp: K('deep'), tone: 0.55, amp: 30, haze: 0.55, waves: [1, 2, 3] }),
      rowLayer(sd + 3, {
        id: 'kelp', name: 'Kelp forest', depth: 0.35, scroll: 0.35, y: 290, w: 640, haze: 0.22, ink: 0.15, n: 6, gap: 90, ground: K('sand'), groundTone: 0.85, amp: 6,
        draw(add, r, x) {
          for (let j = 0; j < 4; j++) kelpStrand(add, x + j * 6, 2, r.range(90, 140), { lean: r.range(-14, 14), tone: 0.9 + j * 0.08, w: 2.8, ramp: j % 2 ? K('teal') : K('kelp') });
        },
      }),
      handLayer({
        id: 'tunnel', name: 'Tunnel glass', depth: 0.6, scroll: 0.6, y: 330, w: 640, haze: 0, ink: 0.3,
        draw(add) {
          for (let x = 0; x < 640; x += 160) {
            add({ name: 'Tunnel rib', type: 'path', pts: band(x + 80, 0, 228, 238, 180, 360, 24, 1.15), ramp: K('steel'), tone: 1, shade: 0.4, rim: 0.4 });
            lamps.push({ layer: 'tunnel', x: x + 80, y: -270, r: 26, c: GLOW, k: 0.5 });
          }
          add({ name: 'Walkway', type: 'path', soft: false, pts: rect(0, -6, 640, 40), ramp: K('stone'), tone: 0.8, flat: true, outline: false, texture: 'tiles', seed: 2 });
          add({ name: 'Handrail', type: 'path', soft: false, pts: rrect(-2, -26, 642, -23.6, 1), ramp: K('gold'), tone: 0.8, shade: 0.3, rim: 0.4, gloss: 0.4 });
          for (let x = 40; x < 640; x += 80) {
            add({ name: 'Rail post', type: 'path', soft: false, pts: rect(x - 1, -24, x + 1, -6), ramp: K('steel'), tone: 1, shade: 0.3 });
            add({ name: 'Floor light', type: 'ellipse', e: { cx: x, cy: -7, rx: 3, ry: 1.4 }, ramp: K('ice'), tone: 0.2, shade: 0.2, gloss: 0.5, outline: false });
            lamps.push({ layer: 'tunnel', x, y: -7, r: 18, c: GLOW, k: 0.6 });
          }
        },
      }),
    ],
    fog: [{ between: ['far_rocks', 'kelp'], y: 250, h: 50, colour: '#9ae6f8', alpha: 0.3 }],
    foreground: [frameLayer(sd + 6, {
      ramp: K('steel'), n: 2, gap: 420, w: 1000,
      draw(add, r, x) {
        add({ name: 'Near rib', type: 'path', pts: band(x, 40, 300, 318, 200, 290, 16, 1.1), ramp: K('steel'), tone: 2, shade: 0.3 });
      },
    })],
    lamps,
  });
});
const seaside = bgFamily(TH, 'seaside_aquarium', 'Aquarium by the sea', (sd, seed) => {
  const lamps = [];
  return bgSet({
    theme: TH, id: 'seaside_aquarium', name: 'Aquarium by the sea', tags: ['aquarium', 'outside', 'sea'], seed,
    sky: SKIES.tropic,
    light: OUTDOOR_LIGHT,
    layers: [
      cloudsLayer(sd + 1, { y: 130, n: 4, ramp: 'cream', under: K('ice') }),
      seaLayer(sd + 2, { id: 'sea', depth: 0.12, scroll: 0.16, y: 236, ramp: K('deep'), haze: 0.3 }),
      handLayer({
        id: 'building', name: 'The aquarium', depth: 0.38, scroll: 0.38, y: 290, w: 640, haze: 0.15, ink: 0.25,
        draw(add) {
          const cx = 320;
          add({ name: 'Ground', type: 'path', soft: false, pts: rect(0, -2, 640, 80), ramp: K('sand'), tone: 0.8, flat: true, outline: false });
          add({ name: 'Hall', type: 'path', soft: false, pts: rrect(cx - 130, -56, cx + 130, 2, 3), ramp: 'cream', tone: 0.6, shade: 0.35, rim: 0.3 });
          add({ name: 'Wave roof', type: 'path', pts: smoothLine([[cx - 140, -54], [cx - 100, -76], [cx - 60, -60], [cx - 20, -82], [cx + 20, -64], [cx + 60, -86], [cx + 100, -66], [cx + 140, -54]], 4).concat([[cx + 140, -50], [cx - 140, -50]]), ramp: K('deep'), tone: 0.8, shade: 0.4, rim: 0.4 });
          add({ name: 'Glass dome', type: 'path', pts: [...arc(cx, -82, 34, 30, 180, 360, 16)], ramp: K('ice'), tone: 0.4, shade: 0.3, gloss: 0.5, alpha: 0.9 });
          for (let i = 0; i < 9; i++) {
            const x = cx - 112 + i * 28;
            add({ name: 'Window', type: 'path', soft: false, pts: rrect(x - 8, -42, x + 8, -14, 6), ramp: K('ice'), tone: 0.8, shade: 0.3, gloss: 0.4 });
            lamps.push({ layer: 'building', x, y: -28, r: 16, c: GLOW, k: 0.55 });
          }
          add({ name: 'Doors', type: 'path', soft: false, pts: rrect(cx - 14, -30, cx + 14, 2, 3), ramp: K('teal'), tone: 0.9, shade: 0.3 });
          lamps.push({ layer: 'building', x: cx, y: -82, r: 40, c: GLOW, k: 0.5 });
          for (const x of [70, 570]) palmSil(add, x, 1.5, { ramp: K('kelp'), trunk: K('sand'), tone: 1, lean: x < 300 ? 6 : -6 });
        },
      }),
      rowLayer(sd + 4, {
        id: 'promenade', name: 'Promenade', depth: 0.75, scroll: 0.75, y: 334, w: 640, haze: 0, ink: 0.5, n: 5, gap: 110, ground: K('stone'), groundTone: 0.8,
        draw(add, r, x, i) {
          if (i % 2) {
            add({ name: 'Lamp post', type: 'path', soft: false, pts: rect(x - 1.4, -52, x + 1.4, 2), ramp: K('navy'), tone: 1.1, shade: 0.3 });
            add({ name: 'Lamp', type: 'ellipse', e: { cx: x, cy: -55, rx: 4.6, ry: 4.6 }, ramp: K('ice'), tone: 0.5, shade: 0.3, gloss: 0.5 });
            lamps.push({ layer: 'promenade', x: r1(x), y: -55, r: 28, c: '#fff0c8', k: 0.6 });
          } else {
            add({ name: 'Railing', type: 'path', soft: false, pts: rrect(x - 40, -20, x + 40, -17.6, 1), ramp: K('ice'), tone: 0.7, shade: 0.3 });
            for (let j = 0; j < 5; j++) add({ name: 'Baluster', type: 'path', soft: false, pts: rect(x - 36 + j * 18 - 0.8, -18, x - 36 + j * 18 + 0.8, 0), ramp: K('ice'), tone: 0.9, flat: true, outline: false });
          }
        },
      }),
    ],
    fog: [{ between: ['sea', 'building'], y: 238, h: 16, colour: '#eefcff', alpha: 0.35 }],
    foreground: [frameLayer(sd + 6, { ramp: K('kelp'), n: 2, gap: 420 })],
    lamps,
    seasons: seasonSwaps({ autumn: { [K('kelp')]: K('coral') }, winter: { [K('kelp')]: K('snow'), [K('sand')]: K('snow') } }),
  });
});
const r1 = (v) => Math.round(v * 10) / 10;
FAMILIES.push(bigTank, glassTunnel, seaside);

// ---------- effects ----------
export const EFFECTS = [
  fxOf(TH, 'bubbles_up', 'Bubbles rising', { cat: 'ambient', element: 'water', size: 'big', loop: true, dur: 5, tags: ['bubbles'], layers: [
    L.drift({ shape: 'bubble', colors: ['#bff2ff', '#e8fbff'], n: 14, w: 320, h: 220, y: -110, cycles: -1, sway: 6, swayK: 3, s0: 2.6, s1: 2.6, seed: 5, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'caustics', 'Rippling light', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 6, tags: ['light', 'water'], layers: [
    L.rays({ y: -130, w: 320, h: 240, n: 5, s0: 14, s1: 14, a0: 0.3, a1: 0.3, angle: 80, color: '#c8f4ff', core: '#ffffff', cycles: 2 }),
    L.wisps({ y: -150, w: 320, h: 30, n: 4, s0: 20, s1: 20, a0: 0.25, a1: 0.25, color: '#e8fbff', core: '#ffffff', xcycles: 1 }),
  ] }),
  fxOf(TH, 'glow_motes', 'Glowing motes', { cat: 'ambient', element: 'light', size: 'big', loop: true, dur: 6, tags: ['glow', 'night'], layers: [
    L.drift({ shape: 'twinkle', colors: ['#9ae8ff', '#f0a2d4', '#c8b8ff'], n: 16, w: 320, h: 200, y: -100, cycles: -1, sway: 8, swayK: 2, twinkle: 0.8, twK: 3, wander: 8, s0: 2.8, s1: 2.8, seed: 9, core: '#ffffff' }),
  ] }),
  fxOf(TH, 'shell_find', 'Found a shell', { cat: 'pickup', element: 'water', size: 'hit', dur: 1.2, tags: ['shell', 'pickup'], layers: [
    L.glow({ y: -24, s1: 22, color: '#f0a2d4', core: '#ffffff', t1: 0.45 }),
    L.glyph({ shape: 'orb', y: -30, s0: 2, s1: 7, color: '#fff4fa', core: '#ffffff', t1: 1.2, a1: 0.8, bob: 2, bobK: 2 }),
    L.ring({ y: -30, s1: 24, color: '#9ae8ff', core: '#ffffff', t1: 0.6, thick: 2.5 }),
    L.sparkles({ y: -30, n: 6, spread1: 22, color: '#e8fbff', core: '#ffffff', t1: 1.1 }),
  ] }),
  fxOf(TH, 'wow', 'Ooh, wow!', { cat: 'feedback', element: 'water', size: 'hit', dur: 1.3, tags: ['word'], layers: [
    L.text({ text: 'WOW!', y: -44, s0: 6, s1: 15, color: '#2a7ed0', core: '#e8fbff', t1: 1.3, wave: 1, waveK: 2 }),
    L.emit({ shape: 'bubble', color: '#bff2ff', core: '#ffffff', n: 5, w: 30, h: 4, y: -34, cycles: 1, rise: 24, s0: 2, s1: 3, t1: 1.3 }),
  ] }),
  fxOf(TH, 'tank_splash', 'Splash at the tank top', { cat: 'impact', element: 'water', size: 'hit', dur: 0.9, tags: ['splash'], layers: [
    L.icons({ y: -6, shape: 'drop', colors: ['#9ae6f8', '#e8fbff'], n: 8, spread1: 26, cone: 130, aim: -90, rise: 22, fall: 60, s0: 2.6, s1: 2.2, t1: 0.9, seed: 4, core: '#ffffff', aimed: 90 }),
    L.ripples({ y: 0, s1: 26, n: 2, color: '#bff2ff', core: '#ffffff', t1: 0.9 }),
  ] }),
];

export const PICKS = [
  ['tank', 1, { style: 'column', fill: 'kelp' }],
  ['tank', 2, { style: 'wall', fill: 'coral' }],
  ['tank', 3, { style: 'porthole', fill: 'rocks' }],
  ['tank', 4, { style: 'desk', fill: 'kelp' }],
  ['tank', 5, { style: 'glow', fill: 'kelp' }],
  ['tank', 6, { style: 'cube', fill: 'coral' }],
  ['tank', 7, { style: 'arch', fill: 'kelp' }],
  ['tunnel', 1, { style: 'arch' }],
  ['tunnel', 2, { style: 'entrance' }],
  ['coral', 1, { style: 'branch', col: 0 }],
  ['coral', 2, { style: 'fan', col: 2 }],
  ['coral', 3, { style: 'brain', col: 1 }],
  ['coral', 4, { style: 'tubes', col: 0 }],
  ['coral', 5, { style: 'garden', col: 1 }],
  ['bench', 1, { style: 'cushion', col: 0 }],
  ['bench', 2, { style: 'round', col: 1 }],
  ['bench', 3, { style: 'wave', col: 2 }],
  ['kelp', 1, { style: 'tall' }],
  ['kelp', 2, { style: 'tuft' }],
  ['kelp', 3, { style: 'pot' }],
  ['treasure', 1, { style: 'chest' }],
  ['treasure', 2, { style: 'helmet' }],
  ['treasure', 3, { style: 'anchor' }],
  ['treasure', 4, { style: 'shells' }],
  ['treasure', 5, { style: 'jar' }],
  ['feature', 1, { style: 'bubbles', col: 0 }],
  ['feature', 2, { style: 'touchpool', col: 0 }],
  ['feature', 3, { style: 'jellylamp', col: 1 }],
  ['feature', 4, { style: 'sconce', col: 1 }],
  ['feature', 5, { style: 'pillar', col: 0 }],
  ['fitting', 1, { style: 'plaque' }],
  ['fitting', 2, { style: 'desk' }],
  ['fitting', 3, { style: 'shelf' }],
  ['fitting', 4, { style: 'mural' }],
  ['fitting', 5, { style: 'arrows' }],
  ['stall', 1, { kind: 'gifts', body: 'counter', roof: 'dome', cloth: 0 }],
  ['stall', 2, { kind: 'snacks', body: 'round', roof: 'awning', cloth: 2 }],
  ['stall', 3, { kind: 'tickets', body: 'booth', roof: 'topper', cloth: 1 }],
  ['bin', 1, { style: 'dome' }],
  ['fence', 1, { style: 'queue' }],
  ['fence', 2, { style: 'railing' }],
];
export const BACKGROUND_PICKS = [['big_tank', 1], ['glass_tunnel', 1], ['seaside_aquarium', 1]];
