// The cove you wake up in (remade 2026-12-01, docs/remakes/dawnlight-beach.md): a sandy cove with the sea at its
// west end and a cliff on its east. Your boat lies where the tide left it; Kuro camps at the cliff's foot; a rope
// and two rock shelves climb the cliff face to the lookout on top, where the way on to the Practice Field starts.
// Each tutorial lesson meets you in its order, west to east: walk, hop onto the driftwood, climb the rope, talk.
export default {
  id: 'dawnbeach', name: 'Dawnlight Beach', theme: 'harbor', town: 'sprout', amb: 'beach',
  width: 1500, height: 760, groundY: 680,
  // (what's underfoot (audio/listen.js groundOf): sand on the beach, grass on the cliff top, rock on its ledges, wood on the jetty)
  underfoot: { floor: [[1120, 1500, 'grass'], 'sand'], ledge: 'stone' },
  look: { sky: ['#ffc9a8', '#ffe6cc', '#fff6e6'], far: '#ffd9c2', mid: '#ffe8c4', midTrim: '#f2cfa0', light: 'morning', skyline: 'opensea', islands: 'shelf', material: 'sand',
    // A beach's own things on the sand (pebbles, rocks, dune grass), not the harbour's lamps and alley cats.
    props: ['pebble', 'rock', 'reed', 'pebble', 'rock'] },
  // The sand runs down into the sea at the west end, where the old jetty reaches out; the cliff rises at 1120.
  // (a low dune to hop onto for the jump lesson: part of the ground, not a ledge in the air)
  terrain: [[0, 756], [150, 756], [270, 680], [560, 680], [580, 640], [660, 640], [680, 680], [1120, 680], [1120, 380], [1500, 380]],
  water: [{ x1: 0, x2: 272, y: 692, kind: 'sea', sunk: false, open: [0, 272] }],
  // Soft sand on the beach, layered sandstone from the cliff on.
  grounds: [{ from: 0, material: 'sand' }, { from: 1120, material: 'canyon' }],
  platforms: [
    { x: 96, y: 674, w: 176, style: 'planks', walkOn: true },
    // Two rock shelves stepping up the cliff face, each a jump above the last, then the top.
    { x: 1000, y: 540, w: 116, root: 'right' },
    { x: 1040, y: 460, w: 76, root: 'right' },
  ],
  // The rope up the cliff's foot to the first shelf (the rope lesson, by Kuro's camp).
  ropes: [{ x: 1020, top: 540, bottom: 680 }],
  portals: [
    { id: 'start', x: 330, y: 680, hidden: true },
    { id: 'east', x: 1450, y: 380, to: 'trainfield', toPortal: 'west', label: 'Practice Field' },
  ],
  npcs: [{ id: 'kuro', x: 880 }],
  deco: [],
  spawns: [],
};
