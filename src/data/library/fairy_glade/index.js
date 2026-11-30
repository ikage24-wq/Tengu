// The art library's Fairy glade theme (docs/library.md): sparkling, tiny, dewy. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_pasteltree_2 from './props/pasteltree_2.js';
import p_pasteltree_2_spring from './props/pasteltree_2_spring.js';
import p_pasteltree_2_autumn from './props/pasteltree_2_autumn.js';
import p_pasteltree_2_winter from './props/pasteltree_2_winter.js';
import p_lilactree_3 from './props/lilactree_3.js';
import p_lilactree_3_spring from './props/lilactree_3_spring.js';
import p_lilactree_3_autumn from './props/lilactree_3_autumn.js';
import p_lilactree_3_winter from './props/lilactree_3_winter.js';
import p_sparklebush_1 from './props/sparklebush_1.js';
import p_sparklebush_1_spring from './props/sparklebush_1_spring.js';
import p_sparklebush_1_autumn from './props/sparklebush_1_autumn.js';
import p_sparklebush_1_winter from './props/sparklebush_1_winter.js';
import p_dewleaf_1 from './props/dewleaf_1.js';
import p_dewleaf_1_autumn from './props/dewleaf_1_autumn.js';
import p_dewleaf_1_winter from './props/dewleaf_1_winter.js';
import p_dewleaf_4 from './props/dewleaf_4.js';
import p_fern_2 from './props/fern_2.js';
import p_fern_2_spring from './props/fern_2_spring.js';
import p_fern_2_winter from './props/fern_2_winter.js';
import p_bells_1 from './props/bells_1.js';
import p_bells_1_winter from './props/bells_1_winter.js';
import p_bells_1_night from './props/bells_1_night.js';
import p_crystal_2 from './props/crystal_2.js';
import p_crystal_2_winter from './props/crystal_2_winter.js';
import p_crystal_2_night from './props/crystal_2_night.js';
import p_moonflowers_1 from './props/moonflowers_1.js';
import p_moonflowers_1_night from './props/moonflowers_1_night.js';
import p_dandelions_3 from './props/dandelions_3.js';
import p_daisies_1 from './props/daisies_1.js';
import p_stars_2 from './props/stars_2.js';
import p_clover_1 from './props/clover_1.js';
import p_clover_1_autumn from './props/clover_1_autumn.js';
import p_clover_1_winter from './props/clover_1_winter.js';
import p_pinkcaps_2 from './props/pinkcaps_2.js';
import p_pinkcaps_2_night from './props/pinkcaps_2_night.js';
import p_crystalrock_1 from './props/crystalrock_1.js';
import p_crystalrock_1_winter from './props/crystalrock_1_winter.js';
import p_crystalrock_1_night from './props/crystalrock_1_night.js';
import p_stepping_1 from './props/stepping_1.js';
import p_stepping_1_winter from './props/stepping_1_winter.js';
import p_lilies_2 from './props/lilies_2.js';
import p_lilies_2_winter from './props/lilies_2_winter.js';
import p_petalboat_1 from './props/petalboat_1.js';
import p_petalboat_1_winter from './props/petalboat_1_winter.js';
import p_twigbridge_1 from './props/twigbridge_1.js';
import p_twigbridge_1_winter from './props/twigbridge_1_winter.js';
import p_hammock_1 from './props/hammock_1.js';
import p_hammock_1_autumn from './props/hammock_1_autumn.js';
import p_hammock_1_winter from './props/hammock_1_winter.js';
import p_cottage_1 from './props/cottage_1.js';
import p_cottage_1_winter from './props/cottage_1_winter.js';
import p_cottage_1_night from './props/cottage_1_night.js';
import p_teaparty_1 from './props/teaparty_1.js';
import p_teaparty_1_winter from './props/teaparty_1_winter.js';
import p_swing_1 from './props/swing_1.js';
import p_swing_1_winter from './props/swing_1_winter.js';
import p_lanterns_1 from './props/lanterns_1.js';
import p_lanterns_1_winter from './props/lanterns_1_winter.js';
import p_lanterns_1_night from './props/lanterns_1_night.js';
import p_bunny_2 from './props/bunny_2.js';
import p_bunny_2_winter from './props/bunny_2_winter.js';
import b_dewy_glade from './backgrounds/dewy_glade.js';
import b_moonlit_hollow from './backgrounds/moonlit_hollow.js';
import b_flower_giants from './backgrounds/flower_giants.js';
import f_fairy_sparkle_air from './fx/fairy_sparkle_air.js';
import f_fairy_dew_glints from './fx/fairy_dew_glints.js';
import f_fairy_petal_flurry from './fx/fairy_petal_flurry.js';
import f_fairy_pixie_dust from './fx/fairy_pixie_dust.js';
import f_fairy_wish from './fx/fairy_wish.js';
import f_fairy_dew_pickup from './fx/fairy_dew_pickup.js';

export default {
  id: "fairy_glade",
  name: "Fairy glade",
  pack: "greens",
  mood: "sparkling, tiny, dewy",
  palette: {
    fairy_mint: ["#e6f4e9","#b6e7c5","#77da9e","#3bbf86","#2e6b5b"],
    fairy_pink: ["#f6e4f0","#edb0df","#e76ad6","#ca2ad0","#632673"],
    fairy_glow: ["#ece5ca","#e0cf8a","#d9bb45","#a07427","#4b311b"],
    fairy_leaf: ["#b6d8b8","#7ec489","#47ae62","#316e4b","#1d352b"],
    fairy_dew: ["#e5f3f5","#b4dde9","#73bade","#367dc4","#2b416e"],
    fairy_lilac: ["#efe6f4","#d2b8e5","#a57bd5","#6d41b9","#453168"],
    fairy_peach: ["#f7efe3","#f1ccac","#ee9663","#d94621","#772522"],
    fairy_wood: ["#d9d0bf","#c2a889","#ad7952","#704738","#33211f"],
    fairy_stone: ["#e5e3dc","#c6c4ae","#a9a97e","#7c7555","#423b2e"],
    fairy_gold: ["#ebdfad","#e9c063","#ec9513","#964b12","#411d11"],
    fairy_snow: ["#eaedf0","#c4cbd9","#939dbd","#616599","#413f5a"],
    fairy_shade: ["#bcaecb","#8f7bb2","#604f92","#403258","#272031"],
  },
  items: {
    props: [p_pasteltree_2, p_pasteltree_2_spring, p_pasteltree_2_autumn, p_pasteltree_2_winter, p_lilactree_3, p_lilactree_3_spring, p_lilactree_3_autumn, p_lilactree_3_winter, p_sparklebush_1, p_sparklebush_1_spring, p_sparklebush_1_autumn, p_sparklebush_1_winter, p_dewleaf_1, p_dewleaf_1_autumn, p_dewleaf_1_winter, p_dewleaf_4, p_fern_2, p_fern_2_spring, p_fern_2_winter, p_bells_1, p_bells_1_winter, p_bells_1_night, p_crystal_2, p_crystal_2_winter, p_crystal_2_night, p_moonflowers_1, p_moonflowers_1_night, p_dandelions_3, p_daisies_1, p_stars_2, p_clover_1, p_clover_1_autumn, p_clover_1_winter, p_pinkcaps_2, p_pinkcaps_2_night, p_crystalrock_1, p_crystalrock_1_winter, p_crystalrock_1_night, p_stepping_1, p_stepping_1_winter, p_lilies_2, p_lilies_2_winter, p_petalboat_1, p_petalboat_1_winter, p_twigbridge_1, p_twigbridge_1_winter, p_hammock_1, p_hammock_1_autumn, p_hammock_1_winter, p_cottage_1, p_cottage_1_winter, p_cottage_1_night, p_teaparty_1, p_teaparty_1_winter, p_swing_1, p_swing_1_winter, p_lanterns_1, p_lanterns_1_winter, p_lanterns_1_night, p_bunny_2, p_bunny_2_winter],
    backgrounds: [b_dewy_glade, b_moonlit_hollow, b_flower_giants],
    fx: [f_fairy_sparkle_air, f_fairy_dew_glints, f_fairy_petal_flurry, f_fairy_pixie_dust, f_fairy_wish, f_fairy_dew_pickup],
  },
};
