// =====================================================================================
// §19 MAIN LOOP, state transitions, test hooks
// =====================================================================================
let lastT = 0, acc = 0, fpsAcc = 0, fpsFrames = 0, manualMode = false;

function startGame() {
  if (G.lab && G.state !== 'hub' && G.state !== 'title') { labRestart(); return; }
  if (G.week && G.state !== 'hub' && G.state !== 'title') { startWeekly(); return; }   // 0.97.36: another try at the week   // 0.97.26: Restart / Run again repeats the Lab stage or bench scene
  Sfx.init();
  G.hubConfirm = false;
  newRun();
  startTutorial();   // 0.97.60: first-run hints (17i)
  G.state = 'play'; acc = 0;
  Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9; Input.lmb = false;
}
function pauseGame() { if (G.state !== 'play') return; G.state = 'pause'; G.pauseAsk = null; Input.clear(); }
function resumeGame() {
  if (G.state !== 'pause') return;
  G.state = 'play'; acc = 0;
  Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9;
}
function togglePause() { if (G.state === 'play') pauseGame(); else if (G.state === 'pause') resumeGame(); }
function quitToTitle() {
  labLeave(); G.labOpen = false;
  G.state = 'title'; G.player = null;
  if (G.biome) { G.biome = 0; View.staticDirty = true; initAmbient(); }
  clearRoomEntities(); G.particles.length = 0; G.texts.length = 0; G.doors = [];
  G.banner = null; G.boonOffer = null; G.summary = null; G.fade = 0;
}

function tick(fdt) {
  if (!manualMode && G.state === 'boon' && G.bot) pickBoon(botBoonPick());
  if (G.boonOffer) G.boonOffer.t += fdt;
  if (!manualMode && (G.state === 'play' || G.state === 'dead' || G.state === 'complete')) {
    if (G.hitstop > 0) { G.hitstop -= fdt; G.clock += fdt; lastSteps = 0; }
    else {
      acc += fdt * G.timeScale;
      let n = 0;
      while (acc >= DT && n < CONFIG.sim.maxStepsPerFrame) { update(DT); acc -= DT; n++; }
      if (n >= CONFIG.sim.maxStepsPerFrame) acc = 0;
      lastSteps = n;
    }
    if (G.lab) labTick();   // 0.97.26: the bench moves on to its next scene (18b)
  }
  if (G.state !== 'pause') {
    G.trauma = Math.max(0, G.trauma - CONFIG.feel.shakeDecay * fdt);
    G.hurtFlash = Math.max(0, G.hurtFlash - fdt * 2.5);
    const p = G.player;
    if (p) {
      if (p.hpLagDelay > 0) p.hpLagDelay -= fdt;
      else p.hpLag = Math.max(p.hp, p.hpLag - Math.max(25, (p.hpLag - p.hp) * 3.5) * fdt);   // 0.97.60: eases out (was a flat 70 HP/s); drawing only
      if (p.hpLag < p.hp) p.hpLag = p.hp;
    }
    if (G.tip && G.state === 'play' && !G.banner && !G.toasts.length) G.tip.t += fdt;
    if (G.tutorial && G.state === 'play' && !G.banner) updateTutorial(fdt);   // 0.97.60 (17i)   // 0.97.19: waits for the room banner (0.97.20: and toasts)
    if (G.banner) { G.banner.t += fdt; if (G.banner.t > G.banner.dur) G.banner = null; }
    if (G.hubFlash) { G.hubFlash.t += fdt; if (G.hubFlash.t > 0.6) G.hubFlash = null; }
    for (const t of G.toasts) t.t += fdt;
    G.toasts = G.toasts.filter(t => t.t < t.dur);
    updateAmbient(fdt);
  }
}

function render(alpha) {
  if (View.staticDirty || !staticCanvas) buildStatic();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
  const s = View.scale * View.dpr;
  ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
  ctx.save();
  ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
  ctx.fillStyle = COLORS.stone; ctx.fillRect(0, 0, 1280, 720);
  UI.begin();
  if (G.state === 'title') {
    drawBackdrop(); ctx.drawImage(vignetteCanvas, 0, 0, 1280, 720); drawTitle();
  } else if (G.state === 'hub') {
    drawBackdrop(); ctx.drawImage(vignetteCanvas, 0, 0, 1280, 720); drawHub();
  } else {
    let sx = 0, sy = 0;
    if (opt('shake') && G.trauma > 0 && G.state !== 'pause') {
      const m = CONFIG.feel.shakeMax * G.trauma * G.trauma;
      sx = fxRand(-m, m); sy = fxRand(-m, m);
    }
    ctx.save(); ctx.translate(sx, sy);
    drawWorld(alpha);
    drawDashMark(alpha);   // 0.97.60 (17j): dash charges under the feet while one is missing
    ctx.restore();
    if (G.state === 'play' || G.state === 'pause' || G.state === 'boon' || G.state === 'forge') drawHUD();
    if (G.coop && G.state === 'play') drawCoopWait();   // HD-099 (17o)
    if (G.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${G.fade})`; ctx.fillRect(0, 0, 1280, 720); }
    if (G.state === 'boon') drawBoonPick();
    if (G.state === 'forge') drawForgeScreen();   // 0.97.30 (17f)
    if (G.state === 'pause') drawPause();
    if (G.state === 'dead' || G.state === 'complete') drawSummary();
  }
  if (G.state === 'play') { drawTutorial(alpha); drawTip(); drawBanner(); }   // not over the pause menu (0.97.19: the tip panel under the banner)
  const menu = G.state === 'title' || G.state === 'hub' || G.state === 'pause';
  if (G.settingsOpen && menu) drawSettings();
  else G.settingsOpen = false;
  if (G.controlsOpen && menu) drawControls();   // 0.97.58 (17i)
  else { G.controlsOpen = false; G.rebind = null; }
  if (G.state !== 'dead' && G.state !== 'complete' && G.state !== 'boon' && G.state !== 'forge') drawToasts();
  if (DEBUG && G.state !== 'title') drawDebug();
  drawCursor();
  ctx.restore();
}

// 0.97.24 (Maciej: a drop from 240 to 120 is what the eye catches): Settings > Frame cap draws every n-th screen
// refresh, n = round(refresh / cap), so frames stay evenly paced (a cap that is not a divisor would judder).
let rafLast = 0, capSkip = 0, hzCache = 0, hzAt = 0;
const rafIv = [];
function screenHz() {   // median interval between animation frames (all of them, drawn or skipped)
  if (rafIv.length < 30) return 0;
  if (AT - hzAt > 1 || !hzCache) { const s = rafIv.slice().sort((a, b) => a - b); hzCache = Math.round(1000 / s[s.length >> 1]); hzAt = AT; }
  return hzCache;
}
function capDivisor() { const cap = opt('fpsCap'), hz = screenHz(); return cap && hz ? Math.max(1, Math.round(hz / cap)) : 1; }
function frame(now) {
  requestAnimationFrame(frame);
  const iv = now - rafLast; rafLast = now;
  if (iv > 0 && iv < 100) { rafIv.push(iv); if (rafIv.length > 120) rafIv.shift(); }
  const nCap = capDivisor();
  if (nCap > 1 && !manualMode) { if (++capSkip < nCap) return; capSkip = 0; }
  const rawMs = now - lastT, wasPlay = G.state === 'play';   // 0.97.17: unclamped frame interval for the run log
  let fdt = (now - lastT) / 1000; lastT = now;
  if (!(fdt > 0)) fdt = 0;
  if (fdt > CONFIG.sim.maxFrameDt) fdt = CONFIG.sim.maxFrameDt;
  AT += fdt;
  fpsAcc += fdt; fpsFrames++;
  if (fpsAcc >= 0.5) { fps = fpsFrames / fpsAcc; fpsAcc = 0; fpsFrames = 0; }
  const c0 = performance.now();
  tick(fdt);
  const c1 = performance.now();
  render(clamp(acc / DT, 0, 1));
  if (wasPlay && G.state === 'play' && !manualMode) RunLog.perfFrame(rawMs, performance.now() - c0, c1 - c0);   // 0.97.24: + the tick's share   // 0.97.17: frame times per room (only while playing)
}

// ---- boot ---- (the wiki build boots itself: src/wiki/wiki.js)
if (!WIKI_MODE) {
  Save.load();
  Pact.load();   // 0.97.23: own storage key (07d)
  if (Suspend.has()) { RunLog.recoverKey(CONFIG.lab.logKey); G.suspendAsk = true; }   // 0.97.46: a run to resume: its log stays open (07f), the title asks
  else RunLog.recover();   // a run left unfinished last time (tab closed) is filed as 'quit'
  G.arena = buildArena(new RNG(7));
  initAmbient();
  requestAnimationFrame(t => { lastT = t; frame(t); });
}

// ---- test hooks (used by the headless smoke test; harmless for players) ----
window.HD = {
  G, CONFIG, DT, ENEMY_DEFS,
  start: startGame, newRun, killAll, quitToTitle, pause: pauseGame, resume: resumeGame,
  setBot(b, reaction) { G.bot = !!b; if (reaction !== undefined) Bot.reaction = reaction; }, setPersona(o) { return Bot.setPersona(o); }, BOT_PERSONAS, setGod(b) { G.god = !!b; },
  setManual(b) { manualMode = !!b; }, screenHz, capDivisor, rafIv, resetHz() { hzCache = 0; },        // stop rAF from advancing the simulation
  step(n = 1) { for (let i = 0; i < n; i++) update(DT); },
  spawn(type) { if (type === 'swarmer') queuePack(0); else queueSpawn(type, 0); },
  pickBoon, rerollBoons, skipBoons, openBoonPick, BOONS,
  weekInfo, startWeekly, Week, weekRecordRun, isoWeekUTC,   // 0.97.36
  Suspend, SUSPEND_KEYS, noLeaveGuard(b) { HD_NO_LEAVE_GUARD.on = !!b; }, runInProgress,   // 0.97.46 (07f)
  goalRows, goalBest, nextGoal,   // 0.97.33-34
  openForge, closeForge, buyWare, rollForgeStock, shardsForClear, enterRoom,   // 0.97.30
  forgeWareText, forgeWareValid, emberDropValue, AUG_BY_ID, BOON_BY_ID,   // 0.97.40
  weaponBest, pactRecordText,   // 0.97.41
  Save, buyUpgrade, setWeapon, goHub, abandonRun, applyMeta, UPGRADES, Bot, UI, banishCard, upgradeOpen, pactBestWon,   // 0.97.29
  Pact, PACT, setPactRank, clearPact, pactLevel, pactUnlocked, RunLog,
  Lab, LAB_ON, LAB_STAGES, labStart, labBench, labTick, labRunsFor, labStageRoom, labReplayBuild, startGame,   // 0.97.26
  coopStart, withHero, heroBody, eachHero, foeHero, Net, NS, netHost, netGuest, netHostStart, netInput, CoopUI,   // HD-099 (13d)
  renderOnce() { render(1); },
};
