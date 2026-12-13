export default {
  id: 'pr_sea', name: 'The Open Sea', theme: 'harbor', isTown: true, private: true, indoor: true, set: true, town: 'sprout', quiet: true, amb: 'nightsea',
  width: 640, height: 372, groundY: 344,
  look: { ceiling: false, floor: 'painted', sky: ['#141838', '#262a58', '#33306a'], material: 'planks', light: 'harbor', propKeep: 1 },
  cottages: [], terrain: [[0, 344], [640, 344]], platforms: [], ropes: [],
  townPieces: [['pr_sea', 320]],
  portals: [{ id: 'start', x: 320, y: 344, hidden: true }],
  npcs: [], spawns: [], deco: [], lamps: [],
};
