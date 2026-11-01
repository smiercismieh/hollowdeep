// Prototype (HD-024): readable boon cards. A friend watching a stream found the cards hard to read: a lot of text that runs together.
// Built on the real game (python prototypes/archive/cards-text.py <out.html>, which pastes 17c's drawCardFace in as drawCardFaceProto).
// Variants: 0 = today; 1 = shorter text (numbers bold, rules out of the text); 2 = a one-line headline + value rows;
// 3 = as 2, with keywords in their status colour. Icon: obsidian + family ring (B, Maciej 2026-10-24). Toolbar: variant, flavour, card set; H hides it.
(() => {
  const PV = window.PV = { v: '3', flavor: false, set: 0 };
  window.flavorOn = () => PV.v === '0' || PV.flavor;
  // keyword colours (variant 3): one colour per status, the same everywhere
  const KW = { burn: '255,154,77', slow: '143,216,255', chain: '255,225,77', crit: '255,211,107', heal: '125,255,176', untouchable: '95,243,255', nova: '143,216,255' };
  // text per card: v1 = shorter prose (**bold**), head = the headline ([word|kw] marks a keyword), rows = [label, value], up = [label, from, to]
  const TX = {
    static_strike: { v1: 'Attacks have a **20%** chance to set off chain lightning: **2** jumps, **50%** damage.', head: 'Attacks can set off [chain lightning|chain]', rows: [['Chance', '20%'], ['Jumps to', '2 foes'], ['Damage', '50%']] },
    soul_drain: { v1: 'Dash drains foes you pass through: **12.8** damage and **+1 HP** each, up to **3** per dash.', head: 'Dash drains foes you pass through', rows: [['Damage', '12.8'], ['Heal', '[+1 HP|heal] per foe'], ['At most', '3 per dash']] },
    thermal_shock: { v1: 'Damaging a Burning, slowed foe shatters it: **25** damage within **1.5 m**. Once per **2 s** per foe.', head: 'Damaging a [Burning|burn], [slowed|slow] foe shatters it', rows: [['Damage', '25 within 1.5 m'], ['Per foe', 'once per 2 s']] },
    searing_edge: { v1: 'Attacks apply Burn: **9 → 14.4** per second for **3 s**.', head: 'Attacks apply [Burn|burn]', rows: [['Lasts', '3 s']], up: ['Burn per second', '9', '14.4'] },
    fortify: { v1: 'Each chamber you clear: **+4** max HP (healed), up to **+24**.', head: 'Each chamber you clear raises max HP', rows: [['Per chamber', '+4 max HP, [healed|heal]'], ['Up to', '+24']] },
    frozen_heart: { v1: 'Taking damage sets off a frost nova: slows foes by **40%** and knocks them back, **+0.4 s** untouchable. Once per **4 s**.', head: 'Taking damage sets off a [frost nova|nova]', rows: [['Slow + knockback', '40%'], ['[Untouchable|untouchable]', '+0.4 s'], ['Cooldown', '4 s']] },
    blazing_wake: { v1: 'Dash leaves a fire trail for **2 s**: Burn **6** per second.', head: 'Dash leaves a fire trail', rows: [['[Burn|burn] per second', '6'], ['Trail lasts', '2 s']] },
    glacial_step: { v1: 'Dash ends in a frost nova: slows nearby foes by **40%** for **4.4 s**.', head: 'Dash ends in a [frost nova|nova]', rows: [['[Slow|slow]', '40%'], ['Lasts', '4.4 s']] },
    kindled_spirit: { v1: '**+19%** damage to Burning foes.', head: 'More damage to [Burning|burn] foes', rows: [['Damage', '+19%']] },
  };
  const SETS = [
    [{ id: 'static_strike', rarity: 0, mult: 1, replaces: 'searing_edge', carry: ['wildfire'] }, { id: 'soul_drain', rarity: 1, mult: 1.6 }, { id: 'thermal_shock', rarity: 3, mult: 1 }],
    [{ id: 'searing_edge', rarity: 1, mult: 1.6, upgrade: 0 }, { id: 'vitality', rarity: 0, mult: 1, aug: 'AUG' }, { id: 'frozen_heart', rarity: 3, mult: 1 }],
    [{ id: 'blazing_wake', rarity: 0, mult: 1 }, { id: 'glacial_step', rarity: 2, mult: 2.2 }, { id: 'kindled_spirit', rarity: 0, mult: 1 }],
  ];

  // --- a small text renderer: **bold**, [word|kw]; wraps and centres -------------------------------------------------------
  function segs(str, size, base) {
    const out = []; const re = /\*\*(.+?)\*\*|\[(.+?)\|(\w+)\]|([^*[]+)/g; let m;
    while ((m = re.exec(str))) {
      if (m[1]) out.push({ t: m[1], b: true, c: '#ffffff' });
      else if (m[2]) out.push({ t: m[2], b: true, c: PV.v === '3' ? `rgb(${KW[m[3]]})` : '#ffffff', kw: m[3] });
      else out.push({ t: m[4], b: false, c: base });
    }
    const words = []; for (const s of out) s.t.split(/( +)/).forEach(w => { if (w) words.push({ ...s, t: w }); });
    return words.map(w => { ctx.font = `${w.b ? 700 : 500} ${size}px ${FONT_UI}`; return { ...w, w: ctx.measureText(w.t).width, font: ctx.font }; });
  }
  const unitW = (ws, i) => { let w = 0; for (let k = i; k < ws.length && !/^ +$/.test(ws[k].t); k++) w += ws[k].w; return w; };
  function wrapSegs(words, maxW) {
    const lines = [[]]; let cw = 0;
    let prevSp = true;
    for (const w of words) {   // a break only at a space: "1.5 m" + "." stay together
      const sp = /^ +$/.test(w.t), L = lines[lines.length - 1];
      if (!sp && prevSp && cw + unitW(words, words.indexOf(w)) > maxW && L.length) { lines.push([]); cw = 0; }
      prevSp = sp; if (sp && !lines[lines.length - 1].length) continue; lines[lines.length - 1].push(w); cw += w.w;
    }
    return lines.map(l => { while (l.length && /^ +$/.test(l[l.length - 1].t)) l.pop(); return l; });
  }
  function drawSegs(lines, cx, y, lh, align = 'center') {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    lines.forEach((l, j) => { const tw = l.reduce((a, w) => a + w.w, 0); let x = align === 'center' ? cx - tw / 2 : align === 'right' ? cx - tw : cx;
      for (const w of l) {
        ctx.font = w.font; ctx.fillStyle = w.c; ctx.fillText(w.t, x, y + j * lh);
        if (w.kw && PV.v === '3' && GLOSS[w.kw] && !/^ +$/.test(w.t)) {   // a keyword: dotted underline, hover shows its rule
          const yy = y + j * lh + 9; ctx.save(); ctx.strokeStyle = w.c; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2; ctx.setLineDash([2, 2]);
          ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w.w, yy); ctx.stroke(); ctx.restore();
          KWB.push({ x, y: y + j * lh - 11, w: w.w, h: 22, kw: w.kw });
        }
        x += w.w;
      } });
  }
  // --- the keyword glossary (decision 013): the rules that used to sit in brackets on the cards ----------------------------------
  const GLOSS = {
    burn: ['Burn', 'Damage every 0.5 s while it lasts. Each fire source Burns on its own: the strongest deals full damage, every next one 50%, at most 4 count.'],
    slow: ['Slow', 'Slowed foes move and attack slower. At most 60%.'],
    chain: ['Chain lightning', 'Jumps from the foe to 2 more within 4 m, each for 50% of the damage.'],
    crit: ['Crit', 'A crit deals ×2 damage. Crit damage bonuses add up: +0.5 and +0.6 make ×3.1.'],
    heal: ['Heal', 'Restores HP, up to your max HP.'],
    untouchable: ['Untouchable', 'Nothing can damage you while it lasts. A dash makes you untouchable for its length.'],
    nova: ['Frost nova', 'A burst of frost around you that slows every foe it reaches.'],
  };
  const KWB = [];
  const oldPick = drawBoonPick;
  drawBoonPick = function () {
    KWB.length = 0; oldPick();
    const h = KWB.find(k => Input.mouseX >= k.x && Input.mouseX <= k.x + k.w && Input.mouseY >= k.y && Input.mouseY <= k.y + k.h);
    if (!h) return;
    const [title, body] = GLOSS[h.kw], w = 300; ctx.font = `500 13px ${FONT_UI}`; const lines = wrapLines(body, w - 24), th = 40 + lines.length * 17;
    const bx = clamp(h.x + h.w / 2 - w / 2, 44, 1236 - w), by = h.y - th - 8 < 70 ? h.y + h.h + 8 : h.y - th - 8;
    roundRectPath(ctx, bx, by, w, th, 10); ctx.fillStyle = 'rgba(12,9,24,0.98)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = `rgba(${KW[h.kw]},0.7)`; ctx.stroke(); text(title, bx + 12, by + 18, 15, `rgb(${KW[h.kw]})`, 'left', '700');
    lines.forEach((l, i) => text(l, bx + 12, by + 38 + i * 17, 13, COLORS.ui, 'left', '500'));
  };
  // --- the body of a card in variants 1-3 -------------------------------------------------------------------------------
  window.cardBody = (c, b, A, up, x, y, W, H, R, R0) => {
    const T = TX[A ? A.id : b.id]; if (!T) return false;
    const top = y + 174;
    if (PV.v === '1') { drawSegs(wrapSegs(segs(T.v1, 15, CARD_BODY), W - 48), x + W / 2, top + 4, 21); return true; }
    const hl = wrapSegs(segs(T.head, 17, '#f1edff'), W - 40).slice(0, 2);
    ctx.save(); drawSegs(hl.map(l => l.map(w => ({ ...w, font: w.font.replace(/^500/, '600') }))), x + W / 2, top, 22); ctx.restore();
    let ry = top + hl.length * 22 + 16;
    const rows = (up && T.up ? [['UP']] : []).concat(T.rows);
    rows.forEach((r, i) => {
      if (i) { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 26, ry - 14, W - 52, 1); }
      if (r[0] === 'UP') {
        const [lab, from, to] = T.up;
        drawSegs([segs(lab, 14, COLORS.uiDim)], x + 28, ry, 0, 'left');
        const v = [...segs(from, 16, COLORS.uiDim), ...segs('  →  ', 16, COLORS.uiDim), ...segs(`**${to}**`, 16, R.color).map(w => ({ ...w, c: R.color }))];
        drawSegs([v], x + W - 28, ry, 0, 'right');
      } else {
        drawSegs([segs(r[0], 14, COLORS.uiDim)], x + 28, ry, 0, 'left');
        drawSegs([segs(r[1], 16, '#ffffff').map(w => ({ ...w, font: w.font.replace(/^500/, '700') }))], x + W - 28, ry, 0, 'right');
      }
      ry += 27;
    });
    return true;
  };

  // --- the icon: obsidian + family ring (B) -----------------------------------------------------------------------------
  drawBoonIconFam = function (id, x, y, size) {
    const b = BOON_BY_ID[id], rgb = FAMILIES[b.fam].rgb, rgb2 = b.fam2 ? FAMILIES[b.fam2].rgb : null;
    obsidianIcon(x - size / 2, y - size / 2, size, rgb, true, boonPainter(id, size), false, rgb2);
    const R = size / 2 + 3; ctx.lineWidth = Math.max(2, size * 0.045);
    if (rgb2) { ctx.beginPath(); ctx.arc(x, y, R, Math.PI / 2, Math.PI * 1.5); ctx.strokeStyle = `rgb(${rgb})`; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = `rgb(${rgb2})`; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.stroke(); }
  };
  __FACE__
  drawCardFace = drawCardFaceProto;
  const oldReplaceNote = drawReplaceNote;   // variants 1-3: the banner above the card already names what it replaces; keep only the augments line
  drawReplaceNote = function (c, x, y, W, H) {
    if (PV.v === '0') return oldReplaceNote(c, x, y, W, H);
    const old = G.boons.find(q => q.id === c.replaces); if (!old) return;
    const k = (c.carry || []).length, n = (old.augs || []).length;
    if (k) drawSubLine([{ t: 'Keeps ' + k + ' augment' + (k > 1 ? 's' : '') + ': ', w: '500' }, { t: c.carry.map(id => AUG_BY_ID[id].name).join(', '), c: '#ffffff', w: '700' }], x + W / 2, y + H - 22, W - 36, 12, COLORS.uiDim);
    else if (n) fitText(`Its ${n} augment${n > 1 ? 's go' : ' goes'} with it`, x + W / 2, y + H - 22, W - 36, 12, COLORS.uiDim, 'center', '500');
  };

  function scene() {
    HD.setManual(true); const G = HD.G; HD.setWeapon('blade'); HD.newRun(44); HD.setGod(true); HD.step(200); G.banner = null;
    G.boons = [{ id: 'searing_edge', rarity: 0, mult: 1, augs: ['lingering_heat'] }, { id: 'frostbite', rarity: 0, mult: 1 }, { id: 'kindled_spirit', rarity: 0, mult: 1 }, { id: 'vitality', rarity: 0, mult: 1 }];
    const cards = SETS[PV.set].map(c => ({ ...c }));
    for (const c of cards) if (c.aug === 'AUG') c.aug = 'fortify';
    if (PV.set === 2) G.boons = G.boons.filter(o => o.id !== 'kindled_spirit');
    G.boonOffer = { cards, t: 5 }; G.state = 'boon';
  }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 20, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  function render() {
    bar.innerHTML = '';
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; bar.appendChild(s); };
    const btn = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'inherit', padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); }; bar.appendChild(b); };
    lab('Tekst:'); [['0', 'Dziś'], ['1', '1 · krócej'], ['2', '2 · nagłówek + wiersze'], ['3', '3 · jak 2 + kolory słów kluczowych']].forEach(([k, t]) => btn(t, PV.v === k, () => { PV.v = k; }));
    btn('Flavor', PV.flavor, () => { PV.flavor = !PV.flavor; });
    lab('Karty:'); SETS.forEach((s, i) => btn(String(i + 1), PV.set === i, () => { PV.set = i; scene(); }));
    lab('H: ukryj · F11');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => { scene(); document.body.appendChild(bar); render(); });
})();
