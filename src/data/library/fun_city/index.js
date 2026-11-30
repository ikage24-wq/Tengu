// The art library's Fun city theme (docs/library.md): bouncy buildings, candy colours, silly signs. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_tube_man_1 from './props/tube_man_1.js';
import p_tube_man_2 from './props/tube_man_2.js';
import p_curly_lamp_1 from './props/curly_lamp_1.js';
import p_curly_lamp_1_winter from './props/curly_lamp_1_winter.js';
import p_curly_lamp_1_night from './props/curly_lamp_1_night.js';
import p_globe_lamp_2 from './props/globe_lamp_2.js';
import p_globe_lamp_2_winter from './props/globe_lamp_2_winter.js';
import p_globe_lamp_2_night from './props/globe_lamp_2_night.js';
import p_spring_box_1 from './props/spring_box_1.js';
import p_spring_box_1_winter from './props/spring_box_1_winter.js';
import p_jelly_car_1 from './props/jelly_car_1.js';
import p_jelly_car_1_winter from './props/jelly_car_1_winter.js';
import p_jelly_car_1_night from './props/jelly_car_1_night.js';
import p_jelly_car_3 from './props/jelly_car_3.js';
import p_jelly_car_3_winter from './props/jelly_car_3_winter.js';
import p_jelly_car_3_night from './props/jelly_car_3_night.js';
import p_bubble_car_1 from './props/bubble_car_1.js';
import p_bubble_car_1_winter from './props/bubble_car_1_winter.js';
import p_bubble_car_1_night from './props/bubble_car_1_night.js';
import p_balloon_cart_1 from './props/balloon_cart_1.js';
import p_sofa_bench_1 from './props/sofa_bench_1.js';
import p_sofa_bench_1_winter from './props/sofa_bench_1_winter.js';
import p_bench_2 from './props/bench_2.js';
import p_bench_2_autumn from './props/bench_2_autumn.js';
import p_bench_2_winter from './props/bench_2_winter.js';
import p_wobbly_house_1 from './props/wobbly_house_1.js';
import p_wobbly_house_1_winter from './props/wobbly_house_1_winter.js';
import p_wobbly_house_1_night from './props/wobbly_house_1_night.js';
import p_wobbly_house_2 from './props/wobbly_house_2.js';
import p_wobbly_house_2_winter from './props/wobbly_house_2_winter.js';
import p_wobbly_house_2_night from './props/wobbly_house_2_night.js';
import p_cone_kiosk_1 from './props/cone_kiosk_1.js';
import p_cone_kiosk_1_winter from './props/cone_kiosk_1_winter.js';
import p_cone_kiosk_1_night from './props/cone_kiosk_1_night.js';
import p_teacup_1 from './props/teacup_1.js';
import p_teacup_1_spring from './props/teacup_1_spring.js';
import p_teacup_1_summer from './props/teacup_1_summer.js';
import p_teacup_1_autumn from './props/teacup_1_autumn.js';
import p_teacup_1_winter from './props/teacup_1_winter.js';
import p_pogo_rack_1 from './props/pogo_rack_1.js';
import p_pogo_rack_1_winter from './props/pogo_rack_1_winter.js';
import p_rocket_ride_1 from './props/rocket_ride_1.js';
import p_rocket_ride_1_night from './props/rocket_ride_1_night.js';
import p_pinwheel_1 from './props/pinwheel_1.js';
import p_lollipop_tree_1 from './props/lollipop_tree_1.js';
import p_lollipop_tree_1_winter from './props/lollipop_tree_1_winter.js';
import p_lollipop_tree_2 from './props/lollipop_tree_2.js';
import p_lollipop_tree_2_winter from './props/lollipop_tree_2_winter.js';
import p_candy_tree_1 from './props/candy_tree_1.js';
import p_candy_tree_1_spring from './props/candy_tree_1_spring.js';
import p_candy_tree_1_summer from './props/candy_tree_1_summer.js';
import p_candy_tree_1_autumn from './props/candy_tree_1_autumn.js';
import p_candy_tree_1_winter from './props/candy_tree_1_winter.js';
import p_gift_shop_1 from './props/gift_shop_1.js';
import p_gift_shop_1_winter from './props/gift_shop_1_winter.js';
import p_gift_shop_1_night from './props/gift_shop_1_night.js';
import p_bubble_machine_1 from './props/bubble_machine_1.js';
import p_donut_sign_1 from './props/donut_sign_1.js';
import p_donut_sign_1_winter from './props/donut_sign_1_winter.js';
import p_donut_sign_1_night from './props/donut_sign_1_night.js';
import p_umbrella_table_1 from './props/umbrella_table_1.js';
import p_umbrella_table_1_winter from './props/umbrella_table_1_winter.js';
import p_clock_tower_1 from './props/clock_tower_1.js';
import p_clock_tower_1_winter from './props/clock_tower_1_winter.js';
import p_clock_tower_1_night from './props/clock_tower_1_night.js';
import p_traffic_light_1 from './props/traffic_light_1.js';
import p_traffic_light_1_winter from './props/traffic_light_1_winter.js';
import p_traffic_light_1_night from './props/traffic_light_1_night.js';
import p_sign_here_1 from './props/sign_here_1.js';
import p_sign_here_1_winter from './props/sign_here_1_winter.js';
import p_sign_crossing_1 from './props/sign_crossing_1.js';
import p_sign_crossing_1_winter from './props/sign_crossing_1_winter.js';
import p_cones_1 from './props/cones_1.js';
import p_cones_1_winter from './props/cones_1_winter.js';
import p_bus_stop_1 from './props/bus_stop_1.js';
import p_bus_stop_1_winter from './props/bus_stop_1_winter.js';
import p_bus_stop_1_night from './props/bus_stop_1_night.js';
import p_hydrant_1 from './props/hydrant_1.js';
import p_hydrant_1_winter from './props/hydrant_1_winter.js';
import p_post_pillar_1 from './props/post_pillar_1.js';
import p_post_pillar_1_winter from './props/post_pillar_1_winter.js';
import p_recycling_1 from './props/recycling_1.js';
import p_recycling_1_winter from './props/recycling_1_winter.js';
import p_snack_machine_1 from './props/snack_machine_1.js';
import p_snack_machine_1_night from './props/snack_machine_1_night.js';
import p_bus_1 from './props/bus_1.js';
import p_bus_1_winter from './props/bus_1_winter.js';
import p_bus_1_night from './props/bus_1_night.js';
import p_food_truck_1 from './props/food_truck_1.js';
import p_food_truck_1_winter from './props/food_truck_1_winter.js';
import p_food_truck_1_night from './props/food_truck_1_night.js';
import p_candy_cart_1 from './props/candy_cart_1.js';
import p_candy_cart_1_winter from './props/candy_cart_1_winter.js';
import p_kid_bike_1 from './props/kid_bike_1.js';
import p_shop_sweets_1 from './props/shop_sweets_1.js';
import p_shop_sweets_1_winter from './props/shop_sweets_1_winter.js';
import p_shop_sweets_1_night from './props/shop_sweets_1_night.js';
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
import p_neon_1 from './props/neon_1.js';
import p_neon_1_night from './props/neon_1_night.js';
import p_string_lights_1 from './props/string_lights_1.js';
import p_string_lights_1_night from './props/string_lights_1_night.js';
import p_bunting_1 from './props/bunting_1.js';
import p_fountain_1 from './props/fountain_1.js';
import p_fountain_1_winter from './props/fountain_1_winter.js';
import p_sculpture_1 from './props/sculpture_1.js';
import p_sculpture_1_winter from './props/sculpture_1_winter.js';
import p_crosswalk_1 from './props/crosswalk_1.js';
import p_basket_1 from './props/basket_1.js';
import p_basket_1_spring from './props/basket_1_spring.js';
import p_basket_1_summer from './props/basket_1_summer.js';
import p_basket_1_autumn from './props/basket_1_autumn.js';
import p_basket_1_winter from './props/basket_1_winter.js';
import p_chalkboard_1 from './props/chalkboard_1.js';
import p_bollards_1 from './props/bollards_1.js';
import p_bollards_1_winter from './props/bollards_1_winter.js';
import p_planter_1 from './props/planter_1.js';
import p_planter_1_spring from './props/planter_1_spring.js';
import p_planter_1_summer from './props/planter_1_summer.js';
import p_planter_1_autumn from './props/planter_1_autumn.js';
import p_planter_1_winter from './props/planter_1_winter.js';
import b_fun_city_bouncy_skyline from './backgrounds/fun_city_bouncy_skyline.js';
import b_fun_city_candy_park from './backgrounds/fun_city_candy_park.js';
import b_fun_city_neon_strip from './backgrounds/fun_city_neon_strip.js';
import f_fun_city_confetti from './fx/fun_city_confetti.js';
import f_fun_city_bubbles from './fx/fun_city_bubbles.js';
import f_fun_city_bubble_puff from './fx/fun_city_bubble_puff.js';
import f_fun_city_lights from './fx/fun_city_lights.js';
import f_fun_city_boing from './fx/fun_city_boing.js';
import f_fun_city_yay from './fx/fun_city_yay.js';
import f_fun_city_balloon_pop from './fx/fun_city_balloon_pop.js';
import f_fun_city_neon from './fx/fun_city_neon.js';
import f_fun_city_sprinkles from './fx/fun_city_sprinkles.js';
import f_fun_city_ride_coin from './fx/fun_city_ride_coin.js';

export default {
  id: "fun_city",
  name: "Fun city",
  pack: "city",
  mood: "bouncy buildings, candy colours, silly signs",
  palette: {
    fun_pink: ["#f8e2eb","#f3aace","#f25fb7","#df1bb1","#7a1f74"],
    fun_mint: ["#e3f7ee","#aeefd9","#65ebcc","#24d6ca","#236e76"],
    fun_yellow: ["#fffef2","#fff2a0","#ffe25a","#e0a820","#8a5a1e"],
    fun_cherry: ["#f4dad7","#eb9393","#e94959","#bc1f49","#5f1c39"],
    fun_lilac: ["#f0e5f5","#d2b4e9","#a573de","#6a36c4","#442b6e"],
    fun_sky: ["#e3f3f7","#a5d8ee","#5cb2eb","#226cce","#20356e"],
    fun_tangerine: ["#f5ebd6","#efc690","#f09342","#c34b18","#622219"],
    fun_grape: ["#d7b6d8","#ba7ec4","#9647ae","#55316e","#271d35"],
    fun_lime: ["#dae8c4","#b0db85","#7bd241","#429429","#1d421a"],
    fun_choc: ["#d0bdaa","#bb8f72","#9d5e43","#5e322c","#341d1e"],
    fun_stone: ["#edebf0","#c7c0d3","#9b91b6","#72628e","#443b54"],
    fun_road: ["#cccad8","#9d9cba","#6c6f9d","#4c496a","#252130"],
    fun_cream: ["#faf8f5","#efe5d4","#ebcdad","#d29574","#944d3d"],
    fun_snow: ["#f5f7fa","#d4deef","#adbdeb","#747cd2","#443d94"],
  },
  items: {
    props: [p_tube_man_1, p_tube_man_2, p_curly_lamp_1, p_curly_lamp_1_winter, p_curly_lamp_1_night, p_globe_lamp_2, p_globe_lamp_2_winter, p_globe_lamp_2_night, p_spring_box_1, p_spring_box_1_winter, p_jelly_car_1, p_jelly_car_1_winter, p_jelly_car_1_night, p_jelly_car_3, p_jelly_car_3_winter, p_jelly_car_3_night, p_bubble_car_1, p_bubble_car_1_winter, p_bubble_car_1_night, p_balloon_cart_1, p_sofa_bench_1, p_sofa_bench_1_winter, p_bench_2, p_bench_2_autumn, p_bench_2_winter, p_wobbly_house_1, p_wobbly_house_1_winter, p_wobbly_house_1_night, p_wobbly_house_2, p_wobbly_house_2_winter, p_wobbly_house_2_night, p_cone_kiosk_1, p_cone_kiosk_1_winter, p_cone_kiosk_1_night, p_teacup_1, p_teacup_1_spring, p_teacup_1_summer, p_teacup_1_autumn, p_teacup_1_winter, p_pogo_rack_1, p_pogo_rack_1_winter, p_rocket_ride_1, p_rocket_ride_1_night, p_pinwheel_1, p_lollipop_tree_1, p_lollipop_tree_1_winter, p_lollipop_tree_2, p_lollipop_tree_2_winter, p_candy_tree_1, p_candy_tree_1_spring, p_candy_tree_1_summer, p_candy_tree_1_autumn, p_candy_tree_1_winter, p_gift_shop_1, p_gift_shop_1_winter, p_gift_shop_1_night, p_bubble_machine_1, p_donut_sign_1, p_donut_sign_1_winter, p_donut_sign_1_night, p_umbrella_table_1, p_umbrella_table_1_winter, p_clock_tower_1, p_clock_tower_1_winter, p_clock_tower_1_night, p_traffic_light_1, p_traffic_light_1_winter, p_traffic_light_1_night, p_sign_here_1, p_sign_here_1_winter, p_sign_crossing_1, p_sign_crossing_1_winter, p_cones_1, p_cones_1_winter, p_bus_stop_1, p_bus_stop_1_winter, p_bus_stop_1_night, p_hydrant_1, p_hydrant_1_winter, p_post_pillar_1, p_post_pillar_1_winter, p_recycling_1, p_recycling_1_winter, p_snack_machine_1, p_snack_machine_1_night, p_bus_1, p_bus_1_winter, p_bus_1_night, p_food_truck_1, p_food_truck_1_winter, p_food_truck_1_night, p_candy_cart_1, p_candy_cart_1_winter, p_kid_bike_1, p_shop_sweets_1, p_shop_sweets_1_winter, p_shop_sweets_1_night, p_shop_toys_1, p_shop_toys_1_winter, p_shop_toys_1_night, p_awning_1, p_awning_1_winter, p_billboard_1, p_billboard_1_winter, p_billboard_1_night, p_billboard_2, p_billboard_2_winter, p_billboard_2_night, p_phone_booth_1, p_phone_booth_1_winter, p_phone_booth_1_night, p_neon_1, p_neon_1_night, p_string_lights_1, p_string_lights_1_night, p_bunting_1, p_fountain_1, p_fountain_1_winter, p_sculpture_1, p_sculpture_1_winter, p_crosswalk_1, p_basket_1, p_basket_1_spring, p_basket_1_summer, p_basket_1_autumn, p_basket_1_winter, p_chalkboard_1, p_bollards_1, p_bollards_1_winter, p_planter_1, p_planter_1_spring, p_planter_1_summer, p_planter_1_autumn, p_planter_1_winter],
    backgrounds: [b_fun_city_bouncy_skyline, b_fun_city_candy_park, b_fun_city_neon_strip],
    fx: [f_fun_city_confetti, f_fun_city_bubbles, f_fun_city_bubble_puff, f_fun_city_lights, f_fun_city_boing, f_fun_city_yay, f_fun_city_balloon_pop, f_fun_city_neon, f_fun_city_sprinkles, f_fun_city_ride_coin],
  },
};
