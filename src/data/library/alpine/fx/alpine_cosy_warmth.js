// Cosy warmth: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_cosy_warmth",
  name: "Cosy warmth",
  theme: "alpine",
  tags: ["buff","fire","warm","heal","cocoa"],
  cat: "buff",
  element: "fire",
  size: "hit",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Warm glow","kind":"glow","t0":0,"t1":1.2,"y":-20,"s0":10,"s1":32,"a0":0.75,"a1":0,"color":"#ffc890","core":"#fff6e8","add":true,"ease":"smooth"},
    {"id":"l2","name":"Embers","kind":"embers","t0":0,"t1":1.2,"y":-14,"n":7,"s0":2,"s1":1.4,"a0":1,"a1":0,"spread0":4,"spread1":22,"rise":30,"seed":5,"color":"#ffb070","core":"#fff4c8"},
    {"id":"l3","name":"Hearts","kind":"sparkles","t0":0.2,"t1":1.2,"y":-24,"n":6,"s0":3.4,"s1":2.2,"a0":1,"a1":0.2,"spread0":4,"spread1":24,"rise":20,"seed":9,"color":"#ffd0c0","core":"#ffffff"},
  ],
};
