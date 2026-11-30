// The Towns and homes pack's outdoor families (docs/library.md): houses and their parts (walls, roofs of thatch,
// tile and slate, chimneys, windows with shutters and flower boxes, doors with lamps and steps), and the street's
// things (wells, fountains, pumps, lamp posts, benches, fences, gates, signs, post boxes, notice boards, planters,
// barrels, crates, carts, bicycles, gnomes, wood piles, rose arches...). Each a family with styles (a theme picks
// the ones that fit and its own ramps through `pal`), in the studio's piece format for the game's painter, seeded,
// never Math.random. Lit windows glow warm at night (and say so in the piece's `glow`); snow lies on roofs, sills
// and caps in winter; flower boxes turn to autumn colours and evergreen sprigs.
import { start, finish, rrect, archRect, arcPts, ribbonOf, spine, sag, scallops, heartPts, starPts, plank, block, post, nail, knob, seam, shadeIn, glint, glassIn, glowAt, LIT, pottedPlant, snowCap, snowMound, footTuft, litter, bloom, leaf, lumpPts, unionPts, leafPts, signIcon, lerp, clamp, sd, DEG } from './kit.js';

const { cos, sin, abs, min, max, PI, round } = Math;
const snowR = (pal) => pal.snow ?? 'sky';

// ---------- house parts ----------
// A window in a wall: its frame (box or arch), glass (lit at night), a cross of glazing bars, the sill, shutters
// (with a heart cut out), a flower box under it (autumn colours, evergreens and snow in winter). (x, y): the
// middle of its sill. Returns the glow it gives at night.
export function houseWindow(add, r, { x, y, w, h, pal, night = false, arch = false, shutters = true, box = true, season = 'all', bars = 'cross', round: rnd = false, curtain = true }) {
  const fr = pal.trim ?? 'cream';
  const outer = rnd ? null : arch ? archRect(x - w / 2 - 2.2, y - h - 2.2, x + w / 2 + 2.2, y, w / 2 + 2.2, 0.8) : rrect(x - w / 2 - 2.2, y - h - 2.2, x + w / 2 + 2.2, y, 1.6);
  if (shutters && !rnd) {
    const sw = w * 0.42;
    for (const s of [-1, 1]) {
      const sx0 = s < 0 ? x - w / 2 - 2.6 - sw : x + w / 2 + 2.6;
      const sh = add({ name: 'Shutter', type: 'path', pts: rrect(sx0, y - h - 1, sx0 + sw, y - 0.5, 1), soft: false, ramp: pal.shutter ?? fr, tone: 1, shade: 0.55, rim: 0.45, texture: 'grain', seed: sd(r), cast: 0.4 });
      add({ name: 'Heart cut-out', type: 'path', pts: heartPts(sx0 + sw / 2, y - h * 0.76, sw * 0.5, sw * 0.45), ramp: pal.shutter ?? fr, tone: 3.4, shade: 0, outline: false, clip: sh.id });
    }
  }
  if (rnd) {
    add({ name: 'Round frame', type: 'ellipse', e: { cx: x, cy: y - h / 2, rx: w / 2 + 2.2, ry: h / 2 + 2.2 }, ramp: fr, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.4 });
  } else add({ name: 'Window frame', type: 'path', pts: outer, soft: false, ramp: fr, tone: 0.9, shade: 0.5, rim: 0.45, cast: 0.4 });
  const gp = rnd ? arcPts(x, y - h / 2, w / 2, h / 2, 0, 360, 20).slice(0, -1) : arch ? archRect(x - w / 2, y - h, x + w / 2, y - 0.4, w / 2, 0.5) : rrect(x - w / 2, y - h, x + w / 2, y - 0.4, 0.8);
  const g = glassIn(add, gp, { night, glass: pal.glass ?? 'sky', curtain: curtain && !rnd ? pal.curtain ?? 'rose' : null });
  // (glazing bars: a cross, or a single bar, as one shape)
  const bw = 0.85;
  if (bars === 'cross' || rnd) {
    const cy = y - h * (arch ? 0.42 : 0.5);
    add({ name: 'Glazing bars', type: 'path', pts: [[x - bw, y - h - 4], [x + bw, y - h - 4], [x + bw, cy - bw], [x + w / 2 + 1, cy - bw], [x + w / 2 + 1, cy + bw], [x + bw, cy + bw], [x + bw, y + 1], [x - bw, y + 1], [x - bw, cy + bw], [x - w / 2 - 1, cy + bw], [x - w / 2 - 1, cy - bw], [x - bw, cy - bw]], soft: false, ramp: fr, tone: 0.75, shade: 0.3, rim: 0.3, clip: g.id, cast: 0.3 });
  } else if (bars === 'single') {
    add({ name: 'Glazing bar', type: 'path', pts: rrect(x - bw, y - h - 4, x + bw, y + 1, 0.3), soft: false, ramp: fr, tone: 0.75, shade: 0.3, clip: g.id, cast: 0.3 });
  }
  if (!rnd) add({ name: 'Sill', type: 'path', pts: rrect(x - w / 2 - 3.6, y - 0.6, x + w / 2 + 3.6, y + 2.4, 0.9), soft: false, ramp: fr, tone: 0.65, shade: 0.45, rim: 0.5, cast: 0.45 });
  if (box && !rnd) {
    const bx0 = x - w / 2 - 1.5;
    const bx1 = x + w / 2 + 1.5;
    const by = y + 2.4;
    if (season === 'winter') {
      plank(add, r, bx0, by, bx1, by + 6, pal.box ?? pal.wood ?? 'walnut', { tone: 1, cast: 0.4, name: 'Flower box' });
      for (const s of [-1, 1]) leaf(add, x + s * w * 0.2, by, 6, 2.2, s < 0 ? -140 : -40, pal.ever ?? pal.leaf, { tone: 1.6, rib: false, cast: 0.3 });
      snowCap(add, r, [[bx0 - 0.5, by + 0.5], [x, by - 1.6], [bx1 + 0.5, by + 0.5]], snowR(pal), { th: 2, drips: 1 });
    } else {
      const bR = season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom ?? 'rose';
      const bR2 = season === 'autumn' ? pal.autumn2 ?? 'butter' : pal.bloom2 ?? 'butter';
      const cs = [];
      for (let k = 0; k < 5; k++) cs.push({ x: lerp(bx0 + 2, bx1 - 2, k / 4), y: by - 2 - sin((k / 4) * PI) * 1.6, r: 3.2 });
      add({ name: 'Box greens', type: 'path', pts: unionPts(cs, 28, by + 1), ramp: pal.leaf ?? 'leaf', tone: 1.1, shade: 0.6, rim: 0.4, texture: 'leaves', seed: sd(r), cast: 0.3 });
      add({ name: 'Flower box', type: 'path', pts: rrect(bx0, by, bx1, by + 6, 1), soft: false, ramp: pal.box ?? pal.wood ?? 'walnut', tone: 1, shade: 0.55, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.45 });
      const nb = 2;
      for (let k = 0; k < nb; k++) bloom(add, r, lerp(bx0 + 3.5, bx1 - 3.5, nb === 1 ? 0.5 : k / (nb - 1)), by - 3.2 - (k % 2) * 1.6, 2.7, 'wild', k % 2 ? bR2 : bR, { tone: 0.45, plain: true, cast: 0.35, centre: k % 2 ? 'butter' : 'cream' });
    }
  }
  if (season === 'winter') {
    snowCap(add, r, [[x - w / 2 - 3.6, y - 0.4], [x, y - 1.2], [x + w / 2 + 3.6, y - 0.4]], snowR(pal), { th: 1.6, drips: 0, name: 'Snow on the sill' });
    if (!rnd) snowCap(add, r, arch ? arcPts(x, y - h - 2.2 + (w / 2 + 2.2), w / 2 + 2.4, w / 2 + 2.6, 200, 340, 6) : [[x - w / 2 - 2.4, y - h - 2.2], [x, y - h - 2.8], [x + w / 2 + 2.4, y - h - 2.2]], snowR(pal), { th: 1.6, drips: 0, name: 'Snow on the frame' });
  }
  return night ? glowAt(x, y - h / 2, max(w, h) * 1.7, LIT, 0.42, 0.05) : null;
}

// A front door: its surround (stone or painted), the door (planks, an arch top or a square one), strap hinges,
// a knob, a little window (lit at night), the step; a wreath in winter, a pumpkin by the step in autumn.
export function houseDoor(add, r, { x, w, h, pal, night = false, arch = true, season = 'all', step = true, surround = 'trim', win = 'round' }) {
  const fr = surround === 'stone' ? pal.stone ?? 'stone' : pal.trim ?? 'cream';
  const ah = arch ? w / 2 : 0;
  add({ name: 'Door surround', type: 'path', pts: arch ? archRect(x - w / 2 - 3, -h - 3, x + w / 2 + 3, 0, ah + 3, 0.6) : rrect(x - w / 2 - 3, -h - 3, x + w / 2 + 3, 0, 1.2), soft: false, ramp: fr, tone: surround === 'stone' ? 1 : 0.85, shade: 0.55, rim: 0.45, texture: surround === 'stone' ? 'blocks' : undefined, seed: sd(r), cast: 0.4 });
  const door = add({ name: 'Door', type: 'path', pts: arch ? archRect(x - w / 2, -h, x + w / 2, 0, ah, 0.5) : rrect(x - w / 2, -h, x + w / 2, 0, 0.8), soft: false, ramp: pal.door ?? 'walnut', tone: 1, shade: 0.6, rim: 0.35, texture: 'grain', seed: sd(r) });
  seam(add, [[x, -h - 2], [x, 0]], pal.door ?? 'walnut', { tone: 2.7, w: 0.6, clip: door.id, name: 'Plank join' });
  for (const yy of [-h * 0.22, -h * 0.66]) {
    add({ name: 'Strap hinge', type: 'path', pts: [[x - w / 2 - 0.5, yy - 1], [x - w * 0.02, yy - 0.7], [x + w * 0.1, yy], [x - w * 0.02, yy + 0.7], [x - w / 2 - 0.5, yy + 1]], sharp: [0, 4], ramp: pal.metal ?? 'iron', tone: 1.3, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3, clip: door.id });
  }
  knob(add, x + w * 0.3, -h * 0.44, 1.3, pal.brass ?? 'brass');
  if (win !== 'none') {
    const wy = -h + (arch ? ah * 0.95 : 7);
    const gp = win === 'round' ? arcPts(x, wy, w * 0.22, w * 0.22, 0, 360, 16).slice(0, -1) : archRect(x - w * 0.3, wy - w * 0.2, x + w * 0.3, wy + w * 0.12, w * 0.3 * 0.9, 0.3);
    add({ name: 'Door window rim', type: 'path', pts: win === 'round' ? arcPts(x, wy, w * 0.22 + 1.2, w * 0.22 + 1.2, 0, 360, 16).slice(0, -1) : archRect(x - w * 0.3 - 1.2, wy - w * 0.2 - 1.2, x + w * 0.3 + 1.2, wy + w * 0.12 + 1.2, w * 0.3 * 0.9 + 1.2, 0.3), ramp: pal.brass ?? 'brass', tone: 1, shade: 0.4, rim: 0.4, gloss: 0.3, cast: 0.3 });
    glassIn(add, gp, { night, glass: pal.glass ?? 'sky', name: 'Door window' });
  }
  if (step) {
    add({ name: 'Step', type: 'path', pts: rrect(x - w / 2 - 5.5, -3, x + w / 2 + 5.5, 0.6, 1.2), soft: false, ramp: pal.step ?? pal.stone ?? 'stone', tone: 0.8, shade: 0.5, rim: 0.5, texture: 'speckle', seed: sd(r), cast: 0.4 });
  }
  if (season === 'winter') {
    const wy = -h * 0.62;
    add({ name: 'Wreath', type: 'path', pts: arcPts(x, wy, 5.6, 5.6, 0, 360, 18).slice(0, -1), ramp: pal.ever ?? pal.leaf ?? 'leaf', tone: 1.2, shade: 0.55, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.45 });
    add({ name: 'Wreath hole', type: 'ellipse', e: { cx: x, cy: wy, rx: 2.6, ry: 2.6 }, ramp: pal.door ?? 'walnut', tone: 1.6, shade: 0.3, outline: false });
    signIcon(add, r, x, wy + 4.8, 2.6, 'bow', [pal.berry ?? 'coral', 'cream']);
    snowCap(add, r, [[x - w / 2 - 3, -h + ah * 0.2 - 2], [x, -h - 3.4], [x + w / 2 + 3, -h + ah * 0.2 - 2]], snowR(pal), { th: 1.8, drips: 0, name: 'Snow over the door' });
  }
  if (season === 'autumn') {
    const px = x + w / 2 + 9;
    const pump = add({ name: 'Pumpkin', type: 'path', pts: unionPts([{ x: px - 2.6, y: -4.2, r: 4 }, { x: px, y: -4.6, r: 4.6 }, { x: px + 2.6, y: -4.2, r: 4 }], 26, 0), ramp: pal.pumpkin ?? 'peach', tone: 0.8, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.4 });
    for (const dx of [-2, 2]) seam(add, [[px + dx, -8.6], [px + dx * 1.2, -4.5], [px + dx, -0.4]], pal.pumpkin ?? 'peach', { tone: 2.6, w: 0.7, clip: pump.id });
    add({ name: 'Pumpkin stalk', type: 'path', pts: ribbonOf(spine(px, -8.6, 3, -100, 30, 3), 1.6, 1), ramp: pal.leaf ?? 'leaf', tone: 1.6, shade: 0.4 });
  }
  return night && win !== 'none' ? glowAt(x, -h * 0.75, w * 1.4, LIT, 0.32) : null;
}

// A wall lantern on a bracket beside a door (lit at night: its glass warm, a glow given).
export function wallLantern(add, r, { x, y, pal, night = false, side = 1 }) {
  const m = pal.metal ?? 'iron';
  add({ name: 'Bracket', type: 'path', pts: [[x - side * 1, y - 1], [x + side * 6, y - 1.2], [x + side * 6.6, y + 0.4], [x - side * 1, y + 1]], ramp: m, tone: 1.3, shade: 0.4, rim: 0.4, cast: 0.4 });
  const lx = x + side * 6;
  add({ name: 'Lantern cap', type: 'path', pts: [[lx - 3.6, y + 2.6], [lx, y - 0.4], [lx + 3.6, y + 2.6]], ramp: m, tone: 1, shade: 0.5, rim: 0.5, cast: 0.4 });
  const gl = add({ name: 'Lantern glass', type: 'path', pts: rrect(lx - 2.8, y + 2.4, lx + 2.8, y + 9, 0.8), soft: false, ramp: night ? 'butter' : pal.glass ?? 'sky', tone: night ? 0.1 : 0.6, shade: 0.3, gloss: 0.6, rim: 0.3 });
  if (night) add({ name: 'Flame', type: 'ellipse', e: { cx: lx, cy: y + 6, rx: 1.2, ry: 1.9 }, color: '#fff8dc', flat: true, outline: false, blur: 0.4, clip: gl.id });
  add({ name: 'Lantern bars', type: 'path', pts: rrect(lx - 0.5, y + 2.2, lx + 0.5, y + 9.2, 0.2), soft: false, ramp: m, tone: 1.6, shade: 0.2, clip: gl.id });
  add({ name: 'Lantern foot', type: 'path', pts: rrect(lx - 3.2, y + 8.8, lx + 3.2, y + 10.6, 0.8), soft: false, ramp: m, tone: 1, shade: 0.4, rim: 0.4, cast: 0.35 });
  return night ? glowAt(lx, y + 6, 46, '#ffd890', 0.5, 0.15) : null;
}

// A chimney rising from behind a roof: bricks (or stones), its cap, one or two round pots; snow on its cap.
export function chimney(add, r, { x, base, top, w, pal, season = 'all', stone = false, pots = 1 }) {
  const ramp = stone ? pal.stone ?? 'stone' : pal.brick ?? 'coral';
  add({ name: 'Chimney', type: 'path', pts: rrect(x - w / 2, top, x + w / 2, base, 1), soft: false, ramp, tone: 1, shade: 0.6, rim: 0.45, texture: stone ? 'blocks' : 'bricks', seed: sd(r) });
  add({ name: 'Chimney cap', type: 'path', pts: rrect(x - w / 2 - 1.8, top - 3, x + w / 2 + 1.8, top + 1, 1), soft: false, ramp, tone: 0.75, shade: 0.45, rim: 0.5, cast: 0.45 });
  const potXs = pots > 1 ? [x - w * 0.22, x + w * 0.22] : [x];
  for (const px of potXs) add({ name: 'Chimney pot', type: 'path', pts: [[px - 2.2, top - 3], [px - 2.6, top - 8], [px - 3, top - 8.8], [px + 3, top - 8.8], [px + 2.6, top - 8], [px + 2.2, top - 3]], sharp: [0, 5], ramp: pal.pot ?? 'peach', tone: 1, shade: 0.55, rim: 0.45, gloss: 0.2, cast: 0.35 });
  if (season === 'winter') snowCap(add, r, [[x - w / 2 - 2, top - 2.6], [x, top - 3.4], [x + w / 2 + 2, top - 2.6]], snowR(pal), { th: 2, drips: 1 });
}

// A hipped roof of tiles (or slates, or shingles) seen from its long side: its eave board, ridge cap, the soft
// shade it throws on the wall below. Returns its outline's top edge (for snow) and the shape.
export function roofHip(add, r, { x0, x1, yEave, yRidge, inset, ramp, texture = 'tiles', trim, curve = 2 }) {
  const pts = [[x0, yEave], [x0 + inset * 0.5, lerp(yEave, yRidge, 0.5) - curve], [x0 + inset - 1.5, yRidge + 1.4], [x0 + inset + 2.5, yRidge], [x1 - inset - 2.5, yRidge], [x1 - inset + 1.5, yRidge + 1.4], [x1 - inset * 0.5, lerp(yEave, yRidge, 0.5) - curve], [x1, yEave]];
  const roof = add({ name: 'Roof', type: 'path', pts, sharp: [0, 7], ramp, tone: 1, shade: 0.6, rim: 0.45, texture, seed: sd(r), cast: 0.7 });
  shadeIn(add, [[x0, yRidge - 1], [x1, yRidge - 1], [x1, yRidge + 4.5], [x0, yRidge + 4.5]], ramp, roof.id, { tone: 0.2, alpha: 0.35, name: 'Ridge light' });
  add({ name: 'Ridge cap', type: 'path', pts: rrect(x0 + inset - 1, yRidge - 2.4, x1 - inset + 1, yRidge + 1.6, 1.8), soft: false, ramp, tone: 1.4, shade: 0.4, rim: 0.5, cast: 0.3 });
  add({ name: 'Eave board', type: 'path', pts: rrect(x0 - 1, yEave - 1.6, x1 + 1, yEave + 2.2, 1), soft: false, ramp: trim ?? ramp, tone: 1.2, shade: 0.45, rim: 0.45, cast: 0.5 });
  return { roof, top: [[x0 + 1, yEave - 2], [x0 + inset * 0.5, lerp(yEave, yRidge, 0.5) - curve - 0.6], [x0 + inset + 2, yRidge - 2.2], [(x0 + x1) / 2, yRidge - 2.6], [x1 - inset - 2, yRidge - 2.2], [x1 - inset * 0.5, lerp(yEave, yRidge, 0.5) - curve - 0.6], [x1 - 1, yEave - 2]] };
}
// A thatched roof: a soft, puffy mass (its slopes bulging like a loaf), a thick rolled eave, a block-cut ridge with
// big scallops, a few straw strokes following the slope.
export function roofThatch(add, r, { x0, x1, yEave, yRidge, inset, ramp, capRamp }) {
  const W = x1 - x0;
  const H = yEave - yRidge;
  const lip = [];
  const nL = max(4, round(W / 16));
  for (let k = 0; k <= nL; k++) lip.push([x1 + 2 - (k / nL) * (W + 4), yEave + 4 + (k % 2 ? 1.4 : 0)]);
  // (a convex profile: steep at the eave, rounding over to a soft flat ridge)
  const side = (s) => {
    const xe = s < 0 ? x0 - 3 : x1 + 3;
    const xr = s < 0 ? x0 + inset : x1 - inset;
    return [[xe, yEave + 1], [lerp(xe, xr, 0.06), yEave - H * 0.32], [lerp(xe, xr, 0.22), yEave - H * 0.66], [lerp(xe, xr, 0.5), yEave - H * 0.9], [lerp(xe, xr, 0.85), yRidge + 0.6]];
  };
  const L = side(-1);
  const R = side(1).reverse();
  const pts = [...L, [(x0 + x1) / 2, yRidge - 1.2], ...R, ...lip];
  const roof = add({ name: 'Thatch', type: 'path', pts, ramp, tone: 1.2, shade: 0.75, rim: 0.55, gloss: 0.06, cast: 0.75 });
  // (straw strokes: a few soft lines fanning down the slopes)
  const n = max(4, round(W / 22));
  for (let k = 0; k < n; k++) {
    const t = (k + 0.5) / n;
    const xt = lerp(x0 + inset * 0.8, x1 - inset * 0.8, t);
    const xb = lerp(x0 - 4, x1 + 4, t);
    const yt = yRidge + r.range(5, 9);
    seam(add, [[xt, yt], [lerp(xt, xb, 0.55), lerp(yt, yEave, 0.55)], [xb, yEave + 2]], ramp, { tone: 2, w: 0.9, clip: roof.id, alpha: 0.5, name: 'Straw' });
  }
  // (the rolled eave: a thick soft band, its top lit, the shade under it deep)
  add({ name: 'Rolled eave', type: 'path', pts: [[x0 - 4, yEave + 2], [x0 - 1, yEave - 6.5], [x1 + 1, yEave - 6.5], [x1 + 4, yEave + 2], ...lip], ramp, tone: 0.85, shade: 0.7, rim: 0.6, clip: roof.id, outline: false, cast: 0.55 });
  // (the block-cut ridge: a thick roll with big round scallops hanging from it)
  const cx0 = x0 + inset - 6;
  const cx1 = x1 - inset + 6;
  add({ name: 'Ridge', type: 'path', pts: [[cx0, yRidge + 2], [cx0 + 4, yRidge - 3.2], [cx1 - 4, yRidge - 3.2], [cx1, yRidge + 2], ...scallops(cx0, cx1, yRidge + 3, max(3, round((cx1 - cx0) / 13)), 4.6)], ramp: capRamp ?? ramp, tone: 1.15, shade: 0.6, rim: 0.6, cast: 0.6 });
  const top = [...L.map(([x, y]) => [x + (x < (x0 + x1) / 2 ? 0.8 : -0.8), y - 1.6]).slice(1), [(x0 + x1) / 2, yRidge - 3.8], ...R.map(([x, y]) => [x - 0.8, y - 1.6]).slice(0, -1)];
  top.sort((a2, b2) => a2[0] - b2[0]);
  return { roof, top, yEave, yRidge };
}
// A gable seen end on (its point up): the roof's two slopes as one shape with tiles, bargeboards along them with a
// scalloped trim, and the gable wall's triangle below (drawn by the caller). Returns its top edges.
export function roofGable(add, r, { x0, x1, yEave, yPeak, ramp, texture = 'tiles', trim, th = 7 }) {
  const cx = (x0 + x1) / 2;
  const pts = [[x0 - 3, yEave + 1], [cx - 3, yPeak + 0.8], [cx, yPeak - 0.6], [cx + 3, yPeak + 0.8], [x1 + 3, yEave + 1], [x1 + 3 - th * 0.55, yEave + th * 0.9], [cx, yPeak + th * 1.25], [x0 - 3 + th * 0.55, yEave + th * 0.9]];
  const roof = add({ name: 'Roof', type: 'path', pts, sharp: [0, 4, 5, 6, 7], ramp, tone: 1, shade: 0.6, rim: 0.5, texture, seed: sd(r), cast: 0.6 });
  // (a carved bargeboard just under the slopes: a scalloped trim)
  for (const s of [-1, 1]) {
    const xa = s < 0 ? x0 - 1 : x1 + 1;
    add({ name: 'Bargeboard', type: 'path', pts: [[cx, yPeak + th * 1.25], [xa - s * th * 0.4, yEave + th * 0.8], [xa - s * th * 0.4 - s * 2.5, yEave + th * 0.8 + 2.8], [cx, yPeak + th * 1.25 + 3.2]], sharp: [0, 1, 2, 3], ramp: trim ?? ramp, tone: 0.8, shade: 0.45, rim: 0.45, cast: 0.45 });
  }
  add({ name: 'Finial', type: 'ellipse', e: { cx, cy: yPeak - 1.6, rx: 2.4, ry: 2.4 }, ramp: trim ?? ramp, tone: 0.7, shade: 0.45, rim: 0.5, gloss: 0.4, cast: 0.3 });
  return { roof, top: [[x0 - 2, yEave - 0.4], [cx - 2, yPeak - 0.6], [cx + 2, yPeak - 0.6], [x1 + 2, yEave - 0.4]] };
}
// Snow on a roof: a soft blanket over its upper face (clipped in the roof, its lower edge wavy with a drip or two)
// and a puffy cap along its top.
export function roofSnow(add, r, top, ramp, roofId, depth = 16) {
  if (roofId) {
    const n = top.length;
    const lower = top.map(([x, y], i) => {
      const t = i / (n - 1);
      const k = 0.35 + 0.65 * sin(PI * t);
      return [x, y + depth * k + r.range(-1.6, 1.6)];
    }).reverse();
    add({ name: 'Snow on the roof', type: 'path', pts: [...top.map(([x, y]) => [x, y - 3]), ...lower], ramp, tone: 0.2, shade: 0.45, rim: 0.5, gloss: 0.1, clip: roofId, cast: 0.3 });
  }
  snowCap(add, r, top, ramp, { th: 3.6, drips: 2, name: 'Snow cap' });
}
// Plants along a wall's foot: a small bush or two, tufts, a flower or two; leaves in autumn, a drift in winter.
export function wallFoot(add, r, x0, x1, pal, season, skip = []) {
  if (season === 'winter') {
    snowMound(add, r, (x0 + x1) / 2, x1 - x0 + 10, snowR(pal), 3.4);
    return;
  }
  const spots = [x0 + 6, x1 - 6].filter((x) => skip.every(([a, b]) => x < a || x > b));
  for (const x of spots) {
    const cs = [{ x: x - 4, y: -4, r: 4.6 }, { x: x + 1, y: -6, r: 5.4 }, { x: x + 5, y: -3.6, r: 4.2 }];
    add({ name: 'Little bush', type: 'path', pts: unionPts(cs, 28, 0.5), ramp: season === 'autumn' ? pal.autumn ?? 'peach' : pal.leaf ?? 'leaf', tone: 1, shade: 0.6, rim: 0.45, texture: 'leaves', seed: sd(r), cast: 0.4 });
    if (season !== 'autumn') bloom(add, r, x + r.range(-2, 2), -8.5, 2.6, 'wild', pal.bloom2 ?? 'butter', { tone: 0.45, plain: true, cast: 0.35 });
  }
  if (season === 'autumn') litter(add, r, (x0 + x1) / 2, x1 - x0, [pal.autumn ?? 'peach', pal.autumn2 ?? 'butter'], 5);
}

// ---------- houses ----------
// A cottage in one of its styles:
//   thatch     plaster and timber frame under a thick thatch, an eyebrow window in it
//   tile       a stone plinth, plaster walls, a hipped tiled roof with a dormer
//   stone      a stone cottage under slates, a round door, roses climbing
//   gable      a gable-front cottage (its point to the street), a round attic window, scalloped bargeboards
//   townhouse  tall and narrow, two floors, a little balcony with flowers
// Lit windows at night; snow, a wreath and bare boxes in winter; autumn boxes, leaves and a pumpkin in autumn.
export function cottage(seed, { pal, style = 'thatch', season = 'all', night = false, name } = {}) {
  const wallR = style === 'stone' ? pal.stone ?? 'stone' : pal.wall ?? 'cream';
  const roofR = style === 'thatch' ? pal.thatch ?? 'sand' : style === 'stone' ? pal.slate ?? 'slate' : pal.roof ?? 'coral';
  const { data, add, r } = start(seed, name ?? 'Cottage', { cat: 'Houses', main: wallR, accent: roofR, layer: 'back' });
  const glows = [];
  const push = (g) => g && glows.push(g);
  const winter = season === 'winter';
  if (style === 'gable' || style === 'townhouse') {
    const two = style === 'townhouse';
    const W = two ? r.range(78, 88) : r.range(84, 96);
    const H = two ? r.range(104, 112) : r.range(60, 66);
    const yE = -H;
    const yP = yE - (two ? W * 0.5 : W * 0.56);
    if (r() < 0.75) chimney(add, r, { x: (r() < 0.5 ? -1 : 1) * W * 0.28, base: yE - 6, top: yP + W * 0.1, w: 9, pal, season });
    const wall = add({ name: 'Wall', type: 'path', pts: [[-W / 2, 0], [-W / 2, yE], [0, yP + 6], [W / 2, yE], [W / 2, 0]], sharp: [0, 1, 2, 3, 4], ramp: wallR, tone: 0.9, shade: 0.55, rim: 0.4, texture: two ? 'bricks' : undefined, seed: sd(r) });
    add({ name: 'Plinth', type: 'path', pts: rrect(-W / 2 - 1, -7, W / 2 + 1, 0.5, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 1.1, shade: 0.55, rim: 0.45, texture: 'blocks', seed: sd(r), cast: 0.3 });
    if (!two) {
      // (half-timbering in the gable: a beam across and two struts)
      add({ name: 'Gable beam', type: 'path', pts: rrect(-W / 2, yE - 1.5, W / 2, yE + 2.5, 0.6), soft: false, ramp: pal.beam ?? 'walnut', tone: 1.2, shade: 0.5, rim: 0.4, texture: 'grain', seed: sd(r), cast: 0.4, clip: wall.id });
      for (const s of [-1, 1]) add({ name: 'Strut', type: 'path', pts: [[s * W * 0.16 - 1.5, yE], [s * W * 0.06 - 1.5, yE - W * 0.32], [s * W * 0.06 + 1.5, yE - W * 0.32], [s * W * 0.16 + 1.5, yE]], soft: false, ramp: pal.beam ?? 'walnut', tone: 1.3, shade: 0.5, texture: 'grain', seed: sd(r), clip: wall.id, cast: 0.35 });
    }
    shadeIn(add, [[-W / 2, yE - 2], [0, yP + 2], [W / 2, yE - 2], [W / 2, yE + 8], [0, yP + 14], [-W / 2, yE + 8]], wallR, wall.id, { alpha: 0.32, blur: 1.6, name: 'Shade under the eaves' });
    const dw = 19;
    const dh = 34;
    const doorX = two ? 0 : r.pick([-W * 0.18, 0, W * 0.18]);
    push(houseDoor(add, r, { x: doorX, w: dw, h: dh, pal, night, season, arch: r() < 0.7, win: r.pick(['round', 'arch']) }));
    if (two) {
      // (ground floor: windows either side; first floor: a balcony and its door, a window either side)
      for (const s of [-1, 1]) push(houseWindow(add, r, { x: s * W * 0.32, y: -14, w: 14, h: 18, pal, night, season, shutters: false, box: true }));
      const fy = -H * 0.56;
      for (const s of [-1, 1]) push(houseWindow(add, r, { x: s * W * 0.3, y: fy, w: 13, h: 19, pal, night, season, shutters: false, box: false, arch: true, bars: 'single' }));
      push(houseWindow(add, r, { x: 0, y: fy, w: 15, h: 24, pal, night, season, shutters: false, box: false, arch: true, bars: 'cross' }));
      const by = fy + 1;
      add({ name: 'Balcony floor', type: 'path', pts: rrect(-13, by, 13, by + 3, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 0.8, shade: 0.5, rim: 0.5, cast: 0.5 });
      const comb = [[-12.5, by]];
      for (let k = 0; k <= 6; k++) {
        const bx = -11 + k * (22 / 6);
        comb.push([bx - 0.7, by], [bx - 0.7, by - 9], [bx + 0.7, by - 9], [bx + 0.7, by]);
      }
      comb.push([12.5, by], [12.5, by + 0.6], [-12.5, by + 0.6]);
      add({ name: 'Balusters', type: 'path', pts: comb, soft: false, ramp: pal.metal ?? 'iron', tone: 1.1, shade: 0.3, rim: 0.3, cast: 0.45 });
      add({ name: 'Rail top', type: 'path', pts: rrect(-13, by - 10.4, 13, by - 8.4, 1), soft: false, ramp: pal.metal ?? 'iron', tone: 1, shade: 0.4, rim: 0.5, gloss: 0.3, cast: 0.4 });
      if (!winter) for (const x of [-9, 9]) pottedPlant(add, r, x, by - 10.4, 0.9, { pot: pal.pot ?? 'peach', leafR: pal.leaf ?? 'leaf', bloomR: season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom ?? 'rose', kind: 'bloom' });
      else snowCap(add, r, [[-13, by - 10.2], [0, by - 11], [13, by - 10.2]], snowR(pal), { th: 1.8, drips: 1 });
    } else {
      for (const s of [-1, 1]) {
        const x = s * W * 0.3;
        if (abs(x - doorX) < 18) continue;
        push(houseWindow(add, r, { x, y: -24, w: 17, h: 17, pal, night, season }));
      }
      push(houseWindow(add, r, { x: 0, y: yE - W * 0.06, w: 13, h: 13, pal, night, season, round: true, box: false, shutters: false }));
    }
    const { roof, top } = roofGable(add, r, { x0: -W / 2 - 4, x1: W / 2 + 4, yEave: yE + 2, yPeak: yP, ramp: roofR, trim: pal.trim, texture: two ? 'scales' : 'tiles' });
    if (winter) roofSnow(add, r, top, snowR(pal), roof.id, (yE - yP) * 0.5);
    wallFoot(add, r, -W / 2, W / 2, pal, season, [[doorX - 16, doorX + 16]]);
    data.contact = { w: W + 14, a: 0.3 };
    return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['house', 'home', style] });
  }
  // the long cottages: thatch, tile, stone
  const W = style === 'thatch' ? r.range(118, 132) : style === 'stone' ? r.range(108, 124) : r.range(120, 138);
  const H = style === 'thatch' ? r.range(52, 58) : r.range(56, 62);
  const RH = style === 'thatch' ? r.range(36, 42) : style === 'stone' ? r.range(34, 40) : r.range(38, 46);
  const ox = style === 'thatch' ? 10 : 7;
  const yE = -H + 3;
  const yR = yE - RH;
  const inset = RH * (style === 'thatch' ? 0.9 : 0.68);
  const chimX = (r() < 0.5 ? -1 : 1) * (W / 2 - inset * 0.9 - 4);
  chimney(add, r, { x: chimX, base: yE - 10, top: yR - 12, w: style === 'stone' ? 12 : 10, pal, season, stone: style !== 'tile', pots: style === 'tile' ? 2 : 1 });
  const wall = add({ name: 'Wall', type: 'path', pts: rrect(-W / 2, -H, W / 2, 0, 1), soft: false, ramp: wallR, tone: style === 'stone' ? 1 : 0.85, shade: 0.55, rim: 0.4, texture: style === 'stone' ? 'blocks' : undefined, seed: sd(r) });
  if (style !== 'stone') add({ name: 'Plinth', type: 'path', pts: rrect(-W / 2 - 1, -8, W / 2 + 1, 0.5, 1), soft: false, ramp: pal.stone ?? 'stone', tone: 1.1, shade: 0.55, rim: 0.45, texture: 'blocks', seed: sd(r), cast: 0.3 });
  // the door and windows: three slots, the door in one
  const slots = [-W * 0.32, 0, W * 0.32];
  const di = r.int(0, 2);
  const doorX = slots[di] + r.range(-3, 3);
  if (style === 'thatch') {
    // (timber frame: corner posts, a rail, braces in the bays without a door)
    for (const x of [-W / 2 + 2.5, W / 2 - 2.5, -W / 6, W / 6]) add({ name: 'Timber post', type: 'path', pts: rrect(x - 2.2, -H, x + 2.2, -7, 0.5), soft: false, ramp: pal.beam ?? 'walnut', tone: 1.2, shade: 0.5, rim: 0.35, texture: 'grain', seed: sd(r), clip: wall.id, cast: 0.3 });
    add({ name: 'Timber rail', type: 'path', pts: rrect(-W / 2, -H * 0.72 - 2, W / 2, -H * 0.72 + 2, 0.5), soft: false, ramp: pal.beam ?? 'walnut', tone: 1.15, shade: 0.5, rim: 0.35, texture: 'grain', seed: sd(r), clip: wall.id, cast: 0.3 });
    for (const [bx0, bx1] of [[-W / 2 + 2.5, -W / 6], [W / 6, W / 2 - 2.5]]) {
      if (doorX > bx0 - 4 && doorX < bx1 + 4) continue;
      add({ name: 'Brace', type: 'path', pts: [[bx0, -H * 0.72 + 2], [bx0 + 4, -H * 0.72 + 2], [bx1, -9], [bx1 - 4, -9]], soft: false, ramp: pal.beam ?? 'walnut', tone: 1.3, shade: 0.5, texture: 'grain', seed: sd(r), clip: wall.id, cast: 0.3 });
    }
  }
  shadeIn(add, rrect(-W / 2, -H, W / 2, -H + 9, 0), wallR, wall.id, { alpha: 0.38, blur: 1.6, name: 'Shade under the eaves' });
  push(houseDoor(add, r, { x: doorX, w: style === 'stone' ? 20 : 19, h: style === 'stone' ? 36 : 35, pal, night, season, arch: style !== 'tile' || r() < 0.5, surround: style === 'stone' ? 'stone' : 'trim', win: r.pick(['round', 'arch', 'round']) }));
  for (const [i, x] of slots.entries()) {
    if (i === di) continue;
    const big = style === 'tile' && r() < 0.5;
    push(houseWindow(add, r, { x: x + r.range(-2, 2), y: -22, w: big ? 22 : 18, h: big ? 19 : 18, pal, night, season, arch: style === 'stone', shutters: style !== 'stone' || r() < 0.4 }));
  }
  if (style === 'stone' && season !== 'winter') {
    // (a rose climbing beside the door: a stem with leaves and a few blooms)
    const sx = doorX + (doorX > 0 ? -16 : 16);
    const st = spine(sx, 0, H * 0.85, -90, (doorX > 0 ? 1 : -1) * 18, 6);
    add({ name: 'Rose stem', type: 'line', pts: st, ramp: pal.leaf ?? 'leaf', tone: 2.6, w: 1.2 });
    for (let k = 1; k < 6; k++) leaf(add, st[k][0], st[k][1], 5.5, 2.2, k % 2 ? -150 : -30, pal.leaf ?? 'leaf', { tone: 0.8 + (k % 2) * 0.3, rib: false, cast: 0.3 });
    for (const k of [2, 4, 6]) bloom(add, r, st[k][0] + r.range(-1.5, 1.5), st[k][1], 3, 'wild', season === 'autumn' ? pal.autumn ?? 'peach' : pal.bloom ?? 'rose', { tone: 0.5, plain: true, cast: 0.35 });
  }
  push(wallLantern(add, r, { x: doorX + (doorX > 0 ? -14 : 14), y: -36, pal, night, side: doorX > 0 ? -1 : 1 }));
  const rf = style === 'thatch'
    ? roofThatch(add, r, { x0: -W / 2 - ox, x1: W / 2 + ox, yEave: yE, yRidge: yR, inset, ramp: roofR, capRamp: pal.thatchCap })
    : roofHip(add, r, { x0: -W / 2 - ox, x1: W / 2 + ox, yEave: yE, yRidge: yR, inset, ramp: roofR, trim: pal.trim, texture: style === 'stone' ? 'scales' : 'tiles' });
  // a dormer (tile), an eyebrow window (thatch)
  const dx = -chimX * 0.55 + r.range(-4, 4);
  if (style === 'tile' && r() < 0.8) {
    const dy = lerp(yE, yR, 0.4);
    add({ name: 'Dormer wall', type: 'path', pts: rrect(dx - 10, dy - 15, dx + 10, dy + 4, 1), soft: false, ramp: wallR, tone: 0.8, shade: 0.5, rim: 0.4, cast: 0.5 });
    push(houseWindow(add, r, { x: dx, y: dy + 1, w: 12, h: 12, pal, night, season, shutters: false, box: false, bars: 'cross' }));
    const dr = add({ name: 'Dormer roof', type: 'path', pts: [[dx - 14, dy - 13], [dx, dy - 24], [dx + 14, dy - 13], [dx + 12, dy - 11], [dx, dy - 20], [dx - 12, dy - 11]], sharp: [0, 2, 3, 5], ramp: roofR, tone: 0.9, shade: 0.5, rim: 0.5, texture: 'tiles', seed: sd(r), cast: 0.5 });
    if (winter) snowCap(add, r, [[dx - 14, dy - 13.6], [dx, dy - 24.6], [dx + 14, dy - 13.6]], snowR(pal), { th: 2.4, drips: 1 });
    void dr;
  } else if (style === 'thatch' && r() < 0.75) {
    const dy = lerp(yE, yR, 0.5);
    push(houseWindow(add, r, { x: dx, y: dy + 4, w: 14, h: 9, pal, night, season, shutters: false, box: false, arch: true, bars: 'single' }));
    add({ name: 'Eyebrow of thatch', type: 'path', pts: [[dx - 16, dy + 5], [dx - 10, dy - 8], [dx, dy - 12], [dx + 10, dy - 8], [dx + 16, dy + 5], [dx + 10.5, dy - 2], [dx, dy - 6], [dx - 10.5, dy - 2]], sharp: [0, 4], ramp: roofR, tone: 0.5, shade: 0.6, rim: 0.65, cast: 0.7 });
  }
  if (winter) roofSnow(add, r, rf.top, snowR(pal), rf.roof.id, RH * 0.55);
  wallFoot(add, r, -W / 2, W / 2, pal, season, [[doorX - 18, doorX + 18]]);
  data.contact = { w: W + 16, a: 0.3 };
  return finish(data, { season, glow: glows.length ? glows : undefined, tags: ['house', 'home', style] });
}
