// Coral reef (docs/library.md, pack 4 "Water and coast"): bright corals, sun rays. Its palette (made the Colours tool's way: each
// ramp from one colour, lit warm and shaded cool, its deepest a soft ink), its saved props (with their season and
// night looks), its background sets and its effects, drafted by its generators (./gen.js) and picked. The game never
// loads this; the studio's Library tool does, and an item goes into the game only when the player adds it.
import p_coral_reef_branch_coral_7 from './props/coral_reef_branch_coral_7.js';
import p_coral_reef_branch_coral_11 from './props/coral_reef_branch_coral_11.js';
import p_coral_reef_branch_coral_4 from './props/coral_reef_branch_coral_4.js';
import p_coral_reef_dome_coral_3 from './props/coral_reef_dome_coral_3.js';
import p_coral_reef_dome_coral_5 from './props/coral_reef_dome_coral_5.js';
import p_coral_reef_dome_coral_4 from './props/coral_reef_dome_coral_4.js';
import p_coral_reef_sea_fan_9 from './props/coral_reef_sea_fan_9.js';
import p_coral_reef_sea_fan_3 from './props/coral_reef_sea_fan_3.js';
import p_coral_reef_sea_fan_6 from './props/coral_reef_sea_fan_6.js';
import p_coral_reef_tube_sponge_4 from './props/coral_reef_tube_sponge_4.js';
import p_coral_reef_tube_sponge_2 from './props/coral_reef_tube_sponge_2.js';
import p_coral_reef_tube_sponge_1 from './props/coral_reef_tube_sponge_1.js';
import p_coral_reef_table_coral_3 from './props/coral_reef_table_coral_3.js';
import p_coral_reef_table_coral_4 from './props/coral_reef_table_coral_4.js';
import p_coral_reef_table_coral_1 from './props/coral_reef_table_coral_1.js';
import p_coral_reef_coral_archway_1 from './props/coral_reef_coral_archway_1.js';
import p_coral_reef_anemone_3 from './props/coral_reef_anemone_3.js';
import p_coral_reef_anemone_1 from './props/coral_reef_anemone_1.js';
import p_coral_reef_anemone_7 from './props/coral_reef_anemone_7.js';
import p_coral_reef_anemone_5 from './props/coral_reef_anemone_5.js';
import p_coral_reef_anemone_5_night from './props/coral_reef_anemone_5_night.js';
import p_coral_reef_giant_clam_2 from './props/coral_reef_giant_clam_2.js';
import p_coral_reef_giant_clam_5 from './props/coral_reef_giant_clam_5.js';
import p_coral_reef_giant_clam_1 from './props/coral_reef_giant_clam_1.js';
import p_coral_reef_urchin_2 from './props/coral_reef_urchin_2.js';
import p_coral_reef_urchin_1 from './props/coral_reef_urchin_1.js';
import p_coral_reef_sea_grass_1 from './props/coral_reef_sea_grass_1.js';
import p_coral_reef_sea_grass_5 from './props/coral_reef_sea_grass_5.js';
import p_coral_reef_reef_rock_2 from './props/coral_reef_reef_rock_2.js';
import p_coral_reef_reef_rock_1 from './props/coral_reef_reef_rock_1.js';
import p_coral_reef_reef_rock_5 from './props/coral_reef_reef_rock_5.js';
import p_coral_reef_bubble_vent_1 from './props/coral_reef_bubble_vent_1.js';
import p_coral_reef_reef_shells_2 from './props/coral_reef_reef_shells_2.js';
import p_coral_reef_reef_shells_1 from './props/coral_reef_reef_shells_1.js';
import p_coral_reef_reef_treasure_7 from './props/coral_reef_reef_treasure_7.js';
import p_coral_reef_reef_treasure_1 from './props/coral_reef_reef_treasure_1.js';
import p_coral_reef_reef_treasure_3 from './props/coral_reef_reef_treasure_3.js';
import p_coral_reef_sunken_relic_4 from './props/coral_reef_sunken_relic_4.js';
import p_coral_reef_sunken_relic_1 from './props/coral_reef_sunken_relic_1.js';
import p_coral_reef_sunken_relic_3 from './props/coral_reef_sunken_relic_3.js';
import p_coral_reef_mooring_buoy_1 from './props/coral_reef_mooring_buoy_1.js';
import p_coral_reef_reef_lamp_1 from './props/coral_reef_reef_lamp_1.js';
import p_coral_reef_reef_lamp_1_night from './props/coral_reef_reef_lamp_1_night.js';
import b_coral_reef_sunlit_reef_1 from './backgrounds/coral_reef_sunlit_reef_1.js';
import b_coral_reef_coral_garden_1 from './backgrounds/coral_reef_coral_garden_1.js';
import b_coral_reef_reef_wall_1 from './backgrounds/coral_reef_reef_wall_1.js';
import f_coral_reef_reef_bubbles from './fx/coral_reef_reef_bubbles.js';
import f_coral_reef_caustics from './fx/coral_reef_caustics.js';
import f_coral_reef_plankton from './fx/coral_reef_plankton.js';
import f_coral_reef_current from './fx/coral_reef_current.js';
import f_coral_reef_coral_bloom from './fx/coral_reef_coral_bloom.js';
import f_coral_reef_pearl_shine from './fx/coral_reef_pearl_shine.js';
import f_coral_reef_bubble_shield from './fx/coral_reef_bubble_shield.js';

export default {
  id: "coral_reef",
  name: "Coral reef",
  pack: "water",
  mood: "bright corals, sun rays",
  palette: {
    coral_reef_coral: ["#f7e4e5","#efafb9","#e96789","#d32770","#752454"],
    coral_reef_sun: ["#f7f3e4","#efe2af","#e9c767","#d38927","#754524"],
    coral_reef_sea: ["#b5e5e6","#72cfdd","#2ab0d8","#1f618c","#15263d"],
    coral_reef_orange: ["#f7ece4","#edbfa7","#e8805f","#cb3125","#6d2229"],
    coral_reef_purple: ["#f0e5f6","#d1b2eb","#a26ee3","#6830ca","#432970"],
    coral_reef_teal: ["#b9e2d0","#7cd3b6","#3ac8a8","#29827d","#193539"],
    coral_reef_grass: ["#d2e1ca","#a2cb93","#6ab85a","#3c803b","#213a25"],
    coral_reef_sand: ["#f8f7f2","#eee9d9","#e2d2b2","#c29870","#764f3d"],
    coral_reef_rock: ["#edebee","#c5bfcd","#9b93ad","#716684","#413850"],
    coral_reef_shell: ["#f5dbdf","#f2bac7","#f288ab","#df3a92","#77225e"],
    coral_reef_wood: ["#d6ccb9","#bfa583","#a8784e","#6a4535","#33211e"],
    coral_reef_deep: ["#9eb8d1","#6188c2","#3656a1","#222b5d","#1b1b37"],
    coral_reef_pearl: ["#f7f6f9","#e1e0eb","#bfbfd9","#8e85b2","#574b6c"],
  },
  items: {
    props: [p_coral_reef_branch_coral_7, p_coral_reef_branch_coral_11, p_coral_reef_branch_coral_4, p_coral_reef_dome_coral_3, p_coral_reef_dome_coral_5, p_coral_reef_dome_coral_4, p_coral_reef_sea_fan_9, p_coral_reef_sea_fan_3, p_coral_reef_sea_fan_6, p_coral_reef_tube_sponge_4, p_coral_reef_tube_sponge_2, p_coral_reef_tube_sponge_1, p_coral_reef_table_coral_3, p_coral_reef_table_coral_4, p_coral_reef_table_coral_1, p_coral_reef_coral_archway_1, p_coral_reef_anemone_3, p_coral_reef_anemone_1, p_coral_reef_anemone_7, p_coral_reef_anemone_5, p_coral_reef_anemone_5_night, p_coral_reef_giant_clam_2, p_coral_reef_giant_clam_5, p_coral_reef_giant_clam_1, p_coral_reef_urchin_2, p_coral_reef_urchin_1, p_coral_reef_sea_grass_1, p_coral_reef_sea_grass_5, p_coral_reef_reef_rock_2, p_coral_reef_reef_rock_1, p_coral_reef_reef_rock_5, p_coral_reef_bubble_vent_1, p_coral_reef_reef_shells_2, p_coral_reef_reef_shells_1, p_coral_reef_reef_treasure_7, p_coral_reef_reef_treasure_1, p_coral_reef_reef_treasure_3, p_coral_reef_sunken_relic_4, p_coral_reef_sunken_relic_1, p_coral_reef_sunken_relic_3, p_coral_reef_mooring_buoy_1, p_coral_reef_reef_lamp_1, p_coral_reef_reef_lamp_1_night],
    backgrounds: [b_coral_reef_sunlit_reef_1, b_coral_reef_coral_garden_1, b_coral_reef_reef_wall_1],
    fx: [f_coral_reef_reef_bubbles, f_coral_reef_caustics, f_coral_reef_plankton, f_coral_reef_current, f_coral_reef_coral_bloom, f_coral_reef_pearl_shine, f_coral_reef_bubble_shield],
  },
};
