// The swing check (2026-12-03, the player: "I dont feel like the sword is even swinging just
// stabbing"). Every Warrior cut lands mid-arc: its blade still turning through them on the frames
// after the blow (the follow-through), never stopped dead on the blow and left pointing at them,
// which reads as a stab. The blade's angle as the game draws it (strikePose: the floor rule, the
// lean, the re-timing, all of it) at the blow and the five frames after.
import test from 'node:test';
import assert from 'node:assert/strict';
import { strikePose } from '../src/render/hero.js';
import { WR_KIT } from '../src/world/melee.js';
import { createCharacter, wornGear } from '../src/core/character.js';
import { makeEquip } from '../src/core/items.js';
import { AIR } from '../tools/hitcheck.mjs';

// Blows meant to stop on the blow: the thrusts and stabs (point first), the shoulder bump, the
// slams into the floor, the Comet Dive's point-first dive, the low cross cut at her shins (no room
// under her chest-high hand for the blade to go lower), and the rising cuts that strike at the top
// of their arc (they've already swept up through them).
const STOPS = new Set(['wrthrust', 'wrtwinstab', 'wrbump', 'wrpogo', 'wrfloorstab', 'wrquake', 'wrcomet', 'wrlowx', 'wrascend', 'wrrising', 'wrhook', 'wrhookair']);
// How far the blade must turn on past the blow within five frames (degrees).
const ON_PAST = 20;

const c = createCharacter('W', {});
c.equipment.weapon = makeEquip('sword_0', {});
const gear = wornGear(c);

test('every Warrior cut carries on through them after the blow, never stopping dead on it like a stab', () => {
  const bad = [];
  let n = 0;
  for (const [key, st] of Object.entries(WR_KIT())) {
    if (!st?.strikes || STOPS.has(st.move)) continue;
    const dur = st.dur * (key.startsWith('wr') ? 1 : 0.9);
    const frames = dur * 60;
    const hit = st.strikes.find((x) => !x.onLand)?.at;
    st.strikes.forEach((s, i) => {
      if (!s.reach || s.shot || s.onLand) return;
      const ang = (f) => {
        const pose = strikePose(c.appearance, gear, st.move, Math.min(1, s.at + f / frames), dur, 1, 1, { hit, aloft: AIR.has(key), fin: Boolean(st.finisher) });
        return (Math.atan2(pose.tip[1] - pose.hand[1], pose.tip[0] - pose.hand[0]) * 180) / Math.PI;
      };
      const a0 = ang(0);
      let most = 0;
      for (let f = 1; f <= 5; f++) {
        let d = ang(f) - a0;
        while (d > 180) d -= 360;
        while (d < -180) d += 360;
        most = Math.max(most, Math.abs(d));
      }
      n++;
      if (most < ON_PAST) bad.push(`${key}${i ? `#${i}` : ''} (${st.move}): the blade turns only ${Math.round(most)} degrees after the blow`);
    });
  }
  assert.ok(n >= 25, `${n} cuts checked`);
  assert.deepEqual(bad, [], 'land it earlier in the cut (render/moves.js CONTACT_LEAD) or draw the follow-through');
});
