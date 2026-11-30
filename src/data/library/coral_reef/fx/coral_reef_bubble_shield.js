// Bubble shield: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_bubble_shield",
  name: "Bubble shield",
  theme: "coral_reef",
  tags: ["shield","water","bubble","protect"],
  cat: "shield",
  element: "water",
  size: "big",
  loop: true,
  dur: 2,
  layers: [
    {"id":"l1","name":"Bubble","kind":"dome","t0":0,"t1":2,"ease":"linear","a0":0.85,"a1":0.85,"y":-22,"s0":30,"s1":30,"wobble":0.05,"wobK":2,"color":"#a8ecff","core":"#ffffff"},
    {"id":"l2","name":"Tiny bubbles","kind":"emit","t0":0,"t1":2,"ease":"linear","a0":1,"a1":1,"y":-4,"n":5,"w":40,"h":6,"s0":1.8,"s1":2.6,"rise":46,"sway":4,"cycles":2,"shape":"bubble","color":"#e8fbff","core":"#ffffff","seed":6},
  ],
};
