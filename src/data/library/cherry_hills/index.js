// The art library's Cherry blossom hills theme (docs/library.md): pink drifts, spring. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_cherry_2 from './props/cherry_2.js';
import p_cherry_2_summer from './props/cherry_2_summer.js';
import p_cherry_2_autumn from './props/cherry_2_autumn.js';
import p_cherry_2_winter from './props/cherry_2_winter.js';
import p_widecherry_5 from './props/widecherry_5.js';
import p_widecherry_5_summer from './props/widecherry_5_summer.js';
import p_widecherry_5_autumn from './props/widecherry_5_autumn.js';
import p_widecherry_5_winter from './props/widecherry_5_winter.js';
import p_weeping_3 from './props/weeping_3.js';
import p_weeping_3_summer from './props/weeping_3_summer.js';
import p_weeping_3_autumn from './props/weeping_3_autumn.js';
import p_weeping_3_winter from './props/weeping_3_winter.js';
import p_sapling_1 from './props/sapling_1.js';
import p_sapling_1_summer from './props/sapling_1_summer.js';
import p_sapling_1_autumn from './props/sapling_1_autumn.js';
import p_sapling_1_winter from './props/sapling_1_winter.js';
import p_azalea_2 from './props/azalea_2.js';
import p_azalea_2_summer from './props/azalea_2_summer.js';
import p_azalea_2_autumn from './props/azalea_2_autumn.js';
import p_azalea_2_winter from './props/azalea_2_winter.js';
import p_mintbush_1 from './props/mintbush_1.js';
import p_mintbush_1_winter from './props/mintbush_1_winter.js';
import p_dandelions_3 from './props/dandelions_3.js';
import p_violets_2 from './props/violets_2.js';
import p_tulips_4 from './props/tulips_4.js';
import p_grass_1 from './props/grass_1.js';
import p_grass_1_autumn from './props/grass_1_autumn.js';
import p_grass_1_winter from './props/grass_1_winter.js';
import p_clover_3 from './props/clover_3.js';
import p_fern_2 from './props/fern_2.js';
import p_fern_2_autumn from './props/fern_2_autumn.js';
import p_drift_1 from './props/drift_1.js';
import p_drift_4 from './props/drift_4.js';
import p_hillstone_1 from './props/hillstone_1.js';
import p_hillstone_1_winter from './props/hillstone_1_winter.js';
import p_boulder_2 from './props/boulder_2.js';
import p_boulder_2_winter from './props/boulder_2_winter.js';
import p_stepping_2 from './props/stepping_2.js';
import p_log_1 from './props/log_1.js';
import p_log_1_winter from './props/log_1_winter.js';
import p_lanterns_1 from './props/lanterns_1.js';
import p_lanterns_1_winter from './props/lanterns_1_winter.js';
import p_lanterns_1_night from './props/lanterns_1_night.js';
import p_stonelantern_3 from './props/stonelantern_3.js';
import p_stonelantern_3_winter from './props/stonelantern_3_winter.js';
import p_stonelantern_3_night from './props/stonelantern_3_night.js';
import p_picnic_1 from './props/picnic_1.js';
import p_parasol_1 from './props/parasol_1.js';
import p_parasol_1_winter from './props/parasol_1_winter.js';
import p_bench_2 from './props/bench_2.js';
import p_bench_2_autumn from './props/bench_2_autumn.js';
import p_bench_2_winter from './props/bench_2_winter.js';
import p_swing_3 from './props/swing_3.js';
import p_swing_3_winter from './props/swing_3_winter.js';
import p_bridge_2 from './props/bridge_2.js';
import p_bridge_2_winter from './props/bridge_2_winter.js';
import p_fence_2 from './props/fence_2.js';
import p_fence_2_winter from './props/fence_2_winter.js';
import p_signpost_2 from './props/signpost_2.js';
import b_blossom_hills from './backgrounds/blossom_hills.js';
import b_cherry_stream from './backgrounds/cherry_stream.js';
import b_lantern_slopes from './backgrounds/lantern_slopes.js';
import f_cherry_petal_drift from './fx/cherry_petal_drift.js';
import f_cherry_petal_storm from './fx/cherry_petal_storm.js';
import f_cherry_lantern_glow from './fx/cherry_lantern_glow.js';
import f_cherry_blossom_burst from './fx/cherry_blossom_burst.js';
import f_cherry_wish from './fx/cherry_wish.js';

export default {
  id: "cherry_hills",
  name: "Cherry blossom hills",
  pack: "greens",
  mood: "pink drifts, spring",
  palette: {
    cherry_pale: ["#f5e5e6","#e8b5bc","#dc748d","#c2386f","#6d2c51"],
    cherry_pink: ["#f0c7d0","#e981a4","#e93583","#ad1a72","#501642"],
    cherry_mint: ["#e8f3eb","#bce1cc","#83cdab","#4cae91","#36635d"],
    cherry_grass: ["#e8edde","#c2d7a8","#96c46e","#5d9843","#304f2b"],
    cherry_leaf: ["#b0ceac","#78b875","#48994d","#2e5c39","#1f3327"],
    cherry_bark: ["#c4b3ab","#a9857a","#855851","#4e3233","#302124"],
    cherry_wood: ["#e5dfd2","#ccba9e","#b78f66","#845843","#402a26"],
    cherry_stone: ["#eeece8","#cfcaba","#b1a58b","#88735e","#4e3e36"],
    cherry_red: ["#e7c3bb","#dc807a","#d53439","#8f2339","#3c1624"],
    cherry_blue: ["#d5e2ec","#9bb8da","#5c85cc","#374b9b","#24254d"],
    cherry_gold: ["#f4eed7","#ecda92","#ebbf47","#be781d","#5f361b"],
    cherry_autumn: ["#f0ddc7","#e9ae81","#e97135","#ad331a","#501616"],
    cherry_snow: ["#ebebf0","#c6c7d7","#979cba","#676694","#443f5a"],
    cherry_shade: ["#a7c6c8","#72a6b0","#497b8d","#2d4253","#202732"],
  },
  items: {
    props: [p_cherry_2, p_cherry_2_summer, p_cherry_2_autumn, p_cherry_2_winter, p_widecherry_5, p_widecherry_5_summer, p_widecherry_5_autumn, p_widecherry_5_winter, p_weeping_3, p_weeping_3_summer, p_weeping_3_autumn, p_weeping_3_winter, p_sapling_1, p_sapling_1_summer, p_sapling_1_autumn, p_sapling_1_winter, p_azalea_2, p_azalea_2_summer, p_azalea_2_autumn, p_azalea_2_winter, p_mintbush_1, p_mintbush_1_winter, p_dandelions_3, p_violets_2, p_tulips_4, p_grass_1, p_grass_1_autumn, p_grass_1_winter, p_clover_3, p_fern_2, p_fern_2_autumn, p_drift_1, p_drift_4, p_hillstone_1, p_hillstone_1_winter, p_boulder_2, p_boulder_2_winter, p_stepping_2, p_log_1, p_log_1_winter, p_lanterns_1, p_lanterns_1_winter, p_lanterns_1_night, p_stonelantern_3, p_stonelantern_3_winter, p_stonelantern_3_night, p_picnic_1, p_parasol_1, p_parasol_1_winter, p_bench_2, p_bench_2_autumn, p_bench_2_winter, p_swing_3, p_swing_3_winter, p_bridge_2, p_bridge_2_winter, p_fence_2, p_fence_2_winter, p_signpost_2],
    backgrounds: [b_blossom_hills, b_cherry_stream, b_lantern_slopes],
    fx: [f_cherry_petal_drift, f_cherry_petal_storm, f_cherry_lantern_glow, f_cherry_blossom_burst, f_cherry_wish],
  },
};
