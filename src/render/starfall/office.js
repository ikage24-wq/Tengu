// The sorting office, where the stars that land get looked at, weighed and put away: the great chest of drawers, its shelves
// and pulled-out drawers, the deck at the top, the net for the ones that miss; and the things people have left about.
import { pc, poly, ell, lin, rad, rgba, cr, ribbon, rnd, soft, bar, limb, swell, starOn, brassRod, knob, pane, TEAL, PLUM, BRASS, DARK, MOON, STARRY, TAU } from './paint.js';
import { starWord } from './letters.js';

const WOOD = ['#ffe6cc', '#e6b99c', '#bd8a84', '#8d6274'];

// ---------- the chest ----------
// its front, a stretch at a time: big drawers, each with a crescent to pull it by; here and there one's not quite shut, and
// what's in it shines out
export const CHESTSTEP = 170;
// (three rows to a stretch, 162 high between them)
const ROWS = [[48, [0.5, 0.5]], [66, [1]], [48, [0.62, 0.38]], [60, [0.38, 0.62]], [44, [1]], [58, [0.5, 0.5]], [44, [0.4, 0.6]], [54, [0.6, 0.4]], [64, [1]]];
const chestH = (L, i) => Math.min(CHESTSTEP, L.CHEST.bottom - L.CHEST.top - i * CHESTSTEP);
function slotsOf(L, i) {
  const [w, h] = [L.CHEST.x1 - L.CHEST.x0, chestH(L, i)];
  const top = L.CHEST.top + i * CHESTSTEP;
  const out = [];
  let y = 6;
  let k = i * 3;
  while (y < h - 18) {
    const [rh, parts] = ROWS[k % ROWS.length];
    const hh = Math.min(rh, h - y - 2);
    let x = 12;
    for (const [j, u] of parts.entries()) {
      const s = i * 31 + k * 7 + j;
      const dw = (w - 24) * u;
      // (behind a drawer that's been pulled right out: shut, and no knob to peep out from under it)
      const under = L.DRAWERS.some((d) => !d.tray && d.x0 - L.CHEST.x0 < x + dw - 3 && d.x1 - L.CHEST.x0 > x + 3 && d.y - top < y + hh && d.y + 25 - top > y);
      out.push({ x, y, dw, hh, under, ajar: !under && rnd(s * 1.7) > 0.8, s });
      x += (w - 24) * u;
    }
    y += hh;
    k += 1;
  }
  return out;
}
// the drawers that have been left open a crack, down the whole chest (world places): what's in them shows
const AJAR = new WeakMap();
export function ajarOf(L) {
  let a = AJAR.get(L);
  if (!a) {
    a = [];
    for (let i = 0; L.CHEST.top + i * CHESTSTEP < L.CHEST.bottom; i++) for (const q of slotsOf(L, i)) if (q.ajar) a.push({ x: L.CHEST.x0 + q.x + q.dw / 2, y: L.CHEST.top + i * CHESTSTEP + q.y + 4, w: q.dw, s: q.s });
    AJAR.set(L, a);
  }
  return a;
}
export const chestPiece = (L, i) => pc(`chest${i}:${L.id}`, [-14, -20, L.CHEST.x1 - L.CHEST.x0 + 14, CHESTSTEP + 2], (P) => {
  const w = L.CHEST.x1 - L.CHEST.x0;
  const h = chestH(L, i);
  const clip = poly([[-14, i ? 0 : -20], [w + 14, i ? 0 : -20], [w + 14, h + 1], [-14, h + 1]]);
  P.add(poly([[0, -6], [w, -6], [w, h + 8], [0, h + 8]]), lin(0, 0, w, 0, [[0, '#6f9fb4'], [0.3, '#5f8eaa'], [1, '#43668f']]), true, { lw: 1.8, clip, lineClip: clip });
  P.detail(bar(0, -6, 7, h + 8, 0.2), 'rgba(196,232,234,0.4)', { clip });
  P.detail(bar(w - 8, -6, w, h + 8, 0.2), 'rgba(44,48,104,0.3)', { clip });
  for (const { x, y, dw, hh, ajar, under } of slotsOf(L, i)) {
    if (ajar) {
      P.detail(bar(x + 2, y, x + dw - 4, y + 7, 1), '#2f3470');
      P.detail(ell(x + dw / 2, y + 5, dw * 0.3, 6), rad(x + dw / 2, y + 5, dw * 0.3, [[0, 'rgba(255,240,178,0.95)'], [1, 'rgba(255,226,150,0)']]));
    }
    const q = bar(x + 1.4, y + (ajar ? 5 : 0), x + dw - 1.4, y + hh - 3, 2.4);
    P.detail(q, lin(x, y, x + dw * 0.5, y + hh, [[0, '#8fbcc6'], [0.5, '#76a5b8'], [1, '#5c88a8']]));
    P.detail(bar(x + 2.4, y + (ajar ? 6 : 1), x + dw - 3, y + (ajar ? 7.4 : 2.4), 0.6), 'rgba(224,246,240,0.55)');
    if (under) continue;
    // (a panel let into its front, and a brass crescent on its back for a handle)
    const [cx, cy] = [x + dw / 2, y + hh * 0.5 + (ajar ? 3 : 0)];
    P.detail(bar(x + 8, y + 9 + (ajar ? 4 : 0), x + dw - 8, y + hh - 9, 4), 'rgba(52,86,134,0.16)');
    const moon = (o) => poly([...Array.from({ length: 13 }, (_, k) => [cx - 10 * Math.cos((k / 12) * Math.PI), cy + o + 8 * Math.sin((k / 12) * Math.PI)]), ...Array.from({ length: 11 }, (_, k) => [cx + 10 * Math.cos(((k + 1) / 12) * Math.PI), cy + o + 2.6 * Math.sin(((k + 1) / 12) * Math.PI)])]);
    P.detail(moon(-0.6), 'rgba(40,46,100,0.3)');
    P.detail(moon(-2.4), lin(cx, cy - 4, cx, cy + 7, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]));
  }
  if (i === 0) P.add(bar(-9, -14, w + 9, -4, 3), lin(0, -14, 0, -4, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.6 });
});

// a drawer pulled right out: its front, and its inside just showing over the edge you stand on
export const drawerPiece = (L, d, i) => pc(`drawer${i}:${L.id}`, [-5, -4, d.x1 - d.x0 + 5, 30], (P) => {
  const w = d.x1 - d.x0;
  P.add(bar(0, 0, w, 25, 3), lin(0, 0, w * 0.3, 26, [[0, TEAL[0]], [0.4, TEAL[1]], [1, TEAL[2]]]), true, { lw: 1.8 });
  P.detail(bar(1.4, 1, w - 1.4, 5, 1.6), 'rgba(255,255,255,0.6)');
  P.detail(bar(7, 8, w - 7, 21, 2), 'rgba(52,104,136,0.22)');
  P.add(bar(w / 2 - 12, 10.4, w / 2 + 12, 18, 1.4), lin(0, 10, 0, 18, [[0, '#fffaf0'], [1, '#e2d6e6']]), true, { lw: 1.1, lc: '#9a7a78' });
  // (what it's for, by the only thing that matters: how big they are)
  starOn(P, w / 2, 14.4, 2.2 + (i % 3) * 0.7, i, ['#ffe9a8', '#f3bd62', '#d98f55'], false);
  knob(P, w / 2 - 20, 14.4, 2.6);
  knob(P, w / 2 + 20, 14.4, 2.6);
});
// a tray let down on threads, where there's no chest to pull out of
export const trayPiece = (L, d, i) => pc(`tray${i}:${L.id}`, [-5, -4, d.x1 - d.x0 + 5, 24], (P) => {
  const w = d.x1 - d.x0;
  P.add(poly(cr([[0, 0], [w, 0], [w - 1, 7], [w - 12, 17], [w * 0.5, 19], [12, 17], [1, 7]], true, 5)), lin(0, 0, 0, 19, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.7 });
  P.detail(bar(3, 0.6, w - 3, 4, 1.6), 'rgba(255,255,240,0.75)');
});

// a shelf: a thick plank off the chest, a strut under its far end
export const shelfPiece = (L, f, i) => {
  const w = f.x1 - f.x0;
  const east = f.x0 > L.CHEST.x0;
  return pc(`shelf${i}:${L.id}`, [-14, -4, w + 14, 64], (P) => {
    const s = east ? 1 : -1;
    const root = east ? 8 : w - 8;
    brassRod(P, cr([[root, 56], [root + s * 22, 46], [root + s * w * 0.32, 22], [root + s * w * 0.54, 12]], false, 6), 5.4);
    knob(P, root, 55, 4.6);
    const b = P.add(bar(east ? -12 : 0, 0, east ? w : w + 12, 14, 3), lin(0, 0, 0, 14, [[0, WOOD[0]], [0.36, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9 });
    P.detail(bar(2, 1, w - 2, 4, 1.4), 'rgba(255,250,236,0.7)');
    for (let k = 0; k < 3; k++) {
      const x = w * (0.2 + 0.3 * k + 0.1 * rnd(i + k * 2));
      P.detail(swell([[x, 8], [x + 22, 9 + rnd(k + i)], [x + 46, 8]], 1.4, 6), 'rgba(141,98,116,0.5)', { clip: b });
    }
    // a lip of teal along its end
    P.detail(bar(east ? w - 8 : 1, 1.2, east ? w - 1 : 8, 13, 2), TEAL[1]);
  });
};
// the low cabinet on the dust
export const cabinetPiece = (L) => {
  const w = L.CABINET.x1 - L.CABINET.x0;
  const h = L.GY - L.CABINET.y;
  return pc(`cabinet:${L.id}`, [-10, -6, w + 10, h + 10], (P) => {
    for (const x of [16, w - 16]) P.add(soft([[x - 9, h - 14], [x + 9, h - 14], [x + 7, h + 6], [x - 7, h + 6]], 4), WOOD[2], true, { lw: 1.6 });
    P.add(bar(4, 8, w - 4, h - 8, 4), lin(0, 0, w, 0, [[0, TEAL[1]], [0.4, TEAL[2]], [1, TEAL[3]]]), true, { lw: 2 });
    // two doors with glass in, and what came in this morning behind it
    for (const [x0, x1, s] of [[16, w / 2 - 5, 1], [w / 2 + 5, w - 16, 2]]) {
      P.detail(bar(x0, 16, x1, h - 16, 4), 'rgba(214,244,236,0.5)');
      const g = bar(x0 + 5, 21, x1 - 5, h - 21, 3);
      P.detail(g, lin(x0, 20, x1, h - 20, [[0, '#59639f'], [1, '#353b7c']]));
      for (let k = 0; k < 5; k++) starOn(P, x0 + 18 + k * 19 + 5 * rnd(k + s), h - 25 - 2 * rnd(k * 3 + s) - (k === 2 ? 7 : 0), 4.6 + 3 * rnd(k * 2 + s), k + s, [STARRY, ['#fff4ee', '#ffc9c0', '#e89aa8'], ['#f2fbff', '#bfdcff', '#8fa8e6']][(k + s) % 3], false);
      P.detail(poly([[x0 + 5, 21], [x0 + 36, 21], [x0 + 18, h - 21], [x0 + 5, h - 21]]), 'rgba(226,246,255,0.2)', { clip: g });
      knob(P, s === 1 ? x1 - 1 : x0 + 1, h / 2, 2.8);
    }
    P.add(bar(-4, 0, w + 4, 10, 3), lin(0, 0, 0, 10, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9 });
    P.detail(bar(0, 1, w, 3.6, 1.2), 'rgba(255,250,236,0.7)');
  });
};
export const deckPiece = (L) => {
  const w = L.DECK.x1 - L.DECK.x0;
  const back = L.CHEST ? L.CHEST.x1 - L.DECK.x0 : 0;
  return pc(`deck:${L.id}`, [back - 10, -4, w + 12, 150], (P) => {
    // a long beam out from the top of the chest, and a strut back to it
    brassRod(P, cr([[back + 2, 140], [back + 70, 112], [w * 0.3, 60], [w * 0.52, 22]], false, 6), 9, { lw: 1.8 });
    knob(P, back + 5, 138, 8);
    P.add(bar(back, 44, w * 0.34, 56, 3), lin(0, 44, 0, 56, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.add(bar(2, 12, w - 4, 26, 3), lin(0, 12, 0, 26, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.8 });
    P.add(bar(-4, 0, w + 6, 13, 3), lin(0, 0, 0, 13, [[0, WOOD[0]], [0.4, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.9 });
    for (let x = 30; x < w - 10; x += 36 + 12 * rnd(x)) P.detail(bar(x, 1, x + 1.4, 12, 0.4), 'rgba(141,98,116,0.55)');
    P.detail(bar(-2, 1, w + 4, 3.8, 1.2), 'rgba(255,250,236,0.7)');
    // its end's painted, where you step off
    for (let k = 0; k < 3; k++) P.detail(poly([[w + 2 - k * 14, 1.6], [w - 5 - k * 14, 1.6], [w - 11 - k * 14, 12], [w - 4 - k * 14, 12]]), rgba(BRASS[1], 0.95));
  });
};

// ---------- the net ----------
export const netPostPiece = (h) => pc(`netpost:${h}`, [-10, -h - 16, 10, 8], (P) => {
  P.add(limb([[0, 6], [1, -h * 0.5], [0, -h - 4]], 8, 6), lin(-4, 0, 4, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.7 });
  for (const y of [-h * 0.3, -h * 0.64]) P.detail(bar(-4, y, 4, y + 5, 1), rgba(PLUM[1], 0.9));
  knob(P, 0, -h - 7, 5.6);
});
// its mesh, hung from y 0: `w` wide; it's stretched and let go live
export const meshPiece = (w) => pc(`mesh:${w}`, [-8, -5, w + 8, 46], (P) => {
  const dip = (x) => 34 * Math.sin((Math.PI * x) / w) ** 0.75;
  const N = 7; // (few and wide: a net that reads as threads and not as holes)
  const at = (u, v) => [u * w + (0.5 - u) * 34 * v, dip(u * w) * v];
  const bag = poly([[0, 0], ...Array.from({ length: 25 }, (_, i) => at(i / 24, 1)), [w, 0]]);
  P.detail(bag, 'rgba(214,220,255,0.2)');
  for (let i = -3; i <= N + 3; i++) for (const s of [1, -1]) {
    const line = Array.from({ length: 7 }, (_, k) => at((i + s * (k / 6) * 1.5) / N, k / 6)).filter(([x]) => x >= 1 && x <= w - 1);
    if (line.length > 1) P.stroke(line, 'rgba(236,236,255,0.55)', 1.2, { clip: bag });
  }
  P.add(poly(ribbon(Array.from({ length: 13 }, (_, i) => at(i / 12, 1)), () => 2.4, { n: 4 })), '#cfc6ee', true, { lw: 1.2 });
  P.add(bar(-5, -3, w + 5, 3, 3), lin(0, -3, 0, 3, [[0, '#fff0d8'], [0.5, '#f0c0a8'], [1, '#c98a92']]), true, { lw: 1.7 });
  for (let i = 0; i < 9; i++) P.detail(bar(8 + i * ((w - 22) / 8), -3, 14 + i * ((w - 22) / 8), 3, 0.8), rgba(i % 2 ? '#ffffff' : PLUM[1], 0.75));
});

// ---------- what's been left about ----------
export const deskPiece = () => pc('desk', [-44, -52, 44, 8], (P) => {
  for (const x of [-31, 31]) P.add(limb([[x, -22], [x + Math.sign(x) * 2, -8], [x + Math.sign(x) * 5, 6]], 8, 6), WOOD[2], true, { lw: 1.6 });
  P.add(bar(-34, -27, 34, -14, 2), lin(0, -27, 0, -14, [[0, TEAL[1]], [1, TEAL[2]]]), true, { lw: 1.7 });
  for (const x of [-16, 16]) knob(P, x, -20.6, 2.2);
  P.add(bar(-40, -33, 40, -26, 3), lin(0, -33, 0, -26, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
  P.detail(bar(-38, -32.2, 38, -30.4, 0.8), 'rgba(255,250,236,0.75)');
  // the ones still to do, in a heap
  for (const [x, y, r, c] of [[-31, -36.6, 5, 0], [-21, -36, 4.4, 1], [-26, -42, 4.6, 2]]) starOn(P, x, y, r, x, [STARRY, ['#fff4ee', '#ffc9c0', '#e89aa8'], ['#f2fbff', '#bfdcff', '#8fa8e6']][c]);
});
export const scalePiece = () => pc('scale', [-24, -6, 24, 4], (P) => {
  P.add(poly(ribbon([[-20, 0], [-9, -3], [0, -1], [9, -3], [20, 0]], (u) => 2.2 + 1.4 * Math.sin(Math.PI * u), { n: 5 })), lin(0, -4, 0, 3, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  knob(P, 0, -1, 2.6);
});
export const scalePostPiece = () => pc('scalepost', [-8, -34, 8, 2], (P) => {
  P.add(soft([[-7, 1], [-3, -3], [-1.8, -12], [-1.4, -30], [1.4, -30], [1.8, -12], [3, -3], [7, 1]], 4), lin(-4, 0, 4, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
});
export const panPiece = () => pc('pan', [-10, -1, 10, 8], (P) => {
  P.add(poly(cr([[-9, 0], [9, 0], [6, 5], [0, 6.6], [-6, 5]], true, 5)), lin(-8, 0, 8, 6, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.2 });
});
// a star by itself: `c` which sort. (Drawn live in the jars, the pans, the air.)
export const SORTS = [STARRY, ['#fff4ee', '#ffc9c0', '#e89aa8'], ['#f2fbff', '#bfdcff', '#8fa8e6'], ['#effff2', '#bdeccc', '#86c4b8']];
export const loosePiece = (c) => pc(`loose${c}`, [-12, -12, 12, 12], (P) => {
  P.detail(ell(0, 0, 12, 12), rad(0, 0, 12, [[0, rgba(SORTS[c][1], 0.55)], [1, rgba(SORTS[c][1], 0)]]));
  starOn(P, 0, 0, 7, 0, SORTS[c]);
});
// [x, how wide, how tall, which sort] on the shelf, left to right
export const JARS = [[-27, 22, 30, 1], [1, 26, 44, 0], [28, 20, 24, 2]];
export const jarPiece = (i) => pc(`jar${i}`, [-18, -60, 18, 6], (P) => {
  const [, w, h] = JARS[i];
  const r = w / 2;
  const g = poly(cr([[-r, 4], [-r - 0.6, -h * 0.5], [-r, -h + 7], [-r + 5, -h], [r - 5, -h], [r, -h + 7], [r + 0.6, -h * 0.5], [r, 4]], false, 5));
  P.add(g, lin(-r, 0, r, 0, [[0, 'rgba(226,240,255,0.62)'], [0.3, 'rgba(186,204,246,0.34)'], [0.75, 'rgba(176,192,240,0.4)'], [1, 'rgba(150,164,224,0.7)']]), true, { lw: 1.6, lc: '#8390c8' });
  P.detail(swell([[-r + 4, -4], [-r + 3.4, -h * 0.5], [-r + 5, -h + 8]], 2.6), 'rgba(255,255,255,0.85)');
  P.add(bar(-r + 2, -h - 8, r - 2, -h + 1, 2.4), lin(-r, 0, r, 0, [[0, PLUM[0]], [0.5, PLUM[1]], [1, PLUM[2]]]), true, { lw: 1.5 });
  P.detail(bar(-r + 4, -h - 6.6, r - 4, -h - 4.8, 0.8), 'rgba(255,246,252,0.6)');
});
export const scopeStandPiece = () => pc('scopestand', [-24, -40, 24, 8], (P) => {
  for (const x of [-17, 17, 2]) P.add(limb([[x * 0.1, -34], [x * 0.6, -14], [x, 6]], 4.4, 3.4), lin(-16, 0, 16, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.5 });
  knob(P, 0, -35, 4.6);
});
// its barrel, pointing along +x, held at its middle
export const barrelPiece = () => pc('barrel', [-30, -11, 38, 11], (P) => {
  P.add(bar(-26, -3.6, -10, 3.6, 1.6), lin(0, -4, 0, 4, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.5 });
  P.add(poly(cr([[-13, -5], [10, -6.4], [10, 6.4], [-13, 5]], true, 2)), lin(0, -6, 0, 6, [[0, PLUM[0]], [0.45, PLUM[1]], [1, PLUM[2]]]), true, { lw: 1.6 });
  P.add(poly(cr([[8, -7], [31, -9], [31, 9], [8, 7]], true, 2)), lin(0, -9, 0, 9, [[0, PLUM[0]], [0.45, PLUM[1]], [1, PLUM[2]]]), true, { lw: 1.6 });
  for (const [x, h] of [[-12, 5.4], [9, 7.6], [30, 9.6]]) P.add(bar(x - 2, -h, x + 2, h, 1.2), lin(0, -h, 0, h, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  P.detail(ell(32.6, 0, 1.8, 7), '#cfe6ff');
});
// the pots of paint: one of light, one of night, a brush across each
export const bucketsPiece = () => pc('buckets', [-34, -46, 34, 8], (P) => {
  for (const [x, w, h, c, word] of [[-15, 25, 27, [MOON[0], MOON[1], MOON[2]], 'LIGHT'], [16, 25, 24, [DARK[0], DARK[1], DARK[2]], 'DARK']]) {
    const r = w / 2;
    P.add(poly([[x - r, -h], [x + r, -h], [x + r - 3, 2], [x + r - 4.4, 4], [x - r + 4.4, 4], [x - r + 3, 2]]), lin(x - r, 0, x + r, 0, [[0, '#f6f2ff'], [0.4, '#cfc8ea'], [1, '#958cc4']]), true, { lw: 1.7 });
    P.add(ell(x, -h, r + 0.6, 4), lin(0, -h - 4, 0, -h + 4, [[0, c[1]], [1, c[0]]]), true, { lw: 1.5, lc: '#8a7fb8' });
    P.detail(soft([[x - r + 2, -h + 1], [x - r + 9, -h + 3], [x - r + 8, -h + 13], [x - r + 5.4, -h + 16], [x - r + 3, -h + 11]]), c[1]);
    P.detail(soft([[x + 4, -h + 3], [x + 9, -h + 1.6], [x + 9, -h + 7], [x + 7, -h + 9], [x + 5, -h + 7]]), c[1]);
    P.detail(bar(x - 10, -14.6, x + 10, -3.6, 1.6), 'rgba(255,255,255,0.85)');
    starWord(P, word, x, -6, 6, { c: '#4c4290', flat: true, max: 16.5, w: 0.19 });
  }
});
export const brushPiece = (i) => pc(`brush${i}`, [-5, -34, 5, 8], (P) => {
  P.add(limb([[0, -4], [0.4, -18], [0, -31]], 3.4, 2.4), lin(-2, 0, 2, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.3 });
  P.add(bar(-3, -7, 3, -1, 1), lin(-3, 0, 3, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.1 });
  P.detail(soft([[-3.2, -1], [3.2, -1], [2.8, 5], [0, 7.4], [-2.8, 5]]), i ? DARK[1] : MOON[1]);
});
// tonight's board
export const boardPostPiece = () => pc('tonight', [-36, -76, 36, 8], (P) => {
  for (const x of [-24, 24]) P.add(limb([[x, 6], [x, -20], [x, -42]], 5, 4), lin(x - 3, 0, x + 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.6 });
  pane(P, -32, -72, 32, -22);
  starWord(P, 'TONIGHT', 0, -57, 7.6, { max: 52 });
});
// the card that hangs on it: HALF, or FULL
export const cardPiece = (full) => pc(`card${full ? 1 : 0}`, [-26, -2, 26, 26], (P) => {
  P.add(bar(-24, 0, 24, 24, 3), lin(-24, 0, 24, 24, full ? [[0, '#fffdf0'], [1, '#f6dfae']] : [[0, '#f4f0ff'], [1, '#cdc3ec']]), true, { lw: 1.4, lc: '#9a86b8' });
  P.detail(ell(-13, 12, 7, 7), full ? '#ffd98a' : '#4a4596');
  if (full) P.detail(ell(-14.6, 10, 2.6, 2), 'rgba(255,255,255,0.8)');
  else P.detail(poly([...Array.from({ length: 13 }, (_, i) => [-13 - Math.sin((i / 12) * Math.PI) * 7, 12 - Math.cos((i / 12) * Math.PI) * 7])]), '#ffe9a8');
  starWord(P, full ? 'FULL' : 'HALF', 9.4, 16, 8, { c: '#4c4290', flat: true, max: 23, w: 0.2 });
});
// the hook on the crown and the lantern's post
export const hookPiece = () => pc('hook', [-16, -86, 26, 8], (P) => {
  brassRod(P, cr([[0, 6], [0, -40], [2, -66], [12, -78], [21, -70], [18, -60]], false, 6), 5.4);
  P.add(soft([[-11, 6], [-8, -4], [0, -8], [8, -4], [11, 6]], 5), lin(-10, 0, 10, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.6 });
  knob(P, 18, -59, 3);
});
// Celeste's dream net, hung on it: a hoop of soft thread and what it's caught
export const dreamNetPiece = () => pc('dreamnet', [-22, -2, 22, 62], (P) => {
  P.stroke([[0, 0], [0, 8]], '#e6d8ff', 1.4);
  const hoop = Array.from({ length: 33 }, (_, i) => [Math.sin((i / 32) * TAU) * 17, 25 - Math.cos((i / 32) * TAU) * 17]);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * TAU;
    P.stroke([[Math.sin(a) * 17, 25 - Math.cos(a) * 17], [Math.sin(a + 1.9) * 7, 25 - Math.cos(a + 1.9) * 7], [Math.sin(a + 2.8) * 17, 25 - Math.cos(a + 2.8) * 17]], 'rgba(236,228,255,0.85)', 0.9);
  }
  P.add(poly(ribbon(hoop, () => 3, { n: 2 })), '#d4b6f0', true, { lw: 1.4 });
  for (const [x, l] of [[-9, 14], [0, 19], [9, 12]]) {
    P.stroke([[x, 40], [x, 40 + l * 0.5]], '#e6d8ff', 1);
    P.add(soft([[x - 2.4, 40 + l * 0.5], [x + 2.4, 40 + l * 0.5], [x + 2, 40 + l], [x, 43 + l], [x - 2, 40 + l]]), ['#ffd9e6', '#fff0c0', '#cfe6ff'][(x + 9) / 9], true, { lw: 1.1 });
  }
});
export const lanternPostPiece = () => pc('lanternpost', [-14, -78, 20, 8], (P) => {
  P.add(limb([[0, 6], [0, -30], [-1, -58], [6, -72], [16, -70]], 6, 3), lin(-3, 0, 3, 0, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1.7 });
  P.add(soft([[-10, 6], [-7, -3], [0, -6], [7, -3], [10, 6]], 5), lin(-9, 0, 9, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.6 });
  knob(P, 16, -70, 2.9);
});
export const LANTERN_ARM = [15, -70];
export const lanternPiece = (c = 0) => pc(`lantern${c}`, [-12, -2, 12, 30], (P) => {
  P.stroke([[0, 0], [0, 6]], BRASS[2], 1.6);
  P.add(soft([[-4, 5], [4, 5], [9, 11], [-9, 11]], 3), lin(-8, 0, 8, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.3 });
  P.add(soft([[-7, 10], [7, 10], [8.4, 18], [6, 25], [-6, 25], [-8.4, 18]], 5), rad(0, 18, 11, [[0, '#fffdf0'], [0.5, '#ffe9a2'], [1, '#f3b566']]), true, { lw: 1.4 });
  P.add(bar(-6.4, 24, 6.4, 28, 1.4), lin(-6, 0, 6, 0, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 1.2 });
});
// a work lamp hung off the ring: a wide shade
export const workLampPiece = () => pc('worklamp', [-22, -20, 22, 12], (P) => {
  P.stroke([[0, -20], [0, -9]], BRASS[3], 1.8);
  P.detail(ell(0, 5, 8, 5.6), '#fffdf0');
  P.add(poly(cr([[-19, 5], [-13, -3], [-5, -10], [5, -10], [13, -3], [19, 5]], false, 5)), lin(-18, 0, 18, 0, [[0, TEAL[0]], [0.5, TEAL[1]], [1, TEAL[2]]]), true, { lw: 1.6 });
  P.detail(swell([[-13, 1], [-8, -5], [-3, -8]], 2.4), 'rgba(255,255,255,0.7)');
});
// the painter's cradle, hung from the arc by two lines
export const cradlePiece = (w) => pc(`cradle:${w}`, [-8, -5, w + 8, 34], (P) => {
  P.add(poly(cr([[0, 0], [w, 0], [w - 4, 18], [w - 18, 25], [w / 2, 27], [18, 25], [4, 18]], true, 4)), lin(0, 0, 0, 27, [[0, PLUM[0]], [0.4, PLUM[1]], [1, PLUM[2]]]), true, { lw: 1.9 });
  P.add(bar(-3, -2, w + 3, 6, 3), lin(0, -2, 0, 6, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
  for (const [x, r] of [[26, 5], [38, 3]]) P.detail(soft([[x - r, 6], [x + r, 6], [x + r * 0.6, 11 + r], [x, 13 + r], [x - r * 0.6, 10 + r]]), r === 3 ? MOON[1] : DARK[1]);
  for (const x of [2, w - 2]) knob(P, x, 2, 3.4);
});
// a small plank for whoever's working on the moon (the painter, the two polishing it), hung on two lines
export const perchPiece = (w) => pc(`perch:${w}`, [-4, -3, w + 4, 12], (P) => {
  P.add(bar(0, 0, w, 8, 2.6), lin(0, 0, 0, 8, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.6 });
});
export { WOOD };
