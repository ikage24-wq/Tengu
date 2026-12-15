// Lady Chanterelle's cast looks for her remade fight (2026-11-29, world/chanterelle.js): each telegraph drawn
// whole in her own look (no plain floor marker under it: render/bossfx.js OWN_WARN) while its cast winds up
// (`warn`, p 0..1 through the warning), and in place of the plain flash as it lands (`hit`, u 0..1 over its
// hold). Her day's foraging in her colours: golden chanterelles, red toadstools with cream spots, loam and
// willow, moss, her rust ribbon. Every shape is rounded and outlined in a deeper shade of its own colour,
// every motion eased and smooth (positions never rounded, nothing random: each bit's own seed).
//   chJab      Trowel Jab (the tank's marker): her trowel, huge, drawn back over the tank, quivering as it
//              sights; landing, it stabs into the floor: clods flung, cracks, a ring of dust
//   chTsk      Tsk, Tsk! (everyone): a speech bubble over her with a wagging finger, rings of scolding
//              rolling out; landing, one great ring sweeping the room, the word thrown out over everyone
//   chSpore    Spore Shake (one on each of you): a golden spore cloud gathering over you, a ring of little
//              chanterelles budding round your feet; landing, the cloud bursts in a shower of gold motes
//   chMound    Truffle Hunt's mounds: the loam heaving up into a mound, crumbs trickling, toadstool tips
//              poking out; landing, it bursts into a fairy ring of toadstools, clods flying
//   chTruffle  Truffle Hunt's gold plot (harmless): a mound glinting gold, her truffle peeking out, a column
//              of soft gold light and a bouncing sparkle over it; landing, the truffle pops up, ting!
//   chJudge    Good Mushroom, Bad Mushroom (a side of the room): a giant golden chanterelle and a giant red
//              toadstool sprouting either side of her, the toadstool's side hazed in its spores (with a
//              switch they sink and come up swapped); landing, the toadstool bursts, its cloud rolling
//              over its whole side
//   chTip      Basket Tip (a stack): a great willow trug overhead, tipping further as it comes, a few finds
//              tumbling out early; landing, its whole load pours down, mushrooms bouncing out
//   chCrop     Bumper Crop (a row each): buds pushing up through the cracking floor; landing, a clump of
//              mushrooms springs up and settles back

// (2026-12-15, the player: "heavily polished art effects and animations fitting their own unique style": redrawn out of
// her own garden. Her mark is her rust ribbon, tied in a bow round you; her scolding goes out in lace like her collar's;
// her trug is the very one on her arm, tipped over a picnic cloth; the best mushroom wins a rosette and the worst a
// BAD! sign; her mushrooms are the ones growing in her beds, render/kitchengarden/folk.js.)
import { glow, pen, ell, hash, sstep, clamp, TAU, mix, smooth, cue } from '../marigold/fx.js';
import { W, S, band, twang, ease, easeIn, springy, sinp, brush, arcPts, cloud, dust, sparkle, burst, shock, streak, letters } from '../softfx.js';
import { at } from '../canopydoor/paint.js';
import { drawCarved } from '../canopydoor/carve.js';
import { chantPiece, toadPiece } from '../kitchengarden/folk.js';
import { stakePiece } from '../kitchengarden/pieces.js';
import { phase } from '../phase.js';
import { trug } from './trug.js';

const CAP = ['#fff2bc', '#ffd270', '#f4aa3e', '#c87a26', '#8a4e16'];
const CREAM = ['#fffdf4', '#fff2d8', '#ead8b4', '#b89a72'];
const LOAM = ['#d8b48a', '#b0825a', '#82593a', '#563820', '#3a2414'];
const WILLOW = ['#f6dca4', '#dcb06a', '#b07e3c', '#734c22'];
const MOSS = ['#d4eaa0', '#9ccb6a', '#6a9e46', '#3e6a2a'];
const RUST = ['#f4a27a', '#d8683a', '#a8462a', '#6e2a1a'];
const STEEL = ['#ffffff', '#dfe6ee', '#a8b4c4', '#6a7486'];
const GOLDG = '#ffe08a';
// her lettering (ui/closeup.js TYPE)
const FACE = 'Fraunces, "Trebuchet MS", serif';

// ---------- Painters ----------
// A golden chanterelle and a red toadstool out of her own beds, standing on (x, y). s: about the cap's half width; sq
// squashes it (a puff, a pop); v which one of the bed's it is; `cross`: the toadstool's caught at it.
export function chanty(ctx, x, y, s, tilt = 0, al = 1, sq = 0, v = 0) {
  if (al <= 0.01 || s <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const k = s / 12;
  at(ctx, chantPiece(v), x, y, tilt, k * (1 + sq * 0.2), k * (1 - sq * 0.2));
  ctx.restore();
}
export function toadstool(ctx, x, y, s, al = 1, sq = 0, tilt = 0, cross = false, v = 0) {
  if (al <= 0.01 || s <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const k = s / 13;
  at(ctx, toadPiece(v, cross ? 1 : 0), x, y, tilt, k * (1 + sq * 0.2), k * (1 - sq * 0.2));
  ctx.restore();
}
// A clod of loam (flung), a rounded lump lit on top, a crumb or two of moss on it.
function clod(ctx, x, y, r, ang, al = 1, seed = 0) {
  if (al <= 0.01 || r <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  const pts = [];
  for (let i = 0; i < 6; i++) {
    const an = (i / 6) * TAU;
    const k = 0.8 + hash(seed * 7.1 + i) * 0.35;
    pts.push([Math.cos(an) * r * k, Math.sin(an) * r * k * 0.82]);
  }
  smooth(ctx, pts);
  pen(ctx, LOAM[4], Math.max(0.5, r * 0.3));
  ctx.stroke();
  ctx.fillStyle = LOAM[2];
  ctx.fill();
  ell(ctx, -r * 0.2, -r * 0.28, r * 0.5, r * 0.28, -0.2);
  ctx.fillStyle = LOAM[1];
  ctx.fill();
  if (seed % 3 === 0) {
    ell(ctx, r * 0.3, -r * 0.4, r * 0.3, r * 0.18);
    ctx.fillStyle = MOSS[2];
    ctx.fill();
  }
  ctx.restore();
}
// A soft puff of spores (gold or toadstool rose).
const SPORE = [['#fff6cc', '#fbd67c', '#e6a848'], ['#ffdcd2', '#f7a899', '#dd7468']];
const puff = (ctx, x, y, r, al, rose = false) => cloud(ctx, x, y, r * 1.05, al, SPORE[rose ? 1 : 0]);
// A spore mote: a soft round with a bright heart (cute, never a speck).
export function mote(ctx, x, y, s, al, rose = false) {
  if (al <= 0.01 || s <= 0.05) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, s * 2.4, rose ? '#ff9a8a' : '#ffd66a', 0.4);
  ell(ctx, x, y, s, s);
  ctx.fillStyle = rose ? '#ffd0c4' : '#fff2b0';
  ctx.fill();
  ctx.restore();
}
// A floor ring: a flat ellipse round (x, y), a soft fill and an outline.
function floorRing(ctx, x, y, rx, fill, rim, al, w = 1.6) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ell(ctx, x, y, rx, rx * 0.24);
  ctx.fillStyle = fill;
  ctx.fill();
  pen(ctx, rim, w);
  ctx.stroke();
  ctx.restore();
}
// A mound of loam heaving up from the floor at (x, y): w its foot's width, h its height; lumps from its seed,
// crumbs on it, pebbles, little rootlets, a crack opening as it swells (`crack` 0..1).
function mound(ctx, x, y, w, h, al, seed, crack = 0, gold = false) {
  if (al <= 0.01 || h <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const n = 9;
  const pts = [[x - w / 2, y + 0.5]];
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const bump = Math.sin(k * Math.PI) ** 0.8;
    const lump = 1 + (hash(seed * 3.3 + i) - 0.5) * 0.24;
    pts.push([x - w / 2 + w * k, y - h * bump * lump]);
  }
  pts.push([x + w / 2, y + 0.5]);
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) ctx.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  ctx.lineTo(...pts[pts.length - 1]);
  ctx.closePath();
  const path = new Path2D();
  path.moveTo(...pts[0]);
  for (let i = 1; i < pts.length - 1; i++) path.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
  path.lineTo(...pts[pts.length - 1]);
  path.closePath();
  pen(ctx, LOAM[4], 1.4);
  ctx.stroke(path);
  const g = ctx.createLinearGradient(x, y - h, x, y);
  g.addColorStop(0, gold ? '#e8c27a' : LOAM[1]);
  g.addColorStop(0.55, gold ? '#b8864a' : LOAM[2]);
  g.addColorStop(1, LOAM[3]);
  ctx.fillStyle = g;
  ctx.fill(path);
  ctx.save();
  ctx.clip(path);
  // light along its crown
  ell(ctx, x - w * 0.08, y - h * 0.82, w * 0.3, h * 0.2, -0.05);
  ctx.fillStyle = gold ? 'rgba(255,236,170,0.55)' : 'rgba(232,200,160,0.45)';
  ctx.fill();
  // crumbs and pebbles over it
  for (let i = 0; i < 9; i++) {
    const cx = x + (hash(seed + i * 1.7) - 0.5) * w * 0.8;
    const top = Math.sin(clamp((cx - (x - w / 2)) / w, 0, 1) * Math.PI) ** 0.8 * h;
    const cy = y - top * (0.25 + hash(seed + i * 2.9) * 0.6);
    const r = 0.8 + hash(seed + i * 4.1) * 1.4;
    ell(ctx, cx, cy, r, r * 0.8);
    ctx.fillStyle = i % 3 === 0 ? '#c8bcae' : i % 3 === 1 ? LOAM[3] : LOAM[0];
    ctx.fill();
  }
  // rootlets curling out of it
  pen(ctx, 'rgba(120,80,48,0.75)', 0.6);
  for (let i = 0; i < 3; i++) {
    const cx = x + (i - 1) * w * 0.26;
    const top = Math.sin(clamp((cx - (x - w / 2)) / w, 0, 1) * Math.PI) ** 0.8 * h;
    ctx.beginPath();
    ctx.moveTo(cx, y - top * 0.4);
    ctx.quadraticCurveTo(cx + 3, y - top * 0.6, cx + 1 + (i - 1) * 2, y - top * 0.8);
    ctx.stroke();
  }
  // its crack opening at the top
  if (crack > 0.01) {
    const cp = [];
    for (let i = 0; i <= 14; i++) {
      const q = i / 14 - 0.5;
      cp.push([x + q * w * 0.4 * crack, y - h * (0.9 - q * q * 0.5) + Math.sin(q * 13) * 1.1]);
    }
    brush(ctx, cp, (q) => (1 + crack * 2.4) * Math.sin(Math.PI * q), LOAM[4]);
  }
  ctx.restore();
  ctx.restore();
}
// A truffle: a dark knobbly round, warty, a gold glint.
function truffle(ctx, x, y, r, al, glint) {
  if (al <= 0.01 || r <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const pts = [];
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU;
    const k = 0.9 + hash(i * 5.3) * 0.18;
    pts.push([x + Math.cos(an) * r * k, y + Math.sin(an) * r * k * 0.9]);
  }
  smooth(ctx, pts);
  pen(ctx, '#2a1a14', Math.max(0.6, r * 0.18));
  ctx.stroke();
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r * 1.1);
  g.addColorStop(0, '#8a6448');
  g.addColorStop(0.6, '#5a3c2a');
  g.addColorStop(1, '#3a2418');
  ctx.fillStyle = g;
  ctx.fill();
  for (let i = 0; i < 7; i++) {
    const an = hash(i * 2.2) * TAU;
    const d = hash(i * 3.7) * r * 0.7;
    ell(ctx, x + Math.cos(an) * d, y + Math.sin(an) * d * 0.9, r * 0.1, r * 0.08);
    ctx.fillStyle = 'rgba(160,120,90,0.6)';
    ctx.fill();
  }
  sparkle(ctx, x - r * 0.35, y - r * 0.45, r * 0.55 * glint, glint, '#ffe8a0');
  ctx.restore();
}
// Her trowel, big: a steel blade, a brass ferrule, a turned wooden handle. Drawn tip down along +y from
// (x, y) (its tip), turned by ang.
function trowel(ctx, x, y, s, ang, al = 1, glint = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  // blade: a rounded leaf of steel, its point at the origin
  const bl = s * 2.2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(s * 0.9, -bl * 0.3, s * 0.82, -bl * 0.86, s * 0.3, -bl);
  ctx.lineTo(-s * 0.3, -bl);
  ctx.bezierCurveTo(-s * 0.82, -bl * 0.86, -s * 0.9, -bl * 0.3, 0, 0);
  ctx.closePath();
  pen(ctx, STEEL[3], Math.max(0.7, s * 0.12));
  ctx.stroke();
  const gb = ctx.createLinearGradient(-s, 0, s, 0);
  gb.addColorStop(0, STEEL[2]);
  gb.addColorStop(0.4, STEEL[0]);
  gb.addColorStop(0.62, STEEL[1]);
  gb.addColorStop(1, STEEL[2]);
  ctx.fillStyle = gb;
  ctx.fill();
  pen(ctx, 'rgba(106,116,134,0.5)', Math.max(0.4, s * 0.06));
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.3);
  ctx.lineTo(0, -bl * 0.92);
  ctx.stroke();
  // shank and ferrule
  ctx.beginPath();
  ctx.roundRect(-s * 0.14, -bl - s * 0.7, s * 0.28, s * 0.72, s * 0.08);
  ctx.fillStyle = STEEL[2];
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-s * 0.3, -bl - s * 1.0, s * 0.6, s * 0.36, s * 0.12);
  pen(ctx, '#8a5a1a', Math.max(0.5, s * 0.08));
  ctx.stroke();
  ctx.fillStyle = '#e8b84a';
  ctx.fill();
  // handle, turned wood with a ring
  ctx.beginPath();
  ctx.moveTo(-s * 0.26, -bl - s * 0.98);
  ctx.quadraticCurveTo(-s * 0.4, -bl - s * 1.8, -s * 0.3, -bl - s * 2.6);
  ctx.quadraticCurveTo(0, -bl - s * 2.82, s * 0.3, -bl - s * 2.6);
  ctx.quadraticCurveTo(s * 0.4, -bl - s * 1.8, s * 0.26, -bl - s * 0.98);
  ctx.closePath();
  pen(ctx, WILLOW[3], Math.max(0.6, s * 0.1));
  ctx.stroke();
  const gh = ctx.createLinearGradient(-s * 0.4, 0, s * 0.4, 0);
  gh.addColorStop(0, WILLOW[2]);
  gh.addColorStop(0.4, WILLOW[1]);
  gh.addColorStop(1, WILLOW[3]);
  ctx.fillStyle = gh;
  ctx.fill();
  pen(ctx, WILLOW[3], Math.max(0.4, s * 0.07));
  ctx.beginPath();
  ctx.moveTo(-s * 0.34, -bl - s * 1.9);
  ctx.quadraticCurveTo(0, -bl - s * 1.8, s * 0.34, -bl - s * 1.9);
  ctx.stroke();
  ctx.restore();
  if (glint > 0.01) {
    const gx = x + Math.sin(ang) * s * 1.4;
    const gy = y - Math.cos(ang) * s * 1.4;
    sparkle(ctx, gx - s * 0.3, gy, s * 0.9 * glint, glint);
  }
}
// Her own trug (chanterelle/trug.js), grown great, tipped by `tilt` about its middle at (x, y); s about half its width;
// load 0..1 how much is left in it.
function bigTrug(ctx, x, y, s, tilt, al, load = 1) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const k = s / 5;
  ctx.scale(k, k);
  ctx.translate(0, -9);
  const o = { load, lw: 2 / k, trowel: false };
  trug(ctx, BARE, 'line', [0, 0], o);
  trug(ctx, BARE, 'fill', [0, 0], o);
  ctx.restore();
}
const BARE = { parts: {}, flash: 0 };
// Her rust ribbon laid on the floor round (x, y), r its reach: drawn from its back both ways to the front as `g` goes
// 0..1, tied there in a bow (`tie` 0..1, springing; a little to one side, clear of your name under your feet), its loops
// pricked up by `wag`.
const BOW = 0.85;
function ribbonRing(ctx, x, y, r, g, tie, al = 1, wag = 0) {
  if (al <= 0.01 || g <= 0.01) return;
  const A0 = -Math.PI / 2 + BOW;
  ctx.save();
  ctx.globalAlpha *= al;
  for (const [w, c, dy] of [[5.4, RUST[3], 0.5], [4, RUST[1], 0], [1.5, RUST[0], -0.9]]) {
    for (const sd of [-1, 1]) {
      const pts = arcPts(x, y + dy, r, r * 0.24, A0, A0 + sd * Math.PI * g, 26);
      // (it lies flat: broad where it comes toward you, fine where it turns at the sides)
      brush(ctx, pts, (u) => {
        const a = A0 + sd * Math.PI * g * u;
        return w * (0.42 + 0.5 * Math.abs(Math.sin(a)) + (Math.sin(a) > 0 ? 0.12 : 0));
      }, c);
    }
  }
  if (tie > 0.02) {
    const by = y + Math.sin(Math.PI / 2 + BOW) * r * 0.24;
    const bx = x + Math.cos(Math.PI / 2 + BOW) * r;
    const s = 4.6 * tie;
    const loop = (sd) => {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.bezierCurveTo(bx + sd * s * 0.7, by - s * (1.5 + wag), bx + sd * s * 2.3, by - s * (1.2 + wag), bx + sd * s * 2.1, by - s * 0.1);
      ctx.bezierCurveTo(bx + sd * s * 1.9, by + s * 0.75, bx + sd * s * 0.7, by + s * 0.5, bx, by);
      ctx.closePath();
    };
    const tail = (sd) => {
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.quadraticCurveTo(bx + sd * s * 0.9, by + s * 0.5, bx + sd * s * (1.5 + wag * 0.5), by + s * 1.7);
      ctx.lineTo(bx + sd * s * 0.95, by + s * 1.42);
      ctx.lineTo(bx + sd * s * 0.62, by + s * 1.95);
      ctx.quadraticCurveTo(bx + sd * s * 0.3, by + s * 0.9, bx, by);
      ctx.closePath();
    };
    for (const pass of [0, 1]) {
      for (const f of [tail, loop]) {
        for (const sd of [-1, 1]) {
          f(sd);
          if (pass) {
            ctx.fillStyle = f === loop ? RUST[1] : RUST[2];
            ctx.fill();
          } else {
            pen(ctx, RUST[3], 1.5);
            ctx.stroke();
          }
        }
      }
    }
    for (const sd of [-1, 1]) {
      brush(ctx, [[bx + sd * s * 0.5, by - s * 0.35], [bx + sd * s * 1.1, by - s * (0.72 + wag * 0.6)], [bx + sd * s * 1.7, by - s * (0.66 + wag * 0.8)]], (u) => s * 0.26 * Math.sin(Math.PI * u), RUST[0]);
    }
    ell(ctx, bx, by, s * 0.5, s * 0.46);
    pen(ctx, RUST[3], 1.4);
    ctx.stroke();
    ctx.fillStyle = RUST[1];
    ctx.fill();
    ell(ctx, bx - s * 0.12, by - s * 0.16, s * 0.2, s * 0.12);
    ctx.fillStyle = RUST[0];
    ctx.fill();
  }
  ctx.restore();
}
// The hole she digs: turned earth heaped round it (g 0..1 how far it's dug). `part` 'back' or 'front', so things stand
// in it.
function dug(ctx, x, y, r, g, al, part) {
  if (al <= 0.01 || g <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  if (part === 'back') {
    ell(ctx, x, y, r * g, r * 0.24 * g);
    ctx.fillStyle = LOAM[4];
    ctx.fill();
  }
  const back = part === 'back';
  const list = back ? [[-0.72, -0.1, 0.7], [-0.3, -0.2, 0.95], [0.16, -0.22, 0.8], [0.62, -0.13, 0.9]] : [[-1, 0.02, 0.95], [1, 0.03, 1.05], [-0.62, 0.17, 1.15], [0.64, 0.17, 1], [-0.14, 0.24, 0.9], [0.28, 0.23, 1.1]];
  earth(ctx, list.map(([u, v, k], i) => [x + u * r * (0.55 + 0.5 * g), y + v * r * (0.6 + 0.4 * g) + 1.5, r * (0.36 + 0.06 * hash(i * 3.7)) * (0.5 + 0.5 * g), r * 0.36 * k * g]));
  ctx.restore();
}
// Turned earth: little heaps [x, y, half width, height] overlapping in one shape, each flat on the floor, lit on its
// crown, a crumb in its side.
function earth(ctx, heaps) {
  const lay = (gw, gh, c) => {
    ctx.beginPath();
    for (const [cx, cy, hw, h] of heaps) {
      ctx.moveTo(cx - hw - gw, cy + gh * 0.5);
      ctx.bezierCurveTo(cx - hw * 0.75 - gw, cy - h * 0.5, cx - hw * 0.5, cy - h - gh, cx, cy - h - gh);
      ctx.bezierCurveTo(cx + hw * 0.5, cy - h - gh, cx + hw * 0.75 + gw, cy - h * 0.5, cx + hw + gw, cy + gh * 0.5);
      ctx.quadraticCurveTo(cx, cy + 1.6 + gh, cx - hw - gw, cy + gh * 0.5);
    }
    ctx.fillStyle = c;
    ctx.fill();
  };
  lay(0.9, 0.9, LOAM[4]);
  lay(0, 0, LOAM[2]);
  for (const [cx, cy, hw, h] of heaps) {
    brush(ctx, [[cx - hw * 0.62, cy - h * 0.46], [cx - hw * 0.3, cy - h * 0.8], [cx + hw * 0.08, cy - h * 0.84], [cx + hw * 0.36, cy - h * 0.66]], (u) => h * 0.3 * Math.sin(Math.PI * u), LOAM[1]);
    ell(ctx, cx + hw * 0.3, cy - h * 0.22, 0.9, 0.7);
    ctx.fillStyle = LOAM[3];
    ctx.fill();
  }
}
// A checked picnic cloth spread on the floor round (x, y), unrolled g 0..1 from its middle, a lace hem round it.
function picnic(ctx, x, y, r, g, al, air = 0) {
  if (al <= 0.01 || g <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const R = r * g;
  const n = 30;
  const hem = (k, d) => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * TAU;
      // (its edge lifts in a slow ripple as air gets under it)
      const q = R * k + d;
      const px = x + Math.cos(a) * q;
      const py = y + Math.sin(a) * q * 0.24 - air * (1 + Math.sin(a * 3 + 0.9)) * 0.9;
      if (!i) ctx.moveTo(px, py);
      else {
        const m = ((i - 0.5) / n) * TAU;
        const b = R * k + d + (d ? 4.2 : 0);
        ctx.quadraticCurveTo(x + Math.cos(m) * b, y + Math.sin(m) * b * 0.24 - air * (1 + Math.sin(m * 3 + 0.9)) * 0.9, px, py);
      }
    }
    ctx.closePath();
  };
  hem(1, 2.2);
  pen(ctx, RUST[2], 1.5);
  ctx.stroke();
  ctx.fillStyle = CREAM[0];
  ctx.fill();
  hem(1, 0);
  ctx.fillStyle = '#fff4e6';
  ctx.fill();
  ctx.save();
  ctx.clip();
  ctx.translate(x, y - air);
  ctx.scale(1, 0.24);
  ctx.rotate(0.32);
  const st = r * 0.23;
  ctx.fillStyle = 'rgba(216,88,58,0.5)';
  for (let i = -5; i <= 5; i++) {
    ctx.fillRect(i * st - st * 0.25, -r * 1.2, st * 0.5, r * 2.4);
    ctx.fillRect(-r * 1.2, i * st - st * 0.25, r * 2.4, st * 0.5);
  }
  ctx.restore();
  hem(1, 0);
  pen(ctx, RUST[1], 0.8);
  ctx.stroke();
  ctx.restore();
}
// The winner's rosette: pleated rust round a gold button, two tails; s its size, g 0..1 pinned on.
function rosette(ctx, x, y, s, g, al, sway = 0) {
  if (al <= 0.01 || g <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(g, g);
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(sd * s * 0.06, 0);
    ctx.lineTo(sd * s * 0.75, s * 0.4);
    ctx.quadraticCurveTo(sd * s * 0.95, s * 1.4, sd * s * (0.8 + sway), s * 2.1);
    ctx.lineTo(sd * s * 0.5, s * 1.8);
    ctx.lineTo(sd * s * 0.12, s * 2.15);
    ctx.closePath();
    pen(ctx, RUST[3], s * 0.2);
    ctx.stroke();
    ctx.fillStyle = sd < 0 ? RUST[1] : RUST[2];
    ctx.fill();
  }
  const N = 12;
  const frill = (r) => {
    ctx.beginPath();
    for (let i = 0; i <= N; i++) {
      const a = (i / N) * TAU;
      const p = [Math.cos(a) * r, Math.sin(a) * r];
      if (!i) ctx.moveTo(...p);
      else {
        const m = ((i - 0.5) / N) * TAU;
        ctx.quadraticCurveTo(Math.cos(m) * r * 1.3, Math.sin(m) * r * 1.3, ...p);
      }
    }
    ctx.closePath();
  };
  frill(s);
  pen(ctx, RUST[3], s * 0.22);
  ctx.stroke();
  ctx.fillStyle = RUST[1];
  ctx.fill();
  for (let i = 0; i < N; i++) {
    const a = (i / N) * TAU;
    brush(ctx, [[Math.cos(a) * s * 0.5, Math.sin(a) * s * 0.5], [Math.cos(a) * s * 0.78, Math.sin(a) * s * 0.78], [Math.cos(a) * s, Math.sin(a) * s]], (u) => s * 0.13 * u, RUST[2]);
  }
  frill(s * 0.56);
  ctx.fillStyle = CREAM[0];
  ctx.fill();
  ell(ctx, 0, 0, s * 0.46, s * 0.46);
  ctx.fillStyle = '#f0b440';
  ctx.fill();
  ell(ctx, -s * 0.08, -s * 0.1, s * 0.3, s * 0.28);
  ctx.fillStyle = '#ffe08a';
  ctx.fill();
  ctx.restore();
}
// Her BAD! sign, off the top bed, knocked into the floor: g 0..1 (springing), and the knock's wobble.
function badSign(ctx, x, y, k, g, al, rot = 0) {
  if (al <= 0.01 || g <= 0.02) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(k * Math.min(1, 0.4 + g * 0.6), k * g);
  ctx.translate(0, (1 - Math.min(1, g)) * 8);
  at(ctx, stakePiece(52), 0, 0);
  drawCarved(ctx, 'BAD!', 0, -23.6, 10.5, 'ring');
  ctx.restore();
}
// Her gloved hand with a raised, wagging finger (the Tsk bubble's picture).
function wagFinger(ctx, x, y, s, ang, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.roundRect(-s * 0.28, -s * 1.5, s * 0.56, s * 1.3, s * 0.28);
  pen(ctx, '#1e1a24', s * 0.16);
  ctx.stroke();
  ctx.fillStyle = '#453f50';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-s * 0.7, -s * 0.4, s * 1.4, s * 1.1, s * 0.4);
  ctx.stroke();
  ctx.fill();
  ell(ctx, -s * 0.12, -s * 1.3, s * 0.12, s * 0.2);
  ctx.fillStyle = 'rgba(160,150,180,0.7)';
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-s * 0.74, s * 0.55, s * 1.48, s * 0.36, s * 0.16);
  ctx.fillStyle = CREAM[0];
  ctx.fill();
  ctx.restore();
}
// A rounded speech bubble with a tail toward (tx, ty).
function bubble(ctx, x, y, w, h, tx, ty, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  // (one outline, its tail growing out of its lower edge toward whoever's talking)
  const r = Math.min(h / 2, w / 2);
  const tr = clamp(tx < x ? x - w * 0.22 : x + w * 0.22, x - w / 2 + r, x + w / 2 - r);
  const hw = Math.min(w * 0.08, 5);
  ctx.beginPath();
  ctx.moveTo(x - w / 2 + r, y - h / 2);
  ctx.lineTo(x + w / 2 - r, y - h / 2);
  ctx.arc(x + w / 2 - r, y, r, -Math.PI / 2, Math.PI / 2);
  ctx.lineTo(tr + hw, y + h / 2);
  ctx.quadraticCurveTo(tr + hw * 0.2, mix(y + h / 2, ty, 0.6), tx, ty);
  ctx.quadraticCurveTo(tr - hw * 1.6, mix(y + h / 2, ty, 0.45), tr - hw, y + h / 2);
  ctx.lineTo(x - w / 2 + r, y + h / 2);
  ctx.arc(x - w / 2 + r, y, r, Math.PI / 2, Math.PI * 1.5);
  ctx.closePath();
  pen(ctx, RUST[2], 1.8);
  ctx.stroke();
  ctx.fillStyle = CREAM[0];
  ctx.fill();
  ctx.restore();
}
// Where her head is over (x, y), the spot a zone was laid from her.
const headOf = (z, x, y) => [x, y - (z.from?.def?.h ?? 96) * 1.02];

// ---------- Timelines (2026-11-29, the player: "the effects needs to be heavily detailed and have a lot of
// frames, and a lot of transitions animations"). Every look runs as overlapping stages, each eased into the
// next (never a cut): a build-up in several steps through its warning, then on landing an impact (a flash, a
// burst, rings rolling out), its aftermath (debris arcing and bouncing, dust rolling and curling up) and a
// slow settle and fade. Dozens of bits, each on its own seed and its own moment. ----------
// The loam parting round (x, y): n soft furrows running out over the floor, wandering, each swelling and tapering, lit
// along its near lip; grown to g; warm light down in them while hot.
function cracks(ctx, x, y, len, n, g, seed, al, hot = 0, half = true) {
  if (al <= 0.01 || g <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  for (let i = 0; i < n; i++) {
    const an = half ? Math.PI * (1.02 + ((i + 0.5) / n) * 0.96) : (i / n) * TAU + hash(seed + i) * 0.4;
    const L = len * (0.62 + hash(seed * 3 + i) * 0.5) * g;
    const bend = (hash(seed + i * 7) - 0.5) * 0.7;
    const pts = [];
    for (let k = 0; k <= 12; k++) {
      const u = k / 12;
      const a = an + bend * u + Math.sin(u * 7 + i) * 0.07;
      pts.push([x + Math.cos(a) * L * (0.12 + u * 0.88), y + Math.sin(a) * L * (0.12 + u * 0.88) * 0.24]);
    }
    const wd = (k) => (u) => k * Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84)) ** 0.8;
    brush(ctx, pts.map(([a, b]) => [a, b + 0.8]), wd(2.8), rgbaLoam(0.7));
    brush(ctx, pts, wd(2.1), LOAM[4]);
    if (hot > 0.01) brush(ctx, pts, wd(1.1), `rgba(255,206,130,${0.9 * hot})`);
  }
  ctx.restore();
}
const rgbaLoam = (a) => `rgba(216,180,138,${a})`;
// A little leaf, fluttering (flip: its turn, -1..1, as it spins over).
function leaf(ctx, x, y, s, ang, al, flip = 1) {
  if (al <= 0.01 || s <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(1, Math.max(0.15, Math.abs(flip)));
  ctx.beginPath();
  ctx.moveTo(-s, 0);
  ctx.quadraticCurveTo(0, -s * 0.75, s, 0);
  ctx.quadraticCurveTo(0, s * 0.75, -s, 0);
  ctx.closePath();
  pen(ctx, MOSS[3], Math.max(0.4, s * 0.16));
  ctx.stroke();
  ctx.fillStyle = flip >= 0 ? MOSS[1] : MOSS[2];
  ctx.fill();
  pen(ctx, 'rgba(240,250,200,0.7)', Math.max(0.3, s * 0.08));
  ctx.beginPath();
  ctx.moveTo(-s * 0.8, 0);
  ctx.quadraticCurveTo(0, -s * 0.12, s * 0.8, 0);
  ctx.stroke();
  ctx.restore();
}
// (dust lifting off the floor: a small cloud rising and drawing in)
const wisp = (ctx, x, y, s, al) => cloud(ctx, x, y - s, s * 1.1, al * 0.9, ['#fbeedb', '#ecd4b2', '#cfae86']);
// Crumbs of loam flung from (x, y) both ways and pattering down (u 0..1 through their flight).
function crumbs(ctx, x, y, n, u, spread, hgt, seed, al) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  for (let i = 0; i < n; i++) {
    const t = clamp(u * 1.4 - hash(seed + i * 1.7) * 0.4, 0, 1);
    if (t <= 0) continue;
    const side = i % 2 ? 1 : -1;
    const sp = spread * (0.3 + hash(seed + i * 2.3) * 0.7);
    const hv = hgt * (0.4 + hash(seed + i * 3.1) * 0.6);
    const px = x + side * sp * t;
    const py = Math.min(y - 0.6, y - 2 - hv * t * 2 + hv * 2 * t * t);
    const r = 0.55 + hash(seed + i * 4.9) * 0.75;
    ell(ctx, px, py, r, r * 0.85);
    ctx.fillStyle = [LOAM[2], LOAM[3], LOAM[1]][i % 3];
    ctx.fill();
  }
  ctx.restore();
}
// A flake (a shard of bubble, gold confetti): a rounded chip turning over as it flies (flip -1..1).
function flake(ctx, x, y, s, ang, flip, fill, al, rim) {
  if (al <= 0.01 || s <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(Math.max(0.12, Math.abs(flip)), 1);
  ctx.beginPath();
  ctx.roundRect(-s, -s * 0.6, s * 2, s * 1.2, s * 0.5);
  if (rim) {
    pen(ctx, rim, Math.max(0.4, s * 0.25));
    ctx.stroke();
  }
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}
// A scolding going out in lace, like her collar's (cx, cy its middle): a line of it with round scallops hanging off its
// outer side, all one size however wide it's gone; over a0..a1 only.
function ruffle(ctx, cx, cy, rr, sy, w, al, ph, a0 = 0, a1 = TAU) {
  if (al <= 0.01 || rr <= 2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const step = 7 + rr * 0.035;
  const n = Math.max(3, Math.round(((a1 - a0) * rr * (0.5 + sy / 2)) / step));
  const P = (a, k) => [cx + Math.cos(a) * (rr + k), cy + Math.sin(a) * (rr * sy + k)];
  const dep = step * 0.62;
  const run = () => {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) {
      const a = mix(a0, a1, i / n);
      if (!i) ctx.moveTo(...P(a, 0));
      else {
        const da = (a1 - a0) / n;
        ctx.bezierCurveTo(...P(a - da * 0.95, dep * 1.35), ...P(a - da * 0.05, dep * 1.35), ...P(a, 0));
      }
    }
  };
  run();
  pen(ctx, RUST[1], w + 1.4);
  ctx.stroke();
  run();
  pen(ctx, CREAM[0], w);
  ctx.stroke();
  // its band, threaded with rust
  ctx.beginPath();
  ctx.ellipse(cx, cy, rr, rr * sy, 0, a0, a1);
  pen(ctx, CREAM[0], w * 1.7);
  ctx.stroke();
  pen(ctx, RUST[1], w * 0.7);
  ctx.stroke();
  ctx.restore();
}

// ---------- Trowel Jab (her tank buster) ----------
// warn: her rust ribbon run round the tank from behind, both ends meeting in front and tying themselves in a bow; the
// loam darkening; four of her chanterelles popping up round it one by one, then leaning in to see; the trowel gathering
// out of a swirl of gold motes overhead, turning tip-down on a spring, drawing back up while its shadow finds the mark;
// at the last the ribbon's pulled tight, its bow's loops pricking up like ears, the trowel quivers and dust lifts.
function jabWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const sight = S(p, 0.4, 1);
  const last = S(p, 0.84, 1);
  // the loam inside darkening, pulsing at the last
  ctx.save();
  ctx.globalAlpha *= 0.1 + 0.24 * S(p, 0, 0.5) + 0.12 * last * (0.5 + 0.5 * Math.sin(time * 22));
  ell(ctx, x, y, r * 0.98, r * 0.235);
  ctx.fillStyle = 'rgba(86,56,32,0.9)';
  ctx.fill();
  ctx.restore();
  // the ribbon run round, then tied
  const rr = r * (1 - 0.06 * sight);
  const run = ease(W(p, 0, 0.22));
  ribbonRing(ctx, x, y, rr * (1 + 0.012 * last * Math.sin(time * 22)), run, springy(W(p, 0.2, 0.46)) * (1 + 0.14 * last), 1, 0.5 * last + 0.1 * Math.sin(time * 3));
  if (run > 0.02 && run < 1) for (const sd of [-1, 1]) mote(ctx, x + Math.cos(BOW - Math.PI / 2 + sd * Math.PI * run) * rr, y + Math.sin(BOW - Math.PI / 2 + sd * Math.PI * run) * rr * 0.24, 1.6, 1);
  // four little chanterelles popping up round it in turn, then leaning in, trembling at the last
  for (let i = 0; i < 4; i++) {
    const an = (i / 4) * TAU + 0.4;
    const pop = springy(W(p, 0.26 + i * 0.05, 0.5 + i * 0.05));
    if (pop <= 0.01) continue;
    const lean = -Math.cos(an) * 0.45 * S(p, 0.55, 0.8) + Math.sin(time * 30 + i * 2) * 0.08 * last;
    chanty(ctx, x + Math.cos(an) * r * 0.72, y + Math.sin(an) * r * 0.17, 1.2 + pop * 3.6, lean, clamp(pop * 3, 0, 1), 0, i % 2 ? 2 : 0);
  }
  // the trowel: gathered out of a swirl of motes, turned tip-down on a spring, drawn back up, quivering
  const hover = 54 + Math.sin(time * 3) * 2 + 22 * S(p, 0.55, 0.85) + 6 * last;
  const ty = y - hover;
  for (let i = 0; i < 12; i++) {
    const g = W(p, 0.08 + i * 0.014, 0.34 + i * 0.01);
    if (g <= 0 || g >= 1) continue;
    const an = (i / 12) * TAU + g * 3.4;
    const d = (1 - ease(g)) * 50;
    mote(ctx, x + Math.cos(an) * d, ty - 14 + Math.sin(an) * d * 0.5, 1.3, Math.sin(Math.PI * g));
  }
  const ap = S(p, 0.24, 0.4);
  if (ap > 0.01) {
    const sc = 0.4 + 0.6 * springy(W(p, 0.24, 0.5));
    const turn = (1 - springy(W(p, 0.3, 0.58))) * 1.4;
    const quiver = Math.sin(time * 40) * 0.05 * S(p, 0.78, 0.95);
    // its shadow on the floor, darkening as it sights
    ctx.save();
    ctx.globalAlpha *= (0.15 + 0.25 * sight) * ap;
    ell(ctx, x, y - 1, 4 + 12 * sight, 1.6 + 2.6 * sight);
    ctx.fillStyle = '#3a2018';
    ctx.fill();
    ctx.restore();
    // (it sights: little gold rounds let fall from its tip, one after another, down to the mark)
    const dl = S(p, 0.5, 0.7);
    for (let i = 0; i < 4 && dl > 0.01; i++) {
      const v = (time * 1.1 + i / 4) % 1;
      mote(ctx, x, mix(ty + 5, y - 2, v * v), 1.5 - v * 0.5, sinp(v) * dl);
    }
    glow(ctx, x, ty - 10, 22, '#ffe8c0', 0.25 * ap + 0.3 * last);
    trowel(ctx, x, ty, 7 * sc, turn + quiver, ap, S(p, 0.8, 0.94) * (0.6 + 0.4 * Math.sin(time * 16)));
  }
  // at the last: the ring pulsing, dust lifting off the floor
  if (last > 0.01) {
    const pv = (time * 3) % 1;
    shock(ctx, x, y, rr * (1 + pv * 0.18), last * (1 - pv) * 0.6, 1.2, '#e8a070');
    for (let i = 0; i < 6; i++) {
      const v = (time * 1.3 + hash(i * 3.1)) % 1;
      const an = (i / 6) * TAU + 0.3;
      dust(ctx, x + Math.cos(an) * rr * 0.8, y + Math.sin(an) * rr * 0.2 - v * 10, 1.4 + v * 1.6, Math.sin(Math.PI * v) * last * 0.8);
    }
  }
}
// hit: the trowel dropping in a rush of air that curls off its sides; a round pop and ripples where it goes in; a proper
// hole dug, the turned earth heaped round it, furrows parting out and clods bouncing; the ribbon's bow undone, its ends
// slipping away round to the back; her chanterelles knocked tumbling; the trowel twanging in the floor, then pulled up
// and out; and since a hole shouldn't go to waste, she's planted something: a new chanterelle sits up out of it.
function jabHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const t = u * CH_HOLD.chJab;
  const down = easeIn(W(u, 0, 0.07));
  const tipY = mix(y - 80, y + 8, down);
  if (u < 0.2) {
    const la = 1 - S(u, 0.07, 0.2);
    for (const sd of [-1, 1]) {
      for (const [o, l, w] of [[5, 52, 3.4], [10, 34, 2.2]]) {
        const pts = [];
        for (let i = 0; i <= 14; i++) {
          const q = i / 14;
          // (air peeling off the blade and curling outward at its tail)
          pts.push([x + sd * (o + (1 - q) ** 3 * 12), tipY - 4 - l * (1 - q) - 8]);
        }
        brush(ctx, pts, (q) => w * Math.sin(Math.PI * (0.06 + q * 0.9)), `rgba(255,243,226,${0.85 * la})`);
      }
    }
    for (let k = 3; k >= 1; k--) trowel(ctx, x, tipY - k * 13 * (1 - down * 0.3), 7, 0, la * (0.26 - k * 0.07));
  }
  if (u < 0.07) trowel(ctx, x, tipY, 7, 0, 1);
  // the flash
  const fl = band(u, 0.05, 0.075, 0.1, 0.32);
  if (fl > 0.01) {
    glow(ctx, x, y - 6, 52, '#fff0c8', 0.75 * fl);
    burst(ctx, x, y - 4, 28 * (0.6 + 0.4 * S(u, 0.05, 0.2)), fl, '#fff6e0', 8, u * 1.5);
  }
  // shock rings
  for (const [d, k] of [[0.06, 1], [0.13, 0.7], [0.22, 0.45]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 8 + ease(v) * r * (1.4 + (1 - k) * 0.8), (1 - v) * k, 2.4 * k, '#e8a070');
  }
  // cracks running out, glowing, cooling
  cracks(ctx, x, y, r * 1.2, 5, ease(W(u, 0.06, 0.32)), 3, 1 - S(u, 0.55, 0.85), 1 - S(u, 0.18, 0.6));
  // the ribbon let go: the bow undone, both ends slipping away round to the back
  const undo = W(u, 0.06, 0.4);
  if (undo < 1) ribbonRing(ctx, x, y, r * (0.94 + 0.16 * ease(undo)), 1 - easeIn(undo), Math.max(0, 1 - undo * 5), 1 - S(undo, 0.8, 1), undo * 3);
  // the hole she's dug, its earth heaped round it, sinking level at the end
  const hole = ease(W(u, 0.05, 0.16));
  const level = S(u, 0.86, 1);
  dug(ctx, x, y, 15, hole, 1 - level, 'back');
  // what she's planted in it
  const pl = springy(W(u, 0.66, 0.9));
  if (u > 0.66) chanty(ctx, x, y + 2 + level * 6, 8.5 * Math.max(0.1, pl), twang(t - 0.73, 15, 4) * 0.3, 1 - level, (1 - Math.min(1, pl)) * 1.4);
  // clods arcing out, a bounce where each lands
  for (let i = 0; i < 16; i++) {
    const side = i % 2 ? 1 : -1;
    const tt = W(u, 0.06 + hash(i * 1.3) * 0.05, 0.6 + hash(i * 2.1) * 0.15);
    if (tt <= 0) continue;
    const sp = 14 + hash(i * 1.9) * 38;
    const hv = 24 + hash(i * 4.3) * 36;
    const air = Math.min(tt / 0.78, 1);
    let by = y - 4 - hv * 2 * air + hv * 2 * air * air;
    if (tt > 0.78) by = y - 1.5 - Math.sin(((tt - 0.78) / 0.22) * Math.PI) * (2 + hash(i) * 3);
    clod(ctx, x + side * sp * ease(tt), Math.min(by, y - 1.5), 1.4 + hash(i * 2.7) * 1.9, tt * 7 * side, 1 - S(u, 0.72, 0.95), i);
  }
  crumbs(ctx, x, y, 26, W(u, 0.06, 0.7), r * 1.1, 22, 11, 1 - S(u, 0.65, 0.9));
  // the little chanterelles knocked tumbling away
  for (let i = 0; i < 4; i++) {
    const an = (i / 4) * TAU + 0.4;
    const v = W(u, 0.07 + i * 0.02, 0.7 + i * 0.03);
    if (v <= 0 || v >= 1) continue;
    const side = Math.cos(an) >= 0 ? 1 : -1;
    const sx = x + Math.cos(an) * r * 0.72;
    chanty(ctx, sx + side * ease(v) * 28, y + Math.sin(an) * r * 0.17 - 34 * v + 40 * v * v, 4.8, side * v * 7, 1 - S(v, 0.8, 1), 0, i % 2 ? 2 : 0);
  }
  // dust rolling out and rising
  for (let i = 0; i < 12; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 5;
    const v = W(u, 0.07 + k * 0.08, 0.95);
    if (v <= 0) continue;
    dust(ctx, x + side * (8 + ease(v) * r * (0.5 + k * 0.9)), y - 2 - k * 3 - ease(v) * (3 + k * 9), (3 + k * 3.4) * (0.5 + ease(v) * 0.9), (1 - v) * 0.92, '#f2dcc0', '#c4a07a');
  }
  // the trowel: stuck fast, twanging, then pulled up and out with a pop of crumbs
  if (u >= 0.07) {
    const out = ease(W(u, 0.6, 0.86));
    const wob = twang(t - 0.08, 44, 5.5) * 0.24;
    trowel(ctx, x, y + 8 - out * 56, 7, wob + out * 0.7, 1 - S(u, 0.76, 0.93), band(u, 0.6, 0.66, 0.7, 0.8));
    if (u > 0.6) crumbs(ctx, x, y, 10, W(u, 0.6, 0.9), 16, 14, 31, 1 - S(u, 0.85, 1));
  }
  dug(ctx, x, y, 15, hole, 1 - level, 'front');
  // wisps curling up, a last few twinkles
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.4 + i * 0.05, 1);
    if (v <= 0) continue;
    wisp(ctx, x + (hash(i * 5.1) - 0.5) * r * 1.5, y - 3 - v * 16, 2.6 + v * 3, Math.sin(Math.PI * v) * 0.7, i % 2 ? 1 : -1, v);
  }
  for (let i = 0; i < 6; i++) {
    const v = band(u, 0.42 + i * 0.06, 0.48 + i * 0.06, 0.54 + i * 0.06, 0.66 + i * 0.06);
    sparkle(ctx, x + (hash(i * 3.3) - 0.5) * r * 1.3, y - 6 - hash(i * 7.7) * 22, 2.6 * v, v, '#ffe8b8');
  }
}

// ---------- Tsk, Tsk! (everyone) ----------
// warn: a rust flush creeping over the floor; her scoldings going out round her in lace, one with each wag, quickening;
// her bubble popping out of her mouth on a spring, typing dots bouncing in it, then her word letter by letter, her finger
// wagging; little round huffs puffing off it in turn; at the last the bubble swelling and trembling, a glow round it.
function tskWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const beat = z.beat;
  const dur = z.warn ?? 2.5;
  const last = S(p, 0.82, 1);
  // the flush over the floor
  ctx.save();
  ctx.globalAlpha *= 0.06 + 0.22 * S(p, 0, 0.85);
  ctx.translate(x, y);
  ctx.scale(1, 0.12);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 120 + 460 * ease(S(p, 0, 0.6)));
  g.addColorStop(0, 'rgba(216,104,58,0.85)');
  g.addColorStop(0.6, 'rgba(216,104,58,0.3)');
  g.addColorStop(1, 'rgba(216,104,58,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-600, -600, 1200, 1200);
  ctx.restore();
  // rings of scolding rolling out with her wag (each a ruffled arc either side of her), quickening
  const ph = time * 0.55 + 0.9 * p * p * dur * 0.5;
  for (let k = 0; k < 5; k++) {
    const v = (((ph + k / 5) % 1) + 1) % 1;
    const al = Math.sin(Math.PI * Math.min(1, v * 1.6)) * (1 - v) * (0.2 + 0.6 * S(p, 0.05, 0.5));
    const rr = 16 + ease(v) * (beat == null ? 118 : 86);
    for (const side of [-1, 1]) ruffle(ctx, hx, hy + 22, rr, 0.55, 1.5 * (1 - v) + 0.5, al, v, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.3 : Math.PI * 0.3);
  }
  // her bubble out of her mouth on a spring
  const inA = W(p, 0, 0.16);
  const pop = springy(inA);
  // (beside her head, clear of her cast bar)
  const bx0 = hx + 56 + (beat ?? 0) * 46;
  const by0 = hy - 13 - (beat ?? 0) * 5;
  const bx = mix(hx + 8, bx0, ease(inA)) + Math.sin(time * 44) * 0.8 * last;
  const by = mix(hy - 6, by0, ease(inA)) + Math.sin(time * 2.2) * 1.2;
  const bw = (beat == null ? 74 : beat === 2 ? 56 : 46) * pop * (1 + 0.12 * last);
  const bh = 26 * pop * (1 + 0.1 * last);
  if (bw > 1) {
    const [tx, ty] = beat ? [bx - 34, by + 4] : [hx + 11, hy - 1];
    if (last > 0.01) glow(ctx, bx, by, bw * 0.7, '#ffb48a', 0.35 * last * (0.6 + 0.4 * Math.sin(time * 18)));
    bubble(ctx, bx, by, bw, bh, tx, ty, clamp(inA * 3, 0, 1));
    // typing dots, bouncing in turn
    const typing = band(p, 0.12, 0.18, 0.32, 0.38);
    if (typing > 0.01) {
      ctx.save();
      ctx.globalAlpha *= typing;
      ctx.fillStyle = RUST[2];
      for (let d = 0; d < 3; d++) {
        ell(ctx, bx + 6 + (d - 1) * 6, by + 1 - Math.max(0, Math.sin(time * 10 - d * 0.9)) * 2.6, 1.5, 1.5);
        ctx.fill();
      }
      ctx.restore();
    }
    // the word, letter by letter, each popping in
    const words = ['Tsk,', 'Tsk,', 'TSK!'];
    const word = beat == null ? 'Tsk, tsk!' : words[beat];
    const shown = word.length * W(p, 0.36, 0.62);
    const size = (beat === 2 ? 14 : 12) * pop * (1 + 0.1 * last);
    letters(ctx, word, bx + 7, by + 0.5, size, RUST[3], CREAM[0], (j) => {
      const lp = clamp(shown - j, 0, 1);
      return { al: clamp(lp * 3, 0, 1) * clamp(inA * 3, 0, 1), sc: 0.4 + 0.6 * springy(lp), dy: Math.sin(time * 9 + j) * 0.4 * last, rot: Math.sin(time * 9) * 0.06 };
    }, FACE);
    wagFinger(ctx, bx - bw * 0.34, by + 3, 4.4 * pop, Math.sin(time * 12 + 10 * p * p * dur * 0.5) * 0.5, clamp(inA * 4, 0, 1));
    // emphasis ticks popping round it in turn
    for (let k = 0; k < 3; k++) {
      const v = (time * 1.4 + k / 3) % 1;
      const al = Math.sin(Math.PI * v) * S(p, 0.3, 0.5);
      if (al <= 0.01) continue;
      const an = -Math.PI / 2 + (k - 1) * 0.7;
      const d = v * 7;
      puff(ctx, bx + Math.cos(an) * (bw * 0.58 + d), by + Math.sin(an) * (bh * 0.8 + d), 2.4 + v * 2.6, al * 0.8, true);
    }
  }
}
// hit: a rust flush over the whole room; the bubble swelling and popping into scraps of cream; three great rings of lace
// sweeping out to the walls; a frill of it running along the floor both ways; the word thrown out on a spring, then its
// letters drifting apart and up and melting into motes; rose huffs rolling off it.
function tskHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const big = z.beat == null || z.beat === 2;
  const bx = hx + 56 + (z.beat ?? 0) * 46;
  const by = hy - 13 - (z.beat ?? 0) * 5;
  // the flush
  const fl = band(u, 0, 0.04, 0.1, 0.45);
  if (fl > 0.01) {
    ctx.save();
    ctx.globalAlpha *= fl * 0.2;
    const g = ctx.createLinearGradient(0, y - 260, 0, y + 10);
    g.addColorStop(0, 'rgba(244,162,122,0)');
    g.addColorStop(1, 'rgba(232,120,80,0.9)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 760, y - 260, 1520, 270);
    ctx.restore();
  }
  // the bubble swelling, then bursting
  const sw = W(u, 0, 0.07);
  const bw0 = big ? 64 : 46;
  if (sw < 1) bubble(ctx, bx, by, bw0 * (1 + sw * 0.35), 26 * (1 + sw * 0.35), hx + 11, hy - 1, 1 - sw);
  for (let i = 0; i < 12; i++) {
    const v = W(u, 0.06, 0.55 + hash(i) * 0.25);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 12) * TAU + hash(i * 3) * 0.4;
    const d = ease(v) * (bw0 * 0.6 + hash(i * 5) * 44);
    flake(ctx, bx + Math.cos(an) * d, by + Math.sin(an) * d * 0.7 + v * v * 34, 3.8 * (1 - v * 0.4), v * 8 * (i % 2 ? 1 : -1), Math.cos(v * 12 + i), CREAM[0], 1 - S(v, 0.6, 1), RUST[2]);
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.05, 0.5 + hash(i * 9) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 6) * TAU + 0.5;
    sparkle(ctx, bx + Math.cos(an) * (8 + ease(v) * 40), by + Math.sin(an) * (6 + ease(v) * 26), 3.4 * (1 - v), 1 - v, '#ffd0b0');
  }
  // three ruffled rings sweeping the room
  for (const [d, w] of [[0, 3.4], [0.1, 2.2], [0.2, 1.4]]) {
    const v = W(u, d, d + 0.75);
    if (v <= 0 || v >= 1) continue;
    ruffle(ctx, x, y - 30, 20 + ease(v) * (big ? 640 : 420), 0.32, w * 0.6 * (1 - v) + 0.6, (1 - v) * 1.2, v, 0, TAU);
  }
  // a ripple running along the floor both ways
  for (const side of [-1, 1]) {
    const L = 30 + ease(u) * (big ? 620 : 420);
    const n = Math.round(L / 16);
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n;
      const lift = Math.max(0, Math.sin(k * 9 - u * 20)) * 4 * (1 - u);
      const al = (1 - u) * 0.9 * S(1 - k, 0, 0.12);
      if (al <= 0.02) continue;
      const px = x + side * k * L;
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.beginPath();
      ctx.moveTo(px - 7, y + 0.5);
      ctx.bezierCurveTo(px - 7, y - 5 - lift, px + 7, y - 5 - lift, px + 7, y + 0.5);
      pen(ctx, RUST[1], 2.2);
      ctx.stroke();
      pen(ctx, CREAM[0], 1);
      ctx.stroke();
      ctx.restore();
    }
  }
  // the word thrown out, then its letters drifting apart and up into motes
  const words = ['Tsk!', 'Tsk!', 'TSK!!'];
  const word = z.beat == null ? 'TSK, TSK!' : words[z.beat];
  const pop = springy(W(u, 0.03, 0.4));
  const sep = S(u, 0.45, 1);
  const wx = hx + 24 + (z.beat ?? 0) * 46;
  const wy = hy - 20 - (z.beat ?? 0) * 7 - ease(u) * 12;
  const size = (big ? 15 : 11) * (0.3 + 0.7 * pop);
  const n = word.length;
  letters(ctx, word, wx, wy, size, RUST[3], CREAM[0], (j) => {
    const k = j - (n - 1) / 2;
    return { dx: k * sep * 6, dy: -sep * (8 + hash(j * 2.3) * 16), rot: -0.08 + Math.sin(u * 20) * 0.04 * (1 - u) + (hash(j * 4.1) - 0.5) * sep * 0.8, al: 1 - S(u, 0.72, 0.96), sc: 1 - sep * 0.25 };
  }, FACE);
  for (let j = 0; j < n; j++) {
    const v = band(u, 0.74, 0.82, 0.88, 1);
    if (v <= 0.01) continue;
    const k = j - (n - 1) / 2;
    mote(ctx, wx + k * size * 0.62 + k * 6, wy - (8 + hash(j * 2.3) * 16) - (u - 0.74) * 20, 1.4, v, true);
  }
  // rose huffs rolling off it
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.04 + hash(i) * 0.06, 0.6 + hash(i * 3) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI + ((i + 0.5) / 8) * Math.PI;
    const d = 20 + ease(v) * (44 + hash(i * 2) * 30);
    puff(ctx, wx + Math.cos(an) * d, wy + Math.sin(an) * d * 0.6 - v * 6, 4 + v * 5, (1 - v) * 0.8, true);
  }
}

// ---------- Spore Shake (one on each of you) ----------
// warn: gold motes spiralling in from all round to a point over you, clumping into puffs, the puffs merging
// into a cloud with a shaded belly that breathes; little chanterelles budding round your feet one by one; a
// drizzle of spores falling from the cloud into the ring; at the last the cloud swelling, trembling, sparkles
// on its rim, a drip bulging under it.
function sporeWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.84, 1);
  const cy = y - 62 + Math.sin(time * 2.4) * 2;
  // the floor ring, traced in, its glow deepening
  const tr = S(p, 0.05, 0.3);
  if (tr > 0.01) {
    ctx.save();
    ctx.globalAlpha *= 0.4 + 0.6 * p;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.24, 0, -Math.PI / 2, -Math.PI / 2 + TAU * tr);
    pen(ctx, CAP[3], 2.6);
    ctx.stroke();
    pen(ctx, 'rgba(255,240,190,0.85)', 0.8);
    ctx.stroke();
    ctx.restore();
    floorRing(ctx, x, y, r * 0.96, `rgba(255,214,110,${0.12 + 0.22 * p})`, 'rgba(0,0,0,0)', tr, 0.1);
  }
  // motes spiralling in
  for (let i = 0; i < 16; i++) {
    const g = W(p, i * 0.016, 0.3 + i * 0.016);
    if (g <= 0 || g >= 1) continue;
    const an = (i / 16) * TAU + g * 4.2;
    const d = (1 - ease(g)) * 70;
    for (let k = 2; k >= 0; k--) {
      const ak = an - k * 0.18;
      const dk = d + k * 3;
      mote(ctx, x + Math.cos(ak) * dk, cy + Math.sin(ak) * dk * 0.6, 1.3 - k * 0.3, Math.sin(Math.PI * g) * (1 - k * 0.3));
    }
  }
  // the puffs clumping and merging into a cloud that breathes
  const form = S(p, 0.18, 0.62);
  const breathe = 1 + Math.sin(time * 3.2) * 0.04 + last * (0.12 + Math.sin(time * 30) * 0.03);
  const n = 7;
  for (let i = 0; i < n; i++) {
    const on = S(p, 0.18 + i * 0.04, 0.32 + i * 0.04);
    if (on <= 0.01) continue;
    const an = (i / n) * TAU + time * 1.2;
    const d = (1 - form) * 28 + 9;
    puff(ctx, x + Math.cos(an) * d * breathe, cy + Math.sin(an) * d * 0.4, (5 + form * 6) * breathe, on * (0.4 + 0.5 * p));
  }
  if (form > 0.01) {
    // its shaded belly, then its top
    ctx.save();
    ctx.globalAlpha *= form * 0.55;
    ell(ctx, x, cy + 6, 18 * breathe, 6 * breathe);
    ctx.fillStyle = '#d89a3a';
    ctx.fill();
    ctx.restore();
    puff(ctx, x, cy, (8 + form * 10) * breathe, form);
  }
  // little chanterelles budding round your feet one by one
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + 0.2;
    const pop = springy(W(p, 0.3 + i * 0.03, 0.5 + i * 0.03));
    if (pop <= 0.01) continue;
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22, 1 + pop * 3, Math.cos(an) * 0.2 + Math.sin(time * 5 + i) * 0.06, clamp(pop * 3, 0, 1), 0, i % 3 ? 0 : 2);
  }
  // the drizzle into the ring
  const dz = S(p, 0.45, 0.7);
  for (let i = 0; i < 12; i++) {
    const v = (time * 0.9 + hash(i * 3.3)) % 1;
    const mx = x + (hash(i * 7.7) - 0.5) * r * 1.2 + Math.sin(time * 2 + i) * 3;
    const my = cy + 10 + v * (y - cy - 10);
    if (dz <= 0.01) continue;
    streak(ctx, mx, my - 5, mx, my, 1.2, 'rgba(255,226,140,0.8)', Math.sin(Math.PI * v) * dz * 0.6);
    mote(ctx, mx, my, 0.9 + hash(i) * 0.5, Math.sin(Math.PI * v) * dz);
  }
  // at the last: sparkles on its rim, a drip bulging under it
  if (last > 0.01) {
    for (let i = 0; i < 4; i++) {
      const an = time * 2 + (i / 4) * TAU;
      sparkle(ctx, x + Math.cos(an) * 20 * breathe, cy - 4 + Math.sin(an) * 8, 2.4, last * (0.5 + 0.5 * Math.sin(time * 9 + i)), GOLDG);
    }
    ctx.save();
    ctx.globalAlpha *= last;
    ell(ctx, x, cy + 11 + last * 3, 3 * last, 4 * last);
    ctx.fillStyle = '#f8cc6a';
    ctx.fill();
    ctx.restore();
  }
}
// hit: the cloud squashing and dropping, then bursting: puffs flung out and down, a ring of motes, a flash;
// the motes swirling round you in a rising spiral; the ring of chanterelles springing up and wiggling, then
// sinking; a gold shimmer on the floor; puffs thinning to haze; the last motes drifting down, twinkling out.
function sporeHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const drop = ease(W(u, 0, 0.12));
  const cy = mix(y - 62, y - 30, drop);
  // the floor ring, glowing then fading
  floorRing(ctx, x, y, r * (1 + e * 0.12), 'rgba(255,214,110,0.3)', 'rgba(200,122,38,1)', 1 - S(u, 0.6, 1), 2);
  // the cloud squashing, then gone in the burst
  const sq = W(u, 0, 0.1);
  if (sq < 1) {
    ctx.save();
    ctx.translate(x, cy);
    ctx.scale(1 + sq * 0.35, 1 - sq * 0.4);
    puff(ctx, 0, 0, 18, 1 - sq * 0.3);
    ctx.restore();
  }
  const bu = band(u, 0.08, 0.1, 0.14, 0.34);
  if (bu > 0.01) burst(ctx, x, cy, 30, bu, '#fff0b0', 10, 0.3);
  // puffs flung out and down, expanding, thinning
  for (let i = 0; i < 9; i++) {
    const v = W(u, 0.09, 0.7 + hash(i) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 9) * Math.PI + Math.PI * 0.05 - (i % 2) * 0.1;
    const d = ease(v) * (r + 14 + hash(i * 3) * 18);
    puff(ctx, x + Math.cos(an) * d * (i % 2 ? 1 : -1), cy + Math.abs(Math.sin(an)) * d * 0.5 + ease(v) * 6, 6 + ease(v) * 8, (1 - v) * 0.85);
  }
  // three ribbons of gold dust winding up round you, a mote at the head of each
  for (let i = 0; i < 3; i++) {
    const v = W(u, 0.1 + i * 0.04, 0.92);
    if (v <= 0 || v >= 1) continue;
    const at2 = (q) => {
      const a = (i / 3) * TAU + q * 7.5;
      const rad = (r + 2) * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.25 + q * 0.7)));
      return [x + Math.cos(a) * rad, y - 6 - q * 60 + Math.sin(a) * rad * 0.24];
    };
    const head = ease(v);
    const pts = [];
    for (let k = 0; k <= 22; k++) pts.push(at2(Math.max(0, head - 0.34 * (1 - k / 22))));
    brush(ctx, pts, (q) => 3.4 * q * (1 - S(v, 0.6, 1)), `rgba(255,226,140,${0.75 * (1 - S(v, 0.7, 1))})`);
    mote(ctx, ...at2(head), 2.2, 1 - S(v, 0.75, 1));
  }
  // the chanterelles springing up, wiggling, sinking
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + 0.2;
    const pop = springy(W(u, 0.08 + (i % 3) * 0.03, 0.5 + (i % 3) * 0.03));
    const sink = S(u, 0.72, 1);
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22 + sink * 2, (3 + pop * 2) * (1 - sink * 0.6), Math.cos(an) * 0.2 + twang(u * CH_HOLD.chSpore - 0.1, 26, 6) * 0.3, 1 - sink, 0, i % 3 ? 0 : 2);
  }
  // a gold shimmer on the floor
  const sh = band(u, 0.1, 0.2, 0.5, 0.95);
  if (sh > 0.01) {
    ctx.save();
    ctx.globalAlpha *= sh * 0.5;
    ctx.translate(x, y);
    ctx.scale(1, 0.24);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 1.3);
    g.addColorStop(0, 'rgba(255,240,170,0.9)');
    g.addColorStop(1, 'rgba(255,214,110,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.3, 0, TAU);
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const v = band(u, 0.3 + i * 0.08, 0.36 + i * 0.08, 0.42 + i * 0.08, 0.55 + i * 0.08);
      sparkle(ctx, x + (hash(i * 6.1) - 0.5) * r * 1.6, y - 2 - hash(i * 2.9) * 6, 2.4 * v, v, GOLDG);
    }
  }
  // the last motes drifting down, twinkling out
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.5 + hash(i * 1.1) * 0.15, 1);
    if (v <= 0) continue;
    mote(ctx, x + (hash(i * 4.4) - 0.5) * r * 2 + Math.sin(v * 6 + i) * 4, cy - 10 + v * 30, 1.1, Math.sin(Math.PI * v) * 0.9);
  }
}

// ---------- Truffle Hunt: the mounds ----------
// warn: its plot darkening, cracks spreading out from its middle; the loam heaving up in swells that breathe,
// pebbles hopping on it, crumbs trickling down, wisps of dust off the cracks; toadstool tips peeking out and
// wiggling; at the last it quivers fast, warm light in its cracks, little spurts of soil.
function moundWarn(ctx, z, x, y, p, time) {
  const w = z.w * 0.62;
  const seed = (z.plot ?? 0) + 1;
  const e = ease(p);
  const last = S(p, 0.82, 1);
  ctx.save();
  ctx.globalAlpha *= 0.15 + 0.35 * S(p, 0, 0.6);
  ell(ctx, x, y, z.w / 2, z.w * 0.06);
  ctx.fillStyle = 'rgba(86,56,32,0.8)';
  ctx.fill();
  ctx.restore();
  cracks(ctx, x, y, z.w * 0.45, 6, ease(W(p, 0, 0.35)), seed * 5, 0.9, last, true);
  const wob = Math.sin(time * 28 + seed) * 0.8 * last;
  const swell = Math.sin(time * 5 + seed * 2) * 1.4 * (1 - e) + Math.sin(time * 2.2 + seed) * 0.8;
  const h = 3 + e * 22 + swell + wob;
  mound(ctx, x + wob * 0.6, y, w * (1 + last * 0.05), h, 0.35 + 0.65 * clamp(p * 2, 0, 1), seed, S(p, 0.5, 0.9));
  // warm light in its crack at the last
  if (last > 0.01) glow(ctx, x, y - h * 0.9, 14, '#ffc070', 0.45 * last * (0.6 + 0.4 * Math.sin(time * 20)));
  // pebbles hopping on it
  for (let i = 0; i < 3; i++) {
    const hop = Math.abs(Math.sin(time * (5 + i) + i * 2)) * (2 + 4 * p);
    const k = (i - 1) * 0.34;
    const top = Math.sin((0.5 + k) * Math.PI) ** 0.8 * h;
    const on = S(p, 0.25 + i * 0.05, 0.4 + i * 0.05);
    if (on <= 0.01) continue;
    ell(ctx, x + k * w, y - top - 1.4 - hop, 1.4, 1.1);
    ctx.save();
    ctx.globalAlpha *= on;
    ctx.fillStyle = '#c8bcae';
    ctx.fill();
    ctx.restore();
  }
  // toadstool tips peeking out, wiggling
  for (let i = 0; i < 3; i++) {
    const k = (i - 1) * 0.28;
    const top = Math.sin((0.5 + k) * Math.PI) ** 0.8 * h;
    const pk = springy(W(p, 0.42 + i * 0.08, 0.7 + i * 0.08));
    if (pk <= 0.01) continue;
    toadstool(ctx, x + k * w, y - top * 0.95 + 1, 2.4 + pk * 4.8, clamp(pk * 3, 0, 1), 0, Math.sin(time * 6 + i * 2) * 0.12 + Math.sin(time * 30 + i) * 0.08 * last, last > 0.5, i);
  }
  // crumbs trickling down its sides
  for (let i = 0; i < 6; i++) {
    const v = (time * 0.9 + hash(i + seed * 3)) % 1;
    const side = i % 2 ? 1 : -1;
    const sx = x + side * (w * 0.08 + v * w * 0.42);
    const top = Math.sin(clamp((sx - (x - w / 2)) / w, 0, 1) * Math.PI) ** 0.8 * h;
    clod(ctx, sx, y - top - 1 + v * 2, 0.9, v * 4, Math.sin(Math.PI * v) * p, i);
  }
  // wisps of dust off the cracks
  for (let i = 0; i < 3; i++) {
    const v = (time * 0.5 + i / 3) % 1;
    wisp(ctx, x + (i - 1) * z.w * 0.3, y - 2 - v * 10, 2 + v * 2, Math.sin(Math.PI * v) * 0.5 * S(p, 0.2, 0.5), i % 2 ? 1 : -1, v);
  }
  // spurts of soil at the last
  if (last > 0.01) {
    for (let i = 0; i < 4; i++) {
      const v = (time * 2.2 + i / 4) % 1;
      const sx = x + (hash(i * 3.7 + seed) - 0.5) * w * 0.6;
      clod(ctx, sx + (v - 0.5) * 6, y - h * 0.8 - Math.sin(Math.PI * v) * 10, 0.8, v * 6, Math.sin(Math.PI * v) * last, i + seed);
    }
  }
}
// hit: the mound swelling, then bursting (its top flung off in two big halves, clods and crumbs everywhere, a
// flash and a ring rolling out); a fairy ring of toadstools springing up round it in turn, each puffing a
// little rose cloud at its peak; dust rolling out; the mound's rubble sinking; the ring settling, sinking,
// fading; the last spores drifting.
function moundHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w * 0.62;
  const seed = (z.plot ?? 0) + 1;
  const sw = W(u, 0, 0.08);
  const blow = ease(W(u, 0.06, 0.4));
  mound(ctx, x, y, w * (1 + sw * 0.12 + blow * 0.15), (26 + sw * 6) * (1 - blow * 0.8), 1 - S(u, 0.4, 0.75), seed, 1);
  const fl = band(u, 0.06, 0.08, 0.12, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 22, 26, fl, '#ffe8c8', 8, 0.4);
  for (const [d, k] of [[0.07, 1], [0.16, 0.6]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 10 + ease(v) * z.w * 0.6, (1 - v) * k, 2 * k, '#c89060');
  }
  // its top flung off in two big halves
  for (const side of [-1, 1]) {
    const v = W(u, 0.06, 0.7);
    if (v <= 0 || v >= 1) continue;
    const px = x + side * (6 + ease(v) * w * 0.55);
    const py = y - 26 - 40 * v + 64 * v * v;
    clod(ctx, px, Math.min(py, y - 3), 4.4, side * v * 5, 1 - S(v, 0.75, 1), seed * 2 + (side > 0 ? 1 : 0));
  }
  for (let i = 0; i < 14; i++) {
    const side = i % 2 ? 1 : -1;
    const tt = W(u, 0.06 + hash(i * 1.3) * 0.06, 0.7 + hash(i * 2.1) * 0.15);
    if (tt <= 0) continue;
    const sp = 20 + hash(i * 2.1 + seed) * w * 0.6;
    const hv = 30 + hash(i * 3.7 + seed) * 40;
    const air = Math.min(tt / 0.8, 1);
    let by = y - 10 - hv * 2 * air + (hv * 2 + 8) * air * air;
    if (tt > 0.8) by = y - 2 - Math.sin(((tt - 0.8) / 0.2) * Math.PI) * 3;
    clod(ctx, x + side * sp * ease(tt), Math.min(by, y - 2), 1.6 + hash(i * 5.1) * 2, tt * 6 * side, 1 - S(u, 0.75, 0.95), i + seed);
  }
  crumbs(ctx, x, y, 24, W(u, 0.06, 0.75), w * 0.7, 26, seed * 9, 1 - S(u, 0.7, 0.92));
  // the fairy ring springing up in turn, each puffing at its peak, then settling, sinking
  for (let i = 0; i < 7; i++) {
    const k = (i / 6 - 0.5) * 2;
    const st = 0.1 + Math.abs(k) * 0.08;
    const pop = springy(W(u, st, st + 0.36));
    const sink = S(u, 0.74, 1);
    const tx = x + k * w * 0.55;
    const s = (9 - Math.abs(k) * 3) * pop;
    toadstool(ctx, tx, y + 1 + sink * 3, s * 1.15 * (1 - sink * 0.4), 1 - sink, Math.max(0, 1 - pop) * 0.6, k * 0.15 + twang(u * CH_HOLD.chMound - st, 22, 5) * 0.2, u < 0.45, i % 3);
    const pv = W(u, st + 0.12, st + 0.6);
    if (pv > 0 && pv < 1) puff(ctx, tx + k * 6 * pv, y - s * 2.2 - pv * 14, 3 + pv * 6, (1 - pv) * 0.7, true);
  }
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 3;
    const v = W(u, 0.08 + k * 0.08, 0.95);
    if (v <= 0) continue;
    dust(ctx, x + side * (8 + ease(v) * w * (0.4 + k * 0.5)), y - 2 - k * 3 - ease(v) * (2 + k * 8), (4 + k * 3) * (0.6 + ease(v) * 0.8), (1 - v) * 0.85, '#f0d8b8', '#b88e62');
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.45 + hash(i * 2.2) * 0.2, 1);
    if (v <= 0) continue;
    mote(ctx, x + (hash(i * 5.5) - 0.5) * w + Math.sin(v * 5 + i) * 4, y - 20 - v * 24, 1.2, Math.sin(Math.PI * v) * 0.8, true);
  }
}

// ---------- Truffle Hunt: her truffle's plot (harmless) ----------
// warn: a column of soft gold light growing down from above, bands of shimmer rising in it, dust motes
// floating up in it; a gold ring traced round; the gold mound rising; her truffle peeking out with a wiggle,
// its glint blinking; a bobbing arrow and sparkles wheeling; at the last the beam brightening and the truffle
// jiggling as if it can't wait.
function truffleWarn(ctx, z, x, y, p, time) {
  const w = z.w * 0.5;
  const e = ease(p);
  const last = S(p, 0.82, 1);
  // the beam, growing down from above, its edges soft
  const grow = ease(W(p, 0, 0.3));
  const top = y - 150;
  const bot = mix(top, y, grow);
  if (grow > 0.01) {
    for (const [k, a] of [[1.1, 0.1], [0.95, 0.12], [0.8, 0.14], [0.62, 0.16], [0.42, 0.16]]) {
      ctx.save();
      ctx.globalAlpha *= (a + 0.12 * p + 0.15 * last) * (0.9 + 0.1 * Math.sin(time * 3));
      const g = ctx.createLinearGradient(x, top, x, bot);
      g.addColorStop(0, 'rgba(255,224,138,0)');
      g.addColorStop(1, 'rgba(255,230,150,0.8)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x - w * 0.38 * k, bot);
      ctx.lineTo(x - w * 0.18 * k, top);
      ctx.lineTo(x + w * 0.18 * k, top);
      ctx.lineTo(x + w * 0.38 * k, bot);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
    for (let i = 0; i < 8; i++) {
      const v = (time * 0.3 + hash(i * 2.7)) % 1;
      const my = mix(y - 4, top + 20, v);
      if (my < top || my > bot) continue;
      mote(ctx, x + (hash(i * 9.1) - 0.5) * w * 0.5 + Math.sin(time * 2 + i) * 3, my, 0.9, Math.sin(Math.PI * v) * 0.8 * grow);
    }
  }
  // the ring traced round
  const tr = S(p, 0.1, 0.35);
  if (tr > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, w * 0.62, w * 0.62 * 0.24, 0, -Math.PI / 2, -Math.PI / 2 + TAU * tr);
    pen(ctx, 'rgba(232,168,60,0.95)', 2.2 + last);
    ctx.stroke();
    pen(ctx, 'rgba(255,246,210,0.9)', 0.8);
    ctx.stroke();
    ctx.restore();
    floorRing(ctx, x, y, w * 0.6, `rgba(255,224,138,${0.2 + 0.2 * p})`, 'rgba(0,0,0,0)', tr, 0.1);
  }
  const h = 4 + e * 16;
  mound(ctx, x, y, w * 0.9, h, 0.4 + 0.6 * clamp(p * 2, 0, 1), 41, 0, true);
  // her truffle peeking out with a wiggle, jiggling at the last
  const pk = springy(W(p, 0.3, 0.6));
  if (pk > 0.01) {
    const jig = Math.sin(time * 26) * 0.8 * last;
    ctx.save();
    ctx.translate(x + 2 + jig, y - h + 2 - pk * 4);
    ctx.rotate(Math.sin(time * 4) * 0.12 * (1 - last) + jig * 0.06);
    truffle(ctx, 0, 0, 7.4, clamp(pk, 0, 1), 0.5 + 0.5 * Math.sin(time * 5));
    ctx.restore();
  }
  // sparkles wheeling, one bouncing over it with an arrow
  for (let i = 0; i < 6; i++) {
    const an = time * 1.8 + (i / 6) * TAU;
    sparkle(ctx, x + Math.cos(an) * w * 0.44, y - h * 0.6 + Math.sin(an) * 6 - 6, 2.2 + Math.sin(time * 4 + i) * 0.6, S(p, 0.2, 0.5) * (0.6 + 0.4 * Math.sin(an)), GOLDG);
  }
  const ar = S(p, 0.35, 0.55);
  if (ar > 0.01) {
    const bob = Math.abs(Math.sin(time * 4)) * 8;
    sparkle(ctx, x, y - h - 26 - bob, (4.4 + p) * ar, ar, GOLDG);
    // (a round drop of gold pointing down at it)
    ctx.save();
    ctx.globalAlpha *= ar;
    ctx.translate(x, y - h - 9 - bob * 0.6);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-1.4, -3, -4.4, -4.6, -4.4, -7.4);
    ctx.arc(0, -7.4, 4.4, Math.PI, 0);
    ctx.bezierCurveTo(4.4, -4.6, 1.4, -3, 0, 0);
    ctx.closePath();
    pen(ctx, CAP[3], 1.6);
    ctx.stroke();
    ctx.fillStyle = CAP[1];
    ctx.fill();
    ell(ctx, -1.3, -8.4, 1.5, 1.2);
    ctx.fillStyle = CAP[0];
    ctx.fill();
    ctx.restore();
  }
}
// hit: the beam narrowing to a bright flash; her truffle popping up spinning, squashing and stretching; a star
// of light and a ring of sparkles; "ting!"; gold flakes fluttering down, turning over; a gold ring rolling
// out; the truffle dropping back into the mound as it sinks; the last sparkles fading.
function truffleHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w * 0.5;
  const nb = W(u, 0, 0.25);
  if (nb < 1) {
    ctx.save();
    ctx.globalAlpha *= (1 - nb) * 0.5;
    const k = 1 - ease(nb);
    const g = ctx.createLinearGradient(x, y - 150, x, y);
    g.addColorStop(0, 'rgba(255,240,180,0)');
    g.addColorStop(1, 'rgba(255,246,200,1)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(x - w * 0.38 * k, y);
    ctx.lineTo(x - w * 0.18 * k, y - 150);
    ctx.lineTo(x + w * 0.18 * k, y - 150);
    ctx.lineTo(x + w * 0.38 * k, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  const sink = S(u, 0.55, 0.9);
  mound(ctx, x, y, w * 0.9, 21 * (1 - sink), 1 - S(u, 0.7, 0.95), 41, 0, true);
  // up it pops, spinning, squashing and stretching, then dropping back
  const up = springy(W(u, 0.02, 0.4));
  const fall = easeIn(W(u, 0.55, 0.85));
  const ty = y - 22 - up * 28 * (1 - fall) + fall * 14;
  const st = 1 + twang(u * CH_HOLD.chTruffle - 0.04, 24, 6) * 0.25;
  glow(ctx, x, ty, 34 * (1 - S(u, 0.6, 1)), GOLDG, 0.6);
  ctx.save();
  ctx.translate(x, ty);
  ctx.rotate(ease(W(u, 0.02, 0.5)) * TAU);
  ctx.scale(1 / st, st);
  truffle(ctx, 0, 0, 8.4, 1 - S(u, 0.8, 0.95), 1);
  ctx.restore();
  const bu = band(u, 0.02, 0.05, 0.1, 0.3);
  if (bu > 0.01) burst(ctx, x, ty, 26, bu, '#fff2b8', 10, 0.2);
  for (let i = 0; i < 12; i++) {
    const v = W(u, 0.03, 0.65);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 12) * TAU;
    const d = 6 + ease(v) * 40;
    sparkle(ctx, x + Math.cos(an) * d, ty + Math.sin(an) * d * 0.8, 2.4 * (1 - v) + 0.6, 1 - v, i % 2 ? GOLDG : '#fff6c8');
  }
  const rv = W(u, 0.05, 0.6);
  if (rv > 0 && rv < 1) shock(ctx, x, y, w * 0.5 + ease(rv) * w, 1 - rv, 1.6, '#f0c060', '#fff8dc');
  // gold flakes fluttering down, turning over
  for (let i = 0; i < 16; i++) {
    const v = W(u, 0.04 + hash(i) * 0.08, 0.9 + hash(i * 2) * 0.1);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 16) * TAU + hash(i * 3) * 0.5;
    const out = ease(W(v, 0, 0.35));
    const px = x + Math.cos(an) * out * (20 + hash(i * 4) * 30) + Math.sin(v * 8 + i) * 5 * v;
    const py = ty - 10 + Math.sin(an) * out * 16 - out * 14 + easeIn(W(v, 0.3, 1)) * 60;
    flake(ctx, px, py, 1.6, v * 6 + i, Math.cos(v * 14 + i * 2), i % 3 ? '#ffd86a' : '#fff2b0', 1 - S(v, 0.75, 1), '#c88a2a');
  }
  const tg = band(u, 0.04, 0.14, 0.6, 0.85);
  if (tg > 0.01) {
    ctx.save();
    ctx.globalAlpha *= tg;
    cue(ctx, 'ting!', x + 16, ty - 16 - ease(u) * 10, 8 * springy(W(u, 0.04, 0.35)), 1, -0.15 + Math.sin(u * 18) * 0.05 * (1 - u), CAP[4], CREAM[0]);
    ctx.restore();
  }
}

// ---------- Good Mushroom, Bad Mushroom ----------
// The two, sprouted either side of her: which side the toadstool is on at p (with a switch, before and
// after it), and how far up each is (sinking and rising again through a switch).
function judgeState(z, p) {
  const sw = z.swapAt;
  const before = sw == null ? z.bad : -z.bad;
  if (sw == null) return { side: z.bad, up: sstep(p / 0.22), pop: 0, raw: W(p, 0, 0.3) };
  const dn = sstep((p - (sw - 0.1)) / 0.1);
  const upAgain = sstep((p - sw) / 0.1);
  const side = p < sw ? before : z.bad;
  const up = p < sw ? sstep(p / 0.22) * (1 - dn) : upAgain;
  return { side, up, pop: Math.max(0, 1 - Math.abs(p - sw) / 0.08), raw: p < sw ? W(p, 0, 0.3) * (1 - dn) : W(p, sw, sw + 0.14) };
}
// warn: the toadstool's side hazed in its rose spores, thickening; the two giants bursting up out of the floor on a
// spring. She judges them: a BAD! sign off her top bed is knocked in beside the toadstool, which droops and sulks at it;
// a rosette is pinned on the chanterelle, which stands up prouder. At the last the toadstool's had enough: it goes
// cross, swells and trembles. (With a switch: both sink in dust and come up swapped, judged again.)
function judgeWarn(ctx, z, x, y, p, time) {
  const bx = x + (z.bossX - z.x);
  const { side, up, pop, raw } = judgeState(z, p);
  const last = S(p, 0.84, 1);
  const tx = bx + side * 104;
  const gx = bx - side * 104;
  const x0 = side < 0 ? bx - 900 : bx + 18;
  const x1 = side < 0 ? bx - 18 : bx + 900;
  ctx.save();
  const gh = ctx.createLinearGradient(bx + side * 18, 0, bx + side * 110, 0);
  gh.addColorStop(0, 'rgba(244,106,86,0)');
  gh.addColorStop(1, 'rgba(244,106,86,0.7)');
  ctx.fillStyle = gh;
  // (up past the ledges, thinning: the whole side is its own, floor to roof)
  const NB = 64;
  const base = ctx.globalAlpha;
  for (let i = 0; i < NB; i++) {
    const v = i / NB;
    ctx.globalAlpha = base * (0.14 + 0.34 * p) * up * ((1 - v) ** 1.8 * 0.72 + 0.28 * (1 - v));
    ctx.fillRect(x0, y + 2 - (i + 1) * 5, x1 - x0, 5);
  }
  ctx.restore();
  // the rolling curl of fog along the line near her
  for (let i = 0; i < 5; i++) {
    const v = (time * 0.35 + i / 5) % 1;
    puff(ctx, bx + side * (22 + v * 34 + i * 5), y - 5 - Math.sin(v * 2.2) * 14, 5 + v * 7, Math.sin(Math.PI * v) * up * 0.5, true);
  }
  for (let i = 0; i < 9; i++) {
    const k = i / 8;
    const drift = Math.sin(time * 0.8 + i * 1.7) * 10;
    puff(ctx, bx + side * (80 + k * 520) + drift, y - 6 - Math.sin(time * 1.1 + i) * 3, 10 + hash(i * 3.3) * 8, up * (0.18 + 0.3 * p), true);
  }
  for (let i = 0; i < 16; i++) {
    const v = (time * 0.25 + hash(i * 2.9)) % 1;
    const mx = bx + side * (30 + hash(i * 6.1) * 560);
    mote(ctx, mx + Math.sin(time * 1.3 + i) * 6, y - 6 - v * 190, 1.3 + hash(i) * 0.7, Math.sin(Math.PI * v) * up * (0.3 + 0.6 * p), true);
  }
  // the golden side: warm, rays fanning up, sparkles
  glow(ctx, gx, y - 30, 64, GOLDG, 0.3 * up);
  for (let i = 0; i < 5; i++) {
    const an = time * 1.2 + (i / 5) * TAU;
    sparkle(ctx, gx + Math.cos(an) * 28, y - 42 + Math.sin(an) * 12, 2.2, up * (0.5 + 0.5 * Math.sin(an)), GOLDG);
  }
  // the two giants bursting up and stretching on a spring
  const sprung = springy(raw);
  const stretch = up * (1 + (sprung - Math.min(1, raw * 1.2)) * 0.15);
  const bounce = Math.sin(time * 6) * 0.05;
  const swell = 1 + last * (0.08 + Math.sin(time * 34) * 0.02);
  // judged: the rosette pinned, the sign knocked in, each with its own moment
  const t0 = z.swapAt == null || p < z.swapAt ? 0.26 : z.swapAt + 0.12;
  const t1 = z.swapAt != null && p < z.swapAt ? z.swapAt - 0.1 : 2;
  const on = (d) => springy(W(p, t0 + d, t0 + d + 0.16)) * (1 - S(p, t1 - 0.04, t1));
  const pin = on(0.02);
  const knock = on(0.08);
  const sulk = clamp(knock, 0, 1) * (1 - last);
  badSign(ctx, tx + side * 60, y + 1, 1.3, clamp(up * 2, 0, 1) * knock, 1, side * 0.05 + twang((p - t0 - 0.12) * (z.warn ?? 3), 22, 4) * 0.12 + Math.sin(time * 34) * 0.02 * last);
  chanty(ctx, gx, y + 1, 24 * ease(up) * (1 + bounce * 0.5 + 0.06 * clamp(pin, 0, 1)), side * 0.08 * (1 - pin) + Math.sin(time * 2.2) * 0.04, up);
  if (pin > 0.02) {
    rosette(ctx, gx + 1, y - 27 * ease(up), 6.4, pin * up, 1, Math.sin(time * 2.2 + 1) * 0.06);
    const gl = band(p, t0 + 0.04, t0 + 0.08, t0 + 0.1, t0 + 0.2);
    if (gl > 0.01) burst(ctx, gx, y - 27, 17, gl, GOLDG, 8, 0.3);
  }
  toadstool(ctx, tx, y + 1, 25 * ease(up) * swell, up, Math.max(0, Math.sin(time * 7)) * 0.2 * p + sulk * 0.45 - (stretch - up) * 2, -side * 0.06 - side * 0.08 * sulk + Math.sin(time * 34) * 0.03 * last, last > 0.3);
  // its spots pulsing
  if (up > 0.2) glow(ctx, tx, y - 25 * 1.4, 22, '#ffd0c4', 0.18 * up * (0.5 + 0.5 * Math.sin(phase(z, 'chant:spots', time, 4 + 6 * p))));
  // the bursts of loam where they come up (and go down through a switch)
  for (const [px, k] of [[gx, 0], [tx, 1]]) {
    const v = Math.max(pop, 1 - sstep(p / 0.18));
    if (v > 0.01) {
      dust(ctx, px + (k ? 3 : -3), y - 3, 8 + 6 * v, v * 0.9, '#f0d8b8', '#b88e62');
      for (let i = 0; i < 5; i++) {
        const s = i % 2 ? 1 : -1;
        clod(ctx, px + s * (6 + (1 - v) * 18 + i * 2), y - 4 - Math.sin(Math.PI * (1 - v)) * (10 + i * 3), 1.2 + (i % 3) * 0.5, (1 - v) * 5 * s, v, i + k * 7);
      }
    }
  }
  // its gills puffing, quicker
  for (const off of [0, 0.5]) {
    const pv = (time * 0.8 + 1.6 * p * p * (z.warn ?? 2.5) * 0.5 + off) % 1;
    puff(ctx, tx + side * (10 + pv * 40), y - 44 - pv * 14, 4 + pv * 10, (1 - pv) * up * 0.7, true);
  }
}
// hit: the toadstool's cap swelling and bursting (a rose flash, its cream spots flung off); its spores rolling
// over its whole side to the wall, the front of the cloud curling over; motes and a rose tint on its floor; the
// golden side glowing in a shimmering dome, sparkles rising, the chanterelle bobbing happily; then the cloud
// thinning to haze and both giants sinking back into the floor in dust.
function judgeHit(ctx, z, x, y, u, e, fade, time) {
  const bx = x + (z.bossX - z.x);
  const side = z.bad;
  const tx = bx + side * 104;
  const gx = bx - side * 104;
  const inflate = W(u, 0, 0.08);
  const gone = S(u, 0.08, 0.5);
  const sink = S(u, 0.62, 0.95);
  // (its sign blown over, spinning off)
  const so = W(u, 0.08, 0.55);
  if (so < 1) {
    ctx.save();
    ctx.translate(tx + side * (60 + ease(so) * 60), y - 18 - Math.sin(Math.PI * so) * 44);
    ctx.rotate(side * so * 5);
    badSign(ctx, 0, 18, 1.3, 1, 1 - S(so, 0.8, 1));
    ctx.restore();
  }
  toadstool(ctx, tx, y + 1 + sink * 6, 25 * (1 + inflate * 0.22) * (1 - gone * 0.7), 1 - S(u, 0.4, 0.8), inflate * -0.5 + Math.sin(W(u, 0.08, 0.3) * Math.PI) * 0.7, 0, true);
  const fl = band(u, 0.07, 0.09, 0.12, 0.3);
  if (fl > 0.01) {
    glow(ctx, tx, y - 40, 70, '#ff9a8a', 0.6 * fl);
    burst(ctx, tx, y - 38, 34, fl, '#ffe0d8', 10, 0.2);
  }
  // its spots flung off
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.08, 0.7);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI + (i / 7) * Math.PI;
    const d = ease(v) * (30 + hash(i * 3) * 40);
    flake(ctx, tx + Math.cos(an) * d, y - 40 + Math.sin(an) * d - 20 * v + 70 * v * v, 2.4, v * 6, Math.cos(v * 10 + i), CREAM[0], 1 - S(v, 0.7, 1), CREAM[3]);
  }
  // the cloud rolling out over its side, its front curling over
  for (let i = 0; i < 14; i++) {
    const k = i / 13;
    const reach = clamp(u * 1.3 - k * 0.45, 0, 1);
    if (reach <= 0) continue;
    const px = tx + side * (k * 640);
    const curl = Math.sin(reach * Math.PI) * 12 * (1 - k * 0.5);
    puff(ctx, px + side * curl * 0.6, y - 22 - Math.sin(k * 9 + i) * 10 - reach * 12 - curl, (14 + hash(i) * 12) * ease(reach), (1 - S(u, 0.5, 1)) * 0.9, true);
    // (and billowing up past the ledges)
    if (i % 2) puff(ctx, px + side * (curl * 0.4 - 12), y - 74 - hash(i * 5.1) * 46 - reach * 26 - curl, (13 + hash(i * 2.3) * 11) * ease(S(reach, 0.1, 1)), (1 - S(u, 0.42, 0.9)) * 0.72, true);
  }
  ctx.save();
  ctx.globalAlpha *= band(u, 0.1, 0.3, 0.55, 1) * 0.25;
  // (soft at its top and its far end)
  ctx.translate(tx + side * 250, y);
  ctx.scale(1, 0.2);
  const g = ctx.createRadialGradient(0, 0, 40, 0, 0, 430);
  g.addColorStop(0, 'rgba(244,106,86,0.9)');
  g.addColorStop(1, 'rgba(244,106,86,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-430, -430, 860, 440);
  ctx.restore();
  for (let i = 0; i < 18; i++) {
    const v = clamp(u * 1.1 - hash(i) * 0.2, 0, 1);
    mote(ctx, tx + side * v * (80 + hash(i * 3.1) * 520), y - 40 - hash(i * 2.2) * 40 + v * 20 - Math.sin(v * 6 + i) * 6, 1.6, (1 - v) * fade, true);
  }
  // the golden side: a shimmering dome, sparkles rising, the chanterelle bobbing
  const dome = band(u, 0.05, 0.2, 0.6, 1);
  if (dome > 0.01) {
    ctx.save();
    ctx.globalAlpha *= dome * 0.35;
    ctx.beginPath();
    ctx.ellipse(gx, y, 70, 64, 0, Math.PI, TAU);
    const dg = ctx.createRadialGradient(gx, y - 20, 10, gx, y, 72);
    dg.addColorStop(0, 'rgba(255,246,200,0.2)');
    dg.addColorStop(0.85, 'rgba(255,224,138,0.5)');
    dg.addColorStop(1, 'rgba(255,240,180,0.9)');
    ctx.fillStyle = dg;
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 8; i++) {
      const v = (u * 1.4 + hash(i * 4.4)) % 1;
      sparkle(ctx, gx + (hash(i * 7.3) - 0.5) * 100, y - 6 - v * 70, 2.2, Math.sin(Math.PI * v) * dome, GOLDG);
    }
  }
  chanty(ctx, gx, y + 1 + sink * 6, 24 * (1 - sink * 0.7) * (1 + twang(u * CH_HOLD.chJudge - 0.1, 14, 3) * 0.08), twang(u * CH_HOLD.chJudge - 0.1, 9, 2.5) * 0.1, 1 - S(u, 0.7, 0.98));
  rosette(ctx, gx + 1, y - 27 * (1 - sink * 0.6) + sink * 6, 6.4, 1 - sink * 0.6, 1 - S(u, 0.7, 0.95), twang(u * CH_HOLD.chJudge - 0.1, 9, 2.5) * 0.4);
  glow(ctx, gx, y - 30, 72, GOLDG, 0.35 * fade);
  // both sinking back in dust
  if (sink > 0.01 && sink < 1) {
    for (const px of [gx, tx]) dust(ctx, px, y - 3, 10 + sink * 8, Math.sin(Math.PI * sink) * 0.8, '#f0d8b8', '#b88e62');
  }
}

// ---------- Basket Tip (a stack) ----------
// warn: a checked picnic cloth unrolling on the floor, its edge lifting as it settles; badger paw prints walking in toward
// its middle ("come in together"); her own trug, grown great, sinking into view overhead, swaying, its shadow growing;
// it tips further and further, its load wobbling, finds slipping out early and bouncing on the cloth; at the last it
// jerks over a little more, a puff of dust off its rim.
function tipWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const e = ease(p);
  const last = S(p, 0.84, 1);
  const open = springy(W(p, 0.02, 0.3));
  picnic(ctx, x, y, r, open, clamp(open * 3, 0, 1), 1.6 * (1 - S(p, 0.15, 0.5)));
  // paw prints walking in from three sides, each print fading after it's made
  for (let s = 0; s < 3; s++) {
    const an = (s / 3) * TAU + 0.5;
    for (let k = 0; k < 4; k++) {
      const t0 = 0.15 + k * 0.08 + s * 0.03;
      const al = band(p, t0, t0 + 0.04, t0 + 0.3, t0 + 0.45) * 0.8;
      if (al <= 0.01) continue;
      const d = r * (0.95 - k * 0.2);
      const px = x + Math.cos(an) * d + (k % 2 ? 2 : -2) * Math.sin(an);
      const py = y + Math.sin(an) * d * 0.24;
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.fillStyle = 'rgba(115,76,34,0.7)';
      ell(ctx, px, py, 3.2, 1.3);
      ctx.fill();
      for (let t = 0; t < 4; t++) {
        ell(ctx, px - 3 + t * 2, py - 1.8, 0.8, 0.5);
        ctx.fill();
      }
      ctx.restore();
    }
  }
  // the trug sinking into view, swaying, tipping with creaks
  const inA = ease(W(p, 0, 0.28));
  const tilt = -0.15 - e * 0.55 - last * 0.12 + Math.sin(time * 4) * 0.04 * (1 - e) + Math.sin(time * 30) * 0.02 * last;
  const ty = mix(y - 190, y - 120, inA) + Math.sin(time * 2.2) * 2.5;
  const tx = x + Math.sin(time * 1.6) * 3 * (1 - e);
  ctx.save();
  ctx.globalAlpha *= (0.15 + 0.3 * p) * inA;
  ell(ctx, x, y - 1, 8 + e * 16, 2 + e * 2.4);
  ctx.fillStyle = '#4a2a20';
  ctx.fill();
  ctx.restore();
  bigTrug(ctx, tx, ty, 25, tilt, clamp(inA * 2, 0, 1), 1 + Math.sin(time * 7) * 0.03 * p);
  // finds slipping out early and bouncing in the ring
  for (let i = 0; i < 5; i++) {
    const v = W(p, 0.38 + i * 0.1, 0.62 + i * 0.1);
    if (v <= 0 || v >= 1) continue;
    const sx = tx - 18 + i * 9;
    const fall = W(v, 0, 0.55);
    const roll = W(v, 0.55, 1);
    const fy = mix(ty - 4, y - 2, easeIn(fall)) - Math.abs(Math.sin(roll * Math.PI * 2)) * (1 - roll) * 8;
    const px = sx + (i % 2 ? 1 : -1) * ease(roll) * 14;
    if (i % 2) toadstool(ctx, px, fy, 6, 1 - S(v, 0.85, 1), 0, v * 4);
    else chanty(ctx, px, fy, 6, v * 4, 1 - S(v, 0.85, 1));
  }
  if (last > 0.01) dust(ctx, tx - 30, ty - 8, 5 + last * 4, last * 0.6);
}
// hit: the trug flipping right over; its whole load pouring down and bouncing on the cloth, a little puff at each landing,
// leaves fluttering after it; the trug given a shake to be sure, and one last mushroom dropping out late, plop, onto the
// heap; then it swings away, the finds rolling off, and the cloth folds itself up.
function tipHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const fold = S(u, 0.78, 1);
  picnic(ctx, x, y, r, 1 - fold * 0.96, 1 - S(fold, 0.85, 1), band(u, 0.1, 0.2, 0.25, 0.5) * 2.4);
  const flip = ease(W(u, 0, 0.18));
  const lift = ease(W(u, 0.6, 1));
  // (given a shake to be sure)
  const shake = Math.sin(W(u, 0.4, 0.56) * Math.PI * 4) * (1 - S(u, 0.5, 0.58));
  const ty = y - 120 - lift * 40;
  bigTrug(ctx, x + Math.sin(u * 9) * 6 * lift + shake * 4, ty - Math.abs(shake) * 5, 25, -0.85 - flip * 1.6 + shake * 0.12 + twang(u * CH_HOLD.chTip - 0.18, 10, 3) * 0.2, 1 - S(u, 0.55, 0.9), 1 - ease(W(u, 0.05, 0.4)));
  const sv = W(u, 0.05, 0.45);
  if (sv > 0 && sv < 1) {
    ctx.save();
    ctx.globalAlpha *= Math.sin(Math.PI * sv) * 0.16;
    const g = ctx.createLinearGradient(0, ty, 0, y);
    g.addColorStop(0, 'rgba(255,236,190,0.9)');
    g.addColorStop(1, 'rgba(255,236,190,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - 14, ty, 28, y - ty);
    ctx.restore();
  }
  // the last one, late
  const lv = W(u, 0.52, 0.72);
  if (lv > 0) {
    const land = twang((u - 0.65) * CH_HOLD.chTip, 24, 6);
    const gone = S(u, 0.84, 0.94);
    toadstool(ctx, x + 2, mix(ty, y - 1, easeIn(W(lv, 0, 0.65))), 11, 1 - gone, lv < 0.65 ? -0.5 : 0.4 * Math.abs(land), land * 0.2, u > 0.65 && u < 0.78, 2);
    const pv = W(u, 0.65, 0.85);
    if (pv > 0 && pv < 1) for (const sd of [-1, 1]) dust(ctx, x + sd * (6 + ease(pv) * 18), y - 3, 3 + pv * 4, 1 - pv, '#f6e6c8', '#c8a476');
  }
  for (let i = 0; i < 22; i++) {
    const delay = 0.04 + (i / 22) * 0.3;
    const v = W(u, delay, delay + 0.5);
    if (v <= 0) continue;
    const fall = W(v, 0, 0.36);
    const roll = W(v, 0.36, 1);
    const side = i % 2 ? 1 : -1;
    const sx = x + (hash(i * 3.3) - 0.5) * 24;
    const px = sx + side * ease(roll) * (10 + hash(i * 5.9) * r * 0.9);
    const bounce = Math.abs(Math.sin(roll * Math.PI * 2.5)) * (1 - roll) ** 1.5 * 14;
    const py = mix(ty, y - 2, easeIn(fall)) - bounce;
    const s = 5.4 + hash(i * 2.3) * 3;
    const done = S(u, 0.72 + hash(i) * 0.15, 0.82 + hash(i) * 0.15);
    const sq = fall >= 1 && roll < 0.15 ? (1 - roll / 0.15) * 0.5 : 0;
    if (i % 3 === 1) toadstool(ctx, px, py + 1, s, 1 - done, sq, roll * 6 * side);
    else chanty(ctx, px, py + 1, s, roll * 6 * side, 1 - done);
    if (done > 0.05 && done < 1) sparkle(ctx, px, py - s, 3 * Math.sin(Math.PI * done), Math.sin(Math.PI * done), GOLDG);
    const land = W(v, 0.36, 0.6);
    if (land > 0 && land < 1) dust(ctx, px, y - 2, 2 + land * 3, (1 - land) * 0.7, '#f6e6c8', '#c8a476');
  }
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.1 + i * 0.04, 0.8 + i * 0.02);
    if (v <= 0 || v >= 1) continue;
    const px = x + (hash(i * 6.6) - 0.5) * r * 1.4 + Math.sin(v * 7 + i) * 10;
    const py = mix(ty + 4, y - 3, v);
    leaf(ctx, px, py, 2.4, Math.sin(v * 6 + i) * 0.9, 1 - S(v, 0.8, 1), Math.cos(v * 9 + i * 2));
  }
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 3;
    const v = W(u, 0.15 + k * 0.08, 0.95);
    if (v <= 0) continue;
    dust(ctx, x + side * (6 + ease(v) * r * (0.5 + k * 0.6)), y - 2 - k * 2 - ease(v) * (3 + k * 6), (4 + k * 3) * (0.6 + ease(v) * 0.7), (1 - v) * 0.85, '#f6e6c8', '#c8a476');
  }
}

// ---------- Bumper Crop (a row each) ----------
// warn: a furrow ploughed along its row from the middle out, the turned earth heaped up either side of it, warm light down
// in it and pulsing; buds pushing up out of it one by one, nodding; soil hopping; at the last they squirm and tremble.
function cropWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const last = S(p, 0.82, 1);
  ctx.save();
  ctx.globalAlpha *= 0.14 + 0.4 * S(p, 0, 0.7);
  ell(ctx, x, y, w * 0.48, 5);
  ctx.fillStyle = 'rgba(86,56,32,0.85)';
  ctx.fill();
  ctx.restore();
  glow(ctx, x, y - 2, w * 0.42, '#ffcf70', (0.08 + 0.3 * S(p, 0.5, 1)) * (0.7 + 0.3 * Math.sin(phase(z, 'chant:crop', time, 8 + 10 * p))));
  // the furrow: a heaped ridge behind, the trench, and (after the buds) a ridge in front
  const run = ease(W(p, 0, 0.45));
  const ridge = (dy, k, seed) => {
    if (run < 0.03) return;
    // (little heaps thrown up along it, no two alike, each flat on the floor and lit on its crown)
    const N = 13;
    const heaps = [];
    for (let i = 0; i < N; i++) {
      const q = ((i + 0.5 + (hash(seed + i * 5.1) - 0.5) * 0.7) / N - 0.5) * 2;
      const on = S(run, Math.abs(q) * 0.85, Math.abs(q) * 0.85 + 0.15);
      if (on <= 0.02) continue;
      const h = (3.4 + hash(seed + i * 2.3) * 4.6) * k * on * (1 - q * q * 0.35);
      heaps.push([x + q * w * 0.46, y + dy + (hash(seed + i * 1.7) - 0.5) * 1.2, w * (0.036 + hash(seed + i * 3.9) * 0.022) * (0.6 + 0.4 * on), h]);
    }
    earth(ctx, heaps);
  };
  ridge(-2.2, 0.9, 3);
  brush(ctx, [-1, -0.5, 0, 0.5, 1].map((q) => [x + q * run * w * 0.44, y - 0.4]), (q) => 4 * Math.sin(Math.PI * (0.1 + 0.8 * q)), LOAM[4]);
  brush(ctx, [-1, -0.5, 0, 0.5, 1].map((q) => [x + q * run * w * 0.42, y - 0.4]), (q) => 2 * Math.sin(Math.PI * q) * S(p, 0.3, 1), `rgba(255,204,120,${0.4 + 0.4 * S(p, 0.5, 1)})`);
  for (let i = 0; i < 5; i++) {
    const k = (i / 4 - 0.5) * 2;
    const g = springy(W(p, 0.2 + Math.abs(k) * 0.1, 0.55 + Math.abs(k) * 0.1));
    if (g <= 0.01) continue;
    const bx = x + k * w * 0.36;
    const nod = Math.sin(time * 4 + i) * 0.1 * g + Math.sin(time * 26 + i * 2) * 0.1 * last;
    if (i % 2) toadstool(ctx, bx, y + 1, 2 + g * 5.6, clamp(g * 3, 0, 1), 0, nod, last > 0.5, i % 3);
    else chanty(ctx, bx, y + 1, 2 + g * 5, nod, clamp(g * 3, 0, 1), 0, i === 2 ? 2 : 0);
    const hop = Math.abs(Math.sin(time * 6 + i * 1.3)) * 3 * S(p, 0.3, 0.6);
    clod(ctx, bx + 4, y - 1 - hop, 0.9, i, clamp(g, 0, 1) * 0.8, i);
  }
  ridge(1.6, 1, 11);
}
// hit: a wave of mushrooms springing up from one end of the row to the other, squashing and stretching; each
// cap puffing spores at its peak; clods hopping; dust; sparkles; then the clump settling and sinking back.
function cropHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w;
  const sink = S(u, 0.68, 1);
  for (let i = 0; i < 7; i++) {
    const k = (i / 6 - 0.5) * 2;
    const st = (k + 1) * 0.06;
    const pop = springy(W(u, st, st + 0.38));
    const s = (16 - Math.abs(k) * 6) * pop * (1 - sink * 0.5);
    const bx = x + k * w * 0.38;
    const sq = (1 - Math.min(1, pop)) * 0.6;
    if (i % 2) toadstool(ctx, bx, y + 1 + sink * 4, s, 1 - sink, sq, k * 0.2, u < 0.4, i % 3);
    else chanty(ctx, bx, y + 1 + sink * 4, s * 0.95, k * 0.2 + twang(u * CH_HOLD.chCrop - st, 20, 5) * 0.15, 1 - sink, sq, i % 4 ? 0 : 2);
    const pv = W(u, st + 0.14, st + 0.6);
    if (pv > 0 && pv < 1) puff(ctx, bx + k * 4 * pv, y - s * 2.4 - pv * 16, 3 + pv * 6, (1 - pv) * 0.75, i % 2 === 1);
    const cv = W(u, st, st + 0.5);
    if (cv > 0 && cv < 1) for (const sd of [-1, 1]) clod(ctx, bx + sd * (4 + cv * 10), y - 2 - Math.sin(Math.PI * cv) * 10, 1.1, cv * 6 * sd, 1 - cv, i + (sd > 0 ? 9 : 0));
  }
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.1 + hash(i * 1.4) * 0.2, 1);
    if (v <= 0) continue;
    mote(ctx, x + (hash(i * 4.4) - 0.5) * w * 0.8, y - 14 - v * 40, 1.3, Math.sin(Math.PI * v) * 0.9, i % 2 === 1);
  }
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 2;
    const v = W(u, 0.05 + k * 0.06, 0.9);
    if (v <= 0) continue;
    dust(ctx, x + side * (8 + ease(v) * w * (0.3 + k * 0.2)), y - 2 - ease(v) * (2 + k * 5), (4 + k * 2) * (0.6 + ease(v) * 0.6), (1 - v) * 0.8, '#f0d8b8', '#b88e62');
  }
  for (let i = 0; i < 4; i++) {
    const v = band(u, 0.3 + i * 0.08, 0.36 + i * 0.08, 0.42 + i * 0.08, 0.55 + i * 0.08);
    sparkle(ctx, x + (hash(i * 9.2) - 0.5) * w * 0.8, y - 20 - hash(i * 3.6) * 16, 2.6 * v, v, GOLDG);
  }
}

export const CH_FX = {
  chJab: { warn: jabWarn, hit: jabHit },
  chTsk: { warn: tskWarn, hit: tskHit },
  chSpore: { warn: sporeWarn, hit: sporeHit },
  chMound: { warn: moundWarn, hit: moundHit },
  chTruffle: { warn: truffleWarn, hit: truffleHit },
  chJudge: { warn: judgeWarn, hit: judgeHit },
  chTip: { warn: tipWarn, hit: tipHit },
  chCrop: { warn: cropWarn, hit: cropHit },
};
// How long each landing plays (s): world/bossfight.js LOOK_HOLD has the same.
// (lengthened 2026-11-29 for their aftermaths: the damage still lands at the landing)
export const CH_HOLD = { chJab: 1.1, chTsk: 1.5, chSpore: 1.2, chTruffle: 1.4, chMound: 1.3, chJudge: 2.2, chTip: 1.4, chCrop: 1.2 };
// (they draw their own floor markers: render/bossfx.js leaves out the plain one under them)
export const CH_OWN_WARN = Object.keys(CH_FX);
