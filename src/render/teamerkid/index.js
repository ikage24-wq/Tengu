// Iced-Tea Merkid (teamerkid, the lantertanuki slot's monster since 2026-12-14): a little merkid waitress with a tray of
// iced teas, on her own copy of the merkid base (./base.js, of render/mobs/blankmermaid.js; her head ./head.js). Design
// her on that copy and in this folder, never on the base itself.
import { MERMAID_ARTS, MERMAID_DEFS } from './base.js';

const art = MERMAID_ARTS[`blank_merkid`] ?? MERMAID_ARTS['merkid'];
const def = MERMAID_DEFS['merkid'] ?? MERMAID_DEFS[`blank_merkid`];
// (noHop: no idle z/notes over it; the shared hops are gone from every monster, the player 2026-12-14)
export const TEAMERKID_ART = { ...art, noHop: true };
export const TEAMERKID_SIZE = { w: def.w, h: def.h, speed: def.speed };
