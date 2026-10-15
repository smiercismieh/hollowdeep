// =====================================================================================
// §07e THE WEEKLY DESCENT (0.97.36, night decision 004): one shared run a week, for comparing with friends
// =====================================================================================
// Everyone with the same build and ruleset gets the same week: seed, weapon (base, no variant) and a hand-checked Pact set
// (CONFIG.week.pacts), no hub upgrades, no Embers, no records outside its own key. The week is UTC (friends in other zones match).
// Rooms, doors, waves and boon offers draw from their own streams, reseeded per room / per offer from the week seed, so one
// player's extra crit or reroll does not shift the next room for the other (combat stays on G.rng). Outside a weekly run
// (G.week null) every hook here is a pass-through: the plain game and the Pact 0 replay are untouched.
function fnv1a(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h >>> 0; }
function isoWeekUTC(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const day = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - day);
  const y = t.getUTCFullYear(), w = Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7);
  return { y, w };
}
function weekInfo(date) {
  const C = CONFIG.week, { y, w } = isoWeekUTC(date || new Date()), id = `${y}-W${String(w).padStart(2, '0')}`;
  const seed = fnv1a(`hollowdeep|${id}|${C.ruleset}`);
  const pact = Object.assign({}, C.pacts[seed % C.pacts.length]), weapon = PACT_WEAPONS[(seed >>> 8) % PACT_WEAPONS.length];
  const now = date || new Date(), dow = now.getUTCDay() || 7, daysLeft = 8 - dow;
  return { id, seed, pact, lv: pactLevelOf(pact), weapon, code: seed.toString(36).toUpperCase().padStart(6, '0').slice(-6), daysLeft, ruleset: C.ruleset };
}
const Week = {
  data: null,
  load() { let o = null; try { o = JSON.parse(localStorage.getItem(CONFIG.week.key) || 'null'); } catch (e) { o = null; } this.data = o && typeof o === 'object' ? o : {}; },
  write() { if (WIKI_MODE) return; try { localStorage.setItem(CONFIG.week.key, JSON.stringify(this.data)); } catch (e) { /* blocked */ } },
  of(id) { if (!this.data) this.load(); return this.data[id] || null; },
};
// a result: victory beats death, then deeper, then faster
const weekScore = r => (r.win ? 1e7 : 0) + r.depth * 1e4 - Math.min(9999, r.time);
function weekRecordRun(victory) {
  if (!G.week || G.bot || G.god || WIKI_MODE) return;
  if (!Week.data) Week.load();
  const id = G.week.id, rec = Week.data[id] || (Week.data[id] = { tries: 0, v: VERSION, ruleset: G.week.ruleset });
  const r = { win: !!victory, depth: victory ? TOTAL_DEPTH : G.combatCleared + G.bossesSlain, time: +G.runTime.toFixed(1), try: rec.tries + 1, date: new Date().toISOString() };
  if (G.resumes) r.resumes = G.resumes;   // 0.97.46: the run was resumed after a closed tab (07f)
  rec.tries++;
  if (!rec.first) rec.first = r;
  G.weekBest = !rec.best || weekScore(r) > weekScore(rec.best);
  if (G.weekBest) rec.best = r;
  G.weekTry = rec.tries;
  Week.write();
}
// streams: G.ws.map / G.ws.waves reseeded when a room is entered, offers per offer number
function weekRoom() { if (!G.week) return; const k = `${G.biome}|${G.combatCleared}|${G.room ? G.room.kind : ''}`; G.ws = { map: new RNG(fnv1a(`${G.week.seed}|map|${k}`)), waves: new RNG(fnv1a(`${G.week.seed}|waves|${k}`)) }; }
function withWs(name, fn) {
  if (!G.week || !G.ws || !G.ws[name]) return fn();
  const keep = G.rng; G.rng = G.ws[name];
  try { return fn(); } finally { G.rng = keep; }
}
function withOffer(fn) {
  if (!G.week) return fn();
  G.offerN = (G.offerN || 0) + 1;
  const keep = G.rng; G.rng = new RNG(fnv1a(`${G.week.seed}|offer|${G.offerN}`));
  try { return fn(); } finally { G.rng = keep; }
}
function startWeekly() {
  if (!pactUnlocked()) { Sfx.play('block'); return; }
  const W = weekInfo();
  Sfx.init(); G.hubConfirm = false; G.weekOpen = false; G.pactOpen = false;
  G.week = W; G.offerN = 0;
  const keepU = Save.data.upgrades; Save.data.upgrades = {};   // no hub upgrades in the weekly run (read only by newRun)
  try { newRun(W.seed); } finally { Save.data.upgrades = keepU; }
  G.state = 'play';
  Input.attackAt = -1e9; Input.specialAt = -1e9; Input.dashAt = -1e9; Input.lmb = false;
}
// hub: the weekly panel (modal)
function drawWeekScreen() {
  const W = weekInfo(), rec = Week.of(W.id), x0 = 290, y0 = 120, w = 700, h = 440;
  UI.buttons.length = 0;
  ctx.fillStyle = 'rgba(4,2,10,0.82)'; ctx.fillRect(0, 0, 1280, 720);
  roundRectPath(ctx, x0, y0, w, h, 16); ctx.fillStyle = 'rgba(14,12,30,0.98)'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(159,212,255,0.6)'; ctx.stroke();
  titleText('THE WEEKLY DESCENT', x0 + 30, y0 + 46, 28, '#e6f3ff', 'left');
  text(`${W.id} · code ${W.code} · a new one in ${W.daysLeft} day${W.daysLeft === 1 ? '' : 's'} (Monday, UTC)`, x0 + 30, y0 + 74, 13, COLORS.uiDim, 'left', '600');
  const line = (k, v, y, col) => { text(k, x0 + 30, y, 12, '#9fd4ff', 'left', '800'); fitText(v, x0 + 160, y, w - 190, 14, col || '#ffffff', 'left', '700'); };
  line('WEAPON', WEAPON_NAMES[W.weapon] + ' (base)', y0 + 118);
  line('PACT ' + W.lv, pactSummaryLine(W.pact), y0 + 148, '#ffb8ad');
  line('RULES', 'No hub upgrades, no variants, no Embers. Same seed for everyone on this build.', y0 + 178, COLORS.ui);
  const fmt = r => r ? `${r.win ? 'VICTORY' : 'depth ' + r.depth + ' / ' + TOTAL_DEPTH} · ${fmtTime(r.time)} · try ${r.try}` : '—';
  line('FIRST TRY', fmt(rec && rec.first), y0 + 222);
  line('BEST', fmt(rec && rec.best), y0 + 252);
  text(rec ? `${rec.tries} tr${rec.tries === 1 ? 'y' : 'ies'} this week` : 'Not tried yet this week', x0 + 160, y0 + 280, 12, COLORS.uiDim, 'left', '600');
  wrapLines('Compare with friends by first try (fair for short evenings) and by best. The result card (Copy result) names the week and its code.', w - 60).forEach((l, i) => text(l, x0 + 30, y0 + 318 + i * 16, 12, COLORS.uiDim, 'left', '500'));
  UI.button('weekBack', x0 + 30, y0 + h - 70, 200, 46, 'Back', () => { G.weekOpen = false; Sfx.play('ui'); });
  UI.button('weekGo', x0 + w - 250, y0 + h - 70, 220, 46, 'Descend', startWeekly, true);
}
