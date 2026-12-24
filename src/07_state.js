// =====================================================================================
// §7 GAME STATE
// =====================================================================================
const G = {
  state: 'title',            // title | play | pause | dead
  clock: 0,                  // real-ish clock (advances during hit-stop too), used for input buffers
  time: 0,                   // simulation time of the current run
  timeScale: 1,
  seed: 0, rng: new RNG(1), arena: null,
  player: null, enemies: [], projectiles: [], spawns: [], particles: [], texts: [], ghosts: [],
  hazards: [], rings: [], shafts: [], fires: [], firePools: [], zones: [], pickups: [], doors: [], corpses: [], arrows: [], runes: [], weapon: 'blade',
  hitstop: 0, trauma: 0, hurtFlash: 0, fade: 0, exit: null,
  chamber: 1, combatCleared: 0, wave: 0, waveCount: 0, waveBudgets: [], budget: 0, carry: 0, eliteWave: -1,
  room: { kind: 'combat', reward: null, phase: 'intro', t: 0 }, fountain: null,
  waveDelay: 0, lastKillX: 640, lastKillY: 380,
  boons: [], stats: null, rerolls: 0, boonOffer: null, fountainsUsed: 0, tip: null,
  kills: 0, runTime: 0, runEmbers: 0, lastShotSlot: -1e9, nextId: 1,
  banner: null, toasts: [], deathT: 0, summary: null,
  god: false, hitboxes: false, bot: false, embers: 0,
  lab: null,                 // 0.97.26: set only by the Lab (?lab=1, 18b_lab.js); null in every normal run
  ambient: [],
  coop: null,                // HD-099: two heroes (13d_coop.js); null in every normal run
};
let fixedSeed = null;
{ const s = URLP.get('seed'); if (s !== null && s !== '' && Number.isFinite(+s)) fixedSeed = (+s) >>> 0; }

function clearRoomEntities() {
  G.clearReq = 0;
  G.enemies.length = 0; G.projectiles.length = 0; G.spawns.length = 0;
  G.hazards.length = 0; G.rings.length = 0; G.fires.length = 0; G.pickups.length = 0; G.ghosts.length = 0;
  G.corpses.length = 0; G.arrows.length = 0; G.runes.length = 0; G.firePools.length = 0; G.zones.length = 0; G.shafts = []; G.vents = null; G.planted = []; G.recalls = []; G.echoLines = []; G.fountain = null; G.shrine = null; G.forge = null;
  if (G.coop) coopClearRoom();   // HD-099
}

function newRun(seed) {
  G.seed = (seed !== undefined) ? (seed >>> 0) : (fixedSeed !== null ? fixedSeed : (Math.random() * 0xFFFFFFFF) >>> 0);
  G.rng = new RNG(G.seed);
  clearRoomEntities();
  G.particles.length = 0; G.texts.length = 0;
  G.time = 0; G.runTime = 0; G.kills = 0; G.bossDefeatT = -1; G.bossTime = 0; G.chamber = 1; G.combatCleared = 0; G.runEmbers = 0; G.emberFrac = 0; G.fountainsUsed = 0;
  G.biome = 0; G.biomeCleared = 0; G.bossesSlain = 0; G.bossTimes = [];
  G.tutorial = null;   // 0.97.60: startGame starts the first-run hints after this (17i)
  G.embersShrine = 0; G.embersKept = 0; G.embersLost = 0; G.embersPact = 0;
  G.boons = []; G.boonRej = {}; G.boonCd = {}; G.slotRej = {}; G.slotCd = {}; G.fortifyHp = 0; G.rerolls = CONFIG.run.startRerolls; G.boonOffer = null; G.summary = null; G.bonusMaxHp = 0;
  G.resumes = 0; G.lastShotSlot = -1e9; G.hitstop = 0; G.trauma = 0; G.hurtFlash = 0; G.deathT = 0; G.exit = null; G.banked = false;
  applyMeta();
  G.shards = upgradeTier('purse') * CONFIG.meta.purseShards; G.shardFlash = 0;   // 0.97.30: the Forge's currency (this run only)
  pactBeginRun();   // 0.97.23: the Pact's ranks for this run (all 0 = the plain game)
  G.rerolls = pr('scarce') ? 0 : CONFIG.run.startRerolls + upgradeTier('fortune');   // Scarce Gifts: no rerolls
  G.player = makePlayer();
  recalcStats();
  G.player.hp = G.player.maxHp; G.player.hpLag = G.player.maxHp;
  RunLog.begin();
  enterRoom({ kind: 'combat', reward: CONFIG.run.firstReward });
}

function makePlayer() {
  const P = CONFIG.player;
  return {
    x: 640, y: 620, px: 640, py: 620, vx: 0, vy: 0, kvx: 0, kvy: 0, r: P.radius,
    hp: P.maxHp, maxHp: P.maxHp, hpLag: P.maxHp, hpLagDelay: 0, aim: -Math.PI / 2,
    dash: null, dashCharges: CONFIG.dash.charges, maxDashCharges: CONFIG.dash.charges, dashRechargeT: 0,
    invulnT: 0, hurtT: 0, atk: null, comboT: 0, lastHit: -1, spec: null, specialCd: 0,
    dead: false, ghostT: 0,
  };
}

