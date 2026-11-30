// Heat wave: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_heat_wave",
  name: "Heat wave",
  theme: "volcano",
  tags: ["debuff","fire","heat","burn"],
  cat: "debuff",
  element: "fire",
  size: "hit",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Heat ring","kind":"ring","t0":0,"t1":0.7,"y":-20,"s0":6,"s1":36,"a0":0.8,"a1":0,"thick":5,"color":"#ff9a48","core":"#fff0d8"},
    {"id":"l2","name":"Shimmer","kind":"motes","t0":0,"t1":1,"y":-20,"n":8,"s0":8,"s1":11,"a0":0.4,"a1":0,"spread0":6,"spread1":26,"sway":6,"swayHz":2,"rise":14,"seed":31,"color":"#ffd0a8","core":"#ffffff"},
    {"id":"l3","name":"Embers","kind":"embers","t0":0.1,"t1":1,"y":-20,"n":6,"s0":2,"s1":1.4,"a0":1,"a1":0,"spread0":4,"spread1":22,"rise":20,"seed":9,"color":"#ffb070","core":"#fff4c8"},
  ],
};
