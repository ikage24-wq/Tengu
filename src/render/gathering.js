// Gathering and mining spots (world/gathering.js): which plant, tree or rock stands where on the map and the state it's
// in. The pictures are painted in render/wildspots.js (every plant, fruit, tree and fibre, and the hive) and
// render/orespot.js (the rock).
//
// Everything has idle life, phased by the spot's own world x (never its place on screen): leaves sway in the map's wind,
// fruit swings on its stem, bees circle, metal glints. A worked spot reacts (the rock jolts and the tree shudders with
// each blow, render/life.js), shows what's left once it's used, and grows back part by part.
// The "▲ Gather" hint shows over the one you're at, and the finds pop out of it when you're done.

import { unmirrored } from './unmirrored.js';
import { snap, blit } from './pixel.js';
import { hash } from './propkit.js';
import { text, box, COLORS } from '../ui/kit.js';
import { nodesOf, nodeReady, nodeHere, nodeOpen } from '../world/gathering.js';
import { KINDS, MAP_TIER, FIND_TIER } from '../data/gathering.js';
import { ITEMS } from '../data/items.js';
import { itemIcon } from './icons.js';
import { spotHit, lifePose } from './life.js';
import { drawRock } from './orespot.js';
import { WILD, WILD_TALL } from './wildspots.js';

const TAU = Math.PI * 2;
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const soft = (t) => 0.5 - 0.5 * Math.cos(Math.PI * clamp01(t));

// A spot's tier: its own, or of what it gives, or of its region.
function tierOf(n, mapId) {
  if (n.tier) return Math.max(1, Math.min(4, n.tier));
  for (const id of Object.keys(n.pool ?? {})) if (FIND_TIER[id]) return FIND_TIER[id];
  return MAP_TIER[mapId] ?? 1;
}
const GEMS = { rose_quartz: '#ffb3d1', amethyst: '#c9a2ff', sapphire: '#86aaff', starstone: '#ffe680' };

// A twinkle that pops in, holds and fades on its own beat: four thin points round a bright heart.
function twinkle(ctx, x, y, time, seed, c = '#fff6c8', size = 1, every = 2.6) {
  const u = (((time + hash(seed) * every) / every) % 1 + 1) % 1;
  if (u > 0.32) return;
  const k = Math.sin((u / 0.32) * Math.PI);
  const r = 5.4 * size * (0.4 + 0.6 * k);
  ctx.save();
  ctx.globalAlpha *= Math.min(1, k * 1.6);
  for (const [q, col] of [[1, c], [0.55, '#ffffff']]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(x, y - r * q);
    for (let i = 1; i <= 4; i++) ctx.quadraticCurveTo(x, y, x + Math.cos((i / 4) * TAU - TAU / 4) * r * q, y + Math.sin((i / 4) * TAU - TAU / 4) * r * q);
    ctx.fill();
  }
  ctx.restore();
}

// The jolt of the last blow on this spot (render/life.js): a decaying shiver.
function jolted(n, now) {
  const h = spotHit();
  if (h.x !== n.x) return 0;
  const e = now - h.at;
  if (e < 0 || e > 0.4) return 0;
  return Math.sin(e * 60) * (h.big ? 1.6 : 1) * (1 - e / 0.4) ** 2;
}

// Where a ready spot twinkles, and in what colour.
const SHINE = { herb: [9, -27], fruit: [13, -32], honey: [-6, -30], fiber: [10, -29], wood: [-10, -62], moonpetal: [10, -32, '#e6e2ff'], foxfire_lily: [10, -34, '#ffe0a8'], starbloom: [10, -34, '#fff2a8'], whisperberry: [12, -38, '#e6dcff'], cloudberry: [12, -38], crystal_truffle: [-7, -20, '#e8f6ff'], duskcap: [8, -28, '#d8fff4'] };
const ORE_SHINE = ['#ffe4cc', '#eef2ff', '#ffffff', '#c8fffa'];
function drawSpot(ctx, kind, x, y, s) {
  if (kind === 'ore' || kind === 'gem') {
    drawRock(ctx, x, y, s);
    if (!s.ready) return;
    twinkle(ctx, x - 5, y - 27, s.time, s.wx, ORE_SHINE[s.tier - 1], 0.9, 3.1);
    if (s.gem) twinkle(ctx, x + 23, y - 37, s.time + 0.6, s.wx + 9, '#ffffff', 1.1, 1.9);
    return;
  }
  (WILD[s.find] ?? WILD[kind] ?? WILD.herb)(ctx, x, y, s);
  if (!s.ready) return;
  const [dx, dy, c] = SHINE[s.find] ?? SHINE[kind] ?? SHINE.herb;
  twinkle(ctx, x + dx, y + dy, s.time, s.wx, c);
}

function hint(ctx, x, y, label, on) {
  ctx.font = '800 8px Nunito, "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
  const w = ctx.measureText(label).width + 12;
  ctx.globalAlpha = on ? 1 : 0.7;
  unmirrored(x - w / 2, y, w, 12);
  box(ctx, x - w / 2, y, w, 12, { fill: '#ffffff', edge: on ? COLORS.accent : COLORS.muted, r: 6 });
  text(ctx, label, x, y + 9, { size: 8, bold: true, align: 'center', color: on ? COLORS.accent : COLORS.muted });
  ctx.globalAlpha = 1;
}

// How far a spot has grown back (0 just used, 1 ready).
function growthOf(world, n, i) {
  if (nodeReady(world, i)) return 1;
  const until = world.nodeRest?.[`${world.map.id}:${i}`] ?? 0;
  const rest = KINDS[n.kind]?.rest ?? 90;
  return clamp01(1 - (until - world.now) / rest);
}

// Behind everyone: the spots, and the finds popping out of the last one you worked.
// Low plants she kneels at (herbs, flowers, fibre) are drawn in front of her while she works them,
// so her hands go in among the leaves instead of hiding the plant (drawNodesFront, after the hero).
const FRONT = new Set(['herb', 'flower', 'fiber', 'moonpetal', 'mushroom']);
const inFront = (world, n, i) => world.gathering?.i === i && FRONT.has(n.look ?? n.kind);

export function drawNodesFront(ctx, world, cam, time) {
  if (world.gathering) drawNodes(ctx, world, cam, time, true);
}

export function drawNodes(ctx, world, cam, time, front = false) {
  const here = !world.dead && !world.gathering ? nodeHere(world) : null;
  const work = world.gathering;
  const lp = work ? lifePose(world) : null;
  nodesOf(world).forEach((n, i) => {
    if (inFront(world, n, i) !== front) return;
    const x = snap(n.x - cam.x);
    const y = snap(n.y - cam.y);
    if (x < -80 || x > 720 || y < -100 || y > 440 || !nodeOpen(world, n)) return;
    const kind = n.look ?? n.kind;
    let g = growthOf(world, n, i);
    // Being worked: once the find comes free (or the last blow lands) the spot shows it's taken.
    // (Other players' work never uses a spot up for you, so it only shudders under their blows.)
    const wlp = work && work.i === i ? lp : null;
    const worked = Boolean(wlp);
    if (worked) {
      const p = wlp.progress ?? 0;
      const at = { gather: 0.52, pluck: 0.62, reap: 0.66, mine: 0.84, chop: 0.8 }[wlp.pose] ?? 0.9;
      g = 1 - soft((p - at) / 0.16);
    }
    const facing = world.body.facing;
    const pool = Object.keys(n.pool ?? {});
    const gemId = n.rare && GEMS[n.rare[0]] ? n.rare[0] : pool.find((id) => GEMS[id]);
    const s = {
      time, wx: n.x, tier: tierOf(n, world.map.id), g, ready: g >= 1 && !worked, jolt: jolted(n, world.now),
      find: Object.entries(n.pool ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0], gem: gemId ? GEMS[gemId] : null, picked: worked && wlp.pose === 'pluck' && wlp.progress > 0.62,
      fell: worked && wlp.pose === 'chop' ? clamp01((wlp.progress - 0.78) / 0.22) : 0, dir: facing < 0 ? -1 : 1,
    };
    // Once the tree has fallen it's a stump until it grows back.
    if (n.kind === 'wood' && worked && s.fell >= 1) s.g = 0;
    ctx.save();
    drawSpot(ctx, kind, x, y, s);
    ctx.restore();
    if (here?.i === i) {
      const ready = nodeReady(world, i);
      hint(ctx, x, y - (WILD_TALL[s.find] ?? WILD_TALL[n.kind] ?? 40), ready ? `▲ ${KINDS[n.kind]?.verb ?? 'Gather'}` : 'Growing back...', ready);
    }
  });
  if (front) return;
  // The finds hop out of the spot, arc up and twinkle, then fade (yours, and other players').
  for (const pop of [world.lastGathered, ...(world.botPops ?? [])]) {
    const since = pop ? world.now - pop.at : 9;
    if (since < 1) {
      pop.items.forEach((id, k) => {
        if (!ITEMS[id]) return;
        const u = Math.min(1, since * 2.2);
        const x = pop.x - cam.x + (k - (pop.items.length - 1) / 2) * 12 * u;
        const y = pop.y - cam.y - 14 - 22 * Math.sin(u * Math.PI * 0.5) + 4 * Math.max(0, since - 0.6);
        const icon = itemIcon(id);
        ctx.save();
        ctx.globalAlpha = Math.min(1, (1 - since) * 3);
        const sc = 0.7 * (0.6 + 0.4 * soft(u));
        blit(ctx, icon, x - 9 * sc, y - 9 * sc, { scale: sc });
        ctx.restore();
        twinkle(ctx, x + 5, y - 5, time * 1.5, k + 1, '#fff6c8', 0.9, 1);
      });
    }
  }
}
