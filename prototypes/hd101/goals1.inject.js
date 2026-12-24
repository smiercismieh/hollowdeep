// HD-101 stage 1, round 1 (2026-12-24): MOCKUP, still frames, whole rooms. Two new room goals (point 2 of HD-097): a summoning totem and a hunt for an elite with guards.
// python3 prototypes/game-proto.py prototypes/mock-lib.js prototypes/hd101/goals1.inject.js <out.html>
// Topics: how the totem works (A plain / B veiled: only hurt from up close, his open question about ranged classes / C three small ones), its look, how the hunt works, where the goal is written.
(() => {
  const { outline, hGrad, vGrad, box, poly, add, rnd, line, blocks } = MK, V = '190,120,255';
  const BONE = [[0, '#8f8570'], [0.35, '#efe6cc'], [1, '#6d6450']], WOOD = [[0, '#33261d'], [0.35, '#7d6045'], [1, '#2a1d16']], STONE = [[0, '#3a315c'], [0.35, '#8379b4'], [1, '#2a2244']];
  function skull(x, y, s, hot) {
    ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.moveTo(-s, -s * 0.1); ctx.bezierCurveTo(-s * 1.05, -s * 1.15, s * 1.05, -s * 1.15, s, -s * 0.1); ctx.lineTo(s * 0.62, s * 0.42); ctx.lineTo(s * 0.5, s * 0.95); ctx.lineTo(-s * 0.5, s * 0.95); ctx.lineTo(-s * 0.62, s * 0.42); ctx.closePath(); ctx.fillStyle = hGrad(-s, s, BONE); ctx.fill(); outline(2.2);
    for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * s * 0.42, 0, s * 0.27, s * 0.31, 0, 0, TAU); ctx.fillStyle = '#120a1c'; ctx.fill(); if (hot) { circlePath(ctx, k * s * 0.42, 0, s * 0.13); ctx.fillStyle = `rgb(${V})`; ctx.fill(); } }
    poly([[0, s * 0.28], [-s * 0.13, s * 0.52], [s * 0.13, s * 0.52]], '#120a1c', 0); ctx.lineWidth = 1.4; ctx.strokeStyle = '#3a3226'; ctx.beginPath(); for (const k of [-0.25, 0, 0.25]) { ctx.moveTo(k * s, s * 0.68); ctx.lineTo(k * s, s * 0.93); } ctx.stroke(); ctx.restore();
    if (hot) add(() => { for (const k of [-1, 1]) glow(x + k * s * 0.42, y, s * 0.9, V, 0.8); });
  }
  const shadow = (w, h = 10) => { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(5, 2, w, h, 0, 0, TAU); ctx.fill(); };
  const LOOK = {   // origin = its foot on the floor; H = where the bar hangs
    A: { H: 142, draw(on) {   // a stake with skulls, horns and rags: what a cult of this crypt would knock together
      shadow(34); for (const [x, a] of [[-20, -0.35], [19, 0.3], [-8, -0.1], [9, 0.12]]) { ctx.save(); ctx.translate(x, 0); ctx.rotate(a); box(-3.5, -26, 7, 28, hGrad(-4, 4, WOOD), 2); ctx.restore(); }
      box(-6.5, -128, 13, 128, hGrad(-7, 7, WOOD), 2.4); box(-27, -76, 54, 8, vGrad(-76, -68, WOOD), 2.2);
      for (const k of [-1, 1]) { line([[k * 24, -70], [k * 25, -58]], [[2.4, '#1a120c']]); skull(k * 25, -48, 8.5, on); poly([[k * 6, -104], [k * 19, -98], [k * 15, -84], [k * 20, -74], [k * 7, -80]], k < 0 ? '#5a2f5e' : '#6e3a70', 2); }
      for (const yy of [-40, -92]) for (let i = 0; i < 3; i++) line([[-7, yy + i * 4], [7, yy - 3 + i * 4]], [[3.4, COLORS.outline], [2, '#c9b48a']]);
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(k * 9, -128); ctx.bezierCurveTo(k * 32, -128, k * 36, -146, k * 27, -160); ctx.bezierCurveTo(k * 26, -142, k * 18, -137, k * 8, -138); ctx.closePath(); ctx.fillStyle = hGrad(-34, 34, BONE); ctx.fill(); outline(2.2); } skull(0, -124, 16, on); } },
    B: { H: 104, draw(on) {   // a stone idol, half sunk: the crypt's own masonry
      shadow(46, 12); poly([[-44, 2], [-38, -14], [38, -14], [44, 2]], hGrad(-44, 44, STONE), 2.4); poly([[-32, -14], [-36, -62], [-26, -92], [26, -92], [36, -62], [32, -14]], hGrad(-36, 36, STONE), 2.6);
      poly([[-38, -66], [-33, -80], [33, -80], [38, -66]], hGrad(-38, 38, [[0, '#4a4170'], [0.35, '#a197d2'], [1, '#352c56']]), 2.2); poly([[-7, -66], [7, -66], [10, -42], [-10, -42]], hGrad(-10, 10, STONE), 2);
      for (const k of [-1, 1]) { ctx.beginPath(); ctx.ellipse(k * 18, -58, 8, 5.5, k * 0.2, 0, TAU); ctx.fillStyle = on ? `rgb(${V})` : '#120a1c'; ctx.fill(); outline(2); line([[k * 24, -90], [k * 20, -78]], [[1.6, 'rgba(20,14,36,0.8)']]); }
      roundRectPath(ctx, -17, -36, 34, 15, 5); ctx.fillStyle = on ? '#5a2a86' : '#120a1c'; ctx.fill(); outline(2); for (const x of [-9, 0, 9]) box(x - 3, -36, 6, 7, '#8379b4', 1.4, 1);
      if (on) add(() => { glow(-18, -58, 22, V, 0.8); glow(18, -58, 22, V, 0.8); glow(0, -28, 30, V, 0.6); }); } },
    C: { H: 128, draw(on) {   // a plinth with a tear hanging over it: the same rift the foes climb out of
      shadow(38, 11); box(-34, -9, 68, 11, hGrad(-34, 34, STONE), 2.4); box(-24, -34, 48, 26, hGrad(-24, 24, STONE), 2.4); box(-31, -44, 62, 11, hGrad(-31, 31, [[0, '#4a4170'], [0.35, '#a197d2'], [1, '#352c56']]), 2.4);
      ctx.save(); ctx.strokeStyle = `rgba(${V},${on ? 0.95 : 0.35})`; ctx.lineWidth = 2; drawDiamond(0, -21, 7); ctx.stroke(); ctx.restore();
      if (on) { add(() => glow(0, -88, 56, V, 0.6)); poly([[0, -126], [9, -106], [6, -94], [14, -82], [4, -66], [0, -50], [-7, -68], [-13, -84], [-5, -95], [-10, -108]], '#1a0830', 3); ctx.lineWidth = 2; ctx.strokeStyle = `rgb(${V})`; ctx.stroke(); } 
      for (const [x, y, s, a] of [[-27, -92, 7, 0.4], [28, -84, 8, -0.3], [-22, -66, 5, 1], [22, -110, 5, 0.7]]) { if (!on) continue; ctx.save(); ctx.translate(x, y); ctx.rotate(a); box(-s, -s * 0.8, s * 2, s * 1.6, hGrad(-s, s, STONE), 2); ctx.restore(); } } },
  };
  function wreck(x, y, s = 1) { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); shadow(40, 11); const R = rnd(x + 5); for (let i = 0; i < 13; i++) { const a = R() * TAU, d = R() * 36, w = 4 + R() * 8, px = Math.cos(a) * d, py = Math.sin(a) * d * 0.4 - 3; poly([0, 1, 2, 3, 4].map(k => [px + Math.cos(k * 1.256 + a) * w, py + Math.sin(k * 1.256 + a) * w * 0.72]), ['#8379b4', '#5b5188', '#3a315c'][i % 3], 1.8); } ctx.restore(); }
  function bar(x, y, w, k, col = '#c98cff', name = '') { ctx.fillStyle = 'rgba(8,5,14,0.85)'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 10); ctx.fillStyle = col; ctx.fillRect(x - w / 2, y, w * k, 6); if (name) fitText(name, x, y - 10, 180, 12, '#ead6ff', 'center', '800'); }
  function totem(x, y, k, hp, { s = 1, veil = 0, dead = false, noBar = false } = {}) { return { y, draw() { if (dead) return wreck(x, y, s); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); LOOK[k].draw(true); ctx.restore(); if (!noBar) bar(x, y - (LOOK[k].H + 34) * s, 74 * Math.max(0.7, s), hp); } }; }
  const link = (x0, y0, x1, y1) => { const R = rnd(x1 * 3 + y1), P = []; for (let i = 0; i <= 14; i++) { const u = i / 14, s = Math.sin(Math.PI * u); P.push([lerp(x0, x1, u) + (R() - 0.5) * 9 * s, lerp(y0, y1, u) - 46 * s + (R() - 0.5) * 9 * s]); } add(() => { ctx.globalAlpha = 0.75; line(P, [[8, `rgba(${V},0.18)`], [2.4, `rgba(${V},0.8)`]]); }); };
  const ring = (x, y, r, col, a, dash) => { ctx.save(); circlePath(ctx, x, y, r); ctx.fillStyle = `rgba(${col},${a * 0.14})`; ctx.fill(); if (dash) ctx.setLineDash(dash); ctx.lineWidth = 2.4; ctx.strokeStyle = `rgba(${col},${a})`; ctx.stroke(); ctx.restore(); };
  const burst = (x, y) => { const R = rnd(3); add(() => { glow(x, y - 40, 120, V, 0.5); for (let i = 0; i < 24; i++) { const a = R() * TAU, d = 24 + R() * 90; glow(x + Math.cos(a) * d, y - 36 + Math.sin(a) * d * 0.7, 3 + R() * 5, V, 0.8); } }); };
  const RB = blocks([330, 400, 52, 52], [950, 400, 52, 52]), TX = 640, TY = 250, ME = [600, 588, -1.2];
  const look = () => MK.pick('tl') || 'A';
  const START = [['husk', 500, 330], ['husk', 780, 330]], MID = [['husk', 470, 420], ['husk', 720, 400], ['bonecaller', 1080, 190], ['swarmer', 820, 510], ['swarmer', 850, 530]], SP = [['husk', 430, 230, 0.35], ['husk', 850, 230, 0.35]];
  const T1 = (k, ph, o = {}) => ({ biome: 0, rects: RB, player: ph === 1 ? [640, 338, -Math.PI / 2] : ME, foes: ph === 2 ? [['husk', 470, 420]] : ph ? MID : START, spawns: ph === 1 ? SP : [], sorted: [totem(TX, TY, k, ph ? 0.45 : 1, { dead: ph === 2, ...o })], goal: ph === 2 ? 'Totem broken  ·  1 foe left' : 'Break the totem',
    over() { if (ph === 1) SP.forEach(([, x, y]) => link(TX, TY - LOOK[k].H * 0.8, x, y)); if (ph === 2) burst(TX, TY); } });
  const C3 = [[270, 230], [640, 190], [1010, 230]];
  const TOTEM = {
    A: (ph) => T1(look(), ph),
    B(ph) {
      const s = T1(look(), ph), R = 165; s.weapon = 'bow'; s.player = ph === 1 ? [640, 372, -Math.PI / 2] : ME; s.floor = () => { if (ph === 2) return; ring(TX, TY - 6, R, V, 0.85, ph ? [10, 8] : null); };
      const over = s.over; s.over = () => { over(); if (ph) return; const y = TY - 6 + R; for (const [x, a] of [[606, -1.35], [648, -1.6]]) { ctx.save(); ctx.translate(x, y + 5); ctx.rotate(a); line([[-26, 0], [0, 0]], [[5, COLORS.outline], [2.4, '#9fe9d0']]); ctx.restore(); add(() => { glow(x, y, 20, V, 0.8); for (let i = 0; i < 5; i++) { const b = Math.PI * (0.15 + i * 0.17); line([[x + Math.cos(b) * 7, y + Math.sin(b) * 7], [x + Math.cos(b) * 17, y + Math.sin(b) * 17]], [[2, `rgba(${V},0.9)`]]); } }); } };
      return s;
    },
    C(ph) {
      const n = ph; return { biome: 0, rects: RB, player: ph === 1 ? [350, 262, Math.PI] : ph ? [940, 270, 0] : ME, foes: [['husk', 520, 380], ['bonecaller', 860, 180], ...(ph < 2 ? [['husk', 760, 430], ['swarmer', 560, 480], ['swarmer', 585, 500]] : [])], spawns: ph === 1 ? [['husk', 520, 230, 0.35]] : [],
        sorted: C3.map(([x, y], i) => totem(x, y, look(), i === n ? 0.4 : 1, { s: 0.68, dead: i < n })), goal: `Break the totems  ·  ${3 - n} left`, over() { if (ph === 1) link(640, 190 - 70, 520, 230); if (ph) burst(C3[n - 1][0], C3[n - 1][1]); } };
    },
  };
  // ---- the hunt
  const EX = 640, EY = 250, RED = '255,90,80', GOLD = '255,205,110';
  const GUARD = [[500, 300], [780, 300], [560, 400], [720, 400]];
  const mark = (x, y) => { ctx.save(); ctx.translate(x, y); poly([[-13, -5], [-13, -17], [-6.5, -10], [0, -20], [6.5, -10], [13, -17], [13, -5]], hGrad(-13, 13, [[0, '#a8701c'], [0.4, '#ffe08a'], [1, '#a8701c']]), 2.2); ctx.restore(); add(() => glow(x, y - 10, 26, GOLD, 0.45)); };
  const HUNT = {
    A(ph) {
      const g = ph === 2 ? [] : ph ? GUARD.slice(1, 3) : GUARD; return { biome: 0, rects: RB, player: ph === 2 ? [650, 330, -Math.PI / 2] : ph ? [480, 340, -0.4] : ME, foes: [['elite', EX, EY], ...g.map(([x, y]) => ['husk', x, y])], goal: ph === 2 ? 'Hunt the marked brute' : `Break its guard  ·  ${g.length} left`,
        floor() { for (const [x, y] of g) { ctx.save(); ctx.setLineDash([7, 6]); line([[EX, EY + 22], [x, y + 12]], [[2.6, `rgba(${GOLD},0.75)`]]); ctx.restore(); } },
        over() { mark(EX, EY - 74); if (ph < 2) { const r = 50, gr = ctx.createRadialGradient(EX, EY - 12, r * 0.55, EX, EY - 12, r); gr.addColorStop(0, `rgba(${GOLD},0.04)`); gr.addColorStop(1, `rgba(${GOLD},0.38)`); circlePath(ctx, EX, EY - 12, r); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 2.6; ctx.strokeStyle = `rgba(${GOLD},0.9)`; ctx.stroke(); } else { const R = rnd(2); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU, d = 52 + R() * 16; ctx.save(); ctx.translate(EX + Math.cos(a) * d, EY - 12 + Math.sin(a) * d); ctx.rotate(a); poly([[-7, -5], [8, 0], [-6, 6]], `rgba(${GOLD},0.85)`, 1.4); ctx.restore(); } } } };
    },
    B(ph) {
      const g = [[470, 330], [560, 350], [720, 350], [810, 330], [640, 390]]; return { biome: 0, rects: RB, player: ph === 0 ? ME : [640, 318, -Math.PI / 2], foes: [...(ph === 2 ? [] : [['elite', EX, EY - 20, ph ? { hp: 90 } : null]]), ...g.map(([x, y], i) => ['husk', ph && i === 4 ? 640 : x, ph && i === 4 ? 440 : y])], goal: ph === 2 ? 'The hunt is over' : 'Slay the marked brute',
        floor() { if (ph < 2) ring(EX, EY - 2, 46, GOLD, 0.8); }, over() { if (ph < 2) mark(EX, EY - 94); else { const R = rnd(8); for (const e of G.enemies) { ctx.save(); for (let i = 0; i < 16; i++) { const u = R(); ctx.globalAlpha = 0.85 * (1 - u); ctx.fillStyle = i % 3 ? '#8d83ad' : '#d8cfee'; ctx.fillRect(e.x - 18 + R() * 36, e.y + 10 - u * 66, 2.5 + R() * 4, 2.5 + R() * 4); } ctx.restore(); } add(() => glow(EX, EY - 20, 90, GOLD, 0.55)); } }, pose() { if (ph === 2) for (const e of G.enemies) e.flash = 0.12; } };
    },
    C(ph) {
      const R = 185, P = [[520, 300], [760, 290], [600, 380], [ph ? 420 : 700, ph ? 500 : 390]]; return { biome: 0, rects: RB, player: ph === 2 ? [650, 320, -Math.PI / 2] : ph ? [360, 520, 0] : ME, foes: [['elite', EX, EY], ...(ph === 2 ? P.slice(0, 1) : P).map(([x, y]) => ['husk', x, y])], goal: 'Hunt the marked brute',
        floor() { ring(EX, EY + 6, R, RED, 0.8, [14, 9]); for (const e of G.enemies) if (e.type === 'husk' && dist(e.x, e.y, EX, EY + 6) < R) add(() => glow(e.x, e.y + 4, 40, RED, 0.55)); }, over() { mark(EX, EY - 74); for (const e of G.enemies) if (e.type === 'husk' && dist(e.x, e.y, EX, EY + 6) < R) for (const k of [0, 1]) line([[e.x - 8, e.y - 32 - k * 7], [e.x, e.y - 39 - k * 7], [e.x + 8, e.y - 32 - k * 7]], [[5, COLORS.outline], [2.6, '#ff8a78']]); } };
    },
  };
  const HUDS = {
    A: () => TOTEM.A(1),
    B() { const s = T1(look(), 1, { noBar: true }); s.goal = null; s.hud = () => { fitText('SUMMONING TOTEM', 640, 16, 300, 14, '#ffffff', 'center', '800'); ctx.fillStyle = 'rgba(8,5,14,0.9)'; ctx.fillRect(468, 27, 344, 14); ctx.fillStyle = '#b06cf0'; ctx.fillRect(470, 29, 340 * 0.45, 10); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(210,170,255,0.7)'; ctx.strokeRect(468, 27, 344, 14); }; return s; },
    C() { const s = T1(look(), 1); s.goal = null; const o = s.over; s.over = () => { o(); const y = TY - LOOK[look()].H - 66; poly([[TX - 11, y - 10], [TX + 11, y - 10], [TX, y + 5]], '#ffe08a', 2.4); add(() => glow(TX, y - 4, 26, GOLD, 0.5)); }; return s; },
  };
  const today = () => ({ biome: 0, rects: RB, player: ME, foes: MID });
  MOCK({
    id: 'HD-101 m1', title: 'HD-101, makieta 1: dwa nowe cele pokojów',
    intro: 'Dziś każdy pokój walki kończy się tak samo: wybij wszystkie fale. Dwa nowe cele zmieniają to, kogo bijesz najpierw i gdzie stoisz. Wstępnie: jeden pokój z celem na biom, od krypty, nagroda jak w zwykłym pokoju. P przełącza chwilę walki.',
    phases: ['początek', 'w trakcie', 'pod koniec'],
    topics: [
      { id: 'tr', tab: 'Totem: zasada', name: 'Totem przyzywający: jak działa', today, scene: (k, ph) => TOTEM[k](ph), opts: [
        { k: 'A', name: 'Zwykły', pl: 'Co 6 s przyzywa małą grupę, dopóki stoi. Rozbicie kończy przyzywanie, dobijasz resztę. Łuk i kostur mogą go ostrzelać z daleka.', long: 'Co 6 s przyzywa małą grupę, dopóki stoi. Rozbity: dobijasz resztę. Łuk i kostur mogą go ostrzelać z daleka.' },
        { k: 'B', name: 'Pod zasłoną', pl: 'To samo, ale rani go tylko ten, kto stoi w kręgu. Strzały z zewnątrz gasną. Zmusza łuk i kostur do podejścia: to pytanie zostawiłeś otwarte.', long: 'To samo, ale rani go tylko ten, kto stoi w kręgu. Strzały z zewnątrz gasną: łuk i kostur muszą podejść.' },
        { k: 'C', name: 'Trzy małe', pl: 'Trzy słabsze totemy daleko od siebie. Każdy rozbity zmniejsza napór, więc wybierasz kolejność i trasę.', long: 'Trzy słabsze totemy daleko od siebie. Każdy rozbity zmniejsza napór: wybierasz kolejność i trasę.' }] },
      { id: 'tl', tab: 'Totem: wygląd', name: 'Totem: wygląd (w krypcie)', phases: ['stoi', 'przyzywa'], today, scene: (k, ph) => T1(k, ph), opts: [
        { k: 'A', name: 'Pal z czaszkami', pl: 'Wysoki, chudy, z rogami i szmatami. Najłatwiej go odróżnić od bloków i wrogów.' },
        { k: 'B', name: 'Kamienny bożek', pl: 'Przysadzista twarz z kamienia krypty. Najbardziej pasuje do ścian, ale jest najbliżej zwykłego bloku.' },
        { k: 'C', name: 'Szczelina na cokole', pl: 'Rozdarcie, z którego wychodzą wrogowie, zawieszone nad cokołem. Od razu widać, skąd się biorą.' }] },
      { id: 'hr', tab: 'Polowanie', name: 'Polowanie na elitę ze strażą: jak działa', today, scene: (k, ph) => HUNT[k](ph), opts: [
        { k: 'A', name: 'Najpierw straż', pl: 'Elita ma tarczę, dopóki żyje choć jeden strażnik (linie pokazują, kto ją trzyma). Po ostatnim tarcza pęka i elita jest chwilę odsłonięta.', long: 'Elita ma tarczę, dopóki żyje choć jeden strażnik; linie pokazują który. Potem tarcza pęka i elita jest chwilę odsłonięta.' },
        { k: 'B', name: 'Prosto po głowę', pl: 'Liczy się tylko oznaczony. Gdy padnie, straż rozsypuje się w pył. Możesz się przebić od razu albo najpierw przerzedzić straż.', long: 'Liczy się tylko oznaczony: gdy padnie, straż rozsypuje się w pył. Przebijasz się od razu albo najpierw przerzedzasz straż.' },
        { k: 'C', name: 'Dowódca', pl: 'W kręgu elity straż bije mocniej i szybciej. Wyciągasz ją poza krąg albo ryzykujesz walkę w środku.', long: 'W kręgu elity straż bije mocniej i szybciej. Wyciągasz ją poza krąg albo ryzykujesz walkę w środku.' }] },
      { id: 'hd', tab: 'Napis celu', name: 'Gdzie widać cel', phases: ['w trakcie'], today, scene: k => HUDS[k](), opts: [
        { k: 'A', name: 'Pod nazwą pokoju', pl: 'W miejscu „Wave 2 / 3”, a pasek nad samym celem. Nic nowego na ekranie.' },
        { k: 'B', name: 'Pasek u góry', pl: 'Jak pasek bossa: nazwa i życie celu na środku. Najbardziej widoczne, ale zasłania środkowe drzwi.' },
        { k: 'C', name: 'Tylko znacznik', pl: 'Strzałka i pasek nad celem, napis pokoju bez zmian. Najczyściej, ale nic nie mówi, co zrobić.' }] },
    ],
    rec: 'Moja rekomendacja: totem A z wyglądem A, polowanie B, napis A. Totem A zostawia zasięg jako łatwiejszy styl, tak jak zdecydowałeś 31 października; B to świadoma zmiana tej decyzji. Polowanie B jako jedyne daje wybór już w pierwszej sekundzie i kończy pokój nagle, bez dobijania reszty. Liczby są wstępne; klatki sprawdzone tylko w headless Chromium.',
  });
})();
