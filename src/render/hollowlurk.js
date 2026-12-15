// Rootwood Hollow's minions waiting disguised as part of their rooms, and giving themselves away as the group comes
// near (2026-12-01, the player's OK, the Moonlit Manor's way: render/manorlurk.js, world/dungeon.js engage):
//   basket   a Truffle Pup in a forager's trug of glowcaps on a limb (the Canopy Door), its curls and gold mushrooms
//            among the caps, one long ear hanging out over the rim; found, the trug rattles and it pops up out of it, a few
//            glowcaps tumbling
//   shrooms  a Mushroom Jelly sat down among a little cluster of ordinary mushrooms, its lace legs bunched up for a
//            stem, being a mushroom: but it peeks now and then, and its lights still hang under the brim; found, it
//            shivers, its eyes pop open and it floats up in a puff of spores; the little ones stay
//   bramble  a Pruning Crab in a soft blackberry bush (the Bramble Tunnels), its hat sat on top for the biggest berry, its
//            eyes peeking over the leaves now and then, its shears snipping at the side; found, the bush shakes and it
//            climbs out over the top in a burst of leaves
//   pod      a Dreamcatcher Spider asleep on its thread under a root, head down, its back one more dreamcatcher hung in
//            the tree, a bubble at its nose; found, its eyes pop open, its fur stands on end and it lets itself down
//   acorns   a Magpie Keykeeper in its heap of acorns and treasure in a root nook (the Root Gate), its long tail sticking
//            out of the back, its crown on top like one more find; found, the heap jostles and it springs out, acorns flying
//   lantern  a Bedtime Bookworm reading in a big lantern hung on a root, lit by its own book, its nightcap hanging out of
//            the window; found, the page blazes up, it gasps and hops out, and the lantern is left dark
// The props stand where their monster stood (the room's own record of them, so they stay after it's gone); drawn
// behind the monsters, their bursts over them. What each hid in stays behind (an empty trug, the little
// mushrooms, a still bush, a bare root, a smaller heap, a dark lantern).
import { TAU, lerp, clamp, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece } from './bossart/kit.js';
import { curls, earPiece, shroomPiece as shroomPiece2 } from './trufflepup/head.js';
import { drawCap } from './mushjelly/head.js';
import { spore } from './mushjelly/shot.js';
import { T as SPIDER, FK, HOOP, COAT, drawHead as spiderHead, drawBack as spiderBack, drawFeather as spiderFeather } from './dreamspider/head.js';
import { stirred } from './dreamspider/fluff.js';
import { T as MAGPIE, drawCrown } from './magpie/head.js';
import { T as WORM, FK as WFK, LWD as WLWD, drawFace as wormFace, drawBrim as wormBrim, drawPom as wormPom, drawGlasses as wormGlasses, drawBook as wormBook, drawSeg as wormSeg, drawLetter } from './bookworm/head.js';
import { drawEyes as crabEyes, drawHat as crabHat } from './prunecrab/head.js';

export const HOLLOW_LURKS = ['basket', 'shrooms', 'bramble', 'pod', 'acorns', 'lantern'];
const BARK = ['#a8744a', '#8a5a34', '#6a4226', '#4a2a16', '#2e1a0e'];
const MOSS = ['#9ad884', '#6ab85a', '#4a8a44', '#2e5a2e'];
const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const easeBack = (u) => {
  const v = clamp(u, 0, 1);
  return 1 + 2.2 * (v - 1) ** 3 + 1.2 * (v - 1) ** 2;
};
const span = (u, a, b) => clamp((u - a) / (b - a), 0, 1);
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// ---------- The props (cached pieces, about their feet) ----------
// a glowcap, as the Canopy Door grows them (render/canopydoor/: a pale stem, a teal cap)
function capAt(P, dx, base, h, r, tilt = 0) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const at = (x, y) => [dx + x * c - y * s, base + x * s + y * c];
  P.add(poly(ribbon(cr([at(0, 0), at(0.6, -h / 2), at(0, -h)], false, 3), () => 1.5, {})), '#f0fff8', true, { lw: 0.6 });
  const cap = poly(cr([at(-r, -h), at(0, -h - r * 0.75), at(r, -h), at(0, -h + 1.5)], true, 4));
  P.add(cap, lin(0, base - h - r, 0, base - h, [[0, '#c8fff4'], [1, '#4ad8c8']]), true, { lw: 0.8, lc: '#1e5a5a' });
  const [hx, hy] = at(-r * 0.3, -h - r * 0.4);
  P.detail(ell(hx, hy, r * 0.3, r * 0.15), rgba('#ffffff', 0.7), { clip: cap });
}
// The Truffle Pup's trug: a shallow woven basket with a bent-wood handle, full of glowcaps (or nearly empty once it's out)
function basketPiece(full) {
  return piece(`hl:basket${full ? 1 : 0}`, [-17, -30, 17, 1], (P) => {
    // the handle, behind
    P.add(poly(ribbon(cr([[-12, -11], [-10, -24], [0, -28], [10, -24], [12, -11]], false, 8), () => 1.6, {})), lin(0, -28, 0, -11, [[0, BARK[0]], [1, BARK[1]]]), true, { lw: 0.8 });
    // what's in it, peeking over the rim
    if (full) {
      capAt(P, -7, -9, 6, 4.4, -0.3);
      capAt(P, 6, -9, 7, 5, 0.25);
      capAt(P, -1, -10, 4, 3.6, 0.05);
    } else capAt(P, 8, -10, 4, 3.4, 0.6);
    // the basket: woven strips, a rolled rim
    const body = poly(cr([[-14, -12], [14, -12], [11, -2], [8, 0], [-8, 0], [-11, -2]], true, 3));
    P.add(body, lin(0, -12, 0, 0, [[0, '#d8a868'], [0.6, '#b8844a'], [1, '#8a5a30']]), true, { lw: 1.1 });
    for (let k = 0; k < 3; k++) P.stroke([[-14 + k, -9 + k * 3], [14 - k, -9 + k * 3]], rgba('#6a4226', 0.45), 0.7, { clip: body });
    for (let x = -11; x <= 11; x += 4) P.stroke([[x, -12], [x * 0.8, 0]], rgba('#f2d29a', 0.45), 0.8, { clip: body });
    P.add(poly(cr([[-15, -13.5], [15, -13.5], [14.5, -10.5], [-14.5, -10.5]], true, 3)), lin(0, -14, 0, -10, [[0, '#ecc488'], [1, '#b8844a']]), true, { lw: 0.9 });
  }, { out: '#5e3a1e', lw: 1.1 });
}
// the Truffle Pup in it: the curly top of its head and its gold mushrooms among the glowcaps, as if they grew there...
function pupCurls(ctx, time, seed, shake) {
  ctx.save();
  ctx.translate(0, -12.5 + shake + Math.sin(time * 3.4 + seed) * 0.3);
  ctx.beginPath();
  curls(0, 0, 8.6, 6.4, 9, 0.16, 0.2).forEach((q, i) => (i ? ctx.lineTo(...q) : ctx.moveTo(...q)));
  ctx.closePath();
  ctx.fillStyle = '#fff9ee';
  ctx.strokeStyle = '#6f4b50';
  ctx.lineWidth = 1;
  ctx.fill();
  ctx.stroke();
  for (const [x, q, k] of [[3.2, 0.3, 0.3], [-1.4, -0.14, 0.46]]) {
    ctx.save();
    ctx.translate(x, -5.6);
    ctx.rotate(q + Math.sin(time * 1.7 + seed) * 0.05);
    ctx.scale(k, k);
    both(ctx, shroomPiece2());
    ctx.restore();
  }
  ctx.restore();
}
// ...and one long cocoa ear forgotten outside, hanging over the rim, giving a flick now and then
function pupEar(ctx, time, seed, shake) {
  const tw = Math.max(0, Math.sin(time * 1.5 + seed) - 0.9) * 7;
  ctx.save();
  ctx.translate(-8.4, -11.6 + shake);
  ctx.rotate(0.12 + tw * 0.5 + Math.sin(time * 2.1 + seed) * 0.05);
  ctx.scale(0.44, 0.44);
  both(ctx, earPiece(false));
  ctx.restore();
}
// the Mushroom Jelly being a mushroom: its legs bunched into a stem, its cap sat down on it, its lights under the brim
function jellyStem() {
  return piece('hl:jellystem', [-9, -16, 9, 2], (P) => {
    const stem = poly(cr([[-4, -15], [4, -15], [4.2, -8], [6.4, -2.6], [5, 0.4], [2.4, -0.6], [0, 0.8], [-2.4, -0.6], [-5, 0.4], [-6.4, -2.6], [-4.2, -8]], true, 6));
    P.add(stem, lin(0, -15, 0, 0, [[0, '#f5bccd'], [0.4, '#ffe6dc'], [1, '#fffaf2']]), true, { lw: 1 });
    for (const [a, b] of [[-1.6, -2.6], [1.6, 2.6]]) P.stroke(cr([[a, -13], [a * 0.8, -7], [b, -1]], false, 4), rgba('#d795c6', 0.75), 0.7, { clip: stem });
  }, { out: '#694a80', lw: 1 });
}
function hidingJelly(ctx, time, seed, r, found) {
  ctx.save();
  ctx.rotate(r * 0.06 + Math.sin(time * 0.8 + seed) * 0.012);
  glow(ctx, 0, -20, 30, '255,217,200', 0.24 + 0.05 * Math.sin(time * 1.3 + seed));
  both(ctx, jellyStem());
  ctx.translate(0, -13.4 + Math.sin(time * 1.5 + seed) * 0.25);
  for (const [x, l] of [[-11.5, 6], [10, 7.4], [-7.4, 8]]) {
    const sw = Math.sin(time * 1.1 + seed + x) * 0.9;
    ctx.strokeStyle = '#d9a0e4';
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.quadraticCurveTo(x, l * 0.6, x + sw, l);
    ctx.stroke();
    spore(ctx, x + sw, l, 1.1, 0.75 + 0.25 * Math.sin(time * 1.7 + x));
  }
  // (a peek now and then: is anyone looking?)
  const peek = (time * 0.31 + seed) % 1;
  const face = found ? 'up' : peek > 0.8 && peek < 0.95 ? 'drowsy' : 'blink';
  drawCap(ctx, 'line', 0, face);
  drawCap(ctx, 'fill', 0, face);
  ctx.restore();
}
// the little mushrooms it sits among: plain fawn caps, nothing like its violet one
function shroomPiece(v) {
  return piece(`hl:shroom${v}`, [-26, -22, 26, 1], (P) => {
    const set = v ? [[-19, 9, 6], [-12, 13, 7.5], [16, 8, 5.5]] : [[18, 8, 5.4], [24, 5.6, 4.2]];
    for (const [dx, h, r] of set) {
      P.add(poly(ribbon(cr([[dx, 0], [dx + 0.8, -h / 2], [dx, -h]], false, 3), (u) => 2.4 - u * 0.6, {})), lin(dx - 2, 0, dx + 2, 0, [[0, '#fff8ec'], [1, '#e8d8c0']]), true, { lw: 0.7 });
      const cap = poly(cr([[dx - r, -h + 0.5], [dx - r * 0.6, -h - r * 0.7], [dx + r * 0.6, -h - r * 0.7], [dx + r, -h + 0.5], [dx, -h + 2]], true, 4));
      P.add(cap, lin(0, -h - r, 0, -h, [[0, '#e8c49a'], [1, '#b8885a']]), true, { lw: 0.8 });
      P.detail(ell(dx - r * 0.35, -h - r * 0.4, r * 0.32, r * 0.16), rgba('#ffffff', 0.55), { clip: cap });
    }
    // a tuft of moss at their feet
    P.add(ell(v ? -14 : 16, -0.5, 9, 2.4), MOSS[1], true, { lw: 0.6, lc: MOSS[3] });
  }, { out: '#6a4630', lw: 0.8 });
}
// The Pruning Crab's bush: soft looping bramble stems in a round clump, leaves, blackberries, a pink blossom; never a thorn
function bushPiece() {
  return piece('hl:bush', [-24, -34, 24, 2], (P) => {
    P.add(poly(cr([[-21, 0], [-22, -14], [-14, -27], [0, -31], [14, -27], [22, -14], [21, 0]], true, 6)), rad(-4, -22, 30, [[0, '#7aa44a'], [0.7, '#4e7a34'], [1, '#3a5a2a']]), true, { lw: 1.2 });
    for (let k = 0; k < 9; k++) {
      const cx = -14 + hash(k) * 28;
      const cy = -6 - hash(k + 7) * 20;
      const r = 5 + hash(k + 3) * 5;
      const a0 = hash(k + 11) * 6;
      const pts = [];
      for (let u = 0; u <= 1; u += 0.1) pts.push([cx + Math.cos(a0 + u * 4.4) * r, cy + Math.sin(a0 + u * 4.4) * r]);
      P.add(poly(ribbon(pts, (u) => 1.8 - u * 0.8, { n: 12 })), lin(0, cy - r, 0, cy + r, [[0, '#9ac860'], [1, '#5a8a3a']]), true, { lw: 0.6 });
    }
    for (let k = 0; k < 8; k++) {
      const x = -16 + hash(k + 20) * 32;
      const y = -4 - hash(k + 30) * 22;
      P.add(ell(x, y, 3.4, 1.8, hash(k + 40) * 3), '#8ac45a', true, { lw: 0.5 });
    }
    for (const [x, y] of [[-9, -10], [7, -19], [12, -7], [-3, -24]]) {
      P.add(ell(x, y, 2.7, 2.9), '#5f3798', true, { lw: 0.6 });
      for (const [a, b] of [[-1.2, -0.9], [1.1, -1], [0, 0.6], [-1.5, 1.1], [1.5, 1]]) P.detail(ell(x + a, y + b, 0.95, 0.95), '#8e5cc0');
      P.detail(ell(x + 0.9, y - 1.3, 0.5, 0.45), rgba('#ffffff', 0.8));
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      P.add(ell(-12 + Math.cos(a) * 2, -20 + Math.sin(a) * 2, 1.7, 1.7), '#ffc8dc', true, { lw: 0.4 });
    }
    P.add(ell(-12, -20, 1, 1), '#ffe08a', false);
  }, { out: '#2e4a22', lw: 1.2 });
}
// the Pruning Crab in it: its hat sat on top for the biggest berry of all; its eyes up over the leaves now and then, is
// anyone looking? and its shears out at the side, never quite able to leave a twig alone
function bladePiece() {
  return piece('hl:blade', [-4, -20, 8, 5], (P) => {
    const b = poly(cr([[-0.4, 3], [2.4, 1], [4, -5], [3.8, -11], [1.6, -16.4], [0, -17.4], [-0.5, -12], [-0.5, -4]], true, 6));
    P.add(b, lin(0, 0, 4, 0, [[0, '#f4f7ff'], [0.5, '#dfe6f4'], [1, '#a9b4d2']]), true, { lw: 1 });
    P.stroke(cr([[0.9, -3], [1.1, -9], [0.7, -14.4]], false, 4), '#ffffff', 0.9, { clip: b });
  }, { out: '#6b3d5c', lw: 1 });
}
function hidingCrab(ctx, time, seed, r, found) {
  const peek = (time * 0.23 + seed) % 1;
  const up = found ? 1 : Math.sin(clamp((peek - 0.62) / 0.26, 0, 1) * Math.PI) ** 0.5;
  ctx.save();
  ctx.translate(3, -14 - up * 12.5);
  ctx.scale(0.8, 0.8);
  const face = found ? 'up' : peek > 0.73 && peek < 0.75 ? 'blink' : 'calm';
  for (const mode of ['line', 'fill']) crabEyes(ctx, mode, 0, face);
  ctx.restore();
  // (two quick snips, every few seconds)
  const q = (time + seed) % 3.4;
  const snip = found ? 0 : Math.max(Math.sin(span(q, 0.2, 0.5) * Math.PI), Math.sin(span(q, 0.6, 0.9) * Math.PI));
  ctx.save();
  ctx.translate(17, -13);
  ctx.rotate(0.95 + r * 0.06 + Math.sin(time * 1.1 + seed) * 0.03);
  for (const sd of [-1, 1]) {
    ctx.save();
    ctx.scale(sd, 1);
    ctx.rotate(0.06 + 0.3 * (found ? 1 : 0.35 + 0.65 * snip));
    both(ctx, bladePiece());
    ctx.restore();
  }
  ctx.restore();
}
function hidingHat(ctx, time, seed, r) {
  ctx.save();
  ctx.translate(-6.4, -27.6 - Math.abs(r) * 1.4);
  ctx.rotate(-0.1 + r * 0.1 + Math.sin(time * 0.9 + seed) * 0.02);
  ctx.scale(0.8, 0.8);
  for (const mode of ['line', 'fill']) crabHat(ctx, mode, 0);
  ctx.restore();
}
// the root the Dreamcatcher Spider (or the Bedtime Bookworm's lantern) hangs from, out of the dark above
function rootPiece(len) {
  return piece(`hl:root${len}`, [-10, -len - 4, 10, 4], (P) => {
    const line = cr([[0, 0], [-4, -len * 0.35], [3, -len * 0.7], [-2, -len]], false, 8);
    P.add(poly(ribbon(line, (u) => 1.6 + u * 2.4, { n: 12 })), lin(0, -len, 0, 0, [[0, BARK[3]], [1, BARK[2]]]), true, { lw: 1 });
  }, { out: BARK[4], lw: 1 });
}
// the Dreamcatcher Spider asleep on its thread, head down: its back one more dreamcatcher hung in the tree, its feathers
// and its socks dangling, a bubble at its nose; found, its eyes pop open and its fur stands on end
function sockPiece() {
  return piece('hl:sock', [-4, -2, 4, 12], (P) => {
    P.add(poly(cr([[-2, 0], [2, 0], [2.2, 8], [1.4, 10.4], [-1.4, 10.4], [-2.2, 8]], true, 5)), lin(-2, 0, 2, 0, [[0, '#fff2de'], [1, '#e8cdc4']]), true, { lw: 2 });
    P.add(poly([[-2.1, 0], [2.1, 0], [2.1, 2], [-2.1, 2]]), '#e88fb0', false);
  }, { out: SPIDER.out, lw: 2 });
}
const thread = (ctx, y0, y1, x1 = 0) => {
  ctx.beginPath();
  ctx.moveTo(0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = '#8a86c0';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.strokeStyle = '#f6f2ff';
  ctx.lineWidth = 0.8;
  ctx.stroke();
};
function hidingSpider(ctx, time, seed, found) {
  const t = time + seed;
  const puff = found > 0 ? ease(found * 3) : 0;
  const coats = { head: stirred(COAT.head, t, puff), back: stirred(COAT.back, t + 0.6, puff) };
  const breath = Math.sin(t * 1.3);
  const face = found > 0.12 ? 'startle' : 'doze';
  const parts = (mode) => {
    spiderBack(ctx, mode, 0, coats, breath);
    [1.35, 1.95, 2.6].forEach((q, i) => {
      ctx.save();
      ctx.translate((HOOP.x + Math.cos(q) * (HOOP.r + 1)) * FK, (HOOP.y + Math.sin(q) * (HOOP.r + 1)) * FK);
      ctx.rotate(0.07 * Math.sin(t * 1.1 + i * 1.3));
      spiderFeather(ctx, mode, 0, i);
      ctx.restore();
    });
    for (const [x, y, q, f] of [[-8.4, 5.6, 0.42, 0], [10, 5.4, -0.46, 1], [-5.6, 9.4, 0.16, 2], [12, 10, -0.2, 3]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(q + 0.06 * Math.sin(t * 1.2 + f * 1.7) + (found > 0 ? Math.sin(time * 34 + f) * 0.12 : 0));
      drawPiece(ctx, sockPiece(), mode);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(2.2, 13.4 + breath * 0.25);
    ctx.scale(0.92, -0.92);
    spiderHead(ctx, mode, 0, face, coats, breath);
    ctx.restore();
  };
  parts('line');
  parts('fill');
  if (found > 0) return;
  // (the bubble, growing and shrinking as it breathes)
  const r = 2.6 + 0.9 * breath;
  ctx.beginPath();
  ctx.arc(8 + r * 0.6, 8.4 - r * 0.4, r, 0, TAU);
  ctx.fillStyle = 'rgba(200,222,255,0.6)';
  ctx.fill();
  ctx.strokeStyle = '#6f7fc0';
  ctx.lineWidth = 0.7;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(8 + r * 0.3, 8.4 - r * 0.75, r * 0.24, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
}
// The magpie's heap: acorns and whatever else shone, piled in a root nook, a couple of oak leaves
function acornAt(P, x, y, r, tilt) {
  const c = Math.cos(tilt);
  const s = Math.sin(tilt);
  const at = (px, py) => [x + px * c - py * s, y + px * s + py * c];
  const nut = poly(cr([at(-r * 0.85, -r * 0.2), at(-r * 0.6, r * 0.85), at(0, r * 1.25), at(r * 0.6, r * 0.85), at(r * 0.85, -r * 0.2)], true, 4));
  P.add(nut, lin(x - r, 0, x + r, 0, [[0, '#e8b070'], [0.6, '#c88a4a'], [1, '#9a6232']]), true, { lw: 0.6 });
  P.detail(ell(...at(-r * 0.3, r * 0.3), r * 0.18, r * 0.36, tilt), rgba('#ffffff', 0.4), { clip: nut });
  const cap = poly(cr([at(-r, -r * 0.1), at(-r * 0.7, -r * 0.8), at(0, -r * 0.95), at(r * 0.7, -r * 0.8), at(r, -r * 0.1)], true, 4));
  P.add(cap, lin(0, y - r, 0, y, [[0, '#9a6c44'], [1, '#5a3a22']]), true, { lw: 0.6 });
  P.stroke([at(0, -r * 0.95), at(r * 0.2, -r * 1.35)], '#5a3a22', 0.6);
}
function heapPiece(full) {
  return piece(`hl:heap${full ? 1 : 0}`, [-22, -22, 22, 2], (P) => {
    // the nook: a root arching over the back of it
    P.add(poly(ribbon(cr([[-20, 0], [-18, -14], [-6, -20], [8, -19], [19, -10], [21, 0]], false, 10), (u) => 3.6 - Math.sin(u * Math.PI) * 1.2, { n: 14 })), lin(0, -20, 0, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1 });
    P.add(ell(-8, -18.5, 6, 2), MOSS[1], true, { lw: 0.6, lc: MOSS[3] });
    const set = full
      ? [[-11, -3.2, 4, -0.3], [-3, -3.4, 4.2, 0.2], [5, -3.2, 4, -0.1], [12, -3, 3.6, 0.4], [-7, -9.4, 4, 0.3], [1, -9.8, 4.2, -0.2], [9, -9, 3.8, 0.1], [-2, -15.4, 4, 0.1]]
      : [[-9, -3.2, 4, -0.3], [2, -3.4, 4.2, 0.2], [11, -3, 3.6, 0.4], [-4, -9.4, 4, 0.3]];
    for (const [x, y, r, t] of set) acornAt(P, x, y, r, t);
    // its treasures in among them: coins, a silver button, a bead
    const coin = (x, y, r, M) => {
      const c = ell(x, y, r, r);
      P.add(c, lin(x - r, y - r, x + r, y + r, [[0, M.lt], [0.5, M.base], [1, M.sh]]), true, { lw: 0.6 });
      P.detail(ell(x, y, r * 0.6, r * 0.6), 'rgba(0,0,0,0)', { clip: c, stroke: M.line, slw: 0.5 });
      P.detail(ell(x - r * 0.35, y - r * 0.4, r * 0.26, r * 0.18, -0.6), M.hi, { clip: c });
    };
    for (const [x, y, r, M] of full ? [[-7.4, -5.6, 2.7, 'GOLD'], [8.6, -5.4, 2.4, 'SILVER'], [4.6, -13.4, 2.6, 'GOLD'], [15.6, -2, 2, 'GOLD']] : [[-3.4, -5.4, 2.5, 'GOLD'], [7, -2.6, 2.2, 'SILVER']]) coin(x, y, r, MAGPIE[M]);
    P.add(ell(-13.8, -7, 1.9, 1.9), lin(-15, -9, -12, -5, [[0, MAGPIE.GEM.lt], [1, MAGPIE.GEM.sh]]), true, { lw: 0.6 });
    P.detail(ell(-14.4, -7.7, 0.5, 0.5), '#ffffff');
    // a couple of oak leaves tucked in
    for (const [x, y, a] of [[-16, -2, -0.6], [16, -6, 0.8]]) {
      P.add(poly(cr([[x, y], [x + Math.cos(a) * 3, y - 3], [x + Math.cos(a) * 7, y - 2 + Math.sin(a) * 4], [x + Math.cos(a) * 4, y + 2]], true, 4)), '#d89a4a', true, { lw: 0.5 });
    }
  }, { out: '#5a3418', lw: 0.9 });
}
// its long tail sticking up out of the back of the heap, its ring on it, flicking now and then
function magpieTail(ctx, time, seed, shake) {
  const flick = Math.max(0, Math.sin(time * 0.9 + seed * 3) - 0.88) * 3;
  ctx.save();
  ctx.translate(-9, -13.5);
  ctx.rotate(Math.sin(time * 1.2 + seed) * 0.04 - flick * 0.25 + shake * 0.12);
  const leaf = (k) => {
    const L = 24 - (2 - k) * 3.4;
    const q = -0.5 - (2 - k) * 0.17;
    const at = (u, b) => [Math.sin(q) * L * u + b, -Math.cos(q) * L * u];
    return poly(ribbon([at(0, 0), at(0.4, 0.3), at(0.75, -0.2), at(1, -1.2)], (u) => (2.4 + 1.9 * Math.min(1, u * 1.4)) * Math.sqrt(Math.max(0.02, 1 - (Math.max(0, u - 0.82) / 0.18) ** 2)), { n: 8, caps: false }));
  };
  drawPiece(ctx, magpieTailPiece(leaf), 'line');
  drawPiece(ctx, magpieTailPiece(leaf), 'fill');
  ctx.restore();
}
function magpieTailPiece(leaf) {
  return piece('hl:magtail', [-24, -28, 8, 4], (P) => {
    for (let k = 0; k < 3; k++) {
      const f = leaf(k);
      P.add(f, lin(0, 0, -12, -22, [[0, MAGPIE.F.sh], [0.45, k === 2 ? '#3f8fa8' : '#3a6a90'], [0.8, k === 2 ? MAGPIE.SHEEN.teal : '#4a7fae'], [1, MAGPIE.SHEEN.violet]]), true, { lw: 1.6 });
      P.detail(f, 'rgba(0,0,0,0)', { stroke: rgba(MAGPIE.F.deep, 0.7), slw: 0.6 });
    }
    P.stroke(cr([[-1.2, -9.4], [-4.6, -10.4], [-8.4, -8]], false, 5), MAGPIE.out, 3);
    P.stroke(cr([[-1.2, -9.4], [-4.6, -10.4], [-8.4, -8]], false, 5), MAGPIE.GOLD.base, 1.8);
    P.stroke(cr([[-1.4, -9.8], [-4.6, -10.8], [-8, -8.6]], false, 5), MAGPIE.GOLD.hi, 0.6);
  }, { out: MAGPIE.out, lw: 1.6 });
}
// its crown on top of the heap, one more treasure (it's on its head), bobbing up a touch when it peeks; a glint on it
function heapCrown(ctx, time, seed, shake) {
  const peek = Math.max(0, Math.sin(time * 0.55 + seed * 2) - 0.6) * 2.5;
  ctx.save();
  ctx.translate(3, -23 - peek * 1.6);
  ctx.rotate(-0.1 + shake * 0.1);
  ctx.scale(0.6, 0.6);
  drawCrown(ctx, 'line');
  drawCrown(ctx, 'fill');
  ctx.restore();
  const g = (time * 0.4 + seed) % 1;
  if (g < 0.22) twinkleAt(ctx, 7.4, -29 - peek * 1.6, 3 * Math.sin((g / 0.22) * Math.PI));
}
const twinkleAt = (ctx, x, y, r) => {
  if (r < 0.1) return;
  ctx.beginPath();
  cr([...Array(8)].map((_, i) => [x + Math.cos((i * Math.PI) / 4) * r * (i % 2 ? 0.4 : 1), y + Math.sin((i * Math.PI) / 4) * r * (i % 2 ? 0.4 : 1)]), true, 4).forEach((p, i) => (i ? ctx.lineTo(...p) : ctx.moveTo(...p)));
  ctx.closePath();
  ctx.fillStyle = '#fffdf0';
  ctx.fill();
};
// The Bedtime Bookworm's lantern: the Root Gate's glowing pod grown big and round, a window in the front of it.
const PANE = [0, 2.4, 11.8, 12.6]; // (its window: middle and radii)
function lanternBackPiece(lit) {
  return piece(`hl:lanternback${lit ? 1 : 0}`, [-20, -20, 20, 20], (P) => {
    const [x, y, rx, ry] = PANE;
    P.add(ell(x, y, rx + 1.5, ry + 1.5), rad(x + 5, y + 4, 19, lit ? [[0, '#fff0c0'], [0.5, '#e9a860'], [1, '#8a5034']] : [[0, '#7a5238'], [1, '#45291e']]), false);
  }, { out: '#6a3a14', lw: 1 });
}
function lanternFrontPiece(lit) {
  return piece(`hl:lanternfront${lit ? 1 : 0}`, [-21, -27, 21, 26], (P) => {
    const [x, y, rx, ry] = PANE;
    const at = (q, r) => [x + Math.cos(q) * (rx + r), y + Math.sin(q) * (ry + r)];
    const ring = (r) => cr([...Array(16)].map((_, i) => at((i / 16) * TAU, r)), true, 4);
    // (its paper shell, all round the window: the window itself cut out of it)
    const shell = new Path2D();
    shell.addPath(ell(0, 0, 16.6, 21));
    const hole = ring(0).reverse();
    hole.forEach((p, i) => (i ? shell.lineTo(...p) : shell.moveTo(...p)));
    shell.closePath();
    const tone = lit ? [[0, '#fff4c8'], [0.6, '#ffd98a'], [1, '#e8a84a']] : [[0, '#e8cf9c'], [0.6, '#cda468'], [1, '#a5763e']];
    P.add(shell, rad(-4, -4, 24, tone), true, { rule: 'evenodd', lw: 1.4 });
    for (const k of [-1, 0, 1]) P.stroke(cr([[k * 4.5, -21], [k * 14.6, 0], [k * 4.5, 21]], false, 6), rgba('#8a5a2a', 0.75), 1.2, { clip: shell });
    P.stroke([...ring(0.9), ring(0.9)[0]], '#6a3a14', 2.3);
    P.stroke([...ring(0.9), ring(0.9)[0]], lit ? '#c98544' : '#9a6a3c', 1.2);
    P.stroke(cr([[-12.8, -9.6], [-10, -14], [-6, -17]], false, 5), rgba('#fffdf0', lit ? 0.85 : 0.4), 1.4);
    P.add(ell(0, -20.6, 6, 2.6), BARK[2], true, { lw: 0.9 });
    P.add(ell(0, 21, 3.4, 1.7), BARK[2], true, { lw: 0.8 });
  }, { out: '#6a3a14', lw: 1.4 });
}
// its nightcap, folded over, hanging out over the window's edge (in its head's own units)
function nightcapPiece() {
  return piece('hl:nightcap', [-36, -38, 16, 12], (P) => {
    const { CAP, GOLD } = WORM;
    const cap = poly(ribbon(cr([[-1.6, -12], [-5, -22], [-16, -24], [-24.5, -15], [-27, -3]], false, 8), (u) => 9.6 - u * 7.4, { n: 24 }));
    P.add(cap, lin(2, -28, -24, 0, [[0, CAP.lt], [0.55, CAP.base], [1, CAP.sh]]), true, { lw: 2.2, lc: CAP.deep });
    for (const [x, y, r] of [[-1, -19, 2.2], [-9.5, -23, 1.7], [-19, -18.5, 1.8]]) P.detail(poly(cr([...Array(10)].map((_, i) => [x + Math.cos((i * Math.PI) / 5 - 1.57) * r * (i % 2 ? 0.5 : 1), y + Math.sin((i * Math.PI) / 5 - 1.57) * r * (i % 2 ? 0.5 : 1)]), true, 2)), GOLD.lt, { clip: cap });
  }, { out: WORM.out, lw: WLWD });
}
const feelerOf = (ctx, x, y, q, len) => {
  const tx = x + Math.cos(q) * len;
  const ty = y + Math.sin(q) * len;
  for (const [col, w] of [[WORM.out, 2.6], [WORM.G.sh, 1.2]]) {
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(q - 0.5) * len * 0.6, y + Math.sin(q - 0.5) * len * 0.6, tx, ty);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(tx, ty, 1.7, 0, TAU);
  ctx.fillStyle = WORM.SOCK.base;
  ctx.fill();
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = WORM.out;
  ctx.stroke();
};
// the bookworm at its window: its eyes along the lines, a page turned now and then; `found` 0..1, it looks up and gasps
function readingWorm(ctx, time, seed, found) {
  const t = time + seed;
  const line = (t % 2.4) / 2.4;
  const face = found > 0.1 ? 'wow' : t % 4.1 < 0.12 ? 'blink' : ['read0', 'read1', 'read2'][Math.min(2, Math.floor(line * 3))];
  const page = found > 0 ? -1 : clamp((t % 5.6) / 0.5, 0, 1.01);
  const up = ease(clamp(found * 4, 0, 1));
  const breath = Math.sin(t * 1.7) * 0.35;
  ctx.save();
  ctx.translate(-1.6, 0.6 - breath - up * 2.4);
  ctx.rotate(0.1 - up * 0.2 + Math.sin(t * 0.9) * 0.02);
  ctx.save();
  ctx.scale(WFK, WFK);
  both(ctx, nightcapPiece());
  ctx.restore();
  feelerOf(ctx, 3, -6.6, -1.05 - up * 0.3 + Math.sin(t * 1.4) * 0.06, 5.2);
  feelerOf(ctx, 5.4, -5.6, -0.7 - up * 0.3 + Math.sin(t * 1.4 + 1) * 0.06, 5);
  for (const mode of ['line', 'fill']) {
    wormFace(ctx, mode, 0, face);
    wormBrim(ctx, mode, 0);
  }
  for (const mode of ['line', 'fill']) wormPom(ctx, mode, 0, -27 * WFK, -0.5 * WFK, Math.sin(t * 1.1) * 0.2);
  wormGlasses(ctx, 'fill', 0, 0);
  ctx.restore();
  ctx.save();
  ctx.translate(4.6, 16.4 - breath * 0.5 - up * 1.6);
  ctx.rotate(0.06 - up * 0.1);
  for (const mode of ['line', 'fill']) wormBook(ctx, mode, 0, page < 1 ? page : -1);
  ctx.restore();
}

// ---------- The room's record of its props ----------
function propsOf(world) {
  const room = world.dungeon?.room;
  if (!room) return [];
  if (!room.hlurk) room.hlurk = world.mobs.filter((m) => HOLLOW_LURKS.includes(m.spawn?.lurk)).map((m) => ({ kind: m.spawn.lurk, x: m.x, y: m.spawn.y ?? m.y, m }));
  return room.hlurk;
}
// How far along its way out a monster is: -1 still waiting, 0..1 coming out, 1 out.
function stage(m) {
  if (!m.revealed) return -1;
  if (!m.appear) return 1;
  return clamp((m.appear.t - m.appear.delay) / m.appear.dur, 0, 1);
}
// where a hanging thing hangs: the pod's middle above the floor
const POD_Y = -54;
const LANTERN_Y = -54;
// (the spider on its thread: how high its feet are as it lets itself down)
const spiderDrop = (u) => {
  const v = span(u, 0.42, 0.92);
  return -36 * (1 - v * v * (3 - 2 * v));
};

// The monster itself while it comes out (as render/manorlurk.js lurkLook): alpha, a lift, a scale about its feet,
// a clip line it rises over; or hidden; null once it's out.
export function hollowLurkLook(m) {
  const k = m.spawn?.lurk;
  if (!HOLLOW_LURKS.includes(k)) return null;
  const u = stage(m);
  if (u >= 1) return null;
  if (u < 0) return { hide: true };
  // (up out of the trug or the heap over its rim, then a hop down beside it)
  if (k === 'basket' || k === 'acorns') {
    const rim = k === 'basket' ? -12 : -14;
    if (u < 0.3) return { hide: true };
    if (u < 0.55) return { a: 1, s: 0.85, dy: rim - lerp(-12, 10, ease(span(u, 0.3, 0.55))), clipY: rim };
    const v = span(u, 0.55, 0.95);
    return { a: 1, s: lerp(0.85, 1, v), dy: lerp(rim - 10, 0, ease(v)) - Math.sin(v * Math.PI) * 12 };
  }
  // (its cap up off the ground from where it sat, its legs let down under it)
  if (k === 'shrooms') return u < 0.4 ? { hide: true } : { a: 1, s: 1, dy: lerp(12, 0, ease(span(u, 0.4, 0.7))) - Math.sin(span(u, 0.4, 0.95) * Math.PI) * 9, clipY: 0 };
  if (k === 'bramble') return u < 0.4 ? { hide: true } : { a: 1, s: lerp(0.6, 1, easeBack(span(u, 0.4, 0.8))), dy: -lerp(12, 0, ease(span(u, 0.4, 0.9))) - Math.sin(span(u, 0.4, 0.9) * Math.PI) * 16 };
  if (k === 'pod') return u < 0.42 ? { hide: true } : { a: 1, s: lerp(0.88, 1, ease(span(u, 0.42, 0.6))), dy: spiderDrop(u) };
  if (k === 'lantern') return u < 0.5 ? { hide: true } : { a: 1, s: lerp(0.86, 1, ease(span(u, 0.5, 0.75))), dy: lerp(LANTERN_Y + 17, 0, span(u, 0.5, 0.92) ** 2) - Math.sin(span(u, 0.5, 0.92) * Math.PI) * 9 };
  return null;
}

// The props, behind the monsters.
export function drawHollowLurkBack(ctx, world, cam, time) {
  for (const p of propsOf(world)) {
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (x < -60 || x > 700) continue;
    const u = stage(p.m);
    const seed = (p.x * 0.37) % 6.28;
    // found: a rattle growing until it gives
    const rattle = (until) => (u < 0 || u >= until ? 0 : Math.sin(time * 38) * span(u, 0, until));
    ctx.save();
    ctx.translate(x, y);
    if (p.kind === 'basket') {
      const r = rattle(0.3);
      ctx.rotate(r * 0.08);
      if (u < 0.3) {
        glow(ctx, 0, -16, 22, '138,232,220', 0.32 + 0.06 * Math.sin(time * 1.6 + seed));
        pupCurls(ctx, time, seed, -Math.abs(r) * 2);
      }
      both(ctx, basketPiece(u < 0.3));
      if (u < 0.3) pupEar(ctx, time, seed, -Math.abs(r) * 1.2);
    } else if (p.kind === 'shrooms') {
      both(ctx, shroomPiece(1));
      if (u < 0.4) {
        // (shivering once it's found, its eyes popping open; facing the way it will come out)
        ctx.save();
        ctx.scale((p.m.dir ?? 1) < 0 ? -1 : 1, 1);
        hidingJelly(ctx, time, seed, rattle(0.4), u > 0.2);
        ctx.restore();
      }
      both(ctx, shroomPiece(0));
    } else if (p.kind === 'bramble') {
      const r = u < 0 ? 0 : u < 0.4 ? rattle(0.4) : Math.sin(time * 30) * (1 - span(u, 0.4, 1)) * 0.6;
      ctx.save();
      ctx.scale((p.m.dir ?? 1) < 0 ? -1 : 1, 1);
      ctx.rotate(r * 0.05);
      if (u < 0.4) hidingCrab(ctx, time, seed, r, u > 0.12);
      both(ctx, bushPiece());
      if (u < 0.4) hidingHat(ctx, time, seed, r);
      ctx.restore();
    } else if (p.kind === 'pod') {
      ctx.save();
      ctx.translate(0, POD_Y - 24);
      both(ctx, rootPiece(90));
      ctx.restore();
      if (u < 0.42) {
        const r = rattle(0.42);
        ctx.save();
        ctx.translate(0, POD_Y - 24);
        ctx.rotate(Math.sin(time * 0.7 + seed) * 0.05 + r * 0.05);
        thread(ctx, -2, 18);
        ctx.translate(0, 27);
        ctx.scale((p.m.dir ?? 1) < 0 ? -1 : 1, 1);
        hidingSpider(ctx, time, seed, u < 0 ? 0 : span(u, 0, 0.42));
        ctx.restore();
      } else {
        // (letting itself down on its thread; then the thread drifts loose and is gone)
        const gone = span(u, 0.92, 1);
        if (gone < 1) {
          ctx.globalAlpha *= 1 - gone;
          thread(ctx, POD_Y - 26, lerp(spiderDrop(u) - 24, POD_Y, ease(gone)), gone * 3);
        }
      }
    } else if (p.kind === 'acorns') {
      const r = rattle(0.3);
      if (u < 0.3) magpieTail(ctx, time, seed, r);
      if (u < 0.3) heapCrown(ctx, time, seed, r);
      ctx.save();
      ctx.translate(r * 0.8, 0);
      both(ctx, heapPiece(u < 0.3));
      ctx.restore();
    } else if (p.kind === 'lantern') {
      const open = u >= 0.5;
      const bright = u < 0 ? 0 : ease(span(u, 0, 0.4)) * (1 - span(u, 0.5, 0.8));
      glow(ctx, 0, LANTERN_Y, 46, '255,214,140', (open ? 0 : 0.4 + 0.05 * Math.sin(time * 1.5 + seed)) + bright * 0.45);
      ctx.save();
      ctx.translate(0, LANTERN_Y - 21);
      both(ctx, rootPiece(90));
      ctx.restore();
      ctx.save();
      ctx.translate(0, LANTERN_Y - 22);
      // (swinging a little, and swinging well once it has been jumped out of)
      ctx.rotate(Math.sin(time * 0.8 + seed) * 0.035 + rattle(0.5) * 0.06 + (open ? Math.sin((u - 0.5) * 22) * 0.16 * (1 - span(u, 0.5, 1)) : 0));
      ctx.translate(0, 22);
      ctx.scale((p.m.dir ?? 1) < 0 ? -1 : 1, 1);
      both(ctx, lanternBackPiece(!open));
      if (!open) {
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(PANE[0], PANE[1], PANE[2] + 1, PANE[3] + 1, 0, 0, TAU);
        ctx.clip();
        glow(ctx, 5, 4, 13, '255,246,206', 0.7 + bright * 0.3);
        for (const mode of ['line', 'fill']) wormSeg(ctx, mode, 0, 4, -2.6, 13, 0, 7.4);
        ctx.restore();
      }
      both(ctx, lanternFrontPiece(!open));
      if (!open) readingWorm(ctx, time, seed, u < 0 ? 0 : span(u, 0, 0.5));
      ctx.restore();
    }
    ctx.restore();
  }
}

// Their bursts, over the monsters: glowcaps tumbling, a puff of spores, leaves and petals, a twinkle of dust off
// the dreamcatcher, acorns flying, letters; a twinkle as each one lands.
export function drawHollowLurkFront(ctx, world, cam, time) {
  for (const p of propsOf(world)) {
    const u = stage(p.m);
    if (u < 0 || u >= 1 || !p.m.appear) continue;
    const x = p.x - cam.x;
    const y = p.y - cam.y;
    if (x < -60 || x > 700) continue;
    const seed = (p.x * 13) % 7;
    ctx.save();
    ctx.translate(x, y);
    if (p.kind === 'basket' && u > 0.3) {
      // two glowcaps tumbling out over the rim
      const f = span(u, 0.3, 0.9);
      for (const sd of [-1, 1]) {
        ctx.save();
        ctx.globalAlpha *= 1 - span(f, 0.75, 1);
        ctx.translate(sd * (6 + f * 18), -14 - Math.sin(f * Math.PI) * 14 + f * 13);
        ctx.rotate(sd * f * 4);
        glow(ctx, 0, -1, 8, '138,232,220', 0.35);
        ctx.strokeStyle = '#1e5a5a';
        ctx.lineWidth = 0.6;
        ctx.fillStyle = '#f0fff8';
        ctx.beginPath();
        ctx.roundRect(-1, -1, 2, 5, 1);
        ctx.fill();
        ctx.stroke();
        const cg = ctx.createLinearGradient(0, -5, 0, -1);
        cg.addColorStop(0, '#c8fff4');
        cg.addColorStop(1, '#4ad8c8');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(-4, -0.6);
        ctx.quadraticCurveTo(-3.6, -5, 0, -5.2);
        ctx.quadraticCurveTo(3.6, -5, 4, -0.6);
        ctx.quadraticCurveTo(0, 0.6, -4, -0.6);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    } else if (p.kind === 'shrooms' && u > 0.3) {
      const f = span(u, 0.3, 0.95);
      // (shaken off its brim, both sides, drifting out and down)
      for (let i = 0; i < 12; i++) {
        const sd = i % 2 ? 1 : -1;
        const out = 15 + hash(i + 50) * 5 + ease(f) * (5 + hash(i + 60) * 18);
        spore(ctx, sd * out, -14 - hash(i + 70) * 12 - Math.sin(f * Math.PI) * (4 + hash(i + 80) * 12) + f * f * 12, 0.8 + hash(i + 90) * 0.6, Math.min(1, f * 8) * (1 - f));
      }
    } else if (p.kind === 'bramble' && u > 0.32) {
      const f = span(u, 0.32, 1);
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i - 3.5) * 0.44 + seed * 0.1;
        const r = 8 + f * 30;
        leaf(ctx, Math.cos(a) * r, -18 + Math.sin(a) * r + f * f * 24, a + f * 5, 1 - f * 0.6, i % 3 ? '#8ac45a' : '#ffc8dc');
      }
    } else if (p.kind === 'pod' && u > 0.3 && u < 0.85) {
      const f = span(u, 0.3, 0.85);
      for (let i = 0; i < 6; i++) twinkle(ctx, Math.cos(i * 1.1 + seed) * (4 + f * 14), POD_Y + Math.sin(i * 1.1 + seed) * (4 + f * 10) + f * 10, 1.8 * (1 - f) + 0.4);
    } else if (p.kind === 'acorns' && u > 0.25) {
      const f = span(u, 0.25, 0.9);
      for (const [sd, sp] of [[-1, 1], [1, 0.8], [-1, 0.55], [1, 1.25]]) {
        ctx.save();
        ctx.globalAlpha *= 1 - span(f, 0.8, 1);
        ctx.translate(sd * sp * (5 + f * 22), -14 - Math.sin(f * Math.PI) * 18 * sp + f * 14);
        ctx.rotate(sd * f * 6);
        ctx.fillStyle = '#c88a4a';
        ctx.strokeStyle = '#5a3418';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.ellipse(0, 1, 2.4, 3, 0, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#7a5232';
        ctx.beginPath();
        ctx.ellipse(0, -1.4, 2.8, 1.6, 0, Math.PI, TAU);
        ctx.fill();
        ctx.restore();
      }
    } else if (p.kind === 'lantern' && u > 0.4 && u < 0.98) {
      // the letters it was in the middle of, jumping out after it
      const f = span(u, 0.4, 0.98);
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI * (0.06 + i * 0.17 + hash(i + 140) * 0.06);
        const r = 9 + ease(f) * (14 + hash(i + 120) * 20);
        drawLetter(ctx, i * 3 + 1, Math.cos(a) * r, LANTERN_Y + Math.sin(a) * r * 0.8 + f * f * 22, 0.6 + hash(i + 130) * 0.35, (i - 2.5) * 0.3 * f, Math.min(1, f * 6) * (1 - span(f, 0.6, 1)));
      }
    }
    // the twinkle as it lands
    if (u > 0.8) twinkle(ctx, 10 + seed, -32 - seed * 2, 3.4 * Math.sin(span(u, 0.8, 1) * Math.PI));
    ctx.restore();
  }
}

function glow(ctx, x, y, r, c, a) {
  if (r <= 0.5 || a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${c},${a})`);
  g.addColorStop(1, `rgba(${c},0)`);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}
function twinkle(ctx, x, y, r) {
  if (r <= 0.2) return;
  ctx.fillStyle = 'rgba(255,248,220,0.95)';
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU;
    const rr = i % 2 ? r * 0.3 : r;
    ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
  }
  ctx.fill();
}
function leaf(ctx, x, y, a, s, c) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.fillStyle = c;
  ctx.strokeStyle = '#3a6a3a';
  ctx.lineWidth = 0.6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 3 * s, 1.6 * s, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}
