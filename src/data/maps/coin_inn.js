// Inside the Gilded Kettle: the great kettle over the fire, the bar its pipe feeds, the card table under the stair up to
// the rooms (render/gildedkettle/). Juniper keeps it; Old Wendell has a stool; Tilly deals cards.
export default {
  id: 'coin_inn', name: 'The Gilded Kettle', theme: 'harbor', isTown: true, indoor: true, town: 'coinbridge', amb: 'port',
  width: 640, height: 372, groundY: 344,
  look: { ceiling: true, floor: 'painted', sky: ['#ffe8cc', '#fff0dc', '#fff8f0'], material: 'parquet', propKeep: 1 },
  cottages: [],
  terrain: [[0, 344], [640, 344]],
  platforms: [], ropes: [],
  townPieces: [['cb_innroom', 320]],
  portals: [{ id: 'door', x: 60, y: 344, to: 'coinbridge', toPortal: 'inn', label: 'Outside', labelAt: 52, door: true }, { id: 'start', x: 60, y: 344, hidden: true }],
  npcs: [{ id: 'juniper', x: 492 }, { id: 'wendell', x: 412 }, { id: 'tilly', x: 200 }],
  spawns: [], deco: [],
  // the fire, the kettle over it, the lantern under the stair, the teacup lamp, the dresser, the oil lamp on the bar
  lamps: [{ x: 314, y: 280, c: '#ffb35a' }, { x: 320, y: 220, c: '#ffd27a' }, { x: 160, y: 276, c: '#ffd27a' }, { x: 412, y: 202, c: '#ffd27a' }, { x: 513, y: 200, c: '#ffc98a' }, { x: 628, y: 266, c: '#ffd27a' }],
};
