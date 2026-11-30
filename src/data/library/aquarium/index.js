// The art library's Aquarium theme (docs/library.md, pack 13 "Fun places"): glass tunnels, blue light, jellies. Its palette (made the Colours
// tool's way from its key colours), its saved props (with their season and night looks), its background sets and its
// effects. Its generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme
// is browsed (the game never imports the library: an item goes into the game only when the player adds it).
import p_tank_1 from './props/tank_1.js';
import p_tank_1_night from './props/tank_1_night.js';
import p_tank_2 from './props/tank_2.js';
import p_tank_2_night from './props/tank_2_night.js';
import p_tank_3 from './props/tank_3.js';
import p_tank_3_night from './props/tank_3_night.js';
import p_tank_4 from './props/tank_4.js';
import p_tank_4_night from './props/tank_4_night.js';
import p_tank_5 from './props/tank_5.js';
import p_tank_5_night from './props/tank_5_night.js';
import p_tank_6 from './props/tank_6.js';
import p_tank_6_night from './props/tank_6_night.js';
import p_tank_7 from './props/tank_7.js';
import p_tank_7_night from './props/tank_7_night.js';
import p_tunnel_1 from './props/tunnel_1.js';
import p_tunnel_1_night from './props/tunnel_1_night.js';
import p_tunnel_2 from './props/tunnel_2.js';
import p_tunnel_2_night from './props/tunnel_2_night.js';
import p_coral_1 from './props/coral_1.js';
import p_coral_1_night from './props/coral_1_night.js';
import p_coral_2 from './props/coral_2.js';
import p_coral_2_night from './props/coral_2_night.js';
import p_coral_3 from './props/coral_3.js';
import p_coral_3_night from './props/coral_3_night.js';
import p_coral_4 from './props/coral_4.js';
import p_coral_4_night from './props/coral_4_night.js';
import p_coral_5 from './props/coral_5.js';
import p_coral_5_night from './props/coral_5_night.js';
import p_bench_1 from './props/bench_1.js';
import p_bench_2 from './props/bench_2.js';
import p_bench_3 from './props/bench_3.js';
import p_kelp_1 from './props/kelp_1.js';
import p_kelp_2 from './props/kelp_2.js';
import p_kelp_3 from './props/kelp_3.js';
import p_treasure_1 from './props/treasure_1.js';
import p_treasure_1_night from './props/treasure_1_night.js';
import p_treasure_2 from './props/treasure_2.js';
import p_treasure_2_night from './props/treasure_2_night.js';
import p_treasure_3 from './props/treasure_3.js';
import p_treasure_3_night from './props/treasure_3_night.js';
import p_treasure_4 from './props/treasure_4.js';
import p_treasure_4_night from './props/treasure_4_night.js';
import p_treasure_5 from './props/treasure_5.js';
import p_treasure_5_night from './props/treasure_5_night.js';
import p_feature_1 from './props/feature_1.js';
import p_feature_1_night from './props/feature_1_night.js';
import p_feature_2 from './props/feature_2.js';
import p_feature_2_night from './props/feature_2_night.js';
import p_feature_3 from './props/feature_3.js';
import p_feature_3_night from './props/feature_3_night.js';
import p_feature_4 from './props/feature_4.js';
import p_feature_4_night from './props/feature_4_night.js';
import p_feature_5 from './props/feature_5.js';
import p_feature_5_night from './props/feature_5_night.js';
import p_fitting_1 from './props/fitting_1.js';
import p_fitting_1_night from './props/fitting_1_night.js';
import p_fitting_2 from './props/fitting_2.js';
import p_fitting_2_night from './props/fitting_2_night.js';
import p_fitting_3 from './props/fitting_3.js';
import p_fitting_3_night from './props/fitting_3_night.js';
import p_fitting_4 from './props/fitting_4.js';
import p_fitting_4_night from './props/fitting_4_night.js';
import p_fitting_5 from './props/fitting_5.js';
import p_fitting_5_night from './props/fitting_5_night.js';
import p_stall_1 from './props/stall_1.js';
import p_stall_1_winter from './props/stall_1_winter.js';
import p_stall_1_night from './props/stall_1_night.js';
import p_stall_2 from './props/stall_2.js';
import p_stall_2_winter from './props/stall_2_winter.js';
import p_stall_2_night from './props/stall_2_night.js';
import p_stall_3 from './props/stall_3.js';
import p_stall_3_winter from './props/stall_3_winter.js';
import p_stall_3_night from './props/stall_3_night.js';
import p_bin_1 from './props/bin_1.js';
import p_fence_1 from './props/fence_1.js';
import p_fence_2 from './props/fence_2.js';
import b_big_tank from './backgrounds/big_tank.js';
import b_glass_tunnel from './backgrounds/glass_tunnel.js';
import b_seaside_aquarium from './backgrounds/seaside_aquarium.js';
import f_aquarium_bubbles_up from './fx/aquarium_bubbles_up.js';
import f_aquarium_caustics from './fx/aquarium_caustics.js';
import f_aquarium_glow_motes from './fx/aquarium_glow_motes.js';
import f_aquarium_shell_find from './fx/aquarium_shell_find.js';
import f_aquarium_wow from './fx/aquarium_wow.js';
import f_aquarium_tank_splash from './fx/aquarium_tank_splash.js';

export default {
  id: "aquarium",
  name: "Aquarium",
  pack: "fun",
  mood: "glass tunnels, blue light, jellies",
  palette: {
    aquarium_deep: ["#b0d4e3","#6eafd9","#2a7ed0","#204284","#161c3c"],
    aquarium_ice: ["#e2f8f8","#abecf2","#5fd5f1","#1c98de","#204a79"],
    aquarium_pink: ["#f6e4ec","#edb0d1","#e76aba","#d02ab0","#732671"],
    aquarium_coral: ["#f8eae2","#f2bcab","#f1755f","#de1c20","#792030"],
    aquarium_teal: ["#96d9cb","#53d0c2","#25b1af","#1a5a66","#16303b"],
    aquarium_sand: ["#f4f1e6","#e5d8b8","#d6b17b","#b97540","#693f30"],
    aquarium_kelp: ["#b5d6bb","#7fc090","#4aa86c","#32694f","#1e342d"],
    aquarium_violet: ["#ebe5f5","#c2b3ea","#8471e0","#6533c7","#432a6f"],
    aquarium_gold: ["#f8f4e2","#f2e4ab","#f1c95f","#de891c","#794320"],
    aquarium_steel: ["#dee3e9","#adb8cd","#7a88b4","#505487","#323047"],
    aquarium_navy: ["#a3a2cd","#696fba","#3e4e98","#272859","#201d35"],
    aquarium_stone: ["#efeeeb","#d5d0c8","#b5a89b","#8e776b","#5a433f"],
    aquarium_snow: ["#e6eef4","#b7cde6","#789cd9","#3d57bd","#2f316a"],
  },
  items: {
    props: [p_tank_1, p_tank_1_night, p_tank_2, p_tank_2_night, p_tank_3, p_tank_3_night, p_tank_4, p_tank_4_night, p_tank_5, p_tank_5_night, p_tank_6, p_tank_6_night, p_tank_7, p_tank_7_night, p_tunnel_1, p_tunnel_1_night, p_tunnel_2, p_tunnel_2_night, p_coral_1, p_coral_1_night, p_coral_2, p_coral_2_night, p_coral_3, p_coral_3_night, p_coral_4, p_coral_4_night, p_coral_5, p_coral_5_night, p_bench_1, p_bench_2, p_bench_3, p_kelp_1, p_kelp_2, p_kelp_3, p_treasure_1, p_treasure_1_night, p_treasure_2, p_treasure_2_night, p_treasure_3, p_treasure_3_night, p_treasure_4, p_treasure_4_night, p_treasure_5, p_treasure_5_night, p_feature_1, p_feature_1_night, p_feature_2, p_feature_2_night, p_feature_3, p_feature_3_night, p_feature_4, p_feature_4_night, p_feature_5, p_feature_5_night, p_fitting_1, p_fitting_1_night, p_fitting_2, p_fitting_2_night, p_fitting_3, p_fitting_3_night, p_fitting_4, p_fitting_4_night, p_fitting_5, p_fitting_5_night, p_stall_1, p_stall_1_winter, p_stall_1_night, p_stall_2, p_stall_2_winter, p_stall_2_night, p_stall_3, p_stall_3_winter, p_stall_3_night, p_bin_1, p_fence_1, p_fence_2],
    backgrounds: [b_big_tank, b_glass_tunnel, b_seaside_aquarium],
    fx: [f_aquarium_bubbles_up, f_aquarium_caustics, f_aquarium_glow_motes, f_aquarium_shell_find, f_aquarium_wow, f_aquarium_tank_splash],
  },
};
