// Kelp forest (docs/library.md, pack 4 "Water and coast"): swaying green light. Its palette (made the Colours tool's way: each
// ramp from one colour, lit warm and shaded cool, its deepest a soft ink), its saved props (with their season and
// night looks), its background sets and its effects, drafted by its generators (./gen.js) and picked. The game never
// loads this; the studio's Library tool does, and an item goes into the game only when the player adds it.
import p_kelp_forest_kelp_2 from './props/kelp_forest_kelp_2.js';
import p_kelp_forest_kelp_4 from './props/kelp_forest_kelp_4.js';
import p_kelp_forest_kelp_5 from './props/kelp_forest_kelp_5.js';
import p_kelp_forest_kelp_1 from './props/kelp_forest_kelp_1.js';
import p_kelp_forest_kelp_3 from './props/kelp_forest_kelp_3.js';
import p_kelp_forest_kelp_clump_3 from './props/kelp_forest_kelp_clump_3.js';
import p_kelp_forest_kelp_clump_4 from './props/kelp_forest_kelp_clump_4.js';
import p_kelp_forest_kelp_clump_1 from './props/kelp_forest_kelp_clump_1.js';
import p_kelp_forest_sea_palm_1 from './props/kelp_forest_sea_palm_1.js';
import p_kelp_forest_sea_palm_3 from './props/kelp_forest_sea_palm_3.js';
import p_kelp_forest_ribbon_weed_2 from './props/kelp_forest_ribbon_weed_2.js';
import p_kelp_forest_ribbon_weed_1 from './props/kelp_forest_ribbon_weed_1.js';
import p_kelp_forest_sea_lettuce_1 from './props/kelp_forest_sea_lettuce_1.js';
import p_kelp_forest_kelp_rock_4 from './props/kelp_forest_kelp_rock_4.js';
import p_kelp_forest_kelp_rock_1 from './props/kelp_forest_kelp_rock_1.js';
import p_kelp_forest_kelp_rock_2 from './props/kelp_forest_kelp_rock_2.js';
import p_kelp_forest_sea_cave_1 from './props/kelp_forest_sea_cave_1.js';
import p_kelp_forest_kelp_anemone_4 from './props/kelp_forest_kelp_anemone_4.js';
import p_kelp_forest_kelp_anemone_1 from './props/kelp_forest_kelp_anemone_1.js';
import p_kelp_forest_kelp_anemone_2 from './props/kelp_forest_kelp_anemone_2.js';
import p_kelp_forest_sea_pen_3 from './props/kelp_forest_sea_pen_3.js';
import p_kelp_forest_sea_pen_1 from './props/kelp_forest_sea_pen_1.js';
import p_kelp_forest_urchins_1 from './props/kelp_forest_urchins_1.js';
import p_kelp_forest_urchins_2 from './props/kelp_forest_urchins_2.js';
import p_kelp_forest_urchins_4 from './props/kelp_forest_urchins_4.js';
import p_kelp_forest_sea_stars_5 from './props/kelp_forest_sea_stars_5.js';
import p_kelp_forest_sea_stars_3 from './props/kelp_forest_sea_stars_3.js';
import p_kelp_forest_sea_stars_1 from './props/kelp_forest_sea_stars_1.js';
import p_kelp_forest_abalone_1 from './props/kelp_forest_abalone_1.js';
import p_kelp_forest_abalone_3 from './props/kelp_forest_abalone_3.js';
import p_kelp_forest_oyster_bed_1 from './props/kelp_forest_oyster_bed_1.js';
import p_kelp_forest_lobster_trap_1 from './props/kelp_forest_lobster_trap_1.js';
import p_kelp_forest_lost_anchor_1 from './props/kelp_forest_lost_anchor_1.js';
import p_kelp_forest_kelp_chest_1 from './props/kelp_forest_kelp_chest_1.js';
import p_kelp_forest_kelp_chest_5 from './props/kelp_forest_kelp_chest_5.js';
import p_kelp_forest_sunken_rowboat_1 from './props/kelp_forest_sunken_rowboat_1.js';
import p_kelp_forest_old_bottles_1 from './props/kelp_forest_old_bottles_1.js';
import p_kelp_forest_lost_snorkel_1 from './props/kelp_forest_lost_snorkel_1.js';
import p_kelp_forest_kelp_hammock_1 from './props/kelp_forest_kelp_hammock_1.js';
import p_kelp_forest_kelp_sign_1 from './props/kelp_forest_kelp_sign_1.js';
import p_kelp_forest_float_lantern_1 from './props/kelp_forest_float_lantern_1.js';
import p_kelp_forest_float_lantern_1_night from './props/kelp_forest_float_lantern_1_night.js';
import b_kelp_forest_kelp_forest_1 from './backgrounds/kelp_forest_kelp_forest_1.js';
import b_kelp_forest_kelp_canopy_1 from './backgrounds/kelp_forest_kelp_canopy_1.js';
import b_kelp_forest_rocky_kelp_bed_1 from './backgrounds/kelp_forest_rocky_kelp_bed_1.js';
import f_kelp_forest_green_light from './fx/kelp_forest_green_light.js';
import f_kelp_forest_kelp_bubbles from './fx/kelp_forest_kelp_bubbles.js';
import f_kelp_forest_drifting_blades from './fx/kelp_forest_drifting_blades.js';
import f_kelp_forest_swell from './fx/kelp_forest_swell.js';
import f_kelp_forest_kelp_wrap from './fx/kelp_forest_kelp_wrap.js';
import f_kelp_forest_float_pop from './fx/kelp_forest_float_pop.js';

export default {
  id: "kelp_forest",
  name: "Kelp forest",
  pack: "water",
  mood: "swaying green light",
  palette: {
    kelp_forest_kelp: ["#a0cfae","#66bd89","#3b9c6b","#255a49","#1c3631"],
    kelp_forest_mint: ["#e7f4ea","#b9e4ca","#7dd4a7","#43b68f","#32675e"],
    kelp_forest_deep: ["#96d0d9","#53b3d0","#2682b1","#1a4066","#16233b"],
    kelp_forest_gold: ["#e3dbbc","#d3c27f","#c8a03e","#855c2b","#392519"],
    kelp_forest_rock: ["#dce1df","#b1c0bc","#859f9c","#5b7172","#2c3c40"],
    kelp_forest_sand: ["#f3f1eb","#e7e3d3","#d8ceaf","#b59671","#684e3f"],
    kelp_forest_urchin: ["#dbcae1","#b593cb","#8a5ab8","#543b80","#2a213a"],
    kelp_forest_star: ["#f7eee4","#edc8a8","#e89161","#cd4526","#6f2423"],
    kelp_forest_shell: ["#f1f7f7","#d7eaed","#b0d5e1","#6f9cc2","#3d5274"],
    kelp_forest_wood: ["#d0c7b7","#b7a084","#9a7454","#604337","#312220"],
    kelp_forest_pink: ["#f7e4e5","#efafbb","#e9678e","#d32776","#752457"],
  },
  items: {
    props: [p_kelp_forest_kelp_2, p_kelp_forest_kelp_4, p_kelp_forest_kelp_5, p_kelp_forest_kelp_1, p_kelp_forest_kelp_3, p_kelp_forest_kelp_clump_3, p_kelp_forest_kelp_clump_4, p_kelp_forest_kelp_clump_1, p_kelp_forest_sea_palm_1, p_kelp_forest_sea_palm_3, p_kelp_forest_ribbon_weed_2, p_kelp_forest_ribbon_weed_1, p_kelp_forest_sea_lettuce_1, p_kelp_forest_kelp_rock_4, p_kelp_forest_kelp_rock_1, p_kelp_forest_kelp_rock_2, p_kelp_forest_sea_cave_1, p_kelp_forest_kelp_anemone_4, p_kelp_forest_kelp_anemone_1, p_kelp_forest_kelp_anemone_2, p_kelp_forest_sea_pen_3, p_kelp_forest_sea_pen_1, p_kelp_forest_urchins_1, p_kelp_forest_urchins_2, p_kelp_forest_urchins_4, p_kelp_forest_sea_stars_5, p_kelp_forest_sea_stars_3, p_kelp_forest_sea_stars_1, p_kelp_forest_abalone_1, p_kelp_forest_abalone_3, p_kelp_forest_oyster_bed_1, p_kelp_forest_lobster_trap_1, p_kelp_forest_lost_anchor_1, p_kelp_forest_kelp_chest_1, p_kelp_forest_kelp_chest_5, p_kelp_forest_sunken_rowboat_1, p_kelp_forest_old_bottles_1, p_kelp_forest_lost_snorkel_1, p_kelp_forest_kelp_hammock_1, p_kelp_forest_kelp_sign_1, p_kelp_forest_float_lantern_1, p_kelp_forest_float_lantern_1_night],
    backgrounds: [b_kelp_forest_kelp_forest_1, b_kelp_forest_kelp_canopy_1, b_kelp_forest_rocky_kelp_bed_1],
    fx: [f_kelp_forest_green_light, f_kelp_forest_kelp_bubbles, f_kelp_forest_drifting_blades, f_kelp_forest_swell, f_kelp_forest_kelp_wrap, f_kelp_forest_float_pop],
  },
};
