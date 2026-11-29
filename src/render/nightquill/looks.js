// Warden Nightquill's cast looks (2026-11-30, world/nightquill.js): each telegraph drawn whole in her own look
// (no plain floor marker under it: render/bossfx.js OWN_WARN) while its cast winds up (`warn`, p 0..1 through
// the warning), and in place of the plain flash as it lands (`hit`, u 0..1 over its hold). Her long night of the
// watch in her colours: lantern gold, midnight blue and the moon's pale lilac, owl umber and cream, soft
// feathers. Built like Lady Chanterelle's (the player: "the effects needs to be heavily detailed and have a lot
// of frames, and a lot of transitions animations"), then redrawn heavier (2026-11-30, the player: "heavy redraw
// the effects to be very detailed"): every painter in detail (barred, barbed feathers with lit shafts; a
// filigree lantern with panes, a layered flame and embers; a carved crook with a ribbon and a moon charm; owl
// eyes in feathered discs with fibred irises; an owl's silhouette with fingered primaries; smoke and mist as
// layered clouds), and every look in many overlapping stages, each eased into the next, never a cut; dozens
// of bits on their own seeds and moments; positions never rounded.
//   nqHook     Crook Hook (the tank): a moonlit ring traced round the tank, crescents set into it, her crook
//              swinging over it like a pendulum, its lantern on its chain; landing, it hooks down: a crescent
//              smear, a flash, a moon pressed into the floor, cracks of light, feathers flung
//   nqSweep    Lantern Sweep (a side): her lantern's light cone washing out over the floor, its bright edge
//              sweeping again and again, chevrons running the way it goes; landing, a great arc of light
//              rolls out to the wall, heat shimmering behind it, embers rising
//   nqGaze     Who Goes There? (everyone): the room dims, two great owl eyes in feathered discs open over it,
//              their irises searching; landing, the eyes flare: rays, rings of amber light, then they shut
//   nqFeather  Feather Flurry (spots): a great feather drifting down over each spot, air curling under it,
//              its shadow growing; landing, it bursts in a poof of down
//   nqPool     Curfew's pools of light (safe): a little lantern set on the floor, its rays and warm pool, its
//              starred ring, motes spiralling; guttering at the last, a curl of smoke
//   nqDark     Curfew's dark (between the pools): cold indigo smoke rolling along the floor, faint stars in
//              it, a chill pulse each beat drawing lilac motes up out of it
//   nqSwoopLo  Silent Swoop, low (jump): a great owl's shadow skimming the floor; landing, she rushes past
//              in a blur, the wake curling behind her
//   nqSwoopHi  Silent Swoop, high (stay down): wings overhead, their shadow on the floor, the gust high up
//   nqBeam     Night Rounds (the beam): her lantern's beam searching down onto the floor; landing, Spotted!
//   nqHoo      Forty Winks (everyone): z's, a dream bubble and a little moon circling her as she dozes;
//              landing, the bubble pops and HOO! rings and gusts blow out both ways
//   nqYawn     Contagious Yawn (outside her glow): her lantern's glow a starred gold ring, lilac drowse
//              clouds rising round it; landing, a wave of sleepy mist rolls out over the room
//   nqLast     Last Light (all but the lantern): her lantern planted mid-room on her crook, walls of night
//              smoke creeping in from both sides; landing, they close on the light, which flares and holds
import { glow, pen, sparkle, ell, hash, clamp, TAU, mix, dust, cue } from '../marigold/fx.js';
import { fxWin as W, fxStage as S, fxBand as band, streak, shock, burst, wisp, letters, rgbaH, fxEase as ease, fxEaseIn as easeIn, fxSpringy as springy, mote } from '../chanterelle/looks.js';

const GOLD = ['#fff6d4', '#ffe08a', '#ffbe55', '#e08a2a', '#8a4e14'];
const NIGHT = ['#e8e4ff', '#a8a0e0', '#5a5498', '#2e2a5a', '#16142e'];
const UMBER = ['#fbf2e2', '#e0c49a', '#a8784a', '#6e4a2c', '#3e2a1a'];
const LILAC = ['#f6eaff', '#d8c0f4', '#a888d8', '#6a4a9a'];
// soft inks (never near-black)
const FINK = '#6a4a30';
const BINK = '#8a4e14';
// cloud palettes: shadow, body, light, rim
const SMOKE = ['#16142e', '#2e2a5a', '#4a4486', '#8a84c8'];
const MIST = ['#8a6ab8', '#b49ae0', '#dcc8f6', '#f6eaff'];
const CREAMY = ['#e8d6bc', '#f6ecdc', '#fffaf0', '#ffffff'];
const sinp = (v) => Math.sin(Math.PI * clamp(v, 0, 1));
const loop = (v) => ((v % 1) + 1) % 1;

// ---------- Painters ----------
// A soft owl feather: a slender vane curving off its shaft (narrow on its leading edge, broad on its trailing
// edge, a soft round tip), cream into umber; big ones in detail: faint bars, fine barbs, a fluff of after-
// feather at the quill (small ones stay plain: barred little feathers read as bugs); s its length, ang its
// turn, flip its turn over (its underside paler).
function feather(ctx, x, y, s, ang, al = 1, flip = 1) {
  if (al <= 0.01 || s <= 0.3) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(Math.max(0.2, Math.abs(flip)), 1);
  const back = flip < 0;
  const big = s >= 14;
  const bend = s * 0.07;
  // the shaft's curve: x along it at height yy
  const sx = (yy) => bend * (1 - ((yy / s + 0.5) - 0.5) ** 2 * 4);
  const vane = () => {
    ctx.beginPath();
    ctx.moveTo(sx(-s * 0.5), -s * 0.5);
    ctx.bezierCurveTo(s * 0.26 + bend, -s * 0.42, s * 0.24 + bend, s * 0.12, s * 0.05, s * 0.4);
    ctx.lineTo(-s * 0.03, s * 0.4);
    ctx.bezierCurveTo(-s * 0.12 + bend, s * 0.1, -s * 0.13 + bend, -s * 0.36, sx(-s * 0.5), -s * 0.5);
    ctx.closePath();
  };
  vane();
  const g = ctx.createLinearGradient(0, -s * 0.5, 0, s * 0.45);
  g.addColorStop(0, back ? '#fffaf0' : UMBER[0]);
  g.addColorStop(0.35, back ? UMBER[0] : UMBER[1]);
  g.addColorStop(1, back ? UMBER[1] : UMBER[2]);
  ctx.fillStyle = g;
  ctx.fill();
  pen(ctx, rgbaH(FINK, 0.75), Math.max(0.35, s * 0.035));
  ctx.stroke();
  if (big) {
    ctx.save();
    vane();
    ctx.clip();
    // faint soft bars across its trailing side
    for (const v of [-0.22, 0.0, 0.2]) {
      ctx.beginPath();
      ctx.moveTo(bend, v * s);
      ctx.quadraticCurveTo(s * 0.16 + bend, v * s - s * 0.03, s * 0.3 + bend, v * s - s * 0.1);
      pen(ctx, rgbaH(UMBER[3], back ? 0.12 : 0.22), s * 0.06);
      ctx.stroke();
    }
    // fine barbs angled off the shaft toward the tip
    pen(ctx, 'rgba(255,246,228,0.35)', Math.max(0.25, s * 0.012));
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const yy = -s * 0.36 + (i / 8) * s * 0.7;
      ctx.moveTo(sx(yy), yy);
      ctx.quadraticCurveTo(sx(yy) + s * 0.1, yy - s * 0.03, sx(yy) + s * 0.26, yy - s * 0.12);
      ctx.moveTo(sx(yy), yy);
      ctx.lineTo(sx(yy) - s * 0.12, yy - s * 0.08);
    }
    ctx.stroke();
    // a sheen down its leading edge
    const sg = ctx.createLinearGradient(-s * 0.12, 0, s * 0.05, 0);
    sg.addColorStop(0, 'rgba(255,250,240,0.4)');
    sg.addColorStop(1, 'rgba(255,250,240,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-s * 0.15, -s * 0.5, s * 0.2, s);
    ctx.restore();
    // the after-feather fluff at its quill
    pen(ctx, 'rgba(251,242,226,0.7)', Math.max(0.3, s * 0.022));
    ctx.beginPath();
    for (const [dx, dy] of [[-0.12, 0.3], [-0.08, 0.36], [0.14, 0.28], [0.1, 0.35]]) {
      ctx.moveTo(sx(s * 0.38), s * 0.38);
      ctx.quadraticCurveTo(dx * s * 0.5 + bend * 0.3, (dy + 0.06) * s, dx * s, dy * s);
    }
    ctx.stroke();
  }
  // the shaft: tapered, lit, curving with the vane
  ctx.beginPath();
  ctx.moveTo(sx(s * 0.5) - s * 0.02, s * 0.5);
  ctx.quadraticCurveTo(bend * 1.2 - s * 0.008, 0, sx(-s * 0.46), -s * 0.46);
  ctx.quadraticCurveTo(bend * 1.2 + s * 0.008, 0, sx(s * 0.5) + s * 0.02, s * 0.5);
  ctx.closePath();
  ctx.fillStyle = back ? UMBER[2] : 'rgba(255,250,240,0.95)';
  ctx.fill();
  ctx.restore();
}
// A puff of soft down: a soft glow, layered cream rounds, a fuzzy rim of small pale rounds (no strands, no
// heart: strands on a round read as legs); spin turns its fuzz.
function down(ctx, x, y, r, al, spin = 0) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, r * 2, '#fff6e8', 0.35);
  ctx.fillStyle = 'rgba(251,242,226,0.45)';
  ctx.beginPath();
  for (let i = 0; i < 9; i++) {
    const an = (i / 9) * TAU + spin;
    const px = x + Math.cos(an) * r * 0.85;
    const py = y + Math.sin(an) * r * 0.75;
    ctx.moveTo(px + r * 0.36, py);
    ctx.ellipse(px, py, r * 0.36, r * 0.32, 0, 0, TAU);
  }
  ctx.fill();
  for (const [dx, dy, k, c] of [[0, 0.06, 0.86, rgbaH(UMBER[1], 0.85)], [-0.06, -0.06, 0.7, rgbaH(UMBER[0], 0.9)]]) {
    ell(ctx, x + dx * r, y + dy * r, r * k, r * k * 0.9);
    ctx.fillStyle = c;
    ctx.fill();
  }
  ctx.restore();
}
// Soft rays fanning out round (x, y), r0 to r1, n of them (lengths varied), w their width at the root.
function rays(ctx, x, y, r0, r1, n, al, col, rot = 0, w = 4) {
  if (al <= 0.01 || r1 <= r0) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(rot);
  const g = ctx.createRadialGradient(0, 0, r0, 0, 0, r1);
  g.addColorStop(0, rgbaH(col, 0.75));
  g.addColorStop(0.6, rgbaH(col, 0.25));
  g.addColorStop(1, rgbaH(col, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  const dw = w / Math.max(1, r0) / 2;
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU;
    const L = r0 + (r1 - r0) * (0.6 + 0.4 * hash(i * 3.7));
    ctx.moveTo(Math.cos(an - dw) * r0, Math.sin(an - dw) * r0);
    ctx.lineTo(Math.cos(an) * L, Math.sin(an) * L);
    ctx.lineTo(Math.cos(an + dw) * r0, Math.sin(an + dw) * r0);
  }
  ctx.fill();
  ctx.restore();
}
// A soft round five-pointed star with a glow.
function star(ctx, x, y, r, al, col = GOLD[0], rot = 0) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, r * 2.2, col, 0.4);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const an = -Math.PI / 2 + (i / 10) * TAU;
    const rr = i % 2 ? r * 0.46 : r;
    if (i === 0) ctx.moveTo(Math.cos(an) * rr, Math.sin(an) * rr);
    else ctx.lineTo(Math.cos(an) * rr, Math.sin(an) * rr);
  }
  ctx.closePath();
  ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.3;
  ctx.strokeStyle = col;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.restore();
}
// A crescent moon, its hollow facing right before rot.
function moon(ctx, x, y, r, al, col = GOLD[1], rot = 0, ink = BINK) {
  if (al <= 0.01 || r <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, r * 2, col, 0.35);
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(r * 0.2, -r);
  ctx.bezierCurveTo(-r * 1.25, -r * 1.05, -r * 1.25, r * 1.05, r * 0.2, r);
  ctx.bezierCurveTo(-r * 0.55, r * 0.72, -r * 0.55, -r * 0.72, r * 0.2, -r);
  ctx.closePath();
  pen(ctx, ink, Math.max(0.4, r * 0.16));
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-r * 0.2, -r * 0.7);
  ctx.quadraticCurveTo(-r * 0.75, 0, -r * 0.2, r * 0.7);
  pen(ctx, 'rgba(255,255,250,0.7)', Math.max(0.3, r * 0.12));
  ctx.stroke();
  ctx.restore();
}
// An ember: a small glowing teardrop, its tail trailing behind it (ang its heading).
function ember(ctx, x, y, s, al, ang = -Math.PI / 2) {
  if (al <= 0.01 || s <= 0.1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, s * 3, GOLD[2], 0.5);
  ctx.translate(x, y);
  ctx.rotate(ang + Math.PI / 2);
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.quadraticCurveTo(s, 0, 0, s * 2.4);
  ctx.quadraticCurveTo(-s, 0, 0, -s);
  ctx.fillStyle = GOLD[1];
  ctx.fill();
  ell(ctx, 0, -s * 0.1, s * 0.5, s * 0.5);
  ctx.fillStyle = '#fffbe8';
  ctx.fill();
  ctx.restore();
}
// A soft cloud of layered lobes (smoke, mist, a poof of down): its shadow, body and lit tops, a rim.
function cloud(ctx, x, y, r, al, pal, seed = 0, sy = 1) {
  if (al <= 0.01 || r <= 0.3) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  if (sy !== 1) {
    ctx.translate(x, y);
    ctx.scale(1, sy);
    ctx.translate(-x, -y);
  }
  const base = ctx.globalAlpha;
  const lobes = [[-0.56, 0.16, 0.54], [0.52, 0.14, 0.56], [0, 0.06, 0.8], [-0.3, -0.26, 0.54], [0.3, -0.22, 0.5], [0.04, -0.44, 0.42]];
  const J = (i) => 0.85 + 0.3 * hash(seed * 7.3 + i * 1.9);
  for (let pass = 0; pass < 3; pass++) {
    ctx.globalAlpha = base * [0.8, 1, 0.55][pass];
    ctx.fillStyle = pal[pass];
    ctx.beginPath();
    for (let i = 0; i < lobes.length; i++) {
      const [dx, dy, k] = lobes[i];
      if (pass === 2 && dy > 0.1) continue;
      const rr = r * k * J(i) * (pass === 2 ? 0.74 : pass === 1 ? 0.92 : 1);
      const oy = pass === 0 ? r * 0.1 : pass === 2 ? -r * 0.12 : 0;
      ctx.moveTo(x + dx * r + rr, y + dy * r + oy);
      ctx.ellipse(x + dx * r, y + dy * r + oy, rr, rr * 0.86, 0, 0, TAU);
    }
    ctx.fill();
  }
  ctx.globalAlpha = base;
  pen(ctx, rgbaH(pal[3], 0.4), Math.max(0.4, r * 0.05));
  ctx.beginPath();
  for (const i of [3, 4, 5]) {
    const [dx, dy, k] = lobes[i];
    const rr = r * k * J(i) * 0.9;
    ctx.moveTo(x + dx * r + Math.cos(-2.5) * rr, y + dy * r + Math.sin(-2.5) * rr * 0.86);
    ctx.ellipse(x + dx * r, y + dy * r, rr, rr * 0.86, 0, -2.5, -0.8);
  }
  ctx.stroke();
  ctx.restore();
}
// A little ribbon bow (midnight blue), its two tails fluttering (time).
function bow(ctx, x, y, s, time, al = 1, col = NIGHT[2]) {
  if (al <= 0.01 || s <= 0.2) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const fl = Math.sin(time * 4 + sd) * s * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.bezierCurveTo(sd * s * 0.6, s * 1.2, sd * s * 0.2 + fl, s * 2, sd * s * 0.7 + fl, s * 2.8);
    pen(ctx, NIGHT[3], s * 0.62);
    ctx.stroke();
    pen(ctx, col, s * 0.4);
    ctx.stroke();
  }
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(sd * s * 0.75, -s * 0.05, s * 0.78, s * 0.48, sd * 0.25, 0, TAU);
    pen(ctx, NIGHT[3], s * 0.2);
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.fill();
    ell(ctx, sd * s * 0.75, -s * 0.2, s * 0.4, s * 0.16);
    ctx.fillStyle = rgbaH(NIGHT[1], 0.6);
    ctx.fill();
  }
  ell(ctx, 0, 0, s * 0.32, s * 0.38);
  ctx.fillStyle = NIGHT[1];
  ctx.fill();
  ctx.restore();
}
// A chain of little brass links from (x0, y0) to (x1, y1).
function chain(ctx, x0, y0, x1, y1, link, al = 1) {
  if (al <= 0.01) return;
  const L = Math.hypot(x1 - x0, y1 - y0);
  const n = Math.max(2, Math.round(L / link));
  const an = Math.atan2(y1 - y0, x1 - x0);
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    ctx.beginPath();
    ctx.ellipse(mix(x0, x1, k), mix(y0, y1, k), link * 0.6, link * (i % 2 ? 0.18 : 0.32), an, 0, TAU);
    pen(ctx, i % 2 ? GOLD[3] : GOLD[2], Math.max(0.5, link * 0.2));
    ctx.stroke();
  }
  ctx.restore();
}
// Her lantern in detail: a filigree dome with a ring and finial, four panes of warm glass in a brass frame
// (a glint on the glass), a layered flame (orange, gold, a white heart), a footed base; soft rays and its halo
// when lit; lit by `lit` (0..1+); on (x, y) its foot.
function lantern(ctx, x, y, s, lit, al = 1, time = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const L = Math.max(0, lit);
  const L1 = Math.min(1, L);
  const fl = 0.85 + 0.15 * Math.sin(time * 13) + 0.05 * Math.sin(time * 31);
  const fy = y - s * 1.1;
  glow(ctx, x, fy, s * 6 * Math.max(0.3, L), GOLD[2], 0.42 * L * fl);
  if (L > 0.45 && s > 3) rays(ctx, x, fy, s * 1.1, s * (4.6 + L * 1.4), 10, (L - 0.45) * 0.4 * fl, GOLD[1], time * 0.15, s * 0.6);
  ctx.translate(x, y);
  // the glass: four panes, tapering down
  const glass = () => {
    ctx.beginPath();
    ctx.moveTo(-s * 0.74, -s * 1.86);
    ctx.lineTo(s * 0.74, -s * 1.86);
    ctx.lineTo(s * 0.62, -s * 0.36);
    ctx.lineTo(-s * 0.62, -s * 0.36);
    ctx.closePath();
  };
  glass();
  const g = ctx.createRadialGradient(0, -s * 1.1, 0, 0, -s * 1.1, s * 1.1);
  g.addColorStop(0, `rgba(255,250,224,${0.55 + 0.45 * L1})`);
  g.addColorStop(0.6, `rgba(255,210,120,${0.4 + 0.4 * L1})`);
  g.addColorStop(1, `rgba(200,120,40,${0.35 + 0.3 * L1})`);
  ctx.fillStyle = g;
  ctx.fill();
  // the flame: layered, swaying
  const sw = Math.sin(time * 9) * s * 0.06;
  const fh = s * 0.55 * fl * (0.6 + 0.4 * L1);
  for (const [k, c] of [[1, `rgba(240,140,50,${0.55 + 0.4 * L1})`], [0.7, `rgba(255,214,110,${0.6 + 0.4 * L1})`], [0.38, 'rgba(255,253,240,0.95)']]) {
    ctx.beginPath();
    ctx.moveTo(sw * 1.6, -s * 1.0 - fh * k * 1.2);
    ctx.bezierCurveTo(s * 0.3 * k, -s * 1.0 - fh * k * 0.3, s * 0.24 * k, -s * 0.72, 0, -s * 0.7);
    ctx.bezierCurveTo(-s * 0.24 * k, -s * 0.72, -s * 0.3 * k, -s * 1.0 - fh * k * 0.3, sw * 1.6, -s * 1.0 - fh * k * 1.2);
    ctx.fillStyle = c;
    ctx.fill();
  }
  // the wick's cup
  ell(ctx, 0, -s * 0.62, s * 0.22, s * 0.08);
  ctx.fillStyle = GOLD[3];
  ctx.fill();
  // the glint on the glass
  ctx.save();
  glass();
  ctx.clip();
  pen(ctx, 'rgba(255,255,250,0.55)', Math.max(0.4, s * 0.12));
  ctx.beginPath();
  ctx.moveTo(-s * 0.56, -s * 1.7);
  ctx.lineTo(-s * 0.44, -s * 0.6);
  ctx.stroke();
  pen(ctx, 'rgba(255,255,250,0.3)', Math.max(0.3, s * 0.06));
  ctx.beginPath();
  ctx.moveTo(-s * 0.36, -s * 1.74);
  ctx.lineTo(-s * 0.3, -s * 1.3);
  ctx.stroke();
  ctx.restore();
  // the frame: its outline and posts
  pen(ctx, BINK, Math.max(0.5, s * 0.13));
  glass();
  ctx.stroke();
  pen(ctx, GOLD[3], Math.max(0.35, s * 0.09));
  ctx.beginPath();
  for (const k of [-0.24, 0.24]) {
    ctx.moveTo(k * s * 1.02, -s * 1.84);
    ctx.lineTo(k * s * 0.86, -s * 0.38);
  }
  ctx.stroke();
  // the base: a band on two little feet
  ctx.beginPath();
  ctx.roundRect(-s * 0.82, -s * 0.42, s * 1.64, s * 0.34, s * 0.14);
  ctx.fillStyle = GOLD[3];
  ctx.fill();
  pen(ctx, BINK, Math.max(0.4, s * 0.08));
  ctx.stroke();
  for (const sd of [-1, 1]) {
    ell(ctx, sd * s * 0.56, -s * 0.06, s * 0.2, s * 0.1);
    ctx.fillStyle = GOLD[4];
    ctx.fill();
  }
  pen(ctx, 'rgba(255,240,200,0.7)', Math.max(0.3, s * 0.06));
  ctx.beginPath();
  ctx.moveTo(-s * 0.66, -s * 0.36);
  ctx.lineTo(s * 0.5, -s * 0.36);
  ctx.stroke();
  // the dome: a ridged band, the filigree dome with a little crescent set in it, the finial and the ring
  ctx.beginPath();
  ctx.roundRect(-s * 0.9, -s * 2.16, s * 1.8, s * 0.34, s * 0.14);
  ctx.fillStyle = GOLD[3];
  ctx.fill();
  pen(ctx, BINK, Math.max(0.4, s * 0.08));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-s * 0.78, -s * 2.14);
  ctx.quadraticCurveTo(-s * 0.7, -s * 2.86, 0, -s * 2.94);
  ctx.quadraticCurveTo(s * 0.7, -s * 2.86, s * 0.78, -s * 2.14);
  ctx.closePath();
  const dg = ctx.createLinearGradient(-s, 0, s, 0);
  dg.addColorStop(0, GOLD[1]);
  dg.addColorStop(0.45, GOLD[2]);
  dg.addColorStop(1, GOLD[3]);
  ctx.fillStyle = dg;
  ctx.fill();
  ctx.stroke();
  if (s > 3) {
    pen(ctx, rgbaH(GOLD[4], 0.6), Math.max(0.3, s * 0.05));
    ctx.beginPath();
    for (const k of [-0.42, 0, 0.42]) {
      ctx.moveTo(k * s * 1.4, -s * 2.16);
      ctx.quadraticCurveTo(k * s * 0.9, -s * 2.6, k * s * 0.3, -s * 2.9);
    }
    ctx.stroke();
    moon(ctx, s * 0.06, -s * 2.48, s * 0.17, 0.9 * Math.min(1, 0.4 + L), '#fff6d4', 0.3, BINK);
  }
  ell(ctx, 0, -s * 3.02, s * 0.16, s * 0.16);
  ctx.fillStyle = GOLD[2];
  ctx.fill();
  pen(ctx, GOLD[3], Math.max(0.4, s * 0.1));
  ctx.beginPath();
  ctx.arc(0, -s * 3.32, s * 0.3, 0, TAU);
  ctx.stroke();
  ctx.restore();
}
// Her crook in detail: a walnut shaft (its grain, a brass ferrule and carved rings), curling over into its
// hook; a midnight ribbon tied below the hook, a little moon charm hanging off its tip; drawn with its hook
// at (x, y), turned ang.
function crook(ctx, x, y, s, ang, al = 1, time = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.lineCap = 'round';
  const path = () => {
    ctx.beginPath();
    ctx.moveTo(0, s * 6);
    ctx.lineTo(0, 0);
    ctx.bezierCurveTo(0, -s * 1.2, s * 1.6, -s * 1.6, s * 1.7, -s * 0.4);
    ctx.quadraticCurveTo(s * 1.7, s * 0.2, s * 1.2, s * 0.4);
  };
  path();
  pen(ctx, '#4e3018', s * 0.44);
  ctx.stroke();
  path();
  pen(ctx, '#a8743e', s * 0.3);
  ctx.stroke();
  path();
  pen(ctx, '#c8955a', s * 0.17);
  ctx.stroke();
  // the grain: thin dark runs along the shaft
  pen(ctx, 'rgba(90,54,26,0.55)', Math.max(0.3, s * 0.035));
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const y0 = s * (0.6 + i * 1.05);
    const dx = (i % 2 ? 1 : -1) * s * 0.07;
    ctx.moveTo(dx, y0);
    ctx.quadraticCurveTo(dx * 1.6, y0 + s * 0.35, dx * 0.6, y0 + s * 0.7);
  }
  ctx.moveTo(s * 0.2, -s * 0.7);
  ctx.quadraticCurveTo(s * 0.9, -s * 1.25, s * 1.5, -s * 0.8);
  ctx.stroke();
  path();
  pen(ctx, 'rgba(255,236,190,0.55)', s * 0.06);
  ctx.stroke();
  // the carved rings and the brass ferrule
  for (const [yy, c, h] of [[s * 0.55, GOLD[3], 0.18], [s * 0.85, '#6e4424', 0.1], [s * 1.05, '#6e4424', 0.1]]) {
    ctx.beginPath();
    ctx.roundRect(-s * 0.25, yy - s * h, s * 0.5, s * h * 2, s * 0.06);
    ctx.fillStyle = c;
    ctx.fill();
  }
  pen(ctx, 'rgba(255,240,200,0.7)', Math.max(0.3, s * 0.05));
  ctx.beginPath();
  ctx.moveTo(-s * 0.12, s * 0.42);
  ctx.lineTo(-s * 0.12, s * 0.68);
  ctx.stroke();
  // the moon charm swinging off the hook's tip
  const sw = Math.sin(time * 3.1) * 0.35 - ang * 0.5;
  const cx = s * 1.2 + Math.sin(sw) * s * 0.9;
  const cy = s * 0.4 + Math.cos(sw) * s * 0.9;
  pen(ctx, rgbaH(GOLD[1], 0.8), Math.max(0.3, s * 0.05));
  ctx.beginPath();
  ctx.moveTo(s * 1.2, s * 0.4);
  ctx.lineTo(cx, cy);
  ctx.stroke();
  moon(ctx, cx, cy + s * 0.3, s * 0.32, 1, GOLD[1], -sw + 0.5, BINK);
  // the ribbon
  bow(ctx, 0, s * 1.3, s * 0.42, time, 1);
  ctx.restore();
}
// A big owl eye in its feathered facial disc (the gaze over the room): opened by `open` (0..1; shut, a soft
// lash line), its amber iris fibred, ringed and caught with light, the pupil narrowing as it glares (glint);
// look -1..1 turns it.
function bigEye(ctx, x, y, r, open, al, glint, look = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  // the facial disc: soft feathers round it, cream into umber
  const dr = r * 1.55;
  ctx.save();
  ctx.translate(x, y);
  const dg = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, dr);
  dg.addColorStop(0, rgbaH(UMBER[1], 0.7));
  dg.addColorStop(0.7, rgbaH(UMBER[2], 0.45));
  dg.addColorStop(1, rgbaH(UMBER[3], 0));
  ctx.fillStyle = dg;
  ctx.beginPath();
  ctx.ellipse(0, 0, dr, dr * 0.94, 0, 0, TAU);
  ctx.fill();
  for (const [c, off, wk] of [[rgbaH(UMBER[3], 0.5), 0, 0.07], [rgbaH(UMBER[0], 0.6), 0.5, 0.045]]) {
    pen(ctx, c, r * wk);
    ctx.beginPath();
    for (let i = 0; i < 26; i++) {
      const an = ((i + off) / 26) * TAU;
      const r0 = r * 1.04;
      const r1 = dr * (0.86 + 0.12 * hash(i * 2.3 + off));
      const rm = (r0 + r1) / 2;
      ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0 * 0.94);
      ctx.quadraticCurveTo(Math.cos(an + 0.08) * rm, Math.sin(an + 0.08) * rm * 0.94, Math.cos(an + 0.04) * r1, Math.sin(an + 0.04) * r1 * 0.94);
    }
    ctx.stroke();
  }
  ctx.restore();
  glow(ctx, x, y, r * 2, GOLD[2], 0.2 + 0.45 * glint);
  if (open <= 0.02) {
    // shut: a soft lash line, curved down
    ctx.beginPath();
    ctx.moveTo(x - r * 0.9, y);
    ctx.quadraticCurveTo(x, y + r * 0.32, x + r * 0.9, y);
    pen(ctx, '#5a3a26', Math.max(1, r * 0.1));
    ctx.stroke();
    ctx.beginPath();
    for (const k of [-0.5, 0, 0.5]) {
      ctx.moveTo(x + k * r * 0.8, y + r * 0.14 * (1 - k * k));
      ctx.lineTo(x + k * r * 0.95, y + r * 0.34);
    }
    pen(ctx, '#5a3a26', Math.max(0.7, r * 0.06));
    ctx.stroke();
    ctx.restore();
    return;
  }
  const h = r * 0.84 * open;
  const lid = () => {
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.bezierCurveTo(x - r * 0.62, y - h * 1.22, x + r * 0.62, y - h * 1.22, x + r, y);
    ctx.bezierCurveTo(x + r * 0.62, y + h * 1.12, x - r * 0.62, y + h * 1.12, x - r, y);
    ctx.closePath();
  };
  lid();
  ctx.fillStyle = '#3a2210';
  ctx.fill();
  ctx.save();
  lid();
  ctx.clip();
  const ix = x + look * r * 0.18;
  const ir = r * 0.7;
  const g = ctx.createRadialGradient(ix, y - r * 0.08, 0, ix, y, ir);
  g.addColorStop(0, '#3a1c04');
  g.addColorStop(0.32, '#b87812');
  g.addColorStop(0.72, '#ffbe40');
  g.addColorStop(0.92, '#ffe680');
  g.addColorStop(1, '#a86a10');
  ell(ctx, ix, y, ir, ir);
  ctx.fillStyle = g;
  ctx.fill();
  // the iris' fibres
  const pr = r * (0.3 - 0.12 * clamp(glint, 0, 1));
  for (const [c, off] of [['rgba(255,244,190,0.38)', 0], ['rgba(120,64,8,0.35)', 0.5]]) {
    pen(ctx, c, Math.max(0.4, r * 0.035));
    ctx.beginPath();
    for (let i = 0; i < 22; i++) {
      const an = ((i + off) / 22) * TAU;
      ctx.moveTo(ix + Math.cos(an) * pr * 1.1, y + Math.sin(an) * pr * 1.1);
      ctx.lineTo(ix + Math.cos(an + 0.05) * ir * 0.92, y + Math.sin(an + 0.05) * ir * 0.92);
    }
    ctx.stroke();
  }
  ell(ctx, ix, y, ir, ir);
  pen(ctx, 'rgba(110,60,10,0.7)', Math.max(0.6, r * 0.05));
  ctx.stroke();
  ell(ctx, ix, y, pr, pr * 1.06);
  ctx.fillStyle = '#1e1006';
  ctx.fill();
  ell(ctx, ix - r * 0.24, y - r * 0.26, r * 0.15, r * 0.15);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ell(ctx, ix + r * 0.22, y + r * 0.2, r * 0.065, r * 0.065);
  ctx.fill();
  // the upper lid's shadow over it
  const sg = ctx.createLinearGradient(0, y - h * 1.0, 0, y - h * 0.3);
  sg.addColorStop(0, 'rgba(60,30,10,0.55)');
  sg.addColorStop(1, 'rgba(60,30,10,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(x - r, y - h * 1.2, r * 2, h);
  ctx.restore();
  lid();
  pen(ctx, '#5a3a26', Math.max(1, r * 0.08));
  ctx.stroke();
  // the upper lid's rim, heavier, a few lash feathers; the lower rim lit
  ctx.beginPath();
  ctx.moveTo(x - r, y);
  ctx.bezierCurveTo(x - r * 0.62, y - h * 1.22, x + r * 0.62, y - h * 1.22, x + r, y);
  pen(ctx, '#5a3a26', Math.max(1.4, r * 0.13));
  ctx.stroke();
  ctx.beginPath();
  for (const k of [-0.7, -0.35, 0, 0.35, 0.7]) {
    const lx = x + k * r * 0.86;
    const ly = y - h * 0.92 * (1 - k * k * 0.75);
    ctx.moveTo(lx, ly);
    ctx.quadraticCurveTo(lx + k * r * 0.12, ly - r * 0.16, lx + k * r * 0.28, ly - r * 0.24);
  }
  pen(ctx, '#5a3a26', Math.max(0.8, r * 0.06));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - r * 0.6, y + h * 0.86);
  ctx.quadraticCurveTo(x, y + h * 1.0, x + r * 0.6, y + h * 0.86);
  pen(ctx, 'rgba(255,244,220,0.6)', Math.max(0.6, r * 0.05));
  ctx.stroke();
  ctx.restore();
}
// A pale "z" drifting (a doze), a soft lilac glow behind it.
function zee(ctx, x, y, s, al, ang = 0) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  glow(ctx, x, y, s * 1.4, LILAC[2], 0.35);
  cue(ctx, 'z', x, y, s, 1, ang, NIGHT[2], NIGHT[0]);
  ctx.restore();
}
// The owl's silhouette from above, wings spread (head toward +x): a big round head with ear tufts, broad
// wings with a straight leading edge and a few fingered primaries, a short fan of a tail (no scalloped
// trailing edges: those read as a moth). Closed polygons, each wound the same way (one fill covers them all).
const OWL_WING = [[0.18, 0.1], [0.26, 0.3], [0.3, 0.52], [0.25, 0.72], [0.15, 0.9], [0.05, 1.04], [0.02, 0.96], [-0.05, 1.02], [-0.06, 0.93], [-0.13, 0.97], [-0.13, 0.87], [-0.2, 0.88], [-0.21, 0.74], [-0.17, 0.52], [-0.16, 0.3], [-0.12, 0.1]];
const OWL_TAIL = [[-0.14, -0.07], [-0.32, -0.11], [-0.37, -0.06], [-0.39, 0], [-0.37, 0.06], [-0.32, 0.11], [-0.14, 0.07]];
const OWL_TUFT = [[0.44, -0.14], [0.56, -0.25], [0.52, -0.12]];
function polyArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x0, y0] = pts[i];
    const [x1, y1] = pts[(i + 1) % pts.length];
    a += x0 * y1 - x1 * y0;
  }
  return a;
}
function smoothPoly(ctx, pts) {
  const n = pts.length;
  const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  const m0 = m(n - 1);
  ctx.moveTo(m0[0], m0[1]);
  for (let i = 0; i < n; i++) {
    const mm = m(i);
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mm[0], mm[1]);
  }
  ctx.closePath();
}
function owlPath(ctx, s, wf, sweep) {
  ctx.beginPath();
  ctx.moveTo(s * 0.42, 0);
  ctx.ellipse(s * 0.12, 0, s * 0.3, s * 0.15, 0, 0, TAU);
  ctx.moveTo(s * 0.58, 0);
  ctx.ellipse(s * 0.42, 0, s * 0.16, s * 0.17, 0, 0, TAU);
  const parts = [OWL_TAIL, OWL_TUFT, OWL_TUFT.map(([px, py]) => [px, -py])];
  for (const sd of [1, -1]) parts.push(OWL_WING.map(([px, py]) => [px - sweep * py * py * 0.3, sd * py * wf]));
  for (const raw of parts) {
    let pts = raw.map(([px, py]) => [px * s, py * s]);
    if (polyArea(pts) < 0) pts = pts.slice().reverse();
    smoothPoly(ctx, pts);
  }
}
// A great owl's shadow, its head at x facing dir, at height y; squash flattens it onto the floor (0.3) or
// tilts it overhead (0.6); beat its wingbeat; rim a moonlit edge. Drawn solid on a side canvas first (its
// soft edge, then its body over it), then laid down see-through in one go: no seams where its parts overlap.
let owlCv = null;
function owlShadow(ctx, x, y, s, dir, al, beat = 0, squash = 0.38, rim = 0) {
  if (al <= 0.01 || s <= 1) return;
  const wf = 1 + Math.sin(beat) * 0.1;
  const sweep = Math.cos(beat) * 0.25;
  const CW = Math.ceil(s * 2.5);
  const CH = Math.ceil(s * 2.5 * squash) + 8;
  if (!owlCv) owlCv = typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(CW, CH) : document.createElement('canvas');
  if (owlCv.width < CW || owlCv.height < CH) {
    owlCv.width = Math.max(owlCv.width, CW);
    owlCv.height = Math.max(owlCv.height, CH);
  }
  const o = owlCv.getContext('2d');
  o.setTransform(1, 0, 0, 1, 0, 0);
  o.clearRect(0, 0, CW, CH);
  o.translate(CW / 2, CH / 2);
  o.scale(dir, squash);
  owlPath(o, s, wf, sweep);
  const rk = clamp(rim, 0, 1);
  o.strokeStyle = `rgb(${Math.round(mix(46, 150, rk))},${Math.round(mix(42, 144, rk))},${Math.round(mix(90, 210, rk))})`;
  o.lineWidth = Math.max(3, s * 0.035);
  o.lineJoin = 'round';
  o.stroke();
  const g = o.createRadialGradient(s * 0.1, 0, 0, s * 0.1, 0, s);
  g.addColorStop(0, '#120f2a');
  g.addColorStop(1, '#221e48');
  o.fillStyle = g;
  o.fill();
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1) * 0.74;
  ctx.drawImage(owlCv, 0, 0, CW, CH, x - dir * s * 0.56 - CW / 2, y - CH / 2, CW, CH);
  ctx.restore();
}
const headOf = (z, x, y) => [x, y - (z.from?.def?.h ?? 112) * 0.95];
// A floor ring with crescents and small stars set into it, turning slowly (her watch's own marker).
function nightRing(ctx, x, y, r, al, time, n = 4, col = GOLD[2], spin = 0.2) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ell(ctx, x, y, r, r * 0.24);
  pen(ctx, rgbaH(col, 0.9), 2.4);
  ctx.stroke();
  pen(ctx, 'rgba(255,250,230,0.85)', 0.8);
  ctx.stroke();
  // an inner dotted ring
  ctx.fillStyle = rgbaH(col, 0.8);
  ctx.beginPath();
  for (let i = 0; i < 28; i++) {
    const an = (i / 28) * TAU - time * spin * 0.6;
    const px = x + Math.cos(an) * r * 0.86;
    const py = y + Math.sin(an) * r * 0.86 * 0.24;
    ctx.moveTo(px + 1, py);
    ctx.ellipse(px, py, 1, 0.6, 0, 0, TAU);
  }
  ctx.fill();
  for (let i = 0; i < n; i++) {
    const an = (i / n) * TAU + time * spin;
    const px = x + Math.cos(an) * r;
    const py = y + Math.sin(an) * r * 0.24;
    const front = 0.55 + 0.45 * Math.sin(an);
    if (i % 2) star(ctx, px, py, 3.2 * front + 1, 0.9, GOLD[0], time);
    else moon(ctx, px, py, 3.6 * front + 1.2, 0.95, GOLD[1], an, BINK);
  }
  ctx.restore();
}
// A ring of soft scallops (a hoot's sound ring): r its radius, flattened by k.
function scallopRing(ctx, x, y, r, k, al, col, w) {
  if (al <= 0.01 || r <= 1) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  const n = Math.max(10, Math.round(r / 9));
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const an = (i / n) * TAU;
    const px = x + Math.cos(an) * r;
    const py = y + Math.sin(an) * r * k;
    if (i === 0) ctx.moveTo(px, py);
    else {
      const am = ((i - 0.5) / n) * TAU;
      ctx.quadraticCurveTo(x + Math.cos(am) * r * 1.06, y + Math.sin(am) * r * 1.06 * k, px, py);
    }
  }
  pen(ctx, col, w);
  ctx.stroke();
  pen(ctx, 'rgba(255,255,255,0.5)', w * 0.35);
  ctx.stroke();
  ctx.restore();
}
// Chevrons along the floor running toward dir (where a move goes), pulsing in sequence.
function chevrons(ctx, x0, x1, y, dir, al, time, col = GOLD[1], n = 6) {
  if (al <= 0.01) return;
  ctx.save();
  for (let i = 0; i < n; i++) {
    const k = (i + 0.5) / n;
    const cx = mix(x0, x1, dir > 0 ? k : 1 - k);
    const pulse = 0.35 + 0.65 * Math.max(0, Math.sin(time * 6 - k * 6));
    ctx.globalAlpha = clamp(al * pulse, 0, 1);
    ctx.beginPath();
    ctx.moveTo(cx - dir * 5, y - 5);
    ctx.lineTo(cx + dir * 3, y);
    ctx.lineTo(cx - dir * 5, y + 5);
    pen(ctx, rgbaH(GOLD[4], 0.7), 4);
    ctx.stroke();
    pen(ctx, col, 2);
    ctx.stroke();
  }
  ctx.restore();
}
// A curl of air (an eddy): a small spiral stroke, unwinding with v.
function curl(ctx, x, y, s, al, dir = 1, v = 0, col = 'rgba(240,236,255,0.7)') {
  if (al <= 0.01 || s <= 0.3) return;
  ctx.save();
  ctx.globalAlpha *= clamp(al, 0, 1);
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const k = i / 14;
    const an = dir * (k * 4.2 + v * 2);
    const rr = s * (1 - k * 0.8);
    const px = x + Math.cos(an) * rr - dir * k * s * 1.2;
    const py = y + Math.sin(an) * rr * 0.7;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  pen(ctx, col, Math.max(0.6, s * 0.16));
  ctx.stroke();
  ctx.restore();
}

// ---------- Crook Hook (the tank) ----------
function hookWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const last = S(p, 0.84, 1);
  // the floor inside cooling to night blue, faint stars twinkling in it
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const fg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  fg.addColorStop(0, rgbaH(NIGHT[3], 0.1 + 0.3 * S(p, 0, 0.5) + 0.12 * last));
  fg.addColorStop(0.8, rgbaH(NIGHT[2], 0.12 + 0.22 * S(p, 0, 0.5)));
  fg.addColorStop(1, rgbaH(NIGHT[2], 0));
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.restore();
  for (let i = 0; i < 7; i++) {
    const tw = sinp(loop(time * 0.5 + hash(i * 4.1)));
    star(ctx, x + (hash(i * 2.7) - 0.5) * r * 1.4, y + (hash(i * 5.3) - 0.5) * r * 0.3, 1.4 + tw * 1.2, tw * 0.7 * S(p, 0.1, 0.5), NIGHT[0], time * 0.4 + i);
  }
  // the ring traced round the tank by a spark, then its crescents and stars set into it
  const tr = S(p, 0, 0.24);
  if (tr > 0.01 && tr < 1) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.24, 0, Math.PI * 0.5, Math.PI * 0.5 + TAU * tr);
    pen(ctx, GOLD[3], 3.2);
    ctx.stroke();
    pen(ctx, GOLD[1], 1.4);
    ctx.stroke();
    ctx.restore();
    const an = Math.PI * 0.5 + TAU * tr;
    sparkle(ctx, x + Math.cos(an) * r, y + Math.sin(an) * r * 0.24, 4, 1, GOLD[1]);
    for (let k = 1; k < 5; k++) ember(ctx, x + Math.cos(an - k * 0.12) * r, y + Math.sin(an - k * 0.12) * r * 0.24 - k * 2, 1.2 - k * 0.2, 1 - k * 0.22, an + Math.PI);
  }
  const ringR = r * (1 - 0.1 * last * (0.5 + 0.5 * Math.sin(time * 16)));
  nightRing(ctx, x, y, ringR, S(p, 0.2, 0.34), time, 6, GOLD[2], 0.4 + p);
  // the pendulum's path, dotted, overhead
  const ap = S(p, 0.12, 0.34);
  const hy = y - 96 + p * 18;
  ctx.save();
  ctx.globalAlpha *= ap * 0.45 * (1 - last);
  ctx.setLineDash([2, 6]);
  ctx.lineDashOffset = -time * 20;
  ctx.beginPath();
  ctx.arc(x - 6, hy - 60, 74, Math.PI * 0.5 - 0.7, Math.PI * 0.5 + 0.7);
  pen(ctx, GOLD[0], 1.4);
  ctx.stroke();
  ctx.restore();
  // her crook overhead, swinging like a pendulum, each swing closer; at the last drawn right back
  const sw = Math.sin(time * 3.4) * (1 - S(p, 0.75, 0.95)) * (0.7 - 0.4 * p) - last * 0.75;
  crook(ctx, x - 6, hy, 6 + 2 * ap, sw, ap, time);
  // its lantern swinging from the hook on its chain, a beat behind
  const hs = 6 + 2 * ap;
  const hx = x - 6 + (Math.cos(sw) * 1.2 - Math.sin(sw) * 0.4) * hs;
  const hky = hy + (Math.sin(sw) * 1.2 + Math.cos(sw) * 0.4) * hs;
  const la = sw * 0.8 - Math.sin(time * 3.4 - 0.5) * 0.25;
  const lx = hx + Math.sin(la) * 18;
  const ly = hky + Math.cos(la) * 18;
  chain(ctx, hx, hky, lx, ly - 2, 3.2, ap);
  lantern(ctx, lx, ly + 12, 3.6, 0.8 + 0.7 * last, ap, time);
  // embers drifting off the lantern, motes of its light settling on the tank
  for (let i = 0; i < 6; i++) {
    const v = loop(time * 0.7 + hash(i * 2.9));
    ember(ctx, lx + Math.sin(v * 5 + i) * 6, ly - 4 - v * 26, 1 - v * 0.5, sinp(v) * ap * 0.8);
  }
  for (let i = 0; i < 10; i++) {
    const v = loop(time * 0.6 + hash(i * 3.1));
    mote(ctx, x + (hash(i * 7.3) - 0.5) * r * 1.4, hy + 20 + v * (y - hy - 20), 1 + hash(i) * 0.5, sinp(v) * S(p, 0.2, 0.5));
  }
  // at the last: a crescent glyph over the tank swelling, the ring pulsing
  if (last > 0.01) {
    moon(ctx, x, y - 30 - last * 6, 6 + springy(last) * 6, last * (0.6 + 0.4 * Math.sin(time * 18)), GOLD[1], -0.6, BINK);
    for (const d of [0, 0.5]) {
      const v = loop(time * 2.6 + d);
      shock(ctx, x, y, r * (1 + v * 0.22), last * (1 - v) * 0.6, 1.2, GOLD[2]);
    }
  }
}
function hookHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const sw = ease(W(u, 0, 0.12));
  // the crescent smear: a wide soft band, a bright band, a white core, two thin echoes, sparkles along it
  if (u < 0.34) {
    const fo = 1 - S(u, 0.12, 0.34);
    const a0 = -Math.PI / 2 - 0.9;
    const a1 = a0 + sw * 1.9;
    ctx.save();
    ctx.globalAlpha *= fo;
    for (const [rr, w, c] of [[64, 22, 'rgba(255,214,140,0.3)'], [64, 12, 'rgba(255,236,190,0.65)'], [64, 4, 'rgba(255,253,244,0.98)'], [50, 2, 'rgba(255,240,200,0.7)'], [78, 1.6, 'rgba(255,240,200,0.6)']]) {
      if (a1 <= a0 + (rr !== 64 ? 0.25 : 0)) continue;
      ctx.beginPath();
      ctx.arc(x - 6, y - 76, rr, a0 + (rr !== 64 ? 0.25 : 0), a1);
      pen(ctx, c, w);
      ctx.stroke();
    }
    ctx.restore();
    for (let i = 0; i < 6; i++) {
      const an = a0 + (a1 - a0) * (i / 5);
      sparkle(ctx, x - 6 + Math.cos(an) * (64 + (hash(i) - 0.5) * 16), y - 76 + Math.sin(an) * (64 + (hash(i) - 0.5) * 16), 2.4, fo * hash(i * 3 + 1), GOLD[0]);
    }
  }
  // the crook swinging through
  const cAl = 1 - S(u, 0.5, 0.8);
  const a2 = mix(-0.75, 1.4, sw);
  crook(ctx, x - 6 + Math.sin(a2) * 30, y - 76 + (1 - Math.cos(a2)) * 20, 8, a2, cAl, time);
  // the flash
  const fl = band(u, 0.08, 0.11, 0.14, 0.36);
  if (fl > 0.01) {
    glow(ctx, x, y - 10, 70, '#fff0c8', 0.75 * fl);
    rays(ctx, x, y - 12, 10, 70 + fl * 20, 12, fl * 0.8, GOLD[1], u * 0.6, 7);
    burst(ctx, x, y - 10, 30, fl, '#fff6dc', 8, u);
  }
  // the moon pressed into the floor, glowing and fading; cracks of light running out from it
  const im = band(u, 0.1, 0.14, 0.55, 0.95);
  if (im > 0.01) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.3);
    moon(ctx, 0, 0, r * 0.42, im * 0.8, GOLD[1], -0.4, BINK);
    ctx.restore();
  }
  for (const [d, k] of [[0.1, 1], [0.18, 0.65], [0.26, 0.4]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 10 + ease(v) * r * 1.6, (1 - v) * k, 2.2 * k, GOLD[2]);
  }
  // feathers flung out and fluttering down, down puffs, sparks with trails, embers rising, dust
  for (let i = 0; i < 14; i++) {
    const v = W(u, 0.1 + hash(i) * 0.06, 0.95);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * 0.08 - (i / 13) * Math.PI * 0.84;
    const out = ease(W(v, 0, 0.3));
    const px = x + Math.cos(an) * out * (30 + hash(i * 3) * 34) + Math.sin(v * 7 + i) * 7 * v;
    const py = y - 20 + Math.sin(an) * out * 34 + easeIn(W(v, 0.25, 1)) * 34;
    feather(ctx, px, py, 8 + hash(i * 5) * 4, Math.sin(v * 6 + i) * 0.9, 1 - S(v, 0.75, 1), Math.cos(v * 9 + i));
  }
  for (let i = 0; i < 4; i++) {
    const v = W(u, 0.12 + hash(i * 7.7) * 0.1, 0.85);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.15 + 0.7 * hash(i * 3.9));
    const d = r * (0.4 + 0.5 * hash(i * 1.3));
    down(ctx, x + Math.cos(an) * ease(v) * d + Math.sin(v * 5 + i) * 4, y - 14 + Math.sin(an) * ease(v) * 26 + easeIn(W(v, 0.4, 1)) * 12, 3 + ease(v) * 2, (1 - v) * 0.8, v * 2 + i);
  }
  for (let i = 0; i < 12; i++) {
    const v = W(u, 0.1, 0.6 + hash(i * 2) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.12 + 0.76 * hash(i * 9));
    const d = ease(v) * (22 + hash(i * 4) * 40);
    streak(ctx, x + Math.cos(an) * d * 0.6, y - 10 + Math.sin(an) * d * 0.6, x + Math.cos(an) * d, y - 10 + Math.sin(an) * d + v * v * 22, 1.8, GOLD[1], 1 - v);
  }
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.2 + hash(i * 6) * 0.2, 1);
    if (v <= 0 || v >= 1) continue;
    ember(ctx, x + (hash(i * 2.2) - 0.5) * r * 1.2 + Math.sin(v * 6 + i) * 5, y - 10 - v * 50, 1.3 * (1 - v * 0.5), sinp(v) * 0.9);
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.12 + i * 0.05, 1);
    if (v > 0) dust(ctx, x + (i % 2 ? 1 : -1) * (8 + ease(v) * r * (0.5 + (i >> 1) * 0.3)), y - 2 - v * 6, 3 + v * 4, (1 - v) * 0.7);
  }
}

// ---------- Lantern Sweep (a side) ----------
function sweepWarn(ctx, z, x, y, p, time) {
  const dir = z.dir ?? 1;
  const x0 = dir > 0 ? x : x + z.w;
  const len = z.w;
  const at = (k) => x0 + dir * k * len;
  const last = S(p, 0.84, 1);
  const ga = S(p, 0, 0.6);
  // her lantern's light cone, from up by her shoulder out over the floor
  ctx.save();
  ctx.globalAlpha *= 0.15 + 0.4 * ga + 0.15 * last;
  const cg = ctx.createLinearGradient(at(0), 0, at(1), 0);
  cg.addColorStop(0, 'rgba(255,232,170,0.7)');
  cg.addColorStop(0.5, 'rgba(255,214,140,0.3)');
  cg.addColorStop(1, 'rgba(255,214,140,0.04)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(at(0), y - 64);
  ctx.quadraticCurveTo(at(0.5), y - 90, at(1), y - 96);
  ctx.lineTo(at(1), y);
  ctx.lineTo(at(0), y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // dapples of light on the floor drifting under it
  for (let i = 0; i < 7; i++) {
    const v = loop(time * 0.12 + hash(i * 3.3));
    const px = at(mix(0.05, 0.95, loop(hash(i * 1.7) + v * 0.2)));
    ctx.save();
    ctx.globalAlpha *= sinp(v) * 0.55 * ga;
    ell(ctx, px, y - 1, 16 + hash(i) * 22, 3 + hash(i) * 2);
    ctx.fillStyle = 'rgba(255,226,150,0.6)';
    ctx.fill();
    ctx.restore();
  }
  // its bright edge sweeping out from her, again and again, quicker as it nears
  const ph = time * 0.7 + p * p * (z.warn ?? 2.8) * 0.8;
  for (let k = 0; k < 3; k++) {
    const v = loop(ph + k / 3);
    const ex = at(ease(v));
    const al = sinp(v) * (0.3 + 0.6 * S(p, 0.1, 0.5));
    ctx.save();
    ctx.globalAlpha *= al;
    const eg = ctx.createLinearGradient(ex - dir * 50, 0, ex, 0);
    eg.addColorStop(0, 'rgba(255,236,180,0)');
    eg.addColorStop(1, 'rgba(255,244,210,0.75)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 40, y);
    ctx.quadraticCurveTo(ex, y - 40, ex - dir * 30, y - 76);
    ctx.lineTo(ex - dir * 60, y - 76);
    ctx.quadraticCurveTo(ex - dir * 30, y - 40, ex - dir * 80, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    sparkle(ctx, ex - dir * 30, y - 76, 2.6, al, GOLD[0]);
    for (let j = 0; j < 3; j++) streak(ctx, ex - dir * (34 + j * 8), y - 18 - j * 20, ex - dir * (8 + j * 5), y - 20 - j * 20, 1.2, 'rgba(255,250,230,0.8)', al * 0.7);
  }
  // chevrons along the floor running the way it sweeps
  chevrons(ctx, at(0.1), at(0.95), y - 4, dir, S(p, 0.15, 0.4) * 0.7, time);
  // golden motes rising off the floor in it, embers among them
  for (let i = 0; i < 16; i++) {
    const v = loop(time * 0.5 + hash(i * 3.7));
    const mx = at(hash(i * 5.3)) + Math.sin(v * 5 + i) * 4;
    if (i % 4 === 0) ember(ctx, mx, y - 4 - v * 70, 1.1, sinp(v) * (0.3 + 0.6 * p));
    else mote(ctx, mx, y - 4 - v * 64, 1 + hash(i) * 0.6, sinp(v) * (0.3 + 0.6 * p));
  }
  // at the last: the floor's edge glowing, sparkles along it
  if (last > 0.01) {
    ctx.save();
    ctx.globalAlpha *= last * (0.6 + 0.4 * Math.sin(time * 18));
    pen(ctx, GOLD[2], 4);
    ctx.beginPath();
    ctx.moveTo(at(0), y);
    ctx.lineTo(at(1), y);
    ctx.stroke();
    pen(ctx, GOLD[0], 1.4);
    ctx.stroke();
    ctx.restore();
    for (let i = 0; i < 6; i++) sparkle(ctx, at((i + 0.5) / 6), y - 2, 2.4, last * sinp(loop(time * 2 + i / 6)), GOLD[1]);
  }
}
function sweepHit(ctx, z, x, y, u, e, fade, time) {
  const dir = z.dir ?? 1;
  const x0 = dir > 0 ? x : x + z.w;
  const len = z.w;
  // the floor washed in warm light, an afterglow lingering on it
  const wash = band(u, 0, 0.06, 0.3, 0.95);
  if (wash > 0.01) {
    ctx.save();
    ctx.globalAlpha *= wash * 0.38;
    const g = ctx.createLinearGradient(0, y - 96, 0, y + 2);
    g.addColorStop(0, 'rgba(255,226,160,0)');
    g.addColorStop(1, 'rgba(255,226,160,1)');
    ctx.fillStyle = g;
    ctx.fillRect(Math.min(x0, x0 + dir * len), y - 96, len, 98);
    ctx.restore();
  }
  // a great arc of lantern light rolling out to the wall, two behind it; rays and streaks at its front
  for (const [d, k] of [[0, 1], [0.1, 0.6], [0.2, 0.35]]) {
    const v = W(u, d, d + 0.6);
    if (v <= 0 || v >= 1) continue;
    const ex = x0 + dir * ease(v) * len;
    ctx.save();
    ctx.globalAlpha *= (1 - v) * k;
    const g = ctx.createLinearGradient(ex - dir * 100, 0, ex, 0);
    g.addColorStop(0, 'rgba(255,214,140,0)');
    g.addColorStop(0.75, 'rgba(255,230,170,0.75)');
    g.addColorStop(1, 'rgba(255,252,236,0.97)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(ex - dir * 90, y);
    ctx.quadraticCurveTo(ex + dir * 12, y - 54, ex - dir * 40, y - 108);
    ctx.lineTo(ex - dir * 70, y - 108);
    ctx.quadraticCurveTo(ex - dir * 30, y - 54, ex - dir * 130, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (k === 1) glow(ctx, ex - dir * 24, y - 54, 50, GOLD[0], (1 - v) * 0.45);
    for (let i = 0; i < 7; i++) {
      const sy = y - 8 - i * 15;
      streak(ctx, ex - dir * (44 + i * 6 + hash(i) * 20), sy, ex + dir * 6, sy - 2, 1.6, 'rgba(255,248,220,0.9)', (1 - v) * k);
    }
    // light wisps curling off its crest
    for (let i = 0; i < 3; i++) curl(ctx, ex - dir * (50 + i * 10), y - 100 - i * 6, 7 - i, (1 - v) * k * 0.8, -dir, v + i, 'rgba(255,246,214,0.8)');
    // heat shimmering behind it
    if (k === 1) {
      ctx.save();
      ctx.globalAlpha *= (1 - v) * 0.45;
      pen(ctx, 'rgba(255,240,200,0.7)', 1);
      ctx.beginPath();
      for (let j = 0; j < 4; j++) {
        const sy = y - 14 - j * 22;
        for (let q = 0; q <= 10; q++) {
          const px = ex - dir * (110 + q * 12);
          const py = sy + Math.sin(q * 1.3 + time * 10 + j) * 2.2;
          if (q === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
      }
      ctx.stroke();
      ctx.restore();
    }
  }
  for (let i = 0; i < 18; i++) {
    const v = W(u, 0.05 + hash(i) * 0.3, 1);
    if (v <= 0) continue;
    sparkle(ctx, x0 + dir * hash(i * 6.1) * len, y - 8 - hash(i * 2.3) * 70 - v * 22, 2.4 * sinp(v), sinp(v), GOLD[1]);
  }
  for (let i = 0; i < 14; i++) {
    const v = W(u, 0.1 + hash(i * 4.4) * 0.35, 1);
    if (v <= 0 || v >= 1) continue;
    ember(ctx, x0 + dir * hash(i * 3.9) * len + Math.sin(v * 6 + i) * 6, y - 6 - v * 80, 1.2, sinp(v) * 0.9);
  }
  for (let i = 0; i < 5; i++) {
    const v = W(u, i * 0.08, 0.7 + i * 0.06);
    if (v > 0 && v < 1) dust(ctx, x0 + dir * ((i + 0.5) / 5) * len + dir * v * 20, y - 2 - v * 5, 3 + v * 4, (1 - v) * 0.5);
  }
}

// ---------- Who Goes There? (everyone) ----------
function gazeWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const last = S(p, 0.82, 1);
  // the room dimming at its edges
  const dim = S(p, 0, 0.6) * 0.3 + last * 0.12;
  if (dim > 0.01) {
    for (const sd of [-1, 1]) {
      ctx.save();
      const g = ctx.createLinearGradient(x + sd * 200, 0, x + sd * 760, 0);
      g.addColorStop(0, 'rgba(22,20,46,0)');
      g.addColorStop(1, `rgba(22,20,46,${dim})`);
      ctx.fillStyle = g;
      ctx.fillRect(Math.min(x + sd * 200, x + sd * 760), y - 320, 560, 324);
      ctx.restore();
    }
  }
  // swivel arcs turning round her head, one way then the other, each with a little arrowhead
  const sw = Math.sin(time * 4.4);
  for (let k = 0; k < 3; k++) {
    const rr = 22 + k * 10;
    ctx.save();
    ctx.globalAlpha *= (0.3 + 0.5 * S(p, 0.05, 0.4)) * (1 - last * 0.6) * (1 - k * 0.2);
    pen(ctx, k === 1 ? NIGHT[1] : GOLD[1], 2 - k * 0.5);
    const a0 = -Math.PI / 2 + sw * 1.2 + k * 2.1;
    ctx.beginPath();
    ctx.ellipse(hx, hy, rr, rr * 0.4, 0, a0, a0 + 1.4);
    ctx.stroke();
    const ax = hx + Math.cos(a0 + 1.4) * rr;
    const ay = hy + Math.sin(a0 + 1.4) * rr * 0.4;
    ctx.beginPath();
    ctx.moveTo(ax - 3, ay - 2.4);
    ctx.lineTo(ax, ay);
    ctx.lineTo(ax - 3, ay + 2.4);
    ctx.stroke();
    ctx.restore();
  }
  // two great owl eyes in their discs opening over the room, their irises searching, then fixed on you
  const op = S(p, 0.18, 0.72);
  const eyY = y - 190;
  const look = Math.sin(time * 1.7) * (1 - last);
  for (const sd of [-1, 1]) bigEye(ctx, x + sd * 52, eyY, 30, op * (0.94 + 0.06 * Math.sin(time * 2 + sd)), S(p, 0.1, 0.3), last, look);
  // the brow between them, a soft V of feathers, lowering into a glare
  const ba = S(p, 0.25, 0.6);
  if (ba > 0.01) {
    ctx.save();
    ctx.globalAlpha *= ba;
    ctx.beginPath();
    ctx.moveTo(x - 30, eyY - 46 + last * 6);
    ctx.quadraticCurveTo(x - 10, eyY - 38, x, eyY - 22 + last * 4);
    ctx.quadraticCurveTo(x + 10, eyY - 38, x + 30, eyY - 46 + last * 6);
    pen(ctx, rgbaH(UMBER[3], 0.7), 5);
    ctx.stroke();
    pen(ctx, UMBER[1], 2);
    ctx.stroke();
    ctx.restore();
  }
  // stars and loose feathers drifting round the eyes
  for (let i = 0; i < 8; i++) {
    const v = loop(time * 0.3 + hash(i * 2.2));
    const an = v * TAU + i;
    star(ctx, x + Math.cos(an) * (110 + hash(i) * 40), eyY + Math.sin(an) * 40, 1.6 + hash(i * 3) * 1.2, sinp(v) * 0.7 * op, NIGHT[0], time + i);
  }
  for (let i = 0; i < 4; i++) {
    const v = loop(time * 0.25 + hash(i * 5.5));
    feather(ctx, x + (hash(i * 3.1) - 0.5) * 300 + Math.sin(v * 5 + i) * 12, eyY - 40 + v * 140, 7, Math.sin(v * 4 + i) * 0.8, sinp(v) * 0.7 * op, Math.cos(v * 6 + i));
  }
  // hoot rings rolling out from her
  for (let k = 0; k < 3; k++) {
    const v = loop(time * 0.8 + k / 3);
    scallopRing(ctx, hx, hy + 8, 14 + v * 76, 0.5, (1 - v) * 0.45 * S(p, 0.1, 0.4), NIGHT[1], 1.8 * (1 - v) + 0.5);
  }
  const hp = band(p, 0.12, 0.22, 0.58, 0.72);
  if (hp > 0.01) {
    ctx.save();
    ctx.globalAlpha *= hp;
    cue(ctx, 'Hoo?', hx + 32, hy - 28 - Math.sin(time * 3) * 2, 13 * springy(W(p, 0.12, 0.32)), 1, -0.1, NIGHT[3], NIGHT[0]);
    ctx.restore();
  }
  // at the last: the glare: flares on the irises, the air round them bright
  if (last > 0.01) {
    glow(ctx, x, eyY, 140, GOLD[2], 0.25 * last * (0.6 + 0.4 * Math.sin(time * 20)));
    for (const sd of [-1, 1]) {
      rays(ctx, x + sd * 52, eyY, 8, 44 + last * 10, 8, last * 0.55, GOLD[0], time * 0.8 * sd, 4);
      sparkle(ctx, x + sd * 52 - 7, eyY - 8, 5 * last, last, '#ffffff');
    }
  }
}
function gazeHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  const eyY = y - 190;
  const flash = band(u, 0, 0.04, 0.12, 0.42);
  if (flash > 0.01) {
    ctx.save();
    ctx.globalAlpha *= flash * 0.32;
    ctx.fillStyle = '#ffd890';
    ctx.fillRect(x - 760, y - 320, 1520, 324);
    ctx.restore();
  }
  // the eyes flare, glare a beat, then shut (lids down to a soft lash line)
  const open = 1 - S(u, 0.45, 0.72);
  const al = 1 - S(u, 0.78, 0.98);
  for (const sd of [-1, 1]) {
    const ex = x + sd * 52;
    rays(ctx, ex, eyY, 10, 60 + flash * 40, 12, flash * 0.8, GOLD[0], u + sd, 6);
    bigEye(ctx, ex, eyY, 30 * (1 + flash * 0.12), open, al, Math.min(1, flash + 0.4 * (1 - open)));
    burst(ctx, ex, eyY, 44 * flash, flash, '#fff2c8', 8, u);
  }
  for (const [d, k] of [[0, 1], [0.1, 0.7], [0.2, 0.45]]) {
    const v = W(u, d, d + 0.7);
    if (v <= 0 || v >= 1) continue;
    scallopRing(ctx, hx, hy, 20 + ease(v) * 600, 0.4, (1 - v) * k, GOLD[2], 3 * (1 - v) + 0.6);
  }
  for (let i = 0; i < 16; i++) {
    const v = W(u, 0.04 + hash(i) * 0.1, 0.8);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 16) * TAU;
    sparkle(ctx, x + Math.cos(an) * (44 + ease(v) * 140), eyY + Math.sin(an) * (22 + ease(v) * 70), 3 * (1 - v), 1 - v, GOLD[1]);
  }
  // feathers shaken loose, drifting down; stars blinking out
  for (let i = 0; i < 8; i++) {
    const v = W(u, 0.06 + hash(i * 4) * 0.12, 1);
    if (v <= 0 || v >= 1) continue;
    const fx = x + (hash(i * 2.9) - 0.5) * 360;
    feather(ctx, fx + Math.sin(v * 6 + i) * 14, eyY - 20 + ease(v) * 120, 7 + hash(i) * 3, Math.sin(v * 5 + i) * 0.9, 1 - S(v, 0.7, 1), Math.cos(v * 7 + i));
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.1 + i * 0.04, 0.9);
    if (v <= 0 || v >= 1) continue;
    star(ctx, x + (i - 2.5) * 60, eyY - 50 - ease(v) * 30, 2.6 * sinp(v), sinp(v), GOLD[0], v * 3);
  }
}

// ---------- Feather Flurry (spots) ----------
function featherWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const last = S(p, 0.84, 1);
  // its shadow on the floor, growing as it comes down
  const sh = 0.4 + 0.6 * ease(p);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * sh);
  g.addColorStop(0, rgbaH(NIGHT[3], 0.2 + 0.4 * p));
  g.addColorStop(1, rgbaH(NIGHT[3], 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r * sh, 0, TAU);
  ctx.fill();
  ctx.restore();
  // its ring traced, then ticked like a feather's barbs
  const tr = S(p, 0.05, 0.3);
  if (tr > 0.01) {
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.24, 0, -Math.PI / 2, -Math.PI / 2 + TAU * tr);
    pen(ctx, UMBER[2], 2.2 + last);
    ctx.stroke();
    pen(ctx, 'rgba(251,242,226,0.85)', 0.8);
    ctx.stroke();
    ctx.beginPath();
    const n = 18;
    for (let i = 0; i < n * tr; i++) {
      const an = -Math.PI / 2 + (i / n) * TAU;
      const cx = x + Math.cos(an) * r;
      const cy = y + Math.sin(an) * r * 0.24;
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(an + 0.5) * 5, cy + Math.sin(an + 0.5) * 5 * 0.24 - 2);
    }
    pen(ctx, rgbaH(UMBER[1], 0.8), 1);
    ctx.stroke();
    ctx.restore();
  }
  // the feather drifting down over it, swaying, turning over, spinning at the last; its afterimages
  const fy = mix(y - 160, y - 26, easeIn(p));
  const swayAt = (tt) => Math.sin(tt * 2.2 + seed) * 18 * (1 - p * 0.6);
  const spin = last * last * 6;
  for (const [lag, k] of [[0.24, 0.15], [0.12, 0.3]]) {
    feather(ctx, x + swayAt(time - lag), fy - lag * 40 * (0.3 + p), 20, Math.sin((time - lag) * 2.2 + seed) * 0.5 + 0.3 + spin, S(p, 0, 0.15) * k, Math.cos((time - lag) * 1.6 + seed));
  }
  feather(ctx, x + swayAt(time), fy, 20, Math.sin(time * 2.2 + seed) * 0.5 + 0.3 + spin, S(p, 0, 0.15), Math.cos(time * 1.6 + seed));
  // air curling under it as it falls
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.9 + i / 3);
    const sd = i % 2 ? 1 : -1;
    curl(ctx, x + swayAt(time) + sd * (8 + v * 16), fy + 12 + v * 10, 5 - v * 2, sinp(v) * 0.6 * S(p, 0.1, 0.4), sd, v);
  }
  // a few smaller feathers trailing it, down drifting
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.4 + hash(i + seed * 3));
    feather(ctx, x + Math.sin(time * 1.8 + i * 2) * r * 0.6, fy - 30 + v * 40, 8, Math.sin(time * 2 + i), sinp(v) * 0.7 * S(p, 0.2, 0.5), Math.cos(time * 2 + i));
  }
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.3 + hash(i * 4.1 + seed));
    down(ctx, x + (hash(i * 6 + seed) - 0.5) * r * 1.4 + Math.sin(v * 6) * 6, fy - 40 + v * 70, 2.6, sinp(v) * 0.7 * S(p, 0.2, 0.5), time + i);
  }
  if (last > 0.01) {
    for (const d of [0, 0.5]) {
      const v = loop(time * 3 + d);
      shock(ctx, x, y, r * (1 + v * 0.15), last * 0.5 * (1 - v), 1, UMBER[2], '#fff6e8');
    }
  }
}
function featherHit(ctx, z, x, y, u, e, fade, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const fl = band(u, 0, 0.04, 0.08, 0.3);
  if (fl > 0.01) burst(ctx, x, y - 14, 22, fl, '#fff6e8', 6, 0.3);
  // a poof of down: one soft cream cloud swelling and thinning, two lower ones tucked into it
  for (const [dx, dy, k, d] of [[-0.4, 4, 0.7, 0.03], [0.42, 5, 0.66, 0.05], [0, 0, 1, 0]]) {
    const v = W(u, d, 0.75 + d);
    if (v <= 0 || v >= 1) continue;
    cloud(ctx, x + dx * r * (0.4 + 0.6 * ease(v)), y - 14 + dy - ease(v) * 8, (8 + ease(v) * 12) * k, (1 - v) * 0.6, CREAMY, seed + d * 100);
  }
  for (const [d, k] of [[0, 1], [0.1, 0.55]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, x, y, 8 + ease(v) * r * 1.4, (1 - v) * k, 1.6 * k, UMBER[2], '#fff6e8');
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.02 + hash(i * 2.1) * 0.08, 0.75 + hash(i) * 0.2);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.05 + 0.9 * hash(i * 5.3 + 1));
    const d = r * (0.5 + 0.6 * hash(i * 1.9));
    down(ctx, x + Math.cos(an) * ease(v) * d + Math.sin(v * 6 + i) * 4, y - 12 + Math.sin(an) * ease(v) * 30 + easeIn(W(v, 0.4, 1)) * 16, 2.4 + ease(v) * 2.4, (1 - v) * 0.9, v * 3 + i);
  }
  for (let i = 0; i < 10; i++) {
    const v = W(u, 0.02 + hash(i * 3) * 0.08, 0.95);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.08 + 0.84 * (i / 9));
    const out = ease(W(v, 0, 0.3));
    feather(ctx, x + Math.cos(an) * out * (18 + hash(i) * 22) + Math.sin(v * 6 + i) * 5 * v, y - 14 + Math.sin(an) * out * 24 + easeIn(W(v, 0.3, 1)) * 20, 7 + hash(i * 2) * 2, Math.sin(v * 5 + i), 1 - S(v, 0.7, 1), Math.cos(v * 9 + i));
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.05 + i * 0.03, 0.7);
    if (v <= 0 || v >= 1) continue;
    sparkle(ctx, x + (hash(i * 5.1) - 0.5) * r * 1.4, y - 14 - v * 26, 2.2 * sinp(v), sinp(v), '#fff6e8');
  }
  for (let i = 0; i < 4; i++) {
    const v = W(u, 0.1 + i * 0.06, 1);
    if (v > 0) dust(ctx, x + (i % 2 ? 1 : -1) * (6 + ease(v) * r * 0.7), y - 2 - v * 5, 2.6 + v * 3, (1 - v) * 0.6, '#fbf2e2', '#d8c0a0');
  }
}

// ---------- Curfew: pools of lantern light (safe) ----------
function poolWarn(ctx, z, x, y, p, time) {
  const r = z.w / 2;
  const seed = z.seed ?? 0;
  const total = z.warn ?? 15;
  const tt = p * total;
  const inA = S(tt, 0.3, 1.4);
  const gut = S(p, 0.9, 1) * (0.5 + 0.5 * Math.sin(time * 22 + seed));
  const lit = inA * (1 - gut * 0.6);
  // the glow rising off it, its warm pool on the floor
  ctx.save();
  ctx.globalAlpha *= lit;
  const g = ctx.createRadialGradient(x, y - 10, 0, x, y - 10, r * 1.3);
  g.addColorStop(0, 'rgba(255,232,170,0.55)');
  g.addColorStop(0.7, 'rgba(255,214,140,0.2)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r * 1.3, y - r * 1.4, r * 2.6, r * 1.5);
  ctx.restore();
  if (lit > 0.01) {
    ctx.save();
    ctx.globalAlpha *= lit;
    ctx.translate(x, y);
    ctx.scale(1, 0.24);
    const pg = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    pg.addColorStop(0, 'rgba(255,240,190,0.5)');
    pg.addColorStop(0.8, 'rgba(255,220,150,0.25)');
    pg.addColorStop(1, 'rgba(255,214,140,0.1)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, TAU);
    ctx.fill();
    // its rays laid out on the floor round the lantern
    rays(ctx, 0, 0, 10, r * 0.95, 12, 0.35, GOLD[1], time * 0.1 + seed, 9);
    ctx.restore();
  }
  nightRing(ctx, x, y, r, lit, time + seed, 4, GOLD[2], 0.15);
  // the little lantern set down in its middle, landing with a bump as the pool comes (in her Watch Loft the
  // post's own lantern lights instead, z.post: render/watchloft/; a cone of its light falls to the pool)
  if (z.post) {
    ctx.save();
    ctx.globalAlpha *= lit * 0.5;
    const cg = ctx.createLinearGradient(0, y - 104, 0, y);
    cg.addColorStop(0, 'rgba(255,236,180,0.7)');
    cg.addColorStop(1, 'rgba(255,220,150,0.15)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(x - 8, y - 104);
    ctx.lineTo(x + 8, y - 104);
    ctx.lineTo(x + r * 0.9, y);
    ctx.lineTo(x - r * 0.9, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    const drop = springy(W(tt, 0, 0.8));
    lantern(ctx, x, y - (1 - Math.min(1, drop)) * 40, 6.4, lit, clamp(tt * 3, 0, 1), time + seed);
    if (tt > 0.5 && tt < 1.1) dust(ctx, x, y - 1, 3 + (tt - 0.5) * 8, (1.1 - tt) * 1.2);
  }
  // motes spiralling up round it, the odd ember
  for (let i = 0; i < 8; i++) {
    const v = loop(time * 0.35 + hash(i * 2.9 + seed));
    const an = v * TAU * 1.5 + i;
    const rr = r * (0.7 - v * 0.4);
    if (i % 3 === 0) ember(ctx, x + Math.cos(an) * rr * 0.5, y - 20 - v * 40, 1, sinp(v) * lit);
    else mote(ctx, x + Math.cos(an) * rr, y - 6 - v * 46 + Math.sin(an) * 4, 1, sinp(v) * lit);
  }
  // guttering: curls of smoke off the lantern
  const gk = z.post ? 0 : S(p, 0.88, 1);
  if (gk > 0.01) {
    for (let i = 0; i < 2; i++) {
      const v = loop(time * 0.8 + i * 0.5);
      curl(ctx, x + Math.sin(v * 4 + i) * 3, y - 24 - v * 18, 3 + v * 2, sinp(v) * gk * 0.6, i ? 1 : -1, v, 'rgba(200,190,200,0.7)');
    }
  }
}
function poolHit(ctx, z, x, y, u, e, fade, time) {
  // the lights come back up: the pool's ring widens and fades, sparkles, the lantern dims, a last curl
  const r = z.w / 2;
  nightRing(ctx, x, y, r * (1 + ease(u) * 0.2), 1 - S(u, 0, 0.6), time, 4, GOLD[2], 0.15);
  for (let i = 0; i < 8; i++) {
    const v = W(u, i * 0.04, 0.6 + i * 0.04);
    if (v <= 0 || v >= 1) continue;
    sparkle(ctx, x + (hash(i * 3.3) - 0.5) * r * 1.4, y - 10 - v * 34, 2.4 * sinp(v), sinp(v), GOLD[1]);
  }
  if (z.post) return;
  lantern(ctx, x, y, 6.4, 1 - u, 1 - S(u, 0.5, 1), time);
  for (let i = 0; i < 2; i++) {
    const v = W(u, 0.2 + i * 0.15, 1);
    if (v > 0 && v < 1) curl(ctx, x + (i ? 2 : -2), y - 24 - v * 22, 3.4, sinp(v) * 0.7, i ? 1 : -1, v, 'rgba(200,190,200,0.7)');
  }
}

// ---------- Curfew: the dark between them ----------
function darkWarn(ctx, z, x, y, p, time) {
  const k = z.tick ?? 0;
  const near = S(p, 0.55, 1);
  const n = Math.max(2, Math.round(z.w / 56));
  // cold indigo fog lying low along the floor, its banks drifting, thickening toward its beat
  ctx.save();
  ctx.globalAlpha *= 0.25 + 0.35 * near;
  const fg = ctx.createLinearGradient(0, y - 22, 0, y + 2);
  fg.addColorStop(0, 'rgba(46,42,90,0)');
  fg.addColorStop(1, 'rgba(46,42,90,0.85)');
  ctx.fillStyle = fg;
  ctx.fillRect(x, y - 22, z.w, 24);
  ctx.restore();
  for (let i = 0; i < n * 2; i++) {
    const v = loop(time * 0.12 + hash(i * 1.7 + k));
    const cx = x + loop(hash(i * 2.9 + k) + v * 0.15) * z.w;
    cloud(ctx, cx, y - 6, 14 + hash(i * 3) * 8 + near * 4, (0.2 + 0.3 * near) * sinp(v), SMOKE, i + k, 0.5);
  }
  // wisps curling up out of it
  ctx.save();
  pen(ctx, NIGHT[1], 2);
  for (let i = 0; i < n; i++) {
    const v = loop(time * 0.4 + hash(i * 2.3 + k));
    const wx = x + (i + 0.5) * (z.w / n) + Math.sin(time + i) * 6;
    ctx.globalAlpha = (0.15 + 0.4 * near) * sinp(v);
    ctx.beginPath();
    ctx.moveTo(wx, y - 8);
    ctx.quadraticCurveTo(wx + 8 * Math.sin(time * 2 + i), y - 16 - v * 10, wx - 4, y - 26 - v * 22);
    ctx.stroke();
  }
  ctx.restore();
  // faint stars twinkling in it
  for (let i = 0; i < n; i++) {
    const tw = sinp(loop(time * 0.7 + hash(i * 4.9 + k)));
    star(ctx, x + hash(i * 6.1 + k) * z.w, y - 8 - hash(i * 3.7) * 22, 1.2 + tw, tw * 0.6, NIGHT[0], time + i);
  }
  // near its beat: a cold shimmer along the floor
  if (near > 0.3) {
    ctx.save();
    ctx.globalAlpha *= (near - 0.3) * (0.5 + 0.5 * Math.sin(time * 14));
    pen(ctx, LILAC[1], 1.2);
    ctx.beginPath();
    ctx.moveTo(x, y - 1);
    ctx.lineTo(x + z.w, y - 1);
    ctx.stroke();
    ctx.restore();
  }
}
function darkHit(ctx, z, x, y, u, e, fade, time) {
  // a chill pulse across it, the smoke heaving up, the drained motes rising lilac with their trails
  const v = W(u, 0, 0.8);
  ctx.save();
  ctx.globalAlpha *= (1 - v) * 0.5;
  const g = ctx.createLinearGradient(0, y - 46, 0, y + 2);
  g.addColorStop(0, 'rgba(90,84,152,0)');
  g.addColorStop(1, 'rgba(90,84,152,0.9)');
  ctx.fillStyle = g;
  ctx.fillRect(x, y - 46, z.w, 48);
  ctx.restore();
  const n = Math.max(2, Math.round(z.w / 56));
  for (let i = 0; i < n; i++) {
    const vv = W(u, hash(i) * 0.15, 0.85);
    if (vv <= 0 || vv >= 1) continue;
    cloud(ctx, x + (i + 0.5) * (z.w / n), y - 8 - ease(vv) * 10, 14 + ease(vv) * 8, (1 - vv) * 0.45, SMOKE, i, 0.6);
  }
  for (let i = 0; i < n * 2; i++) {
    const vv = W(u, hash(i) * 0.25, 1);
    if (vv <= 0 || vv >= 1) continue;
    const mx = x + ((i + 0.5) / (n * 2)) * z.w + Math.sin(vv * 6 + i) * 4;
    const my = y - 6 - ease(vv) * 36;
    mote(ctx, mx, my, 1.3, sinp(vv), true);
    if (i % 3 === 0) sparkle(ctx, mx + 3, my - 6, 1.8 * sinp(vv), sinp(vv) * 0.8, LILAC[0]);
  }
}

// ---------- Silent Swoop ----------
function swoopWarn(ctx, z, x, y, p, time, high) {
  const dir = z.dir ?? 1;
  const W0 = x;
  const W1 = x + (z.w ?? 1400);
  const hy = high ? y - 74 : y - 10;
  const last = S(p, 0.82, 1);
  // the shadow gliding over, darker each pass, quicker as it comes (overhead: its shadow on the floor too)
  const ph = time * 0.45 + p * p * (z.warn ?? 2.4) * 0.6;
  const v = loop(ph);
  const sx = dir > 0 ? mix(W0 - 140, W1 + 140, v) : mix(W1 + 140, W0 - 140, v);
  const al = (0.15 + 0.45 * p) * sinp(v);
  if (high) {
    owlShadow(ctx, sx - dir * 20, y - 2, 110, dir, al * 0.5, time * 6, 0.22);
    owlShadow(ctx, sx, hy, 120, dir, al, time * 6, 0.6, 0.6);
  } else owlShadow(ctx, sx, y - 2, 140, dir, al, time * 6, 0.32, 0.3);
  // wind lines at that height, streaming the way it flies, some curling at their ends
  for (let i = 0; i < 12; i++) {
    const vv = loop(time * 0.9 + hash(i * 3.3));
    const lx = dir > 0 ? mix(W0, W1, vv) : mix(W1, W0, vv);
    const ly = hy - 4 - hash(i * 7.1) * 26;
    const wa = sinp(vv) * (0.2 + 0.6 * p);
    streak(ctx, lx - dir * 36, ly, lx, ly, 1.2, high ? 'rgba(200,196,240,0.6)' : 'rgba(230,220,200,0.6)', wa);
    if (i % 4 === 0) curl(ctx, lx + dir * 4, ly - 3, 3.4, wa * 0.8, dir, vv, high ? 'rgba(220,216,255,0.7)' : 'rgba(240,232,214,0.7)');
  }
  // a feather or two drifting down from its passing; dust stirred on the floor
  for (let i = 0; i < 3; i++) {
    const raw = time * 0.3 + hash(i * 6.6);
    const vv = loop(raw);
    const fx = W0 + hash(i * 4.4 + Math.floor(raw) * 1.3) * (W1 - W0);
    feather(ctx, fx + Math.sin(vv * 6) * 10, hy - 30 + vv * (y - hy + 20), 7, Math.sin(vv * 5 + i), sinp(vv) * 0.7 * p, Math.cos(vv * 7 + i));
  }
  if (!high) {
    for (let i = 0; i < 6; i++) {
      const vv = loop(time * 0.6 + hash(i * 5.3));
      dust(ctx, W0 + hash(i * 2.2) * (W1 - W0), y - 2, 2 + vv * 3, sinp(vv) * 0.4 * p);
    }
  }
  // at the last: its line pulsing, chevrons running along it
  if (last > 0.01) {
    ctx.save();
    ctx.globalAlpha *= last * (0.5 + 0.5 * Math.sin(time * 20));
    pen(ctx, high ? NIGHT[1] : GOLD[2], 3);
    ctx.beginPath();
    ctx.moveTo(W0, hy);
    ctx.lineTo(W1, hy);
    ctx.stroke();
    pen(ctx, '#ffffff', 1);
    ctx.stroke();
    ctx.restore();
    chevrons(ctx, W0 + 40, W1 - 40, hy - 10, dir, last * 0.8, time, high ? NIGHT[0] : GOLD[1], 10);
  }
}
function swoopHit(ctx, z, x, y, u, e, fade, time, high) {
  const dir = z.dir ?? 1;
  const W0 = x;
  const W1 = x + (z.w ?? 1400);
  const hy = high ? y - 74 : y - 12;
  // she rushes across: the silhouette, three blurred afterimages behind it, the gust and its wake
  const sxAt = (uu) => {
    const v = ease(W(uu, 0, 0.45));
    return dir > 0 ? mix(W0 - 160, W1 + 160, v) : mix(W1 + 160, W0 - 160, v);
  };
  const sx = sxAt(u);
  const oa = 1 - S(u, 0.4, 0.55);
  if (high) owlShadow(ctx, sx - dir * 30, y - 2, 150, dir, oa * 0.4, time * 10, 0.22);
  for (const [lag, k] of [[0.06, 0.15], [0.04, 0.25], [0.02, 0.4]]) owlShadow(ctx, sxAt(u - lag), hy, 170, dir, oa * k, time * 10 - lag * 20, high ? 0.6 : 0.42);
  owlShadow(ctx, sx, hy, 170, dir, oa * 0.95, time * 10, high ? 0.6 : 0.42, 0.7);
  for (let i = 0; i < 7; i++) {
    const ly = hy - 26 + (i / 6) * 48 + (hash(i * 5) - 0.5) * 10;
    const tail = 140 + hash(i) * 180;
    const lead = 20 + hash(i * 7) * 40;
    streak(ctx, sx - dir * (lead + tail), ly, sx - dir * lead, ly, 1 + hash(i * 3) * 1.4, high ? 'rgba(220,216,255,0.7)' : 'rgba(255,248,232,0.7)', (1 - S(u, 0.35, 0.7)) * 0.6);
  }
  // the wake: eddies curling behind where she passed
  for (let i = 0; i < 8; i++) {
    const t0 = (i / 8) * 0.4;
    const vv = W(u, t0, t0 + 0.5);
    if (vv <= 0 || vv >= 1) continue;
    const ex = dir > 0 ? mix(W0, W1, (i + 0.5) / 8) : mix(W1, W0, (i + 0.5) / 8);
    curl(ctx, ex, hy - 12 + (i % 2 ? 18 : -6), 7 + vv * 5, sinp(vv) * 0.7, -dir, vv, high ? 'rgba(220,216,255,0.75)' : 'rgba(255,246,230,0.75)');
  }
  // feathers kicked up in its wake, falling; down; dust rolling along the floor
  for (let i = 0; i < 14; i++) {
    const t0 = (i / 14) * 0.4;
    const vv = W(u, t0, t0 + 0.6);
    if (vv <= 0 || vv >= 1) continue;
    const fx = dir > 0 ? mix(W0, W1, i / 13) : mix(W1, W0, i / 13);
    feather(ctx, fx + Math.sin(vv * 6 + i) * 12, hy - 10 + vv * (y - hy - 4), 7 + hash(i) * 3, Math.sin(vv * 5 + i), 1 - S(vv, 0.7, 1), Math.cos(vv * 8 + i));
  }
  for (let i = 0; i < 6; i++) {
    const t0 = (i / 6) * 0.4;
    const vv = W(u, t0 + 0.05, t0 + 0.6);
    if (vv <= 0 || vv >= 1) continue;
    const fx = dir > 0 ? mix(W0, W1, (i + 0.3) / 6) : mix(W1, W0, (i + 0.3) / 6);
    down(ctx, fx - dir * vv * 30, hy + vv * 30, 2.6, (1 - vv) * 0.8, vv * 3 + i);
  }
  if (!high) {
    for (let i = 0; i < 10; i++) {
      const vv = W(u, (i / 10) * 0.3, 1);
      if (vv <= 0) continue;
      dust(ctx, (dir > 0 ? mix(W0, W1, i / 9) : mix(W1, W0, i / 9)) - dir * vv * 34, y - 2 - vv * 7, 4 + vv * 6, (1 - vv) * 0.7);
    }
  }
}

// ---------- Night Rounds (the beam) ----------
function beamWarn(ctx, z, x, y, p, time) {
  const cx = x + z.w / 2;
  const seed = z.step ?? 0;
  const near = S(p, 0.4, 1);
  // the beam searching in from the side, settling onto its patch of floor as it nears
  const off = (1 - ease(S(p, 0, 0.8))) * (seed % 2 ? -1 : 1) * 120 + Math.sin(time * 2 + seed) * 10 * (1 - near);
  const bx = cx + off;
  const top = y - 250;
  const al = 0.15 + 0.55 * S(p, 0.05, 1);
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, 'rgba(255,240,190,0)');
  g.addColorStop(0.5, 'rgba(255,240,190,0.35)');
  g.addColorStop(1, 'rgba(255,240,190,0.8)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 20, top);
  ctx.lineTo(cx + 20, top);
  ctx.lineTo(bx + z.w / 2, y);
  ctx.lineTo(bx - z.w / 2, y);
  ctx.closePath();
  ctx.fill();
  // its bright core and edges
  const cg = ctx.createLinearGradient(0, top, 0, y);
  cg.addColorStop(0, 'rgba(255,252,236,0)');
  cg.addColorStop(1, 'rgba(255,252,236,0.6)');
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.moveTo(cx - 6, top);
  ctx.lineTo(cx + 6, top);
  ctx.lineTo(bx + z.w * 0.18, y);
  ctx.lineTo(bx - z.w * 0.18, y);
  ctx.closePath();
  ctx.fill();
  pen(ctx, 'rgba(255,246,214,0.5)', 1);
  ctx.beginPath();
  ctx.moveTo(cx - 20, top);
  ctx.lineTo(bx - z.w / 2, y);
  ctx.moveTo(cx + 20, top);
  ctx.lineTo(bx + z.w / 2, y);
  ctx.stroke();
  // its spot on the floor: rings, a turning dotted ring
  ell(ctx, bx, y, z.w / 2, z.w * 0.12);
  ctx.fillStyle = 'rgba(255,240,190,0.4)';
  ctx.fill();
  pen(ctx, GOLD[2], 1.6);
  ctx.stroke();
  ell(ctx, bx, y, z.w * 0.3, z.w * 0.072);
  pen(ctx, 'rgba(255,250,230,0.8)', 1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,250,230,0.85)';
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const an = (i / 16) * TAU + time * 0.8;
    const px = bx + Math.cos(an) * z.w * 0.42;
    const py = y + Math.sin(an) * z.w * 0.1;
    ctx.moveTo(px + 0.9, py);
    ctx.ellipse(px, py, 0.9, 0.6, 0, 0, TAU);
  }
  ctx.fill();
  ctx.restore();
  // dust turning in it
  for (let i = 0; i < 8; i++) {
    const v = loop(time * 0.5 + hash(i * 3.1 + seed));
    const hh = v * 200;
    const wAt = mix(z.w / 2, 20, hh / 250);
    mote(ctx, mix(bx, cx, hh / 250) + (hash(i * 7) - 0.5) * wAt * 1.2, y - 10 - hh, 0.9, sinp(v) * al);
  }
  // the glare up where it comes from
  glow(ctx, cx, top, 30, GOLD[1], 0.4 * al);
  if (near > 0.5) rays(ctx, cx, top, 4, 30, 8, (near - 0.5) * 0.8, GOLD[0], time, 3);
}
function beamHit(ctx, z, x, y, u, e, fade, time) {
  const cx = x + z.w / 2;
  const top = y - 250;
  const fl = band(u, 0, 0.05, 0.14, 0.55);
  ctx.save();
  ctx.globalAlpha *= fl * 0.75;
  const g = ctx.createLinearGradient(0, top, 0, y);
  g.addColorStop(0, 'rgba(255,248,220,0)');
  g.addColorStop(1, 'rgba(255,250,236,1)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(cx - 16, top);
  ctx.lineTo(cx + 16, top);
  ctx.lineTo(cx + z.w / 2, y);
  ctx.lineTo(cx - z.w / 2, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  if (fl > 0.01) {
    ctx.save();
    ctx.translate(cx, y);
    ctx.scale(1, 0.24);
    rays(ctx, 0, 0, 10, z.w * 0.9, 12, fl * 0.6, GOLD[0], u, 10);
    ctx.restore();
    glow(ctx, cx, y - 6, z.w * 0.6, '#fff2c8', 0.5 * fl);
  }
  for (const [d, k] of [[0, 1], [0.1, 0.55]]) {
    const v = W(u, d, d + 0.5);
    if (v > 0 && v < 1) shock(ctx, cx, y, 10 + ease(v) * z.w * 0.7, (1 - v) * k, 1.6 * k, GOLD[2]);
  }
  // Spotted! over it
  const sp = band(u, 0.02, 0.1, 0.5, 0.8);
  if (sp > 0.01) {
    ctx.save();
    ctx.globalAlpha *= sp;
    const sz = 20 * springy(W(u, 0.02, 0.3));
    glow(ctx, cx, y - 62 - ease(u) * 10, sz * 1.6, GOLD[1], 0.5);
    cue(ctx, '!', cx, y - 62 - ease(u) * 10, sz, 1, Math.sin(u * 30) * 0.08 * (1 - u), GOLD[4], '#fff8e8');
    ctx.restore();
  }
  for (let i = 0; i < 10; i++) {
    const v = W(u, 0.02 + hash(i) * 0.1, 0.75);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.1 + 0.8 * (i / 9));
    sparkle(ctx, cx + Math.cos(an) * ease(v) * z.w * 0.7, y - 6 + Math.sin(an) * ease(v) * 40, 2.4 * (1 - v), 1 - v, GOLD[1]);
  }
  for (let i = 0; i < 5; i++) {
    const v = W(u, 0.1 + i * 0.05, 1);
    if (v > 0 && v < 1) ember(ctx, cx + (hash(i * 4) - 0.5) * z.w, y - 6 - v * 50, 1.1, sinp(v) * 0.8);
  }
}

// ---------- Forty Winks: HOO! (everyone) ----------
function hooWarn(ctx, z, x, y, p, time) {
  const [hx, hy] = headOf(z, x, y);
  const doze = 1 - S(p, 0.85, 0.95);
  const inA = S(p, 0.05, 0.25);
  // a soft night bubble of sleep round her head
  glow(ctx, hx, hy, 44, LILAC[2], 0.3 * doze * inA);
  // z's drifting up from her as she dozes, bigger and slower as she sinks
  for (let i = 0; i < 5; i++) {
    const v = loop(time * 0.32 + i / 5);
    zee(ctx, hx + 14 + v * 30 + Math.sin(v * 5 + i) * 6, hy - 8 - v * 54, 8 + v * 10, sinp(v) * doze * inA, Math.sin(v * 4) * 0.2);
  }
  // a dream bubble swelling and shrinking with her breath, a little moon and star inside it
  const br = 0.5 + 0.5 * Math.sin(time * 2.2);
  const bR = (6 + br * 5) * doze * inA;
  if (bR > 0.5) {
    const bx = hx - 18;
    const by = hy + 4;
    ctx.save();
    ell(ctx, bx, by, bR, bR);
    const bg = ctx.createRadialGradient(bx - bR * 0.3, by - bR * 0.3, 0, bx, by, bR);
    bg.addColorStop(0, 'rgba(246,234,255,0.5)');
    bg.addColorStop(1, 'rgba(168,136,216,0.25)');
    ctx.fillStyle = bg;
    ctx.fill();
    pen(ctx, 'rgba(216,192,244,0.8)', 1);
    ctx.stroke();
    ell(ctx, bx - bR * 0.38, by - bR * 0.4, bR * 0.22, bR * 0.14, -0.6);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fill();
    ctx.restore();
    moon(ctx, bx + bR * 0.1, by + bR * 0.1, bR * 0.32, 0.8, GOLD[1], 0.2, BINK);
    star(ctx, bx - bR * 0.3, by + bR * 0.25, bR * 0.16, 0.8, GOLD[0], time);
  }
  // a little moon and stars circling her head
  for (let i = 0; i < 4; i++) {
    const an = time * 1.1 + (i / 4) * TAU;
    const px = hx + Math.cos(an) * 26;
    const py = hy - 22 + Math.sin(an) * 6;
    const k = (0.6 + 0.4 * Math.sin(an)) * doze * inA;
    if (i === 0) moon(ctx, px, py, 3.4 * (0.8 + 0.2 * Math.sin(an)), k, GOLD[1], an, BINK);
    else star(ctx, px, py, 2.4 * (0.8 + 0.2 * Math.sin(an)), k, NIGHT[0], an);
  }
  // at the last: the bubble pops, her eyes snap open: the air round her quivering
  const pop = band(p, 0.84, 0.87, 0.9, 0.96);
  if (pop > 0.01) burst(ctx, hx - 18, hy + 4, 12, pop, LILAC[0], 6, p * 4);
  const wake = S(p, 0.85, 1);
  if (wake > 0.01) {
    for (let k = 0; k < 3; k++) {
      ctx.save();
      ctx.globalAlpha *= wake * (1 - k * 0.3);
      pen(ctx, k === 1 ? NIGHT[1] : GOLD[1], 2 - k * 0.5);
      ctx.beginPath();
      ctx.ellipse(hx, hy, 18 + k * 12 + Math.sin(time * 30 + k) * 2, 9 + k * 6, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.globalAlpha *= wake;
    cue(ctx, '!', hx + 22, hy - 30, 14 * springy(W(p, 0.86, 1)), 1, 0.15, GOLD[4], '#fff8e8');
    ctx.restore();
  }
}
function hooHit(ctx, z, x, y, u, e, fade, time) {
  const [hx, hy] = headOf(z, x, y);
  // HOO! thrown out, each letter shaking loose
  const pop = springy(W(u, 0, 0.35));
  glow(ctx, hx + 6, hy - 34, Math.max(1, 50 * pop), NIGHT[1], 0.35 * (1 - S(u, 0.6, 0.95)));
  letters(ctx, 'HOO!', hx + 6, hy - 34 - ease(u) * 16, 22 * (0.3 + 0.7 * pop), NIGHT[3], NIGHT[0], (j) => ({ dx: (j - 1.5) * S(u, 0.45, 1) * 8 + Math.sin(u * 40 + j) * 1.5 * (1 - u), dy: -S(u, 0.45, 1) * (6 + hash(j) * 10), rot: (hash(j * 3) - 0.5) * S(u, 0.45, 1) * 0.8, al: 1 - S(u, 0.7, 0.95) }));
  // scalloped sound rings, gusts blowing outward both ways, curling at their ends
  for (const [d, k] of [[0, 1], [0.08, 0.7], [0.16, 0.45]]) {
    const v = W(u, d, d + 0.6);
    if (v <= 0 || v >= 1) continue;
    scallopRing(ctx, hx, hy + 30, 20 + ease(v) * 560, 0.35, (1 - v) * k, NIGHT[1], 4 * (1 - v) + 0.6);
  }
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const v = W(u, 0.02 + i * 0.02, 0.6 + i * 0.02);
      if (v <= 0 || v >= 1) continue;
      const ly = y - 10 - i * 12;
      const lx = x + sd * (30 + ease(v) * 420);
      streak(ctx, lx - sd * 64, ly, lx, ly, 1.8, 'rgba(232,228,255,0.85)', 1 - v);
      if (i % 2 === 0) curl(ctx, lx + sd * 4, ly - 3, 4, (1 - v) * 0.8, sd, v);
    }
  }
  // feathers and down blown off her, the circling stars flung away, z's scattering
  for (let i = 0; i < 16; i++) {
    const v = W(u, 0.02 + hash(i) * 0.08, 0.95);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 16) * TAU;
    const out = ease(W(v, 0, 0.35));
    feather(ctx, hx + Math.cos(an) * out * (40 + hash(i) * 56), hy + 20 + Math.sin(an) * out * 30 + easeIn(W(v, 0.3, 1)) * 44, 8, an + v * 4, 1 - S(v, 0.7, 1), Math.cos(v * 8 + i));
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.04 + i * 0.02, 0.8);
    if (v <= 0 || v >= 1) continue;
    const an = (i / 6) * TAU + 0.4;
    down(ctx, hx + Math.cos(an) * ease(v) * 60, hy + 10 + Math.sin(an) * ease(v) * 30, 3, (1 - v) * 0.8, v * 4);
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.02 + i * 0.03, 0.7 + i * 0.03);
    if (v <= 0 || v >= 1) continue;
    const an = -Math.PI * (0.1 + 0.8 * (i / 5));
    const px = hx + Math.cos(an) * ease(v) * 120;
    const py = hy - 20 + Math.sin(an) * ease(v) * 60;
    if (i % 2) star(ctx, px, py, 3 * (1 - v * 0.5), 1 - v, NIGHT[0], v * 6);
    else zee(ctx, px, py, 10 * (1 - v * 0.4), 1 - v, v * 3 * (i % 4 ? 1 : -1));
  }
  for (let i = 0; i < 6; i++) {
    const v = W(u, 0.05, 0.9);
    if (v > 0 && v < 1) dust(ctx, x + (i - 2.5) * 30 + (i < 3 ? -1 : 1) * ease(v) * 64, y - 2, 4 + v * 5, (1 - v) * 0.6);
  }
}

// ---------- Contagious Yawn (outside her glow) ----------
function yawnWarn(ctx, z, x, y, p, time) {
  const inner = z.inner ?? 104;
  const last = S(p, 0.82, 1);
  // her lantern's glow: a safe gold ring round her, rays laid out within it
  ctx.save();
  ctx.globalAlpha *= 0.35 + 0.4 * S(p, 0, 0.5);
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, inner);
  g.addColorStop(0, 'rgba(255,232,170,0.5)');
  g.addColorStop(0.85, 'rgba(255,214,140,0.35)');
  g.addColorStop(1, 'rgba(255,214,140,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, inner, 0, TAU);
  ctx.fill();
  rays(ctx, 0, 0, 14, inner * 0.95, 12, 0.3 + 0.2 * last, GOLD[1], time * 0.1, 10);
  ctx.restore();
  nightRing(ctx, x, y, inner * (1 + last * 0.03 * Math.sin(time * 16)), S(p, 0, 0.3), time, 8, GOLD[2], 0.25);
  glow(ctx, x, y - 40, inner * 0.9, GOLD[1], 0.18 + 0.1 * last);
  // the low mist along the floor outside her glow, thickening
  ctx.save();
  ctx.globalAlpha *= 0.12 + 0.3 * p;
  const lg = ctx.createLinearGradient(0, y - 30, 0, y + 2);
  lg.addColorStop(0, 'rgba(180,154,224,0)');
  lg.addColorStop(1, 'rgba(180,154,224,0.8)');
  ctx.fillStyle = lg;
  ctx.fillRect(x + inner, y - 30, 640, 32);
  ctx.fillRect(x - inner - 640, y - 30, 640, 32);
  ctx.restore();
  // lilac drowse rising outside it: soft clouds, z's, slow sparkles
  for (const sd of [-1, 1]) {
    for (let i = 0; i < 8; i++) {
      const v = loop(time * 0.18 + hash(i * 2.1 + sd));
      const mx = x + sd * (inner + 30 + hash(i * 5.7) * 520);
      cloud(ctx, mx + Math.sin(v * 4 + i) * 6, y - 14 - v * 60, 10 + v * 10 + last * 4, sinp(v) * (0.1 + 0.3 * p), MIST, i * 3 + (sd > 0 ? 1 : 0), 0.85);
      if (i % 3 === 0) zee(ctx, mx + 10, y - 40 - v * 80, 7 + v * 5, sinp(v) * 0.7 * S(p, 0.2, 0.5), Math.sin(v * 3) * 0.2);
      if (i % 2) sparkle(ctx, mx - 14, y - 30 - v * 70, 1.8, sinp(loop(v * 2)) * 0.6 * p, LILAC[0]);
    }
  }
}
function yawnHit(ctx, z, x, y, u, e, fade, time) {
  const inner = z.inner ?? 104;
  // a lilac wash over the room outside her glow
  const wa = band(u, 0.05, 0.2, 0.5, 1) * 0.3;
  if (wa > 0.01) {
    for (const sd of [-1, 1]) {
      ctx.save();
      ctx.globalAlpha *= wa;
      // (soft all round: fading up, and fading in from the glow's edge)
      const vg = ctx.createLinearGradient(0, y - 130, 0, y + 2);
      vg.addColorStop(0, 'rgba(216,192,244,0)');
      vg.addColorStop(1, 'rgba(216,192,244,1)');
      ctx.fillStyle = vg;
      ctx.beginPath();
      ctx.moveTo(x + sd * inner * 0.8, y + 2);
      ctx.quadraticCurveTo(x + sd * (inner + 40), y - 60, x + sd * (inner + 140), y - 130);
      ctx.lineTo(x + sd * 820, y - 130);
      ctx.lineTo(x + sd * 820, y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }
  // a wave of sleepy mist rolling out over the room from the edge of her glow, both ways
  for (const sd of [-1, 1]) {
    for (let k = 0; k < 10; k++) {
      const v = W(u, k * 0.03, 0.7 + k * 0.03);
      if (v <= 0 || v >= 1) continue;
      const mx = x + sd * (inner + ease(v) * 600 - k * 20);
      cloud(ctx, mx, y - 22 - Math.sin(k * 2) * 14, 22 + ease(v) * 14, (1 - v) * 0.38, MIST, k + (sd > 0 ? 20 : 0), 0.8);
    }
    for (let i = 0; i < 5; i++) {
      const v = W(u, 0.1 + i * 0.07, 1);
      if (v > 0) zee(ctx, x + sd * (inner + 60 + i * 100), y - 40 - v * 56, 12 + v * 4, sinp(v), sd * 0.2);
    }
    for (let i = 0; i < 6; i++) {
      const v = W(u, 0.15 + i * 0.05, 1);
      if (v > 0 && v < 1) sparkle(ctx, x + sd * (inner + 40 + hash(i * 3 + sd) * 520), y - 20 - v * 60, 2 * sinp(v), sinp(v), LILAC[0]);
    }
  }
  // the glow's ring sparkling: safe
  nightRing(ctx, x, y, inner, 1 - S(u, 0.4, 1), time, 8, GOLD[2], 0.25);
  for (let i = 0; i < 12; i++) {
    const v = W(u, hash(i) * 0.3, 1);
    if (v <= 0) continue;
    const an = (i / 12) * TAU + u;
    sparkle(ctx, x + Math.cos(an) * inner, y + Math.sin(an) * inner * 0.24 - v * 12, 2.4 * sinp(v), sinp(v), GOLD[1]);
  }
}

// ---------- Last Light (everyone to the lantern) ----------
// A wall of night from edge out toward sd: its dark, a rolling bank of smoke along its front, wisps reaching
// out of it, stars deep in it.
function darkWall(ctx, y, edge, sd, al, time, p) {
  if (al <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= al;
  const g = ctx.createLinearGradient(edge, 0, edge + sd * 160, 0);
  g.addColorStop(0, 'rgba(22,20,46,0)');
  g.addColorStop(0.4, 'rgba(22,20,46,0.6)');
  g.addColorStop(1, 'rgba(22,20,46,0.88)');
  ctx.fillStyle = g;
  ctx.fillRect(Math.min(edge, edge + sd * 900), y - 320, 900, 324);
  ctx.restore();
  // (low soft banks rolling along the floor at its foot, see-through: clouds stacked up its front read as a
  // column of balls)
  for (let i = 0; i < 3; i++) {
    const v = loop(time * 0.3 + hash(i * 3 + sd));
    cloud(ctx, edge + sd * (20 + i * 46 + Math.sin(time * 0.8 + i) * 8), y - 8, 30 + hash(i * 5) * 10, al * 0.5 * (0.7 + 0.3 * sinp(v)), SMOKE, i + (sd > 0 ? 9 : 0), 0.5);
  }
  for (let i = 0; i < 6; i++) {
    const v = loop(time * 0.6 + hash(i * 3 + sd));
    wisp(ctx, edge - sd * 4, y - 20 - i * 46, 5, sinp(v) * 0.5 * al * S(p, 0.1, 0.4), -sd, v);
    star(ctx, edge + sd * (60 + hash(i * 7) * 120), y - 30 - hash(i * 2) * 240, 1.6 + hash(i) * 1.2, al * 0.6 * sinp(loop(time * 0.5 + hash(i * 9))), NIGHT[0], time * 0.3 + i);
  }
}
function lastWarn(ctx, z, x, y, p, time) {
  const inner = z.inner ?? 86;
  const half = 700;
  const last = S(p, 0.8, 1);
  // the dark creeping in from both walls toward the light
  const creep = ease(p) * (half - inner - 30);
  for (const sd of [-1, 1]) darkWall(ctx, y, x + sd * (half - creep), sd, 1, time, p);
  // the light: its pool, rays laid out on the floor, a starred ring that must hold everyone
  const flick = 1 + 0.5 * last * (0.6 + 0.4 * Math.sin(time * 14));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  const g2 = ctx.createRadialGradient(0, 0, 0, 0, 0, inner);
  g2.addColorStop(0, 'rgba(255,236,180,0.65)');
  g2.addColorStop(1, 'rgba(255,214,140,0.12)');
  ctx.fillStyle = g2;
  ctx.beginPath();
  ctx.arc(0, 0, inner, 0, TAU);
  ctx.fill();
  rays(ctx, 0, 0, 12, inner * 0.95, 12, 0.4 * flick, GOLD[1], time * 0.08, 10);
  ctx.restore();
  nightRing(ctx, x, y, inner * (1 - last * 0.03 * (0.5 + 0.5 * Math.sin(time * 16))), 1, time, 6, GOLD[2], 0.2);
  glow(ctx, x, y - 50, inner * 1.2, GOLD[2], 0.22 * flick);
  // her staff stood in the floor, the lantern hanging off its hook on its chain
  const drop = springy(W(p, 0, 0.18));
  const dy = (1 - Math.min(1, drop)) * 60;
  const da = clamp(drop, 0, 1);
  crook(ctx, x - 8, y - 60 - dy, 6, 0, da, time);
  chain(ctx, x + 0.5, y - 58 - dy, x + 1, y - 50 - dy, 2.6, da);
  lantern(ctx, x + 1, y - 32 - dy, 5, flick, da, time);
  if (p > 0.12 && p < 0.3) dust(ctx, x - 8, y - 1, 4 + (p - 0.12) * 40, (0.3 - p) * 4);
  // embers rising off it, motes circling in the light
  for (let i = 0; i < 8; i++) {
    const v = loop(time * 0.45 + hash(i * 2.2));
    if (i % 2) ember(ctx, x + Math.sin(v * 5 + i) * 10, y - 60 - v * 80, 1.2, sinp(v) * 0.8);
    else {
      const an = v * TAU + i;
      mote(ctx, x + Math.cos(an) * inner * 0.7, y - 6 - v * 30 + Math.sin(an) * 4, 1.1, sinp(v));
    }
  }
}
function lastHit(ctx, z, x, y, u, e, fade, time) {
  const inner = z.inner ?? 86;
  // the dark slams in from both walls to the light's edge, then draws back, its smoke rolling away
  const slam = ease(W(u, 0, 0.12));
  const back = S(u, 0.5, 1);
  for (const sd of [-1, 1]) darkWall(ctx, y, x + sd * mix(inner + 120, inner + 8, slam) + sd * back * 520, sd, 1 - back, time, 1);
  // the light flares and holds: rays, a burst, shock rings
  const fl = band(u, 0.06, 0.1, 0.22, 0.65);
  if (fl > 0.01) {
    glow(ctx, x, y - 40, inner * 1.7, '#fff0c8', 0.65 * fl);
    rays(ctx, x, y - 40, 14, inner * 1.25, 14, fl * 0.45, GOLD[0], u, 8);
    burst(ctx, x, y - 44, 44, fl, '#fff6dc', 10, u);
  }
  for (const [d, k] of [[0.06, 1], [0.14, 0.6]]) {
    const v = W(u, d, d + 0.55);
    if (v > 0 && v < 1) shock(ctx, x, y, inner * (0.6 + ease(v) * 0.6), (1 - v) * k, 2 * k, GOLD[2]);
  }
  const ka = 1 - S(u, 0.6, 0.95);
  nightRing(ctx, x, y, inner, 1 - S(u, 0.5, 0.95), time, 6, GOLD[2], 0.2 + fl);
  crook(ctx, x - 8, y - 60, 6, 0, ka, time);
  chain(ctx, x + 0.5, y - 58, x + 1, y - 50, 2.6, ka);
  lantern(ctx, x + 1, y - 32, 5, 1.6 - u, ka, time);
  for (let i = 0; i < 14; i++) {
    const vv = W(u, 0.08 + hash(i) * 0.1, 0.9);
    if (vv <= 0 || vv >= 1) continue;
    const an = (i / 14) * TAU;
    sparkle(ctx, x + Math.cos(an) * (20 + ease(vv) * inner * 1.1), y - 40 + Math.sin(an) * (10 + ease(vv) * 46), 2.6 * (1 - vv), 1 - vv, GOLD[1]);
  }
  for (let i = 0; i < 10; i++) {
    const vv = W(u, 0.1 + hash(i * 3) * 0.3, 1);
    if (vv <= 0 || vv >= 1) continue;
    ember(ctx, x + (hash(i * 5.5) - 0.5) * inner * 1.4 + Math.sin(vv * 6 + i) * 6, y - 20 - vv * 90, 1.3, sinp(vv));
  }
}

export const NQ_FX = {
  nqHook: { warn: hookWarn, hit: hookHit },
  nqSweep: { warn: sweepWarn, hit: sweepHit },
  nqGaze: { warn: gazeWarn, hit: gazeHit },
  nqFeather: { warn: featherWarn, hit: featherHit },
  nqPool: { warn: poolWarn, hit: poolHit },
  nqDark: { warn: darkWarn, hit: darkHit },
  nqSwoopLo: { warn: (c, z, x, y, p, t) => swoopWarn(c, z, x, y, p, t, false), hit: (c, z, x, y, u, e, f, t) => swoopHit(c, z, x, y, u, e, f, t, false) },
  nqSwoopHi: { warn: (c, z, x, y, p, t) => swoopWarn(c, z, x, y, p, t, true), hit: (c, z, x, y, u, e, f, t) => swoopHit(c, z, x, y, u, e, f, t, true) },
  nqBeam: { warn: beamWarn, hit: beamHit },
  nqHoo: { warn: hooWarn, hit: hooHit },
  nqYawn: { warn: yawnWarn, hit: yawnHit },
  nqLast: { warn: lastWarn, hit: lastHit },
};
// How long each landing plays (s): world/bossfight.js LOOK_HOLD has the same.
export const NQ_HOLD = { nqHook: 1.1, nqSweep: 1.2, nqGaze: 1.3, nqFeather: 1, nqPool: 0.8, nqDark: 0.6, nqSwoopLo: 1.2, nqSwoopHi: 1.2, nqBeam: 0.9, nqHoo: 1.4, nqYawn: 1.4, nqLast: 1.5 };
export const NQ_OWN_WARN = Object.keys(NQ_FX);
