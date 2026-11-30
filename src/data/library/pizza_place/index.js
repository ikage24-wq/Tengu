// Pizza place (docs/library.md, pack 14 "Food and treats"): brick oven, checked cloths. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import pizza_place_oven_embers from './fx/pizza_place_oven_embers.js';
import pizza_place_flour_puff from './fx/pizza_place_flour_puff.js';
import pizza_place_aroma from './fx/pizza_place_aroma.js';
import pizza_place_dough_spin from './fx/pizza_place_dough_spin.js';
import pizza_place_basil_drift from './fx/pizza_place_basil_drift.js';
import pizza_place_slice_pickup from './fx/pizza_place_slice_pickup.js';
import pizza_place_inside_1 from './backgrounds/pizza_place_inside_1.js';
import pizza_place_piazza_1 from './backgrounds/pizza_place_piazza_1.js';
import pizza_place_terrace_1 from './backgrounds/pizza_place_terrace_1.js';
import pizza_place_pizza_1 from './props/pizza_place_pizza_1.js';
import pizza_place_pizza_2 from './props/pizza_place_pizza_2.js';
import pizza_place_pizza_3 from './props/pizza_place_pizza_3.js';
import pizza_place_pizza_4 from './props/pizza_place_pizza_4.js';
import pizza_place_slice_1 from './props/pizza_place_slice_1.js';
import pizza_place_slice_2 from './props/pizza_place_slice_2.js';
import pizza_place_oven_1 from './props/pizza_place_oven_1.js';
import pizza_place_oven_1_night from './props/pizza_place_oven_1_night.js';
import pizza_place_oven_2 from './props/pizza_place_oven_2.js';
import pizza_place_oven_2_night from './props/pizza_place_oven_2_night.js';
import pizza_place_pizza_boxes_1 from './props/pizza_place_pizza_boxes_1.js';
import pizza_place_pizza_boxes_2 from './props/pizza_place_pizza_boxes_2.js';
import pizza_place_pizza_boxes_3 from './props/pizza_place_pizza_boxes_3.js';
import pizza_place_table_1 from './props/pizza_place_table_1.js';
import pizza_place_table_1_night from './props/pizza_place_table_1_night.js';
import pizza_place_table_2 from './props/pizza_place_table_2.js';
import pizza_place_table_2_night from './props/pizza_place_table_2_night.js';
import pizza_place_chair_1 from './props/pizza_place_chair_1.js';
import pizza_place_chair_2 from './props/pizza_place_chair_2.js';
import pizza_place_chair_3 from './props/pizza_place_chair_3.js';
import pizza_place_dough_counter_1 from './props/pizza_place_dough_counter_1.js';
import pizza_place_dough_counter_2 from './props/pizza_place_dough_counter_2.js';
import pizza_place_peels_1 from './props/pizza_place_peels_1.js';
import pizza_place_peels_2 from './props/pizza_place_peels_2.js';
import pizza_place_pantry_1 from './props/pizza_place_pantry_1.js';
import pizza_place_pantry_2 from './props/pizza_place_pantry_2.js';
import pizza_place_pantry_3 from './props/pizza_place_pantry_3.js';
import pizza_place_sign_1 from './props/pizza_place_sign_1.js';
import pizza_place_sign_1_night from './props/pizza_place_sign_1_night.js';
import pizza_place_sign_2 from './props/pizza_place_sign_2.js';
import pizza_place_sign_2_night from './props/pizza_place_sign_2_night.js';
import pizza_place_menu_1 from './props/pizza_place_menu_1.js';
import pizza_place_menu_2 from './props/pizza_place_menu_2.js';
import pizza_place_delivery_trike_1 from './props/pizza_place_delivery_trike_1.js';
import pizza_place_delivery_trike_1_night from './props/pizza_place_delivery_trike_1_night.js';
import pizza_place_delivery_trike_1_winter from './props/pizza_place_delivery_trike_1_winter.js';
import pizza_place_herb_box_1 from './props/pizza_place_herb_box_1.js';
import pizza_place_herb_box_1_spring from './props/pizza_place_herb_box_1_spring.js';
import pizza_place_herb_box_1_summer from './props/pizza_place_herb_box_1_summer.js';
import pizza_place_herb_box_1_autumn from './props/pizza_place_herb_box_1_autumn.js';
import pizza_place_herb_box_1_winter from './props/pizza_place_herb_box_1_winter.js';
import pizza_place_awning_1 from './props/pizza_place_awning_1.js';
import pizza_place_awning_1_winter from './props/pizza_place_awning_1_winter.js';
import pizza_place_awning_2 from './props/pizza_place_awning_2.js';
import pizza_place_garlic_braid_1 from './props/pizza_place_garlic_braid_1.js';
import pizza_place_garlic_braid_2 from './props/pizza_place_garlic_braid_2.js';

export default {
  id: 'pizza_place',
  name: "Pizza place",
  pack: 'food',
  mood: "brick oven, checked cloths",
  palette: {
    tomato: ['#f0d7cb', '#e79d88', '#e3533f', '#ac2025', '#511925'],
    dough: ['#eee6d1', '#e0c292', '#d8944e', '#a5542b', '#50271f'],
    basil: ['#bbcfae', '#8cb879', '#5a9a4a', '#315d30', '#1f3321'],
    cheese: ['#f8f4e2', '#f3e4aa', '#f2ce5f', '#df8e1b', '#7a451f'],
    brick: ['#dfd2c8', '#c8a592', '#b4705a', '#7b413c', '#372022'],
    marble: ['#f9f8f6', '#ece8df', '#dccebc', '#b8947f', '#704f47'],
    chrome: ['#ebeef1', '#d6dbe3', '#b5bdd0', '#7d80a8', '#464461'],
    olive: ['#d5d4b4', '#bdc07c', '#9aa848', '#696830', '#34301d'],
  },
  items: {
    props: [pizza_place_pizza_1, pizza_place_pizza_2, pizza_place_pizza_3, pizza_place_pizza_4, pizza_place_slice_1, pizza_place_slice_2, pizza_place_oven_1, pizza_place_oven_1_night, pizza_place_oven_2, pizza_place_oven_2_night, pizza_place_pizza_boxes_1, pizza_place_pizza_boxes_2, pizza_place_pizza_boxes_3, pizza_place_table_1, pizza_place_table_1_night, pizza_place_table_2, pizza_place_table_2_night, pizza_place_chair_1, pizza_place_chair_2, pizza_place_chair_3, pizza_place_dough_counter_1, pizza_place_dough_counter_2, pizza_place_peels_1, pizza_place_peels_2, pizza_place_pantry_1, pizza_place_pantry_2, pizza_place_pantry_3, pizza_place_sign_1, pizza_place_sign_1_night, pizza_place_sign_2, pizza_place_sign_2_night, pizza_place_menu_1, pizza_place_menu_2, pizza_place_delivery_trike_1, pizza_place_delivery_trike_1_night, pizza_place_delivery_trike_1_winter, pizza_place_herb_box_1, pizza_place_herb_box_1_spring, pizza_place_herb_box_1_summer, pizza_place_herb_box_1_autumn, pizza_place_herb_box_1_winter, pizza_place_awning_1, pizza_place_awning_1_winter, pizza_place_awning_2, pizza_place_garlic_braid_1, pizza_place_garlic_braid_2],
    backgrounds: [pizza_place_inside_1, pizza_place_piazza_1, pizza_place_terrace_1],
    fx: [pizza_place_oven_embers, pizza_place_flour_puff, pizza_place_aroma, pizza_place_dough_spin, pizza_place_basil_drift, pizza_place_slice_pickup],
  },
};
