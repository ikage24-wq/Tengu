// The art library's Cake and cookie town theme (docs/library.md, pack 8 "Whimsy"): cookie houses, icing roofs. Its palette (made the Colours
// tool's way from its key colours: lit warm, shaded cool, a soft ink), its saved props (with their season and night
// looks), its background sets and its effects. Its generators (gen.js) draft more from any seed; the studio's Library
// tool loads this file when the theme is browsed (the game never imports the library: an item goes into the game
// only when the player adds it).
import p_cookiehouse_1 from './props/cookiehouse_1.js';
import p_cookiehouse_1_winter from './props/cookiehouse_1_winter.js';
import p_cookiehouse_1_night from './props/cookiehouse_1_night.js';
import p_cookiehouse_2 from './props/cookiehouse_2.js';
import p_cookiehouse_2_winter from './props/cookiehouse_2_winter.js';
import p_cookiehouse_2_night from './props/cookiehouse_2_night.js';
import p_cookiehouse_4 from './props/cookiehouse_4.js';
import p_cookiehouse_4_winter from './props/cookiehouse_4_winter.js';
import p_cookiehouse_4_night from './props/cookiehouse_4_night.js';
import p_caketower_1 from './props/caketower_1.js';
import p_caketower_1_winter from './props/caketower_1_winter.js';
import p_caketower_1_night from './props/caketower_1_night.js';
import p_caketower_2 from './props/caketower_2.js';
import p_caketower_2_night from './props/caketower_2_night.js';
import p_cupcakehouse_1 from './props/cupcakehouse_1.js';
import p_cupcakehouse_1_winter from './props/cupcakehouse_1_winter.js';
import p_cupcakehouse_1_night from './props/cupcakehouse_1_night.js';
import p_cupcakehouse_2 from './props/cupcakehouse_2.js';
import p_cupcakehouse_2_night from './props/cupcakehouse_2_night.js';
import p_biscuitfence_1 from './props/biscuitfence_1.js';
import p_biscuitfence_1_winter from './props/biscuitfence_1_winter.js';
import p_biscuitfence_2 from './props/biscuitfence_2.js';
import p_candlelamp_1 from './props/candlelamp_1.js';
import p_candlelamp_1_winter from './props/candlelamp_1_winter.js';
import p_candlelamp_1_night from './props/candlelamp_1_night.js';
import p_candlelamp_2 from './props/candlelamp_2.js';
import p_candlelamp_2_night from './props/candlelamp_2_night.js';
import p_dessertbench_1 from './props/dessertbench_1.js';
import p_dessertbench_1_winter from './props/dessertbench_1_winter.js';
import p_dessertbench_2 from './props/dessertbench_2.js';
import p_dessertbench_3 from './props/dessertbench_3.js';
import p_donutfountain_1 from './props/donutfountain_1.js';
import p_donutfountain_1_winter from './props/donutfountain_1_winter.js';
import p_bakestall_1 from './props/bakestall_1.js';
import p_bakestall_1_winter from './props/bakestall_1_winter.js';
import p_bakestall_1_night from './props/bakestall_1_night.js';
import p_bakestall_2 from './props/bakestall_2.js';
import p_bakestall_2_night from './props/bakestall_2_night.js';
import p_topiary_1 from './props/topiary_1.js';
import p_topiary_1_spring from './props/topiary_1_spring.js';
import p_topiary_1_winter from './props/topiary_1_winter.js';
import p_topiary_2 from './props/topiary_2.js';
import p_topiary_3 from './props/topiary_3.js';
import p_rosettebush_1 from './props/rosettebush_1.js';
import p_rosettebush_1_spring from './props/rosettebush_1_spring.js';
import p_rosettebush_1_autumn from './props/rosettebush_1_autumn.js';
import p_rosettebush_1_winter from './props/rosettebush_1_winter.js';
import p_rosettebush_2 from './props/rosettebush_2.js';
import p_pantry_1 from './props/pantry_1.js';
import p_pantry_2 from './props/pantry_2.js';
import p_cakesign_1 from './props/cakesign_1.js';
import p_cakesign_1_winter from './props/cakesign_1_winter.js';
import p_cakesign_2 from './props/cakesign_2.js';
import p_waferbridge_1 from './props/waferbridge_1.js';
import p_waferbridge_1_winter from './props/waferbridge_1_winter.js';
import p_windmill_1 from './props/windmill_1.js';
import p_windmill_1_winter from './props/windmill_1_winter.js';
import p_windmill_1_night from './props/windmill_1_night.js';
import p_lanternstring_1 from './props/lanternstring_1.js';
import p_lanternstring_1_night from './props/lanternstring_1_night.js';
import b_cake_cookie_town from './backgrounds/cake_cookie_town.js';
import b_cake_layer_cliffs from './backgrounds/cake_layer_cliffs.js';
import b_cake_bakery_square from './backgrounds/cake_bakery_square.js';
import f_cake_flour_dust from './fx/cake_flour_dust.js';
import f_cake_sprinkle_shower from './fx/cake_sprinkle_shower.js';
import f_cake_oven_warmth from './fx/cake_oven_warmth.js';
import f_cake_icing_splat from './fx/cake_icing_splat.js';
import f_cake_candle_wish from './fx/cake_candle_wish.js';
import f_cake_cookie_pickup from './fx/cake_cookie_pickup.js';
import f_cake_party_pop from './fx/cake_party_pop.js';
import f_cake_sweet_mend from './fx/cake_sweet_mend.js';

export default {
  id: "cake_town",
  name: "Cake and cookie town",
  pack: "whimsy",
  mood: "cookie houses, icing roofs",
  palette: {
    cake_cookie: ["#f6f1e4","#ebd4ad","#e4aa68","#c9662c","#6e3426"],
    cake_ginger: ["#d4c1a7","#c4966b","#a8643a","#653426","#371c1b"],
    cake_choc: ["#c5b1aa","#aa7f78","#87524f","#4f3134","#302126"],
    cake_jam: ["#f1d3d2","#e59197","#e04a64","#ae2554","#561d3a"],
    cake_pink: ["#f9e7eb","#f5cad8","#f2a6c5","#de69ac","#9b3b82"],
    cake_mint: ["#e7f3ec","#b9e4cd","#7dd3af","#44b698","#326762"],
    cake_lemon: ["#f9f4e2","#f5e6a8","#f6cf5a","#e48d15","#7d441c"],
    cake_blue: ["#e3f0f8","#abd0f2","#619df0","#1e4fdc","#202879"],
    cake_lilac: ["#efe4f6","#d0b1ec","#a06de4","#682ecc","#432871"],
    cake_icing: ["#fbfaf9","#f2ede8","#e6d8d1","#c6a79f","#906664"],
  },
  items: {
    props: [p_cookiehouse_1, p_cookiehouse_1_winter, p_cookiehouse_1_night, p_cookiehouse_2, p_cookiehouse_2_winter, p_cookiehouse_2_night, p_cookiehouse_4, p_cookiehouse_4_winter, p_cookiehouse_4_night, p_caketower_1, p_caketower_1_winter, p_caketower_1_night, p_caketower_2, p_caketower_2_night, p_cupcakehouse_1, p_cupcakehouse_1_winter, p_cupcakehouse_1_night, p_cupcakehouse_2, p_cupcakehouse_2_night, p_biscuitfence_1, p_biscuitfence_1_winter, p_biscuitfence_2, p_candlelamp_1, p_candlelamp_1_winter, p_candlelamp_1_night, p_candlelamp_2, p_candlelamp_2_night, p_dessertbench_1, p_dessertbench_1_winter, p_dessertbench_2, p_dessertbench_3, p_donutfountain_1, p_donutfountain_1_winter, p_bakestall_1, p_bakestall_1_winter, p_bakestall_1_night, p_bakestall_2, p_bakestall_2_night, p_topiary_1, p_topiary_1_spring, p_topiary_1_winter, p_topiary_2, p_topiary_3, p_rosettebush_1, p_rosettebush_1_spring, p_rosettebush_1_autumn, p_rosettebush_1_winter, p_rosettebush_2, p_pantry_1, p_pantry_2, p_cakesign_1, p_cakesign_1_winter, p_cakesign_2, p_waferbridge_1, p_waferbridge_1_winter, p_windmill_1, p_windmill_1_winter, p_windmill_1_night, p_lanternstring_1, p_lanternstring_1_night],
    backgrounds: [b_cake_cookie_town, b_cake_layer_cliffs, b_cake_bakery_square],
    fx: [f_cake_flour_dust, f_cake_sprinkle_shower, f_cake_oven_warmth, f_cake_icing_splat, f_cake_candle_wish, f_cake_cookie_pickup, f_cake_party_pop, f_cake_sweet_mend],
  },
};
