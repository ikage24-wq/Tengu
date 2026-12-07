// What stands in Serpent Springs' rooms and yards (index.js places each where layout.js says), every one drawn new for
// the springs. No Rent: the Lamias live in Grandma's bathhouse and everything in it says so. The front door under
// Marlo's rent notices (and their answer), the front desk and its bell, Grandma's price board, the gift shop; the
// small baths behind their curtains (OCCUPIED), the clothes basket, the washing line's veils, the bucket stack; the
// shoe cubbies, the ping-pong table, the STAFF ONLY door; the weighing scale, the sauna cabin, the fruit milk cooler;
// the boiler's chimney, the bath tray, Lilith's rose trellis, the signs, the lanterns. (The gathering spots draw
// themselves: render/gathering.js.) Local y 0 is the floor line; whatever stands on a floor runs on below it so the
// painter can plant it.
import { TAU, poly, ell, lin, rgba, mixHex, piece, ribbon } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterWords } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';
import { EARTH, CRUST, WOOD, DARK, TILE_C, PAPER, JADE, WATER, NOREN, RED, ROSE, LEAF, BRASS, F, box, sideLit, topLit, heart, rose } from './pieces.js';

// The onsen mark: a round bowl's oval and three wisps of steam over it, in one colour.
function onsenMark(P, x, y, s, c, clip = null) {
  const o = clip ? { clip } : {};
  P.stroke(Array.from({ length: 13 }, (_, k) => [x + Math.cos(Math.PI * (k / 12)) * s, y + Math.sin(Math.PI * (k / 12)) * s * 0.62]), c, s * 0.24, o);
  for (const dx of [-0.5, 0, 0.5]) P.stroke(Array.from({ length: 7 }, (_, k) => [x + dx * s + Math.sin(k * 1.05) * s * 0.14, y - s * 0.1 - (k / 6) * s * (dx ? 0.8 : 1.05)]), c, s * 0.2, o);
}
// Whatever `fn` paints (words, mostly), turned by `an` about (x, y).
function turned(P, x, y, an, fn) {
  const before = P.items.length;
  fn();
  const mine = P.items.splice(before);
  for (const it of mine) {
    if (it.draw) {
      const d = it.draw;
      P.items.push({ ...it, draw: (ctx) => {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(an);
        ctx.translate(-x, -y);
        d(ctx);
        ctx.restore();
      } });
    } else P.items.push(it);
  }
}
// A pinned paper slip, tilted: its sheet, its words (one or two lines), a pin.
function slip(P, x, y, w, h, an, lines, style, C = [PAPER[0], PAPER[2]], pin = RED[2]) {
  const c = Math.cos(an);
  const s = Math.sin(an);
  const pt = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  const sheet = soft([pt(-w / 2, -h / 2), pt(w / 2, -h / 2), pt(w / 2, h / 2), pt(-w / 2, h / 2)], 1.6);
  P.add(sheet, lin(0, y - h / 2, 0, y + h / 2, [[0, C[0]], [1, C[1]]]), true, { lw: 0.6, lc: rgba(DARK[2], 0.6) });
  turned(P, x, y, an, () => lines.forEach((t, i) => letterWords(P, x, y + (i - (lines.length - 1) / 2) * (h / (lines.length + 0.5)) + 0.4, t, Array.isArray(style) ? style[i] : style, w - 5)));
  if (pin) P.detail(ell(...pt(0, -h / 2 + 2.4), 1.5, 1.5), pin);
}
// A little pink heart note's heart, after words: at (x, y).
const pinkHeart = (P, x, y, s = 2.6) => P.detail(heart(x, y, s), ROSE[2]);

// ---------- the front door ----------
// (its middle at 0,0; planted) Grandma's front door in the hall's west wall: two dark posts and a lintel under a little
// tiled hood, the indigo door curtain with its three onsen marks, the double doors behind. `open` false: the doors
// shut, a brass lock on them, and Marlo's rent notices pinned all over (RENT DUE, FINAL NOTICE, FINAL FINAL NOTICE,
// "please. - M.", "I've asked. - M."), a heap of them slid down by the east post, and on top, on pink paper in a
// looping hand, the Lamias' answer: no (heart). `open` true (after Spa Day): the doors stand open on the warm hall, a
// new curtain, a card: OPEN AGAIN; one pink note is left: rent? still no (heart).
export function frontDoorPiece(open) {
  return piece(`ss:frontdoor:${open ? 'o' : 's'}:${F()}`, [-58, -152, 58, 12], (P) => {
    // the doorway behind
    const way = box(-34, -118, 68, 130, 3);
    if (open) {
      P.add(way, lin(0, -118, 0, 0, [[0, '#8a5a3c'], [0.5, '#c88a54'], [1, '#e8b070']]), false);
      P.detail(ell(0, -50, 26, 50), rgba('#ffe6b0', 0.6), { clip: way, blur: 8 });
      // the doors slid open: a sliver of each at the sides
      for (const s of [-1, 1]) {
        const d = box(s < 0 ? -34 : 24, -118, 10, 130, 1.5);
        P.add(d, sideLit(s < 0 ? -34 : 24, s < 0 ? -24 : 34, WOOD, 2, 4), false, { clip: way });
      }
    } else {
      P.add(way, lin(0, -118, 0, 0, [[0, WOOD[3]], [1, WOOD[4]]]), false);
      // two doors of narrow boards, a brass lock plate across their meeting
      for (let x = -34 + 8.5; x < 34; x += 8.5) P.stroke([[x, -118], [x, 10]], rgba(WOOD[5], 0.4), 0.8, { clip: way });
      P.stroke([[0, -118], [0, 10]], rgba(WOOD[5], 0.8), 1.2, { clip: way });
      const lock = box(-7, -52, 14, 12, 3);
      P.add(lock, topLit(-52, -40, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
      P.detail(ell(0, -47.4, 1.8, 1.8), DARK[3]);
      P.detail(box(-0.8, -47, 1.6, 4.6, 0.8), DARK[3]);
    }
    // the curtain: three indigo panels with white marks, hung from the lintel (a new, brighter one once it's open)
    const N = open ? [NOREN[0], NOREN[1], NOREN[2]] : [NOREN[1], NOREN[2], NOREN[3]];
    for (let k = 0; k < 3; k++) {
      const x0 = -33 + k * 22.4;
      const pan = soft([[x0, -122], [x0 + 21, -122], [x0 + 21, -74 - (k === 1 ? 2 : 0)], [x0, -72 - (k === 1 ? 2 : 0)]], 2.4);
      P.add(pan, lin(0, -122, 0, -72, [[0, N[0]], [1, N[1]]]), true, { lw: 0.8, lc: N[2] });
      onsenMark(P, x0 + 10.5, -90, 6.4, rgba('#ffffff', 0.92), pan);
    }
    // the posts, the lintel, the tiled hood
    for (const s of [-1, 1]) {
      const post = box(s * 40 - 6, -124, 12, 136, 3);
      P.add(post, sideLit(s * 40 - 6, s * 40 + 6, DARK, 0, 3), true, { lw: 1, lc: DARK[3] });
      P.band(post, [[s * 40 - 2.4, -120], [s * 40 - 2.4, 8]], 1.4, rgba(DARK[0], 0.55));
    }
    const lintel = box(-52, -132, 104, 12, 3);
    P.add(lintel, topLit(-132, -120, DARK, 0, 3), true, { lw: 1, lc: DARK[3] });
    const hood = soft([[-56, -134], [-44, -146], [44, -146], [56, -134], [52, -131], [-52, -131]], 3.4);
    P.add(hood, lin(0, -146, 0, -131, [[0, TILE_C[1]], [1, TILE_C[3]]]), true, { lw: 1, lc: TILE_C[4] });
    P.band(hood, [[-44, -143.6], [44, -143.6]], 1.6, rgba(TILE_C[0], 0.85));
    for (let x = -42; x <= 42; x += 10.5) P.stroke([[x, -144], [x + (x < 0 ? -2 : x > 0 ? 2 : 0), -132]], rgba(TILE_C[4], 0.4), 0.8, { clip: hood });
    if (open) {
      // a tidy card on the west post, and the one pink note left
      const card = box(-55, -98, 30, 20, 3);
      P.add(card, lin(0, -98, 0, -78, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: RED[2] });
      letterWords(P, -40, -91, 'OPEN', 'ssRent', 24);
      letterWords(P, -40, -83.5, 'again', 'ssNo', 22);
      slip(P, 44, -76, 30, 20, 0.12, ['rent? still', 'no'], ['ssMarlo', 'ssNo'], [ROSE[0], ROSE[1]], ROSE[3]);
      pinkHeart(P, 53.5, -71.5, 2.2);
    } else {
      // Marlo's notices, pinned over the doors and posts, more and more of them
      slip(P, -15, -60, 34, 16, -0.14, ['RENT DUE'], 'ssRent');
      slip(P, 17, -66, 36, 16, 0.1, ['RENT DUE'], 'ssRent');
      slip(P, -8, -40, 40, 15, 0.06, ['FINAL NOTICE'], 'ssRent');
      slip(P, 6, -22, 50, 15, -0.08, ['FINAL FINAL NOTICE'], 'ssRent');
      slip(P, -40, -34, 26, 14, -0.24, ['please.', '- M.'], 'ssMarlo', [PAPER[0], PAPER[3]]);
      slip(P, 41, -28, 28, 14, 0.2, ["I've asked.", '- M.'], 'ssMarlo', [PAPER[0], PAPER[3]]);
      // the heap slid down by the east post
      for (const [x, y, an] of [[30, 5, 0.1], [22, 3.4, -0.16], [36, 2, 0.3], [27, 0.4, -0.05]]) {
        const sh = soft([[x - 11, y - 2.6], [x + 11, y - 2.6 + an * 6], [x + 11, y + 2.6 + an * 6], [x - 11, y + 2.6]], 1.2);
        P.add(sh, lin(0, y - 3, 0, y + 3, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.5, lc: rgba(DARK[2], 0.5) });
        P.stroke([[x - 7, y - 0.2 + an * 1.4], [x + 6, y - 0.2 + an * 4.4]], rgba(RED[2], 0.6), 0.9);
      }
      // and the Lamias' answer, on top of everything
      slip(P, 13, -47, 30, 17, 0.16, ['no'], 'ssNo', [ROSE[0], ROSE[1]], ROSE[3]);
      pinkHeart(P, 21.5, -45.5, 2.8);
    }
  }, { out: DARK[3], lw: 1 });
}

// ---------- the front desk ----------
// (its middle at 0,0; planted) A honey-wood counter, an onsen mark carved on its front, on it a brass bell, the open
// guest book, and a little card: RING FOR SERVICE (no one will come).
export function deskPiece() {
  return piece(`ss:desk:${F()}`, [-50, -74, 50, 12], (P) => {
    const body = box(-40, -40, 80, 52, 4);
    P.add(body, lin(0, -40, 0, 8, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1, lc: WOOD[5] });
    for (const x of [-20, 0, 20]) P.stroke([[x, -36], [x, 8]], rgba(WOOD[5], 0.3), 0.8, { clip: body });
    P.detail(ell(0, -15, 15, 15), rgba(WOOD[4], 0.5), { clip: body });
    onsenMark(P, 0, -12, 8, rgba(WOOD[0], 0.8), body);
    const top = box(-45, -46, 90, 8, 3.4);
    P.add(top, topLit(-46, -38, WOOD, 0, 2), true, { lw: 1, lc: WOOD[5] });
    P.band(top, [[-42, -44.2], [42, -44.2]], 1.4, rgba('#ffffff', 0.7));
    // the bell
    const dome = soft([[-36, -46], [-34.4, -55], [-27, -59.6], [-19.6, -55], [-18, -46]], 4);
    P.add(dome, sideLit(-36, -18, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
    P.detail(ell(-30.4, -55, 2.6, 1.4, -0.5), rgba('#ffffff', 0.8));
    P.add(ell(-27, -60.6, 2.2, 1.8), BRASS[2], true, { lw: 0.6, lc: BRASS[3] });
    // the guest book, open, its ribbon
    const bk = soft([[-10, -46], [-9, -50.4], [1, -49.2], [11, -50.4], [12, -46]], 1.6);
    P.add(bk, lin(0, -50, 0, -46, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.7, lc: DARK[2] });
    P.stroke([[1, -49.2], [1, -46]], rgba(DARK[2], 0.6), 0.7);
    for (const y of [-48.6, -47.4]) {
      P.stroke([[-7.4, y + 0.4], [-1, y + 0.9]], rgba(DARK[2], 0.4), 0.5);
      P.stroke([[3, y + 0.9], [9.4, y + 0.4]], rgba(DARK[2], 0.4), 0.5);
    }
    P.detail(box(4.6, -46.4, 2.4, 7, 1), RED[2]);
    // the card on its little stand
    const card = soft([[17, -46], [19, -68], [43, -68], [45, -46]], 2.4);
    P.add(card, lin(0, -68, 0, -46, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: DARK[2] });
    letterWords(P, 31, -62, 'RING FOR', 'ssGranSmall', 22);
    letterWords(P, 31, -56.4, 'SERVICE', 'ssGranSmall', 22);
    letterWords(P, 31, -50, '(no one will come)', 'ssAside2', 23);
  }, { out: WOOD[5], lw: 1 });
}
// The bell's top (where its button is), for the life's ring.
export const DESK_BELL = [-27, -58];

// ---------- Grandma's price board ----------
// (hung on the wall, its middle at 0, y 0 the floor under it; drawn whole) An old painted board on two cords:
// GRANDMA'S PRICES; bath 2 coins, towel 1 coin, the view: double; and the last line, "Lamias: ask first", struck out
// in pink, with "free" and a heart beside it.
export function pricesPiece() {
  return piece(`ss:prices:${F()}`, [-54, -196, 54, -92], (P) => {
    for (const s of [-1, 1]) P.stroke([[s * 34, -192], [s * 34, -176]], WOOD[5], 1.1);
    for (const s of [-1, 1]) P.detail(ell(s * 34, -192, 2.2, 2.2), BRASS[2]);
    const bd = box(-48, -178, 96, 82, 6);
    P.add(bd, lin(0, -178, 0, -96, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 1.6, lc: WOOD[4] });
    P.add(box(-44, -174, 88, 74, 4), rgba('#ffffff', 0), true, { lw: 0.6, lc: rgba(WOOD[3], 0.7) });
    letterWords(P, 0, -164, "GRANDMA'S PRICES", 'ssGran', 82);
    P.stroke([[-34, -156.4], [34, -156.4]], rgba(RED[2], 0.7), 0.8);
    const rows = [['bath', '2 coins'], ['towel', '1 coin'], ['the view', 'double']];
    rows.forEach(([a, b], i) => {
      const y = -147 + i * 11.4;
      letterWords(P, -20, y, a, 'ssGranSmall', 40);
      letterWords(P, 24, y, b, 'ssGranSmall', 36);
      for (let x = -2; x < 6; x += 3) P.detail(ell(x, y + 1.4, 0.6, 0.6), rgba(DARK[2], 0.5));
    });
    letterWords(P, -12, -111, 'Lamias: ask first', 'ssGranSmall', 56);
    P.stroke([[-41, -110], [-14, -111.6], [17, -109.6]], ROSE[2], 1.3);
    letterWords(P, 32, -106, 'free', 'ssNo', 20);
    pinkHeart(P, 43, -103, 2.2);
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the gift shop ----------
// (its middle at 0,0; planted) A little stall built against the wall: a counter, shelves between two posts under a
// striped awning, its board: GIFT SHOP. `open` false: a slatted shutter down over the shelves, a paper tag on it:
// shut. `open` true (after Spa Day): the shelves full (rolled towels, jade serpent toys, yuzu soap, picture cards), a
// bead curtain's first strands, and the card on the counter: the view: double.
export function shopPiece(open) {
  return piece(`ss:shop:${open ? 'o' : 's'}:${F()}`, [-80, -146, 80, 12], (P) => {
    const base = box(-66, -44, 132, 56, 4);
    P.add(base, lin(0, -44, 0, 8, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1, lc: WOOD[5] });
    for (let x = -44; x < 66; x += 22) P.stroke([[x, -40], [x, 8]], rgba(WOOD[5], 0.3), 0.8, { clip: base });
    const back = box(-60, -112, 120, 70, 2.5);
    P.add(back, lin(0, -112, 0, -42, [[0, '#7a4e3a'], [1, '#9a6a4a']]), false);
    if (open) {
      // the shelves and what's on them
      for (const y of [-90, -66]) {
        const sh = box(-60, y, 120, 4, 1.5);
        P.add(sh, topLit(y, y + 4, WOOD, 1, 3), false);
        P.stroke([[-60, y + 4], [60, y + 4]], rgba(WOOD[5], 0.5), 0.7);
      }
      // rolled towels (top shelf), jade serpent toys and soap (middle), picture cards (on the counter's back)
      const tw = [[ROSE[1], ROSE[3]], [WATER[1], WATER[3]], ['#fff2c0', '#e0b860'], [ROSE[0], ROSE[2]], [WATER[0], WATER[2]]];
      tw.forEach(([c0, c1], i) => {
        const x = -48 + i * 13;
        P.add(ell(x, -96.4, 5.6, 5.6), lin(0, -102, 0, -91, [[0, c0], [1, c1]]), true, { lw: 0.6, lc: c1 });
        P.stroke(Array.from({ length: 12 }, (_, k) => [x + Math.cos(k * 0.7) * (k * 0.36), -96.4 + Math.sin(k * 0.7) * (k * 0.36)]), rgba(c1, 0.8), 0.7);
      });
      for (const x of [26, 44]) {
        // a toy serpent: three stacked jade rings and a round head with a blush
        for (let k = 0; k < 3; k++) P.add(ell(x, -93 - k * 4.4, 7 - k * 1.2, 2.8), topLit(-96 - k * 4.4, -90 - k * 4.4, JADE, 1, 3), true, { lw: 0.6, lc: JADE[5] });
        P.add(ell(x + 1.5, -107.4, 4.6, 4), sideLit(x - 3, x + 6, JADE, 1, 3), true, { lw: 0.6, lc: JADE[5] });
        P.detail(ell(x + 3.4, -106.4, 1.3, 0.9), rgba(ROSE[1], 0.9));
      }
      for (const [x, c] of [[-46, '#ffe480'], [-32, '#ffd060'], [-18, '#fff0a8']]) {
        const sp = box(x - 6, -73, 12, 7.4, 2.4);
        P.add(sp, c, true, { lw: 0.6, lc: '#c89a40' });
        P.detail(ell(x, -75.4, 3.4, 2.6), '#ffb84a');
        P.detail(ell(x + 1.5, -77, 1.6, 0.9, 0.6), LEAF[2]);
      }
      for (const [x, an, c] of [[14, -0.1, WATER[1]], [30, 0.08, ROSE[1]], [46, -0.04, '#ffe9a8']]) {
        const cd = soft([[x - 7, -82 + an * 6], [x + 7, -82 - an * 6], [x + 7, -66.4], [x - 7, -66.4]], 1.5);
        P.add(cd, PAPER[0], true, { lw: 0.6, lc: DARK[1] });
        P.detail(box(x - 5, -80, 10, 9, 1), rgba(c, 0.9));
        P.detail(ell(x, -74, 3, 1.6), rgba('#ffffff', 0.7));
      }
      const cardP = soft([[-14, -44], [-12, -60], [14, -60], [16, -44]], 2.4);
      P.add(cardP, lin(0, -60, 0, -44, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 0.8, lc: DARK[2] });
      letterWords(P, 1, -55, 'the view:', 'ssGranSmall', 24);
      letterWords(P, 1, -48.6, 'double', 'ssGranSmall', 24);
    } else {
      // the shutter: narrow slats, a pull ring, a paper tag
      const sh = box(-60, -112, 120, 70, 2.5);
      P.add(sh, lin(0, -112, 0, -42, [[0, WOOD[1]], [1, WOOD[3]]]), false);
      for (let y = -105; y < -42; y += 7) {
        P.stroke([[-60, y], [60, y]], rgba(WOOD[5], 0.4), 0.8);
        P.stroke([[-60, y + 1.2], [60, y + 1.2]], rgba(WOOD[0], 0.45), 0.6);
      }
      P.add(ell(0, -48, 3.4, 2.4), rgba('#ffffff', 0), true, { lw: 1.2, lc: BRASS[3] });
      slip(P, 26, -80, 30, 18, 0.1, ['shut'], 'ssMarlo', [PAPER[0], PAPER[3]]);
    }
    for (const s of [-1, 1]) {
      const post = box(s * 64 - 5, -118, 10, 78, 3);
      P.add(post, sideLit(s * 64 - 5, s * 64 + 5, DARK, 0, 3), true, { lw: 0.9, lc: DARK[3] });
    }
    const top = box(-70, -48, 140, 8, 3.4);
    P.add(top, topLit(-48, -40, WOOD, 0, 2), true, { lw: 1, lc: WOOD[5] });
    P.band(top, [[-66, -46.2], [66, -46.2]], 1.4, rgba('#ffffff', 0.7));
    // the awning: rose and cream stripes, a scalloped hem
    const hem = [];
    for (let x = 74; x >= -74; x -= 18.5) hem.push([x, -110], [x - 9.25, -104]);
    const aw = soft([[-70, -128], [70, -128], [74, -110], ...hem.slice(1, -1), [-74, -110]], 3);
    P.add(aw, lin(0, -128, 0, -104, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 1, lc: ROSE[3] });
    for (let k = 0; k < 8; k += 2) P.detail(poly([[-70 + k * 17.5, -128], [-70 + (k + 1) * 17.5, -128], [-74 + (k + 1) * 18.5, -102], [-74 + k * 18.5, -102]]), rgba(ROSE[2], 0.85), { clip: aw });
    const bd = box(-40, -144, 80, 18, 5);
    P.add(bd, topLit(-144, -126, WOOD, 1, 3), true, { lw: 1, lc: WOOD[5] });
    letterWords(P, 0, -134.4, 'GIFT SHOP', 'ssGran', 70);
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the small baths ----------
// (its middle at 0,0; planted) A round cypress tub with brass hoops, a little step beside it, and over it a brass ring
// on a post with a striped curtain drawn all round: whoever is in there is not coming out. (Its OCCUPIED plaque swings
// on its own: occupiedPiece.)
export const TUB = { hook: [0, -31], rim: -34, top: -112 };
export function tubPiece(n) {
  const C = n % 2 ? [ROSE[0], ROSE[1], ROSE[3]] : [WATER[0], WATER[1], WATER[3]];
  return piece(`ss:tub:${n % 2}`, [-58, -124, 58, 12], (P) => {
    // the post and its ring
    const post = box(41, -118, 6, 130, 3);
    P.add(post, sideLit(41, 47, DARK, 0, 3), true, { lw: 0.9, lc: DARK[3] });
    P.stroke([[44, -112], [36, -113.6]], BRASS[3], 2);
    // the curtain: a soft striped column from the ring down into the tub
    const cur = soft([[-36, -110], [36, -110], [38, -70], [36, -30], [-36, -30], [-38, -70]], 5);
    P.add(cur, lin(-38, 0, 38, 0, [[0, C[0]], [0.5, '#ffffff'], [1, C[0]]]), true, { lw: 0.9, lc: C[2] });
    for (let x = -30; x <= 30; x += 12) P.band(cur, [[x, -110], [x + (x < 0 ? -1.5 : 1.5), -70], [x, -30]], 5, rgba(C[1], 0.75));
    for (let x = -24; x <= 24; x += 12) P.band(cur, [[x, -108], [x, -32]], 1.2, rgba(C[2], 0.25), { blur: 0.6 });
    const ring = soft([[-38, -114], [38, -114], [38, -108], [-38, -108]], 3);
    P.add(ring, topLit(-114, -108, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
    for (let x = -30; x <= 30; x += 12) P.detail(ell(x, -108.6, 1.6, 2), BRASS[3]);
    // the tub
    const tub = soft([[-41, TUB.rim], [41, TUB.rim], [36, 10], [-36, 10]], 5);
    P.add(tub, lin(0, TUB.rim, 0, 8, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[5] });
    for (let x = -30; x <= 30; x += 10) P.stroke([[x * 1.08, TUB.rim + 2], [x * 0.96, 8]], rgba(WOOD[4], 0.4), 0.8, { clip: tub });
    for (const y of [-25, -5]) P.band(tub, [[-42, y], [42, y]], 2.6, BRASS[2]);
    for (const y of [-26, -6]) P.band(tub, [[-42, y], [42, y]], 0.8, rgba('#ffffff', 0.6));
    const rim = box(-43, TUB.rim - 3, 86, 6, 3);
    P.add(rim, topLit(TUB.rim - 3, TUB.rim + 3, WOOD, 0, 2), true, { lw: 0.9, lc: WOOD[5] });
    // the little step
    const st = box(-57, -13, 15, 25, 3);
    P.add(st, lin(0, -13, 0, 8, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
    P.band(st, [[-56, -11.4], [-43, -11.4]], 1.4, rgba('#ffffff', 0.7));
  }, { out: WOOD[5], lw: 1 });
}
// The OCCUPIED plaque (its hook at 0,0, hanging; drawn whole and swung by the life): a red lacquer plaque on a cord.
export function occupiedPiece() {
  return piece(`ss:occupied:${F()}`, [-26, -3, 26, 20], (P) => {
    P.stroke([[-12, 6], [0, 0], [12, 6]], DARK[3], 0.9);
    P.detail(ell(0, 0, 1.6, 1.6), BRASS[2]);
    const pl = box(-23, 5, 46, 12, 3.4);
    P.add(pl, lin(0, 5, 0, 17, [[0, RED[1]], [1, RED[2]]]), true, { lw: 0.9, lc: RED[3] });
    P.band(pl, [[-20, 6.8], [20, 6.8]], 1, rgba('#ffffff', 0.5));
    letterWords(P, 0, 11.4, 'OCCUPIED', 'ssOcc', 40);
  }, { out: RED[3], lw: 0.9 });
}

// ---------- the clothes basket ----------
// (its middle at 0,0; planted) A woven basket, silk veils spilling out of it (rose, sea-green), gold bangles hooked on
// its rim, and neatly beside it one pair of slippers nobody here can wear.
export function basketPiece() {
  return piece('ss:basket', [-26, -34, 30, 12], (P) => {
    const veil = curve([[-10, -20], [-4, -31], [6, -29], [9, -20], [4, -12], [-6, -13]]);
    P.add(veil, lin(0, -31, 0, -12, [[0, ROSE[0]], [1, ROSE[2]]]), true, { lw: 0.7, lc: ROSE[3] });
    const v2 = curve([[2, -21], [9, -28], [15, -22], [17, -8], [12, -2], [8, -12]]);
    P.add(v2, lin(0, -28, 0, -2, [[0, WATER[0]], [1, WATER[2]]]), true, { lw: 0.7, lc: WATER[3] });
    P.band(v2, [[9, -26], [14, -20], [15, -8]], 1, rgba(BRASS[1], 0.9));
    const bk = soft([[-14, -19], [10, -19], [8, 10], [-12, 10]], 4);
    P.add(bk, lin(0, -19, 0, 8, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
    for (let y = -14; y < 8; y += 5) P.stroke([[-13, y], [9, y + 0.6]], rgba(WOOD[4], 0.5), 0.8, { clip: bk });
    for (let x = -9; x < 9; x += 6) P.stroke([[x, -18], [x - 0.6, 8]], rgba(WOOD[5], 0.25), 0.7, { clip: bk });
    const rimB = box(-16, -22, 28, 5, 2.5);
    P.add(rimB, topLit(-22, -17, WOOD, 0, 2), true, { lw: 0.8, lc: WOOD[5] });
    for (const x of [-12, -8.4]) P.add(ell(x, -17, 3.6, 4.4), rgba('#ffffff', 0), true, { lw: 1.3, lc: BRASS[2] });
    // the slippers
    for (const x of [15, 20.5]) {
      // (side on: a flat sole, a rounded toe cap with a red strap)
      const sl = soft([[x - 4.4, 10], [x - 4.4, -1.6], [x + 0.6, -2.2], [x + 3.4, -4.6], [x + 5.6, -3], [x + 5.6, 10]], 1.8);
      P.add(sl, PAPER[1], true, { lw: 0.7, lc: DARK[1] });
      P.detail(soft([[x + 0.4, -1.8], [x + 3.2, -4.4], [x + 5.4, -2.8], [x + 5.4, -0.6], [x + 1, -0.6]], 1.2), RED[1], { clip: sl });
    }
  }, { out: WOOD[5], lw: 0.9 });
}

// ---------- the washing line ----------
// (its middle at 0, y 0 the floor under it; hung, drawn whole) The cord across the room, `len` long, from one wall
// hook to the other, sagging a little. (The veils pegged on it are their own pieces, stirred by whoever passes.)
export const LINE = { y: -214, sag: 12, half: 220 };
export const lineY = (dx) => LINE.y + LINE.sag * (1 - (dx / LINE.half) ** 2);
export function linePiece() {
  return piece('ss:line', [-LINE.half - 6, LINE.y - 6, LINE.half + 6, LINE.y + LINE.sag + 6], (P) => {
    const pts = [];
    for (let dx = -LINE.half; dx <= LINE.half; dx += 10) pts.push([dx, lineY(dx)]);
    P.stroke(pts, WOOD[5], 1.3);
    P.stroke(pts.map(([x, y]) => [x, y - 0.5]), rgba(WOOD[1], 0.7), 0.5);
    for (const s of [-1, 1]) P.add(ell(s * LINE.half, LINE.y, 2.6, 2.6), BRASS[2], true, { lw: 0.6, lc: BRASS[3] });
  }, { out: WOOD[5], lw: 0.8 });
}
// A veil or little towel pegged on the line (its peg at 0,0, hanging down; drawn whole): `kind` 0..3.
export const VEILS = [
  { w: 15, h: 40, C: [ROSE[0], ROSE[1], ROSE[3]], hem: true },
  { w: 13, h: 34, C: ['#f6ecff', '#d8c2f6', '#9a7cc8'], hem: true },
  { w: 15, h: 44, C: [WATER[0], WATER[1], WATER[3]], hem: true },
  { w: 17, h: 15, C: ['#ffffff', '#f2f0ea', '#b8b0a8'], hem: false },
];
export function veilPiece(kind) {
  const V = VEILS[kind % VEILS.length];
  return piece(`ss:veil:${kind % VEILS.length}`, [-V.w / 2 - 3, -4, V.w / 2 + 3, V.h + 4], (P) => {
    const cl = soft([[-V.w / 2, 0], [V.w / 2, 0], [V.w / 2 + 0.6, V.h], [-V.w / 2 - 0.6, V.h]], 2.4);
    P.add(cl, lin(0, 0, 0, V.h, [[0, rgba(V.C[0], 0.96)], [1, rgba(V.C[1], V.hem ? 0.86 : 1)]]), true, { lw: 0.7, lc: V.C[2] });
    P.band(cl, [[-V.w * 0.2, 2], [-V.w * 0.24, V.h - 2]], 1.6, rgba('#ffffff', 0.5), { blur: 0.5 });
    if (V.hem) P.band(cl, [[-V.w / 2, V.h - 2.4], [V.w / 2, V.h - 2.4]], 1.4, rgba(BRASS[1], 0.95));
    else P.band(cl, [[-V.w / 2, V.h * 0.5], [V.w / 2, V.h * 0.5]], 2.2, rgba(WATER[2], 0.7));
    for (const s of [-1, 1]) P.add(box(s * V.w * 0.3 - 1.3, -3, 2.6, 6, 1.2), WOOD[1], true, { lw: 0.5, lc: WOOD[5] });
  }, { out: V.C[2], lw: 0.7 });
}

// ---------- the bucket stack ----------
// (its middle at 0,0; planted) Three wooden bath buckets stacked two and one, a low bath stool beside them.
export const BUCKET_TOP = [-5.5, -37];
export function bucketsPiece() {
  return piece('ss:buckets', [-28, -48, 28, 12], (P) => {
    const bucket = (x, y) => {
      const b = soft([[x - 10, y - 16], [x + 10, y - 16], [x + 8, y + 2], [x - 8, y + 2]], 2.6);
      P.add(b, lin(0, y - 16, 0, y, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[5] });
      for (const dx of [-4, 0, 4]) P.stroke([[x + dx * 1.05, y - 15], [x + dx * 0.9, y + 1]], rgba(WOOD[4], 0.35), 0.7, { clip: b });
      P.band(b, [[x - 10, y - 10], [x + 10, y - 10]], 1.8, BRASS[2]);
      P.add(box(x - 11, y - 18, 22, 4, 2), topLit(y - 18, y - 14, WOOD, 0, 2), true, { lw: 0.7, lc: WOOD[5] });
    };
    // (two on the floor, one sat in the dip between them)
    bucket(-16, 0);
    bucket(5, 0);
    bucket(-5.5, -19);
    // the stool
    const seat = box(15, -13, 13, 5, 2.4);
    for (const x of [17, 24.6]) P.add(box(x, -9, 2.6, 21, 1.3), sideLit(x, x + 2.6, WOOD, 2, 4), true, { lw: 0.7, lc: WOOD[5] });
    P.add(seat, topLit(-13, -8, WOOD, 0, 2), true, { lw: 0.8, lc: WOOD[5] });
  }, { out: WOOD[5], lw: 0.9 });
}

// ---------- the shoe cubbies ----------
// (its middle at 0,0; planted) A rack of twelve pigeonholes for shoes, every one empty but one (the same lost pair of
// slippers); its little brass plate says SHOES, and under it in pink: (?).
export const CUBBY_SLIPPERS = [-9, -26];
export function cubbiesPiece() {
  return piece(`ss:cubbies:${F()}`, [-46, -86, 46, 12], (P) => {
    const body = box(-38, -68, 76, 80, 4);
    P.add(body, lin(0, -68, 0, 8, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 1, lc: WOOD[5] });
    for (let c = 0; c < 4; c++) for (let rw = 0; rw < 3; rw++) {
      const x = -33 + c * 17;
      const y = -63 + rw * 21;
      const hole = box(x, y, 15, 18, 2.4);
      P.add(hole, lin(0, y, 0, y + 18, [[0, '#6a4632'], [1, '#8a6044']]), false);
      P.band(hole, [[x, y + 17], [x + 15, y + 17]], 1.6, rgba(WOOD[1], 0.5));
    }
    // the one pair, toes out
    for (const dx of [0, 6.4]) {
      const sl = soft([[-12.4 + dx, -22], [-12.4 + dx, -27.4], [-9.8 + dx, -29.6], [-7.2 + dx, -27.4], [-7.2 + dx, -22]], 2);
      P.add(sl, PAPER[1], true, { lw: 0.6, lc: DARK[1] });
      P.detail(box(-12.4 + dx, -27, 5.2, 2.2, 1), RED[1]);
    }
    const top = box(-42, -72, 84, 7, 3);
    P.add(top, topLit(-72, -65, WOOD, 0, 2), true, { lw: 0.9, lc: WOOD[5] });
    const plate = box(-17, -84, 34, 10, 3);
    P.add(plate, topLit(-84, -74, BRASS, 0, 2), true, { lw: 0.8, lc: BRASS[3] });
    letterWords(P, 0, -78.6, 'SHOES', 'ssGranSmall', 28);
    letterWords(P, 27, -79, '(?)', 'ssNo', 14);
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the ping-pong table ----------
// (its middle at 0,0; planted) A sea-green table on trestle legs, its white lines and little net, two red paddles left
// lying on it. (The ball bounces on its own: index.js.)
export const TABLE = { top: -42, half: 54, net: 9 };
export function pingpongPiece() {
  return piece('ss:pingpong', [-62, -58, 62, 12], (P) => {
    for (const s of [-1, 1]) {
      const a = box(s * 38 - 9, -36, 4.4, 48, 2);
      const b = box(s * 38 + 4.6, -36, 4.4, 48, 2);
      P.add(a, sideLit(s * 38 - 9, s * 38 - 4.6, DARK, 0, 3), true, { lw: 0.8, lc: DARK[3] });
      P.add(b, sideLit(s * 38 + 4.6, s * 38 + 9, DARK, 0, 3), true, { lw: 0.8, lc: DARK[3] });
      P.add(box(s * 38 - 10, -16, 20, 3.6, 1.6), DARK[1], true, { lw: 0.7, lc: DARK[3] });
    }
    const top = box(-TABLE.half, TABLE.top, TABLE.half * 2, 7, 2.6);
    P.add(top, lin(0, TABLE.top, 0, TABLE.top + 7, [[0, '#6cc0a8'], [1, '#3e8c7c']]), true, { lw: 1, lc: '#2c6a5e' });
    P.band(top, [[-TABLE.half, TABLE.top + 1.3], [TABLE.half, TABLE.top + 1.3]], 1.4, rgba('#ffffff', 0.92));
    P.stroke([[-TABLE.half + 2, TABLE.top + 4.4], [TABLE.half - 2, TABLE.top + 4.4]], rgba('#ffffff', 0.4), 0.7);
    // the net
    const net = box(-2.6, TABLE.top - TABLE.net, 5.2, TABLE.net + 2, 1.2);
    P.add(net, PAPER[0], true, { lw: 0.7, lc: '#2c6a5e' });
    for (let y = TABLE.top - TABLE.net + 2.4; y < TABLE.top; y += 2.4) P.stroke([[-2.6, y], [2.6, y]], rgba('#2c6a5e', 0.5), 0.5, { clip: net });
    // two paddles lying on it, their handles off its ends' way
    for (const [x, an] of [[-34, -0.3], [30, 0.25]]) {
      const c = Math.cos(an);
      const s = Math.sin(an);
      const pad = ell(x, TABLE.top - 2.2, 7.4, 2.4, an);
      P.add(box(x + c * 6 - 1, TABLE.top - 3.6 + s * 6, 8, 2.6, 1.2), WOOD[2], true, { lw: 0.6, lc: WOOD[5] });
      P.add(pad, lin(0, TABLE.top - 5, 0, TABLE.top, [[0, RED[1]], [1, RED[3]]]), true, { lw: 0.7, lc: RED[3] });
    }
  }, { out: DARK[3], lw: 1 });
}

// ---------- the STAFF ONLY door ----------
// (its middle at 0,0; planted) A plain plank door in a dark frame, a little round window in it (lit from inside),
// Grandma's brass plate: STAFF ONLY; and hung under it on a ribbon, in the Lamias' gold italic on plum: we are the
// staff now.
export const STAFF = { win: [0, -84], card: [0, -68] };
export function staffPiece() {
  return piece(`ss:staff:${F()}`, [-40, -128, 40, 12], (P) => {
    const frame = box(-33, -122, 66, 134, 4);
    P.add(frame, sideLit(-33, 33, DARK, 0, 3), true, { lw: 1, lc: DARK[3] });
    const door = box(-26, -115, 52, 127, 2.5);
    P.add(door, lin(0, -115, 0, 8, [[0, WOOD[2]], [1, WOOD[4]]]), true, { lw: 0.8, lc: WOOD[5] });
    for (let x = -13; x < 26; x += 13) P.stroke([[x, -113], [x, 8]], rgba(WOOD[5], 0.35), 0.8, { clip: door });
    P.add(ell(0, -84, 11, 11), topLit(-95, -73, DARK, 0, 2), true, { lw: 0.9, lc: DARK[3] });
    const gl = ell(0, -84, 8, 8);
    P.add(gl, lin(0, -92, 0, -76, [[0, '#ffe9b0'], [1, '#ffc878']]), false);
    P.detail(ell(-2.4, -87, 3.4, 1.8, -0.6), rgba('#ffffff', 0.7), { clip: gl });
    P.add(ell(18, -34, 3, 3), sideLit(15, 21, BRASS, 0, 3), true, { lw: 0.7, lc: BRASS[3] });
    const plate = box(-21, -109, 42, 11, 3);
    P.add(plate, topLit(-109, -98, BRASS, 0, 2), true, { lw: 0.8, lc: BRASS[3] });
    letterWords(P, 0, -103.2, 'STAFF ONLY', 'ssGranSmall', 36);
  }, { out: DARK[3], lw: 1 });
}
// The Lamias' card under the plate (its ribbon's knot at 0,0, hanging; drawn whole and swung by the life).
export function staffCardPiece() {
  return piece(`ss:staffcard:${F()}`, [-28, -3, 28, 24], (P) => {
    P.stroke([[-10, 7], [0, 0], [10, 7]], ROSE[3], 1);
    P.detail(ell(0, 0, 1.6, 1.6), BRASS[2]);
    const cd = box(-25, 6, 50, 15, 4);
    P.add(cd, lin(0, 6, 0, 21, [[0, '#8a4a80'], [1, '#6a3a6a']]), true, { lw: 0.9, lc: '#4a2a50' });
    P.add(box(-23, 8, 46, 11, 3), rgba('#ffffff', 0), true, { lw: 0.5, lc: rgba(BRASS[1], 0.7) });
    letterWords(P, 0, 11.4, 'we are the', 'ssLamiaSmall', 42);
    letterWords(P, 0, 16.6, 'staff now', 'ssLamiaSmall', 42);
  }, { out: '#4a2a50', lw: 0.9 });
}

// ---------- the weighing scale ----------
// (its middle at 0,0; planted) An old platform scale: a low plate, a slim column, a round dial (its needle swings on
// its own: index.js). Its dial is marked not in weight but in length, with a tiny serpent along its rim; its plate:
// HOW LONG?
export const SCALE = { dial: [0, -58], r: 13 };
export function scalePiece() {
  return piece(`ss:scale:${F()}`, [-26, -78, 26, 12], (P) => {
    const col = box(-3, -48, 6, 44, 2.4);
    P.add(col, sideLit(-3, 3, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
    const plate = soft([[-20, 10], [-20, -3], [-16, -7], [16, -7], [20, -3], [20, 10]], 3);
    P.add(plate, lin(0, -7, 0, 8, [[0, '#f4f0ea'], [1, '#c8c0b8']]), true, { lw: 0.9, lc: '#8a8078' });
    P.band(plate, [[-15, -5.2], [15, -5.2]], 1.6, rgba('#ffffff', 0.9));
    for (let x = -12; x <= 12; x += 6) P.stroke([[x, -3], [x, 0.4]], rgba('#8a8078', 0.5), 0.7);
    const [dx, dy] = SCALE.dial;
    P.add(ell(dx, dy, SCALE.r + 3, SCALE.r + 3), sideLit(dx - 16, dx + 16, BRASS, 0, 3), true, { lw: 0.9, lc: BRASS[3] });
    const face = ell(dx, dy, SCALE.r, SCALE.r);
    P.add(face, lin(0, dy - SCALE.r, 0, dy + SCALE.r, [[0, '#ffffff'], [1, PAPER[1]]]), false);
    for (let k = 0; k <= 10; k++) {
      const an = Math.PI * (0.85 + (1.3 * k) / 10);
      P.stroke([[dx + Math.cos(an) * (SCALE.r - 1.4), dy + Math.sin(an) * (SCALE.r - 1.4)], [dx + Math.cos(an) * (SCALE.r - (k % 5 ? 3.4 : 5)), dy + Math.sin(an) * (SCALE.r - (k % 5 ? 3.4 : 5))]], DARK[2], 0.7);
    }
    // the tiny serpent along the dial's lower rim: how long, not how heavy
    P.stroke(Array.from({ length: 11 }, (_, k) => [dx - 7 + k * 1.4, dy + 7 + Math.sin(k * 1.3) * 1.2]), JADE[3], 1.4);
    P.detail(ell(dx + 7.6, dy + 6.6, 1.5, 1.2), JADE[3]);
    const tag = box(-14, -40, 28, 9, 2.6);
    P.add(tag, PAPER[0], true, { lw: 0.7, lc: DARK[2] });
    letterWords(P, 0, -35.2, 'HOW LONG?', 'ssGranSmall', 24);
  }, { out: BRASS[3], lw: 0.9 });
}

// ---------- the sauna cabin ----------
// (its middle at 0,0; planted) A little cabin of warm cedar boards under a low rounded roof, its door with a small
// fogged window and a long wooden handle, a red-topped thermometer beside it, its board: SAUNA; pinned under that, in
// Grandma's hand: 15 minutes at most; and in pink beside it: (ha).
export const SAUNA = { door: [-2, -96, 44, 96], win: [20, -70], coal: [-48, -10] };
export function saunaPiece() {
  return piece(`ss:sauna:${F()}`, [-86, -150, 86, 12], (P) => {
    const body = box(-74, -112, 148, 124, 5);
    P.add(body, lin(0, -112, 0, 8, [[0, '#e8b47c'], [1, '#b8804e']]), true, { lw: 1.1, lc: '#7a4e34' });
    for (let y = -98; y < 8; y += 14) {
      P.stroke([[-74, y], [74, y]], rgba('#7a4e34', 0.4), 0.9, { clip: body });
      P.stroke([[-74, y + 1.4], [74, y + 1.4]], rgba('#ffe2b4', 0.4), 0.7, { clip: body });
    }
    const gr = rng(71);
    for (let k = 0; k < 9; k++) P.detail(ell(-64 + gr() * 128, -100 + gr() * 100, 2.4, 1.4), rgba('#7a4e34', 0.4), { clip: body });
    // the roof: low, rounded, cedar shingles in soft courses
    const roof = curve([[-84, -108], [-80, -122], [-40, -138], [0, -142], [40, -138], [80, -122], [84, -108], [0, -114]]);
    P.add(roof, lin(0, -142, 0, -108, [[0, '#c88a5a'], [1, '#8e5a3c']]), true, { lw: 1.1, lc: '#62402c' });
    P.band(roof, [[-76, -122], [-38, -136], [0, -140], [38, -136], [76, -122]], 2, rgba('#f6cc98', 0.7), { blur: 0.5 });
    for (const y of [-128, -120]) P.band(roof, [[-80, y + 6], [-36, y - 6], [0, y - 9], [36, y - 6], [80, y + 6]], 0.9, rgba('#62402c', 0.4));
    // the door
    const [dx, dy, dw, dh] = SAUNA.door;
    const door = box(dx, dy, dw, dh + 10, 3);
    P.add(door, lin(0, dy, 0, 0, [[0, '#d49a64'], [1, '#a06c42']]), true, { lw: 1, lc: '#62402c' });
    for (let x = dx + 11; x < dx + dw; x += 11) P.stroke([[x, dy + 2], [x, 8]], rgba('#62402c', 0.35), 0.8, { clip: door });
    const [wx, wy] = SAUNA.win;
    P.add(box(wx - 11, wy - 14, 22, 28, 5), '#7a4e34', true, { lw: 0.8, lc: '#62402c' });
    const gl = box(wx - 8.4, wy - 11.4, 16.8, 22.8, 3.4);
    P.add(gl, lin(0, wy - 11, 0, wy + 11, [[0, '#fff4dc'], [1, '#ffc88a']]), false);
    P.detail(ell(wx - 2, wy - 5, 5, 3, -0.5), rgba('#ffffff', 0.7), { clip: gl, blur: 0.6 });
    P.add(box(dx + 4, -52, 3.6, 26, 1.8), sideLit(dx + 4, dx + 7.6, DARK, 0, 3), true, { lw: 0.7, lc: DARK[3] });
    // the thermometer: all the way up
    const th = box(-22, -84, 8, 44, 4);
    P.add(th, PAPER[0], true, { lw: 0.8, lc: DARK[2] });
    P.detail(box(-19.4, -80, 2.8, 34, 1.4), RED[2]);
    P.detail(ell(-18, -45, 3, 3), RED[2]);
    for (let y = -78; y < -48; y += 6) P.stroke([[-15.6, y], [-14.4, y]], DARK[2], 0.6);
    // the coal box's little vent low on the wall, glowing
    const [cx, cy] = SAUNA.coal;
    const vent = box(cx - 11, cy - 7, 22, 12, 3);
    P.add(vent, '#5a3628', true, { lw: 0.8, lc: '#3e2620' });
    for (const x of [-6, 0, 6]) P.detail(box(cx + x - 1.4, cy - 5, 2.8, 8, 1.2), '#ffa860', { clip: vent });
    // its board and the notes under it
    const bd = box(-66, -106, 56, 17, 5);
    P.add(bd, topLit(-106, -89, DARK, 1, 3), true, { lw: 1, lc: DARK[3] });
    letterWords(P, -38, -97, 'SAUNA', 'ssSauna', 48);
    slip(P, -50, -76, 38, 15, -0.05, ['15 minutes', 'at most'], 'ssMarlo', [PAPER[0], PAPER[3]]);
    letterWords(P, -34, -56, '(ha)', 'ssNo', 18);
  }, { out: '#62402c', lw: 1 });
}

// ---------- the fruit milk cooler ----------
// (its middle at 0,0; planted) A round-shouldered cream enamel cooler with a glass front: rows of little milk bottles
// (strawberry, banana, plain, coffee), a pink header: FRUIT MILK, a coin slot, a crate of empties at its foot.
export const MILK = { glass: [-19, -72, 38, 46] };
export function milkPiece() {
  return piece(`ss:milk:${F()}`, [-34, -100, 34, 12], (P) => {
    const body = soft([[-25, 10], [-25, -80], [-17, -92], [17, -92], [25, -80], [25, 10]], 7);
    P.add(body, sideLit(-25, 25, ['#ffffff', '#fbf4e8', '#eadcc8', '#c8b49e'], 0, 3), true, { lw: 1, lc: '#9a8672' });
    P.band(body, [[-20, -84], [-20, 6]], 2, rgba('#ffffff', 0.9), { blur: 0.4 });
    const hd = box(-19, -89, 38, 12, 4);
    P.add(hd, lin(0, -89, 0, -77, [[0, ROSE[1]], [1, ROSE[2]]]), true, { lw: 0.8, lc: ROSE[3] });
    letterWords(P, 0, -82.8, 'FRUIT MILK', 'ssMilk', 34);
    const [gx, gy, gw, gh] = MILK.glass;
    const gl = box(gx, gy, gw, gh, 3.4);
    P.add(gl, lin(0, gy, 0, gy + gh, [[0, '#dff4f4'], [1, '#b8e0e4']]), true, { lw: 0.9, lc: '#7aa8b0' });
    const cols = [[ROSE[1], ROSE[2]], ['#ffe9a0', '#f0c860'], ['#ffffff', '#e4e0d8'], ['#d8b48c', '#a8805c']];
    for (let rw = 0; rw < 3; rw++) {
      P.band(gl, [[gx, gy + 14.6 + rw * 15], [gx + gw, gy + 14.6 + rw * 15]], 1.2, rgba('#7aa8b0', 0.7));
      for (let c = 0; c < 4; c++) {
        const x = gx + 6 + c * 8.8;
        const y = gy + 14 + rw * 15;
        const [c0, c1] = cols[(c + rw) % 4];
        const bt = soft([[x - 2.8, y], [x - 2.8, y - 7], [x - 1.5, y - 9.6], [x + 1.5, y - 9.6], [x + 2.8, y - 7], [x + 2.8, y]], 1.2);
        P.add(bt, lin(0, y - 9, 0, y, [[0, c0], [1, c1]]), true, { lw: 0.5, lc: rgba(c1, 0.9), clip: gl, lineClip: gl });
        P.detail(box(x - 1.7, y - 11, 3.4, 1.8, 0.8), c === 1 ? '#7cc0f0' : RED[1], { clip: gl });
      }
    }
    P.detail(soft([[gx + 3, gy + 3], [gx + 12, gy + 3], [gx + 5, gy + gh - 4], [gx + 3, gy + gh - 4]], 2), rgba('#ffffff', 0.35), { clip: gl });
    P.add(box(9, -20, 9, 3, 1.4), '#7a6a5c', true, { lw: 0.6, lc: '#5a4c42' });
    P.add(ell(-12, -18, 3.4, 3.4), sideLit(-15.4, -8.6, BRASS, 0, 3), true, { lw: 0.6, lc: BRASS[3] });
    // the crate of empties
    const cr = box(-33, -8, 15, 18, 2);
    for (const x of [-29.6, -25.4, -21.2]) P.add(box(x - 1.6, -13, 3.2, 8, 1.4), rgba('#e8f6f6', 0.9), true, { lw: 0.5, lc: '#7aa8b0' });
    P.add(cr, lin(0, -8, 0, 8, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[5] });
    P.stroke([[-33, -2], [-18, -2]], rgba(WOOD[5], 0.4), 0.8);
  }, { out: '#9a8672', lw: 1 });
}

// ---------- the boiler's chimney ----------
// (its middle at 0,0; planted) A stout flue: a block of pale mineral stone with a little iron door (its fire's glow in
// the slits), a tapering stack of dark tiles in rounded courses, a brass band, a round cap on three short legs.
export const CHIMNEY = { top: [0, -150], fire: [0, -18] };
export function chimneyPiece() {
  return piece('ss:chimney', [-36, -164, 36, 12], (P) => {
    const stack = soft([[-17, -36], [-12, -138], [12, -138], [17, -36]], 3);
    P.add(stack, sideLit(-17, 17, TILE_C, 1, 4), true, { lw: 1, lc: TILE_C[4] });
    for (let y = -126; y < -38; y += 12) P.band(stack, [[-18, y], [18, y]], 0.9, rgba(TILE_C[4], 0.5));
    for (let y = -132; y < -38; y += 12) for (let x = -14 + ((y / 12) % 2 ? 4 : 0); x < 16; x += 8) P.stroke([[x, y], [x, y + 6]], rgba(TILE_C[4], 0.3), 0.7, { clip: stack });
    P.band(stack, [[-8, -136], [-11, -40]], 2.2, rgba(TILE_C[0], 0.6), { blur: 0.6 });
    P.band(stack, [[-17, -90], [17, -90]], 4, BRASS[2]);
    P.band(stack, [[-17, -91.4], [17, -91.4]], 0.9, rgba('#ffffff', 0.6));
    for (const x of [-8, 0, 8]) P.add(box(x - 1.3, -148, 2.6, 12, 1.2), DARK[2], true, { lw: 0.6, lc: DARK[3] });
    const cap = curve([[-19, -146], [-14, -155], [0, -160], [14, -155], [19, -146], [0, -144]]);
    P.add(cap, lin(0, -160, 0, -144, [[0, TILE_C[1]], [1, TILE_C[3]]]), true, { lw: 1, lc: TILE_C[4] });
    P.band(cap, [[-12, -153], [0, -157.6], [12, -153]], 1.4, rgba(TILE_C[0], 0.8));
    P.add(box(-15, -142, 30, 6, 2.6), topLit(-142, -136, TILE_C, 1, 3), true, { lw: 0.9, lc: TILE_C[4] });
    const base = soft([[-28, 10], [-28, -30], [-22, -38], [22, -38], [28, -30], [28, 10]], 5);
    P.add(base, lin(0, -38, 0, 8, [[0, CRUST[1]], [1, EARTH[3]]]), true, { lw: 1, lc: EARTH[4] });
    P.band(base, [[-22, -35], [22, -35]], 2, rgba('#ffffff', 0.85));
    P.stroke([[-28, -14], [28, -14]], rgba(EARTH[4], 0.3), 0.8, { clip: base });
    const door = soft([[-11, -4], [-11, -22], [-6, -28], [6, -28], [11, -22], [11, -4]], 3);
    P.add(door, '#4a3a40', true, { lw: 0.9, lc: '#322830' });
    for (const x of [-5.4, 0, 5.4]) P.detail(box(x - 1.3, -23, 2.6, 14, 1.2), '#ffa860', { clip: door });
    P.detail(ell(8, -12, 1.4, 1.4), BRASS[1]);
  }, { out: TILE_C[4], lw: 1 });
}

// ---------- the bath tray ----------
// (its middle at 0, y 0 the water's surface; afloat, drawn whole) A round wooden tray adrift on the Grand Bath: a
// little teapot, a cup, and a dish of cucumber slices (two are missing: somebody's eyes are under them somewhere).
export function trayPiece() {
  return piece('ss:tray', [-26, -22, 26, 8], (P) => {
    const tray = soft([[-22, -3], [22, -3], [19, 5], [-19, 5]], 3);
    P.add(tray, lin(0, -3, 0, 5, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[5] });
    P.band(tray, [[-20, -1.6], [20, -1.6]], 1.2, rgba('#ffffff', 0.7));
    // the teapot
    const pot = soft([[-17, -3], [-18, -10], [-13, -14.4], [-7, -14.4], [-2, -10], [-3, -3]], 3.4);
    P.stroke([[-2.6, -9], [2.4, -11.6]], JADE[4], 2.2);
    P.add(pot, sideLit(-18, -2, JADE, 1, 4), true, { lw: 0.8, lc: JADE[5] });
    P.detail(ell(-13, -11, 2.6, 1.3, -0.5), rgba('#ffffff', 0.7));
    P.add(ell(-10, -15.4, 2, 1.4), JADE[3], true, { lw: 0.6, lc: JADE[5] });
    // the cup
    const cup = soft([[3, -3], [2, -8.6], [9, -8.6], [8, -3]], 1.8);
    P.add(cup, sideLit(2, 9, ['#ffffff', '#f6f0e6', '#e0d2c0', '#b8a48e'], 0, 3), true, { lw: 0.7, lc: '#9a8672' });
    // the dish of cucumber slices
    P.add(ell(15, -4.4, 6.4, 2), PAPER[0], true, { lw: 0.6, lc: '#9a8672' });
    for (const [x, y] of [[12.6, -5.6], [16.4, -5.4], [14.6, -6.6]]) {
      P.add(ell(x, y, 2.4, 1), '#c4ecac', true, { lw: 0.4, lc: '#6aa860' });
      P.detail(ell(x, y, 1.2, 0.5), '#e6f8d0');
    }
  }, { out: WOOD[5], lw: 0.9 });
}

// ---------- Lilith's rose trellis ----------
// (its middle at 0,0; planted) A fan of slim white lattice, its top a heart, climbed all over by roses; a rose-pink
// cushion on a low round stool under it.
export const TRELLIS_ROSES = [[-28, -34], [-14, -70], [0, -104], [16, -64], [30, -30], [-6, -44], [10, -88]];
export function trellisPiece() {
  return piece('ss:trellis', [-50, -128, 50, 12], (P) => {
    const W = ['#ffffff', '#f6eef2', '#dcc8d4', '#b89cb0'];
    // the lattice: upright slats fanning out, two hoops across them
    const hoopY = (x, y, hw) => y - 5 * Math.sin(((x + hw) / (hw * 2)) * Math.PI);
    for (const [x0, x1] of [[-10, -34], [-5, -17], [0, 0], [5, 17], [10, 34]]) {
      const ty = x1 ? hoopY(x1, -70, 40) : -90;
      const sl = soft([[x0 - 2, 10], [x0 + 2, 10], [x1 + 2, ty], [x1 - 2, ty]], 0.8);
      P.add(sl, lin(0, -96, 0, 8, [[0, W[0]], [1, W[2]]]), true, { lw: 0.7, lc: W[3] });
    }
    for (const [y, hw] of [[-34, 24], [-70, 40]]) {
      const hoop = poly(ribbon(Array.from({ length: 13 }, (_, k) => [-hw + (k / 12) * hw * 2, hoopY(-hw + (k / 12) * hw * 2, y, hw)]), () => 2.6, { n: 2 }));
      P.add(hoop, lin(0, y - 8, 0, y + 3, [[0, W[0]], [1, W[2]]]), true, { lw: 0.7, lc: W[3] });
      // (each hoop ends in a round knob, a blunt nose)
      for (const x of [-hw, hw]) P.add(ell(x, hoopY(x, y, hw), 4.6, 4.6), lin(0, y - 5, 0, y + 5, [[0, W[0]], [1, W[2]]]), true, { lw: 0.7, lc: W[3] });
    }
    // (and the middle slat in a round boss the heart stands on)
    P.add(ell(0, -90, 4.8, 4.8), lin(0, -95, 0, -85, [[0, W[0]], [1, W[2]]]), true, { lw: 0.7, lc: W[3] });
    // the heart on top
    const ht = heart(0, -104, 15);
    P.add(ht, rgba('#ffffff', 0), true, { lw: 3.4, lc: W[3] });
    P.add(ht, rgba('#ffffff', 0), true, { lw: 1.8, lc: W[0] });
    // the roses climbing it: a soft vine, leaves, blooms
    const r = rng(47);
    const vine = [[-12, 6], [-26, -30], [-10, -52], [-22, -80], [-6, -100], [6, -116], [14, -96], [26, -70], [12, -50], [30, -26], [14, 4]];
    P.stroke(vine, LEAF[3], 1.8);
    for (let i = 0; i < vine.length - 1; i++) for (let k = 0; k < 3; k++) {
      const u = (k + 0.5) / 3;
      const x = vine[i][0] + (vine[i + 1][0] - vine[i][0]) * u + (r() - 0.5) * 8;
      const y = vine[i][1] + (vine[i + 1][1] - vine[i][1]) * u + (r() - 0.5) * 8;
      P.detail(ell(x, y, 4.6, 2.5, r() * 3), r() < 0.5 ? LEAF[2] : LEAF[1]);
    }
    for (const [x, y] of TRELLIS_ROSES) rose(P, x, y, 4.6 + r() * 2);
    // the stool and its cushion
    for (const x of [-30, -40]) P.add(box(x, -9, 2.6, 20, 1.3), sideLit(x, x + 2.6, W, 1, 3), true, { lw: 0.6, lc: W[3] });
    const cu = soft([[-45, -8], [-43, -15], [-26, -15], [-24, -8]], 3.4);
    P.add(cu, lin(0, -15, 0, -8, [[0, ROSE[1]], [1, ROSE[2]]]), true, { lw: 0.8, lc: ROSE[3] });
    P.detail(ell(-38, -13, 5, 1.6), rgba('#ffffff', 0.5));
  }, { out: '#b89cb0', lw: 0.9 });
}

// ---------- the signs ----------
// (its post at 0,0; planted) 'valve': Grandma's old board by the leaky valve: STEAM, do not stand here, signed
// Grandma; and on a pink slip stuck to its corner: (do. it's fun). 'grand': the Lamias' own: a plum board with a gilt
// edge on a slim gilt post, GRAND BATH in gold italic, and under it: residents only (that's us).
export function signPiece(say) {
  if (say === 'grand') {
    return piece(`ss:sign:grand:${F()}`, [-30, -92, 30, 12], (P) => {
      P.add(box(-2.4, -60, 4.8, 72, 2.2), sideLit(-2.4, 2.4, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
      P.add(ell(0, 3, 9, 3.4), sideLit(-9, 9, BRASS, 0, 3), true, { lw: 0.8, lc: BRASS[3] });
      const b = box(-26, -88, 52, 32, 7);
      P.add(b, lin(0, -88, 0, -56, [[0, '#8a4a80'], [1, '#6a3a6a']]), true, { lw: 1.6, lc: BRASS[2] });
      P.add(box(-23, -85, 46, 26, 5), rgba('#ffffff', 0), true, { lw: 0.6, lc: rgba(BRASS[1], 0.8) });
      letterWords(P, 0, -78.4, 'GRAND', 'ssLamia', 40);
      letterWords(P, 0, -70.6, 'BATH', 'ssLamia', 40);
      letterWords(P, 0, -62.4, "residents only (that's us)", 'ssAside', 43);
    }, { out: BRASS[3], lw: 1 });
  }
  return piece(`ss:sign:valve:${F()}`, [-30, -84, 34, 12], (P) => {
    P.add(box(-3, -50, 6, 62, 2.6), sideLit(-3, 3, WOOD, 2, 4), true, { lw: 0.9, lc: WOOD[5] });
    const b = box(-26, -80, 52, 36, 5);
    P.add(b, lin(0, -80, 0, -44, [[0, PAPER[0]], [1, PAPER[2]]]), true, { lw: 1.4, lc: WOOD[4] });
    letterWords(P, 0, -71, 'STEAM', 'ssRent', 44);
    letterWords(P, 0, -62, 'do not stand here', 'ssGranSmall', 46);
    letterWords(P, 9, -53.6, '- Grandma', 'ssMarlo', 30);
    slip(P, 20, -45, 32, 12, -0.12, ["(do. it's fun)"], 'ssAside2', [ROSE[0], ROSE[1]], ROSE[3]);
  }, { out: WOOD[5], lw: 1 });
}

// ---------- the lanterns ----------
// A paper lantern hung from a ceiling (its light's middle at 0,0, its cord `up` to the beam; drawn whole): a round
// cream paper lantern, two red bands, the onsen mark on it, a short tassel.
export function paperLanternPiece(up) {
  return piece(`ss:paper:${up}`, [-16, -up - 2, 16, 26], (P) => {
    P.stroke([[0, -up], [0, -14]], DARK[3], 0.9);
    P.detail(ell(0, -up + 1, 2, 2), BRASS[2]);
    const lan = soft([[-9, -11], [9, -11], [13, -3], [13, 4], [9, 12], [-9, 12], [-13, 4], [-13, -3]], 6);
    P.add(lan, lin(0, -12, 0, 12, [[0, '#fffbe8'], [0.6, '#ffe9b8'], [1, '#f6cc8a']]), true, { lw: 0.9, lc: RED[3] });
    for (const y of [-11.4, 12.4]) P.add(box(-8, y - 2, 16, 4, 2), RED[2], true, { lw: 0.6, lc: RED[3] });
    for (const x of [-7, 0, 7]) P.stroke([[x * 1.1, -9], [x * 1.5, 0.5], [x * 1.1, 10]], rgba(RED[3], 0.22), 0.6, { clip: lan });
    onsenMark(P, 0, 2.6, 5, rgba(RED[2], 0.9), lan);
    P.stroke([[0, 14.4], [0, 22]], RED[2], 1.4);
    P.detail(ell(0, 22.4, 1.6, 2), RED[2]);
  }, { out: RED[3], lw: 0.9 });
}
// A mineral-stone lantern (its foot at 0,0; planted; its light `lit` up from the floor): a stub of pale dripstone, a
// round paper window in it, a mushroom cap of crust on top.
export function stoneLanternPiece() {
  return piece('ss:stonelan', [-18, -56, 18, 12], (P) => {
    const body = soft([[-9, 10], [-10, -8], [-8, -36], [8, -36], [10, -8], [9, 10]], 4);
    P.add(body, lin(0, -36, 0, 8, [[0, CRUST[1]], [1, EARTH[3]]]), true, { lw: 1, lc: EARTH[4] });
    P.band(body, [[-5, -34], [-7, 6]], 2, rgba('#ffffff', 0.7), { blur: 0.5 });
    const win = ell(0, -24, 5.6, 6.4);
    P.add(win, lin(0, -30, 0, -18, [[0, '#fff6d8'], [1, '#ffd890']]), true, { lw: 0.8, lc: EARTH[4] });
    P.stroke([[0, -30], [0, -18]], rgba(EARTH[4], 0.6), 0.7, { clip: win });
    const cap = curve([[-16, -36], [-13, -45], [0, -51], [13, -45], [16, -36], [0, -34]]);
    P.add(cap, lin(0, -51, 0, -34, [[0, CRUST[0]], [1, CRUST[3]]]), true, { lw: 1, lc: EARTH[4] });
    P.band(cap, [[-10, -44], [0, -48.6], [10, -44]], 1.6, rgba('#ffffff', 0.9));
    // a drip or two off the cap's rim
    for (const x of [-11, 9]) P.detail(curve([[x - 2.2, -36], [x - 1.6, -32], [x, -30.4], [x + 1.6, -32], [x + 2.2, -36]]), CRUST[1]);
  }, { out: EARTH[4], lw: 1 });
}
export { TAU, mixHex, EARTH };
