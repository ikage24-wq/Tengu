// The art library's Candy land theme (docs/library.md, pack 8 "Whimsy"): lollipops, gumdrops, frosting hills. Its palette (made the Colours
// tool's way from its key colours: lit warm, shaded cool, a soft ink), its saved props (with their season and night
// looks), its background sets and its effects. Its generators (gen.js) draft more from any seed; the studio's Library
// tool loads this file when the theme is browsed (the game never imports the library: an item goes into the game
// only when the player adds it).
import p_lollitree_1 from './props/lollitree_1.js';
import p_lollitree_1_spring from './props/lollitree_1_spring.js';
import p_lollitree_1_autumn from './props/lollitree_1_autumn.js';
import p_lollitree_1_winter from './props/lollitree_1_winter.js';
import p_lollitree_2 from './props/lollitree_2.js';
import p_lollitree_2_winter from './props/lollitree_2_winter.js';
import p_lollitree_3 from './props/lollitree_3.js';
import p_lollitree_4 from './props/lollitree_4.js';
import p_lollitree_4_autumn from './props/lollitree_4_autumn.js';
import p_gumdrops_1 from './props/gumdrops_1.js';
import p_gumdrops_1_winter from './props/gumdrops_1_winter.js';
import p_gumdrops_2 from './props/gumdrops_2.js';
import p_gumdrops_3 from './props/gumdrops_3.js';
import p_gumdrops_3_winter from './props/gumdrops_3_winter.js';
import p_frostmound_1 from './props/frostmound_1.js';
import p_frostmound_1_spring from './props/frostmound_1_spring.js';
import p_frostmound_1_winter from './props/frostmound_1_winter.js';
import p_frostmound_2 from './props/frostmound_2.js';
import p_frostmound_3 from './props/frostmound_3.js';
import p_canefence_1 from './props/canefence_1.js';
import p_canefence_1_winter from './props/canefence_1_winter.js';
import p_canefence_2 from './props/canefence_2.js';
import p_canefence_3 from './props/canefence_3.js';
import p_canefence_3_winter from './props/canefence_3_winter.js';
import p_flosstree_1 from './props/flosstree_1.js';
import p_flosstree_1_spring from './props/flosstree_1_spring.js';
import p_flosstree_1_autumn from './props/flosstree_1_autumn.js';
import p_flosstree_1_winter from './props/flosstree_1_winter.js';
import p_flosstree_2 from './props/flosstree_2.js';
import p_flosstree_2_winter from './props/flosstree_2_winter.js';
import p_flosstree_3 from './props/flosstree_3.js';
import p_candyflowers_1 from './props/candyflowers_1.js';
import p_candyflowers_1_autumn from './props/candyflowers_1_autumn.js';
import p_candyflowers_1_winter from './props/candyflowers_1_winter.js';
import p_candyflowers_2 from './props/candyflowers_2.js';
import p_candyflowers_3 from './props/candyflowers_3.js';
import p_candygrass_1 from './props/candygrass_1.js';
import p_candygrass_1_spring from './props/candygrass_1_spring.js';
import p_candygrass_1_autumn from './props/candygrass_1_autumn.js';
import p_candygrass_1_winter from './props/candygrass_1_winter.js';
import p_candygrass_2 from './props/candygrass_2.js';
import p_candymush_1 from './props/candymush_1.js';
import p_candymush_1_winter from './props/candymush_1_winter.js';
import p_candymush_2 from './props/candymush_2.js';
import p_candymush_3 from './props/candymush_3.js';
import p_gumballlamp_1 from './props/gumballlamp_1.js';
import p_gumballlamp_1_winter from './props/gumballlamp_1_winter.js';
import p_gumballlamp_1_night from './props/gumballlamp_1_night.js';
import p_gumballlamp_2 from './props/gumballlamp_2.js';
import p_gumballlamp_2_night from './props/gumballlamp_2_night.js';
import p_chocobench_1 from './props/chocobench_1.js';
import p_chocobench_1_winter from './props/chocobench_1_winter.js';
import p_chocobench_2 from './props/chocobench_2.js';
import p_sweets_1 from './props/sweets_1.js';
import p_sweets_2 from './props/sweets_2.js';
import p_sweets_3 from './props/sweets_3.js';
import p_rockcandy_1 from './props/rockcandy_1.js';
import p_rockcandy_1_night from './props/rockcandy_1_night.js';
import p_rockcandy_2 from './props/rockcandy_2.js';
import p_rockcandy_2_night from './props/rockcandy_2_night.js';
import p_mallows_1 from './props/mallows_1.js';
import p_mallows_1_winter from './props/mallows_1_winter.js';
import p_mallows_2 from './props/mallows_2.js';
import p_swirlarch_1 from './props/swirlarch_1.js';
import p_swirlarch_1_spring from './props/swirlarch_1_spring.js';
import p_swirlarch_1_winter from './props/swirlarch_1_winter.js';
import p_candysign_1 from './props/candysign_1.js';
import p_candysign_1_winter from './props/candysign_1_winter.js';
import p_candysign_2 from './props/candysign_2.js';
import p_jellypool_1 from './props/jellypool_1.js';
import p_jellypool_1_winter from './props/jellypool_1_winter.js';
import p_jellypool_2 from './props/jellypool_2.js';
import b_candy_frosting_hills from './backgrounds/candy_frosting_hills.js';
import b_candy_lollipop_forest from './backgrounds/candy_lollipop_forest.js';
import b_candy_chocolate_river from './backgrounds/candy_chocolate_river.js';
import f_candy_sprinkle_drift from './fx/candy_sprinkle_drift.js';
import f_candy_sugar_sparkle from './fx/candy_sugar_sparkle.js';
import f_candy_floss_drift from './fx/candy_floss_drift.js';
import f_candy_lolly_swirl from './fx/candy_lolly_swirl.js';
import f_candy_sweet_burst from './fx/candy_sweet_burst.js';
import f_candy_sugar_rush from './fx/candy_sugar_rush.js';
import f_candy_gumdrop_pickup from './fx/candy_gumdrop_pickup.js';
import f_candy_heart_shower from './fx/candy_heart_shower.js';

export default {
  id: "candy_land",
  name: "Candy land",
  pack: "whimsy",
  mood: "lollipops, gumdrops, frosting hills",
  palette: {
    candy_pink: ["#f9e2e9","#f5a8c7","#f65aa9","#e415a0","#7d1c6d"],
    candy_berry: ["#f6dbdd","#ef96a6","#ee4a78","#c61b68","#651b49"],
    candy_mint: ["#e6f5ee","#afe5d1","#6fd8bc","#39b8ab","#2b6164"],
    candy_apple: ["#eef2df","#cee3a2","#a6d860","#66af32","#335b25"],
    candy_sky: ["#e2f4f9","#a8dcf5","#5ab5f6","#156be4","#1c347d"],
    candy_lemon: ["#f9f4e2","#f5e6a8","#f6d55a","#e49615","#7d481c"],
    candy_grape: ["#efe4f6","#cfb0ed","#9c69e7","#672ad0","#422673"],
    candy_caramel: ["#f0e8d1","#e5c58f","#e09848","#ad5524","#54271c"],
    candy_cocoa: ["#d0bcad","#ba8d77","#9c5c48","#5f322f","#331e20"],
    candy_icing: ["#fcf8f9","#f4e7e9","#eacdd5","#cd98af","#985d80"],
  },
  items: {
    props: [p_lollitree_1, p_lollitree_1_spring, p_lollitree_1_autumn, p_lollitree_1_winter, p_lollitree_2, p_lollitree_2_winter, p_lollitree_3, p_lollitree_4, p_lollitree_4_autumn, p_gumdrops_1, p_gumdrops_1_winter, p_gumdrops_2, p_gumdrops_3, p_gumdrops_3_winter, p_frostmound_1, p_frostmound_1_spring, p_frostmound_1_winter, p_frostmound_2, p_frostmound_3, p_canefence_1, p_canefence_1_winter, p_canefence_2, p_canefence_3, p_canefence_3_winter, p_flosstree_1, p_flosstree_1_spring, p_flosstree_1_autumn, p_flosstree_1_winter, p_flosstree_2, p_flosstree_2_winter, p_flosstree_3, p_candyflowers_1, p_candyflowers_1_autumn, p_candyflowers_1_winter, p_candyflowers_2, p_candyflowers_3, p_candygrass_1, p_candygrass_1_spring, p_candygrass_1_autumn, p_candygrass_1_winter, p_candygrass_2, p_candymush_1, p_candymush_1_winter, p_candymush_2, p_candymush_3, p_gumballlamp_1, p_gumballlamp_1_winter, p_gumballlamp_1_night, p_gumballlamp_2, p_gumballlamp_2_night, p_chocobench_1, p_chocobench_1_winter, p_chocobench_2, p_sweets_1, p_sweets_2, p_sweets_3, p_rockcandy_1, p_rockcandy_1_night, p_rockcandy_2, p_rockcandy_2_night, p_mallows_1, p_mallows_1_winter, p_mallows_2, p_swirlarch_1, p_swirlarch_1_spring, p_swirlarch_1_winter, p_candysign_1, p_candysign_1_winter, p_candysign_2, p_jellypool_1, p_jellypool_1_winter, p_jellypool_2],
    backgrounds: [b_candy_frosting_hills, b_candy_lollipop_forest, b_candy_chocolate_river],
    fx: [f_candy_sprinkle_drift, f_candy_sugar_sparkle, f_candy_floss_drift, f_candy_lolly_swirl, f_candy_sweet_burst, f_candy_sugar_rush, f_candy_gumdrop_pickup, f_candy_heart_shower],
  },
};
