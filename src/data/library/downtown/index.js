// The art library's Downtown city theme (docs/library.md): busy, bright, crosswalks and buses. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_lamp_crook_3 from './props/lamp_crook_3.js';
import p_lamp_crook_3_spring from './props/lamp_crook_3_spring.js';
import p_lamp_crook_3_summer from './props/lamp_crook_3_summer.js';
import p_lamp_crook_3_autumn from './props/lamp_crook_3_autumn.js';
import p_lamp_crook_3_winter from './props/lamp_crook_3_winter.js';
import p_lamp_crook_3_night from './props/lamp_crook_3_night.js';
import p_lamp_double_2 from './props/lamp_double_2.js';
import p_lamp_double_2_summer from './props/lamp_double_2_summer.js';
import p_lamp_double_2_winter from './props/lamp_double_2_winter.js';
import p_lamp_double_2_night from './props/lamp_double_2_night.js';
import p_lamp_modern_1 from './props/lamp_modern_1.js';
import p_lamp_modern_1_winter from './props/lamp_modern_1_winter.js';
import p_lamp_modern_1_night from './props/lamp_modern_1_night.js';
import p_lamp_globe_4 from './props/lamp_globe_4.js';
import p_lamp_globe_4_winter from './props/lamp_globe_4_winter.js';
import p_lamp_globe_4_night from './props/lamp_globe_4_night.js';
import p_traffic_light_1 from './props/traffic_light_1.js';
import p_traffic_light_1_winter from './props/traffic_light_1_winter.js';
import p_traffic_light_1_night from './props/traffic_light_1_night.js';
import p_traffic_arm_2 from './props/traffic_arm_2.js';
import p_traffic_arm_2_winter from './props/traffic_arm_2_winter.js';
import p_traffic_arm_2_night from './props/traffic_arm_2_night.js';
import p_crossing_signal_1 from './props/crossing_signal_1.js';
import p_crossing_signal_1_night from './props/crossing_signal_1_night.js';
import p_sign_names_1 from './props/sign_names_1.js';
import p_sign_names_1_winter from './props/sign_names_1_winter.js';
import p_sign_stop_1 from './props/sign_stop_1.js';
import p_sign_stop_1_winter from './props/sign_stop_1_winter.js';
import p_sign_parking_1 from './props/sign_parking_1.js';
import p_sign_parking_1_winter from './props/sign_parking_1_winter.js';
import p_sign_here_1 from './props/sign_here_1.js';
import p_sign_here_1_winter from './props/sign_here_1_winter.js';
import p_cones_2 from './props/cones_2.js';
import p_cones_2_winter from './props/cones_2_winter.js';
import p_drum_1 from './props/drum_1.js';
import p_drum_1_winter from './props/drum_1_winter.js';
import p_drum_1_night from './props/drum_1_night.js';
import p_bench_1 from './props/bench_1.js';
import p_bench_1_autumn from './props/bench_1_autumn.js';
import p_bench_1_winter from './props/bench_1_winter.js';
import p_bench_mesh_3 from './props/bench_mesh_3.js';
import p_bench_mesh_3_winter from './props/bench_mesh_3_winter.js';
import p_bus_stop_1 from './props/bus_stop_1.js';
import p_bus_stop_1_winter from './props/bus_stop_1_winter.js';
import p_bus_stop_1_night from './props/bus_stop_1_night.js';
import p_hydrant_1 from './props/hydrant_1.js';
import p_hydrant_1_winter from './props/hydrant_1_winter.js';
import p_post_pillar_1 from './props/post_pillar_1.js';
import p_post_pillar_1_winter from './props/post_pillar_1_winter.js';
import p_mailbox_2 from './props/mailbox_2.js';
import p_mailbox_2_winter from './props/mailbox_2_winter.js';
import p_bin_1 from './props/bin_1.js';
import p_bin_1_winter from './props/bin_1_winter.js';
import p_recycling_1 from './props/recycling_1.js';
import p_recycling_1_winter from './props/recycling_1_winter.js';
import p_vending_1 from './props/vending_1.js';
import p_vending_1_night from './props/vending_1_night.js';
import p_ticket_machine_1 from './props/ticket_machine_1.js';
import p_ticket_machine_1_winter from './props/ticket_machine_1_winter.js';
import p_ticket_machine_1_night from './props/ticket_machine_1_night.js';
import p_parking_meter_2 from './props/parking_meter_2.js';
import p_parking_meter_2_winter from './props/parking_meter_2_winter.js';
import p_planter_1 from './props/planter_1.js';
import p_planter_1_spring from './props/planter_1_spring.js';
import p_planter_1_summer from './props/planter_1_summer.js';
import p_planter_1_autumn from './props/planter_1_autumn.js';
import p_planter_1_winter from './props/planter_1_winter.js';
import p_topiary_2 from './props/topiary_2.js';
import p_topiary_2_spring from './props/topiary_2_spring.js';
import p_topiary_2_summer from './props/topiary_2_summer.js';
import p_topiary_2_autumn from './props/topiary_2_autumn.js';
import p_topiary_2_winter from './props/topiary_2_winter.js';
import p_street_tree_3 from './props/street_tree_3.js';
import p_street_tree_3_spring from './props/street_tree_3_spring.js';
import p_street_tree_3_summer from './props/street_tree_3_summer.js';
import p_street_tree_3_autumn from './props/street_tree_3_autumn.js';
import p_street_tree_3_winter from './props/street_tree_3_winter.js';
import p_lit_tree_1 from './props/lit_tree_1.js';
import p_lit_tree_1_winter from './props/lit_tree_1_winter.js';
import p_lit_tree_1_night from './props/lit_tree_1_night.js';
import p_basket_1 from './props/basket_1.js';
import p_basket_1_spring from './props/basket_1_spring.js';
import p_basket_1_summer from './props/basket_1_summer.js';
import p_basket_1_autumn from './props/basket_1_autumn.js';
import p_basket_1_winter from './props/basket_1_winter.js';
import p_bollards_1 from './props/bollards_1.js';
import p_bollards_1_winter from './props/bollards_1_winter.js';
import p_clock_1 from './props/clock_1.js';
import p_clock_1_winter from './props/clock_1_winter.js';
import p_clock_1_night from './props/clock_1_night.js';
import p_fountain_1 from './props/fountain_1.js';
import p_fountain_1_winter from './props/fountain_1_winter.js';
import p_sculpture_1 from './props/sculpture_1.js';
import p_sculpture_1_winter from './props/sculpture_1_winter.js';
import p_sculpture_4 from './props/sculpture_4.js';
import p_sculpture_4_winter from './props/sculpture_4_winter.js';
import p_chalkboard_1 from './props/chalkboard_1.js';
import p_crosswalk_1 from './props/crosswalk_1.js';
import p_manhole_1 from './props/manhole_1.js';
import p_drink_fountain_1 from './props/drink_fountain_1.js';
import p_news_boxes_1 from './props/news_boxes_1.js';
import p_news_boxes_1_winter from './props/news_boxes_1_winter.js';
import p_car_1 from './props/car_1.js';
import p_car_1_winter from './props/car_1_winter.js';
import p_car_1_night from './props/car_1_night.js';
import p_car_2 from './props/car_2.js';
import p_car_2_winter from './props/car_2_winter.js';
import p_car_2_night from './props/car_2_night.js';
import p_car_5 from './props/car_5.js';
import p_car_5_winter from './props/car_5_winter.js';
import p_car_5_night from './props/car_5_night.js';
import p_taxi_1 from './props/taxi_1.js';
import p_taxi_1_winter from './props/taxi_1_winter.js';
import p_taxi_1_night from './props/taxi_1_night.js';
import p_bus_1 from './props/bus_1.js';
import p_bus_1_winter from './props/bus_1_winter.js';
import p_bus_1_night from './props/bus_1_night.js';
import p_van_1 from './props/van_1.js';
import p_van_1_winter from './props/van_1_winter.js';
import p_food_truck_1 from './props/food_truck_1.js';
import p_food_truck_1_winter from './props/food_truck_1_winter.js';
import p_food_truck_1_night from './props/food_truck_1_night.js';
import p_moped_1 from './props/moped_1.js';
import p_moped_1_winter from './props/moped_1_winter.js';
import p_bicycle_1 from './props/bicycle_1.js';
import p_bicycle_1_winter from './props/bicycle_1_winter.js';
import p_kid_bike_2 from './props/kid_bike_2.js';
import p_food_cart_1 from './props/food_cart_1.js';
import p_food_cart_1_winter from './props/food_cart_1_winter.js';
import p_shop_cafe_1 from './props/shop_cafe_1.js';
import p_shop_cafe_1_winter from './props/shop_cafe_1_winter.js';
import p_shop_cafe_1_night from './props/shop_cafe_1_night.js';
import p_shop_bakery_1 from './props/shop_bakery_1.js';
import p_shop_bakery_1_winter from './props/shop_bakery_1_winter.js';
import p_shop_bakery_1_night from './props/shop_bakery_1_night.js';
import p_shop_florist_1 from './props/shop_florist_1.js';
import p_shop_florist_1_winter from './props/shop_florist_1_winter.js';
import p_shop_florist_1_night from './props/shop_florist_1_night.js';
import p_shop_books_1 from './props/shop_books_1.js';
import p_shop_books_1_night from './props/shop_books_1_night.js';
import p_shop_toys_1 from './props/shop_toys_1.js';
import p_shop_toys_1_winter from './props/shop_toys_1_winter.js';
import p_shop_toys_1_night from './props/shop_toys_1_night.js';
import p_awning_1 from './props/awning_1.js';
import p_awning_1_winter from './props/awning_1_winter.js';
import p_billboard_1 from './props/billboard_1.js';
import p_billboard_1_winter from './props/billboard_1_winter.js';
import p_billboard_1_night from './props/billboard_1_night.js';
import p_billboard_2 from './props/billboard_2.js';
import p_billboard_2_winter from './props/billboard_2_winter.js';
import p_billboard_2_night from './props/billboard_2_night.js';
import p_phone_booth_1 from './props/phone_booth_1.js';
import p_phone_booth_1_winter from './props/phone_booth_1_winter.js';
import p_phone_booth_1_night from './props/phone_booth_1_night.js';
import p_news_kiosk_1 from './props/news_kiosk_1.js';
import p_news_kiosk_1_winter from './props/news_kiosk_1_winter.js';
import p_news_kiosk_1_night from './props/news_kiosk_1_night.js';
import p_neon_open_1 from './props/neon_open_1.js';
import p_neon_open_1_night from './props/neon_open_1_night.js';
import p_hanging_sign_1 from './props/hanging_sign_1.js';
import p_hanging_sign_1_winter from './props/hanging_sign_1_winter.js';
import p_string_lights_1 from './props/string_lights_1.js';
import p_string_lights_1_night from './props/string_lights_1_night.js';
import p_bunting_1 from './props/bunting_1.js';
import p_water_tower_1 from './props/water_tower_1.js';
import p_water_tower_1_winter from './props/water_tower_1_winter.js';
import p_water_tower_1_night from './props/water_tower_1_night.js';
import p_chimney_1 from './props/chimney_1.js';
import p_chimney_1_winter from './props/chimney_1_winter.js';
import b_downtown_skyline from './backgrounds/downtown_skyline.js';
import b_downtown_brownstones from './backgrounds/downtown_brownstones.js';
import b_downtown_plaza from './backgrounds/downtown_plaza.js';
import f_downtown_steam from './fx/downtown_steam.js';
import f_downtown_city_lights from './fx/downtown_city_lights.js';
import f_downtown_window_rain from './fx/downtown_window_rain.js';
import f_downtown_leaves from './fx/downtown_leaves.js';
import f_downtown_feathers from './fx/downtown_feathers.js';
import f_downtown_lamp_snow from './fx/downtown_lamp_snow.js';
import f_downtown_honk from './fx/downtown_honk.js';
import f_downtown_taxi from './fx/downtown_taxi.js';
import f_downtown_splash from './fx/downtown_splash.js';
import f_downtown_meter_coin from './fx/downtown_meter_coin.js';
import f_downtown_parade from './fx/downtown_parade.js';

export default {
  id: "downtown",
  name: "Downtown city",
  pack: "city",
  mood: "busy, bright, crosswalks and buses",
  palette: {
    downtown_blue: ["#e7f0f4","#b9d2e4","#7da7d4","#4368b6","#323a67"],
    downtown_yellow: ["#f7f2de","#f0df98","#f0cf4c","#cc8a19","#6a3f1b"],
    downtown_red: ["#f4e1d7","#eba994","#e8604a","#bc2024","#5e1c29"],
    downtown_glass: ["#cbebeb","#8dd5dd","#49b9d4","#2b739c","#1d3249"],
    downtown_navy: ["#a3b8cc","#6b8ab8","#405a96","#282f57","#1e1d34"],
    downtown_green: ["#a3ccb9","#6bb89c","#40967f","#285753","#1d3334"],
    downtown_go: ["#c4e3bf","#85d482","#41c84a","#2c8641","#193926"],
    downtown_orange: ["#f1e5c5","#ecc47e","#ee952f","#b14f16","#512115"],
    downtown_brick: ["#dec5ba","#cd8e7e","#bf4c40","#7b2d33","#371b21"],
    downtown_plaster: ["#f4f1e6","#e6d9b7","#d8b579","#bc793e","#6a412f"],
    downtown_stone: ["#e9e7e2","#cac1b4","#ad9985","#826759","#483632"],
    downtown_road: ["#c7c5d3","#9796b5","#666999","#484564","#252130"],
    downtown_wood: ["#ddd3bb","#caad82","#ba7f45","#784831","#36201c"],
    downtown_leaf: ["#cad9b5","#a1c57c","#70b045","#3e6f2f","#1e351c"],
    downtown_blossom: ["#f5e5e8","#e9b4c2","#de739a","#c43682","#6e2b5a"],
    downtown_neon: ["#f7e4ed","#eda6d1","#e85ebf","#cb25b4","#6a226d"],
    downtown_cyan: ["#b2e6de","#6dded7","#24d5db","#1c768c","#142e3d"],
    downtown_poster: ["#faf9f5","#efe9d4","#ebd7ad","#d2a574","#945b3d"],
    downtown_snow: ["#f5f7fa","#d5e0ee","#afc2e9","#7786cf","#3f3f92"],
  },
  items: {
    props: [p_lamp_crook_3, p_lamp_crook_3_spring, p_lamp_crook_3_summer, p_lamp_crook_3_autumn, p_lamp_crook_3_winter, p_lamp_crook_3_night, p_lamp_double_2, p_lamp_double_2_summer, p_lamp_double_2_winter, p_lamp_double_2_night, p_lamp_modern_1, p_lamp_modern_1_winter, p_lamp_modern_1_night, p_lamp_globe_4, p_lamp_globe_4_winter, p_lamp_globe_4_night, p_traffic_light_1, p_traffic_light_1_winter, p_traffic_light_1_night, p_traffic_arm_2, p_traffic_arm_2_winter, p_traffic_arm_2_night, p_crossing_signal_1, p_crossing_signal_1_night, p_sign_names_1, p_sign_names_1_winter, p_sign_stop_1, p_sign_stop_1_winter, p_sign_parking_1, p_sign_parking_1_winter, p_sign_here_1, p_sign_here_1_winter, p_cones_2, p_cones_2_winter, p_drum_1, p_drum_1_winter, p_drum_1_night, p_bench_1, p_bench_1_autumn, p_bench_1_winter, p_bench_mesh_3, p_bench_mesh_3_winter, p_bus_stop_1, p_bus_stop_1_winter, p_bus_stop_1_night, p_hydrant_1, p_hydrant_1_winter, p_post_pillar_1, p_post_pillar_1_winter, p_mailbox_2, p_mailbox_2_winter, p_bin_1, p_bin_1_winter, p_recycling_1, p_recycling_1_winter, p_vending_1, p_vending_1_night, p_ticket_machine_1, p_ticket_machine_1_winter, p_ticket_machine_1_night, p_parking_meter_2, p_parking_meter_2_winter, p_planter_1, p_planter_1_spring, p_planter_1_summer, p_planter_1_autumn, p_planter_1_winter, p_topiary_2, p_topiary_2_spring, p_topiary_2_summer, p_topiary_2_autumn, p_topiary_2_winter, p_street_tree_3, p_street_tree_3_spring, p_street_tree_3_summer, p_street_tree_3_autumn, p_street_tree_3_winter, p_lit_tree_1, p_lit_tree_1_winter, p_lit_tree_1_night, p_basket_1, p_basket_1_spring, p_basket_1_summer, p_basket_1_autumn, p_basket_1_winter, p_bollards_1, p_bollards_1_winter, p_clock_1, p_clock_1_winter, p_clock_1_night, p_fountain_1, p_fountain_1_winter, p_sculpture_1, p_sculpture_1_winter, p_sculpture_4, p_sculpture_4_winter, p_chalkboard_1, p_crosswalk_1, p_manhole_1, p_drink_fountain_1, p_news_boxes_1, p_news_boxes_1_winter, p_car_1, p_car_1_winter, p_car_1_night, p_car_2, p_car_2_winter, p_car_2_night, p_car_5, p_car_5_winter, p_car_5_night, p_taxi_1, p_taxi_1_winter, p_taxi_1_night, p_bus_1, p_bus_1_winter, p_bus_1_night, p_van_1, p_van_1_winter, p_food_truck_1, p_food_truck_1_winter, p_food_truck_1_night, p_moped_1, p_moped_1_winter, p_bicycle_1, p_bicycle_1_winter, p_kid_bike_2, p_food_cart_1, p_food_cart_1_winter, p_shop_cafe_1, p_shop_cafe_1_winter, p_shop_cafe_1_night, p_shop_bakery_1, p_shop_bakery_1_winter, p_shop_bakery_1_night, p_shop_florist_1, p_shop_florist_1_winter, p_shop_florist_1_night, p_shop_books_1, p_shop_books_1_night, p_shop_toys_1, p_shop_toys_1_winter, p_shop_toys_1_night, p_awning_1, p_awning_1_winter, p_billboard_1, p_billboard_1_winter, p_billboard_1_night, p_billboard_2, p_billboard_2_winter, p_billboard_2_night, p_phone_booth_1, p_phone_booth_1_winter, p_phone_booth_1_night, p_news_kiosk_1, p_news_kiosk_1_winter, p_news_kiosk_1_night, p_neon_open_1, p_neon_open_1_night, p_hanging_sign_1, p_hanging_sign_1_winter, p_string_lights_1, p_string_lights_1_night, p_bunting_1, p_water_tower_1, p_water_tower_1_winter, p_water_tower_1_night, p_chimney_1, p_chimney_1_winter],
    backgrounds: [b_downtown_skyline, b_downtown_brownstones, b_downtown_plaza],
    fx: [f_downtown_steam, f_downtown_city_lights, f_downtown_window_rain, f_downtown_leaves, f_downtown_feathers, f_downtown_lamp_snow, f_downtown_honk, f_downtown_taxi, f_downtown_splash, f_downtown_meter_coin, f_downtown_parade],
  },
};
