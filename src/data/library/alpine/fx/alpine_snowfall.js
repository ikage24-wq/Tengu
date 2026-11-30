// Snowfall: an effect of the alpine mountains theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "alpine_snowfall",
  name: "Snowfall",
  theme: "alpine",
  tags: ["weather","ice","winter","snow"],
  cat: "weather",
  element: "ice",
  size: "big",
  loop: true,
  dur: 3.6,
  layers: [
    {"id":"l1","name":"Snowflakes","kind":"motes","t0":0,"t1":3.6,"y":-90,"n":18,"s0":3,"s1":2.6,"a0":1,"a1":0.5,"spread0":10,"spread1":90,"squash":0.3,"sway":12,"swayHz":0.4,"fall":90,"seed":3,"color":"#f5f8fa","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Big flakes","kind":"sparkles","t0":0.8,"t1":3.6,"y":-80,"n":6,"s0":3,"s1":2.2,"a0":1,"a1":0,"spread0":10,"spread1":70,"squash":0.4,"seed":7,"color":"#dce7ef","core":"#ffffff"},
  ],
};
