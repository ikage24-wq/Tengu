// The Canopy Door (Rootwood Hollow's first room, rebuilt 2026-11-29 from the player's OK'd concept;
// data/maps.js hollow1, `painted: 'canopydoor'`): inside the oldest tree, from the knothole door high
// in its trunk down to the sap well among its roots.
//   drawCanopyBack     the trunk's inner wall (scenery.js, in place of a sky): warm heartwood grain,
//                      darker up in the crown and amber down by the sap; the knothole door with the
//                      moon outside and its beam of moonlight; the cut-branch rings in the wall, each
//                      with the one word he said that day
//   drawCanopyGround   behind the walkers (scenery.js BEHIND_GROUND; the floor is painted): the owls'
//                      old nest, glowcaps, the roots arching down into the sap well, the well's glowing
//                      sap, the root arch round the door out, the trunk's floor
//   drawCanopyLedge    the floors: great limbs ('cdLimb') and shelf fungus ('cdFungus') (terrain.js)
//   drawCanopyObject   a Listening Trumpet: a bark ear-trumpet in the wall; listened to, his word
//                      comes out of it a letter at a time (render/scene.js; world/dungeon.js)
import { TAU, cr, poly, ell, rgba, mixHex, lin, rad, ribbon, piece, drawPiece, star4 } from '../bossart/kit.js';

const ID = 'hollow1';
const GROUND = 1040;
const OUT = '#3a2214';
const BARK = ['#a8744a', '#8a5a34', '#6a4226', '#4a2a16', '#2e1a0e'];
const MOSS = ['#9ad884', '#6ab85a', '#4a8a44', '#2e5a2e'];
const SAP = ['#fff2b0', '#ffd27a', '#f0a03a', '#b86a1a'];
const RINGS = [[600, 130, 46, '...the'], [1180, 160, 38, '...rain'], [430, 420, 42, '...was'], [1290, 400, 50, '...nice'], [880, 650, 40, '...today']];
const DOOR = { x: 170, y: 190 };
const NEST = [240, 790];
const CAPS = [[120, 300], [1500, 300], [700, 540], [1460, 540], [820, 790], [100, 1040], [1180, 1040]];
const WELL = { x: 800, y: GROUND };

const both = (ctx, pc) => {
  drawPiece(ctx, pc, 'line');
  drawPiece(ctx, pc, 'fill');
};
const at = (ctx, x, y, pc) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
function glow(ctx, x, y, r, c, a) {
  if (a <= 0.005 || r <= 0.5) return;
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(c, a));
  g.addColorStop(1, rgba(c, 0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}
// a steady pseudo-random number for a spot (the grain and the moss stay put)
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// A soft mossy top along a ledge from x0 to x1 at y (round tufts, never spiky): the outline of it.
function mossTop(x0, x1, y, lift = 4, seed = 0) {
  const pts = [[x0, y + 2]];
  for (let x = x0; x <= x1; x += 4) pts.push([x, y - 1 - lift * Math.abs(Math.sin(((x - x0) / 11 + hash(seed + Math.floor((x - x0) / 22)) * 0.6) * Math.PI)) * 0.8]);
  pts.push([x1, y + 2], [x1, y + 5], [x0, y + 5]);
  return poly(pts);
}

// ---------- Pieces ----------
const TILE = { w: 320, h: 360 };
// a stretch of the trunk's inner wall: heartwood grain running up it, wavy, with a few knots of grain
function grainPiece(v) {
  return piece(`cd:grain${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    for (let i = 0; i < 18; i++) {
      const x0 = hash(v * 31 + i) * TILE.w;
      const w = 0.8 + hash(v * 17 + i) * 2.2;
      const dark = hash(v * 7 + i) < 0.55;
      const pts = [];
      for (let y = -10; y <= TILE.h + 10; y += 30) pts.push([x0 + Math.sin(y / (50 + hash(i) * 20) + i + v) * 10, y]);
      P.stroke(cr(pts, false, 4), rgba(dark ? '#2a160c' : '#c8925a', dark ? 0.22 : 0.16), w);
    }
    // a knot or two where a branch once grew: grain swirling round it (never a hole)
    for (let k = 0; k < 2; k++) {
      const x = 40 + hash(v * 13 + k) * (TILE.w - 80);
      const y = 40 + hash(v * 29 + k) * (TILE.h - 80);
      for (let r = 4; r < 22; r += 5) P.stroke(cr([[x - r, y], [x, y - r * 1.6], [x + r, y], [x, y + r * 1.6]], true, 5), rgba('#2a160c', 0.14), 1.2);
    }
  }, { out: OUT, lw: 0 });
}
function doorPiece() {
  return piece('cd:door', [-100, -112, 100, 112], (P) => {
    const rim = ell(0, 0, 94, 106);
    P.add(rim, rad(-20, -30, 120, [[0, BARK[1]], [1, BARK[4]]]), true, { lw: 2 });
    for (let r = 0; r < 4; r++) P.stroke(cr([[-86 + r * 4, 30], [-90 + r * 3, -40], [-40, -98 + r * 4], [30, -100 + r * 4], [86 - r * 4, -30]], false, 6), rgba('#c8925a', 0.22), 1.6, { clip: rim });
    const sky = ell(0, 4, 72, 84);
    P.add(sky, lin(0, -80, 0, 88, [[0, '#1e2a5a'], [0.6, '#3a4a8a'], [1, '#7a8ac0']]), true, { lw: 2.4, lc: BARK[4] });
    // the moon outside, a few stars, the far treetops at the bottom of the opening
    P.detail(ell(-18, -30, 22, 22), '#fff6d8', { clip: sky });
    P.detail(ell(-24, -36, 8, 6), rgba('#ffffff', 0.6), { clip: sky });
    for (let i = 0; i < 9; i++) star4(P, -50 + hash(i) * 100, -64 + hash(i + 9) * 80, 1.4 + hash(i + 3) * 1.6, rgba('#fffbe8', 0.9), 0, { clip: sky });
    P.detail(poly(cr([[-80, 60], [-50, 44], [-30, 52], [-6, 36], [20, 50], [44, 38], [80, 56], [80, 100], [-80, 100]], true, 4)), '#1a2a3a', { clip: sky });
    // moss and a leaf or two hanging over its rim
    P.add(poly(cr([[-80, -54], [-60, -80], [-20, -100], [20, -100], [10, -90], [-24, -88], [-56, -70], [-72, -48]], true, 4)), lin(0, -100, 0, -50, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.2 });
    for (const [x, y, a] of [[-58, -76, 0.6], [-30, -94, 0.2], [6, -98, -0.3]]) P.add(ell(x, y + 14, 5, 9, a), MOSS[1], true, { lw: 0.9 });
  }, { out: BARK[4], lw: 2 });
}
function ringPiece(r) {
  return piece(`cd:ring${r}`, [-r - 6, -r - 6, r + 6, r + 6], (P) => {
    const disc = ell(0, 0, r, r * 0.92);
    P.add(disc, rad(-r * 0.25, -r * 0.25, r * 1.2, [[0, '#f2cc94'], [0.6, '#d8a46a'], [1, '#a8743e']]), true, { lw: 2.4, lc: BARK[3] });
    for (let k = 1; k < 7; k++) P.stroke(cr([[r * 0.04 * k - (r * k) / 7.4, 0], [r * 0.04 * k, (-r * 0.92 * k) / 7.4], [r * 0.04 * k + (r * k) / 7.4, 0], [r * 0.04 * k, (r * 0.92 * k) / 7.4]], true, 6), rgba('#8a5428', 0.42), 1.1, { clip: disc });
    // the bark round its rim
    P.band(null, cr([[-r, 0], [0, -r * 0.92], [r, 0], [0, r * 0.92]], true, 8), () => 3.2, BARK[2], { n: 8 });
    P.detail(ell(-r * 0.3, -r * 0.4, r * 0.3, r * 0.14, -0.4), rgba('#ffffff', 0.25), { clip: disc, blur: 0.8 });
  }, { out: BARK[4], lw: 2 });
}
// A ledge's body, `w` long and `d` deep, its top flat, its ends rounded: the curve through a few points spaced a
// whole ledge apart overshot at the ends (a thin lip sticking out past them, lumps under it), so the ends are their own
// closely spaced curves.
function ledgeBody(w, d) {
  const capR = cr([[w - 8, -1], [w - 2, 3], [w, 10], [w, d - 8], [w - 3, d - 3], [w - 10, d]], false, 4);
  const capL = cr([[10, d], [3, d - 3], [0, d - 8], [0, 10], [2, 3], [8, -1]], false, 4);
  return poly([[8, -1], [w / 2, -1.5], ...capR, [w / 2, d + 1.5], ...capL]);
}
function limbPiece(w) {
  return piece(`cd:limb${w}`, [-6, -16, w + 6, 40], (P) => {
    const body = ledgeBody(w, 34);
    P.add(body, lin(0, 0, 0, 36, [[0, BARK[1]], [0.55, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    for (let x = 14; x < w - 10; x += 44) P.stroke([[x, 9], [x + 24, 22]], rgba('#d8a46a', 0.28), 1.6, { clip: body });
    P.detail(poly(cr([[4, 6], [w - 4, 6], [w - 8, 12], [8, 12]], true, 2)), rgba('#ffffff', 0.1), { clip: body });
    // moss along its top, with little white flowers
    P.add(mossTop(2, w - 2, 3, 4, w), lin(0, -6, 0, 7, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1.1, lc: MOSS[3] });
    for (let x = 24; x < w - 14; x += 70 + Math.round(hash(x) * 30)) {
      for (let p = 0; p < 5; p++) P.add(ell(x + Math.cos((p * TAU) / 5) * 3, -7 + Math.sin((p * TAU) / 5) * 3, 2.2, 1.4, p), '#ffffff', false);
      P.add(ell(x, -7, 1.5, 1.5), '#ffd86a', false);
    }
  }, { out: BARK[4], lw: 2 });
}
function fungusPiece(w) {
  return piece(`cd:fungus${w}`, [-6, -16, w + 6, 36], (P) => {
    const cap = poly(cr([[0, 2], [w * 0.25, -6], [w * 0.75, -6], [w, 2], [w * 0.86, 22], [w * 0.5, 30], [w * 0.14, 22]], true, 6));
    P.add(cap, lin(0, -6, 0, 30, [[0, '#f8e2b8'], [0.5, '#e0b47a'], [1, '#a8743e']]), true, { lw: 2 });
    for (let k = 1; k < 4; k++) P.stroke(cr([[10, k * 6], [w / 2, k * 6 - 6], [w - 10, k * 6]], false, 6), rgba('#8a5a30', 0.38), 1.2, { clip: cap });
    P.detail(poly(cr([[w * 0.2, -2], [w * 0.6, -4], [w * 0.5, 2], [w * 0.22, 3]], true, 4)), rgba('#ffffff', 0.3), { clip: cap, blur: 0.8 });
    // a little moss on its top edge
    P.add(mossTop(w * 0.12, w * 0.88, -2, 3.5, w + 7), lin(0, -7, 0, 4, [[0, MOSS[0]], [1, MOSS[1]]]), true, { lw: 1, lc: MOSS[3] });
  }, { out: BARK[3], lw: 2 });
}
function nestPiece() {
  return piece('cd:nest', [-56, -34, 56, 4], (P) => {
    const bowl = poly(cr([[-52, -14], [52, -14], [40, 0], [-40, 0]], true, 4));
    P.add(bowl, lin(0, -14, 0, 0, [[0, '#a8844a'], [1, '#6a4a26']]), true, { lw: 1.6 });
    for (let k = 0; k < 14; k++) P.stroke([[-50 + k * 7.6, -16], [-42 + k * 7.6, -2]], rgba('#4a3018', 0.55), 1, { clip: bowl });
    for (let k = 0; k < 6; k++) P.stroke([[-48 + k * 18, -14], [-40 + k * 18, -26 + (k % 2) * 4]], '#8a6a3a', 1.6);
    // a soft feather left behind
    P.add(poly(cr([[14, -22], [24, -30], [30, -26], [20, -18]], true, 3)), '#f4ece0', true, { lw: 0.8 });
  }, { out: '#3a2410', lw: 1.6 });
}
function capsPiece(v) {
  return piece(`cd:caps${v}`, [-20, -26, 24, 2], (P) => {
    for (const [dx, h, r] of v ? [[-10, 12, 7], [3, 19, 9], [14, 9, 6]] : [[-8, 15, 8], [7, 10, 6]]) {
      P.add(poly(ribbon(cr([[dx, 0], [dx + 1, -h / 2], [dx, -h]], false, 3), () => 1.6, {})), '#f0fff8', true, { lw: 0.6 });
      const c = poly(cr([[dx - r, -h], [dx, -h - r * 0.75], [dx + r, -h], [dx, -h + 1.5]], true, 4));
      P.add(c, lin(0, -h - r, 0, -h, [[0, '#c8fff4'], [1, '#4ad8c8']]), true, { lw: 0.8 });
      P.detail(ell(dx - r * 0.3, -h - r * 0.4, r * 0.3, r * 0.15), rgba('#ffffff', 0.7), { clip: c });
    }
  }, { out: '#1e5a5a', lw: 0.8 });
}
function rootPiece(i) {
  // a great root arching from the wall down into the sap well
  const R = [[[0, -140], [120, -40], [460, -40], [640, 0]], [[0, -140], [-120, -40], [-460, -40], [-640, 0]], [[0, -100], [160, -10], [380, -24], [520, 0]], [[0, -100], [-160, -10], [-380, -24], [-520, 0]]][i];
  const xs = R.map((p) => p[0]);
  return piece(`cd:root${i}`, [Math.min(...xs) - 20, -170, Math.max(...xs) + 20, 14], (P) => {
    const line = cr(R, false, 10);
    P.add(poly(ribbon(line, (u) => 16 - u * 8, { n: 18 })), lin(0, -140, 0, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.8 });
    P.stroke(line.map(([x, y]) => [x, y - 5]), rgba('#c8925a', 0.35), 2.4);
    // moss in its crook
    P.add(ell(R[1][0], R[1][1] - 9, 18, 5), MOSS[1], true, { lw: 0.8 });
  }, { out: BARK[4], lw: 1.8 });
}
function wellPiece() {
  return piece('cd:well', [-190, -24, 190, 18], (P) => {
    const pool = ell(0, 6, 176, 18);
    P.add(pool, lin(0, -10, 0, 22, [[0, SAP[1]], [0.6, SAP[2]], [1, SAP[3]]]), true, { lw: 2.4, lc: '#6a3a14' });
    P.detail(ell(-50, 2, 60, 4), rgba('#fffbe0', 0.7), { clip: pool, blur: 1 });
    // stones and moss round its lip
    for (let k = 0; k < 9; k++) {
      const a = Math.PI + (k / 8) * Math.PI;
      P.add(ell(Math.cos(a) * 176, 6 + Math.sin(a) * 18 - 2, 12, 6), k % 2 ? '#8a7a6a' : '#6a5a4a', true, { lw: 1 });
    }
    P.add(ell(-150, -6, 18, 5), MOSS[1], true, { lw: 0.8 });
    P.add(ell(140, -4, 22, 5), MOSS[1], true, { lw: 0.8 });
  }, { out: '#3a2410', lw: 2 });
}
function archPiece() {
  // the roots framing the door out (the seal itself is drawn with the doors: render/dungeon.js)
  return piece('cd:arch', [-80, -170, 80, 4], (P) => {
    for (const s of [-1, 1]) {
      const line = cr([[s * 60, 0], [s * 66, -70], [s * 48, -130], [0, -156]], false, 8);
      P.add(poly(ribbon(line, (u) => 14 - u * 6, { n: 12 })), lin(0, -150, 0, 0, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 1.6 });
      P.stroke(line.map(([x, y]) => [x - s * 3, y]), rgba('#c8925a', 0.3), 2);
    }
    P.add(ell(0, -154, 26, 8), MOSS[1], true, { lw: 1 });
    for (const x of [-12, 4, 18]) P.add(poly(ribbon(cr([[x, -150], [x + 2, -128], [x - 1, -112]], false, 4), () => 1.4, {})), MOSS[2], true, { lw: 0.6 });
  }, { out: BARK[4], lw: 1.6 });
}
function floorPiece(w) {
  return piece(`cd:floor${w}`, [0, -8, w, 44], (P) => {
    P.add(poly([[0, 0], [w, 0], [w, 44], [0, 44]]), lin(0, 0, 0, 44, [[0, '#6a4022'], [0.4, '#4a2a16'], [1, '#2a160a']]), false);
    for (let x = 10; x < w; x += 38 + Math.round(hash(x) * 20)) P.stroke([[x, 8], [x + 30, 18]], rgba('#c8925a', 0.18), 1.4);
    P.add(mossTop(0, w, 2, 4, 3), lin(0, -6, 0, 6, [[0, MOSS[0]], [1, MOSS[2]]]), false);
  }, { out: OUT, lw: 0 });
}
function trumpetPiece() {
  // a bark ear-trumpet growing out of the wall: a curled tube from the bark (right) flaring into a
  // wide bell turned to the room (left), its rim lit, its throat in soft shade; moss on the lip
  return piece('cd:trumpet', [-34, -64, 48, 6], (P) => {
    const tube = cr([[42, -58], [46, -40], [36, -26], [18, -28]], false, 6);
    P.add(poly(ribbon(tube, (u) => 6.5 - u * 1.5, { n: 14 })), lin(0, -58, 0, -24, [[0, BARK[1]], [1, BARK[2]]]), true, { lw: 1.5 });
    P.stroke(tube.map(([x, y]) => [x - 1.5, y - 2]), rgba('#d8a46a', 0.45), 1.4);
    // the horn: narrow where the tube meets it, flaring wide to the bell's rim
    const horn = poly(cr([[20, -33], [6, -38], [-12, -50], [-22, -54], [-22, -2], [-12, -6], [6, -18], [20, -23]], true, 6));
    P.add(horn, lin(20, 0, -22, 0, [[0, BARK[2]], [0.5, BARK[1]], [1, BARK[0]]]), true, { lw: 1.6 });
    for (let k = 0; k < 3; k++) P.stroke(cr([[16, -31 + k * 2], [0, -36 + k * 6], [-16, -44 + k * 14]], false, 5), rgba('#4a2a16', 0.3), 1, { clip: horn });
    // the bell's mouth, seen a little from the side: a lit rim round a warm shaded throat
    const mouth = ell(-22, -28, 8, 26);
    P.add(mouth, rad(-18, -28, 26, [[0, '#8a5a30'], [0.7, '#b8844e'], [1, '#e8b47a']]), true, { lw: 1.4 });
    P.band(null, cr([[-22, -54], [-14, -28], [-22, -2], [-30, -28]], true, 8), () => 2.4, '#f2cc94', { n: 8 });
    P.detail(ell(-25, -40, 2, 7), rgba('#fff4d8', 0.5), { blur: 0.6 });
    // moss tucked on the top of its lip, a tiny leaf on the tube
    P.add(ell(-16, -53, 9, 3.6, -0.3), MOSS[1], true, { lw: 0.9, lc: MOSS[3] });
    P.add(ell(40, -60, 4, 2.4, 0.6), MOSS[0], true, { lw: 0.7, lc: MOSS[3] });
  }, { out: BARK[4], lw: 1.6 });
}

// ---------- The trunk's inner wall ----------
export function drawCanopyBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  const y0 = Math.floor(cam.y / TILE.h) * TILE.h;
  // the heartwood, darker up in the crown, amber-lit down by the sap
  const g = ctx.createLinearGradient(0, 0, 0, map.height);
  g.addColorStop(0, '#2a2038');
  g.addColorStop(0.25, '#4a3226');
  g.addColorStop(0.6, '#6a4228');
  g.addColorStop(1, '#8a5428');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  for (let y = y0; y < cam.y + height; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, grainPiece(((x / TILE.w) * 3 + (y / TILE.h) * 5) % 4));
  // the trunk's walls closing in at the sides
  for (const s of [-1, 1]) {
    const ex = s < 0 ? 0 : map.width;
    if (Math.abs(ex - (cam.x + width / 2)) > width / 2 + 170) continue;
    const sg = ctx.createLinearGradient(ex, 0, ex - s * 160, 0);
    sg.addColorStop(0, 'rgba(26,14,8,0.95)');
    sg.addColorStop(1, 'rgba(26,14,8,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(s < 0 ? 0 : map.width - 160, cam.y, 160, height);
  }
  // the moonlight pouring in through the knothole door
  if (cam.y < 900) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const mg = ctx.createLinearGradient(DOOR.x, DOOR.y, DOOR.x + 620, DOOR.y + 700);
    mg.addColorStop(0, 'rgba(170,190,255,0.22)');
    mg.addColorStop(1, 'rgba(170,190,255,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.moveTo(DOOR.x - 60, DOOR.y - 70);
    ctx.lineTo(DOOR.x + 90, DOOR.y - 80);
    ctx.lineTo(DOOR.x + 730, DOOR.y + 680);
    ctx.lineTo(DOOR.x + 390, DOOR.y + 710);
    ctx.closePath();
    ctx.fill();
    // motes drifting in the beam
    for (let i = 0; i < 12; i++) {
      const u = (time * 0.03 + hash(i)) % 1;
      const bx = DOOR.x + 60 + u * 520 + hash(i + 5) * 120;
      const by = DOOR.y + u * 600 + Math.sin(time * 0.7 + i) * 8;
      glow(ctx, bx, by, 3.5, '#eef0ff', 0.5 * Math.sin(u * Math.PI));
    }
    ctx.restore();
    at(ctx, DOOR.x, DOOR.y, doorPiece());
    glow(ctx, DOOR.x - 18, DOOR.y - 30, 60, '#fff6d8', 0.25);
  }
  // the cut-branch rings, each with the one word he said that day
  for (const [x, y, r, word] of RINGS) {
    if (y + r < cam.y - 10 || y - r > cam.y + height + 10) continue;
    at(ctx, x, y, ringPiece(r));
    ctx.font = `italic bold ${Math.round(r * 0.34)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(96,54,24,0.85)';
    ctx.fillText(word, x, y + r * 0.12);
  }
  ctx.textAlign = 'left';
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawCanopyGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, y, r = 200) => x + r > cam.x && x - r < cam.x + width && y + r > cam.y && y - r < cam.y + 400;
  if (near(NEST[0], NEST[1])) at(ctx, NEST[0], NEST[1], nestPiece());
  // glowcaps: each a soft teal light, breathing
  CAPS.forEach(([x, y], i) => {
    if (!near(x, y, 60)) return;
    glow(ctx, x + 2, y - 14, 34, '#8ae8dc', 0.4 + 0.08 * Math.sin(time * 1.6 + i));
    at(ctx, x, y, capsPiece(i % 2));
  });
  // the sap well: its glow, the roots arching down into it, the sap shimmering
  if (near(WELL.x, WELL.y, 700)) {
    glow(ctx, WELL.x, WELL.y - 10, 280, '#ffbe5a', 0.32 + 0.04 * Math.sin(time * 0.9));
    at(ctx, WELL.x - 640, WELL.y + 2, rootPiece(0));
    at(ctx, WELL.x + 640, WELL.y + 2, rootPiece(1));
    at(ctx, WELL.x - 520, WELL.y + 2, rootPiece(2));
    at(ctx, WELL.x + 520, WELL.y + 2, rootPiece(3));
  }
  // the root arch round the door out
  if (near(1500, GROUND)) at(ctx, 1500, GROUND, archPiece());
  // the trunk's floor
  if (GROUND + 44 > cam.y && GROUND - 8 < cam.y + 400) {
    const fx = Math.max(0, Math.floor(cam.x / 400) * 400);
    for (let x = fx; x < Math.min(map.width, cam.x + width + 10); x += 400) at(ctx, x, GROUND, floorPiece(400));
  }
  if (near(WELL.x, WELL.y)) {
    at(ctx, WELL.x, WELL.y - 4, wellPiece());
    // slow bright ripples drifting across the sap
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.12 + k / 3) % 1;
      ctx.strokeStyle = `rgba(255,252,224,${0.5 * Math.sin(u * Math.PI)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.ellipse(WELL.x - 80 + k * 70, WELL.y + 1, 14 + u * 26, 2 + u * 2, 0, 0, TAU);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- The floors ----------
export function drawCanopyLedge(ctx, x, y, w, style) {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, style === 'cdFungus' ? fungusPiece(Math.round(w)) : limbPiece(Math.round(w)));
  ctx.restore();
}

// ---------- A Listening Trumpet ----------
// (x, y on screen at its foot.) Listened to (its progress rising), sound curls drift out of its bell
// and his word comes a letter at a time over it; heard, the word stays, warm and glowing.
export function drawCanopyObject(ctx, o, x, y, time) {
  if (o.kind !== 'trumpet') return false;
  const p = o.done ? 1 : o.progress ?? 0;
  // listening right now: its progress moved in the last moment
  if (p !== o.lastP) {
    o.lastP = p;
    o.heardAt = time;
  }
  const live = !o.done && p > 0 && time - (o.heardAt ?? -9) < 0.25;
  const bx = x - 22;
  const by = y - 106;
  if (p > 0) glow(ctx, bx, by, 34 + p * 16, '#ffe6a0', 0.16 + p * 0.22);
  ctx.save();
  ctx.translate(x, y - 78);
  both(ctx, trumpetPiece());
  ctx.restore();
  // its ring filling as you listen
  if (p > 0 && !o.done) {
    ctx.strokeStyle = 'rgba(255,230,150,0.9)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(bx, by, 30, -Math.PI / 2, -Math.PI / 2 + TAU * p);
    ctx.stroke();
  }
  if (live) {
    ctx.strokeStyle = 'rgba(255,244,210,0.75)';
    ctx.lineWidth = 1.4;
    for (let k = 0; k < 3; k++) {
      const u = (time * 0.9 + k / 3) % 1;
      ctx.globalAlpha = Math.sin(u * Math.PI);
      ctx.beginPath();
      ctx.arc(bx - 14 - u * 22, by, 6 + u * 12, Math.PI * 0.72, Math.PI * 1.28);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  // his word, a letter at a time
  const word = o.word ?? '';
  const n = o.done ? word.length : Math.floor(p * word.length);
  if (n > 0) {
    const shown = word.slice(0, n);
    const wy = by - 34 + (o.done ? Math.sin(time * 1.4 + o.x) * 1.5 : 0);
    if (o.done) glow(ctx, bx, wy - 5, 34, '#ffe6a0', 0.3);
    ctx.font = 'italic bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(40,20,10,0.85)';
    ctx.strokeText(shown, bx, wy);
    ctx.fillStyle = o.done ? '#fff6c8' : '#ffe6b0';
    ctx.fillText(shown, bx, wy);
    ctx.textAlign = 'left';
  }
  return true;
}
