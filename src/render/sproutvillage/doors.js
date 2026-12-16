// Sprout Village's doorways (2026-12-02, the player found the portal swirls "ugly and outdated" and picked: doors
// that are places, a peek of where each one goes, doors that react as you come, name tags only when you're near,
// painted gates for every map). Each exit's opening shows a little painted view of the place it leads to (it shifts
// a touch as you walk past, like looking through a real doorway), its light spills out onto the lane, and the gate
// wakes as you walk up: the Mochi gates light their lanterns, the trellis's roses open, the coin on the Coinbridge sign
// spins, the welcome arch's lamps brighten. Data: layout.js DOORS; the portals are `way` (no swirl) and `signed`.
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, drawPiece, OWN } from '../bossart/kit.js';
import { hash } from '../canopydoor/paint.js';
import { soft } from '../sunnydock/paint.js';
import { groundY, rect } from './ground.js';
import { DOORS, PLACES } from './layout.js';
import { GATE_LAMPS } from './buildings.js';
import { cloudTower, wood, house, softTree } from '../farkit.js';

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
const ease = (u) => u * u * (3 - 2 * u);

// ---------- The peeks ----------
// Each painted once round the doorway's foot (0, 0), wider than the opening so it can shift: x -80..80, y -150..0.
const sky = (P, c0, c1, c2) => P.detail(rect(-90, -160, 180, 162), lin(0, -150, 0, -20, [[0, c0], [0.6, c1], [1, c2]]));
const cloud = (P, x, y, s, v, tones = ['#ffffff', '#fffafa', '#ffe8ee', '#f0d8ec']) => {
  // (its foot lost in haze painted over it, never thinned away: that would rub a hole in the sky behind it too, and
  // the village would show through the doorway)
  cloudTower(shifted(P, x, y), [44 * s, 26 * s, [-0.4, 0.7, 0.34], [0.2, 1, 0.36]], v, { tones, shade: '220,168,208', light: '255,255,250', thin: 0, dark: 0.1, lit: 0.4 });
  P.detail(ell(x, y + 3, 58 * s, 7 * s), 'rgba(255,232,238,0.95)', { blur: 4 });
};
// (the same Painter, everything put down at (x, y): for what's painted round its own foot)
const shifted = (P, x, y) => ({ detail: (path, fill, o = {}) => {
  const m = new Path2D();
  m.addPath(path, new DOMMatrix([1, 0, 0, 1, x, y]));
  const mv = (c) => { const q = new Path2D(); q.addPath(c, new DOMMatrix([1, 0, 0, 1, x, y])); return q; };
  const f = typeof fill === 'function' ? Object.assign((ctx) => { const g = fill(movedCtx(ctx, x, y)); return g; }, { stops: fill.stops }) : fill;
  return P.detail(m, f, { ...o, ...(o.clip ? { clip: [].concat(o.clip).map(mv) } : {}) });
} });
const movedCtx = (ctx, x, y) => ({ createLinearGradient: (a, b, c, d) => ctx.createLinearGradient(a + x, b + y, c + x, d + y), createRadialGradient: (a, b, r, c, d, q) => ctx.createRadialGradient(a + x, b + y, r, c + x, d + y, q) });
const hill = (P, y, amp, c0, c1, ph = 0) => {
  const top = [];
  for (let x = -90; x <= 90; x += 10) top.push([x, y + Math.sin(x * 0.04 + ph) * amp]);
  const b = poly([...top, [90, 4], [-90, 4]]);
  P.detail(b, lin(0, y - amp, 0, 0, [[0, c0], [1, c1]]));
  P.detail(ell(-30, y + amp + 8, 44, 7), 'rgba(255,255,214,0.4)', { clip: b, blur: 4 });
  P.detail(ell(44, y + amp + 12, 40, 7), 'rgba(88,180,160,0.2)', { clip: b, blur: 4 });
  return { b, at: (x) => y + Math.sin(x * 0.04 + ph) * amp };
};
// a path running away into the view from the doorway's foot
const path = (P, c, w = 22, top = -34, bend = 8) => P.detail(poly(ribbon(cr([[0, 4], [-bend, top * 0.4], [bend, top * 0.74], [0, top]], false, 8), (u) => w * 2 * (1 - u) ** 1.2 + 3, { n: 4, caps: false })), lin(0, top, 0, 0, [[0, rgba(c, 0.8)], [1, c]]));
const ROSY = ['#fff2f8', '#ffccdf', '#eca4c8'];
const LEAFY = ['#dcf4b0', '#a8dc9c', '#70b896'];
// the Queen's palace, small, its foot at (x, y), `s` its size
const palace = (P, x, y, s, far) => {
  const W = far ? '#fff4f4' : '#fffafc';
  const D = far ? ['#ffdce4', '#f8b8cc'] : ['#ffc8dc', '#f08cb4'];
  for (const [dx, r, h] of [[-26, 5, 30], [26, 5, 31], [-14, 5.6, 44], [14, 5.6, 45], [0, 9, 62]]) {
    P.detail(poly([[x + (dx - r * 0.8) * s, y + 4], [x + (dx - r * 0.72) * s, y - h * s], [x + (dx + r * 0.72) * s, y - h * s], [x + (dx + r * 0.8) * s, y + 4]]), lin(x + (dx - r) * s, 0, x + (dx + r) * s, 0, [[0, W], [1, '#ecd4e6']]));
    const q = (a, b) => [x + (dx + a * r) * s, y + (-h + b * r) * s];
    P.detail(poly(cr([q(-0.96, 0), q(-1.06, -0.6), q(-0.5, -1.2), q(0, -1.9), q(0.5, -1.2), q(1.06, -0.6), q(0.96, 0)], true, 5)), lin(x + (dx - r) * s, 0, x + (dx + r) * s, 0, [[0, D[0]], [1, D[1]]]));
    P.detail(ell(...q(0, 1.4), 1.2 * s, 2.2 * s), '#b4c4f0');
  }
  P.detail(poly([[x - 30 * s, y + 4], [x - 30 * s, y - 14 * s], [x + 30 * s, y - 14 * s], [x + 30 * s, y + 4]]), lin(0, y - 14 * s, 0, y, [[0, W], [1, '#f4dcea']]));
};
const PEEKS = {
  // The Queen's palace up the hill: a lilac evening, the palace's pink domes on the crest, lanterns up the path.
  palace: (P) => {
    sky(P, '#bcb4f8', '#ecc4ec', '#ffe4ec');
    cloud(P, 34, -86, 1, 3);
    const a = hill(P, -46, 4, '#c4ecc4', '#a4dcb0', 1.4);
    palace(P, 0, -48, 0.56, false);
    wood(P, [[-70, a.at(-70) + 4], [-40, a.at(-40) + 2], [-15, a.at(-15) + 3]], 4, ROSY[0], ROSY[2], 3, { light: '#ffffff', shade: '#b868a0', foot: 4 });
    wood(P, [[15, a.at(15) + 3], [46, a.at(46) + 2], [74, a.at(74) + 4]], 4, ROSY[0], ROSY[2], 5, { light: '#ffffff', shade: '#b868a0', foot: 4 });
    hill(P, -24, 4, '#b4e8a8', '#8cd49c', 3);
    path(P, '#fff4e0', 11, -45, 7);
    for (const [x, y, s] of [[-16, -40, 0.7], [14, -28, 0.9], [-19, -12, 1.2]]) {
      P.detail(poly(ribbon([[x, y + 2], [x, y - 11 * s]], () => 1.3 * s, { n: 2 })), '#b494b4');
      P.detail(ell(x, y - 12 * s, 6 * s, 6 * s), rad(x, y - 12 * s, 6 * s, [[0, 'rgba(255,236,170,0.8)'], [1, 'rgba(255,236,170,0)']]));
      P.detail(ell(x, y - 12 * s, 2.4 * s, 2.9 * s), '#fff4c0');
    }
  },
  // The Palace Lawn at dawn: the sun just up behind the palace, a gold and pink sky, the lawn, blossom trees.
  lawn: (P) => {
    sky(P, '#bcbcf8', '#ffd0dc', '#fff0d0');
    P.detail(ell(20, -86, 44, 44), rad(20, -86, 44, [[0, 'rgba(255,250,224,0.95)'], [1, 'rgba(255,246,214,0)']]));
    P.detail(ell(20, -86, 10, 10), '#fffbec');
    cloud(P, -40, -78, 1.1, 5);
    hill(P, -62, 4, '#dcdcf8', '#d4e4f0', 1.2);
    const a = hill(P, -46, 4, '#c8f0bc', '#a8e0a4', 0.5);
    palace(P, -2, -46, 0.62, true);
    wood(P, [[-84, a.at(-84) + 3], [-52, a.at(-52) + 2], [-18, a.at(-18) + 3]], 4, LEAFY[0], LEAFY[2], 4, { light: '#ffffe0', shade: '#4c9c90', foot: 4 });
    wood(P, [[14, a.at(14) + 3], [44, a.at(44) + 2], [84, a.at(84) + 3]], 4, LEAFY[0], LEAFY[2], 8, { light: '#ffffe0', shade: '#4c9c90', foot: 4 });
    hill(P, -18, 3, '#b8ec9c', '#90d890', 2);
    path(P, '#fff6dc', 15, -46, 7);
    softTree(P, -44, -10, 25, ROSY, '#c09c9c', 2);
    softTree(P, 50, -14, 22, ROSY, '#c09c9c', 5);
    for (let k = 0; k < 9; k++) P.detail(ell(-70 + k * 17, -4 - 8 * hash(k), 1.8, 1.4), ['#ffffff', '#ffd0e2', '#fff2a8'][k % 3]);
  },
  // Coinbridge down the road (a small, low opening: all of it in the bottom 60 px): a warm afternoon, a row of
  // canal houses with coloured roofs, the canal under a humped bridge, the road running down.
  coin: (P) => {
    sky(P, '#a8d4f4', '#ffe4bc', '#fff4e0');
    cloud(P, -20, -50, 0.8, 8);
    for (const [x, w, c, side] of [[-42, 17, '#e88c78', 0], [40, 18, '#6cb498', 0], [-25, 16, '#7ca0dc', 1], [22, 16, '#e08cac', 1], [-6, 18, '#f0b068', 0], [9, 15, '#8c8cdc', 0]]) house(P, x, -25, w, c, side);
    P.detail(rect(-90, -25, 180, 10), lin(0, -25, 0, -15, [[0, '#b4ecf4'], [1, '#68bcdc']]));
    for (let k = 0; k < 6; k++) P.detail(poly(ribbon([[-62 + k * 23, -21 + (k % 2) * 3], [-55 + k * 23, -21 + (k % 2) * 3]], () => 0.9, { n: 3 })), 'rgba(255,255,255,0.8)');
    const br = poly([[-27, -14], ...cr([[-27, -20], [-13, -27], [0, -29.6], [13, -27], [27, -20]], false, 5), [27, -14]]);
    P.detail(br, lin(0, -30, 0, -14, [[0, '#fff0d4'], [1, '#e4bc98']]));
    P.detail(poly([[-11, -13], ...cr([[-11, -15], [0, -22.4], [11, -15]], false, 6), [11, -13]]), '#5cacd0');
    P.detail(poly(ribbon([[-26, -20.4], [-13, -27.4], [0, -30], [13, -27.4], [26, -20.4]], () => 1.6, { n: 5 })), '#fffaec');
    P.detail(rect(-90, -15, 180, 19), lin(0, -15, 0, 2, [[0, '#f4dcb8'], [1, '#e4c098']]));
    for (let k = 0; k < 14; k++) P.detail(ell(-40 + (k * 23) % 82, -11 + ((k * 7) % 12), 3.6, 1.6), 'rgba(255,248,228,0.7)');
  },
  // The Mochi Market: a lane of striped stalls heaped with things under a string of paper lanterns.
  market: (P) => {
    sky(P, '#ffbcd4', '#ffdce4', '#fff4ec');
    wood(P, [[-88, -44], [-50, -50], [0, -46], [44, -50], [88, -44]], 9, ROSY[0], ROSY[2], 6, { light: '#ffffff', shade: '#b868a0', foot: 12 });
    P.detail(rect(-90, -28, 180, 32), lin(0, -28, 0, 2, [[0, '#f4e0cc'], [1, '#e8c4ac']]));
    for (const [x, c, d, g] of [[-44, '#ffb0c8', '#ec7ca4', '#ffd478'], [-14, '#a4e4c4', '#68bc9c', '#ff9c9c'], [17, '#ffd48c', '#f0a85c', '#b8a0f0'], [48, '#b4ccfc', '#7c9cdc', '#a4dc8c']]) {
      P.detail(poly(soft([[x - 13, -48], [x + 13, -48], [x + 13, -20], [x - 13, -20]], 1)), lin(0, -48, 0, -20, [[0, '#dcb48c'], [0.4, '#f8e4c8'], [1, '#e0b48c']]));
      for (const s of [-1, 1]) P.detail(poly(ribbon([[x + s * 13, -20], [x + s * 13, -52]], () => 2, { n: 2, caps: false })), '#c89474');
      // (heaped goods on the counter)
      for (let k = 0; k < 7; k++) P.detail(ell(x - 9 + (k % 4) * 6 + (k > 3 ? 3 : 0), -33 - (k > 3 ? 3.6 : 0), 3, 2.7), k % 3 ? g : mixHex(g, '#ffffff', 0.5));
      P.detail(poly(soft([[x - 15, -31], [x + 15, -31], [x + 15, -27.6], [x - 15, -27.6]], 1)), '#fff0d8');
      // its awning: cloth in soft stripes, a scalloped hem
      for (let k = 0; k < 5; k++) {
        const q = (u) => [x - 14 + u * 5.6, x - 17.5 + u * 7];
        const [[a0, b0], [a1, b1]] = [q(k), q(k + 1)];
        P.detail(poly([[a0, -60], [a1, -60], [b1, -50], ...cr([[b1, -49], [(b0 + b1) / 2, -45.4], [b0, -49]], false, 5)]), lin(0, -60, 0, -46, [[0, k % 2 ? '#ffffff' : c], [1, k % 2 ? '#f8e4e4' : d]]));
      }
    }
    const ln = cr([[-84, -76], [-44, -67], [0, -74], [42, -66], [84, -76]], false, 8);
    P.stroke(ln, 'rgba(176,120,140,0.8)', 0.9);
    ln.forEach(([x, y], i) => {
      if (i % 5 !== 2) return;
      P.detail(ell(x, y + 5, 8, 8), rad(x, y + 5, 8, [[0, 'rgba(255,236,170,0.7)'], [1, 'rgba(255,236,170,0)']]));
      P.detail(ell(x, y + 5, 3.6, 4.4), rad(x - 1, y + 4, 5, [[0, '#fffbe4'], [1, ['#ffbc84', '#ffa4c0', '#a4d4ff'][i % 3]]]));
    });
    path(P, '#fff4e4', 14, -30, 3);
  },
  // Petal Meadow: a soft sky over rolling flower hills, the giant flower, the great tree far off.
  meadow: (P) => {
    sky(P, '#a4d4fc', '#ffdcec', '#fff8ec');
    cloud(P, -24, -84, 1.2, 4);
    cloud(P, 56, -96, 0.8, 6);
    hill(P, -70, 8, '#dce8f4', '#d4f0e0', 2);
    softTree(P, 27, -64, 25, ROSY, '#c09c9c', 3);
    const a = hill(P, -50, 7, '#c8f0b4', '#a8e0a4', 0.3);
    for (const [x0, k, c] of [[-84, 5, '#ff9cc4'], [-56, 14, '#ffe084'], [-10, 9, '#ffffff'], [20, 16, '#ff9cc4']]) for (let r = 0; r < 3; r++) P.detail(poly(ribbon([0, 1, 2, 3].map((i) => [x0 + i * 16 + r * 5, a.at(x0 + i * 16) + k + r * 4]), (u) => 0.4 + 2.2 * Math.sin(Math.PI * u), { n: 3 })), rgba(c, 0.8), { clip: a.b, blur: 0.4 });
    hill(P, -22, 5, '#b4ec9c', '#88d48c', 1.4);
    path(P, '#fff6dc', 15, -48, 8);
    // the giant flower, its stem bending under its own weight
    P.detail(poly(ribbon([[-30, -12], [-34, -44], [-28, -74]], (u) => 4.4 - 1.6 * u, { n: 6 })), lin(-36, 0, -26, 0, [[0, '#a4dc8c'], [1, '#68b480']]));
    for (const s of [-1, 1]) P.detail(poly(cr([[-33, -34], [-33 + s * 9, -44], [-33 + s * 18, -40], [-33 + s * 9, -33]], true, 5)), lin(0, -44, 0, -32, [[0, '#bce894'], [1, '#78c088']]));
    for (const [n, r, c] of [[9, 12, '#f890bc'], [9, 9.4, '#ffc0d8']]) for (let k = 0; k < n; k++) {
      const t = (k / n) * TAU + (r > 10 ? 0.35 : 0);
      P.detail(ell(-28 + Math.cos(t) * r * 0.72, -78 + Math.sin(t) * r * 0.72, r * 0.5, r * 0.34, t), c);
    }
    P.detail(ell(-28, -78, 4.6, 4.6), rad(-29, -79, 5, [[0, '#fff0a8'], [1, '#f8b858']]));
    for (let i = 0; i < 16; i++) P.detail(ell(-80 + ((i * 37) % 160), -3 - ((i * 13) % 17), 1.9, 1.5), ['#ffffff', '#ffd0e2', '#fff2a8'][i % 3]);
  },
};
function peekPiece(kind) {
  return piece(`sv:peek:${kind}`, [-90, -160, 90, 4], (P) => PEEKS[kind](P), { out: OWN, lw: 0 });
}

// ---------- Drawing ----------
// How near you are to each doorway (0 far .. 1 at it), eased over time: the gates wake slowly and doze again.
function nearness(map, cam, width, time) {
  const st = (map.svDoors ??= { t: time, k: {} });
  const dt = Math.max(0, Math.min(0.1, time - st.t));
  st.t = time;
  // (where you stand: the street pass notes it each frame; the camera stops at the map's ends, so its middle is no guide there)
  const you = map.svYouX ?? cam.x + width / 2;
  for (const d of DOORS) {
    const x = PLACES[d.at];
    const want = Math.abs(you - x) < 110 ? 1 : 0;
    const k = st.k[d.id] ?? 0;
    st.k[d.id] = k + (want - k) * (1 - Math.exp(-dt * 3));
  }
  return st.k;
}
const openingPath = (d, x, y) => {
  const [x0, y0, x1] = d.open;
  const p = new Path2D();
  // (it runs on a little way in under the frame all round, so nothing shows between the two)
  p.moveTo(x + x0, y);
  p.lineTo(x + x0, y + y0);
  if (d.arch) p.ellipse(x + (x0 + x1) / 2, y + y0, (x1 - x0) / 2, d.arch, 0, Math.PI, TAU);
  else p.lineTo(x + x1, y + y0);
  p.lineTo(x + x1, y);
  p.closePath();
  return p;
};
// The views through the openings, drawn before the gates (the gates frame them).
export function drawDoorPeeks(ctx, map, cam, width, time) {
  for (const d of DOORS) {
    const x = PLACES[d.at];
    if (x - cam.x < -120 || x - cam.x > width + 120) continue;
    const y = groundY(x);
    const shift = Math.max(-14, Math.min(14, (x - (cam.x + width / 2)) * 0.05));
    ctx.save();
    ctx.clip(openingPath(d, x, y));
    ctx.translate(x + shift, y);
    both(ctx, peekPiece(d.peek));
    ctx.restore();
    // the opening's soft inner shade at its edges, so the view sits back inside the frame
    ctx.save();
    ctx.clip(openingPath(d, x, y));
    const [x0, y0, x1] = d.open;
    const g = ctx.createLinearGradient(x + x0, 0, x + x1, 0);
    g.addColorStop(0, 'rgba(90,60,90,0.25)');
    g.addColorStop(0.18, 'rgba(90,60,90,0)');
    g.addColorStop(0.82, 'rgba(90,60,90,0)');
    g.addColorStop(1, 'rgba(90,60,90,0.25)');
    ctx.fillStyle = g;
    ctx.fillRect(x + x0, y + y0 - 40, x1 - x0, -y0 + 40);
    ctx.restore();
  }
}
// What wakes in front of the gates: the light spilling out onto the lane, the Mochi gates' lanterns, the roses, the coin,
// the lamps.
export function drawDoorLife(ctx, map, cam, width, time) {
  const near = nearness(map, cam, width, time);
  for (const d of DOORS) {
    const x = PLACES[d.at];
    if (x - cam.x < -120 || x - cam.x > width + 120) continue;
    const y = groundY(x);
    const k = ease(near[d.id] ?? 0);
    const breath = 0.85 + 0.15 * Math.sin(time * 1.4 + x * 0.01);
    // the light from the place beyond, spilling out over the doorstep, brighter as you come
    glow(ctx, x, y - 6, 44, d.light, (0.08 + 0.12 * k) * breath);
    ctx.fillStyle = rgba(d.light, (0.16 + 0.18 * k) * breath);
    ctx.beginPath();
    ctx.ellipse(x, y + 4, (d.open[2] - d.open[0]) * 0.6, 4.5, 0, 0, TAU);
    ctx.fill();
    if (d.kind === 'mochi') lanterns(ctx, x, y, k, time);
    if (d.kind === 'trellis') roses(ctx, x, y, k, time);
    if (d.kind === 'road') coin(ctx, x, y, k, time);
    if (d.kind === 'arch') for (const s of [-1, 1]) glow(ctx, x + s * 66, y - 128, 26 + 10 * k, '#ffe6a0', 0.25 + 0.4 * k);
  }
}
// The Mochi gates' paper lanterns: hardly a glimmer till you come, then each lights in turn and sways.
function lanterns(ctx, x, y, k, time) {
  GATE_LAMPS.forEach(([a, b], i) => {
    const t = Math.max(0, Math.min(1, k * 1.5 - i * 0.22));
    const f = 0.9 + 0.1 * Math.sin(time * 3.1 + i * 2);
    glow(ctx, x + a, y + b, 11 + 15 * t, '#ffd48c', (0.16 + 0.6 * t) * f);
    glow(ctx, x + a, y + b, 6, '#fffbe0', (0.2 + 0.7 * t) * f);
  });
}
// The meadow trellis: as you come, roses open along the arch, each in turn, from bud to bloom.
function roses(ctx, x, y, k, time) {
  for (let i = 0; i < 9; i++) {
    const u = (i + 0.5) / 9;
    const t = Math.max(0, Math.min(1, k * 1.6 - i * 0.07));
    if (t <= 0.01) continue;
    const rx = x + Math.cos(Math.PI * u) * 46;
    const ry = y - 100 - Math.sin(Math.PI * u) * 33 + Math.sin(time * 1.3 + i) * 0.6;
    const r = 1.4 + 3 * ease(t);
    for (const [grow, c] of [[1.2, '#e07cac'], [1, i % 3 ? '#ffb4d0' : '#ffe0ec'], [0.6, i % 3 ? '#ffd4e4' : '#ffffff']]) {
      ctx.fillStyle = c;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU + i + (grow < 0.7 ? 0.6 : 0);
        ctx.beginPath();
        ctx.ellipse(rx + Math.cos(a) * r * 0.66 * grow, ry + Math.sin(a) * r * 0.66 * grow, r * 0.62 * grow, r * 0.56 * grow, a, 0, TAU);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#ffd86a';
    ctx.beginPath();
    ctx.arc(rx, ry, r * 0.3, 0, TAU);
    ctx.fill();
  }
}
// The coin on the Coinbridge sign: swaying a little on its ring, spinning round as you come (it shows its back,
// an embossed bridge, as it turns).
function coin(ctx, x, y, k, time) {
  const cx = x;
  const cy = y - 104;
  const spin = k > 0.3 ? Math.cos(time * 5) : Math.cos(Math.sin(time * 0.8) * 0.35);
  const sx = Math.max(0.12, Math.abs(spin));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(Math.sin(time * 1.1) * 0.06);
  ctx.scale(sx, 1);
  const g = ctx.createRadialGradient(-3, -3, 0, 0, 0, 11);
  g.addColorStop(0, '#fff6c0');
  g.addColorStop(0.6, '#ffd860');
  g.addColorStop(1, '#ecb860');
  ctx.fillStyle = g;
  ctx.strokeStyle = '#c88c50';
  ctx.lineWidth = 1.2 / sx;
  ctx.beginPath();
  ctx.arc(0, 0, 9, 0, TAU);
  ctx.fill();
  ctx.stroke();
  // (a raised rim, then what's stamped on it)
  ctx.strokeStyle = 'rgba(255,255,236,0.9)';
  ctx.lineWidth = 1 / sx;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#cc8c4c';
  ctx.lineWidth = 1.5 / sx;
  ctx.beginPath();
  if (spin > 0) {
    ctx.moveTo(-2, -4);
    ctx.lineTo(-2, 4);
    ctx.lineTo(2, 4);
  } else {
    ctx.moveTo(-5, 2);
    ctx.quadraticCurveTo(0, -4, 5, 2);
  }
  ctx.stroke();
  ctx.restore();
  // a glint as it turns face on
  if (k > 0.3 && Math.abs(spin) > 0.97) {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const r = i % 2 ? 1.4 : 5;
      if (i) ctx.lineTo(cx + 5 + Math.cos(a) * r, cy - 6 + Math.sin(a) * r);
      else ctx.moveTo(cx + 5 + Math.cos(a) * r, cy - 6 + Math.sin(a) * r);
    }
    ctx.fill();
  }
}
