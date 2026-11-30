// The art library's Meadow theme (docs/library.md): sunny, open, breezy. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_oak_3 from './props/oak_3.js';
import p_oak_3_spring from './props/oak_3_spring.js';
import p_oak_3_summer from './props/oak_3_summer.js';
import p_oak_3_autumn from './props/oak_3_autumn.js';
import p_oak_3_winter from './props/oak_3_winter.js';
import p_apple_5 from './props/apple_5.js';
import p_apple_5_spring from './props/apple_5_spring.js';
import p_apple_5_autumn from './props/apple_5_autumn.js';
import p_apple_5_winter from './props/apple_5_winter.js';
import p_birch_2 from './props/birch_2.js';
import p_birch_2_autumn from './props/birch_2_autumn.js';
import p_birch_2_winter from './props/birch_2_winter.js';
import p_poplar_4 from './props/poplar_4.js';
import p_poplar_4_autumn from './props/poplar_4_autumn.js';
import p_poplar_4_winter from './props/poplar_4_winter.js';
import p_pine_1 from './props/pine_1.js';
import p_pine_1_winter from './props/pine_1_winter.js';
import p_bush_2 from './props/bush_2.js';
import p_bush_2_spring from './props/bush_2_spring.js';
import p_bush_2_summer from './props/bush_2_summer.js';
import p_bush_2_autumn from './props/bush_2_autumn.js';
import p_bush_2_winter from './props/bush_2_winter.js';
import p_berrybush_6 from './props/berrybush_6.js';
import p_berrybush_6_winter from './props/berrybush_6_winter.js';
import p_daisies_3 from './props/daisies_3.js';
import p_poppies_2 from './props/poppies_2.js';
import p_poppies_2_autumn from './props/poppies_2_autumn.js';
import p_tulips_4 from './props/tulips_4.js';
import p_bluebells_1 from './props/bluebells_1.js';
import p_sunflowers_2 from './props/sunflowers_2.js';
import p_sunflowers_2_autumn from './props/sunflowers_2_autumn.js';
import p_lavender_3 from './props/lavender_3.js';
import p_dandelions_5 from './props/dandelions_5.js';
import p_buttercups_6 from './props/buttercups_6.js';
import p_cosmos_7 from './props/cosmos_7.js';
import p_grass_1 from './props/grass_1.js';
import p_grass_1_spring from './props/grass_1_spring.js';
import p_grass_1_autumn from './props/grass_1_autumn.js';
import p_grass_1_winter from './props/grass_1_winter.js';
import p_grassflowers_2 from './props/grassflowers_2.js';
import p_boulder_2 from './props/boulder_2.js';
import p_boulder_2_winter from './props/boulder_2_winter.js';
import p_rockpile_3 from './props/rockpile_3.js';
import p_stepping_1 from './props/stepping_1.js';
import p_log_1 from './props/log_1.js';
import p_log_1_autumn from './props/log_1_autumn.js';
import p_log_1_winter from './props/log_1_winter.js';
import p_stump_2 from './props/stump_2.js';
import p_stump_2_winter from './props/stump_2_winter.js';
import p_mushrooms_4 from './props/mushrooms_4.js';
import p_mushrooms_4_autumn from './props/mushrooms_4_autumn.js';
import p_lilies_1 from './props/lilies_1.js';
import p_lilies_1_autumn from './props/lilies_1_autumn.js';
import p_lilies_1_winter from './props/lilies_1_winter.js';
import p_cattails_2 from './props/cattails_2.js';
import p_cattails_2_autumn from './props/cattails_2_autumn.js';
import p_picket_1 from './props/picket_1.js';
import p_picket_1_winter from './props/picket_1_winter.js';
import p_railfence_2 from './props/railfence_2.js';
import p_railfence_2_autumn from './props/railfence_2_autumn.js';
import p_railfence_2_winter from './props/railfence_2_winter.js';
import p_gate_1 from './props/gate_1.js';
import p_gate_1_winter from './props/gate_1_winter.js';
import p_signpost_1 from './props/signpost_1.js';
import p_signpost_1_winter from './props/signpost_1_winter.js';
import p_noticeboard_2 from './props/noticeboard_2.js';
import p_bench_1 from './props/bench_1.js';
import p_bench_1_autumn from './props/bench_1_autumn.js';
import p_bench_1_winter from './props/bench_1_winter.js';
import p_logbench_2 from './props/logbench_2.js';
import p_bridge_1 from './props/bridge_1.js';
import p_bridge_1_winter from './props/bridge_1_winter.js';
import p_lamp_1 from './props/lamp_1.js';
import p_lamp_1_winter from './props/lamp_1_winter.js';
import p_lamp_1_night from './props/lamp_1_night.js';
import p_crook_1 from './props/crook_1.js';
import p_crook_1_night from './props/crook_1_night.js';
import p_birdhouse_1 from './props/birdhouse_1.js';
import p_birdhouse_1_winter from './props/birdhouse_1_winter.js';
import p_picnic_1 from './props/picnic_1.js';
import p_swing_1 from './props/swing_1.js';
import p_swing_1_winter from './props/swing_1_winter.js';
import p_well_1 from './props/well_1.js';
import p_well_1_winter from './props/well_1_winter.js';
import p_haycart_1 from './props/haycart_1.js';
import p_haycart_1_winter from './props/haycart_1_winter.js';
import p_flowercart_2 from './props/flowercart_2.js';
import p_barrel_1 from './props/barrel_1.js';
import p_rainbarrel_2 from './props/rainbarrel_2.js';
import p_rainbarrel_2_winter from './props/rainbarrel_2_winter.js';
import p_applecrate_1 from './props/applecrate_1.js';
import p_bunny_1 from './props/bunny_1.js';
import p_bunny_1_winter from './props/bunny_1_winter.js';
import p_arch_1 from './props/arch_1.js';
import p_arch_1_autumn from './props/arch_1_autumn.js';
import p_arch_1_winter from './props/arch_1_winter.js';
import p_haystack_1 from './props/haystack_1.js';
import p_haystack_1_winter from './props/haystack_1_winter.js';
import p_scarecrow_1 from './props/scarecrow_1.js';
import p_scarecrow_1_winter from './props/scarecrow_1_winter.js';
import p_skep_1 from './props/skep_1.js';
import p_pinwheel_1 from './props/pinwheel_1.js';
import p_planter_1 from './props/planter_1.js';
import p_planter_1_autumn from './props/planter_1_autumn.js';
import p_planter_1_winter from './props/planter_1_winter.js';
import b_rolling_meadow from './backgrounds/rolling_meadow.js';
import b_meadow_by_the_wood from './backgrounds/meadow_by_the_wood.js';
import b_windy_hilltops from './backgrounds/windy_hilltops.js';
import f_meadow_dandelion_drift from './fx/meadow_dandelion_drift.js';
import f_meadow_pollen from './fx/meadow_pollen.js';
import f_meadow_breeze from './fx/meadow_breeze.js';
import f_meadow_sunbeam from './fx/meadow_sunbeam.js';
import f_meadow_petal_shower from './fx/meadow_petal_shower.js';
import f_meadow_bloom_burst from './fx/meadow_bloom_burst.js';
import f_meadow_dandelion_puff from './fx/meadow_dandelion_puff.js';
import f_meadow_clover_luck from './fx/meadow_clover_luck.js';

export default {
  id: "meadow",
  name: "Meadow",
  pack: "greens",
  mood: "sunny, open, breezy",
  palette: {
    meadow_grass: ["#eef3e3","#cbe1a9","#9fd36a","#60ad3a","#325c29"],
    meadow_sun: ["#f8f4e2","#f3e4aa","#f2d95f","#df9d1b","#7a4c1f"],
    meadow_sky: ["#e3f3f7","#aedbef","#66b4eb","#256fd5","#243875"],
    meadow_leaf: ["#c3d6b3","#95c27a","#60aa46","#356a2f","#1d351e"],
    meadow_fresh: ["#e2e6b2","#cadd6f","#a9d926","#808a1e","#3d3a15"],
    meadow_deep: ["#a2cda6","#69ba79","#3e9859","#27583e","#1d352c"],
    meadow_pink: ["#f6e4e6","#edb0bc","#e76a8f","#d02a77","#732657"],
    meadow_poppy: ["#f0d6d1","#e6948f","#e1474c","#ae233f","#541c31"],
    meadow_wood: ["#dbd1bd","#c7a985","#b57a4a","#754634","#35201d"],
    meadow_stone: ["#eeece8","#cfc9ba","#b1a38b","#88715e","#4e3e36"],
    meadow_hay: ["#f2efe3","#ded4ab","#cfb16e","#a8763e","#5a3c2b"],
    meadow_autumn: ["#f1dec6","#ecb17e","#ed7631","#b03517","#511715"],
    meadow_gold: ["#efe5bd","#ebd375","#edb826","#a86815","#492813"],
    meadow_roof: ["#cddee0","#9abfc6","#649baf","#43627a","#242c38"],
    meadow_snow: ["#eaedf0","#c3ccda","#929fbf","#5f679b","#403f5a"],
    meadow_shade: ["#a4cbc7","#6db6b6","#428c94","#294a56","#1e2a34"],
  },
  items: {
    props: [p_oak_3, p_oak_3_spring, p_oak_3_summer, p_oak_3_autumn, p_oak_3_winter, p_apple_5, p_apple_5_spring, p_apple_5_autumn, p_apple_5_winter, p_birch_2, p_birch_2_autumn, p_birch_2_winter, p_poplar_4, p_poplar_4_autumn, p_poplar_4_winter, p_pine_1, p_pine_1_winter, p_bush_2, p_bush_2_spring, p_bush_2_summer, p_bush_2_autumn, p_bush_2_winter, p_berrybush_6, p_berrybush_6_winter, p_daisies_3, p_poppies_2, p_poppies_2_autumn, p_tulips_4, p_bluebells_1, p_sunflowers_2, p_sunflowers_2_autumn, p_lavender_3, p_dandelions_5, p_buttercups_6, p_cosmos_7, p_grass_1, p_grass_1_spring, p_grass_1_autumn, p_grass_1_winter, p_grassflowers_2, p_boulder_2, p_boulder_2_winter, p_rockpile_3, p_stepping_1, p_log_1, p_log_1_autumn, p_log_1_winter, p_stump_2, p_stump_2_winter, p_mushrooms_4, p_mushrooms_4_autumn, p_lilies_1, p_lilies_1_autumn, p_lilies_1_winter, p_cattails_2, p_cattails_2_autumn, p_picket_1, p_picket_1_winter, p_railfence_2, p_railfence_2_autumn, p_railfence_2_winter, p_gate_1, p_gate_1_winter, p_signpost_1, p_signpost_1_winter, p_noticeboard_2, p_bench_1, p_bench_1_autumn, p_bench_1_winter, p_logbench_2, p_bridge_1, p_bridge_1_winter, p_lamp_1, p_lamp_1_winter, p_lamp_1_night, p_crook_1, p_crook_1_night, p_birdhouse_1, p_birdhouse_1_winter, p_picnic_1, p_swing_1, p_swing_1_winter, p_well_1, p_well_1_winter, p_haycart_1, p_haycart_1_winter, p_flowercart_2, p_barrel_1, p_rainbarrel_2, p_rainbarrel_2_winter, p_applecrate_1, p_bunny_1, p_bunny_1_winter, p_arch_1, p_arch_1_autumn, p_arch_1_winter, p_haystack_1, p_haystack_1_winter, p_scarecrow_1, p_scarecrow_1_winter, p_skep_1, p_pinwheel_1, p_planter_1, p_planter_1_autumn, p_planter_1_winter],
    backgrounds: [b_rolling_meadow, b_meadow_by_the_wood, b_windy_hilltops],
    fx: [f_meadow_dandelion_drift, f_meadow_pollen, f_meadow_breeze, f_meadow_sunbeam, f_meadow_petal_shower, f_meadow_bloom_burst, f_meadow_dandelion_puff, f_meadow_clover_luck],
  },
};
