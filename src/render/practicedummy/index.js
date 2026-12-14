// The Practice Dummy (2026-12-14, for the job showcase film; the player: "make it vs a dummy"): Kuro's own
// dummy from the Practice Field (data/pieces/dummy_pot_1.js, a Mochi-fluff sack tied to a post with a cooking
// pot jammed on for a helmet), standing on a weighted foot so it rocks when it's hit. It's drawn from the very
// same painting as the dojo's, so it is the dojo's dummy, not a look-alike.
//   hit     it rocks back away from the blow on its foot and wobbles back up, overshooting a little (a heavy
//           blow rocks it further); the pot is loose on its head, so it lags behind the rock, tips the other
//           way and rattles back down onto the head; a big blow bounces it up off the head first.
//   still   a slow breath of a sway, as if the wind had it.
// It never walks, turns or strikes back (data/mobs.js practicedummy: speed 0, no moves).
import DUMMY from '../../data/pieces/dummy_pot_1.js';
import { paintMade } from '../roompieces/made.js';
import { inkOf } from '../roompieces/paint.js';
import { piece, drawPiece } from '../bossart/kit.js';
import { spring, kick } from '../mobs/rig.js';
import { E, R } from '../pixel.js';

const POT = new Set(['s9', 's10', 's11']);
const ink = DUMMY.ink ?? inkOf(DUMMY.main);
const part = (key, keep) => {
  const data = { ...DUMMY, shapes: DUMMY.shapes.filter((s) => keep(s.id)), contact: keep('s1') ? DUMMY.contact : null };
  const pts = data.shapes.flatMap((s) => s.pts ?? (s.e ? [[s.e.cx - s.e.rx, s.e.cy - s.e.ry], [s.e.cx + s.e.rx, s.e.cy + s.e.ry]] : []));
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const box = [Math.min(...xs, -13) - 3, Math.min(...ys) - 3, Math.max(...xs, 13) + 3, Math.max(...ys, 0) + 4];
  return piece(`practicedummy:${key}`, box, (P) => paintMade(P, data, { a: DUMMY.main }), { out: ink, lw: 1.1 });
};
const BODY = part('body', (id) => !POT.has(id));
const HELMET = part('pot', (id) => POT.has(id));
// Where the pot sits on the head (it tips about here), and how high the head is over the foot.
const POT_AT = [0, -46];

// The rock: an under-damped spring, so it swings back past upright once or twice before it settles.
const ROCK = { k: 70, c: 4.2, kick: 2.6, big: 4.2, max: 0.6 };
// The pot: looser, so it lags the rock and tips against it; `hop` lifts it off the head on a big blow.
const LID = { k: 120, c: 6, lag: 0.9, hop: -90 };

// (Its flat stand-in, where the game wants a plain sprite of it: the post, the sack and the pot.)
const still = () => ({ w: 34, h: 60, res: 3, shapes: [R(15, 16, 4, 44, '#9b7a5a'), E(17, 36, 10, 14, '#efe6d6'), E(17, 16, 7.5, 6.5, '#efe6d6'), E(17, 9, 9, 4, '#8e8a96')] });
const RIG = {
  w: 34,
  h: 60,
  draw(ctx, m, a) {
    const st = (a.mo.rig ??= {});
    const dt = a.dt ?? 0;
    // A blow (a new hit time): rock away from where it came from, harder for a heavy one.
    if (a.mo.hitT !== st._hit) {
      if (st._hit !== undefined && m.hp > 0) {
        const away = (m.knockVx ?? 0) < 0 ? -1 : 1;
        const big = Math.abs(m.knockVx ?? 0) > 110 || m.skid;
        kick(st, 'rock', away * (big ? ROCK.big : ROCK.kick));
        kick(st, 'pot', -away * (big ? ROCK.big : ROCK.kick) * LID.lag);
        if (big) kick(st, 'hop', LID.hop);
      }
      st._hit = a.mo.hitT;
    }
    // (the wind's slow sway at rest)
    const breath = Math.sin(a.t * 1.3 + (m.uid ?? 0)) * 0.025;
    const rock = Math.max(-ROCK.max, Math.min(ROCK.max, spring(st, 'rock', breath, ROCK.k, ROCK.c, dt)));
    const pot = spring(st, 'pot', 0, LID.k, LID.c, dt);
    const hop = Math.min(0, spring(st, 'hop', 0, LID.k * 1.4, LID.c * 1.6, dt));
    ctx.save();
    if (a.flip) ctx.scale(-1, 1);
    // (it rocks on the near or far edge of its foot, whichever way it tips, never through the floor)
    ctx.translate(rock > 0 ? 3 : -3, 0);
    ctx.rotate(rock);
    ctx.translate(rock > 0 ? -3 : 3, 0);
    drawPiece(ctx, BODY, 'line', a.flash ?? 0);
    drawPiece(ctx, BODY, 'fill', a.flash ?? 0);
    ctx.translate(POT_AT[0], POT_AT[1] + hop * 0.06);
    ctx.rotate(pot * 0.35);
    ctx.translate(-POT_AT[0], -POT_AT[1]);
    drawPiece(ctx, HELMET, 'line', a.flash ?? 0);
    drawPiece(ctx, HELMET, 'fill', a.flash ?? 0);
    ctx.restore();
  },
};
// (`ownEmotes`: a sack has no sweat drops, "?" or z's over its head; it draws none.)
export const PRACTICE_DUMMY_ART = { pad: 10, walk: 1, idle: 1, noHop: true, ownEmotes: true, draw: still, rig: RIG };
