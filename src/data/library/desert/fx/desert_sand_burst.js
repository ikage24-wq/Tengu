// Sand burst: an effect of the desert dunes theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "desert_sand_burst",
  name: "Sand burst",
  theme: "desert",
  tags: ["impact","earth","sand","hit"],
  cat: "impact",
  element: "earth",
  size: "hit",
  loop: false,
  dur: 0.6,
  layers: [
    {"id":"l1","name":"Ground ring","kind":"ring","t0":0,"t1":0.45,"y":-2,"s0":4,"s1":30,"a0":0.9,"a1":0,"squash":0.35,"thick":6,"color":"#e8c890","core":"#fff2d8"},
    {"id":"l2","name":"Dust cloud","kind":"glow","t0":0,"t1":0.6,"y":-8,"s0":8,"s1":26,"a0":0.8,"a1":0,"squash":0.55,"color":"#ecd09c","core":"#fff6e4"},
    {"id":"l3","name":"Pebble chips","kind":"shards","t0":0.02,"t1":0.42,"y":-6,"n":7,"s0":4,"s1":24,"a0":1,"a1":0,"thick":3,"seed":7,"color":"#d8a878"},
    {"id":"l4","name":"Grains","kind":"motes","t0":0.04,"t1":0.6,"y":-10,"n":10,"s0":2.8,"s1":2,"a0":1,"a1":0,"spread0":4,"spread1":30,"rise":6,"fall":18,"seed":13,"color":"#f2d0a0","core":"#fff6e0"},
  ],
};
