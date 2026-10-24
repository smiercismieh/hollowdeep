// =====================================================================================
// §17l 0.97.63 (decision 013, HD-024): the text of every boon, combo and augment card, and how it is drawn.
// A card is a headline (what it does) and 1-3 value rows (label left, value right). [word|kw] marks a keyword: its status colour,
// a dotted underline and, on the pick screen, its rule on hover (CARD_GLOSS). A value given as [Common, Rare, Epic] follows the rarity
// (null = no row at that rarity); { crit: id } is the crit multiplier before -> after, from what is owned; a function is called (weapon words).
// Labels: 'Duration', 'Radius', 'Damage bonus' for a % bonus, 'Damage' for a flat number (Maciej's review, 2026-10-24).
// The numbers here must match the game: the regression check "card texts" compares them with each boon's desc() at every rarity.
// A new boon, combo or augment needs an entry here. Drawing only: nothing here touches G.
// =====================================================================================
const CARD_KW = { burn: '255,154,77', slow: '143,216,255', nova: '143,216,255', chain: '255,225,77', crit: '255,211,107', heal: '125,255,176', untouchable: '95,243,255' };
const CARD_GLOSS = {
  burn: ['Burn', 'Damage every 0.5 s while it lasts. Each fire source Burns on its own: the strongest deals full damage, every next one 50%, at most 4 count.'],
  slow: ['Slow', 'Slowed foes move and attack slower. At most 60%.'],
  nova: ['Frost nova', 'A burst of frost that slows every foe it reaches.'],
  chain: ['Chain lightning', 'Jumps from the foe to 2 more within 4 m, each for 50% of the damage.'],
  crit: ['Crit', 'A crit deals ×2 damage. Crit damage bonuses add up: +0.5 and +0.6 make ×3.1.'],
  heal: ['Heal', 'Restores HP, up to your max HP.'],
  untouchable: ['Untouchable', 'Nothing can damage you while it lasts. A dash makes you untouchable for its length.'],
};
const CARD_TEXT = {
  // --- Ember ---
  searing_edge: { head: 'Attacks apply [Burn|burn]', rows: [['[Burn|burn] per second', ['9', '14', '20']], ['Duration', '3 s']] },
  blazing_wake: { head: 'Dash leaves a fire trail', rows: [['[Burn|burn] per second', ['6', '10', '13']], ['Trail duration', '2 s']] },
  cinder_burst: { head: 'Special deals more damage and applies [Burn|burn]', rows: [['Damage bonus', ['+30%', '+48%', '+66%']], ['[Burn|burn] per second', '5']] },
  kindled_spirit: { head: 'More damage to [Burning|burn] foes', rows: [['Damage bonus', ['+19%', '+30%', '+42%']]] },
  // --- Rime ---
  frostbite: { head: 'Attacks [slow|slow] foes', rows: [['[Slow|slow]', ['25%', '40%', '55%']], ['Duration', '2 s']] },
  glacial_step: { head: 'Dash ends in a [frost nova|nova]', rows: [['[Slow|slow]', '40%'], ['Duration', ['2 s', '3 s', '4.5 s']]] },
  brittle: { head: '[Slowed|slow] foes take more damage', rows: [['Damage bonus', ['+15%', '+24%', '+33%']]] },
  hoarfrost: { head: 'Special [slows|slow] foes', rows: [['[Slow|slow]', '40%'], ['Duration', ['2.5 s', '4 s', '5.5 s']]] },
  ice_ward: { head: 'Take less damage', rows: [['Damage taken', ['−8%', '−12%', '−17%']]] },
  // --- Volt ---
  static_strike: { head: 'Attacks can set off [chain lightning|chain]', rows: [['Chance', ['20%', '32%', '44%']], ['Jumps to', '2 foes'], ['Damage per jump', '50%']] },
  overcharge: { head: 'Special recharges faster', rows: [['Cooldown', ['−25%', '−40%', '−55%']]] },
  dash_strike: { head: 'Dash damages foes you pass through', rows: [['Damage', ['15', '24', '33']]] },
  live_wire: { head: 'More [crit|crit] chance', rows: [['[Crit|crit] chance', ['+8%', '+12%', '+17%']]] },
  // --- Zephyr ---
  fleet_foot: { head: 'Move faster', rows: [['Move speed', ['+9%', '+14%', '+20%']]] },
  second_wind: { head: 'One more dash charge', rows: [['Dash charges', '+1'], ['Dash recharge', [null, '−8%', '−15%']]] },
  gale_force: { head: 'Attack faster', rows: [['Attack speed', ['+20%', '+32%', '+44%']]] },
  updraft: { head: 'Special refills a dash charge and speeds you up', rows: [['Dash charges', '+1'], ['Move speed', ['+25%', '+40%', '+55%']], ['Duration', '2 s']] },
  featherlight: { head: 'Dash goes further and keeps you [untouchable|untouchable] longer', rows: [['Dash distance', ['+25%', '+40%', '+55%']], ['[Untouchable|untouchable]', ['+0.06 s', '+0.1 s', '+0.13 s']]] },
  // --- Wraith ---
  vitality: { head: 'More max HP, [healed|heal] at once', rows: [['Max HP', ['+30', '+48', '+66']]] },
  bloodletting: { head: 'Kills [heal|heal] you', rows: [['[Heal|heal] per kill', ['1 HP', '2 HP', '3 HP']]] },
  heavy_hand: { head: 'Attacks deal more damage', rows: [['Damage bonus', ['+25%', '+40%', '+55%']]] },
  reaping: { head: 'Special deals more damage, its kills [heal|heal] you', rows: [['Damage bonus', ['+15%', '+24%', '+33%']], ['[Heal|heal] per kill', ['3 HP', '5 HP', '7 HP']]] },
  soul_drain: { head: 'Dash drains foes you pass through', rows: [['Damage', ['8', '13', '18']], ['[Heal|heal]', '+1 HP per foe'], ['At most', '3 per dash']] },
  last_stand: { head: 'More damage while low on HP', rows: [['Damage bonus', ['+30%', '+48%', '+66%']], ['Below', '35% HP']] },
  // --- Combos ---
  thermal_shock: { head: 'Damaging a [Burning|burn] and [slowed|slow] foe shatters it', rows: [['Damage', '25'], ['Radius', '1.5 m'], ['Per foe', 'once per 2 s']] },
  arc_furnace: { head: '[Crits|crit] and [chain lightning|chain] apply [Burn|burn]', rows: [['[Burn|burn] per second', '8']] },
  superconductor: { head: 'More [crits|crit] on [slowed|slow] foes, and [chain lightning|chain] [slows|slow]', rows: [['[Crit|crit] chance vs slowed', '+25%'], ['Lightning [slow|slow]', '40%']] },
  frozen_heart: { head: 'Taking damage sets off a [frost nova|nova]', rows: [['[Slow|slow] + knockback', '40%'], ['[Untouchable|untouchable]', '+0.4 s'], ['Cooldown', '4 s']] },
  slipstream: { head: 'Dash Strike deals more damage and refunds dash', rows: [['Damage bonus', '+50%'], ['Dash refund', '0.5 charge'], ['Refunds', 'once per dash']] },
  bloodrush: { head: 'Each kill speeds you up, stacking up to 5 times', rows: [['Attack speed', '+8% per stack'], ['Move speed', '+5% per stack'], ['Duration', '4 s']] },
  funeral_pyre: { head: '[Burning|burn] foes explode when they die', rows: [['Damage', '18'], ['Radius', '2 m'], ['The blast', 'sets foes [Burning|burn]']] },
  // --- Augments ---
  lingering_heat: { head: 'Searing Edge’s [Burn|burn] lasts longer', rows: [['Duration', '3 s → 5 s']] },
  wildfire: { head: 'When a foe dies, its Searing Edge [Burn|burn] spreads', rows: [['Spreads to', '2 foes'], ['Range', '3 m']] },
  long_embers: { head: 'Your fire trail lasts longer', rows: [['Duration', '2 s → 4 s']] },
  broad_trail: { head: 'Your fire trail is wider', rows: [['Width', '+60%']] },
  flare_step: { head: 'Dash bursts into flame where it starts', rows: [['Damage', '14'], ['Radius', '2 m'], ['Then', '[Burn|burn] like the trail']] },
  smoulder: { head: 'Your special’s [Burn|burn] is stronger', rows: [['[Burn|burn] per second', '5 → 10'], ['Duration', '5 s']] },
  firebrand: { head: 'Foes your special ignites spread [Burn|burn]', rows: [['Radius', '2.3 m']] },
  stoke: { head: 'Kindled Spirit grows with every extra [Burn|burn]', rows: [['Per Burn after the first', '+12%']] },
  fan_flames: { head: 'Attacks refresh every [Burn|burn] on the foe', rows: [['Refreshed to', 'at least 3 s']] },
  lingering_frost: { head: 'Frostbite’s [slow|slow] lasts longer', rows: [['Duration', '2 s → 4 s']] },
  rime_shards: { head: 'A [slowed|slow] foe bursts into ice when it dies', rows: [['Damage', '12'], ['Radius', '2.3 m'], ['Then', '[slows|slow] like Frostbite']] },
  cold_front: { head: 'Your [frost nova|nova] reaches further', rows: [['Radius', '+50%']] },
  shatterstep: { head: 'Your [frost nova|nova] deals damage', rows: [['Damage', '15'], ['To [slowed|slow] foes', '×2']] },
  permafrost: { head: 'Damaging a [slowed|slow] foe keeps it slowed', rows: [['For at least', '2 s more']] },
  fracture: { head: '[Crits|crit] on [slowed|slow] foes deal more', rows: [['[Crit|crit] vs [slowed|slow]', { crit: 'fracture' }]] },
  glacier_skin: { head: 'The first damage you take in each room is blocked', rows: [] },
  chill_aura: { head: 'Foes near you are [slowed|slow]', rows: [['[Slow|slow]', '25%'], ['Radius', '2.1 m']] },
  forked_bolt: { head: '[Chain lightning|chain] jumps to more foes', rows: [['Jumps to', '2 → 3 foes']] },
  surge: { head: 'Special sets off [chain lightning|chain]', rows: [['From', 'each foe it damages']] },
  discharge: { head: 'Starting your special releases a shock', rows: [['Damage', '15'], ['Radius', '2.8 m']] },
  feedback: { head: 'Kills shorten your special’s cooldown', rows: [['Per kill', '−0.5 s']] },
  static_trail: { head: 'Dash Strike sets off [chain lightning|chain]', rows: [['From', 'each foe it strikes']] },
  wide_arc: { head: 'Dash Strike reaches further sideways', rows: [['Beside your path', 'up to 0.6 m']] },
  high_voltage: { head: '[Crits|crit] deal more damage', rows: [['[Crit|crit] damage', { crit: 'high_voltage' }]] },
  spark_gap: { head: '[Crits|crit] set off [chain lightning|chain]', rows: [['From', 'attacks, special, dash']] },
  tailwind: { head: 'Move faster after a dash', rows: [['Move speed', '+30%'], ['Duration', '1.5 s']] },
  windrunner: { head: 'Moving without attacking powers your next attack', rows: [['After', '1 s of moving'], ['Damage bonus', '+40%']] },
  gust: { head: 'Each dash pushes nearby foes away', rows: [['Radius', '2.3 m from the start']] },
  catch_breath: { head: 'Spending your last dash charge refills the next one', rows: [['Refilled at once', '50%'], ['At most', 'every 6 s']] },
  crosswind: { head: 'Attacks knock foes back further', rows: [['Knockback', '+60%']] },
  rhythm: { head: 'Attack faster while you avoid damage', rows: [['Attack speed', '+20%'], ['After', '3 s without damage']] },
  phase_step: { head: 'Dashing through enemy shots destroys them', rows: [] },
  lightfoot: { head: 'Your first attack after a dash deals more', rows: [['Damage bonus', '+35%'], ['Within', '1 s of the dash']] },
  fortify: { head: 'Each chamber you clear gives max HP, [healed|heal]', rows: [['Max HP per chamber', '+4'], ['Up to', '+24']] },
  mend: { head: '[Heal|heal] slowly in a fight while you avoid damage', rows: [['[Heal|heal]', '1 HP every 2 s'], ['After', '4 s without damage']] },
  feast: { head: 'Kill [healing|heal] doubles while you are low', rows: [['Below', '50% HP']] },
  leech: { head: '[Crits|crit] [heal|heal] you', rows: [['Per crit', '1 HP']] },
  sunder: { head: 'Attacks go through shields and armour', rows: [['Armour stops', '50% less']] },
  shockwave: { head: () => WIKI_MODE ? 'Heavy attacks send out a shockwave' : G.weapon === 'bow' ? 'Fully charged shots send out a shockwave' : G.variant === 'maul' ? 'Full slams send out a shockwave' : 'Third combo swings send out a shockwave',   // 0.97.66: the Maul's heavy hit is the full slam
    rows: [['Damage', () => WIKI_MODE ? '50% of the heavy attack' : G.weapon === 'bow' ? '50% of the shot' : '50% of the swing'], ['Radius', '1.8 m around each foe']] },
  defiance: { head: 'Dropping low makes you [untouchable|untouchable]', rows: [['When you drop below', '35% HP'], ['[Untouchable|untouchable]', '1.5 s'], ['Per room', 'once']] },
  adrenaline: { head: 'Move and attack faster while low on HP', rows: [['Speed', '+25%'], ['Below', '35% HP']] },
  cold_snap: { head: 'Starting your special [slows|slow] foes around you', rows: [['Radius', '2.8 m'], ['[Slow|slow]', 'like Hoarfrost']] },
  glacial_edge: { head: 'Special deals more damage to [slowed|slow] foes', rows: [['Damage bonus', '+35%']] },
  cyclone: { head: 'Starting your special throws foes away', rows: [['Radius', '3 m']] },
  tailspin: { head: 'Attack faster while Updraft’s speed lasts', rows: [['Attack speed', '+25%']] },
  execution: { head: 'Special deals more damage to weakened foes', rows: [['Damage bonus', '+50%'], ['Below', '30% HP']] },
  grim_harvest: { head: 'Special kills shorten its cooldown', rows: [['Per kill', '−1 s']] },
  wraithwalk: { head: 'The first drain of a dash extends [untouchable|untouchable]', rows: [['[Untouchable|untouchable]', '+0.15 s']] },
  hollow_mark: { head: 'Drained foes take more damage from everything', rows: [['Damage bonus', '+20%'], ['Duration', '3 s']] },
};

// --- keywords on screen: the pick screen collects their boxes each frame (cardKwCollect) and shows the rule under the mouse ---------
let CARD_KWB = null;
function cardKwCollect(on) { CARD_KWB = on ? [] : null; }
function drawCardKwTip() {
  if (!CARD_KWB) return;
  const h = CARD_KWB.find(k => Input.mouseX >= k.x && Input.mouseX <= k.x + k.w && Input.mouseY >= k.y && Input.mouseY <= k.y + k.h);
  if (!h || !CARD_GLOSS[h.kw]) return;
  const [title, body] = CARD_GLOSS[h.kw], w = 300; ctx.font = `500 13px ${FONT_UI}`; const lines = wrapLines(body, w - 24), th = 40 + lines.length * 17;
  const bx = clamp(h.x + h.w / 2 - w / 2, 44, 1236 - w), by = h.y - th - 8 < 70 ? h.y + h.h + 8 : h.y - th - 8;
  roundRectPath(ctx, bx, by, w, th, 10); ctx.fillStyle = 'rgba(12,9,24,0.98)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${CARD_KW[h.kw]},0.7)`; ctx.stroke();
  text(title, bx + 12, by + 18, 15, `rgb(${CARD_KW[h.kw]})`, 'left', '700');
  lines.forEach((l, i) => text(l, bx + 12, by + 38 + i * 17, 13, COLORS.ui, 'left', '500'));
}

// --- the text: words with weight, colour and keyword; wrapped at spaces, never inside a keyword --------------------------------------
function cardSegs(str, size, base, wN = 500, wB = 700) {   // widths measured in the weight they are drawn in
  const out = [], re = /\*\*(.+?)\*\*|\[(.+?)\|(\w+)\]|([^*[]+)/g; let m;
  while ((m = re.exec(str))) {
    if (m[1]) out.push({ t: m[1], b: true, c: '#ffffff' });
    else if (m[2]) out.push({ t: m[2], b: true, c: `rgb(${CARD_KW[m[3]]})`, kw: m[3] });
    else out.push({ t: m[4], b: false, c: base });
  }
  const words = []; for (const s of out) s.t.split(/( +)/).forEach(w => { if (w) words.push({ ...s, t: w }); });
  return words.map(w => { ctx.font = `${w.b ? wB : wN} ${size}px ${FONT_UI}`; return { ...w, w: ctx.measureText(w.t).width, font: ctx.font }; });
}
const cardSp = t => /^ +$/.test(t), cardBrk = w => cardSp(w.t) && !w.kw;
function cardWrap(words, maxW) {
  const unitW = i => { let w = 0; for (let k = i; k < words.length && !cardBrk(words[k]); k++) w += words[k].w; return w; };
  const lines = [[]]; let cw = 0, prevSp = true;
  words.forEach((w, i) => {
    const sp = cardBrk(w), L = lines[lines.length - 1];
    if (!sp && prevSp && cw + unitW(i) > maxW && L.length) { lines.push([]); cw = 0; }
    prevSp = sp; if (sp && !lines[lines.length - 1].length) return; lines[lines.length - 1].push(w); cw += w.w;
  });
  return lines.map(l => { while (l.length && cardSp(l[l.length - 1].t)) l.pop(); return l; });
}
const cardLineW = l => l.reduce((a, w) => a + w.w, 0);
function cardDraw(lines, cx, y, lh, align = 'center') {
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  lines.forEach((l, j) => {
    let x = align === 'center' ? cx - cardLineW(l) / 2 : align === 'right' ? cx - cardLineW(l) : cx;
    for (const w of l) {
      ctx.font = w.font; ctx.fillStyle = w.c; ctx.fillText(w.t, x, y + j * lh);
      if (w.kw) {   // one dotted underline under the whole keyword (its spaces too)
        const yy = y + j * lh + Math.round(parseFloat(w.font.split(' ')[1]) * 0.5); ctx.save(); ctx.strokeStyle = w.c; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2; ctx.setLineDash([2, 2]);
        ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w.w, yy); ctx.stroke(); ctx.restore();
        if (CARD_KWB && !cardSp(w.t)) CARD_KWB.push({ x, y: y + j * lh - 11, w: w.w, h: 22, kw: w.kw });
      }
      x += w.w;
    }
  });
}

// --- the values: a rarity's text of one card; owned = shown for a boon you have (crit rows show the current multiplier) ------------
function cardCrit(v, owned) {
  const s = (typeof G !== 'undefined' && G.stats) || {}, base = CONFIG.player.critMult + (s.critBonus || 0) + (v.crit === 'fracture' ? (s.fractureBonus || 0) : 0);
  const add = v.crit === 'fracture' ? AG().fracture.critBonus : AG().highVoltage.critBonus;
  if (WIKI_MODE) return `×${num(CONFIG.player.critMult)} → ×${num(CONFIG.player.critMult + add)}`;
  return owned ? `×${num(base)}` : `×${num(base)} → ×${num(base + add)}`;
}
function cardVal(v, r, owned) {
  if (typeof v === 'function') v = v();
  if (Array.isArray(v)) v = v[Math.max(0, Math.min(r, 2))];
  if (v && typeof v === 'object') return cardCrit(v, owned);
  return v;
}
// key = a boon or augment id; r = rarity (0-2; combos and augments 0). Returns { head, rows: [[label, value, raw]] }.
function cardText(key, r = 0, owned = false) {
  const T = CARD_TEXT[key]; if (!T) return null;
  const head = typeof T.head === 'function' ? T.head() : T.head;
  const rows = T.rows.map(row => [row[0], cardVal(row[1], r, owned), row[1]]).filter(row => row[1] !== null && row[1] !== undefined);
  return { head, rows };
}
const cardStrip = s => String(s).replace(/\[([^|\]]+)\|\w+\]/g, '$1').replace(/\*\*/g, '');
function cardPlain(key, r = 0, owned = false) {   // one line of plain text (the Codex search, logs): "Headline. Label value, Label value."
  const t = cardText(key, r, owned); if (!t) return '';
  return cardStrip(t.head) + (t.rows.length ? '. ' + t.rows.map(([l, v]) => `${cardStrip(l)} ${cardStrip(v)}`).join(', ') : '') + '.';
}

// --- the pick card's body (17c drawCardFace): headline at y + 184, rows below it; from = the old rarity of an upgrade ----------------
// Layout (Maciej): the fullest card (2-line headline, 3 rows) leaves the side padding (28) below its last row. Returns the rows drawn.
const CARD_LAYOUT = { top: 184, headSize: 18, headLh: 24, rowGap: 34, rowLh: 30, labelSize: 15, valueSize: 17, pad: 28 };
function drawCardBody(key, r, from, rCol, x, y, W) {
  const L = CARD_LAYOUT, t = cardText(key, r); if (!t) return 0;
  const hl = cardWrap(cardSegs(t.head, L.headSize, '#f1edff', 600, 700), W - 40).slice(0, 2);
  cardDraw(hl, x + W / 2, y + L.top, L.headLh);
  let ry = y + L.top + (hl.length - 1) * L.headLh + L.rowGap;
  t.rows.slice(0, 3).forEach(([label, val, raw], i) => {
    if (i) { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 26, ry - L.rowLh / 2, W - 52, 1); }
    let V;
    const old = from !== null && from !== undefined && Array.isArray(raw) ? cardVal(raw, from) : null;
    if (old !== null && old !== val) V = [...cardSegs(String(old), L.valueSize, COLORS.uiDim, 700, 700), ...cardSegs('  →  ', L.valueSize, COLORS.uiDim, 700, 700), ...cardSegs(String(val), L.valueSize, rCol, 700, 700)];
    else V = cardSegs(String(val), L.valueSize, '#ffffff', 700, 700);
    cardDraw([cardSegs(label, L.labelSize, COLORS.uiDim)], x + L.pad, ry, 0, 'left');
    cardDraw([V], x + W - L.pad, ry, 0, 'right');
    ry += L.rowLh;
  });
  return Math.min(3, t.rows.length);
}
// does a card's text fit (regression check "card texts"): headline <= 2 lines, <= 3 rows, every row fits its width, nothing below the padding
function cardFits(key, r = 0, W = 300, H = 340) {
  const L = CARD_LAYOUT, t = cardText(key, r), bad = []; if (!t) return ['no text'];
  if (cardWrap(cardSegs(t.head, L.headSize, '#fff', 600, 700), W - 40).length > 2) bad.push('headline > 2 lines');
  if (t.rows.length > 3) bad.push('more than 3 rows');
  for (const [label, val] of t.rows) if (cardLineW(cardSegs(label, L.labelSize, '#fff')) + cardLineW(cardSegs(String(val), L.valueSize, '#fff', 700, 700)) + 14 > W - 2 * L.pad) bad.push(`row "${cardStrip(label)}" too wide`);
  const lastRow = L.top + (Math.min(2, cardWrap(cardSegs(t.head, L.headSize, '#fff', 600, 700), W - 40).length) - 1) * L.headLh + L.rowGap + (Math.min(3, t.rows.length) - 1) * L.rowLh;
  if (t.rows.length && lastRow + 9 > H - L.pad) bad.push('runs into the bottom');
  return bad;
}

// --- compact form for tooltips, the pause view and the Forge: headline, then "label  value" lines; returns the height ----------------
function drawCardBlock(key, r, x, y, w, opt = {}) {
  const t = cardText(key, r, !!opt.owned); if (!t) return 0;
  const hs = opt.size || 13, lh = hs + 4, measure = !!opt.measure;
  const hl = cardWrap(cardSegs(t.head, hs, opt.headColor || '#ffffff', 600, 700), w);
  if (!measure) cardDraw(hl, x, y, lh, 'left');
  let yy = y + hl.length * lh + 2;
  for (const [label, val, raw] of t.rows) {
    const old = opt.from !== undefined && opt.from !== null && Array.isArray(raw) ? cardVal(raw, opt.from) : null;   // a temper: old -> new
    const Ls = cardSegs(label, hs - 1, COLORS.uiDim), Vs = old !== null && old !== val
      ? [...cardSegs(`${old} → `, hs, COLORS.uiDim, 700, 700), ...cardSegs(String(val), hs, opt.newColor || '#ffffff', 700, 700)] : cardSegs(String(val), hs, '#ffffff', 700, 700);
    if (!measure) { cardDraw([Ls], x, yy, 0, 'left'); cardDraw([Vs], x + w, yy, 0, 'right'); }
    yy += lh;
  }
  return yy - y;
}
// one line for the pause view: "Headline · Label value · Label value", wrapped to w
function drawCardInline(key, r, x, y, w, size = 13, owned = true, measure = false) {
  const t = cardText(key, r, owned); if (!t) return 0;
  const sep = () => cardSegs('  ·  ', size, COLORS.uiDim);
  const words = [...cardSegs(t.head, size, '#ffffff', 600, 700)];
  for (const [l, v] of t.rows) words.push(...sep(), ...cardSegs(l + ' ', size, COLORS.uiDim), ...cardSegs(String(v), size, '#ffffff', 700, 700));
  const lines = cardWrap(words, w);
  if (!measure) cardDraw(lines, x, y, size + 4, 'left');
  return lines.length * (size + 4);
}
