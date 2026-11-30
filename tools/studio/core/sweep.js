// The drawing-time sweep (docs/studio.md, "Generators"): a whole map's drawing cost, camera spot by camera spot.
// The spots are the game's own: from every floor you can stand on, every quarter of a view along it, the view the
// camera frames round you (render/scene.js: a little above your feet, kept inside the map). Each is drawn as the
// game draws it (HD, with whoever is on the map now), warmed up first so painting a piece once isn't counted, then
// timed. The checker times only where you stand; this finds the spots that are slow to draw anywhere on the map,
// and for the slowest one what its dressing and its monsters cost of it.
import { navOf } from '../../../src/world/nav.js';
import { ROOMS } from '../../../src/data/rooms/index.js';
import { MAPS } from '../../../src/data/maps.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { VW, VH, BAR_ROOM } from './game.js';

// A spot is slow when drawing alone takes half a frame (at 60 frames a second), or twice the map's middle spot
// (when that's at least `HOT_MIN`: twice a quick map's middle is still quick).
export const SLOW_MS = 8;
export const HOT_BY = 2;
export const HOT_MIN = 4;
export const isSlow = (ms, mid) => ms >= SLOW_MS || (mid > 0 && ms >= mid * HOT_BY && ms >= HOT_MIN);

// The camera spots on a map: [{ x, y }] (the view's top left), at least a quarter of a view apart.
export function cameraSpots(map) {
  const mw = map.width ?? VW;
  const mh = (map.height ?? Math.max(VH, (map.groundY ?? VH) + 120)) + BAR_ROOM;
  let surfaces = [];
  try {
    surfaces = navOf(map).surfaces;
  } catch {
    surfaces = [];
  }
  const seen = new Map();
  const add = (x, y) => {
    const cx = Math.max(0, Math.min(Math.max(0, mw - VW), x - VW / 2));
    const cy = Math.max(0, Math.min(Math.max(0, mh - VH), y - VH * 0.6));
    const key = `${Math.round(cx / (VW / 4))},${Math.round(cy / (VH / 4))}`;
    if (!seen.has(key)) seen.set(key, { x: Math.round(cx), y: Math.round(cy) });
  };
  for (const s of surfaces) {
    for (let x = s.x1; x < s.x2; x += VW / 4) add(x, s.yAt(x));
    add(s.x2, s.yAt(s.x2));
  }
  if (!seen.size) add(mw / 2, mh / 2);
  return [...seen.values()].sort((a, b) => a.y - b.y || a.x - b.x);
}

const middle = (list) => {
  const a = [...list].sort((x, y) => x - y);
  return a.length ? a[Math.floor((a.length - 1) / 2)] : 0;
};

// The sweep of the map you're on: { map, spots: [{ x, y, ms }], middle, worst, slow: [spot], parts, secs }.
// `parts` is the slowest spot taken apart: its drawing without the room's dressing, and without its monsters.
export async function sweepMap(S, { draws = 10, warm = 3, max = 160, each = null } = {}) {
  const world = S.game.world;
  const map = world.map;
  let spots = cameraSpots(map);
  if (spots.length > max) {
    const k = spots.length / max;
    spots = Array.from({ length: max }, (_, i) => spots[Math.floor(i * k)]);
  }
  const c = document.createElement('canvas');
  c.width = VW * 2;
  c.height = VH * 2;
  const g = c.getContext('2d');
  const t0 = performance.now();
  const drawAt = (sp, i) => S.game.drawRegion(g, sp.x, sp.y, VW, VH, 2, S.t + i / 60);
  const timed = (fn) => {
    const tt = performance.now();
    fn();
    return performance.now() - tt;
  };
  const out = spots.map((sp) => ({ ...sp, ms: 0 }));
  let parts = null;
  S.recording = true;
  try {
    // every view warmed up first (its pieces painted once), then timed in rounds, every view once a round: a
    // pause of the browser's own, or the machine busy for a moment, falls on one round, not on one view; each
    // view's middle time is kept
    for (let i = 0; i < out.length; i++) for (let k = 0; k < warm; k++) drawAt(out[i], k);
    const times = out.map(() => []);
    for (let round = 0; round < draws; round++) {
      each?.(round, draws);
      for (let i = 0; i < out.length; i++) times[i].push(timed(() => drawAt(out[i], warm + round)));
      await new Promise((r) => setTimeout(r, 0));
    }
    out.forEach((sp, i) => (sp.ms = Math.round(middle(times[i]) * 100) / 100));
    const worst = out.reduce((a, b) => (b.ms > a.ms ? b : a), out[0]);
    if (worst) {
      // the slowest view taken apart the same way, in turn round after round: all of it, without the room's
      // dressing, without the monsters
      const sheet = ROOMS[map.id] ?? null;
      const things = sheet ? [...['back', 'mid', 'front'].flatMap((L) => sheet.layers?.[L] ?? []), ...(sheet.lights ?? []), ...(sheet.life ?? [])] : [];
      const was = things.map((o) => o._off);
      const keep = world.mobs ?? [];
      const ways = { all: () => {}, dressing: things.length ? () => things.forEach((o) => (o._off = true)) : null, monsters: keep.length ? () => (world.mobs = []) : null };
      const back = () => {
        things.forEach((o, i) => (o._off = was[i]));
        world.mobs = keep;
      };
      const T = { all: [], dressing: [], monsters: [] };
      try {
        for (let round = 0; round < draws * 3; round++) {
          for (const [k, set] of Object.entries(ways)) {
            if (!set) continue;
            set();
            T[k].push(timed(() => drawAt(worst, warm + round)));
            back();
          }
        }
      } finally {
        back();
      }
      const all = middle(T.all);
      const r2 = (v) => Math.round(v * 100) / 100;
      parts = { all: r2(all), dressing: ways.dressing ? r2(all - middle(T.dressing)) : null, monsters: ways.monsters ? r2(all - middle(T.monsters)) : null, mobs: keep.length };
    }
  } finally {
    S.recording = false;
  }
  const mid = middle(out.map((s) => s.ms));
  const worst = out.length ? Math.max(...out.map((s) => s.ms)) : 0;
  const slow = out.filter((s) => isSlow(s.ms, mid)).sort((a, b) => b.ms - a.ms);
  return { map: map.id, name: map.name ?? map.id, spots: out, middle: mid, worst, slow, parts, secs: Math.round((performance.now() - t0) / 100) / 10 };
}

// A spot's colour on the heat map, by its drawing time against the map's middle spot and the slow line.
export function heatColour(ms, mid) {
  const k = Math.max(ms / SLOW_MS, mid > 0 && ms >= HOT_MIN ? (ms / mid - 1) / (HOT_BY - 1) : 0);
  if (k >= 1) return 'rgba(255,92,120,0.55)';
  if (k >= 0.6) return 'rgba(255,190,90,0.45)';
  return 'rgba(110,220,150,0.30)';
}

// Every map swept (`ids`, or all but the scene sets), its report kept in the outbox (studio/sweep/), the slowest maps
// first: [{ map, name, views, middle, worst, slow, at, parts } or { map, name, skipped }].
const stamp = () => new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
export const sweepMaps = () => Object.keys(MAPS).filter((id) => !MAPS[id].set && !id.startsWith('zz_'));
export async function sweepAll(S, ids = sweepMaps(), { draws = 6, each = null } = {}) {
  const back = S.map.id;
  const rows = [];
  // (high enough for every map: some only let you in from a level)
  const char = S.game.world.char;
  const level = char.level;
  char.level = Math.max(level, 60);
  try {
    for (let i = 0; i < ids.length; i++) {
      const id = ids[i];
      each?.(i, ids.length, id);
      if (MAPS[id]?.race) {
        rows.push({ map: id, name: MAPS[id]?.name ?? id, skipped: 'a race course: it opens only for a race' });
        continue;
      }
      // (a dungeon room from a fresh run, as the picture guard opens it)
      const gate = Object.values(DUNGEONS).some((d) => d.gate === id);
      if (MAPS[id]?.dungeon && !gate && MAPS.sprout) S.game.goTo('sprout');
      const why = S.game.goTo(id, { plain: gate });
      if (why || S.game.world.map.id !== id) {
        rows.push({ map: id, name: MAPS[id]?.name ?? id, skipped: String(why || 'would not open') });
        continue;
      }
      const r = await sweepMap(S, { draws, max: 60 });
      rows.push({ map: id, name: r.name, views: r.spots.length, middle: r.middle, worst: r.worst, slow: r.slow.length, at: r.slow[0] ? { x: r.slow[0].x + VW / 2, y: r.slow[0].y + VH / 2 } : null, parts: r.parts });
    }
  } finally {
    char.level = level;
    S.goTo(back, { keepView: true, keepHistory: true });
  }
  rows.sort((a, b) => (b.worst ?? -1) - (a.worst ?? -1));
  const st = stamp();
  const ms = (v) => `${v.toFixed(1)} ms`;
  const apart = (p) => (p ? [p.dressing != null ? `dressing ${p.dressing >= 0 ? '+' : ''}${ms(p.dressing)}` : null, p.monsters != null ? `${p.mobs} monster${p.mobs === 1 ? '' : 's'} ${p.monsters >= 0 ? '+' : ''}${ms(p.monsters)}` : null].filter(Boolean).join(', ') || 'the map’s own art' : '');
  const done = rows.filter((r) => !r.skipped);
  const md = [
    `# How long every map takes to draw (${new Date().toLocaleString()})`,
    '',
    `Every view the camera can frame on each map (from every floor), drawn as the game draws it (HD, with its monsters) and timed: the middle view and the slowest, the slowest maps first. Slow: ${SLOW_MS} ms or more for the drawing alone (half a frame at 60 a second), or ${HOT_BY} times the map's middle view (and at least ${HOT_MIN} ms).`,
    '',
    `${done.length} maps, ${done.filter((r) => r.slow).length} with slow views.`,
    '',
    '| Map | Views | Middle view | Slowest view | Slow views | Where | The slowest taken apart |',
    '|---|---|---|---|---|---|---|',
    ...done.map((r) => `| ${r.name} | ${r.views} | ${ms(r.middle)} | ${ms(r.worst)} | ${r.slow || ''} | ${r.at ? `${r.at.x}, ${r.at.y}` : ''} | ${apart(r.parts)} |`),
    '',
    ...(rows.some((r) => r.skipped) ? ['Not swept:', '', ...rows.filter((r) => r.skipped).map((r) => `- ${r.name}: ${r.skipped}`), ''] : []),
  ].join(String.fromCharCode(10));
  await S.api.out(`studio/sweep/sweep-${st}.json`, new Blob([JSON.stringify({ at: new Date().toISOString(), rows })], { type: 'application/json' }));
  await S.api.out(`studio/sweep/sweep-${st}.md`, new Blob([md], { type: 'text/markdown' }));
  return { rows, file: `sweep-${st}.md` };
}
