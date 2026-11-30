// The art library's Bamboo grove theme (docs/library.md): calm, striped light. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_clump_1 from './props/clump_1.js';
import p_clump_1_spring from './props/clump_1_spring.js';
import p_clump_1_summer from './props/clump_1_summer.js';
import p_clump_1_autumn from './props/clump_1_autumn.js';
import p_clump_1_winter from './props/clump_1_winter.js';
import p_clump_4 from './props/clump_4.js';
import p_clump_4_winter from './props/clump_4_winter.js';
import p_tallclump_2 from './props/tallclump_2.js';
import p_tallclump_2_spring from './props/tallclump_2_spring.js';
import p_tallclump_2_autumn from './props/tallclump_2_autumn.js';
import p_tallclump_2_winter from './props/tallclump_2_winter.js';
import p_shoots_1 from './props/shoots_1.js';
import p_shoots_1_winter from './props/shoots_1_winter.js';
import p_maple_3 from './props/maple_3.js';
import p_maple_3_spring from './props/maple_3_spring.js';
import p_maple_3_autumn from './props/maple_3_autumn.js';
import p_maple_3_winter from './props/maple_3_winter.js';
import p_pine_2 from './props/pine_2.js';
import p_pine_2_winter from './props/pine_2_winter.js';
import p_fern_1 from './props/fern_1.js';
import p_fern_1_autumn from './props/fern_1_autumn.js';
import p_fern_1_winter from './props/fern_1_winter.js';
import p_grass_3 from './props/grass_3.js';
import p_grass_3_autumn from './props/grass_3_autumn.js';
import p_grass_3_winter from './props/grass_3_winter.js';
import p_irises_2 from './props/irises_2.js';
import p_mossrock_1 from './props/mossrock_1.js';
import p_mossrock_1_winter from './props/mossrock_1_winter.js';
import p_stepping_3 from './props/stepping_3.js';
import p_stepping_3_winter from './props/stepping_3_winter.js';
import p_gravel_1 from './props/gravel_1.js';
import p_gravel_1_winter from './props/gravel_1_winter.js';
import p_spout_1 from './props/spout_1.js';
import p_spout_1_winter from './props/spout_1_winter.js';
import p_basin_1 from './props/basin_1.js';
import p_basin_1_winter from './props/basin_1_winter.js';
import p_lotus_3 from './props/lotus_3.js';
import p_lotus_3_autumn from './props/lotus_3_autumn.js';
import p_fence_1 from './props/fence_1.js';
import p_fence_1_winter from './props/fence_1_winter.js';
import p_board_1 from './props/board_1.js';
import p_bench_1 from './props/bench_1.js';
import p_bench_1_autumn from './props/bench_1_autumn.js';
import p_bench_1_winter from './props/bench_1_winter.js';
import p_bridge_3 from './props/bridge_3.js';
import p_bridge_3_winter from './props/bridge_3_winter.js';
import p_stonelantern_2 from './props/stonelantern_2.js';
import p_stonelantern_2_winter from './props/stonelantern_2_winter.js';
import p_stonelantern_2_night from './props/stonelantern_2_night.js';
import p_paperlamp_1 from './props/paperlamp_1.js';
import p_paperlamp_1_winter from './props/paperlamp_1_winter.js';
import p_paperlamp_1_night from './props/paperlamp_1_night.js';
import p_lantern_2 from './props/lantern_2.js';
import p_lantern_2_night from './props/lantern_2_night.js';
import p_chimes_1 from './props/chimes_1.js';
import p_chimes_1_winter from './props/chimes_1_winter.js';
import p_teatable_1 from './props/teatable_1.js';
import p_teatable_1_winter from './props/teatable_1_winter.js';
import p_basket_1 from './props/basket_1.js';
import p_frog_2 from './props/frog_2.js';
import p_frog_2_winter from './props/frog_2_winter.js';
import b_tall_bamboo from './backgrounds/tall_bamboo.js';
import b_grove_path from './backgrounds/grove_path.js';
import b_misty_slopes from './backgrounds/misty_slopes.js';
import f_bamboo_leaf_drift from './fx/bamboo_leaf_drift.js';
import f_bamboo_light_shafts from './fx/bamboo_light_shafts.js';
import f_bamboo_mist from './fx/bamboo_mist.js';
import f_bamboo_chime from './fx/bamboo_chime.js';
import f_bamboo_wind_slash from './fx/bamboo_wind_slash.js';
import f_bamboo_calm_heal from './fx/bamboo_calm_heal.js';

export default {
  id: "bamboo_grove",
  name: "Bamboo grove",
  pack: "greens",
  mood: "calm, striped light",
  palette: {
    bamboo_stalk: ["#eaf1e1","#c1dea8","#8fcf6a","#51a73c","#2b5829"],
    bamboo_light: ["#f5f5e5","#e2e9b5","#c6dd73","#bbc337","#6d662c"],
    bamboo_deep: ["#b6c7a8","#89ae74","#5b8b4b","#31512e","#203122"],
    bamboo_leaf: ["#aad0b4","#72bb8d","#439d6d","#2c5e4c","#1d3430"],
    bamboo_wood: ["#dad2be","#c4ac88","#b07f4f","#724a37","#34221e"],
    bamboo_stone: ["#e5e3dc","#c6c1ae","#a99b7e","#7c6955","#42352e"],
    bamboo_gold: ["#f0ead1","#e5d190","#dfad49","#ac6925","#542f1d"],
    bamboo_maple: ["#e7c8bb","#dc8e7a","#d54434","#8f232a","#3c161f"],
    bamboo_autumn: ["#f0e1c7","#e9b981","#e98335","#ad411a","#501c16"],
    bamboo_water: ["#dcecef","#a3cedb","#66aacc","#3b6ea0","#283653"],
    bamboo_snow: ["#eaeaf0","#c4c6d9","#939abd","#616199","#433f5a"],
    bamboo_shade: ["#a6c4c9","#71a3b2","#477790","#2c4054","#1f2633"],
  },
  items: {
    props: [p_clump_1, p_clump_1_spring, p_clump_1_summer, p_clump_1_autumn, p_clump_1_winter, p_clump_4, p_clump_4_winter, p_tallclump_2, p_tallclump_2_spring, p_tallclump_2_autumn, p_tallclump_2_winter, p_shoots_1, p_shoots_1_winter, p_maple_3, p_maple_3_spring, p_maple_3_autumn, p_maple_3_winter, p_pine_2, p_pine_2_winter, p_fern_1, p_fern_1_autumn, p_fern_1_winter, p_grass_3, p_grass_3_autumn, p_grass_3_winter, p_irises_2, p_mossrock_1, p_mossrock_1_winter, p_stepping_3, p_stepping_3_winter, p_gravel_1, p_gravel_1_winter, p_spout_1, p_spout_1_winter, p_basin_1, p_basin_1_winter, p_lotus_3, p_lotus_3_autumn, p_fence_1, p_fence_1_winter, p_board_1, p_bench_1, p_bench_1_autumn, p_bench_1_winter, p_bridge_3, p_bridge_3_winter, p_stonelantern_2, p_stonelantern_2_winter, p_stonelantern_2_night, p_paperlamp_1, p_paperlamp_1_winter, p_paperlamp_1_night, p_lantern_2, p_lantern_2_night, p_chimes_1, p_chimes_1_winter, p_teatable_1, p_teatable_1_winter, p_basket_1, p_frog_2, p_frog_2_winter],
    backgrounds: [b_tall_bamboo, b_grove_path, b_misty_slopes],
    fx: [f_bamboo_leaf_drift, f_bamboo_light_shafts, f_bamboo_mist, f_bamboo_chime, f_bamboo_wind_slash, f_bamboo_calm_heal],
  },
};
