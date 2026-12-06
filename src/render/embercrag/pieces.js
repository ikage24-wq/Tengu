// Ember Crag's pieces (index.js places them where layout.js says), every one drawn new for the crag (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the street and the plateau's
// terrace, the ramps' steps, the training dummies and the weapon rack, the Warrior Hall, Rowan's house, the sparring
// arena, the sword in its rock (a display: the player, 2026-12-06, "leave the sword as a display, looks nice"), the
// emberhearth, Posy's board, the adobe homes, Tora's Forge, the Great Forge with its chimney, terrace and slack
// bellows, the stove (a beehive oven), the craft bench, the capsule machine's body, the ladders, the lights, the two
// road signs. Each is painted once (bossart/kit.js pieces), at the softer standard: thin soft outlines in each thing's
// own warm tone (never near-black), no blob rows, small detail without outlines. Local y 0 is the floor line; whatever
// stands on a floor runs on below it so the painter can plant it (cut at the floor, no bottom outline).
import { TAU, lerp, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';
import { soft } from '../glade/pieces.js';
import { curve } from '../windycanyon/pieces.js';

// the crag's own colours, light to deep
export const ADOBE = ['#fff3e4', '#ffdcbc', '#f4be98', '#d89670', '#a86a50'];
export const ROSE = ['#fff0ea', '#ffd2c4', '#f2ae9c', '#d48474', '#a45e56'];
export const SANDA = ['#fff8ea', '#fbe6c4', '#eccb9c', '#cfa676', '#a07a56'];
export const LILAC = ['#f8f2ff', '#e2d8f6', '#c4b6e6', '#9a8cc4', '#6e6296'];
export const STONE = ['#fff2e6', '#eed6c4', '#d6b49e', '#b48e7c', '#86665c'];
export const RED = ['#ffe2d2', '#f8b294', '#e48c6e', '#c26a54', '#8c4a3e'];
export const EARTH = ['#fbe2c8', '#f0c6a0', '#dca27c', '#bc7e60', '#8e5a46'];
export const IRON = ['#f0f0f8', '#cac8dc', '#9c98b4', '#706a8a', '#4c4662'];
export const STEEL = ['#ffffff', '#f0f6ff', '#d2dcf0', '#a2aecc', '#6e7a9c'];
export const BRASS = ['#fff6cc', '#ffdc84', '#eab44c', '#bc843a', '#7e5628'];
export const WOOD = ['#fff0dc', '#eac69c', '#c8986a', '#9c6c4c', '#72503c'];
export const CLOTH = ['#ffe4dc', '#ff9e8a', '#e2654e', '#aa4238'];
export const LEATHER = ['#f8d4b4', '#d89a6e', '#b4704c', '#86503a', '#5e3a2e'];
// (the crag's ink: a soft warm brown, never near-black)
export const INK = '#9a5a46';
const F = () => (lettersReady() ? 'f' : 'n');
const box = (x, y, w, h, r = 6) => soft([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
const rectP = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const vgrad = (y0, y1, c) => lin(0, y0, 0, y1, [[0, c[1]], [0.55, c[2]], [1, c[3]]]);
const sideLit = (x0, x1, c) => lin(x0, 0, x1, 0, [[0, c[1]], [0.5, c[2]], [1, c[3]]]);

// ---------- the ground ----------
// The ground under the whole town, its top following the terrain (`top(x)`), painted by district: the Training Yard's
// raked sand with its chalk sparring ring, the plateau's terracotta flagstones over a dressed-stone terrace face (it
// reads as a raised plaza), Forge Row's soot-warm cobbles. No outline of its own: the strips meet seamlessly.
export function groundPiece(x0, x1, bottom, top, plateau, gy) {
  return piece(`ec:ground:${x0}:${x1}:${bottom}`, [x0 - 8, gy - 70, x1 + 8, bottom + 2], (P) => {
    const r = rng(x0 + 13);
    const pts = [];
    for (let x = x0 - 6; x <= x1 + 6; x += 6) pts.push([x, top(x)]);
    const land = poly([...pts, [x1 + 6, bottom], [x0 - 6, bottom]]);
    P.add(land, lin(0, gy - 50, 0, bottom, [[0, EARTH[1]], [0.25, EARTH[2]], [1, EARTH[3]]]), false);
    // the soft strata under the street
    for (let y = gy + 30; y < bottom; y += 26 + r() * 10) P.band(land, [[x0 - 6, y], [lerp(x0, x1, 0.5), y + 3], [x1 + 6, y - 1]], 5, rgba(EARTH[0], 0.18));
    // the plateau's terrace face: dressed stone blocks from its top down past the street line
    if (plateau && x1 > plateau.x0 && x0 < plateau.x1) {
      const a = Math.max(x0 - 6, plateau.x0);
      const b = Math.min(x1 + 6, plateau.x1);
      const face = rectP(a, plateau.y + 10, b - a, gy - plateau.y + 30);
      P.detail(face, lin(0, plateau.y, 0, gy + 40, [[0, STONE[2]], [1, mixHex(STONE[3], EARTH[3], 0.4)]]), { clip: land });
      for (let row = 0, y = plateau.y + 10; y < gy + 40; y += 19, row++) {
        P.stroke([[a, y], [b, y]], rgba(STONE[4], 0.32), 1, { clip: land });
        for (let x = Math.floor(a / 64) * 64 + (row % 2) * 32; x < b; x += 64) if (x > a) P.stroke([[x, y], [x, y + 19]], rgba(STONE[4], 0.26), 1, { clip: land });
        P.band(land, [[a, y + 2], [b, y + 2]], 2, rgba(STONE[0], 0.35));
      }
    }
    // the top surface, by district
    const band = poly([...pts, ...pts.slice().reverse().map(([x, y]) => [x, y + 14])]);
    for (const [kx0, kx1, kind] of districts(plateau)) {
      const a = Math.max(x0 - 6, kx0);
      const b = Math.min(x1 + 6, kx1);
      if (b <= a) continue;
      const strip = { clip: rectP(a, gy - 80, b - a, 120) };
      if (kind === 'yard') {
        P.detail(band, lin(0, gy - 2, 0, gy + 14, [[0, SANDA[1]], [1, SANDA[2]]]), strip);
        // raked sand: long soft rake lines, a scuffed patch where they train
        for (let k = 0; k < 3; k++) P.stroke([[a, gy + 4 + k * 3], [b, gy + 4 + k * 3]], rgba(SANDA[3], 0.18), 0.8, strip);
      } else if (kind === 'plaza') {
        P.detail(band, lin(0, plateau.y - 2, 0, plateau.y + 14, [[0, ROSE[1]], [1, ROSE[2]]]), strip);
        // big soft terracotta slabs: their joints as soft strokes, a lit edge on each
        for (let x = Math.floor(a / 58) * 58; x < b; x += 58) if (x > a) {
          P.stroke([[x, plateau.y + 1], [x - 2, plateau.y + 13]], rgba(ROSE[4], 0.3), 1, strip);
          P.stroke([[x + 2, plateau.y + 2], [x + 18, plateau.y + 2]], rgba(ROSE[0], 0.6), 1, strip);
        }
      } else {
        P.detail(band, lin(0, gy - 2, 0, gy + 14, [[0, STONE[2]], [1, STONE[3]]]), strip);
        // cobbles laid in rows: soft stroke joints, a little soot toward the forge
        for (let row = 0; row < 2; row++) for (let x = Math.floor(a / 22) * 22 + row * 11; x < b; x += 22) if (x > a) P.stroke([[x, gy + 2 + row * 6], [x, gy + 7 + row * 6]], rgba(STONE[4], 0.32), 0.9, strip);
        P.stroke([[a, gy + 7], [b, gy + 7]], rgba(STONE[4], 0.2), 0.8, strip);
      }
    }
    // the lit lip along the whole top
    P.band(land, pts.map(([x, y]) => [x, y + 1.5]), 3, rgba('#ffffff', 0.5));
    P.stroke(pts.map(([x, y]) => [x, y + 0.5]), rgba(EARTH[4], 0.45), 1.1);
  }, { out: EARTH[4], lw: 1 });
}
function districts(plateau) {
  if (!plateau) return [[-1e5, 1e5, 'yard']];
  return [[-1e5, plateau.x0 - 60, 'yard'], [plateau.x0 - 60, plateau.x1 + 60, 'plaza'], [plateau.x1 + 60, 1e5, 'row']];
}
// The steps up a ramp (its foot at x0,y0 to its head at x1,y1, in world units): broad stone steps laid over the slope,
// each lit along its nose, a cheek stone at each end so the two floors meet in a joint, never a cut.
export function stepsPiece(x0, x1, y0, y1) {
  return piece(`ec:steps:${x0}:${x1}:${y0}:${y1}`, [Math.min(x0, x1) - 30, Math.min(y0, y1) - 20, Math.max(x0, x1) + 30, Math.max(y0, y1) + 30], (P) => {
    const n = 4;
    const lo = y0 > y1 ? x0 : x1;
    const hi = y0 > y1 ? x1 : x0;
    const yl = Math.max(y0, y1);
    const yh = Math.min(y0, y1);
    for (let i = 0; i < n; i++) {
      const u0 = i / n;
      const u1 = (i + 1) / n;
      const xa = lerp(lo, hi, u0);
      const xb = lerp(lo, hi, u1);
      const y = lerp(yl, yh, u1);
      const s = box(Math.min(xa, xb) - 4, y, Math.abs(xb - xa) + 8, yl - y + 3, 3);
      P.add(s, vgrad(y, yl + 3, STONE), true, { lw: 1, lc: STONE[4] });
      P.stroke([[Math.min(xa, xb), y + 1.5], [Math.max(xa, xb) + 6, y + 1.5]], rgba(STONE[0], 0.85), 1.6);
    }
    // the cheek stones: a rounded block at the step's top end, half sunk in the plaza
    const cx = hi + Math.sign(hi - lo) * 8;
    P.add(soft([[cx - 14, yh + 16], [cx - 12, yh - 6], [cx + 12, yh - 8], [cx + 14, yh + 16]], 6), vgrad(yh - 8, yh + 16, STONE), true, { lw: 1, lc: STONE[4] });
  }, { out: STONE[4], lw: 1 });
}

// ---------- the Training Yard ----------
// A straw training dummy on its post (its foot at 0,0; it wobbles about the foot): a stitched sack head with a cheeky
// painted grin, straw bound in rope, a crossbar for arms, a dented pot for a helmet.
export function dummyPiece(seed) {
  return piece(`ec:dummy:${seed}`, [-36, -128, 36, 10], (P) => {
    const r = rng(seed);
    P.add(box(-4, -80, 8, 90, 3), sideLit(-4, 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    // the crossbar arms, straw tufts poking from the ends
    P.add(box(-30, -66, 60, 8, 4), vgrad(-66, -58, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) P.stroke([[s * 30, -62], [s * (36 + k), -66 + k * 4]], '#e8c87a', 1.4);
    // the straw body, bound
    const body = curve([[-15, -30], [-17, -52], [-13, -72], [0, -76], [13, -72], [17, -52], [15, -30], [0, -24]]);
    P.add(body, lin(-15, -70, 15, -28, [[0, '#fff0b0'], [0.5, '#f0d07a'], [1, '#cfa656']]), true, { lw: 1.1, lc: '#a8803e' });
    for (let k = 0; k < 7; k++) {
      const x = -12 + k * 4;
      P.stroke([[x, -70 + Math.abs(x) * 0.2], [x + (r() - 0.5) * 3, -30]], rgba('#a8803e', 0.3), 0.9, { clip: body });
    }
    for (const y of [-62, -40]) P.band(body, [[-18, y], [18, y + 1]], 3.2, rgba('#b87a4a', 0.7));
    // the sack head, stitched, with its grin
    const head = curve([[-12, -78], [-13, -94], [-6, -104], [6, -104], [13, -94], [12, -78]]);
    P.add(head, lin(-12, -104, 12, -78, [[0, '#fff6e4'], [1, '#e2c8a4']]), true, { lw: 1.1, lc: '#a8885e' });
    P.stroke([[-6, -93], [-3, -90], [0, -93]], '#9a6a4a', 1.4);
    P.stroke([[3, -93], [6, -90], [9, -93]], '#9a6a4a', 1.4);
    P.stroke([[-5, -85], [1, -82], [7, -85]], '#c25a4a', 1.4);
    P.stroke([[0, -104], [0, -78]], rgba('#a8885e', 0.5), 0.8, { clip: head });
    // the pot helmet, dented, tilted
    const pot = soft([[-14, -100], [-12, -112], [-2, -116], [12, -112], [15, -102]], 5);
    P.add(pot, lin(-14, -116, 15, -100, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1, lc: IRON[4] });
    P.stroke([[-5, -112], [-2, -108], [2, -111]], rgba(IRON[4], 0.6), 1);
    P.add(box(-2, -122, 4, 7, 2), IRON[2], true, { lw: 0.8, lc: IRON[4] });
  }, { out: '#a8803e', lw: 1.1 });
}
// The weapon rack (its feet at 0,0): a heavy frame, practice swords and a spear standing in it, a round shield leaning.
// The rack's blades ([x, length, steel?]; index.js runs sun glints up the steel ones) and its spear's tip.
export const RACK = { blades: [[-24, 112, true], [-8, 100, false], [8, 118, true]], spear: [24, -150] };
export function rackPiece() {
  return piece('ec:rack', [-56, -164, 48, 10], (P) => {
    for (const x of [-36, 36]) P.add(box(x - 4, -96, 8, 106, 3), sideLit(x - 4, x + 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (const y of [-90, -40]) P.add(box(-42, y, 84, 9, 4), vgrad(y, y + 9, WOOD), true, { lw: 1, lc: WOOD[4] });
    // blades, standing point up, each a wooden practice sword or a real one
    for (const [x, len, steel] of RACK.blades) {
      const blade = soft([[x - 3, -20], [x - 3, -len + 8], [x - 1.5, -len], [x + 1.5, -len], [x + 3, -len + 8], [x + 3, -20]], 2.5);
      P.add(blade, steel ? sideLit(x - 3, x + 3, STEEL) : sideLit(x - 3, x + 3, WOOD), true, { lw: 0.9, lc: steel ? STEEL[4] : WOOD[4] });
      P.add(box(x - 8, -24, 16, 5, 2), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
      P.add(box(x - 3, -20, 6, 14, 2.5), LEATHER[2], true, { lw: 0.8, lc: LEATHER[4] });
      P.add(soft([[x - 5, -8], [x - 5, -1], [x + 5, -1], [x + 5, -8]], 3.5), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    }
    // the spear
    P.add(box(22, -146, 4, 150, 2), sideLit(22, 26, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(soft([[19, -142], [22, -158], [26, -158], [29, -142], [24, -134]], 3.5), sideLit(19, 29, STEEL), true, { lw: 0.9, lc: STEEL[4] });
    // the round shield leaning on the frame, a sunburst painted on it
    const sh = ell(-34, -22, 18, 20, -0.15);
    P.add(sh, rad(-38, -28, 22, [[0, CLOTH[1]], [1, CLOTH[2]]]), true, { lw: 1.1, lc: CLOTH[3] });
    P.band(sh, [[-48, -30], [-34, -38], [-20, -30]], 2, rgba('#ffffff', 0.4));
    P.add(ell(-34, -22, 6, 6), BRASS[2], true, { lw: 0.9, lc: BRASS[4] });
  }, { out: WOOD[4], lw: 1 });
}

// ---------- the Warrior Hall ----------
// Two storeys of warm adobe (its feet at 0,0; `w` wide, its flat roof `h` up: the roof is the map's ledge), round
// shoulders, beam ends, an arched door, a brass crest of a round shield over crossed swords between the upper windows,
// its name board over the door, the hook over the door that waits for Brann's shield, a small plank landing jutting
// off the west end of the roof where the ladder comes up.
export const HALL = { w: 300, door: [-24, -82, 24], hook: -104, sign: -140, crest: -196, banners: [-124, 124], landing: 34 };
export function hallPiece(h) {
  const w = HALL.w;
  return piece(`ec:hall:${h}:${F()}`, [-w / 2 - 50, -h - 30, w / 2 + 20, 12], (P) => {
    const x0 = -w / 2;
    const wall = soft([[x0, 12], [x0, -h + 16], [x0 + 6, -h], [-x0 - 6, -h], [-x0, -h + 16], [-x0, 12]], 14);
    P.add(wall, lin(x0, -h, -x0 * 0.4, 0, [[0, ADOBE[1]], [0.5, ADOBE[2]], [1, ADOBE[3]]]), true, { lw: 1.3, lc: ADOBE[4] });
    // the parapet lip and the beam ends under it
    P.add(soft([[x0 - 4, -h + 2], [x0 - 4, -h - 8], [-x0 + 4, -h - 8], [-x0 + 4, -h + 2]], 4), vgrad(-h - 8, -h + 2, ADOBE), true, { lw: 1.1, lc: ADOBE[4] });
    for (let k = 0; k < 7; k++) {
      const x = x0 + 26 + k * ((w - 52) / 6);
      P.add(soft([[x - 6, -h + 14], [x - 6, -h + 6], [x + 6, -h + 6], [x + 6, -h + 14]], 3), vgrad(-h + 6, -h + 14, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    }
    // the plaster: soft patches and a lit west edge, the shade to the east
    const r = rng(17);
    for (let i = 0; i < 6; i++) {
      const x = x0 + 20 + r() * (w - 40);
      const y = -h + 40 + r() * (h - 70);
      P.detail(curve([[x - 18, y], [x - 8, y - 7], [x + 14, y - 5], [x + 20, y + 3], [x + 2, y + 8]]), rgba(ADOBE[0], 0.35), { clip: wall });
    }
    P.band(wall, [[x0 + 6, -h + 10], [x0 + 6, 10]], 9, rgba('#ffffff', 0.25));
    P.band(wall, [[-x0 - 8, -h + 10], [-x0 - 8, 10]], 16, rgba(ADOBE[4], 0.16));
    // a band of red clay round its middle, between the storeys
    P.detail(rectP(x0, -h * 0.5 - 6, w, 10), lin(0, -h * 0.5 - 6, 0, -h * 0.5 + 4, [[0, RED[2]], [1, RED[3]]]), { clip: wall });
    P.band(wall, [[x0, -h * 0.5 - 5], [-x0, -h * 0.5 - 5]], 1.6, rgba(RED[0], 0.7));
    // the windows: deep arched openings, warm inside, a wooden sill
    for (const [x, y] of [[-78, -h + 44], [78, -h + 44], [-82, -64], [82, -64]]) window1(P, x, y, 30, 34);
    // the door: a tall arch of planks with iron straps, a stone step
    const [d0, dt, d1] = HALL.door;
    door(P, d0, dt, d1, WOOD, IRON);
    P.add(soft([[d0 - 10, 12], [d0 - 10, -3], [d1 + 10, -3], [d1 + 10, 12]], 4), vgrad(-3, 12, STONE), true, { lw: 1, lc: STONE[4] });
    // the hook over the door, waiting (Hearthguard hangs here once Brann has it back: index.js)
    P.add(soft([[-4, HALL.hook - 14], [4, HALL.hook - 14], [4, HALL.hook - 8], [-4, HALL.hook - 8]], 2), IRON[3], true, { lw: 0.8, lc: IRON[4] });
    P.stroke([[0, HALL.hook - 9], [0, HALL.hook - 3], [3, HALL.hook - 1], [5, HALL.hook - 4]], IRON[4], 2);
    // the crest: a brass round shield over two crossed swords
    for (const a of [-0.7, 0.7]) {
      const c = Math.cos(a);
      const s = Math.sin(a);
      const tip = [s * 52, HALL.crest - c * 52];
      const hilt = [-s * 34, HALL.crest + c * 34];
      P.add(poly(ribbon([hilt, tip], (u) => 3.6 * (1 - u * 0.25))), lin(hilt[0], hilt[1], tip[0], tip[1], [[0, STEEL[2]], [1, STEEL[0]]]), true, { lw: 0.9, lc: STEEL[4] });
      P.add(ell(-s * 38, HALL.crest + c * 38, 4.5, 4.5), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    }
    const cr0 = ell(0, HALL.crest, 26, 26);
    P.add(cr0, rad(-8, HALL.crest - 8, 30, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.2, lc: BRASS[4] });
    P.add(ell(0, HALL.crest, 18, 18), rad(-5, HALL.crest - 5, 20, [[0, CLOTH[1]], [1, CLOTH[2]]]), true, { lw: 1, lc: CLOTH[3] });
    // an ember on the crest: a soft flame shape
    P.add(curve([[0, HALL.crest - 12], [6, HALL.crest - 2], [5, HALL.crest + 8], [0, HALL.crest + 11], [-5, HALL.crest + 8], [-6, HALL.crest - 2]]), lin(0, HALL.crest - 12, 0, HALL.crest + 11, [[0, '#fff2a8'], [1, '#ffb04a']]), true, { lw: 0.9, lc: '#c8702e' });
    // the name over the door
    letterSign(P, 0, HALL.sign, 'WARRIOR HALL', 'ecHall', 170);
    // the plank landing off the roof's west end, on a brace into the wall
    const lx = x0 - HALL.landing;
    P.add(box(lx - 2, -h - 2, HALL.landing + 10, 9, 3), vgrad(-h - 2, -h + 7, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(poly(ribbon([[x0 + 4, -h + 40], [lx + 12, -h + 6]], () => 5)), sideLit(lx, x0, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(soft([[x0 - 3, -h + 32], [x0 + 6, -h + 32], [x0 + 6, -h + 48], [x0 - 3, -h + 48]], 2.5), vgrad(-h + 32, -h + 48, WOOD), true, { lw: 0.9, lc: WOOD[4] });
  }, { out: ADOBE[4], lw: 1.3 });
}
// A hanging banner (its top at 0,0, `len` long): deep red cloth with a gold ember, a rod across its top, a forked tail.
export function bannerPiece(len) {
  return piece(`ec:banner:${len}`, [-20, -6, 20, len + 4], (P) => {
    const cloth = soft([[-13, 0], [13, 0], [13, len - 10], [0, len - 2], [-13, len - 10]], 4);
    P.add(cloth, lin(-13, 0, 13, 0, [[0, CLOTH[1]], [0.5, CLOTH[2]], [1, CLOTH[3]]]), true, { lw: 1, lc: CLOTH[3] });
    P.stroke([[-9, 6], [-9, len - 14]], rgba(BRASS[1], 0.8), 1.4);
    P.stroke([[9, 6], [9, len - 14]], rgba(BRASS[1], 0.8), 1.4);
    P.add(curve([[0, len * 0.38], [6, len * 0.48], [5, len * 0.58], [0, len * 0.62], [-5, len * 0.58], [-6, len * 0.48]]), lin(0, len * 0.38, 0, len * 0.62, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 0.8, lc: BRASS[4] });
    P.add(box(-17, -3, 34, 6, 3), sideLit(-17, 17, WOOD), true, { lw: 0.9, lc: WOOD[4] });
  }, { out: CLOTH[3], lw: 1 });
}
// Hearthguard, Brann's round shield, back on its hook (index.js draws it once he has it back).
export function shieldPiece() {
  return piece('ec:hearthguard', [-20, -22, 20, 22], (P) => {
    const s = ell(0, 0, 17, 17);
    P.add(s, rad(-5, -5, 20, [[0, IRON[0]], [0.6, IRON[2]], [1, IRON[3]]]), true, { lw: 1.1, lc: IRON[4] });
    P.add(ell(0, 0, 12, 12), rad(-3, -3, 13, [[0, CLOTH[1]], [1, CLOTH[3]]]), true, { lw: 0.9, lc: CLOTH[3] });
    P.add(curve([[0, -8], [5, 0], [4, 6], [0, 8], [-4, 6], [-5, 0]]), lin(0, -8, 0, 8, [[0, '#fff2a8'], [1, '#ffa040']]), true, { lw: 0.8, lc: '#c8702e' });
  }, { out: IRON[4], lw: 1 });
}
function window1(P, x, y, w, h) {
  const o = soft([[x - w / 2, y + h], [x - w / 2, y + 10], [x - w / 2 + 4, y], [x + w / 2 - 4, y], [x + w / 2, y + 10], [x + w / 2, y + h]], 12);
  P.add(o, lin(0, y, 0, y + h, [[0, '#8a5a50'], [1, '#6a4248']]), true, { lw: 1, lc: ADOBE[4] });
  P.detail(soft([[x - w / 2 + 4, y + h], [x - w / 2 + 4, y + 12], [x + w / 2 - 4, y + 12], [x + w / 2 - 4, y + h]], 8), lin(0, y + 12, 0, y + h, [[0, '#ffd890'], [1, '#f0a868']]), { alpha: 0.9 });
  P.stroke([[x, y + 6], [x, y + h]], WOOD[3], 2);
  P.add(box(x - w / 2 - 5, y + h - 2, w + 10, 6, 3), vgrad(y + h - 2, y + h + 4, WOOD), true, { lw: 0.9, lc: WOOD[4] });
}
function door(P, d0, dt, d1, wood, iron) {
  const w = d1 - d0;
  const d = soft([[d0, 12], [d0, dt + w * 0.5], [d0 + w * 0.15, dt + w * 0.12], [lerp(d0, d1, 0.5), dt], [d1 - w * 0.15, dt + w * 0.12], [d1, dt + w * 0.5], [d1, 12]], 10);
  P.add(d, sideLit(d0, d1, wood), true, { lw: 1.1, lc: wood[4] });
  for (let k = 1; k < 4; k++) P.stroke([[lerp(d0, d1, k / 4), dt + 6], [lerp(d0, d1, k / 4), 10]], rgba(wood[4], 0.35), 1, { clip: d });
  for (const y of [dt + w * 0.7, -22]) P.detail(rectP(d0 - 2, y, w + 4, 4), iron[3], { clip: d });
  P.add(ell(d1 - 9, (dt + 12) / 2 + 6, 2.6, 2.6), BRASS[2], true, { lw: 0.7, lc: BRASS[4] });
}

// ---------- Rowan's house ----------
// The gentle giant knight's house (its feet at 0,0): tall walls the colour of a summer sky at dusk, a very big door (he
// ducks anyway), round windows high up, a washing line on the roof (index.js hangs his huge shirt and tiny socks on it),
// his name on a friendly board, a little bench out front sized for him.
export const ROWAN = { w: 208, h: 236, door: [-26, -100, 26], sign: -150, line: [-80, 80], lineY: 74 };
export function rowanPiece() {
  const { w, h } = ROWAN;
  return piece(`ec:rowan:${F()}`, [-w / 2 - 20, -h - ROWAN.lineY - 14, w / 2 + 20, 12], (P) => {
    const x0 = -w / 2;
    const wall = soft([[x0, 12], [x0, -h + 22], [x0 + 10, -h], [-x0 - 10, -h], [-x0, -h + 22], [-x0, 12]], 18);
    P.add(wall, lin(x0, -h, -x0 * 0.4, 0, [[0, LILAC[1]], [0.5, LILAC[2]], [1, LILAC[3]]]), true, { lw: 1.3, lc: LILAC[4] });
    P.add(soft([[x0 - 4, -h + 4], [x0 - 4, -h - 8], [-x0 + 4, -h - 8], [-x0 + 4, -h + 4]], 5), vgrad(-h - 8, -h + 4, LILAC), true, { lw: 1.1, lc: LILAC[4] });
    P.band(wall, [[x0 + 6, -h + 12], [x0 + 6, 10]], 9, rgba('#ffffff', 0.3));
    P.band(wall, [[-x0 - 8, -h + 12], [-x0 - 8, 10]], 16, rgba(LILAC[4], 0.16));
    // round windows high up, warm inside, a deep reveal
    for (const x of [-60, 60]) {
      P.add(ell(x, -h + 58, 19, 19), LILAC[4], true, { lw: 1, lc: LILAC[4] });
      P.detail(ell(x, -h + 59, 15, 15), rad(x - 3, -h + 55, 16, [[0, '#ffe6a4'], [1, '#f0a868']]));
      P.stroke([[x - 15, -h + 59], [x + 15, -h + 59]], WOOD[3], 2);
      P.stroke([[x, -h + 44], [x, -h + 74]], WOOD[3], 2);
    }
    const [d0, dt, d1] = ROWAN.door;
    door(P, d0, dt, d1, ['#f4fbff', '#cfe4ff', '#9cc0ec', '#6a8cc4', '#4a6898'], IRON);
    P.add(soft([[d0 - 12, 12], [d0 - 12, -3], [d1 + 12, -3], [d1 + 12, 12]], 4), vgrad(-3, 12, STONE), true, { lw: 1, lc: STONE[4] });
    letterSign(P, 0, ROWAN.sign, 'Rowan', 'ecRowan', 80);
    // the doorbell, hung high for him
    P.stroke([[d1 + 16, ROWAN.sign + 18], [d1 + 16, ROWAN.sign + 34]], IRON[3], 1.2);
    P.add(soft([[d1 + 10, ROWAN.sign + 44], [d1 + 12, ROWAN.sign + 34], [d1 + 20, ROWAN.sign + 34], [d1 + 22, ROWAN.sign + 44]], 4), lin(0, ROWAN.sign + 34, 0, ROWAN.sign + 44, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 0.8, lc: BRASS[4] });
    // the washing line's posts on the roof
    for (const x of ROWAN.line) P.add(box(x - 2.5, -h - ROWAN.lineY - 4, 5, ROWAN.lineY - 2, 2), sideLit(x - 2.5, x + 2.5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    // his bench out front, big
    P.add(box(-x0 - 66, -30, 56, 8, 3), vgrad(-30, -22, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (const x of [-x0 - 60, -x0 - 20]) P.add(box(x - 3, -24, 6, 34, 2), sideLit(x - 3, x + 3, WOOD), true, { lw: 0.9, lc: WOOD[4] });
  }, { out: LILAC[4], lw: 1.3 });
}
// A thing on Rowan's washing line, hung by its top (0,0): his huge shirt, or a small sock.
export function washingPiece(kind) {
  return piece(`ec:wash:${kind}`, [-36, -4, 36, 56], (P) => {
    if (kind === 'shirt') {
      const s = soft([[-22, 0], [22, 0], [32, 12], [24, 18], [20, 14], [20, 48], [-20, 48], [-20, 14], [-24, 18], [-32, 12]], 4);
      P.add(s, lin(-22, 0, 22, 48, [[0, '#f4faff'], [1, '#b8d0f0']]), true, { lw: 1, lc: '#6a8cc4' });
      P.stroke([[-6, 0], [0, 8], [6, 0]], '#6a8cc4', 1.2);
      for (const x of [-12, 12]) P.add(box(x - 1.5, -3, 3, 7, 1), WOOD[2], true, { lw: 0.6, lc: WOOD[4] });
    } else {
      const s = soft([[-5, 0], [5, 0], [5, 16], [10, 20], [8, 26], [-4, 24], [-5, 16]], 3);
      P.add(s, lin(-5, 0, 8, 26, [[0, '#ffe0ea'], [1, '#f09ab8']]), true, { lw: 0.9, lc: '#c46a8a' });
      P.add(box(-1.5, -3, 3, 7, 1), WOOD[2], true, { lw: 0.6, lc: WOOD[4] });
    }
  }, { out: '#6a8cc4', lw: 1 });
}

// ---------- the sparring arena ----------
// The ring (centre 0,0 on the plateau): a sand ring laid flush in the plaza (flat on the floor), rope posts round it,
// tiered stone stands either side behind (cushions on the seats), a brazier bowl on each stand's top step (the fire is
// live), the pennant poles (their limp pennants are live).
export const ARENA = { ring: 196, stand: [208, 300], tiers: 3, step: 28, posts: [-196, -98, 98, 196], poles: [-176, 176], brazier: 280 };
export function arenaPiece() {
  const A = ARENA;
  return piece('ec:arena', [-A.stand[1] - 10, -160, A.stand[1] + 10, 16], (P) => {
    // the stands: stone tiers stepping up away from the ring
    for (const s of [-1, 1]) for (let i = 0; i < A.tiers; i++) {
      const xa = s * lerp(A.stand[0], A.stand[1], i / A.tiers);
      const xb = s * A.stand[1];
      const y = -(i + 1) * A.step;
      const tier = box(Math.min(xa, xb), y, Math.abs(xb - xa), -y + 16, 5);
      P.add(tier, vgrad(y, 16, STONE), true, { lw: 1.1, lc: STONE[4] });
      P.band(tier, [[Math.min(xa, xb), y + 2], [Math.max(xa, xb), y + 2]], 2.4, rgba(STONE[0], 0.9));
      // block joints down the tier's face, offset per tier
      for (let jx = Math.min(xa, xb) + 18 + (i % 2) * 14; jx < Math.max(xa, xb) - 8; jx += 30) P.stroke([[jx, y + 6], [jx, y + A.step]], rgba(STONE[4], 0.22), 1, { clip: tier });
      // a red cloth hung over the seat's open front (up to where the next tier stands), scalloped
      const xn = i < A.tiers - 1 ? s * lerp(A.stand[0], A.stand[1], (i + 1) / A.tiers) : xb;
      const c0 = Math.min(xa, xn) + 3;
      const c1 = Math.max(xa, xn) - 3;
      const n = Math.max(2, Math.round((c1 - c0) / 26));
      const drape = [[c0, y + 3]];
      for (let k = 0; k <= n; k++) {
        const cx2 = lerp(c0, c1, k / n);
        if (k > 0) drape.push([lerp(c0, c1, (k - 0.5) / n), y + 13]);
        drape.push([cx2, y + 8]);
      }
      drape.push([c1, y + 3]);
      P.add(soft(drape, 3), lin(0, y + 3, 0, y + 13, [[0, RED[1]], [1, RED[2]]]), true, { lw: 0.9, lc: RED[4] });
      // a cushion on each seat (the top step holds the brazier)
      const cx = lerp(xa, xn, 0.5);
      if (i < A.tiers - 1) P.add(soft([[cx - 12, y + 1], [cx - 10, y - 6], [cx + 10, y - 6], [cx + 12, y + 1]], 4), lin(0, y - 6, 0, y + 1, [[0, CLOTH[1]], [1, CLOTH[2]]]), true, { lw: 0.8, lc: CLOTH[3] });
    }
    // the ring: sand laid flush in the plaza, a soft red rim
    const ring = soft([[-A.ring, 1], [A.ring, 1], [A.ring, 10], [-A.ring, 10]], 4);
    P.detail(ring, lin(0, 1, 0, 10, [[0, SANDA[1]], [1, SANDA[2]]]));
    P.stroke([[-A.ring, 2], [A.ring, 2]], rgba(RED[3], 0.6), 1.4);
    // the rope posts and the ropes slung between them
    for (const x of A.posts) {
      P.add(box(x - 3.5, -40, 7, 50, 3), sideLit(x - 3.5, x + 3.5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
      P.add(soft([[x - 5, -40], [x - 4, -46], [x + 4, -46], [x + 5, -40]], 3), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    }
    for (let i = 0; i < A.posts.length - 1; i++) {
      const a = A.posts[i];
      const b = A.posts[i + 1];
      if (a < 0 && b > 0) continue;
      const pts = [];
      for (let k = 0; k <= 8; k++) pts.push([lerp(a, b, k / 8), -36 + Math.sin((k / 8) * Math.PI) * 8]);
      P.stroke(pts, '#e0605a', 2);
    }
    // the pennant poles
    for (const x of A.poles) P.add(box(x - 3, -150, 6, 160, 3), sideLit(x - 3, x + 3, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    // a brass finial capping each pole over the pennant's arm
    for (const x of A.poles) P.add(soft([[x - 5, -144], [x - 5, -152], [x - 2, -157], [x + 2, -157], [x + 5, -152], [x + 5, -144]], 3), sideLit(x - 5, x + 5, BRASS), true, { lw: 0.9, lc: BRASS[4] });
    // the brazier stands on the top steps
    for (const s of [-1, 1]) {
      const x = s * A.brazier;
      const top = -A.tiers * A.step;
      P.add(soft([[x - 7, top + 2], [x - 4, top - 22], [x + 4, top - 22], [x + 7, top + 2]], 3), sideLit(x - 7, x + 7, IRON), true, { lw: 0.9, lc: IRON[4] });
      P.add(soft([[x - 18, top - 34], [x + 18, top - 34], [x + 12, top - 20], [x - 12, top - 20]], 5), lin(0, top - 34, 0, top - 20, [[0, IRON[2]], [1, IRON[4]]]), true, { lw: 1, lc: IRON[4] });
    }
  }, { out: STONE[4], lw: 1.1 });
}
// A pennant (its pole-top root at 0,0): a short arm off the pole with a red swallowtail banner hung from it, a brass
// flame on it and a brass hem; hanging limp straight down (no wind), or streaming out sideways (`fly`).
export function pennantPiece(side, fly) {
  return piece(`ec:pennant:${side}:${fly ? 1 : 0}`, [-70, -10, 70, 70], (P) => {
    const s = side;
    P.stroke([[0, 0], [s * 26, 0]], WOOD[3], 3.2);
    P.add(soft([[s * 25, -3], [s * 30, -3], [s * 30, 3], [s * 25, 3]], 2.5), BRASS[2], true, { lw: 0.8, lc: BRASS[4] });
    // the cloth: limp, a tall banner gently bellied; flying, a long tail with its swallowtail notch
    const pts = fly
      ? [[s * 2, 2], [s * 24, 0], [s * 50, 4], [s * 62, 2], [s * 52, 12], [s * 62, 22], [s * 44, 22], [s * 22, 24], [s * 2, 24]]
      : [[s * 4, 2], [s * 24, 2], [s * 25, 22], [s * 24, 48], [s * 14, 38], [s * 4, 48], [s * 3, 22]];
    const cloth = soft(pts, 2.5);
    P.add(cloth, lin(0, 0, s * 14, 48, [[0, RED[1]], [1, RED[3]]]), true, { lw: 1, lc: RED[4] });
    // the brass hem along the arm and a fold of shade
    P.band(cloth, fly ? [[s * 4, 4], [s * 4, 22]] : [[s * 2, 4], [s * 26, 4]], 3.4, BRASS[1]);
    P.band(cloth, fly ? [[s * 4, 18], [s * 40, 20]] : [[s * 18, 6], [s * 19, 40]], 5, rgba(RED[4], 0.25));
    // a little brass flame
    const [fx, fy] = fly ? [s * 26, 12] : [s * 14, 20];
    P.add(curve([[fx, fy + 8], [fx - 5, fy + 2], [fx - 1, fy - 4], [fx, fy - 9], [fx + 2, fy - 3], [fx + 5, fy + 2]]), lin(0, fy - 9, 0, fy + 8, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 0.7, lc: BRASS[4] });
  }, { out: RED[4], lw: 1 });
}

// ---------- the sword in the crag ----------
// The rock knuckle the sword stands in (its top at 0,0, `w` wide, `h` down to the plaza): a rounded crag of red stone in
// soft banded layers, cracks radiating from where the blade went in, the brass plaque on its face.
export function knucklePiece(w, h) {
  return piece(`ec:knuckle:${w}:${h}:${F()}`, [-20, -20, w + 20, h + 40], (P) => {
    const r = rng(w + h);
    // a lumpy crag: shoulders and bellies down both sides, a flat walkable top, its foot flaring into the plaza
    const body = curve([[-16, h + 40], [-10, h * 0.86], [-20, h * 0.68], [-8, h * 0.5], [-14, h * 0.34], [0, h * 0.18], [6, 34], [16, 8],
      [36, 0], [w * 0.3, -1], [w * 0.55, 1], [w * 0.75, -1], [w - 36, 0], [w - 14, 10], [w - 4, 38], [w + 8, h * 0.22], [w + 2, h * 0.38],
      [w + 16, h * 0.54], [w + 6, h * 0.72], [w + 18, h * 0.88], [w + 16, h + 40]]);
    P.add(body, lin(0, 0, w * 0.3, h, [[0, RED[1]], [0.4, RED[2]], [1, RED[3]]]), true, { lw: 1.3, lc: RED[4] });
    // strata laid at a slight tilt, each its own thickness, a darker seam under each
    for (let y = 30; y < h; y += 26 + r() * 22) {
      const tilt = (r() - 0.5) * 0.08;
      const th = 5 + r() * 5;
      const pts = [];
      for (let x = -20; x <= w + 20; x += 20) pts.push([x, y + (x - w / 2) * tilt + Math.sin(x / 40 + y) * 2.5]);
      P.band(body, pts, th, rgba(RED[0], 0.2));
      P.band(body, pts.map(([x, yy]) => [x, yy + th + 1]), 2.4, rgba(RED[4], 0.22));
    }
    // cracks fanning out from the blade's slot
    const cx = w / 2;
    for (const [dx, len] of [[-30, 40], [-14, 60], [18, 52], [34, 34]]) P.stroke([[cx + dx * 0.4, 6], [cx + dx * 0.8, 6 + len * 0.5], [cx + dx, 6 + len]], rgba(RED[4], 0.45), 1.3, { clip: body });
    // the sandy top laid along the rock's own edge (never a lid), a dry tuft at each end
    P.band(body, [[-10, 3], [w * 0.3, 2], [w * 0.55, 4], [w * 0.75, 2], [w + 10, 3]], 9, lin(0, -2, 0, 8, [[0, SANDA[0]], [1, SANDA[2]]]));
    P.band(body, [[-10, 8], [w + 10, 8]], 1.6, rgba(SANDA[4], 0.5));
    for (const x of [26, w - 28]) for (let k = 0; k < 4; k++) P.stroke([[x + k * 3 - 4, 2], [x + k * 4 - 8, -10 - k % 2 * 4]], k % 2 ? '#b8c88a' : '#d8c07a', 1.4);
    // the light from the upper left, the shade to the east
    P.band(body, [[8, 30], [-2, h * 0.6], [-6, h]], 12, rgba('#ffffff', 0.18));
    P.band(body, [[w - 8, 30], [w + 2, h * 0.6], [w + 6, h]], 22, rgba(RED[4], 0.2));
    // the plaque: brass, riveted, the sword's name and a word under it
    const py = Math.round(h * 0.26);
    const pl = soft([[cx - 70, py - 18], [cx + 70, py - 18], [cx + 70, py + 18], [cx - 70, py + 18]], 6);
    P.add(pl, lin(0, py - 18, 0, py + 18, [[0, BRASS[0]], [0.5, BRASS[1]], [1, BRASS[2]]]), true, { lw: 1.1, lc: BRASS[4] });
    P.stroke([[cx - 64, py - 13], [cx + 64, py - 13]], rgba('#ffffff', 0.7), 1);
    letterWords(P, cx, py - 4, 'THE CRAG BLADE', 'ecPlaque', 124);
    letterWords(P, cx, py + 9, 'set in the stone by the first smiths', 'ecPlaqueSmall', 126);
  }, { out: RED[4], lw: 1.3 });
}
// The rock's chipped lip round the blade where it went in (its slot at 0,0 on the rock's top), drawn over the blade's
// foot so the sword grows out of the stone: a ring of broken red rock, sand caught on it.
export function knuckleLipPiece() {
  const b = SWORD.blade;
  return piece('ec:knuckle:lip', [-b - 22, -12, b + 22, 16], (P) => {
    const lip = curve([[-b - 18, 14], [-b - 16, 4], [-b - 8, -2], [-b + 2, 0], [-b + 8, 6], [0, 9], [b - 8, 6], [b - 2, 0], [b + 8, -3], [b + 16, 3], [b + 18, 14]]);
    P.add(lip, lin(0, -3, 0, 14, [[0, RED[2]], [1, RED[3]]]), true, { lw: 1.1, lc: RED[4] });
    P.band(lip, [[-b - 16, 3], [-b - 6, -1], [-b + 4, 2]], 3, rgba(SANDA[1], 0.8));
    P.band(lip, [[b - 4, 2], [b + 8, -2], [b + 16, 3]], 3, rgba(SANDA[1], 0.8));
    P.stroke([[-6, 9], [-3, 13]], rgba(RED[4], 0.5), 1.1, { clip: lip });
    P.stroke([[7, 8], [10, 13]], rgba(RED[4], 0.5), 1.1, { clip: lip });
  }, { out: RED[4], lw: 1.1 });
}
// The sword (its point's slot at 0,0 on the rock's top; the crossguard's top `g` up, the map's lookout ledge): a broad
// blade of bright steel with a long fuller, sunk a hand's width into the rock; a brass crossguard with round scrolled
// ends wide enough to stand on; a grip wound in red leather; a round pommel with an ember stone.
export const SWORD = { blade: 26, guard: 130, gh: 28, grip: 96, pommel: 24 };
export function swordPiece(g) {
  const S = SWORD;
  return piece(`ec:sword:${g}`, [-S.guard - 20, -g - S.grip - S.pommel * 2 - 10, S.guard + 20, 14], (P) => {
    const gb = -g + S.gh;
    const blade = soft([[-S.blade, 12], [-S.blade, gb], [S.blade, gb], [S.blade, 12]], 3);
    P.add(blade, lin(-S.blade, 0, S.blade, 0, [[0, STEEL[1]], [0.35, STEEL[0]], [0.6, STEEL[2]], [1, STEEL[3]]]), true, { lw: 1.2, lc: STEEL[4] });
    // the fuller, a long soft groove, and the bevel lines
    P.add(soft([[-5, -6], [-5, gb + 18], [5, gb + 18], [5, -6]], 5), lin(-5, 0, 5, 0, [[0, STEEL[3]], [1, STEEL[1]]]), false, { clip: blade });
    for (const x of [-S.blade + 6, S.blade - 6]) P.stroke([[x, gb + 4], [x, 10]], rgba(x < 0 ? '#ffffff' : STEEL[4], 0.5), 1, { clip: blade });
    // the crossguard, its round scrolled ends
    const cg = soft([[-S.guard + 10, -g], [S.guard - 10, -g], [S.guard, -g + 8], [S.guard - 4, -g + S.gh - 4], [S.guard - 16, -g + S.gh], [-S.guard + 16, -g + S.gh], [-S.guard + 4, -g + S.gh - 4], [-S.guard, -g + 8]], 8);
    P.add(cg, lin(0, -g, 0, -g + S.gh, [[0, BRASS[0]], [0.4, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.2, lc: BRASS[4] });
    P.band(cg, [[-S.guard + 12, -g + 3], [S.guard - 12, -g + 3]], 2.4, rgba('#ffffff', 0.7));
    for (const s of [-1, 1]) {
      const x = s * (S.guard - 18);
      P.stroke([[x, -g + S.gh - 6], [x + s * 6, -g + 10], [x + s * 12, -g + 14], [x + s * 10, -g + 20]], rgba(BRASS[4], 0.6), 1.3);
    }
    P.add(curve([[0, -g + 4], [10, -g + 14], [0, -g + 24], [-10, -g + 14]]), rad(-2, -g + 12, 12, [[0, '#ffd0a8'], [1, '#e0503a']]), true, { lw: 0.9, lc: CLOTH[3] });
    // the grip, wound in red leather, and the pommel with its ember stone
    const grip = soft([[-11, -g + 2], [-11, -g - S.grip], [11, -g - S.grip], [11, -g + 2]], 4);
    P.add(grip, lin(-11, 0, 11, 0, [[0, CLOTH[1]], [0.5, CLOTH[2]], [1, CLOTH[3]]]), true, { lw: 1.1, lc: CLOTH[3] });
    for (let y = -g - 6; y > -g - S.grip + 4; y -= 12) P.stroke([[-11, y], [11, y - 6]], rgba(CLOTH[3], 0.55), 1.4, { clip: grip });
    P.add(soft([[-16, -g - S.grip + 6], [-16, -g - S.grip - 4], [16, -g - S.grip - 4], [16, -g - S.grip + 6]], 4), lin(0, -g - S.grip - 4, 0, -g - S.grip + 6, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4] });
    const py = -g - S.grip - S.pommel - 2;
    P.add(ell(0, py, S.pommel, S.pommel), rad(-8, py - 8, S.pommel + 6, [[0, BRASS[0]], [0.5, BRASS[2]], [1, BRASS[3]]]), true, { lw: 1.2, lc: BRASS[4] });
    P.add(curve([[0, py - 11], [9, py], [0, py + 11], [-9, py]]), rad(-2, py - 3, 12, [[0, '#ffe8c0'], [0.5, '#ff8a4a'], [1, '#c8402e']]), true, { lw: 0.9, lc: CLOTH[3] });
  }, { out: STEEL[4], lw: 1.2 });
}
// The rope ladder hanging off the crossguard (its top at 0,0, `len` long): two ropes, wooden rungs.
export function ropeLadderPiece(len) {
  return piece(`ec:ropeladder:${len}`, [-14, -4, 14, len + 6], (P) => {
    for (const x of [-9, 9]) {
      const pts = [];
      for (let y = 0; y <= len; y += 20) pts.push([x + Math.sin(y / 40) * 0.8, y]);
      P.stroke(pts, '#b08a5e', 2.4);
    }
    for (let y = 16; y < len - 4; y += 20) P.add(box(-11, y - 2, 22, 5, 2), vgrad(y - 2, y + 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 0.8 });
}
// ---------- the emberhearth ----------
// The plaza's great fire-bowl (its feet at 0,0): a stout pedestal of carved stone, ember patterns cut round it, a wide
// iron bowl on top (its fire is live).
export const HEARTH = { bowl: -58 };
export function hearthPiece() {
  return piece('ec:hearth', [-64, -74, 64, 12], (P) => {
    const ped = soft([[-30, 12], [-22, -40], [22, -40], [30, 12]], 6);
    P.add(ped, lin(-30, 0, 30, 0, [[0, STONE[1]], [0.5, STONE[2]], [1, STONE[3]]]), true, { lw: 1.2, lc: STONE[4] });
    P.add(soft([[-36, 12], [-36, -4], [36, -4], [36, 12]], 5), vgrad(-4, 12, STONE), true, { lw: 1.1, lc: STONE[4] });
    for (const x of [-12, 0, 12]) P.add(curve([[x, -32], [x + 4, -24], [x + 3, -16], [x, -13], [x - 3, -16], [x - 4, -24]]), lin(0, -32, 0, -13, [[0, RED[1]], [1, RED[3]]]), false, { clip: ped });
    const bowl = soft([[-60, -60], [60, -60], [48, -42], [24, -36], [-24, -36], [-48, -42]], 10);
    P.add(bowl, lin(0, -60, 0, -36, [[0, IRON[2]], [0.5, IRON[3]], [1, IRON[4]]]), true, { lw: 1.2, lc: IRON[4] });
    P.add(soft([[-62, -64], [62, -64], [62, -58], [-62, -58]], 3), lin(0, -64, 0, -58, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1, lc: IRON[4] });
    P.detail(soft([[-54, -64], [54, -64], [44, -60], [-44, -60]], 3), lin(0, -64, 0, -60, [[0, '#ffb060'], [1, '#c8503a']]));
  }, { out: STONE[4], lw: 1.2 });
}

// ---------- Posy's party board ----------
// The notes pinned on it ([x, y, colour] from the board's feet); 0 and 3 are pinned loose (index.js flutters them).
export const NOTES = [[-22, -104, '#fffaf0'], [6, -108, '#ffe8f0'], [-10, -70, '#eaf6ff'], [24, -74, '#fff6d0']];
function noteOn(P, x, y, i) {
  const [, , c] = NOTES[i];
  const a = [0.04, -0.06, 0.05, -0.03][i];
  const n = poly([[x - 12, y + 1], [x + 12, y + 1 + a * 20], [x + 12 - a * 10, y + 23], [x - 12, y + 23]]);
  P.add(n, c, true, { lw: 0.7, lc: '#c8a8a0' });
  for (let k = 0; k < 3; k++) P.stroke([[x - 8, y + 7 + k * 5], [x + 6 - k * 3, y + 7 + k * 5]], rgba('#8a6a7a', 0.5), 0.9);
  P.add(curve([[x - 2, y - 2], [x + 2, y - 2], [x + 2, y + 2], [x - 2, y + 2]]), '#ff7aa0', true, { lw: 0.6, lc: '#c45a86' });
}
// A loose note (its pin at 0,0), drawn on its own so it can lift and flutter.
export function notePiece(i) {
  return piece(`ec:note:${i}`, [-16, -6, 16, 28], (P) => noteOn(P, 0, 0, i), { out: '#c8a8a0', lw: 0.7 });
}
// A cork board on two legs (its feet at 0,0), notes pinned on it (two loose ones flutter: index.js), the name card over it.
export function partyBoardPiece() {
  return piece(`ec:party:${F()}`, [-52, -160, 52, 12], (P) => {
    for (const x of [-34, 34]) P.add(box(x - 4, -100, 8, 112, 3), sideLit(x - 4, x + 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    // (its top tucked up under the rail, so its rounded corners don't leave slivers below it)
    const b = soft([[-44, -126], [44, -126], [44, -42], [-44, -42]], 6);
    P.add(b, lin(-44, -122, 44, -42, [[0, '#f8d8a8'], [1, '#d8a870']]), true, { lw: 1.2, lc: WOOD[4] });
    P.add(soft([[-48, -126], [48, -126], [48, -118], [-48, -118]], 3), vgrad(-126, -118, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (const i of [1, 2]) noteOn(P, NOTES[i][0], NOTES[i][1] - 11, i);
    letterSign(P, 0, -140, 'PARTY BOARD', 'ecParty', 80);
  }, { out: WOOD[4], lw: 1.1 });
}

// ---------- an adobe home ----------
// A flat-roofed adobe home (its feet at 0,0) in its own colour (`c`: rose or sand): round shoulders, beam ends, a blue
// door under a little arch, two windows with turquoise shutters, a stovepipe on the roof (its smoke is live), a string
// of red peppers drying by the door, a potted agave.
export const HOUSE = { w: 172, h: 150, pipe: 52 };
export function housePiece(c, seed) {
  const C = c === 'rose' ? ROSE : SANDA;
  const { w, h } = HOUSE;
  return piece(`ec:house:${c}:${seed}`, [-w / 2 - 30, -h - 50, w / 2 + 30, 12], (P) => {
    const x0 = -w / 2;
    const wall = soft([[x0, 12], [x0, -h + 16], [x0 + 8, -h], [-x0 - 8, -h], [-x0, -h + 16], [-x0, 12]], 16);
    P.add(wall, lin(x0, -h, -x0 * 0.4, 0, [[0, C[1]], [0.5, C[2]], [1, C[3]]]), true, { lw: 1.2, lc: C[4] });
    P.add(soft([[x0 - 3, -h + 4], [x0 - 3, -h - 6], [-x0 + 3, -h - 6], [-x0 + 3, -h + 4]], 4), vgrad(-h - 6, -h + 4, C), true, { lw: 1, lc: C[4] });
    for (let k = 0; k < 5; k++) {
      const x = x0 + 22 + k * ((w - 44) / 4);
      P.add(soft([[x - 5, -h + 12], [x - 5, -h + 5], [x + 5, -h + 5], [x + 5, -h + 12]], 3), vgrad(-h + 5, -h + 12, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    }
    P.band(wall, [[x0 + 6, -h + 10], [x0 + 6, 10]], 8, rgba('#ffffff', 0.25));
    P.band(wall, [[-x0 - 8, -h + 10], [-x0 - 8, 10]], 14, rgba(C[4], 0.16));
    // the stovepipe
    P.add(box(HOUSE.pipe - 6, -h - 34, 12, 34, 3), sideLit(HOUSE.pipe - 6, HOUSE.pipe + 6, IRON), true, { lw: 0.9, lc: IRON[4] });
    P.add(soft([[HOUSE.pipe - 10, -h - 34], [HOUSE.pipe - 8, -h - 42], [HOUSE.pipe + 8, -h - 42], [HOUSE.pipe + 10, -h - 34]], 3), IRON[2], true, { lw: 0.9, lc: IRON[4] });
    // the windows with turquoise shutters
    for (const x of [-52, 52]) {
      window1(P, x, -h + 46, 26, 30);
      for (const s of [-1, 1]) P.add(box(x + s * 15 - (s < 0 ? 10 : 0), -h + 46, 10, 30, 3), sideLit(0, 10, ['#e6fff8', '#a8e6d8', '#6ec4b4', '#4a9a8e']), true, { lw: 0.8, lc: '#3e7e74' });
    }
    door(P, -18, -74, 18, ['#f0f8ff', '#a8c8f0', '#7aa4dc', '#5a7cb4', '#3e5a8a'], IRON);
    P.add(soft([[-26, 12], [-26, -3], [26, -3], [26, 12]], 4), vgrad(-3, 12, STONE), true, { lw: 1, lc: STONE[4] });
    // the pepper string drying by the door: soft overlapping pods down a cord
    P.stroke([[26, -86], [27, -44]], '#c8a070', 1.2);
    for (let k = 0; k < 6; k++) {
      const y = -82 + k * 7;
      const s = k % 2 ? 1 : -1;
      P.add(curve([[27, y], [27 + s * 5, y + 2], [27 + s * 6, y + 8], [27 + s * 3, y + 9], [27, y + 4]]), lin(0, y, 0, y + 9, [[0, '#ff8a6a'], [1, '#d0402e']]), true, { lw: 0.7, lc: '#a8302a' });
    }
    // the potted agave
    const px = x0 + 28;
    P.add(soft([[px - 13, 12], [px - 15, -18], [px + 15, -18], [px + 13, 12]], 5), lin(px - 15, 0, px + 15, 0, [[0, RED[1]], [1, RED[3]]]), true, { lw: 1, lc: RED[4] });
    for (const [a, len] of [[-0.9, 26], [-0.4, 32], [0.1, 34], [0.6, 30], [1.0, 24]]) {
      const tip = [px + Math.sin(a) * len, -18 - Math.cos(a) * len];
      P.add(poly(ribbon([[px, -16], tip], (u) => 5 * (1 - u * 0.75))), lin(px, -16, tip[0], tip[1], [[0, '#8ac0a0'], [1, '#c4e6c8']]), true, { lw: 0.8, lc: '#4e8a6a' });
    }
  }, { out: C[4], lw: 1.2 });
}

// ---------- Tora's Forge ----------
// Her workshop (its feet at 0,0): soot-kissed adobe, a big open forge arch on the west (its coals glow live), the shop
// door under a striped awning, her sign over it, an anvil out front by the arch, a quench barrel, tongs on a hook.
export const TORA = { w: 212, h: 160, arch: [-92, -18, -96], door: [12, -80, 52], sign: -126, signX: 16, anvil: -62, coals: -40, barrel: 74 };
export function toraPiece() {
  const { w, h } = TORA;
  return piece(`ec:tora:${F()}`, [-w / 2 - 20, -h - 30, w / 2 + 20, 12], (P) => {
    const x0 = -w / 2;
    const wall = soft([[x0, 12], [x0, -h + 16], [x0 + 8, -h], [-x0 - 8, -h], [-x0, -h + 16], [-x0, 12]], 16);
    P.add(wall, lin(x0, -h, -x0 * 0.4, 0, [[0, ADOBE[1]], [0.5, ADOBE[2]], [1, ADOBE[3]]]), true, { lw: 1.2, lc: ADOBE[4] });
    P.add(soft([[x0 - 3, -h + 4], [x0 - 3, -h - 6], [-x0 + 3, -h - 6], [-x0 + 3, -h + 4]], 4), vgrad(-h - 6, -h + 4, ADOBE), true, { lw: 1, lc: ADOBE[4] });
    // soot kissing the wall in a soft smudge over the forge arch
    { const [b0, b1, bt] = TORA.arch;
      P.band(wall, [[b0 + 4, bt + 26], [lerp(b0, b1, 0.5), bt - 10], [b1 - 4, bt + 26]], 18, rgba('#6a4a4a', 0.12));
      P.band(wall, [[b0 + 12, bt + 20], [lerp(b0, b1, 0.5), bt - 2], [b1 - 12, bt + 20]], 8, rgba('#6a4a4a', 0.1)); }
    // the forge arch
    const [a0, a1, at] = TORA.arch;
    // (square at the sill: the two short legs keep the bottom corners from rounding into wedges)
    const arch = soft([[a1 - 1, 12], [a0, 12], [a0, 10], [a0, at + 30], [lerp(a0, a1, 0.5), at], [a1, at + 30], [a1, 10], [a1, 12]], 20);
    P.add(arch, lin(0, at, 0, 12, [[0, '#5a3640'], [1, '#3e2632']]), true, { lw: 1.1, lc: ADOBE[4] });
    P.add(soft([[a0 - 7, at + 42], [a0 - 7, at + 30], [lerp(a0, a1, 0.5), at - 6], [a1 + 7, at + 30], [a1 + 7, at + 42], [a1, at + 42], [a1, at + 30], [lerp(a0, a1, 0.5), at + 2], [a0, at + 30], [a0, at + 42]], 4), lin(0, at - 6, 0, at + 34, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
    // the raised stone hearth inside the arch, its coal bed on top (the fire on it is live), the anvil in front of it
    P.add(box(a0 + 4, TORA.coals, a1 - a0 - 8, 12 - TORA.coals, 3), vgrad(TORA.coals, 12, STONE), true, { lw: 1, lc: STONE[4], clip: arch });
    P.add(soft([[a0 + 6, TORA.coals + 2], [a0 + 10, TORA.coals - 4], [a1 - 10, TORA.coals - 4], [a1 - 6, TORA.coals + 2]], 3), lin(0, TORA.coals - 4, 0, TORA.coals + 2, [[0, '#ffb060'], [1, '#c0503a']]), true, { lw: 0.8, lc: '#7a3a3a' });
    // the shop door, the awning, the sign
    const [d0, dt, d1] = TORA.door;
    door(P, d0, dt, d1, WOOD, IRON);
    P.add(soft([[d0 - 8, 12], [d0 - 8, -3], [d1 + 8, -3], [d1 + 8, 12]], 4), vgrad(-3, 12, STONE), true, { lw: 1, lc: STONE[4] });
    const aw0 = d0 - 26;
    const aw1 = d1 + 26;
    for (let k = 0; k < 5; k++) {
      const xa = lerp(aw0, aw1, k / 5);
      const xb = lerp(aw0, aw1, (k + 1) / 5);
      P.add(soft([[xa, -92], [xb, -92], [xb, -81], [lerp(xa, xb, 0.5), -74], [xa, -81]], 3), k % 2 ? lin(0, -92, 0, -74, [[0, '#fff6ea'], [1, '#f0dcc8']]) : lin(0, -92, 0, -74, [[0, '#ffb070'], [1, '#e0703a']]), true, { lw: 0.9, lc: '#a8502e' });
    }
    P.add(box(aw0 - 2, -96, aw1 - aw0 + 4, 6, 3), sideLit(aw0, aw1, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    letterSign(P, TORA.signX, TORA.sign, "TORA'S FORGE", 'ecTora', 150);
    // the quench barrel by the door
    const bx = TORA.barrel;
    P.add(soft([[bx - 12, 12], [bx - 14, -30], [bx + 14, -30], [bx + 12, 12]], 6), sideLit(bx - 14, bx + 14, WOOD), true, { lw: 1, lc: WOOD[4] });
    for (const y of [-22, -4]) P.detail(rectP(bx - 15, y, 30, 3), IRON[3]);
    P.detail(soft([[bx - 11, -30], [bx + 11, -30], [bx + 10, -27], [bx - 10, -27]], 2), '#7ab0d0');
    // the anvil out front of the arch, on its stump
    const ax = TORA.anvil;
    P.add(soft([[ax - 12, 12], [ax - 12, -22], [ax + 12, -22], [ax + 12, 12]], 4), sideLit(ax - 12, ax + 12, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(soft([[ax - 24, -22], [ax - 30, -36], [ax + 22, -36], [ax + 26, -30], [ax + 14, -22]], 5), lin(0, -36, 0, -22, [[0, IRON[1]], [0.5, IRON[2]], [1, IRON[4]]]), true, { lw: 1.1, lc: IRON[4] });
    P.stroke([[ax - 28, -35], [ax + 22, -35]], rgba('#ffffff', 0.6), 1.2);
    // tongs on a hook by the arch
    P.stroke([[a1 + 10, -96], [a1 + 8, -60], [a1 + 4, -40]], IRON[3], 2);
    P.stroke([[a1 + 14, -96], [a1 + 16, -60], [a1 + 20, -40]], IRON[3], 2);
  }, { out: ADOBE[4], lw: 1.2 });
}

// ---------- the Great Forge ----------
// The dome (its feet at 0,0, `dh` tall): a great beehive of dressed stone blocks, a heavy arched mouth (its fire is
// live), iron bands round it, its giant bellows' nozzle going into its east side.
export const FORGE = { w: 400, mouth: [-82, 82, -170], nozzle: [196, -50], bellows: [270, -176] };
export function domePiece(dh) {
  const W = FORGE.w / 2;
  return piece(`ec:dome:${dh}`, [-W - 10, -dh - 10, W + 30, 14], (P) => {
    const pts = [[-W, 14], [-W, -dh * 0.45]];
    for (let k = 1; k < 10; k++) {
      const a = Math.PI - (k / 10) * Math.PI;
      pts.push([Math.cos(a) * W, -dh * 0.45 - Math.sin(a) * dh * 0.55]);
    }
    pts.push([W, -dh * 0.45], [W, 14]);
    const dome = curve(pts);
    P.add(dome, lin(-W, -dh, W * 0.3, 0, [[0, STONE[1]], [0.45, STONE[2]], [1, STONE[3]]]), true, { lw: 1.4, lc: STONE[4] });
    // block courses following the dome's curve, joints offset per course
    for (let row = 0, y = -14; y > -dh + 20; y -= 30, row++) {
      const half = y > -dh * 0.45 ? W : Math.sqrt(Math.max(0, 1 - ((-y - dh * 0.45) / (dh * 0.55)) ** 2)) * W;
      P.stroke([[-half, y], [half, y]], rgba(STONE[4], 0.3), 1, { clip: dome });
      P.band(dome, [[-half, y + 2], [half, y + 2]], 2, rgba(STONE[0], 0.4));
      for (let x = -half + ((row % 2) * 30) + 30; x < half - 10; x += 60) P.stroke([[x, y], [x, y - 30]], rgba(STONE[4], 0.24), 1, { clip: dome });
    }
    // iron bands
    for (const y of [-dh * 0.3, -dh * 0.62]) {
      const half = y > -dh * 0.45 ? W : Math.sqrt(Math.max(0, 1 - ((-y - dh * 0.45) / (dh * 0.55)) ** 2)) * W;
      P.detail(rectP(-half, y - 4, half * 2, 8), lin(0, y - 4, 0, y + 4, [[0, IRON[1]], [1, IRON[3]]]), { clip: dome });
    }
    // the mouth: a heavy arch of red keystones over the dark
    const [m0, m1, mt] = FORGE.mouth;
    const mouth = soft([[m0, 14], [m0, mt + 60], [m0 + 20, mt + 12], [0, mt], [m1 - 20, mt + 12], [m1, mt + 60], [m1, 14]], 24);
    P.add(mouth, lin(0, mt, 0, 14, [[0, '#4e2e3a'], [1, '#2e1a26']]), true, { lw: 1.2, lc: STONE[4] });
    for (let k = 0; k <= 8; k++) {
      const a = Math.PI - (k / 8) * Math.PI;
      const cx = Math.cos(a) * (m1 + 10);
      const cy = mt + 60 - Math.sin(a) * 72;
      P.add(soft([[cx - 10, cy + 8], [cx - 9, cy - 9], [cx + 9, cy - 9], [cx + 10, cy + 8]], 4), lin(0, cy - 9, 0, cy + 8, [[0, RED[1]], [1, RED[3]]]), true, { lw: 0.9, lc: RED[4] });
    }
    // the grate at the mouth's floor
    P.add(soft([[m0 + 10, 4], [m0 + 10, -6], [m1 - 10, -6], [m1 - 10, 4]], 3), IRON[3], true, { lw: 0.9, lc: IRON[4] });
    // the nozzle's collar on the east side
    const [nx, ny] = FORGE.nozzle;
    P.add(soft([[nx - 10, ny - 14], [nx + 8, ny - 14], [nx + 8, ny + 14], [nx - 10, ny + 14]], 4), sideLit(nx - 10, nx + 8, IRON), true, { lw: 1, lc: IRON[4] });
  }, { out: STONE[4], lw: 1.4 });
}
// The chimney (its foot at 0,0 on the dome's shoulder, `len` tall up to the lookout): a tall column of soot-warm brick
// tapering a little, a brass collar under its lip, its top flat (the lookout ledge) with an iron rail.
export function chimneyPiece(len, w) {
  return piece(`ec:chimney:${len}:${w}`, [-w / 2 - 14, -len - 40, w / 2 + 14, 20], (P) => {
    const c = soft([[-w / 2 + 2, 20], [-w / 2 + 6, -len + 16], [w / 2 - 6, -len + 16], [w / 2 - 2, 20]], 4);
    P.add(c, lin(-w / 2, 0, w / 2, 0, [[0, RED[1]], [0.45, RED[2]], [1, RED[3]]]), true, { lw: 1.2, lc: RED[4] });
    for (let row = 0, y = 14; y > -len + 20; y -= 14, row++) {
      P.stroke([[-w / 2, y], [w / 2, y]], rgba(RED[4], 0.26), 0.9, { clip: c });
      for (let x = -w / 2 + (row % 2) * 14 + 14; x < w / 2; x += 28) P.stroke([[x, y], [x, y - 14]], rgba(RED[4], 0.2), 0.9, { clip: c });
    }
    // soot darkening the top under the collar, fading down
    P.detail(rectP(-w / 2 - 4, -len + 16, w + 8, 70), lin(0, -len + 16, 0, -len + 86, [[0, rgba('#5a3a40', 0.28)], [1, rgba('#5a3a40', 0)]]), { clip: c });
    P.add(soft([[-w / 2 - 6, -len + 18], [-w / 2 - 6, -len], [w / 2 + 6, -len], [w / 2 + 6, -len + 18]], 5), lin(0, -len, 0, -len + 18, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1.1, lc: BRASS[4] });
    // the rail round the lookout
    for (const x of [-w / 2 - 2, w / 2 + 2]) P.add(box(x - 2, -len - 30, 4, 30, 2), IRON[2], true, { lw: 0.8, lc: IRON[4] });
    P.stroke([[-w / 2 - 2, -len - 28], [w / 2 + 2, -len - 28]], IRON[3], 2.6);
    P.stroke([[-w / 2 - 2, -len - 14], [w / 2 + 2, -len - 14]], IRON[3], 1.8);
  }, { out: RED[4], lw: 1.2 });
}
// The roof terrace over the dome (its floor at 0,0, x0..x1 local): a plank deck on stout posts that stand on the dome,
// a rail along its back.
export function terracePiece(x0, x1, posts) {
  return piece(`ec:terrace:${x0}:${x1}:${posts.join(',')}`, [x0 - 10, -40, x1 + 10, Math.max(20, ...posts.map(([, len]) => len)) + 8], (P) => {
    for (const [x, len] of posts) P.add(box(x - 5, 0, 10, len, 3), sideLit(x - 5, x + 5, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(box(x0, -2, x1 - x0, 12, 4), vgrad(-2, 10, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    for (let x = x0 + 20; x < x1; x += 22) P.stroke([[x, 0], [x, 9]], rgba(WOOD[4], 0.3), 0.9);
    P.stroke([[x0 + 2, 0], [x1 - 2, 0]], rgba('#ffffff', 0.6), 1.2);
    for (let x = x0 + 8; x <= x1 - 4; x += 48) P.add(box(x - 2, -30, 4, 30, 2), sideLit(x - 2, x + 2, WOOD), true, { lw: 0.8, lc: WOOD[4] });
    P.add(box(x0 + 4, -32, x1 - x0 - 8, 5, 2), vgrad(-32, -27, WOOD), true, { lw: 0.9, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The bellows' frame (its feet at 0,0): two stout timber legs and a crossbeam the bellows hangs from, a lever arm.
export function bellowsFramePiece() {
  return piece('ec:bellows-frame', [-70, -200, 70, 12], (P) => {
    for (const x of [-52, 52]) P.add(box(x - 6, -186, 12, 198, 4), sideLit(x - 6, x + 6, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    P.add(box(-62, -194, 124, 14, 5), vgrad(-194, -180, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    for (const s of [-1, 1]) P.add(poly(ribbon([[s * 52, -150], [s * 20, -186]], () => 4)), sideLit(-50, 50, WOOD), true, { lw: 0.9, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 1.1 });
}
// The bellows (hung from its top at 0,0): a great pear-shaped pair of bellows hanging nose-down, its wooden front board
// with a brass flame inlaid, the leather pleats round it; `fill` 0 slack (the pleats sag out and droop: no wind to work
// it) .. 1 full (index.js eases it: twitching now and then, heaving once the wind is back). Its brass nozzle runs west
// from the tip into the dome's collar (FORGE.nozzle, BELLOWS.tip).
export const BELLOWS = { tip: 122, nozzle: -74 };
export function bellowsPiece(fill) {
  const f = Math.round(fill * 4) / 4;
  return piece(`ec:bellows:${f}`, [-96, -10, 76, 150], (P) => {
    const sag = 1 - f;
    const sp = 6 + f * 20;
    const T = BELLOWS.tip;
    const board = [[-34, 6], [34, 6], [40, 40], [28, 88], [9, T - 2], [-9, T - 2], [-28, 88], [-40, 40]];
    const leather = [[-38 - sp * 0.4, 4], [38 + sp * 0.4, 4], [44 + sp, 44 + sag * 10], [32 + sp * 0.7, 94 + sag * 14], [12, T + 2], [-12, T + 2], [-32 - sp * 0.7, 94 + sag * 14], [-44 - sp, 44 + sag * 10]];
    const bag = curve(leather);
    P.add(bag, lin(-50, 0, 40, 130, [[0, LEATHER[1]], [0.5, LEATHER[2]], [1, LEATHER[3]]]), true, { lw: 1.3, lc: LEATHER[4] });
    // the pleats between the board and the leather's edge, drooping the slacker it hangs
    for (let k = 1; k <= 3; k++) {
      const t = k / 4;
      const pts = board.slice(1, 5).map(([x, y], i) => [lerp(x, leather[i + 1][0], t), lerp(y, leather[i + 1][1], t) + sag * t * 6]);
      const ptsL = board.slice(4).concat([board[0]]).map(([x, y], i) => [lerp(x, leather[(i + 4) % 8][0], t), lerp(y, leather[(i + 4) % 8][1], t) + sag * t * 6]);
      for (const ln of [pts, ptsL]) P.stroke(ln, rgba(LEATHER[4], 0.3 + sag * 0.2), 1.4, { clip: bag });
    }
    // a stitched patch on the leather
    P.add(soft([[-44 - sp * 0.8, 52], [-34 - sp * 0.5, 48], [-32 - sp * 0.4, 64], [-42 - sp * 0.7, 68]], 3), LEATHER[1], true, { lw: 0.8, lc: LEATHER[4] });
    // the front board: oak, its grain, a brass flame inlaid
    const b = curve(board);
    P.add(b, lin(-40, 0, 30, T, [[0, WOOD[1]], [0.6, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1.2, lc: WOOD[4] });
    for (const dx of [-18, 0, 18]) P.stroke([[dx * 1.1, 12], [dx, 60], [dx * 0.4, T - 10]], rgba(WOOD[4], 0.22), 1, { clip: b });
    P.band(b, [[-30, 10], [30, 10]], 4, rgba('#ffffff', 0.25));
    P.add(curve([[0, 74], [-11, 60], [-4, 46], [0, 32], [4, 44], [11, 60]]), lin(0, 32, 0, 74, [[0, BRASS[0]], [1, BRASS[2]]]), true, { lw: 0.9, lc: BRASS[4] });
    // the iron rings it hangs by
    for (const x of [-22, 22]) P.add(soft([[x - 5, 6], [x - 5, -4], [x + 5, -4], [x + 5, 6]], 4), IRON[2], true, { lw: 0.9, lc: IRON[4] });
    // the nozzle from the tip, west into the dome
    P.add(poly(ribbon([[2, T - 4], [-24, T + 3], [BELLOWS.nozzle - 6, T + 4]], (u) => 8 - u * 3)), sideLit(BELLOWS.nozzle, 0, BRASS), true, { lw: 1, lc: BRASS[4] });
    P.add(soft([[-10, T - 12], [10, T - 12], [10, T + 4], [-10, T + 4]], 5), lin(0, T - 12, 0, T + 4, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4] });
  }, { out: LEATHER[4], lw: 1.3 });
}

// ---------- the working pieces ----------
// The stove: a beehive clay oven (its feet at 0,0), an arched fire mouth (live), a stew pot on a trivet in front (its
// lid rattles live).
export function stovePiece() {
  return piece('ec:stove', [-34, -70, 40, 12], (P) => {
    const oven = curve([[-30, 14], [-30, -20], [-20, -48], [0, -56], [20, -48], [30, -20], [30, 14]]);
    P.add(oven, lin(-30, -56, 20, 10, [[0, ROSE[1]], [0.5, ROSE[2]], [1, ROSE[3]]]), true, { lw: 1.2, lc: ROSE[4] });
    P.band(oven, [[-22, -10], [-16, -40], [-2, -50]], 6, rgba('#ffffff', 0.3));
    P.add(soft([[-12, 14], [-12, -16], [0, -24], [12, -16], [12, 14]], 8), lin(0, -24, 0, 14, [[0, '#5a3640'], [1, '#3a2230']]), true, { lw: 1, lc: ROSE[4] });
    P.add(box(-4, -66, 8, 14, 3), sideLit(-4, 4, ROSE), true, { lw: 0.9, lc: ROSE[4] });
  }, { out: ROSE[4], lw: 1.2 });
}
export function potPiece() {
  return piece('ec:pot', [-18, -26, 18, 12], (P) => {
    for (const x of [-12, 12]) P.stroke([[x, 10], [x * 0.6, -6]], IRON[3], 2);
    P.add(soft([[-14, -6], [14, -6], [12, -20], [-12, -20]], 6), lin(-14, 0, 14, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1, lc: IRON[4] });
  }, { out: IRON[4], lw: 1 });
}
export function lidPiece() {
  return piece('ec:lid', [-14, -8, 14, 2], (P) => {
    P.add(soft([[-13, 0], [-10, -5], [10, -5], [13, 0]], 4), lin(0, -5, 0, 0, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 0.9, lc: IRON[4] });
    P.add(box(-3, -8, 6, 4, 2), IRON[2], true, { lw: 0.8, lc: IRON[4] });
  }, { out: IRON[4], lw: 0.9 });
}
// The craft bench: a heavy smithing table (its feet at 0,0), a little anvil, a hammer resting, tongs, a whetstone.
export function benchPiece() {
  return piece('ec:bench', [-56, -66, 56, 12], (P) => {
    for (const x of [-40, 40]) P.add(box(x - 5, -36, 10, 48, 3), sideLit(x - 5, x + 5, WOOD), true, { lw: 1, lc: WOOD[4] });
    P.add(box(-50, -44, 100, 12, 4), vgrad(-44, -32, WOOD), true, { lw: 1.1, lc: WOOD[4] });
    P.add(box(-44, -14, 88, 6, 3), vgrad(-14, -8, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    P.add(soft([[-26, -44], [-30, -56], [8, -56], [12, -50], [2, -44]], 4), lin(0, -56, 0, -44, [[0, IRON[1]], [1, IRON[3]]]), true, { lw: 1, lc: IRON[4] });
    P.add(poly(ribbon([[18, -46], [40, -50]], () => 2.4)), sideLit(18, 40, WOOD), true, { lw: 0.7, lc: WOOD[4] });
    P.add(box(36, -56, 10, 12, 3), IRON[2], true, { lw: 0.8, lc: IRON[4] });
    P.add(soft([[-46, -46], [-38, -50], [-30, -46], [-38, -44]], 3), '#9ab0c4', true, { lw: 0.7, lc: '#5a6a80' });
  }, { out: WOOD[4], lw: 1 });
}
// The capsule machine's body (its feet at 0,0): a squat red-and-brass furnace of a machine, a flame crest, its crank;
// the globe on top is drawn live (gacha.js drawGlobe).
export const GACHA = { globe: -78, r: 26 };
export function gachaPiece() {
  return piece('ec:gacha', [-36, -108, 36, 12], (P) => {
    const b = soft([[-28, 12], [-30, -50], [30, -50], [28, 12]], 8);
    P.add(b, lin(-30, 0, 30, 0, [[0, CLOTH[1]], [0.5, CLOTH[2]], [1, CLOTH[3]]]), true, { lw: 1.2, lc: CLOTH[3] });
    P.add(soft([[-32, -48], [-32, -58], [32, -58], [32, -48]], 4), lin(0, -58, 0, -48, [[0, BRASS[1]], [1, BRASS[3]]]), true, { lw: 1, lc: BRASS[4] });
    P.add(soft([[-12, -10], [-12, -24], [12, -24], [12, -10]], 4), '#4a2a34', true, { lw: 0.9, lc: CLOTH[3] });
    P.add(curve([[0, -44], [7, -36], [6, -30], [0, -28], [-6, -30], [-7, -36]]), lin(0, -44, 0, -28, [[0, '#fff2a8'], [1, '#ffa040']]), true, { lw: 0.8, lc: '#c8702e' });
    P.add(ell(22, -20, 6, 6), BRASS[2], true, { lw: 0.9, lc: BRASS[4] });
    P.stroke([[22, -20], [30, -26]], IRON[3], 2.4);
  }, { out: CLOTH[3], lw: 1.2 });
}

// ---------- climbs and lights ----------
// A wooden ladder (its top at 0,0, `len` long), its rails running on below the floor so it can be planted.
export function ladderPiece(len) {
  return piece(`ec:ladder:${len}`, [-14, -12, 14, len + 8], (P) => {
    for (const x of [-9, 9]) P.add(box(x - 2.5, -10, 5, len + 16, 2), sideLit(x - 2.5, x + 2.5, WOOD), true, { lw: 0.9, lc: WOOD[4] });
    for (let y = 8; y < len; y += 18) P.add(box(-10, y - 2, 20, 5, 2), vgrad(y - 2, y + 3, WOOD), true, { lw: 0.8, lc: WOOD[4] });
  }, { out: WOOD[4], lw: 0.9 });
}
// A lantern on a bracket (hung by its ring at 0,0); its light is live.
export function lanternPiece() {
  return piece('ec:lantern', [-12, -6, 12, 34], (P) => {
    P.stroke([[0, 0], [0, 6]], IRON[3], 1.4);
    P.add(soft([[-8, 6], [8, 6], [10, 12], [-10, 12]], 3), IRON[2], true, { lw: 0.8, lc: IRON[4] });
    P.add(soft([[-8, 12], [8, 12], [7, 28], [-7, 28]], 4), lin(0, 12, 0, 28, [[0, '#fff2c0'], [1, '#ffc070']]), true, { lw: 0.9, lc: IRON[4] });
    P.stroke([[0, 12], [0, 28]], IRON[3], 1);
    P.add(soft([[-9, 28], [9, 28], [7, 33], [-7, 33]], 3), IRON[3], true, { lw: 0.8, lc: IRON[4] });
  }, { out: IRON[4], lw: 0.9 });
}
export function bracketPiece(side) {
  return piece(`ec:bracket:${side}`, [-30, -12, 30, 12], (P) => {
    P.add(poly(ribbon([[0, 0], [side * 14, -2], [side * 26, 0]], () => 2)), IRON[3], true, { lw: 0.8, lc: IRON[4] });
    P.stroke([[side * 4, 0], [side * 18, -1], [side * 20, 8]], IRON[3], 1.2);
  }, { out: IRON[4], lw: 0.8 });
}

// ---------- the roads ----------
// The road down to Windy Canyon (its post's foot at 0,0): a signpost of weathered red planks, a little cairn.
export function canyonRoadPiece() {
  return piece(`ec:canyonroad:${F()}`, [-30, -112, 104, 12], (P) => {
    P.add(box(-4, -100, 8, 112, 3), sideLit(-4, 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    letterSign(P, 44, -82, '← Windy Canyon', 'ecRoad', 84);
    for (const [x, y, s] of [[64, 0, 13], [70, -18, 9], [66, -30, 6]]) P.add(soft([[x - s * 1.3, y + 4], [x - s, y - s], [x + s, y - s * 1.1], [x + s * 1.3, y + 4]], s), lin(0, y - s, 0, y + 4, [[0, RED[1]], [1, RED[3]]]), true, { lw: 1, lc: RED[4] });
  }, { out: WOOD[4], lw: 1 });
}
// The road to Moonlit Ridge (its post's foot at 0,0): a post with a violet lantern and its plank pointing east.
export function ridgeRoadPiece() {
  return piece(`ec:ridgeroad:${F()}`, [-104, -140, 30, 12], (P) => {
    P.add(box(-4, -124, 8, 136, 3), sideLit(-4, 4, WOOD), true, { lw: 1, lc: WOOD[4] });
    letterSign(P, -44, -82, 'Moonlit Ridge →', 'ecRoad', 84);
    P.add(poly(ribbon([[0, -120], [-16, -122], [-22, -118]], () => 2)), IRON[3], true, { lw: 0.8, lc: IRON[4] });
  }, { out: WOOD[4], lw: 1 });
}
