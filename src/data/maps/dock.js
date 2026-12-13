// Sunny Dock (remade 2026-12-01, docs/remakes/sunny-dock.md): the becalmed bay. A timber quay from the door on; little sailboats sit along it with their sails hanging slack (the wind hasn't blown in weeks), so the paddle
// ferry, which needs none, is the only boat going anywhere. The lighthouse stands at the quay's end; Kuro sees you
// off, and as you leave he feels the first breeze (isle_farewell).
export default {
  id: 'dock', name: 'Sunny Dock', theme: 'harbor', town: 'sprout', amb: 'dock',
  width: 1300, height: 560, groundY: 480,
  // (the open sea on the horizon all along, so the quay's water has sea behind the meadow to meet)
  look: { islands: 'planks', material: 'dockwood', skyline: 'opensea' },
  // (the quay all the way from the door: the meadow is left behind on the Practice Field)
  terrain: [[0, 480], [1300, 480]],
  platforms: [],
  ropes: [],
  portals: [
    { id: 'west', x: 40, y: 480, to: 'trainfield', toPortal: 'east' },
    // (One way, as meant: the tutorial island is left once and for all.)
    { id: 'boat', x: 1040, y: 480, to: 'sprout', toPortal: 'start', label: 'Boat to Sprout Village', oneWay: true },
  ],
  npcs: [{ id: 'kuro', x: 860 }],
  deco: [['lighthouse', 1268]],
  // The bay along the quay (render/quay.js): three becalmed sailboats, then the paddle ferry at its berth.
  quay: {
    x1: 0, x2: 1300, sea: 26, kerb: 'wood', piles: [300, 640, 960],
    boats: [
      { kind: 'piece', piece: 'sailboat_slack_1', x: 360, s: 1.5 },
      { kind: 'piece', piece: 'sailboat_slack_1', x: 530, s: 1.2, flip: true },
      { kind: 'piece', piece: 'sailboat_slack_1', x: 720, s: 1.35 },
      { kind: 'steamer', x: 1150 },
    ],
  },
  spawns: [],
};
