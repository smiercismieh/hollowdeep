// Prototype (HD-058, night 2026-10-31): Binder's demon, new art. Built on the real game (prototypes/game-proto.py), so sizes are 1:1.
// python prototypes/game-proto.py prototypes/archive/demon.inject.js out.html
// Round 1: Today (0.97.74), A Bound Imp, B Shade Hound, C Hollow Familiar. Round 2 (Maciej picked C with class-colour marks): C1 Shroud, C2 Chains, C3 Halo.
// Shared ally marks: cyan eyes and binding runes (the player's core), or the Occultist's violet (019 round 4: eye and runes in the class colour; toolbar); the body stays in dark ink / bone, away from the
// enemy-telegraph hues (red / pink, orange, gold). Modes: "Play" = the bot plays Binder (god mode, real summons and fights);
// "Poses" = a frozen line-up: walk, wind-up, strike, last second, beside the player and a Husk for scale. H hides the toolbar.
(() => {
  const ST = { v: 'C1', mode: 'poses', biome: 0, tether: false, mark: 'violet' };
  let CY = '196,166,255'; const MARKS = { cyan: '120,240,255', violet: '196,166,255' };   // violet = the Occultist's interim glow (decision 019 round 4: eye and runes in the class colour)
  const INK0 = '#5a4a8c', INK1 = '#2a2148', INK2 = '#120e22', BONE = '#e9dfcc', BONE2 = '#b9ab92';
  const ALLY_RGB = '150,120,255';   // the soft violet glow of a summoned thing (not the telegraph pink)
  const oldDraw = drawDemon;

  // --- shared bits -------------------------------------------------------------------------
  const lifeArc = (a, x, y) => {   // time left: a thin arc at the feet, in the ally colour (today: pink)
    const left = a.life - a.t;
    ctx.save(); ctx.globalAlpha = 0.65; ctx.beginPath(); ctx.ellipse(x, y + 2, a.r + 8, (a.r + 8) * 0.42, 0, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(left / a.life, 0, 1));
    ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${CY},0.8)`; ctx.stroke(); ctx.restore();
  };
  const eyes = (pts, r) => {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const [ex, ey] of pts) glow(ex, ey, r * 4, CY, 0.5);
    ctx.restore();
    ctx.fillStyle = '#dffcff'; for (const [ex, ey] of pts) { ctx.beginPath(); ctx.arc(ex, ey, r, 0, TAU); ctx.fill(); }
  };
  const rune = (x, y, r, rot) => {   // a small cyan binding rune (ring + three ticks)
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalCompositeOperation = 'lighter';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.lineWidth = 1.4; ctx.strokeStyle = `rgba(${CY},0.85)`; ctx.stroke();
    ctx.beginPath(); for (let i = 0; i < 3; i++) { const q = i * TAU / 3; ctx.moveTo(Math.cos(q) * r * 0.35, Math.sin(q) * r * 0.35); ctx.lineTo(Math.cos(q) * r * 0.95, Math.sin(q) * r * 0.95); } ctx.stroke();
    ctx.restore();
  };
  const band = (x, y, w, h, rot) => {   // a cyan shackle band
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.fillStyle = `rgba(${CY},0.9)`; ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.globalCompositeOperation = 'lighter'; glow(0, 0, w * 1.6, CY, 0.35); ctx.restore();
  };
  const claws = (len, open, col = BONE) => {   // three claws from the origin, pointing +x
    ctx.lineCap = 'round';
    for (let i = -1; i <= 1; i++) {
      const q = i * (0.28 + 0.25 * open);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(Math.cos(q) * len * 0.7, Math.sin(q) * len * 0.7 - 1.5, Math.cos(q + 0.35) * len, Math.sin(q + 0.35) * len);
      ctx.lineWidth = 3.2; ctx.strokeStyle = COLORS.outline; ctx.stroke(); ctx.lineWidth = 1.8; ctx.strokeStyle = col; ctx.stroke();
    }
  };
  const swipeArc = (a, x, y, R, lift) => {
    if (!(a.swipe > 0)) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a.swipe / 0.18;
    const f = Math.cos(a.face) < 0 ? Math.PI : 0;
    ctx.beginPath(); ctx.arc(x, y - lift, R, f - 0.9, f + 0.9); ctx.lineWidth = 5; ctx.strokeStyle = `rgba(${CY},0.55)`; ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y - lift, R - 4, f - 0.75, f + 0.75); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(235,250,255,0.9)'; ctx.stroke();
    ctx.restore();
  };
  const phase = a => {   // walk cycle, wind 0..1, strike 0..1
    const sp = Math.hypot(a.vx || 0, a.vy || 0), wind = a.state === 'wind' ? clamp(a.st / SC().demon.windup, 0, 1) : 0, hit = a.swipe > 0 ? a.swipe / 0.18 : 0;
    return { walk: sp > 25 ? 1 : 0, g: AT * 13 + a.r, wind, hit, fade: clamp(a.life - a.t, 0, 1) };
  };

  // --- A: Bound Imp (biped, hunched, long arms, shackles) -------------------------------------
  function drawA(a, x, y) {
    const P = phase(a), s = a.r / 13, fx = Math.cos(a.face) < 0 ? -1 : 1;
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * P.fade; ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 1, 15 * s, 4.5 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -20 * s, 34 * s, ALLY_RGB, 0.16); ctx.restore();
    ctx.scale(fx * s, s);
    const lean = 0.25 + 0.2 * P.wind - 0.35 * P.hit, bob = P.walk ? Math.abs(Math.sin(P.g)) * 1.6 : Math.sin(AT * 3) * 0.8;
    const leg = (far) => {
      const ph = P.g + (far ? Math.PI : 0), sw = P.walk ? Math.sin(ph) * 6 : (far ? -3 : 3), lift = P.walk ? Math.max(0, Math.cos(ph)) * 3 : 0;
      limbStroke(ctx, [[far ? -3 : 1, -15 - bob], [sw + 4, -8 - lift], [sw - 1, -lift]], far ? 3.4 : 4, far ? INK2 : INK1);
      ctx.beginPath(); ctx.moveTo(sw - 1, -lift); ctx.lineTo(sw + 5, -lift + 0.5); ctx.lineWidth = 2.6; ctx.strokeStyle = far ? INK2 : INK1; ctx.stroke();
    };
    leg(true);
    // tail with a barbed tip
    const tp = []; for (let u = 0; u <= 5; u++) tp.push([-8 - u * 3.2, -14 - bob + u * 1.2 - Math.sin(AT * 5 - u * 0.8) * u * 0.8]);
    ribbonPath(ctx, tp, 3.4, 1); ctx.fillStyle = INK1; ctx.fill(); outline(1.2);
    const tt = tp[5]; ctx.beginPath(); ctx.moveTo(tt[0] + 2, tt[1] - 3); ctx.lineTo(tt[0] - 5, tt[1]); ctx.lineTo(tt[0] + 2, tt[1] + 3); ctx.closePath(); ctx.fillStyle = BONE2; ctx.fill(); outline(1);
    // far arm (behind the body)
    ctx.save(); ctx.translate(-2, -26 - bob); ctx.rotate(lean);
    limbStroke(ctx, [[0, 0], [6, 8], [12, 12]], 3.2, INK2); ctx.restore();
    // torso: hunched, chest forward
    ctx.save(); ctx.translate(0, -15 - bob); ctx.rotate(lean);
    smoothShape(ctx, [[-8, 1], [-9, -9], [-3, -17], [6, -16], [10, -9], [8, 1], [0, 4]]);
    ctx.fillStyle = vGrad(-17, 4, [[0, INK0], [0.55, INK1], [1, INK2]]); ctx.fill(); outline(2);
    rune(2, -8, 3.6, AT * 1.5);   // the binding sigil on the chest
    // head: forward and low, horns swept back
    ctx.save(); ctx.translate(8, -17);
    ctx.beginPath(); ctx.moveTo(-3, -4); ctx.quadraticCurveTo(-10, -12, -16, -9); ctx.quadraticCurveTo(-9, -8, -4, -1); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); outline(1.2);
    smoothShape(ctx, [[-5, -4], [1, -7], [7, -4], [8, 1], [3, 4], [-4, 2]]); ctx.fillStyle = vGrad(-7, 4, [[0, INK0], [1, INK1]]); ctx.fill(); outline(1.8);
    ctx.beginPath(); ctx.moveTo(3, 2); ctx.lineTo(8, 1.5); ctx.lineWidth = 1; ctx.strokeStyle = BONE2; ctx.stroke();   // the mouth line
    eyes([[4.5, -2.5]], 1.4);
    ctx.restore();
    ctx.restore();
    // near arm: long, raised back on the wind, thrown forward on the strike
    const ang = -0.3 - 2.0 * P.wind + 1.9 * P.hit;
    ctx.save(); ctx.translate(3, -27 - bob);
    const ex = Math.cos(ang) * 9, ey = Math.sin(ang) * 9 + 4, hx = ex + Math.cos(ang + 0.5) * 9, hy = ey + Math.sin(ang + 0.5) * 9;
    limbStroke(ctx, [[0, 0], [ex, ey], [hx, hy]], 3.6, INK1);
    band((ex + hx) / 2, (ey + hy) / 2, 5, 2.4, ang + 0.5);   // the shackle
    ctx.translate(hx, hy); ctx.rotate(ang + 0.6); claws(7, P.wind); ctx.restore();
    leg(false);
    ctx.restore();
    swipeArc(a, x, y, 30 * s, 22 * s);
    lifeArc(a, x, y);
  }

  // --- B: Shade Hound (four legs, smoke body, bone mask, rune collar) --------------------------
  function drawB(a, x, y) {
    const P = phase(a), s = a.r / 13, fx = Math.cos(a.face) < 0 ? -1 : 1;
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * P.fade; ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 1, 19 * s, 5 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -12 * s, 34 * s, ALLY_RGB, 0.16); ctx.restore();
    ctx.scale(fx * s, s);
    const crouch = P.wind * 4, lunge = P.hit * 6, bob = P.walk ? Math.sin(P.g * 2) * 1.2 : Math.sin(AT * 3) * 0.6;
    ctx.translate(lunge - P.wind * 3, 0);
    const legs = far => {
      for (const fb of [1, -1]) {
        const ph = P.g + (fb > 0 ? 0 : Math.PI) + (far ? 1.3 : 0), sw = P.walk ? Math.sin(ph) * 5 : 0, lift = P.walk ? Math.max(0, Math.cos(ph)) * 3 : 0;
        const top = [fb * 9, -11 + crouch - bob], foot = [fb * 10 + sw + (P.hit && fb > 0 ? 4 : 0), -lift];
        limbStroke(ctx, [top, [(top[0] + foot[0]) / 2 + (fb > 0 ? -2 : 2), (top[1] + foot[1]) / 2], foot], far ? 3 : 3.6, far ? INK2 : INK1);
      }
    };
    legs(true);
    // smoke tail: wisps that trail and fade
    for (let i = 0; i < 4; i++) {
      const u = (AT * 1.6 + i / 4) % 1, tx = -14 - u * 14, ty = -14 + crouch - bob - u * 6 + Math.sin(AT * 4 + i) * 2;
      ctx.beginPath(); ctx.arc(tx, ty, 4.5 * (1 - u * 0.6), 0, TAU); ctx.fillStyle = `rgba(42,33,72,${0.75 * (1 - u)})`; ctx.fill();
    }
    // body: low, long chest
    smoothShape(ctx, [[-14, -12 + crouch - bob], [-8, -19 + crouch - bob], [6, -20 + crouch - bob], [13, -15 + crouch - bob], [11, -8 + crouch - bob], [-11, -7 + crouch - bob]]);
    ctx.fillStyle = vGrad(-20, -7, [[0, INK0], [0.6, INK1], [1, INK2]]); ctx.fill(); outline(2);
    // ragged smoke ridge on the back
    ctx.save(); ctx.globalAlpha *= 0.8;
    for (let i = 0; i < 5; i++) { const qx = -10 + i * 4.5, qy = -19 + crouch - bob - Math.sin(i / 4 * Math.PI) * 1.5; ctx.beginPath(); ctx.moveTo(qx - 2, qy + 2); ctx.lineTo(qx - 4, qy - 4 - Math.sin(AT * 6 + i) * 1.5); ctx.lineTo(qx + 2, qy + 1); ctx.closePath(); ctx.fillStyle = INK1; ctx.fill(); }
    ctx.restore();
    // collar of runes
    ctx.save(); ctx.translate(10, -15 + crouch - bob); ctx.rotate(0.4);
    ctx.beginPath(); ctx.ellipse(0, 0, 2.6, 5.4, 0, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = `rgba(${CY},0.95)`; ctx.stroke();
    ctx.globalCompositeOperation = 'lighter'; glow(0, 0, 9, CY, 0.4); ctx.restore();
    // head: a bone mask with horns; the jaw opens on the strike
    ctx.save(); ctx.translate(15, -18 + crouch - bob + P.wind * 2); ctx.rotate(-0.15 * P.hit + 0.1 * P.wind);
    ctx.beginPath(); ctx.moveTo(-3, -4); ctx.quadraticCurveTo(-8, -13, -14, -12); ctx.quadraticCurveTo(-7, -9, -5, -2); ctx.closePath(); ctx.fillStyle = BONE2; ctx.fill(); outline(1.1);
    ctx.save(); ctx.rotate(0.35 * P.hit); ctx.beginPath(); ctx.moveTo(-2, 2); ctx.lineTo(9, 3); ctx.lineTo(7, 6); ctx.lineTo(-2, 5); ctx.closePath(); ctx.fillStyle = BONE2; ctx.fill(); outline(1.1); ctx.restore();
    smoothShape(ctx, [[-5, -4], [2, -6], [10, -2], [11, 2], [3, 3], [-4, 2]]); ctx.fillStyle = vGrad(-6, 3, [[0, BONE], [1, BONE2]]); ctx.fill(); outline(1.6);
    ctx.beginPath(); ctx.moveTo(1, -3); ctx.lineTo(4, -1); ctx.lineWidth = 2.6; ctx.strokeStyle = INK2; ctx.stroke();   // the eye hole
    eyes([[3.2, -1.8]], 1.3);
    ctx.restore();
    legs(false);
    ctx.restore();
    swipeArc(a, x, y, 32 * s, 14 * s);
    lifeArc(a, x, y);
  }

  // --- C: Hollow Familiar (floating hooded wraith, smoke instead of legs, long bone claws) ------
  function drawC(a, x, y) {
    const P = phase(a), s = a.r / 13, fx = Math.cos(a.face) < 0 ? -1 : 1, hov = 7 + Math.sin(AT * 4 + a.r) * 2;
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * P.fade; ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 1, 12 * s, 3.6 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -24 * s, 38 * s, ALLY_RGB, 0.2); ctx.restore();
    ctx.scale(fx * s, s); ctx.translate(0, -hov);
    const lean = 0.15 * P.walk + 0.15 * P.wind - 0.25 * P.hit;
    // far claw arm
    const armAng = (far) => far ? -0.2 - 1.6 * P.wind + 1.2 * P.hit : 0.2 - 2.2 * P.wind + 2.1 * P.hit;
    const arm = (far) => {
      const ang = armAng(far), sh = [far ? -1 : 3, -27];
      ctx.save(); ctx.translate(sh[0], sh[1]);
      const ex = Math.cos(ang) * 8, ey = Math.sin(ang) * 8 + 5, hx = ex + Math.cos(ang + 0.4) * 9, hy = ey + Math.sin(ang + 0.4) * 9;
      limbStroke(ctx, [[0, 0], [ex, ey], [hx, hy]], far ? 2.6 : 3, far ? INK2 : INK1);
      if (!far) band((ex + hx) / 2, (ey + hy) / 2, 4.6, 2.2, ang + 0.4);
      ctx.translate(hx, hy); ctx.rotate(ang + 0.5); claws(far ? 8 : 10, P.wind, far ? BONE2 : BONE); ctx.restore();
    };
    arm(true);
    // the robe: wide at the shoulders, tapering into smoke
    ctx.save(); ctx.rotate(lean);
    const sway = Math.sin(AT * 3) * 2 - P.walk * 3;
    smoothShape(ctx, [[-7, -30], [3, -33], [9, -24], [7, -10], [2 + sway * 0.5, -2], [-4 + sway, 4], [-6 + sway * 0.6, -6], [-10, -18]]);
    ctx.fillStyle = vGrad(-33, 4, [[0, INK0], [0.45, INK1], [1, 'rgba(18,14,34,0.2)']]); ctx.fill(); outline(2);
    for (let i = 0; i < 3; i++) {   // smoke trailing behind the hem
      const u = (AT * 1.3 + i / 3) % 1;
      ctx.beginPath(); ctx.arc(-6 - u * 12 + sway, 2 + u * 2, 3.5 * (1 - u * 0.5), 0, TAU); ctx.fillStyle = `rgba(42,33,72,${0.6 * (1 - u)})`; ctx.fill();
    }
    rune(1, -18, 3.8, AT * -1.2);
    // hood with a bone mask inside
    ctx.save(); ctx.translate(4, -32);
    smoothShape(ctx, [[-9, 2], [-8, -6], [-2, -11], [6, -8], [9, -1], [6, 4], [-4, 5]]); ctx.fillStyle = vGrad(-11, 5, [[0, INK0], [1, INK1]]); ctx.fill(); outline(1.8);
    ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-14, -9, -17, -4); ctx.quadraticCurveTo(-12, -5, -9, -1); ctx.closePath(); ctx.fillStyle = INK1; ctx.fill(); outline(1.1);   // the hood tip falling back
    smoothShape(ctx, [[0, -5], [6, -4], [7, 1], [3, 3], [0, 1]]); ctx.fillStyle = vGrad(-5, 3, [[0, BONE], [1, BONE2]]); ctx.fill(); outline(1.2);
    eyes([[4.5, -2]], 1.3);
    ctx.restore();
    ctx.restore();
    arm(false);
    ctx.restore();
    swipeArc(a, x, y, 30 * s, 26 * s);
    lifeArc(a, x, y);
  }

  // --- round 2 (Maciej 2026-11-01: C is the one, with the marks in the class colour; A and B dropped) -------------------------------
  // drawCv: the Hollow Familiar with options. C1 Shroud: taller, a tattered hem, a long fallen hood, longer claws. C2 Chains: shackle chains
  // trailing from both wrists to the floor, two small horns on the mask. C3 Halo: a turning rune ring behind the head, a tattered hem, bigger hands.
  function drawCv(a, x, y, o) {
    const P = phase(a), s = a.r / 13 * (o.scale || 1), fx = Math.cos(a.face) < 0 ? -1 : 1, hov = 7 + Math.sin(AT * 4 + a.r) * 2;
    ctx.save(); ctx.globalAlpha *= 0.35 + 0.65 * P.fade; ctx.translate(x, y);
    ctx.beginPath(); ctx.ellipse(0, 1, 12 * s, 3.6 * s, 0, 0, TAU); ctx.fillStyle = 'rgba(0,0,0,0.26)'; ctx.fill();
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; glow(0, -24 * s, 38 * s, CY, 0.14); ctx.restore();
    ctx.scale(fx * s, s); ctx.translate(0, -hov);
    const lean = 0.15 * P.walk + 0.15 * P.wind - 0.25 * P.hit, claw = o.claw || 10;
    if (o.halo) {   // a rune ring behind the head, turning
      ctx.save(); ctx.translate(2, -33); ctx.rotate(AT * 0.8); ctx.globalCompositeOperation = 'lighter';
      ctx.beginPath(); ctx.arc(0, 0, 12, 0, TAU); ctx.lineWidth = 1.6; ctx.strokeStyle = `rgba(${CY},0.75)`; ctx.stroke();
      for (let i = 0; i < 6; i++) { const q = i * TAU / 6; ctx.beginPath(); ctx.moveTo(Math.cos(q) * 9, Math.sin(q) * 9); ctx.lineTo(Math.cos(q) * 14.5, Math.sin(q) * 14.5); ctx.lineWidth = 1.4; ctx.stroke(); }
      glow(0, 0, 18, CY, 0.18); ctx.restore();
    }
    const armAng = (far) => far ? -0.2 - 1.6 * P.wind + 1.2 * P.hit : 0.2 - 2.2 * P.wind + 2.1 * P.hit;
    const wrists = [];
    const arm = (far) => {
      const ang = armAng(far), sh = [far ? -1 : 3, -27];
      ctx.save(); ctx.translate(sh[0], sh[1]);
      const ex = Math.cos(ang) * 8, ey = Math.sin(ang) * 8 + 5, hx = ex + Math.cos(ang + 0.4) * 9, hy = ey + Math.sin(ang + 0.4) * 9;
      limbStroke(ctx, [[0, 0], [ex, ey], [hx, hy]], (far ? 2.6 : 3) * (o.thin ? 0.8 : 1), far ? INK2 : INK1);
      band((ex + hx) / 2, (ey + hy) / 2, 4.6, 2.2, ang + 0.4);
      wrists.push([sh[0] + (ex + hx) / 2, sh[1] + (ey + hy) / 2, far]);
      ctx.translate(hx, hy); ctx.rotate(ang + 0.5); claws(far ? claw - 2 : claw, P.wind, far ? BONE2 : BONE); ctx.restore();
    };
    const chains = () => {   // C2: a chain from each shackle sagging to the floor and trailing behind
      for (const [wx, wy, far] of wrists) {
        const gx = wx - 14 - P.walk * 6, gy = hov + 1, n = 7;
        for (let i = 1; i <= n; i++) {
          const u = i / n, cx = wx + (gx - wx) * u, cy = wy + (gy - wy) * u + Math.sin(u * Math.PI) * 6 + Math.sin(AT * 5 + i) * 0.6;
          ctx.beginPath(); ctx.ellipse(cx, cy, 1.9, 1.2, i % 2 ? 0.6 : -0.6, 0, TAU); ctx.lineWidth = 1.1; ctx.strokeStyle = `rgba(${CY},${far ? 0.45 : 0.8})`; ctx.stroke();
        }
      }
    };
    arm(true);
    ctx.save(); ctx.rotate(lean);
    const sway = Math.sin(AT * 3) * 2 - P.walk * 3;
    if (o.tatter) {   // a tattered hem: three tongues of cloth instead of a round tail
      const t = AT * 4;
      smoothShape(ctx, [[-7, -30], [3, -33], [9, -24], [8, -10], [5 + sway * 0.4, 0 + Math.sin(t) * 1.5], [2 + sway * 0.6, -5], [-1 + sway * 0.8, 3 + Math.sin(t + 1) * 1.5], [-3 + sway * 0.8, -5], [-7 + sway, 2 + Math.sin(t + 2) * 1.5], [-8 + sway * 0.6, -8], [-10, -18]]);
    } else smoothShape(ctx, [[-7, -30], [3, -33], [9, -24], [7, -10], [2 + sway * 0.5, -2], [-4 + sway, 4], [-6 + sway * 0.6, -6], [-10, -18]]);
    ctx.fillStyle = vGrad(-33, 4, [[0, INK0], [0.45, INK1], [1, 'rgba(18,14,34,0.25)']]); ctx.fill(); outline(2);
    if (!o.tatter) for (let i = 0; i < 3; i++) { const u = (AT * 1.3 + i / 3) % 1; ctx.beginPath(); ctx.arc(-6 - u * 12 + sway, 2 + u * 2, 3.5 * (1 - u * 0.5), 0, TAU); ctx.fillStyle = `rgba(42,33,72,${0.6 * (1 - u)})`; ctx.fill(); }
    rune(1, -18, 3.8, AT * -1.2);
    ctx.save(); ctx.translate(4, -32);
    smoothShape(ctx, [[-9, 2], [-8, -6], [-2, -11], [6, -8], [9, -1], [6, 4], [-4, 5]]); ctx.fillStyle = vGrad(-11, 5, [[0, INK0], [1, INK1]]); ctx.fill(); outline(1.8);
    if (o.longHood) { ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-16, -6, -20, 4 + Math.sin(AT * 3) * 1.5); ctx.quadraticCurveTo(-13, 0, -9, 0); ctx.closePath(); ctx.fillStyle = INK1; ctx.fill(); outline(1.1); }
    else if (!o.halo) { ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-14, -9, -17, -4); ctx.quadraticCurveTo(-12, -5, -9, -1); ctx.closePath(); ctx.fillStyle = INK1; ctx.fill(); outline(1.1); }
    smoothShape(ctx, [[0, -5], [6, -4], [7, 1], [3, 3], [0, 1]]); ctx.fillStyle = vGrad(-5, 3, [[0, BONE], [1, BONE2]]); ctx.fill(); outline(1.2);
    if (o.horns) { ctx.beginPath(); ctx.moveTo(1, -6); ctx.quadraticCurveTo(-1, -12, -5, -13); ctx.quadraticCurveTo(-2, -10, -1, -5); ctx.closePath(); ctx.moveTo(5, -6); ctx.quadraticCurveTo(5, -12, 2, -15); ctx.quadraticCurveTo(4, -11, 3, -5); ctx.closePath(); ctx.fillStyle = BONE; ctx.fill(); outline(1); }
    eyes([[4.5, -2]], 1.3);
    ctx.restore();
    ctx.restore();
    arm(false);
    if (o.chains) chains();
    ctx.restore();
    swipeArc(a, x, y, 30 * s, 26 * s);
    lifeArc(a, x, y);
  }

  const VERS = { today: oldDraw, A: drawA, B: drawB, C: drawC, C1: (a, x, y) => drawCv(a, x, y, { scale: 1.15, tatter: true, longHood: true, claw: 12 }), C2: (a, x, y) => drawCv(a, x, y, { chains: true, horns: true }), C3: (a, x, y) => drawCv(a, x, y, { halo: true, tatter: true, thin: true, claw: 12 }) };
  drawDemon = function (a, x, y) {
    if (ST.tether && G.player && !G.player.dead) {   // option: a faint cyan bond from your hand to the demon
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.setLineDash([3, 6]); ctx.lineDashOffset = -AT * 20;
      ctx.beginPath(); ctx.moveTo(G.player.x, G.player.y - 20); ctx.quadraticCurveTo((G.player.x + x) / 2, Math.min(G.player.y, y) - 40, x, y - 20);
      ctx.lineWidth = 1.2; ctx.strokeStyle = `rgba(${CY},0.35)`; ctx.stroke(); ctx.restore();
    }
    return VERS[ST.v](a, x, y);
  };

  // --- scenes ------------------------------------------------------------------------------
  let poseLoop = null;
  const POSES = [['walk', 360], ['wind', 500], ['strike', 640], ['fade', 780]];
  function scene() {
    const G = HD.G;
    if (poseLoop) { cancelAnimationFrame(poseLoop); poseLoop = null; }
    Object.assign(HD.Save.data.upgrades, { arsenal: 1, sorcery: 1 }); (HD.Save.data.vbought || (HD.Save.data.vbought = {}))['summoner'] = true;
    if (HD.Pact.data) (HD.Pact.data.best || (HD.Pact.data.best = {}))['staff'] = { lv: 30, time: 900, ranks: {}, v: 'proto', date: '' };
    (HD.Save.data.variants || (HD.Save.data.variants = {}))['staff'] = 'summoner';
    HD.setManual(true); HD.setWeapon('staff'); HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200);
    G.biome = ST.biome; G.banner = null; if (G.toasts) G.toasts.length = 0;
    if (ST.mode === 'play') { HD.setBot(true); HD.setManual(false); return; }
    HD.setBot(false); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); G.particles.length = 0; G.texts.length = 0; G.corpses.length = 0; if (G.room.queue) G.room.queue.length = 0;
    G.room.phase = 'fight';
    const p = G.player; p.x = p.px = 220; p.y = p.py = 430; p.aim = 0;
    queueSpawn('husk', 0); HD.step(80); const h = G.enemies.find(e => e.type === 'husk'); if (h) { h.x = h.px = 920; h.y = h.py = 430; h.face = Math.PI; h.state = 'idle'; }
    G.allies = POSES.map(([k, x]) => ({ x, y: 430, px: x, py: 430, vx: 0, vy: 0, r: SC().demon.radius, life: 9.8, t: 0, dmg: 20, state: 'seek', st: 0, face: 0, target: null, ally: true, pose: k }));
    const tick = () => {
      const T = (AT % 1.4);
      for (const a of G.allies) {
        a.state = 'seek'; a.st = 0; a.swipe = 0; a.vx = 0; a.t = 0;
        if (a.pose === 'walk') a.vx = 120;
        if (a.pose === 'wind') { a.state = 'wind'; a.st = Math.min(T / 1.0, 1) * SC().demon.windup; }
        if (a.pose === 'strike') { a.state = 'rest'; a.swipe = Math.max(0, 0.18 - (T % 0.7) * 0.4); }
        if (a.pose === 'fade') a.t = a.life - 0.4 - 0.5 * Math.abs(Math.sin(AT));
      }
      if (h) { h.state = 'idle'; h.x = h.px = 920; h.face = Math.PI; }
      AT += 1 / 60; HD.renderOnce(); poseLoop = requestAnimationFrame(tick);
    };
    tick();
  }
  const bar = document.createElement('div');
  Object.assign(bar.style, { position: 'fixed', left: '8px', bottom: '8px', zIndex: 20, display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center', font: '600 13px system-ui, sans-serif',
    background: 'rgba(10,8,20,0.9)', color: '#e9e4ff', padding: '6px 8px', borderRadius: '8px', border: '1px solid #3a3550', maxWidth: '96vw' });
  function render() {
    bar.innerHTML = '';
    const lab = t => { const s = document.createElement('span'); s.textContent = t; s.style.opacity = 0.7; bar.appendChild(s); };
    const btn = (t, on, f, re = true) => { const b = document.createElement('button'); b.textContent = t; Object.assign(b.style, { font: 'inherit', padding: '4px 9px', borderRadius: '6px', cursor: 'pointer',
      border: '1px solid ' + (on ? '#5ff3ff' : '#3a3550'), background: on ? '#123a44' : '#1a1430', color: '#fff' }); b.onclick = e => { e.stopPropagation(); f(); if (re) scene(); render(); }; bar.appendChild(b); };
    lab('Demon:'); [['today', 'dziś'], ['C', 'C · runda 1'], ['C1', 'C1 · całun'], ['C2', 'C2 · łańcuchy'], ['C3', 'C3 · aureola']].forEach(([k, t]) => btn(t, ST.v === k, () => { ST.v = k; }, false));
    lab('Tryb:'); [['poses', 'pozy (stop)'], ['play', 'gra (bot)']].forEach(([k, t]) => btn(t, ST.mode === k, () => { ST.mode = k; }));
    lab('Biom:'); ['1', '2', '3', '4'].forEach((t, i) => btn(t, ST.biome === i, () => { ST.biome = i; }));
    btn(ST.tether ? 'więź: tak' : 'więź: nie', ST.tether, () => { ST.tether = !ST.tether; }, false);
    lab('Znaki:'); [['cyan', 'cyjan (gracz)'], ['violet', 'fiolet (klasa)']].forEach(([k, t]) => btn(t, ST.mark === k, () => { ST.mark = k; CY = MARKS[k]; }, false));
    lab('H: ukryj · F11: pełny ekran');
  }
  addEventListener('keydown', e => { if (e.key === 'h' || e.key === 'H') bar.style.display = bar.style.display === 'none' ? 'flex' : 'none'; }, true);
  addEventListener('load', () => { scene(); document.body.appendChild(bar); render(); });
  window.PROTO = { ST, scene, render };
})();
