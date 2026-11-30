// Lava burst: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_lava_burst",
  name: "Lava burst",
  theme: "volcano",
  tags: ["impact","fire","lava","hit","big"],
  cat: "impact",
  element: "fire",
  size: "big",
  loop: false,
  dur: 1,
  layers: [
    {"id":"l1","name":"Flash","kind":"flash","t0":0,"t1":0.2,"s0":1,"s1":1,"a0":0.16,"a1":0,"color":"#ffe0b0"},
    {"id":"l2","name":"Core","kind":"glow","t0":0,"t1":0.5,"y":-14,"s0":8,"s1":38,"a0":1,"a1":0,"color":"#ff8a3c","core":"#fff2c8","add":true},
    {"id":"l3","name":"Ring","kind":"ring","t0":0.03,"t1":0.6,"y":-6,"s0":6,"s1":44,"a0":0.9,"a1":0,"squash":0.45,"thick":7,"color":"#ffb050","core":"#fff2c8"},
    {"id":"l4","name":"Lava blobs","kind":"shards","t0":0,"t1":0.6,"y":-14,"n":8,"s0":6,"s1":36,"a0":1,"a1":0,"thick":5,"seed":23,"color":"#ff8a3c"},
    {"id":"l5","name":"Embers","kind":"embers","t0":0.05,"t1":1,"y":-14,"n":12,"s0":2.6,"s1":1.6,"a0":1,"a1":0,"spread0":4,"spread1":40,"rise":30,"seed":5,"color":"#ffb070","core":"#fff4c8"},
  ],
};
