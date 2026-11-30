// Room pieces: things in a room (render/roompieces/index.js has what a piece is). Lights that give light
// (a lantern, a candle), a wall shelf, a row of logbooks, a pinned note and a hanging sign with real painted
// lettering, a patchwork curtain tied back, a cushion, a teacup, keys on a board, a wall peg with something
// hung on it, a bundle of dried lavender, a moon-and-stars mobile.
import { poly, ell, cr, rgba, lin, rad, mixHex, ribbon } from '../bossart/kit.js';
import { ramp, inkOf, rng, grain, nail, contact, letters, lettersWidth } from './paint.js';

const num = (def, min, max, step = 1, label) => ({ type: 'num', def, min, max, step, label });
const rmp = (def, label) => ({ type: 'ramp', def, label });
const seed = { type: 'seed', def: 1, label: 'Variation' };
const sc = (s) => (pts) => pts.map(([x, y]) => [x * s, y * s]);

// A little flame (a candle's, a lantern's): a soft teardrop, white at its heart.
function flame(P, x, y, s) {
  const f = poly(cr([[x, y - 7 * s], [x + 2.3 * s, y - 2 * s], [x, y + 1.2 * s], [x - 2.3 * s, y - 2 * s]], true, 4));
  P.detail(f, rad(x, y - 1.5 * s, 5 * s, [[0, '#ffffff'], [0.35, '#fff4b0'], [0.75, '#ffc05a'], [1, '#ff9a3a']]));
}
// The flicker of a flame, drawn live: a small warm bloom that breathes (cheap: one gradient).
function flameGlow(ctx, x, y, r, t, k = 0.32) {
  const f = 0.75 + 0.25 * Math.sin(t * 9.1 + x) * Math.sin(t * 5.3 + y);
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba('#fff0b0', k * f));
  g.addColorStop(1, rgba('#ffb050', 0));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

const LEATHER = ['plum', 'indigo', 'walnut', 'sage', 'rose', 'heart'];

export const PROPS = [
  {
    id: 'lantern',
    name: 'Lantern',
    cat: 'Light',
    rests: 'shelf',
    layer: 'mid',
    hint: 'a small brass lantern; lit, it warms everything round it',
    params: { size: num(1, 0.5, 2.4, 0.05, 'Size'), lit: { type: 'bool', def: true, label: 'Lit' }, glow: num(1, 0, 2.5, 0.05, 'Light reach'), metal: rmp('brass', 'Metal'), handle: { type: 'bool', def: true, label: 'Handle' } },
    box: (p) => [-11 * p.size, -40 * p.size, 11 * p.size, 2],
    ink: (p) => inkOf(p.metal),
    lw: 1,
    source: true,
    glow: (p) => (p.lit && p.glow > 0 ? [{ x: 0, y: -15 * p.size, r: 82 * p.glow * p.size, c: '#ffc878', k: 0.4, flicker: 0.22 }] : []),
    live(ctx, p, t) {
      if (p.lit) flameGlow(ctx, 0, -15 * p.size, 10 * p.size, t);
    },
    build(P, p) {
      const s = p.size;
      const M = ramp(p.metal);
      const S = sc(s);
      contact(P, 0, 0, 22 * s, 2.2 * s);
      const base = poly(cr(S([[-9, 0], [-10, -3], [-8, -5], [8, -5], [10, -3], [9, 0]]), true, 2));
      P.add(base, lin(0, -5 * s, 0, 0, [[0, M[1]], [1, M[3]]]), true);
      const glass = poly(cr(S([[-7, -5], [-7.4, -16], [-6.6, -26], [6.6, -26], [7.4, -16], [7, -5]]), true, 3));
      P.add(glass, p.lit ? rad(0, -15 * s, 12 * s, [[0, '#fffbe0'], [0.5, '#ffd780'], [1, '#e8964a']]) : lin(0, -26 * s, 0, -5 * s, [[0, '#8c88a8'], [1, '#5a5674']]), true);
      if (p.lit) flame(P, 0, -13 * s, s);
      P.detail(poly(S([[-5.5, -24], [-3.4, -24], [-4.4, -8], [-6, -8]])), rgba('#ffffff', 0.32), { clip: glass });
      for (const x of [-7, 7]) P.stroke(S([[x, -5], [x * 1.05, -16], [x * 0.94, -26]]), M[3], 1.3 * s);
      for (const x of [-3.5, 3.5]) P.stroke(S([[x, -5], [x, -26]]), rgba(M[3], 0.65), 0.7 * s);
      const cap = poly(cr(S([[-9, -26], [-7, -30], [-2, -33], [2, -33], [7, -30], [9, -26]]), true, 3));
      P.add(cap, lin(0, -33 * s, 0, -26 * s, [[0, M[0]], [0.5, M[1]], [1, M[3]]]), true);
      P.add(ell(0, -34.5 * s, 2 * s, 2 * s), rad(-0.6 * s, -35 * s, 2.4 * s, [[0, M[0]], [1, M[2]]]), true);
      if (p.handle) P.stroke(cr(S([[-5, -33], [-4, -38], [0, -40], [4, -38], [5, -33]]), false, 4), M[3], 1.1 * s);
      P.band(cap, S([[-6, -29.5], [-1, -32]]), 0.9 * s, rgba('#ffffff', 0.55));
      P.band(base, S([[-7, -4.2], [7, -4.2]]), 0.8 * s, rgba('#ffffff', 0.4));
    },
  },
  {
    id: 'candle',
    name: 'Candle',
    cat: 'Light',
    rests: 'shelf',
    layer: 'mid',
    hint: 'a candle in a brass dish with a finger loop; lit, a small warm light',
    params: { h: num(14, 5, 34, 1, 'Height'), lit: { type: 'bool', def: true, label: 'Lit' }, glow: num(1, 0, 2.5, 0.05, 'Light reach'), wax: rmp('wax', 'Wax'), metal: rmp('brass', 'Holder') },
    box: (p) => [-12, -p.h - 12, 12, 2],
    ink: (p) => inkOf(p.wax),
    lw: 0.9,
    source: true,
    glow: (p) => (p.lit && p.glow > 0 ? [{ x: 0, y: -p.h - 5, r: 52 * p.glow, c: '#ffcf86', k: 0.36, flicker: 0.32 }] : []),
    live(ctx, p, t) {
      if (p.lit) flameGlow(ctx, 0, -p.h - 4, 7, t, 0.38);
    },
    build(P, p) {
      const W = ramp(p.wax);
      const M = ramp(p.metal);
      contact(P, 0, 0, 22, 2);
      P.add(ell(0, -1.5, 10, 2.6), lin(0, -4, 0, 1, [[0, M[1]], [1, M[3]]]), true, { lw: 0.8 });
      P.stroke(cr([[8.5, -2], [12, -3], [12.5, -6], [10, -7], [8.5, -5]], false, 4), M[2], 1.4);
      const body = poly(cr([[-3.4, -2.5], [-3.4, -p.h], [-2, -p.h - 0.8], [2, -p.h - 0.8], [3.4, -p.h], [3.4, -2.5]], true, 2));
      P.add(body, lin(-3.4, 0, 3.4, 0, [[0, W[1]], [0.35, W[0]], [1, W[2]]]), true, { lw: 0.8 });
      for (const [x, l] of [[-2.2, 4], [1.6, 6.5]]) P.detail(poly(cr([[x - 0.9, -p.h], [x + 0.9, -p.h], [x + 0.7, -p.h + l], [x, -p.h + l + 1.2], [x - 0.7, -p.h + l]], true, 3)), W[0], { clip: body });
      P.stroke([[0, -p.h - 0.6], [0.3, -p.h - 2.4]], '#3a2a24', 0.7);
      if (p.lit) flame(P, 0.3, -p.h - 3.2, 0.95);
    },
  },
  {
    id: 'shelf',
    name: 'Wall shelf',
    cat: 'Furniture',
    rests: 'wall',
    layer: 'back',
    hint: 'a board on two brackets; its anchor is its top, where things stand',
    params: { w: num(140, 30, 460, 2, 'Width'), d: num(7, 4, 16, 1, 'Thickness'), wood: rmp('walnut', 'Wood'), brackets: { type: 'bool', def: true, label: 'Brackets' }, seed },
    box: (p) => [-p.w / 2 - 2, -3, p.w / 2 + 2, p.d + 20],
    ink: (p) => inkOf(p.wood),
    mount: 'brackets',
    build(P, p) {
      const R = ramp(p.wood);
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      P.detail(poly([[x0 + 2, p.d], [x1 - 2, p.d], [x1 - 6, p.d + 9], [x0 + 6, p.d + 9]]), lin(0, p.d, 0, p.d + 9, [[0, rgba('#140a12', 0.38)], [1, rgba('#140a12', 0)]]), { blur: 1.4 });
      if (p.brackets) {
        for (const sd of [-1, 1]) {
          const bx = sd * (p.w / 2 - Math.min(16, p.w * 0.16));
          const br = poly(cr([[bx - sd * 1.5, p.d], [bx + sd * 6, p.d], [bx + sd * 5, p.d + 4], [bx + sd * 1.5, p.d + 9], [bx, p.d + 17], [bx - sd * 2.2, p.d + 16], [bx - sd * 2, p.d + 6]], true, 3));
          P.add(br, lin(bx - 3, 0, bx + 6, 0, [[0, R[1]], [1, R[3]]]), true);
          nail(P, bx - sd * 0.4, p.d + 12, 1, ramp('iron'));
        }
      }
      const front = poly(cr([[x0, -1.5], [x1, -1.5], [x1 + 0.5, p.d], [x0 - 0.5, p.d]], true, 1));
      P.add(front, lin(0, -1.5, 0, p.d, [[0, R[1]], [1, R[3]]]), true);
      P.detail(poly([[x0 + 1, -2.8], [x1 - 1, -2.8], [x1, -1.3], [x0, -1.3]]), R[0]);
      grain(P, front, x0, -1.5, x1, p.d, R, p.seed, { n: 2, along: 'x', knots: 1, a: 0.5 });
      P.band(front, [[x0, -0.6], [x1, -0.6]], 1, rgba('#fff4e0', 0.35));
    },
  },
  {
    id: 'logbooks',
    name: 'Logbooks',
    cat: 'Story',
    rests: 'shelf',
    layer: 'back',
    hint: 'a row of logbooks, each with its year on the spine',
    params: { n: num(10, 2, 30, 1, 'Books'), h: num(26, 12, 44, 1, 'Height'), start: num(1840, 1000, 2100, 1, 'First year'), step: num(12, 1, 40, 1, 'Years apart'), lean: { type: 'bool', def: true, label: 'Last one leaning' }, seed },
    box: (p) => [-p.n * 3.8 - 8, -p.h * 1.12 - 2, p.n * 3.8 + 12, 2],
    ink: () => '#3a2230',
    lw: 0.9,
    build(P, p) {
      const r = rng(p.seed);
      const ws = Array.from({ length: p.n }, () => 5.6 + r() * 2.2);
      const total = ws.reduce((a, b) => a + b, 0);
      let x = -total / 2;
      contact(P, 0, 0, total + 6, 2, 0.3);
      ws.forEach((bw, i) => {
        const C = ramp(LEATHER[Math.floor(r() * LEATHER.length)]);
        const hh = p.h * (0.86 + r() * 0.2);
        const leanIt = p.lean && i === p.n - 1;
        const pts = [[x, 0], [x, -hh], [x + bw, -hh], [x + bw, 0]];
        const book = poly(leanIt ? pts.map(([px, py]) => [x + (px - x) * Math.cos(0.22) - py * Math.sin(0.22), py * Math.cos(0.22) + (px - x) * Math.sin(0.22) * 0.25]) : pts);
        P.add(book, lin(x, 0, x + bw, 0, [[0, C[1]], [0.3, C[2]], [1, C[4]]]), true);
        if (!leanIt) {
          for (const by of [-hh + 2.6, -3]) P.stroke([[x + 0.8, by], [x + bw - 0.8, by]], rgba('#ffd98a', 0.75), 0.6, { clip: book });
          P.detail(poly([[x + 1, -hh * 0.66], [x + bw - 1, -hh * 0.66], [x + bw - 1, -hh * 0.36], [x + 1, -hh * 0.36]]), rgba('#f6ecd8', 0.92));
          const yr = String(Math.round(p.start + i * p.step));
          const cx = x + bw / 2;
          letters(P, yr.slice(0, 2), cx, -hh * 0.64, 2.1, '#4a2a36', { align: 'center', w: 0.42, track: 0.1, wobble: 0.02 });
          letters(P, yr.slice(2), cx, -hh * 0.5, 2.1, '#4a2a36', { align: 'center', w: 0.42, track: 0.1, wobble: 0.02 });
          P.band(book, [[x + 1.1, -hh], [x + 1.1, 0]], 0.8, rgba('#ffffff', 0.18));
        }
        x += bw;
      });
    },
  },
  {
    id: 'note',
    name: 'Pinned note',
    cat: 'Story',
    rests: 'wall',
    layer: 'back',
    hint: 'a paper pinned up with tacks, in painted lettering (lines split by |)',
    params: { w: num(54, 20, 140, 1, 'Width'), h: num(62, 20, 140, 1, 'Height'), text: { type: 'text', def: 'CURFEW|DUSK > DAWN|LIGHTS OUT!', label: 'Words' }, size: num(6.4, 3, 12, 0.1, 'Letter size'), paper: rmp('paper', 'Paper'), seed },
    box: (p) => [-p.w / 2 - 4, -p.h / 2 - 4, p.w / 2 + 6, p.h / 2 + 7],
    ink: (p) => inkOf(p.paper),
    lw: 0.9,
    mount: 'tacks',
    build(P, p) {
      const R = ramp(p.paper);
      const r = rng(p.seed);
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      const y0 = -p.h / 2;
      const y1 = p.h / 2;
      const jit = () => (r() - 0.5) * 1.2;
      const pts = [[x0 + jit(), y0 + jit()], [0, y0 + jit()], [x1 + jit(), y0 + jit()], [x1 + jit(), 0], [x1 - 1, y1 - 8], [x1 - 8, y1 - 1], [0, y1 + jit()], [x0 + jit(), y1 + jit()], [x0 + jit(), 0]];
      P.detail(poly(pts.map(([x, y]) => [x + 2.2, y + 3])), rgba('#140a12', 0.3), { blur: 1.6 });
      const paper = poly(pts);
      P.add(paper, lin(0, y0, 0, y1, [[0, R[0]], [0.7, R[1]], [1, R[2]]]), true);
      P.add(poly([[x1 - 1, y1 - 8], [x1 - 8, y1 - 1], [x1 - 6.5, y1 - 6.5]]), lin(x1 - 8, y1 - 8, x1, y1, [[0, R[2]], [1, R[0]]]), true, { lw: 0.6 });
      for (let y = y0 + 14; y < y1 - 6; y += 7) P.stroke([[x0 + 4, y], [x1 - 4, y]], rgba('#8c8cd8', 0.16), 0.5, { clip: paper });
      const lines = String(p.text).split('|');
      let y = y0 + 7;
      lines.forEach((ln, i) => {
        const sz = i === 0 ? p.size * 1.22 : p.size;
        const tw = letters(P, ln, 0, y, sz, i === 0 ? '#4a2638' : '#5a3a4c', { align: 'center', seed: p.seed + i, clip: paper });
        if (i === 0) P.stroke([[-tw / 2, y + sz + 1.8], [tw / 2, y + sz + 1.2]], rgba('#d87e98', 0.8), 0.8);
        y += sz + (i === 0 ? 6 : 4.5);
      });
      for (const x of [x0 + 5, x1 - 5]) nail(P, x, y0 + 4, 1.7, ramp('brass'));
    },
  },
  {
    id: 'sign',
    name: 'Hanging sign',
    cat: 'Story',
    rests: 'hang',
    layer: 'mid',
    hint: 'a painted board on two cords from a hook (lines split by |); give it a little sway',
    params: { w: num(100, 40, 220, 1, 'Width'), h: num(40, 18, 90, 1, 'Height'), text: { type: 'text', def: 'QUIET HOURS|DUSK TO DAWN', label: 'Words' }, size: num(9, 4, 18, 0.1, 'Letter size'), cord: num(26, 0, 120, 1, 'Cord'), wood: rmp('oak', 'Wood'), owl: { type: 'bool', def: true, label: 'Sleepy owl' }, seed },
    box: (p) => [-p.w / 2 - 4, -3, p.w / 2 + 4, p.cord + p.h + 4],
    ink: (p) => inkOf(p.wood),
    mount: 'hook',
    build(P, p) {
      const R = ramp(p.wood);
      const top = p.cord;
      if (p.cord > 0) {
        for (const sd of [-1, 1]) P.stroke(cr([[0, 0], [sd * p.w * 0.2, top * 0.5 + 1], [sd * p.w * 0.36, top + 2]], false, 3), '#c8a878', 1.1);
        P.add(ell(0, 0, 2.2, 2.2), rad(-0.6, -0.6, 2.6, [[0, '#fff2c0'], [1, '#b07a28']]), true, { lw: 0.6 });
      }
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      const y1 = top + p.h;
      P.detail(poly([[x0 + 3, top + 4], [x1 + 2, top + 4], [x1 + 2, y1 + 3], [x0 + 3, y1 + 3]]), rgba('#140a12', 0.28), { blur: 1.6 });
      const board = poly(cr([[x0 + 4, top], [x1 - 4, top], [x1, top + 4], [x1, y1 - 4], [x1 - 4, y1], [x0 + 4, y1], [x0, y1 - 4], [x0, top + 4]], true, 2));
      P.add(board, lin(0, top, 0, y1, [[0, R[0]], [0.5, R[1]], [1, R[2]]]), true);
      grain(P, board, x0, top, x1, y1, R, p.seed, { n: 3, along: 'x', knots: 1, a: 0.35 });
      P.stroke(cr([[x0 + 5, top + 3.5], [x1 - 5, top + 3.5], [x1 - 3.5, top + 5], [x1 - 3.5, y1 - 5], [x1 - 5, y1 - 3.5], [x0 + 5, y1 - 3.5], [x0 + 3.5, y1 - 5], [x0 + 3.5, top + 5]], true, 2), rgba(R[3], 0.55), 0.9);
      P.band(board, [[x0 + 4, top + 1.2], [x1 - 4, top + 1.2]], 1.2, rgba('#fff8ea', 0.4));
      const lines = String(p.text).split('|');
      const owlW = p.owl ? p.h * 0.62 : 0;
      const cx = (x0 + x1) / 2 + owlW / 2;
      const sizes = lines.map((_, i) => (i === 0 ? p.size : p.size * 0.6));
      const block = sizes.reduce((a, b) => a + b, 0) + (lines.length - 1) * p.size * 0.42;
      let y = top + (p.h - block) / 2;
      lines.forEach((ln, i) => {
        letters(P, ln, cx + 0.4, y + 0.5, sizes[i], rgba(R[4], 0.45), { align: 'center', seed: p.seed + i });
        letters(P, ln, cx, y, sizes[i], '#5a2e4a', { align: 'center', seed: p.seed + i });
        y += sizes[i] + p.size * 0.42;
      });
      if (p.owl) {
        const ox = x0 + 6 + owlW / 2;
        const oy = top + p.h / 2 + 1;
        const fr = p.h * 0.22;
        P.stroke(cr([[ox - fr, oy + fr * 0.2], [ox - fr * 0.95, oy - fr * 0.7], [ox - fr * 0.6, oy - fr * 1.3], [ox - fr * 0.2, oy - fr * 0.85], [ox + fr * 0.2, oy - fr * 0.85], [ox + fr * 0.6, oy - fr * 1.3], [ox + fr * 0.95, oy - fr * 0.7], [ox + fr, oy + fr * 0.2], [ox + fr * 0.5, oy + fr * 0.95], [ox - fr * 0.5, oy + fr * 0.95]], true, 3), '#5a2e4a', 0.9);
        for (const sd of [-1, 1]) P.stroke(cr([[ox + sd * fr * 0.62, oy - fr * 0.1], [ox + sd * fr * 0.38, oy + fr * 0.12], [ox + sd * fr * 0.14, oy - fr * 0.1]], false, 3), '#5a2e4a', 0.8);
        P.stroke([[ox - 0.8, oy + fr * 0.4], [ox, oy + fr * 0.55], [ox + 0.8, oy + fr * 0.4]], '#d87e98', 0.7);
      }
      for (const sd of [-1, 1]) nail(P, sd * p.w * 0.36, top + 2.4, 1.3, ramp('brass'));
    },
  },
  {
    id: 'curtain',
    name: 'Curtain',
    cat: 'Furniture',
    rests: 'wall',
    layer: 'back',
    hint: 'a patchwork curtain on a brass rod, tied back to one side (anchor: the rod)',
    params: { h: num(190, 60, 320, 2, 'Drop'), w: num(66, 28, 140, 1, 'Width'), side: { type: 'pick', def: 'L', options: ['L', 'R'], label: 'Tied to' }, tie: num(0.56, 0.3, 0.8, 0.01, 'Tie height'), a: rmp('plum', 'Patch 1'), b: rmp('indigo', 'Patch 2'), c: rmp('rose', 'Patch 3'), d: rmp('cream', 'Patch 4'), rod: { type: 'bool', def: true, label: 'Rod' }, seed },
    box: (p) => [-p.w / 2 - 12, -8, p.w / 2 + 12, p.h + 10],
    ink: (p) => inkOf(p.a),
    mount: 'rod',
    build(P, p) {
      // (o: the side it's tied back to, the wall's side; the other edge faces the window and its light)
      const o = p.side === 'L' ? -1 : 1;
      const w = p.w;
      const h = p.h;
      const ty = p.tie * h;
      const outer = (o * w) / 2;
      const inner = (-o * w) / 2;
      const tx = o * w * 0.34;
      const r = rng(p.seed);
      const nP = Math.max(4, Math.round(w / 11));
      const heads = Array.from({ length: nP + 1 }, (_, k) => outer + ((inner - outer) * k) / nP);
      const top = heads.map((x, k) => [x, k % 2 ? 2.6 : 0.4]);
      const innerEdge = cr([[inner, 1], [inner * 0.78 + tx * 0.22, ty * 0.32], [inner * 0.3 + tx * 0.7, ty * 0.72], [tx, ty]], false, 6);
      const below = cr([[tx, ty], [tx - o * w * 0.1, ty + (h - ty) * 0.42], [-o * w * 0.08, h - 5], [-o * w * 0.04, h]], false, 5);
      const hem = cr([[-o * w * 0.04, h], [o * w * 0.2, h + 2.6], [outer * 1.03, h + 0.5]], false, 4);
      const outerEdge = [[outer * 1.04, ty + (h - ty) * 0.5], [outer, ty + 6], [outer, ty * 0.5]];
      const shape = poly([...top, ...innerEdge.slice(1), ...below.slice(1), ...hem.slice(1), ...outerEdge]);
      P.detail(poly([...top, ...innerEdge.slice(1), ...below.slice(1), ...hem.slice(1), ...outerEdge].map(([x, y]) => [x + o * 2.5, y + 3])), rgba('#140a12', 0.26), { blur: 2.2 });
      const rampsList = [ramp(p.a), ramp(p.b), ramp(p.c), ramp(p.d)];
      P.add(shape, lin(0, 0, 0, h, [[0, rampsList[0][1]], [1, rampsList[0][2]]]), true);
      const sq = 12;
      for (let y = -2; y < h + 6; y += sq) {
        for (let x = -w / 2 - 8; x < w / 2 + 8; x += sq) {
          const C = rampsList[Math.floor(r() * 4)];
          P.detail(poly([[x, y], [x + sq, y], [x + sq, y + sq], [x, y + sq]]), C[1 + Math.floor(r() * 2)], { clip: shape });
        }
      }
      for (let y = -2; y < h + 6; y += sq) P.stroke([[-w / 2 - 8, y], [w / 2 + 8, y]], rgba('#fff6e8', 0.3), 0.5, { clip: shape, dash: [1.5, 1.5] });
      for (let x = -w / 2 - 8; x < w / 2 + 8; x += sq) P.stroke([[x, -2], [x, h + 6]], rgba('#fff6e8', 0.3), 0.5, { clip: shape, dash: [1.5, 1.5] });
      // pleats: gathered at the rod, fanning down into the tie (deep crevices and lit ridges, narrowing as they go)
      heads.forEach((hx, k) => {
        if (k === 0 || k === nP) return;
        const u = k / nP;
        const line = cr([[hx, 2], [hx * 0.7 + tx * 0.3, ty * 0.45], [tx + (hx - tx) * 0.12, ty * 0.92], [tx, ty]], false, 5);
        if (k % 2) P.band(shape, line, (t) => (1 - t) * 3.4 + 0.4, rgba('#24102a', 0.3), { blur: 0.9 });
        else P.band(shape, line.map(([x, y]) => [x - o * 0.8, y]), (t) => (1 - t) * 2.2 + 0.3, rgba('#fff4fa', 0.18 + u * 0.05), { blur: 0.6 });
      });
      // below the tie: the fabric falls in a few heavy folds, widening to the hem
      for (let j = 0; j < 4; j++) {
        const hx = -o * w * 0.04 + ((outer * 1.03 + o * w * 0.04) * (j + 0.6)) / 4.2;
        const line = cr([[tx, ty + 2], [tx + (hx - tx) * 0.4, ty + (h - ty) * 0.4], [hx, h]], false, 4);
        if (j % 2 === 0) P.band(shape, line, (t) => 0.6 + t * 3.2, rgba('#24102a', 0.3), { blur: 1 });
        else P.band(shape, line, (t) => 0.4 + t * 2, rgba('#fff4fa', 0.16), { blur: 0.7 });
      }
      // the window's light along the edge facing it; the wall side in shade
      P.band(shape, innerEdge.map(([x, y]) => [x + o * 1.6, y]), 2.4, rgba('#c8c4ff', 0.35), { blur: 0.8 });
      P.detail(shape, lin(inner, 0, outer, 0, [[0, rgba('#140a1c', 0)], [1, rgba('#140a1c', 0.24)]]), { clip: shape });
      // the tie-back: a gold cord round the gathered waist, its tassel hanging
      const waist = cr([[outer - o * 1, ty - 2.5], [tx - o * 1, ty - 3.4], [tx + o * w * 0.08, ty + 2.6], [outer - o * 1, ty + 3.2]], false, 4);
      P.stroke(waist, '#b07a28', 2.6);
      P.stroke(waist.map(([x, y]) => [x, y - 0.6]), '#ffe7a0', 1);
      const kx = tx + o * w * 0.05;
      P.add(ell(kx, ty + 3, 2.2, 1.8), '#e8b850', true, { lw: 0.5 });
      for (let k = -2; k <= 2; k++) P.stroke([[kx + k * 0.8, ty + 4.4], [kx + k * 1.05, ty + 11 - Math.abs(k) * 0.6]], k % 2 ? '#c08a30' : '#ffd26a', 0.7);
      if (p.rod) {
        const M = ramp('brass');
        P.add(poly([[-w / 2 - 10, -2.2], [w / 2 + 10, -2.2], [w / 2 + 10, 1], [-w / 2 - 10, 1]]), lin(0, -2.2, 0, 1, [[0, M[0]], [1, M[3]]]), true, { lw: 0.7 });
        P.add(ell(outer + o * 11, -0.6, 3, 3), rad(outer + o * 10.4, -1.4, 3.4, [[0, M[0]], [1, M[2]]]), true, { lw: 0.6 });
        for (const x of heads.filter((_, k) => k % 2 === 0)) P.stroke(cr([[x - 2, -0.5], [x, -3.4], [x + 2, -0.5]], false, 3), M[3], 0.8);
      }
    },
  },
  {
    id: 'picture',
    name: 'Framed painting',
    cat: 'Story',
    rests: 'wall',
    layer: 'back',
    hint: 'a little painting in a carved frame on a nail: the old tree asleep, the moon, or an owl',
    params: { w: num(46, 20, 120, 1, 'Width'), h: num(36, 16, 100, 1, 'Height'), subject: { type: 'pick', def: 'tree', options: ['tree', 'moon', 'owl'], label: 'Painting of' }, wood: rmp('walnut', 'Frame'), seed },
    box: (p) => [-p.w / 2 - 4, -p.h / 2 - 14, p.w / 2 + 6, p.h / 2 + 7],
    ink: (p) => inkOf(p.wood),
    mount: 'nail',
    build(P, p) {
      const R = ramp(p.wood);
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      const y0 = -p.h / 2;
      const y1 = p.h / 2;
      // the cord over its nail, the shadow it casts
      P.stroke([[x0 + 6, y0 + 2], [0, y0 - 10], [x1 - 6, y0 + 2]], '#b89868', 0.8);
      nail(P, 0, y0 - 10, 1.4);
      P.detail(poly([[x0 + 2, y0 + 3], [x1 + 3, y0 + 3], [x1 + 3, y1 + 4], [x0 + 2, y1 + 4]]), rgba('#140a12', 0.3), { blur: 1.6 });
      const frame = poly(cr([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], true, 1));
      P.add(frame, lin(x0, y0, x1, y1, [[0, R[0]], [0.5, R[1]], [1, R[3]]]), true);
      const fw = Math.max(3.5, Math.min(p.w, p.h) * 0.12);
      const canvas = poly([[x0 + fw, y0 + fw], [x1 - fw, y0 + fw], [x1 - fw, y1 - fw], [x0 + fw, y1 - fw]]);
      P.add(canvas, lin(0, y0, 0, y1, [[0, '#2e2a5a'], [0.65, '#5a5498'], [1, '#8a7cb8']]), true, { lw: 0.6, lc: R[4] });
      const cw = p.w - fw * 2;
      const ch = p.h - fw * 2;
      const cx = 0;
      const by = y1 - fw;
      if (p.subject === 'moon' || p.subject === 'tree') P.detail(ell(cx + cw * 0.24, y0 + fw + ch * 0.26, ch * 0.13, ch * 0.13), '#f6f0ff', { clip: canvas });
      for (let k = 0; k < 6; k++) P.detail(ell(x0 + fw + ((k * 37) % cw), y0 + fw + ((k * 23) % (ch * 0.5)) + 2, 0.5, 0.5), rgba('#ffffff', 0.8), { clip: canvas });
      P.detail(poly(cr([[x0, by], [x0 + cw * 0.3, by - ch * 0.16], [x1 - cw * 0.2, by - ch * 0.1], [x1, by - ch * 0.14], [x1, y1], [x0, y1]], true, 3)), '#3e5030', { clip: canvas });
      if (p.subject === 'tree') {
        // the old tree asleep: a round crown on a stout trunk, eyes shut, a Z or two
        const tx = cx + cw * 0.12;
        P.detail(poly([[tx - ch * 0.06, by - ch * 0.12], [tx + ch * 0.06, by - ch * 0.12], [tx + ch * 0.08, by], [tx - ch * 0.08, by]]), '#6a4a36', { clip: canvas });
        P.detail(ell(tx, by - ch * 0.34, ch * 0.3, ch * 0.24), '#5a8a4a', { clip: canvas });
        P.detail(ell(tx - ch * 0.08, by - ch * 0.42, ch * 0.14, ch * 0.08), rgba('#b4cc98', 0.5), { clip: canvas });
        for (const sd of [-1, 1]) P.stroke(cr([[tx + sd * ch * 0.12 - ch * 0.04, by - ch * 0.3], [tx + sd * ch * 0.12, by - ch * 0.27], [tx + sd * ch * 0.12 + ch * 0.04, by - ch * 0.3]], false, 3), '#2e4c20', 0.6, { clip: canvas });
        letters(P, 'Z', tx + ch * 0.3, by - ch * 0.66, ch * 0.13, '#fff6c0', { w: 0.5 });
        letters(P, 'Z', tx + ch * 0.42, by - ch * 0.84, ch * 0.1, rgba('#fff6c0', 0.8), { w: 0.45 });
      } else if (p.subject === 'owl') {
        P.detail(ell(cx, by - ch * 0.3, ch * 0.2, ch * 0.24), '#a8784a', { clip: canvas });
        for (const sd of [-1, 1]) P.detail(ell(cx + sd * ch * 0.08, by - ch * 0.36, ch * 0.06, ch * 0.06), '#fff2c0', { clip: canvas });
      }
      P.band(frame, [[x0 + 1, y0 + 1], [x1 - 1, y0 + 1]], 1, rgba('#fff4e0', 0.4));
      for (const [x, y] of [[x0 + fw / 2, y0 + fw / 2], [x1 - fw / 2, y0 + fw / 2], [x0 + fw / 2, y1 - fw / 2], [x1 - fw / 2, y1 - fw / 2]]) P.detail(ell(x, y, fw * 0.28, fw * 0.28), rgba(R[0], 0.7));
    },
  },
  {
    id: 'tally',
    name: 'Tally marks',
    cat: 'Story',
    rests: 'wall',
    layer: 'back',
    hint: 'nights counted, scratched into the wall in fives',
    params: { n: num(23, 1, 120, 1, 'Marks'), rows: num(2, 1, 6, 1, 'Rows'), size: num(9, 5, 18, 0.5, 'Size'), wood: rmp('heart', 'Wall'), a: num(0.6, 0.2, 1, 0.05, 'Depth'), seed },
    box: (p) => [-2, -2, Math.ceil(p.n / p.rows / 5) * p.size * 1.5 + 6, p.rows * p.size * 1.5 + 2],
    ink: (p) => inkOf(p.wood),
    mount: 'carved',
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      const per = Math.ceil(p.n / p.rows);
      let left = p.n;
      for (let row = 0; row < p.rows && left > 0; row++) {
        const y0 = row * p.size * 1.5;
        let x = 0;
        for (let k = 0; k < per && left > 0; k++, left--) {
          const g = k % 5;
          const scratch = (pts) => {
            P.stroke(pts, rgba(R[4], 0.7 * p.a), 1.2);
            P.stroke(pts.map(([px, py]) => [px + 0.6, py + 0.5]), rgba(R[0], 0.4 * p.a), 0.6);
          };
          if (g === 4) {
            const gx = x - p.size * 0.32 * 4;
            scratch([[gx - 1.5, y0 + p.size * 0.78], [x + 1.5, y0 + p.size * 0.18]]);
          } else scratch([[x + (r() - 0.5) * 0.6, y0 + (r() - 0.5)], [x + (r() - 0.5) * 1.2, y0 + p.size + (r() - 0.5)]]);
          x += g === 4 ? p.size * 0.9 : p.size * 0.32;
        }
      }
    },
  },
  {
    id: 'cushion',
    name: 'Cushion',
    cat: 'Furniture',
    rests: 'shelf',
    layer: 'mid',
    hint: 'a plump cushion with piped edges and a button tuft',
    params: { w: num(40, 16, 90, 1, 'Width'), h: num(22, 8, 44, 1, 'Height'), a: rmp('plum', 'Cloth'), b: rmp('cream', 'Piping'), tuft: { type: 'bool', def: true, label: 'Button tuft' }, seed },
    box: (p) => [-p.w / 2 - 3, -p.h - 3, p.w / 2 + 3, 3],
    ink: (p) => inkOf(p.a),
    build(P, p) {
      const A = ramp(p.a);
      const B = ramp(p.b);
      const w = p.w;
      const h = p.h;
      contact(P, 0, 0.5, w + 2, 2.4, 0.34);
      const pts = [[-w / 2, -h * 0.18], [-w / 2 + 2.5, -h * 0.86], [-w * 0.24, -h], [w * 0.24, -h], [w / 2 - 2.5, -h * 0.86], [w / 2, -h * 0.18], [w * 0.24, 0], [-w * 0.24, 0]];
      const body = poly(cr(pts, true, 4));
      P.add(body, rad(-w * 0.15, -h * 0.72, w * 0.7, [[0, A[0]], [0.45, A[1]], [1, A[3]]]), true);
      P.stroke(cr(pts.map(([x, y]) => [x * 0.94, y * 0.94 - h * 0.03]), true, 4), rgba(B[1], 0.75), 0.9);
      if (p.tuft) {
        for (let k = 0; k < 6; k++) {
          const an = (k / 6) * Math.PI * 2;
          P.stroke([[Math.cos(an) * 1.5, -h * 0.5 + Math.sin(an) * 1.2], [Math.cos(an) * w * 0.17, -h * 0.5 + Math.sin(an) * h * 0.2]], rgba(A[4], 0.3), 0.8, { clip: body });
        }
        P.add(ell(0, -h * 0.5, 1.8, 1.5), rad(-0.5, -h * 0.5 - 0.5, 2, [[0, B[0]], [1, B[2]]]), true, { lw: 0.5 });
      }
      P.band(body, cr([[-w * 0.3, -h * 0.88], [0, -h * 0.94], [w * 0.2, -h * 0.9]], false, 3), 2, rgba('#ffffff', 0.18), { blur: 1 });
    },
  },
  {
    id: 'cup',
    name: 'Teacup',
    cat: 'Story',
    rests: 'shelf',
    layer: 'mid',
    hint: 'a teacup on its saucer (or a mug), steam rising if it is still warm',
    params: { kind: { type: 'pick', def: 'tea', options: ['tea', 'mug'], label: 'Kind' }, china: rmp('cream', 'China'), band: rmp('rose', 'Band'), steam: { type: 'bool', def: false, label: 'Steaming' } },
    box: () => [-12, -16, 12, 2],
    ink: (p) => inkOf(p.china),
    lw: 0.8,
    live(ctx, p, t) {
      if (!p.steam) return;
      ctx.save();
      ctx.lineCap = 'round';
      for (const k of [0, 1]) {
        const ph = t * 1.4 + k * 2.2;
        ctx.strokeStyle = rgba('#ffffff', 0.18 + 0.08 * Math.sin(ph));
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        for (let i = 0; i <= 8; i++) {
          const y = -12 - i * 1.6;
          const x = -1.5 + k * 3 + Math.sin(ph + i * 0.7) * 1.4;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();
    },
    build(P, p) {
      const C = ramp(p.china);
      const B = ramp(p.band);
      contact(P, 0, 0, 22, 1.8);
      if (p.kind === 'tea') {
        P.add(ell(0, -1.2, 9.5, 2.4), lin(0, -3.6, 0, 1.2, [[0, C[0]], [1, C[2]]]), true);
        P.stroke(cr([[-9, -1.6], [0, -2.9], [9, -1.6]], false, 3), rgba('#ffffff', 0.6), 0.6);
        const cup = poly(cr([[-6.2, -11], [6.2, -11], [5.4, -5.5], [3, -2.6], [-3, -2.6], [-5.4, -5.5]], true, 3));
        P.add(cup, lin(-6, 0, 6, 0, [[0, C[1]], [0.35, C[0]], [1, C[2]]]), true);
        P.detail(poly([[-7, -9.6], [7, -9.6], [7, -8], [-7, -8]]), B[2], { clip: cup });
        P.stroke(cr([[6, -9.6], [9.4, -9], [9.4, -6.2], [5.8, -5.2]], false, 4), C[3], 1.3);
        P.add(ell(0, -11, 6.2, 1.5), C[1], true, { lw: 0.6 });
        P.detail(ell(0, -10.8, 5.2, 1.1), '#8a5a3a');
        P.detail(ell(-1.4, -11.1, 2, 0.4), rgba('#ffe0c0', 0.5));
        P.band(cup, [[-4.2, -10.4], [-3.6, -4]], 0.9, rgba('#ffffff', 0.55));
      } else {
        const mug = poly(cr([[-5.6, -13], [5.6, -13], [5.6, -0.6], [-5.6, -0.6]], true, 1));
        P.add(mug, lin(-6, 0, 6, 0, [[0, C[1]], [0.35, C[0]], [1, C[2]]]), true);
        P.detail(poly([[-6, -9], [6, -9], [6, -6.6], [-6, -6.6]]), B[2], { clip: mug });
        P.stroke(cr([[5.4, -10.6], [9.2, -10], [9.4, -5], [5.4, -3.6]], false, 4), C[3], 1.5);
        P.add(ell(0, -13, 5.6, 1.4), C[1], true, { lw: 0.6 });
        P.detail(ell(0, -12.8, 4.7, 1), '#6a3e2a');
        P.add(ell(-1, -13.6, 2.2, 1.4), rad(-1.4, -14, 2.4, [[0, '#ffffff'], [1, '#f0d8e0']]), true, { lw: 0.4 });
        P.band(mug, [[-3.8, -12.4], [-3.8, -1.6]], 0.9, rgba('#ffffff', 0.5));
      }
    },
  },
  {
    id: 'keys',
    name: 'Key board',
    cat: 'Story',
    rests: 'wall',
    layer: 'back',
    hint: 'a little board of hooks with keys hanging from it',
    params: { n: num(3, 1, 6, 1, 'Keys'), wood: rmp('walnut', 'Board'), metal: rmp('brass', 'Keys'), seed },
    box: (p) => [-p.n * 7 - 8, -6, p.n * 7 + 8, 30],
    ink: (p) => inkOf(p.wood),
    lw: 0.9,
    mount: 'nails',
    build(P, p) {
      const R = ramp(p.wood);
      const M = ramp(p.metal);
      const r = rng(p.seed);
      const hw = p.n * 7 + 6;
      P.detail(poly([[-hw + 2, -3], [hw + 2, -3], [hw + 2, 7], [-hw + 2, 7]]), rgba('#140a12', 0.3), { blur: 1.4 });
      const board = poly(cr([[-hw, -4], [hw, -4], [hw + 2, 0], [hw, 4], [-hw, 4], [-hw - 2, 0]], true, 2));
      P.add(board, lin(0, -4, 0, 4, [[0, R[1]], [1, R[3]]]), true);
      grain(P, board, -hw, -4, hw, 4, R, p.seed, { n: 2, along: 'x', knots: 0, a: 0.4 });
      nail(P, -hw + 3, 0, 1.2);
      nail(P, hw - 3, 0, 1.2);
      for (let i = 0; i < p.n; i++) {
        const x = -hw + 10 + (i * (hw * 2 - 20)) / Math.max(1, p.n - 1 || 1);
        P.stroke([[x, 1], [x, 5], [x + 2, 5]], M[3], 1);
        const len = 10 + r() * 7;
        const a = (r() - 0.5) * 0.18;
        const kx = x + 1.6;
        const ky = 6;
        P.add(ell(kx, ky + 2.4, 2.4, 2.4), 'rgba(0,0,0,0)', true, { lw: 1.1, lc: M[3] });
        const ex = kx + Math.sin(a) * len;
        const ey = ky + 4.6 + Math.cos(a) * len;
        P.stroke([[kx, ky + 4.6], [ex, ey]], M[2], 1.4);
        P.stroke([[ex, ey - 2.6], [ex + 2.6, ey - 2.4], [ex + 2.6, ey - 0.4], [ex, ey - 0.6]], M[2], 1);
        P.stroke([[kx - 0.5, ky + 4.8], [ex - 0.5, ey - 0.4]], rgba(M[0], 0.7), 0.5);
      }
    },
  },
  {
    id: 'peg',
    name: 'Wall peg',
    cat: 'Story',
    rests: 'wall',
    layer: 'back',
    hint: 'a round wooden peg, with a nightcap or a scarf hung on it',
    params: { hang: { type: 'pick', def: 'nightcap', options: ['nightcap', 'scarf', 'none'], label: 'Hung on it' }, wood: rmp('walnut', 'Wood'), cloth: rmp('lavender', 'Cloth'), stripe: rmp('cream', 'Stripes'), seed },
    box: () => [-16, -8, 18, 64],
    ink: (p) => inkOf(p.cloth),
    lw: 1,
    mount: 'built in',
    build(P, p) {
      const R = ramp(p.wood);
      const C = ramp(p.cloth);
      const S = ramp(p.stripe);
      P.add(ell(0, 0, 4.2, 4.2), rad(-1, -1, 5, [[0, R[0]], [0.6, R[1]], [1, R[3]]]), true);
      P.detail(ell(-1.2, -1.4, 1.4, 1), rgba('#fff6e8', 0.6));
      if (p.hang === 'nightcap') {
        const cap = poly(cr([[-9, 2], [9, 2], [8, 14], [10, 28], [14, 40], [12, 48], [8, 44], [4, 32], [-2, 20], [-8, 12]], true, 4));
        P.detail(poly(cr([[-7, 6], [11, 6], [16, 44], [10, 50]], true, 3)), rgba('#140a12', 0.22), { blur: 2 });
        P.add(cap, lin(-8, 0, 12, 40, [[0, C[1]], [1, C[3]]]), true);
        for (const y of [10, 20, 30]) P.band(cap, cr([[-12, y - 3], [0, y], [16, y + 4]], false, 3), 3, rgba(S[1], 0.8));
        P.add(poly(cr([[-10, 0], [10, 0], [11, 5], [-11, 5]], true, 2)), lin(0, 0, 0, 5, [[0, S[0]], [1, S[2]]]), true);
        P.add(ell(12, 50, 4.4, 4.4), rad(10.6, 48.6, 5, [[0, '#ffffff'], [0.6, S[1]], [1, S[3]]]), true);
        P.band(cap, cr([[-4, 6], [2, 18], [8, 34]], false, 3), 1.6, rgba('#ffffff', 0.2), { blur: 0.8 });
      } else if (p.hang === 'scarf') {
        const scarf = poly(cr([[-6, 1], [6, 1], [7, 30], [5, 56], [-1, 56], [0, 30], [-3, 14], [-9, 30], [-10, 52], [-15, 52], [-13, 28]], true, 3));
        P.add(scarf, lin(-12, 0, 8, 0, [[0, C[2]], [0.5, C[1]], [1, C[3]]]), true);
        for (let y = 12; y < 54; y += 8) P.stroke([[-16, y], [10, y]], rgba(S[1], 0.7), 2.4, { clip: scarf });
        for (const [x0, y0] of [[-15, 52], [-1, 56]]) for (let k = 0; k < 5; k++) P.stroke([[x0 + k * 1.2, y0], [x0 + k * 1.2 + (k - 2) * 0.2, y0 + 5]], C[2], 0.8);
      }
    },
  },
  {
    id: 'lavender',
    name: 'Dried lavender',
    cat: 'Story',
    rests: 'hang',
    layer: 'mid',
    hint: 'a bundle of lavender hung upside down to dry, on a twine from above; give it a little sway',
    params: { len: num(30, 0, 160, 1, 'Twine'), size: num(1, 0.5, 1.8, 0.05, 'Size'), flower: rmp('lavender', 'Flowers'), seed },
    box: (p) => [-14 * p.size, -2, 14 * p.size, p.len + 46 * p.size],
    ink: (p) => inkOf(p.flower),
    lw: 0.8,
    mount: 'hook',
    build(P, p) {
      const s = p.size;
      const F = ramp(p.flower);
      const G = ramp('sage');
      const r = rng(p.seed);
      if (p.len > 0) P.stroke([[0, 0], [0.4, p.len]], '#c8a878', 1);
      const y0 = p.len;
      P.add(poly(cr([[-3 * s, y0], [3 * s, y0], [3.4 * s, y0 + 5 * s], [-3.4 * s, y0 + 5 * s]], true, 2)), lin(0, y0, 0, y0 + 5 * s, [[0, '#e8d0a0'], [1, '#b89860']]), true, { lw: 0.6 });
      for (let k = 0; k < 3; k++) P.stroke([[-3.4 * s, y0 + (1.5 + k * 1.4) * s], [3.4 * s, y0 + (1 + k * 1.4) * s]], rgba('#8a6a40', 0.6), 0.5);
      const stems = 9;
      for (let i = 0; i < stems; i++) {
        const sx = (i / (stems - 1) - 0.5) * 5 * s;
        const ex = sx * 2.6 + (r() - 0.5) * 4 * s;
        const ey = y0 + (30 + r() * 12) * s;
        P.stroke(cr([[sx, y0 + 5 * s], [sx * 1.6, y0 + 16 * s], [ex, ey]], false, 3), G[3], 0.8);
        for (let b = 0; b < 6; b++) {
          const u = 0.6 + b * 0.075;
          const bx = sx + (ex - sx) * u + (r() - 0.5) * 1.2;
          const by = y0 + 5 * s + (ey - y0 - 5 * s) * u;
          P.add(ell(bx, by, 1.6 * s, 2.3 * s, (r() - 0.5) * 0.6), F[1 + (b % 2)], b === 5, { lw: 0.4 });
        }
      }
    },
  },
  {
    id: 'mobile',
    name: 'Moon mobile',
    cat: 'Story',
    rests: 'hang',
    layer: 'mid',
    hint: 'a crescent moon and two stars on a little crossbar; give it a sway',
    params: { len: num(40, 0, 160, 1, 'String'), w: num(64, 30, 140, 1, 'Width'), metal: rmp('brass', 'Moon and stars') },
    box: (p) => [-p.w / 2 - 10, -2, p.w / 2 + 10, p.len + 56],
    ink: (p) => inkOf(p.metal),
    lw: 0.9,
    mount: 'hook',
    build(P, p) {
      const M = ramp(p.metal);
      const W = ramp('walnut');
      if (p.len > 0) P.stroke([[0, 0], [0, p.len]], '#d8c8a8', 0.8);
      const y = p.len;
      P.add(poly(cr([[-p.w / 2, y - 1], [p.w / 2, y - 1], [p.w / 2, y + 1.4], [-p.w / 2, y + 1.4]], true, 1)), lin(0, y - 1, 0, y + 1.4, [[0, W[1]], [1, W[3]]]), true, { lw: 0.7 });
      const hangs = [[-p.w / 2 + 4, 16, 'star', 5], [0, 26, 'moon', 10], [p.w / 2 - 4, 12, 'star', 4.2]];
      for (const [x, l, kind, r0] of hangs) {
        P.stroke([[x, y + 1], [x, y + l]], '#d8c8a8', 0.6);
        const cy = y + l + r0;
        if (kind === 'moon') {
          // (a crescent: its back to the left, its horns to the right)
          const ph = 1.2;
          const c = r0 * 0.5;
          const R2 = Math.hypot(r0 * Math.cos(ph) - c, r0 * Math.sin(ph));
          const a = Math.atan2(r0 * Math.sin(ph), r0 * Math.cos(ph) - c);
          const moon = new Path2D();
          moon.arc(x, cy, r0, -ph, ph, true);
          moon.arc(x + c, cy, R2, a, -a, false);
          moon.closePath();
          P.add(moon, rad(x - 3, cy - 3, r0 * 1.4, [[0, M[0]], [0.6, M[1]], [1, M[3]]]), true);
        } else {
          const pts = Array.from({ length: 10 }, (_, i) => {
            const a = -Math.PI / 2 + (i * Math.PI) / 5;
            const rr = i % 2 ? r0 * 0.45 : r0;
            return [x + Math.cos(a) * rr, cy + Math.sin(a) * rr];
          });
          P.add(poly(cr(pts, true, 1)), rad(x - 1, cy - 1, r0 * 1.3, [[0, M[0]], [0.6, M[1]], [1, M[3]]]), true, { lw: 0.7 });
        }
      }
    },
  },
];
