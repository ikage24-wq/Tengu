// Campfire sparks: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_campfire_sparks",
  name: "Campfire sparks",
  theme: "canyon",
  tags: ["ambient","fire","camp","night"],
  cat: "ambient",
  element: "fire",
  size: "hit",
  loop: true,
  dur: 1.8,
  layers: [
    {"id":"l1","name":"Sparks","kind":"embers","t0":0,"t1":1.8,"y":-18,"n":10,"s0":2.2,"s1":1.4,"a0":1,"a1":0,"spread0":2,"spread1":10,"rise":50,"sway":4,"seed":7,"color":"#ffb070","core":"#fff4c8","ease":"linear"},
    {"id":"l2","name":"Warm glow","kind":"glow","t0":0,"t1":1.8,"y":-12,"s0":22,"s1":26,"a0":0.4,"a1":0.1,"color":"#ffa850","core":"#fff0c8","add":true,"ease":"smooth"},
    {"id":"l3","name":"Smoke","kind":"motes","t0":0.3,"t1":1.8,"y":-34,"n":5,"s0":6,"s1":9,"a0":0.4,"a1":0,"spread0":2,"spread1":8,"rise":30,"sway":6,"seed":23,"color":"#d8ccd0","core":"#f4eef0","ease":"linear"},
  ],
};
