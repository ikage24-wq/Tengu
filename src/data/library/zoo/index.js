// The art library's Zoo theme (docs/library.md, pack 13 "Fun places"): paths, maps, popcorn carts, animal friends. Its palette (made the Colours
// tool's way from its key colours), its saved props (with their season and night looks), its background sets and its
// effects. Its generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme
// is browsed (the game never imports the library: an item goes into the game only when the player adds it).
import p_path_1 from './props/path_1.js';
import p_path_1_winter from './props/path_1_winter.js';
import p_path_2 from './props/path_2.js';
import p_path_2_winter from './props/path_2_winter.js';
import p_path_3 from './props/path_3.js';
import p_path_3_winter from './props/path_3_winter.js';
import p_path_4 from './props/path_4.js';
import p_path_4_winter from './props/path_4_winter.js';
import p_exhibit_1 from './props/exhibit_1.js';
import p_exhibit_1_winter from './props/exhibit_1_winter.js';
import p_exhibit_2 from './props/exhibit_2.js';
import p_exhibit_2_winter from './props/exhibit_2_winter.js';
import p_exhibit_3 from './props/exhibit_3.js';
import p_exhibit_3_winter from './props/exhibit_3_winter.js';
import p_exhibit_4 from './props/exhibit_4.js';
import p_exhibit_4_winter from './props/exhibit_4_winter.js';
import p_feeding_1 from './props/feeding_1.js';
import p_feeding_1_winter from './props/feeding_1_winter.js';
import p_feeding_2 from './props/feeding_2.js';
import p_feeding_2_winter from './props/feeding_2_winter.js';
import p_feeding_3 from './props/feeding_3.js';
import p_feeding_3_winter from './props/feeding_3_winter.js';
import p_feeding_4 from './props/feeding_4.js';
import p_feeding_4_winter from './props/feeding_4_winter.js';
import p_feeding_5 from './props/feeding_5.js';
import p_feeding_5_winter from './props/feeding_5_winter.js';
import p_wildtree_1 from './props/wildtree_1.js';
import p_wildtree_1_spring from './props/wildtree_1_spring.js';
import p_wildtree_1_summer from './props/wildtree_1_summer.js';
import p_wildtree_1_autumn from './props/wildtree_1_autumn.js';
import p_wildtree_1_winter from './props/wildtree_1_winter.js';
import p_wildtree_2 from './props/wildtree_2.js';
import p_wildtree_2_spring from './props/wildtree_2_spring.js';
import p_wildtree_2_summer from './props/wildtree_2_summer.js';
import p_wildtree_2_autumn from './props/wildtree_2_autumn.js';
import p_wildtree_2_winter from './props/wildtree_2_winter.js';
import p_rocks_1 from './props/rocks_1.js';
import p_rocks_1_winter from './props/rocks_1_winter.js';
import p_rocks_2 from './props/rocks_2.js';
import p_rocks_2_winter from './props/rocks_2_winter.js';
import p_rocks_3 from './props/rocks_3.js';
import p_rocks_3_winter from './props/rocks_3_winter.js';
import p_rocks_4 from './props/rocks_4.js';
import p_rocks_4_winter from './props/rocks_4_winter.js';
import p_hut_1 from './props/hut_1.js';
import p_hut_1_winter from './props/hut_1_winter.js';
import p_hut_1_night from './props/hut_1_night.js';
import p_hut_2 from './props/hut_2.js';
import p_hut_2_winter from './props/hut_2_winter.js';
import p_hut_2_night from './props/hut_2_night.js';
import p_hut_3 from './props/hut_3.js';
import p_hut_3_winter from './props/hut_3_winter.js';
import p_hut_3_night from './props/hut_3_night.js';
import p_train_1 from './props/train_1.js';
import p_train_1_night from './props/train_1_night.js';
import p_train_2 from './props/train_2.js';
import p_train_2_night from './props/train_2_night.js';
import p_train_3 from './props/train_3.js';
import p_train_3_night from './props/train_3_night.js';
import p_gate_1 from './props/gate_1.js';
import p_gate_1_winter from './props/gate_1_winter.js';
import p_gate_1_night from './props/gate_1_night.js';
import p_stall_1 from './props/stall_1.js';
import p_stall_1_winter from './props/stall_1_winter.js';
import p_stall_1_night from './props/stall_1_night.js';
import p_stall_2 from './props/stall_2.js';
import p_stall_2_winter from './props/stall_2_winter.js';
import p_stall_2_night from './props/stall_2_night.js';
import p_stall_3 from './props/stall_3.js';
import p_stall_3_winter from './props/stall_3_winter.js';
import p_stall_3_night from './props/stall_3_night.js';
import p_cart_1 from './props/cart_1.js';
import p_cart_1_winter from './props/cart_1_winter.js';
import p_cart_1_night from './props/cart_1_night.js';
import p_cart_2 from './props/cart_2.js';
import p_cart_2_winter from './props/cart_2_winter.js';
import p_cart_2_night from './props/cart_2_night.js';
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
import p_fence_3 from './props/fence_3.js';
import p_fence_3_winter from './props/fence_3_winter.js';
import p_sign_1 from './props/sign_1.js';
import p_sign_1_winter from './props/sign_1_winter.js';
import p_sign_2 from './props/sign_2.js';
import p_sign_2_winter from './props/sign_2_winter.js';
import b_savanna_view from './backgrounds/savanna_view.js';
import b_jungle_dome from './backgrounds/jungle_dome.js';
import b_zoo_path from './backgrounds/zoo_path.js';
import f_zoo_leaf_fall from './fx/zoo_leaf_fall.js';
import f_zoo_birdsong from './fx/zoo_birdsong.js';
import f_zoo_happy_hearts from './fx/zoo_happy_hearts.js';
import f_zoo_feeding_time from './fx/zoo_feeding_time.js';
import f_zoo_pond_ripples from './fx/zoo_pond_ripples.js';
import f_zoo_dappled_light from './fx/zoo_dappled_light.js';

export default {
  id: "zoo",
  name: "Zoo",
  pack: "fun",
  mood: "paths, maps, popcorn carts, animal friends",
  palette: {
    zoo_grass: ["#eaf1e1","#c1dea8","#8fcf6a","#51a73c","#2b5829"],
    zoo_sand: ["#f4f1e6","#e6d6b7","#d8af79","#bc703e","#6a3d2f"],
    zoo_orange: ["#f4e7d7","#ebba94","#e8804a","#bc3b20","#5e1d1c"],
    zoo_jungle: ["#a7d1a9","#6dbe7a","#3fa058","#295f40","#1c352b"],
    zoo_bark: ["#d6cab5","#c0a27f","#a8744a","#694132","#34201e"],
    zoo_stone: ["#e8e6e3","#c8c0b7","#a8988a","#7c685f","#483532"],
    zoo_pond: ["#d4eef1","#93d4e6","#4cb2e0","#266eb0","#1d3257"],
    zoo_banana: ["#f8f4e2","#f1e2a4","#f1ce58","#d78d1c","#73441e"],
    zoo_berry: ["#f6e5e3","#eba5a1","#e65a62","#c42649","#67213c"],
    zoo_bamboo: ["#ebebd4","#d2da99","#b4cc5a","#969a35","#4c4723"],
    zoo_teal: ["#9bd4c6","#5bc7b7","#2fa7a1","#1f5961","#193039"],
    zoo_snow: ["#e6eef4","#b8cde5","#7b9cd6","#4059ba","#303269"],
  },
  items: {
    props: [p_path_1, p_path_1_winter, p_path_2, p_path_2_winter, p_path_3, p_path_3_winter, p_path_4, p_path_4_winter, p_exhibit_1, p_exhibit_1_winter, p_exhibit_2, p_exhibit_2_winter, p_exhibit_3, p_exhibit_3_winter, p_exhibit_4, p_exhibit_4_winter, p_feeding_1, p_feeding_1_winter, p_feeding_2, p_feeding_2_winter, p_feeding_3, p_feeding_3_winter, p_feeding_4, p_feeding_4_winter, p_feeding_5, p_feeding_5_winter, p_wildtree_1, p_wildtree_1_spring, p_wildtree_1_summer, p_wildtree_1_autumn, p_wildtree_1_winter, p_wildtree_2, p_wildtree_2_spring, p_wildtree_2_summer, p_wildtree_2_autumn, p_wildtree_2_winter, p_rocks_1, p_rocks_1_winter, p_rocks_2, p_rocks_2_winter, p_rocks_3, p_rocks_3_winter, p_rocks_4, p_rocks_4_winter, p_hut_1, p_hut_1_winter, p_hut_1_night, p_hut_2, p_hut_2_winter, p_hut_2_night, p_hut_3, p_hut_3_winter, p_hut_3_night, p_train_1, p_train_1_night, p_train_2, p_train_2_night, p_train_3, p_train_3_night, p_gate_1, p_gate_1_winter, p_gate_1_night, p_stall_1, p_stall_1_winter, p_stall_1_night, p_stall_2, p_stall_2_winter, p_stall_2_night, p_stall_3, p_stall_3_winter, p_stall_3_night, p_cart_1, p_cart_1_winter, p_cart_1_night, p_cart_2, p_cart_2_winter, p_cart_2_night, p_bench_1, p_bench_1_winter, p_bench_2, p_bench_2_winter, p_lamp_1, p_lamp_1_winter, p_lamp_1_night, p_lamp_2, p_lamp_2_winter, p_lamp_2_night, p_bin_1, p_bin_1_winter, p_planter_1, p_planter_1_spring, p_planter_1_summer, p_planter_1_autumn, p_planter_1_winter, p_tree_1, p_tree_1_spring, p_tree_1_summer, p_tree_1_autumn, p_tree_1_winter, p_tree_2, p_tree_2_spring, p_tree_2_summer, p_tree_2_autumn, p_tree_2_winter, p_fence_1, p_fence_1_winter, p_fence_2, p_fence_2_winter, p_fence_3, p_fence_3_winter, p_sign_1, p_sign_1_winter, p_sign_2, p_sign_2_winter],
    backgrounds: [b_savanna_view, b_jungle_dome, b_zoo_path],
    fx: [f_zoo_leaf_fall, f_zoo_birdsong, f_zoo_happy_hearts, f_zoo_feeding_time, f_zoo_pond_ripples, f_zoo_dappled_light],
  },
};
