// Ramen shop (docs/library.md, pack 14 "Food and treats"): steam, noodles, paper lanterns. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import ramen_shop_bowl_steam from './fx/ramen_shop_bowl_steam.js';
import ramen_shop_pot_simmer from './fx/ramen_shop_pot_simmer.js';
import ramen_shop_lantern_glow from './fx/ramen_shop_lantern_glow.js';
import ramen_shop_slurp from './fx/ramen_shop_slurp.js';
import ramen_shop_spicy_puff from './fx/ramen_shop_spicy_puff.js';
import ramen_shop_naruto_spin from './fx/ramen_shop_naruto_spin.js';
import ramen_shop_inside_1 from './backgrounds/ramen_shop_inside_1.js';
import ramen_shop_alley_1 from './backgrounds/ramen_shop_alley_1.js';
import ramen_shop_river_cart_1 from './backgrounds/ramen_shop_river_cart_1.js';
import ramen_shop_ramen_bowl_1 from './props/ramen_shop_ramen_bowl_1.js';
import ramen_shop_ramen_bowl_2 from './props/ramen_shop_ramen_bowl_2.js';
import ramen_shop_ramen_bowl_3 from './props/ramen_shop_ramen_bowl_3.js';
import ramen_shop_ramen_bowl_4 from './props/ramen_shop_ramen_bowl_4.js';
import ramen_shop_noodle_pot_1 from './props/ramen_shop_noodle_pot_1.js';
import ramen_shop_noodle_pot_1_night from './props/ramen_shop_noodle_pot_1_night.js';
import ramen_shop_noodle_pot_2 from './props/ramen_shop_noodle_pot_2.js';
import ramen_shop_lantern_1 from './props/ramen_shop_lantern_1.js';
import ramen_shop_lantern_1_night from './props/ramen_shop_lantern_1_night.js';
import ramen_shop_lantern_2 from './props/ramen_shop_lantern_2.js';
import ramen_shop_lantern_2_night from './props/ramen_shop_lantern_2_night.js';
import ramen_shop_lantern_3 from './props/ramen_shop_lantern_3.js';
import ramen_shop_lantern_3_night from './props/ramen_shop_lantern_3_night.js';
import ramen_shop_lantern_4 from './props/ramen_shop_lantern_4.js';
import ramen_shop_lantern_4_night from './props/ramen_shop_lantern_4_night.js';
import ramen_shop_noren_1 from './props/ramen_shop_noren_1.js';
import ramen_shop_noren_2 from './props/ramen_shop_noren_2.js';
import ramen_shop_noren_3 from './props/ramen_shop_noren_3.js';
import ramen_shop_counter_1 from './props/ramen_shop_counter_1.js';
import ramen_shop_counter_2 from './props/ramen_shop_counter_2.js';
import ramen_shop_stool_1 from './props/ramen_shop_stool_1.js';
import ramen_shop_stool_2 from './props/ramen_shop_stool_2.js';
import ramen_shop_stool_3 from './props/ramen_shop_stool_3.js';
import ramen_shop_ticket_machine_1 from './props/ramen_shop_ticket_machine_1.js';
import ramen_shop_ticket_machine_1_night from './props/ramen_shop_ticket_machine_1_night.js';
import ramen_shop_menu_tags_1 from './props/ramen_shop_menu_tags_1.js';
import ramen_shop_menu_tags_2 from './props/ramen_shop_menu_tags_2.js';
import ramen_shop_shop_sign_1 from './props/ramen_shop_shop_sign_1.js';
import ramen_shop_shop_sign_1_night from './props/ramen_shop_shop_sign_1_night.js';
import ramen_shop_shop_sign_2 from './props/ramen_shop_shop_sign_2.js';
import ramen_shop_shop_sign_2_night from './props/ramen_shop_shop_sign_2_night.js';
import ramen_shop_condiments_1 from './props/ramen_shop_condiments_1.js';
import ramen_shop_condiments_2 from './props/ramen_shop_condiments_2.js';
import ramen_shop_gyoza_1 from './props/ramen_shop_gyoza_1.js';
import ramen_shop_gyoza_2 from './props/ramen_shop_gyoza_2.js';
import ramen_shop_vending_1 from './props/ramen_shop_vending_1.js';
import ramen_shop_vending_1_night from './props/ramen_shop_vending_1_night.js';
import ramen_shop_vending_1_winter from './props/ramen_shop_vending_1_winter.js';
import ramen_shop_vending_2 from './props/ramen_shop_vending_2.js';
import ramen_shop_vending_2_night from './props/ramen_shop_vending_2_night.js';
import ramen_shop_scooter_1 from './props/ramen_shop_scooter_1.js';
import ramen_shop_scooter_1_night from './props/ramen_shop_scooter_1_night.js';
import ramen_shop_scooter_1_winter from './props/ramen_shop_scooter_1_winter.js';
import ramen_shop_noodle_crates_1 from './props/ramen_shop_noodle_crates_1.js';
import ramen_shop_noodle_crates_2 from './props/ramen_shop_noodle_crates_2.js';
import ramen_shop_maple_pot_1 from './props/ramen_shop_maple_pot_1.js';
import ramen_shop_maple_pot_1_spring from './props/ramen_shop_maple_pot_1_spring.js';
import ramen_shop_maple_pot_1_autumn from './props/ramen_shop_maple_pot_1_autumn.js';
import ramen_shop_maple_pot_1_winter from './props/ramen_shop_maple_pot_1_winter.js';

export default {
  id: 'ramen_shop',
  name: "Ramen shop",
  pack: 'food',
  mood: "steam, noodles, paper lanterns",
  palette: {
    vermil: ['#f0dbcb', '#e7a688', '#e3633f', '#ac2720', '#511920'],
    broth: ['#fbf9f4', '#f3ecd8', '#ebd6ad', '#d19866', '#824c35'],
    lacquer: ['#c4b5c1', '#a588a2', '#825e82', '#4c3b4f', '#2b2130'],
    hinoki: ['#f5f1e6', '#e4d1ab', '#d8a86a', '#b56936', '#623629'],
    noodle: ['#f7f3e4', '#efe2af', '#e9cf67', '#d39427', '#754a24'],
    nori: ['#a8c7af', '#74ae86', '#4b8b65', '#2e5142', '#20312d'],
    yolk: ['#f1eace', '#e7cc8b', '#e4a442', '#af5f20', '#542a1a'],
    chashu: ['#f6e7e5', '#ebb5b2', '#e36e73', '#ca3050', '#702944'],
    aizome: ['#a3b9ce', '#698abb', '#3e5a9a', '#272e5a', '#1d1d35'],
    chrome: ['#ebeef1', '#d6dbe3', '#b5bdd0', '#7d80a8', '#464461'],
  },
  items: {
    props: [ramen_shop_ramen_bowl_1, ramen_shop_ramen_bowl_2, ramen_shop_ramen_bowl_3, ramen_shop_ramen_bowl_4, ramen_shop_noodle_pot_1, ramen_shop_noodle_pot_1_night, ramen_shop_noodle_pot_2, ramen_shop_lantern_1, ramen_shop_lantern_1_night, ramen_shop_lantern_2, ramen_shop_lantern_2_night, ramen_shop_lantern_3, ramen_shop_lantern_3_night, ramen_shop_lantern_4, ramen_shop_lantern_4_night, ramen_shop_noren_1, ramen_shop_noren_2, ramen_shop_noren_3, ramen_shop_counter_1, ramen_shop_counter_2, ramen_shop_stool_1, ramen_shop_stool_2, ramen_shop_stool_3, ramen_shop_ticket_machine_1, ramen_shop_ticket_machine_1_night, ramen_shop_menu_tags_1, ramen_shop_menu_tags_2, ramen_shop_shop_sign_1, ramen_shop_shop_sign_1_night, ramen_shop_shop_sign_2, ramen_shop_shop_sign_2_night, ramen_shop_condiments_1, ramen_shop_condiments_2, ramen_shop_gyoza_1, ramen_shop_gyoza_2, ramen_shop_vending_1, ramen_shop_vending_1_night, ramen_shop_vending_1_winter, ramen_shop_vending_2, ramen_shop_vending_2_night, ramen_shop_scooter_1, ramen_shop_scooter_1_night, ramen_shop_scooter_1_winter, ramen_shop_noodle_crates_1, ramen_shop_noodle_crates_2, ramen_shop_maple_pot_1, ramen_shop_maple_pot_1_spring, ramen_shop_maple_pot_1_autumn, ramen_shop_maple_pot_1_winter],
    backgrounds: [ramen_shop_inside_1, ramen_shop_alley_1, ramen_shop_river_cart_1],
    fx: [ramen_shop_bowl_steam, ramen_shop_pot_simmer, ramen_shop_lantern_glow, ramen_shop_slurp, ramen_shop_spicy_puff, ramen_shop_naruto_spin],
  },
};
