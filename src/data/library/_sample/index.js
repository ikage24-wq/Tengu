// The sample theme: a cosy garden nook. It's Tengu Studio's Library tool's own sample (docs/library.md), not in
// the theme list (src/data/library/index.js), so the tool and its tests have a theme to work on until the packs
// land: its palette, props with their seasons and night looks, background sets, effects, and generators (gen.js).
// Props and backgrounds are kept here from the generators by the Library tool's Keep (it adds them to the lists
// below); the effects were made by hand.
import nook_petal_puff from './fx/nook_petal_puff.js';
import nook_firefly_drift from './fx/nook_firefly_drift.js';
import nook_dew_sparkle from './fx/nook_dew_sparkle.js';
import pot_1 from './props/pot_1.js';
import pot_1_spring from './props/pot_1_spring.js';
import pot_1_autumn from './props/pot_1_autumn.js';
import pot_1_winter from './props/pot_1_winter.js';
import pot_2 from './props/pot_2.js';
import pot_2_spring from './props/pot_2_spring.js';
import pot_2_autumn from './props/pot_2_autumn.js';
import pot_2_winter from './props/pot_2_winter.js';
import bush_2 from './props/bush_2.js';
import bush_2_spring from './props/bush_2_spring.js';
import bush_2_autumn from './props/bush_2_autumn.js';
import bush_2_winter from './props/bush_2_winter.js';
import lantern_1 from './props/lantern_1.js';
import lantern_1_night from './props/lantern_1_night.js';
import hills_4 from './backgrounds/hills_4.js';
import hills_2 from './backgrounds/hills_2.js';
import bench_6 from './props/bench_6.js';
import sign_3 from './props/sign_3.js';
import pinwheel_2 from './props/pinwheel_2.js';

export default {
  id: '_sample',
  name: 'Sample: garden nook',
  pack: 'shared',
  mood: 'cosy, soft, blooming',
  palette: {
    petal: ['#ffe2ea', '#ffc2d2', '#f497b0', '#c8708c', '#88485e'],
    mint: ['#e6f8ea', '#bfeccb', '#8fd6a6', '#5ea67c', '#3a6a52'],
    apricot: ['#fff0dc', '#ffd6b0', '#f6b07e', '#c8825a', '#86523a'],
    timber: ['#f0d2b0', '#d8aa80', '#b48058', '#82583c', '#523626'],
    pebble: ['#f2ecf0', '#d8ccd6', '#b4a4b4', '#857486', '#564858'],
    shade: ['#d8d0f4', '#a89ad8', '#7a6aae', '#52467e', '#342c52'],
  },
  items: {
    props: [pot_1, pot_1_spring, pot_1_autumn, pot_1_winter, pot_2, pot_2_spring, pot_2_autumn, pot_2_winter, bush_2, bush_2_spring, bush_2_autumn, bush_2_winter, lantern_1, lantern_1_night, bench_6, sign_3, pinwheel_2],
    backgrounds: [hills_4, hills_2],
    fx: [nook_petal_puff, nook_firefly_drift, nook_dew_sparkle],
  },
};
