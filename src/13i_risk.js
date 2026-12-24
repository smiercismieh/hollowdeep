// =====================================================================================
// §13i RISK DOORS (experiment, point 3 of HD-097). Now and then one of the doors carries a risk: the room behind it is harder in one named way
// and its reward is better. Why: in 64 logged runs a boon or upgrade door was taken 588 times out of 599, so the doors hardly asked anything.
//   door.risk = id of RISKS, copied to G.room.risk; it goes into the run snapshot with the door and the room.
//   Which door: a pure function of the seed and the place in the run (rollRisk), nothing is drawn from G.rng.
// Upgrade doors never carry one (their reward has no better version).
// =====================================================================================
const RISKS = {
  swarm: { name: 'Swarm', desc: () => `Waves are ${Math.round((CONFIG.risk.swarm - 1) * 100)}% bigger.` },
  anointed: { name: 'Anointed', desc: () => `${CONFIG.risk.anointed} foes of every wave carry an affix.` },
  restless: { name: 'Restless', desc: () => `Foes recover ${Math.round((1 / CONFIG.risk.restless - 1) * 100)}% faster.` },
};
const RISK_IDS = Object.keys(RISKS), RISK_RGB = '255,92,80';
const risk = id => !!G.room && G.room.risk === id;
function rollRisk(doors) {
  const Q = CONFIG.risk; if (!Q.on || doors.length < 2) return doors;
  const next = G.room.kind === 'combat' ? G.chamber + 1 : G.biomeCleared + 1; if ((G.biome === 0 && next < Q.fromChamber) || goalFor(G.biome, next)) return doors;   // one twist per room: no risk in front of a room with a goal
  const R = new RNG(fnv1a(`${G.seed}|risk|${G.biome}|${G.combatCleared}|${G.room.kind}`)), can = doors.filter(d => d.kind === 'combat' && Q.rewards.includes(d.reward));
  if (can.length && R.chance(Q.chance)) R.pick(can).risk = R.pick(Q.kinds);
  return doors;
}
function riskAffixes(list, plan) {   // Anointed door: a few foes of the wave get one affix each (on top of what the Pact gave)
  if (!risk('anointed')) return plan;
  const out = plan || list.map(() => null), can = []; list.forEach((t, i) => { if (t !== 'swarmer' && !out[i]) can.push(i); });
  for (let k = 0; k < CONFIG.risk.anointed && can.length; k++) { const i = can.splice(Math.floor(G.rng.next() * can.length), 1)[0]; out[i] = rollAffixes(list[i], 1); }
  return out;
}
function riskLabel(kind) { return { boon: `Boon, ${CONFIG.boons.rarities[1].name} or better`, maxhp: `+${CONFIG.run.maxHpGain * CONFIG.risk.maxhp} max HP`, heal: `Heal ${Math.round(CONFIG.run.healPct * CONFIG.risk.heal * 100)}%`, embers: `Embers ×${CONFIG.risk.embers}` }[kind]; }
