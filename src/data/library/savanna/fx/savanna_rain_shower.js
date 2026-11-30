// Warm rain shower: an effect of the savanna theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "savanna_rain_shower",
  name: "Warm rain shower",
  theme: "savanna",
  tags: ["weather","water","rain","wet season"],
  cat: "weather",
  element: "water",
  size: "big",
  loop: true,
  dur: 1.2,
  layers: [
    {"id":"l1","name":"Raindrops","kind":"motes","t0":0,"t1":1.2,"y":-90,"n":16,"s0":2.2,"s1":1.8,"a0":0.9,"a1":0.4,"spread0":10,"spread1":80,"squash":0.3,"fall":90,"seed":25,"color":"#b0daed","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Splashes","kind":"ring","t0":0.6,"t1":1.2,"y":-2,"s0":2,"s1":10,"a0":0.7,"a1":0,"squash":0.35,"thick":2,"color":"#b0daed","core":"#ffffff"},
    {"id":"l3","name":"Rain haze","kind":"glow","t0":0,"t1":1.2,"y":-50,"s0":70,"s1":80,"a0":0.15,"a1":0.05,"squash":0.8,"color":"#c8dce8","core":"#eef6fa","ease":"smooth"},
  ],
};
