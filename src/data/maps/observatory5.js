import { G, STAR_IN } from './kit.js';

// The Orrery: brass planets orbiting a sun of glass, ridden like moving ledges. The Eclipse Twins
// float at its heart; the hall is half in light and half in shadow.
export default {
  id: 'observatory5', name: 'The Orrery', theme: 'observatory', town: 'crag', dungeon: 'observatory',
  width: 1600, height: 420, groundY: G,
  platforms: [
    { x: 200, y: 300, w: 90, style: 'planet', drift: { dx: 260, period: 8 } }, { x: 1100, y: 300, w: 90, style: 'planet', drift: { dx: 260, period: 9 } },
    { x: 740, y: 230, w: 120 },
  ],
  ropes: [{ x: 800, top: 230, bottom: G }],
  look: { sky: ['#140e30', '#2e1e56', '#6a4a96'], far: '#1e1446', mid: '#2e2260', midTrim: '#ffd36b', ...STAR_IN, skyline: 'orrery' },
  eclipse: true,
  portals: [
    { id: 'west', x: 40, y: G, to: 'observatory4', toPortal: 'east' },
    { id: 'east', x: 1560, y: G, to: 'observatory6', toPortal: 'west', sealed: true },
  ],
  objects: [],
  npcs: [],
  spawns: [{ mob: 'eclipsesol', x: 680, y: G, pack: 'twins' }, { mob: 'eclipseluna', x: 920, y: G, pack: 'twins' }],
};
