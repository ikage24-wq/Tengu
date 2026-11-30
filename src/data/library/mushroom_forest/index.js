// The art library's Mushroom forest theme (docs/library.md): cosy, damp, glowing caps. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_giant_red_2 from './props/giant_red_2.js';
import p_giant_red_2_autumn from './props/giant_red_2_autumn.js';
import p_giant_red_2_winter from './props/giant_red_2_winter.js';
import p_giant_funnel_3 from './props/giant_funnel_3.js';
import p_giant_funnel_3_autumn from './props/giant_funnel_3_autumn.js';
import p_giant_funnel_3_winter from './props/giant_funnel_3_winter.js';
import p_giant_bun_1 from './props/giant_bun_1.js';
import p_giant_bun_1_winter from './props/giant_bun_1_winter.js';
import p_giant_parasol_4 from './props/giant_parasol_4.js';
import p_giant_parasol_4_autumn from './props/giant_parasol_4_autumn.js';
import p_giant_glow_2 from './props/giant_glow_2.js';
import p_giant_glow_2_winter from './props/giant_glow_2_winter.js';
import p_giant_glow_2_night from './props/giant_glow_2_night.js';
import p_house_1 from './props/house_1.js';
import p_house_1_winter from './props/house_1_winter.js';
import p_house_1_night from './props/house_1_night.js';
import p_damptree_3 from './props/damptree_3.js';
import p_damptree_3_spring from './props/damptree_3_spring.js';
import p_damptree_3_autumn from './props/damptree_3_autumn.js';
import p_damptree_3_winter from './props/damptree_3_winter.js';
import p_pine_2 from './props/pine_2.js';
import p_pine_2_winter from './props/pine_2_winter.js';
import p_berrybush_2 from './props/berrybush_2.js';
import p_berrybush_2_winter from './props/berrybush_2_winter.js';
import p_fern_4 from './props/fern_4.js';
import p_fern_4_spring from './props/fern_4_spring.js';
import p_fern_4_autumn from './props/fern_4_autumn.js';
import p_fern_4_winter from './props/fern_4_winter.js';
import p_bigleaves_3 from './props/bigleaves_3.js';
import p_bigleaves_3_autumn from './props/bigleaves_3_autumn.js';
import p_redcaps_2 from './props/redcaps_2.js';
import p_redcaps_2_autumn from './props/redcaps_2_autumn.js';
import p_orangecaps_3 from './props/orangecaps_3.js';
import p_browncaps_4 from './props/browncaps_4.js';
import p_glowcaps_1 from './props/glowcaps_1.js';
import p_glowcaps_1_night from './props/glowcaps_1_night.js';
import p_lilaccaps_5 from './props/lilaccaps_5.js';
import p_lilaccaps_5_night from './props/lilaccaps_5_night.js';
import p_puffballs_1 from './props/puffballs_1.js';
import p_puffballs_1_winter from './props/puffballs_1_winter.js';
import p_shelflog_2 from './props/shelflog_2.js';
import p_shelflog_2_winter from './props/shelflog_2_winter.js';
import p_log_3 from './props/log_3.js';
import p_log_3_autumn from './props/log_3_autumn.js';
import p_log_3_winter from './props/log_3_winter.js';
import p_boulder_4 from './props/boulder_4.js';
import p_boulder_4_winter from './props/boulder_4_winter.js';
import p_pile_2 from './props/pile_2.js';
import p_grass_2 from './props/grass_2.js';
import p_grass_2_autumn from './props/grass_2_autumn.js';
import p_grass_2_winter from './props/grass_2_winter.js';
import p_bells_3 from './props/bells_3.js';
import p_table_1 from './props/table_1.js';
import p_table_1_winter from './props/table_1_winter.js';
import p_basket_1 from './props/basket_1.js';
import p_puddle_1 from './props/puddle_1.js';
import p_puddle_1_winter from './props/puddle_1_winter.js';
import p_mushlamp_1 from './props/mushlamp_1.js';
import p_mushlamp_1_winter from './props/mushlamp_1_winter.js';
import p_mushlamp_1_night from './props/mushlamp_1_night.js';
import p_lantern_3 from './props/lantern_3.js';
import p_lantern_3_night from './props/lantern_3_night.js';
import p_fence_1 from './props/fence_1.js';
import p_fence_1_winter from './props/fence_1_winter.js';
import p_signpost_2 from './props/signpost_2.js';
import p_signpost_2_autumn from './props/signpost_2_autumn.js';
import p_bridge_2 from './props/bridge_2.js';
import p_bridge_2_winter from './props/bridge_2_winter.js';
import b_giant_cap_wood from './backgrounds/giant_cap_wood.js';
import b_damp_hollow from './backgrounds/damp_hollow.js';
import b_toadstool_meadow from './backgrounds/toadstool_meadow.js';
import f_mushroom_spores from './fx/mushroom_spores.js';
import f_mushroom_glow_spores from './fx/mushroom_glow_spores.js';
import f_mushroom_drizzle from './fx/mushroom_drizzle.js';
import f_mushroom_cap_bounce from './fx/mushroom_cap_bounce.js';
import f_mushroom_glow_pop from './fx/mushroom_glow_pop.js';
import f_mushroom_forage from './fx/mushroom_forage.js';

export default {
  id: "mushroom_forest",
  name: "Mushroom forest",
  pack: "greens",
  mood: "cosy, damp, glowing caps",
  palette: {
    mushroom_red: ["#e5c5ba","#d98979","#d23e34","#8b242f","#3b1720"],
    mushroom_orange: ["#f5efd6","#efd290","#f0a942","#c36118","#622c19"],
    mushroom_moss: ["#c2d0ad","#99bb75","#6a9e46","#3a602e","#1f341e"],
    mushroom_brown: ["#e2d8c1","#d0b286","#c28547","#824c30","#371f1b"],
    mushroom_leaf: ["#a5caa8","#6fb47a","#459259","#2b553d","#1f332b"],
    mushroom_wood: ["#c7b7a8","#ae8a74","#8b5c4b","#51322e","#312021"],
    mushroom_stone: ["#dce0d6","#b5c2a8","#8aa578","#5a7651","#2b3c2a"],
    mushroom_glow: ["#e1f4f4","#a4dee4","#62c2da","#3184b4","#26405f"],
    mushroom_lilac: ["#f1e7f3","#d2b5de","#ab7bcc","#7147a8","#42315d"],
    mushroom_cream: ["#f4f1e7","#e4dbb9","#d4ba7d","#b68143","#674532"],
    mushroom_snow: ["#eaedf0","#c3cbda","#929cbf","#5f639b","#413f5a"],
    mushroom_shade: ["#a5c8ca","#6fa9b4","#457d92","#2b4355","#1f2733"],
  },
  items: {
    props: [p_giant_red_2, p_giant_red_2_autumn, p_giant_red_2_winter, p_giant_funnel_3, p_giant_funnel_3_autumn, p_giant_funnel_3_winter, p_giant_bun_1, p_giant_bun_1_winter, p_giant_parasol_4, p_giant_parasol_4_autumn, p_giant_glow_2, p_giant_glow_2_winter, p_giant_glow_2_night, p_house_1, p_house_1_winter, p_house_1_night, p_damptree_3, p_damptree_3_spring, p_damptree_3_autumn, p_damptree_3_winter, p_pine_2, p_pine_2_winter, p_berrybush_2, p_berrybush_2_winter, p_fern_4, p_fern_4_spring, p_fern_4_autumn, p_fern_4_winter, p_bigleaves_3, p_bigleaves_3_autumn, p_redcaps_2, p_redcaps_2_autumn, p_orangecaps_3, p_browncaps_4, p_glowcaps_1, p_glowcaps_1_night, p_lilaccaps_5, p_lilaccaps_5_night, p_puffballs_1, p_puffballs_1_winter, p_shelflog_2, p_shelflog_2_winter, p_log_3, p_log_3_autumn, p_log_3_winter, p_boulder_4, p_boulder_4_winter, p_pile_2, p_grass_2, p_grass_2_autumn, p_grass_2_winter, p_bells_3, p_table_1, p_table_1_winter, p_basket_1, p_puddle_1, p_puddle_1_winter, p_mushlamp_1, p_mushlamp_1_winter, p_mushlamp_1_night, p_lantern_3, p_lantern_3_night, p_fence_1, p_fence_1_winter, p_signpost_2, p_signpost_2_autumn, p_bridge_2, p_bridge_2_winter],
    backgrounds: [b_giant_cap_wood, b_damp_hollow, b_toadstool_meadow],
    fx: [f_mushroom_spores, f_mushroom_glow_spores, f_mushroom_drizzle, f_mushroom_cap_bounce, f_mushroom_glow_pop, f_mushroom_forage],
  },
};
