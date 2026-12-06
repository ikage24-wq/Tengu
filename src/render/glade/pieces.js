// Whispering Glade's pieces (index.js places them where layout.js says), every one drawn new for the Glade (the player,
// 2026-12-06: "never reuse props and drawings for now, always create new hd ones"): the seat rows' stone steps and their
// flower chairs, the stalls' and lawn's turf, the orchestra pit's stone lip and its drowned music stand, the root stage,
// the stage tree (trunk, roots, drooping crown), the leaf curtains, the catwalk and its posts, the royal box with the
// fairies' hoard, the dress circle, the box office, the billboard, the tissue boxes, the lawn's flowers, the footlights,
// the lantern, the cords, the ladder, the fog machine, the doors and each gathering spot's place. Each is painted once
// (bossart/kit.js pieces), at the softer standard: thin soft outlines in each thing's own tone (never near-black), no
// blob rows, small detail without outlines. `sing` (after Chapter 3) brightens what the glade's mood touches.
import { TAU, lerp, cr, poly, ell, lin, rad, rgba, mixHex, ribbon, piece } from '../bossart/kit.js';
import { rng, rect } from '../sproutvillage/ground.js';
import { letterSign, letterWords, lettersReady } from '../lettering.js';

// A shape with soft corners that never overshoots (2026-12-06, the player on the first build: "so many sharp edges
// and cropped pixels"). The curve helper cr() passes a spline through every point, so a box drawn through it bulged,
// thin parts looped past their ends and got cut off at the piece's edge, and small leaves came out as pointed
// diamonds. Here each corner is rounded inside its own two edges: boxes and boards (up to 7 points) get corners a
// third of their shorter edge (at most 16 px); many-pointed shapes (8 and up) and anything tiny are rounded all the
// way, edge middle to edge middle, into one smooth curve. `r` sets the corners' most.
export function soft(pts, r = null) {
  const N = pts.length;
  const p = new Path2D();
  const corner = (i) => {
    const [ax, ay] = pts[(i - 1 + N) % N];
    const [bx, by] = pts[i];
    const [cx, cy] = pts[(i + 1) % N];
    const d1 = Math.hypot(ax - bx, ay - by) || 1;
    const d2 = Math.hypot(cx - bx, cy - by) || 1;
    const e = Math.min(d1, d2);
    const full = N >= 8 || e < 10;
    const rr = Math.min(full ? e * 0.5 : Math.min(16, e * 0.34), r ?? Infinity, d1 * 0.5, d2 * 0.5);
    return [[bx + ((ax - bx) / d1) * rr, by + ((ay - by) / d1) * rr], [bx, by], [bx + ((cx - bx) / d2) * rr, by + ((cy - by) / d2) * rr]];
  };
  const cs = pts.map((_, i) => corner(i));
  p.moveTo(...cs[0][0]);
  for (const [a, b, c] of cs) {
    p.lineTo(...a);
    p.quadraticCurveTo(b[0], b[1], c[0], c[1]);
  }
  p.closePath();
  return p;
}

// the glade's own colours (pale and blue while it weeps)
export const STONE = ['#f6f2fa', '#ddd5ea', '#c2b8d2', '#9e92b4', '#786c90'];
export const MOSS = ['#eef8e6', '#cce8c4', '#a2d2aa', '#78b494', '#568e7c'];
export const LEAF = ['#f0faf8', '#d2eaec', '#aad4da', '#84b8c6', '#628fa8'];
export const LEAF_SING = ['#f4fce8', '#d8f0c0', '#ace08e', '#7ec27a', '#58a06a'];
export const BARK = ['#f2e8e2', '#d8c8c0', '#b4a49e', '#8e7e7c', '#685a5c'];
export const ROOT = ['#f4dcc4', '#d6b294', '#ae8a74', '#84685e', '#604c4c'];
export const WOOD = ['#fff4e6', '#eed6ba', '#cca88a', '#9e7e6a', '#725a56'];
export const VELVET = ['#ffe6f0', '#f6b0c8', '#da82a6', '#ac5e84', '#7c4262'];
export const GOLD = ['#fff6c8', '#f6dc8a', '#dcb460', '#a88444'];
export const SOIL = ['#c6a690', '#a88674', '#866a62', '#66504e'];
// (the glade's ink: a soft lilac grey, never near-black)
export const INK = '#7a6a84';
const F = () => (lettersReady() ? 'f' : 'n');
// (the stage tree's trunk and crown are one tree to the shape check: its boughs lie over its own leaves)
const tree = (pc) => ((pc.family = 'gl:tree'), pc);
const leafOf = (sing) => (sing ? LEAF_SING : LEAF);

// ---------- the ground ----------
// The earth under the whole map: soil under the terrain line, the seat rows' stone steps (each row's block of lavender
// stone, soft courses, moss along its top edge), the stalls' and lawn's turf, roots and pebbles in the soil.
// `top(x)` is the terrain's height, `seats` the rows, `stage` the stage stretch (the stage paints its own block).
export function earthPiece(x0, x1, bottom, terrain, seats, stage, gy) {
  return piece(`gl:earth:${x0}:${x1}:${bottom}:${JSON.stringify(terrain)}:${F()}`, [x0 - 6, Math.min(...terrain.map(([, y]) => y)) - 30, x1 + 6, bottom + 2], (P) => {
    const r = rng(x0 + 33);
    const groundAt = (x) => {
      for (let i = 1; i < terrain.length; i++) if (x <= terrain[i][0]) return terrain[i - 1][0] === terrain[i][0] ? Math.min(terrain[i - 1][1], terrain[i][1]) : terrain[i - 1][1] + ((terrain[i][1] - terrain[i - 1][1]) * (x - terrain[i - 1][0])) / (terrain[i][0] - terrain[i - 1][0] || 1);
      return terrain[terrain.length - 1][1];
    };
    // the soil: its own outline along the floors only
    const top = [];
    for (let x = x0 - 5; x <= x1 + 5; x += 4) top.push([x, groundAt(x)]);
    const land = poly([...top, [x1 + 5, bottom], [x0 - 5, bottom]]);
    P.add(land, lin(0, gy - 60, 0, bottom, [[0, SOIL[0]], [0.25, SOIL[1]], [1, SOIL[3]]]), false);
    // the seat rows: each a block of stone from its top down to the floor, its courses, a moss lip
    for (const [a, b, y] of seats) {
      if (b < x0 - 10 || a > x1 + 10) continue;
      const blk = soft([[a - 1, y + 2], [a + 6, y - 1], [b - 6, y - 1], [b + 1, y + 3], [b + 1, gy + 40], [a - 1, gy + 40]]);
      P.add(blk, lin(a, y, a + 30, gy, [[0, STONE[1]], [0.35, STONE[2]], [1, mixHex(STONE[3], SOIL[2], 0.4)]]), true, { lw: 1.1, lc: STONE[4] });
      // the courses of stone: soft joints, staggered
      for (let k = 0, yy = y + 26; yy < gy + 30; k++, yy += 28) {
        P.stroke(cr([[a + 4, yy], [lerp(a, b, 0.5), yy + 1.5], [b - 4, yy - 0.5]], false, 4), rgba(STONE[4], 0.22), 1.1);
        for (let x = a + (k % 2 ? 26 : 50); x < b - 10; x += 64) P.stroke([[x, yy - 27], [x + 1, yy - 2]], rgba(STONE[4], 0.16), 1);
      }
      // the step's lit edge, then the moss lip along its top with a few drapes over the edge
      P.band(blk, [[a, y + 3], [b, y + 3]], 3, rgba('#ffffff', 0.5));
      const lip = soft([[a - 2, y + 1], [a + 10, y - 3], [b - 10, y - 3], [b + 3, y + 1], [b + 3, y + 7], [lerp(a, b, 0.5), y + 9], [a - 2, y + 6]]);
      P.add(lip, lin(0, y - 4, 0, y + 9, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
      // (keyed by the row, not the strip, so both strips either side of a seam paint the same drapes)
      const rd = rng(a * 7 + y);
      for (let x = a + 18 + rd() * 20; x < b - 12; x += 34 + rd() * 30) {
        const len = 8 + rd() * 14;
        P.add(poly(ribbon([[x, y + 5], [x + 1, y + 5 + len * 0.6], [x - 1, y + 5 + len]], (u) => 5 * (1 - u * 0.7))), MOSS[2], true, { lw: 0.7, lc: MOSS[4] });
      }
      // the east face, where the row steps down: a darker side, lit at its corner
      P.band(blk, [[b - 3, y + 6], [b - 3, gy + 30]], 6, rgba(STONE[4], 0.25));
      seatFace(P, a, b, y, gy, rng(a * 3 + y));
    }
    // turf along the floors (stalls, lawn, the pit's banks): a soft grass band, its light edge, strata under it
    for (const [ta, tb] of runs(terrain, seats, stage, gy)) {
      if (tb < x0 - 10 || ta > x1 + 10) continue;
      const t = [];
      for (let x = Math.max(ta, x0 - 5); x <= Math.min(tb, x1 + 5); x += 4) t.push([x, groundAt(x)]);
      if (t.length < 2) continue;
      P.band(land, t.map(([x, y]) => [x, y + 5]), 12, MOSS[2]);
      P.band(land, t.map(([x, y]) => [x, y + 1]), 4, rgba(MOSS[0], 0.85));
      P.band(land, t.map(([x, y]) => [x, y + 13]), 3, rgba(MOSS[4], 0.3));
    }
    for (let i = 0; i < 4; i++) P.band(land, top.map(([x, y]) => [x, Math.max(y, gy) + 34 + i * 24 + Math.sin(x / 90 + i) * 5]), 5 - i, rgba(i % 2 ? '#5a4454' : '#d8bca8', 0.13));
    for (let i = 0; i < (x1 - x0) / 120; i++) {
      // (kept inside the strip: a streak running past its edge would be cut off there)
      const x = x0 + r() * (x1 - x0 - 80);
      const y = Math.max(groundAt(x), gy) + 28 + r() * 60;
      P.stroke(cr([[x, y], [x + 18 + r() * 20, y + 6 + r() * 10], [x + 40 + r() * 26, y + 3]], false, 4), rgba('#d8bca8', 0.32), 2);
      P.detail(ell(x + r() * 40, y + 30 + r() * 40, 3, 2, r() - 0.5), rgba('#5a4454', 0.28));
    }
  }, { out: INK, lw: 1 });
}
// The face of a seat row's stone, so no wall stands plain: arched niches cut into it (a candle, a pot of bluebells, a
// stack of old playbills, a box of tissues in each), old playbills of past readings pasted between them, ivy hanging
// from the moss lip. A tall face gets two tiers of niches.
const NICHE_THINGS = ['candle', 'bells', 'bills', 'tissues'];
// (the Ode's part number comes from where its bill is pasted, so no two bills ever read the same; all older than
// tonight's part 47 on the billboard)
const BILLS = ['Ode to a Damp Leaf (part #)', 'Sonnet for a Wet Sock', 'Elegy for a Lost Acorn', 'Why Is the Moon So Far', 'Haiku for a Puddle'];
function seatFace(P, a, b, y, gy, r) {
  const face = gy - y;
  if (face < 90) return;
  const tiers = face > 250 ? [y + face * 0.3, y + face * 0.68] : [y + face * 0.5];
  let n = Math.round(a / 40);
  // what's set into or pasted on the face ([x0, x1, top]): the ivy stops above them, never lying across one
  const taken = [];
  for (const [ti, cy] of tiers.entries()) {
    const count = Math.max(1, Math.floor((b - a - 40) / 150));
    for (let i = 0; i < count; i++) {
      const cx = a + ((b - a) * (i + 0.5 + (ti % 2) * 0.25)) / (count + (ti % 2) * 0.5) + (r() - 0.5) * 20;
      if (cx < a + 30 || cx > b - 30) continue;
      // the niche: an arched recess, its sill, a soft shadow inside
      const nb = cy + 26;
      const arch = soft([[cx - 18, nb], [cx - 18, cy - 10], [cx - 10, cy - 24], [cx, cy - 28], [cx + 10, cy - 24], [cx + 18, cy - 10], [cx + 18, nb]]);
      P.add(arch, lin(0, cy - 28, 0, nb, [[0, mixHex(STONE[3], '#6a5a80', 0.35)], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
      taken.push([cx - 22, cx + 22, cy - 28]);
      P.detail(soft([[cx - 18, cy - 10], [cx - 10, cy - 24], [cx, cy - 28], [cx + 10, cy - 24], [cx + 18, cy - 10], [cx + 14, cy - 6], [cx, cy - 20], [cx - 14, cy - 6]]), rgba('#4a3a5a', 0.18), { clip: arch });
      P.add(soft([[cx - 22, nb], [cx + 22, nb], [cx + 20, nb + 5], [cx - 20, nb + 5]]), STONE[1], true, { lw: 0.9, lc: STONE[4] });
      const what = NICHE_THINGS[n++ % NICHE_THINGS.length];
      if (what === 'candle') {
        P.add(soft([[cx - 4, nb], [cx - 4, nb - 14], [cx + 4, nb - 14], [cx + 4, nb]]), lin(cx - 4, 0, cx + 4, 0, [[0, '#fffaf0'], [1, '#eedcc8']]), true, { lw: 0.7, lc: '#b8a090' });
        P.detail(soft([[cx - 4, nb - 14], [cx - 2, nb - 11], [cx, nb - 14]]), '#fffaf0');
        P.add(soft([[cx, nb - 24], [cx + 3, nb - 18], [cx, nb - 15], [cx - 3, nb - 18]]), lin(0, nb - 24, 0, nb - 15, [[0, '#fff6c8'], [1, '#ffc078']]), true, { lw: 0.5, lc: '#d8905a' });
        P.detail(ell(cx, cy - 4, 14, 14), rgba('#fff2c8', 0.18), { clip: arch });
      } else if (what === 'bells') {
        P.add(soft([[cx - 7, nb], [cx - 8, nb - 10], [cx + 8, nb - 10], [cx + 7, nb]]), lin(0, nb - 10, 0, nb, [[0, VELVET[1]], [1, VELVET[2]]]), true, { lw: 0.7, lc: VELVET[4] });
        for (const [dx, h] of [[-4, 16], [1, 20], [5, 14]]) {
          P.stroke(cr([[cx + dx, nb - 10], [cx + dx + 1, nb - 10 - h * 0.7], [cx + dx + 4, nb - 10 - h]], false, 3), MOSS[3], 1.1);
          P.add(soft([[cx + dx + 2, nb - 10 - h], [cx + dx + 5, nb - 12 - h], [cx + dx + 7, nb - 9 - h], [cx + dx + 4, nb - 6 - h]]), '#c8d8f6', true, { lw: 0.5, lc: '#8aa0d0' });
        }
      } else if (what === 'bills') {
        for (let k = 0; k < 3; k++) P.add(soft([[cx - 10 + k, nb - k * 3], [cx + 10 - k, nb - k * 3 - 0.5], [cx + 10 - k, nb - k * 3 - 3], [cx - 10 + k, nb - k * 3 - 3]]), ['#f4f0fc', '#fff4e8', '#eef4fc'][k], true, { lw: 0.6, lc: '#a8a0b8' });
        P.add(soft([[cx - 3, nb - 9], [cx + 3, nb - 9], [cx + 2, nb - 17], [cx - 2, nb - 17]]), '#ffffff', true, { lw: 0.6, lc: '#a8a0b8' });
      } else {
        P.add(soft([[cx - 9, nb], [cx - 9, nb - 9], [cx + 9, nb - 9], [cx + 9, nb]]), lin(0, nb - 9, 0, nb, [[0, '#e8f0fd'], [1, '#c0d4f0']]), true, { lw: 0.7, lc: '#8aa4c8' });
        P.add(soft([[cx - 1, nb - 9], [cx - 3, nb - 14], [cx + 1, nb - 18], [cx + 3, nb - 13], [cx + 2, nb - 9]]), '#ffffff', true, { lw: 0.5, lc: '#a8a0b8' });
      }
      // an old playbill pasted on the stone beside it, its corner curling
      if (i < count - 1 || count === 1) {
        const px = cx + (b - a) / (count + 1) * 0.5 + 6;
        if (px < b - 40) {
          const tl = (r() - 0.5) * 0.12;
          const pw = 60;
          const ph = 30;
          const py = cy - 8;
          taken.push([px - pw / 2, px + pw / 2, py - ph / 2 - 2]);
          const pts = [[px - pw / 2, py - ph / 2], [px + pw / 2, py - ph / 2 + tl * 20], [px + pw / 2, py + ph / 2 + tl * 20], [px - pw / 2 + 6, py + ph / 2], [px - pw / 2, py + ph / 2 - 6]];
          P.add(poly(pts), lin(0, py - ph / 2, 0, py + ph / 2, [[0, '#fbf6ee'], [1, '#e8e0ec']]), true, { lw: 0.7, lc: '#b0a4b8' });
          P.add(poly([[px - pw / 2, py + ph / 2 - 6], [px - pw / 2 + 6, py + ph / 2], [px - pw / 2 + 5, py + ph / 2 - 5]]), '#d8d0e0', true, { lw: 0.5, lc: '#b0a4b8' });
          P.detail(ell(px, py - ph / 2 + 2, 1.6, 1.6), '#c88aa8');
          const [title, part] = BILLS[(n + ti) % BILLS.length].replace('#', String(2 + ((Math.round(px) * 13) % 44))).split(' (');
          letterWords(P, px, py - 5, 'a reading', 'playtiny');
          letterWords(P, px, py + 3, title, 'playbill', pw - 10);
          if (part) letterWords(P, px, py + 10, `(${part}`, 'playtiny');
        }
      }
    }
  }
  // ivy hanging from the lip down the face, here and there
  for (let x = a + 40 + r() * 60; x < b - 30; x += 130 + r() * 90) {
    let len = Math.min(face - 30, 40 + r() * 70);
    for (const [t0, t1, tt] of taken) if (x + 10 > t0 && x - 10 < t1) len = Math.min(len, tt - 8 - y);
    if (len < 22) continue;
    const line = cr([[x, y + 4], [x + 3, y + len * 0.5], [x - 2, y + len]], false, 5);
    P.stroke(line, MOSS[4], 1.4);
    for (let i = 2; i < line.length; i += 3) {
      const [lx, ly] = line[i];
      const s = i % 2 ? 1 : -1;
      P.add(soft([[lx, ly], [lx + s * 6, ly - 2], [lx + s * 7, ly + 3], [lx + s * 2, ly + 4]]), MOSS[2], true, { lw: 0.6, lc: MOSS[4] });
    }
  }
}

// the floor stretches that are turf (not seats, not the stage)
function runs(terrain, seats, stage, gy) {
  const out = [];
  for (let i = 1; i < terrain.length; i++) {
    const [ax, ay] = terrain[i - 1];
    const [bx, by] = terrain[i];
    if (bx <= ax) continue;
    if (seats.some(([a, b, y]) => ax >= a && bx <= b && ay === y)) continue;
    if (stage && ax >= stage[0] && bx <= stage[1] && ay === stage[2]) continue;
    out.push([ax, bx]);
  }
  // join neighbours into runs
  const j = [];
  for (const [a, b] of out) if (j.length && Math.abs(j[j.length - 1][1] - a) < 1) j[j.length - 1][1] = b; else j.push([a, b]);
  return j;
}

// A flower chair on a seat row: a big pale blossom cup facing the stage (east), a petal back on its west side, on a
// short stem; `sing` opens it a little and warms its colour.
export function flowerChairPiece(seed, sing) {
  return piece(`gl:chair:${seed}:${sing ? 1 : 0}`, [-26, -50, 24, 14], (P) => {
    const r = rng(seed);
    const c = [['#fbf2ff', '#e6d2f4', '#c4a8dc', '#9a7cb8'], ['#f4f8ff', '#d6e4f8', '#acc4e8', '#7e98c4'], ['#fff4f6', '#f4d4e0', '#dca8c0', '#b07a98']][seed % 3];
    const pal = sing ? c.map((x) => mixHex(x, '#ffe8c8', 0.18)) : c;
    // the stem and a leaf
    P.add(poly(ribbon([[0, 0], [1, -8], [0, -16]], () => 4)), MOSS[3], true, { lw: 0.8, lc: MOSS[4] });
    // a little moss mound at its foot (one outline with the stem), its sides running on down into the row: index.js plants
    // it, cutting it at the floor line, so it grows out of the moss instead of sitting on it
    P.add(soft([[-9, 12], [-8, -1], [-5, -4], [0, -5], [5, -4], [8, -1], [9, 12]]), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
    P.add(soft([[1, -6], [12, -12], [16, -7], [6, -3]]), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
    // the back petal (west), tall and rounded, leaning back a little more while sad
    const lean = sing ? 0 : 3;
    const back = soft([[-4, -21], [-20 - lean, -26], [-22 - lean, -42], [-14 - lean, -48], [-6, -38], [-2, -20]]);
    P.add(back, lin(-20, -46, -4, -16, [[0, pal[0]], [0.6, pal[1]], [1, pal[2]]]), true, { lw: 1, lc: pal[3] });
    P.stroke(cr([[-6, -20], [-13 - lean, -32], [-14 - lean, -42]], false, 4), rgba(pal[3], 0.3), 1);
    // the seat cup
    const cup = soft([[-12, -24], [-6, -17], [6, -16], [14, -21], [12, -28], [0, -26], [-10, -30]]);
    P.add(cup, lin(0, -30, 0, -16, [[0, pal[0]], [1, pal[2]]]), true, { lw: 1, lc: pal[3] });
    P.detail(ell(0, -26, 10, 2.4), rgba(pal[3], 0.25));
    // the front petal curling (east), a dewdrop on it
    P.add(soft([[8, -20], [18, -28], [20, -22], [12, -17]]), pal[1], true, { lw: 0.9, lc: pal[3] });
    if (!sing && r() < 0.7) P.add(ell(17, -22, 1.6, 2.2), rgba('#e8f6ff', 0.9), true, { lw: 0.5, lc: '#9ab8d8' });
  }, { out: INK, lw: 1 });
}

// ---------- the orchestra pit ----------
// Its stone lip either side (where the stalls' floor drops into the water) and, half sunk in it, a music stand with
// a sheet of music still on it (the sheet's soggy).
export function pitPiece(x1, x2, water, bed, gy) {
  return piece(`gl:pit:${x1}:${x2}:${water}:${bed}`, [x1 - 50, gy - 60, x2 + 50, bed + 12], (P) => {
    for (const [x, s] of [[x1, 1], [x2, -1]]) {
      // the bank: round mossy stones sitting along the floor's edge and stepping down into the water (reaching at
      // most layout.js PIT_BANK onto the floor, so the stage's toe never lies over them)
      for (const [dx, dy, rx, ry] of [[-s * 11, -1, 13, 8], [s * 4, 7, 11, 8], [s * 16, 19, 9, 7]]) {
        const st = ell(x + dx, gy + dy, rx, ry);
        P.add(st, lin(0, gy + dy - ry, 0, gy + dy + ry, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 1, lc: STONE[4] });
        P.band(st, [[x + dx - rx * 0.6, gy + dy - ry * 0.55], [x + dx + rx * 0.4, gy + dy - ry * 0.7]], 2, rgba('#ffffff', 0.5));
        P.detail(ell(x + dx - rx * 0.2, gy + dy - ry * 0.75, rx * 0.6, 2.4), MOSS[2], { clip: st });
      }
      // reeds at the bank
      for (let k = 0; k < 4; k++) {
        const rx = x - s * (6 + k * 5);
        const h = 18 + ((k * 7) % 4) * 6;
        P.stroke(cr([[rx, gy + 2], [rx - s * 2, gy - h * 0.5], [rx - s * 4, gy - h]], false, 4), k % 2 ? MOSS[3] : MOSS[4], 2);
      }
    }
    // the music stand, tipped a little, sunk to its middle; its sheet of music
    // (a slim brass pole leaning out of the water, a little wooden desk on top, the soggy sheet of music on it)
    const mx = lerp(x1, x2, 0.62);
    P.add(poly(ribbon([[mx + 6, water + 4], [mx + 2, water - 22], [mx - 2, water - 44]], () => 2.4)), GOLD[2], true, { lw: 0.8, lc: GOLD[3] });
    P.add(ell(mx + 6, water + 2, 7, 2), rgba('#ffffff', 0.5), false);
    const desk = soft([[mx - 20, water - 46], [mx + 16, water - 40], [mx + 15, water - 35], [mx - 21, water - 41]], 2);
    P.add(desk, lin(0, water - 46, 0, water - 35, [[0, WOOD[2]], [1, WOOD[3]]]), true, { lw: 0.9, lc: WOOD[4] });
    const sheet = soft([[mx - 17, water - 66], [mx + 13, water - 61], [mx + 13, water - 42], [mx - 18, water - 47]], 2);
    P.add(sheet, lin(0, water - 66, 0, water - 42, [[0, '#fbf8f2'], [1, '#e2dcec']]), true, { lw: 0.8, lc: '#a89ab8' });
    for (let k = 0; k < 4; k++) P.stroke([[mx - 14, water - 61 + k * 4], [mx + 10, water - 57 + k * 4]], rgba('#7a8ab8', 0.45), 0.6);
    for (const [dx, k] of [[-9, 0], [-2, 2], [5, 1]]) {
      P.detail(ell(mx + dx, water - 59 + k * 4, 1.8, 1.3, -0.3), rgba('#5a6a9a', 0.7));
      P.stroke([[mx + dx + 1.5, water - 59 + k * 4], [mx + dx + 1.5, water - 66 + k * 4]], rgba('#5a6a9a', 0.7), 0.6);
    }
    P.detail(ell(mx - 6, water - 50, 6, 3), rgba('#9ab8e0', 0.35), { clip: sheet });
    // lily pads
    for (const [u, s] of [[0.22, 1], [0.4, 0.75], [0.86, 0.9]]) {
      const x = lerp(x1, x2, u);
      P.add(soft([[x - 13 * s, water + 1], [x, water - 3 * s], [x + 13 * s, water + 1], [x + 2, water + 3], [x, water]]), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
    }
  }, { out: INK, lw: 1 });
}
// A sheet of music floating on the pit (drawn bobbing by index.js).
export function sheetPiece() {
  return piece('gl:sheet', [-12, -4, 12, 4], (P) => {
    P.add(poly([[-10, -2], [10, -3], [11, 2], [-9, 3]]), lin(0, -3, 0, 3, [[0, '#fbf8f2'], [1, '#e0d8ea']]), true, { lw: 0.7, lc: '#a89ab8' });
    for (let k = 0; k < 2; k++) P.stroke([[-7, -1 + k * 2], [7, -1.4 + k * 2]], rgba('#7a8ab8', 0.45), 0.5);
  }, { out: INK, lw: 0.8 });
}

// ---------- the stage ----------
// The root stage: a low mound of great old roots grown together, rising from the floor (its walls the terrain's) and
// spreading softly onto it at both ends; its front three long roots lying one over another, each with its own lit
// top; its top a polished deck of root wood with a soft front lip.
// `toes` how far each foot reaches out over the floor (layout.js works them out: never over the pit's bank); each foot
// ends in a blunt rounded nose sunk into the floor, never a thin flat point.
export function stagePiece(a, b, y, gy, toes = [56, 56]) {
  const [tw, te] = toes.map(Math.round);
  return piece(`gl:stage:${a}:${b}:${y}:${tw}:${te}`, [a - tw - 12, y - 12, b + te + 12, gy + 36], (P) => {
    const r = rng(a + 7);
    const foot = (x, s, t) => [[x - s * t, gy + 8], [x - s * (t + 1), gy - 6], [x - s * (t * 0.6 + 2), gy - 15], [x - s * Math.min(t * 0.25 + 4, 10), gy - 24]];
    const W = foot(a, 1, tw);
    const E = foot(b, -1, te);
    const body = soft([...W.slice(1), [a - 6, y + 30], [a + 6, y + 4], [b - 6, y + 4], [b + 6, y + 30], ...E.slice(1).reverse(), E[0], W[0]]);
    P.add(body, lin(0, y, 0, gy + 20, [[0, ROOT[1]], [0.5, ROOT[2]], [1, ROOT[3]]]), true, { lw: 1.2, lc: ROOT[4] });
    // three long roots across its front, each a soft rope with a gentle wave, lying one over the next
    for (let k = 0; k < 3; k++) {
      const yk = lerp(y + 22, gy - 4, (k + 0.5) / 3);
      const ph = r() * 6;
      const line = [];
      // (from past one toe to past the other: their tapered ends are cut off by the body, never a streak to a point)
      for (let x = a - tw - 50 - k * 6; x <= b + te + 50 + k * 6; x += 40) line.push([x, yk + Math.sin(x / 90 + ph) * 4]);
      const w = 16 - k * 2;
      const rope = poly(ribbon(line, (u) => w * Math.min(1, u * 8, (1 - u) * 8)));
      P.add(rope, lin(0, yk - w / 2, 0, yk + w / 2, [[0, ROOT[0]], [0.5, ROOT[1]], [1, ROOT[2]]]), true, { lw: 0.9, lc: ROOT[3], clip: body, lineClip: body });
      P.band(rope, line.map(([px, py]) => [px, py - w * 0.22]), w * 0.2, rgba('#ffffff', 0.35), { clip: body });
      // a knot here and there
      for (let x = a + 60 + r() * 80; x < b - 40; x += 170 + r() * 120) P.add(ell(x, yk + Math.sin(x / 90 + ph) * 4, 7, 5), ROOT[1], true, { lw: 0.7, lc: ROOT[3], clip: body, lineClip: body });
    }
    // the deck: polished root wood, its grain, a lit front lip
    const deck = soft([[a + 2, y - 2], [b - 2, y - 2], [b - 2, y + 12], [a + 2, y + 12]], 6);
    P.add(deck, lin(0, y - 2, 0, y + 12, [[0, mixHex(ROOT[0], '#ffffff', 0.3)], [0.5, ROOT[1]], [1, ROOT[2]]]), true, { lw: 1, lc: ROOT[4] });
    for (let k = 0; k < 2; k++) P.stroke(cr([[a + 20, y + 4 + k * 4], [lerp(a, b, 0.4), y + 5 + k * 4], [b - 30, y + 4 + k * 4]], false, 4), rgba(ROOT[3], 0.2), 0.8);
    P.band(deck, [[a + 6, y], [b - 6, y]], 2.4, rgba('#ffffff', 0.6));
  }, { out: INK, lw: 1.2 });
}

// ---------- the stage tree ----------
// Its trunk from the stage up into the crown, pale bark, roots spreading over the stage round the backstage door's
// hollow at its foot. `h` from the stage to the crown's base.
// `fork` [span, up, off]: the two boughs the royal box rests on grow out of the trunk's top as one fork (one outline
// with it, never two rods laid across it), reaching `span` either side of `off` and ending `up` above the stage, under
// the box's bowed front, which covers their ends.
export function trunkPiece(h, sing, fork = null) {
  const [span, up, off] = fork ?? [0, 0, 0];
  const top = fork ? Math.min(-h - 30, up - 30) : -h - 30;
  return tree(piece(`gl:trunk:${h}:${sing ? 1 : 0}:${fork ? fork.join(',') : ''}`, [Math.min(-110, off - span - 30), top, Math.max(110, off + span + 30), 10], (P) => {
    const r = rng(h);
    const bark = lin(-60, 0, 60, 0, [[0, BARK[1]], [0.45, BARK[2]], [1, BARK[3]]]);
    // (its feet end in blunt rounded noses standing on the deck, which covers their bottoms: no thin root tails; its top
    // dips into the fork's crotch)
    const T = soft([[-94, 8], [-96, -6], [-88, -14], [-72, -22], [-62, -60], [-52, -h * 0.55], [-38, -h - 12], [0, -h - 4], [38, -h - 12], [52, -h * 0.55], [62, -60], [72, -22], [88, -14], [96, -6], [94, 8]]);
    P.add(T, bark, true, { lw: 1.3, lc: BARK[4] });
    // the fork: each bough starts deep inside the trunk and sweeps up and out, thick to the end (painted with the trunk:
    // the line pass strokes both before either fills, so they share one outline)
    if (fork) for (const s of [-1, 1]) {
      const line = cr([[s * 22, -h + 40], [s * 36, -h - 24], [off + s * span * 0.62, up + 44], [off + s * span, up + 18]], false, 6);
      const arm = poly(ribbon(line, (u) => 30 - u * 12, { caps: false }));
      P.add(arm, bark, true, { lw: 1.3, lc: BARK[4] });
      P.band(arm, line.slice(Math.floor(line.length * 0.3)).map(([x, y]) => [x - s * 3, y - 5]), 4, rgba('#ffffff', 0.22));
    }
    // the bark's long soft ridges and a lit side
    for (const dx of [-30, -12, 8, 26]) P.stroke(cr([[dx * 1.6, -30], [dx * 1.2, -h * 0.4], [dx, -h * 0.8], [dx * 0.9, -h - 10]], false, 5), rgba(BARK[4], 0.2), 1.6);
    P.band(T, cr([[-46, -40], [-40, -h * 0.5], [-36, -h]], false, 4), 12, rgba('#ffffff', 0.25));
    // the roots: soft ridges spreading through the trunk's foot onto the stage (part of it, never loose rods)
    for (const s of [-1, 1]) for (let k = 0; k < 2; k++) {
      const line = cr([[s * (46 + k * 10), -70 + k * 20], [s * (66 + k * 10), -20], [s * (84 + k * 4), -6]], false, 5);
      P.band(T, line, 7 - k * 2, rgba('#ffffff', 0.22));
      P.band(T, line.map(([x, yy]) => [x + s * 5, yy + 2]), 3, rgba(BARK[4], 0.2));
    }
    // a knot, a curl of ivy climbing it
    P.add(ell(26, -h * 0.62, 7, 10), BARK[3], true, { lw: 0.9, lc: BARK[4] });
    P.detail(ell(26, -h * 0.62, 3, 5), rgba(BARK[4], 0.6));
    const ivy = cr([[-40, -60], [-28, -h * 0.3], [-44, -h * 0.5], [-30, -h * 0.72]], false, 6);
    P.stroke(ivy, MOSS[4], 1.6);
    for (let i = 4; i < ivy.length; i += 5) P.add(soft([[ivy[i][0], ivy[i][1]], [ivy[i][0] + 7, ivy[i][1] - 4], [ivy[i][0] + 9, ivy[i][1] + 2]]), (sing ? LEAF_SING : MOSS)[2], true, { lw: 0.7, lc: MOSS[4] });
    // the hollow at its foot, where the backstage door stands
    P.add(soft([[-34, 2], [-36, -70], [0, -96], [36, -70], [34, 2]]), lin(0, -96, 0, 0, [[0, '#5e4e62'], [1, '#7a6a7c']]), true, { lw: 1.2, lc: BARK[4] });
  }, { out: INK, lw: 1.2 }));
}
// Its crown: a broad soft dome whose leaves hang in rounded fingers, a curtain of them; drawn over the trunk's top and
// round the royal box (the box's own piece sits in front). `w` half width, `hang` how far the fingers fall.
export function crownPiece(w, hang, seed, sing) {
  const pal = leafOf(sing);
  return tree(piece(`gl:crown:${w}:${hang}:${seed}:${sing ? 1 : 0}`, [-w - 56, -w * 0.74, w + 56, hang + 20], (P) => {
    const r = rng(seed);
    // (its underside a soft wavy hem of leaf masses the strands hang from, never one hard straight line)
    const hem = [];
    for (let k = 1; k < 12; k++) hem.push([w - (k / 12) * 2 * w, hang * (0.28 + (k % 2 ? 0.1 : 0) + 0.06 * Math.sin((k / 12) * Math.PI))]);
    const body = soft([[-w, hang * 0.25], [-w * 0.96, -w * 0.08], [-w * 0.66, -w * 0.4], [-w * 0.3, -w * 0.52], [w * 0.05, -w * 0.62], [w * 0.4, -w * 0.5], [w * 0.75, -w * 0.36], [w * 0.98, -w * 0.06], [w, hang * 0.25], ...hem]);
    // the hanging strands: thin stems with small soft leaves down them, alternating sides, longer at the sides,
    // two tones (a weeping willow's curtain, never solid tongues)
    const n = Math.round((w * 2) / 9);
    for (let i = 0; i < n; i++) {
      if (r() < 0.12) continue;
      const u = (i + 0.2 + r() * 0.6) / n;
      const x = -w * 0.98 + u * 1.96 * w;
      const len = hang * (0.45 + 0.5 * Math.abs(u - 0.5) * 2) * (0.75 + r() * 0.4);
      const col = r() < 0.4 ? pal[2] : pal[3];
      const curl = (x / w) * 10;
      P.stroke(cr([[x, hang * 0.05], [x + curl * 0.4, len * 0.6], [x + curl, len]], false, 4), pal[4], 1.1);
      for (let d = hang * 0.08 + (i % 3) * 3; d < len - 2; d += 7) {
        const k = d / len;
        const side = (Math.floor(d / 7) + i) % 2 ? 1 : -1;
        const lx = x + curl * k * k + side * 2.6;
        P.add(ell(lx, d, 3.4, 1.9, side * 0.8), col, true, { lw: 0.5, lc: pal[4] });
      }
    }
    const fill = rad(-w * 0.3, -w * 0.4, w * 1.4, [[0, mixHex(pal[1], pal[0], 0.5)], [0.5, pal[1]], [0.85, pal[2]], [1, pal[3]]]);
    P.add(body, fill, true, { lw: 1.2, lc: pal[4] });
    // its edge in soft leafy clumps all round the top (one outline round the outside: the clumps' inner edges are
    // covered by each other's fill)
    const arc = [[-w, hang * 0.2], [-w * 0.96, -w * 0.08], [-w * 0.66, -w * 0.4], [-w * 0.3, -w * 0.52], [w * 0.05, -w * 0.62], [w * 0.4, -w * 0.5], [w * 0.75, -w * 0.36], [w * 0.98, -w * 0.06], [w, hang * 0.2]];
    const clumps = [];
    for (let i = 0; i < arc.length - 1; i++) for (let k = 0; k < 3; k++) {
      const u = k / 3;
      const cx = lerp(arc[i][0], arc[i + 1][0], u);
      const cy = lerp(arc[i][1], arc[i + 1][1], u);
      const rr = w * (0.1 + r() * 0.05);
      clumps.push(ell(cx * 0.97, cy * 0.97 + rr * 0.35, rr, rr * 0.85));
    }
    for (const c of clumps) P.add(c, fill, true, { lw: 1.2, lc: pal[4] });
    P.add(body, fill, false);
    // shade under each clump and through the lower crown, so it reads as masses of leaves; leaf marks over it
    // the leaf masses inside it: two rows of soft scalloped lines, like the edge, smaller toward the middle
    for (const [f, a2] of [[0.68, 0.38], [0.4, 0.3]]) {
      const pts = arc.map(([x, y]) => [x * f, y * f + hang * 0.12]);
      for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 2; k++) {
        const [ax, ay] = [lerp(pts[i][0], pts[i + 1][0], k / 2), lerp(pts[i][1], pts[i + 1][1], k / 2)];
        const [bx, by] = [lerp(pts[i][0], pts[i + 1][0], (k + 1) / 2), lerp(pts[i][1], pts[i + 1][1], (k + 1) / 2)];
        // (a true round bump: half an ellipse over the segment)
        const cx = (ax + bx) / 2;
        const cy = (ay + by) / 2;
        const half = Math.hypot(bx - ax, by - ay) / 2;
        const ang = Math.atan2(by - ay, bx - ax);
        const bump = [];
        for (let q = 0; q <= 10; q++) {
          const t = Math.PI + (q / 10) * Math.PI;
          const lx = Math.cos(t) * half;
          const ly = Math.sin(t) * half * 0.6;
          bump.push([cx + lx * Math.cos(ang) - ly * Math.sin(ang), cy + lx * Math.sin(ang) + ly * Math.cos(ang)]);
        }
        P.stroke(bump, rgba(pal[3], a2), 1.3, { clip: body });
      }
    }
    for (let i = 0; i < 70; i++) {
      const x = (r() - 0.5) * w * 1.8;
      const y = -w * 0.55 + r() * (w * 0.6 + hang * 0.2);
      const k = y < -w * 0.25 ? 0 : 3;
      P.detail(soft([[x, y - 4], [x + 2.6, y], [x, y + 3.4], [x - 2.6, y]]), rgba(pal[k], 0.45), { clip: body });
    }
    if (sing) for (let i = 0; i < 12; i++) P.add(ell((r() - 0.5) * w * 1.7, -w * 0.3 + r() * w * 0.4, 3.4, 3.4), ['#ffffff', '#ffd8e8', '#fff2b8'][i % 3], true, { lw: 0.6, lc: '#d8a8b8' });
  }, { out: INK, lw: 1.2 }));
}
// One hanging strand off the crown, swayed by index.js: a string of soft leaves.
export function strandPiece(len, seed, sing) {
  const pal = leafOf(sing);
  return piece(`gl:strand:${len}:${seed % 5}:${sing ? 1 : 0}`, [-8, -2, 8, len + 8], (P) => {
    P.stroke(cr([[0, 0], [1.2, len * 0.5], [-0.6, len]], false, 5), pal[3], 1.4);
    for (let y = 6 + (seed % 3) * 2; y < len; y += 9) {
      const s = y % 18 < 9 ? 1 : -1;
      P.add(soft([[0, y], [s * 5, y + 2], [s * 4, y + 7], [0, y + 4]]), pal[y > len * 0.6 ? 3 : 2], true, { lw: 0.6, lc: pal[4] });
    }
  }, { out: INK, lw: 0.6 });
}

// ---------- the catwalk and the leaf curtains ----------
// The catwalk: a carved beam of pale wood the curtains hang from, a scalloped velvet valance under it with gold
// tassels, on two carved posts down to the stage at its ends (`foot`: the stage's height there). No tassels hang in
// front of the stage tree's face (`clear`: its x).
export function railPiece(a, b, y, foot, clear = null) {
  return piece(`gl:rail:${a}:${b}:${y}:${foot}:${clear}`, [a - 24, y - 12, b + 24, foot + 10], (P) => {
    // the posts: carved columns with a flower capital and a round foot
    for (const x of [a + 6, b - 6]) {
      const col = soft([[x - 9, foot], [x - 7, foot - 12], [x - 6, y + 30], [x - 10, y + 16], [x + 10, y + 16], [x + 6, y + 30], [x + 7, foot - 12], [x + 9, foot]]);
      P.add(col, lin(x - 9, 0, x + 9, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
      for (let yy = y + 50; yy < foot - 20; yy += 46) P.stroke([[x - 5, yy], [x + 5, yy]], rgba(WOOD[4], 0.3), 1);
      // (a square-footed plinth flat on the deck: never a round disc sitting on it)
      P.add(soft([[x - 12, foot + 8], [x - 12, foot - 5], [x - 9, foot - 9], [x + 9, foot - 9], [x + 12, foot - 5], [x + 12, foot + 8]], 2), lin(0, foot - 9, 0, foot, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
      // (its flower collar just under the valance, wholly in sight: never petals half peeking from under it)
      for (let k = 0; k < 5; k++) P.add(ell(x + Math.cos((k / 5) * TAU) * 8, y + 32 + Math.sin((k / 5) * TAU) * 4, 5, 4), VELVET[1], true, { lw: 0.7, lc: VELVET[3] });
      P.add(ell(x, y + 32, 3.4, 3), GOLD[1], true, { lw: 0.6, lc: GOLD[3] });
    }
    // the beam
    const beam = soft([[a - 14, y], [b + 14, y], [b + 16, y + 10], [a - 16, y + 10]]);
    P.add(beam, lin(0, y, 0, y + 10, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.1, lc: WOOD[4] });
    P.stroke([[a - 10, y + 2], [b + 10, y + 2]], rgba('#ffffff', 0.6), 1.2);
    // the valance: velvet scallops, a gold edge, a tassel at each dip
    const n = Math.max(4, Math.round((b - a) / 44));
    const pts = [[a - 14, y + 9]];
    for (let i = 0; i <= n; i++) {
      const x = lerp(a - 14, b + 14, i / n);
      if (i) pts.push([x - ((b - a + 28) / n) / 2, y + 26]);
      pts.push([x, y + 12]);
    }
    pts.push([b + 14, y + 9]);
    const val = soft(pts);
    P.add(val, lin(0, y + 9, 0, y + 26, [[0, VELVET[1]], [1, VELVET[3]]]), true, { lw: 1, lc: VELVET[4] });
    for (let i = 0; i < n; i++) {
      const x = lerp(a - 14, b + 14, (i + 0.5) / n);
      if (clear != null && Math.abs(x - clear) < 46) continue;
      P.stroke([[x, y + 24], [x, y + 30]], GOLD[3], 1);
      P.add(soft([[x - 3, y + 30], [x + 3, y + 30], [x + 4, y + 38], [x - 4, y + 38]]), GOLD[1], true, { lw: 0.7, lc: GOLD[3] });
    }
  }, { out: INK, lw: 1.1 });
}
// One leaf curtain (`s` -1 west, +1 east of the middle): it hangs from the beam, gathered into a tie-back of blossoms
// partway down, then falls to the stage; drawn swaying by index.js. `w` its width at the beam, `h` its drop.
export function curtainPiece(s, w, h, sing) {
  const pal = sing ? LEAF_SING : ['#f0faf2', '#d0ecd6', '#a8d6b4', '#80b898', '#5e9680'];
  return piece(`gl:curtain:${s}:${w}:${h}:${sing ? 1 : 0}`, [Math.min(0, s * w) - 20, -4, Math.max(0, s * w) + 20, h + 14], (P) => {
    // (x along it from the middle edge (0) to the outer edge (s * w))
    const tie = h * 0.55;
    // (its outer edge hangs straight down behind its post, so no sliver of it ever peeks past the post)
    // (its outer corners pinned by points close either side, so soft() rounds them a hair, not half the curtain away)
    const shape = soft([[0, 0], [s * (w - 8), 0], [s * w, 0], [s * w, 8], [s * w, h - 8], [s * w, h + 10], [s * (w - 8), h + 10], [s * (w - 46), h + 10], [s * (w * 0.62), tie + 18], [s * (w * 0.7), tie], [s * (w * 0.3), h * 0.3], [0, 10]]);
    P.add(shape, lin(0, 0, s * w, 0, [[0, pal[1]], [0.5, pal[2]], [1, pal[3]]]), true, { lw: 1.1, lc: pal[4] });
    // its folds, gathered at the tie
    for (const u of [0.25, 0.45, 0.65, 0.85]) P.stroke(cr([[s * w * u, 4], [s * lerp(w * u, w * 0.66, 0.8), tie], [s * lerp(w * u, w - 20, 0.7), h - 6]], false, 5), rgba(pal[4], 0.3), 1.4);
    // leaf marks over it
    const r = rng(w + h);
    for (let i = 0; i < 26; i++) {
      const u = r();
      const yy = r() * h;
      const x = s * (yy < tie ? lerp(w * 0.3 * (1 - yy / tie), w, u) : lerp(w * 0.62, w - 6, u));
      P.detail(soft([[x, yy - 4], [x + 3, yy], [x, yy + 4], [x - 3, yy]]), rgba(i % 3 ? pal[0] : pal[4], 0.35), { clip: shape });
    }
    // the tie-back: a band of blossoms
    for (let k = 0; k < 4; k++) P.add(ell(s * (w * 0.66 + (k - 1.5) * 9), tie + 6 + Math.abs(k - 1.5) * 2, 6, 5), k % 2 ? VELVET[1] : '#fff2f6', true, { lw: 0.8, lc: VELVET[3] });
    P.add(ell(s * w * 0.66, tie + 7, 2.6, 2.6), GOLD[1], true, { lw: 0.5, lc: GOLD[3] });
  }, { out: INK, lw: 1.1 });
}

// ---------- the royal box ----------
// The box in the crown, on two boughs from the trunk: a bowed front of carved cream wood under its floor, gold trim, a
// low velvet rail at the floor's edge; behind it, the fairies' hoard: spoons, Kestrel's lunchbox, her arrow, a
// stolen umbrella, wind chimes, a teapot.
export function boxPiece(a, b, y, trunkX) {
  return piece(`gl:box:${a}:${b}:${y}:${trunkX}`, [a - 30, y - 70, b + 30, y + 120], (P) => {
    // (the boughs it rests on are the stage tree's fork: trunkPiece)
    // the hoard, heaped at the back of the box (west of its middle: the moonbell's pot stands east of it, with room)
    const hx = lerp(a, b, 0.36);
    P.add(soft([[hx - 30, y], [hx - 18, y - 18], [hx + 6, y - 22], [hx + 26, y - 12], [hx + 34, y]]), lin(0, y - 22, 0, y, [[0, '#e8d8c8'], [1, '#c4ae9c']]), true, { lw: 0.9, lc: WOOD[4] });
    P.add(soft([[hx - 26, y - 16], [hx - 4, y - 18], [hx - 4, y - 2], [hx - 26, y - 2]]), lin(0, y - 18, 0, y, [[0, '#ffc4d8'], [1, '#e888ac']]), true, { lw: 0.9, lc: VELVET[4] });
    P.stroke(cr([[hx - 21, y - 18], [hx - 15, y - 25], [hx - 9, y - 18]], false, 3), VELVET[4], 1.4);
    for (const [dx, k] of [[6, 0], [12, 1], [18, 2]]) {
      P.stroke([[hx + dx, y - 6], [hx + dx + 3, y - 26 - k * 2]], '#c4c8d8', 1.6);
      P.add(ell(hx + dx + 3.4, y - 29 - k * 2, 2.6, 3.6, 0.2), '#dce0ee', true, { lw: 0.6, lc: '#8a8ea8' });
    }
    P.stroke([[hx - 30, y - 8], [hx + 40, y - 34]], '#a88468', 1.6);
    P.add(poly([[hx + 40, y - 34], [hx + 32, y - 35], [hx + 37, y - 28]]), '#d8dce8', true, { lw: 0.6, lc: '#8a8ea8' });
    for (const d of [-1, 1]) P.add(poly([[hx - 30, y - 8], [hx - 38, y - 8 + d * 4], [hx - 34, y - 6]]), '#ff9ec0', true, { lw: 0.5, lc: VELVET[4] });
    P.add(soft([[hx + 18, y + 2], [hx + 21, y - 10], [hx + 28, y - 26], [hx + 40, y - 30], [hx + 50, y - 18], [hx + 47, y + 2]]), '#9ad0f0', true, { lw: 0.9, lc: '#5a8ab0' });
    P.add(ell(hx - 40, y - 7, 9, 7), '#f4e6f8', true, { lw: 0.9, lc: STONE[4] });
    P.add(soft([[hx - 32, y - 10], [hx - 24, y - 14], [hx - 25, y - 9]]), '#f4e6f8', true, { lw: 0.7, lc: STONE[4] });
    // the bowed front under the floor: carved cream wood, gold beads, a painted flower medallion
    const front = soft([[a - 8, y + 1], [b + 8, y + 1], [b + 2, y + 30], [lerp(a, b, 0.5), y + 62], [a - 2, y + 30]]);
    P.add(front, lin(0, y, 0, y + 60, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2, lc: WOOD[4] });
    P.stroke(cr([[a - 2, y + 14], [lerp(a, b, 0.5), y + 18], [b + 2, y + 14]], false, 4), GOLD[2], 2);
    P.stroke(cr([[a + 6, y + 28], [lerp(a, b, 0.5), y + 50], [b - 6, y + 28]], false, 5), rgba(GOLD[3], 0.6), 1.4);
    const mx = lerp(a, b, 0.5);
    P.add(ell(mx, y + 26, 14, 12), lin(0, y + 14, 0, y + 38, [[0, '#f4f8ff'], [1, '#c8d8f0']]), true, { lw: 1, lc: GOLD[3] });
    for (let k = 0; k < 5; k++) P.add(ell(mx + Math.cos((k / 5) * TAU - 1.57) * 5, y + 26 + Math.sin((k / 5) * TAU - 1.57) * 5, 3.6, 3), VELVET[1], true, { lw: 0.6, lc: VELVET[3] });
    P.add(ell(mx, y + 26, 2.4, 2.4), GOLD[1], true, { lw: 0.5, lc: GOLD[3] });
    // the floor's edge: a velvet cushion edge with gold studs, its top the floor line (so the hoard, the moonbell's pot and
    // whoever stands up here stand on it, never sunk behind a rail rising past the floor)
    // (as wide as the front's top, so neither of its corners peeks out past the edge's ends)
    const rail = soft([[a - 8, y - 1], [b + 8, y - 1], [b + 10, y + 10], [a - 10, y + 10]]);
    P.add(rail, lin(0, y - 1, 0, y + 10, [[0, VELVET[0]], [0.5, VELVET[1]], [1, VELVET[2]]]), true, { lw: 1, lc: VELVET[4] });
    for (let x = a + 8; x < b; x += 20) P.detail(ell(x, y + 5, 1.6, 1.6), rgba(GOLD[2], 0.9));
  }, { out: INK, lw: 1.1 });
}
// Wind chimes hung from the crown over the hoard (stolen too), swayed by index.js.
export function chimePiece(seed) {
  return piece(`gl:chime:${seed % 3}`, [-12, -2, 12, 40], (P) => {
    P.stroke([[0, 0], [0, 8]], '#9a8ea8', 0.8);
    P.add(ell(0, 9, 9, 2.4), seed % 2 ? GOLD[2] : '#c4c8d8', true, { lw: 0.7, lc: '#8a8ea8' });
    for (const [dx, len] of [[-6, 18], [-2, 24], [2, 20], [6, 26]]) {
      P.stroke([[dx, 10], [dx, 14]], '#9a8ea8', 0.6);
      P.add(soft([[dx - 1.4, 14], [dx + 1.4, 14], [dx + 1.4, 14 + len], [dx - 1.4, 14 + len]]), lin(dx - 1.4, 0, dx + 1.4, 0, [[0, '#f0f2fa'], [1, '#b8bccc']]), true, { lw: 0.5, lc: '#8a8ea8' });
    }
  }, { out: INK, lw: 0.6 });
}

// ---------- the dress circle ----------
// A long balcony over the seats on two carved posts `postIn` in from its ends (down to the rows beneath, `feet` their
// heights): its floor, a
// velvet rail, a bowed front of cream wood under the floor hung with a garland, gold beads.
export function balconyPiece(a, b, y) {
  return piece(`gl:balcony:${a}:${b}:${y}`, [a - 20, y - 6, b + 20, y + 44], (P) => {
    const front = soft([[a - 6, y + 1], [b + 6, y + 1], [b, y + 26], [lerp(a, b, 0.75), y + 40], [lerp(a, b, 0.25), y + 40], [a, y + 26]]);
    P.add(front, lin(0, y, 0, y + 40, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2, lc: WOOD[4] });
    P.stroke(cr([[a, y + 12], [lerp(a, b, 0.5), y + 14], [b, y + 12]], false, 4), GOLD[2], 1.8);
    // the garland: swags of leaves and blossoms between little gold rosettes
    const n = Math.max(3, Math.round((b - a) / 90));
    for (let i = 0; i < n; i++) {
      const x0 = lerp(a + 10, b - 10, i / n);
      const x1 = lerp(a + 10, b - 10, (i + 1) / n);
      const sw = cr([[x0, y + 14], [lerp(x0, x1, 0.5), y + 30], [x1, y + 14]], false, 6);
      P.stroke(sw, MOSS[3], 3.4);
      for (let k = 2; k < sw.length - 1; k += 3) P.add(ell(sw[k][0], sw[k][1], 3.6, 3), k % 2 ? '#fff2f6' : VELVET[1], true, { lw: 0.6, lc: VELVET[3] });
      P.add(ell(x0, y + 14, 3.4, 3.4), GOLD[1], true, { lw: 0.6, lc: GOLD[3] });
    }
    P.add(ell(b - 10, y + 14, 3.4, 3.4), GOLD[1], true, { lw: 0.6, lc: GOLD[3] });
    // the velvet edge along the floor: its top IS the floor line, so whatever stands up there stands on it (never sunk
    // into a rail that rises past the floor)
    const rail = soft([[a - 4, y - 1], [b + 4, y - 1], [b + 6, y + 9], [a - 6, y + 9]]);
    P.add(rail, lin(0, y - 1, 0, y + 9, [[0, VELVET[0]], [0.5, VELVET[1]], [1, VELVET[2]]]), true, { lw: 1, lc: VELVET[4] });
  }, { out: INK, lw: 1.1 });
}
// One of the dress circle's carved posts, from the row it stands on (0) up to `h` above it, its top running up behind
// the balcony's front (index.js draws it first, then the balcony over it, so the two always meet), its foot going
// on down into the row (index.js plants it: cut at the floor line, the row's moss tucked round it).
export function balconyPostPiece(h) {
  return piece(`gl:bpost:${h}`, [-16, -h - 4, 16, 22], (P) => {
    const col = soft([[-9, 20], [-9, 2], [-7, -12], [-6, -h + 30], [-7, -h], [7, -h], [6, -h + 30], [7, -12], [9, 2], [9, 20]], 4);
    P.add(col, lin(-9, 0, 9, 0, [[0, WOOD[1]], [0.5, WOOD[2]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    // ivy up the post
    P.stroke(cr([[-6, -4], [6, -h * 0.4], [-6, -h * 0.7], [4, -h + 34]], false, 6), MOSS[4], 1.3);
    for (let k = 1; k < 6; k++) {
      const ly = lerp(-4, -h + 34, k / 6);
      P.add(soft([[k % 2 ? 6 : -7, ly], [k % 2 ? 12 : -13, ly - 4], [k % 2 ? 11 : -12, ly + 3]]), MOSS[2], true, { lw: 0.6, lc: MOSS[4] });
    }
  }, { out: INK, lw: 1.1 });
}

// ---------- the box office ----------
// A little kiosk like a closed flower bud: a round booth of cream boards, a petal roof, a window with its curtain half
// drawn, a tissue poking out of the window (index.js waves it), a SOLD OUT card hung under the roof on strings
// (index.js swings it: soldPiece).
export function boxOfficePiece() {
  return piece(`gl:boxoffice:${F()}`, [-56, -150, 56, 24], (P) => {
    // the booth (its walls run straight on down into the ground: index.js plants it at the floor line, so it stands in
    // the grass, never on it like a jar with a rounded bottom)
    const booth = soft([[-37, 22], [-37, 4], [-38, -70], [-32, -96], [32, -96], [38, -70], [37, 4], [37, 22]], 6);
    P.add(booth, lin(-38, 0, 38, 0, [[0, WOOD[0]], [0.6, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2, lc: WOOD[4] });
    for (const x of [-22, -8, 8, 22]) P.stroke([[x, -92], [x * 1.04, 4]], rgba(WOOD[4], 0.2), 1);
    P.band(booth, [[-38, -4], [38, -4]], 10, rgba(STONE[3], 0.3));
    // the window, its curtain, the counter
    const win = soft([[-22, -38], [-22, -72], [0, -80], [22, -72], [22, -38]]);
    P.add(win, lin(0, -80, 0, -40, [[0, '#6a5a7a'], [1, '#8a7a96']]), true, { lw: 1, lc: WOOD[4] });
    // (its curtain runs past the window's edge, cut by the window, so no sliver of window shows beside it)
    P.add(soft([[-28, -74], [-2, -82], [-4, -56], [-12, -44], [-28, -40]]), lin(-22, 0, 0, 0, [[0, VELVET[1]], [1, VELVET[2]]]), true, { lw: 0.8, lc: VELVET[4], clip: win, lineClip: win });
    P.add(soft([[-27, -42], [27, -42], [28, -34], [-28, -34]]), WOOD[1], true, { lw: 0.9, lc: WOOD[4] });
    // the petal roof: overlapping petals round to a bud tip
    for (let i = 0; i < 5; i++) {
      const u = (i - 2) / 2;
      P.add(soft([[u * 30 - 18, -94], [u * 30 - 10, -126 + Math.abs(u) * 10], [u * 30, -134 + Math.abs(u) * 12], [u * 30 + 10, -126 + Math.abs(u) * 10], [u * 30 + 18, -94]]), lin(0, -134, 0, -94, [[0, VELVET[0]], [1, i % 2 ? VELVET[2] : VELVET[1]]]), true, { lw: 1, lc: VELVET[3] });
    }
    // a velvet eave along the petals' feet (one outline with them: no gaps between petals showing the booth)
    P.add(soft([[-48, -101], [48, -101], [46, -91], [-46, -91]], 4), lin(0, -101, 0, -91, [[0, VELVET[1]], [1, VELVET[2]]]), true, { lw: 1, lc: VELVET[3] });
    P.add(ell(0, -138, 5, 7), MOSS[2], true, { lw: 0.8, lc: MOSS[4] });
    // a little ticket price sign on the counter
    letterSign(P, 4, -26, 'tickets: 1 sob', 'ticket', 40);
  }, { out: INK, lw: 1.2 });
}
export function soldPiece() {
  return piece(`gl:sold:${F()}`, [-34, -2, 34, 48], (P) => {
    for (const x of [-20, 20]) P.stroke([[x * 0.6, 0], [x, 12]], '#9a8a8a', 0.8);
    // (the small print on its own paper slip pinned under the card, so it never sits on the dark window)
    P.add(soft([[-22, 29], [22, 29], [21, 43], [-21, 43]], 3), '#fffaf6', true, { lw: 0.8, lc: '#c4a4a8' });
    P.detail(ell(0, 30.5, 1.4, 1.4), '#e888a8');
    // (narrow enough that a good strip of the booth shows either side as it swings: never a sliver)
    letterSign(P, 0, 24, 'SOLD OUT', 'soldout', 50);
    letterWords(P, 0, 37, '(of tissues)', 'soldsmall');
  }, { out: INK, lw: 0.9 });
}
export function tissuePiece() {
  return piece('gl:tissue', [-6, -14, 6, 2], (P) => {
    P.add(soft([[-2, 0], [-4, -6], [-1, -12], [3, -10], [4, -4], [2, 0]]), lin(0, -12, 0, 0, [[0, '#ffffff'], [1, '#e6e2f0']]), true, { lw: 0.7, lc: '#a8a0b8' });
  }, { out: INK, lw: 0.7 });
}

// ---------- the billboard ----------
// A big poster board on two legs (`top` its top edge, the ledge the fairies sit on; `gy` the floor), little bulbs
// round its frame (index.js twinkles them); tonight's reading, or after Chapter 3 a happy song.
export function billboardPiece(top, gy, sing) {
  const W = 150;
  const bot = top + 150;
  return piece(`gl:billboard:${top}:${gy}:${sing ? 1 : 0}:${F()}`, [-W - 14, top - 12, W + 14, gy + 22], (P) => {
    // (the legs stand in from the frame's ends, clear of the ladder up its west end; driven on down into the ground,
    // index.js plants the board at the floor line)
    for (const x of [-W + 60, W - 60]) {
      P.add(soft([[x - 8, gy + 20], [x - 8, gy + 2], [x - 6, bot], [x + 6, bot], [x + 8, gy + 2], [x + 8, gy + 20]], 3), lin(x - 8, 0, x + 8, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1, lc: WOOD[4] });
    }
    // the frame and the poster
    const box = (x0, y0, x1, y1, k) => soft([[x0 + k, y0], [x1 - k, y0], [x1, y0 + k], [x1, y1 - k], [x1 - k, y1], [x0 + k, y1], [x0, y1 - k], [x0, y0 + k]]);
    const frame = box(-W, top, W, bot, 8);
    P.add(frame, lin(0, top, 0, bot, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 1.2, lc: WOOD[4] });
    const poster = box(-W + 12, top + 12, W - 12, bot - 12, 5);
    P.add(poster, lin(0, top, 0, bot, sing ? [[0, '#fffbea'], [1, '#ffe8c8']] : [[0, '#f4f2fc'], [1, '#dcd6ee']]), true, { lw: 1, lc: WOOD[3] });
    // a soft drawing on the poster: a willow drooping (or a sun, singing), then the words
    if (sing) {
      P.detail(ell(W - 46, top + 40, 16, 16), rgba('#ffd86a', 0.55));
      for (let k = 0; k < 8; k++) P.stroke([[W - 46 + Math.cos((k / 8) * TAU) * 20, top + 40 + Math.sin((k / 8) * TAU) * 20], [W - 46 + Math.cos((k / 8) * TAU) * 26, top + 40 + Math.sin((k / 8) * TAU) * 26]], rgba('#f0b84a', 0.6), 1.4);
    } else {
      P.detail(ell(W - 48, top + 36, 18, 12), rgba(LEAF[2], 0.6));
      for (let k = 0; k < 6; k++) P.stroke([[W - 62 + k * 6, top + 38], [W - 63 + k * 6, top + 58 + (k % 2) * 6]], rgba(LEAF[3], 0.6), 1.6);
      P.detail(ell(W - 30, top + 66, 2, 3), rgba('#9ad0f0', 0.8));
    }
    letterWords(P, -6, top + 32, 'TONIGHT', 'billhead');
    if (sing) {
      letterWords(P, -6, top + 70, 'A Happy Song', 'billboard');
      letterWords(P, -6, top + 104, '(finally)', 'billsmall');
      letterWords(P, -6, top + 124, 'tissues optional', 'billsmall');
    } else {
      letterWords(P, -4, top + 70, 'Ode to a Damp Leaf', 'billboard');
      letterWords(P, -6, top + 104, '(part 47)', 'billsmall');
      letterWords(P, -6, top + 124, 'bring tissues', 'billsmall');
    }
    // the ledge on top: the frame's top board, a lit edge
    P.add(soft([[-W - 8, top - 6], [W + 8, top - 6], [W + 8, top + 3], [-W - 8, top + 3]]), lin(0, top - 6, 0, top + 3, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1, lc: WOOD[4] });
  }, { out: INK, lw: 1.1 });
}
// the bulbs round the billboard's frame (their places; index.js lights them)
export const bulbsOf = (top) => {
  const W = 150;
  const bot = top + 150;
  const out = [];
  for (let x = -W + 8; x <= W - 8; x += 22) out.push([x, top + 5], [x, bot - 5]);
  for (let y = top + 27; y < bot - 10; y += 22) out.push([-W + 5, y], [W - 5, y]);
  return out;
};

// ---------- small things ----------
// A box of tissues on a seat row (pastel, a flower print); index.js draws the tissue fluttering out of it.
export function tissuesPiece(seed) {
  return piece(`gl:tissues:${seed % 3}`, [-14, -16, 14, 12], (P) => {
    const c = [['#fde8f0', '#f0c0d4', '#c88aa8'], ['#e8f0fd', '#c0d4f0', '#8aa4c8'], ['#f0fde8', '#cfeac0', '#94b88a']][seed % 3];
    // (its sides run on below the floor line: index.js plants it, settled into the row's moss)
    const bx = soft([[-12, 10], [-12, -12], [12, -12], [12, 10]], 3);
    P.add(bx, lin(0, -12, 0, 0, [[0, c[0]], [1, c[1]]]), true, { lw: 0.9, lc: c[2] });
    for (const [x, y] of [[-6, -6], [3, -4], [8, -8]]) P.detail(ell(x, y, 2, 2), rgba(c[2], 0.5));
    P.detail(ell(0, -12, 6, 1.6), rgba('#5a4a5a', 0.4));
  }, { out: INK, lw: 0.9 });
}
// A clump of glade flowers: bluebell heads drooping on their stems, or lifted and open once the glade sings.
export function flowersPiece(seed, sing) {
  return piece(`gl:flowers:${seed % 4}:${sing ? 1 : 0}`, [-42, -54, 46, 10], (P) => {
    const r = rng(seed + 11);
    for (let i = 0; i < 6; i++) {
      const x = -24 + i * 10 + (r() - 0.5) * 4;
      const h = 22 + r() * 16;
      const c = ['#e6eefc', '#c8d8f6', '#f4e0f4', '#ffffff'][i % 4];
      if (sing) {
        P.stroke(cr([[x, 6], [x + 1, -h * 0.6], [x, -h]], false, 4), MOSS[3], 1.6);
        P.add(soft([[x - 6, -h], [x - 5, -h - 8], [x, -h - 10], [x + 5, -h - 8], [x + 6, -h]]), lin(0, -h - 10, 0, -h, [[0, '#ffffff'], [1, c]]), true, { lw: 0.8, lc: '#9aa8c8' });
      } else {
        P.stroke(cr([[x, 6], [x + 2, -h * 0.7], [x + 6, -h * 0.9], [x + 8, -h * 0.75]], false, 4), MOSS[3], 1.6);
        P.add(soft([[x + 4, -h * 0.75], [x + 8, -h * 0.78], [x + 12, -h * 0.75], [x + 12, -h * 0.6], [x + 8, -h * 0.54], [x + 4, -h * 0.6]]), lin(0, -h * 0.8, 0, -h * 0.55, [[0, '#ffffff'], [1, c]]), true, { lw: 0.8, lc: '#9aa8c8' });
      }
      if (i % 2) P.add(soft([[x, -4], [x - 8, -10], [x - 9, -5]]), MOSS[2], true, { lw: 0.6, lc: MOSS[4] });
    }
  }, { out: INK, lw: 0.9 });
}
// A footlight at the stage's front: a little glass tulip on a brass foot (index.js lights it).
export function footlightPiece() {
  return piece('gl:foot', [-10, -20, 10, 10], (P) => {
    P.add(soft([[-7, 8], [-7, 0], [-5, -4], [5, -4], [7, 0], [7, 8]], 1.2), GOLD[2], true, { lw: 0.8, lc: GOLD[3] });
    P.add(soft([[-6, -4], [-7, -12], [-4, -18], [0, -14], [4, -18], [7, -12], [6, -4]]), lin(0, -18, 0, -4, [[0, '#fffbe8'], [1, '#ffe6b8']]), true, { lw: 0.8, lc: '#c8a070' });
  }, { out: INK, lw: 0.8 });
}
// A bluebell lantern on a crooked post (the back row), its bell lit by index.js.
export function lanternPiece(h) {
  return piece(`gl:lantern:${h}`, [-14, -h - 20, 30, 16], (P) => {
    // (the post runs on down into the ground: index.js plants it at the floor line)
    P.add(poly(ribbon([[0, 14], [0, 0], [2, -h * 0.5], [-1, -h], [10, -h - 10], [20, -h - 4]], (u) => 5.4 - u * 2.8)), lin(0, -h, 0, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 0.9, lc: BARK[4] });
    // a round knob at the hook's end (never a thin point), the bell hung from it on a short cord
    P.add(ell(20, -h - 4, 3.4, 3.4), BARK[2], true, { lw: 0.9, lc: BARK[4] });
    P.stroke([[20, -h - 1], [20, -h + 4]], '#8a7a8a', 0.8);
    P.add(soft([[13, -h + 18], [14, -h + 8], [20, -h + 4], [26, -h + 8], [27, -h + 18], [23, -h + 16], [20, -h + 19], [17, -h + 16]]), lin(0, -h + 4, 0, -h + 19, [[0, '#e8f0ff'], [1, '#a8c0ec']]), true, { lw: 0.8, lc: '#7a90c0' });
  }, { out: INK, lw: 0.9 });
}
// A cord to climb: `kind` 'velvet' (the bell-pull: braided pink, a gold tassel at its foot), 'gold' (a curtain cord),
// 'hemp' (the sandbag rope, a sandbag tied at its foot). Drawn from its top (0) to its bottom (len).
export function cordPiece(len, kind) {
  const C = kind === 'velvet' ? [VELVET[1], VELVET[3]] : kind === 'gold' ? [GOLD[1], GOLD[3]] : ['#e8d4b0', '#a88a64'];
  return piece(`gl:cord:${len}:${kind}`, [-14, -4, 14, len + 12], (P) => {
    P.add(poly(ribbon([[0, 0], [0.8, len * 0.5], [0, len - (kind === 'hemp' ? 8 : 16)]], () => 4, { caps: false })), lin(-2, 0, 2, 0, [[0, C[0]], [1, C[1]]]), true, { lw: 0.8, lc: C[1] });
    for (let y = 6; y < len - 10; y += 7) P.stroke([[-2, y], [2, y + 4]], rgba(C[1], 0.45), 0.9);
    // tied on at its top: a knot round the floor's edge (never a rope just starting out of the air)
    P.add(soft([[-5, 1], [-4, -3], [4, -3], [5, 1], [3, 6], [-3, 6]]), C[0], true, { lw: 0.8, lc: C[1] });
    P.stroke([[-4, 2], [4, 2]], rgba(C[1], 0.6), 0.8);
    if (kind === 'hemp') {
      P.add(soft([[-10, len + 10], [-10, len - 14], [-4, len - 20], [4, len - 20], [10, len - 14], [10, len + 10]]), lin(0, len - 20, 0, len, [[0, '#e8d8bc'], [1, '#bca486']]), true, { lw: 0.9, lc: '#8a7058' });
      P.stroke([[-5, len - 18], [5, len - 18]], '#8a7058', 1.2);
    } else {
      // (the tassel hangs free, clear of the floor and of a post's foot under it)
      // (its skirt wider than the post a curtain cord hangs down, so no hair of post shows either side of it)
      // (square-shouldered, so no wedge of post shows between it and the post's edge; down to a post's foot, so no
      // hair of post shows under it either)
      P.add(soft([[-9, len - 20], [9, len - 20], [9, len - 7], [-9, len - 7]], 3), kind === 'velvet' ? GOLD[1] : C[0], true, { lw: 0.7, lc: GOLD[3] });
      for (const x of [-5, 0, 5]) P.stroke([[x, len - 17], [x, len - 10]], rgba(GOLD[3], 0.45), 0.8);
    }
  }, { out: INK, lw: 0.8 });
}
// The ladder up the billboard's leg: two rails and rungs, from its top (0) to the floor (len).
export function ladderPiece(len) {
  return piece(`gl:ladder:${len}`, [-14, -4, 14, len + 14], (P) => {
    // (its rails run on down into the ground: index.js plants it at the floor line)
    for (const x of [-9, 9]) P.add(soft([[x - 2, 0], [x + 2, 0], [x + 2, len + 12], [x - 2, len + 12]]), lin(x - 2, 0, x + 2, 0, [[0, WOOD[1]], [1, WOOD[3]]]), true, { lw: 0.8, lc: WOOD[4] });
    for (let y = 12; y < len - 4; y += 18) P.add(soft([[-8, y - 1.6], [8, y - 1.6], [8, y + 1.6], [-8, y + 1.6]]), WOOD[1], true, { lw: 0.7, lc: WOOD[4] });
  }, { out: INK, lw: 0.8 });
}
// The fog machine on the stage: a hollow stump with a little brass crank and a bellows (its mist is drawn rising by
// index.js).
export function fogPiece() {
  return piece('gl:fog', [-26, -40, 30, 10], (P) => {
    const st = soft([[-21, 8], [-20, -3], [-18, -26], [-14, -32], [14, -32], [18, -26], [20, -3], [21, 8]], 3);
    P.add(st, lin(-20, 0, 20, 0, [[0, BARK[1]], [1, BARK[3]]]), true, { lw: 1, lc: BARK[4] });
    P.add(ell(0, -32, 14, 4), BARK[0], true, { lw: 0.9, lc: BARK[4] });
    P.detail(ell(0, -32, 8, 2.2), '#6a5a6e');
    P.stroke(cr([[18, -18], [26, -20], [26, -28]], false, 3), GOLD[3], 2);
    P.add(ell(26, -29, 2.6, 2.6), GOLD[1], true, { lw: 0.6, lc: GOLD[3] });
    P.add(soft([[-26, -10], [-20, -16], [-20, -4]]), VELVET[2], true, { lw: 0.8, lc: VELVET[4] });
  }, { out: INK, lw: 1 });
}

// ---------- the doors ----------
// The way to Mossy Woods: an arch of bent willow boughs with bluebells, standing on the back row, the woods' green
// showing through (index.js clips it: archOpening).
export function archPiece() {
  return piece('gl:arch', [-62, -134, 62, 14], (P) => {
    for (const s of [-1, 1]) {
      const line = [[s * 38, 2], [s * 44, -60], [s * 30, -104], [0, -118]];
      P.add(poly(ribbon(line, (u) => 16 - u * 6)), lin(0, -118, 0, 0, [[0, BARK[1]], [1, BARK[2]]]), true, { lw: 1.1, lc: BARK[4] });
      // a trail of leaves hanging down it (one strip, blunt at both ends: never strips meeting in points), bluebells on it
      const trail = [];
      for (let k = 0; k <= 8; k++) trail.push([s * (34 + Math.sin(k * 0.5) * 6 + (k % 2) * 2), -100 + k * 11]);
      P.add(poly(ribbon(trail, () => 6)), LEAF[2], true, { lw: 0.7, lc: LEAF[4] });
      for (const k of [2, 5, 8]) {
        const [x, y] = trail[k];
        P.add(soft([[x - 4, y - 2], [x, y - 6], [x + 4, y - 2], [x, y + 4]]), '#c8d8f6', true, { lw: 0.6, lc: '#8aa0d0' });
      }
    }
    // a mossy clump round each foot, planting it in the floor (one outline with its leg; index.js clips the arch at the
    // floor line, so the feet go into the ground rather than sit on it)
    for (const s of [-1, 1]) P.add(soft([[s * 22, 4], [s * 26, -6], [s * 34, -12], [s * 44, -10], [s * 54, -4], [s * 56, 4]]), lin(0, -12, 0, 4, [[0, MOSS[1]], [1, MOSS[3]]]), true, { lw: 0.9, lc: MOSS[4] });
    P.add(ell(0, -118, 10, 7), MOSS[2], true, { lw: 0.9, lc: MOSS[4] });
    for (let k = 0; k < 3; k++) P.add(ell(-8 + k * 8, -122, 4, 4), ['#fff2f6', '#c8d8f6', '#fff2f6'][k], true, { lw: 0.6, lc: '#9aa8c8' });
  }, { out: INK, lw: 1.1 });
}
export function archOpening(x, y) {
  const p = new Path2D();
  p.moveTo(x - 30, y);
  p.lineTo(x - 34, y - 60);
  p.quadraticCurveTo(x - 22, y - 106, x, y - 110);
  p.quadraticCurveTo(x + 22, y - 106, x + 34, y - 60);
  p.lineTo(x + 30, y);
  p.closePath();
  return p;
}
// What shows through the arch: the Mossy Woods' green, a giant tree's trunk, sun.
export function woodsPeekPiece() {
  return piece('gl:peek:woods', [-40, -116, 40, 2], (P) => {
    P.detail(rect(-40, -116, 80, 118), lin(0, -116, 0, 2, [[0, '#d8f4d0'], [1, '#a8dca0']]));
    P.detail(soft([[-8, 2], [-6, -90], [6, -90], [8, 2]]), rgba('#a8805e', 0.6));
    for (const [x, y, r] of [[-20, -80, 22], [14, -90, 26], [0, -104, 20]]) P.detail(ell(x, y, r, r * 0.7), rgba('#7cc06e', 0.7));
    P.detail(rect(-40, -10, 80, 12), rgba('#8fd47a', 0.7));
  }, { out: INK, lw: 0 });
}
// The backstage door in the stage tree's roots: a round-topped door of pale planks, a star window, a BACKSTAGE plaque;
// `shut` (before the story opens it) thorny vines curl across it.
export function backstagePiece(shut) {
  return piece(`gl:backstage:${shut ? 1 : 0}:${F()}`, [-40, -100, 40, 22], (P) => {
    // (straight jambs on down into the floor: index.js plants it at the floor line)
    const door = soft([[-27, 20], [-27, 2], [-28, -60], [0, -86], [28, -60], [27, 2], [27, 20]]);
    P.add(door, lin(-28, 0, 28, 0, [[0, WOOD[0]], [0.5, WOOD[1]], [1, WOOD[2]]]), true, { lw: 1.2, lc: WOOD[4] });
    for (const x of [-14, 0, 14]) P.stroke([[x, -78 + Math.abs(x) * 0.6], [x, 6]], rgba(WOOD[4], 0.25), 1);
    for (const y of [-52, -12]) P.add(soft([[-26, y], [26, y], [26, y + 6], [-26, y + 6]]), GOLD[2], true, { lw: 0.7, lc: GOLD[3] });
    // the star window, lit
    const st = [];
    for (let k = 0; k < 10; k++) st.push([Math.cos((k / 10) * TAU - 1.57) * (k % 2 ? 4.4 : 9), -64 + Math.sin((k / 10) * TAU - 1.57) * (k % 2 ? 4.4 : 9)]);
    P.add(soft(st), '#fff2c8', true, { lw: 0.8, lc: GOLD[3] });
    P.add(ell(14, -30, 3, 3), GOLD[1], true, { lw: 0.7, lc: GOLD[3] });
    letterSign(P, 0, -32, 'BACKSTAGE', 'backstage', 48);
    // shut: two thorny vines wave across it, curling at their ends, a sad drooping bud on each
    if (shut) for (const [y0, d] of [[-58, 1], [-22, -1]]) {
      const line = cr([[-34, y0 + d * 4], [-16, y0 - d * 7], [0, y0 + d * 5], [16, y0 - d * 6], [34, y0 + d * 3]], false, 6);
      P.stroke(line, '#5e7e66', 3.2);
      P.stroke(line, '#86a88a', 1.4);
      for (const [cx, s] of [[-34, -1], [34, 1]]) P.stroke(cr([[cx, y0 + d * 4], [cx + s * 5, y0 + d * 4 - 4], [cx + s * 2, y0 + d * 4 - 8], [cx - s * 1, y0 + d * 4 - 5]], false, 4), '#5e7e66', 2);
      for (let i = 2; i < line.length - 1; i += 3) {
        const [tx, ty] = line[i];
        const up = i % 2 ? -1 : 1;
        P.add(poly([[tx - 2, ty], [tx + 2, ty], [tx + 0.6, ty + up * 5]]), '#b88a9a', true, { lw: 0.5, lc: '#7a5a6a' });
      }
      const [bx, by] = line[Math.floor(line.length / 2)];
      P.add(soft([[bx - 3, by + 2], [bx, by + 10], [bx + 3, by + 2], [bx, by]]), VELVET[1], true, { lw: 0.6, lc: VELVET[3] });
    }
  }, { out: INK, lw: 1.2 });
}

// ---------- each gathering spot's place ----------
// whisperberries: a mound of soft soil with a ring of pebbles; silk-grass: a carved planter box; honey: the hive hung
// under the catwalk's beam; the moonbell: a little pot on a stand in the box.
export function placePiece(kind, seed) {
  return piece(`gl:place:${kind}:${seed % 4}`, [-36, -30, 36, 46], (P) => {
    const r = rng(seed + 3);
    if (kind === 'fruit') {
      // (heaped up out of the ground, its foot on down below the floor line: index.js plants it)
      P.add(soft([[-26, 12], [-25, 2], [-16, -5], [16, -5], [25, 2], [26, 12]]), lin(0, -5, 0, 2, [[0, SOIL[0]], [1, SOIL[1]]]), true, { lw: 0.9, lc: SOIL[3] });
      for (let i = 0; i < 6; i++) P.add(ell(-20 + i * 8 + r() * 2, 0, 3.4, 2.4), [STONE[1], STONE[2], '#e8dcd0'][i % 3], true, { lw: 0.6, lc: STONE[4] });
    } else if (kind === 'fruitbowl') {
      // (off the turf, on a floor of wood or velvet: a low stone bowl of soil instead of a mound, flat on its floor)
      P.add(soft([[-22, 8], [-23, 0], [-26, -12], [26, -12], [23, 0], [22, 8]], 3), lin(0, -12, 0, 1, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.9, lc: STONE[4] });
      P.add(soft([[-27, -9], [-28, -14], [28, -14], [27, -9]], 2.5), STONE[1], true, { lw: 0.8, lc: STONE[4] });
      P.add(soft([[-22, -13], [-14, -19], [14, -19], [22, -13]]), lin(0, -19, 0, -13, [[0, SOIL[0]], [1, SOIL[1]]]), true, { lw: 0.8, lc: SOIL[3] });
      for (let i = 0; i < 5; i++) P.add(ell(-16 + i * 8 + r() * 2, -14, 3.2, 2.2), [STONE[1], '#e8dcd0', STONE[2]][i % 3], true, { lw: 0.6, lc: STONE[4] });
      P.detail(soft([[-20, -5], [20, -5], [20, -3], [-20, -3]]), rgba(STONE[4], 0.2));
    } else if (kind === 'fiber') {
      P.add(soft([[-26, 8], [-25, 0], [-24, -14], [24, -14], [25, 0], [26, 8]], 3), lin(0, -14, 0, 2, [[0, WOOD[0]], [1, WOOD[2]]]), true, { lw: 1, lc: WOOD[4] });
      P.stroke([[-22, -10], [22, -10]], GOLD[2], 1.4);
      for (const x of [-14, 0, 14]) P.add(ell(x, -4, 3, 3), VELVET[1], true, { lw: 0.6, lc: VELVET[3] });
    } else if (kind === 'honey') {
      // (hung under the beam: from the floor line down)
      P.stroke([[0, 10], [0, 18]], '#8a7058', 1.2);
      const hv = soft([[-12, 20], [-14, 32], [-8, 42], [8, 42], [14, 32], [12, 20], [0, 16]]);
      P.add(hv, lin(0, 16, 0, 42, [[0, '#fff0b8'], [1, '#e8c070']]), true, { lw: 1, lc: '#b8904a' });
      for (const y of [25, 31, 37]) P.stroke(cr([[-12, y], [0, y + 1.6], [12, y]], false, 3), rgba('#b8904a', 0.55), 1);
      P.add(ell(0, 39, 3, 2), '#6a5040', false);
    } else {
      P.add(soft([[-6, 8], [-6, 1], [-8, -6], [8, -6], [6, 1], [6, 8]], 2), lin(0, -6, 0, 2, [[0, STONE[1]], [1, STONE[3]]]), true, { lw: 0.8, lc: STONE[4] });
      P.add(ell(0, -6, 9, 2.4), STONE[1], true, { lw: 0.8, lc: STONE[4] });
    }
  }, { out: INK, lw: 0.9 });
}
