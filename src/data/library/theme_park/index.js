// The art library's Theme park theme (docs/library.md, pack 13 "Fun places"): coasters, carousel, ticket booths. Its palette (made the Colours
// tool's way from its key colours), its saved props (with their season and night looks), its background sets and its
// effects. Its generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme
// is browsed (the game never imports the library: an item goes into the game only when the player adds it).
import p_coaster_1 from './props/coaster_1.js';
import p_coaster_1_winter from './props/coaster_1_winter.js';
import p_coaster_1_night from './props/coaster_1_night.js';
import p_coaster_2 from './props/coaster_2.js';
import p_coaster_2_winter from './props/coaster_2_winter.js';
import p_coaster_2_night from './props/coaster_2_night.js';
import p_coaster_3 from './props/coaster_3.js';
import p_coaster_3_winter from './props/coaster_3_winter.js';
import p_coaster_3_night from './props/coaster_3_night.js';
import p_coaster_4 from './props/coaster_4.js';
import p_coaster_4_winter from './props/coaster_4_winter.js';
import p_coaster_4_night from './props/coaster_4_night.js';
import p_coastercar_1 from './props/coastercar_1.js';
import p_coastercar_1_night from './props/coastercar_1_night.js';
import p_coastercar_2 from './props/coastercar_2.js';
import p_coastercar_2_night from './props/coastercar_2_night.js';
import p_coastercar_3 from './props/coastercar_3.js';
import p_coastercar_3_night from './props/coastercar_3_night.js';
import p_coastercar_4 from './props/coastercar_4.js';
import p_coastercar_4_night from './props/coastercar_4_night.js';
import p_carousel_1 from './props/carousel_1.js';
import p_carousel_1_winter from './props/carousel_1_winter.js';
import p_carousel_1_night from './props/carousel_1_night.js';
import p_carousel_2 from './props/carousel_2.js';
import p_carousel_2_winter from './props/carousel_2_winter.js';
import p_carousel_2_night from './props/carousel_2_night.js';
import p_teacup_1 from './props/teacup_1.js';
import p_teacup_1_winter from './props/teacup_1_winter.js';
import p_teacup_2 from './props/teacup_2.js';
import p_teacup_2_winter from './props/teacup_2_winter.js';
import p_ferris_1 from './props/ferris_1.js';
import p_ferris_1_winter from './props/ferris_1_winter.js';
import p_ferris_1_night from './props/ferris_1_night.js';
import p_droptower_1 from './props/droptower_1.js';
import p_droptower_1_winter from './props/droptower_1_winter.js';
import p_droptower_1_night from './props/droptower_1_night.js';
import p_swingride_1 from './props/swingride_1.js';
import p_swingride_1_winter from './props/swingride_1_winter.js';
import p_swingride_1_night from './props/swingride_1_night.js';
import p_bumpercar_1 from './props/bumpercar_1.js';
import p_bumpercar_1_night from './props/bumpercar_1_night.js';
import p_bumpercar_2 from './props/bumpercar_2.js';
import p_bumpercar_2_night from './props/bumpercar_2_night.js';
import p_arch_1 from './props/arch_1.js';
import p_arch_1_winter from './props/arch_1_winter.js';
import p_arch_1_night from './props/arch_1_night.js';
import p_fountain_1 from './props/fountain_1.js';
import p_fountain_1_winter from './props/fountain_1_winter.js';
import p_fountain_1_night from './props/fountain_1_night.js';
import p_stall_1 from './props/stall_1.js';
import p_stall_1_winter from './props/stall_1_winter.js';
import p_stall_1_night from './props/stall_1_night.js';
import p_stall_2 from './props/stall_2.js';
import p_stall_2_winter from './props/stall_2_winter.js';
import p_stall_2_night from './props/stall_2_night.js';
import p_stall_3 from './props/stall_3.js';
import p_stall_3_winter from './props/stall_3_winter.js';
import p_stall_3_night from './props/stall_3_night.js';
import p_stall_4 from './props/stall_4.js';
import p_stall_4_winter from './props/stall_4_winter.js';
import p_stall_4_night from './props/stall_4_night.js';
import p_stall_5 from './props/stall_5.js';
import p_stall_5_winter from './props/stall_5_winter.js';
import p_stall_5_night from './props/stall_5_night.js';
import p_stall_6 from './props/stall_6.js';
import p_stall_6_winter from './props/stall_6_winter.js';
import p_stall_6_night from './props/stall_6_night.js';
import p_cart_1 from './props/cart_1.js';
import p_cart_1_winter from './props/cart_1_winter.js';
import p_cart_1_night from './props/cart_1_night.js';
import p_cart_2 from './props/cart_2.js';
import p_cart_2_winter from './props/cart_2_winter.js';
import p_cart_2_night from './props/cart_2_night.js';
import p_cart_3 from './props/cart_3.js';
import p_cart_3_winter from './props/cart_3_winter.js';
import p_cart_3_night from './props/cart_3_night.js';
import p_bench_1 from './props/bench_1.js';
import p_bench_1_winter from './props/bench_1_winter.js';
import p_bench_2 from './props/bench_2.js';
import p_bench_2_winter from './props/bench_2_winter.js';
import p_lamp_1 from './props/lamp_1.js';
import p_lamp_1_winter from './props/lamp_1_winter.js';
import p_lamp_1_night from './props/lamp_1_night.js';
import p_lamp_2 from './props/lamp_2.js';
import p_lamp_2_winter from './props/lamp_2_winter.js';
import p_lamp_2_night from './props/lamp_2_night.js';
import p_lamp_3 from './props/lamp_3.js';
import p_lamp_3_winter from './props/lamp_3_winter.js';
import p_lamp_3_night from './props/lamp_3_night.js';
import p_bin_1 from './props/bin_1.js';
import p_bin_1_winter from './props/bin_1_winter.js';
import p_bin_2 from './props/bin_2.js';
import p_bin_2_winter from './props/bin_2_winter.js';
import p_planter_1 from './props/planter_1.js';
import p_planter_1_spring from './props/planter_1_spring.js';
import p_planter_1_summer from './props/planter_1_summer.js';
import p_planter_1_autumn from './props/planter_1_autumn.js';
import p_planter_1_winter from './props/planter_1_winter.js';
import p_planter_2 from './props/planter_2.js';
import p_planter_2_spring from './props/planter_2_spring.js';
import p_planter_2_summer from './props/planter_2_summer.js';
import p_planter_2_autumn from './props/planter_2_autumn.js';
import p_planter_2_winter from './props/planter_2_winter.js';
import p_planter_3 from './props/planter_3.js';
import p_planter_3_spring from './props/planter_3_spring.js';
import p_planter_3_summer from './props/planter_3_summer.js';
import p_planter_3_autumn from './props/planter_3_autumn.js';
import p_planter_3_winter from './props/planter_3_winter.js';
import p_tree_1 from './props/tree_1.js';
import p_tree_1_spring from './props/tree_1_spring.js';
import p_tree_1_summer from './props/tree_1_summer.js';
import p_tree_1_autumn from './props/tree_1_autumn.js';
import p_tree_1_winter from './props/tree_1_winter.js';
import p_fence_1 from './props/fence_1.js';
import p_fence_1_winter from './props/fence_1_winter.js';
import p_fence_2 from './props/fence_2.js';
import p_fence_2_winter from './props/fence_2_winter.js';
import p_sign_1 from './props/sign_1.js';
import p_sign_1_winter from './props/sign_1_winter.js';
import p_sign_2 from './props/sign_2.js';
import p_sign_2_winter from './props/sign_2_winter.js';
import p_sign_3 from './props/sign_3.js';
import p_sign_3_winter from './props/sign_3_winter.js';
import p_flag_1 from './props/flag_1.js';
import p_flag_1_winter from './props/flag_1_winter.js';
import p_flag_2 from './props/flag_2.js';
import p_flag_2_winter from './props/flag_2_winter.js';
import p_balloons_1 from './props/balloons_1.js';
import p_balloons_2 from './props/balloons_2.js';
import b_midway from './backgrounds/midway.js';
import b_coaster_hills from './backgrounds/coaster_hills.js';
import b_castle_plaza from './backgrounds/castle_plaza.js';
import f_theme_park_confetti_burst from './fx/theme_park_confetti_burst.js';
import f_theme_park_confetti_drift from './fx/theme_park_confetti_drift.js';
import f_theme_park_balloons_rising from './fx/theme_park_balloons_rising.js';
import f_theme_park_ride_lights from './fx/theme_park_ride_lights.js';
import f_theme_park_popcorn_pop from './fx/theme_park_popcorn_pop.js';
import f_theme_park_whee from './fx/theme_park_whee.js';
import f_theme_park_prize_win from './fx/theme_park_prize_win.js';

export default {
  id: "theme_park",
  name: "Theme park",
  pack: "fun",
  mood: "coasters, carousel, ticket booths",
  palette: {
    theme_park_pink: ["#f8e2e4","#f2abb8","#f15f89","#de1c73","#792057"],
    theme_park_blue: ["#e2f6f8","#a5e2f2","#59c3f1","#1c7fd8","#1e3d74"],
    theme_park_sun: ["#f8f4e2","#f2e3a8","#f1ce5c","#da8f1c","#77451f"],
    theme_park_mint: ["#d3ecdf","#97dcbe","#56d0a8","#329e8c","#214d4d"],
    theme_park_lilac: ["#efe5f5","#ceb3ea","#9c70e0","#6932c7","#432a6f"],
    theme_park_red: ["#f7e2e0","#ef9b9c","#ee5060","#cb1c4b","#6a1c3e"],
    theme_park_wood: ["#e8dfcf","#d4b797","#c4885a","#8f4f38","#442622"],
    theme_park_steel: ["#dad8e1","#acaac3","#7a7aa6","#585277","#312b3e"],
    theme_park_stone: ["#efebed","#d5c8cf","#b69bab","#8f6b86","#5a3f58"],
    theme_park_leaf: ["#d8e7d0","#a6d398","#6ac25c","#3a8d3c","#234429"],
    theme_park_autumn: ["#f3e6d0","#edbf89","#ee8a3c","#bb4418","#5b1f18"],
    theme_park_snow: ["#e6eef4","#b8cde5","#7b9cd6","#4059ba","#303269"],
    theme_park_navy: ["#aca8c7","#7674af","#4a4e8c","#312e52","#252032"],
  },
  items: {
    props: [p_coaster_1, p_coaster_1_winter, p_coaster_1_night, p_coaster_2, p_coaster_2_winter, p_coaster_2_night, p_coaster_3, p_coaster_3_winter, p_coaster_3_night, p_coaster_4, p_coaster_4_winter, p_coaster_4_night, p_coastercar_1, p_coastercar_1_night, p_coastercar_2, p_coastercar_2_night, p_coastercar_3, p_coastercar_3_night, p_coastercar_4, p_coastercar_4_night, p_carousel_1, p_carousel_1_winter, p_carousel_1_night, p_carousel_2, p_carousel_2_winter, p_carousel_2_night, p_teacup_1, p_teacup_1_winter, p_teacup_2, p_teacup_2_winter, p_ferris_1, p_ferris_1_winter, p_ferris_1_night, p_droptower_1, p_droptower_1_winter, p_droptower_1_night, p_swingride_1, p_swingride_1_winter, p_swingride_1_night, p_bumpercar_1, p_bumpercar_1_night, p_bumpercar_2, p_bumpercar_2_night, p_arch_1, p_arch_1_winter, p_arch_1_night, p_fountain_1, p_fountain_1_winter, p_fountain_1_night, p_stall_1, p_stall_1_winter, p_stall_1_night, p_stall_2, p_stall_2_winter, p_stall_2_night, p_stall_3, p_stall_3_winter, p_stall_3_night, p_stall_4, p_stall_4_winter, p_stall_4_night, p_stall_5, p_stall_5_winter, p_stall_5_night, p_stall_6, p_stall_6_winter, p_stall_6_night, p_cart_1, p_cart_1_winter, p_cart_1_night, p_cart_2, p_cart_2_winter, p_cart_2_night, p_cart_3, p_cart_3_winter, p_cart_3_night, p_bench_1, p_bench_1_winter, p_bench_2, p_bench_2_winter, p_lamp_1, p_lamp_1_winter, p_lamp_1_night, p_lamp_2, p_lamp_2_winter, p_lamp_2_night, p_lamp_3, p_lamp_3_winter, p_lamp_3_night, p_bin_1, p_bin_1_winter, p_bin_2, p_bin_2_winter, p_planter_1, p_planter_1_spring, p_planter_1_summer, p_planter_1_autumn, p_planter_1_winter, p_planter_2, p_planter_2_spring, p_planter_2_summer, p_planter_2_autumn, p_planter_2_winter, p_planter_3, p_planter_3_spring, p_planter_3_summer, p_planter_3_autumn, p_planter_3_winter, p_tree_1, p_tree_1_spring, p_tree_1_summer, p_tree_1_autumn, p_tree_1_winter, p_fence_1, p_fence_1_winter, p_fence_2, p_fence_2_winter, p_sign_1, p_sign_1_winter, p_sign_2, p_sign_2_winter, p_sign_3, p_sign_3_winter, p_flag_1, p_flag_1_winter, p_flag_2, p_flag_2_winter, p_balloons_1, p_balloons_2],
    backgrounds: [b_midway, b_coaster_hills, b_castle_plaza],
    fx: [f_theme_park_confetti_burst, f_theme_park_confetti_drift, f_theme_park_balloons_rising, f_theme_park_ride_lights, f_theme_park_popcorn_pop, f_theme_park_whee, f_theme_park_prize_win],
  },
};
