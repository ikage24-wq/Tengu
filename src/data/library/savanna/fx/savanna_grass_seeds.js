// Drifting grass seeds: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_grass_seeds",
  name: "Drifting grass seeds",
  theme: "savanna",
  tags: ["ambient","nature","weather","grass","wind"],
  cat: "ambient",
  element: "nature",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Seeds","kind":"petals","t0":0,"t1":3,"y":-40,"n":7,"s0":3,"s1":2.6,"a0":1,"a1":0.7,"spread0":6,"spread1":70,"squash":0.35,"sway":14,"swayHz":0.6,"fall":30,"spin":1,"seed":3,"color":"#e8daa0","core":"#f5f1e0"},
    {"id":"l2","name":"Golden motes","kind":"motes","t0":0.5,"t1":3,"y":-20,"n":8,"s0":3,"s1":2.4,"a0":0.8,"a1":0,"spread0":6,"spread1":60,"squash":0.4,"sway":10,"rise":8,"seed":9,"color":"#ffd890","core":"#fffbe8","ease":"linear"},
  ],
};
