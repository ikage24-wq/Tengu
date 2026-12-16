// The west half of Coinbridge: the wishing well, the road gate, the Toll Gate, the Auction House and its gavel, Market Row's
// three leaning shops and their awnings, and Penny's till. Each stands on (0, 0), lit from the upper left.
import { TAU, piece, cr, poly, ell, lin, rad, rgba, mixHex } from '../bossart/kit.js';
import { INK, SOFT, STONE, DUSK, PATINA, GOLD, SILVER, BRONZE, WOOD, IRON, PLASTER, hash, rect, soft, smooth, wall, course, voussoirs, copper, coin, archface, coinWord, stack, beam, planksDown, pane, storey, brackets, awningCloth } from './paint.js';

const SNUG = 30;

// ---------- the road gate ----------
// What you see through it: the lane up to Sprout Village, green and far off
export const laneview = () => piece('cb:lane:peek', [-30, -84, 30, 2], (P) => {
  const s = new Path2D();
  s.moveTo(-27, 1);
  s.lineTo(-27, -50);
  s.arc(0, -50, 27, Math.PI, 0);
  s.lineTo(27, 1);
  s.closePath();
  P.detail(s, lin(0, -78, 0, 0, [[0, '#8ad4e0'], [0.45, '#e2f4c8'], [0.6, '#b4dc90'], [1, '#78b070']]));
  P.detail(smooth([[-34, -26], [-10, -38], [12, -33], [34, -42], [34, -10], [-34, -10]]), '#94cc8c', { clip: s });
  P.detail(smooth([[-34, -20], [-6, -26], [34, -22], [34, 8], [-34, 8]]), '#b0dc84', { clip: s });
  // the lane, winding up to three roofs and the windmill
  P.detail(poly([[-14, 3], [16, 3], [8, -12], [12, -22], [5, -29], [2, -29], [6, -21], [-4, -12]]), '#fbe6b4', { clip: s });
  for (const [x, y, c] of [[-13, -31, '#e88a80'], [-3, -35, '#f0a868'], [14, -33, '#88a8dc']]) {
    P.detail(rect(x - 4, y - 3, 8, 6), '#fff6e0', { clip: s });
    P.detail(poly([[x - 6, y - 2], [x, y - 8], [x + 6, y - 2]]), c, { clip: s });
  }
  P.detail(poly([[20, -34], [21.6, -48], [24.4, -48], [26, -34]]), '#fff0d8', { clip: s });
  for (const a of [0.5, 2.07, 3.64, 5.2]) P.stroke([[23, -47], [23 + Math.cos(a) * 9, -47 + Math.sin(a) * 9]], '#c88a78', 1.6, { clip: s });
  for (let k = 0; k < 9; k++) P.detail(ell(-24 + k * 6, -6 - 9 * hash(k), 2.4, 1.8), ['#ffffff', '#ffc0d0', '#ffe070'][k % 3], { clip: s });
}, SOFT);
// Two milestones grown tall and a board between them: the words are on coins, a row for each
export const roadgate = (words) => piece(`cb:roadgate:${words}`, [-64, -136, 64, SNUG], (P) => {
  for (const s of [-1, 1]) {
    const x = s * 36;
    wall(P, poly([[x - 9, -80], [x + 9, -80], [x + 10, SNUG], [x - 10, SNUG]]), [x - 10, -80, x + 10, SNUG], { seed: 6 + s, h: 13, w: 18 });
    course(P, x - 11, -84, 22, 6);
    for (let k = 0; k < 3; k++) coin(P, x, -62 + k * 22, 6, { C: [BRONZE, SILVER, GOLD][k], lw: 1.2, mill: false });
  }
  voussoirs(P, 0, -50, 27, 9, 11, { seed: 3 });
  const b = P.add(soft(-57, -129, 114, 46, 3), lin(0, -129, 0, -83, [[0, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2 });
  for (const y of [-114, -98]) P.stroke([[-56, y], [56, y]], rgba(WOOD[4], 0.5), 1.2, { clip: b });
  P.stroke([[-55, -127], [55, -127]], rgba(WOOD[0], 0.8), 1.6, { clip: b });
  words.forEach((w, i) => coinWord(P, w, 0, -116.6 + i * 18.4, 7.3, { seed: i + 2 }));
}, SOFT);

// ---------- the wishing well ----------
export const well = () => piece('cb:well', [-46, -92, 46, SNUG], (P) => {
  for (const s of [-1, 1]) beam(P, [[s * 24, -14], [s * 22, -64]], 6, WOOD, { seed: s });
  beam(P, [[-27, -52], [27, -52]], 5, WOOD);
  // (five turns of rope on it)
  for (let k = 0; k < 5; k++) P.add(soft(-9.4 + k * 3.7, -56, 4, 8, 1.9), lin(0, -56, 0, -48, [[0, '#fff2d0'], [0.5, '#f0cc94'], [1, '#c8966c']]), true, { lw: 0.9 });
  const r = poly([[-38, -60], [-22, -84], [22, -84], [38, -60]]);
  copper(P, r, [-38, -84, 38, -60], { rows: 9, w: 12, seed: 5, green: 0.7 });
  course(P, -24, -88, 48, 5, PATINA);
  // a round drum of stones, its rim worn pale by elbows
  const d = poly([[-30, -24], [30, -24], [28, SNUG], [-28, SNUG]]);
  wall(P, d, [-30, -24, 30, SNUG], { seed: 8, h: 12, w: 17 });
  P.add(smooth([[-34, -27], [-30, -33], [30, -33], [34, -27], [30, -21], [-30, -21]], 4), lin(0, -34, 0, -20, [[0, STONE[0]], [0.5, STONE[1]], [1, STONE[2]]]), true, { lw: 1.9 });
  P.add(ell(0, -29.4, 24, 3.2), lin(0, -32, 0, -26, [[0, '#595b71'], [1, '#5cb0b0']]), true, { lw: 1.2 });
  coin(P, 0, -5, 9, { C: STONE, lw: 1.4, face: archface(STONE), mill: false });
}, SOFT);
export const bucket = () => piece('cb:bucket', [-9, -15, 9, 9], (P) => {
  P.stroke(cr([[-6, -4], [0, -13], [6, -4]], false, 5), IRON[4], 2.4);
  P.stroke(cr([[-6, -4], [0, -13], [6, -4]], false, 5), IRON[1], 1);
  const b = P.add(poly([[-7, -5], [7, -5], [5.4, 7], [-5.4, 7]]), lin(-7, 0, 7, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  for (const x of [-2.6, 2]) P.stroke([[x, -5], [x * 0.8, 7]], rgba(WOOD[3], 0.7), 1, { clip: b });
  P.stroke([[-7, 1], [7, 1]], IRON[2], 2, { clip: b });
}, SOFT);

// ---------- the Toll Gate ----------
export const GATE = { hinge: [-30, -33], bar: 62 };
// two towers, the arch between them and the town's name, `h` up to the floor on top
export const gate = (h) => piece(`cb:gate:${h}`, [-88, -h - 34, 88, SNUG], (P) => {
  const open = new Path2D();
  open.moveTo(-34, SNUG + 4);
  open.lineTo(-34, -68);
  open.arc(0, -68, 34, Math.PI, 0);
  open.lineTo(34, SNUG + 4);
  open.closePath();
  const face = poly([[-70, -h + 6], [70, -h + 6], [70, -116], [74, -108], [74, SNUG], [-74, SNUG], [-74, -108], [-70, -116]]);
  const body = new Path2D(face);
  body.addPath(open);
  P.add(body, STONE[1], true, { rule: 'evenodd', lw: 2.3 });
  wall(P, face, [-74, -h, 74, SNUG], { seed: 12, h: 16, w: 30, line: false });
  P.detail(open, '#402e3a', { comp: 'destination-out' });
  // the inside of the arch, in its own shade
  const deep = new Path2D(open);
  const inner = new Path2D();
  inner.moveTo(-34, SNUG + 6);
  inner.lineTo(-34, -64);
  inner.arc(-9, -64, 25, Math.PI, 0);
  inner.lineTo(16, SNUG + 6);
  inner.closePath();
  deep.addPath(inner);
  P.detail(deep, lin(0, -100, 0, 10, [[0, DUSK[3]], [1, DUSK[1]]]), { rule: 'evenodd', clip: open });
  for (let y = -64; y < 10; y += 34) P.detail(poly([[16, y + 3], [35, y], [35, y + 16], [16, y + 19]]), rgba(DUSK[0], 0.22), { clip: open, blur: 1 });
  P.stroke([[16, -64], [16, 34]], rgba(DUSK[4], 0.6), 1.3, { clip: open });
  voussoirs(P, 0, -68, 34, 14, 13, { seed: 21 });
  for (const s of [-1, 1]) {
    course(P, s * 56 - 20, -118, 40, 7);
    pane(P, s * 56, -h + 78, 9, 22, { arch: true, sill: false, seed: 3 });
  }
  // the name, on a beam across the front
  const b = P.add(soft(-73, -h + 32, 146, 22, 3), lin(0, -h + 32, 0, -h + 54, [[0, PLASTER.wine[1]], [0.3, PLASTER.wine[2]], [1, PLASTER.wine[3]]]), true, { lw: 2 });
  P.stroke([[-71, -h + 34.4], [71, -h + 34.4]], rgba(PLASTER.wine[0], 0.7), 1.3, { clip: b });
  coinWord(P, 'COINBRIDGE', 0, -h + 43, 7.6, { seed: 4 });
  // a cornice like a milled edge under the floor on top
  course(P, -78, -h, 156, 9);
  brackets(P, -74, 74, -h + 9);
  // how the toll went: five coins, crossed out; three, crossed out; one, crossed out; none, and everybody's happy
  P.items.push({ path: soft(-72, -58, 30, 52, 3), line: false, strokeOnly: WOOD[4], slw: 5 });
  P.items.push({ path: soft(-72, -58, 30, 52, 3), line: false, strokeOnly: WOOD[1], slw: 2.6 });
  const s = P.detail(soft(-71, -57, 28, 50, 2), '#6e5773');
  [[5, -47], [3, -36], [1, -25]].forEach(([n, y]) => {
    for (let k = 0; k < n; k++) P.detail(ell(-57 + (k - (n - 1) / 2) * 4.6, y, 2, 2.4), '#ffe9a0', { clip: s });
    P.stroke([[-57 - n * 2.4 - 3, y + 2.4], [-57 + n * 2.4 + 3, y - 2.6]], '#ff9a94', 1.8, { clip: s });
  });
  P.items.push({ path: ell(-57, -14.6, 3.2, 3.6), line: false, strokeOnly: '#b8f0c8', slw: 1.8 });
}, SOFT);
// the bar, hinged at (0, 0), reaching east; a tin lid for a weight
export const tollbar = () => piece('cb:tollbar', [-18, -9, GATE.bar + 8, 10], (P) => {
  const b = P.add(soft(-12, -3.2, GATE.bar + 12, 6.4, 3), '#fff2dc', true, { lw: 1.9 });
  for (let k = 0; k < 6; k++) P.detail(poly([[-6 + k * 13, -5], [0 + k * 13, -5], [-4 + k * 13, 5], [-10 + k * 13, 5]]), '#e05a6c', { clip: b });
  P.stroke([[-10, -1.8], [GATE.bar - 2, -1.8]], rgba('#ffffff', 0.8), 1.2, { clip: b });
  coin(P, -10, 0, 7, { C: BRONZE, lw: 1.5, mill: false });
  coin(P, GATE.bar, 0, 5, { lw: 1.3, mill: false });
}, SOFT);

// ---------- the Auction House ----------
export const AUCTION = { hinge: [104, -152], block: [-2, -134] };
export const auction = () => piece('cb:auction', [-140, -178, 140, SNUG], (P) => {
  const W = PLASTER.wine;
  // the roof behind the cornice, the round sounding block standing on it
  copper(P, poly([[-118, -114], [-96, -138], [96, -138], [118, -114]]), [-118, -140, 118, -112], { rows: 10, w: 15, seed: 9, green: 0.55 });
  for (const s of [-1, 1]) {
    wall(P, rect(s * 112 - 9, -146, 18, 34), [s * 112 - 9, -146, s * 112 + 9, -112], { seed: 2 + s, h: 11, w: 12 });
    course(P, s * 112 - 12, -150, 24, 6);
    if (s < 0) P.add(ell(-112, -158, 7.4, 7.4), rad(-115, -161, 12, [[0, GOLD[0]], [0.5, GOLD[1]], [1, GOLD[3]]]), true, { lw: 1.7 });
  }
  // the hinge the gavel swings on
  P.add(poly([[96, -148], [112, -148], [109, -160], [99, -160]]), lin(96, 0, 112, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1.7 });
  const [bx, by] = AUCTION.block;
  const slab = P.add(poly([...cr([[bx - 44, by + 2], [bx - 40, by - 2], [bx + 40, by - 2], [bx + 44, by + 2]], false, 3), [bx + 44, by + 12], [bx - 44, by + 12]]), lin(bx - 44, 0, bx + 44, 0, [[0, WOOD[1]], [0.3, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2 });
  P.detail(rect(bx - 46, by + 4, 92, 4), GOLD[2], { clip: slab });
  P.stroke([[bx - 44, by + 4.6], [bx + 44, by + 4.6]], GOLD[0], 1.2, { clip: slab });
  // the hall: a wide front, pillars made of stacked coins, red curtains in the bays between
  wall(P, rect(-116, -90, 232, 90 + SNUG), [-116, -90, 116, SNUG], { seed: 31, h: 15, w: 30 });
  for (const s of [-1, 1]) {
    const x = s * 66;
    const bay = P.add(soft(x - 24, -78, 48, 66, 3), lin(0, -78, 0, -12, [[0, '#643e5b'], [1, '#6a2c4c']]), true, { lw: 1.8 });
    // whatever is under the hammer today, in the window: a tall blue vase, a painting in a gold frame
    if (s < 0) {
      P.add(soft(x - 12, -28, 24, 16, 1), '#8c4468', true, { lw: 1.4, clip: bay, lineClip: bay });
      P.add(smooth([[x - 4, -58], [x + 4, -58], [x + 3, -53], [x + 9, -44], [x + 6, -31], [x - 6, -31], [x - 9, -44], [x - 3, -53]], 4), lin(x - 9, 0, x + 9, 0, [[0, '#d4f4ff'], [0.5, '#78b8ec'], [1, '#3c68b4']]), true, { lw: 1.5 });
      P.stroke(cr([[x - 8, -44], [x - 3, -41], [x + 2, -45], [x + 8, -42]], false, 4), '#ffffff', 1.8);
    } else {
      P.add(soft(x - 14, -60, 28, 34, 1.5), GOLD[1], true, { lw: 1.7 });
      // (a painting of the bridge, finished. Nobody has ever bid on it)
      const pic = P.add(rect(x - 10.6, -56.6, 21.2, 27.2), lin(0, -57, 0, -30, [[0, '#a8d0f8'], [0.55, '#ffe4cc'], [0.56, '#8cc8dc'], [1, '#5ca4c8']]), true, { lw: 1 });
      P.detail(ell(x - 4, -50, 3, 3), '#fffbe0', { clip: pic });
      const br = new Path2D(poly([[x - 12, -46], [x + 12, -46], [x + 12, -36], [x - 12, -36]]));
      for (const a of [-7.6, 0, 7.6]) br.addPath(poly([[x + a - 2.8, -36], [x + a - 2.6, -40], [x + a, -43], [x + a + 2.6, -40], [x + a + 2.8, -36]]));
      P.detail(br, '#f4c48c', { rule: 'evenodd', clip: pic });
      P.detail(rect(x - 12, -47, 24, 1.8), '#fff4d8', { clip: pic });
    }
    for (const q of [-1, 1]) {
      const c = smooth([[x + q * 25, -80], [x + q * 3, -80], [x + q * 8, -62], [x + q * 18, -46], [x + q * 19, -30], [x + q * 17, -10], [x + q * 26, -10]], 4);
      P.add(c, lin(x + q * 4, 0, x + q * 24, 0, [[0, W[1]], [0.5, W[2]], [1, W[3]]]), true, { lw: 1.5, clip: bay, lineClip: bay });
      P.stroke(cr([[x + q * 11, -78], [x + q * 15, -62], [x + q * 21, -48]], false, 4), rgba(W[0], 0.6), 1.4, { clip: bay });
      P.add(soft(x + q * 18.6 - 3.4, -49, 7, 4.4, 1.5), GOLD[1], true, { lw: 1, clip: bay, lineClip: bay });
    }
    course(P, x - 28, -13, 56, 5);
  }
  for (const x of [-106, -32, 32, 106]) {
    stack(P, x, SNUG, 17, 7, { h: 5, seed: x });
    stack(P, x, -5, 14, 15, { h: 5, seed: x + 5 });
    course(P, x - 11, -5, 22, 5);
    course(P, x - 11, -86, 22, 6);
  }
  // the way in: an arch, its curtains held back, gaslight inside
  const d = new Path2D();
  d.moveTo(-22, SNUG);
  d.lineTo(-22, -46);
  d.arc(0, -46, 22, Math.PI, 0);
  d.lineTo(22, SNUG);
  d.closePath();
  P.add(d, lin(0, -68, 0, 0, [[0, '#7a3044'], [0.5, '#e08848'], [1, '#ffe0a0']]), true, { lw: 1.8 });
  // rows of chairs, and the rostrum at the far end
  P.detail(poly([[-6, -24], [6, -24], [5, -9], [-5, -9]]), '#8a3c48', { clip: d });
  P.detail(rect(-8, -27, 16, 4), '#a85050', { clip: d });
  for (let k = 0; k < 3; k++) for (const q of [-1, 1]) P.detail(soft(q * (9 + k * 3) - 5 - k, -11 + k * 5, 10 + k * 2, 6, 2), mixHex('#a84c50', '#774460', k * 0.3), { clip: d });
  for (const q of [-1, 1]) {
    P.add(smooth([[q * 24, -72], [q * 2, -68], [q * 8, -50], [q * 15, -36], [q * 15, -18], [q * 13, 2], [q * 24, 2]], 4), lin(q * 4, 0, q * 22, 0, [[0, W[1]], [1, W[3]]]), true, { lw: 1.5, clip: d, lineClip: d });
    P.stroke(cr([[q * 9, -66], [q * 13, -50], [q * 19, -38]], false, 4), rgba(W[0], 0.6), 1.5, { clip: d });
  }
  voussoirs(P, 0, -46, 22, 8, 9, { C: GOLD, seed: 2, lw: 1.4 });
  // the word over the door, on a long cornice
  const b = P.add(soft(-120, -116, 240, 30, 3), lin(0, -116, 0, -86, [[0, STONE[0]], [0.3, STONE[1]], [1, STONE[2]]]), true, { lw: 2.1 });
  P.detail(soft(-72, -112, 144, 22, 3), W[3], { clip: b });
  P.items.push({ path: soft(-72, -112, 144, 22, 3), line: false, strokeOnly: W[4], slw: 1.4 });
  coinWord(P, 'AUCTIONS', 0, -101, 8.4, { seed: 7 });
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) coin(P, s * (84 + k * 13), -101, 5, { C: STONE, lw: 1.1, mill: false });
}, SOFT);
// the gavel: (0, 0) its hinge, its head to the west, at rest level on the block
export const gavel = () => piece('cb:gavel', [-140, -30, 10, 24], (P) => {
  beam(P, [[0, -4], [-92, -4]], 9, WOOD, { lw: 2, seed: 5 });
  for (const x of [-12, -70]) P.add(soft(x - 3, -10, 6, 12, 1.5), GOLD[1], true, { lw: 1.4 });
  const h = P.add(poly(cr([[-136, -18], [-131, -22], [-80, -22], [-76, -18], [-76, 10], [-80, 14], [-131, 14], [-136, 10]], true, 3)), lin(0, -22, 0, 14, [[0, WOOD[0]], [0.35, WOOD[1]], [1, WOOD[3]]]), true, { lw: 2.3 });
  for (const x of [-128, -88]) {
    P.detail(rect(x - 3.4, -24, 6.8, 40), lin(0, -22, 0, 14, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[3]]]), { clip: h });
    for (const q of [-3.4, 3.4]) P.stroke([[x + q, -22], [x + q, 14]], rgba(GOLD[4], 0.8), 1.1, { clip: h });
  }
  P.stroke(cr([[-120, -17], [-108, -18.4], [-96, -17]], false, 3), rgba('#ffffff', 0.75), 2.4, { clip: h });
  for (const y of [-8, 2]) P.stroke(cr([[-122, y], [-108, y + 1.4], [-95, y]], false, 4), rgba(WOOD[3], 0.5), 1.1, { clip: h });
}, SOFT);

// ---------- Market Row ----------
// A tall thin shop that has been leaning on its neighbour since it was built: an open counter below, jettied storeys over
// it. `w` across, `h` up to its flat roof, `trade` what it sells.
export const shop = (w, h, trade, c) => piece(`cb:shop:${w}:${h}:${trade}:${c}`, [-w / 2 - 14, -h - 8, w / 2 + 14, SNUG], (P) => {
  const C = PLASTER[c];
  const l = { cheese: 3, hats: -3, yours: 2 }[trade] ?? 0;
  const W = w / 2;
  // ground floor: stone piers either side of the counter
  P.add(rect(-W + 4, -70, w - 8, 70 + SNUG), lin(0, -70, 0, 0, [[0, '#6c4965'], [1, '#7a4c58']]), true, { lw: 2.2 });
  for (const s of [-1, 1]) {
    const x = s * (W - 11);
    wall(P, rect(x - 8, -70, 16, 70 + SNUG), [x - 8, -70, x + 8, SNUG], { seed: w + s, h: 13, w: 15, lw: 1.8 });
  }
  // shelves at the back
  for (const y of [-40, -26]) P.stroke([[-W + 19, y], [W - 19, y]], WOOD[2], 2.4);
  for (let k = 0; k < 7; k++) {
    const x = -W + 25 + (k * (w - 50)) / 6;
    if (trade === 'cheese') P.detail(k % 2 ? ell(x, -44, 4.6, 3.6) : soft(x - 4, -31, 8, 5, 2), ['#f0c060', '#e8a050', '#f8dc90'][k % 3]);
    if (trade === 'hats') P.detail(k % 2 ? poly([[x - 5, -41], [x - 3, -47], [x + 3, -47], [x + 5, -41]]) : ell(x, -29, 4.6, 2.6), ['#c86c94', '#6c88c8', '#e0b058'][k % 3]);
    if (trade === 'yours' && k % 3 === 1) P.detail(soft(x - 4, -46, 8, 6, 1), rgba('#b88a78', 0.7));
  }
  // the counter: a board over planks
  const k0 = P.add(rect(-W + 18, -22, w - 36, 22 + SNUG), WOOD[2], true, { lw: 1.8 });
  planksDown(P, k0, -W + 18, -22, W - 18, SNUG, 10, WOOD, w);
  P.add(soft(-W + 13, -27, w - 26, 6, 2), lin(0, -27, 0, -21, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 1.8 });
  if (trade === 'cheese') {
    const wheel = (x, y, r, col, cut) => {
      const d = P.add(poly([...cr([[x - r, y - 7], [x, y - 10], [x + r, y - 7]], false, 4), [x + r, y], [x - r, y]]), lin(0, y - 10, 0, y, [[0, mixHex(col, '#ffffff', 0.5)], [0.4, col], [1, mixHex(col, '#a04c3c', 0.5)]]), true, { lw: 1.5 });
      if (cut) P.detail(poly([[x - 1, y - 10], [x + r * 0.7, y - 8], [x + r * 0.5, y], [x - 2, y]]), '#fff2b8', { clip: d });
      for (let j = 0; j < 3; j++) P.detail(ell(x - r * 0.5 + j * r * 0.5, y - 4 - (j % 2) * 2, 1.3, 1.1), rgba('#a8603c', 0.7), { clip: d });
    };
    wheel(-20, -27, 11, '#f6c04c', true);
    wheel(-20, -36, 9, '#f08a54');
    wheel(3, -27, 10, '#ffdf80', true);
    P.add(poly([[16, -27], [32, -27], [32, -38]]), '#ffd860', true, { lw: 1.5 });
    for (const [x, y] of [[27, -30], [30, -34], [22, -28.6]]) P.detail(ell(x, y, 1.4, 1.2), '#d08c3c');
  }
  if (trade === 'hats') {
    const post = (x, col, kind) => {
      P.stroke([[x, -27], [x, -35]], WOOD[4], 2.6);
      P.add(soft(x - 5, -28.4, 10, 2.4, 1), WOOD[1], true, { lw: 1.1 });
      const top = kind === 'top' ? poly([[x - 5, -36], [x - 6, -48], [x + 6, -48], [x + 5, -36]]) : kind === 'cone' ? smooth([[x - 6, -36], [x - 2, -46], [x + 5, -52], [x + 4, -44], [x + 6, -36]], 4) : smooth([[x - 7, -36], [x - 6, -43], [x, -46], [x + 6, -43], [x + 7, -36]], 4);
      P.add(top, lin(x - 6, 0, x + 6, 0, [[0, mixHex(col, '#ffffff', 0.45)], [0.5, col], [1, mixHex(col, INK, 0.35)]]), true, { lw: 1.5 });
      P.add(ell(x, -35.6, 10, 2.6), mixHex(col, INK, 0.1), true, { lw: 1.4 });
      P.stroke([[x - 5.4, -38.4], [x + 5.4, -38.4]], GOLD[1], 2);
    };
    post(-25, '#5c4c8c', 'top');
    post(0, '#e0688c', 'round');
    post(25, '#48a08c', 'cone');
  }
  // the storeys above, each a little further out and a little more crooked
  const floors = h > 190 ? [[-70, -136], [-136, -h + 8]] : [[-70, -h + 8]];
  const COLS = { cheese: ['#fff6e0', '#ffd468', '#ff9a8c'], hats: ['#ff9ac0', '#ffffff', '#c8a0f4'], yours: ['#ff8c94', '#fff0f0', '#ffb468'] }[trade];
  let lx = 0;
  floors.forEach(([y0, y1], i) => {
    const nx = lx + l * (i + 1);
    const q = W - 3 + i * 2;
    const on = storey(P, [[-q + lx, y0], [q + lx, y0], [q + nx, y1], [-q + nx, y1]], C, { seed: w + i * 3 });
    const wh = Math.min(34, (y0 - y1) * 0.5);
    const [wx, wy] = on(0.5, i === 0 ? 0.3 : 0.28);
    if (i === 0) for (const e of [-14, 14]) pane(P, wx + e, wy, 18, wh, { arch: trade !== 'hats', C: PLASTER.cream, seed: i + e });
    else pane(P, wx, wy, 26, wh, { arch: true, C: PLASTER.cream, seed: i + 4, box: COLS });
    lx = nx;
  });
  // the flat roof: boards on a cornice
  course(P, -W - 2, -h, w + 4, 8, WOOD);
  brackets(P, -W + 2, W - 2, -h + 8, { C: WOOD, gap: 21, w: 6.4 });
}, SOFT);
// what stands on a roof, behind you as you pass: `trade`'s own chimney; its foot at (0, 0)
export const FLUE = { hats: -50, cheese: -40, yours: -42 };
export const chimney = (trade) => piece(`cb:chimney:${trade}`, [-22, -54, 22, SNUG], (P) => {
  if (trade === 'hats') {
    // a top hat nobody could fit, so it keeps the rain out of the flue
    wall(P, rect(-9, -16, 18, 16 + SNUG), [-9, -16, 9, SNUG], { seed: 3, h: 10, w: 12 });
    P.add(poly(cr([[-12, -20], [-15, -44], [-13, -47], [13, -47], [15, -44], [12, -20]], true, 3)), lin(-14, 0, 14, 0, [[0, '#8878c0'], [0.35, '#5a4a8c'], [1, '#5f4671']]), true, { lw: 2 });
    P.detail(poly([[-12.4, -26], [12.4, -26], [12, -20], [-12, -20]]), '#e0688c');
    P.add(ell(0, -19, 20, 4.6), lin(0, -23, 0, -15, [[0, '#7464ac'], [1, '#644b76']]), true, { lw: 1.9 });
    P.detail(ell(0, -46.2, 12, 2.2), '#513a5b');
    P.stroke([[-9, -42], [-8, -29]], rgba('#ffffff', 0.5), 2.2);
  } else if (trade === 'cheese') {
    // a wheel of it on end, with a wedge gone: the smoke comes out of the gap
    wall(P, rect(-10, -12, 20, 12 + SNUG), [-10, -12, 10, SNUG], { seed: 6, h: 10, w: 12 });
    const c = new Path2D();
    c.moveTo(0, -27);
    c.arc(0, -27, 17, -0.95, -0.95 - TAU + 0.75, true);
    c.closePath();
    P.add(c, rad(-5, -33, 26, [[0, '#fff2a8'], [0.6, '#ffce54'], [1, '#e89a3c']]), true, { lw: 2 });
    for (const [x, y, r] of [[-8, -32, 3], [5, -19, 2.6]]) P.detail(ell(x, y, r, r), '#d08838');
  } else {
    wall(P, rect(-9, -26, 18, 26 + SNUG), [-9, -26, 9, SNUG], { seed: 5, h: 10, w: 12 });
    course(P, -12, -30, 24, 6);
    stack(P, 0, -30, 9, 3, { C: BRONZE, h: 4 });
  }
}, SOFT);
// the sign that hangs out over each shop: a board with the thing itself on it; (0, 0) its ring
export const shopsign = (trade) => piece(`cb:shopsign:${trade}`, [-17, -4, 17, 32], (P) => {
  for (const s of [-1, 1]) P.stroke([[0, 0], [s * 8, 7]], IRON[4], 1.6);
  const b = P.add(ell(0, 17, 13.6, 12.4), lin(0, 5, 0, 30, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9 });
  P.items.push({ path: ell(0, 17, 11, 9.8), line: false, strokeOnly: rgba(GOLD[1], 0.95), slw: 1.3 });
  if (trade === 'cheese') P.add(poly([[-7, 21], [8, 21], [8, 12]]), '#ffdc60', true, { lw: 1.4, clip: b });
  else if (trade === 'hats') {
    P.add(poly([[-4, 20], [-5, 10], [5, 10], [4, 20]]), '#5a4a8c', true, { lw: 1.3 });
    P.add(ell(0, 20.4, 8, 2), '#5a4a8c', true, { lw: 1.3 });
    P.stroke([[-4, 17.6], [4, 17.6]], '#e0688c', 2);
  } else P.stroke(cr([[0, 23], [-6, 17], [-5, 12.6], [0, 14], [5, 12.6], [6, 17], [0, 23]], false, 5), '#e0688c', 2.2);
}, SOFT);
// An awning: (0, 0) the middle of its rail, where you land on it; `w` across
const CLOTH = { butter: [PLASTER.butter[0], '#f8b850', '#e08838', PLASTER.butter[3], PLASTER.butter[4]], rose: ['#ffd8d0', '#f0707c', '#c84868', '#8a2c50', '#6e3f5e'], teal: ['#d0fff0', '#4cb4a4', '#2e8490', '#205a70', '#4d506a'] };
export const awning = (w, c) => piece(`cb:awning:${w}:${c}`, [-w / 2 - 6, -7, w / 2 + 6, 32], (P) => {
  awningCloth(P, -w / 2, w / 2, 0.5, 18, [CLOTH[c] ?? CLOTH.rose, PLASTER.cream], { n: 7 });
  beam(P, [[-w / 2 + 2, 0], [w / 2 - 2, 0]], 4.6, WOOD, { lw: 1.6, grain: false });
  for (const s of [-1, 1]) P.add(ell(s * (w / 2 - 1), 0, 3, 3), GOLD[1], true, { lw: 1.3 });
}, SOFT);
// the cat that has been minding the empty shop until somebody rents it
export const cat = (awake) => piece(`cb:cat:${awake}`, [-18, -20, 20, 4], (P) => {
  const C = ['#fff0d0', '#f4b068', '#d07c48', '#8a4838', '#6e4459'];
  P.add(smooth([[-13, 0], [-14, -6], [-7, -11], [3, -11.6], [12, -8], [14, -2], [11, 1], [-9, 1]], 5), lin(0, -12, 0, 1, [[0, mixHex(C[1], C[0], 0.4)], [1, mixHex(C[1], C[2], 0.5)]]), true, { lw: 1.6 });
  for (const x of [1, 5, 9]) P.stroke(cr([[x, -11], [x + 1.6, -7.6]], false, 2), C[2], 1.7);
  P.add(poly([[-13.6, -10], [-13.4, -16.4], [-9.4, -13]]), C[1], true, { lw: 1.4 });
  P.add(poly([[-5, -13], [-1.6, -16.4], [-1.4, -10]]), C[1], true, { lw: 1.4 });
  P.add(smooth([[-14.6, -6], [-13, -12], [-7, -13.8], [-1.4, -11], [-0.6, -5], [-4, -1.4], [-11, -1.4]], 5), lin(0, -14, 0, -1, [[0, mixHex(C[1], C[0], 0.5)], [1, C[1]]]), true, { lw: 1.6 });
  P.detail(ell(-7.6, -4.4, 3.8, 2.4), C[0]);
  for (const x of [-11, -4.6]) if (awake) {
    P.detail(ell(x, -7.6, 1.5, 1.9), '#6e4459');
    P.detail(ell(x - 0.4, -8.3, 0.6, 0.7), '#ffffff');
  } else P.stroke(cr([[x - 1.8, -7.6], [x, -6.4], [x + 1.8, -7.6]], false, 3), '#6e4459', 1.1);
  P.detail(poly([[-8.6, -6], [-6.6, -6], [-7.6, -4.9]]), '#c8586c');
}, SOFT);

// ---------- the Trade Hall ----------
const BRASS = ['#fff0a8', '#f2bc4a', '#c8822e', '#7c4a2c', '#684454'];
export const TILL = { slit: [-50, -113, 100, 24], drawer: [-62, -33, 124, 27], bell: [50, -8], crank: [72, -52], inlet: [-70, -92], outlet: [70, -92] };
const KEYC = [GOLD, SILVER, BRONZE];
const cup = (x, y, r) => {
  const p = new Path2D();
  p.moveTo(x - r, y - 3);
  p.lineTo(x + r, y - 3);
  p.quadraticCurveTo(x + r, y + 7, x, y + 7);
  p.quadraticCurveTo(x - r, y + 7, x - r, y - 3);
  p.closePath();
  return p;
};
// a cash register as big as a house, `h` up to its flat top
export const till = (h) => piece(`cb:till:${h}`, [-84, -h - 12, 84, SNUG], (P) => {
  const B = BRASS;
  // the body, swelling out at the bottom like a good armchair
  const s = poly(cr([[-58, -h + 4], [58, -h + 4], [62, -h + 14], [60, -92], [66, -76], [71, -40], [72, SNUG], [-72, SNUG], [-71, -40], [-66, -76], [-60, -92], [-62, -h + 14]], true, 3));
  P.add(s, lin(-72, 0, 72, 0, [[0, mixHex(B[1], B[0], 0.5)], [0.3, B[1]], [0.7, B[2]], [1, B[3]]]), true, { lw: 2.5 });
  // engraved scrolls down its cheeks
  for (const q of [-1, 1]) for (const [x, y, r] of [[58, -64, 7], [61, -49, 5.6]]) {
    const l = [];
    for (let k = 0; k <= 18; k++) {
      const a = (k / 18) * TAU * 1.3 + 1;
      l.push([q * (x + Math.cos(a) * r * (1 - k / 22)), y + Math.sin(a) * r * (1 - k / 22)]);
    }
    P.stroke(l, rgba(B[4], 0.6), 1.5, { clip: s });
    P.stroke(l.map(([a, b]) => [a + 0.9, b + 0.9]), rgba(B[0], 0.7), 0.9, { clip: s });
  }
  // its keys, three rows on a slope
  P.add(poly([[-46, -87], [46, -87], [52, -38], [-52, -38]]), lin(0, -86, 0, -38, [[0, '#764e6a'], [1, '#7c4858']]), true, { lw: 1.9 });
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
    const y = -78 + r * 15.4;
    const x = (k - 2.5) * (15 + r * 1.2);
    P.detail(soft(x - 2, y, 4, 9, 1), IRON[3]);
    const M = KEYC[(k + r) % 3];
    const key = P.add(ell(x, y, 6.2, 6), lin(x - 5, y - 6, x + 5, y + 6, [[0, M[0]], [0.5, M[1]], [1, M[2]]]), true, { lw: 1.2 });
    P.detail(ell(x, y + 0.4, 4.7, 4.4), mixHex(M[1], M[2], 0.35), { clip: key });
    P.detail(ell(x, y - 0.5, 4.5, 4.1), mixHex(M[1], M[0], 0.5), { clip: key });
    // (each stamped with what it's for: take away, add, equals, a cross, a tick; no pips, eighteen keys of dots are a crowd)
    const kind = (k * 2 + r * 5) % 5;
    const ink = mixHex(M[3], M[4], 0.5);
    if (kind < 3) {
      for (const d of kind === 2 ? [-1.3, 1.3] : [0]) P.stroke([[x - 2.1, y - 0.5 + d], [x + 2.1, y - 0.5 + d]], ink, 1.2);
      if (kind === 1) P.stroke([[x, y - 2.6], [x, y + 1.6]], ink, 1.2);
    }
    else if (kind === 3) for (const s2 of [-1, 1]) P.stroke([[x - 1.7, y - 0.5 - 1.7 * s2], [x + 1.7, y - 0.5 + 1.7 * s2]], ink, 1.2);
    else P.stroke([[x - 2, y - 0.6], [x - 0.6, y + 1], [x + 2.1, y - 2.2]], ink, 1.3);
  }
  // the glass over the flags (they jump up in it: index.js), the name on top
  const [gx, gy, gw, gh] = TILL.slit;
  P.add(soft(gx - 4, gy - 3, gw + 8, gh + 5, 4), B[2], true, { lw: 1.9 });
  P.add(soft(gx, gy, gw, gh - 1, 2), lin(0, gy, 0, gy + gh, [[0, '#5a4462'], [1, '#5a4c74']]), true, { lw: 1.4 });
  const b = P.add(soft(-59, -h + 8, 118, 22, 4), lin(0, -h + 8, 0, -h + 30, [[0, PLASTER.teal[2]], [0.35, PLASTER.teal[3]], [1, PLASTER.teal[4]]]), true, { lw: 1.9 });
  P.stroke([[-54, -h + 10.4], [54, -h + 10.4]], rgba('#ffffff', 0.5), 1.3, { clip: b });
  coinWord(P, 'TRADE HALL', 0, -h + 19, 5.9, { seed: 5, jig: 0.5 });
  // the flat lid you can stand on
  P.add(soft(-73, -h, 146, 8, 3), lin(0, -h, 0, -h + 8, [[0, B[0]], [0.5, B[1]], [1, B[2]]]), true, { lw: 1.9 });
  // the hole its drawer lives in
  const [dx, dy, dw, dh] = TILL.drawer;
  P.add(soft(dx - 2, dy - 2, dw + 4, dh + 4, 3), '#684454', true, { lw: 1.4 });
  course(P, -75, -3, 150, 8, B);
  // where the wires come in
  for (const q of [-1, 1]) {
    P.add(soft(q * 64 - 8, -101, 16, 17, 4), B[1], true, { lw: 1.7 });
    P.detail(ell(q * 68, -92, 3.6, 5), '#684454');
  }
}, SOFT);
export const drawer = () => piece('cb:drawer', [-68, -4, 68, 34], (P) => {
  const [, , w, h] = TILL.drawer;
  const s = P.add(soft(-w / 2, 0, w, h, 3), lin(0, 0, 0, h, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 2 });
  for (const y of [9, 18]) P.stroke(cr([[-w / 2 + 6, y], [0, y + 1.6], [w / 2 - 6, y]], false, 4), rgba(WOOD[3], 0.5), 1.1, { clip: s });
  P.items.push({ path: soft(-w / 2 + 4, 4, w - 8, h - 8, 2), line: false, strokeOnly: rgba(BRASS[2], 0.9), slw: 1.5 });
  P.add(cup(0, 13, 12), lin(0, 8, 0, 20, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.6 });
}, SOFT);
// what's in the drawer when it rolls open: compartments, heaped
export const takings = () => piece('cb:takings', [-64, -20, 64, 8], (P) => {
  const tray = P.add(poly([[-52, -10], [52, -10], [60, 4], [-60, 4]]), '#77495e', true, { lw: 1.7 });
  for (let k = 0; k < 34; k++) {
    const u = k / 33;
    const C = u < 0.28 ? BRONZE : u < 0.6 ? GOLD : u < 0.8 ? SILVER : GOLD;
    const x = -50 + 100 * u;
    const y = -5 - 7 * Math.abs(Math.sin(u * Math.PI * 4)) * hash(k) - 2 * (k % 2);
    P.add(ell(x, y, 5, 3.4, (hash(k) - 0.5) * 0.6), lin(0, y - 4, 0, y + 4, [[0, C[0]], [0.5, C[1]], [1, C[2]]]), true, { lw: 1.1 });
  }
  for (const x of [-22, 10, 32]) P.stroke([[x * 0.92, -11], [x, 4]], '#8a4c50', 2.6, { clip: tray });
}, SOFT);
export const bell = () => piece('cb:bell', [-13, -14, 13, 8], (P) => {
  P.add(poly(cr([[-10, 2], [-7, -6], [0, -10], [7, -6], [10, 2]], true, 4)), lin(-10, 0, 10, 0, [[0, SILVER[0]], [0.4, SILVER[1]], [1, SILVER[2]]]), true, { lw: 1.8 });
  P.add(soft(-11.5, 1, 23, 4, 1.6), SILVER[2], true, { lw: 1.4 });
  P.add(ell(0, -10.4, 2, 2), GOLD[1], true, { lw: 1.1 });
  P.stroke(cr([[-6.4, -1], [-4.4, -5.4], [-1.6, -7.4]], false, 3), rgba('#ffffff', 0.95), 1.6);
}, SOFT);
export const crank = () => piece('cb:crank', [-9, -9, 12, 34], (P) => {
  beam(P, [[0, 0], [3, 24]], 5, IRON, { grain: false });
  coin(P, 0, 0, 6, { C: GOLD, lw: 1.4, mill: false });
  P.add(soft(-2, 22, 10, 9, 4), PLASTER.wine[1], true, { lw: 1.5 });
}, SOFT);
// a flag in the till's window, `k` what it says
export const tillflag = (k) => piece(`cb:tillflag:${k}`, [-10, -22, 10, 3], (P) => {
  P.add(soft(-8.4, -20, 16.8, 18, 2), '#fff8e4', true, { lw: 1.4 });
  if (k === 0) coin(P, 0, -11, 5.6, { lw: 1.1, mill: false });
  if (k === 1) P.add(poly([[-6, -7], [6, -7], [6, -14]]), '#ffce50', true, { lw: 1.2 });
  if (k === 2) {
    P.add(poly([[-3.4, -8], [-4, -16], [4, -16], [3.4, -8]]), '#5a4a8c', true, { lw: 1.1 });
    P.add(ell(0, -7.6, 6.4, 1.6), '#5a4a8c', true, { lw: 1.1 });
  }
  if (k === 3) stack(P, 0, -5, 9, 3, { C: SILVER, h: 3.4, lw: 1 });
  if (k === 4) P.detail(smooth([[0, -6], [-5.6, -11], [-5, -15.4], [0, -13.6], [5, -15.4], [5.6, -11]], 4), '#e0587c');
}, SOFT);
// one of the little brass cups that run along the wires: (0, 0) the wire
export const cashcup = () => piece('cb:cashcup', [-9, -6, 9, 17], (P) => {
  for (const s of [-1, 1]) coin(P, s * 4, -0.4, 2.7, { C: IRON, lw: 1, mill: false });
  P.stroke([[-4, 0], [0, 6], [4, 0]], IRON[4], 1.6);
  P.add(cup(0, 8, 6), lin(-6, 0, 6, 0, [[0, GOLD[0]], [0.4, GOLD[1]], [1, GOLD[2]]]), true, { lw: 1.5 });
  P.add(soft(-6.6, 3.6, 13.2, 3, 1.4), GOLD[0], true, { lw: 1.2 });
}, SOFT);
