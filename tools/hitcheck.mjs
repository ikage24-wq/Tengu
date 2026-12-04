// The hit box check (2026-12-03, the player: "please polish the hitboxes they seem horrible, make a
// check for hitboxes"). For every Warrior blow: where the drawn blade really sweeps through the
// frames of its cut (strikePose, as the game draws it: the floor rule, the lunge, the lean, all of
// it), against the box the blow really hits with (world/combat.js hitBox). Prints each blow's box,
// the blade's sweep, and how far the box runs past it (phantom reach: a hit where nothing was
// drawn) or falls short of it (a blade that passes through them and hits nothing).
//   node tools/hitcheck.mjs          the table, worst first
//   node tools/hitcheck.mjs --json   the numbers (tests/hitbox.test.js uses sweepOf/boxOf)
//   node tools/hitcheck.mjs --write  fits every blow's box to its blade (src/world/hitboxes.js):
//                                    run it after redrawing a move or retiming its blow.
import { writeFileSync } from 'node:fs';
import { strikePose } from '../src/render/hero.js';
import { WR_KIT } from '../src/world/melee.js';
import { createCharacter, wornGear } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';

// The fighter's body (world/physics.js): her middle is H/2 up from her feet.
export const BODY = { w: 22, h: 46 };
// How far before and after the blow's frame the blade is traced: the cut's last frames and the
// first of its follow-through (the smear drawn on the blow covers that stretch).
export const TRACE = { before: 3, after: 2 };
// How much the box gives past the drawn blade: a little, as the fighting games' boxes do (they
// sit on the weapon and a few pixels round it), so a blade that grazes them hits.
export const MARGIN = { x: 6, y: 8 };
// The air moves: no floor under them, so the floor rule doesn't lift their blades.
export const AIR = new Set(['nair', 'air1', 'air2', 'fair', 'bair', 'uair', 'dair', 'wrcrash', 'wrcrashair', 'wrpetal', 'wrcomet', 'wrskylark', 'wrhookair']);

const c = createCharacter('W', {});
c.equipment.weapon = makeEquip('sword_0', {});
const gear = wornGear(c);

// A blow's box, in offsets from her feet facing right (x forward, y up negative): world/combat.js hitBox.
export function boxOf(s) {
  const mid = -BODY.h / 2;
  if (s.around) return { x0: -s.reach, x1: s.reach, y0: mid - s.h / 2 + (s.dy ?? 0), y1: mid + s.h / 2 + (s.dy ?? 0) };
  // (`rear`: how far it runs back behind her, 6 px unless the blade goes further back: the up-cuts'
  // big sword sweeping on over her head, 2026-12-04.)
  const rear = s.rear ?? 6;
  return { x0: -rear, x1: s.reach - rear, y0: mid - s.h / 2 + (s.dy ?? 0), y1: mid + s.h / 2 + (s.dy ?? 0) };
}

// The blade's sweep through the blow's cut: the box around every point along it (hand to tip),
// frame by frame. The frames as the game plays them (a basic move at 0.9 of its length).
export function sweepOf(key, st, s) {
  // (A skill plays at its written length; her own moves, basic attacks, at 0.9 of it: world/melee.js playStep.)
  const dur = st.dur * (key.startsWith('wr') ? 1 : 0.9);
  const frames = dur * 60;
  const hit = st.strikes.find((x) => !x.onLand)?.at;
  const out = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, n: 0, back: 0 };
  // (A blow that lands as she touches down (the plunge, Crash Down): the blade as she comes down,
  // the last of the dive.)
  const at = s.onLand ? 1 : s.at;
  for (let f = -TRACE.before; f <= TRACE.after; f += 0.25) {
    const p = Math.max(0, Math.min(1, at + f / frames));
    const pose = strikePose(c.appearance, gear, st.move, p, dur, 1, 1, { hit, aloft: AIR.has(key) || Boolean(s.onLand), fin: Boolean(st.finisher) });
    if (!pose) continue;
    for (let k = 0; k <= 4; k++) {
      const x = pose.hand[0] + (pose.tip[0] - pose.hand[0]) * (k / 4);
      const y = pose.hand[1] + (pose.tip[1] - pose.hand[1]) * (k / 4);
      out.x0 = Math.min(out.x0, x);
      out.x1 = Math.max(out.x1, x);
      out.y0 = Math.min(out.y0, y);
      out.y1 = Math.max(out.y1, y);
      // (How far behind her the blade is at the blow itself: the wind-up behind her never counts.)
      if (Math.abs(f) < 0.01) out.back = Math.max(out.back, -x);
    }
    out.n++;
  }
  return out.n ? out : null;
}

// Every blade blow of her kit with its box, sweep and misfit (px): `over` how far the box reaches
// past the blade forward, `short` how far the blade reaches past the box, `tall`/`low` how far the
// box runs above/below the blade's sweep.
export function report() {
  const rows = [];
  for (const [key, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes) continue;
    st.strikes.forEach((s, i) => {
      if (s.shot || !s.reach) return;
      const box = boxOf(s);
      const sw = sweepOf(key, st, s);
      if (!sw) return;
      const front = s.around ? Math.max(sw.x1, -sw.x0) : sw.x1;
      rows.push({
        land: Boolean(s.onLand),
        key, i, move: st.move, reach: s.reach, h: s.h, dy: s.dy ?? 0, around: Boolean(s.around), box, sweep: sw,
        over: Math.round((s.around ? box.x1 : box.x1) - front),
        short: Math.round(Math.max(0, front - box.x1)),
        tall: Math.round(sw.y0 - box.y0),
        low: Math.round(box.y1 - sw.y1),
      });
    });
  }
  return rows;
}

// The box fitted to a blow's sweep: its front edge MARGIN.x past the blade's furthest reach (never
// short of a body's width ahead of her), its top and bottom MARGIN.y past the blade's. As the
// strike's own numbers: [reach, h, dy] (world/combat.js hitBox).
// (A blow all round her, a landing's: as far each way as the blade goes either way, and never
// less than a body and a bit, so landing right beside them hits.)
export function fitted(sw, around = false) {
  if (around) {
    const r = Math.max(Math.max(sw.x1, -sw.x0) + MARGIN.x, BODY.w + 6);
    const y0 = sw.y0 - MARGIN.y;
    const y1 = sw.y1 + MARGIN.y;
    return [Math.round(r), Math.round(y1 - y0), Math.round((y0 + y1) / 2 + BODY.h / 2)];
  }
  const x1 = Math.max(sw.x1 + MARGIN.x, BODY.w);
  const y0 = sw.y0 - MARGIN.y;
  const y1 = sw.y1 + MARGIN.y;
  // (Back behind her only as far as the blade goes there, when that's more than the usual 6 px.)
  const rear = Math.max(6, Math.round(sw.back ?? 0));
  const box = [Math.round(x1 + rear), Math.round(y1 - y0), Math.round((y0 + y1) / 2 + BODY.h / 2)];
  return rear > 6 ? [...box, rear] : box;
}

if (import.meta.url === `file:///${process.argv[1].replace(/\\/g, '/')}`) {
  const rows = report();
  if (process.argv.includes('--write')) {
    const lines = rows.map((w) => `  '${w.key}${w.i ? `#${w.i}` : ''}': [${fitted(w.sweep, w.around).join(', ')}],`);
    const head = `// Every Warrior blade blow's hit box, fitted to where its blade is drawn through the cut (written
// by tools/hitcheck.mjs --write, 2026-12-03, the player: "please polish the hitboxes they seem
// horrible"). [reach, h, dy, rear?] as the strike's own (world/combat.js hitBox); world/melee.js puts them
// on the blows. Don't edit by hand: redraw or retime a move, then run the tool again.
// tests/hitbox.test.js fails when a drawing and its box drift apart.
export const HITBOXES = {
`;
    writeFileSync(new URL('../src/world/hitboxes.js', import.meta.url), `${head}${lines.join('\n')}\n};\n`);
    console.log(`wrote ${lines.length} boxes`);
  } else if (process.argv.includes('--json')) console.log(JSON.stringify(rows));
  else {
    rows.sort((a, b) => Math.max(b.over, b.tall, b.low, b.short * 3) - Math.max(a.over, a.tall, a.low, a.short * 3));
    console.log('blow            box x / y              blade x / y            over  short  tall  low');
    const r = (v) => String(Math.round(v)).padStart(4);
    for (const w of rows) console.log(`${(w.key + (w.i ? `#${w.i}` : '')).padEnd(15)} ${r(w.box.x0)}..${r(w.box.x1)} / ${r(w.box.y0)}..${r(w.box.y1)}   ${r(w.sweep.x0)}..${r(w.sweep.x1)} / ${r(w.sweep.y0)}..${r(w.sweep.y1)}   ${r(w.over)}  ${r(w.short)}  ${r(w.tall)} ${r(w.low)}`);
  }
}
