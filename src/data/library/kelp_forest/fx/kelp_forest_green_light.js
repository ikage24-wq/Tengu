// Swaying green light: an effect of the kelp forest theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "kelp_forest_green_light",
  name: "Swaying green light",
  theme: "kelp_forest",
  tags: ["ambient","light","kelp","underwater"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 6,
  layers: [
    {"id":"l1","name":"Light","kind":"rays","t0":0,"t1":6,"ease":"linear","a0":0.6,"a1":0.6,"n":5,"w":520,"h":380,"s0":30,"s1":30,"angle":80,"cycles":1,"color":"#d8ffe8","core":"#ffffff","seed":6,"add":true},
    {"id":"l2","name":"Flecks","kind":"drift","t0":0,"t1":6,"ease":"linear","a0":0.8,"a1":0.8,"w":500,"h":300,"n":8,"s0":2.6,"s1":2.6,"cycles":0,"xcycles":1,"wander":10,"twinkle":0.6,"twK":3,"shape":"twinkle","color":"#e8fff0","core":"#ffffff","seed":12},
  ],
};
