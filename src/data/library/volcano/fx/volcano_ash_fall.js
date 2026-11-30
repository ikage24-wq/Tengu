// Falling ash: an effect of the volcano and lava fields theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "volcano_ash_fall",
  name: "Falling ash",
  theme: "volcano",
  tags: ["weather","earth","ash"],
  cat: "weather",
  element: "earth",
  size: "big",
  loop: true,
  dur: 3.2,
  layers: [
    {"id":"l1","name":"Ash flakes","kind":"motes","t0":0,"t1":3.2,"y":-80,"n":14,"s0":2.6,"s1":2,"a0":0.9,"a1":0.2,"spread0":10,"spread1":80,"squash":0.3,"sway":10,"swayHz":0.5,"fall":70,"seed":7,"color":"#d2cacd","core":"#f4f0f2","ease":"linear"},
    {"id":"l2","name":"Ash haze","kind":"glow","t0":0,"t1":3.2,"y":-40,"s0":70,"s1":80,"a0":0.12,"a1":0.04,"squash":0.8,"color":"#bcadb5","core":"#e2dedf","ease":"smooth"},
  ],
};
