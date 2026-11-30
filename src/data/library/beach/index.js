// Tropical beach (docs/library.md, pack 4 "Water and coast"): sunny sand, palms, turquoise. Its palette (made the Colours tool's way: each
// ramp from one colour, lit warm and shaded cool, its deepest a soft ink), its saved props (with their season and
// night looks), its background sets and its effects, drafted by its generators (./gen.js) and picked. The game never
// loads this; the studio's Library tool does, and an item goes into the game only when the player adds it.
import p_beach_palm_3 from './props/beach_palm_3.js';
import p_beach_palm_1 from './props/beach_palm_1.js';
import p_beach_palm_4 from './props/beach_palm_4.js';
import p_beach_palm_6 from './props/beach_palm_6.js';
import p_beach_dune_grass_10 from './props/beach_dune_grass_10.js';
import p_beach_dune_grass_10_autumn from './props/beach_dune_grass_10_autumn.js';
import p_beach_dune_grass_1 from './props/beach_dune_grass_1.js';
import p_beach_dune_grass_1_autumn from './props/beach_dune_grass_1_autumn.js';
import p_beach_dune_grass_2 from './props/beach_dune_grass_2.js';
import p_beach_dune_grass_2_autumn from './props/beach_dune_grass_2_autumn.js';
import p_beach_coconuts_1 from './props/beach_coconuts_1.js';
import p_beach_coconuts_3 from './props/beach_coconuts_3.js';
import p_beach_shells_2 from './props/beach_shells_2.js';
import p_beach_shells_1 from './props/beach_shells_1.js';
import p_beach_shells_6 from './props/beach_shells_6.js';
import p_beach_rock_pool_1 from './props/beach_rock_pool_1.js';
import p_beach_rock_pool_8 from './props/beach_rock_pool_8.js';
import p_beach_driftwood_2 from './props/beach_driftwood_2.js';
import p_beach_driftwood_4 from './props/beach_driftwood_4.js';
import p_beach_driftwood_1 from './props/beach_driftwood_1.js';
import p_beach_message_bottle_1 from './props/beach_message_bottle_1.js';
import p_beach_parasol_2 from './props/beach_parasol_2.js';
import p_beach_parasol_2_winter from './props/beach_parasol_2_winter.js';
import p_beach_parasol_3 from './props/beach_parasol_3.js';
import p_beach_parasol_3_winter from './props/beach_parasol_3_winter.js';
import p_beach_parasol_5 from './props/beach_parasol_5.js';
import p_beach_parasol_5_winter from './props/beach_parasol_5_winter.js';
import p_beach_parasol_1 from './props/beach_parasol_1.js';
import p_beach_deck_chair_1 from './props/beach_deck_chair_1.js';
import p_beach_deck_chair_4 from './props/beach_deck_chair_4.js';
import p_beach_deck_chair_7 from './props/beach_deck_chair_7.js';
import p_beach_hammock_1 from './props/beach_hammock_1.js';
import p_beach_beach_shower_1 from './props/beach_beach_shower_1.js';
import p_beach_sandcastle_3 from './props/beach_sandcastle_3.js';
import p_beach_sandcastle_2 from './props/beach_sandcastle_2.js';
import p_beach_sandcastle_1 from './props/beach_sandcastle_1.js';
import p_beach_bucket_2 from './props/beach_bucket_2.js';
import p_beach_bucket_3 from './props/beach_bucket_3.js';
import p_beach_bucket_1 from './props/beach_bucket_1.js';
import p_beach_surfboards_1 from './props/beach_surfboards_1.js';
import p_beach_surfboards_2 from './props/beach_surfboards_2.js';
import p_beach_surfboards_3 from './props/beach_surfboards_3.js';
import p_beach_floatie_10 from './props/beach_floatie_10.js';
import p_beach_floatie_3 from './props/beach_floatie_3.js';
import p_beach_floatie_1 from './props/beach_floatie_1.js';
import p_beach_towel_1 from './props/beach_towel_1.js';
import p_beach_towel_4 from './props/beach_towel_4.js';
import p_beach_towel_3 from './props/beach_towel_3.js';
import p_beach_cool_box_1 from './props/beach_cool_box_1.js';
import p_beach_cool_box_2 from './props/beach_cool_box_2.js';
import p_beach_sand_windmill_1 from './props/beach_sand_windmill_1.js';
import p_beach_surf_shack_3 from './props/beach_surf_shack_3.js';
import p_beach_surf_shack_3_night from './props/beach_surf_shack_3_night.js';
import p_beach_surf_shack_1 from './props/beach_surf_shack_1.js';
import p_beach_surf_shack_1_night from './props/beach_surf_shack_1_night.js';
import p_beach_beach_hut_1 from './props/beach_beach_hut_1.js';
import p_beach_beach_hut_1_night from './props/beach_beach_hut_1_night.js';
import p_beach_ice_cream_cart_1 from './props/beach_ice_cream_cart_1.js';
import p_beach_ice_cream_cart_1_night from './props/beach_ice_cream_cart_1_night.js';
import p_beach_lifeguard_tower_1 from './props/beach_lifeguard_tower_1.js';
import p_beach_lifeguard_tower_1_night from './props/beach_lifeguard_tower_1_night.js';
import p_beach_tiki_torch_3 from './props/beach_tiki_torch_3.js';
import p_beach_tiki_torch_3_night from './props/beach_tiki_torch_3_night.js';
import p_beach_tiki_torch_1 from './props/beach_tiki_torch_1.js';
import p_beach_tiki_torch_1_night from './props/beach_tiki_torch_1_night.js';
import p_beach_shell_chimes_1 from './props/beach_shell_chimes_1.js';
import p_beach_beach_sign_4 from './props/beach_beach_sign_4.js';
import p_beach_beach_sign_7 from './props/beach_beach_sign_7.js';
import p_beach_beach_sign_1 from './props/beach_beach_sign_1.js';
import p_beach_outrigger_1 from './props/beach_outrigger_1.js';
import b_beach_turquoise_bay_1 from './backgrounds/beach_turquoise_bay_1.js';
import b_beach_palm_cove_1 from './backgrounds/beach_palm_cove_1.js';
import b_beach_dune_beach_1 from './backgrounds/beach_dune_beach_1.js';
import f_beach_sea_glitter from './fx/beach_sea_glitter.js';
import f_beach_shore_wash from './fx/beach_shore_wash.js';
import f_beach_sea_breeze from './fx/beach_sea_breeze.js';
import f_beach_sunbeams from './fx/beach_sunbeams.js';
import f_beach_tiki_embers from './fx/beach_tiki_embers.js';
import f_beach_big_splash from './fx/beach_big_splash.js';
import f_beach_starfish_find from './fx/beach_starfish_find.js';
import f_beach_coconut_bonk from './fx/beach_coconut_bonk.js';

export default {
  id: "beach",
  name: "Tropical beach",
  pack: "water",
  mood: "sunny sand, palms, turquoise",
  palette: {
    beach_sand: ["#eeeadc","#e6dec1","#dcc697","#be8754","#634030"],
    beach_sea: ["#b6e1d9","#78d3cc","#36c4c8","#276f80","#182d39"],
    beach_coral: ["#f7ece4","#efc3af","#e98367","#d32f27","#75242e"],
    beach_palm: ["#a4cea8","#6bbb7b","#3f9a5a","#285a3f","#1d352c"],
    beach_frond: ["#e7ebd2","#c8d997","#a2cc58","#859934","#494a22"],
    beach_wood: ["#e6e0cf","#d1bb97","#c0905c","#8b573a","#422823"],
    beach_bark: ["#d3cdc2","#b6a593","#9a7a62","#634b42","#302321"],
    beach_shell: ["#fbf4f4","#f5d6da","#f0a8b8","#da5d91","#892f64"],
    beach_sun: ["#f7f3e4","#ecdea4","#e8be5c","#c97d25","#6b3d21"],
    beach_sky: ["#dbeef4","#98ceea","#50a3e6","#235fbd","#1e2d60"],
    beach_rock: ["#edecef","#ccc7d2","#a39bb1","#776d88","#473d58"],
    beach_cloth: ["#f9f8f6","#ece9df","#dbd4bd","#b69e81","#6f5749"],
    beach_deep: ["#acbacd","#778ab6","#4a5a96","#2f315a","#211f32"],
  },
  items: {
    props: [p_beach_palm_3, p_beach_palm_1, p_beach_palm_4, p_beach_palm_6, p_beach_dune_grass_10, p_beach_dune_grass_10_autumn, p_beach_dune_grass_1, p_beach_dune_grass_1_autumn, p_beach_dune_grass_2, p_beach_dune_grass_2_autumn, p_beach_coconuts_1, p_beach_coconuts_3, p_beach_shells_2, p_beach_shells_1, p_beach_shells_6, p_beach_rock_pool_1, p_beach_rock_pool_8, p_beach_driftwood_2, p_beach_driftwood_4, p_beach_driftwood_1, p_beach_message_bottle_1, p_beach_parasol_2, p_beach_parasol_2_winter, p_beach_parasol_3, p_beach_parasol_3_winter, p_beach_parasol_5, p_beach_parasol_5_winter, p_beach_parasol_1, p_beach_deck_chair_1, p_beach_deck_chair_4, p_beach_deck_chair_7, p_beach_hammock_1, p_beach_beach_shower_1, p_beach_sandcastle_3, p_beach_sandcastle_2, p_beach_sandcastle_1, p_beach_bucket_2, p_beach_bucket_3, p_beach_bucket_1, p_beach_surfboards_1, p_beach_surfboards_2, p_beach_surfboards_3, p_beach_floatie_10, p_beach_floatie_3, p_beach_floatie_1, p_beach_towel_1, p_beach_towel_4, p_beach_towel_3, p_beach_cool_box_1, p_beach_cool_box_2, p_beach_sand_windmill_1, p_beach_surf_shack_3, p_beach_surf_shack_3_night, p_beach_surf_shack_1, p_beach_surf_shack_1_night, p_beach_beach_hut_1, p_beach_beach_hut_1_night, p_beach_ice_cream_cart_1, p_beach_ice_cream_cart_1_night, p_beach_lifeguard_tower_1, p_beach_lifeguard_tower_1_night, p_beach_tiki_torch_3, p_beach_tiki_torch_3_night, p_beach_tiki_torch_1, p_beach_tiki_torch_1_night, p_beach_shell_chimes_1, p_beach_beach_sign_4, p_beach_beach_sign_7, p_beach_beach_sign_1, p_beach_outrigger_1],
    backgrounds: [b_beach_turquoise_bay_1, b_beach_palm_cove_1, b_beach_dune_beach_1],
    fx: [f_beach_sea_glitter, f_beach_shore_wash, f_beach_sea_breeze, f_beach_sunbeams, f_beach_tiki_embers, f_beach_big_splash, f_beach_starfish_find, f_beach_coconut_bonk],
  },
};
