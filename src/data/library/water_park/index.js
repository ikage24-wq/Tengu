// The art library's Water park theme (docs/library.md, pack 13 "Fun places"): slides, wave pool, floaties. Its palette (made the Colours
// tool's way from its key colours), its saved props (with their season and night looks), its background sets and its
// effects. Its generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme
// is browsed (the game never imports the library: an item goes into the game only when the player adds it).
import p_slide_1 from './props/slide_1.js';
import p_slide_1_winter from './props/slide_1_winter.js';
import p_slide_2 from './props/slide_2.js';
import p_slide_2_winter from './props/slide_2_winter.js';
import p_slide_3 from './props/slide_3.js';
import p_slide_3_winter from './props/slide_3_winter.js';
import p_slide_4 from './props/slide_4.js';
import p_slide_4_winter from './props/slide_4_winter.js';
import p_tube_1 from './props/tube_1.js';
import p_tube_1_winter from './props/tube_1_winter.js';
import p_tube_2 from './props/tube_2.js';
import p_tube_2_winter from './props/tube_2_winter.js';
import p_tube_3 from './props/tube_3.js';
import p_tube_3_winter from './props/tube_3_winter.js';
import p_tube_4 from './props/tube_4.js';
import p_tube_4_winter from './props/tube_4_winter.js';
import p_floatie_1 from './props/floatie_1.js';
import p_floatie_2 from './props/floatie_2.js';
import p_floatie_3 from './props/floatie_3.js';
import p_floatie_4 from './props/floatie_4.js';
import p_floatie_5 from './props/floatie_5.js';
import p_floatie_6 from './props/floatie_6.js';
import p_floatie_7 from './props/floatie_7.js';
import p_floatie_8 from './props/floatie_8.js';
import p_lounger_1 from './props/lounger_1.js';
import p_lounger_1_winter from './props/lounger_1_winter.js';
import p_lounger_2 from './props/lounger_2.js';
import p_lounger_2_winter from './props/lounger_2_winter.js';
import p_lounger_3 from './props/lounger_3.js';
import p_lounger_3_winter from './props/lounger_3_winter.js';
import p_lounger_4 from './props/lounger_4.js';
import p_lounger_4_winter from './props/lounger_4_winter.js';
import p_pooledge_1 from './props/pooledge_1.js';
import p_pooledge_1_winter from './props/pooledge_1_winter.js';
import p_pooledge_2 from './props/pooledge_2.js';
import p_pooledge_2_winter from './props/pooledge_2_winter.js';
import p_pooledge_3 from './props/pooledge_3.js';
import p_pooledge_3_winter from './props/pooledge_3_winter.js';
import p_pooledge_4 from './props/pooledge_4.js';
import p_pooledge_4_winter from './props/pooledge_4_winter.js';
import p_splashpad_1 from './props/splashpad_1.js';
import p_splashpad_1_winter from './props/splashpad_1_winter.js';
import p_splashpad_2 from './props/splashpad_2.js';
import p_splashpad_2_winter from './props/splashpad_2_winter.js';
import p_splashpad_3 from './props/splashpad_3.js';
import p_splashpad_3_winter from './props/splashpad_3_winter.js';
import p_splashpad_4 from './props/splashpad_4.js';
import p_splashpad_4_winter from './props/splashpad_4_winter.js';
import p_lifeguard_1 from './props/lifeguard_1.js';
import p_lifeguard_1_winter from './props/lifeguard_1_winter.js';
import p_poolkit_1 from './props/poolkit_1.js';
import p_poolkit_1_winter from './props/poolkit_1_winter.js';
import p_poolkit_2 from './props/poolkit_2.js';
import p_poolkit_2_winter from './props/poolkit_2_winter.js';
import p_poolkit_3 from './props/poolkit_3.js';
import p_poolkit_3_winter from './props/poolkit_3_winter.js';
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
import p_cart_1 from './props/cart_1.js';
import p_cart_1_winter from './props/cart_1_winter.js';
import p_cart_1_night from './props/cart_1_night.js';
import p_cart_2 from './props/cart_2.js';
import p_cart_2_winter from './props/cart_2_winter.js';
import p_cart_2_night from './props/cart_2_night.js';
import p_lamp_1 from './props/lamp_1.js';
import p_lamp_1_winter from './props/lamp_1_winter.js';
import p_lamp_1_night from './props/lamp_1_night.js';
import p_lamp_2 from './props/lamp_2.js';
import p_lamp_2_winter from './props/lamp_2_winter.js';
import p_lamp_2_night from './props/lamp_2_night.js';
import p_bin_1 from './props/bin_1.js';
import p_bin_1_winter from './props/bin_1_winter.js';
import p_planter_1 from './props/planter_1.js';
import p_planter_1_spring from './props/planter_1_spring.js';
import p_planter_1_summer from './props/planter_1_summer.js';
import p_planter_1_autumn from './props/planter_1_autumn.js';
import p_planter_1_winter from './props/planter_1_winter.js';
import p_tree_1 from './props/tree_1.js';
import p_tree_1_spring from './props/tree_1_spring.js';
import p_tree_1_summer from './props/tree_1_summer.js';
import p_tree_1_autumn from './props/tree_1_autumn.js';
import p_tree_1_winter from './props/tree_1_winter.js';
import p_tree_2 from './props/tree_2.js';
import p_tree_2_spring from './props/tree_2_spring.js';
import p_tree_2_summer from './props/tree_2_summer.js';
import p_tree_2_autumn from './props/tree_2_autumn.js';
import p_tree_2_winter from './props/tree_2_winter.js';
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
import b_slide_hill from './backgrounds/slide_hill.js';
import b_wave_pool from './backgrounds/wave_pool.js';
import b_lazy_river from './backgrounds/lazy_river.js';
import f_water_park_big_splash from './fx/water_park_big_splash.js';
import f_water_park_pool_ripples from './fx/water_park_pool_ripples.js';
import f_water_park_water_glints from './fx/water_park_water_glints.js';
import f_water_park_slide_drips from './fx/water_park_slide_drips.js';
import f_water_park_sploosh from './fx/water_park_sploosh.js';
import f_water_park_pool_bubbles from './fx/water_park_pool_bubbles.js';
import f_water_park_beach_ball_bonk from './fx/water_park_beach_ball_bonk.js';

export default {
  id: "water_park",
  name: "Water park",
  pack: "fun",
  mood: "slides, wave pool, floaties",
  palette: {
    water_park_aqua: ["#cbf2f2","#85e1ec","#38c8ec","#197bb5","#173456"],
    water_park_pool: ["#b1d7e4","#6fb4d9","#2a86d2","#204785","#161e3c"],
    water_park_sand: ["#f4f1e6","#e5d7b8","#d6af7a","#ba7240","#693e30"],
    water_park_coral: ["#f8e4e2","#f2abac","#f15f71","#de1c54","#792048"],
    water_park_lime: ["#e1e9c6","#bfdb87","#94d244","#55962a","#24431b"],
    water_park_sun: ["#f8f4e2","#f1e1a2","#f0cc57","#d58a1b","#72421e"],
    water_park_orange: ["#f8f0e2","#f0ca9d","#f09651","#d04b1b","#6d241c"],
    water_park_lilac: ["#efe5f5","#cfb3ea","#9d71e0","#6933c7","#432a6f"],
    water_park_teak: ["#e5ddcc","#d1b794","#c08a58","#895238","#3f2521"],
    water_park_leaf: ["#b1dab8","#76c88d","#3eb46a","#2b7050","#1b372f"],
    water_park_steel: ["#e0dfea","#afb1ce","#7c86b4","#515288","#343148"],
    water_park_tile: ["#e7f3f0","#b9e4dd","#7dd3cf","#44a8b6","#325867"],
    water_park_snow: ["#e6eef4","#b8cde5","#7b9cd6","#4059ba","#303269"],
  },
  items: {
    props: [p_slide_1, p_slide_1_winter, p_slide_2, p_slide_2_winter, p_slide_3, p_slide_3_winter, p_slide_4, p_slide_4_winter, p_tube_1, p_tube_1_winter, p_tube_2, p_tube_2_winter, p_tube_3, p_tube_3_winter, p_tube_4, p_tube_4_winter, p_floatie_1, p_floatie_2, p_floatie_3, p_floatie_4, p_floatie_5, p_floatie_6, p_floatie_7, p_floatie_8, p_lounger_1, p_lounger_1_winter, p_lounger_2, p_lounger_2_winter, p_lounger_3, p_lounger_3_winter, p_lounger_4, p_lounger_4_winter, p_pooledge_1, p_pooledge_1_winter, p_pooledge_2, p_pooledge_2_winter, p_pooledge_3, p_pooledge_3_winter, p_pooledge_4, p_pooledge_4_winter, p_splashpad_1, p_splashpad_1_winter, p_splashpad_2, p_splashpad_2_winter, p_splashpad_3, p_splashpad_3_winter, p_splashpad_4, p_splashpad_4_winter, p_lifeguard_1, p_lifeguard_1_winter, p_poolkit_1, p_poolkit_1_winter, p_poolkit_2, p_poolkit_2_winter, p_poolkit_3, p_poolkit_3_winter, p_stall_1, p_stall_1_winter, p_stall_1_night, p_stall_2, p_stall_2_winter, p_stall_2_night, p_stall_3, p_stall_3_winter, p_stall_3_night, p_stall_4, p_stall_4_winter, p_stall_4_night, p_cart_1, p_cart_1_winter, p_cart_1_night, p_cart_2, p_cart_2_winter, p_cart_2_night, p_lamp_1, p_lamp_1_winter, p_lamp_1_night, p_lamp_2, p_lamp_2_winter, p_lamp_2_night, p_bin_1, p_bin_1_winter, p_planter_1, p_planter_1_spring, p_planter_1_summer, p_planter_1_autumn, p_planter_1_winter, p_tree_1, p_tree_1_spring, p_tree_1_summer, p_tree_1_autumn, p_tree_1_winter, p_tree_2, p_tree_2_spring, p_tree_2_summer, p_tree_2_autumn, p_tree_2_winter, p_fence_1, p_fence_1_winter, p_fence_2, p_fence_2_winter, p_sign_1, p_sign_1_winter, p_sign_2, p_sign_2_winter, p_sign_3, p_sign_3_winter, p_flag_1, p_flag_1_winter],
    backgrounds: [b_slide_hill, b_wave_pool, b_lazy_river],
    fx: [f_water_park_big_splash, f_water_park_pool_ripples, f_water_park_water_glints, f_water_park_slide_drips, f_water_park_sploosh, f_water_park_pool_bubbles, f_water_park_beach_ball_bonk],
  },
};
