// Inside the Gilded Kettle: the bar, the fire and its kettle, the card table, the stair up to
// the rooms (render/coinbridge.js). Juniper keeps it; Old Wendell has a stool; Tilly deals cards.
export default {
  id: 'coin_inn', name: 'The Gilded Kettle', theme: 'harbor', isTown: true, indoor: true, town: 'coinbridge', amb: 'port',
  width: 640, height: 372, groundY: 344,
  look: { ceiling: true, floor: 'painted', sky: ['#ffe8cc', '#fff0dc', '#fff8f0'], material: 'parquet', propKeep: 1 },
  cottages: [],
  terrain: [[0, 344], [640, 344]],
  platforms: [], ropes: [],
  townPieces: [['cb_innroom', 320]],
  portals: [{ id: 'door', x: 60, y: 344, to: 'coinbridge', toPortal: 'inn', label: 'Outside', door: true }, { id: 'start', x: 60, y: 344, hidden: true }],
  npcs: [{ id: 'juniper', x: 492 }, { id: 'wendell', x: 412 }, { id: 'tilly', x: 200 }],
  spawns: [], deco: [], lamps: [{ x: 300, y: 210, c: '#ffd27a' }, { x: 500, y: 120, c: '#ffd27a' }],
};
