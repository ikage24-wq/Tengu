// Parked (2026-12-13): the duel is paused by the player; kept in place (tests and other tools load some of these), to pick up when duel work starts again.
// The rival brain's practice (2026-12-04, the player: "simulate a lot of duels, need to practice ...
// learning in a way that looks insanely pro"). Generations of duels between copies of the brain
// (world/duelbrain.js): each duel she learns as she goes what works (her own `learn`); after each
// generation every copy's weights are averaged (a geometric mean, so a choice that keeps losing sinks
// and one that keeps winning rises) and the next generation starts from them. The result is written
// to src/world/duel-practice.js, where the brain starts from it in the game too.
//   node tools/duelcoach.mjs [generations=8] [duels=48]
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import './arena.mjs';
import { createDuel, tickDuel } from '../src/world/duel.js';
import { createBrain, think } from '../src/world/duelbrain.js';
import { balanceChar } from './balance.mjs';

function play(seed, start) {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
  const bs = [createBrain(d, 0, { seed: seed * 2, start }), createBrain(d, 1, { seed: seed * 2 + 1, start })];
  for (let i = 0; i < 60 * 600 && d.phase !== 'over'; i++) tickDuel(d, 1 / 60, think(bs[0], 1 / 60), think(bs[1], 1 / 60));
  return bs.map((b) => ({ neutral: b.weights, routes: b.routeW }));
}

const me = fileURLToPath(import.meta.url);
if (process.argv[2] === 'one') {
  const [from, to] = [Number(process.argv[3]), Number(process.argv[4])];
  const start = JSON.parse(process.argv[5]);
  const out = [];
  for (let s = from; s < to; s++) out.push(...play(s, start));
  process.send(out);
} else if (process.argv[1] === me) {
  const G = Number(process.argv[2] ?? 8);
  const N = Number(process.argv[3] ?? 48);
  const P = Math.max(1, Math.min(N, cpus().length - 2));
  let start = null;
  for (let g = 0; g < G; g++) {
    const parts = await Promise.all(Array.from({ length: P }, (_, i) => new Promise((done) => {
      const from = 1000 * (g + 1) + Math.floor((N * i) / P);
      const to = 1000 * (g + 1) + Math.floor((N * (i + 1)) / P);
      fork(me, ['one', from, to, JSON.stringify(start)]).on('message', done);
    })));
    const all = parts.flat();
    const mean = (key) => {
      const out = {};
      for (const k of Object.keys(all[0][key])) out[k] = Math.round(Math.exp(all.reduce((s, x) => s + Math.log(x[key][k]), 0) / all.length) * 100) / 100;
      return out;
    };
    start = { neutral: mean('neutral'), routes: mean('routes') };
    console.log(`gen ${g + 1}: ${JSON.stringify(start.neutral)}`);
  }
  writeFileSync(new URL('../src/world/duel-practice.js', import.meta.url), `// What the rival brain (world/duelbrain.js) learned from its practice duels: the weights it starts a
// duel with, for its choices in the open and its combos. Written by tools/duelcoach.mjs (do not edit
// by hand: run it again). ${G} generations of ${N} duels.
export const PRACTICED = ${JSON.stringify(start)};
`);
  console.log('written');
}
