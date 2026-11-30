// Old stone glow: an effect of the rocky highlands theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "highlands_stone_glow",
  name: "Old stone glow",
  theme: "highlands",
  tags: ["magic","stars","ancient","stones"],
  cat: "magic",
  element: "stars",
  size: "big",
  loop: false,
  dur: 1.4,
  layers: [
    {"id":"l1","name":"Ring of light","kind":"ring","t0":0,"t1":1,"y":-2,"s0":8,"s1":50,"a0":0.9,"a1":0,"squash":0.3,"thick":5,"color":"#c5b1d4","core":"#ffffff"},
    {"id":"l2","name":"Rising light","kind":"glow","t0":0,"t1":1.4,"y":-30,"s0":8,"s1":18,"a0":0.6,"a1":0,"squash":2.2,"color":"#9a7cbc","core":"#f4eefa","add":true,"ease":"smooth"},
    {"id":"l3","name":"Spiral sparkles","kind":"sparkles","t0":0.1,"t1":1.4,"y":-20,"n":10,"s0":3.4,"s1":2.2,"a0":1,"a1":0.2,"spread0":4,"spread1":36,"rise":30,"seed":21,"color":"#eae3ee","core":"#ffffff"},
  ],
};
