// Rising embers: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_embers",
  name: "Rising embers",
  theme: "volcano",
  tags: ["ambient","fire","embers","hot"],
  cat: "ambient",
  element: "fire",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    {"id":"l1","name":"Embers","kind":"embers","t0":0,"t1":2.4,"y":-6,"n":14,"s0":2.4,"s1":1.6,"a0":1,"a1":0,"spread0":6,"spread1":50,"squash":0.4,"rise":60,"sway":6,"seed":3,"color":"#ffb070","core":"#fff4c8","ease":"linear"},
    {"id":"l2","name":"Embers, further","kind":"embers","t0":0.8,"t1":2.4,"y":-10,"n":9,"s0":1.8,"s1":1.2,"a0":0.8,"a1":0,"spread0":6,"spread1":60,"squash":0.4,"rise":50,"sway":8,"seed":11,"color":"#ff9a8a","core":"#fff0e8","ease":"linear"},
  ],
};
