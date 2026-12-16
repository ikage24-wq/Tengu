// The three ways out, each a piece of the place it goes to, with its name in starlight over it.
import { pc, poly, ell, lin, rad, rgba, cr, ribbon, rnd, soft, bar, limb, swell, brassRod, pane, TAU } from './paint.js';
import { WOOD } from './office.js';
import { starWord } from './letters.js';

const LEAF = ['#d4f2c0', '#94cfa2', '#5c9c92'];
// an arch standing on y 0: `w` wide, `h` high, its sides running down under the floor
const arch = (w, h, n = 14) => {
  const r = w / 2;
  const k = Math.min(r * 1.05, h * 0.6);
  return [[-r, 6], [-r, -h + k], ...Array.from({ length: n - 1 }, (_, i) => {
    const a = Math.PI * (1 + (i + 1) / n);
    return [Math.cos(a) * r, -h + k + Math.sin(a) * k];
  }), [r, -h + k], [r, 6]];
};
const leafAt = (P, x, y, a, l, w) => {
  const q = (u, v) => [x + Math.cos(a) * l * u - Math.sin(a) * w * v, y + Math.sin(a) * l * u + Math.cos(a) * w * v];
  P.add(poly(cr([q(0, 0), q(0.25, -0.46), q(0.66, -0.4), q(1, 0), q(0.6, 0.46), q(0.2, 0.36)], true, 5)), lin(...q(0.4, -0.5), ...q(0.5, 0.5), [[0, LEAF[0]], [0.5, LEAF[1]], [1, LEAF[2]]]), true, { lw: 1.4 });
};

// back to the Sky Garden: a hoop of split willow the bindweed has been all the way round, day on the other side of it
export const gardenPiece = () => pc('door:garden', [-60, -104, 60, 10], (P) => {
  const hole = poly(arch(70, 84));
  P.detail(hole, lin(0, -84, 0, 4, [[0, '#8ec8f6'], [0.55, '#cdeafd'], [1, '#fff6ea']]));
  // (its islands, and the bottle's shoulder, a long way down the path)
  P.detail(ell(-14, -40, 13, 3.4), '#bfe0b4', { clip: hole });
  P.detail(ell(-14, -36, 12, 5), '#e9f2ff', { clip: hole });
  P.detail(soft([[2, -18], [8, -30], [20, -34], [32, -28], [34, -14], [20, -10]]), 'rgba(190,236,232,0.85)', { clip: hole });
  P.detail(swell([[7, -25], [17, -31], [28, -28]], 2), 'rgba(255,255,255,0.9)', { clip: hole });
  for (const [x, y, r] of [[-26, 0, 11], [-8, 3, 12], [12, 1, 12], [30, 2, 10]]) P.detail(ell(x, y, r * 1.2, r), '#fbfcff', { clip: hole });
  P.add(poly(ribbon(arch(80, 90), () => 8, { n: 3 })), lin(-44, 0, 44, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.8 });
  // the bindweed, up one side and over
  const vine = Array.from({ length: 19 }, (_, i) => {
    const a = Math.PI * (0.9 + (i / 18) * 1.16);
    return [Math.cos(a) * (41 + 4 * Math.sin(i * 1.7)), -46 + Math.sin(a) * 45 + 3 * Math.cos(i * 1.7)];
  });
  P.add(poly(ribbon(cr([[-42, 5], [-46, -18], [-38, -38], ...vine.slice(3, 15), [44, -34], [40, -14]], false, 4), (u) => 3.6 - 2 * u, { n: 2 })), LEAF[2], false);
  for (let i = 0; i < 13; i++) {
    const a = Math.PI * (0.98 + i * 0.083);
    leafAt(P, Math.cos(a) * 43, Math.min(-8, -45 + Math.sin(a) * 45), a + (i % 2 ? 0.9 : -0.6), 12 + 4 * rnd(i), 8);
  }
});
// where its flowers are, and which way each looks (they open live: index.js)
export const GARDEN_BLOOMS = [[-45, -28, 2.8], [-40, -66, -2.6], [-16, -92, -1.8], [17, -92, -1.2], [42, -62, -0.4]];
export const trumpetPiece = (i) => pc(`trumpet${i}`, [-3, -11, 18, 11], (P) => {
  const c = [['#ffffff', '#f2e4ff', '#c2a8e8'], ['#fff8fb', '#ffd2e2', '#e598bc'], ['#fafdff', '#cfe2ff', '#98b0ea']][i % 3];
  P.add(poly(cr([[0, -1.6], [7, -3], [12, -9], [16, -5], [15, 0], [16, 5], [12, 9], [7, 3], [0, 1.6]], true, 5)), lin(0, 0, 15, 0, [[0, c[2]], [0.5, c[1]], [1, c[0]]]), true, { lw: 1.3 });
  P.detail(ell(14, 0, 2, 4.4), 'rgba(255,236,170,0.8)');
});

// on to Cloudcatch Pier: the end of a gangway, a hatch of blue evening over a swell of cloud, a mooring rope round its post
export const pierPiece = () => pc('door:pier', [-62, -104, 62, 10], (P) => {
  const hole = poly(arch(72, 82));
  P.detail(hole, lin(0, -82, 0, 4, [[0, '#5f86d8'], [0.5, '#9cc4f2'], [1, '#ffe9d8']]));
  // (the pier's light, out over the cloud)
  P.detail(poly([[13, -10], [15, -40], [21, -40], [23, -10]]), '#fff4ea', { clip: hole });
  P.detail(bar(14.4, -32, 21.8, -25, 0.4), '#f08e8e', { clip: hole });
  P.detail(ell(18, -43, 12, 10), rad(18, -43, 12, [[0, 'rgba(255,248,206,1)'], [1, 'rgba(255,238,180,0)']]), { clip: hole });
  for (const [x, y, r] of [[-28, -4, 12], [-8, -1, 13], [14, -4, 12], [32, 0, 11]]) P.detail(ell(x, y, r * 1.2, r * 0.9), lin(0, y - r, 0, y + r, [[0, '#ffffff'], [1, '#cfdcf8']]), { clip: hole });
  // the planks going out to it
  P.detail(poly([[-13, -9], [13, -9], [27, 7], [-27, 7]]), lin(0, -9, 0, 7, [[0, WOOD[1]], [1, WOOD[0]]]), { clip: hole });
  for (const y of [-6, -2, 3]) P.detail(bar(-28, y, 28, y + 1, 0.2), 'rgba(141,98,116,0.5)', { clip: poly([[-13, -9], [13, -9], [27, 7], [-27, 7]]) });
  const blue = ['#cfe6f8', '#8db8e0', '#5f86ba'];
  for (const s of [-1, 1]) {
    P.add(limb([[s * 43, 7], [s * 43, -44], [s * 42, -80]], 13, 11), lin(s * 43 - 6, 0, s * 43 + 6, 0, [[0, blue[0]], [0.45, blue[1]], [1, blue[2]]]), true, { lw: 1.9 });
    P.add(ell(s * 42, -82, 8, 5.4), lin(0, -88, 0, -76, [[0, WOOD[0]], [1, WOOD[1]]]), true, { lw: 1.6 });
    for (const y of [-20, -16, -12]) P.detail(poly(ribbon([[s * 43 - 7.4, y], [s * 43, y + 2], [s * 43 + 7.4, y - 1]], () => 3, { n: 4 })), '#fff0d6');
  }
  P.add(poly(cr([[-46, -74], [-24, -90], [0, -95], [24, -90], [46, -74], [40, -68], [22, -80], [0, -84], [-22, -80], [-40, -68]], true, 5)), lin(0, -95, 0, -68, [[0, blue[0]], [0.5, blue[1]], [1, blue[2]]]), true, { lw: 1.9 });
});
// up to the Moon Terrace: a ring of pale carved stone with the sky it opens on in it
export const terracePiece = () => pc('door:terrace', [-62, -108, 62, 10], (P) => {
  const c = -46;
  const hole = ell(0, c, 37, 41);
  P.detail(hole, lin(0, -87, 0, -4, [[0, '#3a3690'], [0.5, '#7a70c8'], [1, '#e6cfe8']]));
  P.detail(ell(8, -58, 13, 13), rad(4, -62, 18, [[0, '#ffffff'], [0.6, '#fff4d4'], [1, '#f0d8c4']]), { clip: hole });
  P.detail(ell(8, -58, 27, 27), rad(8, -58, 27, [[0.3, 'rgba(255,250,226,0.5)'], [1, 'rgba(255,250,226,0)']]), { clip: hole });
  for (let k = 0; k < 4; k++) P.detail(bar(-30 + k * 2.4, -14 + k * 5, 30 - k * 2.4, -10.6 + k * 5, 1), `rgba(255,252,255,${0.4 + 0.16 * k})`, { clip: hole });
  const stone = ['#ffffff', '#e6e0f8', '#b9aede'];
  const ring = new Path2D();
  ring.addPath(poly(cr([[-50, 6], [-50, -34], [-46, -70], [-28, -93], [0, -101], [28, -93], [46, -70], [50, -34], [50, 6], [34, 6], [26, 1], [-26, 1], [-34, 6]], true, 5)));
  ring.addPath(hole);
  P.add(ring, lin(-50, -60, 50, 0, [[0, stone[0]], [0.4, stone[1]], [1, stone[2]]]), true, { rule: 'evenodd', lw: 2 });
  // its phases, cut in the stone, one after another round it
  // (three of them, well apart, each lying pale on the stone: no ring of dark rounds)
  for (const i of [1, 3, 5]) {
    const a = Math.PI * (1.1 + i * 0.1333);
    const [x, y] = [Math.cos(a) * 43.4, c + Math.sin(a) * 47.6];
    P.detail(ell(x, y, 4, 4), '#cfc4ee');
    const ph = i / 6;
    P.detail(poly(Array.from({ length: 26 }, (_, k) => {
      const b = ((k < 13 ? k : 25 - k) / 12) * Math.PI;
      return [x + Math.sin(b) * 3.6 * (k < 13 ? (ph <= 0.5 ? 1 : -1) : Math.cos(ph * TAU) * (ph <= 0.5 ? 1 : -1)), y - Math.cos(b) * 3.6];
    })), '#fffbe6');
  }
  P.detail(swell([[-45, -8], [-46, -36], [-41, -66], [-27, -85]], 3.4), 'rgba(255,255,255,0.9)', { clip: ring });
});
// a bar of moonlight across it, while it's shut
export const moonbarPiece = () => pc('moonbar', [-4, -44, 4, 44], (P) => {
  P.detail(swell([[0, -42], [0, 0], [0, 42]], 7, 8), 'rgba(226,222,255,0.5)');
  P.detail(swell([[0, -42], [0, 0], [0, 42]], 3, 8), '#ffffff');
}, { lw: 0 });

export const NAMES = { garden: 'SKY GARDEN', pier: 'CLOUDCATCH PIER', terrace: 'MOON TERRACE' };
export const namePiece = (kind) => pc(`name:${kind}`, [-52, 2, 52, 40], (P) => {
  // (stood on the arch on two short brass feet)
  for (const s of [-1, 1]) brassRod(P, [[s * 20, 22], [s * 20, 39]], 3);
  pane(P, -50, 4, 50, 24);
  starWord(P, NAMES[kind], 0, 18.2, 8.4, { max: 88 });
});
