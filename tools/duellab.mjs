// Parked (2026-12-13): the duel is paused by the player; kept in place (tests and other tools load some of these), to pick up when duel work starts again.
// The duel lab (2026-12-04, the player: "simulate a lot of duels ... then figure out the worst moves,
// bad moves, pointless moves, op moves"). Plays many duels between two copies of the rival brain
// (world/duelbrain.js) in the white room, exactly as played, and keeps a ledger for every move each
// side starts: how often, how often it hit, was guarded or missed, the damage it did itself, the
// combos it opened and what they took, and how often she was hit straight after it missed or was
// guarded (punished) and what that cost her. Plus each round's length, the footstools, wall bounces,
// breaks and throws.
//   node tools/duellab.mjs [duels=200]        the table (one process per core)
//   node tools/duellab.mjs [duels] --json     as numbers
import { fork } from 'node:child_process';
import { cpus } from 'node:os';
import { fileURLToPath } from 'node:url';
import './arena.mjs';
import { createDuel, tickDuel } from '../src/world/duel.js';
import { createBrain, think } from '../src/world/duelbrain.js';
import { balanceChar } from './balance.mjs';

const TICK = 1 / 60;
// (How soon after her move she must be hit for it to count as punished, from the move's end.)
const PUNISH_WINDOW = 0.35;

// One duel: its ledger.
export function runDuel(seed, opts = {}) {
  const d = createDuel(balanceChar('warrior', 50), balanceChar('warrior', 50), 'zz_duel');
  const bs = [createBrain(d, 0, { seed: seed * 2, ...opts }), createBrain(d, 1, { seed: seed * 2 + 1, ...opts })];
  const W = [d.a, d.b];
  const moves = {};
  const cur = [null, null];
  const lastFlash = [0, 0];
  const guardHits = [0, 0];
  const hpSeen = [W[0].duelHp, W[1].duelHp];
  const wasReel = [false, false];
  const lastClosed = [null, null];
  const punishes = [];
  const keyOf = (w) => (w.grab && !w.grabKeyed ? 'grab' : w.stepKey ?? null);
  const row = (k) => (moves[k] ??= { uses: 0, hits: 0, guarded: 0, whiffs: 0, dmg: 0, opened: 0, openDmg: 0, punished: 0, punishDmg: 0, inCombo: 0 });
  for (let i = 0; i < 60 * 600 && d.phase !== 'over'; i++) {
    const ia = think(bs[0], TICK);
    const ib = think(bs[1], TICK);
    tickDuel(d, TICK, ia, ib);
    if (d.phase !== 'fight' && d.phase !== 'ko') continue;
    for (const s of [0, 1]) {
      const w = W[s];
      const foe = W[1 - s];
      // A move started: its serial changed (or a grab began).
      const serial = w.grab ? `g${w.grab.at ?? w.grab.since ?? ''}` : w.stepSerial;
      if (serial != null && cur[s]?.serial !== serial && (w.pose || w.grab)) {
        if (cur[s]) close(cur[s]);
        const k = w.grab ? 'grab' : w.stepKey;
        if (k) {
          cur[s] = { side: s, serial, key: k, at: w.now, hits: 0, guarded: 0, dmg: 0, foeReeling: Boolean(foe.reel) };
          row(k).uses += 1;
          if (foe.reel) row(k).inCombo += 1;
        }
      }
      // What it did: the other's stand-in flashing (a blow landed), her guard taking it, her health.
      const m = w.foeMob;
      // (A grab that catches her counts as landing: the hold itself does no damage.)
      if (cur[s]?.key === 'grab' && w.grab?.mob && !cur[s].caught) {
        cur[s].caught = true;
        cur[s].hits += 1;
      }
      const fl = m?.flash ?? 0;
      if (cur[s] && fl > lastFlash[s] + 1e-4) cur[s].hits += 1;
      lastFlash[s] = fl;
      const gh = foe.guard?.hits ?? 0;
      if (cur[s] && gh > guardHits[s]) cur[s].guarded += 1;
      guardHits[s] = gh;
      const lost = hpSeen[1 - s] - foe.duelHp;
      if (cur[s] && lost > 0) cur[s].dmg += lost;
      hpSeen[1 - s] = foe.duelHp;
    }
    // Hit: was what she'd just done a miss or guarded, and recently over? Punished.
    for (const s of [0, 1]) {
      const w = W[s];
      const reel = Boolean(w.reel);
      if (reel && !wasReel[s]) {
        const c = cur[s] ?? lastClosed[s];
        if (c && !c.hits && w.now - c.at < 1.2 && !c.punished) {
          c.punished = true;
          const r = row(c.key);
          r.punished += 1;
          c.combo = w.duelCombo;
          punishes.push({ row: r, combo: w.duelCombo });
        }
      }
      wasReel[s] = reel;
    }
  }
  for (const s of [0, 1]) if (cur[s]) close(cur[s]);
  for (const p of punishes) p.row.punishDmg += p.combo?.dmg ?? 0;
  // The combos each opened.
  for (const c of d.stats.combos) {
    const r = row(c.by);
    r.opened += 1;
    r.openDmg += c.dmg;
  }
  return {
    moves,
    rounds: d.stats.rounds.map((r) => Math.round(r.time * 10) / 10),
    stools: d.stats.stools ?? [0, 0], walls: 0, breaks: d.stats.breaks, throwTechs: d.stats.throwTechs, blocks: d.stats.blocks,
    combos: d.stats.combos.map((c) => ({ by: c.by, dmg: Math.round(c.dmg), hits: c.hits, keys: c.keys })),
    picks: bs.map((b) => b.log.picks),
    defense: { guards: d.stats.blocks[0] + d.stats.blocks[1], dodges: bs[0].log.dodges + bs[1].log.dodges, justs: d.stats.justs[0] + d.stats.justs[1], punishes: bs[0].log.punish + bs[1].log.punish, breaks: (bs[0].log.breaks ?? 0) + (bs[1].log.breaks ?? 0) },
  };
  function close(c) {
    const r = row(c.key);
    r.hits += c.hits ? 1 : 0;
    r.guarded += !c.hits && c.guarded ? 1 : 0;
    r.whiffs += !c.hits && !c.guarded ? 1 : 0;
    r.dmg += c.dmg;
    lastClosed[c.side] = c;
  }
}

// Many duels, merged.
export function merge(list) {
  const moves = {};
  const out = { duels: list.length, moves, rounds: [], stools: 0, combos: [], picks: {}, defense: {} };
  for (const r of list) {
    for (const [k, v] of Object.entries(r.moves)) {
      const m = (moves[k] ??= {});
      for (const [f, n] of Object.entries(v)) m[f] = (m[f] ?? 0) + n;
    }
    out.rounds.push(...r.rounds);
    out.stools += r.stools[0] + r.stools[1];
    out.combos.push(...r.combos);
    for (const p of r.picks) for (const [k, n] of Object.entries(p)) out.picks[k] = (out.picks[k] ?? 0) + n;
    for (const [k, n] of Object.entries(r.defense)) out.defense[k] = (out.defense[k] ?? 0) + n;
  }
  return out;
}

const me = fileURLToPath(import.meta.url);
if (process.argv[1] === me) {
  if (process.argv[2] === 'one') {
    const [from, to] = [Number(process.argv[3]), Number(process.argv[4])];
    const list = [];
    for (let s = from; s < to; s++) {
      list.push(runDuel(s));
    }
    process.send(merge(list));
  } else {
    const N = Number(process.argv[2] ?? 200);
    const P = Math.max(1, Math.min(N, cpus().length - 2));
    const parts = await Promise.all(Array.from({ length: P }, (_, i) => new Promise((done) => {
      const from = 1 + Math.floor((N * i) / P);
      const to = 1 + Math.floor((N * (i + 1)) / P);
      const c = fork(me, ['one', from, to]);
      c.on('message', done);
    })));
    const all = parts.reduce((acc, p) => {
      for (const [k, v] of Object.entries(p.moves)) {
        const m = (acc.moves[k] ??= {});
        for (const [f, n] of Object.entries(v)) m[f] = (m[f] ?? 0) + n;
      }
      acc.duels += p.duels;
      acc.rounds.push(...p.rounds);
      acc.stools += p.stools;
      acc.combos.push(...p.combos);
      for (const [k, n] of Object.entries(p.picks)) acc.picks[k] = (acc.picks[k] ?? 0) + n;
      for (const [k, n] of Object.entries(p.defense)) acc.defense[k] = (acc.defense[k] ?? 0) + n;
      return acc;
    }, { duels: 0, moves: {}, rounds: [], stools: 0, combos: [], picks: {}, defense: {} });
    if (process.argv.includes('--json')) console.log(JSON.stringify(all));
    else report(all);
  }
}

export function report(all) {
  const avg = (a) => a.reduce((s, x) => s + x, 0) / Math.max(1, a.length);
  console.log(`${all.duels} duels, ${all.rounds.length} rounds, avg round ${avg(all.rounds).toFixed(1)} s, footstools ${all.stools}`);
  const combos = all.combos;
  console.log(`combos ${combos.length}: avg ${avg(combos.map((c) => c.dmg)).toFixed(0)} dmg, ${avg(combos.map((c) => c.hits)).toFixed(1)} hits; biggest ${Math.max(...combos.map((c) => c.dmg))}`);
  console.log('move          uses   hit%  grd%  miss%  dmg/use  opened  open avg  punished%  punish avg  in-combo%');
  const rows = Object.entries(all.moves).sort((a, b) => b[1].uses - a[1].uses);
  const pct = (a, b) => (b ? ((100 * a) / b).toFixed(0) : '-').padStart(5);
  for (const [k, r] of rows) {
    const out = r.whiffs + r.guarded;
    console.log(`${k.padEnd(13)} ${String(r.uses).padStart(5)} ${pct(r.hits, r.uses)} ${pct(r.guarded, r.uses)} ${pct(r.whiffs, r.uses)}  ${(r.dmg / Math.max(1, r.uses)).toFixed(0).padStart(7)}  ${String(r.opened).padStart(6)}  ${(r.openDmg / Math.max(1, r.opened)).toFixed(0).padStart(8)}  ${pct(r.punished, out)}      ${(r.punishDmg / Math.max(1, r.punished)).toFixed(0).padStart(6)}  ${pct(r.inCombo, r.uses)}`);
  }
  console.log('neutral picks', JSON.stringify(all.picks));
  const per = (n) => (n / Math.max(1, all.rounds.length)).toFixed(1);
  console.log(`per round: guards ${per(all.defense.guards ?? 0)}, dodges ${per(all.defense.dodges ?? 0)}, just dodges ${per(all.defense.justs ?? 0)}, punishes ${per(all.defense.punishes ?? 0)}, breaks ${per(all.defense.breaks ?? 0)}, openings ${per(all.combos.length)}`);
}
