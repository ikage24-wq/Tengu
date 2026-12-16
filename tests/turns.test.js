// Turning round is a real turn, never a flip (2026-12-09, the player on the Snow Girl walking one way then the
// other: "don't make anything insta turn... make it a check"; then, of a turn that squeezed her thin and mirrored
// her: "the turn is horrible it just flips it"; picked: a turn through a front view, "and make strict rules and
// checks so it never happens again").
//
// The rig's `turn` (render/mobs/rig.js) runs `a.turnF`, 0 seen from the side to 1 facing us and back, and changes
// the drawing's mirror (`a.turnSx`) only in the middle, where the monster's own pose and painter have brought it
// round to face us, so the two sides look alike. Every monster made from now on (a folder of its own with a base.js
// copy, not in BEFORE) is drawn standing, and again walking, facing one way, then told to face the other, at 60
// frames a second, and:
//  - it takes at least MIN_TURN seconds, and really comes round to face us (turnF reaches 1);
//  - it's never squeezed: its pieces keep at least SQUEEZE of their width all the way round;
//  - its drawing changes sides only while it faces us (turnF at least FRONT);
//  - and that frame is seamless: its pieces move less than SEAM of how far an instant flip would throw them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { installFakeScreen, fakeCanvas } = await import('./support/fake-screen.js');
installFakeScreen();
const { ARTS } = await import('../src/render/mobs/index.js');
const { MOBS } = await import('../src/data/mobs.js');
const { PIECE_LOG } = await import('../src/render/bossart/kit.js');

const RENDER = fileURLToPath(new URL('../src/render/', import.meta.url));
// (the monsters on base copies made before this check, 2026-12-09: they still flip at once)
// (and the Moon Moth Bellringer, 2026-12-14, on the player's word: "they dont need front view fine the cheapest fastest
// way to do it": the field-monster replacements may flip at once; and 2026-12-16, "Don't do front view for monsters":
// every monster made from now on goes here too)
const BEFORE = new Set(['lamiamanager', 'lamiastaff', 'lamiatrainee', 'ophidia', 'saunalamia', 'bellmoth', 'matchagoat', 'whiskspider', 'prismscorp', 'teamerkid', 'nightoctopus', 'cometfoal', 'moonduck', 'trufflepup', 'mushjelly', 'prunecrab', 'dreamspider', 'magpie', 'bookworm']);
// (made the same day, before the front-view turn: still to be given theirs; listed, never quietly skipped)
const PENDING = new Set(['yeticub']);
const MIN_TURN = 0.3;
const SQUEEZE = 0.85;
const FRONT = 0.95;
const SEAM = 0.2;

// (new monsters built on their own copy of the dressed rig (rig.js, not base.js), named here as they get their turn)
const RIG_COPIES = ['fubuki', 'yukionna', 'snowgirl', 'nimbelle'];
const NEW = [...readdirSync(RENDER).filter((d) => existsSync(join(RENDER, d, 'base.js')) && !BEFORE.has(d)), ...RIG_COPIES];

// (a piece's kind, its side left out: the near and far locks, hands, legs swap places as the drawing changes sides,
// and that's no jump)
const kindOf = (key) => key.replace(/(^|[:_-])(N|F|near|far)(?=$|[:_-])/g, '$1*');
// (how far a set of pieces is from another: each to the nearest piece of its kind there, on average)
function apart(A, B) {
  const d = [];
  for (const p of A) {
    let best = Infinity;
    for (const q of B) if (q.kind === p.kind) best = Math.min(best, Math.hypot(p.x - q.x, p.y - q.y));
    if (best < Infinity) d.push(best);
  }
  return d.reduce((s, v) => s + v, 0) / Math.max(1, d.length);
}
const median = (v) => [...v].sort((p, q) => p - q)[Math.floor(v.length / 2)] ?? 0;

// Each frame: where each piece is drawn (keyed by its name and how many of that name came before), how wide.
function frames(id, walking = false) {
  const def = MOBS[id];
  const m = { def, hp: def.hp, uid: 1, x: 0, y: 0, dir: 1, state: 'idle', attackAt: -99, gloatAt: -99, aggroUntil: 0, odo: 0, flash: 0, phase: 0, restUntil: 0 };
  const mo = {};
  const out = [];
  for (let i = 0; i < 150; i++) {
    const t = 0.5 + i / 60;
    if (i === 60) m.dir = -1;
    if (walking) {
      m.state = 'walk';
      m.x += m.dir * (def.speed ?? 30) / 60;
      m.odo += (def.speed ?? 30) / 60;
    }
    const a = { t, now: t, dt: 1 / 60, mood: 'calm', moving: walking, mo, hurtAgo: 9, flip: m.dir < 0, flash: 0, alpha: 1 };
    PIECE_LOG.list = [];
    PIECE_LOG.on = true;
    ARTS[def.art].rig.draw(fakeCanvas(300, 300).getContext('2d'), m, a);
    PIECE_LOG.on = false;
    const seen = {};
    const pcs = new Map();
    for (const { pc, m: T } of PIECE_LOG.list) {
      const n = (seen[pc.key] = (seen[pc.key] ?? 0) + 1);
      const [x0, y0, x1, y1] = pc.box;
      const cx = (x0 + x1) / 2;
      const cy = (y0 + y1) / 2;
      pcs.set(`${pc.key}#${n}`, { kind: kindOf(pc.key), x: T.a * cx + T.c * cy + T.e, y: T.b * cx + T.d * cy + T.f, det: T.a * T.d - T.b * T.c });
    }
    out.push({ t, f: a.turnF ?? 0, sx: a.turnSx ?? (a.flip ? -1 : 1), pcs });
  }
  return out;
}

test('every monster made from now on turns round through a front view: never squeezed, never flipped', () => {
  assert.ok(NEW.length, 'no monsters to check');
  for (const dir of NEW) {
    const ids = Object.keys(MOBS).filter((k) => MOBS[k].art === dir);
    assert.ok(ids.length, `${dir}: no monster drawn by it`);
    if (PENDING.has(dir)) {
      console.log(`# ${dir}: still turns round by flipping (PENDING): give it its front-view turn`);
      continue;
    }
    for (const [id, walking] of ids.flatMap((k) => [[k, false], [k, true]])) {
      const F = frames(id, walking);
      const how = walking ? 'walking' : 'standing';
      const ref = F[59];
      assert.ok(ref.pcs.size > 3, `${id}: too few pieces drawn to judge its turn`);
      // how long, and does it come round to face us
      const turning = F.filter((q) => q.f > 0.001);
      const took = turning.length / 60;
      assert.ok(took >= MIN_TURN, `${id} (${how}): turns round in ${took.toFixed(2)} s: at least ${MIN_TURN} s (its rig's \`turn\`, and its pose answering a.turnF)`);
      assert.ok(Math.max(...F.map((q) => q.f)) >= 0.999, `${id} (${how}): never comes round to face us (a.turnF never reaches 1)`);
      // never squeezed, and which way it's drawn
      let swap = -1;
      for (let i = 60; i < F.length; i++) {
        const w = [];
        let neg = 0;
        for (const [k, p] of F[i].pcs) {
          const r = ref.pcs.get(k);
          if (!r || !r.det) continue;
          w.push(Math.abs(p.det / r.det));
          if (p.det / r.det < 0) neg++;
        }
        const wide = median(w);
        assert.ok(wide >= SQUEEZE, `${id} (${how}): squeezed to ${(wide * 100).toFixed(0)}% of its width ${((i - 60) / 60).toFixed(2)} s into its turn (at least ${SQUEEZE * 100}%): turn it through a front view instead`);
        // (the frame its drawing changes sides: most of its pieces mirrored, or the rig's own side changing, for a
        // monster whose pieces are drawn the same way round both ways (Lady Fubuki's head, drawn facing us))
        if (swap < 0 && (neg > w.length / 2 || F[i].sx !== ref.sx)) swap = i;
      }
      assert.ok(swap > 0, `${id} (${how}): its drawing never changed sides`);
      const [b, c] = [F[swap - 1], F[swap]];
      assert.ok(b.f >= FRONT && c.f >= FRONT, `${id} (${how}): its drawing changes sides while seen from the side (turnF ${b.f.toFixed(2)}): only while it faces us`);
      // seamless: how far its pieces move at the change, against how far an instant flip throws them
      const J = apart([...c.pcs.values()], [...b.pcs.values()]);
      const R = [...ref.pcs.values()];
      const Fl = apart(R.map((p) => ({ ...p, x: -p.x })), R);
      console.log(`# ${id} ${how}: turn ${took.toFixed(2)} s; sides change at turnF ${b.f.toFixed(2)}; pieces move ${J.toFixed(2)} px there, an instant flip ${Fl.toFixed(2)} px (${((J / Fl) * 100).toFixed(0)}%)`);
      assert.ok(J <= SEAM * Fl, `${id} (${how}): the frame its drawing changes sides jumps ${((J / Fl) * 100).toFixed(0)}% as far as an instant flip (at most ${SEAM * 100}%): bring its face, front edges, hands and feet round to face us first`);
    }
  }
});
