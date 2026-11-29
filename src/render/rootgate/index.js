// The Root Gate (Rootwood Hollow's fifth room, rebuilt 2026-11-29 from the player's OK'd concept;
// data/maps.js hollow5, `painted: 'rootgate'`): the last climb before his heart.
//   drawRootGateBack    the cavern (scenery.js, in place of a sky): his roots woven all the way up,
//                       cool and dark at the top, amber from the sap below, a few plaited across it
//   drawRootGateGround  behind the walkers (BEHIND_GROUND; the floor is painted): the great heartwood
//                       door (its sentence round it, its three acorn keyholes filling as keys come in,
//                       swinging open once the room's done), the lantern pods, the sap and the floor
//   drawRootGateLedge   the root shelves ('rgShelf') and the sap lily pads ('rgPad') (terrain.js)
//   drawAcornKey        a guardian's ball cracked open on its acorn key, waiting to be picked up
//                       (render/scene.js, the room's keys)
// The room tells the painter how it stands through its map (render/scene.js sets them each frame):
// `rootKeys` (how many keys are in), `rootGateOpen` (the room's done), `rootGateAt` (when it opened).
import { TAU, cr, poly, ell, rgba, lin, rad, ribbon, piece, drawPiece } from '../bossart/kit.js';

const ID = 'hollow5';
const GROUND = 1040;
const OUT = '#3a2214';
const BARK = ['#a8744a', '#8a5a34', '#6a4226', '#4a2a16', '#2e1a0e'];
const MOSS = ['#9ad884', '#6ab85a', '#4a8a44', '#2e5a2e'];
const DOOR = { x: 800, y: 320 };
const WORDS = ['...thank', '...you', '...for', '...'];
const LANTERNS = [[300, 480], [1280, 470], [620, 640], [1120, 620], [200, 720], [1400, 740]];
const PLAITS = [120, 280, 440, 600, 760, 920];
// the sap lily pads bobbing on the sap: [left x, width]
const PADS = [[255, 90], [575, 90], [955, 90], [1295, 90]];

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
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function mossTop(x0, x1, y, lift = 4, seed = 0) {
  const pts = [[x0, y + 2]];
  for (let x = x0; x <= x1; x += 4) pts.push([x, y - 1 - lift * Math.abs(Math.sin(((x - x0) / 11 + hash(seed + Math.floor((x - x0) / 22)) * 0.6) * Math.PI)) * 0.8]);
  pts.push([x1, y + 2], [x1, y + 5], [x0, y + 5]);
  return poly(pts);
}

// ---------- Pieces ----------
const TILE = { w: 400, h: 360 };
// a stretch of the cavern wall: his roots woven up it
function weavePiece(v) {
  return piece(`rg:weave${v}`, [0, 0, TILE.w, TILE.h], (P) => {
    for (let i = 0; i < 7; i++) {
      const x0 = hash(v * 31 + i) * TILE.w;
      const w = 9 + hash(v * 17 + i) * 16;
      const pts = [];
      for (let y = -30; y <= TILE.h + 30; y += 40) pts.push([x0 + Math.sin(y / 140 + i + v) * 46, y]);
      const line = cr(pts, false, 4);
      const dark = hash(v * 7 + i) < 0.6;
      P.add(poly(ribbon(line, () => w / 2, { n: 18, caps: false })), rgba(dark ? '#2e1a0e' : '#7a4c2c', dark ? 0.55 : 0.5), false);
      P.stroke(line.map(([x, y]) => [x - w * 0.2, y]), rgba('#c8925a', 0.18), 1.6);
    }
  }, { out: OUT, lw: 0 });
}
function doorPiece() {
  return piece('rg:door', [-200, -200, 200, 64], (P) => {
    // its frame of roots, an arch over the door
    const arch = cr([[-160, 60], [-162, -20], [-120, -128], [0, -168], [120, -128], [162, -20], [160, 60]], false, 10);
    P.add(poly(ribbon(arch, () => 17, { n: 40 })), lin(0, -170, 0, 60, [[0, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    P.stroke(arch.map(([x, y]) => [x * 0.97, y * 0.97 - 2]), rgba('#c8925a', 0.4), 4);
    // the door: a great round of heartwood, rings and all
    const door = poly(cr([[-140, 60], [-140, 0], [-100, -98], [0, -140], [100, -98], [140, 0], [140, 60]], true, 8));
    P.add(door, rad(-30, -40, 170, [[0, '#f2cc94'], [0.6, '#d8a46a'], [1, '#a8703c']]), true, { lw: 2.6, lc: BARK[3] });
    for (let r = 18; r < 160; r += 15) P.stroke(cr([[6 - r, 30], [6, 30 - r * 0.92], [6 + r, 30], [6, 30 + r * 0.92]], true, 8), rgba('#7a4620', 0.38), 1.3, { clip: door });
    // the band at its foot the keyholes sit in
    P.detail(poly(cr([[-110, 14], [110, 14], [114, 34], [110, 54], [-110, 54], [-114, 34]], true, 3)), rgba('#5a3418', 0.55), { clip: door });
    // moss and a few leaves along the arch's top
    P.add(ell(-60, -150, 30, 7, 0.3), MOSS[1], true, { lw: 1, lc: MOSS[3] });
    P.add(ell(70, -146, 24, 6, -0.3), MOSS[1], true, { lw: 1, lc: MOSS[3] });
  }, { out: BARK[4], lw: 2.4 });
}
function keyholePiece(filled) {
  return piece(`rg:keyhole${filled ? 1 : 0}`, [-14, -20, 14, 18], (P) => {
    const nut = ell(0, 4, 9, 11);
    const cap = poly(cr([[-11, -6], [0, -11], [11, -6], [0, -3]], true, 5));
    if (filled) {
      P.add(nut, rad(-3, 0, 12, [[0, '#fff0b0'], [1, '#e8b84a']]), true, { lw: 1.4, lc: '#8a5a1a' });
      P.add(cap, lin(0, -11, 0, -3, [[0, '#d8a040'], [1, '#9a6a20']]), true, { lw: 1.2, lc: '#6a4210' });
      P.stroke([[0, -10], [2, -16]], '#6a4210', 1.6);
    } else {
      P.add(nut, 'rgba(0,0,0,0)', true, { lw: 2.2, lc: '#f2cc6a' });
      P.add(cap, 'rgba(0,0,0,0)', true, { lw: 2.2, lc: '#f2cc6a' });
      P.stroke([[0, -10], [2, -16]], '#f2cc6a', 2);
    }
  }, { out: '#6a4210', lw: 0 });
}
function lanternPiece() {
  return piece('rg:lantern', [-12, -64, 12, 16], (P) => {
    P.stroke(cr([[0, -64], [2, -40], [0, -14]], false, 4), BARK[3], 2);
    const pod = ell(0, 0, 10, 14);
    P.add(pod, rad(-3, -4, 16, [[0, '#fff4c8'], [0.6, '#ffd98a'], [1, '#e8a84a']]), true, { lw: 1.4, lc: '#8a5a2a' });
    for (const k of [-1, 0, 1]) P.stroke(cr([[k * 5, -13], [k * 9, 0], [k * 5, 13]], false, 4), rgba('#8a5a2a', 0.8), 1.2, { clip: pod });
    P.add(ell(0, -14, 5, 2.4), BARK[2], true, { lw: 0.8 });
  }, { out: '#6a3a14', lw: 1.4 });
}
function shelfPiece(w) {
  return piece(`rg:shelf${w}`, [-8, -14, w + 8, 34], (P) => {
    const body = poly(cr([[0, 4], [w * 0.02, 0], [w * 0.5, -1], [w * 0.98, 0], [w, 6], [w, 22], [w * 0.96, 28], [w * 0.5, 30], [w * 0.04, 28], [0, 20]], true, 4));
    P.add(body, lin(0, 0, 0, 30, [[0, BARK[1]], [0.55, BARK[2]], [1, BARK[3]]]), true, { lw: 2 });
    for (let x = 16; x < w - 10; x += 50) P.stroke([[x, 8], [x + 26, 20]], rgba('#d8a46a', 0.26), 1.5, { clip: body });
    P.add(mossTop(3, w - 3, 3, 3.5, w), lin(0, -5, 0, 7, [[0, MOSS[0]], [1, MOSS[2]]]), true, { lw: 1, lc: MOSS[3] });
  }, { out: BARK[4], lw: 2 });
}
// the roots each shelf hangs from, up into the dark
function hangPiece(len) {
  return piece(`rg:hang${len}`, [-14, -len - 4, 14, 4], (P) => {
    const line = cr([[0, 0], [8, -len * 0.4], [-4, -len]], false, 6);
    P.add(poly(ribbon(line, (u) => 4.5 - u * 1.5, { n: 10 })), lin(0, -len, 0, 0, [[0, BARK[3]], [1, BARK[2]]]), true, { lw: 1.2 });
  }, { out: BARK[4], lw: 1.2 });
}
function padPiece(w) {
  return piece(`rg:pad${w}`, [-6, -14, w + 6, 10], (P) => {
    const leaf = poly(cr([[w / 2, 2], [w * 0.05, 0], [0, -3], [w * 0.1, -6], [w / 2, -7], [w * 0.9, -6], [w, -3], [w * 0.95, 0]], true, 6));
    P.add(leaf, lin(0, -7, 0, 3, [[0, '#9ade7a'], [1, '#4a9a4a']]), true, { lw: 1.4 });
    P.stroke([[w / 2, 1], [w * 0.15, -4]], rgba('#3a7a3a', 0.6), 1);
    P.stroke([[w / 2, 1], [w * 0.85, -4]], rgba('#3a7a3a', 0.6), 1);
    // a little pink sap lily on it
    for (let p = 0; p < 5; p++) P.add(ell(w * 0.66 + Math.cos((p * TAU) / 5) * 4, -10 + Math.sin((p * TAU) / 5) * 3, 3.6, 2.2, p), '#ffd0e0', true, { lw: 0.5 });
    P.add(ell(w * 0.66, -10, 1.8, 1.8), '#ffd86a', false);
  }, { out: '#2e5a2e', lw: 1.4 });
}
function floorPiece(w) {
  return piece(`rg:floor${w}`, [0, -6, w, 40], (P) => {
    P.add(poly([[0, 0], [w, 0], [w, 40], [0, 40]]), lin(0, 0, 0, 40, [[0, '#6a4022'], [0.4, '#4a2a16'], [1, '#2a160a']]), false);
    for (let x = 12; x < w; x += 44 + Math.round(hash(x) * 20)) P.stroke([[x, 10], [x + 26, 20]], rgba('#c8925a', 0.16), 1.4);
  }, { out: OUT, lw: 0 });
}
function crackedBallPiece() {
  return piece('rg:ball', [-30, -24, 30, 2], (P) => {
    for (const s of [-1, 1]) {
      const half = poly(cr([[s * 4, 0], [s * 22, -2], [s * 24, -14], [s * 12, -22], [s * 4, -12]], true, 4));
      P.add(half, rad(s * 10, -14, 18, [[0, '#d0d8c0'], [1, '#7a8a6a']]), true, { lw: 1.2 });
      P.add(ell(s * 14, -20, 7, 2.6, s * 0.3), MOSS[1], true, { lw: 0.6, lc: MOSS[3] });
    }
  }, { out: '#4a5a3a', lw: 1.2 });
}

// ---------- The cavern ----------
export function drawRootGateBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const g = ctx.createLinearGradient(0, 0, 0, map.height);
  g.addColorStop(0, '#2a1e2a');
  g.addColorStop(0.35, '#4a2e22');
  g.addColorStop(0.75, '#8a5226');
  g.addColorStop(1, '#d88a3a');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x, cam.y, width, height);
  const x0 = Math.floor(cam.x / TILE.w) * TILE.w;
  const y0 = Math.floor(cam.y / TILE.h) * TILE.h;
  for (let y = y0; y < cam.y + height; y += TILE.h) for (let x = x0; x < cam.x + width; x += TILE.w) at(ctx, x, y, weavePiece(((x / TILE.w) * 3 + (y / TILE.h) * 5) % 4));
  // a few of his roots plaited right across
  ctx.lineCap = 'round';
  for (const y of PLAITS) {
    if (y + 80 < cam.y || y - 80 > cam.y + height) continue;
    ctx.beginPath();
    ctx.moveTo(-20, y);
    ctx.bezierCurveTo(400, y + 60, 1200, y - 60, map.width + 20, y + 20);
    ctx.strokeStyle = 'rgba(70,40,22,0.75)';
    ctx.lineWidth = 18;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(200,140,80,0.3)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  for (const s of [-1, 1]) {
    const ex = s < 0 ? 0 : map.width;
    if (Math.abs(ex - (cam.x + width / 2)) > width / 2 + 180) continue;
    const sg = ctx.createLinearGradient(ex, 0, ex - s * 170, 0);
    sg.addColorStop(0, 'rgba(20,10,6,0.95)');
    sg.addColorStop(1, 'rgba(20,10,6,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(s < 0 ? 0 : map.width - 170, cam.y, 170, height);
  }
  // the warm light of the sap, rising from below
  if (cam.y + height > GROUND - 420) glow(ctx, 800, GROUND + 20, 640, '#ffbe5a', 0.3);
  ctx.restore();
}

// ---------- Behind the walkers ----------
export function drawRootGateGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const near = (x, y, r = 220) => x + r > cam.x && x - r < cam.x + width && y + r > cam.y && y - r < cam.y + 400;
  // the roots the shelves hang from
  for (const p of map.platforms) {
    if (p.style !== 'rgShelf' || !near(p.x + p.w / 2, p.y, p.w)) continue;
    const len = Math.min(160, p.y - 260);
    for (const hx of [p.x + 26, p.x + p.w - 26]) at(ctx, hx, p.y + 4, hangPiece(Math.round(len / 10) * 10));
  }
  // the heartwood door
  if (near(DOOR.x, DOOR.y, 260)) {
    const open = map.rootGateOpen ? Math.min(1, (time - (map.rootGateAt ?? time)) / 1.2) : 0;
    glow(ctx, DOOR.x, DOOR.y, 260, '#ffdc96', 0.22 + open * 0.2);
    if (open > 0) {
      // swung in: the way through, teal light from his heart beyond
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(DOOR.x - 140, DOOR.y + 60);
      ctx.lineTo(DOOR.x - 140, DOOR.y);
      ctx.bezierCurveTo(DOOR.x - 140, DOOR.y - 90, DOOR.x - 70, DOOR.y - 140, DOOR.x, DOOR.y - 140);
      ctx.bezierCurveTo(DOOR.x + 70, DOOR.y - 140, DOOR.x + 140, DOOR.y - 90, DOOR.x + 140, DOOR.y);
      ctx.lineTo(DOOR.x + 140, DOOR.y + 60);
      ctx.closePath();
      const lg = ctx.createRadialGradient(DOOR.x, DOOR.y - 20, 10, DOOR.x, DOOR.y, 170);
      lg.addColorStop(0, '#d8fff4');
      lg.addColorStop(0.5, '#6ad8c8');
      lg.addColorStop(1, '#1e4a4a');
      ctx.fillStyle = lg;
      ctx.fill();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(DOOR.x, DOOR.y);
    // (swinging in on its left hinge: narrower as it turns away)
    if (open > 0) {
      ctx.translate(-140, 0);
      ctx.scale(1 - open * 0.82, 1);
      ctx.translate(140, 0);
    }
    both(ctx, doorPiece());
    const keys = map.rootKeys ?? 0;
    [-66, 0, 66].forEach((x, i) => {
      if (i < keys) glow(ctx, x, 36, 24, '#ffe68c', 0.5 + 0.1 * Math.sin(time * 2 + i));
      at(ctx, x, 36, keyholePiece(i < keys));
    });
    ctx.restore();
    // his sentence carved round it, the last word still to come
    ctx.font = 'italic bold 22px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.lineJoin = 'round';
    WORDS.forEach((w, i) => {
      const a = Math.PI * (1.22 + i * 0.19);
      ctx.save();
      ctx.translate(DOOR.x + Math.cos(a) * 182, DOOR.y + Math.sin(a) * 182);
      ctx.rotate(a + Math.PI / 2);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(40,20,10,0.8)';
      ctx.strokeText(w, 0, 0);
      ctx.fillStyle = i === 3 ? 'rgba(255,240,200,0.35)' : '#ffe8b0';
      ctx.fillText(w, 0, 0);
      ctx.restore();
    });
    ctx.textAlign = 'left';
  }
  // lantern pods, swaying a little
  LANTERNS.forEach(([x, y], i) => {
    if (!near(x, y, 80)) return;
    glow(ctx, x, y, 40, '#ffd68c', 0.42 + 0.06 * Math.sin(time * 1.5 + i));
    ctx.save();
    ctx.translate(x, y - 60);
    ctx.rotate(Math.sin(time * 0.8 + i * 1.3) * 0.05);
    ctx.translate(0, 60);
    both(ctx, lanternPiece());
    ctx.restore();
  });
  // the floor, and the sap lying over it, gently moving
  if (GROUND + 40 > cam.y && GROUND - 40 < cam.y + 400) {
    const fx = Math.max(0, Math.floor(cam.x / 400) * 400);
    for (let x = fx; x < Math.min(map.width, cam.x + width + 10); x += 400) at(ctx, x, GROUND, floorPiece(400));
    const sg = ctx.createLinearGradient(0, GROUND - 6, 0, GROUND + 18);
    sg.addColorStop(0, 'rgba(255,214,122,0.75)');
    sg.addColorStop(1, 'rgba(216,138,42,0.0)');
    ctx.fillStyle = sg;
    ctx.fillRect(cam.x, GROUND - 4, width, 22);
    ctx.strokeStyle = 'rgba(255,250,220,0.55)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let x = Math.floor(cam.x / 8) * 8; x <= cam.x + width; x += 8) ctx.lineTo(x, GROUND - 3 + Math.sin(x / 40 + time * 1.2) * 1.5);
    ctx.stroke();
    // the lily pads, riding the sap: up a little as it rises (render/scene.js sets `sapRise`, 0..1)
    const rise = map.sapRise ?? 0;
    for (const [px, w] of PADS) {
      if (!near(px + w / 2, GROUND, 80)) continue;
      ctx.save();
      ctx.translate(px, GROUND - 3 - rise * 14 + Math.sin(time * 1.6 + px * 0.03) * 1.2);
      both(ctx, padPiece(w));
      ctx.restore();
    }
  }
  ctx.restore();
}

// ---------- The floors ----------
export function drawRootGateLedge(ctx, x, y, w, style, time) {
  ctx.save();
  if (style === 'rgPad') {
    // a lily pad on the sap, bobbing on it
    ctx.translate(x, y + Math.sin(time * 1.6 + x * 0.03) * 1.2);
    both(ctx, padPiece(Math.round(w)));
  } else {
    ctx.translate(x, y);
    both(ctx, shelfPiece(Math.round(w)));
  }
  ctx.restore();
}

// ---------- An acorn key, waiting ----------
// (x, y on screen where its guardian fell.) The two halves of its stone ball lie open round it; the
// acorn key bobs and shines over them until someone walks over it.
export function drawAcornKey(ctx, x, y, time) {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, crackedBallPiece());
  const by = -30 + Math.sin(time * 3) * 2.5;
  glow(ctx, 0, by, 26, '#ffe68c', 0.55 + 0.1 * Math.sin(time * 4));
  ctx.translate(0, by);
  both(ctx, keyholePiece(true));
  ctx.restore();
}
