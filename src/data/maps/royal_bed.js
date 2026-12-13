export default {
  id: 'royal_bed', name: "The Queen's Bedchamber", theme: 'meadow', isTown: true, private: true, indoor: true, set: true, town: 'sprout', music: 'town', amb: 'palace',
  width: 640, height: 372, groundY: 344,
  look: { ceiling: true, floor: 'painted', sky: ['#ffe8f4', '#fff2f8', '#fff8fc'], material: 'parquet', light: 'throne', propKeep: 1 },
  cottages: [], terrain: [[0, 344], [640, 344]], platforms: [], ropes: [],
  townPieces: [['pr_bedchamber', 320]],
  portals: [{ id: 'door', x: 608, y: 344, to: 'sprout', toPortal: 'palace', label: 'Sprout Village', door: true }, { id: 'start', x: 320, y: 344, hidden: true }],
  npcs: [], spawns: [], deco: [], lamps: [{ x: 186, y: 180, c: '#ffd27a' }, { x: 466, y: 180, c: '#ffd27a' }],
};
