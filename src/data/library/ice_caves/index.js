// The art library's Ice caves theme (docs/library.md): blue glow, crystal drips. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its generators
// (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed (the game
// never imports the library: an item goes into the game only when the player adds it).
import p_crystals_1 from './props/crystals_1.js';
import p_crystals_1_night from './props/crystals_1_night.js';
import p_crystals_2 from './props/crystals_2.js';
import p_crystals_2_night from './props/crystals_2_night.js';
import p_bigcrystal_1 from './props/bigcrystal_1.js';
import p_bigcrystal_1_night from './props/bigcrystal_1_night.js';
import p_geode_1 from './props/geode_1.js';
import p_geode_1_night from './props/geode_1_night.js';
import p_stalagmites_1 from './props/stalagmites_1.js';
import p_stalactites_1 from './props/stalactites_1.js';
import p_icepillar_1 from './props/icepillar_1.js';
import p_frozenfall_1 from './props/frozenfall_1.js';
import p_icearch_1 from './props/icearch_1.js';
import p_iceboulder_1 from './props/iceboulder_1.js';
import p_iceboulder_1_night from './props/iceboulder_1_night.js';
import p_frostferns_1 from './props/frostferns_1.js';
import p_iceshrooms_1 from './props/iceshrooms_1.js';
import p_iceshrooms_1_night from './props/iceshrooms_1_night.js';
import p_iceflowers_1 from './props/iceflowers_1.js';
import p_iceflowers_1_night from './props/iceflowers_1_night.js';
import p_glowmoss_1 from './props/glowmoss_1.js';
import p_glowmoss_1_night from './props/glowmoss_1_night.js';
import p_frozenpool_1 from './props/frozenpool_1.js';
import p_frozenpool_1_night from './props/frozenpool_1_night.js';
import p_iceslide_1 from './props/iceslide_1.js';
import p_icebridge_1 from './props/icebridge_1.js';
import p_tent_1 from './props/tent_1.js';
import p_tent_1_night from './props/tent_1_night.js';
import p_campfire_1 from './props/campfire_1.js';
import p_campfire_1_night from './props/campfire_1_night.js';
import p_lantern_1 from './props/lantern_1.js';
import p_lantern_1_night from './props/lantern_1_night.js';
import p_crystallamp_1 from './props/crystallamp_1.js';
import p_crystallamp_1_night from './props/crystallamp_1_night.js';
import p_ropeladder_1 from './props/ropeladder_1.js';
import p_icepick_1 from './props/icepick_1.js';
import p_backpack_1 from './props/backpack_1.js';
import p_crates_1 from './props/crates_1.js';
import p_crates_1_night from './props/crates_1_night.js';
import p_signpost_1 from './props/signpost_1.js';
import p_signpost_1_night from './props/signpost_1_night.js';
import p_thermos_1 from './props/thermos_1.js';
import p_helmet_1 from './props/helmet_1.js';
import p_helmet_1_night from './props/helmet_1_night.js';
import p_radio_1 from './props/radio_1.js';
import p_crystalcart_1 from './props/crystalcart_1.js';
import p_icemirror_1 from './props/icemirror_1.js';
import p_icemirror_1_night from './props/icemirror_1_night.js';
import p_fountain_1 from './props/fountain_1.js';
import p_icegate_1 from './props/icegate_1.js';
import p_orb_1 from './props/orb_1.js';
import p_orb_1_night from './props/orb_1_night.js';
import p_runestone_1 from './props/runestone_1.js';
import p_runestone_1_night from './props/runestone_1_night.js';
import p_frozenpal_1 from './props/frozenpal_1.js';
import p_icecubes_1 from './props/icecubes_1.js';
import p_icebench_1 from './props/icebench_1.js';
import p_ledge_1 from './props/ledge_1.js';
import p_caverocks_1 from './props/caverocks_1.js';
import p_tunnel_1 from './props/tunnel_1.js';
import b_crystal_grotto from './backgrounds/crystal_grotto.js';
import b_frozen_falls_hall from './backgrounds/frozen_falls_hall.js';
import b_cave_mouth from './backgrounds/cave_mouth.js';
import f_ice_caves_drips from './fx/ice_caves_drips.js';
import f_ice_caves_glimmer from './fx/ice_caves_glimmer.js';
import f_ice_caves_cold_mist from './fx/ice_caves_cold_mist.js';
import f_ice_caves_glow_motes from './fx/ice_caves_glow_motes.js';
import f_ice_caves_crystal_chime from './fx/ice_caves_crystal_chime.js';
import f_ice_caves_shatter from './fx/ice_caves_shatter.js';
import f_ice_caves_crystal_pickup from './fx/ice_caves_crystal_pickup.js';
import f_ice_caves_frozen from './fx/ice_caves_frozen.js';

export default {
  id: "ice_caves",
  name: "Ice caves",
  pack: "cold",
  mood: "blue glow, crystal drips",
  palette: {
    ice_caves_ice: ["#e3f5f7","#a4e0ef","#5ac1ed","#207ed0","#1f3d6f"],
    ice_caves_frost: ["#e8f0f3","#bdd6e0","#84b0cd","#4d77ad","#364263"],
    ice_caves_deep: ["#bfbddb","#8688c5","#4d5ab3","#373573","#221d34"],
    ice_caves_rock: ["#d4d2da","#a9a6ba","#7b799a","#58526b","#2c2636"],
    ice_caves_glow: ["#c9eee4","#86e4d4","#3ee0d5","#2298a5","#193f4d"],
    ice_caves_violet: ["#ede3f2","#c6aadf","#976cd0","#643caa","#3c2a5a"],
    ice_caves_pink: ["#f5e5ea","#e9b4c9","#de73a8","#c43695","#6e2b63"],
    ice_caves_gold: ["#f5efd6","#eddb91","#edba45","#c0731b","#60341a"],
    ice_caves_wood: ["#d7cbb7","#c2a37f","#ab7449","#6c4132","#34201d"],
    ice_caves_moss: ["#b6d8c2","#7ec49e","#47ae81","#316e5d","#1d3532"],
    ice_caves_cloth: ["#eeddd3","#e0a995","#d66851","#a42d2d","#502028"],
  },
  items: {
    props: [p_crystals_1, p_crystals_1_night, p_crystals_2, p_crystals_2_night, p_bigcrystal_1, p_bigcrystal_1_night, p_geode_1, p_geode_1_night, p_stalagmites_1, p_stalactites_1, p_icepillar_1, p_frozenfall_1, p_icearch_1, p_iceboulder_1, p_iceboulder_1_night, p_frostferns_1, p_iceshrooms_1, p_iceshrooms_1_night, p_iceflowers_1, p_iceflowers_1_night, p_glowmoss_1, p_glowmoss_1_night, p_frozenpool_1, p_frozenpool_1_night, p_iceslide_1, p_icebridge_1, p_tent_1, p_tent_1_night, p_campfire_1, p_campfire_1_night, p_lantern_1, p_lantern_1_night, p_crystallamp_1, p_crystallamp_1_night, p_ropeladder_1, p_icepick_1, p_backpack_1, p_crates_1, p_crates_1_night, p_signpost_1, p_signpost_1_night, p_thermos_1, p_helmet_1, p_helmet_1_night, p_radio_1, p_crystalcart_1, p_icemirror_1, p_icemirror_1_night, p_fountain_1, p_icegate_1, p_orb_1, p_orb_1_night, p_runestone_1, p_runestone_1_night, p_frozenpal_1, p_icecubes_1, p_icebench_1, p_ledge_1, p_caverocks_1, p_tunnel_1],
    backgrounds: [b_crystal_grotto, b_frozen_falls_hall, b_cave_mouth],
    fx: [f_ice_caves_drips, f_ice_caves_glimmer, f_ice_caves_cold_mist, f_ice_caves_glow_motes, f_ice_caves_crystal_chime, f_ice_caves_shatter, f_ice_caves_crystal_pickup, f_ice_caves_frozen],
  },
};
