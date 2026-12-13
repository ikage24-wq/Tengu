// The Practice Field (remade 2026-12-01, docs/remakes/practice-field.md): a rolling meadow round one huge blossom
// tree with a rope swing. Kuro keeps his homemade dojo in its shade (a driftwood gate, a dummy with a pot for a
// helmet, a target nobody has hit); the Honeypaws play on the open meadow east of it, the floor clear to fight on.
export default {
  id: 'trainfield', name: 'Practice Field', theme: 'meadow', town: 'sprout',
  width: 1600, height: 560, groundY: 480,
  look: { sky: ['#ffc6dd', '#ffe3d8', '#fff6e6'], far: '#f3d3e8', mid: '#bfe8b8', midTrim: '#8fd39a', light: 'morning', edges: 'flowers', material: 'meadow', props: ['flower', 'tulip', 'tuft'] },
  // (a gentle rise where the tree stands, walked over, never jumped)
  terrain: [[0, 480], [300, 480], [420, 470], [520, 463], [640, 463], [740, 470], [860, 480], [1600, 480]],
  platforms: [],
  ropes: [],
  portals: [
    { id: 'west', x: 40, y: 480, to: 'dawnbeach', toPortal: 'east' },
    { id: 'east', x: 1550, y: 480, to: 'dock', toPortal: 'west', label: 'Sunny Dock' },
  ],
  npcs: [{ id: 'kuro', x: 545 }],
  deco: [],
  spawns: [{ mob: 'puffle', x: 990, y: 480 }, { mob: 'puffle', x: 1130, y: 480 }, { mob: 'puffle', x: 1270, y: 480 }, { mob: 'puffle', x: 1400, y: 480 }],
};
