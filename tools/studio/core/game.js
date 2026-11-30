// The game inside the studio: one world (a hero, the other players, a dungeon run when the map is a dungeon
// room), drawn by the game's own renderer at any place and any zoom (what you see is what the game draws),
// and run when you play or simulate. Every tool works on this one world (studio.game).
import { makeBotCharacter, createBots, updateBots } from '../../../src/world/bots.js';
import { createWorld, updateWorld, loadMap } from '../../../src/world/world.js';
import { startRun } from '../../../src/world/dungeon.js';
import { tickDaytime } from '../../../src/world/daytime.js';
import { MAPS } from '../../../src/data/maps.js';
import { DUNGEONS } from '../../../src/data/dungeons.js';
import { createCamera, updateCamera, drawWorld } from '../../../src/render/scene.js';
import { setHd, nextFrame } from '../../../src/render/pixel.js';
import { preloadFxSprites } from '../../../src/render/fx-sprites.js';
import { VW, VH } from '../../../src/input.js';
import { gameCode } from '../../../src/core/keys.js';
import { beginUi } from '../../../src/ui/kit.js';
import { createUiState, drawUi } from '../../../src/ui/manager.js';

// Canvas pixels to a game pixel: the game's HD (kept fixed: changing it would repaint every cached sprite).
export const SCALE = 2;
// How far below a map's bottom the game's camera may go (room for the HUD's bars; render/scene.js BAR_ROOM).
export const BAR_ROOM = 34;
export { VW, VH };

const typing = (e) => /^(INPUT|TEXTAREA|SELECT)$/.test(e.target?.tagName ?? '') || e.target?.isContentEditable;

// The game's keys and mouse, only while you play (so typing in the studio's own boxes never reaches the game).
function playInput(canvas, active) {
  const input = { held: new Set(), pressed: new Set(), mouse: { x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 }, typed: [], raw: [] };
  window.addEventListener('keydown', (e) => {
    if (!active() || typing(e) || e.code === 'F8') return;
    if (!e.repeat) input.raw.push(e.code);
    const code = gameCode(e.code);
    if (code) {
      if (!input.held.has(code)) input.pressed.add(code);
      input.held.add(code);
    }
    if (e.key.length === 1) input.typed.push(e.key);
    if (e.key === 'Backspace') input.typed.push('\b');
    e.preventDefault();
  });
  window.addEventListener('keyup', (e) => {
    const code = gameCode(e.code);
    if (code) input.held.delete(code);
  });
  window.addEventListener('blur', () => input.held.clear());
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    input.mouse.x = ((e.clientX - r.left) / r.width) * VW;
    input.mouse.y = ((e.clientY - r.top) / r.height) * VH;
  };
  canvas.addEventListener('mousemove', (e) => active() && toGame(e));
  canvas.addEventListener('mousedown', (e) => {
    if (!active()) return;
    toGame(e);
    if (e.button === 2) input.mouse.right = true;
    else {
      input.mouse.down = true;
      input.mouse.clicked = true;
      if (e.detail >= 2) input.mouse.double = true;
    }
  });
  window.addEventListener('mouseup', (e) => {
    if (e.button !== 2 && input.mouse.down) input.mouse.released = true;
    input.mouse.down = false;
  });
  return input;
}
const calm = () => ({ held: new Set(), pressed: new Set(), mouse: { x: -1, y: -1, down: false, clicked: false, double: false, released: false, right: false, wheel: 0 }, typed: [], raw: [] });
const endFrame = (input) => {
  input.pressed.clear();
  input.typed.length = 0;
  input.raw.length = 0;
  Object.assign(input.mouse, { clicked: false, double: false, released: false, right: false, wheel: 0 });
};

export function createGame(canvas, { job = 'tidemage', level = 40, seed = 11, playing = () => false } = {}) {
  preloadFxSprites();
  setHd(true, SCALE);
  // (Seeded, so the same map looks the same every time: before and after pictures match.)
  let n = seed >>> 0;
  const rng = () => {
    n = (n * 1664525 + 1013904223) % 4294967296;
    return n / 4294967296;
  };
  Math.random = rng;
  const char = makeBotCharacter(rng, { name: 'Studio', pro: true, level, jobs: [job] });
  const world = createWorld(char);
  world.log = () => {};
  world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
  const cam = createCamera();
  const ui = createUiState();
  const input = playInput(canvas, playing);
  const still = calm();
  const clock = { hour: 20, night: null };

  const G = {
    world,
    cam,
    ui,
    input,
    rng,
    // Every map, grouped for pickers: dungeon rooms by dungeon (in run order), then the rest by kind.
    maps() {
      const out = [];
      const inRun = new Set();
      for (const [id, d] of Object.entries(DUNGEONS)) {
        const ids = [d.gate, ...(d.rooms ?? [])].filter((m) => MAPS[m]);
        for (const m of ids) {
          inRun.add(m);
          out.push({ value: m, label: `${MAPS[m].name ?? m}`, group: `Dungeon: ${d.name ?? id}` });
        }
      }
      for (const [id, m] of Object.entries(MAPS)) {
        if (inRun.has(id)) continue;
        const group = m.set ? 'Scene sets' : m.dungeon ? 'Dungeon rooms (other)' : m.indoor ? 'Rooms' : m.garden || m.mochiTown ? 'Mochi' : 'Fields and towns';
        out.push({ value: id, label: m.name ?? id, group });
      }
      return out;
    },
    // Opens a map: a dungeon room inside a run of its dungeon (its group there with you), anything else plain.
    // Scenes are left unplayed; you're untouchable (`god`) until you say otherwise.
    goTo(id, { portal = null, plain = false } = {}) {
      const def = MAPS[id];
      if (!def) return `no map called ${id}`;
      world.scene = null;
      world.cine = null;
      // (`plain`: a dungeon's gate as you walk it, outside a run)
      const d = Object.entries(DUNGEONS).find(([, dd]) => (dd.gate === id && !plain) || dd.rooms?.includes(id))?.[0];
      // (a run is left as the game leaves one, by stepping out onto a map outside every dungeon: its hired group
      // goes home, so the next run can form its own)
      const leave = () => {
        if (!world.dungeon) return;
        const out = Object.keys(MAPS).find((m) => !MAPS[m].dungeon && !MAPS[m].set && !Object.values(DUNGEONS).some((dd) => dd.gate === m));
        if (out) loadMap(world, out, null);
        world.dungeon = null;
      };
      if (d) {
        if (!world.dungeon || world.dungeon.id !== d) {
          leave();
          loadMap(world, DUNGEONS[d].gate, 'start');
          const why = startRun(world, d);
          if (why) return String(why);
        }
        if (id !== DUNGEONS[d].gate) loadMap(world, id, portal);
      } else {
        leave();
        loadMap(world, id, portal);
      }
      world.scene = null;
      world.cine = null;
      world.god = true;
      cam.ready = false;
      G.applyClock();
      return null;
    },
    // A dungeon room's bosses: shown standing (their entrance counted as seen) or waiting for their entrance.
    showBosses(on) {
      const run = world.dungeon;
      if (!run) return;
      run.met ??= {};
      for (const m of world.mobs) if (m.def.boss && m.def.mech) run.met[m.def.mech] = on;
    },
    // The time of day (hour 0-24) and how dark it is (null: as the hour says).
    setClock(hour, night = clock.night) {
      clock.hour = hour;
      clock.night = night;
      G.applyClock();
    },
    applyClock() {
      const hh = Math.floor(clock.hour);
      const mm = Math.round((clock.hour - hh) * 60);
      world.dayClock = () => new Date(2026, 9, 28, hh, mm);
      world.forceNight = clock.night ?? undefined;
      if (clock.night == null) delete world.forceNight;
      world.dayT = 1;
      if (world.map) tickDaytime(world, 0);
    },
    get clock() {
      return { ...clock };
    },
    // Starts the random numbers over (a playtest's recording and its replay start from the same seed), and the
    // other adventurers with them (they'd otherwise carry on from wherever they were).
    reseed(s = seed) {
      n = s >>> 0;
      world.bots = createBots(world, rng, { clock: () => new Date(2026, 9, 28, 20, 0) });
    },
    // Runs the world one step: your keys while playing, nobody's while simulating, or the keys given (a playtest
    // played back). `onStep(inp)` hears each step's keys first (a playtest being recorded).
    step(dt, { play = false, input: given = null } = {}) {
      const inp = given ?? (play ? input : still);
      G.onStep?.(inp, play);
      updateWorld(world, dt, inp);
      if (world.bots) updateBots(world.bots, world, dt);
      if (play) updateCamera(cam, world, dt);
      endFrame(inp);
    },
    // Draws the world region (rx, ry, rw, rh) into ctx at k canvas pixels a game pixel, offset (ox, oy): in
    // tiles the size of the game's own view, each drawn from a camera spot the game itself can reach (kept
    // inside the map, as its camera is: a painted wall or a backdrop that follows the camera then sits where
    // the game shows it). Off the map stays empty.
    drawRegion(ctx, rx, ry, rw, rh, k, t, ox = 0, oy = 0) {
      const m = world.map;
      const mw = m.width ?? VW;
      // (the game's camera goes BAR_ROOM below the map's bottom, room for the HUD's bars: render/scene.js)
      const mh = (m.height ?? Math.max(VH, (m.groundY ?? VH) + 120)) + BAR_ROOM;
      const x0 = Math.max(rx, 0);
      const y0 = Math.max(ry, 0);
      const x1 = Math.min(rx + rw, mw);
      const y1 = Math.min(ry + rh, mh);
      for (let ty = y0; ty < y1 - 0.01; ty += VH) {
        for (let tx = x0; tx < x1 - 0.01; tx += VW) {
          const w = Math.min(VW, x1 - tx);
          const h = Math.min(VH, y1 - ty);
          const cx = Math.max(0, Math.min(Math.max(0, mw - VW), tx));
          const cy = Math.max(0, Math.min(Math.max(0, mh - VH), ty));
          const px = ox + (tx - rx) * k;
          const py = oy + (ty - ry) * k;
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.beginPath();
          ctx.rect(Math.floor(px), Math.floor(py), Math.ceil(w * k) + 1, Math.ceil(h * k) + 1);
          ctx.clip();
          ctx.setTransform(k, 0, 0, k, ox + (cx - rx) * k, oy + (cy - ry) * k);
          nextFrame();
          drawWorld(ctx, world, { x: cx, y: cy }, t);
          ctx.restore();
        }
      }
    },
    // The game's own camera view (playing): the world as you'd see it, with the HUD and windows over it.
    drawPlay(ctx, t, { hud = true } = {}) {
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      nextFrame();
      drawWorld(ctx, world, cam, t);
      if (hud) drawUi(beginUi(ctx, input), ui, world);
    },
    // The HUD alone over an edit view at zoom 1 (to check what it covers).
    drawHud(ctx) {
      ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      drawUi(beginUi(ctx, still), ui, world);
    },
    // Puts you down at (x, y) on the map, standing.
    placeHero(x, y) {
      Object.assign(world.body, { x, y, vx: 0, vy: 0, rope: null });
      cam.ready = false;
    },
  };
  return G;
}
