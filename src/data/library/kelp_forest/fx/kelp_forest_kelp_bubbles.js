// Kelp bubbles: an effect of the kelp forest theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "kelp_forest_kelp_bubbles",
  name: "Kelp bubbles",
  theme: "kelp_forest",
  tags: ["ambient","water","bubbles","underwater"],
  cat: "ambient",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Bubbles","kind":"drift","t0":0,"t1":4,"ease":"linear","a0":1,"a1":1,"w":600,"h":360,"n":10,"s0":3.4,"s1":3.4,"cycles":-2,"xcycles":0,"sway":9,"swayK":2,"shape":"bubble","colors":["#c8fff0","#e8fbff"],"core":"#ffffff","seed":23},
  ],
};
