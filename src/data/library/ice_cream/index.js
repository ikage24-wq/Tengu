// Ice cream parlour (docs/library.md, pack 14 "Food and treats"): scoops, sprinkles, pastel stools. Its palette (made the Colours tool's way:
// each ramp from one colour, lit warm and shaded cool, its deepest a soft ink), and its saved props, background sets
// and effects, drafted by its generators (./gen.js) and picked. The game never loads this; the studio's Library tool
// does, and an item goes into the game only when the player adds it.
import ice_cream_sprinkle_fall from './fx/ice_cream_sprinkle_fall.js';
import ice_cream_melt_drip from './fx/ice_cream_melt_drip.js';
import ice_cream_brain_freeze from './fx/ice_cream_brain_freeze.js';
import ice_cream_scoop_pop from './fx/ice_cream_scoop_pop.js';
import ice_cream_frosty_sparkle from './fx/ice_cream_frosty_sparkle.js';
import ice_cream_cherry_bounce from './fx/ice_cream_cherry_bounce.js';
import ice_cream_parlour_1 from './backgrounds/ice_cream_parlour_1.js';
import ice_cream_seaside_1 from './backgrounds/ice_cream_seaside_1.js';
import ice_cream_park_1 from './backgrounds/ice_cream_park_1.js';
import ice_cream_cone_1 from './props/ice_cream_cone_1.js';
import ice_cream_cone_2 from './props/ice_cream_cone_2.js';
import ice_cream_cone_3 from './props/ice_cream_cone_3.js';
import ice_cream_cone_4 from './props/ice_cream_cone_4.js';
import ice_cream_cone_5 from './props/ice_cream_cone_5.js';
import ice_cream_sundae_1 from './props/ice_cream_sundae_1.js';
import ice_cream_sundae_2 from './props/ice_cream_sundae_2.js';
import ice_cream_sundae_3 from './props/ice_cream_sundae_3.js';
import ice_cream_dipping_cabinet_1 from './props/ice_cream_dipping_cabinet_1.js';
import ice_cream_dipping_cabinet_1_night from './props/ice_cream_dipping_cabinet_1_night.js';
import ice_cream_dipping_cabinet_2 from './props/ice_cream_dipping_cabinet_2.js';
import ice_cream_dipping_cabinet_2_night from './props/ice_cream_dipping_cabinet_2_night.js';
import ice_cream_pint_1 from './props/ice_cream_pint_1.js';
import ice_cream_pint_2 from './props/ice_cream_pint_2.js';
import ice_cream_topping_jars_1 from './props/ice_cream_topping_jars_1.js';
import ice_cream_topping_jars_2 from './props/ice_cream_topping_jars_2.js';
import ice_cream_soft_serve_1 from './props/ice_cream_soft_serve_1.js';
import ice_cream_soft_serve_1_night from './props/ice_cream_soft_serve_1_night.js';
import ice_cream_soft_serve_2 from './props/ice_cream_soft_serve_2.js';
import ice_cream_stool_1 from './props/ice_cream_stool_1.js';
import ice_cream_stool_2 from './props/ice_cream_stool_2.js';
import ice_cream_stool_3 from './props/ice_cream_stool_3.js';
import ice_cream_table_set_1 from './props/ice_cream_table_set_1.js';
import ice_cream_table_set_2 from './props/ice_cream_table_set_2.js';
import ice_cream_cone_sign_1 from './props/ice_cream_cone_sign_1.js';
import ice_cream_cone_sign_1_night from './props/ice_cream_cone_sign_1_night.js';
import ice_cream_cone_sign_1_winter from './props/ice_cream_cone_sign_1_winter.js';
import ice_cream_cone_sign_2 from './props/ice_cream_cone_sign_2.js';
import ice_cream_cone_sign_2_night from './props/ice_cream_cone_sign_2_night.js';
import ice_cream_flavour_board_1 from './props/ice_cream_flavour_board_1.js';
import ice_cream_flavour_board_2 from './props/ice_cream_flavour_board_2.js';
import ice_cream_cart_1 from './props/ice_cream_cart_1.js';
import ice_cream_cart_1_night from './props/ice_cream_cart_1_night.js';
import ice_cream_cart_1_winter from './props/ice_cream_cart_1_winter.js';
import ice_cream_cart_2 from './props/ice_cream_cart_2.js';
import ice_cream_popsicles_1 from './props/ice_cream_popsicles_1.js';
import ice_cream_popsicles_2 from './props/ice_cream_popsicles_2.js';
import ice_cream_waffle_iron_1 from './props/ice_cream_waffle_iron_1.js';
import ice_cream_parasol_table_1 from './props/ice_cream_parasol_table_1.js';
import ice_cream_parasol_table_1_autumn from './props/ice_cream_parasol_table_1_autumn.js';
import ice_cream_parasol_table_1_winter from './props/ice_cream_parasol_table_1_winter.js';
import ice_cream_parasol_table_2 from './props/ice_cream_parasol_table_2.js';

export default {
  id: 'ice_cream',
  name: "Ice cream parlour",
  pack: 'food',
  mood: "scoops, sprinkles, pastel stools",
  palette: {
    bubblegum: ['#f7e4e8', '#efafc5', '#e967a3', '#d32792', '#752464'],
    mint: ['#e5f5ee', '#ace7d2', '#6adcc0', '#33bcb1', '#286166'],
    lemon: ['#f7f3e4', '#efe2af', '#e9cf67', '#d39327', '#754a24'],
    vanilla: ['#fbfaf4', '#f5eed6', '#f0d9a8', '#da9a5d', '#894c2f'],
    cocoa: ['#cebca5', '#ba906c', '#9a6040', '#5b3229', '#351e1d'],
    wafer: ['#f4eedd', '#e7cc9e', '#e0a058', '#b85d29', '#5f2d21'],
    berry: ['#eee4f6', '#cbb2eb', '#956ee3', '#682fcb', '#432871'],
    chrome: ['#ebeef1', '#d6dbe3', '#b5bdd0', '#7d80a8', '#464461'],
  },
  items: {
    props: [ice_cream_cone_1, ice_cream_cone_2, ice_cream_cone_3, ice_cream_cone_4, ice_cream_cone_5, ice_cream_sundae_1, ice_cream_sundae_2, ice_cream_sundae_3, ice_cream_dipping_cabinet_1, ice_cream_dipping_cabinet_1_night, ice_cream_dipping_cabinet_2, ice_cream_dipping_cabinet_2_night, ice_cream_pint_1, ice_cream_pint_2, ice_cream_topping_jars_1, ice_cream_topping_jars_2, ice_cream_soft_serve_1, ice_cream_soft_serve_1_night, ice_cream_soft_serve_2, ice_cream_stool_1, ice_cream_stool_2, ice_cream_stool_3, ice_cream_table_set_1, ice_cream_table_set_2, ice_cream_cone_sign_1, ice_cream_cone_sign_1_night, ice_cream_cone_sign_1_winter, ice_cream_cone_sign_2, ice_cream_cone_sign_2_night, ice_cream_flavour_board_1, ice_cream_flavour_board_2, ice_cream_cart_1, ice_cream_cart_1_night, ice_cream_cart_1_winter, ice_cream_cart_2, ice_cream_popsicles_1, ice_cream_popsicles_2, ice_cream_waffle_iron_1, ice_cream_parasol_table_1, ice_cream_parasol_table_1_autumn, ice_cream_parasol_table_1_winter, ice_cream_parasol_table_2],
    backgrounds: [ice_cream_parlour_1, ice_cream_seaside_1, ice_cream_park_1],
    fx: [ice_cream_sprinkle_fall, ice_cream_melt_drip, ice_cream_brain_freeze, ice_cream_scoop_pop, ice_cream_frosty_sparkle, ice_cream_cherry_bounce],
  },
};
