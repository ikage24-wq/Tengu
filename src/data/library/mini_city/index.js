// The art library's Mini city theme (docs/library.md): a model-railway town, everything tiny. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night looks), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_tree_lollipop_1 from './props/tree_lollipop_1.js';
import p_tree_lollipop_1_spring from './props/tree_lollipop_1_spring.js';
import p_tree_lollipop_1_summer from './props/tree_lollipop_1_summer.js';
import p_tree_lollipop_1_autumn from './props/tree_lollipop_1_autumn.js';
import p_tree_lollipop_1_winter from './props/tree_lollipop_1_winter.js';
import p_tree_lollipop_4 from './props/tree_lollipop_4.js';
import p_tree_lollipop_4_spring from './props/tree_lollipop_4_spring.js';
import p_tree_lollipop_4_summer from './props/tree_lollipop_4_summer.js';
import p_tree_lollipop_4_autumn from './props/tree_lollipop_4_autumn.js';
import p_tree_lollipop_4_winter from './props/tree_lollipop_4_winter.js';
import p_tree_cone_1 from './props/tree_cone_1.js';
import p_tree_cone_1_winter from './props/tree_cone_1_winter.js';
import p_tree_poplar_1 from './props/tree_poplar_1.js';
import p_tree_poplar_1_autumn from './props/tree_poplar_1_autumn.js';
import p_tree_poplar_1_winter from './props/tree_poplar_1_winter.js';
import p_bush_1 from './props/bush_1.js';
import p_bush_1_spring from './props/bush_1_spring.js';
import p_bush_1_summer from './props/bush_1_summer.js';
import p_bush_1_autumn from './props/bush_1_autumn.js';
import p_bush_1_winter from './props/bush_1_winter.js';
import p_cottage_1 from './props/cottage_1.js';
import p_cottage_1_winter from './props/cottage_1_winter.js';
import p_cottage_1_night from './props/cottage_1_night.js';
import p_cottage_3 from './props/cottage_3.js';
import p_cottage_3_winter from './props/cottage_3_winter.js';
import p_cottage_3_night from './props/cottage_3_night.js';
import p_townhouse_1 from './props/townhouse_1.js';
import p_townhouse_1_winter from './props/townhouse_1_winter.js';
import p_townhouse_1_night from './props/townhouse_1_night.js';
import p_model_shop_1 from './props/model_shop_1.js';
import p_model_shop_1_winter from './props/model_shop_1_winter.js';
import p_model_shop_1_night from './props/model_shop_1_night.js';
import p_barn_1 from './props/barn_1.js';
import p_barn_1_winter from './props/barn_1_winter.js';
import p_barn_1_night from './props/barn_1_night.js';
import p_chapel_1 from './props/chapel_1.js';
import p_chapel_1_winter from './props/chapel_1_winter.js';
import p_chapel_1_night from './props/chapel_1_night.js';
import p_station_1 from './props/station_1.js';
import p_station_1_winter from './props/station_1_winter.js';
import p_station_1_night from './props/station_1_night.js';
import p_track_1 from './props/track_1.js';
import p_track_1_winter from './props/track_1_winter.js';
import p_buffer_1 from './props/buffer_1.js';
import p_buffer_1_winter from './props/buffer_1_winter.js';
import p_buffer_1_night from './props/buffer_1_night.js';
import p_crossing_1 from './props/crossing_1.js';
import p_crossing_1_winter from './props/crossing_1_winter.js';
import p_crossing_1_night from './props/crossing_1_night.js';
import p_points_1 from './props/points_1.js';
import p_points_1_winter from './props/points_1_winter.js';
import p_engine_1 from './props/engine_1.js';
import p_engine_1_winter from './props/engine_1_winter.js';
import p_engine_1_night from './props/engine_1_night.js';
import p_engine_2 from './props/engine_2.js';
import p_engine_2_winter from './props/engine_2_winter.js';
import p_engine_2_night from './props/engine_2_night.js';
import p_coach_1 from './props/coach_1.js';
import p_coach_1_winter from './props/coach_1_winter.js';
import p_coach_1_night from './props/coach_1_night.js';
import p_wagon_1 from './props/wagon_1.js';
import p_wagon_1_winter from './props/wagon_1_winter.js';
import p_wagon_2 from './props/wagon_2.js';
import p_wagon_2_winter from './props/wagon_2_winter.js';
import p_signal_1 from './props/signal_1.js';
import p_signal_1_winter from './props/signal_1_winter.js';
import p_signal_1_night from './props/signal_1_night.js';
import p_tunnel_1 from './props/tunnel_1.js';
import p_tunnel_1_autumn from './props/tunnel_1_autumn.js';
import p_tunnel_1_winter from './props/tunnel_1_winter.js';
import p_bridge_1 from './props/bridge_1.js';
import p_bridge_1_winter from './props/bridge_1_winter.js';
import p_bridge_2 from './props/bridge_2.js';
import p_bridge_2_winter from './props/bridge_2_winter.js';
import p_windmill_1 from './props/windmill_1.js';
import p_windmill_1_winter from './props/windmill_1_winter.js';
import p_pond_1 from './props/pond_1.js';
import p_pond_1_winter from './props/pond_1_winter.js';
import p_model_lamp_1 from './props/model_lamp_1.js';
import p_model_lamp_1_winter from './props/model_lamp_1_winter.js';
import p_model_lamp_1_night from './props/model_lamp_1_night.js';
import p_model_bench_1 from './props/model_bench_1.js';
import p_model_bench_1_winter from './props/model_bench_1_winter.js';
import p_model_car_1 from './props/model_car_1.js';
import p_model_car_1_winter from './props/model_car_1_winter.js';
import p_model_car_2 from './props/model_car_2.js';
import p_model_car_2_winter from './props/model_car_2_winter.js';
import p_model_bus_1 from './props/model_bus_1.js';
import p_model_bus_1_winter from './props/model_bus_1_winter.js';
import p_model_postbox_1 from './props/model_postbox_1.js';
import p_model_postbox_1_winter from './props/model_postbox_1_winter.js';
import p_model_hydrant_1 from './props/model_hydrant_1.js';
import p_model_hydrant_1_winter from './props/model_hydrant_1_winter.js';
import p_model_fountain_1 from './props/model_fountain_1.js';
import p_model_fountain_1_winter from './props/model_fountain_1_winter.js';
import p_model_booth_1 from './props/model_booth_1.js';
import p_model_booth_1_winter from './props/model_booth_1_winter.js';
import p_model_booth_1_night from './props/model_booth_1_night.js';
import p_model_bollards_1 from './props/model_bollards_1.js';
import p_model_bollards_1_winter from './props/model_bollards_1_winter.js';
import p_model_planter_1 from './props/model_planter_1.js';
import p_model_planter_1_spring from './props/model_planter_1_spring.js';
import p_model_planter_1_summer from './props/model_planter_1_summer.js';
import p_model_planter_1_autumn from './props/model_planter_1_autumn.js';
import p_model_planter_1_winter from './props/model_planter_1_winter.js';
import p_paint_pot_1 from './props/paint_pot_1.js';
import p_paint_pot_2 from './props/paint_pot_2.js';
import p_glue_1 from './props/glue_1.js';
import p_controller_1 from './props/controller_1.js';
import p_controller_1_night from './props/controller_1_night.js';
import p_pencil_pot_1 from './props/pencil_pot_1.js';
import p_kit_box_1 from './props/kit_box_1.js';
import b_mini_city_table_town from './backgrounds/mini_city_table_town.js';
import b_mini_city_mountain_line from './backgrounds/mini_city_mountain_line.js';
import b_mini_city_village_green from './backgrounds/mini_city_village_green.js';
import f_mini_city_puffs from './fx/mini_city_puffs.js';
import f_mini_city_window_lights from './fx/mini_city_window_lights.js';
import f_mini_city_toot from './fx/mini_city_toot.js';
import f_mini_city_glitter from './fx/mini_city_glitter.js';
import f_mini_city_glue_drop from './fx/mini_city_glue_drop.js';
import f_mini_city_paint_splat from './fx/mini_city_paint_splat.js';
import f_mini_city_crossing_bell from './fx/mini_city_crossing_bell.js';
import f_mini_city_build from './fx/mini_city_build.js';
import f_mini_city_steam_engine from './fx/mini_city_steam_engine.js';

export default {
  id: "mini_city",
  name: "Mini city",
  pack: "city",
  mood: "a model-railway town, everything tiny",
  palette: {
    mini_flock: ["#f1f4e6","#d2e5b0","#a8d870","#68b839","#37652b"],
    mini_board: ["#f5f2e5","#e9ddb4","#deba73","#c47d36","#6d422c"],
    mini_blue: ["#dae7f1","#9dbee2","#5a8ad8","#2f4aac","#232558"],
    mini_roof: ["#ebd6cb","#dda08d","#d45c49","#9c2b2f","#491d26"],
    mini_yellow: ["#f7f2df","#efde9a","#eec84f","#c9841c","#683d1c"],
    mini_teal: ["#aed6cb","#73c4b6","#3faba4","#2b6369","#1c2f36"],
    mini_pine: ["#a2cdae","#69ba87","#3e9868","#275846","#1d3530"],
    mini_wood: ["#e1d7c1","#ceb287","#bf854a","#814c32","#37201b"],
    mini_ballast: ["#c6bdb3","#a99384","#87675a","#523c38","#302122"],
    mini_stone: ["#e8ebee","#bac5cf","#8b9cb1","#5e6988","#36394e"],
    mini_autumn: ["#f1e1c5","#ecb97e","#ee822f","#b13f16","#511b15"],
    mini_blossom: ["#f5e5e8","#e8b5c3","#dc749a","#c23882","#6d2c59"],
    mini_controller: ["#acaac5","#787aaa","#4f5787","#32314f","#242130"],
    mini_wall: ["#faf9f5","#efe9d4","#ebd6ad","#d2a374","#945a3d"],
    mini_snow: ["#f5f7f9","#d6e0ee","#b0c3e8","#7987ce","#414190"],
  },
  items: {
    props: [p_tree_lollipop_1, p_tree_lollipop_1_spring, p_tree_lollipop_1_summer, p_tree_lollipop_1_autumn, p_tree_lollipop_1_winter, p_tree_lollipop_4, p_tree_lollipop_4_spring, p_tree_lollipop_4_summer, p_tree_lollipop_4_autumn, p_tree_lollipop_4_winter, p_tree_cone_1, p_tree_cone_1_winter, p_tree_poplar_1, p_tree_poplar_1_autumn, p_tree_poplar_1_winter, p_bush_1, p_bush_1_spring, p_bush_1_summer, p_bush_1_autumn, p_bush_1_winter, p_cottage_1, p_cottage_1_winter, p_cottage_1_night, p_cottage_3, p_cottage_3_winter, p_cottage_3_night, p_townhouse_1, p_townhouse_1_winter, p_townhouse_1_night, p_model_shop_1, p_model_shop_1_winter, p_model_shop_1_night, p_barn_1, p_barn_1_winter, p_barn_1_night, p_chapel_1, p_chapel_1_winter, p_chapel_1_night, p_station_1, p_station_1_winter, p_station_1_night, p_track_1, p_track_1_winter, p_buffer_1, p_buffer_1_winter, p_buffer_1_night, p_crossing_1, p_crossing_1_winter, p_crossing_1_night, p_points_1, p_points_1_winter, p_engine_1, p_engine_1_winter, p_engine_1_night, p_engine_2, p_engine_2_winter, p_engine_2_night, p_coach_1, p_coach_1_winter, p_coach_1_night, p_wagon_1, p_wagon_1_winter, p_wagon_2, p_wagon_2_winter, p_signal_1, p_signal_1_winter, p_signal_1_night, p_tunnel_1, p_tunnel_1_autumn, p_tunnel_1_winter, p_bridge_1, p_bridge_1_winter, p_bridge_2, p_bridge_2_winter, p_windmill_1, p_windmill_1_winter, p_pond_1, p_pond_1_winter, p_model_lamp_1, p_model_lamp_1_winter, p_model_lamp_1_night, p_model_bench_1, p_model_bench_1_winter, p_model_car_1, p_model_car_1_winter, p_model_car_2, p_model_car_2_winter, p_model_bus_1, p_model_bus_1_winter, p_model_postbox_1, p_model_postbox_1_winter, p_model_hydrant_1, p_model_hydrant_1_winter, p_model_fountain_1, p_model_fountain_1_winter, p_model_booth_1, p_model_booth_1_winter, p_model_booth_1_night, p_model_bollards_1, p_model_bollards_1_winter, p_model_planter_1, p_model_planter_1_spring, p_model_planter_1_summer, p_model_planter_1_autumn, p_model_planter_1_winter, p_paint_pot_1, p_paint_pot_2, p_glue_1, p_controller_1, p_controller_1_night, p_pencil_pot_1, p_kit_box_1],
    backgrounds: [b_mini_city_table_town, b_mini_city_mountain_line, b_mini_city_village_green],
    fx: [f_mini_city_puffs, f_mini_city_window_lights, f_mini_city_toot, f_mini_city_glitter, f_mini_city_glue_drop, f_mini_city_paint_splat, f_mini_city_crossing_bell, f_mini_city_build, f_mini_city_steam_engine],
  },
};
