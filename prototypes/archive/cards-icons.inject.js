// Prototype (HD-042 / HD-024, #137): the boon icon on the pick cards (and the Codex, Forge, summary) in the HUD's obsidian look.
// Built on the real game (prototypes/game-proto.py), so the screen is 1:1. Toolbar: variant, card set; H hides it.
(() => {
  const ST = { v: 'B', set: 0 };
  const SETS = [
    [{ id: 'second_wind', rarity: 0, mult: 1 }, { id: 'gale_force', rarity: 1, mult: 1.3 }, { id: 'arc_furnace', rarity: 3, mult: 1 }],
    [{ id: 'searing_edge', rarity: 2, mult: 1.6 }, { id: 'hoarfrost', rarity: 0, mult: 1 }, { id: 'live_wire', rarity: 1, mult: 1.3 }],
    [{ id: 'reaping', rarity: 0, mult: 1 }, { id: 'bloodrush', rarity: 3, mult: 1 }, { id: 'featherlight', rarity: 1, mult: 1.3 }],
  ];
  const old = drawBoonIconFam;
  drawBoonIconFam = function (id, x, y, size) {   // replaced for the prototype only
    if (ST.v === '0') return old(id, x, y, size);
    const b = BOON_BY_ID[id], rgb = FAMILIES[b.fam].rgb, rgb2 = b.fam2 ? FAMILIES[b.fam2].rgb : null;
    if (ST.v === 'C') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y, size * 0.95, rgb, 0.28); if (rgb2) glow(x + size * 0.2, y, size * 0.7, rgb2, 0.2); ctx.restore(); }
    obsidianIcon(x - size / 2, y - size / 2, size, rgb, true, boonPainter(id, size), false, rgb2);
    if (ST.v === 'B') {   // the family ring outside the steel rim, as the old icon had (a combo: half and half)
      const R = size / 2 + 3; ctx.lineWidth = Math.max(2, size * 0.045);
      if (rgb2) { ctx.beginPath(); ctx.arc(x, y, R, Math.PI / 2, Math.PI * 1.5); ctx.strokeStyle = `rgb(${rgb})`; ctx.stroke(); ctx.beginPath(); ctx.arc(x, y, R, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = `rgb(${rgb2})`; ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(x, y, R, 0, TAU); ctx.strokeStyle = `rgba(${rgb},0.9)`; ctx.stroke(); }
    }
  };
  function scene() {
    HD.setManual(true); const G = HD.G; HD.setWeapon('blade'); HD.newRun(44); HD.setGod(true); HD.step(200); G.banner = null;
    G.boons = [{ id: 'vitality', rarity: 1, mult: 1.3 }, { id: 'kindled_spirit', rarity: 0, mult: 1 }, { id: 'ice_ward', rarity: 0, mult: 1 }];
    G.boonOffer = { cards: SETS[ST.set].map(c => ({ ...c })), t: 5 }; G.state = 'boon';
  }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', top: '8px', zIndex: 20, display: 'flex', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550' });
  function render() {
    bar.innerHTML = '';
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; bar.appendChild(s); };
    const btn = (t, on, f) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'inherit', padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); render(); }; bar.appendChild(b); };
    lab('Ikona:'); [['0', 'Dziś (stara)'], ['A', 'A · obsydian'], ['B', 'B · obsydian + pierścień rodziny'], ['C', 'C · obsydian + poświata']].forEach(([k, t]) => btn(t, ST.v === k, () => { ST.v = k; }));
    lab('Karty:'); SETS.forEach((s, i) => btn(String(i + 1), ST.set === i, () => { ST.set = i; scene(); }));
    lab('H: ukryj · F11: pełny ekran');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => { scene(); document.body.appendChild(bar); render(); });
})();
