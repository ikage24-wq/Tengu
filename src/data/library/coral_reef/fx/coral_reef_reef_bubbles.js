// Reef bubbles: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_reef_bubbles",
  name: "Reef bubbles",
  theme: "coral_reef",
  tags: ["ambient","water","bubbles","underwater"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Bubbles","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":600,"h":360,"n":12,"s0":3.6,"s1":3.6,"cycles":-2,"xcycles":0,"sway":8,"swayK":2,"shape":"bubble","colors":["#bff4ff","#e8d8ff","#c8fff0"],"core":"#ffffff","seed":21},
    {"id":"l2","name":"Little bubbles","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":0.8,"a1":0.8,"w":600,"h":360,"n":8,"s0":2.2,"s1":2.2,"cycles":-3,"xcycles":0,"sway":5,"swayK":3,"shape":"bubble","color":"#e8fbff","core":"#ffffff","seed":37},
  ],
};
