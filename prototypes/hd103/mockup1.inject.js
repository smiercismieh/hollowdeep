// HD-103 stage 1, round 1 (2026-12-25): MOCKUP, still frames, whole rooms and close-ups. The look of the three wall dangers and the totem's colour per biome.
// python3 prototypes/game-proto.py prototypes/mock-lib.js prototypes/hd103/looks.js prototypes/hd103/mockup1.inject.js <out.html>
(() => {
  const { blocks } = MK, wear = o => { LK.thorn = LK.flow = LK.vent = 'today'; MK.setTotem('today', 0); Object.assign(LK, o); }, V = CONFIG.cinder.vents, F = CONFIG.crypt.flow;
  const scene = (o, pose) => ({ ...o, poseToday: true, pose });
  const cinder = (k, ph) => scene({ biome: 1, rects: blocks([640, 340, 64, 52]), player: [700, 520, -0.4], foes: [['thrall', 470, 470], ['bulwark', 860, 230], ['flarecaster', 250, 270], ['husk', 960, 435]], focus: [1080, 410, 2.6] }, () => {
    wear({ vent: k }); const st = ['idle', 'blow_w', 'blow_a'][ph], t = [V.fade + 1, V.warn * 0.75, 0.45][ph]; G.arena.vents = [[545, 64, 's'], [1240, 420, 'w']]; G.vents = { cd: 9, next: 0, list: G.arena.vents.map(([x, y, d]) => ({ x, y, d, state: st, t, hit: new Set() })) }; });
  const crypt = (k, ph) => scene({ biome: 0, rects: blocks([860, 300, 140, 66]), player: [700, 420, 3], foes: [['husk', 545, ph === 2 ? 330 : 240], ['husk', 400, 300], ['bonecaller', 980, 470], ['brute', 330, 480]], focus: [545, 150, 2.4] }, () => {
    wear({ flow: k }); G.flows = { cd: 9, next: 0, list: [{ x: 545, state: ['idle', 'flow_w', 'flow_a'][ph], t: [F.fade + 1, F.warn * 0.6, 0.8][ph] }] }; });
  const vault = (k, ph) => scene({ biome: 2, rects: blocks([270, 250, 52, 52], [1010, 250, 52, 52], [640, 440, 60, 52]), player: ph ? [1090, 330, 0] : [560, 330, 0], foes: [['sporecap', 860, 500], ['stalker', 760, 260], ph ? ['husk', 1190, 320, { flash: 0.1 }] : ['husk', 420, 420], ['lasher', 240, 480]], focus: [1160, 280, 2.6] }, () => { wear({ thorn: k }); G.arena.thorns = [['w', 160, 400], ['e', 160, 400]]; });
  const SETS = [[['husk', 470, 420], ['husk', 830, 400], ['bonecaller', 900, 250]], [['thrall', 470, 420], ['bulwark', 840, 400], ['flarecaster', 930, 250]], [['sporecap', 470, 420], ['stalker', 830, 400], ['lasher', 930, 260]], [['oathknight', 460, 420], ['adept', 860, 400], ['lancer', 940, 260]]];
  const totem = (k, b) => scene({ biome: b, rects: blocks([300, 320, 60, 52], [980, 460, 60, 52]), player: [640, 440, -Math.PI / 2], foes: [['totem', 640, 290], ...SETS[b]], goal: 'Break the totem from inside its circle', focus: [640, 260, 2.4] }, () => { wear({}); MK.setTotem(k, b); const e = G.enemies.find(q => q.type === 'totem'); e.hp = e.maxHp * 0.7; G.goal = { kind: 'totem', id: e.id, x: e.x, y: e.y, cd: 4, cast: 0, spent: 0, wave: 0, veilT: 0, down: false }; });
  const ST = ['spokój', 'ostrzeżenie', 'działa'];
  MOCK({
    id: 'HD-103 m1', title: 'HD-103, makieta 1: wygląd zagrożeń ze ścian i kolor totemu',
    intro: 'Zasady i liczby bez zmian, chodzi tylko o wygląd. P przełącza stan (w totemie: biom), Z zbliżenie albo cały pokój, klik w obraz powiększa go na cały ekran, a tam 0 pokazuje, jak jest dziś.',
    phases: ST, zoom: true,
    topics: [
      { id: 'th', tab: 'Ciernie', name: 'Ciernie w Vault', zoom: true, todayPh: true, phases: ['spokój', 'wróg wrzucony'], today: ph => vault('today', ph), scene: vault, opts: [
        { k: 'A', name: 'Krzew z muru', pl: 'Mur jest rozsadzony, a z dziury wychylają się łuki gałęzi w trzech planach, z liśćmi. Końce znikają w ścianie, nic nie jest ucięte.' },
        { k: 'B', name: 'Kolczasty korzeń', pl: 'Jeden gruby korzeń wychodzi z muru i do niego wraca, z rzędem długich kolców skierowanych w pokój. Najprostszy kształt, najbardziej czytelne „nie dotykaj”.' },
        { k: 'C', name: 'Trujące kwiaty', pl: 'Ciemne, bordowe pnącza przy ścianie i świecące czerwone kwiaty. Kolor odcina się od zieleni pokoju i od zwykłych korzeni na podłodze.' }] },
      { id: 'fl', tab: 'Nurt', name: 'Śluza i nurt w Krypcie', zoom: true, todayPh: true, today: ph => crypt('today', ph), scene: crypt, opts: [
        { k: 'A', name: 'Spieniona woda', pl: 'Dzisiejsza krata, nowa woda: gęsta, z pianą na brzegach i wygiętymi grzbietami fal, które pokazują kierunek spychania. Kończy się rozlaną pianą.' },
        { k: 'B', name: 'Koryto z odpływem', pl: 'Ta sama woda, ale płynie w kamiennym korycie w podłodze i wpada do kratki. Zawsze widać, dokąd sięga nurt. Koryto jest płaskie i nie blokuje, ale to nowy element na podłodze, nie tylko na ścianie.' },
        { k: 'C', name: 'Kamienna maska', pl: 'Woda jak w A, ale zamiast kraty kamienna twarz. Przed nurtem zapalają się jej oczy i opada szczęka: ostrzeżenie widać także na ścianie.' }] },
      { id: 'vt', tab: 'Dysza', name: 'Dysza pary w Cinderworks', note: 'na makiecie obie dysze naraz, w grze po kolei', zoom: true, todayPh: true, today: ph => cinder('today', ph), scene: cinder, opts: [
        { k: 'A', name: 'Krata w murze', pl: 'Żeliwna żaluzja wpuszczona w ścianę, za nią żar. Najspokojniejsza, najbardziej należy do muru.' },
        { k: 'B', name: 'Właz pieca', pl: 'Okrągła klapa z manometrem. Przed wybuchem wskazówka wchodzi na czerwone, a klapa się uchyla: najmocniejsze ostrzeżenie.' },
        { k: 'C', name: 'Pęknięta rura', pl: 'Miedziana rura wzdłuż ściany z rozerwanym szwem. Najbardziej wiarygodne źródło pary, ale zajmuje najwięcej ściany.' }] },
      { id: 'tc', tab: 'Totem: kolor', name: 'Totem w każdym biomie', zoom: true, todayPh: true, phases: ['Cinderworks', 'Vault', 'Dwór', 'Krypta'], today: b => totem('today', (b + 1) % 4), scene: (k, b) => totem(k, (b + 1) % 4), opts: [
        { k: 'A', name: 'Kolor biomu', pl: 'Oczy, krąg i szmaty w kolorze biomu: indygo, żar, zieleń, złoto. Pasuje do pokoju, ale krąg zlewa się z podłogą, a w Cinderworks jest blisko koloru ognia.' },
        { k: 'B', name: 'Kolor kontrastowy', pl: 'Kolor, który najmocniej odcina się od podłogi: limonka, niebieski, róż, a w Dworze dzisiejszy fiolet. Najbardziej widoczny, mniej „z tego miejsca”.' },
        { k: 'C', name: 'Budowa z biomu', pl: 'Fiolet zostaje wszędzie, więc fioletowy krąg zawsze znaczy totem. Zmienia się budowa: kości i drewno, żeliwo z paleniskiem, żywy pień, marmur ze złotem.' },
        { k: 'D', name: 'Budowa i kolor', pl: 'Budowa jak w C, kolory jak w A. Każdy biom ma całkiem własny totem, ale krąg wtapia się w podłogę tak jak w A.' }] },
    ],
    rec: 'Moja rekomendacja: ciernie B, nurt B, dysza B, totem C. Korzeń czyta się najszybciej, koryto pokazuje zasięg nurtu, zanim ruszy woda, a klapa z manometrem ostrzega na ścianie, a nie tylko na podłodze. Totem C różni biomy, nie zmieniając znaczenia fioletowego kręgu; jeśli wolisz też inne kolory, to D. Klatki sprawdzone tylko w headless Chromium, bez ruchu: ruch będzie w prototypie.',
  });
})();
