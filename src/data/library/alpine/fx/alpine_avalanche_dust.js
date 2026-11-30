// Avalanche puff: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_avalanche_dust",
  name: "Avalanche puff",
  theme: "alpine",
  tags: ["impact","ice","snow","big","avalanche"],
  cat: "impact",
  element: "ice",
  size: "big",
  loop: false,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Flash","kind":"flash","t0":0,"t1":0.2,"s0":1,"s1":1,"a0":0.12,"a1":0,"color":"#ffffff"},
    {"id":"l2","name":"Snow wave","kind":"ring","t0":0,"t1":0.8,"y":-4,"s0":8,"s1":60,"a0":0.9,"a1":0,"squash":0.35,"thick":8,"color":"#dce7ef","core":"#ffffff"},
    {"id":"l3","name":"Powder cloud","kind":"glow","t0":0.05,"t1":1.2,"y":-20,"s0":14,"s1":56,"a0":0.9,"a1":0,"squash":0.6,"color":"#eef4fa","core":"#ffffff"},
    {"id":"l4","name":"Chunks","kind":"shards","t0":0,"t1":0.7,"y":-12,"n":9,"s0":6,"s1":40,"a0":1,"a1":0,"thick":4,"seed":23,"color":"#b5cce3"},
    {"id":"l5","name":"Flakes","kind":"sparkles","t0":0.2,"t1":1.2,"y":-24,"n":10,"s0":3,"s1":2,"a0":1,"a1":0,"spread0":6,"spread1":50,"rise":10,"seed":29,"color":"#f5f8fa","core":"#ffffff"},
  ],
};
