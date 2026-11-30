// Reef current: an effect of the coral reef theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "coral_reef_current",
  name: "Reef current",
  theme: "coral_reef",
  tags: ["weather","water","current","flow","underwater"],
  cat: "weather",
  element: "water",
  size: "big",
  loop: true,
  dur: 3,
  layers: [
    {"id":"l1","name":"Flow lines","kind":"streaks","t0":0,"t1":3,"ease":"linear","a0":0.45,"a1":0.45,"n":8,"w":640,"h":280,"len":60,"thick":1.6,"angle":2,"cycles":2,"curl":1,"color":"#d8fbff","core":"#ffffff","seed":3},
    {"id":"l2","name":"Swept bubbles","kind":"drift","t0":0,"t1":3,"ease":"linear","a0":0.9,"a1":0.9,"w":640,"h":260,"n":7,"s0":2.6,"s1":2.6,"cycles":0,"xcycles":2,"sway":6,"swayK":2,"shape":"bubble","color":"#e8fbff","core":"#ffffff","seed":19},
  ],
};
