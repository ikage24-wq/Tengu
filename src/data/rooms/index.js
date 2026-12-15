// Every room dressed in Tengu Studio (docs/studio.md), by map id: its placed pieces (layers back, mid, front),
// its lights and its life. render/roomsheet.js draws them; the studio writes these files (never by hand).
import hollow4 from './hollow4.js';
import trainfield from './trainfield.js';

export const ROOMS = { hollow4, trainfield };
