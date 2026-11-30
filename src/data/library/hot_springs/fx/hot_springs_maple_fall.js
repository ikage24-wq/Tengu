// Falling maple leaves: an effect of the hot springs theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "hot_springs_maple_fall",
  name: "Falling maple leaves",
  theme: "hot_springs",
  tags: ["weather","nature","autumn","leaves","wind"],
  cat: "weather",
  element: "nature",
  size: "big",
  loop: true,
  dur: 3.2,
  layers: [
    {"id":"l1","name":"Red leaves","kind":"petals","t0":0,"t1":3.2,"y":-80,"n":8,"s0":4.2,"s1":3.8,"a0":1,"a1":0.8,"spread0":6,"spread1":70,"squash":0.4,"sway":14,"swayHz":0.6,"fall":70,"spin":1.4,"seed":17,"color":"#e0583e","core":"#ffd6c6"},
    {"id":"l2","name":"Gold leaves","kind":"petals","t0":1,"t1":3.2,"y":-90,"n":5,"s0":3.6,"s1":3.2,"a0":1,"a1":0.8,"spread0":6,"spread1":70,"squash":0.4,"sway":16,"swayHz":0.5,"fall":60,"spin":1.2,"seed":23,"color":"#f2b440","core":"#fff2c8"},
  ],
};
