// Kelp wrap: an effect of the kelp forest theme (docs/library.md), drafted by its generators (../gen.js, made by hand from its kit) and saved by tools/zz-lib-water-save.mjs. Data only.
export default {
  id: "kelp_forest_kelp_wrap",
  name: "Kelp wrap",
  theme: "kelp_forest",
  tags: ["debuff","nature","slow","snare","kelp"],
  cat: "debuff",
  element: "nature",
  size: "hit",
  loop: true,
  dur: 2,
  layers: [
    {"id":"l1","name":"Wrap","kind":"swirl","t0":0,"t1":2,"ease":"linear","a0":0.75,"a1":0.75,"y":-18,"n":3,"s0":18,"s1":18,"turns":0.8,"thick":3,"spin":1,"squash":0.45,"color":"#5ac080","core":"#d8ffe0"},
    {"id":"l2","name":"Blades","kind":"orbit","t0":0,"t1":2,"ease":"linear","a0":1,"a1":1,"y":-18,"n":3,"s0":4.6,"s1":4.6,"spread1":16,"squash":0.4,"spin":1,"shape":"leaf","colors":["#5ac080","#d8c060"],"core":"#f0fff4"},
  ],
};
