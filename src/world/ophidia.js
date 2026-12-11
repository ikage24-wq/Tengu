// Madame Ophidia's fight (2026-12-08): the head of the Lamia clan, the Proprietress, Serpent Springs' field boss on the
// Grand Bath (the roof). Run by world/story.js like the Grand Kettle's: a set rotation of named casts, each shown on
// her cast bar while she performs it, its telegraph laid on the floor as it starts, landing as it ends; three phases at
// her health marks, each adding to the last. Every telegraph is drawn whole in her own look (render/ophidia/looks.js);
// her rig acts out each cast (m.castPose, render/ophidia/moves.js).
//
// She runs the bathhouse (and doesn't pay rent: the clan holds that they ARE the rent), and the roof bath is hers, so
// her fight is the bathhouse turned on you:
//   intro    Residents Only: she rises from the bath, fans herself, laughs at you (her entrance; nothing lands)
//   phase 1  Steam Fan        one great sweep of her fan, a bank of steam rolling out at you (get behind her)
//            Coil Throw       her whole tail whipped round her (out of her reach)
//            Geyser Call      the springs answer her: geysers under you and either side (step off)
//   phase 2  (two thirds down: "Residents ONLY!")
//            Overflow         the bath comes over its edge across the whole roof (jump, or a ledge)
//            Hot Towel        a rolled hot towel sent after you (it follows you, then drops: step away late)
//   phase 3  (a third left: "This is OUR bathhouse!")
//            Rent's Due       a wave of gold off her: nowhere to hide from it (heal through it)
//            Coiled Embrace   her coils sweep in from both sides; only right up close to her is safe (get close!)
// Damage is a share (`k`) of her own `damage`.

// A lane from her toward the hero, `w` long.
function lane(q, p, w) {
  const dir = Math.sign(p.x - q.x) || 1;
  return { kind: 'lane', x: dir > 0 ? q.x : q.x - w, w, flow: dir };
}
export const OPH_HOLD = { ophSteam: 0.9, ophCoil: 0.8, ophGeyser: 1, ophFlood: 1.1, ophTowel: 0.7, ophRent: 1, ophEmbrace: 1.1 };
const z = (look, o) => ({ look, hold: OPH_HOLD[look], ...o });

const STEPS = {
  steamfan: { id: 'steamfan', name: 'Steam Fan', sub: 'Get behind her!', dur: 2.4, after: 1.6, make: (q, p) => [z('ophSteam', { ...lane(q, p, 380), k: 0.9 })] },
  coilthrow: { id: 'coilthrow', name: 'Coil Throw', sub: 'Out of her reach!', dur: 2.2, after: 1.6, make: (q) => [z('ophCoil', { kind: 'circle', x: q.x, w: 250, high: true, k: 1 })] },
  geyser: { id: 'geyser', name: 'Geyser Call', sub: 'Step off the bubbles!', dur: 2.2, after: 1.6, make: (q, p) => [-140, 0, 140].map((d, i) => z('ophGeyser', { kind: 'pillar', x: p.x + d, w: 58, k: 0.8, i })) },
  overflow: { id: 'overflow', name: 'Overflow', sub: 'Jump, or get up on a ledge!', dur: 2.6, after: 1.8, make: () => [z('ophFlood', { kind: 'floor', k: 1 })] },
  towel: { id: 'towel', name: 'Hot Towel', sub: 'It follows you. Step away late!', dur: 2.4, after: 1.6, make: (q, p) => [z('ophTowel', { kind: 'mark', follow: true, lock: 0.65, x: p.x, w: 72, k: 1.1 })] },
  rent: { id: 'rent', name: "Rent's Due", sub: 'Brace yourself! Heal up!', dur: 3, after: 2, make: (q) => [z('ophRent', { kind: 'raid', x: q.x, k: 0.6 })] },
  embrace: {
    id: 'embrace', name: 'Coiled Embrace', sub: 'Get close to her!', dur: 3, after: 2,
    make: (q) => [z('ophEmbrace', { kind: 'lane', x: q.x - 640, w: 570, k: 1.2, side: -1 }), z('ophEmbrace', { kind: 'lane', x: q.x + 70, w: 570, k: 1.2, side: 1 })],
  },
};

export const OPHIDIA = {
  color: '#a8244a', light: '#fff0c4',
  damage: 300,
  moves: [],
  adds: { at: [], mob: null },
  rotation: {
    intro: { id: 'entrance', name: 'Residents Only', sub: 'She takes her time.', dur: 3.4, after: 1.2, pose: 'entrance' },
    phases: [
      { at: 1, list: [STEPS.steamfan, STEPS.coilthrow, STEPS.geyser, STEPS.steamfan] },
      { at: 0.66, line: 'Residents ONLY!', lineSub: 'And you, dear, are not a resident.', list: [STEPS.overflow, STEPS.steamfan, STEPS.towel, STEPS.coilthrow, STEPS.geyser] },
      { at: 0.33, line: 'This is OUR bathhouse!', lineSub: 'Rent? We ARE the rent.', list: [STEPS.rent, STEPS.embrace, STEPS.towel, STEPS.overflow, STEPS.steamfan, STEPS.geyser] },
    ],
  },
};
