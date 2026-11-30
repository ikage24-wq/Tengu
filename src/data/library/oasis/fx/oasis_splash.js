// Splash: an effect of the oasis theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "oasis_splash",
  name: "Splash",
  theme: "oasis",
  tags: ["impact","water","hit"],
  cat: "impact",
  element: "water",
  size: "hit",
  loop: false,
  dur: 0.6,
  layers: [
    {"id":"l1","name":"Ring","kind":"ring","t0":0,"t1":0.45,"y":-2,"s0":4,"s1":28,"a0":0.9,"a1":0,"squash":0.35,"thick":5,"color":"#8cd5c9","core":"#ffffff"},
    {"id":"l2","name":"Droplets","kind":"motes","t0":0,"t1":0.6,"y":-6,"n":10,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":2,"spread1":22,"rise":22,"fall":40,"seed":15,"color":"#b8f0f4","core":"#ffffff"},
    {"id":"l3","name":"Bubbles","kind":"bubbles","t0":0.05,"t1":0.6,"y":-4,"n":6,"s0":2.2,"s1":3,"a0":1,"a1":0,"spread0":2,"spread1":16,"rise":10,"seed":6,"color":"#8cd5c9","core":"#ffffff"},
    {"id":"l4","name":"Splash glow","kind":"glow","t0":0,"t1":0.3,"y":-6,"s0":6,"s1":20,"a0":0.8,"a1":0,"color":"#c7f0ea","core":"#ffffff","add":true},
  ],
};
