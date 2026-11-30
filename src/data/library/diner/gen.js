// Diner and drive-in (docs/library.md, pack 14 "Food and treats"): 50s retro, checker floors, milkshakes. The
// theme's generators: its props in families (booths, stools, counters, the jukebox, milkshakes, burgers, neon signs,
// menus, tables, the pie case, coffee, the carhop post, a round old car, pancakes, a planter, the roadside sign), its
// background sets (inside at the counter, the diner on the street, the drive-in at the movies) and its effects.
// Every draft a pure function of its seed (never Math.random); the Library tool drafts more and keeps the picked.
import { family, DEG, rect, rrect, archTop, arc, vessel, domePts, scallops, drips, tube, sag, starPts, sparklePts, heartPts, ringLine, wavy, MAT, box, oval, line, shape, hard, shine, softShadow, words, neonWords, neonLine, mixHex, cup, straw, cherry, swirl, plate, stool, awning, stringLights, table, board, clock, pottedPlant, moved, layerBench, unionPts, lumpPts, leafPts, paletteFrom, seeded } from './kit.js';
import { skySet, bgSet, bgFamily, fxOf, layerOf, lampsBy, lightsOf, clouds, hills, skyline, shopRow, street, lampPost, windowWall, pendant, floorShade, spots, roundTree } from './scenery.js';

const T = 'diner';
const fam = (id, name, cat, tags, draw, o) => family(T, id, name, cat, tags, draw, o);

// The palette's base colours (the theme's key colours: cherry red, mint, cream white; chrome, the checker floor's
// deep squares, a golden bun, a brown patty, pink neon), each made a ramp the Colours tool's way.
export const BASES = {
  cherry: '#ff5a6a',
  mint: '#5fd8c4',
  enamel: { c: '#f6ecec', light: true, s: 0.35 },
  chrome: { c: '#c4cce0', light: true, s: 0.22 },
  checker: { c: '#5a5480', s: 0.24, l: 0.44 },
  bun: '#e8a24e',
  patty: '#a0623e',
  neon: '#ff6ad0',
};
export const PALETTE = paletteFrom(BASES);
const VINYL = ['cherry', 'mint', 'neon'];
const NEONS = { neon: '#ff6ad0', mint: '#6af0dc', butter: '#ffe066', cherry: '#ff6a78', sky: '#7ad0ff' };

// ---------- little things on a counter (each standing on y) ----------
function napkins(add, x, y) {
  softShadow(add, x, y, 5.5, 1.2);
  const b = box(add, x - 4.5, y - 7, x + 4.5, y, { name: 'Napkin holder', ramp: 'chrome', ...MAT.chrome, rad: 1.6 });
  hard(add, [[x - 3.4, y - 7], [x - 2.4, y - 10.5], [x, y - 9.4], [x + 2.6, y - 10.8], [x + 3.4, y - 7]], { name: 'Napkins', ramp: 'enamel', tone: 0.2, shade: 0.4, rim: 0.3 });
  line(add, [[x - 3, y - 3.5], [x + 3, y - 3.5]], { name: 'Holder slot', ramp: 'chrome', tone: 2.6, w: 0.8, clip: b.id });
}
function sugar(add, x, y) {
  softShadow(add, x, y, 4, 1);
  const g = hard(add, vessel(x, y - 8, y, 2.6, 3.2, { round: 1 }), { name: 'Sugar glass', ramp: 'chrome', ...MAT.glass });
  hard(add, rect(x - 4, y - 4.6, x + 4, y + 0.2), { name: 'Sugar', ramp: 'enamel', tone: 0.1, shade: 0.3, rim: 0, clip: g.id, outline: false });
  hard(add, [...arc(x, y - 8, 2.8, 2.4, 180, 360, 6), [x + 2.8, y - 8], [x - 2.8, y - 8]], { name: 'Pour cap', ramp: 'chrome', ...MAT.chrome });
  line(add, [[x + 1.6, y - 10], [x + 3.4, y - 11.6]], { name: 'Spout', ramp: 'chrome', tone: 1, w: 1.2 });
}
function sauces(add, x, y) {
  for (const [dx, ramp] of [[-2.8, 'cherry'], [2.8, 'butter']]) {
    softShadow(add, x + dx, y, 3, 0.9);
    const b = hard(add, vessel(x + dx, y - 9, y, 2.2, 2.4, { round: 1.2, belly: 0.3 }), { name: ramp === 'cherry' ? 'Ketchup' : 'Mustard', ramp, tone: 1, shade: 0.55, rim: 0.45, gloss: 0.6 });
    hard(add, [[x + dx - 1.6, y - 9], [x + dx + 1.6, y - 9], [x + dx + 0.5, y - 12.5], [x + dx - 0.5, y - 12.5]], { name: 'Nozzle', ramp, tone: 0.7, shade: 0.4, rim: 0.3 });
    shine(add, [[x + dx - 1.1, y - 7.5], [x + dx - 1.2, y - 2.5]], { w: 0.7, clip: b.id });
  }
}
function cakeDome(add, x, y, top = 'rose') {
  oval(add, x, y - 0.6, 5, 1.2, { name: 'Stand foot', ramp: 'chrome', ...MAT.chrome });
  box(add, x - 0.9, y - 4.5, x + 0.9, y - 0.6, { name: 'Stand stem', ramp: 'chrome', ...MAT.chrome, rad: 0.5 });
  oval(add, x, y - 4.8, 8.5, 1.6, { name: 'Cake plate', ramp: 'chrome', ...MAT.chrome, tone: 0.4 });
  const c = box(add, x - 6, y - 11.5, x + 6, y - 5, { name: 'Cake', ramp: 'enamel', tone: 0.3, rad: 1.5, shade: 0.5, rim: 0.4 });
  hard(add, rect(x - 7, y - 8.6, x + 7, y - 7.6), { name: 'Cake filling', ramp: top, tone: 1, shade: 0.2, rim: 0, clip: c.id, outline: false });
  hard(add, drips(seeded(x * 3 + 1), x - 6, x + 6, y - 11.2, 4, 2.6), { name: 'Frosting', ramp: top, tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.5 });
  cherry(add, x + 0.5, y - 12.8, 1.4);
  hard(add, [...arc(x, y - 5, 8, 12.5, 180, 360, 12), [x + 8, y - 5], [x - 8, y - 5]], { name: 'Glass dome', ramp: 'chrome', ...MAT.glass, alpha: 0.38 });
  oval(add, x, y - 18.2, 1.4, 1.2, { name: 'Dome knob', ramp: 'chrome', ...MAT.chrome });
  shine(add, [[x - 5.6, y - 9], [x - 4.6, y - 14]], { w: 0.9, alpha: 0.8 });
}
function register(add, x, y) {
  softShadow(add, x, y, 9, 1.4);
  const b = hard(add, [[x - 8, y], [x - 8, y - 7], [x - 5, y - 12], [x + 6, y - 12], [x + 8, y - 7], [x + 8, y]], { name: 'Register', ramp: 'mint', tone: 0.9, shade: 0.55, rim: 0.45, gloss: 0.35 });
  box(add, x - 8.5, y - 2.4, x + 8.5, y + 0.4, { name: 'Cash drawer', ramp: 'chrome', ...MAT.chrome, rad: 0.8 });
  for (let i = 0; i < 3; i++) box(add, x - 5 + i * 1.2, y - 10 + i * 2.4, x + 5 - i * 0.4, y - 8.8 + i * 2.4, { name: 'Key row', ramp: 'enamel', tone: 0.3, rad: 0.5, shade: 0.3, rim: 0.2, clip: b.id });
  box(add, x - 3, y - 17, x + 4, y - 12, { name: 'Price window', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(add, x - 2, y - 16, x + 3, y - 13, { name: 'Price', ramp: 'checker', tone: 2.4, rad: 0.5, shade: 0.2, rim: 0 });
  line(add, [[x - 1.2, y - 14.5], [x + 2.2, y - 14.5]], { name: 'Price digits', color: '#a8f0c8', w: 0.9 });
}

// ---------- the props ----------
// One booth bench in profile, its back at x, its seat toward `dir`.
function benchSide(add, x, dir, vinyl, H = 44, D = 21) {
  const X = (a, b) => [Math.min(x + a * dir, x + b * dir), Math.max(x + a * dir, x + b * dir)];
  let [a, b] = X(-1, D);
  box(add, a, -8, b, 0, { name: 'Bench base', ramp: 'chrome', ...MAT.chrome, rad: 1.2 });
  line(add, [[a + 1.5, -4], [b - 1.5, -4]], { name: 'Base groove', ramp: 'chrome', tone: 2.4, w: 0.8 });
  [a, b] = X(0, 9);
  const back = box(add, a, -H, b, -7, { name: 'Bench back', ramp: vinyl, ...MAT.vinyl, rad: 4.2, tone: 1.2 });
  for (let i = 0; i < 3; i++) line(add, [[x + (2.2 + i * 2.3) * dir, -H + 8], [x + (2.2 + i * 2.3) * dir, -21]], { name: 'Channel', ramp: vinyl, tone: 2.3, w: 0.9, alpha: 0.55, clip: back.id });
  oval(add, (a + b) / 2, -H + 3.2, 5.8, 3.9, { name: 'Top roll', ramp: vinyl, ...MAT.vinyl, tone: 0.75 });
  [a, b] = X(6, D);
  const seat = box(add, a, -20.5, b, -9.5, { name: 'Seat', ramp: vinyl, ...MAT.vinyl, rad: 4.6, tone: 0.85, cast: 0.45 });
  line(add, [[a + 3, -19.6], [b - 3, -19.6]], { name: 'Piping', ramp: 'chrome', tone: 0.5, w: 0.8, alpha: 0.85 });
  line(add, [[x + (D - 0.8) * dir, -18], [x + (D - 0.8) * dir, -12]], { name: 'Seat edge', ramp: 'chrome', tone: 0.6, w: 1.2 });
  return { back, seat };
}
const booth = fam('booth', 'Booth', 'Furniture', ['furniture', 'seat', 'sit', 'vinyl', 'booth'], ({ r, add, q, data }) => {
  data.main = q.vinyl;
  data.accent = 'enamel';
  if (q.kind === 'front') {
    // seen from the front, its back to the wall: channels of puffy vinyl, a seat roll, a chrome kick plate
    const W = q.w / 2;
    box(add, -W, -8, W, 0, { name: 'Kick plate', ramp: 'chrome', ...MAT.chrome, rad: 1 });
    const back = box(add, -W, -44, W, -14, { name: 'Booth back', ramp: 'main', ...MAT.vinyl, rad: 6, tone: 1.15 });
    const n = Math.max(4, Math.round((2 * W) / 9));
    for (let i = 0; i < n; i++) {
      const x0 = -W + 2 + ((2 * W - 4) * i) / n;
      const x1 = -W + 2 + ((2 * W - 4) * (i + 1)) / n - 1.2;
      box(add, x0, -43, x1, -16, { name: 'Channel', ramp: 'main', tone: i % 2 ? 1.05 : 0.85, rad: 3, shade: 0.55, rim: 0.4, gloss: 0.4, clip: back.id });
    }
    line(add, [[-W + 4, -44.5], [W - 4, -44.5]], { name: 'Top piping', ramp: 'chrome', tone: 0.4, w: 1.4 });
    box(add, -W - 1, -21, W + 1, -8, { name: 'Seat roll', ramp: 'main', ...MAT.vinyl, rad: 5.5, tone: 0.8, cast: 0.5 });
    line(add, [[-W + 3, -19.8], [W - 3, -19.8]], { name: 'Seat piping', ramp: 'chrome', tone: 0.4, w: 0.9 });
    for (const s of [-1, 1]) box(add, s < 0 ? -W - 4 : W - 1, -30, s < 0 ? -W + 1 : W + 4, -6, { name: 'Arm', ramp: 'main', ...MAT.vinyl, rad: 2.6, tone: 1.3, cast: 0.3 });
    return { name: 'Booth (front)', hint: 'a diner booth seen from the front, its back to the wall' };
  }
  if (q.kind === 'bench') {
    benchSide(add, -10, 1, 'main');
    return { name: 'Booth bench', hint: 'one booth bench in profile, for a row of booths' };
  }
  // the set: two benches facing over a table, a shake and the napkins on it
  benchSide(add, -40, 1, 'main');
  benchSide(add, 40, -1, 'main');
  oval(add, 0, -1.2, 7, 1.6, { name: 'Table foot', ramp: 'chrome', ...MAT.chrome });
  box(add, -1.6, -26, 1.6, -1.2, { name: 'Table post', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(add, -17, -29.5, 17, -25.5, { name: 'Table top', ramp: 'accent', ...MAT.enamel, rad: 1.4, texture: 'speckle', seed: 3 });
  box(add, -17.4, -27, 17.4, -25, { name: 'Table trim', ramp: 'chrome', ...MAT.chrome, rad: 0.8 });
  napkins(add, -8, -29.5);
  shakeAt(moved(add, 7, -29.5, 0.62), 0, 0, r.pick(['rose', 'patty', 'mint', 'butter']), r);
  return { name: 'Booth for two', hint: 'two booth benches facing over a table' };
}, { spec: { vinyl: VINYL, kind: ['set', 'set', 'front', 'bench'], w: [56, 84] } });

const stoolFam = fam('stool', 'Counter stool', 'Furniture', ['furniture', 'seat', 'sit', 'chrome', 'stool'], ({ add, q, data }) => {
  data.main = q.vinyl;
  data.accent = 'chrome';
  const h = q.h;
  if (q.base === 'flare') {
    hard(add, [[-7, 0], [-1.6, -6], [-1.6, -h + 4], [1.6, -h + 4], [1.6, -6], [7, 0]], { name: 'Flared foot', ramp: 'accent', ...MAT.chrome });
  }
  const { side, top } = stool(add, 0, h, { seat: 'main', metal: 'accent', r: q.r });
  box(add, -3.4, -h + 2.6, 3.4, -h + 5.2, { name: 'Collar', ramp: 'accent', ...MAT.chrome, rad: 1 });
  hard(add, rect(-q.r, -h + 1.6, q.r, -h + 3.6), { name: 'Cushion underside', ramp: 'main', tone: 2.2, flat: true, shade: 0, outline: false, alpha: 0.5, clip: side.id });
  shine(add, [[-q.r * 0.6, -h - 2.4], [q.r * 0.1, -h - 2.9]], { w: 0.9, alpha: 0.6, clip: top.id });
  line(add, [[-q.r * 0.55, -h * 0.4], [-1.6, -h * 0.55]], { name: 'Ring strut', ramp: 'accent', tone: 1.2, w: 0.9 });
  line(add, [[q.r * 0.55, -h * 0.4], [1.6, -h * 0.55]], { name: 'Ring strut', ramp: 'accent', tone: 1.4, w: 0.9 });
  return {};
}, { spec: { vinyl: VINYL, h: [24, 32], r: [7.5, 10], base: ['disc', 'flare'] } });

const counter = fam('counter', 'Diner counter', 'Furniture', ['furniture', 'counter', 'shop', 'chrome'], ({ r, add, q, data }) => {
  data.main = q.front;
  data.accent = 'enamel';
  const W = q.w / 2;
  box(add, -W + 2, -6, W - 2, 0, { name: 'Kick plate', ramp: 'checker', tone: 1.4, rad: 1, shade: 0.5, rim: 0.3 });
  const panel = box(add, -W, -33, W, -5, { name: 'Counter front', ramp: q.style === 'quilt' ? 'chrome' : 'main', ...(q.style === 'quilt' ? { ...MAT.chrome, texture: 'weave', tone: 0.9 } : MAT.paint), rad: 1.2 });
  if (q.style === 'ribs') {
    const n = Math.max(6, Math.round((2 * W) / 7));
    for (let i = 0; i < n; i++) {
      const x0 = -W + ((2 * W) * i) / n + 0.6;
      box(add, x0, -32, x0 + (2 * W) / n - 1.2, -6, { name: 'Rib', ramp: 'main', tone: i % 2 ? 1.15 : 0.8, rad: 2.6, shade: 0.5, rim: 0.4, gloss: 0.3, clip: panel.id });
    }
  } else if (q.style === 'quilt') {
    hard(add, rect(-W - 1, -22, W + 1, -16), { name: 'Colour band', ramp: 'main', tone: 0.9, shade: 0.4, rim: 0.3, gloss: 0.3, clip: panel.id });
  } else {
    const n = Math.max(2, Math.round((2 * W) / 30));
    for (let i = 0; i < n; i++) {
      const x0 = -W + 4 + ((2 * W - 8) * i) / n;
      box(add, x0, -29, x0 + (2 * W - 8) / n - 3, -9, { name: 'Panel', ramp: 'main', tone: 1.1, rad: 2, shade: 0.4, rim: 0.3, edge: 0.4 });
    }
  }
  box(add, -W - 0.5, -35.5, W + 0.5, -32, { name: 'Chrome band', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(add, -W - 3, -39, W + 3, -35, { name: 'Counter top', ramp: 'accent', ...MAT.enamel, rad: 1.6, texture: 'speckle', seed: 5 });
  line(add, [[-W - 2, -38.4], [W + 2, -38.4]], { name: 'Top edge light', color: '#fffaf6', w: 0.8, alpha: 0.8 });
  // things along its top
  const things = [napkins, sugar, sauces, cakeDome, register];
  const n = q.w > 76 ? 3 : 2;
  const picked = [];
  while (picked.length < n) {
    const f = r.pick(things);
    if (!picked.includes(f)) picked.push(f);
  }
  picked.sort((a, b) => (a === register ? -1 : b === register ? 1 : 0));
  picked.forEach((f, i) => f(add, -W + ((2 * W) * (i + 0.5)) / n + r.range(-3, 3), -39));
  return {};
}, { spec: { front: ['cherry', 'mint', 'checker', 'neon'], style: ['ribs', 'quilt', 'panels'], w: [64, 96] } });

const jukebox = fam('jukebox', 'Jukebox', 'Machine', ['machine', 'music', 'retro', 'glow'], ({ add, q, night, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  const on = night;
  const tubes = [NEONS[q.tubeA], NEONS[q.tubeB]];
  box(add, -17, -6, 17, 0, { name: 'Plinth', ramp: 'accent', ...MAT.chrome, rad: 1.5 });
  const body = hard(add, archTop(-16.5, -60, 16.5, -5, 16.5, 8), { name: 'Cabinet', ramp: 'main', ...(q.body === 'patty' ? MAT.wood : MAT.vinyl), tone: 1.1 });
  // the bubble tubes round the arch: a soft glow under, the tube over
  const outer = arc(0, -43.5, 13.6, 13.6, 180, 360, 14);
  const ends = (pts) => [[pts[0][0], -10], ...pts, [pts[pts.length - 1][0], -10]];
  line(add, ends(outer), { name: 'Tube glow', color: tubes[0], w: on ? 6 : 4, alpha: on ? 0.5 : 0.25, blur: on ? 1.6 : 0.6 });
  line(add, ends(outer), { name: 'Bubble tube', color: on ? mixHex(tubes[0], '#ffffff', 0.5) : mixHex(tubes[0], '#ffffff', 0.25), w: 2.6 });
  const inner = arc(0, -43.5, 10.2, 10.2, 180, 360, 12);
  line(add, ends(inner), { name: 'Tube glow', color: tubes[1], w: on ? 5 : 3.4, alpha: on ? 0.5 : 0.25, blur: on ? 1.4 : 0.6 });
  line(add, ends(inner), { name: 'Inner tube', color: on ? mixHex(tubes[1], '#ffffff', 0.5) : mixHex(tubes[1], '#ffffff', 0.25), w: 2 });
  // the window on the records
  const win = hard(add, archTop(-8, -52, 8, -36, 8, 6), { name: 'Record window', ramp: on ? 'butter' : 'chrome', tone: on ? 0.2 : 0.5, shade: 0.4, rim: 0.3, gloss: 0.5 });
  oval(add, -1, -40.5, 6.4, 2.2, { name: 'Record', ramp: 'checker', tone: 2.2, shade: 0.4, rim: 0.4, gloss: 0.4, clip: win.id });
  oval(add, -1, -40.7, 2, 0.8, { name: 'Record label', ramp: 'cherry', tone: 0.8, shade: 0.2, rim: 0, outline: false, clip: win.id });
  line(add, [[5.5, -49], [4.5, -43], [1.5, -41]], { name: 'Tone arm', ramp: 'chrome', tone: 1, w: 0.9, clip: win.id });
  // the title cards, the buttons, the grille
  box(add, -9, -34, 9, -27.5, { name: 'Title panel', ramp: 'accent', ...MAT.chrome, rad: 1 });
  for (let i = 0; i < 4; i++) box(add, -8 + i * 4.1, -33, -4.8 + i * 4.1, -28.6, { name: 'Title card', ramp: 'enamel', tone: on ? 0.05 : 0.3, rad: 0.4, shade: 0.2, rim: 0 });
  box(add, -9, -26.5, 9, -23.5, { name: 'Buttons', ramp: q.tubeA === 'mint' ? 'mint' : 'cherry', tone: 0.8, rad: 1.4, shade: 0.4, rim: 0.4, gloss: 0.5 });
  const grille = box(add, -11.5, -21, 11.5, -8, { name: 'Grille', ramp: 'accent', ...MAT.chrome, rad: 2.5 });
  for (let i = 0; i < 4; i++) line(add, [[-10.5, -18.5 + i * 3], [10.5, -18.5 + i * 3]], { name: 'Grille slat', ramp: 'chrome', tone: 2.4, w: 1, clip: grille.id });
  hard(add, starPts(0, -14.5, 3.6, 0.45, 5), { name: 'Star badge', ramp: 'butter', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.6 });
  shine(add, [[-13, -50], [-14.5, -30], [-14, -12]], { w: 1.2, alpha: 0.35, clip: body.id });
  return { glow: on ? [{ x: 0, y: -40, r: 64, c: tubes[0], k: 0.4, flicker: 0.1 }, { x: 0, y: -18, r: 36, c: tubes[1], k: 0.25 }] : [], moves: on ? { kind: 'glow', period: 2.2, amount: 0.3 } : undefined };
}, { spec: { body: ['cherry', 'patty', 'mint', 'neon'], tubeA: ['butter', 'neon', 'cherry'], tubeB: ['mint', 'sky', 'neon'] }, night: true });

// A soda-fountain glass of shake standing at (x, y): cream on top, a cherry, a straw.
function shakeAt(add, x, y, flavour, r, o = {}) {
  const h = o.h ?? 26;
  const rt = o.rt ?? 7;
  const L = [[x - rt, y - h], [x - rt * 0.95, y - h * 0.78], [x - rt * 0.7, y - h * 0.45], [x - rt * 0.36, y - h * 0.26], [x - rt * 0.22, y - h * 0.2], [x - rt * 0.22, y - h * 0.08], [x - rt * 0.74, y - h * 0.03], [x - rt * 0.76, y]];
  const pts = [...L, ...L.slice().reverse().map(([px, py]) => [2 * x - px, py])];
  const glass = shape(add, pts, { name: 'Soda glass', ramp: 'chrome', ...MAT.glass, alpha: 0.5, sharp: [0, 7, 8, 15] });
  shape(add, pts.map(([px, py]) => [x + (px - x) * 0.86, py]), { name: 'Shake', ramp: flavour, tone: 0.75, shade: 0.55, rim: 0.2, gloss: 0.2, clip: glass.id, outline: false, sharp: [0, 7, 8, 15] });
  hard(add, rect(x - rt, y - h * 0.19, x + rt, y + 1), { name: 'Stem glass', ramp: 'chrome', tone: 0.3, flat: true, shade: 0, outline: false, alpha: 0.9, clip: glass.id });
  shine(add, [[x - rt * 0.62, y - h * 0.88], [x - rt * 0.5, y - h * 0.5], [x - rt * 0.26, y - h * 0.3]], { w: 1.1, alpha: 0.75, clip: glass.id });
  oval(add, x, y - h, rt, 1.4, { name: 'Glass rim', ramp: 'chrome', tone: 0.2, shade: 0.2, rim: 0.4, gloss: 0.6, alpha: 0.8 });
  const st = r.pick([['cherry', 'enamel'], ['mint', 'enamel'], ['neon', 'enamel']]);
  straw(add, x + 2, y - h - 2, 12, 4.5, st[1], { stripe: st[0], r: 1, bend: 1.6 });
  swirl(add, x, y - h + 0.5, rt * 2.1, rt * 1.35, 'enamel', { tiers: 3 });
  if (o.sprinkles !== false && r() < 0.5) {
    for (let i = 0; i < 4; i++) {
      const a = r.range(-150, -30) * DEG;
      const px = x + Math.cos(a) * rt * 0.55;
      const py = y - h - rt * 0.5 + Math.sin(a) * rt * 0.35;
      line(add, [[px - 0.8, py], [px + 0.8, py - 0.5]], { name: 'Sprinkle', color: ['#ff8ab8', '#8ae8ff', '#ffe27a', '#a8f08a'][i], w: 1.1 });
    }
  }
  cherry(add, x - 0.5, y - h - rt * 1.32, 2.2);
  return glass;
}
const shake = fam('milkshake', 'Milkshake', 'Food', ['food', 'drink', 'sweet', 'shake', 'glass'], ({ r, add, q }) => {
  softShadow(add, 0, 0, 7, 1.4);
  if (q.tin) {
    // the frosty mixing tin beside it, with what's left
    softShadow(add, 11, 0, 4.5, 1.2);
    const t = hard(add, vessel(11, -18, 0, 4.4, 3.6, { round: 1.2 }), { name: 'Mixing tin', ramp: 'chrome', ...MAT.chrome, tone: 0.5 });
    for (let i = 0; i < 3; i++) line(add, [[8.5 + i * 2, -15 + i * 3], [8.8 + i * 2, -12 + i * 3]], { name: 'Frost', color: '#ffffff', w: 0.9, alpha: 0.6, clip: t.id });
    oval(add, 11, -18, 4.4, 1.1, { name: 'Tin rim', ramp: q.flavour, tone: 0.7, shade: 0.2, rim: 0.3 });
  }
  shakeAt(add, 0, 0, q.flavour, r, { h: q.h, rt: q.rt });
  return { name: { rose: 'Strawberry shake', patty: 'Chocolate shake', mint: 'Mint shake', butter: 'Banana shake', enamel: 'Vanilla shake' }[q.flavour], rests: 'shelf' };
}, { spec: { flavour: ['rose', 'patty', 'mint', 'butter', 'enamel'], h: [24, 30], rt: [6.5, 8], tin: [true, false] }, rests: 'shelf' });

// A burger standing at (x, y): the buns, the patty, cheese, lettuce, tomato, a flag on a pick.
function burgerAt(add, x, y, w, r, o = {}) {
  const hw = w / 2;
  const dbl = o.double;
  hard(add, rrect(x - hw * 0.9, y - 5, x + hw * 0.9, y, 2.4), { name: 'Bottom bun', ramp: 'bun', tone: 1, shade: 0.55, rim: 0.3, gloss: 0.15 });
  let yy = y - 5;
  const patty = (py) => {
    shape(add, lumpPts(r, x, py - 2.4, hw * 0.98, 2.8, 0.1, 14), { name: 'Patty', ramp: 'patty', tone: 1.7, shade: 0.6, rim: 0.3, gloss: 0.2, cast: 0.3 });
    hard(add, [[x - hw * 0.94, py - 4.2], [x + hw * 0.94, py - 4.2], [x + hw * 0.7, py - 2.4], [x + hw * 0.55, py - 0.2], [x + hw * 0.42, py - 2.6], [x - hw * 0.3, py - 2.8], [x - hw * 0.45, py - 0.6], [x - hw * 0.6, py - 2.8]], { name: 'Cheese', ramp: 'butter', tone: 0.6, shade: 0.4, rim: 0.4, gloss: 0.45, cast: 0.3 });
    return py - 4.4;
  };
  yy = patty(yy);
  if (dbl) yy = patty(yy + 0.6);
  const top = wavy(x - hw * 1.04, x + hw * 1.04, yy - 1.4, 0.9, 5, 20);
  hard(add, [...top, [x + hw * 0.9, yy + 0.6], [x - hw * 0.9, yy + 0.6]], { name: 'Lettuce', ramp: 'leaf', tone: 0.8, shade: 0.45, rim: 0.4, gloss: 0.3, cast: 0.3 });
  hard(add, rrect(x - hw * 0.86, yy - 3.6, x + hw * 0.86, yy - 1, 1.2), { name: 'Tomato', ramp: 'coral', tone: 1, shade: 0.5, rim: 0.4, gloss: 0.4, cast: 0.3 });
  const bun = hard(add, [...domePts(x, yy - 3, hw, hw * 0.66, 14)], { name: 'Top bun', ramp: 'bun', tone: 0.85, shade: 0.55, rim: 0.45, gloss: 0.55, cast: 0.4 });
  for (const [sx, sy, a] of [[-0.42, -0.42, -20], [0.08, -0.62, 15], [0.45, -0.34, 40]]) oval(add, x + sx * hw, yy - 3 + sy * hw * 0.66, 1.1, 0.55, { name: 'Sesame', ramp: 'enamel', tone: 0.2, shade: 0.2, rim: 0, outline: false, a, clip: bun.id });
  if (o.flag !== false) {
    line(add, [[x + 1, yy - 3 - hw * 0.5], [x + 1.6, yy - 3 - hw * 0.66 - 7]], { name: 'Pick', ramp: 'oak', tone: 0.6, w: 0.9 });
    hard(add, [[x + 1.6, yy - 3 - hw * 0.66 - 7], [x + 6.5, yy - 3 - hw * 0.66 - 5.6], [x + 1.6, yy - 3 - hw * 0.66 - 4]], { name: 'Flag', ramp: o.flagRamp ?? 'cherry', tone: 0.9, shade: 0.3, rim: 0.3 });
  }
  return bun;
}
const burger = fam('burger', 'Burger', 'Food', ['food', 'burger', 'savoury', 'plate'], ({ r, add, q }) => {
  if (q.serve === 'basket') {
    // a red basket lined with checked paper, fries behind
    const fx = [-7, -4, -1.5, 2, 5, 8];
    for (const [i, x] of fx.entries()) {
      const a = (-90 + (x * 2.2) + r.range(-6, 6)) * DEG;
      const L = r.range(10, 14);
      hard(add, tube([[x, -5], [x + Math.cos(a) * L, -5 + Math.sin(a) * L]], 1.3, 1.3), { name: 'Fry', ramp: 'bun', tone: 0.45 + (i % 2) * 0.2, shade: 0.4, rim: 0.4, gloss: 0.2 });
    }
    hard(add, [[-14, -9], [-10, -4], [-6, -9]], { name: 'Paper corner', ramp: 'enamel', tone: 0.2, shade: 0.3, rim: 0.3 });
    hard(add, [[6, -9], [10, -4], [14, -9]], { name: 'Paper corner', ramp: 'enamel', tone: 0.3, shade: 0.3, rim: 0.3 });
    const b = hard(add, vessel(0, -7, 0, 15, 12, { round: 2 }), { name: 'Basket', ramp: 'cherry', tone: 1, shade: 0.55, rim: 0.45, gloss: 0.35, texture: 'weave', seed: 2 });
    line(add, [[-14.4, -6], [14.4, -6]], { name: 'Basket rim', ramp: 'cherry', tone: 0.5, w: 1.4 });
    void b;
    burgerAt(add, -1, -5, 19, r, { double: q.double, flagRamp: q.flag });
    // a little cup of ketchup
    hard(add, vessel(11, -4.5, -0.6, 3, 2.4, { round: 0.8 }), { name: 'Dip cup', ramp: 'enamel', tone: 0.3, shade: 0.4, rim: 0.3 });
    oval(add, 11, -4.5, 3, 0.9, { name: 'Ketchup', ramp: 'cherry', tone: 1, shade: 0.3, rim: 0.2, gloss: 0.6 });
    return { name: 'Burger basket', rests: 'shelf' };
  }
  plate(add, 0, -1.6, 15, { ramp: 'enamel', band: q.flag });
  burgerAt(add, 0, -2.2, q.w, r, { double: q.double, flagRamp: q.flag });
  return { name: q.double ? 'Double burger' : 'Burger', rests: 'shelf' };
}, { spec: { serve: ['plate', 'basket'], w: [18, 22], double: [false, true], flag: ['cherry', 'mint', 'neon'] }, rests: 'shelf' });

const neonSign = fam('neon_sign', 'Neon sign', 'Sign', ['sign', 'neon', 'wall', 'glow', 'retro'], ({ r, add, q, night, data }) => {
  data.main = q.board;
  data.accent = 'chrome';
  const col = NEONS[q.neon];
  const on = night;
  let glows = [];
  const text = q.text;
  const size = text.length > 5 ? 6.6 : 8.6;
  const tw = (text.length * 0.62 + (text.length - 1) * 0.18) * size;
  if (q.shape === 'arrow') {
    const x0 = -tw / 2 - 7;
    const x1 = tw / 2 + 4;
    hard(add, [[x0, -24], [x1, -24], [x1, -29], [x1 + 13, -14], [x1, 1], [x1, -4], [x0, -4]], { name: 'Arrow board', ramp: 'main', ...MAT.paint, tone: 1.2 });
    line(add, [[x0 + 2, -22], [x1 + 0.5, -22], [x1 + 0.5, -25], [x1 + 10, -14], [x1 + 0.5, -3], [x1 + 0.5, -6], [x0 + 2, -6], [x0 + 2, -22]], { name: 'Chrome edge', ramp: 'accent', tone: 0.4, w: 1, soft: false });
    glows = neonWords(add, text, (x0 + x1) / 2, -14 - size / 2, size, col, on);
    neonLine(add, [[x1 + 2, -18], [x1 + 7, -14], [x1 + 2, -10]], col, on, { w: 1 });
  } else if (q.shape === 'oval') {
    const rx = tw / 2 + 9;
    oval(add, 0, -15, rx, 14, { name: 'Oval board', ramp: 'main', ...MAT.paint, tone: 1.2 });
    line(add, ringLine(0, -15, rx - 2.4, 11.6, 24), { name: 'Chrome ring', ramp: 'accent', tone: 0.4, w: 1.1 });
    glows = neonWords(add, text, 0, -15 - size / 2, size, col, on);
    neonLine(add, arc(0, -15, rx - 5.5, 8.6, 200, 340, 10), NEONS[q.neon2], on, { w: 0.9 });
  } else if (q.shape === 'star') {
    const x0 = -tw / 2 - 6;
    const x1 = tw / 2 + 6;
    box(add, x0, -24, x1, -4, { name: 'Sign board', ramp: 'main', ...MAT.paint, rad: 4, tone: 1.2 });
    hard(add, starPts(x1 - 1, -24, 7.5, 0.5, 5, -80), { name: 'Starburst', ramp: 'butter', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.4, cast: 0.4 });
    glows = neonWords(add, text, (x0 + x1) / 2 - 1, -14 - size / 2, size, col, on);
    neonLine(add, [[x0 + 3, -7], [x1 - 3, -7]], NEONS[q.neon2], on, { w: 0.9 });
  } else {
    // script on rails: the tubes held on two chrome bars, no board
    for (const y of [-19, -9]) box(add, -tw / 2 - 3, y - 0.9, tw / 2 + 3, y + 0.9, { name: 'Rail', ramp: 'accent', ...MAT.chrome, rad: 0.8 });
    for (const x of [-tw / 2 - 1, tw / 2 + 1]) box(add, x - 1.6, -21, x + 1.6, -7, { name: 'Bracket', ramp: 'main', tone: 1.4, rad: 1, shade: 0.4, rim: 0.3 });
    glows = neonWords(add, text, 0, -14 - size / 2, size, col, on, { w: 1.3 });
    neonLine(add, wavy(-tw / 2, tw / 2, -4, 1.2, 1.5, 14), NEONS[q.neon2], on, { w: 1 });
  }
  if (r() < 0.5 && q.shape !== 'star') hard(add, sparklePts(tw / 2 + (q.shape === 'arrow' ? 2 : 6), -27, 3.2, 0.3), { name: 'Twinkle', color: on ? '#fffbe6' : '#fff2c8', flat: true, shade: 0, outline: false, alpha: on ? 1 : 0.8 });
  return { glow: glows.length ? [...glows, { x: 0, y: -14, r: 30, c: NEONS[q.neon2], k: 0.18 }] : [], moves: { kind: 'flicker', period: 3.4, amount: on ? 0.25 : 0.1 }, rests: 'wall', layer: 'back', contact: null, name: `"${text}" sign` };
}, { spec: { text: ['EAT', 'DINER', 'OPEN', 'SHAKES', 'PIE', 'MALTS', 'BURGERS', 'COFFEE'], shape: ['arrow', 'oval', 'star', 'rails'], board: ['checker', 'cherry', 'mint'], neon: ['neon', 'mint', 'butter', 'cherry', 'sky'], neon2: ['mint', 'butter', 'neon', 'sky'] }, night: true, rests: 'wall', layer: 'back' });

const menu = fam('menu', 'Menu board', 'Sign', ['sign', 'menu', 'chalk'], ({ r, add, q, data }) => {
  data.main = 'checker';
  data.accent = 'cherry';
  if (q.kind === 'aboard') {
    // a sandwich board on the floor, the day's special in chalk
    line(add, [[-11, 0], [-8, -40]], { name: 'Back leg', ramp: 'oak', tone: 1.6, w: 2.4 });
    line(add, [[11, 0], [8, -40]], { name: 'Back leg', ramp: 'oak', tone: 1.6, w: 2.4 });
    hard(add, [[-14, 0], [-10, -42], [10, -42], [14, 0], [11, 0], [8, -38], [-8, -38], [-11, 0]], { name: 'A-frame', ramp: 'oak', ...MAT.wood, tone: 1.1 });
    const f = hard(add, [[-11, -2], [-8, -38], [8, -38], [11, -2]], { name: 'Chalkboard', ramp: 'checker', tone: 2.5, shade: 0.35, rim: 0.1 });
    line(add, [[-6, -45], [0, -48], [6, -45]], { name: 'Handle', ramp: 'oak', tone: 1.2, w: 1.6 });
    words(add, q.special, 0, -34, 4.6, { color: '#fff4e0', w: 0.85, clip: f.id });
    // a chalk picture of it, and a price
    if (q.special === 'PIE') {
      line(add, [[-5, -16], [5, -16], [0, -26], [-5, -16]], { name: 'Chalk pie', color: '#ffd8a8', w: 0.9, clip: f.id, soft: false });
      line(add, wavy(-5, 5, -17.4, 0.6, 3, 10), { name: 'Chalk crust', color: '#ffd8a8', w: 0.8, clip: f.id });
    } else {
      line(add, [[-4, -14], [-5.5, -26], [5.5, -26], [4, -14], [-4, -14]], { name: 'Chalk glass', color: '#ffc8e0', w: 0.9, clip: f.id, soft: false });
      line(add, arc(0, -26, 5.5, 3.5, 180, 360, 8), { name: 'Chalk cream', color: '#fff4e0', w: 0.9, clip: f.id });
    }
    line(add, [[-6, -8], [-1, -8]], { name: 'Chalk writing', color: '#fff4e0', w: 0.8, alpha: 0.8, clip: f.id });
    line(add, [[2, -8], [6, -8]], { name: 'Price', color: '#ffe28a', w: 1.1, clip: f.id });
    hard(add, heartPts(6, -30, 2), { name: 'Chalk heart', color: '#ff9ab8', flat: true, shade: 0, outline: false, clip: f.id });
    return { name: 'Sandwich board', hint: 'a chalk sandwich board with the special', contact: { x: 0, w: 30, a: 0.28 } };
  }
  // the letter board on the wall: a header plate, white letter strips, prices
  box(add, -24, -40, 24, 0, { name: 'Frame', ramp: 'chrome', ...MAT.chrome, rad: 2.4 });
  const f = box(add, -21.5, -32, 21.5, -2.5, { name: 'Letter board', ramp: 'checker', tone: 2.5, rad: 1, shade: 0.35, rim: 0.1 });
  box(add, -14, -44, 14, -32, { name: 'Header', ramp: 'accent', ...MAT.paint, rad: 3, tone: 0.9 });
  words(add, 'MENU', 0, -41, 6.4, { ramp: 'enamel', tone: 0.1, w: 1.1 });
  for (let i = 0; i < 6; i++) {
    const y = -28.5 + i * 4.4;
    const len = r.range(16, 26);
    line(add, [[-18.5, y], [-18.5 + len, y]], { name: 'Letter strip', color: '#f6f0f4', w: 1.2, alpha: 0.9, clip: f.id });
    line(add, [[13.5, y], [18.5, y]], { name: 'Price', color: '#ffe28a', w: 1.2, clip: f.id });
  }
  shine(add, [[-20, -8], [-17, -30]], { w: 1.4, alpha: 0.15, clip: f.id });
  return { rests: 'wall', layer: 'back', contact: null, name: 'Letter-board menu' };
}, { spec: { kind: ['wall', 'aboard'], special: ['PIE', 'SHAKES'] } });

const dinerTable = fam('table', 'Diner table', 'Furniture', ['furniture', 'table', 'sit', 'gathering', 'chrome'], ({ r, add, q, data }) => {
  data.main = q.vinyl;
  data.accent = q.top;
  if (q.chairs) {
    for (const s of [-1, 1]) {
      const x = s * 25;
      for (const lx of [x - 5, x + 5]) line(add, [[lx, 0], [lx + (lx < x ? 1 : -1), -14]], { name: 'Chair leg', ramp: 'chrome', tone: 0.8, w: 1.5 });
      box(add, x - 7.5, -18, x + 7.5, -13.5, { name: 'Chair seat', ramp: 'main', ...MAT.vinyl, rad: 2.2, tone: 0.9 });
      line(add, [[x - s * 6.5, -15], [x - s * 7.5, -38]], { name: 'Chair post', ramp: 'chrome', tone: 0.8, w: 1.5 });
      box(add, x - s * 7.5 - 3.2, -38, x - s * 7.5 + 3.2, -25, { name: 'Chair back', ramp: 'main', ...MAT.vinyl, rad: 2.6, tone: 1.05, cast: 0.3 });
    }
  }
  table(add, -15, 15, 27, { top: 'accent', legs: 'chrome' });
  const pair = r.pick([[sauces, napkins], [napkins, sugar], [sauces, sugar]]);
  pair[0](add, -7, -28);
  pair[1](add, 7, -28);
  return { name: q.chairs ? 'Table and chairs' : 'Diner table' };
}, { spec: { vinyl: VINYL, top: ['enamel', 'mint', 'cherry'], chairs: [true, true, false] } });

const pieCase = fam('pie_case', 'Pie case', 'Furniture', ['furniture', 'dessert', 'sweet', 'glass', 'glow'], ({ r, add, q, night, data }) => {
  data.main = q.body;
  data.accent = 'chrome';
  box(add, -14, -14, 14, 0, { name: 'Cabinet', ramp: 'main', ...MAT.vinyl, rad: 2 });
  box(add, -14.5, -9, 14.5, -6.5, { name: 'Chrome band', ramp: 'accent', ...MAT.chrome, rad: 0.8 });
  box(add, -13, -16, 13, -13, { name: 'Case floor', ramp: 'accent', ...MAT.chrome, rad: 1 });
  const glass = box(add, -12, -58, 12, -15.5, { name: 'Glass case', ramp: 'chrome', ...MAT.glass, alpha: night ? 0.62 : 0.42, rad: 6 });
  if (night) box(add, -11, -56, 11, -17, { name: 'Case light', color: '#fff2cc', flat: true, shade: 0, outline: false, alpha: 0.4, blur: 2, rad: 5, clip: glass.id });
  const desserts = ['pie', 'cake', 'slice'];
  for (const [i, y] of [-44, -30].entries()) {
    oval(add, 0, y, 10.5, 1.6, { name: 'Shelf', ramp: 'chrome', ...MAT.chrome, tone: 0.4 });
    const d = desserts[(i + Math.floor(r() * 3)) % 3];
    if (d === 'pie') {
      hard(add, [...domePts(0, y - 0.6, 8, 4.2, 10)], { name: 'Pie', ramp: 'bun', tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.3, texture: 'weave', seed: i + 2 });
      line(add, wavy(-8, 8, y - 0.8, 0.6, 5, 16), { name: 'Crust edge', ramp: 'bun', tone: 0.5, w: 1.4 });
      hard(add, [[-1, y - 4.2], [3.5, y - 4], [1.5, y - 1]], { name: 'Pie cut', ramp: 'cherry', tone: 1, shade: 0.3, rim: 0.2, gloss: 0.4 });
    } else if (d === 'cake') {
      const c = box(add, -7, y - 9, 7, y - 0.8, { name: 'Layer cake', ramp: 'patty', tone: 1.4, rad: 1.8, shade: 0.5, rim: 0.3 });
      hard(add, rect(-8, y - 5.4, 8, y - 4.2), { name: 'Cream layer', ramp: 'enamel', tone: 0.2, shade: 0.2, rim: 0, clip: c.id, outline: false });
      hard(add, drips(r, -7, 7, y - 8.8, 4, 3), { name: 'Icing', ramp: 'enamel', tone: 0.15, shade: 0.4, rim: 0.4, gloss: 0.4 });
      cherry(add, 0, y - 10.4, 1.5);
    } else {
      hard(add, [[-6, y - 1], [6, y - 1], [6, y - 8], [-6, y - 5]], { name: 'Cheesecake slice', ramp: 'enamel', tone: 0.5, shade: 0.5, rim: 0.4 });
      hard(add, [[-6, y - 5.2], [6, y - 8.2], [6, y - 10], [-6, y - 6.4]], { name: 'Berry topping', ramp: 'rose', tone: 1.1, shade: 0.4, rim: 0.3, gloss: 0.6 });
      hard(add, [[-6.4, y - 0.6], [6.4, y - 0.6], [6.4, y - 2.4], [-6.4, y - 2.4]], { name: 'Biscuit base', ramp: 'bun', tone: 1.2, shade: 0.4, rim: 0.2 });
    }
  }
  shine(add, [[-9, -52], [-10, -36], [-9, -20]], { w: 1.4, alpha: 0.7, clip: glass.id });
  hard(add, [...domePts(0, -57, 12.5, 5, 10)], { name: 'Top cap', ramp: 'accent', ...MAT.chrome });
  oval(add, 0, -62.5, 2, 1.8, { name: 'Top knob', ramp: 'main', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.5 });
  return { glow: night ? [{ x: 0, y: -36, r: 52, c: '#ffe2a8', k: 0.36 }] : [], moves: night ? { kind: 'glow', period: 3, amount: 0.15 } : undefined };
}, { spec: { body: ['cherry', 'mint', 'neon'] }, night: true });

// Steam over something hot: two soft rising curls (they sway: moves.parts).
function steam(add, x, y, h = 10, k = 1) {
  const ids = [];
  for (const [dx, ph] of [[-1.8, 0], [1.8, 2.2]]) {
    const pts = Array.from({ length: 7 }, (_, i) => [x + dx + Math.sin(ph + i * 1.1) * 1.6 * k, y - (h * i) / 6]);
    ids.push(add({ name: 'Steam', type: 'line', pts, color: '#ffffff', w: 1.6 * k, alpha: 0.55, taper: true, blur: 0.3 }).id);
  }
  return ids;
}
const coffee = fam('coffee', 'Coffee', 'Food', ['drink', 'coffee', 'hot', 'steam'], ({ r, add, q }) => {
  if (q.kind === 'brewer') {
    // a two-warmer coffee brewer with a carafe on top, one brewing and one ready
    box(add, -18, -4, 18, 0, { name: 'Warmer base', ramp: 'chrome', ...MAT.chrome, rad: 1.4 });
    const tower = box(add, -5, -34, 5, -4, { name: 'Brewer', ramp: 'chrome', ...MAT.chrome, rad: 1.4 });
    box(add, -19, -40, 19, -33, { name: 'Brew hood', ramp: 'chrome', ...MAT.chrome, rad: 2, tone: 0.5 });
    box(add, -16, -38.5, -6, -35, { name: 'Label', ramp: 'cherry', tone: 0.8, rad: 1, shade: 0.3, rim: 0.3 });
    oval(add, 0, -20, 2, 2, { name: 'Switch', ramp: q.light, tone: 0.6, shade: 0.3, rim: 0.3, gloss: 0.6, clip: tower.id });
    const steamIds = [];
    for (const [cx, band] of [[-11.5, 'cherry'], [11.5, q.light]]) {
      const c = hard(add, vessel(cx, -18, -4.5, 3, 4.2, { round: 2.6, belly: 2.2 }), { name: 'Carafe', ramp: 'chrome', ...MAT.glass, alpha: 0.55 });
      hard(add, rect(cx - 8, -12, cx + 8, -4), { name: 'Coffee', ramp: 'patty', tone: 2.3, shade: 0.3, rim: 0, gloss: 0.3, clip: c.id, outline: false });
      box(add, cx - 3.6, -20, cx + 3.6, -17, { name: 'Carafe band', ramp: band, tone: 1, rad: 1, shade: 0.4, rim: 0.3 });
      hard(add, tube([[cx + 3.8, -16], [cx + 8, -14], [cx + 7.5, -8], [cx + 5, -7]], 0.9), { name: 'Handle', ramp: band, tone: 1.2, shade: 0.4, rim: 0.3 });
      shine(add, [[cx - 4, -12], [cx - 3.2, -7]], { w: 0.9, clip: c.id });
      steamIds.push(...steam(add, cx, -21, 9));
    }
    return { name: 'Coffee brewer', moves: { kind: 'sway', parts: steamIds, pivot: [0, -21], period: 2.4, amount: 0.4 }, rests: 'shelf' };
  }
  // a pot and a mug on its saucer
  softShadow(add, -6, 0, 7, 1.3);
  const c = hard(add, vessel(-6, -18, 0, 3.4, 6, { round: 3, belly: 2.6 }), { name: 'Coffee pot', ramp: 'chrome', ...MAT.glass, alpha: 0.55 });
  hard(add, rect(-16, -11, 4, 0), { name: 'Coffee', ramp: 'patty', tone: 2.3, shade: 0.3, rim: 0, gloss: 0.3, clip: c.id, outline: false });
  box(add, -10, -21, -2, -17.5, { name: 'Pot band', ramp: q.light, tone: 1, rad: 1, shade: 0.4, rim: 0.3 });
  hard(add, tube([[-1.8, -16], [3, -14.5], [3, -7], [0.5, -5]], 1), { name: 'Pot handle', ramp: q.light, tone: 1.2, shade: 0.4, rim: 0.3 });
  shine(add, [[-10.5, -12], [-9.5, -5]], { w: 1, clip: c.id });
  softShadow(add, 10, 0, 7, 1.2);
  oval(add, 10, -1, 7, 1.6, { name: 'Saucer', ramp: 'enamel', tone: 0.3, shade: 0.4, rim: 0.4, gloss: 0.3 });
  const m = hard(add, vessel(10, -10, -2, 4.4, 4, { round: 1.6 }), { name: 'Mug', ramp: q.mug, tone: 0.8, shade: 0.55, rim: 0.4, gloss: 0.35 });
  hard(add, tube([[14.2, -8.5], [17, -7.5], [16.6, -4.2], [14, -3.8]], 1), { name: 'Mug handle', ramp: q.mug, tone: 1, shade: 0.4, rim: 0.3 });
  oval(add, 10, -10, 4.4, 1.1, { name: 'Coffee top', ramp: 'patty', tone: 1.8, shade: 0.2, rim: 0.2, gloss: 0.4 });
  line(add, [[7, -6.5], [13, -6.5]], { name: 'Mug stripe', ramp: 'cherry', tone: 1, w: 1.1, clip: m.id });
  const ids = steam(add, 10, -12, 10);
  return { name: 'Coffee pot and mug', moves: { kind: 'sway', parts: ids, pivot: [10, -12], period: 2.4, amount: 0.4 }, rests: 'shelf' };
}, { spec: { kind: ['brewer', 'pot'], light: ['mint', 'butter', 'cherry'], mug: ['enamel', 'mint', 'cherry'] }, rests: 'shelf' });

const carhop = fam('carhop_post', 'Carhop menu post', 'Sign', ['sign', 'outdoor', 'drive-in', 'menu', 'glow'], ({ r, add, q, night, season, data }) => {
  data.main = q.roof;
  data.accent = 'chrome';
  oval(add, 0, -1, 9, 2, { name: 'Post foot', ramp: 'stone', tone: 0.8, shade: 0.4, rim: 0.3 });
  box(add, -2, -62, 2, -1, { name: 'Post', ramp: 'accent', ...MAT.chrome, rad: 1 });
  // the speaker and its call button
  const sp = box(add, -7, -30, 7, -19, { name: 'Speaker', ramp: 'accent', ...MAT.chrome, rad: 2.5 });
  for (let i = 0; i < 3; i++) line(add, [[-5, -27.5 + i * 2.8], [5, -27.5 + i * 2.8]], { name: 'Speaker slot', ramp: 'chrome', tone: 2.5, w: 0.9, clip: sp.id });
  oval(add, 0, -16, 2.2, 2.2, { name: 'Call button', ramp: 'cherry', tone: night ? 0.3 : 0.9, shade: 0.3, rim: 0.4, gloss: 0.6 });
  // the menu: a lit panel under a little roof
  box(add, -15, -60, 15, -35, { name: 'Menu box', ramp: 'main', ...MAT.paint, rad: 2 });
  const m = box(add, -12.5, -57.5, 12.5, -37.5, { name: 'Menu face', ramp: 'enamel', tone: night ? 0 : 0.35, rad: 1, shade: 0.3, rim: 0.2 });
  if (night) box(add, -12, -57, 12, -38, { name: 'Menu light', color: '#fff6dc', flat: true, shade: 0, outline: false, alpha: 0.6, blur: 1.6, clip: m.id });
  words(add, 'ORDER', 0, -56, 3.6, { ramp: 'main', tone: 1.4, w: 0.8, clip: m.id });
  for (let i = 0; i < 3; i++) {
    line(add, [[-10, -49 + i * 3.6], [3, -49 + i * 3.6]], { name: 'Menu line', ramp: 'checker', tone: 1.6, w: 0.9, alpha: 0.8, clip: m.id });
    line(add, [[6, -49 + i * 3.6], [10, -49 + i * 3.6]], { name: 'Price', ramp: 'cherry', tone: 1, w: 1, clip: m.id });
  }
  const roof = hard(add, [[-19, -60], [-13, -68], [13, -68], [19, -60], ...scallops(-19, 19, -60, 6, 2.2).reverse()], { name: 'Little roof', ramp: 'main', ...MAT.paint, tone: 0.9, cast: 0.4 });
  hard(add, rect(-20, -66, 20, -63.5), { name: 'Roof stripe', ramp: 'enamel', tone: 0.2, shade: 0.2, rim: 0, clip: roof.id, outline: false });
  hard(add, starPts(0, -71, 4, 0.45, 5), { name: 'Roof star', ramp: 'butter', tone: 0.5, shade: 0.4, rim: 0.4, gloss: 0.5 });
  if (season === 'winter') {
    shape(add, [[-18, -60.5], [-13, -69.5], [0, -71], [13, -69.5], [18, -60.5], [12, -64], [0, -66], [-12, -64]], { name: 'Snow', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    shape(add, [[-9, -1], [-6, -3.5], [0, -4.2], [6, -3.5], [9, -1], [0, 0]], { name: 'Snow drift', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.3 });
  }
  void r;
  return { glow: night ? [{ x: 0, y: -47, r: 58, c: '#fff0c8', k: 0.42 }, { x: 0, y: -16, r: 14, c: '#ff6a78', k: 0.3 }] : [], moves: night ? { kind: 'glow', period: 3, amount: 0.12 } : undefined };
}, { spec: { roof: ['cherry', 'mint', 'neon'] }, night: true, seasons: ['winter'] });

// A round old car in profile (facing right), at x (its middle), on the ground.
function carAt(add, x, ramp, two, r, o = {}) {
  const on = o.night;
  const s = o.season ?? 'all';
  const body = shape(add, [[x - 42, -9], [x - 43, -16], [x - 41, -24], [x - 36, -21.5], [x - 25, -22.5], [x - 17, -33.5], [x - 4, -35.5], [x + 9, -34], [x + 16, -24], [x + 32, -22.5], [x + 41, -19], [x + 43, -12], [x + 41, -8], [x - 40, -7]], { name: 'Car body', ramp, ...MAT.vinyl, tone: 0.95, sharp: [2, 13] });
  hard(add, [[x - 44, -17], [x - 20, -18.5], [x + 30, -17], [x + 44, -14], [x + 44, -8], [x - 44, -8]], { name: 'Two-tone', ramp: two, tone: 0.5, shade: 0.4, rim: 0.3, gloss: 0.3, clip: body.id, outline: false });
  const win = shape(add, [[x - 18.5, -24], [x - 13, -31.5], [x - 3.5, -33], [x + 7, -32], [x + 12, -24]], { name: 'Windows', ramp: on ? 'butter' : 'sky', tone: on ? 1 : 0.9, shade: 0.45, rim: 0.3, gloss: 0.6, sharp: [0, 4] });
  line(add, [[x - 3, -33.5], [x - 2.4, -23.6]], { name: 'Door pillar', ramp: ramp, tone: 1.4, w: 2, clip: win.id });
  line(add, [[x - 40, -18], [x - 12, -19.8], [x + 22, -18.6], [x + 40, -16]], { name: 'Chrome spear', ramp: 'chrome', tone: 0.3, w: 1.1 });
  line(add, [[x - 1.5, -22], [x - 1.5, -9.5]], { name: 'Door line', ramp, tone: 2.2, w: 0.7, alpha: 0.7, clip: body.id });
  box(add, x + 2, -19, x + 5, -17.8, { name: 'Door handle', ramp: 'chrome', ...MAT.chrome, rad: 0.5 });
  for (const wx of [x - 26, x + 25]) {
    oval(add, wx, -9.2, 9.6, 8.6, { name: 'Wheel arch', ramp, tone: 2.6, shade: 0.3, rim: 0, outline: false, clip: body.id });
    oval(add, wx, -6.4, 6.6, 6.6, { name: 'Tyre', ramp: 'checker', tone: 2.4, shade: 0.4, rim: 0.2, gloss: 0.15 });
    oval(add, wx, -6.4, 4.4, 4.4, { name: 'Whitewall', ramp: 'enamel', tone: 0.2, shade: 0.3, rim: 0, outline: false });
    oval(add, wx, -6.4, 2.6, 2.6, { name: 'Hubcap', ramp: 'chrome', ...MAT.chrome, outline: false });
  }
  box(add, x + 38, -12.5, x + 45, -8.5, { name: 'Front bumper', ramp: 'chrome', ...MAT.chrome, rad: 1.8 });
  box(add, x - 46, -12.5, x - 39, -8.5, { name: 'Back bumper', ramp: 'chrome', ...MAT.chrome, rad: 1.8 });
  oval(add, x + 41.2, -18, 2.2, 2.6, { name: 'Headlight', ramp: 'butter', tone: on ? 0 : 0.4, shade: 0.3, rim: 0.4, gloss: 0.7 });
  oval(add, x - 41.6, -21, 1.6, 2.2, { name: 'Tail light', ramp: 'cherry', tone: on ? 0.2 : 0.8, shade: 0.3, rim: 0.3, gloss: 0.6 });
  shine(add, [[x - 30, -21.5], [x - 10, -22.6], [x + 20, -21.4]], { w: 1.2, alpha: 0.55, clip: body.id });
  if (on) {
    hard(add, [[x + 43, -19.5], [x + 64, -24], [x + 64, -9], [x + 43, -16.5]], { name: 'Headlight beam', color: '#fff6d0', flat: true, shade: 0, outline: false, alpha: 0.22, blur: 2 });
  }
  if (s === 'winter') {
    shape(add, [[x - 17, -33.6], [x - 4, -37.8], [x + 9, -36.2], [x + 13, -32], [x + 2, -34.6], [x - 12, -33.4]], { name: 'Snow on the roof', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
    shape(add, [[x + 16, -24.2], [x + 32, -24.6], [x + 39, -21.4], [x + 30, -22.4], [x + 18, -22.6]], { name: 'Snow on the hood', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
  } else if (s === 'autumn') {
    for (const [lx, ly, a, lr] of [[x - 8, -35.5, -20, 'coral'], [x + 3, -35, 30, 'butter'], [x + 26, -23.4, 10, 'peach']]) add({ name: 'Fallen leaf', type: 'path', pts: leafPts(lx, ly, 5, 2, a), ramp: lr, tone: 0.9, shade: 0.4, rim: 0.3 });
  }
  void r;
  return body;
}
const car = fam('car', 'Round old car', 'Vehicle', ['vehicle', 'car', 'outdoor', 'retro', 'drive-in'], ({ r, add, q, night, season, data }) => {
  data.main = q.paint;
  data.accent = q.two;
  carAt(add, 0, 'main', 'accent', r, { night, season });
  return { glow: night ? [{ x: 50, y: -16, r: 60, c: '#fff2c0', k: 0.4 }, { x: -42, y: -21, r: 20, c: '#ff6a78', k: 0.35 }] : [], moves: { kind: 'bob', period: 1.6, amount: 0.4 }, contact: { x: 0, w: 92, a: 0.34 } };
}, { spec: { paint: ['cherry', 'mint', 'butter', 'neon', 'sky'], two: ['enamel', 'enamel', 'chrome'] }, night: true, seasons: ['autumn', 'winter'] });

const pancakes = fam('pancakes', 'Pancake stack', 'Food', ['food', 'breakfast', 'sweet', 'hot', 'steam'], ({ r, add, q }) => {
  plate(add, 0, -1.6, 15, { ramp: 'enamel', band: 'mint' });
  let y = -2.4;
  for (let i = 0; i < q.n; i++) {
    const w = 11.5 - i * 0.3 + r.range(-0.5, 0.5);
    const dx = r.range(-0.8, 0.8);
    const p = box(add, dx - w, y - 3.8, dx + w, y, { name: 'Pancake', ramp: 'bun', tone: 0.95, rad: 1.8, shade: 0.5, rim: 0.35, cast: 0.3, edge: 0.3 });
    line(add, [[dx - w + 1.4, y - 2.6], [dx + w - 1.4, y - 2.6]], { name: 'Golden edge', ramp: 'bun', tone: 0.3, w: 0.8, alpha: 0.7, clip: p.id });
    y -= 3.4;
  }
  oval(add, 0, y + 0.4, 10.8, 2.4, { name: 'Pancake top', ramp: 'bun', tone: 0.5, shade: 0.3, rim: 0.3 });
  hard(add, [...wavy(-8, 8, y - 0.4, 0.5, 2, 10), [8, y + 1.8], ...drips(r, 8, -8, y + 1.8, 4, 6).slice(1, -1).map(([px, py]) => [px, py]), [-8, y + 1.8]], { name: 'Syrup', ramp: 'brass', tone: 1.6, shade: 0.4, rim: 0.3, gloss: 0.8, cast: 0.3 });
  box(add, -3.2, y - 3.4, 3.2, y + 0.2, { name: 'Butter pat', ramp: 'butter', tone: 0.15, rad: 1.2, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.4 });
  if (q.berries) for (const [bx, br] of [[-6, 1.8], [6.5, 1.6]]) {
    oval(add, bx, y - 0.6, br, br * 0.92, { name: 'Berry', ramp: 'indigo', tone: 0.8, shade: 0.5, rim: 0.3, gloss: 0.6, cast: 0.3 });
  }
  const ids = steam(add, 0, y - 4, 11);
  return { moves: { kind: 'sway', parts: ids, pivot: [0, y - 4], period: 2.6, amount: 0.35 }, rests: 'shelf' };
}, { spec: { n: [3, 5], berries: [true, false] }, rests: 'shelf' });

const planter = fam('planter', 'Planter', 'Plant', ['plant', 'outdoor', 'planter'], ({ r, add, q, season, data }) => {
  data.main = q.box;
  data.accent = 'chrome';
  const W = q.w / 2;
  for (const x of [-W + 3, W - 3]) box(add, x - 2.4, -3, x + 2.4, 0.6, { name: 'Foot', ramp: 'accent', ...MAT.chrome, rad: 1 });
  const bx = box(add, -W, -14, W, -1.5, { name: 'Planter box', ramp: 'main', ...MAT.paint, rad: 2 });
  for (const x of [-W * 0.34, W * 0.34]) line(add, [[x, -12], [x, -3.5]], { name: 'Panel seam', ramp: 'main', tone: 2.2, w: 0.8, alpha: 0.7, clip: bx.id });
  line(add, [[-W + 2, -7], [W - 2, -7]], { name: 'Stripe', ramp: 'enamel', tone: 0.3, w: 1.4, clip: bx.id });
  hard(add, rect(-W + 1, -14.5, W - 1, -12.5), { name: 'Soil', ramp: 'patty', tone: 2, shade: 0.3, rim: 0, outline: false });
  box(add, -W - 1.2, -16, W + 1.2, -12.5, { name: 'Chrome rim', ramp: 'accent', ...MAT.chrome, rad: 1.2 });
  const leafR = season === 'autumn' ? 'peach' : season === 'spring' ? 'leaf' : 'leaf';
  const nc = Math.round(W / 4);
  const circles = Array.from({ length: nc }, (_, i) => ({ x: -W + 3 + ((2 * W - 6) * i) / Math.max(1, nc - 1), y: -19 - r.range(0, 6) - Math.sin((i / Math.max(1, nc - 1)) * Math.PI) * 6, r: r.range(4.2, 5.6) }));
  shape(add, unionPts(circles.map((c) => ({ ...c, y: c.y - 2.5, r: c.r * 0.8 })), 30, -15), { name: 'Back leaves', ramp: leafR, tone: 1.8, shade: 0.4, rim: 0.2, texture: 'leaves', seed: 8 });
  const shrub = shape(add, unionPts(circles, 36, -15), { name: 'Shrub', ramp: leafR, tone: season === 'autumn' ? 1.1 : 1, shade: 0.6, rim: 0.4, texture: 'leaves', seed: 6, cast: 0.3 });
  for (const [i, c] of circles.entries()) if (i % 2 === 0) add({ name: 'Sprig', type: 'path', pts: leafPts(c.x, c.y - c.r * 0.6, c.r * 0.9, c.r * 0.34, -90 + (i - circles.length / 2) * 14), ramp: leafR, tone: 0.6, shade: 0.4, rim: 0.4, clip: shrub.id });
  if (season === 'spring' || season === 'summer') {
    const fl = season === 'spring' ? 'rose' : 'butter';
    for (let i = 0; i < 4; i++) {
      const c = circles[(i * 2 + 1) % circles.length];
      oval(add, c.x + r.range(-1, 1), c.y - c.r * 0.5, 1.8, 1.7, { name: 'Bloom', ramp: fl, tone: 0.5, shade: 0.3, rim: 0.3, gloss: 0.3 });
    }
  }
  if (season === 'winter') {
    shape(add, unionPts(circles.map((c) => ({ ...c, y: c.y - c.r * 0.45, r: c.r * 0.72 })), 30, -18), { name: 'Snow', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4, clip: shrub.id, outline: false });
    box(add, -W - 1, -18, W + 1, -15.2, { name: 'Snow on the rim', ramp: 'cream', tone: 0.05, rad: 1.4, shade: 0.3, rim: 0.4 });
  }
  return { moves: { kind: 'sway', parts: [shrub.id], pivot: [0, -15], period: 3.2, amount: 0.2 } };
}, { spec: { box: ['cherry', 'mint', 'checker'], w: [26, 40] }, seasons: ['spring', 'summer', 'autumn', 'winter'] });

const pylon = fam('pylon_sign', 'Roadside sign', 'Sign', ['sign', 'outdoor', 'neon', 'glow', 'landmark', 'retro'], ({ r, add, q, night, season, data }) => {
  data.main = q.board;
  data.accent = 'chrome';
  const on = night;
  const col = NEONS[q.neon];
  box(add, -12, -6, 12, 0, { name: 'Sign foot', ramp: 'stone', tone: 0.7, rad: 1.6, shade: 0.5, rim: 0.4 });
  for (const x of [-6, 6]) box(add, x - 2, -96, x + 2, -5, { name: 'Pole', ramp: 'accent', ...MAT.chrome, rad: 1 });
  // the big board, its words in neon
  const B = hard(add, rrect(-26, -112, 26, -84, 6), { name: 'Sign board', ramp: 'main', ...MAT.paint, tone: 1.1 });
  line(add, [...rrect(-23.5, -109.5, 23.5, -86.5, 4), [-23.5, -105.5]], { name: 'Chrome edge', ramp: 'accent', tone: 0.4, w: 1.2, soft: false });
  const glows = neonWords(add, q.text, 0, -98 - 4.6, 9.2, col, on, { w: 1.5 });
  void B;
  // the arrow pointing down to the door, bulbs along it
  const arrowLine = [[22, -82], [26, -64], [18, -48], [2, -40]];
  hard(add, tube(arrowLine, 4.6, 4.6), { name: 'Arrow', ramp: q.arrow, ...MAT.paint, tone: 0.9 });
  hard(add, [[6, -46.5], [-8, -38.5], [5, -31], [3, -38.5]], { name: 'Arrow head', ramp: q.arrow, ...MAT.paint, tone: 0.9 });
  const n = 7;
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n;
    const k = Math.min(arrowLine.length - 2, Math.floor(t * (arrowLine.length - 1)));
    const u = t * (arrowLine.length - 1) - k;
    const bx = arrowLine[k][0] + (arrowLine[k + 1][0] - arrowLine[k][0]) * u;
    const by = arrowLine[k][1] + (arrowLine[k + 1][1] - arrowLine[k][1]) * u;
    oval(add, bx, by, 1.7, 1.7, on ? { name: 'Bulb', color: '#fffbe0', flat: true, shade: 0, outline: false } : { name: 'Bulb', ramp: 'butter', tone: 0.4, shade: 0.3, rim: 0.3, gloss: 0.6, outline: false });
    if (on && i % 2 === 0) glows.push({ x: bx, y: by, r: 16, c: '#ffe6a0', k: 0.25 });
  }
  hard(add, starPts(0, -120, 8, 0.42, 8, -90), { name: 'Starburst', ramp: 'butter', tone: on ? 0.1 : 0.5, shade: 0.4, rim: 0.4, gloss: 0.5, cast: 0.3 });
  if (on) glows.push({ x: 0, y: -120, r: 30, c: '#ffe066', k: 0.3 });
  if (season === 'winter') shape(add, [[-25, -111], [-18, -115.5], [0, -116.5], [18, -115.5], [25, -111], [12, -112.6], [0, -113.2], [-12, -112.6]], { name: 'Snow', ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
  void r;
  return { glow: glows, moves: { kind: 'flicker', period: 2.8, amount: on ? 0.22 : 0.08 }, name: `"${q.text}" roadside sign` };
}, { spec: { text: ['DINER', 'EAT', 'DRIVE IN', 'OPEN'], board: ['cherry', 'mint', 'checker'], arrow: ['butter', 'mint', 'cherry'], neon: ['neon', 'butter', 'mint', 'sky'] }, night: true, seasons: ['winter'] });

export const FAMILIES = [booth, stoolFam, counter, jukebox, shake, burger, neonSign, menu, dinerTable, pieCase, coffee, carhop, car, pancakes, planter, pylon];

// ---------- backgrounds ----------
// Inside at the counter: the street through big windows, the wall with its neon and booths, the counter and its
// stools near, lamps hanging in front.
const insideBg = bgFamily(T, 'inside', 'Diner inside', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  // far: clouds and the street across the road, seen through the windows
  const cl = clouds(seed + 1, W, { n: 4, y: -10, scale: 0.8, ramp: 'enamel', under: 'chrome' });
  const out = layerBench();
  const sk = skyline(seed + 2, W, { ramp: 'chrome', tone: 1.2, h: 95, n: 8, bottom: 60 });
  out.shapes.push(...sk.shapes.map((x, i) => ({ ...x, id: `o${i + 1}`, ...(x.clip ? { clip: `o${x.clip.slice(1)}` } : {}) })));
  for (const x of spots(r, W, 3, 0.3)) roundTree(out.add, x, 8, r.range(46, 60), { ramp: 'mint', trunk: 'patty', tone: 1.1, flat: true, r });
  out.add({ name: 'Road', type: 'path', soft: false, pts: rect(0, 6, W, 60), ramp: 'chrome', tone: 1.4, flat: true, outline: false, shade: 0 });
  carAt(moved(out.add, 210, 6, 0.8, { flat: true, outline: false }), 0, 'butter', 'enamel', r);
  carAt(moved(out.add, 520, 6, 0.8, { flat: true, outline: false }, true), 0, 'neon', 'enamel', r);
  // the wall: mint stripes above, cherry wainscot, chrome frames, booths under the windows, neon on the piers
  const wall = windowWall(seed + 3, W, { ramp: 'mint', lower: 'cherry', frame: 'chrome', n: 3, bayW: 132, winTop: -236, winBot: -118, texture: 'stripes', tone: 0.55, lowerTone: 1.05, lowerTexture: 'stripes', rail: 'chrome', skirt: 'checker', cornice: 'enamel' });
  const glows = [];
  for (const [i, b] of wall.bays.entries()) {
    const cx = (b.x0 + b.x1) / 2;
    const a2 = moved(wall.add, cx, 0, 1.25);
    benchSide(a2, -40, 1, i % 2 ? 'mint' : 'cherry');
    benchSide(a2, 40, -1, i % 2 ? 'mint' : 'cherry');
    oval(a2, 0, -1.2, 7, 1.6, { name: 'Table foot', ramp: 'chrome', ...MAT.chrome });
    box(a2, -1.6, -26, 1.6, -1.2, { name: 'Table post', ramp: 'chrome', ...MAT.chrome, rad: 1 });
    box(a2, -17, -29.5, 17, -25.5, { name: 'Table top', ramp: 'enamel', ...MAT.enamel, rad: 1.4 });
    shakeAt(a2, -6, -29.5, ['rose', 'patty', 'mint'][i % 3], r, { h: 20, rt: 5.5, sprinkles: false });
    napkins(a2, 7, -29.5);
    glows.push(pendant(wall.add, cx, -420, 262, { shade: i % 2 ? 'cherry' : 'mint', kind: 'dome', size: 1.3 }));
  }
  const texts = ['EAT', 'SHAKES', 'PIE'];
  for (const [i, p] of wall.centres.entries()) {
    const cx = p.cx;
    if (p.w < 40) continue;
    const t = texts[i % texts.length];
    const a2 = moved(wall.add, cx, -150, 1);
    box(a2, -26, -30, 26, 4, { name: 'Sign board', ramp: 'checker', tone: 1.6, rad: 5, shade: 0.4, rim: 0.3 });
    glows.push(...neonWords(a2, t, 0, -13 - 5, 10, [NEONS.neon, NEONS.mint, NEONS.butter][i % 3], true, { w: 1.6 }).map((g) => ({ ...g, x: g.x + cx, y: g.y - 150, r: 40 })));
  }
  // over the windows: the menu board and a clock
  board(moved(wall.add, 0, 0, 1), 250, -330, 390, -262, { frame: 'chrome', face: 'checker', title: 'TODAY', rows: 3, r });
  clock(wall.add, 120, -300, 17, { rim: 'chrome', face: 'enamel', hands: 'checker', r });
  clock(wall.add, 520, -300, 17, { rim: 'cherry', face: 'enamel', hands: 'checker', r });
  floorShade(wall.add, W, 0, 6, 'checker');
  // near: the counter with its stools and the pie case
  const near = layerBench();
  const cx0 = 150;
  const cx1 = 470;
  box(near.add, cx0, -38, cx1, 0, { name: 'Counter front', ramp: 'cherry', ...MAT.paint, rad: 2 });
  for (let x = cx0 + 4; x < cx1 - 6; x += 8) box(near.add, x, -36, x + 6.6, -4, { name: 'Rib', ramp: 'cherry', tone: (x / 8) % 2 < 1 ? 0.8 : 1.1, rad: 2.8, shade: 0.5, rim: 0.4, gloss: 0.3 });
  box(near.add, cx0 - 1, -41, cx1 + 1, -36.5, { name: 'Chrome band', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(near.add, cx0 - 4, -46, cx1 + 4, -40.5, { name: 'Counter top', ramp: 'enamel', ...MAT.enamel, rad: 2 });
  cakeDome(near.add, cx0 + 30, -46);
  napkins(near.add, cx0 + 120, -46);
  sauces(near.add, cx0 + 132, -46);
  register(near.add, cx1 - 40, -46);
  shakeAt(near.add, cx0 + 200, -46, 'rose', r, { h: 22, rt: 6 });
  for (let x = cx0 + 24; x < cx1 - 10; x += 46) stool(moved(near.add, x, 6, 1.2), 0, 26, { seat: 'cherry', metal: 'chrome', r: 9 });
  const lamps = lampsBy('wall', glows.map((g) => ({ ...g, k: 0.5 })));
  const outLamps = lampsBy('street', sk.glows.map((g) => ({ ...g, y: g.y })));
  // in front: lamps hanging from the top, a stool edge at the bottom
  const fg = layerBench();
  for (const x of [80, 400]) pendant(fg.add, x, -10, 26, { shade: 'checker', kind: 'cone', size: 1.6 });
  const fg2 = layerBench();
  stool(moved(fg2.add, 560, 0, 2.2), 0, 26, { seat: 'checker', metal: 'checker', r: 9 });
  return bgSet({
    theme: T, id: 'inside', seed: s, name: 'Diner inside', hint: 'inside a 50s diner: booths under big windows, neon, the counter and its stools',
    tags: ['interior', 'diner', 'neon', 'counter'],
    sky: skySet('candy'),
    layers: [
      layerOf('clouds', 'Clouds', 0.04, 0.06, 120, cl, { haze: 0.1 }),
      layerOf('street', 'The street outside', 0.25, 0.22, 226, out.shapes, { haze: 0.35, main: 'chrome' }),
      layerOf('wall', 'The diner wall', 0.55, 0.5, 334, wall.shapes, { main: 'mint', accent: 'cherry', haze: 0, ink: 0.55 }),
      layerOf('counter', 'The counter', 0.85, 0.85, 356, near.shapes, { main: 'cherry', haze: 0, ink: 0.7 }),
    ],
    foreground: [
      { id: 'lamps', name: 'Hanging lamps', scroll: 1.3, y: 0, w: W, main: 'checker', shapes: fg.shapes },
      { id: 'stool', name: 'A stool up close', scroll: 1.45, y: 372, w: W, main: 'checker', shapes: fg2.shapes },
    ],
    lights: lightsOf([lamps, outLamps], { night: { tint: '#2e2a62', a: 0.24, glow: '#ffcf8a', ga: 0.05 }, dusk: { tint: '#6a4a9a', a: 0.16 } }),
  });
});

// The streamline diner on the street: a silver railcar body, its neon on the roof (the shop row's own shop).
function dinerFront(add, x0, x1, { glows, snow }) {
  const cx = (x0 + x1) / 2;
  const top = -128;
  box(add, x0 + 2, -10, x1 - 2, 40, { name: 'Diner footing', ramp: 'checker', tone: 1.2, rad: 2, shade: 0.4, rim: 0.3 });
  const body = box(add, x0 + 6, top, x1 - 6, -6, { name: 'Diner body', ramp: 'chrome', ...MAT.chrome, tone: 0.75, rad: 26, texture: 'stripes' });
  hard(add, rect(x0, -64, x1, -50), { name: 'Cherry band', ramp: 'cherry', tone: 0.9, shade: 0.4, rim: 0.3, gloss: 0.4, clip: body.id, outline: false });
  hard(add, rect(x0, top, x1, top + 16), { name: 'Roof band', ramp: 'enamel', tone: 0.4, shade: 0.3, rim: 0.3, clip: body.id, outline: false });
  const n = Math.floor((x1 - x0 - 60) / 30);
  for (let i = 0; i < n; i++) {
    const wx = x0 + 30 + ((x1 - x0 - 60) * (i + 0.5)) / n;
    if (Math.abs(wx - cx) < 22) continue;
    box(add, wx - 11, -104, wx + 11, -72, { name: 'Window', ramp: 'sky', tone: 1, rad: 5, shade: 0.45, rim: 0.3, gloss: 0.5 });
    line(add, [...rrect(wx - 11, -104, wx + 11, -72, 5), [wx - 11, -99]], { name: 'Window chrome', ramp: 'chrome', tone: 0.3, w: 1.4, soft: false });
    box(add, wx - 10, -88, wx + 10, -84, { name: 'Blind', ramp: 'enamel', tone: 0.4, rad: 1, shade: 0.3, rim: 0.2 });
    glows.push({ x: wx, y: -88, r: 22, c: '#ffd890', k: 0.45 });
  }
  // the door in the middle under a canopy, the roof sign on posts
  box(add, cx - 14, -84, cx + 14, -6, { name: 'Door frame', ramp: 'chrome', ...MAT.chrome, rad: 4 });
  box(add, cx - 11, -80, cx + 11, -6, { name: 'Door', ramp: 'cherry', tone: 1.1, rad: 3, shade: 0.5, rim: 0.4 });
  box(add, cx - 7, -74, cx + 7, -46, { name: 'Door glass', ramp: 'sky', tone: 1, rad: 3, shade: 0.4, rim: 0.3, gloss: 0.5 });
  glows.push({ x: cx, y: -60, r: 26, c: '#ffd890', k: 0.45 });
  hard(add, [[cx - 24, -94], [cx + 24, -94], [cx + 20, -84], [cx - 20, -84]], { name: 'Canopy', ramp: 'mint', tone: 0.8, shade: 0.4, rim: 0.4, gloss: 0.3 });
  for (const sx of [cx - 50, cx + 50]) box(add, sx - 2, top - 30, sx + 2, top + 4, { name: 'Sign post', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(add, cx - 70, top - 58, cx + 70, top - 26, { name: 'Roof sign', ramp: 'checker', tone: 1.4, rad: 8, shade: 0.4, rim: 0.4 });
  line(add, [...rrect(cx - 67, top - 55, cx + 67, top - 29, 6), [cx - 67, top - 49]], { name: 'Sign chrome', ramp: 'chrome', tone: 0.3, w: 1.4, soft: false });
  glows.push(...neonWords(add, 'DINER', cx, top - 42 - 8, 16, NEONS.neon, true, { w: 2.2 }).map((g) => ({ ...g, r: 70, k: 0.5 })));
  hard(add, starPts(cx + 66, top - 58, 10, 0.42, 8), { name: 'Starburst', ramp: 'butter', tone: 0.4, shade: 0.4, rim: 0.4, gloss: 0.5 });
  snow.push({ name: 'Snow', type: 'path', pts: [...arc(cx, top - 58, 70, 5, 180, 360, 12), [cx + 70, top - 57], [cx - 70, top - 57]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
  snow.push({ name: 'Snow', type: 'path', pts: [...arc(cx, top + 2, (x1 - x0) / 2 - 20, 7, 180, 360, 14), [x1 - 26, top + 6], [x0 + 26, top + 6]], ramp: 'cream', tone: 0.05, shade: 0.3, rim: 0.4 });
}
const streetBg = bgFamily(T, 'street', 'Diner on the street', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 4, y: 0, ramp: 'enamel', under: 'chrome' });
  const sk = skyline(seed + 2, W, { ramp: 'chrome', tone: 1.1, h: 140, n: 10 });
  const row = shopRow(seed + 3, W, { ramps: ['enamel', 'mint', 'bun', 'chrome'], awnings: ['cherry', 'mint', 'neon', 'butter'], signs: ['RECORDS', 'MALT SHOP', 'BOWLING', 'CINEMA', 'TOYS'], hero: { w: 270, draw: dinerFront }, frame: 'enamel', roof: 'cherry' });
  const st = street(seed + 4, W, {
    pave: 'chrome', road: 'checker', every: 3,
    items: (add, x, rr, i) => {
      if (i === 1) {
        carAt(moved(add, x, 30, 1), 0, rr.pick(['mint', 'butter', 'cherry']), 'enamel', rr);
        return [];
      }
      return lampPost(add, x, rr, i, { ramp: 'checker' });
    },
  });
  const fg = layerBench();
  for (const x of [40, 330]) {
    const circles = Array.from({ length: 5 }, (_, i) => ({ x: x + i * 14, y: -18 - Math.sin((i / 4) * Math.PI) * 10, r: 13 }));
    fg.add({ name: 'Hedge', type: 'path', pts: unionPts(circles, 32, 10), ramp: 'mint', tone: 3, shade: 0.4, rim: 0.2 });
  }
  const lamps = [lampsBy('shops', row.glows), lampsBy('city', sk.glows), lampsBy('street', st.glows)];
  void r;
  return bgSet({
    theme: T, id: 'street', seed: s, name: 'Diner on Main Street', hint: 'the silver diner among the shops, its neon on the roof, a round old car at the kerb',
    tags: ['street', 'outside', 'diner', 'neon', 'town'],
    sky: skySet('city'),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.08, 90, cl),
      layerOf('city', 'The city behind', 0.25, 0.2, 250, sk.shapes, { main: 'chrome', haze: 0.45 }),
      layerOf('shops', 'Main Street', 0.6, 0.55, 300, row.shapes, { main: 'enamel', haze: 0.05, ink: 0.6 }),
      layerOf('street', 'The kerb', 0.85, 0.85, 322, st.shapes, { main: 'chrome', haze: 0, ink: 0.65 }),
    ],
    foreground: [{ id: 'hedge', name: 'Hedges up close', scroll: 1.35, y: 370, w: W, main: 'mint', shapes: fg.shapes }],
    lights: lightsOf(lamps),
    seasons: {
      winter: { layers: { shops: { add: row.snow }, street: { add: [{ id: 'sn1', name: 'Snow', type: 'path', soft: false, pts: rect(0, -2, W, 5), ramp: 'cream', tone: 0.05, flat: true, outline: false, shade: 0 }] } } },
    },
  });
});

// The drive-in at the movies: hills far, the big screen and the snack bar, cars in rows, string lights.
const driveInBg = bgFamily(T, 'drive_in', 'Drive-in movies', (seed, s) => {
  const r = seeded(seed);
  const W = 640;
  const cl = clouds(seed + 1, W, { n: 3, y: -20, ramp: 'enamel', under: 'chrome' });
  const hl = hills(seed + 2, W, { amp: 34, ramp: 'mint', tone: 1.3, trees: 6, treeRamp: 'mint', treeH: 42 });
  const mid = layerBench();
  const glows = [];
  // the screen on its frame
  const sx = 300;
  for (const x of [sx - 120, sx - 40, sx + 40, sx + 120]) line(mid.add, [[x, 40], [x, -150]], { name: 'Screen post', ramp: 'checker', tone: 1.4, w: 4 });
  line(mid.add, [[sx - 130, -40], [sx + 130, -40]], { name: 'Brace', ramp: 'checker', tone: 1.6, w: 2.4 });
  box(mid.add, sx - 136, -196, sx + 136, -70, { name: 'Screen frame', ramp: 'checker', tone: 1.2, rad: 3, shade: 0.4, rim: 0.3 });
  const scr = box(mid.add, sx - 128, -190, sx + 128, -76, { name: 'Screen', ramp: 'enamel', tone: 0.3, rad: 2, shade: 0.3, rim: 0.2 });
  // the picture: a cute starry rocket ride (soft shapes; it glows at night)
  hard(mid.add, heartPts(sx - 50, -138, 16), { name: 'Picture heart', ramp: 'cherry', tone: 0.6, shade: 0.3, rim: 0.3, clip: scr.id, alpha: 0.8 });
  hard(mid.add, starPts(sx + 40, -140, 22, 0.48, 5), { name: 'Picture star', ramp: 'butter', tone: 0.5, shade: 0.3, rim: 0.3, clip: scr.id, alpha: 0.85 });
  for (let i = 0; i < 5; i++) hard(mid.add, sparklePts(sx - 100 + i * 50, -170 + (i % 2) * 50, 4, 0.3), { name: 'Picture sparkle', ramp: 'neon', tone: 0.4, flat: true, shade: 0, outline: false, clip: scr.id });
  glows.push({ x: sx, y: -133, r: 150, c: '#e8f0ff', k: 0.42 });
  // the snack bar
  const bx = 540;
  box(mid.add, bx - 46, -60, bx + 46, 40, { name: 'Snack bar', ramp: 'enamel', tone: 0.6, rad: 3, shade: 0.4, rim: 0.3 });
  awning(mid.add, bx - 50, bx + 50, -66, 14, 7, 'cherry', 'enamel', { scallop: 3 });
  box(mid.add, bx - 36, -44, bx + 36, -16, { name: 'Serving window', ramp: 'sky', tone: 1, rad: 3, shade: 0.4, rim: 0.3, gloss: 0.5 });
  box(mid.add, bx - 40, -16, bx + 40, -11, { name: 'Window ledge', ramp: 'chrome', ...MAT.chrome, rad: 1 });
  box(mid.add, bx - 34, -96, bx + 34, -70, { name: 'Snack sign', ramp: 'checker', tone: 1.4, rad: 6, shade: 0.4, rim: 0.3 });
  glows.push(...neonWords(mid.add, 'SNACKS', bx, -83 - 4.5, 9, NEONS.mint, true, { w: 1.6 }).map((g) => ({ ...g, r: 46 })));
  glows.push({ x: bx, y: -30, r: 40, c: '#ffd890', k: 0.45 });
  glows.push(...stringLights(mid.add, [bx - 60, -100], [sx + 136, -120], 18, 7, ['#ffe066', '#ff8ab8', '#8af0e0'], true));
  glows.push(...stringLights(mid.add, [sx - 136, -120], [40, -96], 16, 7, ['#ffe066', '#ff8ab8', '#8af0e0'], true));
  // near: cars in a row facing the screen, speaker posts between them
  const near = layerBench();
  const cols = ['cherry', 'mint', 'butter', 'neon', 'sky'];
  hard(near.add, rect(0, -2, W, 30), { name: 'Lot', ramp: 'checker', tone: 1.5, flat: true, outline: false, shade: 0 });
  for (const [i, x] of spots(r, W, 4, 0.15).entries()) {
    carAt(moved(near.add, x, 0, 1), 0, cols[(i + 1) % cols.length], 'enamel', r, { night: false });
    const px = x + 80 > W ? x - 80 : x + 80;
    box(near.add, px - 1.4, -36, px + 1.4, 0, { name: 'Speaker post', ramp: 'chrome', ...MAT.chrome, rad: 0.8 });
    box(near.add, px - 5, -42, px + 5, -33, { name: 'Speaker', ramp: 'chrome', ...MAT.chrome, rad: 2 });
  }
  const fg = layerBench();
  for (let x = 0; x < W; x += 40) line(fg.add, [[x, 20], [x + 2, -28]], { name: 'Fence post', ramp: 'patty', tone: 3, w: 4.5 });
  line(fg.add, [[0, -18], [W, -18]], { name: 'Fence rail', ramp: 'patty', tone: 3, w: 3 });
  line(fg.add, [[0, -4], [W, -4]], { name: 'Fence rail', ramp: 'patty', tone: 3, w: 3 });
  // (the drive-in by day: the screen pale; at dusk and night it lights the lot)
  return bgSet({
    theme: T, id: 'drive_in', seed: s, name: 'Drive-in movie night', hint: 'the big screen and the snack bar, round old cars in a row, string lights',
    tags: ['outside', 'drive-in', 'movies', 'night', 'cars'],
    sky: skySet('warm', { stars: 46 }),
    layers: [
      layerOf('clouds', 'Clouds', 0.05, 0.06, 100, cl),
      layerOf('hills', 'Far hills', 0.25, 0.2, 262, hl.shapes, { main: 'mint', haze: 0.45 }),
      layerOf('screen', 'The screen and the snack bar', 0.55, 0.45, 300, mid.shapes, { main: 'checker', haze: 0.06, ink: 0.55 }),
      layerOf('lot', 'The lot', 0.85, 0.8, 344, near.shapes, { main: 'checker', haze: 0, ink: 0.65 }),
    ],
    fog: [{ between: ['hills', 'screen'], colour: '#ffe8f0', alpha: 0.25 }],
    foreground: [{ id: 'fence', name: 'Fence up close', scroll: 1.35, y: 372, w: W, main: 'patty', shapes: fg.shapes }],
    lights: lightsOf([lampsBy('screen', glows)]),
    seasons: {
      spring: { swap: { mint: 'rose' } },
      autumn: { swap: { mint: 'peach' } },
      winter: { swap: { mint: 'slate' } },
    },
  });
});

export const BACKGROUNDS = [insideBg, streetBg, driveInBg];

// ---------- effects ----------
export const EFFECTS = [
  fxOf(T, 'neon_buzz', 'Neon buzz', { cat: 'ambient', element: 'light', size: 'hit', loop: true, dur: 2.4, tags: ['neon', 'sign', 'night'], layers: [
    { name: 'Neon glow', kind: 'glow', t0: 0, t1: 2.4, ease: 'linear', s0: 26, s1: 26, a0: 0.45, a1: 0.45, color: '#ff6ad0', core: '#fff0fa', add: true },
    { name: 'Flicker', kind: 'glow', t0: 1.5, t1: 1.66, ease: 'linear', s0: 32, s1: 30, a0: 0.5, a1: 0, color: '#ff8ae0', core: '#ffffff', add: true },
    { name: 'Twinkles', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, n: 3, w: 40, h: 14, s0: 2.6, s1: 1.4, rise: 6, cycles: 2, shape: 'sparkle', colors: ['#ff9ae0', '#9af0e8'], core: '#ffffff', seed: 11 },
  ] }),
  fxOf(T, 'shake_bubbles', 'Shake bubbles', { cat: 'ambient', element: 'water', size: 'tap', loop: true, dur: 2, tags: ['milkshake', 'straw', 'bubbles', 'sweet'], layers: [
    { name: 'Bubbles', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, n: 5, w: 6, h: 2, s0: 2.2, s1: 3.6, rise: 26, sway: 3, cycles: 2, fin: 0.15, fout: 0.4, shape: 'bubble', colors: ['#ffb0cc', '#ffd0e0', '#ffe8f0'], core: '#ffffff', seed: 21 },
    { name: 'Pop sparkles', kind: 'emit', t0: 0, t1: 2, ease: 'linear', a0: 1, a1: 1, y: -24, n: 2, w: 10, h: 4, s0: 2.2, s1: 1, rise: 4, cycles: 2, shape: 'sparkle', color: '#fff0f6', core: '#ffffff', seed: 5 },
  ] }),
  fxOf(T, 'griddle_sizzle', 'Griddle sizzle', { cat: 'ambient', element: 'fire', size: 'hit', loop: true, dur: 1.6, tags: ['griddle', 'cooking', 'steam', 'sizzle'], layers: [
    { name: 'Sizzle sparkles', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 1, a1: 1, n: 6, w: 40, h: 4, s0: 2.6, s1: 1, rise: 12, sway: 2, cycles: 3, fin: 0.1, fout: 0.5, shape: 'sparkle', colors: ['#fff2c0', '#ffd890'], core: '#ffffff', seed: 31 },
    { name: 'Steam puffs', kind: 'emit', t0: 0, t1: 1.6, ease: 'linear', a0: 0.8, a1: 0.8, y: -6, n: 4, w: 36, h: 4, s0: 5, s1: 13, rise: 40, drift: 6, sway: 4, cycles: 2, fin: 0.2, fout: 0.6, shape: 'mist', colors: ['#f4eef8', '#ffffff'], core: '#ffffff', seed: 9 },
  ] }),
  fxOf(T, 'coffee_steam', 'Coffee steam', { cat: 'ambient', element: 'water', size: 'tap', loop: true, dur: 3, tags: ['coffee', 'steam', 'hot', 'cosy'], layers: [
    { name: 'Steam curls', kind: 'emit', t0: 0, t1: 3, ease: 'linear', a0: 0.75, a1: 0.75, n: 4, w: 6, h: 2, s0: 3, s1: 8, rise: 30, sway: 4, swayHz: 1.4, cycles: 2, fin: 0.25, fout: 0.55, shape: 'mist', colors: ['#fbf6ff', '#ffffff'], core: '#ffffff', seed: 7 },
  ] }),
  fxOf(T, 'jukebox_notes', 'Jukebox notes', { cat: 'ambient', element: 'music', size: 'hit', loop: true, dur: 2.4, tags: ['music', 'jukebox', 'notes', 'retro'], layers: [
    { name: 'Notes', kind: 'emit', t0: 0, t1: 2.4, ease: 'linear', a0: 1, a1: 1, y: -30, n: 4, w: 24, h: 6, s0: 4.4, s1: 5.6, rise: 30, drift: 8, sway: 5, cycles: 2, fin: 0.15, fout: 0.4, shape: ['note', 'notes'], colors: ['#ff6ad0', '#6af0dc', '#ffe066'], core: '#ffffff', seed: 13 },
    { name: 'Glow', kind: 'glow', t0: 0, t1: 2.4, ease: 'linear', y: -30, s0: 24, s1: 24, a0: 0.25, a1: 0.25, color: '#ff8ad8', core: '#fff0fa', add: true },
  ] }),
  fxOf(T, 'order_up', 'Order up!', { cat: 'feedback', element: 'light', size: 'hit', dur: 1.1, tags: ['bell', 'order', 'ding', 'service'], layers: [
    { name: 'Ding ring', kind: 'ring', t0: 0, t1: 0.6, ease: 'out', y: -8, s0: 4, s1: 26, a0: 0.9, a1: 0, thick: 4, color: '#ffe066', core: '#ffffff' },
    { name: 'Bell', kind: 'glyph', t0: 0, t1: 1.1, ease: 'pop', y: -10, s0: 7, s1: 8, a0: 1, a1: 0, fadeOut: 0.3, shape: 'star', wobble: 12, wobK: 2, color: '#ffd860', core: '#fff8d8' },
    { name: 'Words', kind: 'text', t0: 0.1, t1: 1.1, ease: 'out', y: -30, s0: 8, s1: 9, a0: 1, a1: 0, fadeOut: 0.3, text: 'ORDER UP!', wave: 2, color: '#ff6a78', core: '#ffe8ec' },
    { name: 'Sparkles', kind: 'icons', t0: 0, t1: 0.8, ease: 'out', y: -10, n: 6, s0: 3, s1: 1.4, a0: 1, a1: 0, spread0: 4, spread1: 22, shape: 'sparkle', colors: ['#ffe066', '#ff9ae0', '#8af0e0'], core: '#ffffff', seed: 3 },
  ] }),
  fxOf(T, 'cherry_pop', 'Cherry pop', { cat: 'pickup', element: 'candy', size: 'tap', dur: 0.9, tags: ['cherry', 'sweet', 'pickup', 'pop'], layers: [
    { name: 'Pop', kind: 'glow', t0: 0, t1: 0.35, ease: 'out', s0: 6, s1: 16, a0: 0.8, a1: 0, color: '#ff8a9a', core: '#ffffff', add: true },
    { name: 'Hearts', kind: 'icons', t0: 0, t1: 0.9, ease: 'out', n: 5, s0: 3.6, s1: 2.4, a0: 1, a1: 0, spread0: 3, spread1: 20, rise: 8, shape: 'heart', colors: ['#ff6a78', '#ff9ab8'], core: '#ffe8ee', seed: 8 },
    { name: 'Sprinkles', kind: 'icons', t0: 0.05, t1: 0.9, ease: 'out', n: 6, s0: 2.6, s1: 2, a0: 1, a1: 0, spread0: 4, spread1: 24, fall: 8, spin: 1, shape: 'confetti', colors: ['#ffe066', '#8af0e0', '#ff9ae0'], core: '#ffffff', seed: 19 },
  ] }),
];

// ---------- the picked drafts (saved into props/, backgrounds/, fx/ by the pack's save script) ----------
export const PICKS = {
  props: [
    ['booth', 1], ['booth', 2], ['booth', 4], ['booth', 7],
    ['stool', 1], ['stool', 2], ['stool', 3],
    ['counter', 1], ['counter', 2], ['counter', 3],
    ['jukebox', 1, ['night']], ['jukebox', 2, ['night']],
    ['milkshake', 1], ['milkshake', 2], ['milkshake', 3],
    ['burger', 1], ['burger', 2],
    ['neon_sign', 1, ['night']], ['neon_sign', 2, ['night']], ['neon_sign', 3, ['night']], ['neon_sign', 4, ['night']],
    ['menu', 1], ['menu', 2],
    ['table', 1], ['table', 2],
    ['pie_case', 1, ['night']],
    ['coffee', 1], ['coffee', 2],
    ['carhop_post', 1, ['night', 'winter']],
    ['car', 1, ['night', 'autumn', 'winter']], ['car', 2, ['night']],
    ['pancakes', 1],
    ['planter', 1, ['spring', 'summer', 'autumn', 'winter']],
    ['pylon_sign', 1, ['night', 'winter']],
  ],
  backgrounds: [['inside', 1], ['street', 1], ['drive_in', 1]],
};
