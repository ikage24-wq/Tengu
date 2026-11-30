// Swell: an effect of the kelp forest theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "kelp_forest_swell",
  name: "Swell",
  theme: "kelp_forest",
  tags: ["weather","water","current","swell","underwater"],
  cat: "weather",
  element: "water",
  size: "big",
  loop: true,
  dur: 4,
  layers: [
    {"id":"l1","name":"Swell lines","kind":"streaks","t0":0,"t1":4,"ease":"linear","a0":0.4,"a1":0.4,"n":7,"w":640,"h":300,"len":70,"thick":1.8,"angle":6,"cycles":2,"curl":1,"color":"#d8ffe8","core":"#ffffff","seed":9},
  ],
};
