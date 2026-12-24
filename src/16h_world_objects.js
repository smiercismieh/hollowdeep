// --- doors, rewards, pickups, fountain, fires, hazards, rings --------------------------
const REWARD_RGB = { boon: '255,214,110', upgrade: '199,125,255', maxhp: '255,90,110', heal: '255,120,150', embers: '255,170,70', fountain: '120,240,255', boss: '255,60,80', ember: '255,170,70', interlude: '255,140,60', exit: '255,236,190' };
function drawRewardIcon(kind, x, y, s) {
  ctx.save(); ctx.translate(x, y);
  ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline; ctx.lineJoin = 'round';
  const heart = () => {
    ctx.beginPath();
    ctx.moveTo(0, s * 0.8);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.1, -s * 0.6, -s * 1.0, 0, -s * 0.35);
    ctx.bezierCurveTo(s * 0.6, -s * 1.0, s * 1.2, -s * 0.1, 0, s * 0.8);
    ctx.closePath();
  };
  switch (kind) {
    case 'boon': {
      const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, 1, 0, 0, s);
      g.addColorStop(0, '#fffbe0'); g.addColorStop(0.5, '#ffd36e'); g.addColorStop(1, '#c47a1a');
      circlePath(ctx, 0, 0, s * 0.85); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, rr = i % 2 ? s * 0.18 : s * 0.55; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill();
      break;
    }
    case 'upgrade': { // 0.97.72 (HD-026, Maciej chose B): the boon orb in the Epic violet with a white double chevron
      const g = ctx.createRadialGradient(-s * 0.3, -s * 0.3, 1, 0, 0, s);
      g.addColorStop(0, '#f4e6ff'); g.addColorStop(0.5, '#c77dff'); g.addColorStop(1, '#5a2a9a');
      circlePath(ctx, 0, 0, s * 0.85); ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.lineCap = 'round';
      const chev = y => { ctx.beginPath(); ctx.moveTo(-s * 0.42, y + s * 0.34); ctx.lineTo(0, y); ctx.lineTo(s * 0.42, y + s * 0.34); };
      for (const [y, a] of [[-s * 0.42, 1], [s * 0.02, 0.85]]) {
        chev(y); ctx.lineWidth = Math.max(3, s * 0.34); ctx.strokeStyle = COLORS.outline; ctx.stroke();
        chev(y); ctx.lineWidth = Math.max(1.8, s * 0.2); ctx.strokeStyle = `rgba(255,255,255,${a})`; ctx.stroke();
      }
      break;
    }
    case 'maxhp': // crimson heart, gold rim, bold plus (distinct from the plain Heal heart)
      heart(); ctx.fillStyle = '#d4183f'; ctx.fill(); ctx.lineWidth = Math.max(2, s * 0.18); ctx.strokeStyle = '#ffd36e'; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-s * 0.15, -s * 0.5, s * 0.3, s * 0.9); ctx.fillRect(-s * 0.45, -s * 0.2, s * 0.9, s * 0.3);
      break;
    case 'heal':
      heart(); ctx.fillStyle = '#ff7a96'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.7)'; circlePath(ctx, -s * 0.35, -s * 0.3, s * 0.15); ctx.fill();
      break;
    case 'embers': case 'ember': { // flame with a curling tip and a side tongue, bright core
      ctx.beginPath();
      ctx.moveTo(s * 0.12, -s);
      ctx.bezierCurveTo(s * 0.25, -s * 0.55, s * 0.85, -s * 0.35, s * 0.68, s * 0.3);
      ctx.bezierCurveTo(s * 0.55, s * 0.85, -s * 0.55, s * 0.9, -s * 0.68, s * 0.3);
      ctx.bezierCurveTo(-s * 0.78, -s * 0.15, -s * 0.5, -s * 0.35, -s * 0.42, -s * 0.62);
      ctx.bezierCurveTo(-s * 0.25, -s * 0.38, -s * 0.12, -s * 0.4, -s * 0.05, -s * 0.5);
      ctx.bezierCurveTo(-s * 0.05, -s * 0.72, s * 0.02, -s * 0.85, s * 0.12, -s);
      ctx.closePath();
      const g = ctx.createLinearGradient(0, -s, 0, s);
      g.addColorStop(0, '#ffe08a'); g.addColorStop(0.45, '#ffa340'); g.addColorStop(1, '#d9431c');
      ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.2); ctx.bezierCurveTo(s * 0.35, s * 0.05, s * 0.3, s * 0.55, 0, s * 0.58);
      ctx.bezierCurveTo(-s * 0.3, s * 0.55, -s * 0.3, s * 0.1, 0, -s * 0.2);
      ctx.fillStyle = '#fff3cf'; ctx.fill();
      break;
    }
    case 'interlude': { // 0.90: a stone stair rising to the right (lit treads, shaded risers) and a bold up-arrow over it
      const L = -s * 0.95, R = s * 0.95, B = s * 0.85, n = 3, w = (R - L) / n, h = s * 0.5;
      const stair = () => { ctx.beginPath(); ctx.moveTo(L, B); for (let k = 0; k < n; k++) { ctx.lineTo(L + k * w, B - (k + 1) * h); ctx.lineTo(L + (k + 1) * w, B - (k + 1) * h); } ctx.lineTo(R, B); ctx.closePath(); };
      stair(); const g = ctx.createLinearGradient(0, B - n * h, 0, B); g.addColorStop(0, '#e9bf8c'); g.addColorStop(1, '#8a5634'); ctx.fillStyle = g; ctx.fill();
      ctx.save(); stair(); ctx.clip();
      for (let k = 0; k < n; k++) {   // each riser darker under its tread, each tread lit along its edge
        const tx = L + k * w, ty = B - (k + 1) * h;
        ctx.fillStyle = 'rgba(40,18,8,0.28)'; ctx.fillRect(tx, ty + h * 0.3, R - tx, h * 0.7);
        ctx.fillStyle = 'rgba(255,240,208,0.85)'; ctx.fillRect(tx + 1, ty + 0.5, w - 1, Math.max(1.2, s * 0.09));
      }
      ctx.restore();
      stair(); ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline; ctx.stroke();
      const ax = -s * 0.42, ay0 = -s * 0.05, ay1 = -s * 1.08, hw = s * 0.34;
      ctx.beginPath(); ctx.moveTo(ax, ay1); ctx.lineTo(ax + hw, ay1 + hw * 1.05); ctx.lineTo(ax + hw * 0.38, ay1 + hw * 1.05); ctx.lineTo(ax + hw * 0.38, ay0);
      ctx.lineTo(ax - hw * 0.38, ay0); ctx.lineTo(ax - hw * 0.38, ay1 + hw * 1.05); ctx.lineTo(ax - hw, ay1 + hw * 1.05); ctx.closePath();
      ctx.fillStyle = '#ffd08a'; ctx.fill(); ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline; ctx.stroke();
      break;
    }
    case 'exit': { // daylight: a pale sun with rays
      ctx.strokeStyle = '#fff1c8'; ctx.lineWidth = Math.max(1.5, s * 0.14);
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.beginPath(); ctx.moveTo(Math.cos(a) * s * 0.62, Math.sin(a) * s * 0.62); ctx.lineTo(Math.cos(a) * s * 0.98, Math.sin(a) * s * 0.98); ctx.stroke(); }
      circlePath(ctx, 0, 0, s * 0.5); ctx.fillStyle = '#fff4d6'; ctx.fill(); ctx.strokeStyle = COLORS.outline; ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.stroke();
      break;
    }
    case 'fountain': { // stone basin on a pedestal with a water jet arcing out of it
      ctx.lineWidth = Math.max(1.5, s * 0.12);
      // jet
      ctx.beginPath(); ctx.moveTo(0, -s * 0.15); ctx.quadraticCurveTo(-s * 0.05, -s * 1.05, -s * 0.55, -s * 0.35);
      ctx.moveTo(0, -s * 0.15); ctx.quadraticCurveTo(s * 0.05, -s * 1.05, s * 0.55, -s * 0.35);
      ctx.strokeStyle = COLORS.outline; ctx.lineWidth = Math.max(3, s * 0.3); ctx.stroke();
      ctx.strokeStyle = '#9ff6ff'; ctx.lineWidth = Math.max(1.5, s * 0.14); ctx.stroke();
      ctx.lineWidth = Math.max(1.5, s * 0.12); ctx.strokeStyle = COLORS.outline;
      // pedestal
      ctx.beginPath(); ctx.moveTo(-s * 0.2, s * 0.25); ctx.lineTo(-s * 0.28, s * 0.85); ctx.lineTo(s * 0.28, s * 0.85); ctx.lineTo(s * 0.2, s * 0.25); ctx.closePath();
      ctx.fillStyle = '#8d82b8'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, s * 0.88, s * 0.5, s * 0.14, 0, 0, TAU); ctx.fillStyle = '#6f6598'; ctx.fill(); ctx.stroke();
      // bowl
      ctx.beginPath(); ctx.moveTo(-s * 0.85, -s * 0.15); ctx.quadraticCurveTo(-s * 0.75, s * 0.4, 0, s * 0.38); ctx.quadraticCurveTo(s * 0.75, s * 0.4, s * 0.85, -s * 0.15); ctx.closePath();
      ctx.fillStyle = '#a79cd2'; ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(0, -s * 0.15, s * 0.85, s * 0.2, 0, 0, TAU); ctx.fillStyle = '#4fd6ec'; ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; ctx.beginPath(); ctx.ellipse(-s * 0.3, -s * 0.18, s * 0.2, s * 0.06, 0, 0, TAU); ctx.fill();
      break;
    }
    case 'boss': { // horned demon skull with burning eyes and bared fangs
      const hornL = (sd) => {
        ctx.beginPath(); ctx.moveTo(sd * s * 0.45, -s * 0.35);
        ctx.bezierCurveTo(sd * s * 1.25, -s * 0.55, sd * s * 1.3, -s * 1.15, sd * s * 0.95, -s * 1.45);
        ctx.bezierCurveTo(sd * s * 1.0, -s * 1.0, sd * s * 0.8, -s * 0.75, sd * s * 0.3, -s * 0.62);
        ctx.closePath();
        const g = ctx.createLinearGradient(0, -s * 0.4, 0, -s * 1.45); g.addColorStop(0, '#d8c8a8'); g.addColorStop(1, '#5a1a1a');
        ctx.fillStyle = g; ctx.fill(); ctx.stroke();
      };
      hornL(-1); hornL(1);
      ctx.beginPath();
      ctx.moveTo(-s * 0.72, -s * 0.15); ctx.quadraticCurveTo(-s * 0.75, -s * 0.85, 0, -s * 0.88); ctx.quadraticCurveTo(s * 0.75, -s * 0.85, s * 0.72, -s * 0.15);
      ctx.lineTo(s * 0.5, s * 0.35); ctx.lineTo(s * 0.32, s * 0.85); ctx.lineTo(-s * 0.32, s * 0.85); ctx.lineTo(-s * 0.5, s * 0.35); ctx.closePath();
      const sg = ctx.createLinearGradient(0, -s, 0, s); sg.addColorStop(0, '#f4ead6'); sg.addColorStop(1, '#9c8a72');
      ctx.fillStyle = sg; ctx.fill(); ctx.stroke();
      for (const sd of [-1, 1]) {
        ctx.beginPath(); ctx.moveTo(sd * s * 0.08, -s * 0.12); ctx.lineTo(sd * s * 0.55, -s * 0.38); ctx.lineTo(sd * s * 0.45, s * 0.05); ctx.closePath();
        ctx.fillStyle = '#1a0608'; ctx.fill();
      }
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(-s * 0.32, -s * 0.12, s * 0.6, '255,40,40', 0.9); glow(s * 0.32, -s * 0.12, s * 0.6, '255,40,40', 0.9);
      ctx.restore();
      ctx.fillStyle = '#ff3030'; circlePath(ctx, -s * 0.3, -s * 0.12, s * 0.11); ctx.fill(); circlePath(ctx, s * 0.3, -s * 0.12, s * 0.11); ctx.fill();
      ctx.fillStyle = '#1a0608'; ctx.beginPath(); ctx.moveTo(0, s * 0.08); ctx.lineTo(-s * 0.1, s * 0.3); ctx.lineTo(s * 0.1, s * 0.3); ctx.closePath(); ctx.fill();
      // snarling mouth: dark cavity with an ember glow, two long fangs, small teeth
      ctx.beginPath();
      ctx.moveTo(-s * 0.3, s * 0.42);
      ctx.quadraticCurveTo(0, s * 0.34, s * 0.3, s * 0.42);
      ctx.quadraticCurveTo(s * 0.22, s * 0.74, 0, s * 0.75);
      ctx.quadraticCurveTo(-s * 0.22, s * 0.74, -s * 0.3, s * 0.42);
      ctx.closePath(); ctx.fillStyle = '#1a0608'; ctx.fill();
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, s * 0.58, s * 0.26, '255,70,40', 0.55); ctx.restore();
      ctx.fillStyle = '#f6eedc'; ctx.strokeStyle = COLORS.outline; ctx.lineWidth = Math.max(0.8, s * 0.035);
      const tooth = (x, y0, len, w) => { ctx.beginPath(); ctx.moveTo(x - w, y0); ctx.lineTo(x, y0 + len); ctx.lineTo(x + w, y0); ctx.closePath(); ctx.fill(); ctx.stroke(); };
      for (const x of [-0.06, 0.06]) tooth(x * s, s * 0.37, s * 0.08, s * 0.04);                    // small upper teeth
      for (const sd of [-1, 1]) tooth(sd * s * 0.17, s * 0.39, s * 0.3, s * 0.065);                // long fangs
      ctx.strokeStyle = '#3a1010'; ctx.lineWidth = Math.max(1, s * 0.05);
      ctx.beginPath(); ctx.moveTo(s * 0.1, -s * 0.85); ctx.lineTo(s * 0.18, -s * 0.6); ctx.lineTo(s * 0.06, -s * 0.45); ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

// Door names shown on a plate when the player walks near an open door.
function doorLabel(kind) {
  const R = CONFIG.run;
  switch (kind) {
    case 'boon': return 'Boon · a new power';
    case 'upgrade': return 'Upgrade · rarity or augment';   // 0.97.72 (HD-026)
    case 'maxhp': return `Max HP +${R.maxHpGain}`;
    case 'heal': return `Heal ${Math.round(R.healPct * 100)}%`;
    case 'embers': return 'Embers · for the hub';
    case 'fountain': return `Rest Fountain · heal ${Math.round(R.fountainHealPct * 100)}%, no fight`;
    case 'boss': return biomeDef().bossName;
    case 'interlude': return `Ascend to ${(CONFIG.biomes[(G.biome || 0) + 1] || biomeDef()).name}`;
    case 'exit': return 'The way out';
    default: return '';
  }
}
let doorAT = 0;
// Doors are built into the top wall: a recessed alcove, an arch of wedge stones with a
// keystone, stone jambs, a sill that steps onto the floor and a portcullis that rises
// when the chamber is cleared. The reward glows inside the alcove.
// 0.97.57 (HD-025): the visual centre of each reward icon below its drawing origin, in icon sizes (measured from the drawn pixels);
// the doors subtract it so every icon sits optically centred in its arch
const DOOR_ICON_DY = { maxhp: 0.1, heal: 0.1, embers: -0.15, ember: -0.15, fountain: 0.125, interlude: -0.125 };
function drawDoors() {
  const open = G.room.phase === 'open' || !!G.exit;
  const rdt = clamp(AT - doorAT, 0, 0.1); doorAT = AT;
  for (const d of G.doors) {
    const x = d.x, base = FLOOR.y0, SY = FLOOR.y0 - 34, rIn = 19, rOut = 27;   // 0.90: narrower; 0.90.1: as tall as before (opening ~53 px)
    const kind = d.kind === 'combat' ? d.reward : d.kind, rgb = REWARD_RGB[kind] || '255,255,255';
    d.lift = clamp((d.lift || 0) + (open ? 1 : -1) * rdt * 2.2, 0, 1);
    const lift = easeOutCubic(d.lift);
    const inner = () => { ctx.beginPath(); ctx.moveTo(x - rIn, base); ctx.lineTo(x - rIn, SY); ctx.arc(x, SY, rIn, Math.PI, 0); ctx.lineTo(x + rIn, base); ctx.closePath(); };
    const outer = () => { ctx.beginPath(); ctx.moveTo(x - rOut, base); ctx.lineTo(x - rOut, SY); ctx.arc(x, SY, rOut, Math.PI, 0); ctx.lineTo(x + rOut, base); ctx.closePath(); };
    ctx.save();
    // recess shadow in the wall
    ctx.save(); ctx.translate(3, 4); outer(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); ctx.restore();
    // --- alcove interior ---
    inner();
    const g = ctx.createLinearGradient(0, SY - rIn, 0, base);
    g.addColorStop(0, `rgba(${rgb},${0.08 + 0.42 * lift})`); g.addColorStop(0.55, '#0c0818'); g.addColorStop(1, '#05030a');
    ctx.fillStyle = '#05030a'; ctx.fill(); ctx.fillStyle = g; ctx.fill();
    ctx.save(); inner(); ctx.clip();
    // stairs climbing away into the dark (narrower = further)
    for (let i = 0; i < 4; i++) {
      const yy = base - 4 - i * 6, hw = rIn - 2 - i * 2.8;
      ctx.fillStyle = `rgba(${rgb},${(0.05 + 0.13 * lift) * (1 - i * 0.2)})`; ctx.fillRect(x - hw, yy - 1.5, hw * 2, 2);
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - hw, yy + 0.5, hw * 2, 2);
    }
    // the wall's thickness seen inside the opening (0.90.1): two reveals narrowing toward the back,
    // the left one in shadow, the right one catching the light; the depth sits in the sides, not in the sill
    for (const side of [-1, 1]) {
      const xo = x + side * rIn, xi = x + side * (rIn - 6);
      ctx.beginPath(); ctx.moveTo(xo, base + 1); ctx.lineTo(xo, SY - 2); ctx.lineTo(xi, SY + 4); ctx.lineTo(xi, base - 4); ctx.closePath();
      ctx.fillStyle = side < 0 ? 'rgba(6,3,14,0.85)' : 'rgba(70,56,104,0.7)'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(xi, SY + 4); ctx.lineTo(xi, base - 4); ctx.strokeStyle = side < 0 ? 'rgba(0,0,0,0.6)' : 'rgba(180,160,230,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    }
    // inner jamb shading (depth)
    const jg = ctx.createLinearGradient(x - rIn, 0, x + rIn, 0);
    jg.addColorStop(0, 'rgba(0,0,0,0.55)'); jg.addColorStop(0.18, 'rgba(0,0,0,0)'); jg.addColorStop(0.82, 'rgba(0,0,0,0)'); jg.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = jg; ctx.fillRect(x - rIn, SY - rIn, rIn * 2, base - SY + rIn);
    ctx.restore();
    // reward emblem
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, SY + 2, 30, rgb, 0.3 + 0.4 * lift); ctx.restore();
    const bob = Math.sin(AT * 3) * 1.5 * lift;   // 0.97.57 (HD-025): every door bobs in step (the phase was per door, so the icons stood at different heights)
    if (kind === 'boss') {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      glow(x, SY + 2, 44, '255,30,50', 0.4 + 0.25 * Math.sin(AT * 7) * Math.sin(AT * 3.1));
      ctx.restore();
      drawRewardIcon(kind, x, SY + 4 + bob, 13);
    } else { ctx.globalAlpha = 0.7 + 0.3 * lift; drawRewardIcon(kind, x, SY + 2 + bob - (DOOR_ICON_DY[kind] || 0) * 11, 11); ctx.globalAlpha = 1; }
    // --- portcullis (slides up into the wall) ---
    if (lift < 1) {
      ctx.save(); inner(); ctx.clip();
      const off = -lift * (base - SY + rIn + 8);
      ctx.translate(0, off);
      ctx.lineCap = 'butt';
      for (const bx of [-13.5, -4.5, 4.5, 13.5]) {
        ctx.fillStyle = '#2a2238'; ctx.fillRect(x + bx - 2, SY - rIn - 2, 4, base - SY + rIn);
        ctx.fillStyle = 'rgba(190,170,240,0.28)'; ctx.fillRect(x + bx - 2, SY - rIn - 2, 1.2, base - SY + rIn);
        ctx.beginPath(); ctx.moveTo(x + bx - 2.5, base - 3); ctx.lineTo(x + bx, base + 2); ctx.lineTo(x + bx + 2.5, base - 3); ctx.fillStyle = '#3a3050'; ctx.fill();
      }
      for (const by of [SY - 6, base - 14]) {
        ctx.fillStyle = '#2a2238'; ctx.fillRect(x - rIn, by - 2, rIn * 2, 4);
        ctx.fillStyle = 'rgba(190,170,240,0.22)'; ctx.fillRect(x - rIn, by - 2, rIn * 2, 1.2);
        for (const bx of [-13.5, -4.5, 4.5, 13.5]) { circlePath(ctx, x + bx, by, 1.6); ctx.fillStyle = '#6a5c88'; ctx.fill(); }
      }
      ctx.restore();
    }
    // --- stone frame: wedge stones on the arch, blocks on the jambs ---
    const DL = look().door, stoneFill = (k) => DL.stones[k % 3];
    const N = 7;
    for (let i = 0; i < N; i++) {
      const a0 = Math.PI + (i / N) * Math.PI, a1 = Math.PI + ((i + 1) / N) * Math.PI, key = i === (N - 1) / 2;
      const ro = key ? rOut + 2 : rOut;
      ctx.beginPath();
      ctx.arc(x, SY, ro, a0 + 0.012, a1 - 0.012); ctx.arc(x, SY, rIn, a1 - 0.012, a0 + 0.012, true); ctx.closePath();
      ctx.fillStyle = key ? DL.key : stoneFill(i); ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
      // top-lit edge
      ctx.beginPath(); ctx.arc(x, SY, ro - 1.5, a0 + 0.05, a1 - 0.05);
      ctx.lineWidth = 1.2; ctx.strokeStyle = DL.edge; ctx.stroke();
      if (key) { // keystone rune lights up with the reward colour
        const ka = (a0 + a1) / 2, kx = x + Math.cos(ka) * (rIn + (ro - rIn) / 2), ky = SY + Math.sin(ka) * (rIn + (ro - rIn) / 2);
        drawDiamond(kx, ky, 3); ctx.fillStyle = `rgba(${rgb},${0.35 + 0.6 * lift})`; ctx.fill();
        if (lift > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(kx, ky, 12, rgb, 0.5 * lift); ctx.restore(); }
      }
    }
    for (const side of [-1, 1]) {
      const jx = side < 0 ? x - rOut : x + rIn, jw = rOut - rIn;
      const rows = [[SY, 14], [SY + 14, base - SY - 14]];
      rows.forEach(([yy, hh], k) => {
        roundRectPath(ctx, jx + 0.75, yy + 0.75, jw - 1.5, hh - 1.5, 2);
        ctx.fillStyle = stoneFill(k + (side > 0 ? 1 : 0)); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
        ctx.fillStyle = 'rgba(170,150,230,0.22)'; ctx.fillRect(jx + 2, yy + 2, jw - 4, 1.2);
      });
    }
    // threshold (0.90.1): a worn stone strip flush with the floor, no raised lip (it read as a window sill)
    const sg = ctx.createLinearGradient(0, base + 2, 0, base + 12);
    sg.addColorStop(0, 'rgba(0,0,0,0.3)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sg; ctx.fillRect(x - rIn - 2, base + 2, (rIn + 2) * 2, 10);
    ctx.fillStyle = DL.sill; ctx.fillRect(x - rIn, base - 2, rIn * 2, 4);
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(x - rIn, base - 2, rIn * 2, 1.2);   // the edge where the passage floor meets it
    ctx.strokeStyle = COLORS.outline; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - rIn, base + 2); ctx.lineTo(x + rIn, base + 2); ctx.stroke();
    // open: light spilling out and a name plate (0.97.19, Maciej: the plate always shows, the chevrons are gone)
    if (lift > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = lift;
      glow(x, base + 22, 70, rgb, 0.22 + 0.08 * Math.sin(AT * 4));
      ctx.restore();
      const label = doorLabel(kind);
      if (label) {
        ctx.save(); ctx.globalAlpha = lift;
        ctx.font = `700 12px ${FONT_UI}`;
        const lw = ctx.measureText(label).width + 22, ly = base + CONFIG.ui.doorPlateDy;   // 0.97.20: closer to the door (was 58)
        roundRectPath(ctx, x - lw / 2, ly - 11, lw, 22, 11);
        ctx.fillStyle = 'rgba(10,7,20,0.82)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${rgb},0.7)`; ctx.stroke();
        text(label, x, ly + 1, 12, '#ffffff', 'center', '700');
        ctx.restore();
      }
    }
    ctx.restore();
  }
}

// Rest Fountain: an octagonal stone basin (with a visible side face for height), a pool,
// a central pillar with a small bowl that spills four streams into the pool. Spent: still,
// dark water and no streams. A plate under it explains what it does.
// Threshold Ember shrine: a stone plinth with a brazier of embers; stand on it to bank.
function drawShrine() {
  const sh = G.shrine; if (!sh) return;
  const x = sh.x, y = sh.y, DL = look().door, live = !sh.used && G.runEmbers > 0, f = clamp(sh.hold / CONFIG.run.shrineHold, 0, 1);
  ctx.save();
  // 0.88: the glowing ring lies on the floor round the foot of the plinth (where you stand), not on its top edge
  const gy = y + 6, rx = 54, ry = 28;   // the ring is the standing spot; the drum stands at its back so you stand in front of it
  if (live || f > 0) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.ellipse(x, gy, rx, ry, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(255,190,110,${0.35 + 0.15 * Math.sin(AT * 3)})`; ctx.stroke();
    for (let i = 0; i < 8; i++) {   // rune ticks on the ring
      const a = i * TAU / 8 + AT * 0.3; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * (rx - 6), gy + Math.sin(a) * (ry - 3)); ctx.lineTo(x + Math.cos(a) * (rx + 4), gy + Math.sin(a) * (ry + 2));
      ctx.strokeStyle = 'rgba(255,190,110,0.4)'; ctx.lineWidth = 1.5; ctx.stroke();
    }
    ctx.restore();
  }
  if (f > 0) {   // hold progress fills the floor ring
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.ellipse(x, gy, rx, ry, 0, -Math.PI / 2, -Math.PI / 2 + TAU * f); ctx.lineWidth = 5; ctx.strokeStyle = '#ffc56b'; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, gy, rx * 0.9, ry * 0.9, 0, 0, TAU); ctx.fillStyle = `rgba(255,170,80,${0.12 * f})`; ctx.fill();
    ctx.restore();
  }
  const yb = y - 12;   // the drum's foot
  ctx.beginPath(); ctx.ellipse(x + 3, yb + 4, 34, 14, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  // plinth: a short stone drum standing on the floor (side face, then top)
  const top = yb - 24, w0 = 28, h0 = 12;
  ctx.beginPath(); ctx.moveTo(x - w0, top); ctx.lineTo(x - w0, yb); ctx.ellipse(x, yb, w0, h0, 0, Math.PI, 0, true); ctx.lineTo(x + w0, top); ctx.closePath();
  ctx.fillStyle = DL.stones[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  const sg = ctx.createLinearGradient(x - w0, 0, x + w0, 0); sg.addColorStop(0, 'rgba(255,255,255,0.08)'); sg.addColorStop(0.6, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,0.35)');
  ctx.fillStyle = sg; ctx.fill();
  ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(x, top + 13, w0, h0, 0, 0.15, Math.PI - 0.15); ctx.stroke();   // a carved band
  ctx.beginPath(); ctx.ellipse(x, top, w0, h0, 0, 0, TAU); ctx.fillStyle = DL.stones[2]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = DL.edge; ctx.beginPath(); ctx.ellipse(x, top - 1, w0 - 5, h0 - 3.5, 0, 0, TAU); ctx.stroke();
  // brazier bowl with embers on top
  const by = top - 6;
  ctx.beginPath(); ctx.ellipse(x, by, 15, 7, 0, 0, TAU); ctx.fillStyle = '#1a110e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, by - 1, 11, 4.5, 0, 0, TAU); ctx.fillStyle = live ? '#ff9a4a' : sh.used ? '#ffd27a' : '#3a2a22'; ctx.fill();
  if (live || sh.used) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    glow(x, by - 4, 46 + 10 * f, '255,170,80', 0.35 + 0.25 * f + 0.08 * Math.sin(AT * 4));
    for (let k = 0; k < 4; k++) { const ph = (AT * 0.7 + k / 4) % 1; ctx.fillStyle = `rgba(255,${200 - Math.round(ph * 90)},110,${1 - ph})`; ctx.fillRect(x + Math.sin(ph * 6 + k * 2) * 6 - 1, by - 4 - ph * 34, 2, 2); }
    ctx.restore();
  }
  // labels
  text('EMBER SHRINE', x, y - 76, 12, '#ffc56b', 'center', '800');
  const msg = sh.used ? `${sh.banked} Embers banked` : G.runEmbers > 0 ? `Stand here to bank ${G.runEmbers}` : 'Nothing to bank';
  text(msg, x, y + 52, 12, sh.used ? '#ffd79a' : COLORS.ui, 'center', '700');
  if (!sh.used) text(`Carried Embers grow ×${CONFIG.run.bossEmberMult} per boss · falling costs half`, x, y + 70, 11, COLORS.uiDim, 'center', '500');
  ctx.restore();
}

function drawFountain() {
  const f = G.fountain; if (!f) return;
  const x = f.x, y = f.y, R = f.r + 8, H = 12, DL = look().door, live = !f.used;
  const oct = (cx, cy, r, sy = 1) => { ctx.beginPath(); for (let k = 0; k < 8; k++) { const a = Math.PI / 8 + k * Math.PI / 4; const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r * sy; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  ctx.save();
  ctx.beginPath(); ctx.ellipse(x + 4, y + H + 6, R + 6, (R + 6) * 0.62, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.42)'; ctx.fill();
  // side face of the basin wall (gives it height)
  oct(x, y + H, R, 0.78); ctx.fillStyle = DL.stones[1]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; oct(x, y + H, R, 0.78); ctx.fill();
  // rim top
  oct(x, y, R, 0.78); ctx.fillStyle = DL.stones[2]; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.lineWidth = 1.2; ctx.strokeStyle = DL.edge; oct(x, y - 1, R - 3, 0.78); ctx.stroke();
  // water
  oct(x, y + 2, R - 10, 0.78);
  const g = ctx.createRadialGradient(x, y, 4, x, y + 2, R);
  if (live) { g.addColorStop(0, '#9ff3ff'); g.addColorStop(0.45, '#2fa9cc'); g.addColorStop(1, '#0d3d58'); }
  else { g.addColorStop(0, '#26364a'); g.addColorStop(1, '#10161f'); }
  ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
  ctx.save(); oct(x, y + 2, R - 10, 0.78); ctx.clip();
  if (live) {   // ripples spreading from where the streams land
    ctx.strokeStyle = 'rgba(220,255,255,0.35)'; ctx.lineWidth = 1.2;
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, lx = x + Math.cos(a) * 26, ly = y + 2 + Math.sin(a) * 20;
      for (let j = 0; j < 2; j++) { const ph = ((AT * 0.9 + j * 0.5 + k * 0.23) % 1); ctx.globalAlpha = 1 - ph; ctx.beginPath(); ctx.ellipse(lx, ly, 3 + ph * 14, (3 + ph * 14) * 0.6, 0, 0, TAU); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  // central pillar + bowl
  ctx.fillStyle = DL.stones[0]; ctx.fillRect(x - 6, y - 12, 12, 16); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.strokeRect(x - 6, y - 12, 12, 16);
  ctx.beginPath(); ctx.ellipse(x, y - 14, 15, 7, 0, 0, TAU); ctx.fillStyle = DL.stones[2]; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x, y - 15, 11, 4.5, 0, 0, TAU); ctx.fillStyle = live ? '#7fe6ff' : '#22303f'; ctx.fill();
  if (live) {
    // four streams arcing from the bowl into the pool, with droplets riding them
    ctx.lineCap = 'round';
    for (let k = 0; k < 4; k++) {
      const a = Math.PI / 4 + k * Math.PI / 2, ex = x + Math.cos(a) * 26, ey = y + 2 + Math.sin(a) * 20, sx = x + Math.cos(a) * 11, sy = y - 15 + Math.sin(a) * 4.5;
      const cx = (sx + ex) / 2 + Math.cos(a) * 6, cy = Math.min(sy, ey) - 10;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo(cx, cy, ex, ey);
      ctx.strokeStyle = 'rgba(190,250,255,0.75)'; ctx.lineWidth = 2.2; ctx.stroke();
      for (let j = 0; j < 2; j++) {
        const t = (AT * 1.6 + j * 0.5 + k * 0.17) % 1, mt = 1 - t;
        const dx = mt * mt * sx + 2 * mt * t * cx + t * t * ex, dy = mt * mt * sy + 2 * mt * t * cy + t * t * ey;
        circlePath(ctx, dx, dy, 1.6); ctx.fillStyle = '#f2ffff'; ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'lighter';
    glow(x, y, R * 1.8, '120,240,255', 0.3 + 0.08 * Math.sin(AT * 2));
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();
  // plate when the player is close
  const p = G.player;
  const near = p && !p.dead ? clamp((200 - dist(p.x, p.y, x, y)) / 60, 0, 1) : 0;
  if (near > 0) {
    const label = live ? `Rest Fountain · step in to heal ${Math.round(CONFIG.run.fountainHealPct * 100)}%` : 'Rest Fountain · spent';
    ctx.save(); ctx.globalAlpha = near;
    ctx.font = `700 12px ${FONT_UI}`;
    const lw = ctx.measureText(label).width + 22, ly = y + R + H + 18;
    roundRectPath(ctx, x - lw / 2, ly - 11, lw, 22, 11);
    ctx.fillStyle = 'rgba(10,7,20,0.82)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(120,240,255,0.7)'; ctx.stroke();
    text(label, x, ly + 1, 12, '#ffffff', 'center', '700');
    ctx.restore();
  }
}

function drawPickups(alpha) {
  for (const k of G.pickups) {
    const x = ix(k, alpha), y = iy(k, alpha);
    if (k.kind === 'ember') {   // 0.89: hovers over its own small shadow (depth)
      const es = 2.5 + Math.min(3, k.value - 1) * 0.9, still = !(k.vacuum || k.ht), bobE = still ? Math.sin(AT * 4 + k.x) * 1.5 - 7 : 0;
      if (still) { ctx.beginPath(); ctx.ellipse(x, y + 5, es + 2.5, (es + 2.5) * 0.38, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fill(); }
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(x, y + bobE, 8 + es * 2, '255,170,70', 0.75); ctx.restore();
      ctx.save(); ctx.translate(x, y + bobE); ctx.rotate(AT * 3 + k.x);
      drawDiamond(0, 0, es + 1); ctx.fillStyle = COLORS.outline; ctx.fill();
      drawDiamond(0, 0, es); ctx.fillStyle = '#ffc56b'; ctx.fill();
      drawDiamond(0, 0, es * 0.4); ctx.fillStyle = '#fff4d6'; ctx.fill();
      ctx.restore();
      continue;
    }
    // rewards (0.89 depth): a glowing rune on the floor, a soft shaft of light up to the icon,
    // motes rising along it, the icon hovering higher and swaying a little
    const bob = Math.sin(AT * 3 + k.x) * 3, s = Math.min(1, k.t / 0.3), rgb = REWARD_RGB[k.kind], fy = y + 16, iy0 = y + bob - 10;
    const pulse = 0.5 + 0.5 * Math.sin(AT * 2.4 + k.x);
    ctx.beginPath(); ctx.ellipse(x, fy, 13 - bob * 0.5, 4.2 - bob * 0.15, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.38)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.ellipse(x, fy, 22 * s, 7 * s, 0, 0, TAU); ctx.strokeStyle = `rgba(${rgb},${0.35 + 0.3 * pulse})`; ctx.lineWidth = 1.6; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, fy, 15 * s, 4.8 * s, 0, 0, TAU); ctx.strokeStyle = `rgba(${rgb},0.25)`; ctx.lineWidth = 1; ctx.stroke();
    const sg = ctx.createLinearGradient(0, fy, 0, iy0 - 6);
    sg.addColorStop(0, `rgba(${rgb},${0.28 * s})`); sg.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = sg; ctx.beginPath(); ctx.moveTo(x - 11, fy); ctx.lineTo(x - 6, iy0 - 6); ctx.lineTo(x + 6, iy0 - 6); ctx.lineTo(x + 11, fy); ctx.closePath(); ctx.fill();
    for (let i = 0; i < 3; i++) { const ph = (AT * 0.7 + i / 3 + k.x * 0.01) % 1; glow(x + Math.sin(ph * 6 + i * 2) * 7, lerp(fy, iy0, ph), 3, rgb, 0.8 * Math.sin(ph * Math.PI) * s); }
    glow(x, iy0, 38, rgb, 0.6);
    ctx.restore();
    ctx.save(); ctx.translate(x, iy0); ctx.rotate(Math.sin(AT * 1.8 + k.x) * 0.08);   // a gentle sway (0.90: the coin turn squashed the round boon into an egg)
    drawRewardIcon(k.kind, 0, 0, 14 * easeOutBack(s));
    ctx.restore();
  }
}

// Pre-rendered flame tongues (two shapes), drawn scaled/skewed for flicker. Rendering a
// sprite is far cheaper than building gradients per flame per frame.
const FLAME_SPRITES = (() => {
  const make = (split) => {
    const W = 48, H = 96, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), cx = W / 2, by = H - 8;
    g.filter = 'blur(0.8px)';   // soft edges: reads as fire, not as cut-out petals
    const tongue = (w, h, tipX) => {
      g.beginPath();
      g.moveTo(cx - w, by - w * 0.6);
      g.bezierCurveTo(cx - w * 1.05, by - h * 0.45, cx - w * 0.2, by - h * 0.7, cx + tipX, by - h);
      g.bezierCurveTo(cx + w * 0.35, by - h * 0.62, cx + w * 1.05, by - h * 0.42, cx + w, by - w * 0.6);
      g.arc(cx, by - w * 0.6, w, 0, Math.PI);
      g.closePath();
    };
    let gr = g.createLinearGradient(0, by, 0, 6);
    gr.addColorStop(0, 'rgba(200,30,10,0.8)'); gr.addColorStop(0.3, 'rgba(255,90,25,0.82)'); gr.addColorStop(0.7, 'rgba(255,170,50,0.55)'); gr.addColorStop(1, 'rgba(255,210,90,0)');
    g.fillStyle = gr;
    tongue(15, 84, split ? -6 : 3); g.fill();
    if (split) { tongue(9, 60, 12); g.fill(); }
    gr = g.createLinearGradient(0, by, 0, by - 60);
    gr.addColorStop(0, 'rgba(255,245,200,0.85)'); gr.addColorStop(0.5, 'rgba(255,215,120,0.6)'); gr.addColorStop(1, 'rgba(255,200,90,0)');
    g.fillStyle = gr; tongue(7, 40, split ? -3 : 1); g.fill();
    return c;
  };
  return [make(false), make(true)];
})();
// Cached round radial-gradient sprites (scorch, coals, frost patch) drawn as ellipses.
const RADIAL_SPRITES = {};
function radialSprite(key, stops) {
  let c = RADIAL_SPRITES[key];
  if (!c) {
    c = document.createElement('canvas'); c.width = c.height = 64;
    const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 1, 32, 32, 32);
    for (const [o, col] of stops) gr.addColorStop(o, col);
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    RADIAL_SPRITES[key] = c;
  }
  return c;
}
function drawRadial(key, stops, x, y, rx, ry, alpha) {
  if (alpha <= 0.01) return;
  const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * alpha;
  ctx.drawImage(radialSprite(key, stops), x - rx, y - ry, rx * 2, ry * 2);
  ctx.globalAlpha = a0;
}
const SCORCH_STOPS = [[0, 'rgba(20,6,4,0.95)'], [0.6, 'rgba(40,12,8,0.6)'], [1, 'rgba(40,12,8,0)']];
const COAL_STOPS = [[0, 'rgba(255,190,90,1)'], [0.5, 'rgba(255,90,30,0.64)'], [1, 'rgba(255,60,20,0)']];
const NOVA_STOPS = [[0, 'rgba(225,248,255,0.5)'], [0.75, 'rgba(150,215,255,0.35)'], [0.95, 'rgba(200,240,255,0.55)'], [1, 'rgba(200,240,255,0)']];
const FROST_STOPS = [[0, 'rgba(200,240,255,0.55)'], [0.7, 'rgba(140,210,255,0.25)'], [1, 'rgba(140,210,255,0)']];
// One flame tongue rooted at (x, y): w = width in px, h = height in px, sway = tip lean.
function drawFlame(x, y, w, h, sway, variant, alpha) {
  if (h < 1 || alpha <= 0.01) return;
  const img = FLAME_SPRITES[variant & 1];
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.translate(x, y); ctx.transform(1, 0, sway, 1, 0, 0);
  ctx.drawImage(img, -w / 2, -h, w, h * (96 / 88));
  ctx.restore();
}

function drawFires() {
  if (!G.fires.length) return;
  // scorched floor first (normal blending), then the flames on top
  for (const f of G.fires) {
    const fade = Math.min(1, (f.life - f.t) / 0.6), grow = Math.min(1, f.t / 0.12);
    drawRadial('scorch', SCORCH_STOPS, f.x, f.y + 2, f.r * 1.1, f.r * 0.7, 0.45 * fade * grow);
  }
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const f of G.fires) {   // glowing bed of coals
    const fade = Math.min(1, (f.life - f.t) / 0.5), grow = Math.min(1, f.t / 0.12);
    drawRadial('coal', COAL_STOPS, f.x, f.y, f.r * 1.5, f.r * 0.95, 0.6 * fade * grow);
  }
  for (const f of G.fires) {
    const fade = Math.min(1, (f.life - f.t) / 0.6), grow = easeOutCubic(Math.min(1, f.t / 0.15)), sd = f.seed || 0;
    for (let i = 0; i < 2; i++) {
      const ox = (i - 0.5) * f.r * 0.55 + Math.sin(sd + i * 2.1) * 4, oy = Math.cos(sd + i * 1.7) * f.r * 0.2;
      const big = 1.1 + 0.6 * (((sd * 7 + i * 3) | 0) % 3) / 2;
      const fl = 0.7 + 0.3 * Math.sin(AT * (11 + i * 4) + sd + i) * Math.sin(AT * 6.3 + i * 2 + sd);
      const h = f.r * big * fl * grow * (0.3 + 0.7 * fade);
      drawFlame(f.x + ox, f.y + oy + 5, f.r * 0.95, h * 0.95, Math.sin(AT * 4 + sd + i) * 0.22, (i + (sd | 0)) & 1, 0.85 * fade);
    }
  }
  ctx.restore();
}

function sectorPath(z, r0, r1) {
  ctx.beginPath(); ctx.arc(z.x, z.y, r1, z.a - z.half, z.a + z.half); ctx.arc(z.x, z.y, r0, z.a + z.half, z.a - z.half, true); ctx.closePath();
}
function drawZones() {
  if (!G.zones.length) return;
  ctx.save(); ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();
  for (const z of G.zones) {
    const far = 1500;
    if (z.t < z.delay) {   // telegraph: the wedge fills from the boss outwards
      const k = clamp(z.t / z.delay, 0, 1);
      sectorPath(z, z.r0, far); ctx.fillStyle = `rgba(255,45,85,${0.07 + 0.11 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2.5; ctx.stroke();
      sectorPath(z, z.r0, z.r0 + (900 - z.r0) * k); ctx.fillStyle = 'rgba(255,110,60,0.18)'; ctx.fill();
    } else {   // molten floor
      const lt = z.t - z.delay, fade = Math.min(1, lt / 0.25, (z.life - lt) / 0.5);
      ctx.globalAlpha = fade;
      sectorPath(z, z.r0, far);
      const g = ctx.createRadialGradient(z.x, z.y, z.r0, z.x, z.y, 700);
      g.addColorStop(0, 'rgba(255,170,70,0.6)'); g.addColorStop(0.4, 'rgba(240,80,25,0.5)'); g.addColorStop(1, 'rgba(150,30,10,0.45)');
      ctx.fillStyle = g; ctx.fill();
      ctx.save(); sectorPath(z, z.r0, far); ctx.clip();
      ctx.fillStyle = 'rgba(40,14,8,0.55)';   // cooling crust plates drifting on the lava
      for (let i = 0; i < 26; i++) {
        const u = ((i * 0.618 + z.seed) % 1), v = ((i * 0.382 + z.seed * 1.7) % 1);
        const a = z.a + (u * 2 - 1) * z.half, d = z.r0 + 30 + v * 620 + Math.sin(AT * 0.7 + i) * 6;
        ctx.beginPath(); ctx.ellipse(z.x + Math.cos(a) * d, z.y + Math.sin(a) * d, 10 + (i % 4) * 4, 5 + (i % 3) * 2, a + i, 0, TAU); ctx.fill();
      }
      ctx.restore();
      ctx.save(); ctx.setLineDash([10, 8]); ctx.lineDashOffset = -AT * 40;
      sectorPath(z, z.r0, far); ctx.strokeStyle = 'rgba(255,60,95,0.7)'; ctx.lineWidth = 2.5; ctx.stroke(); ctx.restore();
      ctx.globalAlpha = 1;
    }
  }
  ctx.restore();
}
function drawFirePools() {
  for (const f of G.firePools) {
    if (f.kind === 'spore') { drawSporeCloud(f); continue; }
    const fade = Math.min(1, (f.life - f.t) / 0.5), grow = easeOutCubic(Math.min(1, f.t / 0.2)), sd = f.seed;
    drawRadial('scorch', SCORCH_STOPS, f.x, f.y + 2, f.r * 1.15, f.r * 0.75, 0.55 * fade);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    drawRadial('coal', COAL_STOPS, f.x, f.y, f.r * 1.25, f.r * 0.8, 0.6 * fade * grow);
    for (let i = 0; i < 4; i++) {
      const a = sd + i * 1.7, ox = Math.cos(a) * f.r * 0.45, oy = Math.sin(a) * f.r * 0.3;
      const fl = 0.7 + 0.3 * Math.sin(AT * (11 + i * 3) + sd + i);
      drawFlame(f.x + ox, f.y + oy + 6, f.r * 0.7, f.r * 1.05 * fl * grow * (0.4 + 0.6 * fade), Math.sin(AT * 4 + i) * 0.2, i & 1, 0.85 * fade);
    }
    ctx.restore();
    // hostile rim, same language as every other enemy telegraph
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(AT * 1.5); ctx.setLineDash([6, 8]);
    ctx.strokeStyle = `rgba(255,60,95,${0.55 * fade})`; ctx.lineWidth = 2; circlePath(ctx, 0, 0, f.r); ctx.stroke();
    ctx.restore();
  }
}
function drawHazardsAndRings(alpha) {
  for (const h of G.hazards) {
    if (h.t < 0) continue;
    ctx.save(); ctx.translate(h.x, h.y);
    if (!h.done) {
      const k = clamp(h.t / h.delay, 0, 1);
      circlePath(ctx, 0, 0, h.r); ctx.fillStyle = `rgba(255,45,85,${0.08 + 0.12 * k})`; ctx.fill();
      ctx.strokeStyle = `rgba(255,60,95,${0.5 + 0.45 * k})`; ctx.lineWidth = 2; ctx.stroke();
      circlePath(ctx, 0, 0, h.r * k); ctx.fillStyle = 'rgba(255,90,120,0.22)'; ctx.fill();
      const fiery = h.kind === 'blast' || h.kind === 'lob';
      const sun = h.kind === 'sun';   // 0.97: sunshaft flare (gold dashes inside the usual red danger circle)
      ctx.rotate(AT * (h.kind === 'blast' ? 2 + 6 * k : 2)); ctx.strokeStyle = sun ? `rgba(255,220,130,${0.5 + 0.45 * k})` : h.kind === 'slam' || fiery ? `rgba(255,170,90,${0.4 + 0.4 * k})` : `rgba(98,227,154,${0.4 + 0.4 * k})`; ctx.setLineDash([6, 8]);
      circlePath(ctx, 0, 0, h.r - 6); ctx.stroke();
      ctx.setLineDash([]); ctx.rotate(-AT * (h.kind === 'blast' ? 2 + 6 * k : 2));
      depthCircle(0, 0, h.r, sun ? '255,210,130' : h.kind === 'slam' || fiery ? '255,120,90' : h.kind === 'hex' || !h.kind ? '98,227,154' : '255,70,100', k);
    } else {
      const k = 1 - (h.t - h.delay) / 0.25;
      ctx.globalCompositeOperation = 'lighter';
      glow(0, 0, h.r * 1.4, h.kind === 'sun' ? '255,230,170' : h.kind === 'slam' || h.kind === 'blast' || h.kind === 'lob' ? '255,150,80' : '98,227,154', 0.6 * k);
    }
    ctx.restore();
    if (h.kind === 'lob' && !h.done) {   // the fire pot in flight: shadow on the ground, pot on an arc above it
      const k = clamp(h.t / h.delay, 0, 1), gx = lerp(h.sx, h.x, k), gy = lerp(h.sy, h.y, k), hgt = Math.sin(Math.PI * k) * h.arc + (h.h0 || 0) * (1 - k);
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(gx, gy, 7 - 3 * Math.sin(Math.PI * k), 4 - 2 * Math.sin(Math.PI * k), 0, 0, TAU); ctx.fill();
      const seed = h.look === 'seed', big = h.pod ? 1.5 : 1, mort = h.look === 'mortar';   // 0.97.04: the Thornmother's seeds / brood pods are green; 0.97.23: Mortar affix shots are pink
      ctx.globalCompositeOperation = 'lighter'; glow(gx, gy - hgt, 26 * big, seed ? '170,240,110' : mort ? '255,122,217' : '255,140,50', 0.85);
      if (Math.random() < 0.5) addP(seed ? { type: 'dot', x: gx + fxRand(-3, 3), y: gy - hgt, vx: fxRand(-20, 20), vy: fxRand(-20, 20), life: 0.35, size: 2, color: '#d8f27a', drag: 2 } : { type: 'cinder', x: gx + fxRand(-3, 3), y: gy - hgt, vx: fxRand(-20, 20), vy: fxRand(-20, 20), life: 0.35, size: 2, drag: 2 });
      ctx.globalCompositeOperation = 'source-over';
      if (seed) { ctx.beginPath(); ctx.ellipse(gx, gy - hgt, 6.5 * big, 8 * big, Math.sin(k * 9) * 0.6, 0, TAU); ctx.fillStyle = '#4f7a3e'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
        circlePath(ctx, gx - 1, gy - hgt - 1, 3 * big); ctx.fillStyle = '#d8f27a'; ctx.fill(); }
      else {
      circlePath(ctx, gx, gy - hgt, 6.5); ctx.fillStyle = mort ? '#5a1a4a' : '#5a2c1a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COLORS.outline; ctx.stroke();
      circlePath(ctx, gx - 1, gy - hgt - 1, 3.2); ctx.fillStyle = mort ? '#ffa6ea' : '#ffcf7a'; ctx.fill(); }
      ctx.restore();
    }
  }
  for (const r of G.rings) {
    ctx.save();
    ctx.beginPath(); ctx.rect(FLOOR.x0, FLOOR.y0, FLOOR.x1 - FLOOR.x0, FLOOR.y1 - FLOOR.y0); ctx.clip();   // 0.97.57 (#47): a ring runs along the floor, never over the walls (the boss bar sits on the top wall)
    const k = r.kind === 'pollen' ? 1 : 1 - r.r / r.maxR, pol = r.kind === 'pollen';   // 0.97.04: the pollen burst keeps full strength to the walls
    const c0 = pol ? '214,236,90' : '255,120,60', c1 = pol ? '255,252,190' : '255,210,140', c2 = pol ? '230,240,120' : '255,170,100';
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = `rgba(${c0},${0.35 * k + 0.15})`; ctx.lineWidth = r.thick + 10;
    circlePath(ctx, r.x, r.y, r.r); ctx.stroke();
    ctx.strokeStyle = `rgba(${c1},${0.7 * k + 0.25})`; ctx.lineWidth = r.thick * 0.6;
    circlePath(ctx, r.x, r.y, r.r); ctx.stroke();
    for (let j = 1; j <= 4; j++) { ctx.strokeStyle = `rgba(${c2},${(0.5 * k + 0.2) * (1 - j / 5)})`; ctx.lineWidth = 2.5; circlePath(ctx, r.x, r.y - j * r.thick * 0.55, r.r); ctx.stroke(); }   // the wave has height (side view)
    if (pol && ART_DETAIL) for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + r.r * 0.002, qx = r.x + Math.cos(a) * r.r, qy = r.y + Math.sin(a) * r.r; if (qx < FLOOR.x0 || qx > FLOOR.x1 || qy < FLOOR.y0 || qy > FLOOR.y1) continue; addP({ type: 'dot', x: r.x + Math.cos(a) * r.r, y: r.y + Math.sin(a) * r.r, vx: 0, vy: -30, life: 0.3, size: 2, color: '#f4e27a', drag: 1 }); }
    ctx.restore();
  }
}

function drawEntities(alpha) {
  const list = [];
  const p = G.player;
  if (p && !p.dead) list.push({ o: p, x: ix(p, alpha), y: iy(p, alpha), pl: true });
  if (G.coop) { const q = heroBody(coopOther()); if (!q.dead) list.push({ o: q, x: ix(q, alpha), y: iy(q, alpha), mate: true }); for (const a of G.coop.heroes[coopOther()].allies) list.push({ o: a, x: ix(a, alpha), y: iy(a, alpha), ally: true }); }
  for (const e of G.enemies) list.push({ o: e, x: ix(e, alpha), y: iy(e, alpha), pl: false });
  if (G.allies) for (const a of G.allies) list.push({ o: a, x: ix(a, alpha), y: iy(a, alpha), ally: true });   // 0.97.67: the summoner's demon (10b)
  ART_DETAIL = G.enemies.length <= 16;
  for (const it of list) if (it.ally || (!it.mate && !sideArtOn(it.o)) || it.o.airH > 0) drawShadow(it.x, it.y, it.o.r);   // side art draws its own shadow at the feet
  // 0.97: the court's columns stand upright in side view, sorted with the bodies by their front edge
  if (G.arena && look().columns) for (const o of G.arena.obstacles) if (o.column) list.push({ col: o, y: o.y + o.h });
  list.sort((a, b) => a.y - b.y);
  drawCorpses();
  drawGhosts();
  for (const it of list) { if (it.col) drawCourtColumn(it.col); else if (it.pl) drawPlayer(it.o, it.x, it.y); else if (it.mate) withHero(coopOther(), () => drawPlayer(it.o, it.x, it.y)); else if (it.ally) drawDemon(it.o, it.x, it.y); else drawEnemy(it.o, it.x, it.y); }
}

// Enemy shots (0.89 art). Bonecaller: a bone bolt with a pink head and fletching. Warden: a
// burning orb with a comet tail and two orbiting sparks. In side view a shot flies at mid-body
// height (SHOT_FLY) over its ground path, with a shadow on the floor; it starts at the weapon
// (pr.vo, set from the drawn bow tip / chest) and runs in a straight line onto that height, reaching
// it where the player stood along the aim (pr.vm, from aimMergeDist), so bolt and aim line are one
// straight line from the weapon to the target (0.90.1; was a curve over 90 px).
const SHOT_FLY = -6, SHOT_MERGE = 90;
function shotOffset(vo, d, merge = SHOT_MERGE) {   // visual offset from the ground path after d px of travel
  const fly = SHOT_FLY;
  if (!vo) return [0, fly];
  const f = clamp(d / Math.max(1, merge), 0, 1);
  return [vo.x * (1 - f), lerp(vo.y, fly, f)];
}
// How far along a shot's ground path (from its start point, e.r + 6 out) it meets the player.
function aimMergeDist(e, dir) {
  const p = G.player, s0 = e.r + 6;
  if (!p) return SHOT_MERGE;
  return clamp((p.x - e.x) * Math.cos(dir) + (p.y - e.y) * Math.sin(dir) - s0, 50, 1200);
}
function drawProjectiles(alpha) {
  ctx.save();
  for (const pr of G.projectiles) {
    if (pr.kind === 'crescent') { drawCrescentShot(pr, alpha); continue; }   // 16q
    if (pr.kind === 'sunwave') { drawSunwaveShot(pr, alpha); continue; }     // the Eclipsed King (16r)
    const gx = ix(pr, alpha), gy = iy(pr, alpha);
    const sp = Math.hypot(pr.vx, pr.vy) || 1, d = pr.age * sp;
    const [ox, oy] = shotOffset(pr.vo, d, pr.vm), [ox2, oy2] = shotOffset(pr.vo, d + 12, pr.vm);
    const x = gx + ox, y = gy + oy;
    const vx = pr.vx / sp * 12 + ox2 - ox, vy = pr.vy / sp * 12 + oy2 - oy, vl = Math.hypot(vx, vy) || 1, ux = vx / vl, uy = vy / vl;
    const L = Math.min(pr.kind === 'orb' ? 34 : 46, d * 0.9 + 4);
    const grow = Math.min(1, 0.45 + pr.age * 10), vr = pr.vr * grow;
    { ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(gx, gy + 9, vr * 0.9, vr * 0.35, 0, 0, TAU); ctx.fill(); }
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(uy, ux));
    // trail: a tapered ribbon of light
    ctx.globalCompositeOperation = 'lighter';
    const tg = ctx.createLinearGradient(0, 0, -L, 0);
    tg.addColorStop(0, 'rgba(255,90,140,0.85)'); tg.addColorStop(0.5, 'rgba(255,60,110,0.35)'); tg.addColorStop(1, 'rgba(255,60,110,0)');
    ctx.fillStyle = tg;
    const tw = pr.kind === 'orb' ? vr * 0.95 : vr * 0.55;
    ctx.beginPath(); ctx.moveTo(0, -tw); ctx.quadraticCurveTo(-L * 0.4, -tw * 0.7, -L, Math.sin(pr.age * 30) * 1.5); ctx.quadraticCurveTo(-L * 0.4, tw * 0.7, 0, tw); ctx.closePath(); ctx.fill();
    if (pr.kind === 'orb') {
      glow(0, 0, vr * 3.2, '255,70,120', 0.6);
      ctx.globalCompositeOperation = 'source-over';
      circlePath(ctx, 0, 0, vr); const og = ctx.createRadialGradient(vr * 0.3, -vr * 0.2, vr * 0.1, 0, 0, vr);
      og.addColorStop(0, '#fff3f6'); og.addColorStop(0.35, '#ff7aa6'); og.addColorStop(1, '#a3123f'); ctx.fillStyle = og; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#2a0412'; ctx.stroke();
      ctx.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 2; k++) { const a = pr.age * 14 + k * Math.PI; glow(Math.cos(a) * vr * 1.35, Math.sin(a) * vr * 0.6, 4, '255,200,220', 0.9); }
    } else {   // bone bolt
      const s = vr / 6;   // a touch bigger than the old orb's core, so it reads at a glance
      glow(6 * s, 0, vr * 2.4, '255,70,120', 0.55);
      ctx.globalCompositeOperation = 'source-over'; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-15 * s, 0); ctx.lineTo(3 * s, 0); ctx.strokeStyle = '#2a0412'; ctx.lineWidth = 3.4 * s; ctx.stroke(); ctx.strokeStyle = '#ece0c8'; ctx.lineWidth = 1.7 * s; ctx.stroke();
      for (const sg of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-10 * s, 0); ctx.lineTo(-16 * s, sg * 4 * s); ctx.lineTo(-13 * s, 0); ctx.closePath(); ctx.fillStyle = '#c4507a'; ctx.fill(); ctx.lineWidth = 0.8; ctx.strokeStyle = '#2a0412'; ctx.stroke(); }
      ctx.beginPath(); ctx.moveTo(10 * s, 0); ctx.lineTo(1 * s, -4 * s); ctx.lineTo(3 * s, 0); ctx.lineTo(1 * s, 4 * s); ctx.closePath();
      ctx.fillStyle = COLORS.enemyShot; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#2a0412'; ctx.stroke();
      ctx.globalCompositeOperation = 'lighter'; glow(5 * s, 0, 5 * s, '255,235,240', 0.9);
    }
    ctx.restore();
  }
  ctx.restore();
}

function bigBurst(p) {   // 0.97.88 (decision 026): the player's big bursts, drawn at CONFIG.feel.bigBurst.alpha; a foe's own particles (p.foe) keep full light
  if (p.foe) return false;
  const B = CONFIG.feel.bigBurst;
  return p.type === 'pillar' || p.type === 'frostnova' || (p.type === 'ring' && (p.width >= B.ringWidth || p.r1 >= B.ringR)) || (p.type === 'slash' && p.heavy);
}
function drawSlash(p, k, f = 1) {
  const t = 1 - k, a0 = p.ang - p.arc / 2, a1 = p.ang + p.arc / 2;
  const R = p.rOut * (0.88 + 0.12 * easeOutCubic(t)), T = (p.heavy ? 22 : 15) * (0.45 + 0.55 * k), N = 20;
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = Math.min(1, k * 1.4) * f;
  ctx.beginPath();
  for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N; ctx.lineTo(p.x + Math.cos(a) * R, p.y + Math.sin(a) * R); }
  for (let i = N; i >= 0; i--) { const a = a0 + (a1 - a0) * i / N, th = Math.sin(Math.PI * i / N) * T; ctx.lineTo(p.x + Math.cos(a) * (R - th), p.y + Math.sin(a) * (R - th)); }
  ctx.closePath();
  ctx.fillStyle = p.heavy ? 'rgba(170,250,255,0.75)' : 'rgba(130,236,255,0.6)'; ctx.fill();
  ctx.beginPath(); ctx.arc(p.x, p.y, R, a0 + 0.1, a1 - 0.1);
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2 * k + 0.5; ctx.stroke();
}

function drawParticles() {
  ctx.save(); ctx.lineCap = 'round';
  for (const p of G.particles) {
    const k = clamp(p.life / p.max, 0, 1), f = bigBurst(p) ? CONFIG.feel.bigBurst.alpha : 1;   // 0.97.88 (decision 026, HD-079)
    switch (p.type) {
      case 'spark':
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.strokeStyle = p.color; ctx.lineWidth = p.size;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035); ctx.stroke();
        break;
      case 'dot':
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k;
        ctx.fillStyle = p.color; circlePath(ctx, p.x, p.y, p.size * (0.4 + 0.6 * k)); ctx.fill();
        break;
      case 'smoke':
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.5 * k;
        ctx.fillStyle = p.color; circlePath(ctx, p.x, p.y, p.size * (1.6 - 0.6 * k)); ctx.fill();
        break;
      case 'ring': {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k * f;
        ctx.strokeStyle = p.color; ctx.lineWidth = p.width * k + 0.5;
        const rr = lerp(p.r0, p.r1, easeOutCubic(1 - k));
        circlePath(ctx, p.x, p.y, rr); ctx.stroke();
        if (p.width >= 4) for (let j = 1; j <= 3; j++) { ctx.globalAlpha = k * (1 - j / 4) * 0.6 * f; ctx.lineWidth = Math.max(1, p.width * k * 0.5); circlePath(ctx, p.x, p.y - j * p.width * 0.9 * k, rr); ctx.stroke(); }   // a wall of light (side view)
        break;
      }
      case 'pillar': {   // side view blast: a column of light that rises and fades
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = f;
        const u = 1 - k, h = p.r * (1.2 + 1.6 * u), w = p.r * (0.9 - 0.4 * u);
        const g = ctx.createLinearGradient(0, p.y, 0, p.y - h);
        g.addColorStop(0, `rgba(${p.color},${0.55 * k})`); g.addColorStop(0.4, `rgba(${p.color},${0.3 * k})`); g.addColorStop(1, `rgba(${p.color},0)`);
        ctx.beginPath(); ctx.ellipse(p.x, p.y - h * 0.45, w, h * 0.55, 0, 0, TAU); ctx.fillStyle = g; ctx.fill();
        glow(p.x, p.y - p.r * 0.2, p.r * 0.9, p.color, 0.5 * k);
        break;
      }
      case 'cinder': { // rising ember: white-hot -> orange -> deep red, wobbling as it climbs
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.6);
        ctx.fillStyle = k > 0.65 ? '#fff0b8' : k > 0.35 ? '#ffa23a' : '#ff4a1e';
        const wx = p.wob !== undefined ? Math.sin(p.wob + p.life * 14) * 1.6 : 0, sz = p.size * (0.5 + 0.5 * k);
        ctx.save(); ctx.translate(p.x + wx, p.y); ctx.rotate(Math.PI / 4); ctx.fillRect(-sz / 2, -sz / 2, sz, sz); ctx.restore();
        break;
      }
      case 'shard': { // ice splinter thrown off when a foe is first slowed
        ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = Math.min(1, k * 1.5);
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.beginPath(); ctx.moveTo(p.size * 1.6, 0); ctx.lineTo(0, p.size * 0.45); ctx.lineTo(-p.size * 0.8, 0); ctx.lineTo(0, -p.size * 0.45); ctx.closePath();
        ctx.fillStyle = '#e8fbff'; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = '#4c9ccc'; ctx.stroke();
        ctx.restore();
        break;
      }
      case 'frostmote': { // tiny four-point frost glint drifting down
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.min(1, k * 1.4) * 0.9;
        ctx.strokeStyle = '#d8f6ff'; ctx.lineWidth = 1.1;
        const r = p.size;
        ctx.beginPath(); ctx.moveTo(p.x - r, p.y); ctx.lineTo(p.x + r, p.y); ctx.moveTo(p.x, p.y - r); ctx.lineTo(p.x, p.y + r); ctx.stroke();
        break;
      }
      case 'frostnova': { // ice spikes burst out over a frost disc, then thaw
        const t = 1 - k, grow = easeOutCubic(Math.min(1, t * 2.2)), rad = p.R * grow, fade = t < 0.45 ? 1 : 1 - (t - 0.45) / 0.55;
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 0.38 * fade * f; drawRadial('novaDisc', NOVA_STOPS, p.x, p.y, rad, rad, 1);
        ctx.globalAlpha = 0.28 * fade * f; ctx.strokeStyle = '#e6fbff'; ctx.lineWidth = 1.1;
        for (let i = 0; i < 6; i++) { // snowflake etched into the frost
          const a = p.seed + i * TAU / 6, ex = p.x + Math.cos(a) * rad * 0.7, ey = p.y + Math.sin(a) * rad * 0.7;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(ex, ey);
          const mx = p.x + Math.cos(a) * rad * 0.42, my = p.y + Math.sin(a) * rad * 0.42;
          for (const s2 of [-1, 1]) { ctx.moveTo(mx, my); ctx.lineTo(mx + Math.cos(a + s2 * 0.7) * rad * 0.16, my + Math.sin(a + s2 * 0.7) * rad * 0.16); }
          ctx.stroke();
        }
        ctx.globalAlpha = 0.65 * fade * f;
        const N = 16;
        for (let i = 0; i < N; i++) { // ring of ice spikes pointing outwards
          const a = p.seed + (i + 0.5) * TAU / N, len = (i % 2 ? 0.28 : 0.4) * p.R * grow, base = rad - len * 0.35;
          const bx = p.x + Math.cos(a) * base, by = p.y + Math.sin(a) * base;
          ctx.save(); ctx.translate(bx, by); ctx.rotate(a);
          ctx.beginPath(); ctx.moveTo(0, -4); ctx.lineTo(len, 0); ctx.lineTo(0, 4); ctx.lineTo(-len * 0.25, 0); ctx.closePath();
          ctx.fillStyle = '#eafcff'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#3f8fc4'; ctx.stroke();
          ctx.beginPath(); ctx.moveTo(0, -1); ctx.lineTo(len * 0.8, 0); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1; ctx.stroke();
          ctx.restore();
        }
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 * (1 - t) * f;
        ctx.strokeStyle = '#bff0ff'; ctx.lineWidth = 2; circlePath(ctx, p.x, p.y, rad); ctx.stroke();
        break;
      }
      case 'slash': drawSlash(p, k, f); break;
      case 'bolt': {
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = k;
        const R = mulberry32(p.seed | 0), n = 6, dx = p.x2 - p.x, dy = p.y2 - p.y, l = Math.hypot(dx, dy) || 1;
        const nx = -dy / l, ny = dx / l;
        ctx.beginPath(); ctx.moveTo(p.x, p.y);
        for (let i = 1; i < n; i++) { const o = (R() - 0.5) * 18; ctx.lineTo(p.x + dx * i / n + nx * o, p.y + dy * i / n + ny * o); }
        ctx.lineTo(p.x2, p.y2);
        ctx.strokeStyle = `rgba(${p.rgb || '255,240,120'},0.9)`; ctx.lineWidth = 3; ctx.stroke();   // rgb: Soul Drain's pale violet (0.97.08)
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.2; ctx.stroke();
        break;
      }
    }
  }
  ctx.restore();
}

function drawTexts() {
  ctx.save(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (const t of G.texts) {
    const age = t.max - t.life, s = age < 0.12 ? easeOutBack(age / 0.12) : 1;
    ctx.globalAlpha = Math.min(1, t.life / 0.3);
    ctx.font = `800 ${Math.max(1, Math.round(t.size * s))}px ${FONT_UI}`;
    ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,5,20,0.9)'; ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
  }
  ctx.restore();
}

function drawScreenOverlays() {
  ctx.drawImage(vignetteCanvas, 0, 0, 1280, 720);
  const p = G.player;
  let red = G.hurtFlash * 0.5;
  if (p && !p.dead && p.hp / p.maxHp < 0.3) red = Math.max(red, 0.12 + 0.08 * Math.sin(AT * 6));
  if (red > 0.01) {
    const g = ctx.createRadialGradient(640, 360, 220, 640, 360, 760);
    g.addColorStop(0, 'rgba(255,30,60,0)'); g.addColorStop(1, `rgba(255,30,60,${red})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  }
}

function drawBackdrop() {
  ctx.drawImage(staticCanvas, 0, 0, 1280, 720);
  drawTorches(); drawFog(); drawAmbient();
}

function drawWorld(alpha) {
  drawBackdrop();
  drawDoors();
  drawFountain();
  drawShrine();
  drawForgeObj();   // 0.97.30 (17f)
  drawFires();
  // 0.97.88 (decision 026, HD-078): the player's floor marks first ...
  if (G.tal) drawTalentGround(alpha);   // 0.97.87: talent tells on the floor (16w)
  drawRunes(); drawRunePreview();   // the Staff's runes (0.96, 16o)
  if (G.variant) drawVariantFx(alpha);   // 0.97.31 (10b)
  if (G.variant === 'maul') drawMaulArea(alpha);   // the slam's area (10b; was over the bodies)
  if (G.coop) drawCoopFloor();   // HD-099 (13d)
  // ... then everything that can hurt you on the floor, so a threat's edge and its timing fill always stay on top
  drawZones();
  drawFirePools();
  drawShaftPools();   // the court's light pools (16p)
  if (G.vents) drawVentLanes();   // 0.97.94: the steam nozzles' lanes (16x)
  drawSpawns();
  drawHazardsAndRings(alpha);
  drawBossTelegraphs(alpha);
  drawGroundTelegraphs(alpha);
  drawEchoes();   // 0.97.32: Wrathful Lords III (11g)
  drawPickups(alpha);
  drawAimMarker(alpha);
  if (G.vents) drawVentNozzles();   // 0.97.94 (16x)
  drawEntities(alpha);
  if (G.variant) drawNoParryMarks(alpha);   // 0.97.49 (10b)
  drawShaftBeams();   // side view: the light falling on the bodies (16p)
  if (G.vents) drawVentSteam();   // 0.97.94 (16x)
  drawLineTelegraphs(alpha);
  drawProjectiles(alpha);
  drawArrows(alpha);
  if (G.coop) { withHero(coopOther(), () => drawArrows(alpha)); drawCoopTags(alpha); }   // HD-099
  drawParticles();
  if (DEBUG && G.hitboxes) drawHitboxes(alpha);
  drawTexts();
  drawScreenOverlays();
}

