// HD-071 stage 0 (2026-11-04): CONCEPT SHEET of the Occultist's weapons (Staff, Glyphs, Binder), STILL FRAMES ONLY, nothing moves.
// python prototypes/game-proto.py prototypes/hd071/concepts.inject.js <out.html>   (needs dist/hollowdeep.html of 0.97.82; sizes 1:1: letterbox + devicePixelRatio)
// Maciej, 2026-11-04: the Occultist holds the weapon in BOTH hands (decided); he has no concepts of his own and wants several per variant first.
// Five concepts per variant, each drawn in the game's grammar (dark outline, gradient, glow in the class violet) on the real Occultist at rest, on the
// 0.97.82 rig (arms C, layers back / mid / front, far arm behind the body with a darker fist, as the Maul). The grip is a default here, not a question:
// a pole is held upright (near hand high at the chest, far hand low at the belt); a "down" tool (its head on the floor) slants forward to the floor ahead, its top
// under the hood (mid layer); a chest item sits in front of the chest, near hand under its front edge, far hand behind its back edge. Poses and swings: the mockup.
// "Dziś" = the game 0.97.82 untouched (one-handed staff, old arm). Views: one frame at 3x + 1:1 (default), a crowd of 7 Husks at 1:1, a lineup beside the
// built Duelist and Ranger figures. The Staff's pose blends on AT (render clock, KNOWN_ISSUES #174): every capture pins AT and the blend state, so a frame
// never depends on how many frames ran. Drawing only: no G.rng; the page writes nothing to G but what the game's own drawing writes.
(() => {
  // ----------------------------------------------------------------------------------------------------------------- state
  const VARS = ['staff', 'glyphs', 'summoner'], VNAME = { staff: 'Staff', glyphs: 'Glyphs', summoner: 'Binder' };
  const PICK = { staff: [], glyphs: [], summoner: [] };   // up to 2 directions per variant (Maciej's brief)
  const UI = { page: 'decide', view: 'cmp', ang: 0, focus: null, err: '', copied: 0, copyText: '' };
  const OPTS = ['A', 'B', 'C', 'D', 'E'], COLS = ['T', ...OPTS];
  const HD71 = { on: false, c: null }; window.HD71 = HD71;
  variantOpen = () => true;
  Sfx.play = () => {};

  // ----------------------------------------------------------------------------------------------------------------- hook into the game's figure
  // drawLookProfile (16u) calls drawStaffSide after the body; for a concept the rig fills its layers instead (the Duelist / Ranger path).
  const SRC0 = drawLookProfile.toString();
  const SRC1 = SRC0
    .replace("if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'bow')", "if (BP) rigMelee(p, BP, r, P, HOT, RL); else if (G.weapon === 'staff' && window.HD71.on) window.HD71.rig(p, r, P, RL); else if (G.weapon === 'bow')")
    .replace("if (G.weapon === 'staff') drawStaffSide(p, r);", "if (G.weapon === 'staff' && !window.HD71.on) drawStaffSide(p, r);");
  if ((SRC1.match(/HD71/g) || []).length !== 3) throw new Error('HD-071: drawLookProfile hook not found (needs dist 0.97.82)');
  (0, eval)(SRC1);   // a global function declaration: replaces drawLookProfile for drawLookPlayer and the hub card

  // ----------------------------------------------------------------------------------------------------------------- drawing helpers (weapon frame)
  const OL = () => COLORS.outline;
  const WOOD = ['#8a6448', '#5a3d2c', '#2e1f19'], DWOOD = ['#6a5068', '#3e2c45', '#1a1220'], IRON = ['#b9c0d6', '#666f8e', '#262b40'], BONE = ['#f2ecdc', '#c9bfa4', '#6e6652'];
  const VIO = STAFF_RGB, LIGHT = '#efe2ff';
  function shaft(a, b, w, cols, kink = 0) {
    const path = () => { ctx.beginPath(); ctx.moveTo(a, 0); ctx.quadraticCurveTo((a + b) / 2, kink, b, 0); };
    ctx.lineCap = 'round'; path(); ctx.strokeStyle = OL(); ctx.lineWidth = w + 2.4; ctx.stroke();
    const g = ctx.createLinearGradient(0, -w, 0, w); g.addColorStop(0, cols[0]); g.addColorStop(0.5, cols[1]); g.addColorStop(1, cols[2]);
    path(); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,235,210,0.22)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(a + 1, -w * 0.28); ctx.quadraticCurveTo((a + b) / 2, kink - w * 0.5, b - 1, -w * 0.28); ctx.stroke();
  }
  function band(x, w, col = '#d8deec') { ctx.fillStyle = col; ctx.strokeStyle = OL(); ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(x - 1.5, -w * 0.72, 3, w * 1.44); ctx.fill(); ctx.stroke(); }
  function add(f) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; f(); ctx.restore(); }
  const vglow = (x, y, R, a, rgb = VIO) => add(() => glow(x, y, R, rgb, a));
  function fillOut(path, fill, lw = 1.1) { path(); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw; ctx.strokeStyle = OL(); ctx.stroke(); }
  function line2(path, w, col) { path(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = OL(); ctx.lineWidth = w + 2; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); }
  const P = pts => () => { ctx.beginPath(); pts.forEach(([a, b], i) => i ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.closePath(); };
  function radial(x, y, R, c0, c1, c2) { const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.35, R * 0.1, x, y, R); g.addColorStop(0, c0); g.addColorStop(0.55, c1); g.addColorStop(1, c2); return g; }
  function gem(x, y, h, w, k = 0.5) {   // the staff crystal's two-tone diamond
    ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x, y - w); ctx.lineTo(x + h * 1.15, y); ctx.lineTo(x, y + w); ctx.closePath();
    ctx.fillStyle = '#7d4fd6'; ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x - h, y); ctx.lineTo(x, y - w); ctx.lineTo(x + h * 1.15, y); ctx.closePath(); ctx.fillStyle = k > 0.5 ? LIGHT : '#c6a6ff'; ctx.fill();
  }
  function rune(x, y, s, a = 0.9) {   // a small violet rune mark (diamond with a cross bar)
    add(() => { glow(x, y, s * 2.6, VIO, 0.55 * a); ctx.strokeStyle = `rgba(236,222,255,${a})`; ctx.lineWidth = 0.9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - s); ctx.lineTo(x + s * 0.7, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s * 0.7, y); ctx.closePath(); ctx.moveTo(x - s, y); ctx.lineTo(x + s, y); ctx.stroke(); });
  }
  function chain(x0, y0, x1, y1, n, w = 1.6) {   // links as small alternating ovals
    for (let i = 0; i <= n; i++) {
      const u = i / n, x = lerp(x0, x1, u), y = lerp(y0, y1, u), a = Math.atan2(y1 - y0, x1 - x0) + (i % 2 ? Math.PI / 2 : 0);
      ctx.save(); ctx.translate(x, y); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0, 0, w * 1.15, w * (i % 2 ? 0.45 : 0.75), 0, 0, TAU);
      ctx.lineWidth = 2.2; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 1; ctx.strokeStyle = '#a3abc4'; ctx.stroke(); ctx.restore();
    }
  }
  const sway = (k = 1) => Math.sin(AT * 2.2) * 0.12 * k;

  // ----------------------------------------------------------------------------------------------------------------- the concepts
  // pole / down: the weapon frame runs along +x from the end on the floor (0) to the other end (L); +y is the forward side.
  // A.hang(x, y, f) draws f upright (body axes, +y down) at a point of the weapon: hanging parts. chest: drawn in the body frame round the item centre.
  const CONCEPTS = {
    staff: {
      A: { name: 'Kostur z kryształem', hold: 'pole', len: 36,
        line: 'Dzisiejszy kostur (gałąź, dwa pazury, fioletowy kryształ), dłuższy i trzymany oburącz.', crowd: 'Rozpoznasz go po fioletowym rombie nad kapturem.',
        risk: 'Najmniej nowy: to ta sama sylwetka co dziś, tylko w dwóch rękach.', look: 'czy obie pięści na drzewcu wyglądają jak jeden chwyt, a nie dwie bronie',
        draw(L) { drawStaffShape(L, 0.35, false); markPlayerMuzzle(L * 0.89, 0); } },
      B: { name: 'Kula w klatce', hold: 'pole', len: 36,
        line: 'Prosty ciemny kostur z żelazną klatką na szczycie, w środku świecąca kula mocy.', crowd: 'Rozpoznasz go po okrągłym fioletowym świetle nad głową.',
        risk: 'Koliduje z latarnią Bindera (C): obie to światło na szczycie drzewca. Nie wybieraj obu.', look: 'czy kula czyta się jako kula, a nie jako sama poświata',
        draw(L) {
          const e = L * 0.8, c = L * 0.91, R = 4.3;
          shaft(0, e + 1, 2.9, DWOOD); band(L * 0.04, 2.9); band(L * 0.46, 2.9); band(e - 0.5, 2.9);
          vglow(c, 0, 15, 0.7);
          circlePath(ctx, c, 0, R); ctx.fillStyle = radial(c, 0, R, '#fbf6ff', '#a77cf2', '#4a2a96'); ctx.fill(); ctx.lineWidth = 1.1; ctx.strokeStyle = OL(); ctx.stroke();
          for (const s of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(e, s * 1.2); ctx.bezierCurveTo(c - R * 0.5, s * (R + 2.8), c + R * 0.7, s * (R + 2.6), L + 0.6, 0); }, 1.5, IRON[0]);
          ctx.strokeStyle = 'rgba(40,36,60,0.75)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.moveTo(e, 0); ctx.lineTo(L + 0.6, 0); ctx.stroke();
          circlePath(ctx, L + 1.6, 0, 1.6); ctx.fillStyle = IRON[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke();
          markPlayerMuzzle(c, 0);
        } },
      C: { name: 'Rozwidlony kostur', hold: 'pole', len: 36,
        line: 'Kostur rozwidlony u góry w dwa żelazne rogi, między ich końcami przeskakuje fioletowa iskra.', crowd: 'Rozpoznasz go po literze U nad głową i iskrze między rogami.',
        risk: 'Iskra ma 1-2 px: z daleka zostaje samo U, które może wyglądać jak widły.', look: 'czy U z iskrą czyta się jako magia, a nie jako widły',
        draw(L) {
          const e = L * 0.7;
          shaft(0, e + 1.5, 3, WOOD, -1); band(L * 0.04, 3); band(L * 0.42, 3);
          ctx.fillStyle = IRON[1]; ctx.strokeStyle = OL(); ctx.lineWidth = 1; ctx.beginPath(); ctx.rect(e - 2, -2.6, 4.5, 5.2); ctx.fill(); ctx.stroke();
          for (const s of [-1, 1]) {
            line2(() => { ctx.beginPath(); ctx.moveTo(e + 1, s * 1); ctx.bezierCurveTo(e + 5, s * 6.8, L - 6, s * 7.4, L, s * 3.4); }, 2, IRON[0]);
            circlePath(ctx, L + 0.2, s * 3.4, 1.4); ctx.fillStyle = LIGHT; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke();
          }
          vglow(L - 1, 0, 11, 0.75);
          add(() => { ctx.strokeStyle = 'rgba(240,226,255,0.95)'; ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(L + 0.2, -3); ctx.lineTo(L - 1.6, -1.2); ctx.lineTo(L + 0.6, 0.4); ctx.lineTo(L - 1.2, 1.8); ctx.lineTo(L + 0.2, 3); ctx.stroke(); });
          gem(e + 4.5, 0, 2.2, 1.8, 0.4);
          markPlayerMuzzle(L - 1, 0);
        } },
      D: { name: 'Kostur z obręczą', hold: 'pole', len: 36,
        line: 'Kostur zakończony szeroką żelazną obręczą z dzwoniącymi kółkami, w środku unosi się runa.', crowd: 'Rozpoznasz go po pustym kole nad głową.',
        risk: 'Kółka (1-2 px) znikają; zostaje koło, bliskie dzwonowi Bindera (D) z ramą.', look: 'czy koło jest puste (widać tło), a runa w środku nie zlewa się z kapturem',
        draw(L) {
          const Rr = 5.8, c = L * 0.86, e = c - Rr + 0.6;
          shaft(0, e + 0.5, 2.9, WOOD); band(L * 0.04, 2.9); band(L * 0.44, 2.9); band(e - 1.5, 2.9, IRON[0]);
          line2(() => { circlePath(ctx, c, 0, Rr); }, 1.9, IRON[0]);
          line2(() => { ctx.beginPath(); ctx.moveTo(c + Rr, 0); ctx.lineTo(L + 1.5, 0); }, 1.8, IRON[0]);
          for (const a of [0.9, 2.2, -0.9, -2.2]) { const x = c + Math.cos(a) * Rr, y = Math.sin(a) * Rr; ctx.beginPath(); ctx.arc(x - 1.2, y, 1.4, 0, TAU); ctx.lineWidth = 2; ctx.strokeStyle = OL(); ctx.stroke(); ctx.lineWidth = 0.9; ctx.strokeStyle = '#d8deec'; ctx.stroke(); }
          rune(c, 0, 2.2, 0.95);
          markPlayerMuzzle(c, 0);
        } },
      E: { name: 'Sękaty korzeń', hold: 'pole', len: 36,
        line: 'Pokręcony korzeń z guzem na końcu, z którego wyrasta fioletowy odłamek kryształu.', crowd: 'Rozpoznasz go po grubym, nierównym czubku z ukośnym odłamkiem.',
        risk: 'Brązowe drewno i organiczny kształt są bliskie wrogom z Rootbound Vault; guz w tłumie to ciemna plama.', look: 'czy czubek nie czyta się jak buława (broń wręcz)',
        draw(L) {
          const e = L * 0.78;
          shaft(0, e, 3.2, ['#7a5a40', '#4a3222', '#24170f'], 2.2);
          ctx.strokeStyle = 'rgba(20,12,8,0.6)'; ctx.lineWidth = 0.9; for (const x of [L * 0.2, L * 0.36, L * 0.55]) { ctx.beginPath(); ctx.moveTo(x - 2, -1.2); ctx.quadraticCurveTo(x, 1.4, x + 2.4, 0.4); ctx.stroke(); }
          fillOut(() => smoothShape(ctx, [[e - 3, -2], [e + 1, -4.2], [e + 4.5, -3.2], [e + 6.5, -4.6], [e + 8, -1.4], [e + 7, 2.6], [e + 3.5, 4.4], [e, 3.2], [e - 3, 2]]), '#5a3d2c', 1.2);
          line2(() => { ctx.beginPath(); ctx.moveTo(e + 5, 2.4); ctx.quadraticCurveTo(e + 7.5, 5.5, e + 6, 7.6); }, 1.4, '#6e4f39');
          vglow(e + 9, -1.6, 12, 0.7);
          ctx.save(); ctx.translate(e + 8.2, -1.8); ctx.rotate(-0.55);
          fillOut(P([[-1.6, 0], [2.4, -2.4], [9, -0.6], [2.4, 2]]), '#a27ef0', 1); fillOut(P([[-1.6, 0], [2.4, -2.4], [9, -0.6]]), LIGHT, 0.6);
          ctx.restore();
          markPlayerMuzzle(e + 12, -4);
        } },
    },
    glyphs: {
      A: { name: 'Rylec', hold: 'down', len: 30,
        line: 'Drzewce okute długim metalowym ostrzem-rylcem, którym wydrapuje runy w posadzce; grot świeci przy ziemi.', crowd: 'Rozpoznasz go po braku światła nad głową i jasnym punkcie u stóp.',
        risk: 'Na tle Staffa wyraźny (światło u stóp, nie nad głową), ale grot przy ziemi może zlać się z runami na podłodze.', look: 'czy jasny grot u stóp jest widoczny na posadzce',
        draw(L) {
          shaft(6, L, 2.7, ['#e2cfa8', '#a48a64', '#5a4630']); band(L * 0.5, 2.7); band(L - 1.5, 2.7, IRON[0]);
          line2(() => { circlePath(ctx, L + 2.6, 0, 2); }, 1.2, IRON[0]);
          vglow(-2.5, 0, 10, 0.8);
          fillOut(P([[-3.5, 0], [7, -2.6], [7, 2.6]]), (() => { const g = ctx.createLinearGradient(-3, 0, 7, 0); g.addColorStop(0, '#f8f2ff'); g.addColorStop(0.35, '#c7cde0'); g.addColorStop(1, '#5c6582'); return g; })(), 1);
          ctx.strokeStyle = OL(); ctx.lineWidth = 0.8; ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(4, 0); ctx.stroke(); circlePath(ctx, 4.6, 0, 0.9); ctx.fillStyle = OL(); ctx.fill();
          add(() => { circlePath(ctx, -3.2, 0, 1.3); ctx.fillStyle = 'rgba(240,226,255,0.95)'; ctx.fill(); });
          markPlayerMuzzle(-3, 0);
        } },
      B: { name: 'Otwarta księga', hold: 'chest', at: [0.6, 0.06], hands: { near: [3.2, 3.8], far: [-5.6, 2.2] },
        line: 'Otwarta księga trzymana przed piersią; ze świecących stron unosi się runa, którą Glyphs kładzie na ziemi.', crowd: 'Rozpoznasz ją po jasnym prostokącie stron na piersi i runie nad nimi.',
        risk: 'Krótka: zero wysokości ponad głową, więc w tłumie przegrywa z każdym kosturem; koliduje z księgą Bindera (A).', look: 'czy strony nie czytają się jak tarcza albo ekwipunek',
        draw() {
          fillOut(P([[-7.2, -1.6], [0, 2.4], [7.2, -0.6], [7.6, 1.6], [0, 4.6], [-7.6, 0.6]]), '#3b2b55', 1.2);
          const page = (s) => fillOut(() => { ctx.beginPath(); ctx.moveTo(0, 2.2); ctx.quadraticCurveTo(s * 3.4, -1.6, s * 6.8, s < 0 ? -1.9 : -0.9); ctx.lineTo(s * 6.6, s < 0 ? -0.7 : 0.2); ctx.quadraticCurveTo(s * 3.4, 1, 0, 3.4); ctx.closePath(); }, s < 0 ? '#e6dcc4' : '#f3ecda', 0.9);
          vglow(0, -2, 13, 0.6); page(-1); page(1);
          ctx.strokeStyle = 'rgba(125,79,214,0.85)'; ctx.lineWidth = 0.7; for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.moveTo(s * (1.6 + i * 1.8), 0.9 - i * 0.6); ctx.lineTo(s * (3 + i * 1.8), 0.1 - i * 0.7); ctx.stroke(); }
          rune(0.4, -6.2, 2.2, 0.95);
          markPlayerMuzzle(0, -3);
        } },
      C: { name: 'Zwój runiczny', hold: 'chest', at: [0.56, 0], hands: { near: [5.2, 1.6], far: [-4.6, -1.2] },
        line: 'Rozwinięty zwój na dwóch drewnianych wałkach, trzymany oburącz; runy na pergaminie świecą.', crowd: 'Rozpoznasz go po jasnym pionowym pasie pergaminu z dwoma wałkami.',
        risk: 'Zasłania tułów (wygląda jak tarcza lub szyld); jasny pergamin gryzie się z ciemną paletą Ink.', look: 'czy to wygląda na zwój, a nie na tarczę',
        draw() {
          const x0 = -4.6, x1 = 5.2;
          vglow(0.6, -0.4, 12, 0.45);
          fillOut(() => { ctx.beginPath(); ctx.moveTo(x0, -6.2); ctx.quadraticCurveTo(0.6, -5.2, x1, -6.6); ctx.lineTo(x1, 5.4); ctx.quadraticCurveTo(0.6, 6.4, x0, 5.6); ctx.closePath(); }, (() => { const g = ctx.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, '#cfc2a0'); g.addColorStop(0.5, '#f1e9d3'); g.addColorStop(1, '#d9ccab'); return g; })(), 1);
          ctx.strokeStyle = 'rgba(125,79,214,0.8)'; ctx.lineWidth = 0.75; for (let i = 0; i < 4; i++) { const y = -3.6 + i * 2.4; ctx.beginPath(); ctx.moveTo(x0 + 1.6, y); ctx.lineTo(x1 - 2 - (i % 2) * 2, y - 0.3); ctx.stroke(); }
          rune(0.6, -0.4, 2, 0.9);
          for (const x of [x0, x1]) { line2(() => { ctx.beginPath(); ctx.moveTo(x, -8); ctx.lineTo(x, 7); }, 2.2, '#6a4a34'); for (const y of [-8.6, 7.6]) { circlePath(ctx, x, y, 1.5); ctx.fillStyle = IRON[0]; ctx.fill(); ctx.lineWidth = 1; ctx.strokeStyle = OL(); ctx.stroke(); } }
          markPlayerMuzzle(0.6, -0.4);
        } },
      D: { name: 'Piętnownik', hold: 'down', len: 30,
        line: 'Żelazny pręt zakończony okrągłą pieczęcią z runą, rozgrzaną do fioletu; Glyphs odciska nią runy w ziemi.', crowd: 'Rozpoznasz go po świecącym kole u stóp.',
        risk: 'Okrągła pieczęć przy ziemi wygląda podobnie jak runa / glif na podłodze i znak deszczu Downpoura.', look: 'czy koło u stóp czyta się jako narzędzie w dłoni, a nie jako efekt na ziemi',
        draw(L) {
          shaft(4, L, 2.6, ['#e6ebf6', '#9aa3bd', '#4a5170']); ctx.strokeStyle = 'rgba(20,24,40,0.55)'; ctx.lineWidth = 0.8; for (let x = 7; x < L * 0.62; x += 2.6) { ctx.beginPath(); ctx.moveTo(x, -1.2); ctx.lineTo(x + 1.6, 1.2); ctx.stroke(); }
          line2(() => { ctx.beginPath(); ctx.moveTo(L * 0.66, 0); ctx.lineTo(L, 0); }, 3.4, '#4a3a5c');
          ctx.strokeStyle = '#8a76a8'; ctx.lineWidth = 0.8; for (let x = L * 0.68; x < L - 1; x += 1.8) { ctx.beginPath(); ctx.moveTo(x, -1.7); ctx.lineTo(x + 1, 1.7); ctx.stroke(); }
          line2(() => { circlePath(ctx, L + 2.4, 0, 1.8); }, 1.1, IRON[0]);
          vglow(-1, 0, 13, 0.8);
          ctx.save(); ctx.translate(-1, 0);
          circlePath(ctx, 0, 0, 4.6); ctx.fillStyle = radial(0, 0, 4.6, '#fbf4ff', '#b48af6', '#57339f'); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = OL(); ctx.stroke();
          ctx.strokeStyle = 'rgba(60,30,110,0.9)'; ctx.lineWidth = 0.9; ctx.beginPath(); ctx.moveTo(0, -3); ctx.lineTo(2, 0); ctx.lineTo(0, 3); ctx.lineTo(-2, 0); ctx.closePath(); ctx.moveTo(-3, 0); ctx.lineTo(3, 0); ctx.stroke();
          ctx.restore();
          markPlayerMuzzle(-1, 0);
        } },
      E: { name: 'Pędzel', hold: 'down', len: 30,
        line: 'Długi pędzel kaligrafa z fioletowym atramentem na włosiu; Glyphs maluje nim runy, z czubka kapie tusz.', crowd: 'Rozpoznasz go po ciemnym włosiu u stóp i kropli fioletu.',
        risk: 'Ta sama sylwetka co Rylec (A) i Piętnownik (D): trzy kije głowicą w dół różnią się tylko 5 px przy ziemi.', look: 'czy włosie odróżnia się od Rylca (A) przy 1:1',
        draw(L, A) {
          shaft(7.5, L, 2.7, ['#c9a2e6', '#8a5aa8', '#43285a']); band(L * 0.52, 2.6, '#c9b6e6'); band(L - 1.2, 2.6, '#c9b6e6');
          fillOut(P([[6, -2.6], [9, -2.4], [9, 2.4], [6, 2.6]]), IRON[0], 1);
          vglow(-2, 0, 9, 0.6);
          fillOut(() => { ctx.beginPath(); ctx.moveTo(6.2, -2.6); ctx.quadraticCurveTo(1, -3.4, -4, 0); ctx.quadraticCurveTo(1, 3.4, 6.2, 2.6); ctx.closePath(); }, (() => { const g = ctx.createLinearGradient(6, 0, -4, 0); g.addColorStop(0, '#2a2030'); g.addColorStop(0.55, '#3b2a55'); g.addColorStop(1, '#a678ff'); return g; })(), 1);
          add(() => { circlePath(ctx, -3.4, 0, 1.1); ctx.fillStyle = 'rgba(236,222,255,0.9)'; ctx.fill(); });
          A.hang(-4, 0, () => { ctx.beginPath(); ctx.moveTo(-0.9, 0.6); ctx.quadraticCurveTo(0, 3.8, 0.9, 0.6); ctx.closePath(); ctx.fillStyle = '#a678ff'; ctx.fill(); ctx.lineWidth = 0.7; ctx.strokeStyle = OL(); ctx.stroke(); });
          A.hang(L, 0, () => { ctx.rotate(sway()); line2(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0.4, 4.5); }, 1, '#7d4fd6'); fillOut(P([[-1.2, 4.2], [2, 4.2], [1.6, 7.8], [-0.8, 7.8]]), '#7d4fd6', 0.8); });
          markPlayerMuzzle(-3.4, 0);
        } },
    },
    summoner: {
      A: { name: 'Księga w łańcuchach', hold: 'chest', at: [0.6, 0.04], hands: { near: [3.4, 5.2], far: [-5.6, -3.4] },
        line: 'Gruba zamknięta księga paktu spięta łańcuchami i kłódką; na okładce otwiera się fioletowe oko.', crowd: 'Rozpoznasz ją po ciemnym bloku na piersi z jasnym okiem.',
        risk: 'Krótka i ciemna na ciemnej szacie: w tłumie zostaje samo oko; koliduje z księgą Glyphs (B).', look: 'czy oko i łańcuchy są widoczne przy 1:1',
        draw() {
          ctx.save(); ctx.rotate(-0.12);
          fillOut(P([[-6.6, -5.2], [6.4, -5.6], [6.8, 5], [-6.2, 5.4]]), '#efe6cf', 1);
          fillOut(P([[-7, -5.6], [5.6, -6.2], [6.2, 4.8], [-6.6, 5.6]]), (() => { const g = ctx.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, '#6a4684'); g.addColorStop(1, '#2a1838'); return g; })(), 1.2);
          for (const [x, y] of [[-6.6, -5.4], [5.4, -6], [6, 4.6], [-6.2, 5.4]]) { ctx.fillStyle = IRON[0]; ctx.fillRect(x - 1.1, y - 1.1, 2.2, 2.2); }
          chain(-6.4, -3.6, 6, 3.2, 7, 1.3); chain(-6.4, 3.4, 5.8, -4.2, 7, 1.3);
          vglow(-0.2, -0.4, 9, 0.7);
          ctx.beginPath(); ctx.moveTo(-3.2, -0.4); ctx.quadraticCurveTo(-0.2, -3, 2.8, -0.4); ctx.quadraticCurveTo(-0.2, 2.2, -3.2, -0.4); ctx.closePath(); ctx.fillStyle = '#d9c8ff'; ctx.fill(); ctx.lineWidth = 0.9; ctx.strokeStyle = OL(); ctx.stroke();
          circlePath(ctx, -0.2, -0.4, 1.1); ctx.fillStyle = '#3a1670'; ctx.fill();
          fillOut(P([[5.2, -1.6], [8.2, -1.6], [8.2, 1.8], [5.2, 1.8]]), IRON[1], 1); line2(() => { ctx.beginPath(); ctx.arc(6.7, -1.6, 1.3, Math.PI, 0); }, 0.8, IRON[0]);
          ctx.restore();
          ctx.save(); ctx.translate(-4.4, 5.2); ctx.rotate(sway(0.6)); chain(0, 0, -0.6, 6, 4, 1.2); ctx.restore();
          markPlayerMuzzle(-0.2, -0.4);
        } },
      B: { name: 'Kostur z kajdanami', hold: 'pole', len: 36,
        line: 'Kostur zagięty u góry w hak, z którego zwisa łańcuch z otwartymi kajdanami (te same co na demonie).', crowd: 'Rozpoznasz go po haku i zwisającym łańcuchu nad ramieniem.',
        risk: 'Łańcuch ma 1-2 px, z daleka zostaje hak, czyli laska pasterska; wiąże się wizualnie z demonem C2.', look: 'czy kajdany na końcu łańcucha są widoczne i czy hak nie wchodzi w kaptur',
        draw(L, A) {
          const e = L * 0.84;
          shaft(0, e, 3, DWOOD); band(L * 0.04, 3); band(L * 0.42, 3); band(e - 1.5, 3, IRON[0]);
          line2(() => { ctx.beginPath(); ctx.moveTo(e - 1, 0); ctx.bezierCurveTo(L + 2, 0, L + 3, 7.5, L - 2.5, 8); }, 2.2, IRON[0]);
          A.hang(L - 2.6, 8.2, () => {
            ctx.rotate(sway()); chain(0, 0, 0, 7, 4, 1.25);
            ctx.translate(0, 10.2); vglow(0, 0, 9, 0.6);
            line2(() => { ctx.beginPath(); ctx.arc(0, 0, 3, -Math.PI * 0.35, Math.PI * 1.35); }, 1.7, '#9aa3bd');
            add(() => { ctx.strokeStyle = 'rgba(210,180,255,0.9)'; ctx.lineWidth = 0.8; ctx.beginPath(); ctx.arc(0, 0, 3, Math.PI * 0.1, Math.PI * 0.9); ctx.stroke(); });
          });
          markPlayerMuzzle(L - 2.6, 18);
        } },
      C: { name: 'Latarnia dusz', hold: 'pole', len: 36,
        line: 'Kostur z wysięgnikiem, na którym wisi latarnia; w środku płonie fioletowy płomień, dusza demona.', crowd: 'Rozpoznasz go po świecącym prostokącie zwieszonym przed głową.',
        risk: 'Koliduje z kulą w klatce Staffa (B): w tłumie oba to fioletowe światło u góry. Nie wybieraj obu.', look: 'czy latarnia wisi przed kapturem, nie na nim',
        draw(L, A) {
          const e = L * 0.86;
          shaft(0, e + 1, 2.9, WOOD); band(L * 0.04, 2.9); band(L * 0.44, 2.9);
          line2(() => { ctx.beginPath(); ctx.moveTo(e, 0); ctx.quadraticCurveTo(L + 1, 0.5, L - 0.5, 6.5); }, 1.9, IRON[0]);
          A.hang(L - 0.6, 6.6, () => {
            ctx.rotate(sway(0.7)); line2(() => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 2.4); }, 0.9, IRON[0]);
            ctx.translate(0, 7.6); vglow(0, 0.4, 14, 0.75);
            fillOut(P([[-2.6, -4.8], [2.6, -4.8], [1.4, -6.2], [-1.4, -6.2]]), IRON[1], 1);
            fillOut(P([[-3.4, -4.6], [3.4, -4.6], [3.4, 4.2], [-3.4, 4.2]]), 'rgba(90,60,150,0.55)', 1.1);
            add(() => { ctx.beginPath(); ctx.moveTo(0, -3); ctx.quadraticCurveTo(2.2, 0.6, 0, 3); ctx.quadraticCurveTo(-2.2, 0.6, 0, -3); ctx.fillStyle = 'rgba(236,222,255,0.95)'; ctx.fill(); });
            ctx.strokeStyle = OL(); ctx.lineWidth = 1; for (const x of [-1.2, 1.2]) { ctx.beginPath(); ctx.moveTo(x, -4.6); ctx.lineTo(x, 4.2); ctx.stroke(); }
            fillOut(P([[-3.8, 4.2], [3.8, 4.2], [2.8, 5.6], [-2.8, 5.6]]), IRON[1], 1);
          });
          markPlayerMuzzle(L - 0.6, 14);
        } },
      D: { name: 'Dzwon przywołania', hold: 'pole', len: 36,
        line: 'Kostur z widełkami u góry, między nimi wisi ciemny żelazny dzwon; z jego wnętrza bije fiolet.', crowd: 'Rozpoznasz go po kształcie dzwonu w ramie nad głową.',
        risk: 'Dzwon w ramie to najbardziej zwarty kształt z pięciu, ale bliski obręczy Staffa (D); ciemne żelazo słabo odcina się od Ink.', look: 'czy kształt dzwonu czyta się przy 1:1',
        draw(L, A) {
          const e = L * 0.66;
          shaft(0, e + 1, 3, DWOOD); band(L * 0.04, 3); band(L * 0.36, 3);
          for (const s of [-1, 1]) line2(() => { ctx.beginPath(); ctx.moveTo(e, 0); ctx.quadraticCurveTo(e + 2, s * 6.2, e + 6, s * 6.2); ctx.lineTo(L, s * 6.2); }, 1.8, IRON[0]);
          line2(() => { ctx.beginPath(); ctx.moveTo(L, -6.6); ctx.lineTo(L, 6.6); }, 1.8, IRON[0]);
          A.hang(L - 0.6, 0, () => {
            ctx.rotate(sway(0.3)); ctx.translate(0, 1.4);
            vglow(0, 7.6, 10, 0.75);
            fillOut(() => { ctx.beginPath(); ctx.moveTo(-2, 0); ctx.quadraticCurveTo(-2.6, 0, -2.8, 2.4); ctx.quadraticCurveTo(-3.2, 5.6, -5.2, 7.2); ctx.lineTo(5.2, 7.2); ctx.quadraticCurveTo(3.2, 5.6, 2.8, 2.4); ctx.quadraticCurveTo(2.6, 0, 2, 0); ctx.closePath(); }, (() => { const g = ctx.createLinearGradient(-5, 0, 5, 0); g.addColorStop(0, '#7f86a2'); g.addColorStop(0.5, '#3d4258'); g.addColorStop(1, '#1d2030'); return g; })(), 1.1);
            add(() => { ctx.beginPath(); ctx.ellipse(0, 7.2, 4.6, 1.1, 0, 0, TAU); ctx.fillStyle = 'rgba(210,180,255,0.9)'; ctx.fill(); });
            circlePath(ctx, 0.6, 8.6, 1.1); ctx.fillStyle = '#c6a6ff'; ctx.fill();
          });
          markPlayerMuzzle(L, 0);
        } },
      E: { name: 'Rogata czaszka', hold: 'pole', len: 36,
        line: 'Kostur zwieńczony rogatą czaszką demona z płonącymi oczodołami, owinięty rzemieniem paktu.', crowd: 'Rozpoznasz go po jasnej czaszce z dwoma rogami nad głową.',
        risk: 'Kość jest najjaśniejszym punktem postaci (dobrze w tłumie), ale czaszka na kiju to klisza nekromanty; Bonecaller też ma kości.', look: 'czy czaszka nie przykrywa wysokiego kaptura',
        draw(L, A) {
          const e = L * 0.8;
          shaft(0, e + 1, 3, DWOOD); band(L * 0.04, 3); band(L * 0.42, 3);
          ctx.strokeStyle = '#7d4fd6'; ctx.lineWidth = 1.1; for (let x = e - 7; x < e; x += 1.8) { ctx.beginPath(); ctx.moveTo(x, -2); ctx.lineTo(x + 1.2, 2); ctx.stroke(); }
          A.hang(L * 0.9, 0, () => {
            for (const s of [-1, 1]) fillOut(() => { const b = s > 0 ? 0 : 1.6; ctx.beginPath(); ctx.moveTo(-2.6 + b, -3.4); ctx.quadraticCurveTo(-6.4 + b, -4.2, -8.4 + b, -9.4); ctx.quadraticCurveTo(-5.4 + b, -6.6, -0.4 + b, -4.6); ctx.closePath(); }, s > 0 ? BONE[1] : BONE[2], 1);
            fillOut(() => smoothShape(ctx, [[-4, -1], [-3.4, -4.2], [0, -5.2], [3.4, -3.8], [4.6, -1], [4.4, 1.4], [3, 2.4], [2.4, 4.2], [-0.6, 4.4], [-2.2, 3], [-4, 1.8]]), (() => { const g = ctx.createLinearGradient(0, -5, 0, 4.5); g.addColorStop(0, BONE[0]); g.addColorStop(1, BONE[1]); return g; })(), 1.1);
            ctx.fillStyle = '#1a1033'; ctx.beginPath(); ctx.ellipse(1.8, -1.2, 1.4, 1.2, 0, 0, TAU); ctx.fill();
            vglow(1.8, -1.2, 6, 0.9); add(() => { circlePath(ctx, 1.9, -1.2, 0.7); ctx.fillStyle = '#f0e2ff'; ctx.fill(); });
            ctx.strokeStyle = OL(); ctx.lineWidth = 0.7; for (const x of [0.4, 1.6, 2.6]) { ctx.beginPath(); ctx.moveTo(x, 2.4); ctx.lineTo(x, 3.8); ctx.stroke(); }
          });
          markPlayerMuzzle(L * 0.95, 0);
        } },
    },
  };
  // the two-hand grips (body units x r): near hand high, far hand low; the ground point fixes where along the weapon they hold
  const HOLD = {
    pole: { N: [0.50, -0.30], F: [0.38, 0.30], ground: 13, layer: 'front' },
    down: { N: [0.36, -0.20], F: [0.62, 0.06], ground: 12.5, layer: 'mid' },   // slanted forward, the head on the floor ahead, the top under the hood
  };
  HD71.rig = function (p, r, Pal) {
    const RL = arguments[3], C = CONCEPTS[G.variant || 'staff'] && CONCEPTS[G.variant || 'staff'][HD71.c];
    if (!C) return;
    const col = Pal.sleeve, shN = [FIG_RIG.shN[0] * r, FIG_RIG.shN[1] * r], shF = [FIG_RIG.shF[0] * r, FIG_RIG.shF[1] * r];
    if (C.hold === 'chest') {
      const O = [C.at[0] * r, C.at[1] * r], N = [O[0] + C.hands.near[0], O[1] + C.hands.near[1]], F = [O[0] + C.hands.far[0], O[1] + C.hands.far[1]];
      RL.back.push(rigDark(() => rigArm(shF, F, col)));
      RL.front.push(() => { rigDark(() => rigFist(F))(); rigArm(shN, N, col); ctx.save(); ctx.translate(O[0], O[1]); C.draw(); ctx.restore(); rigFist(N); });   // the near arm passes behind the item, the fist holds its lower edge
      return;
    }
    const H = HOLD[C.hold], N = [H.N[0] * r, H.N[1] * r], F = [H.F[0] * r, H.F[1] * r];
    const dx = N[0] - F[0], dy = N[1] - F[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, th = Math.atan2(uy, ux);
    const dF = (H.ground - F[1]) / (-uy), org = [F[0] - ux * dF, F[1] - uy * dF];
    const A = { th, hang(x, y, f) { ctx.save(); ctx.translate(x, y); ctx.rotate(-th); f(); ctx.restore(); } };
    RL.back.push(rigDark(() => rigArm(shF, F, col)));
    RL[H.layer].push(() => { ctx.save(); ctx.translate(org[0], org[1]); ctx.rotate(th); C.draw(C.len, A); ctx.restore(); rigDark(() => rigFist(F))(); });
    RL.front.push(() => { rigArm(shN, N, col); rigFist(N); });
  };

  // ----------------------------------------------------------------------------------------------------------------- scenes from the real simulation
  function base(w, v) {
    const u = HD.Save.data.upgrades; u.arsenal = u.arsenal || 1; u.sorcery = u.sorcery || 1; HD.Save.data.variants = HD.Save.data.variants || {};
    HD.Save.data.weapon = w; HD.Save.data.variants[w] = v; HD.setManual(true); HD.setBot(false);
    HD.newRun(44); G.state = 'play'; HD.setGod(true); HD.step(200); HD.killAll(); HD.step(5);
    G.enemies.length = 0; clearHostiles(); flushClears(); if (G.room.queue) G.room.queue.length = 0;
    G.particles.length = 0; G.texts.length = 0; G.banner = null; G.toasts.length = 0; G.tip = null; G.tutorial = null; G.pickups.length = 0; G.corpses.length = 0;
    G.arena.obstacles = []; G.arena.rects = WALL_RECTS.slice(); View.staticDirty = true;
    const p = G.player; p.x = p.px = 640; p.y = p.py = 400; p.vx = p.vy = 0; return p;
  }
  let ANG = 20;
  const aimNow = () => { const a = ANG * Math.PI / 180; Input.mouseX = G.player.x + Math.cos(a) * 240; Input.mouseY = G.player.y + Math.sin(a) * 240; };
  function idle(n) { for (let i = 0; i < n; i++) { Input.down.clear(); aimNow(); HD.step(1); const p = G.player; p.x = p.px = 640; p.y = p.py = 400; } }
  const ANGLES = [20, 160], ANG_NAME = { 20: 'w prawo', 160: 'w lewo (lustro)' };
  function settle() {   // pin the render clock and the Staff blend (KNOWN_ISSUES #174): the frame no longer depends on the frame count
    const p = G.player; p.hurtT = 0; p.invulnT = 0; p.vx = p.vy = 0; p.staffFire = 0; p.staffCast = 0; p.staffAT = AT;
    G.particles.length = 0; G.texts.length = 0;
  }
  function crop(win, zoom) {
    const Sx = View.scale * View.dpr * zoom, cv = canvas;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.setTransform(Sx, 0, 0, Sx, -win.x0 * Sx, -win.y0 * Sx);
    ctx.save(); ctx.beginPath(); ctx.rect(win.x0, win.y0, win.w, win.h); ctx.clip();
    ctx.fillStyle = COLORS.stone; ctx.fillRect(win.x0, win.y0, win.w, win.h);
    settle(); drawWorld(1);
    ctx.restore();
    const o = document.createElement('canvas'); o.width = Math.round(win.w * Sx); o.height = Math.round(win.h * Sx);
    o.getContext('2d').drawImage(cv, 0, 0, o.width, o.height, 0, 0, o.width, o.height);
    return o;
  }
  const CW = 64, CH = 90, BELOW = 22, BIG = 3;
  const winFig = (w = CW) => ({ x0: G.player.x - w / 2 + (ANG < 90 ? 6 : -6) * w / CW, y0: G.player.y - (CH - BELOW), w, h: CH });
  function each(f) { const out = {}; for (const o of COLS) { HD71.on = o !== 'T'; HD71.c = o === 'T' ? null : o; out[o] = f(o); } HD71.on = false; HD71.c = null; return out; }
  function withScene(f) { const savedAT = AT; AT = 1.7; try { return f(); } finally { HD71.on = false; HD71.c = null; AT = savedAT; HD.setManual(true); G.state = 'title'; View.staticDirty = true; } }
  const CACHE = {};
  function cmpOf(v, ai) {
    const k = 'cmp' + v + ai; if (CACHE[k]) return CACHE[k];
    return (CACHE[k] = withScene(() => { ANG = ANGLES[ai]; base('staff', v === 'staff' ? null : v); idle(16); return { big: each(() => crop(winFig(), BIG)), one: each(() => crop(winFig(), 1)) }; }));
  }
  const CRW = 300, CRH = 168;
  function crowdOf(v) {
    const k = 'crowd' + v; if (CACHE[k]) return CACHE[k];
    return (CACHE[k] = withScene(() => {
      ANG = 20; const p = base('staff', v === 'staff' ? null : v); for (let i = 0; i < 7; i++) HD.spawn('husk'); idle(90);
      G.enemies.forEach((e, i) => { const a = -2.7 + i * 0.92, d = 46 + (i % 3) * 26; e.x = e.px = p.x + Math.cos(a) * d * 1.5 + 18; e.y = e.py = p.y + Math.sin(a) * d * 0.75; e.state = 'chase'; e.cd = 9; e.t = 0; });   // walking in, no wind-up cones over the figure (game effects off)
      idle(6);
      return each(() => crop({ x0: p.x - CRW / 2 + 16, y0: p.y - CRH / 2 - 14, w: CRW, h: CRH }, 1));
    }));
  }
  const OTHERS = [['blade', null, 'Blade'], ['blade', 'maul', 'Maul'], ['blade', 'rogue', 'Shade'], ['bow', null, 'Bow'], ['bow', 'volley', 'Volley'], ['bow', 'rain', 'Downpour']];
  const LZ = 1.3, LW = 72;   // the lineup: wider cells (the Maul's head and the Blade's tip)
  function lineupOf(v) {
    const k = 'line' + v; if (CACHE[k]) return CACHE[k];
    return (CACHE[k] = withScene(() => {
      ANG = 20; const res = { others: OTHERS.map(([w, vv]) => { base(w, vv); idle(16); return { z: crop(winFig(LW), LZ), one: crop(winFig(LW), 1) }; }) };
      base('staff', v === 'staff' ? null : v); idle(16);
      res.mine = each(() => ({ z: crop(winFig(LW), LZ), one: crop(winFig(LW), 1) }));
      return res;
    }));
  }
  let pending = null;
  function need(key, f) {   // captures run between frames, never inside render()
    if (pending === key) return; pending = key; UI.err = '';
    setTimeout(() => { try { f(); } catch (e) { UI.err = String(e && e.message || e); console.error(e); } pending = null; }, 30);
  }
  window.__HD071 = { PICK, UI, CACHE, CONCEPTS, cmpOf, crowdOf, lineupOf, HOLD };

  // ----------------------------------------------------------------------------------------------------------------- page
  const HIT = [];
  const btn = (id, label, x, y, w, h, on, size = 13, key = '') => {
    HIT.push({ id, x, y, w, h });
    const hov = Input.mouseX >= x && Input.mouseX < x + w && Input.mouseY >= y && Input.mouseY < y + h;
    ctx.fillStyle = on ? 'rgba(255,224,138,0.22)' : hov ? 'rgba(255,255,255,0.16)' : 'rgba(255,255,255,0.06)'; ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = on ? '#ffe08a' : 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
    if (key) { ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 3, y + 3, 16, h - 6); text(key, x + 11, y + h / 2 + 4, 10.5, '#c9d3e6', 'center', '800'); }
    fitText(label, x + (key ? 10 : 0) + w / 2, y + h / 2 + size * 0.36, w - 8 - (key ? 20 : 0), size, on ? '#ffe08a' : '#dfe6f2', 'center', '800');
  };
  function wrapText(str, x, y, maxW, size, color, lh, weight = '600', maxLines = 99) {
    ctx.font = `${weight} ${size}px ${FONT_UI}`; const words = str.split(' '); let line = '', n = 0;
    for (const w of words) { const t = line ? line + ' ' + w : w; if (ctx.measureText(t).width > maxW && line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; line = w; ctx.font = `${weight} ${size}px ${FONT_UI}`; } else line = t; }
    if (line) { if (n < maxLines) text(line, x, y + n * lh, size, color, 'left', weight); n++; } return n;
  }
  const picked = (v, o) => PICK[v].includes(o);
  function toggle(v, o) { const a = PICK[v], i = a.indexOf(o); if (i >= 0) a.splice(i, 1); else { a.push(o); if (a.length > 2) a.shift(); } }
  const copyLine = () => 'HD-071 koncepty: ' + VARS.map(v => VNAME[v] + ' ' + (PICK[v].length ? PICK[v].map(o => o + ' (' + CONCEPTS[v][o].name + ')').join(' + ') : '—')).join(', ');
  function copyPicks() {
    const s = copyLine(); UI.copyText = s; UI.copied = 4;
    const fallback = () => {
      let ta = document.getElementById('hd071copy');
      if (!ta) { ta = document.createElement('textarea'); ta.id = 'hd071copy'; Object.assign(ta.style, { position: 'fixed', left: '20px', right: '20px', bottom: '20px', height: '48px', zIndex: 9, font: '14px sans-serif' }); document.body.appendChild(ta); }
      ta.value = s; ta.style.display = 'block'; ta.focus(); ta.select(); try { document.execCommand('copy'); } catch (e) {}
      setTimeout(() => { ta.style.display = 'none'; canvas.focus && canvas.focus(); }, 6000);
    };
    try { navigator.clipboard.writeText(s).catch(fallback); } catch (e) { fallback(); }
  }
  function pickBar() {   // picks, the copy button, the keys
    ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(0, 674, 1280, 46);
    let x = 24;
    for (const v of VARS) {
      const s = VNAME[v] + ': ' + (PICK[v].length ? PICK[v].join(' + ') + ' ✓' : '— (wybierz 1-2)');
      ctx.font = `800 12px ${FONT_UI}`; const w = ctx.measureText(s).width;
      text(s, x, 691, 12, PICK[v].length ? '#ffe08a' : '#9fb0cc', 'left', '800'); x += w + 24;
    }
    btn('copy', UI.copied > 0 ? 'Skopiowano ✓' : 'Kopiuj wybory', 1110, 678, 146, 22, UI.copied > 0, 12, 'C');
    fitText('1-5 = zaznacz / odznacz A-E (do 2 na wariant)   ·   ← → = w prawo / w lewo   ·   V = widok   ·   Tab = następny wariant   ·   Esc = lista   ·   C = kopiuj', 24, 712, 1070, 11, '#7f8ca6', 'left', '700');
  }
  const VIEWS = { cmp: 'Porównanie 3× + 1:1', crowd: 'W tłumie (1:1)', line: 'Obok innych klas' };
  function varHead(v) {
    text(VNAME[v] + ': koncepty broni trzymanej oburącz', 24, 66, 18, '#ffffff', 'left', '800');
    const mech = { staff: 'Mechanika: serie 3 pocisków + runa pod kursorem (Special).', glyphs: 'Mechanika: pociski jak Staff + do 3 pułapek-run (Special). Ma się wyraźnie różnić od Staffa.', summoner: 'Mechanika: pociski jak Staff + przywołanie demona (Special; demona nie ruszamy).' }[v];
    text(mech + '  Chwyt oburącz i ręce C to ustawienia (rig z 0.97.82); pozy i zamachy dopiero w makiecie.', 24, 86, 11.5, '#c9d3e6', 'left', '600');
    let x = 24; const y = 100;
    Object.keys(VIEWS).forEach(k => { btn('view|' + k, VIEWS[k], x, y, 170, 22, UI.view === k, 11, k === 'cmp' ? 'V' : ''); x += 176; });
    if (UI.view === 'cmp') { x += 12; ANGLES.forEach((a, i) => { btn('ang|' + i, ANG_NAME[a], x, y, 120, 22, UI.ang === i, 11, i ? '→' : '←'); x += 126; }); }
    if (UI.focus && UI.focus[0] === v) { const C = CONCEPTS[v][UI.focus[1]]; fitText('Patrz na ' + UI.focus[1] + ' (' + C.name + '): ' + C.look + '.', x + 12, y + 15, 1256 - x - 12, 11.5, '#ffe08a', 'left', '800'); }
  }
  function colHead(v, o, x, y, w) {
    if (o === 'T') { ctx.fillStyle = 'rgba(255,255,255,0.05)'; ctx.fillRect(x, y, w, 22); fitText('Dziś (gra 0.97.82)', x + w / 2, y + 15, w - 8, 12, '#9fb0cc', 'center', '800'); return; }
    btn('pick|' + v + '|' + o, o + ' · ' + CONCEPTS[v][o].name + (picked(v, o) ? ' ✓' : ''), x, y, w, 22, picked(v, o), 11.5, String(OPTS.indexOf(o) + 1));
  }
  const pend = (k, f, y) => { need(k, f); text(UI.err ? 'Błąd: ' + UI.err : 'Renderowanie klatek z gry…', 24, y, 18, UI.err ? '#ff8a8a' : '#ffe08a', 'left', '800'); };
  function pageCmp(v) {
    const k = 'cmp' + v + UI.ang; if (!CACHE[k]) return pend(k, () => cmpOf(v, UI.ang), 200);
    const R = CACHE[k], cw = CW * BIG, ch = CH * BIG, gap = 16, x0 = Math.round((1280 - (6 * cw + 5 * gap)) / 2), y0 = 130;
    COLS.forEach((o, i) => {
      const x = x0 + i * (cw + gap), on = o !== 'T' && picked(v, o), foc = UI.focus && UI.focus[0] === v && UI.focus[1] === o;
      colHead(v, o, x, y0, cw);
      const yb = y0 + 26;
      ctx.drawImage(R.big[o], x, yb, cw, ch);
      ctx.strokeStyle = foc ? '#ffe08a' : on ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = on || foc ? 2 : 1; ctx.strokeRect(x + 0.5, yb + 0.5, cw - 1, ch - 1);
      text('3×', x + 6, yb + 14, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
      const xs = x + 4, ys = yb + ch + 6;
      ctx.drawImage(R.one[o], xs, ys, CW, CH); ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(xs + 0.5, ys + 0.5, CW - 1, CH - 1);
      text('1:1', xs + CW + 6, ys + 12, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
      const C = o === 'T' ? null : CONCEPTS[v][o], tx = xs + CW + 6, tw = cw - CW - 10;
      if (!C) { wrapText(v === 'summoner' ? 'Kostur Staffa w jednej ręce, zwykły kaptur. Glyphs i Staff mają dziś ten sam kostur.' : 'Jedna ręka, stary gruby rękaw; ten sam kostur dla Staffa i Glyphs.', tx, ys + 28, tw, 10, '#9fb0cc', 12, '600', 5); }
      else { wrapText(C.crowd, tx, ys + 28, tw, 10, '#dfe6f2', 12, '700', 5); }
      if (C) { wrapText(C.line, x, ys + CH + 14, cw, 10.5, '#c9d3e6', 12.5, '600', 4); wrapText('Ryzyko: ' + C.risk, x, ys + CH + 66, cw, 10, '#e8a87c', 12, '600', 4); }
    });
  }
  function pageCrowd(v) {
    const k = 'crowd' + v; if (!CACHE[k]) return pend(k, () => crowdOf(v), 200);
    const R = CACHE[k], gx = 16, gy = 30, x0 = Math.round((1280 - (3 * CRW + 2 * gx)) / 2), y0 = 148;
    text('7 Husków idzie na postać (bez stożków ataku), wszystko 1:1 jak w grze przy 2560×1440. Czy broń widać, gdy patrzysz na całą klatkę, a nie na postać?', 24, 140, 11.5, '#c9d3e6', 'left', '700');
    COLS.forEach((o, i) => {
      const x = x0 + (i % 3) * (CRW + gx), y = y0 + 8 + Math.floor(i / 3) * (CRH + gy);
      if (o === 'T') fitText('Dziś', x, y + 12, CRW, 12, '#9fb0cc', 'left', '800');
      else btn('pick|' + v + '|' + o, o + ' · ' + CONCEPTS[v][o].name + (picked(v, o) ? ' ✓' : ''), x, y, 220, 18, picked(v, o), 11, String(i));
      ctx.drawImage(R[o], x, y + 22, CRW, CRH);
      ctx.strokeStyle = picked(v, o) ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 22.5, CRW - 1, CRH - 1);
    });
  }
  function pageLine(v) {
    const k = 'line' + v; if (!CACHE[k]) return pend(k, () => lineupOf(v), 200);
    const R = CACHE[k], zw = LW * LZ, zh = CH * LZ, n = 12, gap = 6, x0 = Math.round((1280 - (n * zw + (n - 1) * gap)) / 2), y0 = 172;
    text('Zbudowane postacie Duelista i Rangera (0.97.82) obok Occultista: Dziś i A-E. Czy sylwetka Occultista nie jest za blisko którejś z nich?', 24, 140, 11.5, '#c9d3e6', 'left', '700');
    const cells = [...OTHERS.map((q, i) => ({ lab: q[2], img: R.others[i], other: true })), ...COLS.map(o => ({ lab: o === 'T' ? 'Dziś' : o + ' ' + CONCEPTS[v][o].name, img: R.mine[o], o }))];
    cells.forEach((c, i) => {
      const x = x0 + i * (zw + gap);
      fitText(c.lab, x + zw / 2, y0 - 6, zw, 10.5, c.other ? '#7f8ca6' : picked(v, c.o) ? '#ffe08a' : '#dfe6f2', 'center', '800');
      ctx.drawImage(c.img.z, x, y0, zw, zh);
      ctx.strokeStyle = c.other ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.2)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y0 + 0.5, zw - 1, zh - 1);
      ctx.drawImage(c.img.one, x + (zw - LW) / 2, y0 + zh + 18, LW, CH);
    });
    text('1,3×', x0, y0 + zh + 12, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
    text('1:1', x0, y0 + zh + CH + 32, 10.5, 'rgba(255,255,255,0.5)', 'left', '800');
  }
  function pageDecide() {
    text('HD-071, etap 0: arkusz konceptów broni Occultista (trzymanej oburącz)', 24, 66, 20, '#ffffff', 'left', '800');
    wrapText('Klatki z prawdziwej gry 0.97.82, 1:1 przy 2560×1440, nieruchome. Postać Occultista w spoczynku na rigu z 0.97.82 (ręce C, warstwy, dalsza ręka za tułowiem i ciemniejsza, jak Maul). Zaznacz 1-2 kierunki na wariant (klawisze 1-5 w zakładce wariantu), potem „Kopiuj wybory” i wklej w czat. Każdy koncept ma „pokaż →” z jednym zdaniem, na co patrzeć.', 24, 88, 1232, 12, '#c9d3e6', 15);
    VARS.forEach((v, vi) => {
      const y = 140 + vi * 168;
      btn('page|' + v, VNAME[v] + ' →', 24, y, 120, 24, false, 13, String(vi + 1));
      text({ staff: 'serie pocisków + runa', glyphs: 'pułapki-runy; ma się różnić od Staffa', summoner: 'przywołanie demona' }[v], 154, y + 16, 11.5, '#9fb0cc', 'left', '700');
      const R = CACHE['cmp' + v + '0'];   // 1:1 thumbnails (the same frames as the comparison)
      if (!R && !pending) need('cmp' + v + '0', () => cmpOf(v, 0));
      OPTS.forEach((o, j) => {
        const C = CONCEPTS[v][o], x = 24 + j * 248, yy = y + 32;
        btn('pick|' + v + '|' + o, o + ' · ' + C.name + (picked(v, o) ? ' ✓' : ''), x, yy, 170, 22, picked(v, o), 11.5);
        btn('show|' + v + '|' + o, 'pokaż →', x + 174, yy, 66, 22, false, 11);
        if (R) { ctx.drawImage(R.one[o], x, yy + 28, CW, CH); ctx.strokeStyle = picked(v, o) ? 'rgba(255,224,138,0.8)' : 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, yy + 28.5, CW - 1, CH - 1); }
        else { ctx.fillStyle = '#16121f'; ctx.fillRect(x, yy + 28, CW, CH); }
        wrapText(C.line, x + CW + 8, yy + 38, 240 - CW - 8, 10.5, '#c9d3e6', 12, '600', 5);
        wrapText(C.crowd, x + CW + 8, yy + 104, 240 - CW - 8, 10, '#9fb0cc', 11, '700', 3);
      });
    });
    btn('page|old', 'Decyzje, na których to stoi', 24, 646, 230, 22, false, 11);
    fitText('Testowane tylko w headless Chromium (bez GPU); klatki to Canvas 2D gry. Strona nic nie zapisuje.', 268, 662, 990, 11, '#7f8ca6', 'left', '600');
  }
  const OLD = [
    'Maciej, 2026-11-04: Occultist trzyma broń OBURĄCZ (decyzja). Własnych konceptów broni nie ma: najpierw arkusz kilku konceptów na wariant, wybór 1-2 kierunków, potem makieta (Dziś + A / B / C, kąty, spoczynek / strzał / Special), prototyp w ruchu, build.',
    '022 (HD-060, 2026-11-02): rig rąk i broni (opcja C): ręce C (zwężane), warstwy back / mid / front, chwyty i IK; Maul oburącz = obie pięści na trzonku, dalsza ręka za tułowiem, jej pięść ciemniejsza. Odbicie lustrzane akceptowane. Occultist nie jest jeszcze na rigu (KNOWN_ISSUES #172).',
    '021 (HD-019): wiarygodna broń w stylu gry, podobny rozmiar, opcje różnią się kształtem, a nie skalą. Tura z dziwnymi sylwetkami (kowadło, belka, koło zębate, totem) odrzucona. Lekcja: tożsamość wariantu nie może wisieć na 2-3 px detalu, który w tłumie znika.',
    '019: klasa = paleta (Occultist: Ink, poświata fioletowa); Staff i Glyphs: wysoki kaptur, Binder: zwykły kaptur. Ręce, smugi i efekty broni zostają cyjanowe.',
    'Poza Staffa miesza się na AT (zegar renderu), więc zależy od liczby klatek (KNOWN_ISSUES #174). W tym arkuszu każda klatka ma przypięty AT i stan mieszania; naprawa w grze dopiero w buildzie (zadanie zapisane w decyzji 025).',
  ];
  function pageOld() {
    text('Decyzje, na których stoi ten arkusz', 24, 70, 18, '#ffffff', 'left', '800');
    let y = 100; OLD.forEach(l => { y += 17 * wrapText(l, 24, y, 1232, 12.5, '#c9d3e6', 17) + 12; });
    btn('page|decide', '← lista', 24, y + 6, 120, 24, false, 12);
  }
  render = function () {
    HIT.length = 0;
    if (UI.copied > 0) UI.copied = Math.max(0, UI.copied - 1 / 60);
    if (View.staticDirty || !staticCanvas) buildStatic();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#05030a'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const s = View.scale * View.dpr; ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 1280, 720); ctx.clip();
    ctx.fillStyle = '#0d0a16'; ctx.fillRect(0, 0, 1280, 720);
    btn('page|decide', 'Lista', 24, 12, 90, 28, UI.page === 'decide', 13);
    VARS.forEach((v, i) => btn('page|' + v, VNAME[v] + (PICK[v].length ? ' ✓' : ''), 122 + i * 150, 12, 142, 28, UI.page === v, 13));
    btn('page|old', 'Decyzje', 1130, 12, 126, 28, UI.page === 'old', 12);
    if (VARS.includes(UI.page)) { varHead(UI.page); ({ cmp: pageCmp, crowd: pageCrowd, line: pageLine })[UI.view](UI.page); }
    else if (UI.page === 'old') pageOld(); else pageDecide();
    pickBar();
    ctx.restore();
    ctx.setTransform(s, 0, 0, s, View.offX * View.dpr, View.offY * View.dpr);
    drawCursor();
  };
  function logical(e) { const r = canvas.getBoundingClientRect(); return [(e.clientX - r.left - View.offX) / View.scale, (e.clientY - r.top - View.offY) / View.scale]; }
  function act(id) {
    const [k, a, b] = id.split('|');
    if (k === 'page') { UI.page = a; UI.focus = null; }
    else if (k === 'view') UI.view = a; else if (k === 'ang') UI.ang = +a; else if (k === 'copy') copyPicks();
    else if (k === 'pick') toggle(a, b);
    else if (k === 'show') { UI.page = a; UI.view = 'cmp'; UI.focus = [a, b]; }
  }
  canvas.addEventListener('mousedown', e => { const [x, y] = logical(e); const h = HIT.find(q => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); if (h) act(h.id); });
  window.addEventListener('keydown', e => {
    if (e.target && e.target.id === 'hd071copy') return;
    const v = VARS.includes(UI.page) ? UI.page : null;
    if (e.code === 'Escape') { UI.page = 'decide'; UI.focus = null; }
    else if (e.code === 'KeyC') copyPicks();
    else if (e.code === 'Tab') { e.preventDefault(); UI.page = VARS[(VARS.indexOf(v) + 1) % 3]; UI.focus = null; }
    else if (!v) { if (/^Digit[1-3]$/.test(e.code)) UI.page = VARS[+e.code[5] - 1]; }
    else if (/^Digit[1-5]$/.test(e.code)) toggle(v, OPTS[+e.code[5] - 1]);
    else if (e.code === 'ArrowLeft') UI.ang = 1; else if (e.code === 'ArrowRight') UI.ang = 0;
    else if (e.code === 'KeyV') { const ks = Object.keys(VIEWS); UI.view = ks[(ks.indexOf(UI.view) + 1) % ks.length]; }
  });
  HD.setManual(true); G.state = 'title';
})();
