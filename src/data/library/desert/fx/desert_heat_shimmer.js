// Heat shimmer: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_heat_shimmer",
  name: "Heat shimmer",
  theme: "desert",
  tags: ["ambient","fire","weather","heat"],
  cat: "ambient",
  element: "fire",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Shimmer","kind":"motes","t0":0,"t1":3,"y":-4,"n":10,"s0":12,"s1":16,"a0":0.34,"a1":0,"spread0":10,"spread1":90,"squash":0.18,"sway":6,"swayHz":2.2,"rise":14,"seed":5,"color":"#fff2d8","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Warm air","kind":"glow","t0":0,"t1":3,"y":-10,"s0":60,"s1":90,"a0":0.26,"a1":0,"squash":0.16,"color":"#ffe6b8","core":"#fff8ec","ease":"in"},
    {"id":"l3","name":"Shimmer, higher","kind":"motes","t0":1,"t1":3,"y":-14,"n":8,"s0":10,"s1":14,"a0":0.28,"a1":0,"spread0":10,"spread1":80,"squash":0.2,"sway":7,"swayHz":2.6,"rise":12,"seed":9,"color":"#fff6e8","core":"#ffffff","ease":"linear"},
  ],
};
