// The cove you wake up in (redesigned and repainted 2026-12-15, docs/remakes/dawnlight-beach.md; painted:
// render/dawnbeach/, `painted: 'dawnbeach'`). West to east: the sea and what's left of a jetty; your boat, thrown up on
// the sand and bursting with pink Mochi fluff (its deck is a ledge, the fluff on it throws you up to the mast); the dune
// to hop; the crabs' castle, roofed with your fluff; a tide pool; Kuro's camp; the headland, with a glowing grotto
// through its foot. Two ways up: the rope and the shelves outside, or the old net ladder out of the grotto's skylight.
// On top, the lookout, the gulls, and the way on to the Practice Field.
// Each tutorial lesson meets you in its order, west to east: walk, hop, climb the rope, talk.
export default {
  id: 'dawnbeach', name: 'Dawnlight Beach', theme: 'harbor', town: 'sprout', amb: 'beach',
  width: 2400, height: 900, groundY: 800,
  // (what's underfoot (audio/listen.js groundOf): sand on the beach, rock in the grotto and on the headland, wood on the rest)
  underfoot: { floor: [[1790, 2400, 'stone'], 'sand'], shelf: 'stone', headland: 'grass', deck: 'wood', nest: 'wood', jetty: 'wood', lookout: 'wood' },
  look: { painted: 'dawnbeach', floor: 'painted', ropes: 'painted', props: [], edges: null, drift: false, rainbow: 0, critters: [], noAmbient: true, noFace: true, clouds: false, light: 'morning', plant: true, sky: ['#8fb8ec', '#ffd2b4', '#fff0cc'], far: '#e8c8d8', mid: '#f8dcc0', midTrim: '#f2cfa0', material: 'sand' },
  // The sand runs down into the sea at the west end; the dune; the tide pool's dip; the grotto's pool. Every slope easy
  // enough to run over without a thought (the player, 2026-12-16, of the old steep dune: "hard to run on this part").
  terrain: [[0, 880], [190, 880], [384, 800], [872, 800], [896, 793], [930, 772], [954, 764], [1028, 764], [1050, 771], [1078, 792], [1098, 800], [1250, 800], [1284, 818], [1358, 818], [1392, 800], [1980, 800], [2022, 826], [2112, 826], [2152, 800], [2400, 800]],
  water: [
    { x1: 0, x2: 372, y: 808, kind: 'sea', sunk: false, open: [0, 372] },
    { x1: 1256, x2: 1386, y: 804, kind: 'tide', sunk: false, open: [1256, 1386] },
    { x1: 1986, x2: 2146, y: 805, kind: 'grotto', sunk: false, open: [1986, 2146] },
  ],
  platforms: [
    { x: 116, y: 792, w: 236, walkOn: true, bare: true, art: 'jetty' },
    // the boat's deck, and the crow's nest at the head of its leaning mast
    { x: 628, y: 744, w: 132, bare: true, art: 'deck' },
    { x: 736, y: 590, w: 62, bare: true, art: 'nest' },
    // the headland: two shelves up its face, its top, and the lookout's floor
    { x: 1690, y: 650, w: 112, bare: true, art: 'shelf' },
    { x: 1712, y: 568, w: 90, bare: true, art: 'shelf' },
    { x: 1790, y: 488, w: 610, bare: true, art: 'headland' },
    { x: 1860, y: 396, w: 120, bare: true, art: 'lookout' },
  ],
  ropes: [
    // the rope up to the first shelf (the rope lesson, by Kuro's camp); the old net out of the grotto; the lookout's ladder
    { x: 1726, top: 650, bottom: 800 },
    { x: 2226, top: 488, bottom: 800 },
    { x: 1906, top: 396, bottom: 488, ladder: true },
  ],
  // The fluff heaped on the deck is as good as a bed to jump on: it throws you up to the crow's nest.
  springs: [{ x: 716, y: 744, up: 186, kind: 'painted' }],
  // What stands on the beach (render/dawnbeach/layout.js reads it), each a thing the studio's Layout tool picks and drags.
  scenery: [
    { kind: 'boat', x: 690 },
    { kind: 'castle', x: 1164 },
    { kind: 'camp', x: 1545 },
    { kind: 'tally', x: 1452 },
    { kind: 'turtle', x: 2300 },
    { kind: 'windsock', x: 1830, y: 488 },
    { kind: 'post', x: 2170, y: 488 },
    { kind: 'log', x: 989 },
    // the palms: how tall, how far they lean, the size of their crowns (`back`: behind the sand; `hang`: the hammock's two)
    { kind: 'palm', x: 452, h: 118, lean: -46, s: 0.94, back: true },
    { kind: 'palm', x: 866, h: 92, lean: 18, s: 0.78, back: true },
    { kind: 'palm', x: 994, h: 112, lean: 34, s: 0.96, coco: 3 },
    { kind: 'palm', x: 1400, h: 104, lean: -24, s: 0.84, back: true },
    { kind: 'palm', x: 1568, h: 122, lean: -20, s: 0.98, coco: 3, hang: true },
    { kind: 'palm', x: 1659, h: 94, lean: -18, s: 0.82, coco: 2, hang: true },
  ],
  portals: [
    { id: 'start', x: 500, y: 800, hidden: true },
    { id: 'east', x: 2336, y: 488, to: 'trainfield', toPortal: 'west', label: 'Practice Field', way: true, signed: true, labelAt: 116, wipe: ['#ffd0e0', '#e8fff2'], art: { kind: 'ribs', light: '#d8ffc8' } },
  ],
  npcs: [{ id: 'kuro', x: 1606 }],
  deco: [],
  // Night light: Kuro's fire, his shell lantern, the grotto's pool, the crabs' windows, the lookout's lamp.
  lamps: [{ x: 1522, y: 776, c: '#ffc070' }, { x: 2066, y: 780, c: '#8ffff0' }, { x: 1164, y: 760, c: '#ffd890' }, { x: 1968, y: 372, c: '#ffd890' }],
  spawns: [],
};
