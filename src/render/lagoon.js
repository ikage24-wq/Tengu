// The voyage to Lantern Lagoon and back (data/maps/voyages.js voyage_out, voyage_home), and the Sea Biscuit herself.
// (The town at the other end is render/lanternlagoon/.)
//
// The voyage: the steamer's deck is the map's ground; below it her hull, her paddle wheel turning,
// the sea running past (waves, far islands, dolphins, flying fish, a whale), and the port coming
// into view at the end.

import { R, E, T, F, mix, snap } from './pixel.js';
import { ramp } from './propkit.js';
import { art } from './scenery.js';

const TAU = Math.PI * 2;
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const WATER = { top: '#7fe0d8', mid: '#4fc0c8', deep: '#3a8ab0', foam: '#f2fffc', glint: '#c8fff6' };
const WOOD = '#b98a62';

function glow(ctx, x, y, r, color, alpha) {
  ctx.save();
  ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}
function puffs(ctx, x, y, time, seed, n = 3, rise = 26) {
  ctx.save();
  for (let i = 0; i < n; i++) {
    const u = (time * 0.35 + i / n + seed) % 1;
    ctx.globalAlpha = 0.55 * (1 - u);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x + Math.sin(time + i) * 3 - u * 10, y - u * rise, 2.5 + u * 5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

// A band of water from `top` (screen y, the surface) down to `bottom`, x0..x1 on screen: a
// gradient, a bright rim that ripples, and glints drifting along.
function water(ctx, x0, x1, top, bottom, time, wx0, { rim = true } = {}) {
  if (x1 <= x0 || bottom <= top) return;
  const g = ctx.createLinearGradient(0, top, 0, bottom);
  g.addColorStop(0, WATER.top);
  g.addColorStop(0.35, WATER.mid);
  g.addColorStop(1, WATER.deep);
  ctx.fillStyle = g;
  ctx.fillRect(snap(x0), snap(top), Math.ceil(x1 - x0), Math.ceil(bottom - top));
  if (rim) {
    ctx.fillStyle = WATER.foam;
    for (let x = Math.floor(x0 / 4) * 4; x < x1; x += 4) {
      const y = top + Math.sin((x + wx0) * 0.06 + time * 2) * 1.2;
      ctx.fillRect(snap(x), snap(y), 4, 1.5);
    }
  }
  // (Each glint keeps to its own piece of water: the row used to start at the screen's edge, so the
  // whole comb of them slid along with the camera and re-seeded itself as it went.)
  ctx.fillStyle = WATER.glint;
  const first = Math.floor((wx0 + x0) / 26);
  for (let k = 0; k <= (x1 - x0) / 26 + 1; k++) {
    const seed = first + k;
    const gx = seed * 26 - wx0 + ((time * 8 + hash(seed) * 26) % 26);
    if (gx < x0 - 12 || gx > x1 + 2) continue;
    const gy = top + 6 + hash(seed * 3.1) * Math.max(4, bottom - top - 12);
    ctx.globalAlpha = 0.35 + 0.35 * Math.sin(time * 2 + seed);
    ctx.fillRect(snap(gx), snap(gy), 6 + hash(seed) * 6, 1);
  }
  ctx.globalAlpha = 1;
}

// The Sea Biscuit: a little paddle steamer, white hull and coral trim, a funnel, a wheelhouse and
// the paddle box (the wheel inside turns, drawn live). 150 wide.
export function steamerArt() {
  return art('lagoon-steamer', 150, 92, () => {
    const out = [];
    const hull = ramp('#ffffff', 0.6);
    out.push(T([[0, 62], [150, 62], [138, 86], [14, 86]], hull.base), F(T([[75, 62], [150, 62], [138, 86], [75, 86]], hull.sh)));
    out.push(R(0, 60, 150, 5, '#ff8a7a'), F(R(10, 78, 128, 3, '#4fb0d8')));
    for (const x of [30, 52, 98, 120]) out.push(E(x, 71, 3, 3, '#5a4a6a'), F(E(x, 71, 2, 2, '#9fe8ff')));
    // The wheelhouse and its roof.
    out.push(R(46, 32, 46, 28, '#fff4e0'), F(R(46, 32, 46, 2, '#ffffff')), R(42, 28, 54, 5, '#ff8a7a'));
    for (const x of [52, 66, 80]) out.push(R(x, 38, 9, 9, '#5a4a6a'), F(R(x + 1, 39, 7, 7, '#bfe8ff')));
    // The funnel, cream with a coral band.
    out.push(R(104, 14, 14, 46, '#fff4e0'), F(R(112, 14, 6, 46, '#e8dcc8')), R(102, 14, 18, 7, '#ff8a7a'), R(102, 10, 18, 4, '#5a4a6a'));
    // The name on the bow.
    out.push(F(R(122, 66, 20, 2, '#3a8ab0')));
    // A pennant on the stern staff.
    out.push(R(6, 30, 1.4, 32, '#6a5a7a'), T([[7.4, 30], [22, 34], [7.4, 38]], '#ffd66b'));
    return out;
  }, false);
}

// The Sea Biscuit's paddle wheel and funnel smoke, for drawing her afloat at the harbor's quay
// (render/quay.js), in her own art's units.
export const steamerPaddle = (ctx, x, y, k, a) => paddle(ctx, x, y, k, a);
export const steamerPuffs = (ctx, x, y, time) => puffs(ctx, x, y, time, 0.4, 3, 18);

// A paddle wheel turning, centred at (x, y) screen, radius 14 * k.
function paddle(ctx, x, y, k, a) {
  const r = 14 * k;
  ctx.save();
  ctx.translate(snap(x), snap(y));
  ctx.fillStyle = '#ff8a7a';
  ctx.beginPath();
  ctx.arc(0, 0, r + 3 * k, Math.PI, 0);
  ctx.fill();
  ctx.rotate(a);
  ctx.strokeStyle = '#7a5a4a';
  ctx.lineWidth = 2 * k;
  for (let i = 0; i < 6; i++) {
    const t = (i / 6) * TAU;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    ctx.stroke();
  }
  ctx.restore();
}

// ---------- The voyage ----------
// The Sea Biscuit (map voyage_out / voyage_home: 760 wide, her deck at y 420): a little paddle
// steamer, cream and coral, gold trim, navy below the waterline. Stern at the left, bow at the
// right, sailing right. Her deck: the rail along her far side, the mast and its rigging and
// bunting, the funnel, the wheelhouse (its roof a ledge, up the ladder), crates and the fishing
// gear at the stern, the lifeboat on its davits, and the wheel by the captain with his parrot.

const HULL = { cream: '#fff8ec', creamSh: '#efe2cc', coral: '#ff8a7a', gold: '#ffd36b', navy: '#3f5a9a', navySh: '#2f4680', brass: '#e0b060' };

// A gull flapping, at (x, y), wings by `flap` (0-1).
function gull(ctx, x, y, flap) {
  const w = 5 + flap * 2;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(x - w, y - 2 + flap * 3);
  ctx.quadraticCurveTo(x - w / 2, y - 4 + flap * 4, x, y);
  ctx.quadraticCurveTo(x + w / 2, y - 4 + flap * 4, x + w, y - 2 + flap * 3);
  ctx.stroke();
}

// A low island far out: sand, a mound, a palm or two.
function farIsland(ctx, x, y, w, seed, time, tint) {
  ctx.fillStyle = mix('#7fc8a0', tint, 0.35);
  ctx.beginPath();
  ctx.ellipse(snap(x), snap(y), w, 10 + hash(seed) * 8, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = mix('#fff0c8', tint, 0.3);
  ctx.fillRect(snap(x - w), snap(y - 2), w * 2, 3);
  for (let k = 0; k < 1 + Math.floor(hash(seed + 4) * 3); k++) {
    const px = x - w * 0.4 + k * w * 0.4;
    const lean = 3 + k * 2 + Math.sin(time * 0.8 + seed + k);
    ctx.strokeStyle = mix('#8a6a52', tint, 0.35);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(px, y - 8);
    ctx.quadraticCurveTo(px + lean * 0.5, y - 22, px + lean, y - 34);
    ctx.stroke();
    ctx.fillStyle = mix('#4fa878', tint, 0.35);
    for (let f = 0; f < 5; f++) {
      const a = -Math.PI / 2 + (f - 2) * 0.7;
      ctx.beginPath();
      ctx.ellipse(px + lean + Math.cos(a) * 7, y - 31 + Math.sin(a) * 3, 8, 2.2, a, 0, TAU);
      ctx.fill();
    }
  }
}

// The paddle wheel, turning: its hub, spokes and blades, with spray thrown off the blades that
// come up out of the water.
function paddleWheel(ctx, x, y, r, a, time, sea) {
  ctx.save();
  ctx.translate(snap(x), snap(y));
  ctx.rotate(a);
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * TAU;
    ctx.strokeStyle = '#8a5a3a';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(t) * r, Math.sin(t) * r);
    ctx.stroke();
    ctx.save();
    ctx.translate(Math.cos(t) * r, Math.sin(t) * r);
    ctx.rotate(t);
    ctx.fillStyle = '#b07a52';
    ctx.fillRect(-3, -6, 6, 12);
    ctx.restore();
  }
  ctx.strokeStyle = '#6a4a3a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.62, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = HULL.gold;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, TAU);
  ctx.fill();
  ctx.restore();
  // Spray where the blades leave the water, behind the wheel.
  ctx.fillStyle = '#ffffff';
  for (let k = 0; k < 7; k++) {
    const u = (time * 2.2 + k / 7) % 1;
    ctx.globalAlpha = 1 - u;
    ctx.fillRect(snap(x - r * 0.7 - u * 26 + Math.sin(k * 3) * 4), snap(sea - u * 18 + u * u * 26), 2, 2);
  }
  ctx.globalAlpha = 1;
}

// The sea going by, her hull and paddle box (behind everyone on deck).
export function drawVoyage(ctx, map, cam, width, height, time, progress) {
  const v = map.voyage;
  if (!v) return;
  const deck = map.groundY - cam.y;
  const sea = deck + 34;
  const horizon = deck - 46;
  const p = progress ?? 0;
  const x0 = -cam.x;
  const x1 = map.width - cam.x;
  // The far sea, up to her deck: a gradient, the sun's glitter path, white caps drifting by.
  const g = ctx.createLinearGradient(0, horizon, 0, deck);
  g.addColorStop(0, '#9fdcea');
  g.addColorStop(1, '#6abcd4');
  ctx.fillStyle = g;
  ctx.fillRect(0, snap(horizon), width, deck - horizon + 1);
  ctx.fillStyle = '#ffffff';
  for (let k = 0; k < 14; k++) {
    ctx.globalAlpha = 0.25 + 0.35 * Math.sin(time * 3 + k * 1.7);
    ctx.fillRect(snap(width * 0.72 + Math.sin(k * 2.3) * 18), snap(horizon + 4 + k * 3), 10 - (k % 3) * 2, 1);
  }
  ctx.globalAlpha = 0.6;
  for (let k = 0; k < 12; k++) {
    const wx = ((k * 61 - time * 30 - p * 400) % (width + 80) + width + 80) % (width + 80) - 40;
    ctx.fillRect(snap(wx), snap(horizon + 8 + (k % 4) * 8), 8 + (k % 3) * 3, 1);
  }
  ctx.globalAlpha = 1;
  // Far islands sliding past, and a little sailboat far off, crossing.
  for (let k = 0; k < 6; k++) {
    const wx = ((k * 430 - p * 900 - time * 5) % 2580 + 2580) % 2580 - 300;
    farIsland(ctx, wx, horizon + 2, 50 + hash(k) * 70, k * 3.7, time, '#9fdcea');
  }
  const bx = ((time * 8 + 200) % (width + 200)) - 100;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(snap(bx), snap(horizon - 2));
  ctx.lineTo(snap(bx + 6), snap(horizon - 18));
  ctx.lineTo(snap(bx + 6), snap(horizon - 2));
  ctx.fill();
  ctx.fillStyle = '#ff9ec0';
  ctx.fillRect(snap(bx - 6), snap(horizon - 2), 16, 3);
  // The port ahead, over the last stretch: the lagoon's island with its lighthouse and stilt
  // houses, or the harbor's houses and the galleon's masts.
  if (p > 0.72) {
    const k = (p - 0.72) / 0.28;
    const px = width + 160 - k * 300;
    ctx.fillStyle = mix('#7fc8a0', '#9fdcea', 0.2);
    ctx.beginPath();
    ctx.ellipse(snap(px), snap(horizon + 4), 170, 30, 0, Math.PI, 0);
    ctx.fill();
    if (v.to === 'lagoon') {
      for (const [dx, c] of [[-70, '#ffb8cc'], [-48, '#8fe0d8'], [-26, '#fff0b0']]) {
        ctx.fillStyle = c;
        ctx.fillRect(snap(px + dx), snap(horizon - 12), 14, 12);
        ctx.fillStyle = '#c8a070';
        ctx.fillRect(snap(px + dx - 1), snap(horizon - 14), 16, 3);
      }
      ctx.fillStyle = '#fff8f0';
      ctx.fillRect(snap(px + 50), snap(horizon - 62), 10, 40);
      ctx.fillStyle = HULL.coral;
      ctx.fillRect(snap(px + 50), snap(horizon - 48), 10, 5);
      ctx.fillRect(snap(px + 48), snap(horizon - 68), 14, 6);
      glow(ctx, px + 55, horizon - 64, 22, '#fff3a6', 0.6 + 0.2 * Math.sin(time * 2));
    } else {
      for (const [dx, c] of [[-80, '#ffc8a8'], [-60, '#c8d8ff'], [-40, '#ffd6e6']]) {
        ctx.fillStyle = c;
        ctx.fillRect(snap(px + dx), snap(horizon - 16), 16, 16);
      }
      ctx.fillStyle = '#ffffff';
      for (const dx of [10, 34, 58]) ctx.fillRect(snap(px + dx), snap(horizon - 70), 2, 50);
      ctx.fillStyle = '#ffb3d1';
      ctx.fillRect(snap(px + 4), snap(horizon - 34), 64, 12);
    }
  }
  // The whale, far out, at about two thirds of the way: her back, a spout, then her tail.
  const wk = (p - 0.58) / 0.14;
  if (wk > 0 && wk < 1) {
    const wx = width * 0.9 - wk * width * 0.7;
    const up = Math.sin(wk * Math.PI);
    ctx.fillStyle = '#6a8ac0';
    ctx.beginPath();
    ctx.ellipse(snap(wx), snap(horizon + 8), 30, 7 * up, 0, Math.PI, 0);
    ctx.fill();
    if (wk > 0.3 && wk < 0.7) {
      ctx.fillStyle = 'rgba(255,255,255,0.85)';
      for (let i = 0; i < 7; i++) ctx.fillRect(snap(wx - 8 + Math.sin(i * 1.3) * 6), snap(horizon - i * 4 * up), 2, 2);
    }
    if (wk > 0.75) {
      ctx.fillStyle = '#6a8ac0';
      ctx.beginPath();
      ctx.moveTo(snap(wx + 26), snap(horizon + 8));
      ctx.lineTo(snap(wx + 40), snap(horizon - 8));
      ctx.lineTo(snap(wx + 22), snap(horizon - 4));
      ctx.fill();
    }
  }
  // Gulls following the boat.
  for (let i = 0; i < 3; i++) {
    const gx = width * (0.25 + i * 0.22) + Math.sin(time * 0.4 + i * 2) * 40;
    const gy = horizon - 70 - i * 14 + Math.sin(time * 0.9 + i) * 8;
    gull(ctx, gx, gy, 0.5 + 0.5 * Math.sin(time * 6 + i * 2));
  }
  // The sea under her stern and bow (the open water at her raked ends).
  water(ctx, 0, width, sea, map.height - cam.y + 10, time * 2.5, cam.x + time * 60);

  // ----- The hull -----
  // The raised bow (its bulwark sweeps up at the far side), then the topsides, the coral stripe and
  // gold rubbing strake, the navy bottom.
  ctx.fillStyle = HULL.cream;
  ctx.beginPath();
  ctx.moveTo(x1 - 120, deck);
  ctx.quadraticCurveTo(x1 - 40, deck - 2, x1 + 6, deck - 30);
  ctx.lineTo(x1 + 10, deck - 24);
  ctx.quadraticCurveTo(x1 - 30, deck + 4, x1 - 60, deck + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HULL.coral;
  ctx.beginPath();
  ctx.moveTo(x1 - 100, deck - 2);
  ctx.quadraticCurveTo(x1 - 30, deck - 6, x1 + 6, deck - 30);
  ctx.lineTo(x1 + 8, deck - 26);
  ctx.quadraticCurveTo(x1 - 30, deck - 1, x1 - 100, deck + 1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HULL.cream;
  ctx.beginPath();
  ctx.moveTo(x0 - 4, deck - 6);
  ctx.lineTo(x1, deck - 2);
  ctx.lineTo(x1 - 26, sea + 4);
  ctx.lineTo(x0 + 26, sea + 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = HULL.creamSh;
  for (let y = deck + 8; y < sea; y += 6) ctx.fillRect(snap(x0 + 10), snap(y), map.width - 30, 1);
  ctx.fillStyle = HULL.coral;
  ctx.fillRect(snap(x0 - 4), snap(deck + 1), map.width + 4, 5);
  ctx.fillStyle = HULL.gold;
  ctx.fillRect(snap(x0 - 4), snap(deck + 6), map.width + 4, 1.5);
  ctx.fillStyle = HULL.navy;
  ctx.beginPath();
  ctx.moveTo(x0 + 22, sea);
  ctx.lineTo(x1 - 24, sea);
  ctx.quadraticCurveTo(x1 - 40, sea + 18, x1 - 70, sea + 22);
  ctx.lineTo(x0 + 50, sea + 22);
  ctx.quadraticCurveTo(x0 + 30, sea + 16, x0 + 22, sea);
  ctx.fill();
  ctx.fillStyle = HULL.navySh;
  ctx.fillRect(snap(x0 + 40), snap(sea + 14), map.width - 120, 8);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(snap(x0 + 22), snap(sea - 1), map.width - 46, 2);
  // Portholes with brass rims, lit warm inside.
  for (let wx = 64; wx < map.width - 60; wx += 52) {
    if (Math.abs(wx - 300) < 50) continue;
    const x = wx - cam.x;
    ctx.fillStyle = HULL.brass;
    ctx.beginPath();
    ctx.arc(snap(x), snap(deck + 19), 5, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(snap(x), snap(deck + 19), 3.4, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(snap(x - 2), snap(deck + 17), 1.4, 1.4);
  }
  // Her name on the bow, and the anchor hanging at the hawse.
  ctx.fillStyle = HULL.navy;
  ctx.font = '800 7px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SEA BISCUIT', snap(x1 - 104), snap(deck + 22));
  ctx.strokeStyle = '#6a6a88';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(snap(x1 - 30), snap(deck + 10));
  ctx.lineTo(snap(x1 - 30), snap(deck + 24));
  ctx.moveTo(snap(x1 - 36), snap(deck + 14));
  ctx.lineTo(snap(x1 - 24), snap(deck + 14));
  ctx.moveTo(snap(x1 - 36), snap(deck + 20));
  ctx.quadraticCurveTo(snap(x1 - 30), snap(deck + 28), snap(x1 - 24), snap(deck + 20));
  ctx.stroke();
  // A life ring on the transom.
  ctx.strokeStyle = HULL.coral;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(snap(x0 + 18), snap(deck + 18), 5.5, 0, TAU);
  ctx.stroke();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3;
  for (let k = 0; k < 4; k++) {
    ctx.beginPath();
    ctx.arc(snap(x0 + 18), snap(deck + 18), 5.5, (k / 4) * TAU, (k / 4) * TAU + 0.5);
    ctx.stroke();
  }
  // The paddle box: on her side, a half-round housing over the top of the wheel, a sunburst of
  // coral and cream with a gold rim, sitting on the hull just under the deck's edge. The wheel
  // turns beneath it, one centre with the box, its lower blades dipping into the sea in front.
  const px = 300 - cam.x;
  const pc = sea + 6;
  const pr = 36;
  paddleWheel(ctx, px, pc, 28, -time * 2.4, time, sea);
  ctx.save();
  ctx.beginPath();
  ctx.arc(px, pc, pr, Math.PI, 0);
  ctx.closePath();
  ctx.clip();
  for (let k = 0; k < 9; k++) {
    const a0 = Math.PI + (k / 9) * Math.PI;
    const a1 = Math.PI + ((k + 1) / 9) * Math.PI;
    ctx.fillStyle = k % 2 ? HULL.cream : HULL.coral;
    ctx.beginPath();
    ctx.moveTo(px, pc);
    ctx.arc(px, pc, pr, a0, a1);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.strokeStyle = HULL.gold;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(px, pc, pr, Math.PI, 0);
  ctx.stroke();
  // Its lower edge: a gold sill the wheel turns under.
  ctx.fillStyle = HULL.gold;
  ctx.fillRect(snap(px - pr - 1.5), snap(pc - 1), pr * 2 + 3, 3);
  ctx.beginPath();
  ctx.arc(px, pc, 9, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = HULL.coral;
  ctx.beginPath();
  ctx.arc(px, pc, 5, Math.PI, 0);
  ctx.fill();

  // ----- The sea in front of her -----
  water(ctx, x0 + 20, x1 - 20, sea + 14, map.height - cam.y + 10, time * 2.5, time * 60, { rim: true });
  // The bow wave curling off her stem, and the wake trailing from her stern.
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 10; i++) {
    const u = (time * 1.6 + i / 10) % 1;
    ctx.globalAlpha = 1 - u;
    ctx.fillRect(snap(x1 - 30 + u * 30), snap(sea + 10 - Math.sin(u * Math.PI) * 10), 3, 2);
  }
  for (let i = 0; i < 14; i++) {
    const u = (time * 0.8 + i / 14) % 1;
    ctx.globalAlpha = 0.85 * (1 - u);
    ctx.fillRect(snap(x0 + 20 - u * 160 + Math.sin(time * 4 + i) * 3), snap(sea + 14 + Math.sin(i * 2.1) * 6), 8 - u * 5, 2);
  }
  ctx.globalAlpha = 1;
  // Dolphins racing alongside at about a third of the way, leaping in turn.
  const dk = (p - 0.3) / 0.14;
  if (dk > 0 && dk < 1) {
    for (let i = 0; i < 3; i++) {
      const u = (time * 0.7 + i * 0.33) % 1;
      if (u > 0.9) continue;
      const dx = width * (0.25 + 0.2 * i) + dk * 60;
      const dy = sea + 40 - Math.sin(u * Math.PI) * 28;
      ctx.save();
      ctx.translate(snap(dx + u * 40), snap(dy));
      ctx.rotate(-0.8 + u * 1.6);
      ctx.fillStyle = '#8aa8d8';
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 4.4, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#d8e8ff';
      ctx.beginPath();
      ctx.ellipse(1, 1.6, 8, 2, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = '#8aa8d8';
      ctx.beginPath();
      ctx.moveTo(-1, -3);
      ctx.lineTo(2, -8);
      ctx.lineTo(4, -3);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-10, 0);
      ctx.lineTo(-15, -4);
      ctx.lineTo(-15, 4);
      ctx.fill();
      ctx.fillStyle = '#2a2d4f';
      ctx.fillRect(7, -1.4, 1.4, 1.4);
      ctx.restore();
    }
  }
  // Flying fish now and then, skipping over the waves.
  for (let i = 0; i < 3; i++) {
    const u = (time * 0.35 + i * 0.37) % 1;
    if (u > 0.4) continue;
    const s = u / 0.4;
    const fx = width * (0.15 + 0.3 * i) + s * 120;
    const fy = sea + 36 - Math.sin(s * Math.PI) * 24;
    ctx.fillStyle = '#c8e8ff';
    ctx.fillRect(snap(fx), snap(fy), 7, 2.4);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(snap(fx + 2), snap(fy - 2 - Math.abs(Math.sin(time * 30)) * 1.5), 4, 1.4);
  }
}

// On deck (behind the people on it): the rail along her far side with its lanterns and life
// rings, the mast, rigging and bunting, the funnel and its steam, the lifeboat on its davits, the
// cargo and the stern's fishing gear, the wheelhouse, and the wheel with Bobbin's parrot.
export function drawVoyageDeck(ctx, map, cam, width, time) {
  if (!map.voyage) return;
  const deck = map.groundY - cam.y;
  const X = (wx) => wx - cam.x;
  const wood = ramp(WOOD, 0.8);
  // The far rail, end to end: posts, a top rail, a rope run between, lanterns and life rings.
  for (let wx = 8; wx < map.width - 4; wx += 16) {
    ctx.fillStyle = wood.sh;
    ctx.fillRect(snap(X(wx)), snap(deck - 22), 3, 22);
    ctx.fillStyle = wood.hi;
    ctx.fillRect(snap(X(wx)), snap(deck - 22), 1, 22);
  }
  ctx.fillStyle = wood.base;
  ctx.fillRect(snap(X(0)), snap(deck - 25), map.width, 4);
  ctx.fillStyle = wood.hi;
  ctx.fillRect(snap(X(0)), snap(deck - 25), map.width, 1);
  ctx.strokeStyle = '#e8dcc0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let wx = 8; wx < map.width - 20; wx += 16) {
    ctx.moveTo(X(wx) + 2, deck - 12);
    ctx.quadraticCurveTo(X(wx + 8), deck - 9, X(wx + 16) + 2, deck - 12);
  }
  ctx.stroke();
  for (const wx of [120, 360, 620]) {
    glow(ctx, X(wx), deck - 32, 12, '#ffe9a6', 0.4 + 0.1 * Math.sin(time * 2 + wx));
    ctx.fillStyle = '#5a4a6a';
    ctx.fillRect(snap(X(wx) - 0.7), snap(deck - 38), 1.4, 4);
    ctx.fillStyle = '#ffd27a';
    ctx.fillRect(snap(X(wx) - 3), snap(deck - 34), 6, 7);
    ctx.fillStyle = '#5a4a6a';
    ctx.fillRect(snap(X(wx) - 3.5), snap(deck - 35), 7, 1.5);
  }
  for (const wx of [200, 560]) {
    ctx.strokeStyle = HULL.coral;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(snap(X(wx)), snap(deck - 14), 6, 0, TAU);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(snap(X(wx)), snap(deck - 14), 6, (k / 4) * TAU, (k / 4) * TAU + 0.5);
      ctx.stroke();
    }
  }
  // The mast near the bow: rigging down to stern and bow, the yard, a pennant at the top that
  // hangs limp but for a flutter now and then (the wind is still quiet), and bunting from the
  // masthead to the funnel.
  const mx = X(180);
  const top = deck - 170;
  ctx.strokeStyle = '#8a7a6a';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(mx + 1, top + 4);
  ctx.lineTo(X(8), deck - 24);
  ctx.moveTo(mx + 1, top + 4);
  ctx.lineTo(X(map.width - 6), deck - 26);
  ctx.stroke();
  ctx.fillStyle = wood.sh;
  ctx.fillRect(snap(mx - 1), snap(top), 4, deck - top);
  ctx.fillStyle = wood.hi;
  ctx.fillRect(snap(mx - 1), snap(top), 1.2, deck - top);
  ctx.fillStyle = wood.base;
  ctx.fillRect(snap(mx - 22), snap(top + 30), 48, 3);
  ctx.fillStyle = HULL.gold;
  ctx.beginPath();
  ctx.arc(snap(mx + 1), snap(top - 1), 3, 0, TAU);
  ctx.fill();
  const flutter = Math.max(0, Math.sin(time * 0.7)) ** 6;
  ctx.fillStyle = HULL.coral;
  ctx.beginPath();
  ctx.moveTo(snap(mx + 3), snap(top + 2));
  ctx.lineTo(snap(mx + 3 + 10 + 16 * flutter), snap(top + 8 + 8 * (1 - flutter)));
  ctx.lineTo(snap(mx + 3), snap(top + 16));
  ctx.fill();
  const fx = X(400);
  const ftop = deck - 132;
  const bunt = [[mx + 1, top + 6], [fx + 10, ftop + 4], [X(590), deck - 96]];
  for (let s = 0; s < 2; s++) {
    const [ax, ay] = bunt[s];
    const [bx2, by2] = bunt[s + 1];
    ctx.strokeStyle = '#6a5a7a';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let k = 0; k <= 10; k++) {
      const u = k / 10;
      const x = ax + (bx2 - ax) * u;
      const y = ay + (by2 - ay) * u + Math.sin(u * Math.PI) * 14;
      k ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    for (let k = 1; k < 10; k++) {
      const u = k / 10;
      const x = ax + (bx2 - ax) * u;
      const y = ay + (by2 - ay) * u + Math.sin(u * Math.PI) * 14;
      ctx.fillStyle = ['#ff8a7a', '#ffd36b', '#8fe0d8', '#ffffff', '#c8a8ff'][(k + s) % 5];
      ctx.beginPath();
      ctx.moveTo(x - 3, y);
      ctx.lineTo(x + 3, y);
      ctx.lineTo(x, y + 6 + Math.sin(time * 3 + k) * 0.6);
      ctx.fill();
    }
  }
  // The funnel: cream with a coral band and a gold rim, steam rising, and a toot now and then
  // (two puffed rings).
  ctx.fillStyle = HULL.cream;
  ctx.fillRect(snap(fx), snap(ftop), 22, deck - ftop);
  ctx.fillStyle = HULL.creamSh;
  ctx.fillRect(snap(fx + 15), snap(ftop), 7, deck - ftop);
  ctx.fillStyle = HULL.coral;
  ctx.fillRect(snap(fx - 1), snap(ftop + 6), 24, 12);
  ctx.fillStyle = HULL.gold;
  ctx.fillRect(snap(fx - 3), snap(ftop - 3), 28, 4);
  ctx.fillStyle = '#4a3a5a';
  ctx.fillRect(snap(fx - 1), snap(ftop - 5), 24, 3);
  puffs(ctx, fx + 11, ftop - 8, time, 0.1, 5, 46);
  const toot = (time % 9) / 9;
  if (toot < 0.12) {
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2;
    for (let k = 0; k < 2; k++) {
      const u = toot / 0.12 - k * 0.3;
      if (u <= 0) continue;
      ctx.beginPath();
      ctx.ellipse(fx + 11, ftop - 10 - u * 22, 6 + u * 8, 3 + u * 3, 0, 0, TAU);
      ctx.stroke();
    }
  }
  // The lifeboat on its davits over the stern rail.
  ctx.strokeStyle = '#6a6a88';
  ctx.lineWidth = 2;
  for (const dx of [36, 96]) {
    ctx.beginPath();
    ctx.moveTo(X(dx), deck - 2);
    ctx.lineTo(X(dx), deck - 64);
    ctx.quadraticCurveTo(X(dx) + 2, deck - 74, X(dx) + 10, deck - 70);
    ctx.stroke();
  }
  ctx.fillStyle = HULL.coral;
  ctx.beginPath();
  ctx.moveTo(X(38), deck - 60);
  ctx.lineTo(X(112), deck - 60);
  ctx.quadraticCurveTo(X(104), deck - 46, X(90), deck - 46);
  ctx.lineTo(X(52), deck - 46);
  ctx.quadraticCurveTo(X(40), deck - 48, X(38), deck - 60);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(snap(X(40)), snap(deck - 61), 72, 3);
  // Cargo: crates and a barrel behind the mast, a coil of rope, and the stern's fishing gear (a
  // rod rack, a bucket with a fish tail poking out, a tackle box).
  const crate = (wx, y, s) => {
    ctx.fillStyle = '#c8965a';
    ctx.fillRect(snap(X(wx)), snap(y - s), s, s);
    ctx.fillStyle = '#a87a4a';
    ctx.fillRect(snap(X(wx)), snap(y - s), s, 2);
    ctx.fillRect(snap(X(wx)), snap(y - 2), s, 2);
    ctx.fillRect(snap(X(wx)), snap(y - s), 2, s);
    ctx.fillRect(snap(X(wx) + s - 2), snap(y - s), 2, s);
    ctx.strokeStyle = '#a87a4a';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(X(wx) + 2, y - 2);
    ctx.lineTo(X(wx) + s - 2, y - s + 2);
    ctx.stroke();
  };
  crate(214, deck, 18);
  crate(234, deck, 16);
  crate(222, deck - 18, 14);
  ctx.fillStyle = '#9a6a4a';
  ctx.fillRect(snap(X(254)), snap(deck - 18), 13, 18);
  ctx.fillStyle = '#7a5238';
  ctx.fillRect(snap(X(254)), snap(deck - 14), 13, 2);
  ctx.fillRect(snap(X(254)), snap(deck - 6), 13, 2);
  ctx.strokeStyle = '#e0c890';
  ctx.lineWidth = 2;
  for (let k = 0; k < 3; k++) {
    ctx.beginPath();
    ctx.ellipse(X(352), deck - 3 - k * 2.4, 10 - k * 2, 3, 0, 0, TAU);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) {
    ctx.strokeStyle = ['#c99a6b', '#8fa8d8', '#d98a5a'][k];
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(X(130 + k * 4), deck - 2);
    ctx.lineTo(X(124 + k * 4), deck - 58 + k * 4);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a9ac8';
  ctx.fillRect(snap(X(146)), snap(deck - 12), 12, 12);
  ctx.fillStyle = '#ff9e7a';
  ctx.beginPath();
  ctx.moveTo(X(150), deck - 12);
  ctx.lineTo(X(147), deck - 19);
  ctx.lineTo(X(154), deck - 19);
  ctx.fill();
  // The wheelhouse: board siding, a flower box under each window (curtains inside), a door with a
  // porthole, a brass bell, its nameboard, the roof rail and a searchlight up top.
  const hx = X(470);
  const roof = 330 - cam.y;
  ctx.fillStyle = HULL.cream;
  ctx.fillRect(snap(hx), snap(roof), 120, deck - roof);
  ctx.fillStyle = HULL.creamSh;
  for (let y = roof + 8; y < deck; y += 7) ctx.fillRect(snap(hx), snap(y), 120, 1);
  ctx.fillRect(snap(hx + 100), snap(roof), 20, deck - roof);
  ctx.fillStyle = HULL.coral;
  ctx.fillRect(snap(hx - 5), snap(roof - 3), 130, 7);
  ctx.fillStyle = HULL.gold;
  ctx.fillRect(snap(hx - 5), snap(roof + 4), 130, 1.5);
  for (let wx = 0; wx <= 120; wx += 12) {
    ctx.fillStyle = '#6a5a7a';
    ctx.fillRect(snap(hx + wx - 1), snap(roof - 14), 2, 11);
  }
  ctx.fillRect(snap(hx - 2), snap(roof - 15), 124, 2);
  for (const dx of [16, 52]) {
    ctx.fillStyle = '#5a4a6a';
    ctx.fillRect(snap(hx + dx), snap(roof + 16), 24, 20);
    ctx.fillStyle = '#bfe8ff';
    ctx.fillRect(snap(hx + dx + 2), snap(roof + 18), 20, 16);
    ctx.fillStyle = '#ffb8cc';
    ctx.fillRect(snap(hx + dx + 2), snap(roof + 18), 6, 16);
    ctx.fillRect(snap(hx + dx + 16), snap(roof + 18), 6, 16);
    ctx.fillStyle = '#8a5a3a';
    ctx.fillRect(snap(hx + dx - 2), snap(roof + 37), 28, 5);
    for (let k = 0; k < 5; k++) {
      ctx.fillStyle = ['#ff8a8a', '#ffd36b', '#ff9ec7', '#ffffff', '#ffd36b'][k];
      ctx.beginPath();
      ctx.arc(snap(hx + dx + 2 + k * 5), snap(roof + 35), 2.2, 0, TAU);
      ctx.fill();
    }
  }
  ctx.fillStyle = '#7a5a8a';
  ctx.fillRect(snap(hx + 94), snap(deck - 48), 22, 48);
  ctx.fillStyle = HULL.brass;
  ctx.beginPath();
  ctx.arc(snap(hx + 105), snap(deck - 34), 5, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#bfe8ff';
  ctx.beginPath();
  ctx.arc(snap(hx + 105), snap(deck - 34), 3.4, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff4e0';
  ctx.fillRect(snap(hx + 18), snap(roof + 4), 58, 9);
  ctx.fillStyle = HULL.navy;
  ctx.font = '800 6px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  ctx.fillText('SEA BISCUIT', snap(hx + 21), snap(roof + 11));
  const sw = Math.sin(time * 1.2) * 0.2;
  ctx.save();
  ctx.translate(snap(hx + 86), snap(roof + 12));
  ctx.rotate(sw);
  ctx.fillStyle = HULL.brass;
  ctx.beginPath();
  ctx.moveTo(-4, 8);
  ctx.quadraticCurveTo(-4, 0, 0, 0);
  ctx.quadraticCurveTo(4, 0, 4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#6a6a88';
  ctx.fillRect(snap(hx + 30), snap(roof - 26), 4, 12);
  ctx.fillStyle = '#c8d0e8';
  ctx.beginPath();
  ctx.ellipse(snap(hx + 32), snap(roof - 28), 7, 5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.ellipse(snap(hx + 37), snap(roof - 28), 2, 4, 0, 0, TAU);
  ctx.fill();
  // The ship's wheel by the captain, turning a little either way, and his parrot on its post,
  // bobbing its head.
  const wx = X(660);
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(snap(wx - 2), snap(deck - 22), 4, 22);
  ctx.save();
  ctx.translate(snap(wx), snap(deck - 30));
  ctx.rotate(Math.sin(time * 0.5) * 0.5);
  ctx.strokeStyle = '#8a5a3a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, 10, 0, TAU);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const t = (i / 8) * TAU;
    ctx.beginPath();
    ctx.moveTo(Math.cos(t) * 3, Math.sin(t) * 3);
    ctx.lineTo(Math.cos(t) * 13, Math.sin(t) * 13);
    ctx.stroke();
  }
  ctx.fillStyle = HULL.gold;
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, TAU);
  ctx.fill();
  ctx.restore();
  const qx = X(726);
  ctx.fillStyle = '#8a5a3a';
  ctx.fillRect(snap(qx - 1), snap(deck - 40), 3, 40);
  ctx.fillRect(snap(qx - 6), snap(deck - 41), 13, 2);
  const bob = Math.max(0, Math.sin(time * 2.6)) ** 4 * 2;
  ctx.fillStyle = '#4fbf6a';
  ctx.beginPath();
  ctx.ellipse(snap(qx), snap(deck - 48), 5, 7, 0.15, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ff6b5a';
  ctx.beginPath();
  ctx.ellipse(snap(qx + 1), snap(deck - 57 + bob), 4.5, 4.5, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#ffd36b';
  ctx.beginPath();
  ctx.moveTo(snap(qx + 5), snap(deck - 58 + bob));
  ctx.lineTo(snap(qx + 9), snap(deck - 56 + bob));
  ctx.lineTo(snap(qx + 5), snap(deck - 54 + bob));
  ctx.fill();
  ctx.fillStyle = '#2a2d4f';
  ctx.fillRect(snap(qx + 2), snap(deck - 59 + bob), 1.6, 1.6);
  ctx.fillStyle = '#3f8ad8';
  ctx.beginPath();
  ctx.moveTo(snap(qx - 4), snap(deck - 44));
  ctx.lineTo(snap(qx - 9), snap(deck - 32));
  ctx.lineTo(snap(qx - 1), snap(deck - 42));
  ctx.fill();
}
