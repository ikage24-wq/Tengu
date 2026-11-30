// Snow puff: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_snow_puff",
  name: "Snow puff",
  theme: "alpine",
  tags: ["impact","ice","snow","hit","landing"],
  cat: "impact",
  element: "ice",
  size: "hit",
  loop: false,
  dur: 0.6,
  layers: [
    {"id":"l1","name":"Ring","kind":"ring","t0":0,"t1":0.45,"y":-2,"s0":4,"s1":28,"a0":0.9,"a1":0,"squash":0.35,"thick":6,"color":"#dce7ef","core":"#ffffff"},
    {"id":"l2","name":"Powder","kind":"glow","t0":0,"t1":0.6,"y":-8,"s0":8,"s1":26,"a0":0.9,"a1":0,"squash":0.55,"color":"#eef4fa","core":"#ffffff"},
    {"id":"l3","name":"Flakes","kind":"motes","t0":0.02,"t1":0.6,"y":-8,"n":10,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":4,"spread1":28,"rise":12,"fall":16,"seed":11,"color":"#f5f8fa","core":"#ffffff"},
  ],
};
