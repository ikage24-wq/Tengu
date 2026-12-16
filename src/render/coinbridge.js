// Inside the Gilded Kettle, Coinbridge's inn (data/maps/coin_inn.js; the town itself is render/coinbridge/, the room's
// painting render/gildedkettle/).
import { drawKettleRoom } from './gildedkettle/index.js';

// Draws the inn's room (the town piece `cb_innroom`); returns false for anything that isn't it.
export function drawCoinPiece(ctx, map, kind, wx, extra, cam, width, time) {
  if (kind !== 'cb_innroom') return false;
  drawKettleRoom(ctx, map, wx - cam.x - 320, -cam.y, time);
  return true;
}
