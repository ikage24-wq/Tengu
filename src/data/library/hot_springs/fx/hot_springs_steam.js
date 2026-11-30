// Rising steam: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_steam",
  name: "Rising steam",
  theme: "hot_springs",
  tags: ["ambient","water","steam","warm","bath"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Steam","kind":"motes","t0":0,"t1":3,"y":-4,"n":9,"s0":8,"s1":16,"a0":0.7,"a1":0,"spread0":6,"spread1":40,"squash":0.4,"rise":60,"sway":8,"swayHz":0.5,"seed":3,"color":"#f4f8fc","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Steam, behind","kind":"motes","t0":1,"t1":3,"y":-10,"n":6,"s0":10,"s1":18,"a0":0.5,"a1":0,"spread0":6,"spread1":46,"squash":0.4,"rise":50,"sway":10,"swayHz":0.4,"seed":7,"color":"#e6f5f4","core":"#ffffff","ease":"linear"},
  ],
};
