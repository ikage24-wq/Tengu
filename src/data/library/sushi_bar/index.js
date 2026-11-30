// Sushi bar (docs/library.md, pack 14 "Food and treats"): conveyor belt, wood counter, tea. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import sushi_bar_tea_steam from './fx/sushi_bar_tea_steam.js';
import sushi_bar_wasabi_puff from './fx/sushi_bar_wasabi_puff.js';
import sushi_bar_fresh_sparkle from './fx/sushi_bar_fresh_sparkle.js';
import sushi_bar_belt_glint from './fx/sushi_bar_belt_glint.js';
import sushi_bar_soy_ripple from './fx/sushi_bar_soy_ripple.js';
import sushi_bar_petal_fish from './fx/sushi_bar_petal_fish.js';
import sushi_bar_belt_1 from './backgrounds/sushi_bar_belt_1.js';
import sushi_bar_harbour_1 from './backgrounds/sushi_bar_harbour_1.js';
import sushi_bar_garden_1 from './backgrounds/sushi_bar_garden_1.js';
import sushi_bar_nigiri_1 from './props/sushi_bar_nigiri_1.js';
import sushi_bar_nigiri_2 from './props/sushi_bar_nigiri_2.js';
import sushi_bar_nigiri_3 from './props/sushi_bar_nigiri_3.js';
import sushi_bar_maki_1 from './props/sushi_bar_maki_1.js';
import sushi_bar_maki_2 from './props/sushi_bar_maki_2.js';
import sushi_bar_plate_stack_1 from './props/sushi_bar_plate_stack_1.js';
import sushi_bar_plate_stack_2 from './props/sushi_bar_plate_stack_2.js';
import sushi_bar_plate_stack_3 from './props/sushi_bar_plate_stack_3.js';
import sushi_bar_conveyor_1 from './props/sushi_bar_conveyor_1.js';
import sushi_bar_conveyor_2 from './props/sushi_bar_conveyor_2.js';
import sushi_bar_counter_1 from './props/sushi_bar_counter_1.js';
import sushi_bar_counter_1_night from './props/sushi_bar_counter_1_night.js';
import sushi_bar_counter_2 from './props/sushi_bar_counter_2.js';
import sushi_bar_counter_2_night from './props/sushi_bar_counter_2_night.js';
import sushi_bar_tea_1 from './props/sushi_bar_tea_1.js';
import sushi_bar_tea_2 from './props/sushi_bar_tea_2.js';
import sushi_bar_tea_3 from './props/sushi_bar_tea_3.js';
import sushi_bar_soy_set_1 from './props/sushi_bar_soy_set_1.js';
import sushi_bar_soy_set_2 from './props/sushi_bar_soy_set_2.js';
import sushi_bar_boat_1 from './props/sushi_bar_boat_1.js';
import sushi_bar_boat_2 from './props/sushi_bar_boat_2.js';
import sushi_bar_lantern_1 from './props/sushi_bar_lantern_1.js';
import sushi_bar_lantern_1_night from './props/sushi_bar_lantern_1_night.js';
import sushi_bar_lantern_2 from './props/sushi_bar_lantern_2.js';
import sushi_bar_lantern_2_night from './props/sushi_bar_lantern_2_night.js';
import sushi_bar_lantern_3 from './props/sushi_bar_lantern_3.js';
import sushi_bar_lantern_3_night from './props/sushi_bar_lantern_3_night.js';
import sushi_bar_noren_1 from './props/sushi_bar_noren_1.js';
import sushi_bar_noren_2 from './props/sushi_bar_noren_2.js';
import sushi_bar_rice_tub_1 from './props/sushi_bar_rice_tub_1.js';
import sushi_bar_rice_tub_2 from './props/sushi_bar_rice_tub_2.js';
import sushi_bar_fish_sign_1 from './props/sushi_bar_fish_sign_1.js';
import sushi_bar_fish_sign_2 from './props/sushi_bar_fish_sign_2.js';
import sushi_bar_fish_sign_3 from './props/sushi_bar_fish_sign_3.js';
import sushi_bar_bamboo_planter_1 from './props/sushi_bar_bamboo_planter_1.js';
import sushi_bar_bamboo_planter_1_autumn from './props/sushi_bar_bamboo_planter_1_autumn.js';
import sushi_bar_bamboo_planter_1_winter from './props/sushi_bar_bamboo_planter_1_winter.js';
import sushi_bar_bamboo_planter_2 from './props/sushi_bar_bamboo_planter_2.js';
import sushi_bar_bamboo_planter_2_winter from './props/sushi_bar_bamboo_planter_2_winter.js';
import sushi_bar_stool_1 from './props/sushi_bar_stool_1.js';
import sushi_bar_stool_2 from './props/sushi_bar_stool_2.js';
import sushi_bar_chef_board_1 from './props/sushi_bar_chef_board_1.js';
import sushi_bar_chef_board_2 from './props/sushi_bar_chef_board_2.js';

export default {
  id: 'sushi_bar',
  name: "Sushi bar",
  pack: 'food',
  mood: "conveyor belt, wood counter, tea",
  palette: {
    rice: ['#faf9f5', '#f0ebdb', '#e6d5b3', '#c8996f', '#7c4f3c'],
    tuna: ['#f3ded8', '#e9a195', '#e6524c', '#b92235', '#5d1d30'],
    salmon: ['#f7ede4', '#efc7af', '#e98c67', '#d33b27', '#752428'],
    sencha: ['#a8c7b1', '#74ae8c', '#4b8b6b', '#2e5146', '#20312f'],
    nori: ['#a8b9c7', '#748dae', '#4b608b', '#2e3451', '#202031'],
    cedar: ['#f2f0e8', '#dfd4be', '#c9ac87', '#a97351', '#614138'],
    tamago: ['#f7f3e4', '#ecdea4', '#e8c85c', '#c98825', '#6b4221'],
    glaze: ['#dde9ee', '#a5c6d9', '#6a9cc8', '#3f619c', '#293151'],
    chrome: ['#ebeef1', '#d6dbe3', '#b5bdd0', '#7d80a8', '#464461'],
  },
  items: {
    props: [sushi_bar_nigiri_1, sushi_bar_nigiri_2, sushi_bar_nigiri_3, sushi_bar_maki_1, sushi_bar_maki_2, sushi_bar_plate_stack_1, sushi_bar_plate_stack_2, sushi_bar_plate_stack_3, sushi_bar_conveyor_1, sushi_bar_conveyor_2, sushi_bar_counter_1, sushi_bar_counter_1_night, sushi_bar_counter_2, sushi_bar_counter_2_night, sushi_bar_tea_1, sushi_bar_tea_2, sushi_bar_tea_3, sushi_bar_soy_set_1, sushi_bar_soy_set_2, sushi_bar_boat_1, sushi_bar_boat_2, sushi_bar_lantern_1, sushi_bar_lantern_1_night, sushi_bar_lantern_2, sushi_bar_lantern_2_night, sushi_bar_lantern_3, sushi_bar_lantern_3_night, sushi_bar_noren_1, sushi_bar_noren_2, sushi_bar_rice_tub_1, sushi_bar_rice_tub_2, sushi_bar_fish_sign_1, sushi_bar_fish_sign_2, sushi_bar_fish_sign_3, sushi_bar_bamboo_planter_1, sushi_bar_bamboo_planter_1_autumn, sushi_bar_bamboo_planter_1_winter, sushi_bar_bamboo_planter_2, sushi_bar_bamboo_planter_2_winter, sushi_bar_stool_1, sushi_bar_stool_2, sushi_bar_chef_board_1, sushi_bar_chef_board_2],
    backgrounds: [sushi_bar_belt_1, sushi_bar_harbour_1, sushi_bar_garden_1],
    fx: [sushi_bar_tea_steam, sushi_bar_wasabi_puff, sushi_bar_fresh_sparkle, sushi_bar_belt_glint, sushi_bar_soy_ripple, sushi_bar_petal_fish],
  },
};
