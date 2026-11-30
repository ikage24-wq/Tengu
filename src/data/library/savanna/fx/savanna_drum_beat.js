// Drum beat: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_drum_beat",
  name: "Drum beat",
  theme: "savanna",
  tags: ["buff","earth","music","drum","rhythm"],
  cat: "buff",
  element: "earth",
  size: "hit",
  loop: false,
  dur: 0.9,
  layers: [
    {"id":"l1","name":"Beat","kind":"ring","t0":0,"t1":0.5,"y":-14,"s0":6,"s1":30,"a0":0.9,"a1":0,"thick":5,"color":"#e04870","core":"#fff0f2"},
    {"id":"l2","name":"Second beat","kind":"ring","t0":0.3,"t1":0.9,"y":-14,"s0":6,"s1":30,"a0":0.8,"a1":0,"thick":4,"color":"#3ca0b8","core":"#f0fbff"},
    {"id":"l3","name":"Sparkles","kind":"sparkles","t0":0,"t1":0.9,"y":-14,"n":8,"s0":3,"s1":2,"a0":1,"a1":0.2,"spread0":4,"spread1":30,"rise":8,"seed":17,"color":"#ffd890","core":"#ffffff"},
  ],
};
