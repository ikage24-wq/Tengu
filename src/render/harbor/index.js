// Pastel Harbor (remade from scratch 2026-12-16, docs/remakes/pastel-harbor.md; data/maps/harbor.js, `painted: 'harbor'`).
// The town is a black pirate fleet that painted itself baby colours to look innocent, and then the wind stopped: every
// street is a ship's deck, every house a boat stood on end, and nobody below decks wants you looking in.
//   drawHarborBack    the far view (back.js; scenery.js)
//   drawHarborGround  behind the walkers: rails, buildings, masts, THE HONEST MAIDEN, the ways out
//   drawHarborStreet  the floors (ship sides, gangplanks, boardwalk, docks), ledges, climbs, rides, the town's stove,
//                     bench and lucky dip, the water under it all (town.js, in place of the town's generic pieces)
//   drawHarborLife    the little moving things in front of everybody
//   drawHarborFront   over the night's shade: lamplight, moths, the lighthouse's beam
// The still parts are painted once (bossart/kit.js pieces: paint, ships, houses, fleet, docks). Every position is read
// from the map (layout.js), so whatever the studio moves, this draws there.
import { TAU, lerp, clamp, smoothU, mixHex, rgba, paintAhead } from '../bossart/kit.js';
import { drawGlobe } from '../gacha.js';
import { puff } from '../fxkit.js';
import { phase } from '../phase.js';
import { passed, settle } from '../livekit.js';
import { WING, sailfore, sailhind, mothhalf, mothbody, cocoon, arm, bar } from './moths.js';
import { loot, berthview, pennant, flag, flagfly, boathook, periscope, spylens, SITTER, doubloon, squintkit } from './loot.js';
import { drawHero } from '../hero.js';
import { createAnim } from '../animator.js';
import { NPCS } from '../../data/npcs.js';
import { NAPE, serpentneck, serpenthead } from './serpent.js';
import { layoutOf, TIDE } from './layout.js';
import { drawFar } from './back.js';
import { INK, TAR, PAINTS, BRASS, RAW, ROPE, IRON, SAIL, VIOLET, hash, both, at, stand, glow, cord, ladder, wordWide } from './paint.js';
import { DEPTH, fittings, side, dockend, gun, portRing, curtain, gangplank, walk, dock, ring, rail, roperail, rock, oar } from './ships.js';
import { boathouse, paintpot, balcony, fishstall, hungFish, tag, cart, mast, tub, CLOCK, clockface, chain, padlock, yard, nest, office, pooprail, lantern, teacup, FOUNTAIN, fountain, partyboard, STOVE, stove, potlid, SHED, workshed } from './houses.js';
import { MOTH, mothhall, galleon, bowsprit, bulwark, ratlines, cradle, flowerpot, nightmarket, SOMEDAY, someday, patched, warehouse, storedoor, gallery } from './fleet.js';
import { netrack, hungnet, BISCUIT, steamer, paddles, biscuit, berthsign, LIGHT, lighthouse, lamproom, spyglass, gateview, ribgate, pierarch, HEAD, lamppost, DIP, dipback, dipfront, dipcrank, fishnook, hanger, crate, shoe } from './docks.js';

const isHarbor = (map) => map?.look?.painted === 'harbor';
const vis = (cam, width, x0, x1) => x1 - cam.x > -40 && x0 - cam.x < width + 40;
const PLANK = 400; // how much boardwalk or dock is painted in one piece
const DECKRAIL = 110;

let L = null;
let KEY = null;
let SHIPS = [];
let RAILS = [];
let ROPERAILS = [];
let LEVEL = [];
function use(map) {
  const lay = layoutOf(map);
  if (lay.key === KEY) return;
  KEY = lay.key;
  L = lay;
  SHIPS = L.SHIPS.map((s) => {
    const nameSize = Math.min(20, ((s.x1 - s.x0) * (s.c === 'tar' ? 0.56 : 0.5)) / wordWide(s.name, 1));
    const q = { ...s, nameSize, nameWide: wordWide(s.name, nameSize) };
    return { ...q, wl: L.WATER - s.y, fit: fittings(q) };
  });
  // a rail along the back of every deck, stopping where something stands right up against it
  const COLS = { mint: 'cream', butter: 'sky', tar: 'tar', sky: 'pink' };
  RAILS = L.SHIPS.flatMap((s) => {
    const n = Math.max(1, Math.round((s.x1 - s.x0 - 24) / DECKRAIL));
    const w = (s.x1 - s.x0 - 24) / n;
    return Array.from({ length: n }, (_, k) => ({ x: s.x0 + 12 + k * w, y: s.y, w: Math.round(w), c: COLS[s.c] ?? 'cream', n: k % 3 }));
  });
  ROPERAILS = [];
  const doors = L.DOORS.map((d) => d.x);
  for (const [a, b] of [...(L.BAY ? [[L.BAY.x0, L.BAY.x1]] : []), ...L.STONE]) {
    const n = Math.max(1, Math.round((b - a - 30) / 92));
    const w = (b - a - 30) / n;
    for (let k = 0; k < n; k++) {
      const x = a + 15 + k * w;
      if (doors.some((d) => x < d + 58 && x + w > d - 58)) continue;
      ROPERAILS.push({ x, y: L.GY, w: Math.round(w) });
    }
  }
  LEVEL = [...(L.BAY ? [[L.BAY.x0, L.BAY.x1, 'walk']] : []), ...L.STONE.map(([a, b]) => [a, b, 'dock'])].flatMap(([a, b, kind]) => {
    const n = Math.max(1, Math.ceil((b - a) / PLANK));
    const w = (b - a) / n;
    return Array.from({ length: n }, (_, k) => ({ x: a + k * w, w, kind, n: k }));
  });
}

// What the town remembers from one frame to the next: where you are, whose curtain is shut, how far a wing has opened.
function live(map, time) {
  const s = (map.hb ??= { t: time, you: null, v: {} });
  return s;
}
// a value easing toward `to`, kept on the map under `key`
function toward(map, key, to, time, speed) {
  const v = live(map, time).v;
  const q = v[key] ?? (v[key] = { v: to, t: time });
  const dt = clamp(time - q.t, 0, 0.1);
  q.t = time;
  q.v += clamp(to - q.v, -speed * dt, speed * dt);
  return q.v;
}
const far = (map, x) => {
  const y = map.hb?.you;
  return y ? Math.abs(y.x - x) : 1e4;
};
const line = (ctx, pts, c, w) => {
  ctx.strokeStyle = c;
  ctx.lineWidth = w;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.stroke();
};
const dot = (ctx, x, y, rx, ry, c, a = 0) => {
  ctx.fillStyle = c;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), a, 0, TAU);
  ctx.fill();
};
function steam(ctx, x, y, time, { n = 4, rise = 34, speed = 0.5, r0 = 2, r1 = 6, c = '#ffffff', c2 = '#ece4f6', a = 0.85, sway = 2, seed = 0, lean = 0 } = {}) {
  for (let k = 0; k < n; k++) {
    const u = (((time * speed + k / n + seed) % 1) + 1) % 1;
    ctx.save();
    ctx.globalAlpha *= Math.min(1, u * 6) * (1 - u) ** 1.2 * a;
    puff(ctx, x + Math.sin(u * 4 + k * 2) * sway * u + lean * u ** 1.4, y - u * rise * (1 - 0.3 * Math.min(1, lean / 40)), r0 + u * (r1 - r0), c, c2, u > 0.55 ? (u - 0.55) / 0.45 : 0, k * 0.37);
    ctx.restore();
  }
}

// The swell that goes under the whole town, west to east: every moored thing dips to it in its turn, swings and settles.
// `k` how far it swings, `wait` how late it answers, `freq` how quick (small things quick, big things slow).
const SWELL = { every: 9, speed: 330 };
const sway = (x, time, k, o) => k * settle(passed(x, time, SWELL), o);

// the wind, back or not (the story brings it): 0 the calm the town was stuck in, 1 a fresh breeze
const windy = (map, time) => toward(map, 'wind', map.hb?.wind ? 1 : 0, time, 0.6);
function colours(ctx, map, x, y, time, k = 1) {
  const w = windy(map, time);
  if (w > 0.5) at(ctx, flagfly(Math.floor(phase(map, `harbor:flag${Math.round(x)}`, time, 9)) % 8), x, y, 0, k);
  else at(ctx, flag(), x, y, -w + sway(x, time, 0.12, { freq: 3.2 }), k);
}

// ---------- the far view ----------
export function drawHarborBack(ctx, t, cam, width, height, time, layerY, air, map) {
  if (!isHarbor(map)) return;
  use(map);
  drawFar(ctx, cam, width, height, time, map, L, windy(map, time));
}

// ---------- behind the walkers ----------
export function drawHarborGround(ctx, map, cam, width, time) {
  if (!isHarbor(map)) return;
  use(map);
  live(map, time);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  // the rails along each ship's back, the rope rails ashore
  for (const r of RAILS) if (see(r.x, r.x + r.w)) stand(ctx, rail(r.w, r.c, r.n), r.x, r.y);
  // the Sea Biscuit, behind the docks
  if (L.BERTH && see(L.BERTH.x - 110, L.BERTH.x + 120)) seaBiscuit(ctx, map, L.BERTH.x + 4, L.GY - 20, time);
  if (L.GALLEON && see(L.GALLEON.x0 - 70, L.GALLEON.x1 + 120)) maiden(ctx, map, time);
  for (const r of ROPERAILS) if (see(r.x, r.x + r.w)) stand(ctx, roperail(r.w), r.x, r.y);
  for (const d of L.DOORS) if (see(d.x - 80, d.x + 80)) {
    if (d.kind === 'ribgate' || d.kind === 'pierarch') {
      both1(ctx, gateview(d.id), d.x, d.y);
      const k = toward(map, `gate:${d.id}`, far(map, d.x) < 120 ? 1 : 0, time, 1.6);
      ctx.save();
      ctx.beginPath();
      ctx.rect(d.x - 27, d.y - 77, 54, 78);
      ctx.clip();
      if (map.night > 0.01) {
        ctx.fillStyle = `rgba(22,24,88,${0.62 * map.night})`;
        ctx.fillRect(d.x - 27, d.y - 77, 54, 78);
      }
      glow(ctx, d.x, d.y - 34, 54, d.light, (0.3 + 0.5 * k + 0.07 * Math.sin(time * 1.6 + d.x)) * (1 - 0.5 * (map.night ?? 0)));
      for (let j = 0; j < 6; j++) {
        const u = (time * 0.12 + j / 6) % 1;
        dot(ctx, d.x - 22 + 44 * hash(j * 3) + Math.sin(time + j * 2) * 3, d.y - 4 - 66 * u, 1.3, 1.3, rgba('#fffbe0', (0.35 + 0.6 * k) * Math.sin(u * Math.PI)));
      }
      ctx.restore();
      stand(ctx, d.kind === 'ribgate' ? ribgate(d.c, d.word, d.id) : pierarch(d.c, d.word), d.x, d.y);
    }
  }
  for (const h of L.HOUSES) if (see(h.x - 90, h.x + 90)) house(ctx, map, h, time);
  if (L.CLOCK && see(L.CLOCK.x - 120, L.CLOCK.x + 120)) clockmast(ctx, map, time);
  if (L.OFFICE && see(L.OFFICE.x - 120, L.OFFICE.x + 120)) harborOffice(ctx, map, time);
  if (L.MOTHHALL && see(L.MOTHHALL.x - 190, L.MOTHHALL.x + 190)) mothHall(ctx, map, time);
  if (L.BENCH && see(L.BENCH.x - 100, L.BENCH.x + 100)) stand(ctx, workshed(), L.BENCH.x, L.BENCH.y);
  if (L.MARLOWE && see(L.MARLOWE.x - 110, L.MARLOWE.x + 110)) marlowes(ctx, map, time);
  if (L.WAREHOUSE && see(L.WAREHOUSE.x - 160, L.WAREHOUSE.x + 160)) store(ctx, map, time);
  if (L.LIGHTHOUSE && see(L.LIGHTHOUSE.x - 70, L.LIGHTHOUSE.x + 70)) lightTower(ctx, map, time);
  if (L.STALL && see(L.STALL.x - 100, L.STALL.x + 100)) stall(ctx, map, time);
  if (L.CART && see(L.CART.x - 80, L.CART.x + 80)) {
    stand(ctx, cart(), L.CART.x, L.CART.y);
    // the bottles on its shelves catch the light one after another
    const k = Math.floor(time * 1.4) % 12;
    const u = (time * 1.4) % 1;
    const [x, y] = [L.CART.x - 31 + (k % 6) * 12.4, L.CART.y - (k < 6 ? 69 : 49)];
    star(ctx, x - 1.5, y, 4.4 * Math.sin(u * Math.PI), 0.9);
  }
  if (L.BOARD && see(L.BOARD.x - 70, L.BOARD.x + 70)) stand(ctx, partyboard(), L.BOARD.x, L.BOARD.y);
  if (L.FOUNTAIN && see(L.FOUNTAIN.x - 80, L.FOUNTAIN.x + 80)) fountainOf(ctx, map, time);
  if (L.NETRACK && see(L.NETRACK.x - 70, L.NETRACK.x + 70)) {
    const { x, y } = L.NETRACK;
    stand(ctx, netrack(), x, y);
    const k = brush(map, `net`, x, time);
    at(ctx, hungnet(), x, y - 55, k * 0.1 + sway(x, time, 0.07, { freq: 3 }), 1, 1 + sway(x, time, 0.05, { freq: 3, wait: 0.3 }));
    for (let j = 0; j < 4; j++) {
      const u = (time * 0.42 + j * 0.27) % 1;
      if (u < 0.6) dot(ctx, x - 28 + j * 20, y - 14 + 14 * (u / 0.6) ** 2, 1, 1.7, '#8ad8f0');
      else ringAt(ctx, x - 28 + j * 20, y - 0.5, (u - 0.6) / 0.4, 6, 0.6);
    }
  }
  if (L.BERTH && see(L.BERTH.x - 80, L.BERTH.x + 80)) stand(ctx, berthsign(), L.BERTH.x, L.BERTH.y);
  ctx.restore();
}
const both1 = (ctx, pc, x, y) => {
  ctx.save();
  ctx.translate(x, y);
  both(ctx, pc);
  ctx.restore();
};
// how hard something hanging at x was last brushed by somebody passing: a swing that dies down
function brush(map, key, x, time, reach = 46) {
  const v = live(map, time).v;
  const q = v[`b:${key}`] ?? (v[`b:${key}`] = { on: false, t: -9, d: 1 });
  const near = far(map, x) < reach;
  if (near && !q.on) {
    q.t = time;
    q.d = (map.hb.you?.x ?? 0) < x ? -1 : 1;
  }
  q.on = near;
  const u = time - q.t;
  return u > 5 || u < 0 ? 0 : q.d * Math.sin(u * 4.6) * Math.exp(-u * 0.85);
}
function star(ctx, x, y, r, a) {
  if (r < 0.4) return;
  ctx.fillStyle = `rgba(255,255,255,${a})`;
  ctx.beginPath();
  for (let k = 0; k < 8; k++) {
    const q = (k / 8) * TAU;
    const l = k % 2 ? r * 0.26 : r;
    ctx.lineTo(x + Math.sin(q) * l, y - Math.cos(q) * l);
  }
  ctx.fill();
}
function ringAt(ctx, x, y, u, r, a, c = '255,255,255') {
  ctx.strokeStyle = `rgba(${c},${a * (1 - u)})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.ellipse(x, y, 1 + r * u, 0.4 + r * 0.24 * u, 0, 0, TAU);
  ctx.stroke();
}

function house(ctx, map, h, time) {
  stand(ctx, boathouse(h), h.x, h.y);
  // the painter's pot still hangs where the paint gave out
  const shelf = L.BALCONIES.find((b) => Math.abs(b.x + b.w / 2 - h.x) < 8);
  const px = h.x + (shelf ? 7 : h.w * 0.25);
  const line0 = h.y - h.h * 0.7;
  const sw = sway(h.x, time, 0.32, { freq: 4.4, damp: 0.7 });
  // ...off the shelf where there is one, else off a brass peg in the planks
  cordTo(ctx, px, shelf ? Math.min(shelf.y + 10, line0 - 5) : line0 - 22, px, line0 - 4);
  if (!shelf) {
    dot(ctx, px, line0 - 23, 3.6, 3.6, TAR[4]);
    dot(ctx, px - 0.4, line0 - 23.5, 2.3, 2.3, BRASS[1]);
  }
  at(ctx, paintpot(h.c), px, line0 + 19, sw);
  const u = (time * 0.23 + h.x * 0.13) % 1;
  const C = PAINTS[h.c];
  if (u < 0.5) dot(ctx, px + 5, line0 + 22 + 3 * (u / 0.5), 1.6, 1.6 + 2 * (u / 0.5), C[2]);
  else if (u < 0.75) dot(ctx, px + 5, line0 + 26 + (((u - 0.5) / 0.25) ** 2) * (h.h * 0.7 - 30), 1.4, 3, C[2]);
}
const cordTo = (ctx, x0, y0, x1, y1) => line(ctx, [[x0, y0], [x1, y1]], ROPE[4], 2.6) ?? line(ctx, [[x0, y0], [x1, y1]], ROPE[1], 1.2);

function stall(ctx, map, time) {
  const { x, y } = L.STALL;
  stand(ctx, fishstall(), x, y);
  // the catch, hung from the gunwale with its papers in order
  const row = [[-44, 0], [-27, 1], [27, 2], [45, 3]];
  for (const [dx, n] of row) at(ctx, hungFish(n), x + dx, y - 54, brush(map, `fish${n}`, x + dx, time, 30) * 0.5 + sway(x + dx, time, 0.45, { freq: 5.2, wait: 0.08 * n }));
  at(ctx, tag('NOT STOLEN'), x, y - 54, brush(map, 'tag', x, time, 34) * 0.3 + sway(x, time, 0.2, { freq: 4 }));
  const k = Math.floor(time * 0.8);
  star(ctx, x - 50 + 100 * hash(k * 3.1), y - 40 + 5 * hash(k), 4 * Math.sin(((time * 0.8) % 1) * Math.PI), 0.95);
}

function clockmast(ctx, map, time) {
  const { x, y } = L.CLOCK;
  const top = L.NESTS.filter((n) => Math.abs(n.mid - x) < 60).sort((a, b) => a.y - b.y)[0];
  const h = top ? y - top.y + 56 : 300;
  stand(ctx, mast(h, 108), x, y);
  if (top) colours(ctx, map, x + 4, y - h + 3, time);
  stand(ctx, tub(), x, y);
  at(ctx, clockface(), x, y - CLOCK.up);
  // the hands: the long one goes by jumps, and at each the padlock hops as if somebody had tried it
  const beat = 3;
  const n = Math.floor(time / beat);
  const u = (time % beat) / beat;
  const j = clamp(u / 0.06, 0, 1);
  const a = ((n - 1 + j + 0.12 * Math.sin(j * Math.PI)) / 12) * TAU;
  const [cx, cy] = [x, y - CLOCK.up];
  line(ctx, [[cx, cy], [cx + Math.sin(a / 12 + 2) * 10, cy - Math.cos(a / 12 + 2) * 10]], TAR[3], 3.4);
  line(ctx, [[cx - Math.sin(a) * 4, cy + Math.cos(a) * 4], [cx + Math.sin(a) * 17, cy - Math.cos(a) * 17]], PAINTS.coral[3], 2.2);
  dot(ctx, cx, cy, 2.4, 2.4, BRASS[2]);
  at(ctx, chain(), cx, cy);
  const t = u * beat;
  const hop = t < 0.5 ? Math.abs(Math.sin((t / 0.25) * Math.PI)) * 4 * (1 - t / 0.5) : 0;
  at(ctx, padlock(), cx, cy + 15 - hop, Math.sin(t * 17) * 0.24 * Math.max(0, 1 - t / 0.9));
}

// ---------- the people in windows and pictures ----------
// All of them the game's own, drawn by the game: a made-up little figure never looks like it belongs (2026-12-16).
const CLERK = { hairStyle: 'wolf', hairColor: '#7a5238', skinTone: '#fbd9bf', eyeColor: '#4fcfb8', outfitColor: '#8fb8e8', eyeStyle: 'round', face: 'shy' };
const dressed = (key, ...more) => Object.fromEntries(['top', 'bottom', 'shoes', 'gloves', ...more].map((slot) => [slot, { id: `look_costume_${key}_${slot}`, variant: null }]));
const DANCERS = [
  { look: { hairStyle: 'swoop', hairColor: '#3b3650', skinTone: '#c98e66', eyeColor: '#e8a23c', outfit: 'school', outfitColor: '#5d5285', eyeStyle: 'round', face: 'smile' }, gear: dressed('tuxedo') },
  { look: { hairStyle: 'hime', hairColor: '#b9a7ff', skinTone: '#fff0e6', eyeColor: '#4fcfb8', outfitColor: '#c9b8ff', eyeStyle: 'round', face: 'smile' }, gear: dressed('snow', 'hat') },
];
const ANIMS = { clerk: createAnim(), dance: [createAnim(), createAnim()] };
// Somebody's portrait: whoever sits for it, from the shoulders up, in a window w by h about (0, 0)
function sitter(ctx, npc, { w, h }) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(-w / 2, -h / 2, w, h);
  ctx.clip();
  drawHero(ctx, npc.look, npc.gear ?? null, 0, 27, { pose: 'idle', time: 0.4, seed: 2, facing: 1 });
  ctx.restore();
}

function harborOffice(ctx, map, time) {
  const { x, y } = L.OFFICE;
  stand(ctx, office(), x, y);
  // her clerk pacing the great cabin with the kettle on his mind, past one window after another
  const w = 2 * ((time * 0.034) % 1);
  const away = w < 1;
  const px = lerp(-96, 96, away ? w : 2 - w);
  ctx.save();
  ctx.beginPath();
  for (let k = 0; k < 6; k++) {
    const gx = x - 62 + k * 24.8;
    ctx.moveTo(gx + 8.6, y - 78);
    ctx.arc(gx, y - 78, 8.6, 0, Math.PI, true);
    ctx.lineTo(gx - 8.6, y - 60);
    ctx.lineTo(gx + 8.6, y - 60);
    ctx.closePath();
  }
  ctx.clip();
  drawHero(ctx, CLERK, null, x + px, y - 47, { pose: 'walk', time, seed: 4, facing: away ? 1 : -1 }, ANIMS.clerk);
  ctx.restore();
  // her tea, out on the ledge: every so often it jumps clean out of the cup and drops back in
  const t = time % 8;
  const jump = t < 0.9 ? Math.sin((t / 0.9) * Math.PI) : 0;
  const tx = x + 60;
  const ty = y - 53;
  at(ctx, teacup(), tx, ty - jump * 2.4, t < 1.3 ? Math.sin(t * 26) * 0.12 * (1 - t / 1.3) : 0);
  if (jump > 0.02) {
    dot(ctx, tx, ty - 9 - jump * 15, 3.4 + jump, 3 + jump * 1.4, '#b8703c');
    dot(ctx, tx - 1.2, ty - 10 - jump * 15.6, 1, 1.4, '#f4c890');
    for (const q of [-1, 1]) dot(ctx, tx + q * (4 + 5 * (t / 0.9)), ty - 8 - jump * 10, 1.2, 1.6, '#b8703c');
  } else steam(ctx, tx, ty - 9, time, { n: 2, rise: 12, r0: 1, r1: 2.6, a: 0.6, sway: 1 });
  if (L.POOP) {
    stand(ctx, pooprail(L.POOP.w), L.POOP.mid, L.POOP.y);
    for (const s of [-1, 1]) at(ctx, lantern(), L.POOP.mid + (s * L.POOP.w) / 2, L.POOP.y - 38, sway(L.POOP.mid + s * 80, time, 0.09, { freq: 4 }));
  }
}

function fountainOf(ctx, map, time) {
  const { x, y } = L.FOUNTAIN;
  // it runs; every eleven seconds it clears its throat, gulps and lets one go
  const t = time % 11;
  const cough = t < 0.8 ? Math.sin(t * 22) * 0.6 * (1 - t / 0.8) : 0;
  const burst = t > 0.8 && t < 2.2 ? Math.sin(((t - 0.8) / 1.4) * Math.PI) : 0;
  stand(ctx, fountain(), x + cough, y);
  const top = y + FOUNTAIN.top;
  const pool = y + FOUNTAIN.tub;
  const h = t < 0.8 ? 5 : 15 + burst * 25;
  // the water: a fat soft head over the cannon's mouth, two ropes of it curling down each side, thick where they leave it
  // and breaking up before they land
  const jet = (reach, up, w, c) => {
    for (const s of [-1, 1]) {
      const at1 = (u) => [x + s * reach * (1 - (1 - u) ** 1.7), top - up * 4 * u * (1 - u) * (1 - u * 0.3) + (pool - top) * u ** 2.3];
      const pts = [];
      for (let k = 0; k <= 14; k++) pts.push(at1(k / 14));
      const L1 = [];
      const R1 = [];
      pts.forEach(([px, py], k) => {
        const u = k / 14;
        const [a, b] = [pts[Math.max(0, k - 1)], pts[Math.min(14, k + 1)]];
        const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
        const t = w * (0.55 + 0.6 * Math.sin(Math.PI * (0.15 + 0.8 * u))) * (1 + 0.16 * Math.sin(u * 11 - time * 9 + s)) * 0.5;
        L1.push([px - ((b[1] - a[1]) / d) * t, py + ((b[0] - a[0]) / d) * t]);
        R1.push([px + ((b[1] - a[1]) / d) * t, py - ((b[0] - a[0]) / d) * t]);
      });
      ctx.fillStyle = c;
      ctx.beginPath();
      for (const q of [...L1, ...R1.reverse()]) ctx.lineTo(...q);
      ctx.fill();
    }
  };
  jet(36 + 8 * burst, h * 0.34, 9, 'rgba(150,214,246,0.8)');
  jet(21 + 5 * burst, h * 0.44, 10, 'rgba(188,234,252,0.9)');
  jet(34 + 8 * burst, h * 0.37, 3, 'rgba(255,255,255,0.9)');
  jet(19 + 5 * burst, h * 0.48, 3, 'rgba(255,255,255,0.95)');
  for (const [dx, r, c] of [[0, 8.4, '#bfe9fb'], [-5.5, 6, '#d8f3fd'], [5.5, 6, '#d8f3fd'], [-1.5, 5, '#ffffff']]) dot(ctx, x + dx, top - h * 0.14 - (dx ? 0 : 2) - 1.6 * Math.sin(time * 7 + dx), r, r * 0.82, c);
  // foam where it comes down
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) dot(ctx, x + s * ([36, 21, 30, 42][k] + 6 * burst), pool - 1 - 1.2 * Math.abs(Math.sin(time * 6 + k * 2 + s)), 4.6 - k * 0.6, 2.4, 'rgba(255,255,255,0.9)');
  for (let k = 0; k < 12; k++) {
    const u = (time * 1.1 + k / 12) % 1;
    const s = k % 2 ? 1 : -1;
    const w = 12 + 26 * hash(k) + 10 * burst;
    dot(ctx, x + s * w * u, top - 4 - Math.sin(Math.min(1, u * 1.3) * Math.PI * 0.75) * h * 1.2 + u * u * 46, 1.3, 1.9, u % 0.2 > 0.1 ? '#ffffff' : '#a4e2ff');
  }
  if (burst) dot(ctx, x, top - h * (0.6 + 0.4 * burst), 3 + 3 * burst, 5 + 3 * burst, '#e8fbff');
  for (let k = 0; k < 3; k++) ringAt(ctx, x + [-30, 4, 32][k], pool - 1, (time * 0.8 + k / 3) % 1, 13, 0.9);
}

function mothHall(ctx, map, time) {
  const { x, y } = L.MOTHHALL;
  const Y = L.MOTHYARD;
  if (Y) {
    stand(ctx, mast(y - Y.y + 78, 0, 19, 'moth'), x, y);
    colours(ctx, map, x + 5, Y.y - 75, time);
  }
  // her sail is folded like a moth at rest. Come to the door and it opens: the near half first, the other after it, a
  // little too far, and back. Left alone it stirs as the swell goes under her, then is still.
  const open = (late) => {
    const v = live(map, time);
    const here = far(map, x) < 150 ? 1 : 0;
    if (v.wing !== here) [v.wing, v.wingT] = [here, time];
    const u = Math.max(0, time - (v.wingT ?? -99) - late);
    const k = 1 - Math.exp(-u * 3.1) * (Math.cos(u * 4.4) + 0.5 * Math.sin(u * 4.4));
    return here ? k : 1 - smoothU(clamp(u / 1.6, 0, 1));
  };
  if (Y) for (const s of [-1, 1]) {
    const air = sway(x + s * 130, time, 0.16, { freq: 3 }) + windy(map, time) * (0.12 + 0.06 * Math.sin(time * 3.1 + s));
    const [f, h] = [open(0), open(0.16)];
    at(ctx, sailhind(s), x + s * (WING.out - 6), Y.y + 10, s * (0.3 - 0.24 * h) + air * 1.3, 0.66 + 0.34 * h + 0.2 * air, 1);
    at(ctx, sailfore(s), x + s * (WING.out - 8), Y.y + 12, s * (0.42 - 0.34 * f) + air * 0.7, 0.7 + 0.3 * f + 0.12 * air, 1);
  }
  stand(ctx, mothhall(), x, y);
  // two of Vex's dancers in the round window, over and over until it's right
  const [wx, wy, wr] = MOTH.window;
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + wx, y + wy, wr, 0, TAU);
  ctx.clip();
  const b = bar(phase(map, 'harbor:dance', time, 2.1));
  glow(ctx, x + wx, y + wy - 20, 26, '#fff0d0', 0.75);
  for (let k = 0; k < 7; k++) {
    const u = (time * 0.07 + hash(k * 3.3)) % 1;
    dot(ctx, x + wx + (hash(k * 5.1) - 0.5) * 46 + 4 * Math.sin(time * 0.5 + k), y + wy + 24 - 52 * u, 0.8, 0.8, `rgba(255,244,214,${0.8 * Math.sin(Math.PI * u)})`);
  }
  // round each other, the far one a little back, up on their toes between the beats
  const pair = DANCERS.map((d, n) => ({ ...d, n, a: b.a + n * Math.PI })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
  for (const p of pair) {
    const z = Math.sin(p.a);
    ctx.save();
    ctx.translate(x + wx + Math.cos(p.a) * 10.5, y + wy + wr - 2.5 + z * 2 - b.rise * 2);
    ctx.rotate(b.lean * 0.07);
    ctx.scale(0.94 + z * 0.05, 0.94 + z * 0.05);
    drawHero(ctx, p.look, p.gear, 0, 0, { pose: 'walk', time, seed: 7 + p.n, facing: Math.cos(p.a) > 0 ? -1 : 1 }, ANIMS.dance[p.n]);
    ctx.restore();
  }
  ctx.restore();
  line(ctx, [[x + wx - 19, y + wy - 8], [x + wx - 15, y + wy - 15], [x + wx - 8, y + wy - 20]], 'rgba(255,255,255,0.6)', 2.4);
  for (const [i, [lx, ly]] of MOTH.lamps.entries()) {
    const s = Math.sign(lx);
    const a = sway(x + lx, time, 0.24, { freq: 3.8 }) + brush(map, `moth:${i}`, x + lx, time) * 0.16;
    at(ctx, arm(), x + lx, y + ly, 0, s, 1);
    glow(ctx, x + lx - Math.sin(a) * 25, y + ly + 23, 24, '#ffdc9c', 0.5);
    at(ctx, cocoon(), x + lx, y + ly - 4, a);
    lampmoth(ctx, x + lx - Math.sin(a) * 22, y + ly + 18, time + i * 4.7, i * 2, s);
  }
}
// The moth that belongs to a lamp: it sits on the paper, opening and shutting its wings as slowly as breathing; every so
// often it goes up, once round the light, and comes down on the same spot.
function lampmoth(ctx, x, y, time, n, s) {
  const t = ((time % 9.4) + 9.4) % 9.4;
  const fly = clamp((t - 6.2) / 2.6, 0, 1);
  const e = smoothU(fly);
  const a = e * TAU;
  const out = Math.sin(Math.PI * fly);
  const [mx, my] = [x + s * Math.sin(a) * 21 * out ** 0.6, y - (1 - Math.cos(a)) * 11 - 3 * out];
  const crouch = t > 5.9 && t < 6.2 ? Math.sin(((t - 5.9) / 0.3) * Math.PI) : 0;
  const beat = fly > 0 && fly < 1 ? 0.3 + 0.7 * Math.abs(Math.sin(t * 15)) : 0.62 + 0.36 * Math.cos(t * 1.35) - 0.4 * crouch;
  ctx.save();
  ctx.translate(mx, my + crouch * 0.8);
  ctx.rotate(s * Math.cos(a) * 0.5 * out);
  for (const q of [-1, 1]) at(ctx, mothhalf(n), 0, 0, 0, q * beat, 1);
  at(ctx, mothbody(n), 0, 0);
  ctx.restore();
}

function maiden(ctx, map, time) {
  const g = L.GALLEON;
  const { x0, y } = g;
  const [a, b, c] = g.decks;
  if (!c) return;
  const night = map.night ?? 0;
  const masts = [a, b, c].map((d, i) => {
    const ys = [...L.YARDS, ...L.NESTS].filter((p) => p.mid > x0 + d[0] - 20 && p.mid < x0 + d[1] + 20);
    if (!ys.length) return null;
    const top = Math.min(...ys.map((p) => p.y));
    const main = L.ZIP && i === 1;
    return { x: ys.reduce((s, p) => s + p.mid, 0) / ys.length, y: y + d[2], top: main ? L.ZIP.y1 - 8 : top - 30, main };
  });
  // herself in the still water behind the boardwalk
  ctx.save();
  ctx.beginPath();
  ctx.rect(x0 - 60, y + 18, g.w + 160, 110);
  ctx.clip();
  ctx.globalAlpha *= 0.42;
  ctx.translate(x0, y + 24);
  ctx.scale(1, -0.8);
  ctx.translate(0, -20);
  both(ctx, galleon(drawn(g)));
  ctx.restore();
  // the far side's rails, then the masts through her decks
  for (const [i, d] of g.decks.entries()) stand(ctx, bulwark(d[1] - d[0], [1, 1, 0.3][i]), x0 + d[0], y + d[2]);
  if (L.BOOM && masts[0]) {
    const e = L.BOOM.x + L.BOOM.w;
    const [mx, my] = [masts[0].x, L.BOOM.y + 22];
    line(ctx, [[e - 4, L.BOOM.y + 5], [mx, my]], TAR[4], 11);
    line(ctx, [[e - 4, L.BOOM.y + 5], [mx, my]], TAR[1], 7);
    cord(ctx, [[L.BOOM.x + 4, L.BOOM.y], [lerp(L.BOOM.x, mx, 0.5), L.BOOM.y - 30], [mx, masts[0].top + 12]], 1.8);
  }
  if (masts[0] && masts[1]) cord(ctx, [[masts[0].x, masts[0].top + 6], [(masts[0].x + masts[1].x) / 2, masts[0].top - 6], [masts[1].x, masts[1].top + 40]], 2);
  if (masts[1] && masts[2]) cord(ctx, [[masts[1].x, masts[1].top + 92], [(masts[1].x + masts[2].x) / 2, masts[2].top - 34], [masts[2].x, masts[2].top + 6]], 2);
  if (masts[2]) cord(ctx, [[masts[2].x, masts[2].top + 10], [x0 + g.w + 20, y + c[2] - 70], [x0 + g.w + 84, y + c[2] - 60]], 2);
  const paint = [70, 118, 0];
  masts.forEach((m, i) => m && stand(ctx, mast(Math.round(m.y - m.top), paint[i], i === 1 ? 20 : 16, `g${i}`), m.x, m.y));
  if (masts[2]) colours(ctx, map, masts[2].x + 4, masts[2].top - 1, time, 0.8);
  at(ctx, bowsprit(), x0 + g.w - 8, y + c[2] - 12);
  both1(ctx, galleon(drawn(g)), x0, y);
  // her figurehead nods to the swell, slow and heavy. It has a look at you while you're a way off; come close and it's wood
  {
    const [ex, ey] = [x0 + g.w + 8, y + c[2] + 4];
    const d = far(map, ex);
    const look = toward(map, 'serpent', d > 95 && d < 330 && time % 7 > 1.2 ? 1 : 0, time, d < 95 ? 9 : 2.2);
    const nod = sway(ex, time, 0.15, { freq: 2, damp: 0.5 });
    both1(ctx, serpentneck(), ex, ey);
    at(ctx, serpenthead(look > 0.75 ? 2 : look > 0.25 ? 1 : 0), ex + NAPE[0], ey + NAPE[1], nod + 0.12 - 0.07 * smoothU(look));
  }
  // the cradle over her bow, where somebody stopped for lunch
  at(ctx, cradle(), x0 + c[0] + 84, y + c[2] + 6, sway(x0 + c[0] + 84, time, 0.13, { freq: 2.9, damp: 0.55 }), 0.8);
  // Slick's market opens after dark
  if (L.NIGHTMARKET && night > 0.05) {
    ctx.save();
    ctx.globalAlpha *= clamp(night * 1.6, 0, 1);
    stand(ctx, nightmarket(), L.NIGHTMARKET.x, y + b[2]);
    ctx.restore();
  }
}
const drawn = (g) => ({ key: `${g.w}:${g.decks.flat().join(',')}`, w: g.w, decks: g.decks, name: g.name, was: g.was, nameX: Math.round(lerp(g.decks[1][0] + 50, g.w - 20, 0.5)) });

function seaBiscuit(ctx, map, x, y, time) {
  const bob = Math.sin(time * 1.3) * 1.1;
  const r = Math.sin(time * 1.3 + 0.8) * 0.008;
  const [fx, fy] = BISCUIT.funnel;
  // her engine can't sit still: a puff for every turn
  const u = (time * 0.7) % 1;
  steam(ctx, x + fx, y + fy + bob, time, { n: 5, rise: 62, speed: 0.22, r0: 4, r1: 12, c: '#fff6ee', c2: '#e6d8ea', sway: 3, lean: 52 * windy(map, time) });
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.rotate(r);
  both(ctx, steamer());
  const [px, py] = BISCUIT.wheel;
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(phase(map, 'harbor:paddle', time, 0.9) + 0.14 * Math.sin(u * TAU));
  both(ctx, paddles());
  ctx.restore();
  at(ctx, biscuit(), px, py);
  ctx.restore();
}

function marlowes(ctx, map, time) {
  const { x, y } = L.MARLOWE;
  const mx = x + SOMEDAY.mast;
  stand(ctx, mast(192, 0, 13, 'someday'), mx, y);
  const b = Math.sin(time * 0.9) * 0.5 + 0.5;
  const w = windy(map, time);
  at(ctx, patched(), mx + 37, y - 183, 0.01 * Math.sin(time * 0.7) - 0.07 * w + 0.02 * w * Math.sin(time * 3.1), 1 + 0.07 * w * Math.sin(time * 1.9) ** 2, 1 + 0.018 * b);
  stand(ctx, someday(), x, y);
}

function store(ctx, map, time) {
  const { x, y } = L.WAREHOUSE;
  stand(ctx, warehouse(), x, y);
  // the doors hold, mostly. Then one doubloon gets out, and a boat hook comes after it
  const T = 13;
  const t = time % T;
  const push = t < 1.6 ? Math.abs(Math.sin(t * 7.5)) * (1 - t / 1.6) : 0;
  const open = t > 1 && t < 8.4 ? Math.min(1, (t - 1) / 0.25, (8.4 - t) / 0.3) : 0;
  for (const s of [-1, 1]) {
    const k = 1 - 0.035 * push - 0.16 * Math.max(0, open);
    stand(ctx, storedoor(-s), x + s * 58, y + 0.5, s * 0.012 * push, k, 1);
  }
  const out = 58;
  if (t > 1.2 && t < 8.2) {
    const roll = clamp((t - 1.2) / 2.4, 0, 1);
    const e = 1 - (1 - roll) ** 2.4;
    const back = t > 6.2 ? smoothU(clamp((t - 6.2) / 1.5, 0, 1)) : 0;
    const cx = x + 2 + e * out * (1 - back);
    const reach = t > 4.6 ? (t < 6.2 ? smoothU(clamp((t - 4.6) / 1.1, 0, 1)) : 1 - back) : 0;
    const cy = y - 6.5;
    const spin = (cx - x) / 6.5;
    if (reach > 0.02) {
      // over the top of it, down behind, and home
      const down = smoothU(clamp((t - 5.6) / 0.4, 0, 1));
      const hx = back > 0 ? cx + 7.5 : x - 20 + (out + 29.5) * reach;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x - 8, y - 60, 120, 62);
      ctx.clip();
      at(ctx, boathook(), hx, y - 16 + 9.5 * down, 0.16);
      ctx.restore();
    }
    at(ctx, doubloon(), cx, cy, spin);
    if (roll >= 1 && back === 0) star(ctx, cx + 4, cy - 6, 4.4 * Math.abs(Math.sin(time * 3)), 0.95);
  }
  if (push > 0.3) for (let k = 0; k < 5; k++) dot(ctx, x - 40 + k * 20 + Math.sin(t * 40 + k) * 2, y - 3 - 4 * hash(k + Math.floor(t * 9)), 2, 1.4, 'rgba(255,240,224,0.6)');
  // the pole on the keel the rope comes down to
  if (L.ZIP) {
    const zx = L.ZIP.x2;
    const ky = L.KEEL?.y ?? L.ZIP.y2 + 48;
    stand(ctx, mast(Math.round(ky - L.ZIP.y2 + 4), 30, 11, 'zip'), zx, ky);
  }
  if (L.KEEL) stand(ctx, squintkit(), L.KEEL.x + L.KEEL.w - 26, L.KEEL.y);
}

function lightTower(ctx, map, time) {
  const { x, y } = L.LIGHTHOUSE;
  stand(ctx, lighthouse(), x, y);
  const G = L.LIGHTGALLERY;
  if (!G) return;
  at(ctx, lamproom(), x, G.y);
  // the lamp goes round: wide when it faces you, thin when it doesn't
  const a = phase(map, 'harbor:light', time, 0.8);
  const f = Math.abs(Math.cos(a));
  dot(ctx, x, G.y - 24, 3 + 10 * f, 11, '#fffce8');
  dot(ctx, x, G.y - 24, 1.5 + 6 * f, 7, '#ffffff');
  stand(ctx, spyglass(), G.x + G.w - 15, G.y);
}

// ---------- the floors, the ledges, the climbs, the rides ----------
export function drawHarborStreet(ctx, map, cam, width, time, hero = {}) {
  if (!isHarbor(map)) return false;
  use(map);
  const s = live(map, time);
  s.wind = Boolean(hero?.wind);
  s.you = hero?.x != null ? { x: hero.x, y: hero.y ?? L.GY } : null;
  paintAhead(ctx, map, cam, (g, c, w, h) => {
    const keep = map.hb;
    map.hb = null;
    drawHarborGround(g, { ...map, hb: null }, c, w, 0);
    street(g, { ...map, hb: { t: 0, you: null, v: {} } }, c, w, 0);
    drawHarborLife(g, { ...map, hb: { t: 0, you: null, v: {} } }, c, w, h, 0);
    map.hb = keep;
  });
  street(ctx, map, cam, width, time);
  return true;
}
function street(ctx, map, cam, width, time) {
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  under(ctx, map, cam, width, time);
  // ledges on things
  for (const b of L.BALCONIES) if (see(b.x - 10, b.x + b.w + 10)) at(ctx, balcony(b.w, b.w && L.HOUSES.find((h) => Math.abs(h.x - b.mid) < 20)?.c === 'pink' ? 'sky' : 'butter'), b.mid, b.y);
  if (L.NET && see(L.NET.x - 80, L.NET.x + L.NET.w + 80)) lootnet(ctx, map, time);
  if (L.BRIDGE && see(L.BRIDGE.x - 10, L.BRIDGE.x + L.BRIDGE.w + 10)) flagbridge(ctx, map, time);
  const CY = ['mint', 'lilac', 'sky', 'coral', 'butter'];
  L.YARDS.forEach((p, i) => {
    if (!see(p.x - 20, p.x + p.w + 20)) return;
    at(ctx, yard(p.w, CY[i % 5], i, p.w > 130 ? 21 : 17), p.mid, p.y);
  });
  if (L.BOOM && see(L.BOOM.x - 20, L.BOOM.x + L.BOOM.w + 20)) at(ctx, yard(L.BOOM.w, 'pink', 8, 13), L.BOOM.mid, L.BOOM.y);
  if (L.MOTHYARD && see(L.MOTHYARD.x - 20, L.MOTHYARD.x + L.MOTHYARD.w + 20)) at(ctx, yard(L.MOTHYARD.w, 'tar', 9, 15, [VIOLET[0], VIOLET[1], VIOLET[2], VIOLET[3], '#150c2c']), L.MOTHYARD.mid, L.MOTHYARD.y);
  L.NESTS.forEach((p, i) => see(p.x - 20, p.x + p.w + 20) && at(ctx, nest(p.w, i ? 'pink' : 'butter'), p.mid, p.y));
  if (L.GALLERY && see(L.GALLERY.x - 20, L.GALLERY.x + L.GALLERY.w + 20)) at(ctx, gallery(L.GALLERY.w), L.GALLERY.mid, L.GALLERY.y);
  // climbs
  for (const r of L.LADDERS) if (see(r.x - 30, r.x + 30)) at(ctx, r.art === 'ratlines' ? ratlines(r.bottom - r.top) : ladder(r.bottom - r.top, 20, r.art === 'ladder:sky' ? 'sky' : 'raw'), r.x, r.top);
  if (L.ZIP && see(L.ZIP.x1 - 20, L.ZIP.x2 + 20)) zip(ctx, map, time);
  if (L.POT && see(L.POT.x - 60, L.POT.x + 60)) pot(ctx, map, time);
  // what stands in front: lamps, stove, the lucky dip, the fishing nook
  for (const q of L.LAMPS) if (see(q.x - 20, q.x + 20)) stand(ctx, lamppost(), q.x, q.y);
  if (L.STOVE && see(L.STOVE.x - 50, L.STOVE.x + 50)) galley(ctx, map, time);
  if (L.BENCH && see(L.BENCH.x - 90, L.BENCH.x + 90)) sparks(ctx, map, time);
  if (L.GACHA && see(L.GACHA.x - 60, L.GACHA.x + 60)) dip(ctx, map, time);
  if (L.FISHNOOK && see(L.FISHNOOK.x - 50, L.FISHNOOK.x + 50)) stand(ctx, fishnook(), L.FISHNOOK.x, L.FISHNOOK.y);
  // and the floors
  for (const q of LEVEL) if (q.kind === 'dock' && see(q.x, q.x + q.w)) both1(ctx, dock(q.w, q.n, DEPTH - 2, q.x > 400 ? 'e' : 'w'), q.x, L.GY);
  for (const [a, b] of L.STONE) for (let x = a + 90; x < b - 30; x += 190) if (see(x - 20, x + 20)) both1(ctx, ring(), x, L.GY + 24);
  for (const q of LEVEL) if (q.kind === 'walk' && see(q.x, q.x + q.w)) both1(ctx, walk(q.w, q.n, DEPTH - 2), q.x, L.GY);
  for (const [a, b] of L.STONE) for (const [x, d] of [[a, -1], [b, 1]]) if (x > 4 && x < map.width - 4 && see(x - 30, x + 30)) both1(ctx, dockend(d, DEPTH - 2), x, L.GY);
  for (const q of SHIPS) if (see(q.x0 - 20, q.x1 + 20)) shipSide(ctx, map, q, time, see);
  for (const [a, b, ya, yb] of L.GANGS) if (see(a - 10, b + 10)) both1(ctx, gangplank(b - a, yb - ya, Math.round(a)), a, ya);
  water(ctx, map, cam, width, time);
  ctx.restore();
}

// The water seen between the hulls and under the boardwalk, darker the deeper under the town it goes.
function under(ctx, map, cam, width, time) {
  const y = L.GY + 10;
  const g = ctx.createLinearGradient(0, y - 4, 0, y + 110);
  g.addColorStop(0, 'rgba(46,96,128,0)');
  g.addColorStop(0.3, 'rgba(46,96,128,0.42)');
  g.addColorStop(1, 'rgba(28,52,104,0.8)');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 2, y - 4, width + 4, 130);
  for (let k = Math.floor((cam.x - 40) / 46); k * 46 < cam.x + width + 40; k++) {
    const u = 0.5 + 0.5 * Math.sin(time * (0.7 + 0.5 * hash(k)) + k * 2.4);
    ctx.fillStyle = `rgba(214,248,255,${0.16 + 0.3 * u})`;
    ctx.beginPath();
    ctx.ellipse(k * 46 + 30 * hash(k * 2), y + 24 + 40 * hash(k * 3.7), 8 + 10 * hash(k), 1.2, 0, 0, TAU);
    ctx.fill();
  }
}

function shipSide(ctx, map, s, time, see) {
  both1(ctx, side(s, s.wl), s.x0, s.y);
  const COL = ['#f27c9c', '#68a8ec', '#f4c04c', '#8c68d0', '#50bc98'];
  for (const [x, kind, n] of s.fit) {
    if (!see(x - 30, x + 30)) continue;
    if (kind === 'gun') {
      at(ctx, gun(s.c, n), x, s.y + 37);
      continue;
    }
    // a round window: whatever they were doing, the curtain's across before you're level with it
    const y = s.y + 37;
    const k = smoothU(toward(map, `c:${x}`, far(map, x) < 44 ? 1 : 0, time, far(map, x) < 44 ? 7 : 1.1));
    const i = Math.abs(Math.round(x / 62)) % 6;
    both1(ctx, berthview(i), x, y);
    if (k > 0.01) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x, y, 9.6, 0, TAU);
      ctx.clip();
      at(ctx, curtain(COL[i % 5]), x - 20 * (1 - k), y);
      // ...and a spyglass through the gap, checking if you've gone
      const peek = k > 0.95 ? smoothU(clamp((Math.sin(time * 0.9 + x) - 0.3) * 3, 0, 1)) : 0;
      if (peek > 0.02) {
        const look = clamp(((map.hb?.you?.x ?? x) - x) * 0.05, -1, 1);
        at(ctx, spylens(), x + 3 + look * 1.6, y + 1, 0, 0.5 + 0.5 * peek);
        dot(ctx, x + 2 + look * 2.4, y - 0.6, 1.1 * peek, 1.1 * peek, '#ffffff');
      }
      ctx.restore();
    }
    both1(ctx, portRing(), x, y);
  }
}

// the still water in front, with the fleet in it upside down; the ROCK; the fishing float
function water(ctx, map, cam, width, time) {
  const y = L.WATER;
  const bottom = L.H + 72;
  ctx.save();
  ctx.beginPath();
  ctx.rect(cam.x - 4, y, width + 8, bottom - y);
  ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, bottom);
  g.addColorStop(0, '#5cb4bc');
  g.addColorStop(0.4, '#3c94ac');
  g.addColorStop(1, '#24688e');
  ctx.fillStyle = g;
  ctx.fillRect(cam.x - 4, y, width + 8, bottom - y);
  ctx.globalAlpha *= 0.5;
  const mirror = (pc, x, top) => {
    ctx.save();
    ctx.translate(x, y + (y - top) * 0.62);
    ctx.scale(1, -0.62);
    both(ctx, pc);
    ctx.restore();
  };
  for (const s of SHIPS) if (vis(cam, width, s.x0, s.x1)) mirror(side(s, s.wl), s.x0, s.y);
  for (const q of LEVEL) if (vis(cam, width, q.x, q.x + q.w)) mirror(q.kind === 'dock' ? dock(q.w, q.n, DEPTH - 2, q.x > 400 ? 'e' : 'w') : walk(q.w, q.n, DEPTH - 2), q.x, L.GY);
  ctx.globalAlpha /= 0.5;
  // long lines of light lying on it, sliding a little
  const blow = windy(map, time);
  const roll = phase(map, 'hb:roll', time, 0.4 + blow);
  for (let k = Math.floor((cam.x - 80) / 34); k * 34 < cam.x + width + 80; k++) {
    const v = hash(k * 1.7);
    const yy = y + 5 + v * 42;
    const u = 0.5 + 0.5 * Math.sin(time * (0.6 + 0.6 * hash(k)) + k * 1.9);
    ctx.fillStyle = `rgba(${k % 4 ? '232,255,252' : '255,206,214'},${(0.16 + 0.4 * u) * (1 - 0.3 * v)})`;
    ctx.beginPath();
    ctx.ellipse(k * 34 + 24 * hash(k * 3) + (3 + 9 * blow) * Math.sin(roll + k), yy + 2 * blow * Math.sin(time * 2.2 + k * 1.7), (9 + 22 * hash(k * 5)) * (0.7 + 0.3 * u), 0.8 + 1.2 * v, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
  // the swell coming through: a long soft shoulder of light, with a line of foam on it where it lifts the hulls
  {
    const T = SWELL.every * SWELL.speed;
    const first = (((time * SWELL.speed) % T) + T) % T;
    for (let x = first - T; x < cam.x + width + 240; x += T) {
      if (x < cam.x - 240) continue;
      ctx.fillStyle = 'rgba(220,252,250,0.22)';
      ctx.beginPath();
      ctx.ellipse(x, y + 3, 150, 9, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.ellipse(x - 8, y - 0.4, 92, 2, 0, 0, TAU);
      ctx.fill();
    }
  }
  // where it meets each hull, a thin bright lip
  line(ctx, [[cam.x - 4, y + 0.4], [cam.x + width + 4, y + 0.4]], 'rgba(226,255,250,0.5)', 1.2);
  if (L.FISHNOOK) {
    const fx = L.FISHNOOK.x + 41;
    const fy = y + 7 + Math.sin(time * 1.2) * 0.7;
    if (vis(cam, width, fx - 60, fx + 40)) {
      for (let k = 0; k < 2; k++) ringAt(ctx, fx, y + 8, (time * 0.35 + k / 2) % 1, 22, 0.9);
      line(ctx, [[L.FISHNOOK.x + 42, L.GY - 33], [L.FISHNOOK.x + 41, L.GY + 20], [fx, fy - 5]], 'rgba(255,255,255,0.75)', 0.8);
      dot(ctx, fx, fy, 3.4, 4.2, '#5c2038');
      dot(ctx, fx, fy, 2.4, 3.2, '#ffffff');
      dot(ctx, fx, fy - 1.5, 2.4, 1.8, '#f05060');
    }
  }
  aRock(ctx, map, cam, width, time, y);
}
// A rock, on its way somewhere. When anybody looks, it is a rock.
function aRock(ctx, map, cam, width, time, y) {
  const a = 260;
  const b = L.BAY ? L.BAY.x1 - 40 : 2600;
  const s = live(map, time);
  const q = (s.rock ??= { x: 420, d: 1, t: time, still: 0 });
  const dt = clamp(time - q.t, 0, 0.1);
  q.t = time;
  const you = s.you;
  // it stops while you're on the street right above it, and goes again once you've walked on (or got bored)
  const seen = you && Math.abs(you.x - q.x) < 74 && you.y > L.GY - 60;
  q.watch = seen ? (q.watch ?? 0) + dt : 0;
  const hold = seen && q.watch < 7;
  q.still += clamp((hold ? 1 : 0) - q.still, -dt * 1.5, dt * 5);
  const go = 1 - q.still;
  q.p = (q.p ?? 0) + dt * 2.2 * go;
  const pull = Math.max(0, Math.sin(q.p));
  q.x += q.d * dt * go * (6 + 26 * pull);
  if (q.x > b) q.d = -1;
  if (q.x < a) q.d = 1;
  if (!vis(cam, width, q.x - 60, q.x + 60)) return;
  const yy = y + 12 + Math.sin(time * 1.1) * 0.6 + q.still * 1.6;
  for (let k = 0; k < 2; k++) ringAt(ctx, q.x, y + 17, (time * 0.4 + k / 2) % 1, 46, 0.5 * go + 0.2);
  const swing = Math.cos(q.p) * 0.7;
  if (go > 0.04) for (const e of [-1, 1]) {
    ctx.save();
    ctx.translate(q.x + e * 9 + q.d * 4, yy - 2);
    ctx.scale(go, 1);
    ctx.rotate(Math.PI / 2 - q.d * swing * 0.9 + (Math.sin(q.p) > 0 ? 0 : -0.25 * q.d));
    both(ctx, oar());
    ctx.restore();
  }
  // stopped, it puts up a periscope and has a long look at whoever's looking
  if (q.still > 0.02) {
    const want = (you?.x ?? q.x) < q.x ? -1 : 1;
    q.look = (q.look ?? want) + clamp(want - (q.look ?? want), -dt * 5, dt * 5);
    const up = smoothU(q.still);
    const turn = Math.abs(q.look) < 0.16 ? 0.16 * (Math.sign(q.look) || 1) : q.look;
    at(ctx, periscope(), q.x + 2, yy + 8 - 30 * up, 0, turn, 1);
  }
  at(ctx, rock(), q.x, yy, Math.sin(q.p) * 0.03 * go);
}

// What's in the net is only borrowed. It sags where it's landed on, and throws you back.
const LOOT = [[0.17, 0], [0.32, 1], [0.46, 5], [0.59, 2], [0.72, 3], [0.85, 4]];
function lootnet(ctx, map, time) {
  const N = L.NET;
  const pts = N.pts;
  const yAt = (x) => {
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
    return pts.at(-1)[1];
  };
  const sp = map.springs?.find((q) => q.art === 'lootnet');
  const u = sp?.firedAt == null ? 9 : (map.clock ?? 0) - sp.firedAt;
  const fx = sp?.firedX ?? N.mid;
  const kick = (u >= 0 && u < 1.8 ? Math.cos(u * 13) * Math.exp(-u * 3) : 0) + sway(N.mid, time, 0.16, { freq: 3 });
  const dip = (x) => kick * 16 * Math.exp(-(((x - fx) / 90) ** 2)) * Math.min(1, (x - N.x) / 50, (N.x + N.w - x) / 50);
  const top = (x) => yAt(x) + dip(x);
  const belly = (v) => 36 * Math.sin(Math.PI * clamp(v, 0, 1)) ** 0.7 + kick * 7 * Math.sin(Math.PI * v);
  // made fast: to the pink house on one side, to the clock's yard on the other
  const house = L.BALCONIES.filter((h) => h.x + h.w < N.x).sort((p, q) => q.x - p.x)[0];
  const spar = L.YARDS.filter((p) => p.x > N.x + N.w - 40).sort((p, q) => p.x - q.x)[0];
  if (house) for (const d of [-22, 3]) cord(ctx, [[N.x + 2, N.pts[0][1] + 1], [(N.x + house.x + house.w) / 2, N.pts[0][1] + d * 0.5 + 5], [house.x + house.w - 5, house.y + d]], 2.6);
  if (spar) cord(ctx, [[N.x + N.w - 2, pts.at(-1)[1]], [N.x + N.w + 10, (pts.at(-1)[1] + spar.y) / 2 + 10], [spar.x + 4, spar.y + 6]], 3);
  // its back, in shade
  const edge = [];
  for (let k = 0; k <= 24; k++) edge.push([N.x + (N.w * k) / 24, top(N.x + (N.w * k) / 24) + belly(k / 24)]);
  ctx.fillStyle = 'rgba(70,44,72,0.2)';
  ctx.beginPath();
  for (let k = 0; k <= 24; k++) ctx.lineTo(N.x + (N.w * k) / 24, top(N.x + (N.w * k) / 24));
  for (const p of edge.slice().reverse()) ctx.lineTo(...p);
  ctx.fill();
  for (const [v, n] of LOOT) {
    const x = N.x + N.w * v;
    const hop = u >= 0 && u < 1 ? Math.max(0, Math.sin(clamp((u - 0.04) / 0.5, 0, 1) * Math.PI)) * 12 * Math.exp(-(((x - fx) / 110) ** 2)) : 0;
    ctx.save();
    ctx.translate(x, top(x) + belly(v) - 17 - hop);
    ctx.rotate((hash(n + 3) - 0.5) * 0.7 + sway(x, time, 0.26, { freq: 3.4, wait: 0.1 }) + kick * 0.15 * (n % 2 ? 1 : -1));
    ctx.scale(0.94, 0.94);
    both(ctx, loot(n));
    if (n === 2) sitter(ctx, NPCS.ledger, SITTER); // (Coinbridge's auctioneer: she'd pay well to have it back)
    ctx.restore();
  }
  // the net over them, knotted
  const mesh = (c, w) => {
    ctx.strokeStyle = c;
    ctx.lineWidth = w;
    ctx.beginPath();
    for (const s of [-1, 1]) for (let k = -3; k < 26; k++) {
      let on = false;
      for (let j = 0; j <= 4; j++) {
        const v = (k + (s > 0 ? j : 3 - j) * 0.75) / 24;
        if (v < 0 || v > 1) { on = false; continue; }
        const x = N.x + N.w * v;
        const yy = top(x) + (belly(v) * j) / 4;
        if (on) ctx.lineTo(x, yy);
        else ctx.moveTo(x, yy);
        on = true;
      }
    }
    ctx.stroke();
  };
  mesh(rgba(ROPE[4], 0.75), 2.2);
  mesh(ROPE[1], 1);
  cord(ctx, edge, 2.4);
  const lip = [];
  for (let k = 0; k <= 20; k++) lip.push([N.x + (N.w * k) / 20, top(N.x + (N.w * k) / 20) + 2]);
  cord(ctx, lip, 4.4);
  for (const e of [N.x, N.x + N.w]) {
    dot(ctx, e, yAt(e) + 2, 5, 5, BRASS[4]);
    dot(ctx, e, yAt(e) + 2, 3.6, 3.6, BRASS[1]);
  }
}

// A rope bridge between the Harbor Office and the workshop, hung with every signal flag they own.
function flagbridge(ctx, map, time) {
  const B = L.BRIDGE;
  const pts = B.pts;
  const yAt = (x) => {
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (x - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
    return pts.at(-1)[1];
  };
  const end = B.x + B.w;
  // the hand line behind, and its uprights
  const hand = [];
  for (let k = 0; k <= 16; k++) hand.push([lerp(B.x, end, k / 16), yAt(lerp(B.x, end, k / 16)) - 24 + 5 * Math.sin((k / 16) * Math.PI)]);
  for (let k = 1; k < 16; k++) line(ctx, [hand[k], [hand[k][0], yAt(hand[k][0])]], ROPE[3], 1.3);
  cord(ctx, hand, 2.4);
  for (const [x, s] of [[B.x, 1], [end, -1]]) {
    line(ctx, [[x + s * 2, yAt(x) + 4], [x + s * 2, yAt(x) - 30]], TAR[4], 7);
    line(ctx, [[x + s * 2, yAt(x) + 4], [x + s * 2, yAt(x) - 30]], PAINTS.coral[1], 4);
    dot(ctx, x + s * 2, yAt(x) - 32, 4.4, 4.4, TAR[4]);
    dot(ctx, x + s * 2, yAt(x) - 32, 3, 3, BRASS[1]);
  }
  const n = Math.round(B.w / 27);
  const blow = windy(map, time);
  const you = map.hb?.you;
  for (let k = 1; k < n; k++) {
    const x = lerp(B.x, end, k / n);
    const on = you && Math.abs(you.y - yAt(you.x)) < 6 && Math.abs(you.x - x) < 60;
    const shake = toward(map, `pn:${k}`, on ? 1 : 0, time, 2.4);
    at(ctx, pennant(k), x, yAt(x) + 8, sway(x, time, 0.55, { freq: 4.6, wait: 0.05 * (k % 3) }) + Math.sin(time * 9 + k * 2) * 0.2 * shake - blow * (0.5 + 0.22 * Math.sin(time * 4.2 + k * 1.3)));
  }
  const m = Math.round(B.w / 13);
  for (let k = 0; k < m; k++) {
    const x = lerp(B.x, end, (k + 0.5) / m);
    const sl = Math.atan2(yAt(x + 5) - yAt(x - 5), 10);
    ctx.save();
    ctx.translate(x, yAt(x));
    ctx.rotate(sl);
    ctx.fillStyle = RAW[4];
    ctx.beginPath();
    ctx.roundRect(-6.3, -2, 12.6, 9.4, 2);
    ctx.fill();
    ctx.fillStyle = [RAW[1], mixHex(RAW[1], RAW[0], 0.5), mixHex(RAW[1], RAW[2], 0.35)][k % 3];
    ctx.beginPath();
    ctx.roundRect(-5.2, -0.8, 10.4, 7, 1.4);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    ctx.fillRect(-4.4, -0.6, 8.8, 1.3);
    ctx.restore();
  }
}

function zip(ctx, map, time) {
  const z = map.ziplines?.[0] ?? L.ZIP;
  const len = Math.hypot(z.x2 - z.x1, z.y2 - z.y1);
  const ride = z.rideD != null;
  const u = ride ? clamp(z.rideD / len, 0, 1) : 0.02;
  const [hx, hy] = [lerp(z.x1, z.x2, u), lerp(z.y1, z.y2, u)];
  cord(ctx, [[z.x1 - 22, z.y1 - 4], [z.x1, z.y1], [(z.x1 + hx) / 2, (z.y1 + hy) / 2], [hx, hy], [z.x2, z.y2]], 3.2);
  const spin = phase(map, 'harbor:hanger', time, ride ? 9 : 0.4);
  at(ctx, hanger(), hx, hy, ride ? 0.1 * Math.sin(time * 5) - 0.12 : sway(hx, time, 0.2, { freq: 3.8 }) + spin * 0);
  if (ride) for (let k = 0; k < 3; k++) {
    const q = (time * 5 + k / 3) % 1;
    dot(ctx, hx - 4 - q * 12, hy - 2 - 5 * Math.sin(q * Math.PI) + k * 2, 1.4 * (1 - q), 1.4 * (1 - q), '#ffe070');
  }
}

// The flower pot: a fuse that fizzes when you come near, a kick, a cloud of petals, no comment.
const PETAL = ['#ffffff', '#ffb6c6', '#ffe48c', '#d8bfff', '#ff8ca4'];
function pot(ctx, map, time) {
  const { x, y } = L.POT;
  const sp = map.springs?.find((q) => q.art === 'cannon');
  const u = sp?.firedAt == null ? 99 : (map.clock ?? 0) - sp.firedAt;
  const k = u < 0.6 ? Math.sin(Math.min(1, u / 0.12) * Math.PI * 0.5) * Math.exp(-Math.max(0, u - 0.1) * 6) : 0;
  stand(ctx, flowerpot(), x, y, 0, 1 + 0.16 * k, 1 - 0.2 * k);
  if (u > 0.5 && far(map, x) < 70) {
    glow(ctx, x + 20, y - 38, 12, '#ffc860', 0.7);
    for (let j = 0; j < 4; j++) {
      const q = (time * 2.6 + j / 4) % 1;
      const a = hash(j + Math.floor(time * 2.6 + j / 4) * 3) * TAU;
      dot(ctx, x + 20 + Math.cos(a) * 9 * q, y - 38 + Math.sin(a) * 7 * q, 1.3 * (1 - q), 1.3 * (1 - q), j % 2 ? '#ffffff' : '#ffc040');
    }
  }
  if (u < 2.6) {
    for (let j = 0; j < 7; j++) {
      const q = clamp(u / 0.9, 0, 1);
      if (q >= 1) break;
      const a = -Math.PI / 2 + (j - 3) * 0.34;
      const r = 8 + 40 * (1 - (1 - q) ** 2.4);
      ctx.save();
      ctx.globalAlpha *= 1 - q;
      puff(ctx, x + Math.cos(a) * r, y - 26 + Math.sin(a) * r, 11 * (1 - 0.4 * q), '#fff4f8', '#f4bcd4', q > 0.4 ? (q - 0.4) / 0.6 : 0, j * 0.31);
      ctx.restore();
    }
    for (let j = 0; j < 22; j++) {
      const q = u / 2.6;
      const a = -Math.PI / 2 + (hash(j * 3) - 0.5) * 1.7;
      const v = 120 + 130 * hash(j * 5);
      const t = Math.min(u, 2.6);
      const px = x + Math.cos(a) * v * (1 - Math.exp(-t * 2.2)) * 0.5 + Math.sin(t * 3 + j) * 6 * t;
      const py = y - 26 + Math.sin(a) * v * (1 - Math.exp(-t * 2.6)) * 0.62 + 24 * t * t;
      ctx.save();
      ctx.globalAlpha *= Math.min(1, (1 - q) * 3);
      dot(ctx, px, py, 3.2, 1.9 + Math.sin(t * 8 + j) * 0.9, PETAL[j % 5], t * 3 + j);
      ctx.restore();
    }
  }
}

function galley(ctx, map, time) {
  const { x, y } = L.STOVE;
  stand(ctx, stove(), x, y);
  const fl = 0.75 + 0.25 * Math.sin(time * 7.1) * Math.sin(time * 3.1);
  glow(ctx, x, y - 12, 30, '#ffb35a', 0.5 * fl);
  for (const [c, k] of [['#ff8040', 1], ['#ffc04c', 0.7], ['#fff0b0', 0.38]]) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(x - 9 * k, y);
    ctx.bezierCurveTo(x - 11 * k, y - 9 * k, x - 3 * k, y - 12 * k * fl, x - 3 * k + Math.sin(time * 5) * 1.4, y - 20 * k * fl);
    ctx.bezierCurveTo(x + 3 * k, y - 13 * k, x + 3 * k, y - 10 * k, x + 4 * k + Math.sin(time * 6.3) * 1.2, y - 16 * k * fl);
    ctx.bezierCurveTo(x + 11 * k, y - 9 * k, x + 9 * k, y - 3, x + 9 * k, y);
    ctx.fill();
  }
  for (const q of [-7, 0, 7]) line(ctx, [[x + q, y], [x + q, y - 5]], TAR[3], 2);
  map.stoveHeat = (map.stoveHeat ?? 0) + ((map.stoveBusy ? 1 : 0) - (map.stoveHeat ?? 0)) * 0.05;
  const boil = Math.max(Math.max(0, Math.sin(time * 0.9)) ** 6, map.stoveHeat * (0.75 + 0.25 * Math.sin(time * 5.3)));
  at(ctx, potlid(), x, y + STOVE.pot - boil * Math.abs(Math.sin(time * 19)) * 2.6, boil * Math.sin(time * 31) * 0.07);
  steam(ctx, x - 6, y + STOVE.pot - 7, time, { n: 4, rise: 22 + 14 * boil, speed: 0.6, r0: 2, r1: 5 + 2 * boil });
  steam(ctx, x + STOVE.flue[0], y + STOVE.flue[1], time, { n: 4, rise: 40, speed: 0.32, r0: 2.6, r1: 7, c: '#f6f0fa', c2: '#d4c8e0', a: 0.7, seed: 0.4, sway: 1, lean: 34 * windy(map, time) });
}
function sparks(ctx, map, time) {
  const { x, y } = L.BENCH;
  const [ax, ay] = SHED.anvil;
  const working = map.benchWork ?? null;
  const beat = working != null ? 0.55 : 2.6;
  const k = Math.floor(time / beat);
  const t = time - k * beat;
  const strike = t < 0.2 ? t / 0.2 : 1;
  // a hammer nobody is holding on purpose: it hangs from a line and knocks
  const a = working != null ? -0.9 + 0.9 * strike ** 3 : -0.5 + 0.5 * (t < beat - 0.5 ? Math.min(1, strike) ** 3 : 1 - smoothU((t - beat + 0.5) / 0.5));
  ctx.save();
  ctx.translate(x + ax - 24, y + ay - 12);
  ctx.rotate(a);
  line(ctx, [[0, 0], [21, 6]], RAW[4], 4.6);
  line(ctx, [[0, 0], [21, 6]], RAW[1], 2.6);
  ctx.translate(22, 6.4);
  ctx.rotate(0.28);
  ctx.fillStyle = IRON[3];
  ctx.fillRect(-4.6, -7, 9.2, 13);
  ctx.fillStyle = '#8a94b0';
  ctx.fillRect(-3.4, -5.8, 6.8, 10.6);
  ctx.fillStyle = '#d2dcec';
  ctx.fillRect(-3.4, -5.8, 2.4, 10.6);
  ctx.restore();
  const n = working != null ? 7 : 5;
  for (let j = 0; j < n; j++) {
    const v = (t - 0.18) / (0.45 + 0.25 * hash(k * 3 + j));
    if (v < 0 || v >= 1) continue;
    const dir = (hash(k * 7 + j * 3) - 0.5) * 2;
    dot(ctx, x + ax + dir * 22 * v, y + ay - 2 - (18 + 12 * hash(j + k)) * v + 34 * v * v, 1.7 * (1 - v * 0.5), 1.7 * (1 - v * 0.5), j % 2 ? '#fff0a0' : '#ffb35a');
  }
  if (t > 0.16 && t < 0.4) glow(ctx, x + ax, y + ay, 20, '#ffd070', 0.9 * (1 - (t - 0.16) / 0.24));
}
function dip(ctx, map, time) {
  const { x, y } = L.GACHA;
  const turn = performance.now() / 1000 - (map.gachaTurn ?? -99);
  const pulling = turn >= 0 && turn < 0.75;
  const shake = pulling || time % 6.5 < 0.3;
  const jig = pulling ? Math.sin(turn * 60) * 1 : 0;
  stand(ctx, dipback(), x + jig, y);
  ctx.save();
  ctx.beginPath();
  ctx.arc(x + jig, y + DIP.y, DIP.r, 0, TAU);
  ctx.clip();
  drawGlobe(ctx, x + jig, y + DIP.y, DIP.r, { time, shake });
  ctx.restore();
  stand(ctx, dipfront(), x + jig, y);
  at(ctx, dipcrank(), x + DIP.crank[0] + jig, y + DIP.crank[1], pulling ? smoothU(turn / 0.75) * TAU * 2 : Math.sin(time * 0.6) * 0.12);
  // bubbles out of the top of the helmet, as if somebody were still in it
  for (let k = 0; k < 4; k++) {
    const u = (time * 0.4 + k / 4) % 1;
    const bx = x - 22 + Math.sin(u * 7 + k * 2) * 3;
    const by = y - 92 - u * 26;
    ctx.strokeStyle = `rgba(255,255,255,${0.9 * (1 - u)})`;
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.arc(bx, by, 1.4 + 2 * u, 0, TAU);
    ctx.stroke();
  }
}

// ---------- in front of everybody ----------
export function drawHarborLife(ctx, map, cam, width, height, time) {
  if (!isHarbor(map)) return;
  use(map);
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  // a crate that is just a crate. It moves when you aren't looking at it
  if (L.CART) {
    const s = live(map, time);
    const a = L.CART.x + 64;
    const q = (s.crate ??= { x: a, t: time, h: 0, d: 1 });
    const dt = clamp(time - q.t, 0, 0.1);
    q.t = time;
    const near = s.you && Math.abs(s.you.x - q.x) < 84;
    q.h += clamp((near ? 0 : 1) - q.h, -dt * 6, dt * 2);
    if (q.h > 0.95) {
      q.p = (q.p ?? 0) + dt;
      const go = q.p % 4.4 < 1.5;
      if (go) q.x += q.d * dt * 17;
      q.go = go;
    } else q.go = false;
    const [lo, hi] = [L.CART.x - 34, L.CART.x + 64];
    if (q.x > hi) q.d = -1;
    if (q.x < lo) q.d = 1;
    q.x = clamp(q.x, lo - 1, hi + 1);
    if (vis(cam, width, q.x - 30, q.x + 30)) {
      const y = L.groundY(q.x);
      const up = q.h * 5;
      const st = q.go ? Math.sin(time * 15) : 0;
      if (up > 0.5) for (const [e, k] of [[-5, 1], [5, -1]]) at(ctx, shoe(), q.x + e, y - 1 - Math.max(0, st * k) * 2.4, 0, q.d * 0.9, 0.9);
      at(ctx, crate(), q.x, y - up - (q.go ? Math.abs(st) * 1.2 : 0), q.go ? st * 0.03 : 0);
    }
  }
  ctx.restore();
}

// ---------- over the night's shade ----------
export function drawHarborFront(ctx, map, cam, width, height, time) {
  if (!isHarbor(map)) return;
  use(map);
  const night = map.night ?? 0;
  if (night < 0.02) return;
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  const see = (x0, x1) => vis(cam, width, x0, x1);
  const br = (p) => 0.86 + 0.14 * Math.sin(time * 1.7 + p);
  ctx.globalCompositeOperation = 'lighter';
  for (const q of L.LAMPS) if (see(q.x - 80, q.x + 80)) {
    glow(ctx, q.x, q.y + HEAD, 64, '#c88a4c', 0.62 * night * br(q.x));
    glow(ctx, q.x, q.y + HEAD, 20, '#ffe0a0', 0.9 * night);
    glow(ctx, q.x, q.y, 62, '#a8683c', 0.42 * night, 12);
  }
  const win = (x, y, r, c = '#ffb850', k = 0.7) => see(x - 60, x + 60) && glow(ctx, x, y, r, c, k * night * br(x + y));
  for (const h of L.HOUSES) if (h.side === 'keel') {
    win(h.x + h.w * 0.25, h.y - 44, 26);
    win(h.x + h.w * 0.22, h.y - h.h * 0.42, 26);
    win(h.x - h.w * 0.23, h.y - 35, 16);
  } else win(h.x, h.y - 35, 18);
  if (L.OFFICE) {
    for (let k = 0; k < 6; k++) win(L.OFFICE.x - 62 + k * 24.8, L.OFFICE.y - 74, 24, '#f0a048', 0.6);
    win(L.OFFICE.x + 52, L.OFFICE.y - 24, 24);
  }
  if (L.POOP) for (const s of [-1, 1]) win(L.POOP.mid + (s * L.POOP.w) / 2, L.POOP.y - 46, 40, '#e8a050', 0.8);
  if (L.MOTHHALL) {
    win(L.MOTHHALL.x, L.MOTHHALL.y + MOTH.window[1], 62, '#8850d0', 0.75);
    for (const [lx, ly] of MOTH.lamps) win(L.MOTHHALL.x + lx, L.MOTHHALL.y + ly + 2, 34, '#f0b868', 0.8);
  }
  if (L.GALLEON) for (let k = 0; k < 4; k++) win(L.GALLEON.x0 + L.GALLEON.decks[0][0] + 22 + k * 32, L.GY + L.GALLEON.decks[0][2] + 24, 22, '#f0a048', 0.65);
  if (L.NIGHTMARKET && L.GALLEON) win(L.NIGHTMARKET.x, L.GY + L.GALLEON.decks[1][2] - 34, 58, '#a868e0', 0.7);
  if (L.MARLOWE) win(L.MARLOWE.x - 18, L.MARLOWE.y - 70, 26);
  if (L.STOVE) win(L.STOVE.x, L.STOVE.y - 12, 46, '#f08040', 0.6);
  if (L.BENCH) win(L.BENCH.x + 8, L.BENCH.y - 44, 70, '#c87838', 0.42);
  if (L.BERTH) win(L.BERTH.x + 38, L.BERTH.y - 85, 28);
  for (const s of SHIPS) for (const [x, kind] of s.fit) if (kind === 'port') win(x, s.y + 37, 19, '#f0a048', 0.5);
  // the lighthouse, sweeping the town
  if (L.LIGHTGALLERY) {
    const [x, y] = [L.LIGHTHOUSE.x, L.LIGHTGALLERY.y - 24];
    const a = phase(map, 'harbor:light', time, 0.8);
    win(x, y - 8, 44, '#f0d080', 0.42);
    for (const s of [0, Math.PI]) {
      const c = Math.cos(a + s);
      const l = 620 * c;
      if (Math.abs(c) < 0.05 || !see(Math.min(x, x + l), Math.max(x, x + l))) continue;
      const g = ctx.createLinearGradient(x, 0, x + l, 0);
      g.addColorStop(0, `rgba(255,236,170,${0.34 * night})`);
      g.addColorStop(1, 'rgba(255,236,170,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(x, y - 5);
      ctx.lineTo(x + l, y - 30 - 26 * Math.abs(c));
      ctx.lineTo(x + l, y + 34 + 26 * Math.abs(c));
      ctx.lineTo(x, y + 5);
      ctx.fill();
    }
  }
  ctx.globalCompositeOperation = 'source-over';
  // moths come out to every lamp: each goes round it its own way
  for (const q of L.LAMPS) if (see(q.x - 60, q.x + 60)) for (let k = 0; k < 3; k++) {
    const p = time * (0.8 + 0.3 * hash(k + q.x)) + k * 2.1 + q.x;
    const r = 17 + 9 * Math.sin(p * 0.7 + k);
    const [mx, my] = [q.x + Math.cos(p) * r, q.y + HEAD + Math.sin(p * 1.3) * r * 0.62];
    const f = 0.35 + 0.65 * Math.abs(Math.sin(time * 11 + k * 2 + q.x));
    ctx.save();
    ctx.globalAlpha *= night * 0.95;
    ctx.translate(mx, my);
    ctx.rotate(Math.cos(p) * 0.5);
    for (const s of [-1, 1]) at(ctx, mothhalf(k), 0, 0, 0, s * f * 0.62, 0.62);
    at(ctx, mothbody(k), 0, 0, 0, 0.62);
    ctx.restore();
  }
  ctx.restore();
}
void [TIDE, SAIL, VIOLET, LIGHT];
