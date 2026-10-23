// --- 0.97.33 (night decision 004): the result card, a few lines of text to paste to friends ----------------------
// Built from the summary, the build and the run log (boss fights). Pure reading: no RNG, no save. The code at the end is a
// short checksum of the lines (it catches typos, not cheats: everything is offline, see decision 004).
const BOSS_SHORT = { warden: 'Warden', kiln: 'Kiln', thorn: 'Thornmother', king: 'King' };
function resultHash(s) { let h = 0x811c9dc5; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; } return h.toString(36).toUpperCase().padStart(6, '0').slice(-6); }
function resultCard(sm) {
  sm = sm || G.summary; if (!sm) return '';
  const W = (WEAPON_NAMES[sm.weapon] || sm.weapon) + (sm.variant && VARIANT_BY_ID[sm.variant] ? ` · ${VARIANT_BY_ID[sm.variant].name}` : '');
  const ranks = PACT.filter(m => (G.pact || {})[m.id]).map(m => `${m.name} ${ROMAN[G.pact[m.id]]}`).join(', ');
  const L = [];
  if (G.week) L.push(`WEEKLY ${G.week.id} · code ${G.week.code} · try ${G.weekTry || 1}`);   // 0.97.36
  L.push(`Hollowdeep v${VERSION} · ${W} · Pact ${sm.pactLevel || 0}${ranks ? ` (${ranks})` : ''}`);
  const where = sm.victory ? 'VICTORY' : sm.bossReached ? `fell to ${sm.bossName}` : `fell in ${sm.biomeName}`;
  L.push(`${where} · ${fmtTime(sm.time)} · ${sm.chambers} / ${TOTAL_CHAMBERS} chambers · ${sm.kills} foes · seed ${sm.seed}${G.resumes ? ` · resumed ×${G.resumes}` : ''}`);   // 0.97.46
  // boss fights from the run log: time and damage taken
  let log = null; try { const runs = RunLog.load(); log = runs.length ? runs[runs.length - 1] : null; } catch (e) { log = null; }
  if (log && log.seed === sm.seed && log.rooms) {
    const fights = log.rooms.filter(r => r.kind === 'boss' && r.fight && BOSS_SHORT[r.fight.who]);
    if (fights.length) L.push('Bosses: ' + fights.map((r, i) => `${BOSS_SHORT[r.fight.who]} ${sm.bossTimes[i] ? fmtTime(sm.bossTimes[i]) : '—'} (${r.dmg ? r.dmg + ' dmg' : 'untouched'})`).join(' · '));
    const taken = log.rooms.reduce((a, r) => a + (r.dmg || 0), 0); L.push(`Damage taken ${taken} · max HP ${G.player ? G.player.maxHp : '?'}`);
  }
  const R = CONFIG.boons.rarities, nm = b => `${BOON_BY_ID[b.id].name} (${R[b.rarity].name}${(b.augs || []).length ? `, ${b.augs.length} aug` : ''})`;
  const slot = s => { const b = sm.boons.find(o => BOON_BY_ID[o.id].slot === s && !BOON_BY_ID[o.id].combo); return b ? nm(b) : '—'; };
  L.push(`Attack: ${slot('Attack')} · Special: ${slot('Special')} · Dash: ${slot('Dash')}`);
  const rest = sm.boons.filter(b => !CONFIG.boons.slots.includes(BOON_BY_ID[b.id].slot) || BOON_BY_ID[b.id].combo);
  if (rest.length) L.push('Also: ' + rest.map(nm).join(', '));
  L.push(`code ${resultHash(L.join('\n'))}`);
  return L.join('\n');
}
// copy to the clipboard; a page opened from a file may refuse it, then a text box with the card selected (Esc / click to close)
function copyResult() {
  const t = resultCard(); if (!t) return;
  if (RunLog.cur) RunLog.ev('resultCopied'); else RunLog.evDone('resultCopied');   // 0.97.57 (#125): the run is usually filed already
  const say = m => { G.resultMsg = { m, t: G.clock }; };   // the summary screen shows no toasts: a line under the button
  const done = () => { say('Copied: paste it to your friends'); Sfx.play('ui'); };
  const box = () => {
    let ta = document.getElementById('hdResult');
    if (!ta) { ta = document.createElement('textarea'); ta.id = 'hdResult'; ta.readOnly = true; Object.assign(ta.style, { position: 'fixed', left: '50%', top: '50%', transform: 'translate(-50%,-50%)', width: '640px', height: '200px', zIndex: 10, font: '13px monospace', background: '#120d22', color: '#e9fdff', border: '2px solid #5ff3ff', padding: '10px' }); ta.addEventListener('blur', () => ta.remove()); ta.addEventListener('keydown', e => { if (e.key === 'Escape') ta.remove(); }); document.body.appendChild(ta); }
    ta.value = t; ta.focus(); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    say(ok ? 'Copied (also shown: Esc to close)' : 'Select all and copy (Ctrl+C), Esc to close');
  };
  try { if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, box); else box(); } catch (e) { box(); }
}
