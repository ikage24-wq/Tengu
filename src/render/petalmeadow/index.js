// Petal Meadow (remade from scratch 2026-12-16, docs/remakes/petal-meadow.md). You're as small as a bee in a forest of
// giant flowers, and since the wind stopped there's been nothing to rock them: they're all asleep. Cups give under
// your feet, bells swing, tulips open a crack to see who's there, and in the middle the Sleeper snores pollen, her
// heavy head on a forked twig. Bring the wind back and every one of them wakes. Every place comes from the map
// (layout.js reads it), so what's moved in Tengu Studio is what the game draws.
import { clamp, lerp, smoothU, TAU, paintAhead } from '../bossart/kit.js';
import { hash, at, glow, spark } from './paint.js';
import { layoutOf } from './layout.js';
import * as F from './flowers.js';
import * as G from './ground.js';
import { MAPS } from '../../data/maps.js';
import { drawHiding } from '../escort.js';

export { drawPetalBack } from './back.js';
const isMeadow = (map) => map?.look?.painted === 'petalmeadow';

// ---------- what moves, kept from frame to frame ----------
const LIVE = new WeakMap();
function liveOf(map) {
  let s = LIVE.get(map);
  if (!s) {
    s = { t: null, you: null, give: new Map(), near: new Map(), kicked: [], shaken: [], sneeze: -99, step: 0, wake: 0 };
    LIVE.set(map, s);
  }
  return s;
}
// a spring that follows `to`: what you stand on gives, and comes back with a soft bounce
function follow(s, key, to, dt, k = 120, d = 9) {
  let q = s.give.get(key);
  if (!q) s.give.set(key, (q = { v: 0, u: 0 }));
  q.u += (to - q.v) * k * dt - q.u * d * dt;
  q.v += q.u * dt;
}
const giveOf = (s, key) => s.give.get(key)?.v ?? 0;
const nearOf = (s, key) => s.near.get(key) ?? 0;
const ease = (s, key, to, dt, rate) => s.near.set(key, nearOf(s, key) + (to - nearOf(s, key)) * Math.min(1, dt * rate));
// her sneeze: how long she holds it, and when it's over
const SNEEZE = { hold: 0.55, done: 1.9 };

function tick(map, L, s, time) {
  const dt = s.t == null ? 0 : clamp(time - s.t, 0, 0.05);
  s.t = time;
  const you = map.pmYou;
  const was = s.you;
  s.you = you;
  s.wake = lerp(s.wake, map.pmWind ? 1 : 0, Math.min(1, dt * 0.8));
  for (const kind of ['CUPS', 'LEAVES', 'BELLS']) L[kind].forEach(([a, b, y], i) => {
    const on = you && !you.rope && Math.abs(you.y - y) < 3 && you.x > a - 4 && you.x < b + 4;
    follow(s, kind + i, on ? 1 : 0, dt);
  });
  L.TULIPS.forEach((q, i) => ease(s, `tulip${i}`, you && Math.abs(you.x - q.x) < 74 ? 1 : 0, dt, 4));
  for (const d of L.DOORS) ease(s, `door:${d.id}`, you && Math.abs(you.x - d.x) < 110 && Math.abs(you.y - d.y) < 90 ? 1 : 0, dt, 4);
  if (L.BUSH != null) follow(s, 'bush', you && was && Math.abs(you.x - L.BUSH) < 44 && Math.abs(you.x - was.x) > 0.4 ? 1 : 0, dt, 160, 7);
  if (L.HEAD) ease(s, 'peek', you && Math.hypot(you.x - L.HEAD.x, you.y - 150 - L.HEAD.y) < 190 ? 1 : 0, dt, 2.4);
  // someone riding the thread tickles her chin as they pass
  if (time < s.sneeze) s.sneeze = -99;
  if (L.HEAD && L.THREAD?.rideD != null && you && Math.abs(you.x - L.HEAD.x) < 60 && time - s.sneeze > 4) s.sneeze = time;
  if (you && was && dt > 0 && !you.rope) {
    const v = (you.x - was.x) / dt;
    // petals kicked up by running feet
    if (Math.abs(you.y - L.groundY(you.x)) < 2 && Math.abs(v) > 40 && Math.abs(v) < 600) {
      s.step += Math.abs(you.x - was.x);
      if (s.step > 15) {
        s.step = 0;
        const n = time * 60;
        s.kicked.push({ x: you.x - Math.sign(v) * 6, y: you.y - 1, t: time, vx: -v * (0.1 + 0.2 * hash(n)), vy: -50 - 46 * hash(n + 1), c: Math.floor(hash(n + 2) * 5), r: hash(n + 3) * 6 });
      }
    }
    // seeds shaken loose as you brush past a clock
    L.CLOCKS.forEach((q, i) => {
      if ((was.x - q.x) * (you.x - q.x) <= 0 && was.x !== you.x && Math.abs(you.y - L.groundY(q.x)) < 50) for (let k = 0; k < 4; k++) s.shaken.push({ i, t: time + k * 0.14, a: 0.5 + k * 0.7 });
    });
  }
  s.kicked = s.kicked.filter((k) => time - k.t < 1.5 && time >= k.t);
  s.shaken = s.shaken.filter((k) => time - k.t < 12 && k.t - time < 2);
}

// ---------- the floor ----------
const CHUNK = 350;
const GROUND_KEYS = new WeakMap();
let keys = 0;
export function drawPetalGround(ctx, map, cam, width) {
  if (!isMeadow(map)) return;
  const L = layoutOf(map);
  if (!GROUND_KEYS.has(L)) GROUND_KEYS.set(L, ++keys);
  const key = GROUND_KEYS.get(L);
  for (let n = Math.max(0, Math.floor((cam.x - 4) / CHUNK)); n * CHUNK < Math.min(map.width, cam.x + width + 4); n++) {
    at(ctx, G.drift(n, n * CHUNK, Math.min(map.width, (n + 1) * CHUNK), L.groundY, map.height + 70, key), -cam.x, -cam.y);
  }
}

// ---------- everything standing in it, behind you ----------
export function drawPetalStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isMeadow(map)) return false;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    drawPetalGround(g, map, c, w, time);
    drawPetalStreet(g, map, c, w, time, hero);
    drawPetalLife(g, map, c, w, h, time);
  });
  const L = layoutOf(map);
  const s = liveOf(map);
  map.pmWind = Boolean(hero.wind);
  map.pmYou = hero.x != null ? { x: hero.x, y: hero.y ?? map.groundY, rope: Boolean(hero.rope) } : null;
  tick(map, L, s, time);
  const night = map.night ?? 0;
  const gy = L.groundY;
  const seen = (x, r) => x + r > cam.x && x - r < cam.x + width;
  // asleep, each breathes in its own time; awake, they all lean and rock with the wind
  const sway = (x, amp = 1) => (Math.sin(time * 0.8 + x * 0.013) * 0.006 + s.wake * (0.03 + Math.sin(time * 1.5 + x * 0.01) * 0.035)) * amp;
  const breath = (x, sp = 1.1) => Math.sin(time * sp + x * 0.37);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);

  for (const d of L.DOORS) if (d.kind !== 'chimes' && seen(d.x, 190)) door(ctx, map, d, s, time, night, sway);

  // tulips and the bluebell
  L.TULIPS.forEach((q, i) => {
    if (!seen(q.x, 90)) return;
    const y = gy(q.x);
    const h = q.h - 86;
    const open = Math.max(nearOf(s, `tulip${i}`), s.wake);
    const b = 1 + 0.014 * breath(q.x);
    ctx.save();
    ctx.translate(q.x, y);
    ctx.rotate(sway(q.x));
    at(ctx, F.stem(h, -8, 17, 11, 2), 0, 0);
    ctx.translate(0, -h);
    at(ctx, F.tulipBack(q.c), 0, 0, 0, b, 2 - b);
    if (open > 0.02) glow(ctx, 0, -52, 34, '#fff0a0', 0.85 * open, 44);
    for (const k of [1, -1]) at(ctx, F.tulipSide(q.c, k), k * 3 * open, 0, k * (0.17 * open + 0.012 * breath(q.x)), b, 2 - b);
    ctx.restore();
    at(ctx, G.heap(54, q.x), q.x, y);
  });
  for (const q of L.BLUEBELLS) {
    const reach = Math.round(q.h * 0.56);
    if (!seen(q.x, reach + 50)) continue;
    const y = gy(q.x);
    ctx.save();
    ctx.translate(q.x, y);
    ctx.rotate(sway(q.x, 0.8));
    at(ctx, F.arch(q.h, reach), 0, 0);
    F.hang(q.h, reach).forEach(([x, hy], k) => at(ctx, F.blueBell(), x, hy, Math.sin(time * 1.1 - k * 0.7) * (0.07 + 0.2 * s.wake), 1.22 - k * 0.09));
    ctx.restore();
    at(ctx, G.heap(48, q.x), q.x, y);
  }

  // the foxglove: its stem, its bells each side, and the deck round its tip
  if (L.FOX != null && seen(L.FOX, 240)) {
    const x = L.FOX;
    const y = gy(x);
    const top = L.LOOKOUT;
    const tx = top ? (top[0] + top[1]) / 2 : x;
    const h = Math.round(y - (top ? top[2] : 400));
    // (the bells before the stem, so each stalk comes out from behind it)
    L.BELLS.forEach(([a, b, by], i) => {
      const right = (a + b) / 2 > x;
      const g = giveOf(s, `BELLS${i}`);
      const k = Math.sin(time * 0.9 + i * 1.3) * 0.008 + g * 0.05 + s.wake * Math.sin(time * 1.4 + i) * 0.02;
      at(ctx, F.bell(b - a, Math.round(right ? a - x : x - b)), right ? a : b, by, 0, right ? 1 : -1, 1 + k);
      if (night > 0.05) glow(ctx, right ? b + 6 : a - 6, by + 34, 34, '#ffc0f0', 0.5 * night);
    });
    ctx.save();
    // (it leans from its foot to the middle of the deck)
    ctx.transform(1, 0, (x - tx) / h, 1, tx - ((x - tx) / h) * (y - h), 0);
    at(ctx, F.stem(h + 6, 0, 25, 13, 0), 0, y);
    ctx.restore();
    at(ctx, F.foxTip(112), tx, y - h + 4, sway(x, 1.6));
    at(ctx, G.heap(84, x), x, y);
    if (top) {
      at(ctx, F.deck(top[1] - top[0]), tx, top[2]);
      if (night > 0.05) glow(ctx, tx, top[2] - 60, 90, '#ffd8a0', 0.45 * night);
    }
  }
  for (const d of L.DOORS) if (d.kind === 'chimes' && seen(d.x, 120)) chimes(ctx, map, d, s, time);

  if (L.HEAD) sleeper(ctx, L, s, time, night, seen, sway);
  else leaves(ctx, L, s, time);

  // the poppies
  L.CUPS.forEach(([a, b, y], i) => {
    const x = (a + b) / 2;
    if (!seen(x, 130)) return;
    const fy = gy(x);
    const h = Math.round(fy - y - 66);
    const k = 0.008 * breath(x) + giveOf(s, `CUPS${i}`) * 0.07;
    at(ctx, F.stem(h, i % 2 ? 9 : -9, 20, 15, h > 60 ? 2 : 0), x, fy);
    at(ctx, F.poppyBack(b - a, i % 3), x, y, 0, 1 + k * 0.5, 1 - k);
    at(ctx, F.poppyFront(b - a, i % 3), x, y, 0, 1 + k * 0.5, 1 - k);
    at(ctx, G.heap(62, x), x, fy);
  });

  // dandelion clocks
  for (const q of L.CLOCKS) {
    if (!seen(q.x, 80)) continue;
    const y = gy(q.x);
    ctx.save();
    ctx.translate(q.x, y);
    ctx.rotate(sway(q.x, 1.2));
    at(ctx, F.stem(q.h, 5, 10, 7, 0), 0, 0);
    at(ctx, F.globe(q.r), 0, -q.h, 0.03 * breath(q.x, 0.6), 1 + 0.01 * breath(q.x));
    ctx.restore();
    if (night > 0.05) glow(ctx, q.x, y - q.h, q.r * 1.3, '#fff4d8', 0.35 * night);
    at(ctx, G.heap(40, q.x), q.x, y);
  }

  // climbing tendrils
  for (const [x, t, b] of L.VINES) if (seen(x, 30)) at(ctx, F.tendril(Math.round(b - t - 6)), x, t + 4, Math.sin(time * 0.7 + x) * 0.008);

  // the bush, rustling
  if (L.BUSH != null && seen(L.BUSH, 60)) {
    const r = giveOf(s, 'bush');
    if (hero.hiding) drawHiding(ctx, hero.hiding, L.BUSH - 6, gy(L.BUSH), 46, time);
    at(ctx, F.bush(), L.BUSH, gy(L.BUSH), Math.sin(time * 22) * 0.03 * Math.abs(r), 1 + 0.03 * r + 0.008 * breath(L.BUSH), 1 - 0.05 * r);
    at(ctx, G.heap(64, L.BUSH), L.BUSH, gy(L.BUSH));
  }
  // the double daisies you bounce on: each dips under you, flings you up and wobbles itself still
  for (const q of L.PUFFS) if (seen(q.x, 60)) {
    const ago = q.firedAt == null ? 9 : (map.clock ?? 0) - q.firedAt;
    const k = ago >= 0 && ago < 1.4 ? Math.exp(-ago * 4) * Math.cos(ago * 17) : 0;
    at(ctx, F.puffLeaves(), q.x, q.y, 0, 1 + 0.06 * k, 1 - 0.1 * k);
    at(ctx, F.puff(), q.x, q.y - 4, Math.sin(time * 1.2 + q.x) * 0.03 + s.wake * 0.06 * Math.sin(time * 1.6), 1 + 0.16 * k + 0.012 * breath(q.x), 1 - 0.32 * k - 0.012 * breath(q.x));
  }
  for (const x of L.LAMPS) if (seen(x, 60)) lamp(ctx, x, gy(x), time, night, s.wake);

  // the lily pad and its flower, riding the water
  if (L.PAD && seen((L.PAD[0] + L.PAD[1]) / 2, 110)) {
    const [a, b, y] = L.PAD;
    at(ctx, F.pad(b - a), (a + b) / 2, y, Math.sin(time * 0.8) * 0.006);
    at(ctx, F.lily(), b + 44, L.POND ? L.POND.water - 3 : y, Math.sin(time * 0.7 + 2) * 0.03, 1 + 0.02 * breath(b));
  }
  // grass poking up through the petals, between the things that stand there; it parts as you run through
  for (let n = Math.floor(cam.x / 92) - 1; n * 92 < cam.x + width + 40; n++) {
    const x = n * 92 + 60 * hash(n * 2.9);
    if (x < 70 || x > map.width - 70 || taken(map, L, x)) continue;
    const you = map.pmYou;
    const near = you && Math.abs(you.y - gy(x)) < 8 ? clamp(1 - Math.abs(you.x - x) / 20, 0, 1) * (x >= you.x ? 1 : -1) : 0;
    at(ctx, hash(n + 5) > 0.62 ? G.sprig(((n % 4) + 4) % 4) : G.tuft(((n % 5) + 5) % 5), x, gy(x), near * 0.4 + sway(x, 3));
  }
  ctx.restore();
  return false;
}
// is something already standing at x (or too close to it)?
function taken(map, L, x) {
  if (map.portals.some((p) => Math.abs(p.x - x) < 60)) return true;
  if ([...L.TULIPS, ...L.BLUEBELLS, ...L.CLOCKS].some((q) => Math.abs(q.x - x) < 36)) return true;
  if (L.CUPS.some(([a, b]) => Math.abs((a + b) / 2 - x) < 46)) return true;
  if (L.POND && x > L.POND.x1 - 40 && x < L.POND.x2 + 40) return true;
  const spots = [...L.LAMPS, L.BUSH, L.FOX, L.STEM[0]?.[0], L.STAKE?.x, ...L.VINES.map((v) => v[0]), ...(map.nodes ?? []).map((n) => n.x), ...(map.springs ?? []).map((n) => n.x)];
  return spots.some((q) => q != null && Math.abs(q - x) < 40);
}

// ---------- the Sleeper ----------
function sleeper(ctx, L, s, time, night, seen, sway) {
  const H = L.HEAD;
  const [fx, foot] = L.STEM[0];
  if (!seen(fx + 130, 620)) return;
  const neck = L.NECK;
  // the twig first: it props the neck from behind
  if (L.STAKE) {
    const y = L.groundY(L.STAKE.x);
    at(ctx, F.crutch(Math.round(y - L.STAKE.top), Math.round(neck[0] - L.STAKE.x)), L.STAKE.x, y, Math.sin(time * 0.75) * 0.0012);
    at(ctx, G.heap(40, L.STAKE.x), L.STAKE.x, y);
  }
  // (her leaves before her stem, so each comes out from behind it)
  leaves(ctx, L, s, time);
  at(ctx, F.sleeperStem(L.STEM.map(([x, y]) => [x - fx, y - foot + 4]), `${fx}:${H.x}:${H.y}`), fx, foot - 4);
  if (L.STAKE) at(ctx, F.tie(), neck[0], neck[1] + 2, 0.1);
  // the hive, its wax pressed up into the leaf over it
  if (L.HIVE) {
    const q = L.HIVE;
    const h = q.bottom - q.top;
    glow(ctx, q.x, (q.top + q.bottom) / 2, 84, '#ffd060', 0.34 + 0.12 * Math.sin(time * 2) + 0.4 * night);
    at(ctx, F.hive(h), q.x, q.top, Math.sin(time * 1.3) * 0.012 + s.wake * Math.sin(time * 1.6) * 0.03);
    glow(ctx, q.x + 2, q.top + h * 0.56, 17, '#ffe080', 0.5 + 0.2 * Math.sin(time * 2.4));
  }
  at(ctx, G.heap(86, fx), fx, L.groundY(fx));
  // her head: it sinks a little with each breath, and lifts when she wakes. She has no face: she sleeps with her inner
  // petals folded in over her golden heart like a blanket. They rise and fall as she breathes, lift at one side to see
  // who's there, squeeze shut before a sneeze, and lie wide open once the wind is back.
  const out = time - s.sneeze;
  const sneezing = out < SNEEZE.done;
  const T = TAU / 0.75;
  const inn = Math.sin((time * 0.75) % TAU);
  let dy = -inn * 2.2 - s.wake * 10;
  let rot = H.tilt + sway(H.x, 0.7) - s.wake * H.tilt * 1.1;
  let puff = 1 + inn * 0.012;
  let open = 0.15 + 0.045 * inn;
  let peek = nearOf(s, 'peek') * (1 - s.wake);
  if (sneezing && out < SNEEZE.hold) {
    const u = smoothU(clamp(out / SNEEZE.hold, 0, 1));
    dy -= 10 * u;
    rot -= 0.12 * u;
    puff += 0.05 * u;
    open = lerp(open, 0.02, u);
    peek *= 1 - u;
  } else if (sneezing) {
    const u = (out - SNEEZE.hold) / (SNEEZE.done - SNEEZE.hold);
    // (from where she held it, forward, and settling)
    const k = -Math.exp(-5 * u) * Math.cos(u * 12 + Math.min(1, u * 9) * 2.4);
    dy += 10 * k;
    rot += 0.12 * k;
    puff -= 0.05 * k;
    // (the petals fly open with it, then fold themselves in again one after another)
    open = lerp(0.02, open, smoothU(clamp(u * 5, 0, 1))) + 0.5 * Math.sin(Math.PI * Math.min(1, u * 1.04)) ** 0.8 * (1 - u * 0.4);
    peek *= u;
  }
  at(ctx, F.ring(15, 34, 124, 0.3, 0.5), H.x, H.y + dy, rot - 0.02 * inn, puff);
  at(ctx, F.ring(13, 34, 102, 0.04, 0.12), H.x, H.y + dy + 1, rot + 0.02 * inn, puff);
  ctx.save();
  ctx.translate(H.x, H.y + dy + 2);
  ctx.rotate(rot);
  // (each folded petal turns over on its root: lying in over her heart, edge on, then flat out round it)
  const lids = [];
  for (let k = 0; k < F.LID.n; k++) {
    const a = (k / F.LID.n) * TAU + 0.5;
    // the two at her lower right are the ones she peeks past
    const side = Math.max(0, Math.cos(a - 0.9)) ** 3;
    const u = clamp(lerp(open + peek * side * 0.3 + 0.012 * Math.sin(time * 0.75 + k * 0.8), 1.02 - 0.02 * Math.sin(time * 1.3 + k), smoothU(clamp(s.wake * 1.6 - (k / F.LID.n) * 0.6, 0, 1))), 0, 1);
    lids.push([k, a, Math.cos(u * Math.PI)]);
  }
  const fold = ([k, a, f]) => {
    if (Math.abs(f) < 0.03) return;
    ctx.save();
    ctx.rotate(a);
    ctx.translate(F.LID.r, 0);
    ctx.rotate(0.2);
    at(ctx, F.lid(k % 3), 0, 0, 0, -f, 1 + 0.14 * (1 - Math.abs(f)));
    ctx.restore();
  };
  for (const q of lids) if (q[2] <= 0) fold(q);
  at(ctx, F.heart(), 0, 0);
  const over = lids.filter((q) => q[2] > 0);
  over.forEach(fold);
  // (each lies over the one before it, the first over the last too: so the first again, but for where the next ones are)
  if (over.length === lids.length) {
    ctx.save();
    // (one path at a time: where two of them cross, both must stay out)
    for (const q of lids.slice(1, 4)) clipOut(ctx, q);
    fold(lids[0]);
    ctx.restore();
  }
  // the light of her heart coming up between them
  const gold = clamp(0.22 + 0.1 * inn + peek * 0.5 + (sneezing && out > SNEEZE.hold ? 0.5 : 0) + s.wake * 0.3 + night * 0.3, 0, 1);
  glow(ctx, 4, 4, 30 + 26 * gold, '#ffe890', gold);
  ctx.restore();
  // her snore: a puff of pollen out on each breath, that sinks straight down, there being no wind to take it
  if (!sneezing && s.wake < 0.5) for (let n = 0; n < 2; n++) {
    const since = (time - T * 0.52 + n * T) % (T * 2);
    for (let k = 0; k < 7; k++) {
      const u = (since - k * 0.2) / 4.4;
      if (u <= 0 || u >= 1) continue;
      const px = H.x + 4 + 26 * (1 - Math.exp(-3 * u)) * (0.5 + hash(k + n * 9)) + Math.sin(u * 7 + k) * 3;
      const py = H.y + 22 + u * 18 + u * u * 150;
      const a = Math.min(1, u * 8) * (1 - u);
      glow(ctx, px, py, 5 + 3 * hash(k + 4), '#fff0a0', 0.85 * a);
      glow(ctx, px, py, 2.4 + hash(k), '#ffd040', a);
    }
  }
  if (sneezing && out > SNEEZE.hold) {
    const u = (out - SNEEZE.hold) / (SNEEZE.done - SNEEZE.hold);
    for (let k = 0; k < 34; k++) {
      const a = 1.1 + (hash(k) - 0.5) * 1.9;
      const r = (60 + 130 * hash(k + 5)) * (1 - Math.exp(-4 * u));
      glow(ctx, H.x + 2 + Math.cos(a) * r, H.y + 16 + Math.sin(a) * r * 0.8 + 46 * u * u, 7 + 5 * hash(k + 7), k % 3 ? '#ffe070' : '#ffb8c8', 0.9 * (1 - u));
    }
  }
}

// leaves one folded petal's own shape out of whatever is drawn next
function clipOut(ctx, [k, a, f]) {
  const [c, n] = [Math.cos(a + 0.2), Math.sin(a + 0.2)];
  const sy = 1 + 0.14 * (1 - Math.abs(f));
  const p = new Path2D();
  p.rect(-200, -200, 400, 400);
  p.addPath(F.lidShape(k % 3), { a: -f * c, b: -f * n, c: -n * sy, d: c * sy, e: Math.cos(a) * F.LID.r, f: Math.sin(a) * F.LID.r });
  ctx.clip(p, 'evenodd');
}

// Her leaves, the lower ones first, each growing out from her stem.
function leaves(ctx, L, s, time) {
  const order = L.LEAVES.map((q, i) => [q, i]).sort((a, b) => b[0][2] - a[0][2]);
  for (const [[a, b, y], i] of order) {
    const sx = L.stemX(y) ?? a - 8;
    const right = (a + b) / 2 > sx;
    const root = sx + (right ? 8 : -8);
    const w = L.WARM;
    const hole = w && right && w.bottom === y ? Math.round(w.x - root) : null;
    const k = 0.02 * Math.sin(time * 1.05 + y) + giveOf(s, `LEAVES${i}`) * 0.16 + s.wake * 0.06 * Math.sin(time * 1.7 + y);
    at(ctx, F.bigLeaf(Math.round(right ? b - root : root - a), hole), root, y, 0, right ? 1 : -1, 1 + k);
  }
}

// ---------- the ways out ----------
function door(ctx, map, d, s, time, night, sway) {
  const near = nearOf(s, `door:${d.id}`);
  const y = d.y;
  // the light coming through from the other side
  glow(ctx, d.x, y - 54, 62, d.light, 0.75 + 0.2 * near, 84);
  glow(ctx, d.x, y - 40, 34, '#ffffff', 0.5 + 0.35 * near, 58);
  const bells = d.kind === 'snowdrops';
  for (const k of [-1, 1]) {
    const x = d.x + (bells ? (k < 0 ? -30 : 80) : k * 44);
    const h = bells ? (k < 0 ? 168 : 150) : k < 0 ? 128 : 112;
    const a = sway(x, 0.8);
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    if (bells) {
      at(ctx, G.bow(h, -k), 0, 0);
      const [bx, by] = [-k * 30, -h * 0.82];
      if (near > 0.02 || night > 0.05) glow(ctx, bx, by + 30, 40, '#fff0b0', Math.max(near, night) * 0.8);
      at(ctx, G.bigBell(), bx, by, Math.sin(time * 1.05 + k) * 0.04 + k * near * 0.16 - a, 0.94);
    } else {
      // (a clover folds its leaves at night and opens them in the sun: here, as you come)
      const open = 0.9 + 0.1 * Math.max(near, 1 - night) + 0.012 * Math.sin(time * 1.2 + k);
      at(ctx, G.cloverStem(h, -k), 0, 0);
      at(ctx, G.cloverLeaf(k < 0 ? 44 : 38), -k * 16, -h, -k * 0.22, open, open * (0.8 + 0.06 * near));
    }
    ctx.restore();
    at(ctx, G.heap(44, x), x, y);
  }
  board(ctx, map, d, time, near, bells ? 206 : 204);
}
function chimes(ctx, map, d, s, time) {
  const near = nearOf(s, `door:${d.id}`);
  glow(ctx, d.x, d.y - 40, 44, d.light, 0.7 + 0.25 * near, 56);
  glow(ctx, d.x, d.y - 34, 24, '#ffffff', 0.4 + 0.3 * near, 44);
  at(ctx, G.gate(), d.x, d.y);
  for (let k = 0; k < 4; k++) at(ctx, G.chime(k), d.x - 24 + k * 16, d.y - 76 - 4 * Math.cos((k - 1.5) * 0.7), Math.sin(time * (2.2 + k * 0.3) + k * 1.7) * (0.02 + 0.16 * near + 0.3 * s.wake));
  board(ctx, map, d, time, near, 120);
}
// the name of where it goes, in petals on leaves, a leaf to a word
function board(ctx, map, d, time, near, up) {
  const size = 12;
  const words = (MAPS[map.portals.find((q) => q.id === d.id)?.to]?.name ?? '').toUpperCase().split(' ').filter(Boolean);
  const wide = Math.max(...words.map((w) => G.signHalf(w, size))) * 1.26 + 4;
  const x = clamp(d.x, wide, map.width - wide);
  words.forEach((w, i) => {
    const y = d.y - up + i * 28 + Math.sin(time * 0.9 + d.x + i) * 0.7;
    if (near > 0.05) glow(ctx, x, y - 5, G.signHalf(w, size) * 1.3, '#fff4c0', 0.5 * near, 20);
    at(ctx, G.sign(w, size), x, y, i ? 0.015 : -0.02);
  });
}

// a snowdrop lamp: the firefly asleep in its bell glows a little, and at dusk it wakes
function lamp(ctx, x, y, time, night, wake) {
  const [bx, by] = F.LAMP_BELL;
  const a = Math.min(1, 0.35 + 0.1 * Math.sin(time * 1.3 + x) + 0.6 * night);
  at(ctx, F.lampStem(), x, y);
  glow(ctx, x + bx, y + by + 12, 22 + 34 * night, '#ffe890', a);
  at(ctx, F.lampBell(), x + bx, y + by, Math.sin(time * 1.1 + x) * (0.04 + 0.16 * wake));
  glow(ctx, x + bx, y + by + 14, 9, '#fffbd0', a);
  at(ctx, G.heap(26, x), x, y);
}

// ---------- in the air, in front of you ----------
export function drawPetalLife(ctx, map, cam, width, height, time) {
  if (!isMeadow(map)) return;
  const L = layoutOf(map);
  const s = liveOf(map);
  const night = map.night ?? 0;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  if (L.THREAD) thread(ctx, L.THREAD);
  // the warm air off the hive: motes of gold going up through the leaf
  const w = L.WARM;
  if (w && w.x + w.w > cam.x && w.x - w.w < cam.x + width) {
    const h = w.bottom - w.top + 24;
    glow(ctx, w.x, (w.top + w.bottom) / 2, w.w * 0.62, '#ffe48c', 0.34 + 0.06 * Math.sin(time * 2), h * 0.6);
    for (let k = 0; k < 20; k++) {
      const u = (time * 0.34 + hash(k)) % 1;
      glow(ctx, w.x + Math.sin(u * 8 + k * 2.1) * w.w * 0.3 * (0.4 + 0.6 * u), w.bottom - u * h, 4 + 3 * hash(k + 3), k % 3 ? '#ffd850' : '#fff6c0', Math.min(1, u * 6, (1 - u) * 4));
    }
  }
  // three small bees out of their door and home again, each on its own loop
  if (L.HIVE) for (let k = 0; k < 3; k++) {
    const q = L.HIVE;
    const pos = (u) => {
      const a = u * TAU;
      const r = Math.sin(a / 2);
      return [q.x + 2 + Math.sin(a) * (66 + 22 * k) * r, q.top + (q.bottom - q.top) * 0.56 - r * (18 - 22 * k) + Math.sin(time * 5 + k) * 2 * r, r];
    };
    const u = (time * 0.11 + k / 3) % 1;
    const [x, y, r] = pos(u);
    if (r > 0.12) bee(ctx, x, y, pos(u + 0.01)[0] >= x ? 1 : -1, time + k, Math.min(1, (r - 0.12) * 8));
  }
  // petals falling straight down, slowly, with nothing to blow them
  const cell = 74;
  for (let n = Math.floor((cam.x - 40) / cell); n * cell < cam.x + width + 40; n++) {
    const fall = map.groundY - 60;
    const run = time * (13 + 9 * hash(n + 1)) + hash(n + 2) * fall;
    const turn = Math.floor(run / fall);
    const y = 40 + (run % fall);
    const x = n * cell + cell * hash(n * 3.3 + turn) + Math.sin(time * 0.9 + n) * 3 + s.wake * (y * 0.22 - 40);
    if (x < 0 || x > map.width || y < cam.y - 10 || y > cam.y + height + 10 || y > L.groundY(x)) continue;
    const z = 0.8 + 0.25 * hash(n);
    ctx.globalAlpha = Math.min(1, (L.groundY(x) - y) / 12, (y - 40) / 20);
    at(ctx, G.loose(Math.floor(hash(n + turn * 5) * 5)), x, y, Math.sin(time * 1.1 + n * 2) * 0.7, z, z * (0.6 + 0.4 * Math.cos(time * 1.4 + n)));
  }
  // and the ones your feet kicked up
  for (const k of s.kicked) {
    const u = time - k.t;
    const x = k.x + k.vx * Math.min(u, 1);
    const y = k.y + k.vy * u + 75 * u * u;
    const down = y >= L.groundY(x);
    ctx.globalAlpha = clamp((1.5 - u) * 3, 0, 1);
    at(ctx, G.loose(k.c), x, down ? L.groundY(x) : y, k.r + Math.min(u, 1.2) * 4, 0.95, 0.75);
  }
  ctx.globalAlpha = 1;
  // seeds: one lets go now and then and sinks; a few more when you brush past; all of them once the wind is back
  L.CLOCKS.forEach((q, i) => {
    const y0 = L.groundY(q.x) - q.h;
    const put = (a, u) => {
      const x = q.x + Math.cos(a) * q.r * 0.9 + Math.sin(u * 2 + a) * 5 + s.wake * u * u * 22;
      const y = y0 + Math.sin(a) * q.r * 0.9 + u * 15 - s.wake * u * 12;
      if (y < L.groundY(clamp(x, 0, map.width)) - 2) at(ctx, F.seed(1), x, y, Math.sin(u * 1.6 + a) * 0.16 + 0.4 * s.wake, 0.95);
    };
    const T = 9 + i * 2;
    put(0.3 + 2.4 * hash(Math.floor(time / T) + i), time % T);
    if (s.wake > 0.1) for (let k = 0; k < 7; k++) put(hash(k + i) * 6, (time * 0.9 + k * 1.1) % 7.7);
    for (const k of s.shaken) if (k.i === i && time > k.t) put(k.a, time - k.t);
  });
  // long soft bars of late sun across it all
  if (night < 0.7) {
    ctx.globalCompositeOperation = 'lighter';
    const base = Math.floor((cam.x * 0.9) / 250) * 250 + cam.x * 0.1;
    for (let k = -1; k < 4; k++) {
      const id = Math.floor((cam.x * 0.9) / 250) + k;
      const x = base + k * 250 + Math.sin(time * 0.12 + id) * 14;
      const ww = 34 + 40 * hash(id + 3);
      const a = (0.04 + 0.02 * Math.sin(time * 0.35 + id * 2)) * (1 - night);
      const g = ctx.createLinearGradient(0, cam.y, 0, cam.y + height * 0.86);
      g.addColorStop(0, `rgba(255,232,160,${a})`);
      g.addColorStop(1, 'rgba(255,220,150,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x + 150, cam.y - 2);
      ctx.lineTo(x + 150 + ww, cam.y - 2);
      ctx.lineTo(x + ww * 1.7 - 40, cam.y + height);
      ctx.lineTo(x - 40, cam.y + height);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // the dew catches the light
  L.LEAVES.forEach(([a, b, y], i) => {
    const k = Math.sin(time * 1.3 + i * 2);
    if (k > 0.5) spark(ctx, lerp(a, b, 0.25 + 0.5 * hash(i + Math.floor((time * 1.3 + i * 2) / TAU))), y + 12, 5 * (k - 0.3), (k - 0.5) * 2 * (1 - night));
  });
  ctx.restore();
}
// the thread the villagers strung, and its handle: a blade of grass looped over it
function thread(ctx, z) {
  const ride = z.rideD != null;
  const u = ride ? clamp(z.rideD / Math.hypot(z.x2 - z.x1, z.y2 - z.y1), 0, 1) : 0.012;
  const [hx, hy] = [lerp(z.x1, z.x2, u), lerp(z.y1, z.y2, u)];
  for (const [w, c] of [[2.8, '#b08c84'], [1.6, '#fff8e0']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(z.x1, z.y1);
    if (ride) ctx.lineTo(hx, hy + 1);
    ctx.lineTo(z.x2, z.y2);
    ctx.stroke();
  }
  for (const [w, c] of [[4.2, '#68a078'], [2.6, '#cdec8c']]) {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(hx, hy);
    ctx.bezierCurveTo(hx - 6, hy + 5, hx - 5, hy + 12, hx, hy + 12);
    ctx.bezierCurveTo(hx + 5, hy + 12, hx + 6, hy + 5, hx, hy);
    ctx.stroke();
  }
}
function bee(ctx, x, y, dir, t, a) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.globalAlpha = a;
  for (const [r, w] of [[-0.75, 0], [0.1, 1]]) at(ctx, F.beeWing(), -0.6 + w * 1.4, -3, r, 0.9, 0.55 + 0.45 * Math.abs(Math.sin(t * 34 + w)));
  at(ctx, F.bee(), 0, 0, 0.06 * Math.sin(t * 3));
  ctx.restore();
}

// Nothing of the meadow's is ever drawn over you: only the air is in front.
export function drawPetalFront() {}
