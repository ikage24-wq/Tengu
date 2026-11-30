// Room pieces: the room's own build (render/roompieces/index.js has what a piece is). Wall boards with their
// capping rail, posts, beams, knee braces, carved growth rings, the soft shadow where a wall meets the floor, a
// braided rug. Lit from above like everything in a room; outlined in their own deepest colour.
import { poly, ell, cr, rgba, lin, rad, mixHex, ribbon } from '../bossart/kit.js';
import { ramp, inkOf, rng, grain, nail, contact } from './paint.js';

const num = (def, min, max, step = 1, label) => ({ type: 'num', def, min, max, step, label });
const wood = (def = 'walnut') => ({ type: 'ramp', def, label: 'Wood' });
const seed = { type: 'seed', def: 1, label: 'Variation' };

// A wooden dowel head: the round end of a peg holding timbers together.
function peg(P, x, y, r, R) {
  P.add(ell(x, y, r, r), rad(x - r * 0.3, y - r * 0.3, r * 1.3, [[0, R[0]], [0.6, R[1]], [1, R[3]]]), true, { lw: 0.7, lc: R[4] });
  P.detail(ell(x, y, r * 0.55, r * 0.55), rgba(R[3], 0.35));
  P.detail(ell(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.22), rgba('#fff6e8', 0.55));
}

export const STRUCTURE = [
  {
    id: 'wallboards',
    name: 'Wall boards',
    cat: 'Structure',
    rests: 'floor',
    layer: 'back',
    hint: 'low boards along the foot of a wall, under a capping rail',
    params: { w: num(320, 60, 900, 2, 'Width'), h: num(66, 24, 160, 1, 'Height'), board: num(24, 12, 48, 1, 'Board width'), wood: wood(), tone: num(0.5, 0, 1, 0.05, 'Darkness'), seed },
    box: (p) => [-p.w / 2 - 3, -p.h - 4, p.w / 2 + 3, 1],
    ink: (p) => inkOf(p.wood),
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      const top = -p.h;
      const capH = 7;
      const panel = poly([[x0, top + capH - 1], [x1, top + capH - 1], [x1, 0], [x0, 0]]);
      P.add(panel, lin(0, top, 0, 0, [[0, mixHex(R[2], R[3], 0.15 + p.tone * 0.35)], [1, mixHex(R[3], R[4], 0.25 + p.tone * 0.35)]]), true);
      let bx = x0;
      let i = 0;
      while (bx < x1 - 2) {
        const bw = Math.min(p.board * (0.85 + r() * 0.3), x1 - bx);
        const tone = (r() - 0.5) * 0.1;
        P.detail(poly([[bx, top + capH], [bx + bw, top + capH], [bx + bw, 0], [bx, 0]]), rgba(tone > 0 ? R[1] : R[4], Math.abs(tone)), { clip: panel });
        grain(P, panel, bx + 1, top + capH, bx + bw - 1, 0, R, p.seed * 7 + i, { n: 2, along: 'y', knots: 1, a: 0.28 });
        // (soft grooves: these boards sit right behind everyone who fights, so they stay calm)
        if (bx > x0) {
          P.stroke([[bx, top + capH], [bx, 0]], rgba(R[4], 0.34), 1, { clip: panel });
          P.stroke([[bx + 1.1, top + capH], [bx + 1.1, 0]], rgba(R[1], 0.14), 0.6, { clip: panel });
        }
        bx += bw;
        i++;
      }
      P.band(panel, [[x0, top + capH + 1], [x1, top + capH + 1]], 4, rgba(R[4], 0.45), { blur: 1 });
      P.band(panel, [[x0, -2], [x1, -2]], 5, rgba(R[4], 0.4), { blur: 1 });
      const cap = poly(cr([[x0 - 2, top + capH], [x0 - 2, top + 1], [x0, top - 1], [x1, top - 1], [x1 + 2, top + 1], [x1 + 2, top + capH]], true, 2));
      P.add(cap, lin(0, top - 1, 0, top + capH, [[0, R[0]], [0.4, R[1]], [1, R[3]]]), true);
      P.band(cap, [[x0, top + 0.6], [x1, top + 0.6]], 1.2, rgba('#fff4e0', 0.35));
      grain(P, cap, x0, top, x1, top + capH, R, p.seed * 3 + 1, { n: 2, along: 'x', knots: 0, a: 0.4 });
    },
  },
  {
    id: 'post',
    name: 'Post',
    cat: 'Structure',
    rests: 'floor',
    layer: 'back',
    hint: 'an upright timber, pegged, standing on the floor',
    params: { h: num(540, 60, 900, 2, 'Height'), w: num(24, 10, 48, 1, 'Width'), wood: wood(), pegs: num(2, 0, 5, 1, 'Pegs'), seed },
    box: (p) => [-p.w / 2 - 5, -p.h - 1, p.w / 2 + 5, 3],
    ink: (p) => inkOf(p.wood),
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      const xl = -p.w / 2;
      const xr = p.w / 2;
      const steps = Math.max(4, Math.round(p.h / 60));
      const L = [];
      const Rt = [];
      for (let k = 0; k <= steps; k++) {
        const y = -p.h * (k / steps);
        L.push([xl + (r() - 0.5) * 1.4, y]);
        Rt.unshift([xr + (r() - 0.5) * 1.4, y]);
      }
      const shaft = poly(cr([...L, ...Rt], true, 3));
      P.add(shaft, lin(xl, 0, xr, 0, [[0, R[3]], [0.22, R[1]], [0.5, R[2]], [0.85, R[3]], [1, R[4]]]), true);
      grain(P, shaft, xl, -p.h, xr, 0, R, p.seed, { n: 3, along: 'y', knots: 2, a: 0.5 });
      P.band(shaft, [[xl + p.w * 0.26, -p.h], [xl + p.w * 0.26, 0]], p.w * 0.1, rgba(R[0], 0.22), { blur: 1 });
      const foot = poly(cr([[xl - 4, 0], [xl - 4, -8], [xl - 2, -10], [xr + 2, -10], [xr + 4, -8], [xr + 4, 0]], true, 2));
      P.add(foot, lin(0, -10, 0, 0, [[0, R[1]], [1, R[3]]]), true);
      P.band(foot, [[xl - 3, -9.2], [xr + 3, -9.2]], 1, rgba('#fff4e0', 0.3));
      for (let k = 0; k < p.pegs; k++) peg(P, (r() - 0.5) * p.w * 0.2, -p.h * (0.28 + (k * 0.5) / Math.max(1, p.pegs)), Math.max(2, p.w * 0.12), R);
      contact(P, 0, 0, p.w + 14, 2.5, 0.35);
    },
  },
  {
    id: 'beam',
    name: 'Beam',
    cat: 'Structure',
    rests: 'wall',
    layer: 'back',
    hint: 'a timber across the wall, pegged at its ends, casting a soft shadow under it',
    params: { w: num(400, 40, 1600, 2, 'Length'), h: num(16, 8, 40, 1, 'Depth'), wood: wood(), shadow: num(0.5, 0, 1, 0.05, 'Shadow'), seed },
    box: (p) => [-p.w / 2 - 2, -p.h / 2 - 2, p.w / 2 + 2, p.h / 2 + 12],
    ink: (p) => inkOf(p.wood),
    mount: 'built in',
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      const x0 = -p.w / 2;
      const x1 = p.w / 2;
      const t = -p.h / 2;
      const b = p.h / 2;
      const n = Math.max(3, Math.round(p.w / 80));
      const top = [];
      const bot = [];
      for (let k = 0; k <= n; k++) {
        const x = x0 + ((x1 - x0) * k) / n;
        top.push([x, t + (r() - 0.5) * 1.2]);
        bot.unshift([x, b + (r() - 0.5) * 1.2]);
      }
      P.detail(poly([[x0, b], [x1, b], [x1 - 4, b + 11], [x0 + 4, b + 11]]), lin(0, b, 0, b + 11, [[0, rgba('#140a12', 0.38 * p.shadow)], [1, rgba('#140a12', 0)]]), { blur: 1.5 });
      const body = poly(cr([...top, ...bot], true, 2));
      P.add(body, lin(0, t, 0, b, [[0, R[1]], [0.45, R[2]], [1, R[3]]]), true);
      P.band(body, [[x0, t + 1], [x1, t + 1]], 1.4, rgba('#fff4e0', 0.3));
      P.band(body, [[x0, b - 1.5], [x1, b - 1.5]], 3, rgba(R[4], 0.45), { blur: 0.8 });
      grain(P, body, x0, t, x1, b, R, p.seed + 5, { n: 3, along: 'x', knots: Math.round(p.w / 200), a: 0.5 });
      for (let x = x0 + 14; x < x1 - 6; x += Math.max(120, p.w / 3)) peg(P, x, 0, Math.max(2, p.h * 0.17), R);
      peg(P, x1 - 14, 0, Math.max(2, p.h * 0.17), R);
    },
  },
  {
    id: 'brace',
    name: 'Knee brace',
    cat: 'Structure',
    rests: 'wall',
    layer: 'back',
    hint: 'a short slanting timber between a post and a beam',
    params: { len: num(70, 24, 200, 1, 'Length'), w: num(10, 5, 22, 1, 'Width'), angle: num(45, 15, 75, 1, 'Angle'), wood: wood(), seed },
    box: (p) => {
      const a = (p.angle * Math.PI) / 180;
      return [-p.w, -Math.sin(a) * p.len - p.w, Math.cos(a) * p.len + p.w, p.w];
    },
    ink: (p) => inkOf(p.wood),
    mount: 'built in',
    build(P, p) {
      const R = ramp(p.wood);
      const a = (p.angle * Math.PI) / 180;
      const ex = Math.cos(a) * p.len;
      const ey = -Math.sin(a) * p.len;
      const shape = poly(ribbon([[0, 0], [ex, ey]], () => p.w / 2, { n: 2, caps: false }));
      P.add(shape, lin(0, 0, -Math.sin(a) * p.w, -Math.cos(a) * p.w, [[0, R[3]], [0.5, R[1]], [1, R[2]]]), true);
      grain(P, shape, Math.min(0, ex), Math.min(0, ey), Math.max(0, ex), Math.max(0, ey), R, p.seed, { n: 2, along: 'x', knots: 0, a: 0.45 });
      peg(P, ex * 0.12, ey * 0.12, Math.max(1.6, p.w * 0.16), R);
      peg(P, ex * 0.88, ey * 0.88, Math.max(1.6, p.w * 0.16), R);
    },
  },
  {
    id: 'rings',
    name: 'Growth rings',
    cat: 'Structure',
    rests: 'wall',
    layer: 'back',
    hint: "the old tree's growth rings carved in the heartwood, sweeping round a centre (a window, a door)",
    params: { rx: num(200, 40, 520, 2, 'Width'), ry: num(170, 40, 420, 2, 'Height'), n: num(5, 2, 10, 1, 'Rings'), a: num(0.22, 0.05, 0.7, 0.01, 'Strength'), inner: num(0.4, 0.15, 0.9, 0.01, 'Innermost'), wood: wood('heart'), seed },
    box: (p) => [-p.rx - 6, -p.ry - 6, p.rx + 6, p.ry + 6],
    ink: (p) => inkOf(p.wood),
    mount: 'carved',
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      for (let i = 0; i < p.n; i++) {
        const f = 1 - ((1 - p.inner) * i) / Math.max(1, p.n - 1);
        const rx = p.rx * f;
        const ry = p.ry * f;
        const gaps = 1 + Math.floor(r() * 2);
        let a0 = r() * Math.PI * 2;
        for (let g = 0; g < gaps; g++) {
          const span = ((Math.PI * 2) / gaps) * (0.62 + r() * 0.25);
          const pts = [];
          const N = Math.max(10, Math.round((span * rx) / 14));
          const ph = r() * 6;
          for (let k = 0; k <= N; k++) {
            const an = a0 + (span * k) / N;
            const wob = 1 + Math.sin(an * 3 + ph) * 0.018 + Math.sin(an * 7 + ph * 2) * 0.008;
            pts.push([Math.cos(an) * rx * wob, Math.sin(an) * ry * wob]);
          }
          const sm = cr(pts, false, 3);
          P.stroke(sm, rgba(R[4], p.a), 1.6);
          P.stroke(sm.map(([x, y]) => [x * 0.985, y * 0.985 + 0.8]), rgba(R[0], p.a * 0.55), 0.8);
          a0 += (Math.PI * 2) / gaps;
        }
      }
    },
  },
  {
    id: 'ao',
    name: 'Wall-foot shadow',
    cat: 'Structure',
    rests: 'floor',
    layer: 'back',
    hint: 'the soft shadow where a wall meets the floor (grounds a room)',
    params: { w: num(600, 40, 1600, 2, 'Width'), h: num(22, 6, 80, 1, 'Height'), a: num(0.42, 0.05, 0.9, 0.01, 'Strength') },
    box: (p) => [-p.w / 2, -p.h, p.w / 2, 0],
    mount: 'built in',
    build(P, p) {
      const shape = poly([[-p.w / 2, -p.h], [p.w / 2, -p.h], [p.w / 2, 0], [-p.w / 2, 0]]);
      P.detail(shape, lin(0, -p.h, 0, 0, [[0, rgba('#140a14', 0)], [0.6, rgba('#140a14', p.a * 0.45)], [1, rgba('#140a14', p.a)]]));
      // (its ends fade out, so it never stops in a hard edge)
      const fade = Math.min(60, p.w * 0.15);
      for (const sd of [-1, 1]) {
        const e = (sd * p.w) / 2;
        P.detail(poly([[e, -p.h], [e - sd * fade, -p.h], [e - sd * fade, 0], [e, 0]]), lin(e, 0, e - sd * fade, 0, [[0, rgba('#000000', 1)], [1, rgba('#000000', 0)]]), { comp: 'destination-out' });
      }
    },
  },
  {
    id: 'rug',
    name: 'Braided rug',
    cat: 'Floor',
    rests: 'floor',
    layer: 'mid',
    hint: 'a round braided rug lying on the floor, in rings of colour (anchor: where the floor line meets its back edge)',
    params: { w: num(260, 60, 480, 2, 'Width'), h: num(24, 8, 80, 1, 'Depth'), a: { type: 'ramp', def: 'plum', label: 'Colour 1' }, b: { type: 'ramp', def: 'indigo', label: 'Colour 2' }, c: { type: 'ramp', def: 'cream', label: 'Colour 3' }, rings: num(5, 2, 9, 1, 'Rings'), seed },
    box: (p) => [-p.w / 2 - 2, 1, p.w / 2 + 2, p.h + 8],
    ink: (p) => inkOf(p.a),
    build(P, p) {
      const cols = [ramp(p.a), ramp(p.b), ramp(p.c)];
      const r = rng(p.seed);
      // (lying just in front of the floor line: its middle half its depth below it)
      const cy = 4 + p.h / 2;
      P.detail(ell(0, cy + 2, p.w / 2 + 1, p.h / 2 + 1), rgba('#140a14', 0.32), { blur: 1.2 });
      const outer = ell(0, cy, p.w / 2, p.h / 2);
      for (let i = 0; i < p.rings; i++) {
        const f = 1 - (i / p.rings) * 0.9;
        const C = cols[i % 3];
        const shape = ell(0, cy, (p.w / 2) * f, (p.h / 2) * f);
        P.add(shape, lin(0, cy - p.h / 2, 0, cy + p.h / 2, [[0, C[1]], [1, C[2]]]), i === 0);
        const N = Math.round((p.w * f) / 3.2);
        for (let k = 0; k < N; k++) {
          const an = (k / N) * Math.PI * 2 + r() * 0.05;
          const x = Math.cos(an) * (p.w / 2) * f * 0.96;
          const y = cy + Math.sin(an) * (p.h / 2) * f * 0.9;
          const tx = -Math.sin(an) * 1.6;
          const ty = Math.cos(an) * 0.45;
          P.stroke([[x - tx, y - ty - 0.5], [x + tx, y + ty + 0.5]], rgba(k % 2 ? C[0] : C[3], 0.4), 0.7, { clip: outer });
        }
      }
      P.detail(outer, lin(0, cy - p.h / 2, 0, cy + p.h / 2, [[0, rgba('#fff8f0', 0.16)], [0.5, rgba('#fff8f0', 0)], [1, rgba('#140a14', 0.18)]]), { clip: outer });
    },
  },
];
