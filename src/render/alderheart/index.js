// The Heart of the Hollow (Rootwood Hollow's last room, Mother Alder's; built 2026-11-30 from the player's OK'd concept,
// repainted 2026-12-15 in the manner of the rooms before it: "heavily polish it ... needs to feel alive and lively fitting
// the dungeon it self"). The same room: the honey heart of the oldest tree, one moonbeam through a knothole onto her, her
// little ones' beds in the wall and nobody in them, their festival lanterns dark but two. A lantern lights again, and a
// line of the lullaby cut round her fills with light, for each line sung back to her (map.alGlow, eased by
// world/hollow.js); all of them once she sleeps (map.alCalm), and the leaves curl back from the way out.
// The light, and what drifts down through it, goes by the seasons of her song (map.alSong).
//   layout.js where everything stands    wall.js the rings, the roots, the knothole, the floor
//   pieces.js what stands and hangs      folk.js the dormice who stayed
import { phase } from '../phase.js';
import * as N from '../alder/nursery.js';
import { TAU, rgba, clamp, smoothU } from '../bossart/kit.js';
import { hash, at, glow } from '../canopydoor/paint.js';
import { drawVein } from '../canopydoor/life.js';
import { drawCarved, carvedWidth } from '../canopydoor/carve.js';
import { stroke } from '../brambletunnels/folk.js';
import { stirrer } from '../paintedprops.js';
import { ID, G, ME, HEART, KNOT, WEST, EAST, BOWER, VERSE, MARKS, STRINGS, LIGHT_ORDER, BEDS, LAMPER, GAZER, HEIGHTS, SLIPS, CAPS, HOPS, RUG } from './layout.js';
import { drawYears, rootPiece, VEINS, drawNight, rimPiece, shaftPiece, floorPiece, archPiece } from './wall.js';
import {
  leafPiece, bowerPiece, CROWN, crownPiece, coverPiece, mobilePiece, stemPiece, bracePiece, hangPiece, seatPiece, lanternPiece, bedPiece, blanketPiece, toyPiece, rugPiece,
  westPath, westPeekPiece, eastPath, eastPeekPiece, doorLeafPiece, heightPiece, slipPiece, capsPiece, hopPiece,
} from './pieces.js';
import { drawLamper, drawGazer, drawSleeper, drawDrummer } from './folk.js';

const S = stirrer({ band: 110, fade: 1.2 });
// how lit lantern number `i` is (in lighting order), how calm the room is (both eased)
const litOf = (map, i) => map.alGlow?.[i] ?? (map.alCalm || i < 2 ? 1 : 0);
const calmOf = (map) => (map.alCalm ? clamp(litOf(map, 11), 0, 1) : 0);

// ---------- The heart of the tree ----------
export function drawHeartBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (map?.id !== ID) return;
  const calm = calmOf(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  drawYears(ctx, cam, width, height);
  drawRipples(ctx, map, time);
  drawNight(ctx, time);
  at(ctx, rimPiece(), 0, 0);
  for (const i of [0, 1]) at(ctx, rootPiece(i), 0, 0);
  VEINS.forEach((v, i) => drawVein(ctx, `ah${i}`, v, cam, width, height, time + i * 2.1, 0.35 + 0.4 * calm, 0.7));
  ctx.restore();
}
// The tree's slow pulse goes out through its rings from her, a soft light from year to year, and brighter while she hums
function drawRipples(ctx, map, time) {
  const k = 0.45 + 0.55 * clamp(map.alHum ?? 0, 0, 1);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 3; i++) {
    const u = (time * 0.2 + i / 3) % 1;
    const a = k * Math.sin(u * Math.PI) * 0.17;
    for (const [w, f] of [[40, 0.22], [28, 0.28], [17, 0.34], [8, 0.4]]) {
      ctx.strokeStyle = rgba('#ffcf80', a * f);
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.ellipse(HEART.x, HEART.y, 130 + u * 430, (130 + u * 430) * 0.92, 0, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// ---------- The lullaby cut round her ----------
// each letter's place on its arc, worked out once
const LINES = VERSE.map(([word, r, mid, size]) => {
  const W = carvedWidth(word, size);
  return [...word].map((c, i) => {
    if (c === ' ') return null;
    const x = carvedWidth(word.slice(0, i + 1), size) - carvedWidth(c, size) / 2 - W / 2;
    const a = (mid * Math.PI) / 180 + x / r;
    return { c, x: HEART.x + Math.cos(a) * r, y: HEART.y + Math.sin(a) * r, a: a + Math.PI / 2, size };
  }).filter(Boolean);
});
function drawVerse(ctx, map, time) {
  LINES.forEach((L, i) => {
    const k = clamp(litOf(map, 2 + i), 0, 1);
    L.forEach((q, j) => {
      // (the light runs along the line from its first letter)
      const on = smoothU(clamp(k * (1 + L.length * 0.12) - j * 0.12, 0, 1));
      ctx.save();
      ctx.translate(q.x, q.y);
      ctx.rotate(q.a);
      if (on < 1) drawCarved(ctx, q.c, 0, q.size / 2, q.size, 'ring');
      if (on > 0) {
        glow(ctx, 0, 0, 13, '#ffb040', 0.34 * on * (0.85 + 0.15 * Math.sin(time * 1.6 - j * 0.35)));
        ctx.globalAlpha = on;
        drawCarved(ctx, q.c, 0, q.size / 2, q.size, 'ember');
      }
      ctx.restore();
    });
  });
}

// ---------- The doorways ----------
function drawWest(ctx, time) {
  ctx.save();
  ctx.translate(WEST.x, WEST.y);
  ctx.save();
  ctx.clip(westPath());
  at(ctx, westPeekPiece(), 0, 0);
  // the sap going down, beyond
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.5 + k / 4) % 1;
    glow(ctx, 1.5 * Math.sin(u * 5), -62 + u * 52, 6, '#fff4c0', 0.8 * Math.sin(u * Math.PI));
  }
  glow(ctx, 0, -12, 30, '#ffd070', 0.5 + 0.12 * Math.sin(time * 1.7));
  ctx.restore();
  at(ctx, archPiece('W', WEST), 0, 0);
  glow(ctx, 8, -34, 84, '#ffc870', 0.2 + 0.04 * Math.sin(time * 1.3));
  ctx.restore();
}
function drawEast(ctx, map, time) {
  const open = smoothU(clamp((calmOf(map) - 0.15) / 0.85, 0, 1));
  const e = S.at('east', EAST.x, EAST.y, 90);
  ctx.save();
  ctx.translate(EAST.x, EAST.y);
  ctx.save();
  ctx.clip(eastPath());
  at(ctx, eastPeekPiece(), 0, 0);
  for (let k = 0; k < 4; k++) glow(ctx, -20 + hash(k * 5) * 40 + 5 * Math.sin(time * 0.8 + k), -22 - hash(k * 3) * 30 + 4 * Math.sin(time * 1.1 + k * 2), 4, '#f4ffb0', clamp(Math.sin(time * 1.3 + k * 1.9), 0, 1));
  if (open < 0.99) {
    // (each leaf curls back on its hinge; shut, they breathe, and lean a hair away from a hand)
    const w = 1 - 0.94 * open + 0.012 * Math.sin(time * 1.1) - 0.03 * e;
    for (const s of [1, -1]) {
      ctx.save();
      ctx.translate(s * (EAST.hw + 2), 0);
      ctx.scale(-s, 1);
      at(ctx, doorLeafPiece(s), 0, 0, -0.07 * open, w, 1);
      ctx.restore();
    }
  }
  ctx.restore();
  at(ctx, archPiece('E', EAST), 0, 0);
  if (open > 0) glow(ctx, -4, -44, 90, '#c8d4ff', 0.34 * open);
  ctx.restore();
}

// ---------- The beds ----------
function drawBeds(ctx, map, time, near, calm) {
  BEDS.forEach(([x, y, what], i) => {
    if (!near(x, 40)) return;
    const e = S.at(`bed${i}`, x, G, 60);
    at(ctx, bedPiece(), x, y);
    ctx.save();
    ctx.translate(x, y);
    if (calm > 0.02) glow(ctx, 0, -18, 34, '#ffd890', 0.34 * calm);
    const sit = -3.4; // (the moss it all lies on)
    if (what === 'mouse') {
      drawSleeper(ctx, 0, sit, time, e * (1 - calm));
      at(ctx, blanketPiece(3), 0, sit + 1.5, 0, 1, 1 + 0.05 * Math.sin(time * 1.5 + 5));
    } else {
      at(ctx, blanketPiece([0, 1, 1, 2, 4, 0, 3, 2][i]), 1, sit + 2);
      const X = 5;
      const Y = sit - 4;
      if (what === 'top') {
        // it spins, leans, and never quite falls
        const turn = phase(null, `al:top${i}`, time, 3 + 9 * e);
        at(ctx, toyPiece('top'), X + 1.6 * Math.sin(turn * 0.3), Y, (0.16 - 0.1 * e) * Math.sin(turn * 0.7), 0.9 + 0.1 * Math.cos(turn), 1);
      } else if (what === 'boat') at(ctx, toyPiece('boat'), X - 2, Y, 0.09 * Math.sin(time * 1.2) + 0.12 * e * Math.sin(time * 5));
      else if (what === 'light') {
        at(ctx, toyPiece('light'), X, Y);
        const f = 0.86 + 0.14 * Math.sin(time * 7) * Math.sin(time * 2.3);
        glow(ctx, X, Y - 7, 34, '#ffd080', 0.62 * f);
      } else if (what === 'drum') drawDrummer(ctx, 1, Y + 2, time, { e, calm })(ctx, () => at(ctx, toyPiece('drum'), 2, Y + 2));
      else if (what === 'acorn') at(ctx, toyPiece('acorn'), X, Y, 0.5 * e * Math.sin(time * 6));
      else if (what === 'bear') at(ctx, toyPiece('bear'), X - 2, Y, 0.1 + 0.1 * e * Math.sin(time * 5));
      else at(ctx, toyPiece(what), X, Y);
    }
    ctx.restore();
  });
}

// ---------- Her cradle ----------
function drawBower(ctx, time, calm) {
  at(ctx, bowerPiece(), BOWER.x, G);
  // a breath of air goes over the crown from one side to the other
  CROWN.forEach(([x, y, , a], i) => at(ctx, crownPiece(i), BOWER.x + x, G + y, a + 0.07 * Math.sin(time * 1.25 - x / 48) + 0.035 * Math.sin(time * 2.9 + i * 1.7)));
  // the mobile, turning on its thread high over her head
  const [x, y] = [ME, G - BOWER.h + 10];
  const turn = phase(null, 'al:mobile', time, 0.5 - 0.25 * calm);
  stroke(ctx, [[x, y - 12], [x, y]], '#341e18', 2.6);
  stroke(ctx, [[x, y - 12], [x, y]], '#e8c898', 1.2);
  const sw = 0.04 * Math.sin(time * 0.9);
  const parts = [1, 2, 3, 4].map((v, i) => ({ v, a: turn + (i / 4) * TAU })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
  const put = ({ v, a }) => at(ctx, mobilePiece(v), x + 24 * Math.cos(a), y + 1 + 1.6 * Math.sin(a), sw + 0.08 * Math.sin(time * 1.3 + v), 0.94 + 0.08 * Math.sin(a));
  parts.filter((p) => Math.sin(p.a) < 0).forEach(put);
  at(ctx, mobilePiece(0), x, y, sw, 0.8 + 0.2 * Math.abs(Math.cos(turn)), 1);
  parts.filter((p) => Math.sin(p.a) >= 0).forEach(put);
}

// ---------- The lanterns ----------
const PER = STRINGS[0].xs.length;
function drawLanterns(ctx, map, time, near, calm) {
  STRINGS.forEach((s, si) => {
    const yAt = (x) => {
      const u = (x - s.a[0]) / (s.b[0] - s.a[0]);
      return s.a[1] + (s.b[1] - s.a[1]) * u + s.sag * 4 * u * (1 - u);
    };
    const L = [...Array(31)].map((_, k) => {
      const x = s.a[0] + ((s.b[0] - s.a[0]) * k) / 30;
      return [x, yAt(x)];
    });
    for (const [c, w] of [['#341e18', 3.4], ['#c89c68', 1.6]]) stroke(ctx, L, c, w);
    // (a turn of it round what it's tied to)
    for (const [x, y] of [s.a, s.b]) for (const d of [-2.4, 1.6]) for (const [c, w] of [['#341e18', 3.6], ['#c89c68', 1.8]]) stroke(ctx, [[x - 5, y + d - 1], [x + 5, y + d + 1]], c, w);
    s.xs.forEach((x, i) => {
      if (!near(x, 60)) return;
      const n = si * PER + i;
      const k = clamp(litOf(map, LIGHT_ORDER.indexOf(n)), 0, 1);
      const y = yAt(x);
      const e = S.at(`l${n}`, x, y + 30, 40);
      // (it bobs as it catches)
      const catching = Math.sin(k * Math.PI);
      if (k > 0.02) glow(ctx, x, y + 18, 62, '#ffcf80', 0.5 * k * (0.93 + 0.07 * Math.sin(time * 5 + n)) + 0.3 * catching);
      at(ctx, lanternPiece(n % 4, k > 0.4 ? 1 : 0), x, y, Math.sin(time * 0.95 + n * 1.3) * 0.085 + (0.12 * e + 0.1 * catching) * Math.sin(time * 5));
    });
    if (si === 0 && near(LAMPER.x, 40)) {
      const g = map.alGlow ?? [];
      const joy = calm > 0.5 ? 0 : g.reduce((m, v) => Math.max(m, v > 0.02 && v < 0.98 ? Math.sin(v * Math.PI) : 0), 0);
      drawLamper(ctx, LAMPER.x, yAt(LAMPER.x), time, { e: S.at('lamper', LAMPER.x, yAt(LAMPER.x) + 60, 70), joy: clamp(joy * 1.6, 0, 1), calm, dir: 1 });
    }
  });
}

// ---------- Her root balconies and the seats ----------
// (drawn with the room, so its light falls on them; render/terrain.js leaves them to it)
export function drawHeartLedge() {}
function drawLedges(ctx, map, time, near) {
  for (const p of map.platforms ?? []) {
    if (!near(p.x + p.w / 2, p.w / 2 + 40)) continue;
    const pc = p.style === 'alStem' ? stemPiece(p.w) : p.style === 'alBrace' ? bracePiece(p.w, p.x < ME ? 1 : -1) : hangPiece(p.w, p.y + 24, p.y > 180 ? (p.x < ME ? 1 : 2) : 0);
    at(ctx, pc, p.x, p.y);
    if (p.style === 'alHang' && p.y > 180) {
      const e = S.at(`q${p.x}`, p.x + p.w * 0.42, p.y, 60);
      at(ctx, coverPiece(p.w, p.x < ME ? 1 : 2), p.x, p.y, 0, 1, 1 + (0.045 + 0.06 * e) * Math.sin(phase(null, `al:cover${p.x}`, time, 1.4 + 3 * e) + p.x));
    }
  }
}
// ---------- The seasons of her song ----------
// (map.alSong, eased by world/alder.js: 0 spring, 1 summer, 2 while she's holding on, 3 winter; spring again once she
// sleeps) What the light does, and what comes down through it: petals; green leaves and the fireflies; the last of the
// autumn; then slow soft flakes out of the knothole.
const SEASON = [['#ffd0de', 0.05], ['#ffe48a', 0.12], ['#54407e', 0.24], ['#9cbcf0', 0.2]];
function drawSeason(ctx, map, cam, width, height, time, calm) {
  const s = clamp(map.alSong ?? 0, 0, 3) * (1 - calm);
  const of = SEASON.map((_, i) => Math.max(0, 1 - Math.abs(s - i)));
  SEASON.forEach(([c, a], i) => {
    if (of[i] < 0.01) return;
    ctx.fillStyle = rgba(c, a * of[i]);
    ctx.fillRect(cam.x, cam.y, width, height);
  });
  for (let k = 0; k < 44; k++) {
    const w = of[k % 4];
    if (w < 0.02) continue;
    const v = (time * (0.05 + 0.03 * hash(k * 1.9)) * (k % 4 === 3 ? 0.8 : 1) + hash(k * 4.7)) % 1;
    const a = time * (1 + 0.5 * hash(k)) + k * 2.3;
    const x = 60 + hash(k * 6.3) * 1380 + Math.sin(a) * 20;
    if (x < cam.x - 20 || x > cam.x + width + 20) continue;
    const y = 30 + v * (G - 34) - Math.abs(Math.cos(a)) * 5;
    const al = w * clamp(Math.sin(Math.PI * v) * 3, 0, 1);
    if (k % 4 === 3) {
      glow(ctx, x, y, 4.6 + 2.6 * hash(k * 3), '#ffffff', 0.95 * al);
      continue;
    }
    if (k % 8 === 1) {
      // (fireflies, not leaves: they go up)
      glow(ctx, x, G - (y - 30), 7, '#e8ff8a', al * (0.45 + 0.45 * Math.sin(a * 2)));
      continue;
    }
    ctx.save();
    ctx.globalAlpha *= al * 0.9;
    const pc = k % 4 === 0 ? N.petalPiece(k % 8 ? 1 : 0) : N.leafPiece(k % 4 === 1 ? 'g' : `a${(k >> 2) % 4}`);
    at(ctx, pc, x, y, Math.cos(a) * 0.9 + k, 0.8, 0.8 * (0.4 + 0.6 * Math.abs(Math.cos(a * 0.7))));
    ctx.restore();
  }
}
// ---------- The seats, and what the little ones left ----------
function drawLeft(ctx, map, time, near) {
  (map.alSeats ?? []).forEach(([x, y], i) => {
    if (!near(x, 40)) return;
    at(ctx, seatPiece(i), x, y);
    if (MARKS[x]) drawCarved(ctx, MARKS[x], x, y - 3, 8, 'ring');
  });
  if (near(HEIGHTS.x, 30)) {
    at(ctx, heightPiece(), HEIGHTS.x, HEIGHTS.y);
    for (const [c, h] of HEIGHTS.marks) {
      for (const [c2, dy] of [['rgba(255,250,226,0.9)', 1.2], ['#5a2c14', 0]]) stroke(ctx, [[HEIGHTS.x - 9.6, HEIGHTS.y - h + dy], [HEIGHTS.x - 3.4, HEIGHTS.y - h + dy]], c2, 1.7);
      drawCarved(ctx, c, HEIGHTS.x + 3.6, HEIGHTS.y - h + 4, 8, 'ring');
    }
  }
  HOPS.at.forEach(([x, , mark], i) => {
    if (!near(x, 20)) return;
    const e = smoothU(clamp(S.at(`h${i}`, x, G, 19) * 1.7, 0, 1));
    at(ctx, hopPiece(mark ? 0 : 1), x, HOPS.y);
    if (e > 0.01) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      glow(ctx, x, HOPS.y, 24, '#ffb040', 0.7 * e, 12);
      ctx.restore();
      for (const [w, c] of [[2.6, '#ff9a30'], [1.2, '#fff2b8']]) {
        ctx.strokeStyle = rgba(c, e);
        ctx.lineWidth = w;
        ctx.beginPath();
        ctx.ellipse(x, HOPS.y, mark ? 11.6 : 14, (mark ? 11.6 : 14) * 0.46, 0, 0, TAU);
        ctx.stroke();
      }
    }
    if (mark) drawCarved(ctx, mark, x, HOPS.y + 3, 6, 'ring');
  });
  SLIPS.xs.forEach((x, i) => {
    if (!near(x, 20)) return;
    const e = S.at(`s${i}`, x, G, 34);
    at(ctx, slipPiece(i), x, SLIPS.y + 2 - 3 * e * Math.abs(Math.sin(time * 6 + i)), 0.1 * e * Math.sin(time * 6 + i));
  });
  for (const x of CAPS.xs) {
    if (!near(x, 60)) continue;
    const e = S.at(`c${x}`, x, G, 44);
    glow(ctx, x, CAPS.y - 14, 46, '#ffc860', 0.34 + 0.12 * Math.sin(time * 1.1 + x) + 0.25 * e);
    at(ctx, capsPiece(), x, CAPS.y + 1, 0, 1 + 0.06 * e * Math.sin(time * 7), 1 - 0.07 * e * Math.sin(time * 7));
  }
}

// ---------- Behind the walkers ----------
export function drawHeartGround(ctx, map, cam, width, time) {
  if (map.id !== ID) return;
  S.tick(time, map.alMovers);
  const calm = calmOf(map);
  const near = (x, r) => x + r > cam.x && x - r < cam.x + width;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  ctx.lineCap = ctx.lineJoin = 'round';
  if (near(ME, 230)) drawVerse(ctx, map, time);
  if (near(GAZER.x, 30)) drawGazer(ctx, GAZER.x, GAZER.y, time, calm);
  drawBeds(ctx, map, time, near, calm);
  if (near(WEST.x, 100)) drawWest(ctx, time);
  if (near(EAST.x, 100)) drawEast(ctx, map, time);
  if (near(BOWER.x, 170)) drawBower(ctx, time, calm);
  // the moonbeam onto her, and the dust turning in it
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = (0.5 - 0.12 * calm) * (1 + 0.07 * Math.sin(time * 0.5));
  at(ctx, shaftPiece(), 0, 0);
  ctx.restore();
  for (let k = 0; k < 16; k++) {
    const v = (time * 0.035 + hash(k * 3.1)) % 1;
    const y = KNOT.y + 40 + v * (G - KNOT.y - 50);
    const half = 26 + (y - KNOT.y) * 0.42;
    glow(ctx, KNOT.x + (hash(k * 7.3) - 0.5) * half * 1.7 + Math.sin(time * 0.5 + k) * 7, y, 2.4 + 1.6 * hash(k), '#f8f4ff', 0.85 * Math.sin(Math.PI * v) * (0.6 + 0.4 * Math.sin(time * 1.7 + k * 2)));
  }
  drawLedges(ctx, map, time, near); // (their feet go down into the floor)
  for (const k of [0, 1]) at(ctx, floorPiece(k), 0, G);
  at(ctx, rugPiece(RUG.w), RUG.x, G);
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  glow(ctx, ME, G + 12, 170, '#dfe2ff', 0.3 - 0.08 * calm, 22);
  ctx.restore();
  drawLeft(ctx, map, time, near);
  drawLanterns(ctx, map, time, near, calm);
  // honey-lit motes adrift in the whole of the room
  for (let k = 0; k < 30; k++) {
    const x = ((hash(k * 5.7) * 1500 + time * (3 + 4 * hash(k * 2.1))) % 1440) + 30;
    if (!near(x, 12)) continue;
    const y = 60 + hash(k * 9.1) * 290 + 16 * Math.sin(time * 0.45 + k * 1.9);
    glow(ctx, x + 9 * Math.sin(time * 0.6 + k), y, 3.2 + 2.4 * hash(k * 1.3), '#ffdc8c', 0.75 * Math.max(0, Math.sin(time * (0.7 + 0.5 * hash(k)) + k * 2.4)));
  }
  drawSeason(ctx, map, cam, width, 440, time, calm);
  // leaves off her cradle, coming down slow
  for (let k = 0; k < 4; k++) {
    const v = (time * 0.05 + k / 4) % 1;
    const a = Math.sin(time * 1.1 + k * 2.2);
    ctx.save();
    ctx.globalAlpha = clamp(Math.sin(Math.PI * v) * 2.4, 0, 1);
    at(ctx, leafPiece(k % 3), ME + [-128, 96, -84, 132][k] + a * 14, G - 176 + v * 172, a * 0.8 + k, 0.5);
    ctx.restore();
  }
  ctx.restore();
}
