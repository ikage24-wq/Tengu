// The art library's Snowfields theme (docs/library.md): quiet, white, soft. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its generators
// (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed (the game
// never imports the library: an item goes into the game only when the player adds it).
import p_pine_1 from './props/pine_1.js';
import p_pine_1_spring from './props/pine_1_spring.js';
import p_pine_3 from './props/pine_3.js';
import p_pine_3_spring from './props/pine_3_spring.js';
import p_firs_1 from './props/firs_1.js';
import p_firs_1_spring from './props/firs_1_spring.js';
import p_birch_1 from './props/birch_1.js';
import p_birch_1_spring from './props/birch_1_spring.js';
import p_holly_2 from './props/holly_2.js';
import p_shrub_1 from './props/shrub_1.js';
import p_shrub_1_spring from './props/shrub_1_spring.js';
import p_snowdrops_1 from './props/snowdrops_1.js';
import p_boulder_1 from './props/boulder_1.js';
import p_boulder_1_spring from './props/boulder_1_spring.js';
import p_cairn_4 from './props/cairn_4.js';
import p_snowman_2 from './props/snowman_2.js';
import p_snowman_2_spring from './props/snowman_2_spring.js';
import p_snowman_6 from './props/snowman_6.js';
import p_snowman_6_spring from './props/snowman_6_spring.js';
import p_snowpal_2 from './props/snowpal_2.js';
import p_snowpal_2_spring from './props/snowpal_2_spring.js';
import p_sled_6 from './props/sled_6.js';
import p_saucer_1 from './props/saucer_1.js';
import p_toboggan_3 from './props/toboggan_3.js';
import p_skis_1 from './props/skis_1.js';
import p_snowballs_5 from './props/snowballs_5.js';
import p_fort_4 from './props/fort_4.js';
import p_skates_2 from './props/skates_2.js';
import p_igloo_1 from './props/igloo_1.js';
import p_igloo_1_night from './props/igloo_1_night.js';
import p_cabin_6 from './props/cabin_6.js';
import p_cabin_6_night from './props/cabin_6_night.js';
import p_woodpile_1 from './props/woodpile_1.js';
import p_icestar_5 from './props/icestar_5.js';
import p_icecastle_4 from './props/icecastle_4.js';
import p_icecone_3 from './props/icecone_3.js';
import p_pondedge_2 from './props/pondedge_2.js';
import p_icehole_4 from './props/icehole_4.js';
import p_icicles_1 from './props/icicles_1.js';
import p_chairlift_2 from './props/chairlift_2.js';
import p_snowlantern_4 from './props/snowlantern_4.js';
import p_snowlantern_4_night from './props/snowlantern_4_night.js';
import p_lamppost_1 from './props/lamppost_1.js';
import p_lamppost_1_night from './props/lamppost_1_night.js';
import p_lamppost_4 from './props/lamppost_4.js';
import p_lamppost_4_night from './props/lamppost_4_night.js';
import p_icelantern_1 from './props/icelantern_1.js';
import p_icelantern_1_night from './props/icelantern_1_night.js';
import p_cocoa_2 from './props/cocoa_2.js';
import p_cocoa_2_night from './props/cocoa_2_night.js';
import p_vending_1 from './props/vending_1.js';
import p_vending_1_night from './props/vending_1_night.js';
import p_snowmobile_1 from './props/snowmobile_1.js';
import p_mailbox_1 from './props/mailbox_1.js';
import p_signpost_3 from './props/signpost_3.js';
import p_fence_1 from './props/fence_1.js';
import p_fence_1_spring from './props/fence_1_spring.js';
import p_fence_2 from './props/fence_2.js';
import p_fence_2_spring from './props/fence_2_spring.js';
import p_bench_1 from './props/bench_1.js';
import p_globe_4 from './props/globe_4.js';
import p_globe_4_night from './props/globe_4_night.js';
import p_thermo_3 from './props/thermo_3.js';
import p_weather_1 from './props/weather_1.js';
import p_shovel_2 from './props/shovel_2.js';
import b_quiet_snowfield from './backgrounds/quiet_snowfield.js';
import b_snowy_pine_wood from './backgrounds/snowy_pine_wood.js';
import b_frozen_lake from './backgrounds/frozen_lake.js';
import f_snowfields_snowfall from './fx/snowfields_snowfall.js';
import f_snowfields_frost_sparkles from './fx/snowfields_frost_sparkles.js';
import f_snowfields_blowing_snow from './fx/snowfields_blowing_snow.js';
import f_snowfields_cocoa_steam from './fx/snowfields_cocoa_steam.js';
import f_snowfields_snowball_hit from './fx/snowfields_snowball_hit.js';
import f_snowfields_frost_bloom from './fx/snowfields_frost_bloom.js';
import f_snowfields_warm_up from './fx/snowfields_warm_up.js';
import f_snowfields_branch_poof from './fx/snowfields_branch_poof.js';

export default {
  id: "snowfields",
  name: "Snowfields",
  pack: "cold",
  mood: "quiet, white, soft",
  palette: {
    snowfields_snow: ["#e9eef2","#c0d0dd","#8ba4c6","#566ba4","#3a3e5f"],
    snowfields_ice: ["#cfeff2","#8bdae9","#40bbe7","#1e73b4","#193257"],
    snowfields_blush: ["#f5e5e7","#e9b4c0","#de7396","#c4367d","#6e2b58"],
    snowfields_pine: ["#a6c9ba","#71b29c","#47907f","#2c5451","#1f3133"],
    snowfields_wood: ["#dbcfbd","#c7a685","#b5754a","#754334","#351e1d"],
    snowfields_red: ["#ecceca","#e08a8a","#d94554","#a02747","#4b1b30"],
    snowfields_gold: ["#f5efd6","#eddb91","#edba45","#c0731b","#60341a"],
    snowfields_stone: ["#dedcd8","#bdb6ad","#9c8e81","#6e5f58","#3c2c2a"],
    snowfields_cloth: ["#e9e4f1","#bbaedb","#8573c9","#6644a1","#3d2e57"],
    snowfields_carrot: ["#f3e3ce","#eeb787","#ef7c39","#ba3717","#591917"],
    snowfields_mint: ["#d5e4cd","#a3cf96","#69bc5c","#3b863e","#223f28"],
    snowfields_deep: ["#aeacce","#7578b8","#485399","#302e5c","#231f33"],
    snowfields_teal: ["#b7e1d1","#7ad2ba","#38c7af","#298080","#193339"],
  },
  items: {
    props: [p_pine_1, p_pine_1_spring, p_pine_3, p_pine_3_spring, p_firs_1, p_firs_1_spring, p_birch_1, p_birch_1_spring, p_holly_2, p_shrub_1, p_shrub_1_spring, p_snowdrops_1, p_boulder_1, p_boulder_1_spring, p_cairn_4, p_snowman_2, p_snowman_2_spring, p_snowman_6, p_snowman_6_spring, p_snowpal_2, p_snowpal_2_spring, p_sled_6, p_saucer_1, p_toboggan_3, p_skis_1, p_snowballs_5, p_fort_4, p_skates_2, p_igloo_1, p_igloo_1_night, p_cabin_6, p_cabin_6_night, p_woodpile_1, p_icestar_5, p_icecastle_4, p_icecone_3, p_pondedge_2, p_icehole_4, p_icicles_1, p_chairlift_2, p_snowlantern_4, p_snowlantern_4_night, p_lamppost_1, p_lamppost_1_night, p_lamppost_4, p_lamppost_4_night, p_icelantern_1, p_icelantern_1_night, p_cocoa_2, p_cocoa_2_night, p_vending_1, p_vending_1_night, p_snowmobile_1, p_mailbox_1, p_signpost_3, p_fence_1, p_fence_1_spring, p_fence_2, p_fence_2_spring, p_bench_1, p_globe_4, p_globe_4_night, p_thermo_3, p_weather_1, p_shovel_2],
    backgrounds: [b_quiet_snowfield, b_snowy_pine_wood, b_frozen_lake],
    fx: [f_snowfields_snowfall, f_snowfields_frost_sparkles, f_snowfields_blowing_snow, f_snowfields_cocoa_steam, f_snowfields_snowball_hit, f_snowfields_frost_bloom, f_snowfields_warm_up, f_snowfields_branch_poof],
  },
};
