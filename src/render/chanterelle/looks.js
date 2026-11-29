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

import { glow, pen, sparkle, ell, hash, sstep, clamp, TAU, mix, smooth, dust, cue } from '../marigold/fx.js';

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

// ---------- Trowel Jab ----------
function jabWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const e = ease(p);
  // the target ring, a willow-weave edge of little dashes turning, tightening
  floorRing(ctx, x, y, r, 'rgba(200,120,70,0.18)', 'rgba(168,70,42,0.9)', 0.55 + 0.45 * p, 1.8);
  ctx.save();
  ctx.globalAlpha *= 0.5 + 0.5 * p;
  pen(ctx, RUST[1], 1.4);
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * TAU + time * 0.9;
    const rr = r * (1.08 - e * 0.1);
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.24, 0, an, an + 0.2);
    ctx.stroke();
  }
  ctx.restore();
  // four sprouts round the mark, leaning in as it sights
  for (let i = 0; i < 4; i++) {
    const an = (i / 4) * TAU + 0.4;
    const sx = x + Math.cos(an) * r * 0.7;
    const sy = y + Math.sin(an) * r * 0.17;
    const lean = Math.cos(an) * -0.4 * e;
    chanty(ctx, sx, sy, 2 + e * 2.2, lean, clamp(p * 2, 0, 1));
  }
  // the trowel overhead, drawn back up, quivering as it sights, its tip glinting at the end
  const lift = 50 + e * 26;
  const quiver = Math.sin(time * 38) * 0.035 * sstep((p - 0.55) / 0.3);
  ctx.save();
  ctx.globalAlpha *= 0.28 + 0.2 * p;
  ell(ctx, x, y - 1, 6 + e * 10, 2 + e * 2.4);
  ctx.fillStyle = '#4a2a20';
  ctx.fill();
  ctx.restore();
  trowel(ctx, x, y - lift + Math.sin(time * 3) * 2, 7, quiver, 0.35 + 0.65 * clamp(p * 1.6, 0, 1), sstep((p - 0.7) / 0.25));
}
function jabHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  // the stab: down from overhead in a blink, then held in the floor a moment and drawn out
  const down = ease(u / 0.12);
  const out = sstep((u - 0.6) / 0.4);
  // cracks radiating from it
  ctx.save();
  ctx.globalAlpha *= fade;
  pen(ctx, LOAM[4], 1.3);
  for (let i = 0; i < 7; i++) {
    const an = (i / 7) * Math.PI + Math.PI;
    const l = (10 + hash(i * 3.1) * 14) * ease(u / 0.25);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.cos(an) * l * 0.5 + 2, y - Math.sin(an) * l * 0.12, x + Math.cos(an) * l, y - Math.sin(an) * l * 0.22);
    ctx.stroke();
  }
  ctx.restore();
  floorRing(ctx, x, y, r * (0.7 + e * 0.5), 'rgba(160,110,70,0.25)', 'rgba(130,89,58,0.9)', fade * 0.9, 2);
  trowel(ctx, x, y - 40 * (1 - down) + 8 + out * 30, 7, 0, 1 - out);
  // clods flung up and out both ways, falling back
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    const sp = 18 + hash(i * 1.9) * 26;
    const hv = 22 + hash(i * 4.3) * 22;
    const tt = clamp(u * 1.5 - hash(i) * 0.08, 0, 1);
    clod(ctx, x + side * sp * tt, y - 4 - hv * tt + 46 * tt * tt, 1.6 + hash(i * 2.7) * 1.6, tt * 5 * side, 1 - sstep((tt - 0.7) / 0.3), i);
  }
  // a ring of dust rolling out over the floor
  for (let i = 0; i < 8; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 3;
    dust(ctx, x + side * (6 + e * r * (0.5 + k * 0.7)), y - 2 - k * 2, (3 + k * 2.4) * (0.6 + e * 0.6), (1 - u) * 0.9, '#f2dcc0', '#c4a07a');
  }
  sparkle(ctx, x, y - 8, 7 * (1 - ease(u / 0.35)), 1);
}

// ---------- Tsk, Tsk! ----------
function tskWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const beat = z.beat;
  const e = ease(p);
  // rings of scolding rolling out from her, quickening as it comes
  for (let k = 0; k < 4; k++) {
    const u = ((time * 0.55 + 0.9 * p * p * (z.warn ?? 2.5) * 0.5) + k / 4) % 1;
    const rr = 16 + u * (beat == null ? 110 : 80);
    ctx.save();
    ctx.globalAlpha *= (1 - u) * (0.25 + 0.5 * p);
    pen(ctx, RUST[1], 2.2 * (1 - u) + 0.6);
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(hx, hy + 20, rr, rr * 0.55, 0, side < 0 ? Math.PI * 0.7 : -Math.PI * 0.3, side < 0 ? Math.PI * 1.3 : Math.PI * 0.3);
      ctx.stroke();
    }
    ctx.restore();
  }
  // a floor wash, the whole room in it
  ctx.save();
  ctx.globalAlpha *= 0.1 + 0.16 * p;
  ctx.translate(x, y);
  ctx.scale(1, 0.12);
  const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 560);
  g.addColorStop(0, 'rgba(216,104,58,0.85)');
  g.addColorStop(0.6, 'rgba(216,104,58,0.3)');
  g.addColorStop(1, 'rgba(216,104,58,0)');
  ctx.fillStyle = g;
  ctx.fillRect(-560, -560, 1120, 1120);
  ctx.restore();
  // her bubble: "Tsk!" and her wagging finger, popping in on a spring (each beat of three its own word)
  const words = ['Tsk,', 'Tsk,', 'TSK!'];
  const word = beat == null ? 'Tsk, tsk!' : words[beat];
  const pop = springy(p * 3);
  const bw = (beat == null ? 74 : beat === 2 ? 56 : 46) * pop;
  const bh = 26 * pop;
  // (three beats side by side, a little higher each, never up into the cast bar)
  const by = hy - 30 - (beat ?? 0) * 7;
  const bx = hx + 30 + (beat ?? 0) * 46;
  if (bw > 1) {
    // (the first bubble's tail points at her; each after it, back at the one before)
    const [tx, ty] = beat ? [bx - 34, by + 4] : [hx + 8, hy - 6];
    bubble(ctx, bx, by, bw, bh, tx, ty, clamp(p * 4, 0, 1));
    ctx.save();
    ctx.globalAlpha *= clamp(p * 4, 0, 1);
    cue(ctx, word, bx + 7, by + 0.5, (beat === 2 ? 14 : 12) * pop, 1, Math.sin(time * 9) * 0.06, RUST[3], CREAM[0]);
    ctx.restore();
    wagFinger(ctx, bx - bw * 0.34, by + 3, 4.4 * pop, Math.sin((time * 12 + 10 * p * p * (z.warn ?? 2.5) * 0.5)) * 0.5, clamp(p * 4, 0, 1));
  }
}
function tskHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const big = z.beat == null || z.beat === 2;
  // one great ring sweeping out over the room, a second behind it
  // (each a scalloped ring, like a ruffle, a soft wash inside it, its scallops turning as it goes)
  for (const [d, w] of [[0, 3.2], [0.18, 1.8]]) {
    const v = clamp((u - d) / (1 - d), 0, 1);
    const rr = 20 + ease(v) * (big ? 640 : 420);
    ctx.save();
    ctx.globalAlpha *= (1 - v) * 0.9;
    ctx.beginPath();
    const N = 72;
    for (let i = 0; i <= N; i++) {
      const an = (i / N) * TAU;
      const sc = 1 + Math.abs(Math.sin(an * 18 + v * 6)) * 0.035;
      const px = x + Math.cos(an) * rr * sc;
      const py = y - 30 + Math.sin(an) * rr * 0.32 * sc;
      if (i) ctx.lineTo(px, py);
      else ctx.moveTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = 'rgba(244,162,122,0.08)';
    ctx.fill();
    pen(ctx, RUST[1], w * (1 - v) + 0.6);
    ctx.stroke();
    pen(ctx, 'rgba(255,220,190,0.8)', w * 0.4 * (1 - v));
    ctx.stroke();
    ctx.restore();
  }
  // the word thrown out over everyone, bigger than the bubble
  const words = ['Tsk!', 'Tsk!', 'TSK!!'];
  const word = z.beat == null ? 'TSK, TSK!' : words[z.beat];
  const pop = springy(u * 2.2);
  ctx.save();
  ctx.globalAlpha *= fade;
  const wx = hx + 24 + (z.beat ?? 0) * 46;
  const wy = hy - 34 - (z.beat ?? 0) * 7;
  cue(ctx, word, wx, wy - ease(u) * 14, (big ? 15 : 11) * pop, 1, -0.08 + Math.sin(u * 20) * 0.04 * (1 - u), RUST[3], CREAM[0]);
  ctx.restore();
  // little scolding marks flung out
  for (let i = 0; i < 8; i++) {
    const an = -Math.PI / 2 + (i - 3.5) * 0.34;
    const d = 18 + ease(u) * 60;
    const mx = wx + Math.cos(an) * d;
    const my = wy + Math.sin(an) * d * 0.7;
    ctx.save();
    ctx.globalAlpha *= fade * 0.9;
    pen(ctx, RUST[2], 1.6);
    ctx.beginPath();
    ctx.moveTo(mx, my);
    ctx.lineTo(mx + Math.cos(an) * 5, my + Math.sin(an) * 5);
    ctx.stroke();
    ctx.restore();
  }
}

// ---------- Spore Shake ----------
function sporeWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const e = ease(p);
  floorRing(ctx, x, y, r, 'rgba(255,214,110,0.2)', 'rgba(200,122,38,0.9)', 0.5 + 0.5 * p, 1.6);
  // a ring of little chanterelles budding round the feet
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + 0.2;
    const grow = clamp(p * 1.6 - (i % 3) * 0.12, 0, 1);
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22, 1.2 + ease(grow) * 2.2, Math.cos(an) * 0.2, grow);
  }
  // the cloud gathering overhead, swirling, getting denser; motes drifting down into the ring
  const cy = y - 62 + Math.sin(time * 2.4) * 2;
  const n = 7;
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU + time * 1.4;
    const d = (1 - e) * 26 + 8;
    puff(ctx, x + Math.cos(an) * d, cy + Math.sin(an) * d * 0.4, 6 + e * 6, 0.35 + 0.55 * p);
  }
  puff(ctx, x, cy, 8 + e * 9, 0.4 + 0.6 * p);
  for (let i = 0; i < 8; i++) {
    const v = (time * 0.7 + hash(i * 3.3)) % 1;
    const mx = x + (hash(i * 7.7) - 0.5) * r * 1.3 + Math.sin(time * 2 + i) * 3;
    mote(ctx, mx, cy + 8 + v * (y - cy - 8), 1 + hash(i) * 0.6, Math.sin(Math.PI * v) * (0.3 + 0.7 * p));
  }
}
function sporeHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  floorRing(ctx, x, y, r * (1 + e * 0.15), 'rgba(255,214,110,0.3)', 'rgba(200,122,38,1)', fade, 2);
  // the cloud dropping and bursting round you
  const cy = mix(y - 62, y - 34, ease(u / 0.2)) - ease(u) * 8;
  puff(ctx, x, cy, 11 + e * 13, (1 - ease(u / 0.45)) * 0.9);
  for (let i = 0; i < 12; i++) {
    const an = (i / 12) * TAU + 0.3;
    const d = 8 + e * (r + 10);
    mote(ctx, x + Math.cos(an) * d, cy + Math.sin(an) * d * 0.55 + e * 10, 1.4 + hash(i) * 0.8, fade);
  }
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + 0.2;
    const pop = springy(u * 2.4 - (i % 3) * 0.05);
    chanty(ctx, x + Math.cos(an) * r * 0.92, y + Math.sin(an) * r * 0.22, 3.4 * pop, Math.cos(an) * 0.2, fade);
  }
  sparkle(ctx, x, cy - 6, 8 * (1 - ease(u / 0.4)), 1);
}

// ---------- Truffle Hunt: the mounds ----------
function moundWarn(ctx, z, x, y, p, time) {
  const w = z.w * 0.62;
  const e = ease(p);
  // its plot of floor, darkening, a rim of loam
  ctx.save();
  ctx.globalAlpha *= 0.2 + 0.3 * p;
  ell(ctx, x, y, z.w / 2, z.w * 0.06);
  ctx.fillStyle = 'rgba(86,56,32,0.8)';
  ctx.fill();
  ctx.restore();
  // the heave: up in swells, a wobble as it nears
  const wob = Math.sin(time * 18 + (z.plot ?? 0)) * 0.5 * sstep((p - 0.6) / 0.3);
  const h = 4 + e * 22 + Math.sin(time * 5 + (z.plot ?? 0) * 2) * 1.2 * (1 - e) + wob;
  mound(ctx, x, y, w, h, 0.4 + 0.6 * clamp(p * 2, 0, 1), (z.plot ?? 0) + 1, sstep((p - 0.55) / 0.4));
  // toadstool tips poking out of it, crumbs trickling down its sides
  for (let i = 0; i < 3; i++) {
    const k = (i - 1) * 0.28;
    const top = Math.sin((0.5 + k) * Math.PI) ** 0.8 * h;
    const pk = sstep((p - 0.45 - i * 0.08) / 0.3);
    toadstool(ctx, x + k * w, y - top * 0.95 + 1, 3 + pk * 4.4, pk);
  }
  for (let i = 0; i < 4; i++) {
    const v = (time * 0.9 + hash(i + (z.plot ?? 0) * 3)) % 1;
    const side = i % 2 ? 1 : -1;
    const sx = x + side * (w * 0.08 + v * w * 0.4);
    const top = Math.sin(clamp((sx - (x - w / 2)) / w, 0, 1) * Math.PI) ** 0.8 * h;
    clod(ctx, sx, y - top - 1 + v * 2, 0.9, v * 4, Math.sin(Math.PI * v) * p, i);
  }
}
function moundHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w * 0.62;
  const seed = (z.plot ?? 0) + 1;
  // the mound blowing apart, sinking back
  mound(ctx, x, y, w * (1 + e * 0.2), 26 * (1 - ease(u / 0.35)), 1 - sstep(u / 0.5), seed, 1);
  // a fairy ring of toadstools springing up round it, then settling and fading
  for (let i = 0; i < 7; i++) {
    const k = (i / 6 - 0.5) * 2;
    const pop = springy(u * 2.2 - Math.abs(k) * 0.12);
    const sink = sstep((u - 0.72) / 0.28);
    toadstool(ctx, x + k * w * 0.55, y + 1 + sink * 3, (9 - Math.abs(k) * 3) * pop, 1 - sink, 0, k * 0.15);
  }
  // clods flung high
  for (let i = 0; i < 10; i++) {
    const side = i % 2 ? 1 : -1;
    const tt = clamp(u * 1.4 - hash(i * 1.3) * 0.1, 0, 1);
    const sp = 20 + hash(i * 2.1 + seed) * w * 0.5;
    const hv = 30 + hash(i * 3.7 + seed) * 36;
    clod(ctx, x + side * sp * tt, y - 10 - hv * tt + 60 * tt * tt, 1.8 + hash(i * 5.1) * 1.8, tt * 6 * side, 1 - sstep((tt - 0.7) / 0.3), i + seed);
  }
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 2;
    dust(ctx, x + side * (8 + e * w * (0.4 + k * 0.4)), y - 2 - k * 3, (4 + k * 3) * (0.6 + e * 0.7), (1 - u) * 0.85, '#f0d8b8', '#b88e62');
  }
}

// ---------- Truffle Hunt: her truffle's plot ----------
function truffleWarn(ctx, z, x, y, p, time) {
  const w = z.w * 0.5;
  const e = ease(p);
  // a column of soft gold light, a gold ring on the floor
  ctx.save();
  ctx.globalAlpha *= 0.25 + 0.35 * p;
  const g = ctx.createLinearGradient(x, y - 140, x, y);
  g.addColorStop(0, 'rgba(255,224,138,0)');
  g.addColorStop(1, 'rgba(255,224,138,0.7)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.36, y);
  ctx.lineTo(x - w * 0.18, y - 140);
  ctx.lineTo(x + w * 0.18, y - 140);
  ctx.lineTo(x + w * 0.36, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  floorRing(ctx, x, y, w * 0.62, 'rgba(255,224,138,0.3)', 'rgba(232,168,60,0.95)', 0.6 + 0.4 * p, 2);
  const h = 5 + e * 16;
  mound(ctx, x, y, w * 0.9, h, 0.5 + 0.5 * clamp(p * 2, 0, 1), 41, 0, true);
  truffle(ctx, x + 2, y - h + 2 - e * 3, 7.4, clamp(p * 2.2, 0, 1), 0.5 + 0.5 * Math.sin(time * 5));
  // sparkles wheeling round it, one bouncing over it
  for (let i = 0; i < 5; i++) {
    const an = time * 1.8 + (i / 5) * TAU;
    sparkle(ctx, x + Math.cos(an) * w * 0.42, y - h * 0.6 + Math.sin(an) * 6 - 6, 2.2 + Math.sin(time * 4 + i) * 0.6, (0.4 + 0.6 * p) * (0.6 + 0.4 * Math.sin(an)), GOLDG);
  }
  const bob = Math.abs(Math.sin(time * 4)) * 8;
  sparkle(ctx, x, y - h - 26 - bob, 4.4 + p, 0.6 + 0.4 * p, GOLDG);
  ctx.save();
  ctx.globalAlpha *= 0.55 + 0.45 * p;
  pen(ctx, CAP[3], 1.8);
  ctx.beginPath();
  ctx.moveTo(x - 4, y - h - 14 - bob * 0.6);
  ctx.lineTo(x, y - h - 9 - bob * 0.6);
  ctx.lineTo(x + 4, y - h - 14 - bob * 0.6);
  ctx.stroke();
  ctx.restore();
}
function truffleHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w * 0.5;
  const pop = springy(u * 2);
  mound(ctx, x, y, w * 0.9, 21 * (1 - sstep(u / 0.6)), 1 - sstep(u / 0.7), 41, 0, true);
  // up it pops, turning, a "ting!" of sparkles, gold confetti
  const ty = y - 22 - pop * 26 + sstep((u - 0.6) / 0.4) * 8;
  glow(ctx, x, ty, 30 * fade, GOLDG, 0.55);
  truffle(ctx, x, ty, 8.4, fade, 1);
  for (let i = 0; i < 10; i++) {
    const an = (i / 10) * TAU;
    const d = 6 + ease(u) * 34;
    sparkle(ctx, x + Math.cos(an) * d, ty + Math.sin(an) * d * 0.8, 2.4 * (1 - u) + 0.6, fade, i % 2 ? GOLDG : '#fff6c8');
  }
  ctx.save();
  ctx.globalAlpha *= fade;
  cue(ctx, 'ting!', x + 16, ty - 16 - ease(u) * 8, 8 * springy(u * 3), 1, -0.15, CAP[4], CREAM[0]);
  ctx.restore();
}

// ---------- Good Mushroom, Bad Mushroom ----------
// The two, sprouted either side of her: which side the toadstool is on at p (with a switch, before and
// after it), and how far up each is (sinking and rising again through a switch).
function judgeState(z, p) {
  const sw = z.swapAt;
  const before = sw == null ? z.bad : -z.bad;
  if (sw == null) return { side: z.bad, up: sstep(p / 0.22), pop: 0 };
  const dn = sstep((p - (sw - 0.1)) / 0.1);
  const upAgain = sstep((p - sw) / 0.1);
  const side = p < sw ? before : z.bad;
  const up = p < sw ? sstep(p / 0.22) * (1 - dn) : upAgain;
  return { side, up, pop: Math.max(0, 1 - Math.abs(p - sw) / 0.08) };
}
function judgeWarn(ctx, z, x, y, p, time) {
  const bx = x + (z.bossX - z.x);
  const { side, up, pop } = judgeState(z, p);
  const tx = bx + side * 104;
  const gx = bx - side * 104;
  // the toadstool's side of the room hazed in its rose spores, thickening (drawn over the side it's on now)
  const x0 = side < 0 ? bx - 900 : bx + 18;
  const x1 = side < 0 ? bx - 18 : bx + 900;
  // (soft all round: fading up from the floor, fading in from her side, never a box)
  // (thin bands, each a sideways fade in from her side, their strength falling off upward: two soft fades
  // at once, with nothing erased under it)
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
  // its spores billowing low along the floor of that side
  for (let i = 0; i < 7; i++) {
    const k = i / 6;
    const drift = Math.sin(time * 0.8 + i * 1.7) * 10;
    puff(ctx, bx + side * (80 + k * 520) + drift, y - 6 - Math.sin(time * 1.1 + i) * 3, 10 + hash(i * 3.3) * 8, up * (0.18 + 0.3 * p), true);
  }
  for (let i = 0; i < 14; i++) {
    const v = (time * 0.25 + hash(i * 2.9)) % 1;
    const mx = bx + side * (30 + hash(i * 6.1) * 560);
    mote(ctx, mx + Math.sin(time * 1.3 + i) * 6, y - 6 - v * 80, 1.3 + hash(i) * 0.7, Math.sin(Math.PI * v) * up * (0.3 + 0.6 * p), true);
  }
  // the golden side: a soft warm glow, sparkles, the floor safe
  glow(ctx, gx, y - 30, 60, GOLDG, 0.3 * up);
  for (let i = 0; i < 4; i++) {
    const an = time * 1.2 + (i / 4) * TAU;
    sparkle(ctx, gx + Math.cos(an) * 26, y - 40 + Math.sin(an) * 12, 2, up * (0.5 + 0.5 * Math.sin(an)), GOLDG);
  }
  // the two giants, sprouting (a puff of loam at each as they come and go)
  const bounce = Math.sin(time * 6) * 0.06;
  chanty(ctx, gx, y + 1, 24 * ease(up) * (1 + bounce * 0.5), side * 0.08, up);
  toadstool(ctx, tx, y + 1, 25 * ease(up), up, Math.max(0, Math.sin(time * 7)) * 0.35 * p, -side * 0.06);
  for (const [px, k] of [[gx, 0], [tx, 1]]) {
    const v = Math.max(pop, 1 - sstep(p / 0.18));
    if (v > 0.01) dust(ctx, px + (k ? 3 : -3), y - 3, 8 + 6 * v, v * 0.9, '#f0d8b8', '#b88e62');
  }
  // a little puff from the toadstool's gills, now and then, quickening
  const pv = ((time * 0.8 + 1.6 * p * p * (z.warn ?? 2.5) * 0.5)) % 1;
  puff(ctx, tx + side * (10 + pv * 40), y - 44 - pv * 14, 4 + pv * 10, (1 - pv) * up * 0.75, true);
}
function judgeHit(ctx, z, x, y, u, e, fade, time) {
  const bx = x + (z.bossX - z.x);
  const side = z.bad;
  const tx = bx + side * 104;
  const gx = bx - side * 104;
  // the toadstool bursts: squashing, then its spores rolling out over its whole side to the wall
  const burst = ease(u / 0.18);
  toadstool(ctx, tx, y + 1, 25 * (1 - sstep((u - 0.15) / 0.4) * 0.8), 1 - sstep((u - 0.4) / 0.4), Math.sin(burst * Math.PI) * 0.7);
  for (let i = 0; i < 12; i++) {
    const k = i / 11;
    const reach = clamp(u * 1.25 - k * 0.45, 0, 1);
    if (reach <= 0) continue;
    const px = tx + side * (k * 620);
    puff(ctx, px, y - 22 - Math.sin(k * 9 + i) * 10 - reach * 10, (14 + hash(i) * 12) * ease(reach), (1 - sstep((u - 0.5) / 0.5)) * 0.9, true);
  }
  for (let i = 0; i < 16; i++) {
    const v = clamp(u * 1.1 - hash(i) * 0.2, 0, 1);
    mote(ctx, tx + side * v * (80 + hash(i * 3.1) * 520), y - 40 - hash(i * 2.2) * 40 + v * 20, 1.6, (1 - v) * fade, true);
  }
  // the chanterelle, safe and glowing, a happy bob
  chanty(ctx, gx, y + 1, 24 * (1 - sstep((u - 0.5) / 0.5)) * (1 + Math.sin(u * 14) * 0.05 * (1 - u)), 0, 1 - sstep((u - 0.6) / 0.4));
  glow(ctx, gx, y - 30, 70, GOLDG, 0.35 * fade);
}

// ---------- Basket Tip ----------
function tipWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const e = ease(p);
  floorRing(ctx, x, y, r, 'rgba(220,176,106,0.22)', 'rgba(176,126,60,0.95)', 0.6 + 0.4 * p, 2);
  // three badger paw prints round the ring: "come in together"
  for (let i = 0; i < 3; i++) {
    const an = time * 0.9 + (i / 3) * TAU;
    const px = x + Math.cos(an) * r * 0.62;
    const py = y + Math.sin(an) * r * 0.15;
    ctx.save();
    ctx.globalAlpha *= 0.5 + 0.5 * p;
    ell(ctx, px, py, 3.4, 1.4);
    ctx.fillStyle = 'rgba(115,76,34,0.6)';
    ctx.fill();
    for (let t = 0; t < 4; t++) {
      ell(ctx, px - 3 + t * 2, py - 1.8, 0.8, 0.5);
      ctx.fill();
    }
    ctx.restore();
  }
  // the great trug overhead, tipping further as it comes, wobbling; a few finds slipping out early
  const tilt = -0.15 - e * 0.55 + Math.sin(time * 4) * 0.04 * (1 - e);
  const ty = y - 120 + Math.sin(time * 2.2) * 2.5;
  ctx.save();
  ctx.globalAlpha *= 0.25 + 0.25 * p;
  ell(ctx, x, y - 1, 10 + e * 14, 2.4 + e * 2);
  ctx.fillStyle = '#4a2a20';
  ctx.fill();
  ctx.restore();
  bigTrug(ctx, x, ty, 20, tilt, 0.4 + 0.6 * clamp(p * 1.8, 0, 1), 1);
  for (let i = 0; i < 3; i++) {
    const v = clamp((p - 0.35 - i * 0.18) / 0.3, 0, 1);
    if (v <= 0 || v >= 1) continue;
    const sx = x - 14 + i * 9;
    const fy = ty - 4 + easeIn(v) * (y - ty);
    (i % 2 ? toadstool : chanty)(ctx, sx, fy, 5.4, 1 - sstep((v - 0.8) / 0.2), 0, v * 3);
  }
}
function tipHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  floorRing(ctx, x, y, r * (1 + e * 0.15), 'rgba(220,176,106,0.3)', 'rgba(176,126,60,1)', fade, 2.2);
  // the trug turned right over, emptying, lifting away
  const ty = y - 120 - ease(u) * 30;
  bigTrug(ctx, x, ty, 20, -0.7 - ease(u / 0.3) * 1.4, 1 - sstep((u - 0.5) / 0.5), 1 - ease(u / 0.4));
  // the whole load pouring down and bouncing out over the floor
  for (let i = 0; i < 14; i++) {
    const delay = hash(i * 1.7) * 0.25;
    const v = clamp((u - delay) / 0.55, 0, 1);
    if (v <= 0) continue;
    const fall = clamp(v / 0.4, 0, 1);
    const roll = clamp((v - 0.4) / 0.6, 0, 1);
    const side = i % 2 ? 1 : -1;
    const sx = x + (hash(i * 3.3) - 0.5) * 30;
    const px = sx + side * ease(roll) * (14 + hash(i * 5.9) * r * 0.9);
    const bounce = Math.abs(Math.sin(roll * Math.PI * 2)) * (1 - roll) * 12;
    const py = mix(ty, y - 2, easeIn(fall)) - bounce;
    const s = 5 + hash(i * 2.3) * 2.6;
    const al = 1 - sstep((u - 0.75) / 0.25);
    if (i % 3 === 1) toadstool(ctx, px, py + 1, s, al, 0, roll * 6 * side);
    else chanty(ctx, px, py + 1, s, roll * 6 * side, al);
  }
  for (let i = 0; i < 6; i++) {
    const side = i % 2 ? 1 : -1;
    const k = (i >> 1) / 2;
    dust(ctx, x + side * (6 + e * r * (0.5 + k * 0.5)), y - 2 - k * 2, (4 + k * 3) * (0.6 + e * 0.6), (1 - u) * 0.85, '#f6e6c8', '#c8a476');
  }
}

// ---------- Bumper Crop ----------
function cropWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const e = ease(p);
  // its row of floor cracking open, glowing warm from under as its moment nears
  ctx.save();
  ctx.globalAlpha *= 0.18 + 0.4 * p;
  ell(ctx, x, y, w * 0.48, 5);
  ctx.fillStyle = 'rgba(86,56,32,0.85)';
  ctx.fill();
  ctx.restore();
  glow(ctx, x, y - 2, w * 0.4, '#ffcf70', 0.12 + 0.3 * sstep((p - 0.6) / 0.4) * (0.7 + 0.3 * Math.sin(time * 14)));
  ctx.save();
  ctx.globalAlpha *= 0.4 + 0.6 * p;
  pen(ctx, LOAM[4], 1.1);
  for (let i = 0; i < 4; i++) {
    const cx = x + (i - 1.5) * w * 0.22;
    const l = 6 + e * 10;
    ctx.beginPath();
    ctx.moveTo(cx - l * 0.5, y + 1);
    ctx.lineTo(cx - l * 0.15, y - 1.5);
    ctx.lineTo(cx + l * 0.15, y + 1.5);
    ctx.lineTo(cx + l * 0.5, y - 0.5);
    ctx.stroke();
  }
  ctx.restore();
  // buds pushing up through it, nodding
  for (let i = 0; i < 5; i++) {
    const k = (i / 4 - 0.5) * 2;
    const g = sstep((p - 0.15 - Math.abs(k) * 0.1) / 0.6);
    const bx = x + k * w * 0.36;
    const nod = Math.sin(time * 4 + i) * 0.1 * g;
    if (i % 2) toadstool(ctx, bx, y + 1, 2 + g * 5, g, 0, nod);
    else chanty(ctx, bx, y + 1, 2 + g * 4.6, nod, g);
    if (g > 0.05) clod(ctx, bx + 4, y - 1 - g * 2, 0.9, i, g * 0.8, i);
  }
}
function cropHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w;
  // a clump springing up, overshooting, settling and sinking back
  const sink = sstep((u - 0.7) / 0.3);
  for (let i = 0; i < 7; i++) {
    const k = (i / 6 - 0.5) * 2;
    const pop = springy(u * 2.6 - Math.abs(k) * 0.1);
    const s = (16 - Math.abs(k) * 6) * pop * (1 - sink * 0.5);
    const bx = x + k * w * 0.38;
    if (i % 2) toadstool(ctx, bx, y + 1 + sink * 4, s, 1 - sink, 0, k * 0.2);
    else chanty(ctx, bx, y + 1 + sink * 4, s * 0.95, k * 0.2, 1 - sink);
  }
  for (let i = 0; i < 6; i++) {
    const v = clamp(u * 1.5 - hash(i * 2.1) * 0.1, 0, 1);
    mote(ctx, x + (hash(i * 4.4) - 0.5) * w * 0.8, y - 14 - v * 40, 1.3, (1 - v) * fade, i % 2 === 1);
  }
  for (let i = 0; i < 4; i++) {
    const side = i % 2 ? 1 : -1;
    dust(ctx, x + side * (8 + e * w * 0.36), y - 2, (4 + (i >> 1) * 2) * (0.6 + e * 0.6), (1 - u) * 0.8, '#f0d8b8', '#b88e62');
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
export const CH_HOLD = { chJab: 0.8, chTsk: 1.2, chSpore: 0.8, chTruffle: 1.1, chMound: 0.9, chJudge: 1.8, chTip: 1, chCrop: 0.8 };
// (they draw their own floor markers: render/bossfx.js leaves out the plain one under them)
export const CH_OWN_WARN = Object.keys(CH_FX);
