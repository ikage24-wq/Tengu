// The art library's Cozy village theme (docs/library.md): warm windows, flower boxes. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its generators
// (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed (the game
// never imports the library: an item goes into the game only when the player adds it).
import p_village_thatch_cottage_1 from './props/village_thatch_cottage_1.js';
import p_village_thatch_cottage_1_autumn from './props/village_thatch_cottage_1_autumn.js';
import p_village_thatch_cottage_1_winter from './props/village_thatch_cottage_1_winter.js';
import p_village_thatch_cottage_1_night from './props/village_thatch_cottage_1_night.js';
import p_village_thatch_cottage_2 from './props/village_thatch_cottage_2.js';
import p_village_thatch_cottage_2_winter from './props/village_thatch_cottage_2_winter.js';
import p_village_thatch_cottage_2_night from './props/village_thatch_cottage_2_night.js';
import p_village_tile_cottage_2 from './props/village_tile_cottage_2.js';
import p_village_tile_cottage_2_autumn from './props/village_tile_cottage_2_autumn.js';
import p_village_tile_cottage_2_winter from './props/village_tile_cottage_2_winter.js';
import p_village_tile_cottage_2_night from './props/village_tile_cottage_2_night.js';
import p_village_stone_cottage_1 from './props/village_stone_cottage_1.js';
import p_village_stone_cottage_1_autumn from './props/village_stone_cottage_1_autumn.js';
import p_village_stone_cottage_1_winter from './props/village_stone_cottage_1_winter.js';
import p_village_stone_cottage_1_night from './props/village_stone_cottage_1_night.js';
import p_village_gable_cottage_1 from './props/village_gable_cottage_1.js';
import p_village_gable_cottage_1_autumn from './props/village_gable_cottage_1_autumn.js';
import p_village_gable_cottage_1_winter from './props/village_gable_cottage_1_winter.js';
import p_village_gable_cottage_1_night from './props/village_gable_cottage_1_night.js';
import p_village_townhouse_1 from './props/village_townhouse_1.js';
import p_village_townhouse_1_autumn from './props/village_townhouse_1_autumn.js';
import p_village_townhouse_1_winter from './props/village_townhouse_1_winter.js';
import p_village_townhouse_1_night from './props/village_townhouse_1_night.js';
import p_village_well_1 from './props/village_well_1.js';
import p_village_well_1_autumn from './props/village_well_1_autumn.js';
import p_village_well_1_winter from './props/village_well_1_winter.js';
import p_village_fountain_1 from './props/village_fountain_1.js';
import p_village_fountain_1_winter from './props/village_fountain_1_winter.js';
import p_village_pump_1 from './props/village_pump_1.js';
import p_village_pump_1_winter from './props/village_pump_1_winter.js';
import p_village_lamp_1 from './props/village_lamp_1.js';
import p_village_lamp_1_winter from './props/village_lamp_1_winter.js';
import p_village_lamp_1_night from './props/village_lamp_1_night.js';
import p_village_crook_lamp_1 from './props/village_crook_lamp_1.js';
import p_village_crook_lamp_1_winter from './props/village_crook_lamp_1_winter.js';
import p_village_crook_lamp_1_night from './props/village_crook_lamp_1_night.js';
import p_village_twin_lamp_1 from './props/village_twin_lamp_1.js';
import p_village_twin_lamp_1_autumn from './props/village_twin_lamp_1_autumn.js';
import p_village_twin_lamp_1_winter from './props/village_twin_lamp_1_winter.js';
import p_village_twin_lamp_1_night from './props/village_twin_lamp_1_night.js';
import p_village_iron_bench_1 from './props/village_iron_bench_1.js';
import p_village_iron_bench_1_autumn from './props/village_iron_bench_1_autumn.js';
import p_village_iron_bench_1_winter from './props/village_iron_bench_1_winter.js';
import p_village_painted_bench_1 from './props/village_painted_bench_1.js';
import p_village_painted_bench_1_winter from './props/village_painted_bench_1_winter.js';
import p_village_stone_bench_1 from './props/village_stone_bench_1.js';
import p_village_stone_bench_1_winter from './props/village_stone_bench_1_winter.js';
import p_village_picket_1 from './props/village_picket_1.js';
import p_village_picket_1_autumn from './props/village_picket_1_autumn.js';
import p_village_picket_1_winter from './props/village_picket_1_winter.js';
import p_village_stone_wall_1 from './props/village_stone_wall_1.js';
import p_village_stone_wall_1_autumn from './props/village_stone_wall_1_autumn.js';
import p_village_stone_wall_1_winter from './props/village_stone_wall_1_winter.js';
import p_village_railings_1 from './props/village_railings_1.js';
import p_village_railings_1_winter from './props/village_railings_1_winter.js';
import p_village_gate_1 from './props/village_gate_1.js';
import p_village_gate_1_autumn from './props/village_gate_1_autumn.js';
import p_village_gate_1_winter from './props/village_gate_1_winter.js';
import p_village_inn_sign_1 from './props/village_inn_sign_1.js';
import p_village_inn_sign_1_winter from './props/village_inn_sign_1_winter.js';
import p_village_bakery_sign_1 from './props/village_bakery_sign_1.js';
import p_village_bakery_sign_1_winter from './props/village_bakery_sign_1_winter.js';
import p_village_florist_sign_1 from './props/village_florist_sign_1.js';
import p_village_florist_sign_1_winter from './props/village_florist_sign_1_winter.js';
import p_village_signpost_1 from './props/village_signpost_1.js';
import p_village_signpost_1_winter from './props/village_signpost_1_winter.js';
import p_village_pillar_box_1 from './props/village_pillar_box_1.js';
import p_village_pillar_box_1_winter from './props/village_pillar_box_1_winter.js';
import p_village_mailbox_1 from './props/village_mailbox_1.js';
import p_village_mailbox_1_autumn from './props/village_mailbox_1_autumn.js';
import p_village_mailbox_1_winter from './props/village_mailbox_1_winter.js';
import p_village_notice_board_1 from './props/village_notice_board_1.js';
import p_village_notice_board_1_winter from './props/village_notice_board_1_winter.js';
import p_village_barrel_planter_1 from './props/village_barrel_planter_1.js';
import p_village_barrel_planter_1_spring from './props/village_barrel_planter_1_spring.js';
import p_village_barrel_planter_1_autumn from './props/village_barrel_planter_1_autumn.js';
import p_village_barrel_planter_1_winter from './props/village_barrel_planter_1_winter.js';
import p_village_trough_1 from './props/village_trough_1.js';
import p_village_trough_1_autumn from './props/village_trough_1_autumn.js';
import p_village_trough_1_winter from './props/village_trough_1_winter.js';
import p_village_urn_1 from './props/village_urn_1.js';
import p_village_urn_1_autumn from './props/village_urn_1_autumn.js';
import p_village_urn_1_winter from './props/village_urn_1_winter.js';
import p_village_hanging_basket_1 from './props/village_hanging_basket_1.js';
import p_village_hanging_basket_1_autumn from './props/village_hanging_basket_1_autumn.js';
import p_village_hanging_basket_1_winter from './props/village_hanging_basket_1_winter.js';
import p_village_barrels_1 from './props/village_barrels_1.js';
import p_village_rain_barrel_1 from './props/village_rain_barrel_1.js';
import p_village_rain_barrel_1_winter from './props/village_rain_barrel_1_winter.js';
import p_village_apple_crates_1 from './props/village_apple_crates_1.js';
import p_village_veg_crate_1 from './props/village_veg_crate_1.js';
import p_village_flower_cart_1 from './props/village_flower_cart_1.js';
import p_village_flower_cart_1_autumn from './props/village_flower_cart_1_autumn.js';
import p_village_flower_cart_1_winter from './props/village_flower_cart_1_winter.js';
import p_village_wheelbarrow_1 from './props/village_wheelbarrow_1.js';
import p_village_wheelbarrow_1_winter from './props/village_wheelbarrow_1_winter.js';
import p_village_bicycle_1 from './props/village_bicycle_1.js';
import p_village_bicycle_1_autumn from './props/village_bicycle_1_autumn.js';
import p_village_bicycle_1_winter from './props/village_bicycle_1_winter.js';
import p_village_gnome_lantern_1 from './props/village_gnome_lantern_1.js';
import p_village_gnome_lantern_1_winter from './props/village_gnome_lantern_1_winter.js';
import p_village_gnome_lantern_1_night from './props/village_gnome_lantern_1_night.js';
import p_village_gnome_spade_1 from './props/village_gnome_spade_1.js';
import p_village_gnome_spade_1_winter from './props/village_gnome_spade_1_winter.js';
import p_village_woodpile_1 from './props/village_woodpile_1.js';
import p_village_woodpile_1_winter from './props/village_woodpile_1_winter.js';
import p_village_birdbath_1 from './props/village_birdbath_1.js';
import p_village_birdbath_1_autumn from './props/village_birdbath_1_autumn.js';
import p_village_birdbath_1_winter from './props/village_birdbath_1_winter.js';
import p_village_topiary_ball_1 from './props/village_topiary_ball_1.js';
import p_village_topiary_ball_1_autumn from './props/village_topiary_ball_1_autumn.js';
import p_village_topiary_ball_1_winter from './props/village_topiary_ball_1_winter.js';
import p_village_topiary_spiral_1 from './props/village_topiary_spiral_1.js';
import p_village_topiary_spiral_1_winter from './props/village_topiary_spiral_1_winter.js';
import p_village_topiary_tiers_1 from './props/village_topiary_tiers_1.js';
import p_village_topiary_tiers_1_winter from './props/village_topiary_tiers_1_winter.js';
import p_village_street_tree_1 from './props/village_street_tree_1.js';
import p_village_street_tree_1_spring from './props/village_street_tree_1_spring.js';
import p_village_street_tree_1_autumn from './props/village_street_tree_1_autumn.js';
import p_village_street_tree_1_winter from './props/village_street_tree_1_winter.js';
import p_village_phone_box_1 from './props/village_phone_box_1.js';
import p_village_phone_box_1_winter from './props/village_phone_box_1_winter.js';
import p_village_phone_box_1_night from './props/village_phone_box_1_night.js';
import p_village_weathervane_1 from './props/village_weathervane_1.js';
import p_village_weathervane_1_winter from './props/village_weathervane_1_winter.js';
import p_village_churns_1 from './props/village_churns_1.js';
import p_village_churns_1_winter from './props/village_churns_1_winter.js';
import p_village_stoop_1 from './props/village_stoop_1.js';
import p_village_stoop_1_winter from './props/village_stoop_1_winter.js';
import p_village_hedge_1 from './props/village_hedge_1.js';
import p_village_hedge_1_autumn from './props/village_hedge_1_autumn.js';
import p_village_hedge_1_winter from './props/village_hedge_1_winter.js';
import b_village_lane from './backgrounds/village_lane.js';
import b_village_green from './backgrounds/village_green.js';
import b_village_rooftops from './backgrounds/village_rooftops.js';
import f_village_chimney_smoke from './fx/village_chimney_smoke.js';
import f_village_window_glow from './fx/village_window_glow.js';
import f_village_box_petals from './fx/village_box_petals.js';
import f_village_lamp_glow from './fx/village_lamp_glow.js';
import f_village_wish from './fx/village_wish.js';
import f_village_doorbell from './fx/village_doorbell.js';
import f_village_letter from './fx/village_letter.js';
import f_village_hello from './fx/village_hello.js';

export default {
  id: "village",
  name: "Cozy village",
  pack: "towns",
  mood: "warm windows, flower boxes",
  palette: {
    village_roof: ["#f8f1e2","#f2d3ab","#f1a260","#dd541c","#792b20"],
    village_mint: ["#e8f3ea","#bce1c8","#83cda3","#4cae86","#366358"],
    village_plaster: ["#f2f0e8","#e0d5bd","#cbaf86","#ab774f","#624337"],
    village_wood: ["#e8e0ce","#d6bc95","#c78f57","#915436","#452721"],
    village_beam: ["#cab6a5","#b4886f","#925945","#552f2b","#331f20"],
    village_stone: ["#e0ded6","#c2baa8","#a59378","#766151","#3c2f2a"],
    village_slate: ["#d5dde1","#a5b6c5","#748baa","#4d5979","#2a2c3c"],
    village_thatch: ["#ede5c4","#e5cd80","#e2a936","#a4611e","#4a2817"],
    village_brick: ["#eedfdd","#daa6a4","#ca686f","#9e3d54","#522939"],
    village_leaf: ["#c0dabe","#88c48a","#4fb05c","#377248","#1e3428"],
    village_bloom: ["#f6e4e8","#ecb1c5","#e56ca0","#cd2c8d","#722760"],
    village_sun: ["#f5efd6","#efdc90","#f0d342","#c38a18","#623d19"],
    village_autumn: ["#f0dec7","#e9b281","#e97735","#ad381a","#501816"],
    village_snow: ["#eaedf0","#c4cdd9","#93a1be","#606a9a","#3f3f5a"],
    village_shade: ["#b5abc4","#887aa9","#5c5185","#3c324e","#272130"],
  },
  items: {
    props: [p_village_thatch_cottage_1, p_village_thatch_cottage_1_autumn, p_village_thatch_cottage_1_winter, p_village_thatch_cottage_1_night, p_village_thatch_cottage_2, p_village_thatch_cottage_2_winter, p_village_thatch_cottage_2_night, p_village_tile_cottage_2, p_village_tile_cottage_2_autumn, p_village_tile_cottage_2_winter, p_village_tile_cottage_2_night, p_village_stone_cottage_1, p_village_stone_cottage_1_autumn, p_village_stone_cottage_1_winter, p_village_stone_cottage_1_night, p_village_gable_cottage_1, p_village_gable_cottage_1_autumn, p_village_gable_cottage_1_winter, p_village_gable_cottage_1_night, p_village_townhouse_1, p_village_townhouse_1_autumn, p_village_townhouse_1_winter, p_village_townhouse_1_night, p_village_well_1, p_village_well_1_autumn, p_village_well_1_winter, p_village_fountain_1, p_village_fountain_1_winter, p_village_pump_1, p_village_pump_1_winter, p_village_lamp_1, p_village_lamp_1_winter, p_village_lamp_1_night, p_village_crook_lamp_1, p_village_crook_lamp_1_winter, p_village_crook_lamp_1_night, p_village_twin_lamp_1, p_village_twin_lamp_1_autumn, p_village_twin_lamp_1_winter, p_village_twin_lamp_1_night, p_village_iron_bench_1, p_village_iron_bench_1_autumn, p_village_iron_bench_1_winter, p_village_painted_bench_1, p_village_painted_bench_1_winter, p_village_stone_bench_1, p_village_stone_bench_1_winter, p_village_picket_1, p_village_picket_1_autumn, p_village_picket_1_winter, p_village_stone_wall_1, p_village_stone_wall_1_autumn, p_village_stone_wall_1_winter, p_village_railings_1, p_village_railings_1_winter, p_village_gate_1, p_village_gate_1_autumn, p_village_gate_1_winter, p_village_inn_sign_1, p_village_inn_sign_1_winter, p_village_bakery_sign_1, p_village_bakery_sign_1_winter, p_village_florist_sign_1, p_village_florist_sign_1_winter, p_village_signpost_1, p_village_signpost_1_winter, p_village_pillar_box_1, p_village_pillar_box_1_winter, p_village_mailbox_1, p_village_mailbox_1_autumn, p_village_mailbox_1_winter, p_village_notice_board_1, p_village_notice_board_1_winter, p_village_barrel_planter_1, p_village_barrel_planter_1_spring, p_village_barrel_planter_1_autumn, p_village_barrel_planter_1_winter, p_village_trough_1, p_village_trough_1_autumn, p_village_trough_1_winter, p_village_urn_1, p_village_urn_1_autumn, p_village_urn_1_winter, p_village_hanging_basket_1, p_village_hanging_basket_1_autumn, p_village_hanging_basket_1_winter, p_village_barrels_1, p_village_rain_barrel_1, p_village_rain_barrel_1_winter, p_village_apple_crates_1, p_village_veg_crate_1, p_village_flower_cart_1, p_village_flower_cart_1_autumn, p_village_flower_cart_1_winter, p_village_wheelbarrow_1, p_village_wheelbarrow_1_winter, p_village_bicycle_1, p_village_bicycle_1_autumn, p_village_bicycle_1_winter, p_village_gnome_lantern_1, p_village_gnome_lantern_1_winter, p_village_gnome_lantern_1_night, p_village_gnome_spade_1, p_village_gnome_spade_1_winter, p_village_woodpile_1, p_village_woodpile_1_winter, p_village_birdbath_1, p_village_birdbath_1_autumn, p_village_birdbath_1_winter, p_village_topiary_ball_1, p_village_topiary_ball_1_autumn, p_village_topiary_ball_1_winter, p_village_topiary_spiral_1, p_village_topiary_spiral_1_winter, p_village_topiary_tiers_1, p_village_topiary_tiers_1_winter, p_village_street_tree_1, p_village_street_tree_1_spring, p_village_street_tree_1_autumn, p_village_street_tree_1_winter, p_village_phone_box_1, p_village_phone_box_1_winter, p_village_phone_box_1_night, p_village_weathervane_1, p_village_weathervane_1_winter, p_village_churns_1, p_village_churns_1_winter, p_village_stoop_1, p_village_stoop_1_winter, p_village_hedge_1, p_village_hedge_1_autumn, p_village_hedge_1_winter],
    backgrounds: [b_village_lane, b_village_green, b_village_rooftops],
    fx: [f_village_chimney_smoke, f_village_window_glow, f_village_box_petals, f_village_lamp_glow, f_village_wish, f_village_doorbell, f_village_letter, f_village_hello],
  },
};
