// Gem glint: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_gem_glint",
  name: "Gem glint",
  theme: "canyon",
  tags: ["pickup","stars","gem","ore","mine"],
  cat: "pickup",
  element: "stars",
  size: "tap",
  loop: false,
  dur: 0.8,
  layers: [
    {"id":"l1","name":"Glint","kind":"star","t0":0,"t1":0.5,"y":-8,"n":4,"s0":3,"s1":16,"a0":1,"a1":0,"r0":0,"r1":30,"color":"#74c9bb"},
    {"id":"l2","name":"Gem glow","kind":"glow","t0":0,"t1":0.6,"y":-8,"s0":4,"s1":14,"a0":0.9,"a1":0,"color":"#3cb4ac","core":"#e8fffa","add":true},
    {"id":"l3","name":"Sparkles","kind":"sparkles","t0":0.1,"t1":0.8,"y":-8,"n":6,"s0":2.6,"s1":1.6,"a0":1,"a1":0.2,"spread0":3,"spread1":18,"rise":6,"seed":2,"color":"#afdace","core":"#ffffff"},
  ],
};
