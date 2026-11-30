// The art library's Enchanted forest theme (docs/library.md): glowing, hushed, magical. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_ancient_2 from './props/ancient_2.js';
import p_ancient_2_spring from './props/ancient_2_spring.js';
import p_ancient_2_autumn from './props/ancient_2_autumn.js';
import p_ancient_2_winter from './props/ancient_2_winter.js';
import p_ancient_2_night from './props/ancient_2_night.js';
import p_silvertree_3 from './props/silvertree_3.js';
import p_silvertree_3_autumn from './props/silvertree_3_autumn.js';
import p_silvertree_3_winter from './props/silvertree_3_winter.js';
import p_glowtree_1 from './props/glowtree_1.js';
import p_glowtree_1_spring from './props/glowtree_1_spring.js';
import p_glowtree_1_autumn from './props/glowtree_1_autumn.js';
import p_glowtree_1_winter from './props/glowtree_1_winter.js';
import p_darkpine_2 from './props/darkpine_2.js';
import p_darkpine_2_winter from './props/darkpine_2_winter.js';
import p_glowbush_4 from './props/glowbush_4.js';
import p_glowbush_4_winter from './props/glowbush_4_winter.js';
import p_lavbush_2 from './props/lavbush_2.js';
import p_lavbush_2_spring from './props/lavbush_2_spring.js';
import p_lavbush_2_autumn from './props/lavbush_2_autumn.js';
import p_lavbush_2_winter from './props/lavbush_2_winter.js';
import p_fern_3 from './props/fern_3.js';
import p_fern_3_spring from './props/fern_3_spring.js';
import p_fern_3_autumn from './props/fern_3_autumn.js';
import p_fern_3_winter from './props/fern_3_winter.js';
import p_bigleaves_1 from './props/bigleaves_1.js';
import p_bigleaves_1_autumn from './props/bigleaves_1_autumn.js';
import p_lanterns_2 from './props/lanterns_2.js';
import p_lanterns_2_night from './props/lanterns_2_night.js';
import p_starflowers_3 from './props/starflowers_3.js';
import p_bellflowers_1 from './props/bellflowers_1.js';
import p_glowcaps_2 from './props/glowcaps_2.js';
import p_glowcaps_2_autumn from './props/glowcaps_2_autumn.js';
import p_tealcaps_5 from './props/tealcaps_5.js';
import p_ring_1 from './props/ring_1.js';
import p_ring_1_winter from './props/ring_1_winter.js';
import p_ring_1_night from './props/ring_1_night.js';
import p_grass_2 from './props/grass_2.js';
import p_grass_2_autumn from './props/grass_2_autumn.js';
import p_grass_2_winter from './props/grass_2_winter.js';
import p_runestone_1 from './props/runestone_1.js';
import p_runestone_1_winter from './props/runestone_1_winter.js';
import p_runestone_1_night from './props/runestone_1_night.js';
import p_boulder_3 from './props/boulder_3.js';
import p_boulder_3_winter from './props/boulder_3_winter.js';
import p_crystals_2 from './props/crystals_2.js';
import p_crystals_2_night from './props/crystals_2_night.js';
import p_amethyst_4 from './props/amethyst_4.js';
import p_amethyst_4_night from './props/amethyst_4_night.js';
import p_log_2 from './props/log_2.js';
import p_log_2_autumn from './props/log_2_autumn.js';
import p_log_2_winter from './props/log_2_winter.js';
import p_fairydoor_1 from './props/fairydoor_1.js';
import p_fairydoor_1_winter from './props/fairydoor_1_winter.js';
import p_fairydoor_1_night from './props/fairydoor_1_night.js';
import p_pool_1 from './props/pool_1.js';
import p_pool_1_winter from './props/pool_1_winter.js';
import p_pool_1_night from './props/pool_1_night.js';
import p_lilies_2 from './props/lilies_2.js';
import p_lilies_2_winter from './props/lilies_2_winter.js';
import p_arch_1 from './props/arch_1.js';
import p_arch_1_autumn from './props/arch_1_autumn.js';
import p_arch_1_winter from './props/arch_1_winter.js';
import p_arch_1_night from './props/arch_1_night.js';
import p_wattle_1 from './props/wattle_1.js';
import p_wattle_1_winter from './props/wattle_1_winter.js';
import p_signpost_3 from './props/signpost_3.js';
import p_signpost_3_winter from './props/signpost_3_winter.js';
import p_rootbench_1 from './props/rootbench_1.js';
import p_stonebridge_1 from './props/stonebridge_1.js';
import p_stonebridge_1_winter from './props/stonebridge_1_winter.js';
import p_stonelantern_1 from './props/stonelantern_1.js';
import p_stonelantern_1_winter from './props/stonelantern_1_winter.js';
import p_stonelantern_1_night from './props/stonelantern_1_night.js';
import p_wisp_1 from './props/wisp_1.js';
import p_wisp_1_night from './props/wisp_1_night.js';
import p_fox_1 from './props/fox_1.js';
import p_fox_1_winter from './props/fox_1_winter.js';
import b_glowing_glade from './backgrounds/glowing_glade.js';
import b_ancient_wood from './backgrounds/ancient_wood.js';
import b_misty_hollow from './backgrounds/misty_hollow.js';
import f_enchanted_fireflies from './fx/enchanted_fireflies.js';
import f_enchanted_wisps from './fx/enchanted_wisps.js';
import f_enchanted_light_spores from './fx/enchanted_light_spores.js';
import f_enchanted_mist from './fx/enchanted_mist.js';
import f_enchanted_rune_spark from './fx/enchanted_rune_spark.js';
import f_enchanted_fairy_ring from './fx/enchanted_fairy_ring.js';
import f_enchanted_glow_heal from './fx/enchanted_glow_heal.js';

export default {
  id: "enchanted_forest",
  name: "Enchanted forest",
  pack: "greens",
  mood: "glowing, hushed, magical",
  palette: {
    enchanted_teal: ["#c2d9cc","#8fbfa8","#5aa88a","#3d6e63","#203231"],
    enchanted_lavender: ["#eee6f4","#cdb8e5","#9c7ad6","#6d40ba","#453069"],
    enchanted_glow: ["#f8f4e2","#f3e4aa","#f2cd5f","#df8d1b","#7a451f"],
    enchanted_leaf: ["#a1ceaf","#67bc89","#3c9a6b","#265a48","#1c3531"],
    enchanted_moss: ["#d6e0c3","#afcb8a","#81ba4f","#4b7d35","#20351c"],
    enchanted_bark: ["#cec5d3","#a896b5","#7e6699","#504564","#272130"],
    enchanted_stone: ["#e0ded6","#c2baa8","#a59378","#766151","#3c2f2a"],
    enchanted_rune: ["#d8f3f1","#97e5e8","#50cfe2","#258bb6","#1e3f5c"],
    enchanted_pink: ["#f4e6ec","#e6b7d0","#d978b5","#bd3da4","#6a2f68"],
    enchanted_autumn: ["#dec5d9","#c78fc1","#b356b3","#6e3a78","#2c1e34"],
    enchanted_gold: ["#f0e8c7","#e9d181","#e9ad35","#ad631a","#502916"],
    enchanted_snow: ["#eaedf0","#c3cbda","#929cbf","#5f639b","#413f5a"],
    enchanted_shade: ["#a3becc","#6b96b8","#406896","#283657","#1d2034"],
    enchanted_wood: ["#d1c5b3","#b99c7e","#9d6d4d","#613e33","#33201f"],
  },
  items: {
    props: [p_ancient_2, p_ancient_2_spring, p_ancient_2_autumn, p_ancient_2_winter, p_ancient_2_night, p_silvertree_3, p_silvertree_3_autumn, p_silvertree_3_winter, p_glowtree_1, p_glowtree_1_spring, p_glowtree_1_autumn, p_glowtree_1_winter, p_darkpine_2, p_darkpine_2_winter, p_glowbush_4, p_glowbush_4_winter, p_lavbush_2, p_lavbush_2_spring, p_lavbush_2_autumn, p_lavbush_2_winter, p_fern_3, p_fern_3_spring, p_fern_3_autumn, p_fern_3_winter, p_bigleaves_1, p_bigleaves_1_autumn, p_lanterns_2, p_lanterns_2_night, p_starflowers_3, p_bellflowers_1, p_glowcaps_2, p_glowcaps_2_autumn, p_tealcaps_5, p_ring_1, p_ring_1_winter, p_ring_1_night, p_grass_2, p_grass_2_autumn, p_grass_2_winter, p_runestone_1, p_runestone_1_winter, p_runestone_1_night, p_boulder_3, p_boulder_3_winter, p_crystals_2, p_crystals_2_night, p_amethyst_4, p_amethyst_4_night, p_log_2, p_log_2_autumn, p_log_2_winter, p_fairydoor_1, p_fairydoor_1_winter, p_fairydoor_1_night, p_pool_1, p_pool_1_winter, p_pool_1_night, p_lilies_2, p_lilies_2_winter, p_arch_1, p_arch_1_autumn, p_arch_1_winter, p_arch_1_night, p_wattle_1, p_wattle_1_winter, p_signpost_3, p_signpost_3_winter, p_rootbench_1, p_stonebridge_1, p_stonebridge_1_winter, p_stonelantern_1, p_stonelantern_1_winter, p_stonelantern_1_night, p_wisp_1, p_wisp_1_night, p_fox_1, p_fox_1_winter],
    backgrounds: [b_glowing_glade, b_ancient_wood, b_misty_hollow],
    fx: [f_enchanted_fireflies, f_enchanted_wisps, f_enchanted_light_spores, f_enchanted_mist, f_enchanted_rune_spark, f_enchanted_fairy_ring, f_enchanted_glow_heal],
  },
};
