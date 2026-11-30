// Warm and relaxed: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_relax",
  name: "Warm and relaxed",
  theme: "hot_springs",
  tags: ["buff","water","heal","relax","regen"],
  cat: "buff",
  element: "water",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Warm glow","kind":"glow","t0":0,"t1":1.2,"y":-20,"s0":10,"s1":30,"a0":0.7,"a1":0,"color":"#ffd0b8","core":"#fff8f0","add":true,"ease":"smooth"},
    {"id":"l2","name":"Steam swirl","kind":"motes","t0":0,"t1":1.2,"y":-10,"n":7,"s0":6,"s1":10,"a0":0.6,"a1":0,"spread0":4,"spread1":20,"rise":36,"sway":5,"seed":13,"color":"#f4f8fc","core":"#ffffff"},
    {"id":"l3","name":"Hearts of steam","kind":"sparkles","t0":0.2,"t1":1.2,"y":-24,"n":7,"s0":3.4,"s1":2.2,"a0":1,"a1":0.2,"spread0":4,"spread1":24,"rise":22,"seed":5,"color":"#ffc8d8","core":"#ffffff"},
  ],
};
