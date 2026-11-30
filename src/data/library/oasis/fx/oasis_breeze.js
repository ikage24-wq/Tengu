// Cool breeze: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_breeze",
  name: "Cool breeze",
  theme: "oasis",
  tags: ["ambient","wind","weather","leaves"],
  cat: "ambient",
  element: "wind",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Leaves","kind":"petals","t0":0,"t1":3,"y":-50,"n":6,"s0":4,"s1":3.6,"a0":1,"a1":0.8,"spread0":4,"spread1":70,"squash":0.3,"sway":14,"swayHz":0.7,"fall":40,"spin":1.2,"seed":21,"color":"#8ac460","core":"#e1e9d4"},
    {"id":"l2","name":"Breeze","kind":"smear","t0":0,"t1":1.4,"y":-30,"s0":50,"s1":60,"a0":0.35,"a1":0,"from":-110,"to":-70,"thick":2,"color":"#d8fff0","core":"#ffffff","ease":"smooth"},
    {"id":"l3","name":"Cool air","kind":"motes","t0":0.4,"t1":3,"y":-20,"n":8,"s0":4,"s1":3,"a0":0.6,"a1":0,"spread0":6,"spread1":60,"squash":0.3,"sway":10,"rise":6,"seed":33,"color":"#c8fff0","core":"#ffffff","ease":"linear"},
  ],
};
