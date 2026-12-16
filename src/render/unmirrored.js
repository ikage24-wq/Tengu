// The little buttons over people's heads ("▲ Fish", "▲ Talk") belong to you, not to the place: still water that shows
// everybody upside down (render/lanternlagoon/mirror.js) leaves them out. Each is noted as it's drawn, in screen units.
const spots = [];
export function unmirrored(x, y, w, h) {
  if (spots.length > 15) spots.length = 0; // (nowhere else takes them)
  spots.push([x, y, w, h]);
}
export const takeUnmirrored = () => spots.splice(0);
