// Diner and drive-in (docs/library.md, pack 14 "Food and treats"): 50s retro, checker floors, milkshakes. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import diner_neon_buzz from './fx/diner_neon_buzz.js';
import diner_shake_bubbles from './fx/diner_shake_bubbles.js';
import diner_griddle_sizzle from './fx/diner_griddle_sizzle.js';
import diner_coffee_steam from './fx/diner_coffee_steam.js';
import diner_jukebox_notes from './fx/diner_jukebox_notes.js';
import diner_order_up from './fx/diner_order_up.js';
import diner_cherry_pop from './fx/diner_cherry_pop.js';
import diner_inside_1 from './backgrounds/diner_inside_1.js';
import diner_street_1 from './backgrounds/diner_street_1.js';
import diner_drive_in_1 from './backgrounds/diner_drive_in_1.js';
import diner_booth_1 from './props/diner_booth_1.js';
import diner_booth_2 from './props/diner_booth_2.js';
import diner_booth_4 from './props/diner_booth_4.js';
import diner_booth_7 from './props/diner_booth_7.js';
import diner_stool_1 from './props/diner_stool_1.js';
import diner_stool_2 from './props/diner_stool_2.js';
import diner_stool_3 from './props/diner_stool_3.js';
import diner_counter_1 from './props/diner_counter_1.js';
import diner_counter_2 from './props/diner_counter_2.js';
import diner_counter_3 from './props/diner_counter_3.js';
import diner_jukebox_1 from './props/diner_jukebox_1.js';
import diner_jukebox_1_night from './props/diner_jukebox_1_night.js';
import diner_jukebox_2 from './props/diner_jukebox_2.js';
import diner_jukebox_2_night from './props/diner_jukebox_2_night.js';
import diner_milkshake_1 from './props/diner_milkshake_1.js';
import diner_milkshake_2 from './props/diner_milkshake_2.js';
import diner_milkshake_3 from './props/diner_milkshake_3.js';
import diner_burger_1 from './props/diner_burger_1.js';
import diner_burger_2 from './props/diner_burger_2.js';
import diner_neon_sign_1 from './props/diner_neon_sign_1.js';
import diner_neon_sign_1_night from './props/diner_neon_sign_1_night.js';
import diner_neon_sign_2 from './props/diner_neon_sign_2.js';
import diner_neon_sign_2_night from './props/diner_neon_sign_2_night.js';
import diner_neon_sign_3 from './props/diner_neon_sign_3.js';
import diner_neon_sign_3_night from './props/diner_neon_sign_3_night.js';
import diner_neon_sign_4 from './props/diner_neon_sign_4.js';
import diner_neon_sign_4_night from './props/diner_neon_sign_4_night.js';
import diner_menu_1 from './props/diner_menu_1.js';
import diner_menu_2 from './props/diner_menu_2.js';
import diner_table_1 from './props/diner_table_1.js';
import diner_table_2 from './props/diner_table_2.js';
import diner_pie_case_1 from './props/diner_pie_case_1.js';
import diner_pie_case_1_night from './props/diner_pie_case_1_night.js';
import diner_coffee_1 from './props/diner_coffee_1.js';
import diner_coffee_2 from './props/diner_coffee_2.js';
import diner_carhop_post_1 from './props/diner_carhop_post_1.js';
import diner_carhop_post_1_night from './props/diner_carhop_post_1_night.js';
import diner_carhop_post_1_winter from './props/diner_carhop_post_1_winter.js';
import diner_car_1 from './props/diner_car_1.js';
import diner_car_1_night from './props/diner_car_1_night.js';
import diner_car_1_autumn from './props/diner_car_1_autumn.js';
import diner_car_1_winter from './props/diner_car_1_winter.js';
import diner_car_2 from './props/diner_car_2.js';
import diner_car_2_night from './props/diner_car_2_night.js';
import diner_pancakes_1 from './props/diner_pancakes_1.js';
import diner_planter_1 from './props/diner_planter_1.js';
import diner_planter_1_spring from './props/diner_planter_1_spring.js';
import diner_planter_1_summer from './props/diner_planter_1_summer.js';
import diner_planter_1_autumn from './props/diner_planter_1_autumn.js';
import diner_planter_1_winter from './props/diner_planter_1_winter.js';
import diner_pylon_sign_1 from './props/diner_pylon_sign_1.js';
import diner_pylon_sign_1_night from './props/diner_pylon_sign_1_night.js';
import diner_pylon_sign_1_winter from './props/diner_pylon_sign_1_winter.js';

export default {
  id: 'diner',
  name: "Diner and drive-in",
  pack: 'food',
  mood: "50s retro, checker floors, milkshakes",
  palette: {
    cherry: ['#f7e5e4', '#efafaf', '#e96774', '#d32754', '#752447'],
    mint: ['#def2eb', '#a1e3d1', '#5fd8c4', '#31afaf', '#25525b'],
    enamel: ['#f9f6f5', '#eddfde', '#debaba', '#bb7c89', '#724556'],
    chrome: ['#ebeef1', '#d6dbe3', '#b5bdd0', '#7d80a8', '#464461'],
    checker: ['#b9b1c8', '#8b80ad', '#5d558b', '#3f3654', '#272130'],
    bun: ['#f4eedb', '#eacd98', '#e6a250', '#bd5d23', '#602c1e'],
    patty: ['#d1bea6', '#be936c', '#a0623e', '#5f3328', '#351d1c'],
    neon: ['#f7e4ed', '#efafd4', '#e967c0', '#d327ba', '#732475'],
  },
  items: {
    props: [diner_booth_1, diner_booth_2, diner_booth_4, diner_booth_7, diner_stool_1, diner_stool_2, diner_stool_3, diner_counter_1, diner_counter_2, diner_counter_3, diner_jukebox_1, diner_jukebox_1_night, diner_jukebox_2, diner_jukebox_2_night, diner_milkshake_1, diner_milkshake_2, diner_milkshake_3, diner_burger_1, diner_burger_2, diner_neon_sign_1, diner_neon_sign_1_night, diner_neon_sign_2, diner_neon_sign_2_night, diner_neon_sign_3, diner_neon_sign_3_night, diner_neon_sign_4, diner_neon_sign_4_night, diner_menu_1, diner_menu_2, diner_table_1, diner_table_2, diner_pie_case_1, diner_pie_case_1_night, diner_coffee_1, diner_coffee_2, diner_carhop_post_1, diner_carhop_post_1_night, diner_carhop_post_1_winter, diner_car_1, diner_car_1_night, diner_car_1_autumn, diner_car_1_winter, diner_car_2, diner_car_2_night, diner_pancakes_1, diner_planter_1, diner_planter_1_spring, diner_planter_1_summer, diner_planter_1_autumn, diner_planter_1_winter, diner_pylon_sign_1, diner_pylon_sign_1_night, diner_pylon_sign_1_winter],
    backgrounds: [diner_inside_1, diner_street_1, diner_drive_in_1],
    fx: [diner_neon_buzz, diner_shake_bubbles, diner_griddle_sizzle, diner_coffee_steam, diner_jukebox_notes, diner_order_up, diner_cherry_pop],
  },
};
