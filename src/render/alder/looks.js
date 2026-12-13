// Mother Alder's cast looks (2026-11-30, world/alder.js): each telegraph drawn whole in her own look (no plain floor
// marker under it: render/bossfx.js OWN_WARN) while its cast winds up (`warn`, p 0..1 through the warning), and in
// place of the plain flash as it lands (`hit`, u 0..1 over its hold). A lullaby in three seasons, in her colours:
// moss teal, ivory, bark brown, rose and fresh green, and the Heart Seed's warm honey light. Built like Warden
// Nightquill's (many overlapping stages, each eased into the next, never a cut; bits on their own seeds and
// moments; positions never rounded); every small thing kept plain and round (little barred or spiky bits read as
// bugs: Nightquill's lesson), every big thing in detail.
//   alPat      There, There (the tank): a wreath of little leaves traced round the tank, her hand in warm light
//              (not her own bark hand: her rig pats with that) lowering over them, fingers stroking the air;
//              landing, a pat: a puff of leaves and pollen, a warm ring, two little hearts
//   alSeed     Seed Sowing (spots): a glowing seed tossed onto each spot, wriggling in, a ring of turned soil, a
//              sprout and a fat bud rising; landing, a wild-rose bloom bursts open on curling vines, petals flung
//   alLeaf     Falling Leaves (spread): a great alder leaf drifting down onto each of you, turning over, its
//              shadow growing; landing, it flumps down, leaf bits and a soft ring
//   alNote     Sing Along (stack): a big glowing note bobbing over the one she sings to, little notes circling
//              the place to gather, chevrons beckoning in; landing, the note sings: rings of sound and notes out
//   alRing     Growth Rings (out, in, out): a tree's rings of new wood growing out across the floor from her feet,
//              bark and honey sapwood, grained, sprouting along their crests; the safe heartwood glowing in a ring
//              of blossoms; landing, the new wood heaves up and rolls out: chips, shoots, leaves
//   alRoot     Tuck In (one half of the room, then the other): a patchwork quilt of moss pulled in from the wall
//              right up to her, its edge rolled, a chain of bark roots arching over it tucking it along; landing,
//              it's tucked down flat: a fwump, moss and leaves
//   alStone    Sing Her to Sleep (a note stone): a round mossy stone set in the floor or a shelf, a note carved on
//              its face glowing, a soft column of light rising from it with little notes in it, a ring round it
//              filling as it comes to chime; landing, if someone's on it, it chimes: rings like a bell, notes
//              flying up and the line they sang back floating over it; if not, its light snaps shut and the note
//              goes dark
//   alBramble  Undergrowth (the floor): clumps of soft bramble all along the floor (no thorns), arching canes,
//              round leaves, curled tips, rose buds; each beat they surge up; at the last they wither and sink
//   alEmbrace  Stay With Me (her reach): two great soft arms of light rising round her reach, open hands of
//              leaves at their ends, a warm oval on the floor; over the one she reaches for, a heart seed, and a
//              vine curling from her to them; landing, the arms close softly (hearts) or, if they left, fall open
//              in a burst of autumn leaves
//   alLast     The Last Leaves (a wave): a canopy of autumn leaves turning high over each stretch, chevrons the
//              way it goes; landing, it lets go: the leaves pour down in a gust, curls of wind, a bed of leaves
//   alHush     Hush (everyone): the room hushed and dimmed, a ribbon of music (five staff lines, notes riding on
//              it) winding in round her; landing, it rolls out to both walls, two more after it, notes falling
import { glow, pen, sparkle, ell, hash, clamp, TAU, mix, dust, cue } from '../marigold/fx.js';
import { VW } from '../../input.js';
import { fxWin as W, fxStage as S, fxBand as band, shock, burst, rgbaH, fxEase as ease, fxEaseIn as easeIn, fxSpringy as springy } from '../chanterelle/looks.js';

// her colours (light to deep), and soft inks (never near-black)
const MOSS = ['#e6f6ee', '#a8dcc4', '#5aa88a', '#3f7a62', '#2a5444'];
const LEAFC = ['#e8f8d8', '#b8e6a0', '#7fc48a', '#4f9a5e', '#2f6a3e'];
const BARK = ['#e8d2b8', '#c49a72', '#8a6040', '#5e3e28', '#3e2818'];
const ROSE = ['#fff0f4', '#ffc8d8', '#f08aa8', '#c8587a', '#8a3a56'];
const HONEY = ['#fffbe8', '#ffe9a8', '#ffcf6a', '#e8a03e', '#a8641e'];
const IVORY = ['#ffffff', '#fffaf0', '#f4ead8', '#dccbb0'];
const AUTUMN = ['#ffcf6a', '#f0a04a', '#e07048', '#c84848', '#e8889a', '#d8b04a'];
// (withered: soft gold and brown, not red)
const WILT = ['#ffe8b0', '#f2c878', '#d6a058', '#a8743e'];
const INKG = '#2f5a48';
const INKB = '#5a3a26';
const sinp = (v) => Math.sin(Math.PI * clamp(v, 0, 1));
const loop = (v) => ((v % 1) + 1) % 1;

// ---------- Painters ----------
// A soft alder leaf: round-ended, gently toothed in big ones, a midrib and side veins; s its length, ang its turn,
// flip its turn over (its underside paler); col a ramp (light..deep).
function aleaf(ctx, x, y, s, ang, al = 1, flip = 1, col = LEAFC) {
  if (al <= 0.01 || s <= 0.4) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(Math.max(0.18, Math.abs(flip)), 1);
  const back = flip < 0;
  const big = s >= 12;
  const L = s * 0.5;
  const R = s * 0.34;
  ctx.beginPath();
  ctx.moveTo(0, -L);
  if (big) {
    // a soft wavy edge: a few rounded scallops each side
    const n = 4;
    for (let i = 1; i <= n; i++) {
      const v = i / n;
      const yy = -L + v * L * 1.86;
      const wv = Math.sin(v * Math.PI) ** 0.8 * R;
      ctx.quadraticCurveTo(wv * 1.12, yy - L * 0.22, wv, yy);
    }
    ctx.quadraticCurveTo(R * 0.2, L * 0.94, 0, L);
    ctx.quadraticCurveTo(-R * 0.2, L * 0.94, -R * 0.5, L * 0.74);
    for (let i = n - 1; i >= 1; i--) {
      const v = i / n;
      const yy = -L + v * L * 1.86;
      const wv = Math.sin(v * Math.PI) ** 0.8 * R;
      ctx.quadraticCurveTo(-wv * 1.12, yy + L * 0.22, -wv, yy);
    }
    ctx.closePath();
  } else {
    ctx.bezierCurveTo(R * 1.2, -L * 0.6, R * 1.05, L * 0.6, 0, L);
    ctx.bezierCurveTo(-R * 1.05, L * 0.6, -R * 1.2, -L * 0.6, 0, -L);
  }
  if (s >= 10) {
    const g = ctx.createLinearGradient(-R, -L, R, L);
    g.addColorStop(0, back ? col[0] : col[1]);
    g.addColorStop(1, back ? col[1] : col[2]);
    ctx.fillStyle = g;
  } else ctx.fillStyle = back ? col[1] : col[2];
  ctx.fill();
  pen(ctx, col[3], big ? 1.2 : 0.8);
  ctx.stroke();
  if (big) {
    // the midrib and side veins, lit
    ctx.beginPath();
    ctx.moveTo(0, -L * 0.86);
    ctx.quadraticCurveTo(R * 0.06, 0, 0, L * 1.2);
    pen(ctx, rgbaH(col[3], 0.7), 1);
    ctx.stroke();
    ctx.beginPath();
    for (let i = 1; i <= 4; i++) {
      const yy = -L * 0.6 + i * L * 0.3;
      ctx.moveTo(0, yy);
      ctx.quadraticCurveTo(R * 0.4, yy - L * 0.14, R * 0.72, yy - L * 0.3);
      ctx.moveTo(0, yy);
      ctx.quadraticCurveTo(-R * 0.4, yy - L * 0.14, -R * 0.72, yy - L * 0.3);
    }
    pen(ctx, rgbaH(col[3], 0.4), 0.7);
    ctx.stroke();
    // a soft highlight down one side
    ctx.beginPath();
    ctx.ellipse(-R * 0.36, -L * 0.2, R * 0.22, L * 0.42, 0.15, 0, TAU);
    ctx.fillStyle = rgbaH(col[0], 0.35);
    ctx.fill();
  }
  // the little stalk
  ctx.beginPath();
  ctx.moveTo(0, L * 0.9);
  ctx.lineTo(0, L * 1.24);
  pen(ctx, col[3], 1);
  ctx.stroke();
  ctx.restore();
}
// A glowing seed like her Heart Seed: an acorn-shaped body of warm light under a carved, scaled cap with a little
// stalk; s its height.
function seedPod(ctx, x, y, s, ang = 0, al = 1, lit = 1) {
  if (al <= 0.01 || s <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  if (lit > 0.01) glow(ctx, x, y, s * 1.4, HONEY[1], 0.4 * lit);
  ctx.translate(x, y);
  ctx.rotate(ang);
  const r = s * 0.36;
  ctx.beginPath();
  ctx.moveTo(-r, -s * 0.08);
  ctx.bezierCurveTo(-r, s * 0.32, -r * 0.4, s * 0.52, 0, s * 0.56);
  ctx.bezierCurveTo(r * 0.4, s * 0.52, r, s * 0.32, r, -s * 0.08);
  ctx.closePath();
  const g = ctx.createRadialGradient(-r * 0.3, s * 0.06, 0, 0, s * 0.18, s * 0.6);
  g.addColorStop(0, HONEY[0]);
  g.addColorStop(0.5, HONEY[2]);
  g.addColorStop(1, HONEY[3]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, HONEY[4], Math.max(0.8, s * 0.05));
  ctx.stroke();
  // the cap, scaled
  ctx.beginPath();
  ctx.ellipse(0, -s * 0.1, r * 1.12, s * 0.17, 0, Math.PI, TAU);
  ctx.quadraticCurveTo(r * 0.6, -s * 0.02, 0, -s * 0.02);
  ctx.quadraticCurveTo(-r * 0.6, -s * 0.02, -r * 1.12, -s * 0.1);
  ctx.fillStyle = BARK[2];
  ctx.fill();
  pen(ctx, BARK[4], Math.max(0.7, s * 0.04));
  ctx.stroke();
  if (s >= 10) {
    ctx.beginPath();
    for (let i = -2; i <= 2; i++) {
      ctx.moveTo(i * r * 0.36 - r * 0.12, -s * 0.12);
      ctx.quadraticCurveTo(i * r * 0.36, -s * 0.18, i * r * 0.36 + r * 0.12, -s * 0.12);
    }
    pen(ctx, rgbaH(BARK[0], 0.6), 0.7);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(0, -s * 0.26);
  ctx.quadraticCurveTo(s * 0.08, -s * 0.4, s * 0.02, -s * 0.48);
  pen(ctx, BARK[3], Math.max(0.8, s * 0.06));
  ctx.stroke();
  // a shine
  ctx.beginPath();
  ctx.ellipse(-r * 0.4, s * 0.16, r * 0.16, s * 0.12, 0.3, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,240,0.7)';
  ctx.fill();
  ctx.restore();
}
// A sprout: a stem up from the soil, two round leaves opening, a tendril curling; g how grown (0..1).
function sproutling(ctx, x, y, s, g, al = 1, sway = 0) {
  if (al <= 0.01 || g <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const h = s * ease(g);
  const tx = x + sway * h * 0.2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + sway * h * 0.1, y - h * 0.5, tx, y - h);
  pen(ctx, LEAFC[3], Math.max(1, s * 0.08) + 1);
  ctx.stroke();
  pen(ctx, LEAFC[2], Math.max(0.8, s * 0.07));
  ctx.stroke();
  const op = S(g, 0.4, 1);
  if (op > 0.01) {
    for (const side of [-1, 1]) {
      ctx.save();
      ctx.translate(tx, y - h);
      ctx.rotate(side * (0.4 + 0.8 * op) + sway * 0.2);
      ctx.beginPath();
      ctx.ellipse(side * s * 0.16 * op, -s * 0.05, s * 0.18 * op, s * 0.11 * op, 0, 0, TAU);
      ctx.fillStyle = side < 0 ? LEAFC[1] : LEAFC[2];
      ctx.fill();
      pen(ctx, LEAFC[3], 0.8);
      ctx.stroke();
      ctx.restore();
    }
    // the tendril
    ctx.beginPath();
    const tl = s * 0.3 * op;
    ctx.moveTo(tx, y - h);
    ctx.bezierCurveTo(tx + tl * 0.6, y - h - tl * 0.6, tx + tl, y - h - tl * 0.1, tx + tl * 0.7, y - h + tl * 0.1);
    pen(ctx, LEAFC[2], 0.9);
    ctx.stroke();
  }
  ctx.restore();
}
// A wild-rose bloom: five round petals around a golden middle, opened `o` (0..1), s across.
function rose(ctx, x, y, s, o, al = 1, rot = 0, col = ROSE) {
  if (al <= 0.01 || s <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(rot);
  const op = clamp(o, 0, 1);
  if (op < 0.3) {
    // a fat bud: a petal-pink drop in green sepals
    const b = s * (0.22 + op * 0.4);
    ctx.beginPath();
    ctx.ellipse(0, -b * 0.3, b * 0.6, b, 0, 0, TAU);
    ctx.fillStyle = col[2];
    ctx.fill();
    pen(ctx, col[3], 0.9);
    ctx.stroke();
    for (const sd of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(sd * b * 0.36, b * 0.3, b * 0.32, b * 0.62, sd * 0.5, 0, TAU);
      ctx.fillStyle = LEAFC[2];
      ctx.fill();
      pen(ctx, LEAFC[3], 0.8);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }
  const k = S(op, 0.3, 1);
  const r = s * 0.5 * (0.5 + 0.5 * k);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i / 5) * TAU);
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.42, r * 0.5, 0, 0, TAU);
    const g = ctx.createLinearGradient(0, -r, 0, 0);
    g.addColorStop(0, col[1]);
    g.addColorStop(1, col[2]);
    ctx.fillStyle = g;
    ctx.fill();
    pen(ctx, col[3], 0.9);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.26, 0, TAU);
  ctx.fillStyle = HONEY[2];
  ctx.fill();
  pen(ctx, HONEY[4], 0.8);
  ctx.stroke();
  for (let i = 0; i < 6; i++) {
    const an = (i / 6) * TAU + 0.3;
    ctx.beginPath();
    ctx.arc(Math.cos(an) * r * 0.16, Math.sin(an) * r * 0.16, Math.max(0.6, r * 0.05), 0, TAU);
    ctx.fillStyle = HONEY[0];
    ctx.fill();
  }
  ctx.restore();
}
// A soft music note (one, or a pair joined), s tall.
function anote(ctx, x, y, s, ang, al = 1, col = ROSE[2], two = false) {
  if (al <= 0.01 || s <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  const r = s * 0.22;
  const heads = two ? [-s * 0.28, s * 0.28] : [0];
  ctx.fillStyle = col;
  ctx.strokeStyle = col;
  ctx.lineWidth = Math.max(1, s * 0.09);
  ctx.lineCap = 'round';
  for (const hx of heads) {
    ctx.beginPath();
    ctx.ellipse(hx, s * 0.32, r * 1.15, r * 0.85, -0.4, 0, TAU);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + r * 1, s * 0.3);
    ctx.lineTo(hx + r * 1, -s * 0.4);
    ctx.stroke();
  }
  ctx.beginPath();
  if (two) {
    ctx.moveTo(heads[0] + r, -s * 0.4);
    ctx.lineTo(heads[1] + r, -s * 0.46);
    ctx.lineWidth = Math.max(1.6, s * 0.16);
    ctx.stroke();
  } else {
    ctx.moveTo(r, -s * 0.4);
    ctx.quadraticCurveTo(r + s * 0.32, -s * 0.24, r + s * 0.2, -s * 0.02);
    ctx.stroke();
  }
  // a little shine on the head
  ctx.beginPath();
  ctx.ellipse(heads[0] - r * 0.3, s * 0.26, r * 0.3, r * 0.18, -0.4, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.65)';
  ctx.fill();
  ctx.restore();
}
// A soft round puff of pollen or dust, in her colours.
function pollen(ctx, x, y, r, al, col = HONEY) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r);
  g.addColorStop(0, col[0]);
  g.addColorStop(0.6, rgbaH(col[1], 0.8));
  g.addColorStop(1, rgbaH(col[2], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
  ctx.restore();
}
// A tiny soft heart.
function heart(ctx, x, y, s, al = 1, col = ROSE[2]) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.35);
  ctx.bezierCurveTo(-s * 0.7, -s * 0.15, -s * 0.35, -s * 0.65, 0, -s * 0.25);
  ctx.bezierCurveTo(s * 0.35, -s * 0.65, s * 0.7, -s * 0.15, 0, s * 0.35);
  ctx.fillStyle = col;
  ctx.fill();
  pen(ctx, ROSE[3], 0.8);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-s * 0.22, -s * 0.2, s * 0.1, s * 0.07, -0.6, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  ctx.fill();
  ctx.restore();
}
// The tree's rings: concentric ellipses of new wood on the floor round x, out to r, honey into amber, sapwood bright
// at the rim; g how far grown.
function treeRings(ctx, x, y, r, g, al = 1, rim = 1) {
  if (al <= 0.01 || g <= 0.01 || r <= 1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const R = r * ease(g);
  const f = ctx.createRadialGradient(x, y, 0, x, y, R);
  f.addColorStop(0, rgbaH(HONEY[2], 0.3));
  f.addColorStop(0.7, rgbaH(BARK[1], 0.26));
  f.addColorStop(1, rgbaH(HONEY[1], 0.4));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.22);
  ctx.translate(-x, -y);
  ctx.fillStyle = f;
  ctx.beginPath();
  ctx.arc(x, y, R, 0, TAU);
  ctx.fill();
  ctx.restore();
  const n = 6;
  for (let i = 1; i <= n; i++) {
    const rr = R * (i / n) * (1 + Math.sin(i * 2.3) * 0.02);
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * 0.22, 0, 0, TAU);
    pen(ctx, rgbaH(i % 2 ? BARK[2] : HONEY[3], 0.45 + 0.3 * (i / n)), i === n ? 2.2 * rim : 1);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.ellipse(x, y, R, R * 0.22, 0, 0, TAU);
  pen(ctx, rgbaH(HONEY[0], 0.8 * rim), 1);
  ctx.stroke();
  ctx.restore();
}
// A chevron, pointing ang.
function chevron(ctx, x, y, s, ang, al, col) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.moveTo(-s * 0.5, -s * 0.6);
  ctx.lineTo(s * 0.3, 0);
  ctx.lineTo(-s * 0.5, s * 0.6);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  pen(ctx, col, Math.max(1.4, s * 0.28));
  ctx.stroke();
  ctx.restore();
}
// The floor's own ring: an ellipse traced round (x, y), w across, in her moss green, ticked with little leaves.
function floorRing(ctx, x, y, r, tr, al, col = MOSS, leaves = true, seed = 0) {
  if (al <= 0.01 || tr <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.24, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(tr, 0, 1));
  pen(ctx, col[3], 2.4);
  ctx.stroke();
  pen(ctx, rgbaH(col[0], 0.9), 0.9);
  ctx.stroke();
  if (leaves) {
    const n = Math.max(6, Math.round(r / 7));
    for (let i = 0; i < n * clamp(tr, 0, 1); i++) {
      const an = -Math.PI / 2 + (i / n) * TAU;
      aleaf(ctx, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.24 - 2, 6, an + Math.PI / 2 + 0.4 * Math.sin(i + seed), 0.9, 1);
    }
  }
  ctx.restore();
}

// ---------- There, There (alPat) ----------
// (a capsule from a to b, r round, added to the path wound the same way as ctx.ellipse, so they fill as one shape)
function capsule(ctx, ax, ay, bx, by, r) {
  const an = Math.atan2(by - ay, bx - ax);
  ctx.moveTo(ax + Math.cos(an - Math.PI / 2) * r, ay + Math.sin(an - Math.PI / 2) * r);
  ctx.arc(bx, by, r, an - Math.PI / 2, an + Math.PI / 2, false);
  ctx.arc(ax, ay, r, an + Math.PI / 2, an + Math.PI * 1.5, false);
  ctx.closePath();
}
// Her hand in warm light (the Heart Seed's glow in her hand's shape): palm down, seen from above, fingers to the
// floor, slender and rounded, spread a little, curling under (`curl` 0..1) as it pats; faint leaf veins on its back;
// a trail of light from its wrist up to where her arm would be; two leaves at the wrist; s its length. (Not her own
// bark hand: her rig pats with that when the tank is close.)
function lightHand(ctx, x, y, s, curl, al, tilt = 0, time = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y + s * 0.12, s * 1.05, HONEY[1], 0.5);
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // the wrist's trail, up and away, fading
  const tg = ctx.createLinearGradient(0, -s * 1.05, 0, -s * 0.12);
  tg.addColorStop(0, rgbaH(IVORY[1], 0));
  tg.addColorStop(1, rgbaH(HONEY[0], 0.7));
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-s * 0.19, -s * 0.12);
  ctx.bezierCurveTo(-s * 0.2, -s * 0.5, -s * 0.04, -s * 0.8, -s * 0.02, -s * 1.05);
  ctx.lineTo(s * 0.06, -s * 1.05);
  ctx.bezierCurveTo(s * 0.1, -s * 0.8, s * 0.2, -s * 0.5, s * 0.19, -s * 0.12);
  ctx.closePath();
  ctx.fill();
  // the hand: palm, four fingers and the thumb as one shape of light, its edge glowing
  const pr = s * 0.25;
  const fingers = [[-0.2, 0.3, -0.16], [-0.07, 0.36, -0.05], [0.07, 0.35, 0.05], [0.19, 0.29, 0.15]];
  const tips = [];
  const k = 1 - curl * 0.38;
  ctx.beginPath();
  ctx.moveTo(pr * 1.12, 0);
  ctx.ellipse(0, 0, pr * 1.12, pr, 0, 0, TAU);
  for (const [fx, L, sp] of fingers) {
    const ax = fx * s;
    const ay = s * 0.08;
    const bx = ax + Math.sin(sp) * L * s * k;
    const by = ay + Math.cos(sp) * L * s * k;
    capsule(ctx, ax, ay, bx, by, s * 0.064);
    tips.push([bx, by]);
  }
  capsule(ctx, -pr * 0.95, -s * 0.02, -pr * 0.95 - s * 0.15, s * 0.15 - curl * s * 0.04, s * 0.07);
  const hg = ctx.createLinearGradient(0, -pr, 0, s * 0.5);
  hg.addColorStop(0, IVORY[0]);
  hg.addColorStop(0.55, HONEY[0]);
  hg.addColorStop(1, HONEY[1]);
  ctx.fillStyle = hg;
  ctx.shadowColor = rgbaH(HONEY[2], 0.9);
  ctx.shadowBlur = 10;
  ctx.fill();
  ctx.shadowBlur = 0;
  // the gaps between its fingers, and leaf veins on its back
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const gx = (fingers[i][0] + fingers[i + 1][0]) * 0.5 * s;
    ctx.moveTo(gx, s * 0.13);
    ctx.lineTo(gx + (i - 1) * s * 0.01, s * 0.2);
  }
  pen(ctx, rgbaH(HONEY[3], 0.55), 0.9);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -pr * 0.75);
  ctx.quadraticCurveTo(s * 0.02, 0, 0, pr * 0.62);
  for (let i = 0; i < 3; i++) {
    const vy = -pr * 0.45 + i * pr * 0.4;
    ctx.moveTo(0, vy);
    ctx.quadraticCurveTo(pr * 0.3, vy - pr * 0.12, pr * 0.62, vy - pr * 0.3);
    ctx.moveTo(0, vy);
    ctx.quadraticCurveTo(-pr * 0.3, vy - pr * 0.12, -pr * 0.62, vy - pr * 0.3);
  }
  pen(ctx, rgbaH(HONEY[3], 0.3), 0.8);
  ctx.stroke();
  // a soft shine across its back
  ctx.beginPath();
  ctx.ellipse(-pr * 0.35, -pr * 0.35, pr * 0.42, pr * 0.2, -0.4, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();
  // two leaves at the wrist, and its fingertips twinkling
  aleaf(ctx, -s * 0.17, -s * 0.2, 11, -0.9 + Math.sin(time * 2) * 0.1, 1, 1);
  aleaf(ctx, s * 0.17, -s * 0.22, 10, 0.9 + Math.sin(time * 2 + 1) * 0.1, 1, -1);
  tips.forEach(([tx, ty], i) => sparkle(ctx, tx, ty + s * 0.07, 3.6, 0.45 + 0.4 * Math.sin(time * 5 + i * 1.7), IVORY[0]));
  ctx.restore();
}
function patWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.82, 1);
  // its soft shadow where the hand will come down
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgbaH(BARK[3], 0.12 + 0.3 * p));
  g.addColorStop(1, rgbaH(BARK[3], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  floorRing(ctx, x, y, r, S(p, 0.04, 0.34), 1, MOSS, true, z.seed ?? 3);
  // her hand of light: fading in high over them, lowering slowly, fingers stroking the air as if to soothe; the
  // last beat it lifts a touch (the wind-up)
  const hy = mix(y - 128, y - 72, ease(S(p, 0, 0.82))) - last * 14;
  const sway = Math.sin(time * 1.6) * 4 * (1 - last);
  lightHand(ctx, x + sway, hy, 50, 0.25 + Math.sin(time * 2.2) * 0.15 - last * 0.2, S(p, 0, 0.25), Math.sin(time * 1.3) * 0.06, time);
  // pollen drifting down from it
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.35 + hash(i * 3.3));
    pollen(ctx, x + (hash(i) - 0.5) * r * 1.6 + Math.sin(v * 5 + i) * 6, hy + 24 + v * 40, 2.2, sinp(v) * 0.8 * S(p, 0.1, 0.4));
  }
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.16), last * 0.5 * (1 - v), 1, MOSS[2], IVORY[1]);
  }
}
function patHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  // the hand pats down, curling, and lifts away fading
  const al = band(u, 0, 0.04, 0.3, 0.6);
  const hy = mix(y - 74, y - 56, S(u, 0, 0.08)) - S(u, 0.3, 0.7) * 40;
  lightHand(ctx, x, hy, 50, 0.55 + 0.2 * band(u, 0.04, 0.08, 0.12, 0.25), al, 0, time);
  const fl = band(u, 0.04, 0.08, 0.1, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 22, 24, fl, HONEY[0], 6, 0.2);
  for (const [d, k] of [[0.05, 1], [0.14, 0.6]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 10 + ease(v) * r * 1.5, (1 - v) * k, 2 * k, MOSS[2], IVORY[1]);
  }
  // a puff of leaves and pollen
  for (let i = 0; i < 9; i++) {
    const v = W(u, 0.06 + hash(i * 2.1) * 0.06, 0.8 + hash(i) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.08 + 0.84 * hash(i * 5.3 + 1));
    const d = r * (0.5 + 0.7 * hash(i * 1.9));
    aleaf(ctx, x + Math.cos(an) * ease(v) * d, y - 10 + Math.sin(an) * ease(v) * 26 + easeIn(W(v, 0.4, 1)) * 14, 8 + hash(i) * 5, v * 6 + i, (1 - v), Math.cos(v * 8 + i));
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.06, 0.9);
    const an = (i / 6) * TAU;
    pollen(ctx, x + Math.cos(an) * ease(v) * r * 0.8, y - 14 + Math.sin(an) * ease(v) * 14, 4 + ease(v) * 4, (1 - v) * 0.7);
  }
  // two little hearts floating up
  for (const [sd, d] of [[-1, 0.12], [1, 0.2]]) {
    const v = W(u, d, d + 0.7);
    if (v > 0 && v < 1) heart(ctx, x + sd * (12 + v * 8) + Math.sin(v * 7) * 3, y - 40 - ease(v) * 34, 8, sinp(v));
  }
  const cu = band(u, 0.08, 0.16, 0.6, 0.85);
  if (cu > 0.01) cue(ctx, 'pat pat', x, y - 92 - ease(W(u, 0.08, 0.5)) * 6, 9, cu, -0.06, INKB, IVORY[1]);
}

// ---------- Seed Sowing (alSeed) ----------
function seedWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  // the seed tossed in from above in an arc, landing a third of the way in, wriggling into the soil
  const fly = W(p, 0, 0.3);
  if (fly < 1) {
    const sx = x - 60 + 60 * ease(fly);
    const sy = y - 90 + 84 * easeIn(fly) - sinp(fly) * 30;
    seedPod(ctx, sx, sy, 10, fly * 8, S(p, 0, 0.06), 1);
    for (const lag of [0.06, 0.12]) {
      const f2 = clamp(fly - lag, 0, 1);
      pollen(ctx, x - 60 + 60 * ease(f2), y - 90 + 84 * easeIn(f2) - sinp(f2) * 30, 3, 0.4 * (1 - lag * 4));
    }
  }
  // the turned soil and its ring
  const dug = S(p, 0.28, 0.4);
  if (dug > 0.01) {
    ctx.save();
    ctx.globalAlpha *= dug;
    ctx.beginPath();
    ctx.ellipse(x, y, r * 0.86, r * 0.2, 0, 0, TAU);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgbaH(BARK[3], 0.5));
    g.addColorStop(1, rgbaH(BARK[2], 0.1));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
    for (let i = 0; i < 5; i++) {
      const an = (i / 5) * TAU + seed;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(an) * r * 0.6, y + Math.sin(an) * r * 0.14, 3, 1.6, 0, 0, TAU);
      ctx.fillStyle = rgbaH(BARK[1], 0.8 * dug);
      ctx.fill();
    }
  }
  floorRing(ctx, x, y, r, S(p, 0.3, 0.55), 1, MOSS, false);
  // the seed, wriggling in: a glow under the soil
  if (p > 0.28 && p < 0.5) seedPod(ctx, x + Math.sin(time * 18) * 1.2 * (1 - W(p, 0.28, 0.5)), y - 4 + W(p, 0.28, 0.5) * 6, 10, Math.sin(time * 18) * 0.3, 1 - W(p, 0.4, 0.5), 1);
  glow(ctx, x, y, r * 0.6, HONEY[1], 0.4 * S(p, 0.3, 0.5));
  // a sprout pushing up, its bud swelling; little tendrils curling up round the ring
  const sp = S(p, 0.45, 0.85);
  sproutling(ctx, x, y - 1, 22, sp, 1, Math.sin(time * 2 + seed) * 0.6);
  if (sp > 0.6) rose(ctx, x + Math.sin(time * 2 + seed) * 2.6, y - 1 - 22 * ease(sp), 14, 0.1 + 0.18 * S(p, 0.8, 1) + Math.sin(time * 9) * 0.02 * S(p, 0.85, 1), 1, Math.sin(time * 2) * 0.1);
  const tw = S(p, 0.55, 1);
  if (tw > 0.01) for (const sd of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    const bx = x + sd * r * 0.8;
    ctx.moveTo(bx, y);
    ctx.bezierCurveTo(bx + sd * 6, y - 16 * tw, bx - sd * 8, y - 22 * tw, bx - sd * 2, y - 28 * tw);
    pen(ctx, LEAFC[3], 2.2);
    ctx.stroke();
    pen(ctx, LEAFC[2], 1.2);
    ctx.stroke();
    aleaf(ctx, bx - sd * 2, y - 28 * tw, 7 * tw, sd * 0.5, tw, 1);
    ctx.restore();
  }
  const last = S(p, 0.86, 1);
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.15), last * 0.5 * (1 - v), 1, ROSE[2], ROSE[0]);
  }
}
function seedHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  // vines whipping up round it, curling over, then sinking back
  const up = band(u, 0, 0.1, 0.55, 0.95);
  for (let i = 0; i < 4; i++) {
    const sd = i % 2 ? 1 : -1;
    const h = (34 + hash(i + seed) * 16) * up;
    const bx = x + sd * (6 + i * 5);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx, y);
    ctx.bezierCurveTo(bx + sd * 14, y - h * 0.4, bx - sd * 10, y - h * 0.8, bx + sd * 4, y - h);
    pen(ctx, LEAFC[4], 3.2);
    ctx.stroke();
    pen(ctx, LEAFC[2], 1.8);
    ctx.stroke();
    ctx.restore();
    if (h > 6) aleaf(ctx, bx + sd * 4, y - h, 9, sd * 0.8 + Math.sin(time * 4 + i) * 0.2, up, 1);
  }
  // the bloom: bursting open huge, then softening and drifting down
  const op = springy(W(u, 0, 0.24));
  const bl = 1 - S(u, 0.6, 1);
  rose(ctx, x, y - 30 * up - 6, 30 * (0.4 + 0.6 * op), 0.3 + 0.7 * op, bl, Math.sin(time * 1.5 + seed) * 0.15);
  const fl = band(u, 0, 0.04, 0.08, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 30, 26, fl, ROSE[0], 8, 0.2);
  for (const [d, k] of [[0, 1], [0.1, 0.55]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 8 + ease(v) * r * 1.4, (1 - v) * k, 1.8 * k, ROSE[2], ROSE[0]);
  }
  // petals flung out and fluttering down
  for (let i = 0; i < 10; i++) {
    const v = W(u, 0.03 + hash(i * 2.7) * 0.06, 0.85 + hash(i) * 0.15);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.05 + 0.9 * hash(i * 5.3 + seed));
    const d = r * (0.6 + 0.8 * hash(i * 1.9));
    const px = x + Math.cos(an) * ease(v) * d + Math.sin(v * 7 + i) * 4;
    const py = y - 30 + Math.sin(an) * ease(v) * 30 + easeIn(W(v, 0.35, 1)) * 30;
    ctx.save();
    ctx.globalAlpha *= 1 - v;
    ctx.translate(px, py);
    ctx.rotate(v * 7 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.4, 2.2, 0, 0, TAU);
    ctx.fillStyle = i % 3 ? ROSE[1] : ROSE[2];
    ctx.fill();
    ctx.restore();
  }
  for (let i = 0; i < 4; i++) {
    const v = W(u, 0.05, 0.9);
    pollen(ctx, x + (i - 1.5) * 10 * ease(v), y - 26 - ease(v) * 14 + i, 3 + ease(v) * 3, (1 - v) * 0.7);
  }
}

// ---------- Falling Leaves (alLeaf) ----------
function leafWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = (z.target ? String(z.target).length : 0) + (z.seed ?? 0);
  const last = S(p, 0.84, 1);
  // its shadow on the floor, growing as it comes down
  const sh = 0.35 + 0.65 * ease(p);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * sh);
  g.addColorStop(0, rgbaH(LEAFC[4], 0.16 + 0.34 * p));
  g.addColorStop(1, rgbaH(LEAFC[4], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * sh, 0, TAU);
  ctx.fill();
  ctx.restore();
  floorRing(ctx, x, y, r, S(p, 0.05, 0.32), 1, LEAFC, false);
  // the great leaf drifting down, swaying side to side like a real one, turning over; its afterimages
  const fy = mix(y - 170, y - 22, easeIn(p));
  const swayAt = (tt) => Math.sin(tt * 1.9 + seed) * 22 * (1 - p * 0.6);
  const spin = last * last * 4;
  glow(ctx, x + swayAt(time), fy, 36, LEAFC[0], 0.32 * S(p, 0, 0.2));
  for (const [lag, k] of [[0.26, 0.14], [0.13, 0.28]]) aleaf(ctx, x + swayAt(time - lag), fy - lag * 44 * (0.3 + p), 32, Math.sin((time - lag) * 1.9 + seed) * 0.7 + 0.2 + spin, S(p, 0, 0.15) * k, Math.cos((time - lag) * 1.4 + seed));
  aleaf(ctx, x + swayAt(time), fy, 32, Math.sin(time * 1.9 + seed) * 0.7 + 0.2 + spin, S(p, 0, 0.15), Math.cos(time * 1.4 + seed));
  // a couple of little leaves tumbling after it
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.4 + hash(i + seed * 3));
    aleaf(ctx, x + Math.sin(time * 1.6 + i * 2) * r * 0.7, fy - 34 + v * 44, 7, time * 2 + i, sinp(v) * 0.8 * S(p, 0.2, 0.5), Math.cos(time * 2.4 + i));
  }
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.15), last * 0.5 * (1 - v), 1, LEAFC[3], LEAFC[0]);
  }
}
function leafHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  // the leaf flumped flat on the floor, flattening and fading
  const flat = 1 - S(u, 0.5, 1);
  ctx.save();
  ctx.translate(x, y - 3);
  ctx.scale(1, 0.32 + 0.2 * (1 - S(u, 0, 0.1)));
  aleaf(ctx, 0, 0, 34, Math.PI / 2, flat, 1);
  ctx.restore();
  const fl = band(u, 0, 0.04, 0.08, 0.28);
  if (fl > 0.01) burst(ctx, x, y - 10, 20, fl, LEAFC[0], 6, 0.4);
  for (const [d, k] of [[0, 1], [0.1, 0.5]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 8 + ease(v) * r * 1.4, (1 - v) * k, 1.6 * k, LEAFC[3], LEAFC[0]);
  }
  for (let i = 0; i < 7; i++) {
    const v = W(u, 0.02 + hash(i * 2.2) * 0.06, 0.8 + hash(i) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.06 + 0.88 * hash(i * 4.4 + 1));
    const d = r * (0.5 + 0.6 * hash(i * 1.6));
    aleaf(ctx, x + Math.cos(an) * ease(v) * d, y - 8 + Math.sin(an) * ease(v) * 24 + easeIn(W(v, 0.4, 1)) * 14, 6 + hash(i) * 3, v * 8 + i, 1 - v, Math.cos(v * 9 + i));
  }
  dust(ctx, x, y - 4, 10 + ease(W(u, 0, 0.6)) * 10, (1 - W(u, 0, 0.7)) * 0.5, MOSS[0], MOSS[1]);
}

// ---------- Sing Along (alNote) ----------
function noteWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.84, 1);
  // a warm pool where everyone gathers
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgbaH(ROSE[1], 0.35 + 0.2 * p));
  g.addColorStop(0.8, rgbaH(HONEY[1], 0.18));
  g.addColorStop(1, rgbaH(HONEY[1], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  floorRing(ctx, x, y, r, S(p, 0.04, 0.3), 1, ROSE, false);
  // little notes circling the ring, bobbing
  const n = 7;
  const tr = S(p, 0.15, 0.4);
  for (let i = 0; i < n; i++) {
    const an = time * 0.9 + (i / n) * TAU;
    anote(ctx, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.24 - 10 + Math.sin(time * 3 + i) * 2, 9, Math.sin(time * 2 + i) * 0.2, tr * (Math.sin(an) > 0 ? 1 : 0.6), i % 2 ? ROSE[2] : MOSS[2], i % 3 === 0);
  }
  // chevrons beckoning in from both sides
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const v = loop(time * 1.1 + k / 3);
    chevron(ctx, x + sd * (r + 40 - v * 34), y - 10, 8, sd > 0 ? Math.PI : 0, sinp(v) * 0.9 * S(p, 0.2, 0.5), ROSE[2]);
  }
  // the big note over them, glowing, bobbing, swelling at the last
  const ny = y - 64 + Math.sin(time * 2.4) * 4 - last * 6;
  glow(ctx, x, ny, 30, HONEY[1], 0.4 * S(p, 0, 0.3));
  anote(ctx, x, ny, 26 * (1 + 0.12 * last + Math.sin(time * 6) * 0.03 * last), Math.sin(time * 1.6) * 0.15, S(p, 0, 0.25), ROSE[2], true);
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.12), last * 0.5 * (1 - v), 1, ROSE[2], ROSE[0]);
  }
}
function noteHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const fl = band(u, 0, 0.04, 0.08, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 40, 30, fl, HONEY[0], 8, 0.2);
  // rings of sound blooming out, round the group and up
  for (let k = 0; k < 3; k++) {
    const v = W(u, k * 0.1, k * 0.1 + 0.6);
    if (v <= 0 || v >= 1) continue;
    ctx.save();
    ctx.globalAlpha *= 1 - v;
    ctx.beginPath();
    ctx.ellipse(x, y - 30, 14 + ease(v) * r * 1.3, (14 + ease(v) * r * 1.3) * 0.6, 0, 0, TAU);
    pen(ctx, k % 2 ? MOSS[2] : ROSE[2], 2.4 * (1 - v) + 0.6);
    ctx.stroke();
    ctx.restore();
  }
  shock(ctx, x, y, 10 + ease(W(u, 0, 0.6)) * r * 1.4, 1 - W(u, 0, 0.6), 2, ROSE[2], ROSE[0]);
  // notes bursting out every way
  for (let i = 0; i < 12; i++) {
    const v = W(u, 0.02 + hash(i * 3.1) * 0.08, 0.9);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.02 + 0.96 * (i / 11));
    const d = r * (0.8 + 0.8 * hash(i * 2.3));
    anote(ctx, x + Math.cos(an) * ease(v) * d, y - 30 + Math.sin(an) * ease(v) * 50, 9 + hash(i) * 5, Math.sin(v * 6 + i) * 0.4, (1 - v), i % 2 ? ROSE[2] : MOSS[2], i % 4 === 0);
  }
  // the big note, ringing, then gone
  const big = 1 - S(u, 0.2, 0.5);
  anote(ctx, x, y - 64 - ease(W(u, 0, 0.4)) * 10, 26 * (1 + 0.2 * Math.sin(u * 40) * (1 - u)), 0, big, ROSE[2], true);
}

// ---------- Growth Rings (alRing) ----------
// A ring of new wood on the floor round (x, y), r out: a band of bark with honey sapwood along it, grain ticks across
// it, sprouts popping up along its crest (`sprouts` how grown; the far side's fainter).
function woodRing(ctx, x, y, r, al, th = 5, seed = 0, sprouts = 0, time = 0) {
  if (al <= 0.01 || r < 4) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const ry = r * 0.22;
  ctx.beginPath();
  ctx.ellipse(x, y, r, ry, 0, 0, TAU);
  pen(ctx, BARK[3], th + 2);
  ctx.stroke();
  pen(ctx, BARK[2], th);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - th * 0.15, r - th * 0.2, Math.max(1, ry - th * 0.1), 0, 0, TAU);
  pen(ctx, rgbaH(HONEY[1], 0.85), Math.max(1, th * 0.32));
  ctx.stroke();
  // grain across the band
  const n = Math.max(10, Math.round(r / 9));
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU + seed;
    const cx = x + Math.cos(an) * r;
    if (cx < -20 || cx > VW + 20) continue;
    const cy = y + Math.sin(an) * ry;
    ctx.moveTo(cx - Math.cos(an) * th * 0.45, cy - Math.sin(an) * th * 0.2);
    ctx.lineTo(cx + Math.cos(an) * th * 0.45, cy + Math.sin(an) * th * 0.2);
  }
  pen(ctx, rgbaH(BARK[4], 0.55), 0.8);
  ctx.stroke();
  if (sprouts > 0.01) {
    const m = Math.max(6, Math.round(r / 26));
    for (let i = 0; i < m; i++) {
      const an = (i / m) * TAU + seed * 1.7 + 0.2;
      const sx = x + Math.cos(an) * r;
      if (sx < -20 || sx > VW + 20) continue;
      const far = Math.sin(an) < 0;
      sproutling(ctx, sx, y + Math.sin(an) * ry - th * 0.3, far ? 8 : 11, sprouts * (0.6 + 0.4 * hash(i + seed)), far ? 0.6 : 1, Math.sin(time * 2 + i));
    }
  }
  ctx.restore();
}
function ringWarn(ctx, z, x, y, p, time) {
  const last = S(p, 0.84, 1);
  const seed = (z.ring ?? 0) * 1.3;
  if (z.kind === 'donut') {
    // the heartwood by her feet glowing warm (safe), ringed with little blossoms, the Heart Seed's light over it;
    // outside, rings of new wood rippling out across the floor to both walls, sprouting as they go
    const ir = z.inner;
    glow(ctx, x, y - 6, ir * 0.95, HONEY[1], 0.32 + 0.2 * p);
    ctx.save();
    ctx.globalAlpha *= S(p, 0, 0.3);
    ctx.translate(x, y);
    ctx.scale(1, 0.22);
    const hg = ctx.createRadialGradient(0, 0, 0, 0, 0, ir);
    hg.addColorStop(0, rgbaH(HONEY[1], 0.5));
    hg.addColorStop(1, rgbaH(HONEY[1], 0));
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.arc(0, 0, ir, 0, TAU);
    ctx.fill();
    ctx.restore();
    const nf = 14;
    const fl = S(p, 0.05, 0.4);
    for (let i = 0; i < nf * fl; i++) {
      const an = (i / nf) * TAU;
      rose(ctx, x + Math.cos(an) * ir * 0.94, y + Math.sin(an) * ir * 0.22 - 2, 7, 0.4 + 0.6 * S(p, 0.2 + i * 0.02, 0.5 + i * 0.02), Math.sin(an) > 0 ? 1 : 0.6, an);
    }
    seedPod(ctx, x, y - 18 + Math.sin(time * 2) * 2, 12, 0, S(p, 0.05, 0.3) * 0.9, 1);
    for (let i = 0; i < 5; i++) {
      const v = loop(time * 0.45 + i / 5);
      woodRing(ctx, x, y, ir + 26 + v * 420, sinp(v) * 0.75 * S(p, 0.08, 0.4), 3 + 2 * last, i * 2.1, S(v, 0.15, 0.5), time);
    }
    if (last > 0.01) for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const v = loop(time * 1.4 + k / 3);
      chevron(ctx, x + sd * (ir + 70 - v * 50), y - 12, 8, sd > 0 ? Math.PI : 0, sinp(v) * last, HONEY[3]);
    }
    return;
  }
  // a circle round her: new wood spreading out from her feet to its edge, ring on ring, its rim sprouting;
  // chevrons out
  const r = z.w / 2;
  const g = S(p, 0, 0.7);
  treeRings(ctx, x, y, r, g, 0.9, 0.4);
  woodRing(ctx, x, y, r * ease(g), S(p, 0, 0.1), 4 + 2 * last, seed, S(p, 0.5, 0.9), time);
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const v = loop(time * 1.2 + k / 3);
    chevron(ctx, x + sd * (r - 20 + v * 50), y - 12, 8, sd > 0 ? 0 : Math.PI, sinp(v) * S(p, 0.3, 0.6), HONEY[3]);
  }
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.1), last * 0.5 * (1 - v), 1, HONEY[3], HONEY[0]);
  }
}
function ringHit(ctx, z, x, y, u, e, fade, time) {
  const donut = z.kind === 'donut';
  const r = donut ? 560 : z.w / 2;
  const r0 = donut ? z.inner : 0;
  // the new wood heaves up and rolls out over the danger, shoots springing up along it
  for (let k = 0; k < 2; k++) {
    const v = W(u, k * 0.1, k * 0.1 + 0.62);
    if (v <= 0 || v >= 1) continue;
    ctx.save();
    ctx.translate(0, -5 * sinp(v));
    woodRing(ctx, x, y, mix(r0 + 14, r, ease(v)), (1 - v) * (k ? 0.6 : 1), 7 * (1 - v) + 2, k * 3 + (z.ring ?? 0), 1 - v * 0.6, time);
    ctx.restore();
  }
  const fl = band(u, 0, 0.04, 0.08, 0.3);
  if (fl > 0.01 && !donut) burst(ctx, x, y - 14, 34, fl, HONEY[0], 8, 0.2);
  if (donut) glow(ctx, x, y - 8, r0, HONEY[1], 0.4 * (1 - u));
  // chips of bark and leaves flung up along it
  const n = donut ? 16 : 12;
  for (let i = 0; i < n; i++) {
    const v = W(u, 0.02 + hash(i * 2.9) * 0.08, 0.85);
    if (v <= 0 || v >= 1) continue;
    const an = (i / n) * TAU;
    const rr = mix(r0 + 10, r, 0.3 + 0.6 * hash(i * 3.3));
    const bx = x + Math.cos(an) * rr;
    if (bx < -30 || bx > VW + 30) continue;
    const by = y + Math.sin(an) * rr * 0.22;
    const hh = 30 * sinp(v) * (0.6 + hash(i) * 0.6);
    if (i % 3) aleaf(ctx, bx + Math.sin(v * 6 + i) * 6, by - hh, 7, v * 8 + i, 1 - v, Math.cos(v * 9 + i));
    else {
      ctx.save();
      ctx.globalAlpha *= 1 - v;
      ctx.translate(bx, by - hh);
      ctx.rotate(v * 9 + i);
      ctx.fillStyle = BARK[2];
      ctx.beginPath();
      ctx.roundRect(-3, -2, 6, 4, 1.6);
      ctx.fill();
      ctx.restore();
    }
  }
  if (!donut) for (const [d, k] of [[0, 1], [0.1, 0.5]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 10 + ease(v) * r * 1.1, (1 - v) * k, 2 * k, HONEY[3], HONEY[0]);
  }
}

// ---------- Tuck In (alRoot) ----------
// A patchwork quilt of moss lying along the floor from x0 to x1 (x1 its leading edge, rolled up in a soft bolster), h
// thick: squares of moss, sage and blossom stitched together, a scalloped hem with little roses along its top;
// `flat` 0..1 lays it down flat (tucked in).
const PATCH = ['#bfe6cf', '#a8dcc4', '#d4ecc0', '#ffd8e2', '#cfe8b8', '#9fd4b8'];
function quilt(ctx, x0, x1, y, h, al, seed, flat = 0, ax = x1) {
  if (al <= 0.01 || Math.abs(x1 - x0) < 3) return;
  const dir = x1 > x0 ? 1 : -1;
  const a = Math.min(x0, x1);
  const b = Math.max(x0, x1);
  const hh = h * (1 - 0.55 * flat);
  const top = (xx) => y - hh + Math.sin((xx - ax) * 0.09 + seed) * 1.2 * (1 - flat);
  const body = () => {
    ctx.beginPath();
    ctx.moveTo(a, y + 1);
    for (let xx = a; xx < b; xx += 6) ctx.lineTo(xx, top(xx));
    ctx.lineTo(b, top(b));
    ctx.lineTo(b, y + 1);
  };
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  body();
  ctx.closePath();
  ctx.save();
  ctx.clip();
  const pw = 15;
  const i0 = Math.floor((a - ax) / pw);
  for (let i = i0; ax + i * pw < b; i++) {
    ctx.fillStyle = PATCH[Math.floor(hash(i * 1.37 + seed + 40) * PATCH.length)];
    ctx.fillRect(ax + i * pw, y - hh - 4, pw + 0.5, hh + 6);
  }
  const sg = ctx.createLinearGradient(0, y - hh, 0, y + 1);
  sg.addColorStop(0, 'rgba(255,255,250,0.25)');
  sg.addColorStop(1, rgbaH(MOSS[3], 0.35));
  ctx.fillStyle = sg;
  ctx.fillRect(a, y - hh - 4, b - a, hh + 6);
  // the stitching, down each seam and along the middle
  ctx.setLineDash([2, 2]);
  ctx.beginPath();
  for (let i = i0 + 1; ax + i * pw < b; i++) {
    ctx.moveTo(ax + i * pw, y - hh);
    ctx.lineTo(ax + i * pw, y);
  }
  ctx.moveTo(a, y - hh * 0.5);
  ctx.lineTo(b, y - hh * 0.5);
  pen(ctx, rgbaH(IVORY[1], 0.75), 0.8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
  body();
  pen(ctx, MOSS[3], 1.1);
  ctx.stroke();
  // the hem: scallops and little roses along its top
  for (let j = Math.ceil((a + 8 - ax) / 16); ax + j * 16 < b - 6; j++) {
    const xx = ax + j * 16;
    ctx.beginPath();
    ctx.arc(xx, top(xx) + 0.5, 3.2, Math.PI, TAU);
    ctx.fillStyle = MOSS[1];
    ctx.fill();
    pen(ctx, MOSS[3], 0.8);
    ctx.stroke();
    if (hash(j * 2.3 + seed) > 0.55) rose(ctx, xx, top(xx) - 1.5, 6, 1, 1, hash(j + seed) * 3);
  }
  // its rolled edge: a soft bolster seen end-on, the roll's spiral on it
  const ex = dir > 0 ? b : a;
  const br = hh * 0.62 + 1;
  ctx.beginPath();
  ctx.ellipse(ex, y - br + 1, br * 0.8, br, 0, 0, TAU);
  const bg = ctx.createRadialGradient(ex - dir * br * 0.2, y - br * 1.4, 0, ex, y - br, br * 1.2);
  bg.addColorStop(0, MOSS[0]);
  bg.addColorStop(1, MOSS[2]);
  ctx.fillStyle = bg;
  ctx.fill();
  pen(ctx, MOSS[3], 1.1);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(ex, y - br + 1, br * 0.45, 0, Math.PI * 1.5);
  pen(ctx, rgbaH(MOSS[3], 0.6), 0.9);
  ctx.stroke();
  ctx.restore();
}
// A bark root arching up out of the floor at (bx, by) and over to (tx, ty), its tip pressing down there, h high,
// th thick at its base: bark in three tones, grooves, moss on its back, round leaves, a curled rootlet at its tip.
function archRoot(ctx, bx, by, tx, ty, h, th, seed, al = 1) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const c1x = mix(bx, tx, 0.2);
  const c1y = by - h * 1.25;
  const c2x = mix(bx, tx, 0.75);
  const c2y = ty - h * 1.1;
  const n = 16;
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const v = i / n;
    const q = 1 - v;
    pts.push([q * q * q * bx + 3 * q * q * v * c1x + 3 * q * v * v * c2x + v * v * v * tx, q * q * q * by + 3 * q * q * v * c1y + 3 * q * v * v * c2y + v * v * v * ty]);
  }
  ctx.lineCap = 'round';
  for (const [w, c, up] of [[1.3, BARK[4], 0], [1, BARK[2], 0], [0.42, BARK[1], 0.18]]) {
    for (let i = 1; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(pts[i - 1][0], pts[i - 1][1] - th * up);
      ctx.lineTo(pts[i][0], pts[i][1] - th * up);
      ctx.strokeStyle = c;
      ctx.lineWidth = Math.max(0.8, th * w * (1 - (i / n) * 0.65));
      ctx.stroke();
    }
  }
  ctx.beginPath();
  for (let i = 2; i < n - 2; i += 2) {
    ctx.moveTo(pts[i][0], pts[i][1] + th * 0.12);
    ctx.lineTo(pts[i + 1][0], pts[i + 1][1] + th * 0.12);
  }
  pen(ctx, rgbaH(BARK[4], 0.5), 0.8);
  ctx.stroke();
  for (let i = 3; i < n - 1; i += 4) {
    const hs = hash(seed * 5 + i);
    ctx.beginPath();
    ctx.ellipse(pts[i][0], pts[i][1] - th * 0.45 * (1 - (i / n) * 0.5), th * 0.4, th * 0.2, 0, 0, TAU);
    ctx.fillStyle = hs > 0.5 ? MOSS[1] : LEAFC[1];
    ctx.fill();
    if (hs > 0.4) aleaf(ctx, pts[i][0] + 3, pts[i][1] - th * 0.9, 9, -0.7 + hs, 1, 1);
  }
  const [ex, ey] = pts[n];
  ctx.beginPath();
  ctx.arc(ex + 2, ey - 2, 2.6, Math.PI * 0.5, Math.PI * 2.2);
  pen(ctx, BARK[2], 1.3);
  ctx.stroke();
  ctx.restore();
}
// A chain of roots arching over the quilt from the wall (outer) to its leading edge (tip), the last one pressing on
// its roll; only those on screen drawn.
function rootChain(ctx, outer, tip, y, side, seed, al, press = 0) {
  const span = Math.abs(tip - outer);
  const n = Math.max(1, Math.round(span / 230));
  for (let i = 0; i < n; i++) {
    const b0 = mix(outer, tip, i / n) - (i ? 0 : side * 6);
    const b1 = mix(outer, tip, (i + 1) / n) - side * 3;
    if (Math.max(b0, b1) < -60 || Math.min(b0, b1) > VW + 60) continue;
    const lead = i === n - 1;
    archRoot(ctx, b0, y + 2, b1, (lead ? y - 15 : y - 11) + press * 7, (lead ? 20 : 15) + 6 * hash(seed + i) - press * 6, lead ? 8 : 6.5, seed + i * 3, al);
  }
}
function rootWarn(ctx, z, x, y, p0, time) {
  // (a band: x its left edge on screen, z.w across; z.side the wall the quilt comes from, -1 left, 1 right; the
  // second half shows only from `showAt` seconds into its warning, as the first is landing)
  const p = z.showAt ? clamp((p0 * z.warn - z.showAt) / Math.max(0.2, z.warn - z.showAt), 0, 1) : p0;
  if (p <= 0) return;
  const w = z.w;
  const side = z.side ?? -1;
  const seed = (z.step ?? 0) * 3 + (side > 0 ? 7 : 1);
  const g = ease(S(p, 0, 0.88));
  const outer = side < 0 ? x - 30 : x + w + 30;
  const inner = side < 0 ? x + w : x;
  const tip = mix(outer, inner, g);
  const last = S(p, 0.84, 1);
  // a faint moss wash on the stretch it'll cover
  ctx.save();
  ctx.globalAlpha *= 0.45 * S(p, 0, 0.35);
  const gr = ctx.createLinearGradient(0, y - 34, 0, y + 6);
  gr.addColorStop(0, rgbaH(MOSS[2], 0));
  gr.addColorStop(1, rgbaH(MOSS[3], 0.7));
  ctx.fillStyle = gr;
  ctx.fillRect(Math.max(x, -20), y - 34, Math.min(x + w, VW + 20) - Math.max(x, -20), 40);
  ctx.restore();
  // its edge by her, where the open side begins: a stitched seam of light standing up off the floor, a leaf on it
  const ed = S(p, 0, 0.2);
  if (ed > 0.01 && inner > -20 && inner < VW + 20) {
    ctx.save();
    ctx.globalAlpha *= ed;
    const eg = ctx.createLinearGradient(0, y - 46, 0, y);
    eg.addColorStop(0, rgbaH(MOSS[0], 0));
    eg.addColorStop(1, rgbaH(MOSS[0], 0.8));
    ctx.fillStyle = eg;
    ctx.fillRect(inner - 1.5, y - 46, 3, 46);
    ctx.setLineDash([3, 3]);
    ctx.lineDashOffset = -time * 12;
    ctx.beginPath();
    ctx.moveTo(inner, y - 40);
    ctx.lineTo(inner, y);
    pen(ctx, rgbaH(IVORY[1], 0.85), 1);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    aleaf(ctx, inner, y - 44 + Math.sin(time * 3) * 2, 9, -side * 0.5, ed, 1);
  }
  // the quilt pulled in from the wall, its rolled edge leading; roots arching over it, the last tucking at its roll
  const al = S(p, 0, 0.15);
  const from = side < 0 ? Math.max(outer, -60) : Math.min(outer, VW + 60);
  quilt(ctx, from, tip, y, 12 + 3 * S(p, 0.3, 0.9), al, seed, 0, tip);
  rootChain(ctx, outer, tip, y, side, seed, al);
  if (last > 0.01) glow(ctx, tip, y - 10, 22, MOSS[0], 0.5 * last * (0.6 + 0.4 * Math.sin(time * 14)));
  // chevrons along it, the way it's coming (on screen)
  for (let k = 0; k < 3; k++) {
    const v = loop(time * 1.1 + k / 3);
    const cx = mix(Math.max(Math.min(outer, inner), -20), Math.min(Math.max(outer, inner), VW + 20), side < 0 ? v : 1 - v);
    chevron(ctx, cx, y - 40, 7, side < 0 ? 0 : Math.PI, sinp(v) * 0.8 * S(p, 0.2, 0.5), MOSS[3]);
  }
}
function rootHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w;
  const side = z.side ?? -1;
  const seed = (z.step ?? 0) * 3 + (side > 0 ? 7 : 1);
  const outer = side < 0 ? x - 30 : x + w + 30;
  const inner = side < 0 ? x + w : x;
  const lo = Math.max(x, -20);
  const hi = Math.min(x + w, VW + 20);
  if (hi <= lo) return;
  // the quilt tucked down flat over the stretch, a fwump; the roots pressing it down; then it all fades
  const flat = S(u, 0, 0.14);
  const al = 1 - S(u, 0.55, 1);
  quilt(ctx, side < 0 ? Math.max(outer, -60) : Math.min(outer, VW + 60), inner, y, 15, al, seed, flat, inner);
  rootChain(ctx, outer, inner, y, side, seed, al, flat);
  const n = Math.min(14, Math.max(5, Math.round((hi - lo) / 60)));
  for (let i = 0; i < n; i++) {
    const v = W(u, 0.02 + hash(i * 2.4 + seed) * 0.08, 0.8);
    if (v <= 0 || v >= 1) continue;
    aleaf(ctx, lo + hash(i * 3.1 + seed) * (hi - lo) + Math.sin(v * 6 + i) * 6, y - 8 - sinp(v) * 34, 8, v * 7 + i, 1 - v, Math.cos(v * 8 + i));
  }
  for (let i = 0; i < 5; i++) {
    const v = W(u, 0.02 + i * 0.02, 0.6);
    if (v > 0 && v < 1) pollen(ctx, lo + (i + 0.5) * ((hi - lo) / 5), y - 6 - ease(v) * 10, 3 + ease(v) * 4, (1 - v) * 0.6, MOSS);
  }
  // the fwump: a soft arc of light along the floor, a few twinkles
  const fw = band(u, 0, 0.05, 0.1, 0.4);
  if (fw > 0.01) {
    ctx.save();
    ctx.globalAlpha *= fw;
    ctx.beginPath();
    ctx.ellipse((lo + hi) / 2, y - 2, (hi - lo) / 2 + 8, 7, 0, Math.PI, TAU);
    pen(ctx, IVORY[1], 2);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 3; i++) sparkle(ctx, lo + (hi - lo) * (0.2 + 0.3 * i), y - 18 - 4 * i, 5, fw, IVORY[0]);
  }
}

// ---------- Undergrowth (alBramble) ----------
// The floor's brambles in clumps, each its own by where it stands in the room (ox: the room's left edge on screen,
// so they stay put as the camera moves): soft arching canes (no thorns) crossing each other, round leaves in pairs,
// curled tips, rose buds and blooms, a mossy mound at each base; h how tall, bloom how open, wilt how withered
// (autumn leaves, canes drooping).
const CLUMP = 58;
function brambles(ctx, ox, y, h, al, time, bloom = 0, wilt = 0) {
  if (al <= 0.01 || h <= 0.5) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const dry = wilt > 0.4;
  const leafCol = dry ? WILT : LEAFC;
  const j0 = Math.floor((-ox - 40) / CLUMP);
  const j1 = Math.ceil((-ox + VW + 40) / CLUMP);
  for (let j = j0; j <= j1; j++) {
    const cx = ox + j * CLUMP + (hash(j * 1.31) - 0.5) * 26;
    const nc = 3 + Math.floor(hash(j * 2.7) * 3);
    ctx.beginPath();
    ctx.ellipse(cx, y + 1, 9 + nc * 2, 4, 0, Math.PI, TAU);
    ctx.fillStyle = dry ? BARK[1] : MOSS[2];
    ctx.fill();
    for (let k = 0; k < nc; k++) {
      const hs = hash(j * 7.1 + k * 3.3);
      const side = (k + j) % 2 ? 1 : -1;
      const len = h * (0.55 + 0.6 * hs);
      const lean = side * (0.25 + 0.55 * hash(k * 1.9 + j)) + Math.sin(time * 1.5 + j + k) * 0.06;
      const droop = wilt * 0.7;
      const bx = cx + (k - nc / 2) * 3;
      const tx = bx + Math.sin(lean) * len * (0.8 + droop * 0.3);
      const ty = y - Math.cos(lean) * len * (1 - droop) + droop * len * 0.2;
      const mx = bx + Math.sin(lean) * len * 0.25;
      const my = y - len * (1.05 - droop * 0.4);
      ctx.beginPath();
      ctx.moveTo(bx, y);
      ctx.quadraticCurveTo(mx, my, tx, ty);
      pen(ctx, dry ? BARK[3] : LEAFC[4], 3);
      ctx.stroke();
      pen(ctx, dry ? BARK[1] : hs > 0.5 ? LEAFC[2] : MOSS[2], 1.6);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(tx + side * 2.4, ty, 2.4, side > 0 ? Math.PI : 0, side > 0 ? Math.PI * 2.5 : -Math.PI * 1.5, side < 0);
      pen(ctx, dry ? BARK[2] : LEAFC[3], 1.1);
      ctx.stroke();
      for (const v of [0.45, 0.75]) {
        const q = 1 - v;
        const lx = q * q * bx + 2 * q * v * mx + v * v * tx;
        const ly = q * q * y + 2 * q * v * my + v * v * ty;
        const ang = side * (0.9 + hs * 0.4);
        aleaf(ctx, lx + side * 3, ly, 7.5, ang, 1, 1, leafCol);
        aleaf(ctx, lx - side * 2, ly - 1, 6.5, -ang * 0.7, 1, 1, leafCol);
      }
      if (hs > 0.62) rose(ctx, tx, ty - 3, 9, bloom * (0.5 + 0.5 * hs), 1 - wilt * 0.6, lean);
    }
  }
  ctx.restore();
}
function brambleWarn(ctx, z, x, y, p, time) {
  // (one patch for the whole Undergrowth: its first beat draws it, coming up through the warning; the rest of its
  // beats draw nothing till they land)
  if ((z.tick ?? 0) > 0) return;
  const g = S(p, 0, 0.95);
  ctx.save();
  const gr = ctx.createLinearGradient(0, y - 50, 0, y + 8);
  gr.addColorStop(0, rgbaH(LEAFC[2], 0));
  gr.addColorStop(1, rgbaH(LEAFC[3], 0.35 * g));
  ctx.fillStyle = gr;
  ctx.fillRect(0, y - 50, VW, 58);
  ctx.restore();
  brambles(ctx, x, y, 6 + 30 * ease(g), S(p, 0, 0.2), time, 0.1 * g);
  // up arrows: onto the shelves
  const j0 = Math.floor(-x / 180);
  for (let j = j0; j < j0 + 5; j++) {
    const v = loop(time * 1.1 + j * 0.27);
    chevron(ctx, x + j * 180 + 90, y - 44 - v * 40, 9, -Math.PI / 2, sinp(v) * 0.9 * S(p, 0.25, 0.5), LEAFC[3]);
  }
}
function brambleHit(ctx, z, x, y, u, e, fade, time) {
  const k = z.tick ?? 0;
  const of = z.of ?? 6;
  const every = z.every ?? 0.75;
  const hold = z.hold ?? 0.7;
  if (k === 0) {
    // the first beat holds the whole Undergrowth (world/alder.js): the patch stands all the while, surging up with
    // each beat, roses popping open; at the end it withers, its leaves turning, and sinks away, petals drifting
    const t = u * hold;
    const ph = (t % every) / every;
    const end = of * every;
    const surge = t < end ? band(ph, 0, 0.14, 0.4, 0.95) : 0;
    const wilt = S(t, end - 0.2, end + 0.35);
    const gone = S(t, end, end + 0.4);
    ctx.save();
    const gr = ctx.createLinearGradient(0, y - 56, 0, y + 8);
    gr.addColorStop(0, rgbaH(LEAFC[2], 0));
    gr.addColorStop(1, rgbaH(LEAFC[3], 0.38 * (1 - gone)));
    ctx.fillStyle = gr;
    ctx.fillRect(0, y - 56, VW, 64);
    ctx.restore();
    brambles(ctx, x, y, (36 + 14 * surge) * (1 - 0.85 * gone), 1 - gone, time, 0.4 + 0.6 * Math.max(surge, S(t, 0, 0.3)), wilt);
    if (wilt > 0.01) for (let i = 0; i < 10; i++) {
      const v = W(wilt, hash(i * 3.7) * 0.3, 1);
      if (v <= 0 || v >= 1) continue;
      ctx.save();
      ctx.globalAlpha *= sinp(v);
      ctx.translate(hash(i * 7.1) * VW + Math.sin(v * 6 + i) * 8, y - 44 + ease(v) * 40);
      ctx.rotate(v * 6 + i);
      ctx.beginPath();
      ctx.ellipse(0, 0, 3.4, 2.2, 0, 0, TAU);
      ctx.fillStyle = i % 3 ? ROSE[1] : ROSE[2];
      ctx.fill();
      ctx.restore();
    }
  }
  // each beat as it lands: leaves flung up along the floor
  const uu = k === 0 ? (u * hold) / 0.7 : u;
  for (let i = 0; i < 8; i++) {
    const v = W(uu, hash(i * 3 + k) * 0.1, 0.9);
    if (v <= 0 || v >= 1) continue;
    aleaf(ctx, hash(i * 7.1 + k * 3) * VW + Math.sin(v * 6 + i) * 5, y - 30 - sinp(v) * 30, 7, v * 7 + i, 1 - v, Math.cos(v * 8 + i));
  }
}

// ---------- Stay With Me (alEmbrace) ----------
// The one she reaches for, on screen (where they stand, kept on the zone by world/alder.js), else null.
const heldAt = (z, x, y) => (z.hx != null ? { x: x + (z.hx - z.x), y: y + (z.hy - z.y) } : null);
// A great soft arm of light: a branch curving up and over from the floor at bx toward the middle, with leaves
// along it; k how far it's raised (0..1), side -1/1.
function lightArm(ctx, x, y, r, side, k, al, time) {
  if (al <= 0.01 || k <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const bx = x + side * r;
  const top = y - 60 - 40 * k;
  const pts = [[bx, y], [bx + side * 10, y - 40 * k], [x + side * r * 0.6, top], [x + side * r * 0.2 * (1 - k * 0.5), top + 14 * k]];
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  ctx.bezierCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1], pts[3][0], pts[3][1]);
  pen(ctx, rgbaH(HONEY[1], 0.22), 18);
  ctx.stroke();
  pen(ctx, rgbaH(MOSS[3], 0.6), 9);
  ctx.stroke();
  pen(ctx, rgbaH(IVORY[1], 0.7), 5);
  ctx.stroke();
  pen(ctx, rgbaH(HONEY[0], 0.9), 1.6);
  ctx.stroke();
  for (let i = 1; i < 6; i++) {
    const v = i / 6;
    const px = (1 - v) ** 3 * pts[0][0] + 3 * (1 - v) ** 2 * v * pts[1][0] + 3 * (1 - v) * v * v * pts[2][0] + v ** 3 * pts[3][0];
    const py = (1 - v) ** 3 * pts[0][1] + 3 * (1 - v) ** 2 * v * pts[1][1] + 3 * (1 - v) * v * v * pts[2][1] + v ** 3 * pts[3][1];
    aleaf(ctx, px + side * 4, py - 4, 9, side * (0.6 + Math.sin(time * 2 + i) * 0.2), 0.9, 1);
  }
  // its hand: five leaves fanned open like fingers, reaching in, a little light in the palm
  const [hx, hy] = pts[3];
  const reach = Math.atan2(pts[3][1] - pts[2][1], pts[3][0] - pts[2][0]);
  glow(ctx, hx, hy, 16, HONEY[0], 0.5);
  for (let i = 0; i < 5; i++) {
    const an = reach + (i - 2) * (0.3 + 0.06 * Math.sin(time * 2.4 + side));
    aleaf(ctx, hx + Math.cos(an) * 7, hy + Math.sin(an) * 7, 12, an + Math.PI / 2, 1, 1, i === 2 ? LEAFC : MOSS);
  }
  ctx.restore();
}
function embraceWarn(ctx, z, x, y, p, time) {
  const r = z.arms ?? z.w / 2;
  const last = S(p, 0.84, 1);
  // the warm oval of her reach on the floor
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  g.addColorStop(0, rgbaH(HONEY[1], 0.4));
  g.addColorStop(0.8, rgbaH(ROSE[1], 0.22));
  g.addColorStop(1, rgbaH(ROSE[1], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  floorRing(ctx, x, y, r, S(p, 0.02, 0.3), 1, ROSE, true, 9);
  // her arms of light rising round it
  for (const sd of [-1, 1]) lightArm(ctx, x, y, r, sd, ease(S(p, 0.05, 0.6)) * (1 - last * 0.15), S(p, 0, 0.2), time);
  // rose petals drifting down inside it
  for (let i = 0; i < 6; i++) {
    const v = loop(time * 0.3 + hash(i * 2.2));
    ctx.save();
    ctx.globalAlpha *= sinp(v) * 0.8 * S(p, 0.1, 0.4);
    ctx.translate(x + (hash(i) - 0.5) * r * 1.6 + Math.sin(v * 5 + i) * 8, y - 110 + v * 100);
    ctx.rotate(v * 5 + i);
    ctx.beginPath();
    ctx.ellipse(0, 0, 3.2, 2, 0, 0, TAU);
    ctx.fillStyle = ROSE[1];
    ctx.fill();
    ctx.restore();
  }
  // the one she reaches for: a heart seed over them, a vine curling to them from her, pulsing
  const h = heldAt(z, x, y);
  if (h) {
    const hy = h.y - 74 + Math.sin(time * 3) * 3;
    glow(ctx, h.x, hy, 26, ROSE[1], 0.5 + 0.2 * Math.sin(time * 6));
    heart(ctx, h.x, hy, 18 * (1 + 0.1 * Math.sin(time * 6)), S(p, 0, 0.2), ROSE[2]);
    seedPod(ctx, h.x, hy - 18, 9, Math.sin(time * 2) * 0.2, S(p, 0, 0.2), 0.8);
    const vg = S(p, 0.05, 0.4);
    ctx.save();
    ctx.globalAlpha *= vg;
    ctx.beginPath();
    const mx = (x + h.x) / 2;
    ctx.moveTo(x, y - 60);
    ctx.bezierCurveTo(mx, y - 120 + Math.sin(time * 2) * 8, mx, h.y - 100, h.x, hy + 6);
    pen(ctx, LEAFC[4], 3.4);
    ctx.stroke();
    ctx.setLineDash([6, 5]);
    ctx.lineDashOffset = -time * 20;
    pen(ctx, LEAFC[1], 1.6);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    // "inside!" when they're out of her reach
    const out = Math.abs(h.x - x) > r - 4;
    if (out) for (let k = 0; k < 3; k++) {
      const v = loop(time * 1.4 + k / 3);
      chevron(ctx, h.x + (h.x < x ? 1 : -1) * (10 + v * 26), h.y - 20, 8, h.x < x ? 0 : Math.PI, sinp(v), ROSE[3]);
    }
  }
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 3 + d);
    shock(ctx, x, y, r * (1 + v * 0.08), last * 0.45 * (1 - v), 1, ROSE[2], ROSE[0]);
  }
}
function embraceHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.arms ?? z.w / 2;
  const h = heldAt(z, x, y);
  if (z.broke) {
    // the song broken: the arms snap apart and drop, a burst of leaves, a pale ring
    for (const sd of [-1, 1]) lightArm(ctx, x + sd * ease(W(u, 0, 0.3)) * 20, y, r, sd, 1 - S(u, 0, 0.4), 1 - S(u, 0.2, 0.6), time);
    shock(ctx, x, y, 10 + ease(W(u, 0, 0.6)) * r * 1.6, 1 - W(u, 0, 0.6), 2.4, MOSS[3], MOSS[0]);
    for (let i = 0; i < 14; i++) {
      const v = W(u, hash(i * 1.7) * 0.08, 0.9);
      if (v <= 0 || v >= 1) continue;
      const an = -Math.PI * (0.02 + 0.96 * (i / 13));
      aleaf(ctx, x + Math.cos(an) * ease(v) * r * 1.3, y - 40 + Math.sin(an) * ease(v) * 60 + easeIn(W(v, 0.4, 1)) * 20, 9, v * 9 + i, 1 - v, Math.cos(v * 9 + i), AUTUMN.slice(1, 5));
    }
    return;
  }
  // held: the arms close softly round the one who stayed, a warm glow, hearts and leaves swirling in
  const cx = h ? h.x : x;
  const cy = h ? h.y : y;
  for (const sd of [-1, 1]) lightArm(ctx, mix(x, cx, S(u, 0, 0.3)), y, r * (1 - 0.6 * S(u, 0, 0.3)), sd, 1, 1 - S(u, 0.55, 1), time);
  glow(ctx, cx, cy - 30, 50 * (0.6 + 0.4 * S(u, 0, 0.2)), HONEY[1], 0.6 * (1 - S(u, 0.5, 1)));
  for (let i = 0; i < 5; i++) {
    const v = W(u, 0.05 + i * 0.06, 0.6 + i * 0.08);
    if (v > 0 && v < 1) heart(ctx, cx + Math.sin(i * 2.4 + v * 4) * 18, cy - 40 - ease(v) * 46, 7 + i % 2 * 3, sinp(v), i % 2 ? ROSE[2] : ROSE[1]);
  }
  for (let i = 0; i < 8; i++) {
    const v = W(u, hash(i) * 0.1, 0.8);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 8) * TAU + v * 3;
    const d = (1 - ease(v)) * 60;
    aleaf(ctx, cx + Math.cos(an) * d, cy - 30 + Math.sin(an) * d * 0.5, 7, an, sinp(v), 1);
  }
  const cu = band(u, 0.1, 0.2, 0.7, 0.95);
  if (cu > 0.01) cue(ctx, 'stay...', cx, cy - 96, 9, cu, -0.04, INKG, IVORY[1]);
}

// ---------- The Last Leaves (alLast) ----------
// A canopy of autumn leaves gathered high over (x .. x + w) at y, turning round in the wind its way (dir): a soft
// amber glow with leaves tumbling round inside it; g how gathered.
function canopy(ctx, x, w, y, g, al, time, seed, dir) {
  if (al <= 0.01 || g <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const cx = x + w / 2;
  glow(ctx, cx, y, w * 0.55, AUTUMN[0], 0.28 * g);
  for (let i = 0; i < 18; i++) {
    const hs = hash(i * 1.3 + seed);
    const an = time * (0.8 + hs * 0.6) * dir + hs * TAU;
    const rx = w * 0.42 * (0.4 + 0.6 * hash(i * 2.1 + seed)) * g;
    const ry = 16 * (0.5 + 0.5 * hash(i * 3.7));
    const c = i % 3;
    aleaf(ctx, cx + Math.cos(an) * rx, y + Math.sin(an) * ry, 9 + hs * 5, an * 1.5 + i, Math.sin(an) > 0 ? 1 : 0.75, Math.cos(an * 2 + i), AUTUMN.slice(c, c + 4));
  }
  ctx.restore();
}
function lastWarn(ctx, z, x, y, p, time) {
  const w = z.w;
  const dir = z.dir ?? 1;
  const seed = (z.step ?? 0) * 13;
  const cy = y - 140 + Math.sin(time * 1.2 + seed) * 4;
  canopy(ctx, x, w, cy, ease(S(p, 0, 0.6)), 1, time, seed, dir);
  // a few already falling, slanting the wave's way
  for (let i = 0; i < 4; i++) {
    const v = loop(time * 0.5 + hash(i + seed));
    const c = i % 3;
    aleaf(ctx, x + hash(i * 5 + seed) * w + dir * v * 24, cy + 10 + v * 120, 8, v * 6 + i, sinp(v) * 0.8 * S(p, 0.2, 0.5), Math.cos(v * 7 + i), AUTUMN.slice(c, c + 4));
  }
  // its stretch of floor washed amber; chevrons the way the wave goes
  ctx.save();
  ctx.globalAlpha *= 0.26 * S(p, 0.15, 0.5);
  const gr = ctx.createLinearGradient(0, y - 40, 0, y + 6);
  gr.addColorStop(0, rgbaH(AUTUMN[1], 0));
  gr.addColorStop(1, rgbaH(AUTUMN[2], 0.7));
  ctx.fillStyle = gr;
  ctx.fillRect(x, y - 40, w, 46);
  ctx.restore();
  for (let k = 0; k < 2; k++) {
    const v = loop(time * 1.2 + k / 2);
    chevron(ctx, x + (dir > 0 ? v : 1 - v) * w, y - 18, 8, dir > 0 ? 0 : Math.PI, sinp(v) * 0.8 * S(p, 0.3, 0.6), AUTUMN[3]);
  }
}
function lastHit(ctx, z, x, y, u, e, fade, time) {
  const w = z.w;
  const dir = z.dir ?? 1;
  const seed = (z.step ?? 0) * 13;
  const cy = y - 140;
  // the canopy lets go
  canopy(ctx, x, w, cy, 1 - S(u, 0, 0.3), 1 - S(u, 0, 0.35), time, seed, dir);
  // its leaves pour down in a gust, slanting the way it goes, then settle
  for (let i = 0; i < 20; i++) {
    const v = W(u, hash(i * 1.9 + seed) * 0.22, 0.72 + hash(i) * 0.25);
    if (v <= 0 || v >= 1) continue;
    const c = i % 3;
    aleaf(ctx, x + hash(i * 3.7 + seed) * w + dir * ease(v) * 40 + Math.sin(v * 8 + i) * 6, cy + easeIn(v) * (y - cy - 4), 9 + hash(i * 2) * 5, v * 8 * dir + i, v < 0.85 ? 1 : (1 - v) / 0.15, Math.cos(v * 10 + i), AUTUMN.slice(c, c + 4));
  }
  // the gust: soft curls of wind
  ctx.save();
  ctx.globalAlpha *= (1 - S(u, 0.3, 0.8)) * 0.55;
  for (let i = 0; i < 3; i++) {
    const v = W(u, i * 0.06, 0.55 + i * 0.06);
    if (v <= 0) continue;
    const sy = cy + 30 + i * 30;
    const x0 = dir > 0 ? x - 10 : x + w + 10;
    const len = w * ease(v);
    ctx.beginPath();
    ctx.moveTo(x0, sy);
    ctx.bezierCurveTo(x0 + dir * len * 0.4, sy - 8, x0 + dir * len * 0.7, sy + 12, x0 + dir * len, sy + 4);
    pen(ctx, IVORY[1], 1.6);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x0 + dir * len, sy - 1, 5, Math.PI * 0.5, dir > 0 ? Math.PI * 2.2 : -Math.PI * 1.2, dir < 0);
    ctx.stroke();
  }
  ctx.restore();
  // the floor: a bed of fallen leaves, then fading
  const bed = band(u, 0.3, 0.5, 0.75, 1);
  for (let i = 0; i < 9; i++) {
    const c = i % 3;
    aleaf(ctx, x + (i + 0.5) * (w / 9) + (hash(i + seed) - 0.5) * 8, y - 2 - hash(i * 3) * 2, 9, Math.PI / 2 + hash(i + seed) - 0.5, bed * 0.9, 1, AUTUMN.slice(c, c + 4));
  }
  for (let i = 0; i < 4; i++) {
    const v = W(u, 0.3 + i * 0.05, 0.9);
    if (v > 0 && v < 1) pollen(ctx, x + (i + 0.5) * (w / 4), y - 6 - ease(v) * 8, 3 + ease(v) * 3, (1 - v) * 0.5, AUTUMN);
  }
}

// ---------- Hush (alHush) ----------
// A ribbon of music: five soft staff lines curving round (x, y) as an ellipse r across, notes riding on it.
function staffRing(ctx, x, y, r, al, time, notes = 6, tilt = 0.34) {
  if (al <= 0.01 || r < 6) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  for (let i = 0; i < 5; i++) {
    const rr = r + (i - 2) * 3.2;
    ctx.beginPath();
    ctx.ellipse(x, y, rr, rr * tilt, 0, 0, TAU);
    pen(ctx, rgbaH(i === 2 ? IVORY[0] : IVORY[1], 0.75), i === 2 ? 1.2 : 0.8);
    ctx.stroke();
  }
  for (let i = 0; i < notes; i++) {
    const an = (i / notes) * TAU + time * 0.4;
    const nx = x + Math.cos(an) * r;
    if (nx < -20 || nx > VW + 20) continue;
    anote(ctx, nx, y + Math.sin(an) * r * tilt - 4, 10, 0, Math.sin(an) > 0 ? 1 : 0.6, i % 2 ? ROSE[1] : IVORY[0], i % 3 === 0);
  }
  ctx.restore();
}
function hushWarn(ctx, z, x, y, p, time) {
  // the room hushed: a soft veil coming down from the top
  ctx.save();
  ctx.globalAlpha *= 0.22 * S(p, 0, 0.5);
  const g = ctx.createLinearGradient(0, 0, 0, 360);
  g.addColorStop(0, rgbaH(MOSS[4], 0.9));
  g.addColorStop(1, rgbaH(MOSS[3], 0.2));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, VW, 360);
  ctx.restore();
  // the ribbon of music winding in round her, brighter as her note comes
  const wind = S(p, 0.05, 0.6);
  staffRing(ctx, x, y - 66, 78 - 16 * wind + 4 * Math.sin(time * 2), wind * (0.7 + 0.3 * S(p, 0.6, 1)), time, 7);
  // pale notes drifting down the room
  for (let i = 0; i < 8; i++) {
    const v = loop(time * 0.25 + hash(i * 2.3));
    anote(ctx, hash(i * 7.7) * VW, 20 + v * 200, 8, Math.sin(v * 5 + i) * 0.4, sinp(v) * 0.6 * S(p, 0.2, 0.6), IVORY[1], i % 2 === 0);
  }
  const last = S(p, 0.8, 1);
  glow(ctx, x, y - 70, 40 + 20 * last, IVORY[1], 0.3 + 0.3 * last);
  if (last > 0.01) cue(ctx, 'hush...', x, y - 150, 10, last, -0.04, INKG, IVORY[1]);
}
function hushHit(ctx, z, x, y, u, e, fade, time) {
  // her note goes out: a soft light from her, the ribbon of music rolling out to both walls, two more after it,
  // notes riding on them; notes falling like petals
  const fl = band(u, 0, 0.05, 0.1, 0.45);
  if (fl > 0.01) glow(ctx, x, y - 66, 110, IVORY[1], 0.3 * fl);
  for (let k = 0; k < 3; k++) {
    const v = W(u, k * 0.12, k * 0.12 + 0.75);
    if (v <= 0 || v >= 1) continue;
    staffRing(ctx, x, y - 66 + ease(v) * 30, 62 + ease(v) * 620, (1 - v) * (k ? 0.6 : 1), time, 10);
  }
  for (let i = 0; i < 14; i++) {
    const v = W(u, hash(i * 3.3) * 0.3, 0.7 + hash(i) * 0.3);
    if (v <= 0 || v >= 1) continue;
    anote(ctx, hash(i * 5.9) * VW + Math.sin(v * 6 + i) * 10, 10 + easeIn(v) * 260, 9, Math.sin(v * 5 + i) * 0.5, sinp(v), i % 2 ? IVORY[1] : ROSE[1], i % 3 === 0);
  }
}

// ---------- Sing Her to Sleep (alStone) ----------
// A round mossy river stone set in the floor (or a shelf), a music note carved on its face; lit (0..1) its note
// glows honey.
function noteStone(ctx, x, y, lit, al = 1, dark = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  // its moss-green body, its top catching the light
  ctx.beginPath();
  ctx.ellipse(x, y - 3, 17, 7.5, 0, 0, TAU);
  const g = ctx.createLinearGradient(0, y - 11, 0, y + 4);
  g.addColorStop(0, mix(0, 1, dark) > 0.5 ? '#9aa69c' : MOSS[1]);
  g.addColorStop(1, MOSS[3]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, INKG, 1.1);
  ctx.stroke();
  // a soft cushion of moss round its foot, a tiny leaf
  ctx.beginPath();
  ctx.ellipse(x - 11, y + 1, 6, 2.6, -0.2, 0, TAU);
  ctx.ellipse(x + 12, y + 1, 5, 2.2, 0.2, 0, TAU);
  ctx.fillStyle = LEAFC[2];
  ctx.fill();
  aleaf(ctx, x + 15, y - 4, 6, 0.9, 1, 1);
  // its face: the carved note, glowing as it's lit (dark as it dies)
  if (lit > 0.01 && dark < 0.99) glow(ctx, x, y - 4, 16, HONEY[1], 0.6 * lit * (1 - dark));
  anote(ctx, x - 1, y - 4, 9, -0.1, 0.9, dark > 0.5 ? '#6a7a70' : lit > 0.5 ? HONEY[3] : MOSS[4]);
  ctx.beginPath();
  ctx.ellipse(x - 6, y - 7, 5, 1.6, -0.2, 0, TAU);
  ctx.fillStyle = 'rgba(255,255,245,0.35)';
  ctx.fill();
  ctx.restore();
}
function stoneWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.8, 1);
  // the ring round it, filling as it comes to chime (a quiet one, then honey)
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.26, 0, 0, TAU);
  pen(ctx, rgbaH(IVORY[1], 0.35), 1.4);
  ctx.stroke();
  ctx.restore();
  floorRing(ctx, x, y, r, p, 1, HONEY, false);
  // the column of light: rising as it lights, brighter as it comes, breathing
  const up = ease(S(p, 0, 0.25));
  const hgt = 74 * up;
  const br = 0.35 + 0.35 * p + 0.15 * Math.sin(time * 5) * (0.4 + last);
  ctx.save();
  const cg = ctx.createLinearGradient(0, y - hgt, 0, y);
  cg.addColorStop(0, rgbaH(IVORY[1], 0));
  cg.addColorStop(0.5, rgbaH(HONEY[0], 0.28 * br));
  cg.addColorStop(1, rgbaH(HONEY[1], 0.55 * br));
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(x - r * 0.85, y);
  ctx.quadraticCurveTo(x - r * 0.7, y - hgt * 0.6, x - r * 0.5, y - hgt);
  ctx.lineTo(x + r * 0.5, y - hgt);
  ctx.quadraticCurveTo(x + r * 0.7, y - hgt * 0.6, x + r * 0.85, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  noteStone(ctx, x, y, 0.3 + 0.7 * p, 1);
  // little notes floating up in it
  for (let i = 0; i < 4; i++) {
    const v = loop(time * 0.55 + i / 4 + (z.x % 7) * 0.1);
    anote(ctx, x + Math.sin(v * 6 + i * 2) * r * 0.45, y - 8 - v * hgt * 0.9, 7, Math.sin(v * 4 + i) * 0.3, sinp(v) * up, i % 2 ? ROSE[1] : IVORY[0], i === 2);
  }
  // nearly time: bell-like rings and a beckoning arrow down onto it
  if (last > 0.01) for (const d of [0, 0.5]) {
    const v = loop(time * 2.6 + d);
    shock(ctx, x, y, r * (1 + v * 0.25), last * 0.55 * (1 - v), 1.2, HONEY[2], IVORY[1]);
  }
  chevron(ctx, x, y - hgt - 8 + Math.sin(time * 4) * 3, 8, Math.PI / 2, S(p, 0.15, 0.4) * 0.9, HONEY[3]);
}
function stoneHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  if (z.sung) {
    // it chimes: rings like a bell, the column flaring up then fading, notes flying, the line sung back floating up
    for (let k = 0; k < 3; k++) {
      const v = W(u, k * 0.08, k * 0.08 + 0.55);
      if (v > 0 && v < 1) shock(ctx, x, y - 4, 8 + ease(v) * r * 2.4, (1 - v) * (k ? 0.6 : 1), 2 * (1 - v) + 0.6, k % 2 ? ROSE[2] : HONEY[2], IVORY[1]);
    }
    const fl = 1 - S(u, 0.05, 0.5);
    if (fl > 0.01) {
      ctx.save();
      const cg = ctx.createLinearGradient(0, y - 110, 0, y);
      cg.addColorStop(0, rgbaH(IVORY[0], 0));
      cg.addColorStop(1, rgbaH(HONEY[0], 0.7 * fl));
      ctx.fillStyle = cg;
      ctx.fillRect(x - r * 0.6, y - 110, r * 1.2, 110);
      ctx.restore();
    }
    noteStone(ctx, x, y, 1 - S(u, 0.4, 1) * 0.7, 1 - S(u, 0.75, 1));
    for (let i = 0; i < 9; i++) {
      const v = W(u, 0.02 + hash(i * 2.3) * 0.08, 0.85);
      if (v <= 0 || v >= 1) continue;
      const an = -Math.PI * (0.15 + 0.7 * (i / 8));
      anote(ctx, x + Math.cos(an) * ease(v) * 46, y - 14 + Math.sin(an) * ease(v) * 60, 8 + hash(i) * 4, Math.sin(v * 6 + i) * 0.4, 1 - v, i % 2 ? ROSE[2] : HONEY[2], i % 3 === 0);
    }
    for (let i = 0; i < 2; i++) {
      const v = W(u, 0.1 + i * 0.1, 0.75 + i * 0.1);
      if (v > 0 && v < 1) heart(ctx, x + (i ? 12 : -12), y - 30 - ease(v) * 30, 7, sinp(v));
    }
    // the line they sang, floating up over it
    const tx = band(u, 0.05, 0.15, 0.75, 1);
    if (z.text && tx > 0.01) {
      ctx.save();
      ctx.globalAlpha *= tx;
      ctx.font = 'italic 600 12px Lora, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ty = y - 96 - ease(W(u, 0.05, 1)) * 14;
      ctx.lineJoin = 'round';
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = rgbaH(MOSS[4], 0.85);
      ctx.strokeText(z.text, x, ty);
      ctx.fillStyle = IVORY[1];
      ctx.fillText(z.text, x, ty);
      ctx.restore();
    }
    return;
  }
  // missed: the light snaps shut down into the stone, its note goes dark, a small sigh of grey-green
  const shut = 1 - S(u, 0, 0.18);
  if (shut > 0.01) {
    const hgt = 74 * shut;
    ctx.save();
    const cg = ctx.createLinearGradient(0, y - hgt, 0, y);
    cg.addColorStop(0, rgbaH(IVORY[1], 0));
    cg.addColorStop(1, rgbaH(HONEY[1], 0.45 * shut));
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(x - r * 0.85, y);
    ctx.quadraticCurveTo(x - r * 0.7, y - hgt * 0.6, x - r * 0.4 * shut, y - hgt);
    ctx.lineTo(x + r * 0.4 * shut, y - hgt);
    ctx.quadraticCurveTo(x + r * 0.7, y - hgt * 0.6, x + r * 0.85, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  noteStone(ctx, x, y, 0.2 * shut, 1 - S(u, 0.7, 1), S(u, 0.1, 0.3));
  for (let i = 0; i < 4; i++) {
    const v = W(u, 0.08 + i * 0.05, 0.8);
    if (v > 0 && v < 1) pollen(ctx, x + (i - 1.5) * 7, y - 8 - ease(v) * 16, 3 + ease(v) * 3, (1 - v) * 0.5, ['#dfe6e0', '#a8b8ae', '#7a8a80']);
  }
}

export const AL_FX = {
  alPat: { warn: patWarn, hit: patHit },
  alSeed: { warn: seedWarn, hit: seedHit },
  alLeaf: { warn: leafWarn, hit: leafHit },
  alNote: { warn: noteWarn, hit: noteHit },
  alRing: { warn: ringWarn, hit: ringHit },
  alRoot: { warn: rootWarn, hit: rootHit },
  alBramble: { warn: brambleWarn, hit: brambleHit },
  alEmbrace: { warn: embraceWarn, hit: embraceHit },
  alLast: { warn: lastWarn, hit: lastHit },
  alHush: { warn: hushWarn, hit: hushHit },
  alStone: { warn: stoneWarn, hit: stoneHit },
};
// How long each landing plays (s): world/bossfight.js LOOK_HOLD has the same.
export const AL_HOLD = { alPat: 1.1, alSeed: 1.1, alLeaf: 1, alNote: 1.3, alRing: 1.1, alRoot: 1, alBramble: 0.7, alEmbrace: 1.5, alLast: 0.9, alHush: 1.4, alStone: 1.6 };
export const AL_OWN_WARN = Object.keys(AL_FX);
export { seedPod, aleaf, anote, heart, sparkle as alSparkle };
