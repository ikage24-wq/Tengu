// Fountain spray: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_fountain_spray",
  name: "Fountain spray",
  theme: "oasis",
  tags: ["ambient","water","fountain"],
  cat: "ambient",
  element: "water",
  size: "hit",
  loop: true,
  dur: 1.6,
  layers: [
    {"id":"l1","name":"Spray","kind":"motes","t0":0,"t1":1.6,"y":-30,"n":12,"s0":2.6,"s1":2,"a0":1,"a1":0,"spread0":2,"spread1":18,"rise":8,"fall":34,"seed":9,"color":"#b8f0f4","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Bubbles","kind":"bubbles","t0":0.2,"t1":1.6,"y":-4,"n":6,"s0":2,"s1":2.8,"a0":0.9,"a1":0,"spread0":2,"spread1":14,"rise":12,"sway":3,"seed":4,"color":"#8cd5c9","core":"#ffffff"},
    {"id":"l3","name":"Mist","kind":"glow","t0":0,"t1":1.6,"y":-10,"s0":14,"s1":22,"a0":0.3,"a1":0,"squash":0.6,"color":"#d8f8f8","core":"#ffffff","ease":"smooth"},
  ],
};
