// Soft snowfall: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_snowfall",
  name: "Soft snowfall",
  theme: "hot_springs",
  tags: ["weather","ice","winter","snow"],
  cat: "weather",
  element: "ice",
  size: "big",
  loop: true,
  dur: 3.6,
  layers: [
    {"id":"l1","name":"Snowflakes","kind":"motes","t0":0,"t1":3.6,"y":-90,"n":16,"s0":2.8,"s1":2.4,"a0":1,"a1":0.5,"spread0":10,"spread1":80,"squash":0.3,"sway":10,"swayHz":0.4,"fall":80,"seed":29,"color":"#f4f8ff","core":"#ffffff","ease":"linear"},
    {"id":"l2","name":"Sparkle flakes","kind":"sparkles","t0":0.6,"t1":3.6,"y":-80,"n":5,"s0":2.2,"s1":1.6,"a0":0.9,"a1":0,"spread0":10,"spread1":70,"squash":0.4,"seed":31,"color":"#e6f5ff","core":"#ffffff"},
  ],
};
