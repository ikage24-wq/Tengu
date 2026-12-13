// A world for the tests on a fixed game clock (the engine check, 2026-12-13). Built by the game's own createWorld,
// a world tells the time of day from the real clock (world/daytime.js: a game day is two real hours), so a test's
// monsters napped or roamed, and its sky was day or night, by when the test happened to run: "monsters never gather
// in a heap" went red some runs and not others. Here every world starts at the same moment, game noon unless asked
// (`at`), and its clock runs on with the world's own time (world.now), so each run gives the same answer.
// A test that needs another moment sets world.dayClock itself after making the world, as before.
import { createWorld as makeWorld } from '../../src/world/world.js';
import { DAY_MS, GAME_HOUR_MS } from '../../src/world/daytime.js';

export * from '../../src/world/world.js';

// (a real moment where the game's day starts: game hour 0, midnight; any whole number of game days from 1970)
const DAY0 = Math.floor(Date.UTC(2026, 5, 15) / DAY_MS) * DAY_MS;
// The real moment for game hour `h` (0-24) on that day.
export const gameMoment = (h) => DAY0 + h * GAME_HOUR_MS;
export const NOON = gameMoment(12);
export const MIDNIGHT = gameMoment(0);

// The world's clock from `start`: as far on as the world's own time has run.
export function fixClock(world, start = NOON) {
  world.dayClock = () => new Date(start + (world.now ?? 0) * 1000);
  return world;
}

export function createWorld(...args) {
  return fixClock(makeWorld(...args));
}
