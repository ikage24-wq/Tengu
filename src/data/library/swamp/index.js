// The art library's Swamp and bog theme (docs/library.md): misty, mossy, frog song. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_cypress_2 from './props/cypress_2.js';
import p_cypress_2_autumn from './props/cypress_2_autumn.js';
import p_cypress_2_winter from './props/cypress_2_winter.js';
import p_cypress_5 from './props/cypress_5.js';
import p_cypress_5_autumn from './props/cypress_5_autumn.js';
import p_mangrove_1 from './props/mangrove_1.js';
import p_mangrove_1_autumn from './props/mangrove_1_autumn.js';
import p_mangrove_1_winter from './props/mangrove_1_winter.js';
import p_willow_3 from './props/willow_3.js';
import p_willow_3_spring from './props/willow_3_spring.js';
import p_willow_3_autumn from './props/willow_3_autumn.js';
import p_willow_3_winter from './props/willow_3_winter.js';
import p_cattails_1 from './props/cattails_1.js';
import p_cattails_1_autumn from './props/cattails_1_autumn.js';
import p_cattails_1_winter from './props/cattails_1_winter.js';
import p_rushes_2 from './props/rushes_2.js';
import p_rushes_2_winter from './props/rushes_2_winter.js';
import p_lilies_1 from './props/lilies_1.js';
import p_lilies_1_autumn from './props/lilies_1_autumn.js';
import p_lilies_1_winter from './props/lilies_1_winter.js';
import p_duckweed_1 from './props/duckweed_1.js';
import p_duckweed_1_autumn from './props/duckweed_1_autumn.js';
import p_duckweed_1_winter from './props/duckweed_1_winter.js';
import p_pitchers_2 from './props/pitchers_2.js';
import p_pitchers_2_winter from './props/pitchers_2_winter.js';
import p_fern_1 from './props/fern_1.js';
import p_fern_1_spring from './props/fern_1_spring.js';
import p_fern_1_autumn from './props/fern_1_autumn.js';
import p_fern_1_winter from './props/fern_1_winter.js';
import p_irises_2 from './props/irises_2.js';
import p_marigolds_3 from './props/marigolds_3.js';
import p_grass_2 from './props/grass_2.js';
import p_grass_2_autumn from './props/grass_2_autumn.js';
import p_grass_2_winter from './props/grass_2_winter.js';
import p_bogcaps_1 from './props/bogcaps_1.js';
import p_bogcaps_1_night from './props/bogcaps_1_night.js';
import p_stone_2 from './props/stone_2.js';
import p_stone_2_winter from './props/stone_2_winter.js';
import p_log_3 from './props/log_3.js';
import p_log_3_winter from './props/log_3_winter.js';
import p_waterstump_1 from './props/waterstump_1.js';
import p_waterstump_1_winter from './props/waterstump_1_winter.js';
import p_boardwalk_1 from './props/boardwalk_1.js';
import p_boardwalk_1_winter from './props/boardwalk_1_winter.js';
import p_dock_1 from './props/dock_1.js';
import p_dock_1_winter from './props/dock_1_winter.js';
import p_rowboat_1 from './props/rowboat_1.js';
import p_rowboat_1_winter from './props/rowboat_1_winter.js';
import p_wisp_1 from './props/wisp_1.js';
import p_wisp_1_night from './props/wisp_1_night.js';
import p_fence_2 from './props/fence_2.js';
import p_fence_2_winter from './props/fence_2_winter.js';
import p_signpost_1 from './props/signpost_1.js';
import p_bench_1 from './props/bench_1.js';
import p_bridge_1 from './props/bridge_1.js';
import p_bridge_1_winter from './props/bridge_1_winter.js';
import p_frog_1 from './props/frog_1.js';
import p_frog_1_winter from './props/frog_1_winter.js';
import b_misty_bayou from './backgrounds/misty_bayou.js';
import b_cypress_bog from './backgrounds/cypress_bog.js';
import b_lily_marsh from './backgrounds/lily_marsh.js';
import f_swamp_mist from './fx/swamp_mist.js';
import f_swamp_bubbles from './fx/swamp_bubbles.js';
import f_swamp_ripples from './fx/swamp_ripples.js';
import f_swamp_wisps from './fx/swamp_wisps.js';
import f_swamp_splash from './fx/swamp_splash.js';
import f_swamp_lotus_heal from './fx/swamp_lotus_heal.js';

export default {
  id: "swamp",
  name: "Swamp and bog",
  pack: "greens",
  mood: "misty, mossy, frog song",
  palette: {
    swamp_moss: ["#bfc8b5","#96ab85","#6a8a5a","#3e5439","#213021"],
    swamp_lime: ["#e8e8d9","#cacfa6","#a8b870","#858948","#45422b"],
    swamp_dusk: ["#cfc8d5","#a699b8","#7a699b","#524767","#272130"],
    swamp_water: ["#accdc5","#77b6ad","#4a9694","#2f555a","#1f2d33"],
    swamp_mud: ["#cabaa5","#b48f6f","#926145","#55332b","#331f1f"],
    swamp_wood: ["#e0d6cd","#c6ab9a","#af7b64","#7a4a43","#382424"],
    swamp_stone: ["#d6e0d9","#a8c2b2","#78a58f","#51766a","#2a3c39"],
    swamp_reed: ["#f0ecdb","#dfd2a0","#d2b760","#a67935","#553a25"],
    swamp_iris: ["#e4dcef","#b4a3db","#7a66cc","#603ba0","#372853"],
    swamp_yellow: ["#e1d4a3","#d9c45e","#c7bc23","#7a631a","#3d2d15"],
    swamp_pink: ["#f4e7e8","#e4b9c3","#d47d9a","#b6437d","#673255"],
    swamp_snow: ["#ebeaf0","#c5c6d8","#959cbb","#646496","#433f5a"],
    swamp_shade: ["#aab8c5","#788caa","#4f6087","#31354f","#222130"],
  },
  items: {
    props: [p_cypress_2, p_cypress_2_autumn, p_cypress_2_winter, p_cypress_5, p_cypress_5_autumn, p_mangrove_1, p_mangrove_1_autumn, p_mangrove_1_winter, p_willow_3, p_willow_3_spring, p_willow_3_autumn, p_willow_3_winter, p_cattails_1, p_cattails_1_autumn, p_cattails_1_winter, p_rushes_2, p_rushes_2_winter, p_lilies_1, p_lilies_1_autumn, p_lilies_1_winter, p_duckweed_1, p_duckweed_1_autumn, p_duckweed_1_winter, p_pitchers_2, p_pitchers_2_winter, p_fern_1, p_fern_1_spring, p_fern_1_autumn, p_fern_1_winter, p_irises_2, p_marigolds_3, p_grass_2, p_grass_2_autumn, p_grass_2_winter, p_bogcaps_1, p_bogcaps_1_night, p_stone_2, p_stone_2_winter, p_log_3, p_log_3_winter, p_waterstump_1, p_waterstump_1_winter, p_boardwalk_1, p_boardwalk_1_winter, p_dock_1, p_dock_1_winter, p_rowboat_1, p_rowboat_1_winter, p_wisp_1, p_wisp_1_night, p_fence_2, p_fence_2_winter, p_signpost_1, p_bench_1, p_bridge_1, p_bridge_1_winter, p_frog_1, p_frog_1_winter],
    backgrounds: [b_misty_bayou, b_cypress_bog, b_lily_marsh],
    fx: [f_swamp_mist, f_swamp_bubbles, f_swamp_ripples, f_swamp_wisps, f_swamp_splash, f_swamp_lotus_heal],
  },
};
