// Red dust gust: an effect of the red canyon and mesa theme (docs/library.md), drafted by its generator (../gen.js) and saved by tools/zz-lib-dry-save.mjs.
export default {
  id: "canyon_red_dust",
  name: "Red dust gust",
  theme: "canyon",
  tags: ["ambient","earth","weather","dust","wind"],
  cat: "ambient",
  element: "earth",
  size: "big",
  loop: true,
  dur: 2.4,
  layers: [
    {"id":"l1","name":"Gust","kind":"smear","t0":0,"t1":1.3,"x":-10,"y":-18,"s0":58,"s1":70,"a0":0.5,"a1":0,"from":-100,"to":-62,"thick":2.4,"color":"#f2b494","core":"#fff0e4","ease":"smooth"},
    {"id":"l2","name":"Dust","kind":"motes","t0":0,"t1":2.4,"x":-26,"y":-8,"n":16,"s0":3.2,"s1":2.4,"a0":1,"a1":0,"spread0":6,"spread1":80,"squash":0.2,"sway":12,"swayHz":0.8,"rise":6,"seed":19,"color":"#e99567","core":"#fff0e4","ease":"linear"},
    {"id":"l3","name":"Dust haze","kind":"glow","t0":0,"t1":2.4,"y":-6,"s0":30,"s1":80,"a0":0.3,"a1":0,"squash":0.14,"color":"#efccaf","core":"#fff4ec","ease":"smooth"},
  ],
};
