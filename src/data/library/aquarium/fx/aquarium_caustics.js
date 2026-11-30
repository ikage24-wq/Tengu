// Rippling light: a saved effect of the art library's Aquarium theme (docs/library.md), drafted by its generators
// (gen.js) and saved by its pack's session; painted by the game's own painters. Data only.
export default {
  id: "aquarium_caustics",
  name: "Rippling light",
  theme: "aquarium",
  tags: ["ambient","light","water"],
  cat: "ambient",
  element: "light",
  size: "big",
  loop: true,
  dur: 6,
  layers: [
    {"id":"l1","name":"Light shafts","kind":"rays","t0":0,"t1":6,"x":0,"y":-130,"s0":14,"s1":14,"a0":0.3,"a1":0.3,"n":5,"w":320,"h":240,"angle":80,"cycles":2,"color":"#c8f4ff","core":"#ffffff"},
    {"id":"l2","name":"Mist","kind":"wisps","t0":0,"t1":8,"x":0,"y":-150,"s0":20,"s1":20,"a0":0.25,"a1":0.25,"n":4,"w":320,"h":30,"xcycles":1,"stretch":2.4,"color":"#e8fbff","core":"#ffffff"},
  ],
};
