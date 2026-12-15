// The studio's quality checks for a room or map (plugins/check.js shows them): the player's rules turned into
// measurements (CLAUDE.md's art standard, docs/art/art-bible.md's interior design, the room standard), each
// finding with how bad it is (bad, warn, info), what's wrong in plain words, and where (a box on the map).
// Pixel checks look at the room's art drawn alone (no one in it); data checks look at its dressing
// (data/rooms/<map>.js). Every check is one entry in CHECKS: add one and it runs everywhere.
import { drawSceneBack, drawSceneFront } from '../../../src/render/scenery.js';
import { drawStreet } from '../../../src/render/town.js';
import { drawLighting } from '../../../src/render/post.js';
import { nextFrame, gfx } from '../../../src/render/pixel.js';
import { navOf } from '../../../src/world/nav.js';
import { indoors } from '../../../src/world/daytime.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { PIECE_KINDS, paramsOf } from '../../../src/render/roompieces/index.js';
import { itemBounds, roomLights, roomLightHoles } from '../../../src/render/roomsheet.js';
import { VW, VH, BAR_ROOM } from './game.js';
import { LAYOUT_CHECKS } from './layoutchecks.js';
import { PAINTED_LAYOUTS, crowdingOf } from './crowding.js';
import { logMap, placedTips, sitsOn, tipWords } from './tips.js';
import { createSpawner } from '../../../src/world/mobs.js';
import { MOBS } from '../../../src/data/mobs.js';

const CELL = 40;

// The room's art alone (no characters), lit or not, at one canvas pixel a game pixel.
export function drawArt(map, t, { light = true } = {}) {
  const w = map.width ?? VW;
  const h = (map.height ?? (map.groundY ?? VH) + 120) + BAR_ROOM;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const ctx = c.getContext('2d', { willReadFrequently: true });
  const noLight = gfx.noLight;
  for (let ty = 0; ty < h - 0.01; ty += VH) {
    for (let tx = 0; tx < w - 0.01; tx += VW) {
      const cx = Math.max(0, Math.min(Math.max(0, w - VW), tx));
      const cy = Math.max(0, Math.min(Math.max(0, h - VH), ty));
      const cam = { x: cx, y: cy };
      ctx.save();
      ctx.beginPath();
      ctx.rect(tx, ty, Math.min(VW, w - tx), Math.min(VH, h - ty));
      ctx.clip();
      ctx.setTransform(1, 0, 0, 1, cx, cy);
      nextFrame();
      // (with the town's own drawing too, as the game passes it: town buildings, and the inns and rooms painted
      // as town pieces)
      drawSceneBack(ctx, map, cam, VW, VH, t, null, () => drawStreet(ctx, map, cam, VW, t, {}), null);
      if (light && !noLight) drawLighting(ctx, map, cam, VW, VH, t, roomLightHoles(map, cam));
      drawSceneFront(ctx, map, cam, VW, VH, t);
      ctx.restore();
    }
  }
  return c;
}

// Luminance (0-1) of every pixel, and its local detail (how much it changes from its neighbours).
function lumaOf(c) {
  const { width: W, height: H } = c;
  const d = c.getContext('2d').getImageData(0, 0, W, H).data;
  const L = new Float32Array(W * H);
  for (let i = 0, j = 0; i < L.length; i++, j += 4) L[i] = (0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255;
  return { L, W, H };
}

// Where everyone stands and fights: each walk surface up to a jump's height above it.
function bandMask(map, W, H) {
  const m = new Uint8Array(W * H);
  let surfaces = [];
  try {
    surfaces = navOf(map).surfaces;
  } catch {
    surfaces = [];
  }
  for (const s of surfaces) {
    for (let x = Math.max(0, Math.floor(s.x1)); x <= Math.min(W - 1, Math.ceil(s.x2)); x++) {
      const y = s.yAt(x);
      for (let yy = Math.max(0, Math.floor(y - 70)); yy <= Math.min(H - 1, Math.ceil(y + 4)); yy++) m[yy * W + x] = 1;
    }
  }
  return { m, surfaces };
}

// What the game's camera can ever show: from every floor you can stand on, the view the camera frames round
// you (render/scene.js: a little above your feet, inside the map). A wall no one can see needs no dressing.
function seenRows(map, surfaces, H) {
  const mh = (map.height ?? H) + BAR_ROOM;
  let top = Infinity;
  let bottom = -Infinity;
  for (const s of surfaces) {
    for (const x of [s.x1, (s.x1 + s.x2) / 2, s.x2]) {
      const cy = Math.max(0, Math.min(mh - VH, s.yAt(x) - VH * 0.6));
      top = Math.min(top, cy);
      bottom = Math.max(bottom, cy + VH);
    }
  }
  return Number.isFinite(top) ? [top, bottom] : [0, H];
}
// Per 40-pixel cell: its mean light, its contrast, its detail (edges), and how much of it is play band.
function cells(Lm, band) {
  const { L, W, H } = Lm;
  const cw = Math.ceil(W / CELL);
  const ch = Math.ceil(H / CELL);
  const out = [];
  for (let cy = 0; cy < ch; cy++) {
    for (let cx = 0; cx < cw; cx++) {
      let n = 0;
      let s = 0;
      let s2 = 0;
      let g = 0;
      let b = 0;
      for (let y = cy * CELL; y < Math.min(H - 1, (cy + 1) * CELL); y++) {
        for (let x = cx * CELL; x < Math.min(W - 1, (cx + 1) * CELL); x++) {
          const i = y * W + x;
          const v = L[i];
          n++;
          s += v;
          s2 += v * v;
          g += Math.abs(L[i + 1] - v) + Math.abs(L[i + W] - v);
          b += band.m[i];
        }
      }
      if (!n) continue;
      const mean = s / n;
      out.push({ cx, cy, x: cx * CELL, y: cy * CELL, mean, sd: Math.sqrt(Math.max(0, s2 / n - mean * mean)), edge: g / n, band: b / n, seen: true });
    }
  }
  return { list: out, cw, ch };
}

const pct = (arr, q) => {
  const a = [...arr].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.round((a.length - 1) * q)))] ?? 0;
};

// The most one check can take off a map's score, however many findings it has.
export const CHECK_CAP = 30;

// ---------- the checks ----------
export const CHECKS = [
  {
    id: 'bare-walls',
    name: 'Bare walls',
    kind: 'pixel',
    rule: 'Every part of a room is designed, not filled; no big plain patches (art bible, interiors).',
    run({ art, grid, map }) {
      const out = [];
      const bare = new Set();
      // (Outdoors, open sky is meant to be plain: only the far view's land counts, the lower part of each screen's
      // height where the hills, places and groves sit. 2026-12-02: the check gave Sprout and Petal Meadow an E for
      // their skies, while Petal Meadow's real problem, a far view of two plain hill bands, needed its own rule.)
      const sky = (c) => !indoors(map) && (c.y % VH) < VH * 0.42;
      const walls = grid.list.filter((c) => c.band < 0.25 && c.y < art.groundY - 30 && !sky(c));
      for (const c of walls) if (c.sd < 0.035 && c.edge < 0.022) bare.add(`${c.cx},${c.cy}`);
      // (patches of bare cells side by side)
      const seen = new Set();
      for (const key of bare) {
        if (seen.has(key)) continue;
        const stack = [key];
        const blob = [];
        seen.add(key);
        while (stack.length) {
          const k = stack.pop();
          blob.push(k);
          const [x, y] = k.split(',').map(Number);
          for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const nk = `${x + dx},${y + dy}`;
            if (bare.has(nk) && !seen.has(nk)) {
              seen.add(nk);
              stack.push(nk);
            }
          }
        }
        if (blob.length < 4) continue;
        const xs = blob.map((k) => Number(k.split(',')[0]));
        const ys = blob.map((k) => Number(k.split(',')[1]));
        const at = { x: Math.min(...xs) * CELL, y: Math.min(...ys) * CELL, w: (Math.max(...xs) - Math.min(...xs) + 1) * CELL, h: (Math.max(...ys) - Math.min(...ys) + 1) * CELL };
        out.push({ sev: blob.length >= 10 ? 'bad' : 'warn', msg: indoors(map) ? `A plain patch of wall, about ${Math.round(at.w)} × ${Math.round(at.h)}: give it structure or a story (a beam, boards, a shelf, a light).` : `A plain patch of the far view, about ${Math.round(at.w)} × ${Math.round(at.h)}: give it depth or life (a line of hills, far roofs, trees, drifting clouds).`, at });
      }
      const share = walls.length ? bare.size / walls.length : 0;
      out.push({ sev: 'info', msg: `${Math.round(share * 100)}% of the wall is plain.`, value: share });
      return out;
    },
    heat({ grid, art, map }) {
      const sky = (c) => map && !indoors(map) && (c.y % VH) < VH * 0.42;
      return grid.list.filter((c) => c.band < 0.25 && c.y < art.groundY - 30 && !sky(c) && c.sd < 0.035 && c.edge < 0.022);
    },
  },
  {
    id: 'flat-light',
    name: 'Light and shadow',
    kind: 'pixel',
    rule: 'Light comes from lamps, candles and windows, with pools round them and the rest falling darker; one direction of light.',
    run({ litGrid, art, map }) {
      const walls = litGrid.list.filter((c) => c.y < art.groundY);
      const means = walls.map((c) => c.mean);
      const lo = pct(means, 0.05);
      const hi = pct(means, 0.95);
      const range = hi - lo;
      const med = pct(means, 0.5);
      // pools: where the light, smoothed over a few cells, peaks well above the room's middle (one peak per
      // pool: nothing brighter within three cells)
      const byKey = new Map(walls.map((c) => [`${c.cx},${c.cy}`, c]));
      const smooth = new Map();
      for (const c of walls) {
        let sum = 0;
        let n = 0;
        for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
          const o = byKey.get(`${c.cx + dx},${c.cy + dy}`);
          if (o) {
            sum += o.mean;
            n++;
          }
        }
        smooth.set(c, sum / n);
      }
      const sMed = pct([...smooth.values()], 0.5);
      const pools = walls.filter((c) => {
        const v = smooth.get(c);
        if (v < sMed + 0.06) return false;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const o = byKey.get(`${c.cx + dx},${c.cy + dy}`);
          if (o && o !== c && smooth.get(o) > v) return false;
        }
        return true;
      });
      const out = [];
      // (outdoors by day the sun lights it all: the pools-and-shade rules are for rooms)
      if (!indoors(map)) out.push({ sev: 'info', msg: 'Outdoors: lit by the sky (light pools are a room rule).' });
      else if (range < 0.28) out.push({ sev: 'bad', msg: `The light is flat: the darkest and brightest walls differ by only ${Math.round(range * 100)}%. Let corners fall into shade and put pools of light round the lamps and windows.` });
      else if (range < 0.38) out.push({ sev: 'warn', msg: `The light is a little flat (${Math.round(range * 100)}% between dark and bright walls).` });
      if (indoors(map) && pools.length < 2) out.push({ sev: 'warn', msg: `Only ${pools.length} clear pool of light. A room reads best with a main light and two or three warm ones.` });
      out.push({ sev: 'info', msg: `Brightness: ${Math.round(lo * 100)}% to ${Math.round(hi * 100)}%, ${pools.length} light pools.`, value: range });
      return out;
    },
  },
  {
    id: 'fight-band',
    name: 'The floor you fight on',
    kind: 'pixel',
    rule: 'Readability first: you, monsters and what you can use stand out from what is behind them (art standard).',
    run({ grid }) {
      const band = grid.list.filter((c) => c.band > 0.5);
      const wall = grid.list.filter((c) => c.band < 0.2);
      if (!band.length) return [];
      const avg = (a, f) => a.reduce((s, c) => s + f(c), 0) / Math.max(1, a.length);
      const be = avg(band, (c) => c.edge);
      const we = avg(wall, (c) => c.edge);
      const bl = avg(band, (c) => c.mean);
      const out = [];
      if (be > we * 1.35 && be > 0.035) out.push({ sev: 'warn', msg: `Behind the fighting is busier than the walls (${(be / Math.max(0.001, we)).toFixed(1)}×): keep the band where everyone stands calm so they read.` });
      if (Math.abs(bl - 0.66) < 0.1) out.push({ sev: 'warn', msg: `Behind the fighting is about as light as the characters (${Math.round(bl * 100)}%): they may blend in. Darken or lighten it a little.` });
      out.push({ sev: 'info', msg: `Fight band: ${Math.round(bl * 100)}% light, detail ${be.toFixed(3)} (walls ${we.toFixed(3)}).` });
      return out;
    },
  },
  {
    id: 'dressed',
    name: 'Depth and dressing',
    kind: 'data',
    rule: 'A room has depth: a wall with structure, things in the middle, and a frame in front; lights that come from things.',
    run({ sheet, map }) {
      // (an outdoor map's depth is its far view and its scenery, checked by far-view and alive; dressing is a room's)
      if (!sheet && !indoors(map)) return [];
      // (nor is a painted map's: its own painter draws its walls, its middle and its front; the Room tool isn't how it
      // was made. 2026-12-07: the Crystal Cave, an indoor painted map, was told to "start dressing this room".)
      if (!sheet && PAINTED_LAYOUTS[map.look?.painted]) return [];
      // (nor a room its own painter draws, whose sheet holds only its lights: the Watch Loft, repainted 2026-12-15)
      if (sheet?.lights.length && map.look?.painted && !Object.values(sheet.layers).some((l) => l.length)) return [];
      if (!sheet) return [{ sev: 'warn', msg: "This room isn't dressed in the studio yet (Room tool: Start dressing this room)." }];
      const out = [];
      if (!sheet.layers.back.length) out.push({ sev: 'warn', msg: 'Nothing on the walls (the back layer is empty).' });
      if (!sheet.layers.front.length) out.push({ sev: 'info', msg: 'No foreground frame: a dark shape at an edge gives the room depth.' });
      out.push({ sev: 'info', msg: `Dressing: ${sheet.layers.back.length} on the walls, ${sheet.layers.mid.length} in the middle, ${sheet.layers.front.length} in front, ${sheet.lights.length} lights, ${sheet.life.length} life.` });
      return out;
    },
  },
  {
    id: 'grounded',
    name: 'Everything rests on something',
    kind: 'data',
    rule: 'Props sit on a surface (with a contact shadow), hang from something, or are fixed to a wall; only magic floats (art standard, placement).',
    run({ sheet, map, surfaces }) {
      if (!sheet) return [];
      const out = [];
      const all = ['back', 'mid', 'front'].flatMap((L) => sheet.layers[L]);
      const shelves = all.filter((o) => o.piece === 'shelf');
      const beams = all.filter((o) => o.piece === 'beam');
      // (the map's ground height counts only where the map has no walkable surfaces worked out: anywhere else a drop or
      // a ramp at that height is still air)
      const onSurface = (x, y) => surfaces.some((s) => x >= s.x1 - 2 && x <= s.x2 + 2 && Math.abs(s.yAt(x) - y) <= 3) || (!surfaces.length && Math.abs((map.groundY ?? -99) - y) <= 3);
      const onShelf = (x, y) => shelves.some((s) => Math.abs(s.y - y) <= 3 && Math.abs(s.x - x) <= (paramsOf(PIECE_KINDS.shelf, s.p).w * (s.s ?? 1)) / 2);
      for (const o of all) {
        const def = PIECE_KINDS[o.piece];
        if (!def) {
          out.push({ sev: 'bad', msg: `${o.id}: no piece called ${o.piece}.`, at: box(o) });
          continue;
        }
        if (def.rests === 'floor' && !onSurface(o.x, o.y) && !o.on) out.push({ sev: 'warn', msg: `${def.name} (${o.id}) stands on nothing: put it on the floor.`, at: box(o) });
        // (and on both its feet: a pot half over a ledge's edge or out over a slope hangs in the air, 2026-12-02, the
        // player: "make that so it never happens again")
        else if (def.rests === 'floor' && !o.on) {
          // its feet: most of its width; a tree, a palm, a parasol or a pole stands on its trunk alone (its crown
          // reaches out over the air; a piece can say its own: `foot`, a share of its width)
          const [a, , c] = itemBounds(o);
          const k = def.foot ?? (def.cat === 'Trees' || /palm|parasol|windsock|sign|post/.test(def.id) ? 0.15 : 0.6);
          const half = ((c - a) / 2) * k;
          const off = [o.x - half, o.x + half].find((fx) => !onSurface(fx, o.y));
          if (off != null) out.push({ sev: 'warn', msg: `${def.name} (${o.id}) hangs off an edge: its ${off < o.x ? 'left' : 'right'} side stands on nothing. Move it onto level floor.`, at: box(o) });
        }
        if (def.rests === 'shelf' && !onSurface(o.x, o.y) && !onShelf(o.x, o.y) && !o.on) out.push({ sev: 'warn', msg: `${def.name} (${o.id}) floats: set it on a shelf, a table or the floor.`, at: box(o) });
        if (def.rests === 'hang') {
          const held = o.y <= 12 || beams.some((b) => {
            const [a, bb, c, d] = itemBounds(b);
            return o.x >= a && o.x <= c && o.y >= bb - 3 && o.y <= d + 3;
          }) || (map.platforms ?? []).some((q) => o.x >= q.x - 2 && o.x <= q.x + q.w + 2 && o.y >= q.y - 2 && o.y <= q.y + Math.min(q.thick ?? 14, 40) + 4) || o.on
            // (or from the edge of a floor: a vine over a clifftop, 2026-12-01)
            || surfaces.some((sf) => o.x >= sf.x1 - 2 && o.x <= sf.x2 + 2 && Math.abs(sf.yAt(o.x) - o.y) <= 6);
          if (!held) out.push({ sev: 'warn', msg: `${def.name} (${o.id}) hangs from nothing: hook it on a beam, or say what holds it (on).`, at: box(o) });
        }
      }
      return out;
    },
  },
  // ---------- painted maps (2026-12-02, the map remake recipe in CLAUDE.md; the same rules the tests hold) ----------
  {
    id: 'alive',
    name: 'Everything painted lives',
    kind: 'data',
    rule: 'Every painted thing moves or reacts (the player: "there is almost 0 life to the map, i told u clearly to add life").',
    run({ map }) {
      const lay = PAINTED_LAYOUTS[map.look?.painted];
      if (!lay) return [];
      const things = lay.thingsOf ? lay.thingsOf(map) : lay.THINGS;
      const dead = things.filter((t) => !t.life);
      return [...dead.map((t) => ({ sev: 'bad', msg: `${t.name} doesn't live yet: give it something that moves or reacts.` })), { sev: 'info', msg: `${things.length - dead.length} of ${things.length} painted things live.` }];
    },
  },
  {
    id: 'far-view',
    name: 'A far view with depth and life',
    kind: 'data',
    rule: 'At least four far layers at their own depths, with life in three (the player: "background looks so plain and bad, with no life").',
    run({ map }) {
      const lay = PAINTED_LAYOUTS[map.look?.painted];
      if (!lay?.BACK) return [];
      const out = [];
      if (lay.BACK.length < 4) out.push({ sev: 'bad', msg: `The far view has ${lay.BACK.length} layers: four at least (far, middle, near, the band behind the floor).` });
      const live = lay.BACK.filter((b) => b.life).length;
      if (live < 3) out.push({ sev: 'bad', msg: `Only ${live} far layers have life: three at least (smoke, glints, swaying flowers, lights at dusk).` });
      out.push({ sev: 'info', msg: `Far view: ${lay.BACK.length} layers, ${live} with life.` });
      return out;
    },
  },
  {
    id: 'spots-fit',
    name: 'Every spot where it belongs',
    kind: 'data',
    rule: 'Ore by rocks, wood by trees, honey by the hive, fruit on its tree, fish at a jetty (the player: "not just placing them randomly").',
    run({ map }) {
      const lay = PAINTED_LAYOUTS[map.look?.painted];
      if (!lay?.sourcesOf) return [];
      const places = lay.sourcesOf(map);
      const out = [];
      for (const n of map.nodes ?? []) {
        if (!places.some((q) => q.kind === n.kind && n.x >= q.x0 && n.x <= q.x1 && Math.abs(q.y - n.y) <= 4)) out.push({ sev: 'bad', msg: `The ${n.kind} spot at ${n.x} isn't where a ${n.kind} spot belongs (${places.filter((q) => q.kind === n.kind).map((q) => q.name).join(', ') || 'nowhere on this map'}).`, at: { x: n.x - 20, y: n.y - 40, w: 40, h: 40 } });
      }
      if (!out.length) out.push({ sev: 'info', msg: 'Every gathering spot is in its place.' });
      return out;
    },
  },
  {
    // (the player 2026-12-06, about the Glade's boughs crossing on the trunk top and the stage's foot lying over the
    // pit's bank stone: "make a check for this, so it pops out like this"; 2026-12-07, the Shrine's stair over its wall:
    // "Not merged"; 2026-12-07, the Tea Terraces' straw, its end drawn over the iced pond's bed: "not merged ... make a
    // check")
    id: 'tips',
    name: 'No thin points, crossings, stuck-on, seams, half-buried, set-down or sunk props',
    kind: 'pixel',
    rule: 'Every painted shape as placed on the map: no thin point or sliver, nothing crossing into a pinch, no prop stuck onto another instead of grown out of it, no two builds of the same stuff outlined twice where one lies over the other (a seam: merge them), none half buried, none set down on its floor with its bottom outline showing or sunk into the earth of the ground with its end drawn over it (under water too), instead of planted in it (tools/studio/core/tips.js; the report saves a sheet of close-ups).',
    run({ map, S }) {
      const { log, W, H } = logMap(map, S.t, {});
      const found = [...sitsOn(log, map, { max: 24 }), ...placedTips(log, W, H, { max: 24 })];
      return found.length ? found.map((f) => ({ sev: 'bad', msg: `${tipWords(f)}: ${f.key} at ${f.x}, ${f.y}.`, at: { x: f.x - 14, y: f.y - 14, w: 28, h: 28 }, tip: f })) : [{ sev: 'info', msg: 'No thin points, crossings, stuck-on, seams or half-buried props.' }];
    },
  },
  {
    id: 'painted-crowding',
    name: 'Nothing pressed together, floating or blocked',
    kind: 'data',
    rule: 'Painted things keep their room, stand on level ground, and no crown blocks a building or a door (the crowding check).',
    run({ map }) {
      if (!PAINTED_LAYOUTS[map.look?.painted]) return [];
      const f = crowdingOf(map);
      return f.length ? f.map((q) => ({ sev: 'bad', msg: q.what, at: { x: q.at.x - 20, y: q.at.y - 50, w: 40, h: 50 } })) : [{ sev: 'info', msg: 'Nothing pressed together, floating or blocked.' }];
    },
  },
  {
    id: 'spawn-spread',
    name: 'Monsters spread out',
    kind: 'data',
    rule: 'A ledge holds only as many monsters as fit 48 px apart; no heaps (the player: "needs to spawn them correctly").',
    run({ map }) {
      if (map.dungeon || !map.spawns?.length) return [];
      const slots = createSpawner(map).slots.filter((q) => !MOBS[q.spawn.mob]?.fly && !MOBS[q.spawn.mob]?.boss);
      const out = [];
      const byY = new Map();
      for (const q of slots) (byY.get(q.spawn.y) ?? byY.set(q.spawn.y, []).get(q.spawn.y)).push(q.spawn.x);
      for (const [y, xs] of byY) {
        xs.sort((a, b) => a - b);
        for (let i = 2; i < xs.length; i++) if (xs[i] - xs[i - 2] < 36) out.push({ sev: 'bad', msg: `Three monsters bunched at ${Math.round(xs[i - 1])}, ${y}.`, at: { x: xs[i - 2] - 10, y: y - 40, w: xs[i] - xs[i - 2] + 20, h: 40 } });
      }
      out.push({ sev: 'info', msg: `${slots.length} walking monsters placed.` });
      return out;
    },
  },
  {
    id: 'stamped',
    name: 'Stamped copies',
    kind: 'data',
    rule: 'No stamped or mirrored copies of the same prop (AI-like tells, banned).',
    run({ sheet }) {
      if (!sheet) return [];
      const out = [];
      const all = ['back', 'mid', 'front'].flatMap((L) => sheet.layers[L]).filter((o) => !['Structure', 'Floor', 'Foreground'].includes(PIECE_KINDS[o.piece]?.cat));
      const key = (o) => `${o.piece}|${JSON.stringify(paramsOf(PIECE_KINDS[o.piece] ?? { params: {} }, o.p))}|${o.s ?? 1}`;
      const groups = new Map();
      for (const o of all) {
        const k = key(o);
        if (!groups.has(k)) groups.set(k, []);
        groups.get(k).push(o);
      }
      for (const list of groups.values()) {
        if (list.length < 2) continue;
        for (let i = 0; i < list.length; i++) {
          for (let j = i + 1; j < list.length; j++) {
            if (Math.abs(list[i].x - list[j].x) < 480) {
              out.push({ sev: 'warn', msg: `${PIECE_KINDS[list[i].piece]?.name}: ${list[i].id} and ${list[j].id} are the same picture side by side; vary one (another variation, size, colour).`, at: box(list[j]) });
            }
          }
        }
      }
      return out;
    },
  },
  {
    id: 'light-sources',
    name: 'Light comes from something',
    kind: 'data',
    rule: 'Glow only on things that give off light; light pools with no source are banned (art standard; recheck-design).',
    run({ sheet, map }) {
      if (!sheet) return [];
      const out = [];
      const sources = roomLights(map).filter((L) => L.from);
      for (const L of sheet.lights) {
        if (L.kind !== 'pool' || L.src) continue;
        const near = sources.some((s) => Math.hypot(s.x - L.x, s.y - L.y) < Math.max(24, (L.r ?? 60) * 0.3));
        if (!near) out.push({ sev: 'warn', msg: `A light (${L.id}) with nothing giving it: put a lamp or candle there, or say what it comes from (the window...).`, at: { x: L.x - 20, y: L.y - 20, w: 40, h: 40 } });
      }
      return out;
    },
  },
  {
    id: 'floor-clutter',
    name: 'Clean floors',
    kind: 'data',
    rule: 'Keep only what has a job on the floor; clutter on the ground is out (the player, 2026-11-18: "look at the clutter on ground").',
    run({ sheet, map }) {
      if (!sheet) return [];
      const items = ['back', 'mid'].flatMap((L) => sheet.layers[L]).filter((o) => PIECE_KINDS[o.piece]?.rests === 'floor' && !['Structure', 'Floor'].includes(PIECE_KINDS[o.piece]?.cat));
      // (a screen of area: a tall map's floors stack up a screen at a time, so it has more of them than its width)
      const screens = Math.max(1, (map.width ?? VW) / VW) * Math.max(1, (map.height ?? VH) / VH);
      const per = items.length / screens;
      // (a map with fighting keeps its floor clear for it; a peaceful one, a tutorial beach or a town square, may
      // gather more into its landmark groups, but still not a crowd: 2026-12-01, the beach remake)
      const fights = (map.spawns ?? []).length > 0;
      const limit = fights ? 2 : 6;
      return per > limit ? [{ sev: 'warn', msg: `${items.length} things standing on the floor (${per.toFixed(1)} a screen): ${fights ? 'keep the floor for fighting' : 'too many for one place: group them, leave open ground'}.` }] : [];
    },
  },
  {
    id: 'indoors',
    name: 'Indoors is indoors',
    kind: 'data',
    rule: 'A room has walls and a ceiling, its own floor, and nothing of the outdoors (CLAUDE.md).',
    run({ map }) {
      if (!indoors(map)) return [];
      const out = [];
      if (map.look?.floor !== 'painted') out.push({ sev: 'warn', msg: "Indoors, but the floor is a default ground strip, not the room's own painted floor." });
      if ((map.look?.critters ?? []).length) out.push({ sev: 'bad', msg: `Indoors, but outdoor critters live here: ${map.look.critters.join(', ')}.` });
      return out;
    },
  },
  // the layout's own checks (core/layoutchecks.js): reach, safe arrival, ropes, doors, spots, floors
  ...LAYOUT_CHECKS.map((c) => ({ ...c, kind: 'data', run: ({ map }) => c.run(map) })),
];
const box = (o) => {
  const [a, b, c, d] = itemBounds(o);
  return { x: a, y: b, w: c - a, h: d - b };
};

// Runs every check on the studio's current map: { score, grade, findings: [{ check, sev, msg, at }], heat, grid }
// (heat: the bare-wall cells; grid: every seen 40 px cell of the unlit art, { x, y, mean, sd, edge, band }).
export async function runChecks(S) {
  const map = S.map;
  const sheet = ROOMS[map.id] ?? null;
  const t0 = performance.now();
  const unlit = drawArt(map, S.t, { light: false });
  const lit = drawArt(map, S.t, { light: true });
  const Lu = lumaOf(unlit);
  const Ll = lumaOf(lit);
  const band = bandMask(map, Lu.W, Lu.H);
  const grid = cells(Lu, band);
  const litGrid = cells(Ll, band);
  // (only what a player can ever see is judged)
  const [seenTop, seenBottom] = seenRows(map, band.surfaces, Lu.H);
  for (const g of [grid, litGrid]) {
    for (const c of g.list) c.seen = c.y + CELL > seenTop && c.y < seenBottom;
    g.list = g.list.filter((c) => c.seen);
  }
  const ctx = { S, map, sheet, art: { W: Lu.W, H: Lu.H, groundY: map.groundY ?? Lu.H, seenTop, seenBottom }, grid, litGrid, surfaces: band.surfaces, canvas: lit };
  const findings = [];
  let heat = [];
  for (const c of CHECKS) {
    try {
      for (const f of c.run(ctx)) findings.push({ check: c.id, name: c.name, ...f });
      if (c.heat) heat = heat.concat(c.heat(ctx));
    } catch (e) {
      findings.push({ check: c.id, name: c.name, sev: 'warn', msg: `This check broke: ${e.message}` });
    }
  }
  // the room's drawing time, at 100% where you stand (twenty draws, averaged)
  const c = document.createElement('canvas');
  c.width = VW * 2;
  c.height = VH * 2;
  const g = c.getContext('2d');
  const b = S.game.world.body;
  const vx = Math.max(0, Math.min((map.width ?? VW) - VW, b.x - VW / 2));
  const vy = Math.max(0, Math.min((map.height ?? VH) - VH + BAR_ROOM, b.y - VH * 0.6));
  // (warmed up first, so painting the pieces once isn't counted; then with its dressing and without it: what
  // the dressing costs a frame. It must never make the room slow to draw.)
  const time = () => {
    for (let i = 0; i < 4; i++) S.game.drawRegion(g, vx, vy, VW, VH, 2, S.t + i / 60);
    const tt = performance.now();
    for (let i = 0; i < 24; i++) S.game.drawRegion(g, vx, vy, VW, VH, 2, S.t + i / 60);
    return (performance.now() - tt) / 24;
  };
  const ms = time();
  let bare = ms;
  if (sheet) {
    const things = [...['back', 'mid', 'front'].flatMap((L) => sheet.layers[L]), ...sheet.lights, ...sheet.life];
    const was = things.map((o) => o._off);
    for (const o of things) o._off = true;
    bare = time();
    things.forEach((o, i) => (o._off = was[i]));
  }
  const cost = ms - bare;
  findings.push({ check: 'speed', name: 'Drawing time', sev: cost > 1.5 ? 'warn' : 'info', msg: `${ms.toFixed(1)} ms a frame here (studio, HD); the dressing costs ${cost >= 0 ? '+' : ''}${cost.toFixed(1)} ms of it.${cost > 1.5 ? ' Too much: look for pieces drawn live every frame.' : ''}` });
  // The score: 12 off for each thing that's wrong, 5 for each to look at, and no one check takes more than CHECK_CAP
  // on its own. (2026-12-07: every remade map scored 0, an E, from the plain-patch rule alone, a dozen patches of one
  // calm far view, so the score said nothing about the rest. A map now needs several different things wrong to fail.)
  const perCheck = new Map();
  for (const f of findings) perCheck.set(f.check, (perCheck.get(f.check) ?? 0) + (f.sev === 'bad' ? 12 : f.sev === 'warn' ? 5 : 0));
  const pen = [...perCheck.values()].reduce((a, v) => a + Math.min(CHECK_CAP, v), 0);
  const score = Math.max(0, 100 - pen);
  const grade = score >= 92 ? 'A' : score >= 80 ? 'B' : score >= 65 ? 'C' : score >= 50 ? 'D' : 'E';
  findings.push({ check: 'seen', name: 'What players see', sev: 'info', msg: `In play the camera shows this room from y ${Math.round(seenTop)} to ${Math.round(seenBottom)}; only that is judged.`, at: { x: 0, y: seenTop, w: map.width ?? VW, h: seenBottom - seenTop }, quiet: true });
  return { score, grade, findings, heat, grid, lit, ms: performance.now() - t0, seen: [seenTop, seenBottom] };
}
