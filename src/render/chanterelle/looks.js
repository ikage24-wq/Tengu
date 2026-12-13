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

import { glow, pen, sparkle, ell, hash, sstep, clamp, TAU, mix, smooth, dust, cue, hexRgb } from '../marigold/fx.js';
import { phase } from '../phase.js';

const CAP = ['#fff2bc', '#ffd270', '#f4aa3e', '#c87a26', '#8a4e16'];
const TOAD = ['#ffc4b4', '#f46a56', '#d23e34', '#8e2228'];
const CREAM = ['#fffdf4', '#fff2d8', '#ead8b4', '#b89a72'];
const LOAM = ['#d8b48a', '#b0825a', '#82593a', '#563820', '#3a2414'];
const WILLOW = ['#f6dca4', '#dcb06a', '#b07e3c', '#734c22'];
const MOSS = ['#d4eaa0', '#9ccb6a', '#6a9e46', '#3e6a2a'];
const RUST = ['#f4a27a', '#d8683a', '#a8462a', '#6e2a1a'];
const STEEL = ['#ffffff', '#dfe6ee', '#a8b4c4', '#6a7486'];
const GOLDG = '#ffe08a';
const ease = (u) => 1 - (1 - clamp(u, 0, 1)) ** 3;
const easeIn = (u) => clamp(u, 0, 1) ** 2;
// a spring that overshoots and settles (0 → 1)
const springy = (u) => {
  const v = clamp(u, 0, 1);
  return 1 - Math.cos(v * 9) * Math.exp(-v * 5.2);
};
const fadeIn = (al) => clamp(al, 0, 1);

// ---------- Painters ----------
// A golden chanterelle standing on (x, y): its stem tapering down into the ground, its funnel cap flaring
// up and out, a wavy rim, false gills running down into the stem. s: about its cap's half width.
export function chanty(ctx, x, y, s, tilt = 0, al = 1) {
  if (al <= 0.01 || s <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const top = -s * 1.25;
  const rim = top - s * 0.72;
  // stem
  ctx.beginPath();
  ctx.moveTo(-s * 0.22, 0);
  ctx.quadraticCurveTo(-s * 0.26, top * 0.5, -s * 0.32, top);
  ctx.lineTo(s * 0.32, top);
  ctx.quadraticCurveTo(s * 0.26, top * 0.5, s * 0.22, 0);
  ctx.closePath();
  pen(ctx, CAP[4], Math.max(0.6, s * 0.12));
  ctx.stroke();
  const gs = ctx.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
  gs.addColorStop(0, CAP[1]);
  gs.addColorStop(1, CAP[3]);
  ctx.fillStyle = gs;
  ctx.fill();
  // cap: the funnel, then its cup seen over the rim
  const capP = () => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.32, top);
    ctx.bezierCurveTo(-s * 0.62, top - s * 0.22, -s * 0.98, rim + s * 0.18, -s * 1.1, rim);
    ctx.quadraticCurveTo(-s * 0.55, rim + s * 0.26, 0, rim + s * 0.1);
    ctx.quadraticCurveTo(s * 0.55, rim + s * 0.26, s * 1.1, rim);
    ctx.bezierCurveTo(s * 0.98, rim + s * 0.18, s * 0.62, top - s * 0.22, s * 0.32, top);
    ctx.closePath();
  };
  capP();
  pen(ctx, CAP[4], Math.max(0.6, s * 0.12));
  ctx.stroke();
  const gc = ctx.createLinearGradient(-s * 1.1, 0, s * 1.1, 0);
  gc.addColorStop(0, CAP[2]);
  gc.addColorStop(0.42, CAP[1]);
  gc.addColorStop(1, CAP[3]);
  ctx.fillStyle = gc;
  ctx.fill();
  ctx.save();
  capP();
  ctx.clip();
  pen(ctx, 'rgba(160,90,24,0.5)', Math.max(0.4, s * 0.05));
  for (const q of [-0.72, -0.36, 0, 0.36, 0.72]) {
    ctx.beginPath();
    ctx.moveTo(q * s * 1.02, rim + s * 0.16);
    ctx.quadraticCurveTo(q * s * 0.6, top - s * 0.2, q * s * 0.26, top);
    ctx.stroke();
  }
  ctx.restore();
  ctx.beginPath();
  ctx.moveTo(-s * 1.1, rim);
  ctx.quadraticCurveTo(-s * 0.55, rim - s * 0.3, 0, rim - s * 0.18);
  ctx.quadraticCurveTo(s * 0.55, rim - s * 0.3, s * 1.1, rim);
  ctx.quadraticCurveTo(s * 0.55, rim + s * 0.26, 0, rim + s * 0.1);
  ctx.quadraticCurveTo(-s * 0.55, rim + s * 0.26, -s * 1.1, rim);
  ctx.closePath();
  pen(ctx, CAP[3], Math.max(0.5, s * 0.09));
  ctx.stroke();
  ctx.fillStyle = CAP[0];
  ctx.fill();
  ell(ctx, -s * 0.36, rim - s * 0.04, s * 0.32, s * 0.07, -0.1);
  ctx.fillStyle = 'rgba(255,255,240,0.85)';
  ctx.fill();
  ctx.restore();
}
// A red toadstool standing on (x, y): a cream stem with a frilled skirt, a domed red cap with cream spots.
// s: the cap's half width; sq squashes it (a puff, a pop).
export function toadstool(ctx, x, y, s, al = 1, sq = 0, tilt = 0) {
  if (al <= 0.01 || s <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(1 + sq * 0.2, 1 - sq * 0.2);
  const top = -s * 1.1;
  // stem, a little bulb at its foot
  ctx.beginPath();
  ctx.moveTo(-s * 0.3, 0);
  ctx.quadraticCurveTo(-s * 0.42, -s * 0.2, -s * 0.28, -s * 0.45);
  ctx.quadraticCurveTo(-s * 0.24, top * 0.8, -s * 0.26, top);
  ctx.lineTo(s * 0.26, top);
  ctx.quadraticCurveTo(s * 0.24, top * 0.8, s * 0.28, -s * 0.45);
  ctx.quadraticCurveTo(s * 0.42, -s * 0.2, s * 0.3, 0);
  ctx.closePath();
  pen(ctx, CREAM[3], Math.max(0.6, s * 0.11));
  ctx.stroke();
  const gs = ctx.createLinearGradient(-s * 0.3, 0, s * 0.3, 0);
  gs.addColorStop(0, CREAM[0]);
  gs.addColorStop(1, CREAM[2]);
  ctx.fillStyle = gs;
  ctx.fill();
  // its skirt, frilled
  ctx.beginPath();
  ctx.moveTo(-s * 0.27, top * 0.62);
  for (let i = 0; i <= 6; i++) {
    const k = i / 6;
    ctx.quadraticCurveTo(mix(-s * 0.4, s * 0.4, k - 1 / 12), top * 0.5 + s * 0.12, mix(-s * 0.4, s * 0.4, k), top * 0.52 + (i % 2) * s * 0.06);
  }
  ctx.lineTo(s * 0.27, top * 0.62);
  ctx.closePath();
  pen(ctx, CREAM[3], Math.max(0.5, s * 0.08));
  ctx.stroke();
  ctx.fillStyle = CREAM[1];
  ctx.fill();
  // cap
  const capP = () => {
    ctx.beginPath();
    ctx.moveTo(-s, top + s * 0.06);
    ctx.bezierCurveTo(-s * 1.02, top - s * 0.9, s * 1.02, top - s * 0.9, s, top + s * 0.06);
    ctx.quadraticCurveTo(0, top + s * 0.26, -s, top + s * 0.06);
    ctx.closePath();
  };
  capP();
  pen(ctx, TOAD[3], Math.max(0.6, s * 0.13));
  ctx.stroke();
  const gc = ctx.createRadialGradient(-s * 0.3, top - s * 0.5, s * 0.1, 0, top - s * 0.2, s * 1.2);
  gc.addColorStop(0, TOAD[1]);
  gc.addColorStop(0.6, TOAD[2]);
  gc.addColorStop(1, TOAD[3]);
  ctx.fillStyle = gc;
  ctx.fill();
  ctx.save();
  capP();
  ctx.clip();
  for (const [dx, dy, r] of [[-0.5, -0.28, 0.16], [0.06, -0.56, 0.19], [0.55, -0.22, 0.14], [-0.14, -0.12, 0.1], [0.32, -0.62, 0.09], [-0.74, -0.04, 0.08]]) {
    ell(ctx, dx * s, top + dy * s, r * s, r * s * 0.8);
    ctx.fillStyle = CREAM[0];
    ctx.fill();
    ell(ctx, dx * s + r * s * 0.2, top + dy * s + r * s * 0.25, r * s * 0.7, r * s * 0.35);
    ctx.fillStyle = 'rgba(234,216,180,0.7)';
    ctx.fill();
  }
  ell(ctx, -s * 0.42, top - s * 0.48, s * 0.28, s * 0.1, -0.5);
  ctx.fillStyle = 'rgba(255,240,230,0.55)';
  ctx.fill();
  ctx.restore();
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
// A soft puff of spores: layered rounds, lit on top (gold or toadstool rose).
function puff(ctx, x, y, r, al, rose = false) {
  if (al <= 0.01 || r <= 0.1) return;
  const c0 = rose ? '#ffd6cc' : '#fff4c4';
  const c1 = rose ? '#f49a8a' : '#f8cc6a';
  const c2 = rose ? '#d4645a' : '#e0a040';
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  for (const [dx, dy, k, c] of [[-0.5, 0.2, 0.7, c2], [0.48, 0.18, 0.72, c2], [0, 0.06, 0.96, c2], [-0.48, 0.06, 0.6, c1], [0.46, 0.04, 0.62, c1], [0, -0.1, 0.86, c1], [-0.18, -0.26, 0.5, c0], [0.2, -0.22, 0.42, c0]]) {
    ell(ctx, x + dx * r, y + dy * r, r * k, r * k * 0.84);
    ctx.fillStyle = c;
    ctx.fill();
  }
  ctx.restore();
}
// A spore mote: a soft round with a bright heart (cute, never a speck).
function mote(ctx, x, y, s, al, rose = false) {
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
    pen(ctx, LOAM[4], 0.9 + crack * 0.9);
    ctx.beginPath();
    ctx.moveTo(x - w * 0.16 * crack, y - h * 0.9);
    ctx.lineTo(x - w * 0.04, y - h * (0.98 - 0.1 * crack));
    ctx.lineTo(x + w * 0.05, y - h * 0.86);
    ctx.lineTo(x + w * 0.14 * crack, y - h * (0.94 - 0.2 * crack));
    ctx.stroke();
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
// A great willow trug, tipped by `tilt`, centred on (x, y) (its middle): slats, a bound rim, its arched
// handle, a load of finds heaped in it (how full: load 0..1).
function bigTrug(ctx, x, y, s, tilt, al, load = 1) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.translate(x, y);
  ctx.rotate(tilt);
  const W = s * 2.2;
  const H = s * 0.9;
  // handle arc behind
  ctx.beginPath();
  ctx.moveTo(-W * 0.36, -H * 0.3);
  ctx.bezierCurveTo(-W * 0.3, -H * 2.3, W * 0.3, -H * 2.3, W * 0.36, -H * 0.3);
  pen(ctx, WILLOW[3], s * 0.26);
  ctx.stroke();
  pen(ctx, WILLOW[1], s * 0.15);
  ctx.stroke();
  // its load, heaped over the rim
  if (load > 0.01) {
    for (let i = 0; i < 7; i++) {
      const k = (i / 6 - 0.5) * 2;
      const hx = k * W * 0.36;
      const hy = -H * 0.4 - (1 - k * k) * H * 0.5 * load;
      if (i % 3 === 1) toadstool(ctx, hx, hy + s * 0.3, s * 0.3, load);
      else chanty(ctx, hx, hy + s * 0.4, s * 0.28, k * 0.4, load);
    }
  }
  // the basket: a shallow boat
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(-W * 0.5, -H * 0.4);
    ctx.quadraticCurveTo(-W * 0.46, H * 0.62, 0, H * 0.7);
    ctx.quadraticCurveTo(W * 0.46, H * 0.62, W * 0.5, -H * 0.4);
    ctx.closePath();
  };
  body();
  pen(ctx, WILLOW[3], s * 0.14);
  ctx.stroke();
  const g = ctx.createLinearGradient(0, -H * 0.4, 0, H * 0.7);
  g.addColorStop(0, WILLOW[1]);
  g.addColorStop(1, WILLOW[2]);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.save();
  body();
  ctx.clip();
  pen(ctx, 'rgba(115,76,34,0.55)', s * 0.05);
  for (let i = -5; i <= 5; i++) {
    ctx.beginPath();
    ctx.moveTo(i * W * 0.09, -H * 0.4);
    ctx.quadraticCurveTo(i * W * 0.085, H * 0.2, i * W * 0.06, H * 0.75);
    ctx.stroke();
  }
  pen(ctx, 'rgba(246,220,164,0.5)', s * 0.04);
  for (const yy of [0, 0.35]) {
    ctx.beginPath();
    ctx.moveTo(-W * 0.5, yy * H);
    ctx.quadraticCurveTo(0, yy * H + H * 0.16, W * 0.5, yy * H);
    ctx.stroke();
  }
  ctx.restore();
  // its bound rim and a rust ribbon bow
  ctx.beginPath();
  ctx.moveTo(-W * 0.52, -H * 0.42);
  ctx.quadraticCurveTo(0, -H * 0.24, W * 0.52, -H * 0.42);
  pen(ctx, WILLOW[3], s * 0.26);
  ctx.stroke();
  pen(ctx, WILLOW[0], s * 0.13);
  ctx.stroke();
  ctx.fillStyle = RUST[1];
  ell(ctx, W * 0.4 - s * 0.2, -H * 0.36, s * 0.2, s * 0.13, -0.5);
  ctx.fill();
  ell(ctx, W * 0.4 + s * 0.2, -H * 0.36, s * 0.2, s * 0.13, 0.5);
  ctx.fill();
  ell(ctx, W * 0.4, -H * 0.36, s * 0.09, s * 0.09);
  ctx.fillStyle = RUST[2];
  ctx.fill();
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
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, h * 0.5);
  ctx.moveTo(x - w * 0.12, y + h * 0.4);
  ctx.quadraticCurveTo(x - w * 0.05, y + h * 0.8, tx, ty);
  ctx.quadraticCurveTo(x + w * 0.04, y + h * 0.7, x + w * 0.12, y + h * 0.4);
  pen(ctx, RUST[2], 1.6);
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
const W = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const S = (p, a, b) => sstep((p - a) / (b - a));
// up over a..b, held, down over c..d
const band = (p, a, b, c, d) => S(p, a, b) * (1 - S(p, c, d));
// a dying wobble t seconds after a knock (f its rate, k how fast it dies)
const twang = (t, f, k) => (t <= 0 ? 0 : Math.sin(t * f) * Math.exp(-t * k));
const rgbaH = (hex, a) => {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r},${g},${b},${a})`;
};
// the part of a polyline up to fraction g of its length
function partial(pts, g) {
  if (g >= 1) return pts;
  let L = 0;
  for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = L * g;
  const out = [pts[0]];
  for (let i = 1; i < pts.length && left > 0; i++) {
    const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    const k = Math.min(1, left / (l || 1));
    out.push([mix(pts[i - 1][0], pts[i][0], k), mix(pts[i - 1][1], pts[i][1], k)]);
    left -= l;
  }
  return out;
}
// A tapered streak from its tail (x0, y0) to a round head at (x1, y1).
function streak(ctx, x0, y0, x1, y1, w, col, al) {
  if (al <= 0.01) return;
  const dx = x1 - x0;
  const dy = y1 - y0;
  const l = Math.hypot(dx, dy) || 1;
  const nx = (-dy / l) * w * 0.5;
  const ny = (dx / l) * w * 0.5;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  const af = Math.atan2(dy, dx);
  ctx.lineTo(x1 + nx, y1 + ny);
  ctx.arc(x1, y1, w * 0.5, af + Math.PI / 2, af - Math.PI / 2, true);
  ctx.closePath();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.restore();
}
// A floor shock ring rolling out round (x, y): a soft band of colour inside a bright rim.
function shock(ctx, x, y, r, al, w, col, hi = '#fff2dc') {
  if (al <= 0.01 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, Math.max(0, r - w * 5), 0, 0, r);
  g.addColorStop(0, rgbaH(col, 0));
  g.addColorStop(0.75, rgbaH(col, 0.3));
  g.addColorStop(1, rgbaH(col, 0.65));
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.restore();
  ell(ctx, x, y, r, r * 0.24);
  pen(ctx, rgbaH(col, 0.9), w * 1.6);
  ctx.stroke();
  pen(ctx, hi, w * 0.6);
  ctx.stroke();
  ctx.restore();
}
// A star of light: soft rays round a white heart.
function burst(ctx, x, y, r, al, col = '#fff6dc', n = 8, rot = 0) {
  if (al <= 0.01 || r <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, r * 1.2, col, 0.6);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = 'rgba(255,255,250,0.92)';
  for (let i = 0; i < n; i++) {
    const L = r * (i % 2 ? 0.62 : 1);
    const w = r * (i % 2 ? 0.07 : 0.1);
    ctx.rotate(TAU / n);
    ctx.beginPath();
    ctx.moveTo(0, -w);
    ctx.quadraticCurveTo(L * 0.5, -w * 0.5, L, 0);
    ctx.quadraticCurveTo(L * 0.5, w * 0.5, 0, w);
    ctx.closePath();
    ctx.fill();
  }
  ell(ctx, 0, 0, r * 0.2, r * 0.2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
// Cracks in the loam spreading from (x, y): n jagged cracks across the floor (half: only the far side, back
// over the floor's top), each with a branch; grown to g; warm light deep in them while hot.
function cracks(ctx, x, y, len, n, g, seed, al, hot = 0, half = true) {
  if (al <= 0.01 || g <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const an = half ? Math.PI + ((i + 0.5) / n) * Math.PI : (i / n) * TAU + hash(seed + i) * 0.4;
    const L = len * (0.55 + hash(seed * 3 + i) * 0.6);
    const pts = [[x, y]];
    for (let k = 1; k <= 5; k++) {
      const jag = (hash(seed + i * 7 + k) - 0.5) * 0.6;
      const d = (L * k) / 5;
      pts.push([x + Math.cos(an + jag) * d, y + Math.sin(an + jag) * d * 0.24]);
    }
    const main = partial(pts, g);
    const br = [pts[2], [pts[2][0] + Math.cos(an + 0.7) * L * 0.36, pts[2][1] + Math.sin(an + 0.7) * L * 0.09], [pts[2][0] + Math.cos(an + 0.5) * L * 0.5, pts[2][1] + Math.sin(an + 0.5) * L * 0.12]];
    const brG = W(g, 0.45, 1);
    for (const [ps, w] of [[main, 1], [brG > 0 ? partial(br, brG) : null, 0.7]]) {
      if (!ps || ps.length < 2) continue;
      ctx.beginPath();
      ctx.moveTo(...ps[0]);
      for (const q of ps.slice(1)) ctx.lineTo(...q);
      if (hot > 0.01) {
        pen(ctx, `rgba(255,190,110,${0.55 * hot})`, 3.4 * w);
        ctx.stroke();
      }
      pen(ctx, LOAM[4], 1.4 * w);
      ctx.stroke();
      if (hot > 0.01) {
        pen(ctx, `rgba(255,236,190,${0.8 * hot})`, 0.5 * w);
        ctx.stroke();
      }
    }
  }
  ctx.restore();
}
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
// A curl of dust lifting off the floor (v 0..1 through its life).
function wisp(ctx, x, y, s, al, dir, v) {
  if (al <= 0.01 || s <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.lineCap = 'round';
  const pts = [];
  for (let i = 0; i <= 10; i++) {
    const k = i / 10;
    const an = k * (2.4 + v * 1.6) * dir;
    const rr = s * (1 - k * 0.55);
    pts.push([x + Math.sin(an) * rr, y - k * s * 2.2 - Math.cos(an) * rr * 0.4]);
  }
  ctx.beginPath();
  ctx.moveTo(...pts[0]);
  for (const q of pts.slice(1)) ctx.lineTo(...q);
  pen(ctx, 'rgba(242,224,196,0.75)', s * 0.42);
  ctx.stroke();
  pen(ctx, 'rgba(255,248,234,0.8)', s * 0.16);
  ctx.stroke();
  ctx.restore();
}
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
// A scalloped ring (a ruffle of scolding) round (cx, cy): its scallops turning with ph; over a0..a1 only.
function ruffle(ctx, cx, cy, rr, sy, w, al, ph, col, a0 = 0, a1 = TAU, wash = false) {
  if (al <= 0.01 || rr <= 1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.beginPath();
  const N = Math.max(24, Math.round(((a1 - a0) / TAU) * 96));
  for (let i = 0; i <= N; i++) {
    const an = a0 + ((a1 - a0) * i) / N;
    const sc = 1 + Math.abs(Math.sin(an * 18 + ph * 6)) * 0.035;
    const px = cx + Math.cos(an) * rr * sc;
    const py = cy + Math.sin(an) * rr * sy * sc;
    if (i) ctx.lineTo(px, py);
    else ctx.moveTo(px, py);
  }
  if (wash) {
    ctx.closePath();
    ctx.fillStyle = 'rgba(244,162,122,0.08)';
    ctx.fill();
  }
  pen(ctx, col, w);
  ctx.stroke();
  pen(ctx, 'rgba(255,222,196,0.8)', w * 0.38);
  ctx.stroke();
  ctx.restore();
}
// A word drawn letter by letter at their true places (the whole word's spacing), each letter moved by fn(j):
// { dx, dy, rot, al, sc }.
function letters(ctx, word, x, y, size, col, fill, fn) {
  ctx.save();
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  const total = ctx.measureText(word).width;
  const marks = [];
  let acc = 0;
  for (let j = 0; j < word.length; j++) {
    const w = ctx.measureText(word[j]).width;
    const cx = x - total / 2 + acc + w / 2;
    acc += w;
    if (word[j] === ' ') continue;
    const m = fn(j, cx);
    if ((m.al ?? 1) > 0.01) marks.push([word[j], cx, m]);
  }
  ctx.restore();
  // (every letter's outline first, then every letter's fill: no outline over the letter before it)
  for (const pass of ['stroke', 'fill']) {
    for (const [ch, cx, m] of marks) {
      ctx.save();
      ctx.globalAlpha *= m.al ?? 1;
      const sz = size * (m.sc ?? 1);
      ctx.translate(cx + (m.dx ?? 0), y + (m.dy ?? 0));
      ctx.rotate(m.rot ?? 0);
      ctx.font = `900 ${sz}px "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      if (pass === 'stroke') {
        ctx.strokeStyle = fill;
        ctx.lineWidth = sz * 0.38;
        ctx.strokeText(ch, 0, 0);
      } else {
        ctx.fillStyle = col;
        ctx.fillText(ch, 0, 0);
      }
      ctx.restore();
    }
  }
}

// ---------- Trowel Jab (her tank buster) ----------
// warn: her ring traced round the tank, a spark running ahead of the line, the loam darkening; rust dashes
// popping in round it and turning, quicker and tighter as she sights; four little chanterelles popping up
// round it one by one, then leaning in, trembling; the trowel gathering out of a swirl of gold motes overhead,
// turning tip-down on a spring, drawing back up while a dotted line runs down to the mark; at the last, it
// quivers and glints, the ring pulses, dust lifts off the floor.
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
  // the ring traced round, a spark and its trail running ahead of the line
  const tr = S(p, 0, 0.22);
  const a0 = -Math.PI / 2;
  const rr = r * (1 - 0.06 * sight);
  if (tr > 0.001) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.24, 0, a0, a0 + TAU * tr);
    pen(ctx, RUST[3], 3.4);
    ctx.stroke();
    pen(ctx, RUST[1], 2);
    ctx.stroke();
    pen(ctx, `rgba(255,226,190,${0.7 + 0.3 * last * Math.sin(time * 22)})`, 0.8 + last * 0.8);
    ctx.stroke();
    ctx.restore();
  }
  if (tr > 0 && tr < 1) {
    const an = a0 + TAU * tr;
    for (let k = 4; k >= 1; k--) {
      const ak = an - k * 0.15;
      mote(ctx, x + Math.cos(ak) * rr, y + Math.sin(ak) * rr * 0.24 - k * 0.7, 1.2 - k * 0.18, 1 - k * 0.2);
    }
    sparkle(ctx, x + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.24, 3.8, 1, '#ffe2b8');
  }
  // rust dashes popping in round it one by one, turning, quickening, tightening
  const spin = time * 0.8 + p * p * (z.warn ?? 2.5) * 1.6;
  const ro = r * (1.22 - 0.12 * sight);
  for (let i = 0; i < 14; i++) {
    const pop = springy(W(p, 0.14 + i * 0.012, 0.3 + i * 0.012));
    if (pop <= 0.01) continue;
    const an = (i / 14) * TAU + spin;
    ctx.save();
    ctx.globalAlpha *= clamp(pop, 0, 1) * 0.9;
    ctx.beginPath();
    ctx.ellipse(x, y, ro, ro * 0.24, 0, an, an + 0.18 * pop);
    pen(ctx, RUST[2], 1.7);
    ctx.stroke();
    ctx.restore();
  }
  // four little chanterelles popping up round it in turn, then leaning in, trembling at the last
  for (let i = 0; i < 4; i++) {
    const an = (i / 4) * TAU + 0.4;
    const pop = springy(W(p, 0.26 + i * 0.05, 0.5 + i * 0.05));
    if (pop <= 0.01) continue;
    const lean = -Math.cos(an) * 0.45 * S(p, 0.55, 0.8) + Math.sin(time * 30 + i * 2) * 0.08 * last;
    chanty(ctx, x + Math.cos(an) * r * 0.72, y + Math.sin(an) * r * 0.17, 1.2 + pop * 3, lean, clamp(pop, 0, 1));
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
    // the dotted line running down to the mark
    const dl = S(p, 0.5, 0.7);
    if (dl > 0.01) {
      ctx.save();
      ctx.globalAlpha *= dl * 0.75;
      ctx.setLineDash([3, 4]);
      ctx.lineDashOffset = -time * 34;
      pen(ctx, 'rgba(255,220,180,0.85)', 1.2);
      ctx.beginPath();
      ctx.moveTo(x, ty + 4);
      ctx.lineTo(x, mix(ty + 4, y - 2, ease(dl)));
      ctx.stroke();
      ctx.restore();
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
// hit: the trowel streaking down (speed lines, ghosts behind it); a flash and a star of light; shock rings
// rolling out; cracks running out, glowing warm, cooling; clods arcing out and bouncing, crumbs pattering, the
// little chanterelles knocked tumbling; dust rolling out and rising; the trowel twanging in the floor, then
// pulled up and out with a pop of crumbs; wisps curling up, a last few twinkles.
function jabHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const t = u * CH_HOLD.chJab;
  const down = easeIn(W(u, 0, 0.07));
  const tipY = mix(y - 80, y + 8, down);
  if (u < 0.2) {
    const la = 1 - S(u, 0.07, 0.2);
    for (let k = 0; k < 7; k++) {
      const sx = x + (k - 3) * 3.4 + (hash(k * 2.2) - 0.5) * 2;
      streak(ctx, sx, tipY - 40 - hash(k) * 40, sx, tipY - 8 - hash(k * 5) * 10, 1.4 + hash(k * 3) * 1.4, 'rgba(255,240,222,0.85)', la * 0.85);
    }
    for (let k = 3; k >= 1; k--) trowel(ctx, x, tipY - k * 13 * (1 - down * 0.3), 7, 0, la * (0.32 - k * 0.08));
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
  cracks(ctx, x, y, r * 1.15, 7, ease(W(u, 0.06, 0.32)), 3, 1 - S(u, 0.55, 0.85), 1 - S(u, 0.18, 0.6));
  // the hole it leaves, filling in
  const hole = band(u, 0.07, 0.1, 0.7, 0.95);
  if (hole > 0.01) {
    ctx.save();
    ctx.globalAlpha *= hole * 0.85;
    ell(ctx, x, y + 0.5, 5.4, 1.6);
    ctx.fillStyle = LOAM[4];
    ctx.fill();
    ctx.restore();
  }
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
    chanty(ctx, sx + side * ease(v) * 28, y + Math.sin(an) * r * 0.17 - 34 * v + 40 * v * v, 4.2, side * v * 7, 1 - S(v, 0.7, 1));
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
// warn: a rust flush creeping over the floor; scalloped rings of scolding rolling out from her with each wag,
// quickening; her bubble popping out of her mouth on a spring, typing dots bouncing in it, then her word
// appearing letter by letter; her finger wagging; little emphasis ticks popping round it in turn; at the last
// the bubble swelling and trembling, a glow round its rim.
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
    for (const side of [-1, 1]) ruffle(ctx, hx, hy + 22, rr, 0.55, 2.2 * (1 - v) + 0.6, al, v, RUST[1], side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.3 : Math.PI * 0.3);
  }
  // her bubble out of her mouth on a spring
  const inA = W(p, 0, 0.16);
  const pop = springy(inA);
  const bx0 = hx + 30 + (beat ?? 0) * 46;
  const by0 = hy - 30 - (beat ?? 0) * 7;
  const bx = mix(hx + 8, bx0, ease(inA)) + Math.sin(time * 44) * 0.8 * last;
  const by = mix(hy - 6, by0, ease(inA)) + Math.sin(time * 2.2) * 1.2;
  const bw = (beat == null ? 74 : beat === 2 ? 56 : 46) * pop * (1 + 0.12 * last);
  const bh = 26 * pop * (1 + 0.1 * last);
  if (bw > 1) {
    const [tx, ty] = beat ? [bx - 34, by + 4] : [hx + 8, hy - 6];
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
    });
    wagFinger(ctx, bx - bw * 0.34, by + 3, 4.4 * pop, Math.sin(time * 12 + 10 * p * p * dur * 0.5) * 0.5, clamp(inA * 4, 0, 1));
    // emphasis ticks popping round it in turn
    for (let k = 0; k < 3; k++) {
      const v = (time * 1.4 + k / 3) % 1;
      const al = Math.sin(Math.PI * v) * S(p, 0.3, 0.5);
      if (al <= 0.01) continue;
      const an = -Math.PI / 2 + (k - 1) * 0.7;
      const ox = bx + Math.cos(an) * (bw * 0.6 + 4);
      const oy = by + Math.sin(an) * (bh * 0.9 + 3);
      ctx.save();
      ctx.globalAlpha *= al;
      ctx.lineCap = 'round';
      pen(ctx, RUST[2], 1.6);
      for (const d of [-0.28, 0.28]) {
        ctx.beginPath();
        ctx.moveTo(ox + Math.cos(an + d) * 1.5, oy + Math.sin(an + d) * 1.5);
        ctx.lineTo(ox + Math.cos(an + d) * (4 + v * 3), oy + Math.sin(an + d) * (4 + v * 3));
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
// hit: a rust flush over the whole room; the bubble swelling and bursting into cream shards and stars; three
// ruffled rings sweeping the room; a ripple running along the floor both ways; the word thrown out on a spring,
// then its letters drifting apart and up and melting into motes; scolding ticks flung out, spinning.
function tskHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const big = z.beat == null || z.beat === 2;
  const bx = hx + 30 + (z.beat ?? 0) * 46;
  const by = hy - 30 - (z.beat ?? 0) * 7;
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
  if (sw < 1) bubble(ctx, bx, by, bw0 * (1 + sw * 0.35), 26 * (1 + sw * 0.35), hx + 8, hy - 6, 1 - sw);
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
    ruffle(ctx, x, y - 30, 20 + ease(v) * (big ? 640 : 420), 0.32, w * (1 - v) + 0.6, (1 - v) * 0.9, v, RUST[1], 0, TAU, true);
  }
  // a ripple running along the floor both ways
  ctx.save();
  ctx.globalAlpha *= (1 - u) * 0.65;
  pen(ctx, RUST[1], 1.4);
  for (const side of [-1, 1]) {
    const L = 30 + ease(u) * (big ? 620 : 420);
    ctx.beginPath();
    for (let i = 0; i <= 60; i++) {
      const d = (i / 60) * L;
      const amp = 3 * (1 - u) * Math.sin(Math.PI * (i / 60));
      const px = x + side * d;
      const py = y - 1 - amp * Math.sin(d * 0.09 - u * 22);
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.stroke();
  }
  ctx.restore();
  // the word thrown out, then its letters drifting apart and up into motes
  const words = ['Tsk!', 'Tsk!', 'TSK!!'];
  const word = z.beat == null ? 'TSK, TSK!' : words[z.beat];
  const pop = springy(W(u, 0.03, 0.4));
  const sep = S(u, 0.45, 1);
  const wx = hx + 24 + (z.beat ?? 0) * 46;
  const wy = hy - 34 - (z.beat ?? 0) * 7 - ease(u) * 12;
  const size = (big ? 15 : 11) * (0.3 + 0.7 * pop);
  const n = word.length;
  letters(ctx, word, wx, wy, size, RUST[3], CREAM[0], (j) => {
    const k = j - (n - 1) / 2;
    return { dx: k * sep * 6, dy: -sep * (8 + hash(j * 2.3) * 16), rot: -0.08 + Math.sin(u * 20) * 0.04 * (1 - u) + (hash(j * 4.1) - 0.5) * sep * 0.8, al: 1 - S(u, 0.72, 0.96), sc: 1 - sep * 0.25 };
  });
  for (let j = 0; j < n; j++) {
    const v = band(u, 0.74, 0.82, 0.88, 1);
    if (v <= 0.01) continue;
    const k = j - (n - 1) / 2;
    mote(ctx, wx + k * size * 0.62 + k * 6, wy - (8 + hash(j * 2.3) * 16) - (u - 0.74) * 20, 1.4, v, true);
  }
  // scolding ticks flung out, spinning
  for (let i = 0; i < 14; i++) {
    const v = W(u, 0.04 + hash(i) * 0.06, 0.7 + hash(i * 3) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI + (i / 13) * Math.PI + (hash(i * 7) - 0.5) * 0.2;
    const d = 18 + ease(v) * (60 + hash(i * 2) * 40);
    const mx = wx + Math.cos(an) * d;
    const my = wy + Math.sin(an) * d * 0.7 + v * v * 20;
    ctx.save();
    ctx.globalAlpha *= 1 - v;
    ctx.translate(mx, my);
    ctx.rotate(an + v * 5);
    ctx.lineCap = 'round';
    pen(ctx, RUST[2], 1.7);
    ctx.beginPath();
    ctx.moveTo(-2.6, 0);
    ctx.lineTo(2.6, 0);
    ctx.stroke();
    ctx.restore();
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
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22, 1 + pop * 2.6, Math.cos(an) * 0.2 + Math.sin(time * 5 + i) * 0.06, clamp(pop, 0, 1));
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
  // a ring of motes, then their rising spiral round you
  for (let i = 0; i < 18; i++) {
    const v = W(u, 0.1 + (i % 6) * 0.015, 0.95);
    if (v <= 0) continue;
    const an = (i / 18) * TAU + ease(v) * 5;
    const rad = (8 + ease(W(v, 0, 0.3)) * (r + 4)) * (1 - S(v, 0.4, 1) * 0.6);
    mote(ctx, x + Math.cos(an) * rad, cy + 12 + Math.sin(an) * rad * 0.35 - ease(W(v, 0.25, 1)) * 34, 1.4 + hash(i) * 0.7, (1 - S(v, 0.7, 1)));
  }
  // the chanterelles springing up, wiggling, sinking
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + 0.2;
    const pop = springy(W(u, 0.08 + (i % 3) * 0.03, 0.5 + (i % 3) * 0.03));
    const sink = S(u, 0.72, 1);
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22 + sink * 2, (2.6 + pop * 1.6) * (1 - sink * 0.6), Math.cos(an) * 0.2 + twang(u * CH_HOLD.chSpore - 0.1, 26, 6) * 0.3, 1 - sink);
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
    toadstool(ctx, x + k * w, y - top * 0.95 + 1, 2.4 + pk * 4.4, clamp(pk, 0, 1), 0, Math.sin(time * 6 + i * 2) * 0.12 + Math.sin(time * 30 + i) * 0.08 * last);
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
    toadstool(ctx, tx, y + 1 + sink * 3, s * (1 - sink * 0.4), 1 - sink, Math.max(0, 1 - pop) * 0.6, k * 0.15 + twang(u * CH_HOLD.chMound - st, 22, 5) * 0.2);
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
    for (const [k, a] of [[1, 0.18], [0.8, 0.22], [0.6, 0.26]]) {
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
    // shimmer bands rising in it
    for (let i = 0; i < 3; i++) {
      const v = (time * 0.4 + i / 3) % 1;
      const by = mix(bot, top, v);
      if (by < top || by > bot) continue;
      const hw = mix(w * 0.36, w * 0.18, v);
      ctx.save();
      ctx.globalAlpha *= Math.sin(Math.PI * v) * 0.35 * grow;
      ell(ctx, x, by, hw, 2.4);
      ctx.fillStyle = '#fff6d0';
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
    ctx.save();
    ctx.globalAlpha *= ar;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    pen(ctx, CAP[3], 1.8);
    ctx.beginPath();
    ctx.moveTo(x - 4, y - h - 14 - bob * 0.6);
    ctx.lineTo(x, y - h - 9 - bob * 0.6);
    ctx.lineTo(x + 4, y - h - 14 - bob * 0.6);
    ctx.stroke();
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
// warn: the toadstool's side hazed in its rose spores, thickening, a rolling curl of fog along the line at her
// feet; its spores billowing low along that side, motes rising; the golden side warm, fanning rays of light,
// sparkles; the two giants bursting up out of the floor (a burst of loam at each) and stretching up on a
// spring, wobbling; the toadstool's spots pulsing, its gills puffing, quicker; at the last the toadstool
// swelling and trembling. (With a switch: both sink in dust and come up swapped.)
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
  const NB = 56;
  const base = ctx.globalAlpha;
  for (let i = 0; i < NB; i++) {
    const v = i / NB;
    ctx.globalAlpha = base * (0.14 + 0.34 * p) * up * (1 - v) ** 1.6;
    ctx.fillRect(x0, y + 2 - (i + 1) * 2, x1 - x0, 2);
  }
  ctx.restore();
  // the rolling curl of fog along the line near her
  for (let i = 0; i < 5; i++) {
    const v = (time * 0.35 + i / 5) % 1;
    puff(ctx, bx + side * (24 + Math.sin(time + i) * 4), y - 8 - v * 60, 6 + v * 6, Math.sin(Math.PI * v) * up * 0.35, true);
  }
  for (let i = 0; i < 9; i++) {
    const k = i / 8;
    const drift = Math.sin(time * 0.8 + i * 1.7) * 10;
    puff(ctx, bx + side * (80 + k * 520) + drift, y - 6 - Math.sin(time * 1.1 + i) * 3, 10 + hash(i * 3.3) * 8, up * (0.18 + 0.3 * p), true);
  }
  for (let i = 0; i < 16; i++) {
    const v = (time * 0.25 + hash(i * 2.9)) % 1;
    const mx = bx + side * (30 + hash(i * 6.1) * 560);
    mote(ctx, mx + Math.sin(time * 1.3 + i) * 6, y - 6 - v * 80, 1.3 + hash(i) * 0.7, Math.sin(Math.PI * v) * up * (0.3 + 0.6 * p), true);
  }
  // the golden side: warm, rays fanning up, sparkles
  glow(ctx, gx, y - 30, 64, GOLDG, 0.3 * up);
  ctx.save();
  ctx.globalAlpha *= up * 0.22;
  ctx.translate(gx, y - 20);
  for (let i = 0; i < 5; i++) {
    const an = -Math.PI / 2 + (i - 2) * 0.32 + Math.sin(time * 0.6 + i) * 0.05;
    const g = ctx.createLinearGradient(0, 0, Math.cos(an) * 90, Math.sin(an) * 90);
    g.addColorStop(0, 'rgba(255,236,160,0.9)');
    g.addColorStop(1, 'rgba(255,236,160,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(an - 0.07) * 90, Math.sin(an - 0.07) * 90);
    ctx.lineTo(Math.cos(an + 0.07) * 90, Math.sin(an + 0.07) * 90);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const an = time * 1.2 + (i / 5) * TAU;
    sparkle(ctx, gx + Math.cos(an) * 28, y - 42 + Math.sin(an) * 12, 2.2, up * (0.5 + 0.5 * Math.sin(an)), GOLDG);
  }
  // the two giants bursting up and stretching on a spring
  const sprung = springy(raw);
  const stretch = up * (1 + (sprung - Math.min(1, raw * 1.2)) * 0.15);
  const bounce = Math.sin(time * 6) * 0.05;
  chanty(ctx, gx, y + 1, 24 * ease(up) * (1 + bounce * 0.5), side * 0.08 + Math.sin(time * 2.2) * 0.04, up);
  const swell = 1 + last * (0.08 + Math.sin(time * 34) * 0.02);
  toadstool(ctx, tx, y + 1, 25 * ease(up) * swell, up, Math.max(0, Math.sin(time * 7)) * 0.35 * p - (stretch - up) * 2, -side * 0.06 + Math.sin(time * 34) * 0.03 * last);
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
  toadstool(ctx, tx, y + 1 + sink * 6, 25 * (1 + inflate * 0.22) * (1 - gone * 0.7), 1 - S(u, 0.4, 0.8), inflate * -0.5 + Math.sin(W(u, 0.08, 0.3) * Math.PI) * 0.7);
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
  }
  ctx.save();
  ctx.globalAlpha *= band(u, 0.1, 0.3, 0.55, 1) * 0.25;
  const g = ctx.createLinearGradient(tx, 0, tx + side * 640, 0);
  g.addColorStop(0, 'rgba(244,106,86,0.8)');
  g.addColorStop(1, 'rgba(244,106,86,0.1)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(tx, tx + side * 640), y - 60, 640, 62);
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
  glow(ctx, gx, y - 30, 72, GOLDG, 0.35 * fade);
  // both sinking back in dust
  if (sink > 0.01 && sink < 1) {
    for (const px of [gx, tx]) dust(ctx, px, y - 3, 10 + sink * 8, Math.sin(Math.PI * sink) * 0.8, '#f0d8b8', '#b88e62');
  }
}

// ---------- Basket Tip (a stack) ----------
// warn: the great trug sinking into view from above, swaying, its shadow growing on the floor; the ring
// traced; badger paw prints walking in toward its middle ("come in together"); it tips further with creaks
// (little strain marks at its handle), its load wobbling, finds slipping out early and bouncing in the ring;
// at the last it jerks over a little more, a puff of dust off its rim.
function tipWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const e = ease(p);
  const last = S(p, 0.84, 1);
  const tr = S(p, 0.05, 0.3);
  if (tr > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.24, 0, -Math.PI / 2, -Math.PI / 2 + TAU * tr);
    pen(ctx, 'rgba(176,126,60,0.95)', 2.2);
    ctx.stroke();
    pen(ctx, 'rgba(255,240,200,0.8)', 0.7);
    ctx.stroke();
    ctx.restore();
    floorRing(ctx, x, y, r * 0.97, `rgba(220,176,106,${0.14 + 0.16 * p})`, 'rgba(0,0,0,0)', tr, 0.1);
  }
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
  bigTrug(ctx, tx, ty, 20, tilt, inA, 1 + Math.sin(time * 7) * 0.04 * p);
  // strain marks at its handle as it creaks
  for (let k = 0; k < 2; k++) {
    const v = (time * 1.6 + k * 0.5) % 1;
    const al = Math.sin(Math.PI * v) * S(p, 0.3, 0.6);
    if (al <= 0.01) continue;
    ctx.save();
    ctx.globalAlpha *= al;
    ctx.lineCap = 'round';
    pen(ctx, WILLOW[3], 1.2);
    const sx = tx + (k ? 26 : -26);
    ctx.beginPath();
    ctx.arc(sx, ty - 40, 4 + v * 3, k ? -0.6 : Math.PI - 0.6, k ? 0.6 : Math.PI + 0.6);
    ctx.stroke();
    ctx.restore();
  }
  // finds slipping out early and bouncing in the ring
  for (let i = 0; i < 5; i++) {
    const v = W(p, 0.38 + i * 0.1, 0.62 + i * 0.1);
    if (v <= 0 || v >= 1) continue;
    const sx = tx - 18 + i * 9;
    const fall = W(v, 0, 0.55);
    const roll = W(v, 0.55, 1);
    const fy = mix(ty - 4, y - 2, easeIn(fall)) - Math.abs(Math.sin(roll * Math.PI * 2)) * (1 - roll) * 8;
    (i % 2 ? toadstool : chanty)(ctx, sx + (i % 2 ? 1 : -1) * ease(roll) * 14, fy, 5, 1 - S(v, 0.85, 1), 0, v * 4);
  }
  if (last > 0.01) dust(ctx, tx - 30, ty - 8, 5 + last * 4, last * 0.6);
}
// hit: the trug flipping right over; its whole load pouring down in a stream and bouncing out over the floor,
// a little puff of dust at each landing; leaves fluttering down after it; a cloud of dust; the trug lifting
// away swinging; the finds rolling to rest, each popping into a sparkle as it goes.
function tipHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  floorRing(ctx, x, y, r * (1 + e * 0.15), 'rgba(220,176,106,0.3)', 'rgba(176,126,60,1)', 1 - S(u, 0.55, 0.95), 2.2);
  const flip = ease(W(u, 0, 0.18));
  const lift = ease(W(u, 0.35, 1));
  const ty = y - 120 - lift * 40;
  bigTrug(ctx, x + Math.sin(u * 9) * 6 * lift, ty, 20, -0.85 - flip * 1.35 + twang(u * CH_HOLD.chTip - 0.18, 10, 3) * 0.2, 1 - S(u, 0.55, 0.9), 1 - ease(W(u, 0.05, 0.4)));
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
    const s = 4.6 + hash(i * 2.3) * 2.8;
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
// warn: its row of floor cracking open from its middle outward, warm light glowing under the cracks and
// pulsing; buds pushing up one by one, nodding; soil hopping; at the last the buds squirming, trembling.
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
  // the zigzag crack running out from its middle both ways
  const run = ease(W(p, 0, 0.45));
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const pts = [[x, y]];
    for (let k = 1; k <= 8; k++) pts.push([x + side * (k / 8) * w * 0.46, y + (k % 2 ? -1.6 : 1.4) * (0.6 + hash(k + side * 3) * 0.6)]);
    const ps = partial(pts, run);
    if (ps.length < 2) continue;
    ctx.beginPath();
    ctx.moveTo(...ps[0]);
    for (const q of ps.slice(1)) ctx.lineTo(...q);
    pen(ctx, `rgba(255,190,110,${0.3 + 0.5 * S(p, 0.4, 1)})`, 3.2);
    ctx.stroke();
    pen(ctx, LOAM[4], 1.2);
    ctx.stroke();
    if (run < 1) sparkle(ctx, ps[ps.length - 1][0], ps[ps.length - 1][1] - 1, 2.4, 1, '#ffd890');
  }
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const k = (i / 4 - 0.5) * 2;
    const g = springy(W(p, 0.2 + Math.abs(k) * 0.1, 0.55 + Math.abs(k) * 0.1));
    if (g <= 0.01) continue;
    const bx = x + k * w * 0.36;
    const nod = Math.sin(time * 4 + i) * 0.1 * g + Math.sin(time * 26 + i * 2) * 0.1 * last;
    if (i % 2) toadstool(ctx, bx, y + 1, 2 + g * 5, clamp(g, 0, 1), 0, nod);
    else chanty(ctx, bx, y + 1, 2 + g * 4.6, nod, clamp(g, 0, 1));
    const hop = Math.abs(Math.sin(time * 6 + i * 1.3)) * 3 * S(p, 0.3, 0.6);
    clod(ctx, bx + 4, y - 1 - hop, 0.9, i, clamp(g, 0, 1) * 0.8, i);
  }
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
    if (i % 2) toadstool(ctx, bx, y + 1 + sink * 4, s, 1 - sink, sq, k * 0.2);
    else chanty(ctx, bx, y + 1 + sink * 4, s * 0.95, k * 0.2 + twang(u * CH_HOLD.chCrop - st, 20, 5) * 0.15, 1 - sink);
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
// (the effect toolkit, shared with Warden Nightquill's looks: render/nightquill/looks.js)
export { W as fxWin, S as fxStage, band as fxBand, twang as fxTwang, streak, shock, burst, flake, wisp, letters, rgbaH, ease as fxEase, easeIn as fxEaseIn, springy as fxSpringy, mote, puff, partial };
