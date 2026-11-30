// The art library's Autumn woods theme (docs/library.md): golden, crisp, leaf fall. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_maple_3 from './props/maple_3.js';
import p_maple_3_spring from './props/maple_3_spring.js';
import p_maple_3_summer from './props/maple_3_summer.js';
import p_maple_3_winter from './props/maple_3_winter.js';
import p_oak_2 from './props/oak_2.js';
import p_oak_2_spring from './props/oak_2_spring.js';
import p_oak_2_summer from './props/oak_2_summer.js';
import p_oak_2_winter from './props/oak_2_winter.js';
import p_birch_4 from './props/birch_4.js';
import p_birch_4_summer from './props/birch_4_summer.js';
import p_birch_4_winter from './props/birch_4_winter.js';
import p_apple_1 from './props/apple_1.js';
import p_apple_1_spring from './props/apple_1_spring.js';
import p_apple_1_winter from './props/apple_1_winter.js';
import p_pine_3 from './props/pine_3.js';
import p_pine_3_winter from './props/pine_3_winter.js';
import p_berrybush_2 from './props/berrybush_2.js';
import p_berrybush_2_summer from './props/berrybush_2_summer.js';
import p_berrybush_2_winter from './props/berrybush_2_winter.js';
import p_heather_1 from './props/heather_1.js';
import p_heather_1_summer from './props/heather_1_summer.js';
import p_heather_1_winter from './props/heather_1_winter.js';
import p_fern_2 from './props/fern_2.js';
import p_fern_2_summer from './props/fern_2_summer.js';
import p_fern_2_winter from './props/fern_2_winter.js';
import p_grass_4 from './props/grass_4.js';
import p_grass_4_summer from './props/grass_4_summer.js';
import p_grass_4_winter from './props/grass_4_winter.js';
import p_asters_1 from './props/asters_1.js';
import p_sunflowers_2 from './props/sunflowers_2.js';
import p_mushrooms_3 from './props/mushrooms_3.js';
import p_redcaps_1 from './props/redcaps_1.js';
import p_leafpile_1 from './props/leafpile_1.js';
import p_leafpile_1_summer from './props/leafpile_1_summer.js';
import p_leafpile_1_winter from './props/leafpile_1_winter.js';
import p_leafpile_5 from './props/leafpile_5.js';
import p_cones_1 from './props/cones_1.js';
import p_cones_1_winter from './props/cones_1_winter.js';
import p_boulder_4 from './props/boulder_4.js';
import p_boulder_4_winter from './props/boulder_4_winter.js';
import p_log_2 from './props/log_2.js';
import p_log_2_winter from './props/log_2_winter.js';
import p_stump_3 from './props/stump_3.js';
import p_stump_3_winter from './props/stump_3_winter.js';
import p_woodpile_1 from './props/woodpile_1.js';
import p_woodpile_1_winter from './props/woodpile_1_winter.js';
import p_pumpkins_1 from './props/pumpkins_1.js';
import p_pumpkins_1_winter from './props/pumpkins_1_winter.js';
import p_hay_1 from './props/hay_1.js';
import p_hay_1_summer from './props/hay_1_summer.js';
import p_hay_1_winter from './props/hay_1_winter.js';
import p_campfire_1 from './props/campfire_1.js';
import p_campfire_1_winter from './props/campfire_1_winter.js';
import p_campfire_1_night from './props/campfire_1_night.js';
import p_rake_1 from './props/rake_1.js';
import p_rake_1_winter from './props/rake_1_winter.js';
import p_fence_3 from './props/fence_3.js';
import p_fence_3_winter from './props/fence_3_winter.js';
import p_gate_2 from './props/gate_2.js';
import p_gate_2_winter from './props/gate_2_winter.js';
import p_signpost_3 from './props/signpost_3.js';
import p_signpost_3_winter from './props/signpost_3_winter.js';
import p_bench_3 from './props/bench_3.js';
import p_bench_3_winter from './props/bench_3_winter.js';
import p_bridge_2 from './props/bridge_2.js';
import p_bridge_2_winter from './props/bridge_2_winter.js';
import p_lamp_2 from './props/lamp_2.js';
import p_lamp_2_winter from './props/lamp_2_winter.js';
import p_lamp_2_night from './props/lamp_2_night.js';
import p_lantern_2 from './props/lantern_2.js';
import p_lantern_2_night from './props/lantern_2_night.js';
import p_cart_2 from './props/cart_2.js';
import p_cart_2_winter from './props/cart_2_winter.js';
import p_barrel_2 from './props/barrel_2.js';
import p_crate_2 from './props/crate_2.js';
import p_scarecrow_2 from './props/scarecrow_2.js';
import p_scarecrow_2_winter from './props/scarecrow_2_winter.js';
import p_birdhouse_2 from './props/birdhouse_2.js';
import p_birdhouse_2_winter from './props/birdhouse_2_winter.js';
import b_golden_wood from './backgrounds/golden_wood.js';
import b_maple_hills from './backgrounds/maple_hills.js';
import b_orchard_lane from './backgrounds/orchard_lane.js';
import f_autumn_leaf_fall from './fx/autumn_leaf_fall.js';
import f_autumn_leaf_whirl from './fx/autumn_leaf_whirl.js';
import f_autumn_campfire_embers from './fx/autumn_campfire_embers.js';
import f_autumn_crisp_air from './fx/autumn_crisp_air.js';
import f_autumn_leaf_jump from './fx/autumn_leaf_jump.js';
import f_autumn_harvest_pickup from './fx/autumn_harvest_pickup.js';

export default {
  id: "autumn_woods",
  name: "Autumn woods",
  pack: "greens",
  mood: "golden, crisp, leaf fall",
  palette: {
    autumn_ember: ["#f0dfd1","#e5ae8f","#e07048","#ad3124","#541c20"],
    autumn_gold: ["#f8f4e2","#f3e3aa","#f2c35f","#df7f1b","#7a3e1f"],
    autumn_brown: ["#cabda5","#b5946e","#926644","#55362a","#33201e"],
    autumn_crimson: ["#e2b9b6","#d5777a","#cc3347","#832642","#3a1828"],
    autumn_olive: ["#dfdcc3","#caca8c","#aeb851","#7c7737","#352f1d"],
    autumn_green: ["#bcd3b1","#8abd7a","#55a249","#306432","#1e3422"],
    autumn_pine: ["#a6c9b6","#71b296","#479077","#2c544d","#1f3333"],
    autumn_stone: ["#e5e3dc","#c6bfae","#a9987e","#7c6655","#42332e"],
    autumn_plum: ["#dbc7d7","#c195bd","#a960a9","#6a4172","#2c2031"],
    autumn_water: ["#d5e8eb","#9ccad8","#5ea6c9","#386999","#24324c"],
    autumn_snow: ["#ebeaf0","#c5c6d8","#959cbb","#646496","#433f5a"],
    autumn_shade: ["#b9aecb","#8a7bb2","#5a4f92","#3f3258","#272031"],
  },
  items: {
    props: [p_maple_3, p_maple_3_spring, p_maple_3_summer, p_maple_3_winter, p_oak_2, p_oak_2_spring, p_oak_2_summer, p_oak_2_winter, p_birch_4, p_birch_4_summer, p_birch_4_winter, p_apple_1, p_apple_1_spring, p_apple_1_winter, p_pine_3, p_pine_3_winter, p_berrybush_2, p_berrybush_2_summer, p_berrybush_2_winter, p_heather_1, p_heather_1_summer, p_heather_1_winter, p_fern_2, p_fern_2_summer, p_fern_2_winter, p_grass_4, p_grass_4_summer, p_grass_4_winter, p_asters_1, p_sunflowers_2, p_mushrooms_3, p_redcaps_1, p_leafpile_1, p_leafpile_1_summer, p_leafpile_1_winter, p_leafpile_5, p_cones_1, p_cones_1_winter, p_boulder_4, p_boulder_4_winter, p_log_2, p_log_2_winter, p_stump_3, p_stump_3_winter, p_woodpile_1, p_woodpile_1_winter, p_pumpkins_1, p_pumpkins_1_winter, p_hay_1, p_hay_1_summer, p_hay_1_winter, p_campfire_1, p_campfire_1_winter, p_campfire_1_night, p_rake_1, p_rake_1_winter, p_fence_3, p_fence_3_winter, p_gate_2, p_gate_2_winter, p_signpost_3, p_signpost_3_winter, p_bench_3, p_bench_3_winter, p_bridge_2, p_bridge_2_winter, p_lamp_2, p_lamp_2_winter, p_lamp_2_night, p_lantern_2, p_lantern_2_night, p_cart_2, p_cart_2_winter, p_barrel_2, p_crate_2, p_scarecrow_2, p_scarecrow_2_winter, p_birdhouse_2, p_birdhouse_2_winter],
    backgrounds: [b_golden_wood, b_maple_hills, b_orchard_lane],
    fx: [f_autumn_leaf_fall, f_autumn_leaf_whirl, f_autumn_campfire_embers, f_autumn_crisp_air, f_autumn_leaf_jump, f_autumn_harvest_pickup],
  },
};
