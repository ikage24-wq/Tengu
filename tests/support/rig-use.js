// Plays a boss through her fight for tests/rig-use.test.js (and tools/zz-riguse.mjs): her fight idle, each
// basic attack, every cast pose, and records how far each joint (the rig's final pose, a.mo.rigOut), each
// finger (a.mo.handsOut) and each sprung part (a.mo.partsOut) moves, and which faces she shows.
// (installFakeScreen must have run before this is imported.)
const { MOBS } = await import('../../src/data/mobs.js');
const { drawMonster } = await import('../../src/render/monsters.js');
const { setHd, gfx, nextFrame } = await import('../../src/render/pixel.js');
setHd(true, 2);
gfx.noBudget = true;

export const FIGHTS = {
  chanterelle: { parts: async () => (await import('../../src/render/chanterelle/index.js')).CH_PARTS.defs, attacks: ['jab'], casts: [['jab', 2.6], ['tsk', 2.8], ['tsk3', 3], ['shake', 3], ['sniff', 3.4], ['judge', 3.2], ['tip', 3.2], ['stamp', 2.4], ['dust', 1.6]] },
  nightquill: { parts: async () => (await import('../../src/render/nightquill/index.js')).NQ_PARTS.defs, attacks: ['hook'], casts: [['hook', 2.6], ['sweep', 2.8], ['gaze', 2.6], ['wings', 2.6], ['shutter', 2.4], ['swoop', 2.4], ['swoophi', 2.4], ['rounds', 2.6], ['doze', 4.4], ['yawn', 3], ['plant', 4]] },
};

export async function playFight(id) {
  const def = MOBS[id];
  const spec = FIGHTS[id];
  const m = { def, x: 0, y: 0, hp: def.hp, dir: 1, state: 'idle', flash: 0, stagger: 0, phase: 1, age: 9, dying: 0, uid: 4242, aggroUntil: 0, attackAt: -99, gloatAt: -99, windup: 0, fightTest: true };
  const plan = [['idle', 18, () => Object.assign(m, { cast: null, castPose: null, windup: 0, atkTest: null })]];
  for (const k of spec.attacks) {
    plan.push([k, 1.6, (now, t0) => {
      const u = now - t0;
      Object.assign(m, { atkTest: k, cast: null, castPose: null, windup: u < 0.55 ? 0.55 - u : 0 });
      if (u >= 0.55 && m.attackAt < t0) m.attackAt = now;
    }]);
    plan.push(['', 0.6, () => Object.assign(m, { windup: 0 })]);
  }
  for (const [pose, dur] of spec.casts) {
    plan.push([pose, dur, (now, t0) => {
      if (!m.cast || m.cast.t0 !== t0) m.cast = { name: pose, t0, dur };
      m.castPose = pose;
      m.atkTest = null;
    }]);
    plan.push(['', 1.1, () => Object.assign(m, { cast: null, castPose: null })]);
  }
  const lo = {};
  const hi = {};
  const faces = new Set();
  const worst = {};
  const see = (k, v) => {
    if (!Number.isFinite(v)) return;
    lo[k] = Math.min(lo[k] ?? v, v);
    hi[k] = Math.max(hi[k] ?? v, v);
  };
  let now = 300;
  for (const [label, secs, set] of plan) {
    const t0 = now;
    for (let f = 0; f < Math.round(secs * 60); f++) {
      now += 1 / 60;
      set(now, t0);
      if (m.motion) m.motion.held = {};
      nextFrame?.();
      const ctx = document.createElement('canvas').getContext('2d');
      ctx.setTransform(1, 0, 0, 1, 400, 600);
      drawMonster(ctx, m, 0, 0, now, now);
      const mo = m.motion ?? {};
      for (const [k, v] of Object.entries(mo.rigOut ?? {})) see(k, v);
      for (const side of ['F', 'N']) {
        const h = mo.handsOut?.[side];
        if (!h) continue;
        h.c.forEach((v, i) => see(`finger${side}${i}`, v));
        see(`palm${side}`, h.s);
      }
      for (const [k, v] of Object.entries(mo.partsOut ?? {})) {
        // (a chain: each joint past the first on its own, part:name#i)
        if (Array.isArray(v)) v.forEach((x, i) => i && see(`part:${k.replace(/Chain$/, '')}#${i}`, x));
        else see(`part:${k}`, v);
      }
      // (her face bones: face:lid0, face:brows.L0, face:mouth.jaw ...)
      const fb = mo.faceBonesOut;
      if (fb) {
        const walk = (pre, o) => {
          for (const [k, v] of Object.entries(o)) {
            if (typeof v === 'number') see(`face:${pre}${k}`, v);
            else if (Array.isArray(v)) v.forEach((x, i) => typeof x === 'number' && see(`face:${pre}${k}${i}`, x));
            else if (v && typeof v === 'object') walk(`${pre}${k}.`, v);
          }
        };
        walk('', fb);
      }
      // (how far the hand holding her trug wanders in her fight idle, after it has settled)
      if (label === 'idle' && now - t0 > 2 && mo.held?.trug) {
        const g = mo.held.trug.grip;
        const b = (worst.idleGrip ??= { x0: g.x, x1: g.x, y0: g.y, y1: g.y });
        b.x0 = Math.min(b.x0, g.x); b.x1 = Math.max(b.x1, g.x); b.y0 = Math.min(b.y0, g.y); b.y1 = Math.max(b.y1, g.y);
      }
      // (how straight each arm gets: a nearly straight arm reads as stretched)
      for (const k of ['elN', 'elF']) if (Number.isFinite(mo.rigOut?.[k])) { const b = Math.abs(mo.rigOut[k]); if (b < (worst[k]?.v ?? 999)) worst[k] = { v: b, at: label }; }
      // (where her far forearm, drawn in front of her, starts: never inside her outline)
      if (Number.isFinite(mo.farArmIn)) worst.farArmIn = Math.max(worst.farArmIn ?? -99, mo.farArmIn);
      if (Number.isFinite(mo.farArmStretch) && mo.farArmStretch > (worst.farArmStretch?.v ?? 0)) worst.farArmStretch = { v: mo.farArmStretch, at: label };
      if (Number.isFinite(mo.farElbowIn) && mo.farElbowIn > (worst.farElbowIn?.v ?? -99)) worst.farElbowIn = { v: mo.farElbowIn, at: label };
      const face = mo.faceOut ?? null;
      if (face) faces.add(face);
    }
  }
  const range = {};
  for (const k of Object.keys(lo)) range[k] = hi[k] - lo[k];
  return { range, faces, worst, defs: (await spec.parts?.()) ?? null };
}
