export default {
  id: 'bossroom', name: 'Crystal Throne', theme: 'cave', town: 'grove', world: { x: 360, y: 186 },
  width: 1200, height: 420, groundY: 380,
  look: { sky: ['#1f1a4a', '#3a2f7a', '#5a47a6'], far: '#3f3480', mid: '#4f4296', material: 'throne', ceiling: true, light: 'throne', islands: 'stone', skyline: 'columns', aerial: 1.8 },
  platforms: [
    { x: 150, y: 290, w: 200 },
    { x: 850, y: 290, w: 200 },
  ],
  ropes: [{ x: 250, top: 290, bottom: 380, ladder: true }, { x: 950, top: 290, bottom: 380, ladder: true }],
  portals: [{ id: 'west', x: 60, y: 380, to: 'cave', toPortal: 'boss' }],
  npcs: [],
  deco: [['crystalspire', 420, 1], ['crystalspire', 760, 0], ['throne', 600]],
  spawns: [{ mob: 'crystalking', x: 560, y: 380, respawn: 300 }],
};
