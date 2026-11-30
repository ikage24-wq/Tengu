// Room pieces: the foreground frame (render/roompieces/index.js has what a piece is): dark shapes at the very
// front of the picture, at its edges, that give a room depth (a root curling in at a bottom corner, a beam
// across the top, a quilt's edge hanging into a corner). Kept to the edges: never over the floor you fight on.
// Deep in shadow but never black (the soft-ink rule): the room's own darkest colour, a faint cool rim of the
// room's light along their top edges.
import { poly, cr, rgba, lin, rad, mixHex } from '../bossart/kit.js';
import { ramp, rng } from './paint.js';

const num = (def, min, max, step = 1, label) => ({ type: 'num', def, min, max, step, label });
const rmp = (def, label) => ({ type: 'ramp', def, label });
const seed = { type: 'seed', def: 1, label: 'Variation' };
const deep = (R, k) => mixHex(R[4], '#0e0814', k);

export const FRONT = [
  {
    id: 'fgroot',
    name: 'Foreground root',
    cat: 'Foreground',
    rests: 'free',
    layer: 'front',
    hint: 'a thick root curling in from a bottom corner (anchor: its foot at the corner; flip for the other side)',
    params: { w: num(160, 50, 360, 2, 'Reach'), h: num(110, 40, 260, 2, 'Height'), wood: rmp('bark', 'Wood'), dark: num(0.7, 0.2, 1, 0.05, 'Shadow'), rim: num(0.35, 0, 1, 0.05, 'Rim light'), seed },
    box: (p) => [-6, -p.h - 8, p.w + 10, 6],
    build(P, p) {
      const R = ramp(p.wood);
      const r = rng(p.seed);
      const w = p.w;
      const h = p.h;
      const spine = cr([[0, 0], [w * 0.18, -h * 0.28], [w * 0.42, -h * 0.5], [w * 0.7, -h * 0.62], [w * 0.88, -h * 0.82], [w * 0.8, -h * 0.98], [w * 0.66, -h * 0.9], [w * 0.7, -h * 0.76]], false, 5);
      const width = (u) => (1 - u) * h * 0.3 + h * 0.03;
      const left = [];
      const right = [];
      spine.forEach(([x, y], i) => {
        const u = i / (spine.length - 1);
        const [nx, ny] = spine[Math.min(spine.length - 1, i + 1)];
        const [px, py] = spine[Math.max(0, i - 1)];
        const dx = nx - px;
        const dy = ny - py;
        const l = Math.hypot(dx, dy) || 1;
        const wv = width(u) * (1 + (r() - 0.5) * 0.12);
        left.push([x - (dy / l) * wv, y + (dx / l) * wv]);
        right.unshift([x + (dy / l) * wv, y - (dx / l) * wv]);
      });
      const body = poly(cr([[-6, 6], ...left, ...right, [w * 0.35, 6]], true, 3));
      P.detail(body, lin(0, -h, 0, 0, [[0, deep(R, p.dark * 0.7)], [1, deep(R, p.dark)]]));
      for (let k = 0; k < 4; k++) {
        const u = 0.15 + k * 0.2;
        const i = Math.floor(u * (spine.length - 1));
        const [x, y] = spine[i];
        const dir = k % 2 ? 1 : -1;
        const rootlet = cr([[x, y], [x + dir * h * 0.08, y + h * 0.1], [x + dir * h * 0.05, y + h * 0.2]], false, 3);
        P.stroke(rootlet, deep(R, p.dark), Math.max(1.2, h * 0.025));
      }
      if (p.rim > 0) P.stroke(left.slice(1, -2), rgba('#b8b0f0', 0.35 * p.rim), 1.6, { clip: body });
    },
  },
  {
    id: 'fgbeam',
    name: 'Foreground beam',
    cat: 'Foreground',
    rests: 'free',
    layer: 'front',
    hint: 'a heavy beam right in front, across the top of the picture (anchor: its middle)',
    params: { w: num(700, 100, 1600, 2, 'Length'), h: num(28, 12, 70, 1, 'Depth'), sag: num(4, 0, 30, 1, 'Sag'), wood: rmp('heart', 'Wood'), dark: num(0.72, 0.2, 1, 0.05, 'Shadow'), rim: num(0.3, 0, 1, 0.05, 'Rim light'), seed },
    box: (p) => [-p.w / 2 - 2, -p.h / 2 - 2, p.w / 2 + 2, p.h / 2 + p.sag + 6],
    build(P, p) {
      const R = ramp(p.wood);
      const n = 8;
      const top = [];
      const bot = [];
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const x = -p.w / 2 + p.w * u;
        const sag = Math.sin(Math.PI * u) * p.sag;
        top.push([x, -p.h / 2 + sag]);
        bot.unshift([x, p.h / 2 + sag]);
      }
      const body = poly(cr([...top, ...bot], true, 2));
      P.detail(body, lin(0, -p.h / 2, 0, p.h / 2 + p.sag, [[0, deep(R, p.dark * 0.8)], [1, deep(R, p.dark)]]));
      if (p.rim > 0) P.stroke(cr(bot.slice().reverse(), false, 2).map(([x, y]) => [x, y - 1.2]), rgba('#b8b0f0', 0.3 * p.rim), 1.4, { clip: body });
      for (let x = -p.w / 2 + 40; x < p.w / 2; x += 160) {
        const y = Math.sin(Math.PI * ((x + p.w / 2) / p.w)) * p.sag;
        for (let k = -2; k <= 2; k++) P.stroke([[x + k * 3, y - p.h / 2], [x + k * 3 + 2, y + p.h / 2]], rgba(deep(R, 0.3), 0.6), 1.4, { clip: body });
      }
    },
  },
  {
    id: 'fgdrape',
    name: 'Foreground quilt edge',
    cat: 'Foreground',
    rests: 'free',
    layer: 'front',
    hint: "a quilt's edge hanging into a top corner, in shadow (anchor: the corner it hangs from; flip for the other)",
    params: { w: num(150, 50, 300, 2, 'Width'), h: num(90, 30, 200, 2, 'Drop'), a: rmp('plum', 'Patch 1'), b: rmp('indigo', 'Patch 2'), c: rmp('rose', 'Patch 3'), dark: num(0.55, 0, 1, 0.05, 'Shadow'), seed },
    box: (p) => [-4, -4, p.w + 4, p.h + 10],
    build(P, p) {
      const r = rng(p.seed);
      const w = p.w;
      const h = p.h;
      const hem = [];
      const n = 6;
      for (let k = 0; k <= n; k++) {
        const u = k / n;
        const y = h * (1 - u * 0.75) + Math.sin(u * Math.PI * n) * 5;
        hem.push([w * u, y]);
      }
      const shape = poly(cr([[0, 0], [w, 0], [w, h * 0.22], ...hem.slice().reverse()], true, 4));
      const cols = [ramp(p.a), ramp(p.b), ramp(p.c)];
      P.detail(shape, cols[0][2]);
      const sq = 15;
      for (let y = -sq; y < h + sq; y += sq) {
        for (let x = 0; x < w + sq; x += sq) {
          P.detail(poly([[x, y], [x + sq, y], [x + sq, y + sq], [x, y + sq]]), cols[Math.floor(r() * 3)][1 + Math.floor(r() * 2)], { clip: shape });
        }
      }
      for (let y = 0; y < h + sq; y += sq) P.stroke([[0, y], [w + sq, y]], rgba('#fff6e8', 0.25), 0.6, { clip: shape, dash: [1.8, 1.8] });
      for (let x = 0; x < w + sq; x += sq) P.stroke([[x, 0], [x, h + sq]], rgba('#fff6e8', 0.25), 0.6, { clip: shape, dash: [1.8, 1.8] });
      P.detail(shape, lin(0, 0, w, h, [[0, rgba('#0e0814', p.dark * 0.6)], [1, rgba('#0e0814', p.dark)]]), { clip: shape });
      P.stroke(hem.map(([x, y]) => [x, y - 1]), rgba('#b8b0f0', 0.3), 1.2, { clip: shape });
    },
  },
];
