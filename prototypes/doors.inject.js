// Prototype (HD-026 / decision 015): the two kinds of boon doors, "new boon" and "upgrade".
// Built on the real game (prototypes/game-proto.py), so the doors, plates and the door tip are 1:1.
// Toolbar: upgrade icon variant, new-boon icon, door set, biome, open / closed, tip; H hides the toolbar.
(() => {
  const ST = { up: 'B', nb: '0', set: 0, biome: 0, open: true, tip: true };
  const SETS = [
    [['boon'], ['upgrade'], ['maxhp']],
    [['upgrade'], ['boon']],
    [['boon'], ['embers'], ['upgrade']],
  ];
  const VIOLET = '199,125,255', GOLD = '255,214,110';
  const LABEL = { boon: 'Boon · a new power', upgrade: 'Upgrade · rarity or augment' };
  // Door colour (arch glow, keystone, plate rim) per variant: A keeps the boon gold, the rest move to the Epic violet
  const upRGB = () => (ST.up === 'A' || ST.up === 'D') ? GOLD : VIOLET;

  const chevron = (s, y, w, h) => { ctx.beginPath(); ctx.moveTo(-w, y + h); ctx.lineTo(0, y); ctx.lineTo(w, y + h); };
  const orb = (s, c0, c1, c2) => {
    const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, 1, 0, 0, s);
    g.addColorStop(0, c0); g.addColorStop(0.5, c1); g.addColorStop(1, c2);
    circlePath(ctx, 0, 0, s * 0.85); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline; ctx.stroke();
  };
  const star = (s, k = 1) => {
    ctx.fillStyle = '#ffffff'; ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = (i % 2 ? s * 0.18 : s * 0.55) * k; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    ctx.closePath(); ctx.fill();
  };
  const twoChevrons = (s, col) => {   // a bold double chevron pointing up, outlined so it reads on any fill
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const [y, a] of [[-s * 0.42, 1], [s * 0.02, 0.85]]) {
      chevron(s, y, s * 0.42, s * 0.34); ctx.lineWidth = Math.max(3, s * 0.34); ctx.strokeStyle = COLORS.outline; ctx.stroke();
      chevron(s, y, s * 0.42, s * 0.34); ctx.lineWidth = Math.max(1.8, s * 0.2); ctx.strokeStyle = col; ctx.globalAlpha *= a; ctx.stroke(); ctx.globalAlpha /= a;
    }
  };
  function drawUpgrade(x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.lineJoin = 'round';
    switch (ST.up) {
      case 'A':   // the boon orb, gold; a double chevron in place of the star
        orb(s, '#fffbe0', '#ffd36e', '#c47a1a'); twoChevrons(s, '#ffffff'); break;
      case 'B':   // the same orb in the rarity colours (blue Rare -> violet Epic), double chevron
        orb(s, '#f4e6ff', '#c77dff', '#5a2a9a'); twoChevrons(s, '#ffffff'); break;
      case 'C': { // a cut gem (the rarity gem) with one chevron on its face
        const P = [[0, -s * 0.95], [s * 0.78, -s * 0.25], [s * 0.5, s * 0.8], [-s * 0.5, s * 0.8], [-s * 0.78, -s * 0.25]];
        const path = () => { ctx.beginPath(); P.forEach(([px, py], i) => i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)); ctx.closePath(); };
        const g = ctx.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#9fd2ff'); g.addColorStop(0.45, '#c77dff'); g.addColorStop(1, '#4a1f86');
        path(); ctx.fillStyle = g; ctx.fill();
        ctx.save(); path(); ctx.clip();   // facets
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.beginPath(); ctx.moveTo(0, -s * 0.95); ctx.lineTo(-s * 0.78, -s * 0.25); ctx.lineTo(0, -s * 0.05); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.moveTo(0, -s * 0.05); ctx.lineTo(s * 0.78, -s * 0.25); ctx.lineTo(s * 0.5, s * 0.8); ctx.closePath(); ctx.fill();
        ctx.restore();
        path(); ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline; ctx.stroke();
        ctx.lineCap = 'round'; chevron(s, -s * 0.12, s * 0.36, s * 0.3); ctx.lineWidth = Math.max(3, s * 0.3); ctx.strokeStyle = COLORS.outline; ctx.stroke();
        chevron(s, -s * 0.12, s * 0.36, s * 0.3); ctx.lineWidth = Math.max(1.8, s * 0.18); ctx.strokeStyle = '#ffffff'; ctx.stroke();
        break;
      }
      case 'D': { // today's boon orb (star), plus a violet up-arrow badge at the upper right
        orb(s, '#fffbe0', '#ffd36e', '#c47a1a'); star(s, 0.85);
        const bx = s * 0.62, by = -s * 0.55, br = s * 0.48;
        circlePath(ctx, bx, by, br); ctx.fillStyle = '#7a3fd0'; ctx.fill(); ctx.lineWidth = Math.max(1.5, s * 0.1); ctx.strokeStyle = COLORS.outline; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(bx, by - br * 0.62); ctx.lineTo(bx + br * 0.55, by + br * 0.05); ctx.lineTo(bx + br * 0.2, by + br * 0.05); ctx.lineTo(bx + br * 0.2, by + br * 0.6);
        ctx.lineTo(bx - br * 0.2, by + br * 0.6); ctx.lineTo(bx - br * 0.2, by + br * 0.05); ctx.lineTo(bx - br * 0.55, by + br * 0.05); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
        break;
      }
    }
    ctx.restore();
  }
  function drawNewBoon(x, y, s) {   // '+' = today's orb with a small plus badge (new), '0' = today
    ctx.save(); ctx.translate(x, y);
    orb(s, '#fffbe0', '#ffd36e', '#c47a1a'); star(s, ST.nb === '+' ? 0.85 : 1);
    if (ST.nb === '+') {
      const bx = s * 0.62, by = -s * 0.55, br = s * 0.46;
      circlePath(ctx, bx, by, br); ctx.fillStyle = '#2f9a52'; ctx.fill(); ctx.lineWidth = Math.max(1.5, s * 0.1); ctx.strokeStyle = COLORS.outline; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx - br * 0.14, by - br * 0.55, br * 0.28, br * 1.1); ctx.fillRect(bx - br * 0.55, by - br * 0.14, br * 1.1, br * 0.28);
    }
    ctx.restore();
  }

  const oldIcon = drawRewardIcon, oldLabel = doorLabel;
  drawRewardIcon = function (kind, x, y, s) {   // replaced for the prototype only
    if (kind === 'upgrade') return drawUpgrade(x, y, s);
    if (kind === 'boon' && ST.nb !== '0') return drawNewBoon(x, y, s);
    return oldIcon(kind, x, y, s);
  };
  doorLabel = function (kind) { return LABEL[kind] || oldLabel(kind); };
  DOOR_TIP.boon = () => 'Boon: a new power for this run (now and then an upgrade).';
  DOOR_TIP.upgrade = () => 'Upgrade: raise an owned boon (Common to Rare, Rare to Epic) or add an augment.';

  function scene() {
    HD.setManual(true); const G = HD.G; HD.setWeapon('blade'); HD.newRun(44); HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5); G.state = 'play';
    G.biome = ST.biome; G.banner = null; G.toasts.length = 0;
    REWARD_RGB.upgrade = upRGB();
    G.doors = SETS[ST.set].map(([r], i, a) => ({ x: (a.length === 2 ? [400, 880] : [300, 640, 980])[i], kind: 'combat', reward: r, lift: ST.open ? 1 : 0 }));
    G.room.phase = ST.open ? 'open' : 'fight'; G.exit = null;
    G.enemies.length = 0; clearHostiles(); flushClears(); G.particles.length = 0; G.texts.length = 0; G.corpses.length = 0; if (G.room.queue) G.room.queue.length = 0;
    const p = G.player; p.x = 640; p.y = 470;
    G.tip = ST.tip && ST.open ? { id: 'doors', t: 5, fade: 1 } : null;
  }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  function render() {
    bar.innerHTML = '';
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; bar.appendChild(s); };
    const btn = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'inherit', padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); scene(); render(); }; bar.appendChild(b); };
    lab('Ulepszenie:'); [['A', 'A · złota kula + ⌃⌃'], ['B', 'B · fioletowa kula + ⌃⌃'], ['C', 'C · klejnot + ⌃'], ['D', 'D · dzisiejsza kula + plakietka ↑']].forEach(([k, t]) => btn(t, ST.up === k, () => { ST.up = k; }));
    lab('Nowy boon:'); [['0', 'dziś'], ['+', 'z plakietką +']].forEach(([k, t]) => btn(t, ST.nb === k, () => { ST.nb = k; }));
    lab('Drzwi:'); ['boon · ulepszenie · max HP', 'ulepszenie · boon', 'boon · embers · ulepszenie'].forEach((t, i) => btn(t, ST.set === i, () => { ST.set = i; }));
    lab('Biom:'); ['1', '2', '3', '4'].forEach((t, i) => btn(t, ST.biome === i, () => { ST.biome = i; }));
    btn(ST.open ? 'otwarte' : 'zamknięte', true, () => { ST.open = !ST.open; });
    btn(ST.tip ? 'podpowiedź: tak' : 'podpowiedź: nie', ST.tip, () => { ST.tip = !ST.tip; });
    lab('H: ukryj · F11: pełny ekran');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => { scene(); document.body.appendChild(bar); render(); });
  window.PROTO = { ST, scene, render };
})();
