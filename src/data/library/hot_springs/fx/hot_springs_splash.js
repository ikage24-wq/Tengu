// Bath splash: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_splash",
  name: "Bath splash",
  theme: "hot_springs",
  tags: ["impact","water","hit","splash"],
  cat: "impact",
  element: "water",
  size: "hit",
  loop: false,
  dur: 0.6,
  layers: [
    {"id":"l1","name":"Ring","kind":"ring","t0":0,"t1":0.45,"y":-2,"s0":4,"s1":28,"a0":0.9,"a1":0,"squash":0.35,"thick":5,"color":"#76ccda","core":"#ffffff"},
    {"id":"l2","name":"Droplets","kind":"motes","t0":0,"t1":0.6,"y":-6,"n":10,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":2,"spread1":22,"rise":22,"fall":40,"seed":19,"color":"#b6e5e7","core":"#ffffff"},
    {"id":"l3","name":"Steam puff","kind":"glow","t0":0.05,"t1":0.6,"y":-12,"s0":6,"s1":22,"a0":0.6,"a1":0,"squash":0.7,"color":"#f4f8fc","core":"#ffffff"},
  ],
};
