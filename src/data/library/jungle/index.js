// The art library's Jungle theme (docs/library.md): lush, loud, steamy. Its palette (made the Colours tool's way from its key
// colours), its saved props (with their season and night variants), its background sets and its effects. Its
// generators (gen.js) draft more from any seed; the studio's Library tool loads this file when the theme is browsed
// (the game never imports the library: an item goes into the game only when the player adds it).
import p_palm_2 from './props/palm_2.js';
import p_palm_2_autumn from './props/palm_2_autumn.js';
import p_palm_2_summer from './props/palm_2_summer.js';
import p_palm_5 from './props/palm_5.js';
import p_palm_5_summer from './props/palm_5_summer.js';
import p_giant_1 from './props/giant_1.js';
import p_giant_1_autumn from './props/giant_1_autumn.js';
import p_giant_1_summer from './props/giant_1_summer.js';
import p_treefern_3 from './props/treefern_3.js';
import p_treefern_3_autumn from './props/treefern_3_autumn.js';
import p_treefern_3_summer from './props/treefern_3_summer.js';
import p_banana_2 from './props/banana_2.js';
import p_banana_2_autumn from './props/banana_2_autumn.js';
import p_banana_2_summer from './props/banana_2_summer.js';
import p_splitleaf_1 from './props/splitleaf_1.js';
import p_splitleaf_1_autumn from './props/splitleaf_1_autumn.js';
import p_splitleaf_1_summer from './props/splitleaf_1_summer.js';
import p_bigleaves_4 from './props/bigleaves_4.js';
import p_bigleaves_4_autumn from './props/bigleaves_4_autumn.js';
import p_bromeliad_1 from './props/bromeliad_1.js';
import p_bromeliad_1_summer from './props/bromeliad_1_summer.js';
import p_pinkbromeliad_3 from './props/pinkbromeliad_3.js';
import p_pineapple_2 from './props/pineapple_2.js';
import p_pineapple_2_autumn from './props/pineapple_2_autumn.js';
import p_fern_1 from './props/fern_1.js';
import p_fern_1_autumn from './props/fern_1_autumn.js';
import p_hibiscus_2 from './props/hibiscus_2.js';
import p_hibiscus_2_autumn from './props/hibiscus_2_autumn.js';
import p_hibiscus_2_summer from './props/hibiscus_2_summer.js';
import p_yellowhibiscus_5 from './props/yellowhibiscus_5.js';
import p_heliconia_1 from './props/heliconia_1.js';
import p_heliconia_1_summer from './props/heliconia_1_summer.js';
import p_orchids_3 from './props/orchids_3.js';
import p_grass_2 from './props/grass_2.js';
import p_grass_2_autumn from './props/grass_2_autumn.js';
import p_lianas_1 from './props/lianas_1.js';
import p_lianas_1_autumn from './props/lianas_1_autumn.js';
import p_mushrooms_4 from './props/mushrooms_4.js';
import p_glowcaps_2 from './props/glowcaps_2.js';
import p_glowcaps_2_night from './props/glowcaps_2_night.js';
import p_boulder_3 from './props/boulder_3.js';
import p_log_4 from './props/log_4.js';
import p_lilies_1 from './props/lilies_1.js';
import p_lilies_1_autumn from './props/lilies_1_autumn.js';
import p_ropebridge_1 from './props/ropebridge_1.js';
import p_hammock_1 from './props/hammock_1.js';
import p_torch_1 from './props/torch_1.js';
import p_torch_1_night from './props/torch_1_night.js';
import p_torch_4 from './props/torch_4.js';
import p_torch_4_night from './props/torch_4_night.js';
import p_signpost_2 from './props/signpost_2.js';
import p_logbench_3 from './props/logbench_3.js';
import p_supplies_1 from './props/supplies_1.js';
import p_crate_3 from './props/crate_3.js';
import p_barrel_3 from './props/barrel_3.js';
import b_deep_canopy from './backgrounds/deep_canopy.js';
import b_jungle_river from './backgrounds/jungle_river.js';
import b_steamy_falls from './backgrounds/steamy_falls.js';
import f_jungle_steam from './fx/jungle_steam.js';
import f_jungle_drips from './fx/jungle_drips.js';
import f_jungle_sun_flecks from './fx/jungle_sun_flecks.js';
import f_jungle_leaf_slap from './fx/jungle_leaf_slap.js';
import f_jungle_bloom_burst from './fx/jungle_bloom_burst.js';
import f_jungle_fruit_pickup from './fx/jungle_fruit_pickup.js';

export default {
  id: "jungle",
  name: "Jungle",
  pack: "greens",
  mood: "lush, loud, steamy",
  palette: {
    jungle_green: ["#9ed1a3","#62c175","#36a056","#235d3e","#1b372c"],
    jungle_yellow: ["#f6f1dc","#f0de96","#f0c749","#ca8119","#673b1a"],
    jungle_red: ["#f4e0d7","#eba594","#e8594a","#bc202b","#5e1c2c"],
    jungle_lime: ["#d7e1b7","#b4d27a","#89c738","#4b8029","#203919"],
    jungle_teal: ["#9ed1bb","#61c2a1","#36a188","#225d59","#1b3437"],
    jungle_bark: ["#c9bca6","#b29471","#906647","#54362c","#33211f"],
    jungle_wood: ["#e6e2d1","#d0c29a","#be9b60","#8a613d","#422d24"],
    jungle_stone: ["#e0e0d6","#c0c2a8","#9ea578","#767651","#3c392a"],
    jungle_orange: ["#f1e4c5","#ecc07e","#ee8f2f","#b14a16","#511f15"],
    jungle_pink: ["#f5e5ea","#e9b4cb","#de73ac","#c43699","#6e2b65"],
    jungle_water: ["#c6e7e3","#89d7d7","#48becb","#2e758f","#1c3040"],
    jungle_purple: ["#e1d1e6","#be9ad0","#9560be","#5c3d8a","#2f2442"],
    jungle_snow: ["#ebeaf0","#c5c6d8","#959cbb","#646496","#433f5a"],
    jungle_shade: ["#a3c7cc","#6ba6b8","#407996","#284057","#1d2534"],
  },
  items: {
    props: [p_palm_2, p_palm_2_autumn, p_palm_2_summer, p_palm_5, p_palm_5_summer, p_giant_1, p_giant_1_autumn, p_giant_1_summer, p_treefern_3, p_treefern_3_autumn, p_treefern_3_summer, p_banana_2, p_banana_2_autumn, p_banana_2_summer, p_splitleaf_1, p_splitleaf_1_autumn, p_splitleaf_1_summer, p_bigleaves_4, p_bigleaves_4_autumn, p_bromeliad_1, p_bromeliad_1_summer, p_pinkbromeliad_3, p_pineapple_2, p_pineapple_2_autumn, p_fern_1, p_fern_1_autumn, p_hibiscus_2, p_hibiscus_2_autumn, p_hibiscus_2_summer, p_yellowhibiscus_5, p_heliconia_1, p_heliconia_1_summer, p_orchids_3, p_grass_2, p_grass_2_autumn, p_lianas_1, p_lianas_1_autumn, p_mushrooms_4, p_glowcaps_2, p_glowcaps_2_night, p_boulder_3, p_log_4, p_lilies_1, p_lilies_1_autumn, p_ropebridge_1, p_hammock_1, p_torch_1, p_torch_1_night, p_torch_4, p_torch_4_night, p_signpost_2, p_logbench_3, p_supplies_1, p_crate_3, p_barrel_3],
    backgrounds: [b_deep_canopy, b_jungle_river, b_steamy_falls],
    fx: [f_jungle_steam, f_jungle_drips, f_jungle_sun_flecks, f_jungle_leaf_slap, f_jungle_bloom_burst, f_jungle_fruit_pickup],
  },
};
