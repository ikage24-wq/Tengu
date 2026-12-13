import { arena } from './kit.js';

// Selene's moon terrace: the moon close overhead, stars falling slowly.
export default arena('terrace', 'Moon Terrace', 'sky', 'grove', { x: 396, y: 22 },
  { sky: ['#14123a', '#3a3184', '#8a74c8'], sun: '#e6dcff', far: '#4a3f8e', mid: '#5a4f9e', midTrim: '#7a6cc0', face: 'moon', stars: true, shooting: true, rainbow: 0, light: 'starfall', material: 'starcloud', props: ['cloudpuff', 'star'], drift: 'sparkle' },
  [['moonstone', 700], ['cloudpillar', 260], ['cloudpillar', 1140]], ['starfall', 'terrace']);
