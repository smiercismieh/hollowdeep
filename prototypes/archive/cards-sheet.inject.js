// Review sheet (HD-024, decision 013): every boon, combo and augment card in the new format, drawn by the game's own card face
// (17c drawCardFace with the prototype hooks) at 1:1 size, one canvas per card, in a scrolling page. Texts: card-text.data.js.
// Built by python prototypes/archive/cards-sheet.py <out.html>. A red frame marks a card whose text does not fit.
(() => {
  window.PV = { v: '3', flavor: false };
  window.flavorOn = () => false;
  const KWB = [];   // keyword boxes are not hoverable on the sheet (the glossary is listed at the top)
  // --- the text renderer of the card prototype ---------------------------------------------------------------------------------
  function segs(str, size, base, wN = 500, wB = 700) {   // widths measured in the weights they are drawn in (a narrower measure ate the spaces)
    const out = []; const re = /\*\*(.+?)\*\*|\[(.+?)\|(\w+)\]|([^*[]+)/g; let m;
    while ((m = re.exec(str))) {
      if (m[1]) out.push({ t: m[1], b: true, c: '#ffffff' });
      else if (m[2]) out.push({ t: m[2], b: true, c: `rgb(${CARD_KW[m[3]]})`, kw: m[3] });
      else out.push({ t: m[4], b: false, c: base });
    }
    const words = []; for (const s of out) s.t.split(/( +)/).forEach(w => { if (w) words.push({ ...s, t: w }); });
    return words.map(w => { ctx.font = `${w.b ? wB : wN} ${size}px ${FONT_UI}`; return { ...w, w: ctx.measureText(w.t).width, font: ctx.font }; });
  }
  const isSp = t => /^ +$/.test(t);
  const brk = w => isSp(w.t) && !w.kw;   // a line may break at a space, never inside a keyword ("chain lightning" stays whole)
  const unitW = (ws, i) => { let w = 0; for (let k = i; k < ws.length && !brk(ws[k]); k++) w += ws[k].w; return w; };
  function wrapSegs(words, maxW) {
    const lines = [[]]; let cw = 0, prevSp = true;
    words.forEach((w, i) => { const sp = brk(w), L = lines[lines.length - 1];
      if (!sp && prevSp && cw + unitW(words, i) > maxW && L.length) { lines.push([]); cw = 0; }
      prevSp = sp; if (sp && !lines[lines.length - 1].length) return; lines[lines.length - 1].push(w); cw += w.w; });
    return lines.map(l => { while (l.length && isSp(l[l.length - 1].t)) l.pop(); return l; });
  }
  const lineW = l => l.reduce((a, w) => a + w.w, 0);
  function drawSegs(lines, cx, y, lh, align = 'center') {
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    lines.forEach((l, j) => { let x = align === 'center' ? cx - lineW(l) / 2 : align === 'right' ? cx - lineW(l) : cx;
      for (const w of l) {
        ctx.font = w.font; ctx.fillStyle = w.c; ctx.fillText(w.t, x, y + j * lh);
        if (w.kw) { const yy = y + j * lh + 9; ctx.save(); ctx.strokeStyle = w.c; ctx.globalAlpha = 0.7; ctx.lineWidth = 1.2; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.moveTo(x, yy); ctx.lineTo(x + w.w, yy); ctx.stroke(); ctx.restore(); }
        x += w.w;
      } });
  }
  const pick = (v, r) => Array.isArray(v) ? v[Math.min(r, 2)] : v;
  const critVal = v => {   // { crit: id }: the crit multiplier before → after, from what you own (here: nothing owned; the build reads G.stats)
    if (!v || typeof v !== 'object') return v;
    const base = CONFIG.player.critMult, add = v.crit === 'fracture' ? AG().fracture.critBonus : AG().highVoltage.critBonus;
    return `×${base} → ×${num(base + add)}`;
  };
  let OVER = null;   // set while a card is drawn: did anything overflow?
  window.cardBody = (c, b, A, up, x, y, W, H, R) => {
    const T = CARD_TEXT[A ? A.id : b.id]; if (!T) { OVER.push('no text'); return; }
    const top = y + 184, r = A || c.rarity === 3 ? 0 : c.rarity;
    const all = wrapSegs(segs(T.head, 18, '#f1edff', 600, 700), W - 40); if (all.length > 2) OVER.push('headline > 2 lines');
    const hl = all.slice(0, 2);
    drawSegs(hl, x + W / 2, top, 24);
    let ry = top + (hl.length - 1) * 24 + 34;
    const rows = T.rows.filter(row => pick(row[1], r) !== null);
    if (rows.length > 3) OVER.push('more than 3 rows');
    rows.forEach((row, i) => {
      if (i) { ctx.fillStyle = 'rgba(255,255,255,0.07)'; ctx.fillRect(x + 26, ry - 15.5, W - 52, 1); }
      const L = segs(row[0], 15, COLORS.uiDim), V = segs(critVal(pick(row[1], r)), 17, '#ffffff', 700, 700);
      if (lineW(L) + lineW(V) + 14 > W - 56) OVER.push(`row "${row[0].replace(/\[|\|\w+\]/g, '')}" too wide`);
      drawSegs([L], x + 28, ry, 0, 'left'); drawSegs([V], x + W - 28, ry, 0, 'right');
      ry += 30;
    });
    if (ry - 30 + 9 > y + H - 28) OVER.push('runs into the bottom');   // Maciej: at most the side padding (28) below the last row
  };
  // --- the icon: obsidian + family ring (B) -----------------------------------------------------------------------------------
  drawBoonIconFam = function (id, x, y, size) {
    const b = BOON_BY_ID[id], rgb = FAMILIES[b.fam].rgb, rgb2 = b.fam2 ? FAMILIES[b.fam2].rgb : null;
    obsidianIcon(x - size / 2, y - size / 2, size, rgb, true, boonPainter(id, size), false, rgb2);
    const R = size / 2 + 3; ctx.lineWidth = Math.max(2, size * 0.045);
    if (rgb2) { ctx.beginPath(); ctx.arc(x, y, R, Math.PI / 2, Math.PI * 1.5); ctx.strokeStyle = `rgb(${rgb})`; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = `rgb(${rgb2})`; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.stroke(); }
  };
  __FACE__
  drawCardFace = drawCardFaceProto;

  // --- the page ---------------------------------------------------------------------------------------------------------------
  const css = `body{margin:0;background:#07050d} #sheet{position:fixed;inset:0;overflow:auto;background:#0b0815;color:#e9e4ff;font:500 15px "Trebuchet MS","Segoe UI",system-ui,sans-serif;z-index:30;padding:24px 32px 80px;box-sizing:border-box}
    h1{font:700 30px Georgia,serif;margin:4px 0 6px} h2{font:700 22px Georgia,serif;margin:34px 0 10px;border-bottom:1px solid #2a2342;padding-bottom:6px} h3{font:700 15px system-ui,sans-serif;margin:18px 0 6px;color:#a39cc4;text-transform:uppercase;letter-spacing:.06em}
    .note{color:#a39cc4;max-width:1100px;line-height:1.45} .grid{display:flex;flex-wrap:wrap;gap:8px 18px} .cell{width:330px} .cell canvas{display:block}
    .cap{font-size:13px;color:#c9c2e6;margin:-6px 15px 0;line-height:1.4;min-height:18px} .cap b{color:#fff} .bad{outline:2px solid #ff5a6e;outline-offset:-2px;border-radius:16px} .warn{color:#ff8a96;font-weight:700}
    .gloss{display:grid;grid-template-columns:repeat(auto-fill,minmax(360px,1fr));gap:10px 24px;max-width:1500px} .gloss div{background:#120d22;border:1px solid #2a2342;border-radius:10px;padding:10px 12px;line-height:1.4} .gloss b{display:block;margin-bottom:3px}`;
  const RN = ['Common', 'Rare', 'Epic'];
  let SCALE = 1;
  function cardCanvas(card, ownedFor) {
    const dpr = window.devicePixelRatio || 1, k = SCALE, W = 330, H = 385, cv = document.createElement('canvas');   // k: the game's own scale in this window, so a card is as big as in the game
    cv.width = Math.round(W * k * dpr); cv.height = Math.round(H * k * dpr); cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
    const g = cv.getContext('2d'); g.scale(k * dpr, k * dpr);
    const main = ctx, keep = HD.G.boons; ctx = g; OVER = [];
    try { HD.G.boons = ownedFor ? [{ id: ownedFor, rarity: 0, mult: 1, augs: [] }] : []; drawCardFace(card, 15, 34, 300, 340, 0); }
    finally { ctx = main; HD.G.boons = keep; }
    return { cv, over: OVER.slice() };
  }
  function cell(card, ownedFor, caption) {
    const d = document.createElement('div'); d.className = 'cell'; d.style.width = 330 * SCALE + 'px';
    const { cv, over } = cardCanvas(card, ownedFor); d.appendChild(cv);
    const cap = document.createElement('div'); cap.className = 'cap'; cap.innerHTML = (caption || '') + (over.length ? `<div class="warn">${over.join(' · ')}</div>` : '');
    if (over.length) console.log('OVER', card.aug || card.id, over.join(' · '));
    const T = CARD_TEXT[card.aug || card.id]; if (T && T.note) cap.innerHTML += `<div>${T.note}</div>`;
    if (over.length) cv.className = 'bad';
    d.appendChild(cap); return d;
  }
  function rarityCaption(id) {   // the other rarities' values
    const T = CARD_TEXT[id]; if (!T) return '';
    const parts = [];
    for (const r of [1, 2]) { const vs = T.rows.filter(row => Array.isArray(row[1])).map(row => `${row[0].replace(/\[([^|]+)\|\w+\]/g, '$1')} <b>${row[1][r] ?? '—'}</b>`); if (vs.length) parts.push(`${RN[r]}: ${vs.join(', ')}`); }
    return parts.join('<br>');
  }
  function build() {
    SCALE = Math.min(innerWidth / 1280, innerHeight / 720);   // as the game letterboxes 1280×720 into this window
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const S = document.createElement('div'); S.id = 'sheet'; document.body.appendChild(S);
    S.innerHTML = `<h1>Boon cards: every text in the new format</h1><div class="note">Decision 013, draft for review. Every card is drawn by the game's own card face at the size it has in the game in this window (open it full screen, F11, then reload).
      Boons are shown as Common; the line under a card gives the Rare and Epic values. Combos and augments have no rarity. Keywords are underlined; their rules are below.
      A red frame would mark a text that does not fit. Shockwave is shown with the Blade's words (the Bow says "Fully charged shots").</div>
      <h2>Keyword rules (shown when you hover a keyword)</h2><div class="gloss">${Object.entries(CARD_GLOSS).map(([k, [t, d]]) => `<div><b style="color:rgb(${CARD_KW[k]})">${t}</b>${d}</div>`).join('')}</div>`;
    const FAM_ORDER = [...new Set(HD.BOONS.map(b => b.fam))];
    const boons = HD.BOONS.filter(b => b.slot !== 'Combo');
    const h2 = t => { const e = document.createElement('h2'); e.textContent = t; S.appendChild(e); };
    const h3 = t => { const e = document.createElement('h3'); e.textContent = t; S.appendChild(e); };
    const grid = () => { const g = document.createElement('div'); g.className = 'grid'; S.appendChild(g); return g; };
    h2(`Boons (${boons.length})`);
    for (const f of FAM_ORDER) { const list = boons.filter(b => b.fam === f); if (!list.length) continue; h3(FAMILIES[f].name); const g = grid(); list.forEach(b => g.appendChild(cell({ id: b.id, rarity: 0, mult: 1 }, null, rarityCaption(b.id)))); }
    const combos = HD.BOONS.filter(b => b.slot === 'Combo');
    h2(`Combos (${combos.length})`); { const g = grid(); combos.forEach(b => g.appendChild(cell({ id: b.id, rarity: 3, mult: 1 }, null, ''))); }
    h2(`Augments (${AUGMENTS.length})`);
    for (const b of boons) { const list = AUGMENTS.filter(a => a.boon === b.id); if (!list.length) continue; h3(b.name); const g = grid(); list.forEach(a => g.appendChild(cell({ id: b.id, rarity: 0, mult: 1, aug: a.id }, b.id, ''))); }
    const bad = S.querySelectorAll('canvas.bad').length; const n = document.createElement('div'); n.className = 'note'; n.style.marginTop = '30px';
    n.textContent = bad ? `${bad} card(s) do not fit (red frame).` : 'Every text fits its card.'; S.appendChild(n);
    window.__sheetBad = bad;
  }
  addEventListener('load', () => { HD.setManual(true); HD.setWeapon('blade'); HD.newRun(44); HD.G.state = 'title'; build(); });
})();
