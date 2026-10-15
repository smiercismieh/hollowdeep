// =====================================================================================
// WIKI TEXT — hand-written descriptions for the codex (Polish: the codex is a dev tool for
// Maciej, not part of the game). Numbers are NEVER typed here: {key} or {a.b} pulls the live
// value from the creature's CONFIG block, so balance changes show up without editing this file.
// Arrays print as "F1 / F2 / F3" values. The regression suite checks that every ENEMY_DEFS
// entry has a text here and that every {key} resolves.
// =====================================================================================
const WIKI_FOES = {
  husk: {
    role: 'Podstawowy wojownik wręcz',
    behavior: 'Biegnie prosto na gracza ({speed} px/s). W zasięgu {attackRange} px przykuca i rzuca się do przodu.',
    attacks: [
      { name: 'Wypad', text: 'Zamach {windup} s, potem skok o {lungeDist} px w {lungeTime} s. {damage} obr. Odpoczynek {recovery} s.' },
    ],
    counter: 'Unik w bok podczas zamachu. Ciężkie trafienie ogłusza go na {staggerTime} s.',
  },
  bonecaller: {
    role: 'Strzelec',
    behavior: 'Trzyma dystans {keepMin}–{keepMax} px. Pierwszy strzał po {firstShotDelay} s, potem co {fireInterval} s (±{fireJitter} s).',
    attacks: [
      { name: 'Pocisk kości', text: 'Celuje {aimTime} s; w ostatnich {aimLockTime} s kierunek jest zablokowany. Pocisk leci {projSpeed} px/s, {projDamage} obr.' },
    ],
    counter: 'Ruch w bok po zablokowaniu celu. Ciężkie trafienie ogłusza na {staggerTime} s.',
  },
  brute: {
    role: 'Ciężki wręcz',
    behavior: 'Powolny ({speed} px/s), prawie nie daje się odepchnąć (odporność {kbResist}).',
    attacks: [
      { name: 'Uderzenie', text: 'Gdy gracz jest {attackRange} px od krawędzi: zamach {windup} s, uderzenie w krąg r={slamRadius} px, {damage} obr. Odpoczynek {recovery} s.' },
    ],
    counter: 'Wyjdź z kręgu w trakcie zamachu i karz go w czasie odpoczynku.',
  },
  elite: {
    role: 'Elitarny Brute (komnaty elitarne)',
    behavior: 'Jak Brute, ale twardszy. Pojawia się w komnatach elitarnych biomu.',
    attacks: [
      { name: 'Uderzenie', text: 'Zamach {windup} s, krąg r={slamRadius} px, {damage} obr.' },
      { name: 'Fala uderzeniowa', text: 'Po uderzeniu rozchodzi się pierścień: {ringSpeed} px/s do {ringMaxRadius} px, grubość {ringThickness} px, {ringDamage} obr.' },
    ],
    counter: 'Przeskocz pierścień dashem (nietykalność) zamiast przed nim uciekać.',
  },
  swarmer: {
    role: 'Stado',
    behavior: 'Przychodzi stadem {packMin}–{packMax}. Najwyżej {maxAlive} żywych naraz, najwyżej {maxPouncing} skacze jednocześnie.',
    attacks: [
      { name: 'Skok', text: 'W zasięgu {pounceRange} px kuca {crouch} s, potem skacze {pounceDist} px w {pounceTime} s. {damage} obr. Przerwa {attackCooldown} s.' },
    ],
    counter: 'Ataki obszarowe (kombo Blade, specjal, Cinder Burst).',
  },
  hexer: {
    role: 'Wsparcie: przywoływacz i klątwy',
    behavior: 'Krąży w odległości {keepMin}–{keepMax} px. Pierwsze przywołanie po {firstSummon} s, pierwsza klątwa po {firstHazard} s.',
    attacks: [
      { name: 'Przywołanie', text: 'Kanał {summonChannel} s, potem {summonCount} Swarmery. Co {summonInterval} s.' },
      { name: 'Klątwa', text: 'Rzucanie {hazardCast} s. Pod graczem pojawia się krąg r={hazardRadius} px, wybucha po {hazardDelay} s: {hazardDamage} obr. Co {hazardInterval} s (±{hazardJitter} s).' },
    ],
    counter: 'Ciężkie trafienie przerywa kanał i rzucanie (ogłuszenie {staggerTime} s). Zabij go przed stadem.',
  },
  thrall: {
    role: 'Szybki wręcz, groźny po śmierci',
    behavior: 'Szybki ({speed} px/s). Przy {attackRange} px wykonuje krótki wypad.',
    attacks: [
      { name: 'Wypad', text: 'Zamach {windup} s, wypad {lungeDist} px w {lungeTime} s. {damage} obr.' },
      { name: 'Rozbłysk śmierci', text: 'Po śmierci: po {blastDelay} s wybuch r={blastRadius} px, {blastDamage} obr. Zostaje płonąca ziemia r={poolRadius} px na {poolLife} s ({poolDamage} obr.).' },
    ],
    counter: 'Po zabiciu odsuń się od ciała. Odrzut wypycha go razem z przyszłym wybuchem.',
  },
  flarecaster: {
    role: 'Artyleria (rzut nad ścianami)',
    behavior: 'Trzyma {keepMin}–{keepMax} px. Pierwszy rzut po {firstShotDelay} s, potem co {fireInterval} s (±{fireJitter} s).',
    attacks: [
      { name: 'Garnek ognia', text: 'Rzut {castTime} s, lot {flightTime} s po łuku nad ścianami w miejsce, gdzie stał gracz. Krąg lądowania (r={lobRadius} px) jest telegrafem. {lobDamage} obr.' },
    ],
    counter: 'Nie stój w miejscu. Osłona nie pomaga: garnek leci nad nią.',
  },
  bulwark: {
    role: 'Tarczownik',
    behavior: 'Tarcza blokuje trafienia z przodu (±{guardDeg}°). Obraca się powoli ({turnRate} rad/s). Odporność na odrzut {kbResist}.',
    attacks: [
      { name: 'Pchnięcie tarczą', text: 'W zasięgu {attackRange} px: zamach {windup} s, pchnięcie o {bashDist} px w {bashTime} s. {damage} obr. Odpoczynek {recovery} s.' },
    ],
    counter: 'Zajdź go od tyłu (dash przechodzi przez wrogów) albo przełam osłonę specjalem Blade, pełną strzałą lub pełną runą Staff (runa nie jest blokowana z żadnej strony): ogłuszenie {breakStun} s, osłona opuszczona {guardDownTime} s.',
  },
  sporecap: {
    role: 'Kontrola terenu (chmury)',
    behavior: 'Bardzo wolny ({speed} px/s). Gdy gracz jest bliżej niż {triggerRange} px, zaczyna pęcznieć.',
    attacks: [
      { name: 'Chmura zarodników', text: 'Pęcznieje {swell} s (widać pierścień), potem wypuszcza chmurę r={cloudRadius} px na {cloudLife} s; rani ({cloudDamage} obr.), gdy w niej stoisz. Przerwa {cooldown} s.' },
      { name: 'Pośmiertny wydech', text: 'Po śmierci, po {deathDelay} s: mniejsza chmura r={deathRadius} px na {deathLife} s ({deathDamage} obr.).' },
    ],
    counter: 'Zabijaj z dystansu albo odskocz zaraz po ciosie kończącym.',
  },
  lasher: {
    role: 'Zakorzeniona wieżyczka',
    behavior: 'Nie chodzi. Atakuje pnączem na {range} px, z bliska gryzie.',
    attacks: [
      { name: 'Pnącze', text: 'Celuje {aimTime} s wzdłuż linii (ostatnie {aimLockTime} s zablokowane). Pnącze leci {vineSpeed} px/s, {damage} obr., i przyciąga gracza ({pullSpeed} px/s przez {pullTime} s). Przerwa {cooldown} s.' },
      { name: 'Ugryzienie', text: 'Gdy gracz jest w {biteRange} px: zamach {biteWindup} s, {biteDamage} obr. Odpoczynek {biteRecovery} s.' },
    ],
    counter: 'Dash zrywa przyciąganie. Wyjdź z linii przed blokadą celu.',
  },
  stalker: {
    role: 'Zasadzka (kamuflaż)',
    behavior: 'Zakamuflowany (krycie {camoAlpha}): zdradza go migotanie i cień. Krąży w odległości ok. {stalkRange} px. Najwyżej {maxPouncing} ujawnia się lub skacze naraz.',
    attacks: [
      { name: 'Skok z zasadzki', text: 'Ujawnia się na {revealTime} s (ostatnie {revealLock} s kierunek zablokowany), potem skacze {pounceDist} px w {pounceTime} s. {damage} obr. Potem widoczny przez {exposedTime} s.' },
    ],
    counter: 'Trafienie ujawnia go na {hitReveal} s; podpalenie i spowolnienie też. Ciężkie trafienie w trakcie ujawniania ogłusza ({staggerTime} s).',
  },

  // --- The Gloaming Court (biome 4, 0.97) ------------------------------------------------------
  oathknight: {
    role: 'Pojedynkowicz z gardą',
    behavior: 'Podchodzi do {engageRange} px i krąży, w zasięgu {attackRange} px tnie. Najwyżej {maxAttacking} rycerzy / włóczników atakuje naraz. Gdy go naciskasz (cios, strzał w jego stronę), z szansą {guardChance%} unosi gardę (najwyżej co {guardCooldown} s).',
    attacks: [
      { name: 'Dwa cięcia', text: 'Zamach {cuts.0.windup} s, potem szybszy drugi ({cuts.1.windup} s); łuk {arcDeg}°, zasięg {reach} px, {damage} obr. za cięcie. Odpoczynek {recovery} s.' },
      { name: 'Garda i riposta', text: 'Unoszenie {guardRaise} s (ciosy jeszcze wchodzą), potem {guardTime} s parowania z przodu (±{guardDeg}°). Sparowany cios z bliska ({riposteRange} px): zamach {riposteWindup} s i pchnięcie {riposteDist} px, {riposteDamage} obr.' },
    ],
    counter: 'Nie bij w złoty łuk. Bok i plecy, podpalenie, łańcuch, dash, runa i promień słońca przechodzą. Specjal miecza i pełny strzał łuku łamią gardę ({breakStun} s ogłuszenia).',
  },
  lancer: {
    role: 'Szarża przez salę',
    behavior: 'Trzyma {keepMin}–{keepMax} px. Wspólny limit atakujących z rycerzami.',
    attacks: [
      { name: 'Pchnięcie', text: 'Celuje {aimTime} s (ostatnie {aimLockTime} s zablokowane), pas na podłodze, potem przebiega {thrustDist} px w {thrustTime} s. {damage} obr. Potem odsłonięty {exposedTime} s.' },
      { name: 'Zamach drzewcem', text: 'Gdy jesteś bliżej niż {sweepTrigger} px: zamach {sweepWindup} s, krąg r={sweepRadius} px, {sweepDamage} obr. i odrzut.' },
    ],
    counter: 'Krok w bok po blokadzie celu i kara w czasie odsłonięcia. Ciężkie trafienie przy celowaniu ogłusza ({staggerTime} s).',
  },
  adept: {
    role: 'Strzelec (powracający sierp)',
    behavior: 'Trzyma {keepMin}–{keepMax} px. Rzuca dopiero, gdy poprzedni sierp wróci.',
    attacks: [
      { name: 'Sierp księżyca', text: 'Celuje {castTime} s (ostatnie {castLockTime} s zablokowane), ścieżka widoczna na podłodze. Leci {range} px ({outSpeed} px/s, zwalnia przy zawrocie), wraca do rzucającego ({backSpeed} px/s). {damage} obr. w obie strony.' },
    ],
    counter: 'Zejdź z linii i pamiętaj o powrocie: sierp wraca do dłoni, więc stój z boku linii adept–punkt zawrotu. Ogłuszony w celowaniu traci rzut.',
  },
  champion: {
    role: 'Mini-boss (pojedynek w komnacie 3 Court)',
    behavior: 'Większy rycerz z tą samą gardą (szansa {guardChance%}, {guardTime} s, ±{guardDeg}°) i ripostą ({riposteDamage} obr.). Walczy sam.',
    attacks: [
      { name: 'Trzy cięcia', text: 'Zamachy {cuts.0.windup} / {cuts.1.windup} / {cuts.2.windup} s. Pierwsze dwa: łuk {arcDeg}°, {reach} px, {damage} obr. Trzecie z góry: krąg r={overhead.radius} px przed nim i linia światła {overhead.waveLen} px, {overhead.damage} obr.' },
      { name: 'Wypad', text: 'Gdy jesteś dalej niż {lunge.trigger} px: zamach {lunge.windup} s, pas {lunge.dist} px, {lunge.damage} obr. Odpoczynek {lunge.recovery} s.' },
      { name: 'Rozbłysk słońca', text: 'Poniżej {flare.below%} HP, gdy stoisz blisko: krąg r={flare.radius} px po {flare.windup} s, {flare.damage} obr. i odrzut.' },
    ],
    counter: 'Czytaj gardę i karz po trzecim cięciu oraz po wypadzie. Promień słońca rani też jego.',
  },

  // --- bosses: attack lists carry the phases they appear in --------------------------------
  king: {
    role: 'Finałowy boss (Gloaming Court): pojedynek',
    behavior: 'Szermierz: podchodzi na długość miecza ({keep} px) i krąży. Faza 2 od {phaseThresholds.0%} HP (światło), faza 3 od {phaseThresholds.1%} (zaćmienie: sala ciemnieje, wszystko ×{phase3Speed} szybciej). Garda jak u Oathknighta: szansa {guard.chance%} (F1 / F2 / F3), gdy go naciskasz.',
    attacks: [
      { id: 'combo', phases: [1, 2, 3], name: 'Seria cięć', text: 'Cięć w serii: {combo.cuts}; każde ma inny zamach ({combo.windups} s), łuk {combo.arcDeg}°, {combo.reach} px, {combo.damage} obr. Od F2 ostatnie cięcie z góry: krąg r={combo.finisher.radius} px i linia światła {combo.finisher.waveLen} px, {combo.finisher.damage} obr. Kropki nad łukiem pokazują, ile cięć zostało.' },
      { id: 'guard', phases: [1, 2, 3], name: 'Garda i riposta', text: 'Unoszenie {guard.raise} s, potem {guard.time} s parowania z przodu (±{guard.deg}°). Sparowany cios z bliska ({guard.riposteRange} px): zamach {guard.riposteWindup} s, pchnięcie {guard.riposteDist} px, {guard.riposteDamage} obr. Rozbita garda: {guard.breakStun} s ogłuszenia i ×{guard.breakVuln} obrażeń.' },
      { id: 'lunge', phases: [1, 2, 3], name: 'Wypad', text: 'Gdy jesteś dalej niż {lunge.trigger} px: zamach {lunge.windup} s (ostatnie {lunge.lockTime} s zablokowane), pas {lunge.dist} px, {lunge.damage} obr. Od F2 na końcu obrót: krąg r={lunge.spinRadius} px po {lunge.spinWindup} s, {lunge.spinDamage} obr.' },
      { id: 'backstep', phases: [1, 2, 3], name: 'Odskok', text: 'Gdy przyklejasz się do niego ({backstep.trigger} px): odskok o {backstep.dist} px, zwykle potem wypad.' },
      { id: 'sunwave', phases: [2, 3], name: 'Fale światła', text: 'Zamach {sunwave.windup} s z widocznymi pasami, potem fale wzdłuż podłogi: {sunwave.count} (F1 / F2 / F3), {sunwave.speed} px/s, {sunwave.damage} obr.' },
      { id: 'pillars', phases: [2, 3], name: 'Filary światła', text: 'Miecz w górę ({pillars.windup} s), z dachu spada światło: {pillars.count} filarów r={pillars.radius} px (jeden pod tobą, reszta wokół), po {pillars.delay} s, {pillars.damage} obr. W F3 druga fala między pierwszą (co {pillars.waveGap} s).' },
      { id: 'crescents', phases: [3], name: 'Sierpy księżyca', text: 'Zamach {crescents.windup} s, {crescents.count} sierpy w rozwidleniu, lecą jak u Crescent Adepta i wracają do niego. {crescents.damage} obr. w obie strony.' },
      { id: 'rend', phases: [3], name: 'Rozdarcie (zaćmienie)', text: 'Znika ({rend.vanish} s, nietykalny) i pojawia się na końcu krzyża X przez miejsce, w którym stoisz: zamach {rend.windup} s, ramiona {rend.len} px, szerokość {rend.width} px, {rend.damage} obr. Trzy razy ({rend.count}), potem wyczerpany {rend.recovery} s (×{rend.vulnAfter} obrażeń).' },
    ],
    counter: 'Czytaj rytm serii (kropki) i karz po finale, po wypadzie i po rozdarciu. Nie bij w złoty łuk gardy; z boku i z tyłu, dash, runa, podpalenie przechodzą. Przy rozdarciu uciekaj między ramiona krzyża, nie wzdłuż nich.',
  },
  warden: {
    role: 'Boss krypty',
    behavior: 'Chodzi za graczem ({speed} px/s), ciężkie ataki z wyraźnymi oknami na kontrę. Progi faz przy {phaseThresholds%} HP; w fazie 3 wszystko ×{phase3Speed} szybciej.',
    attacks: [
      { id: 'sweep', name: 'Zamach buzdyganem', phases: [1, 2, 3], text: 'Zasięg {sweep.range} px, łuk {sweep.arcDeg}°, zamach {sweep.windup} s, {sweep.damage} obr. Od fazy 2: {sweepChain%} szansy na zamach powrotny.' },
      { id: 'stomp', name: 'Tupnięcie', phases: [1, 2, 3], text: 'Gdy gracz przylega: zamach {stomp.windup} s, {stomp.damage} obr. Kara za stanie przy nim.' },
      { id: 'charge', name: 'Szarża', phases: [1, 3], text: 'Zamach {charge.windup} s (kierunek zablokowany na ostatnie {charge.lockTime} s), {charge.speed} px/s, {charge.damage} obr. Uderzenie w ścianę lub filar ogłusza go na {charge.stun} s.' },
      { id: 'burst', name: 'Pierścień pocisków', phases: [1, 3], text: 'Zamach {burst.windup} s, {burst.count} pocisków dookoła ({burst.speed} px/s, {burst.damage} obr.). W fazie 3: {burst.phase3Rings} pierścienie.' },
      { id: 'slams', name: 'Marsz uderzeń', phases: [2, 3], text: '{slams.count} uderzenia w linii co {slams.spacing} px, każde r={slams.radius} px, {slams.damage} obr.' },
      { id: 'summon', name: 'Przywołanie', phases: [2, 3], text: 'Kanał {summon.channel} s, {summon.packs} stada po {summon.perPack} Swarmery (najwyżej {summon.maxSwarmers}).' },
      { id: 'leap', name: 'Skok', phases: [2, 3], text: 'Przysiad {leap.crouch} s, lot {leap.air} s (śledzi gracza przez {leap.trackTime} s), lądowanie r={leap.radius} px, {leap.damage} obr.' },
    ],
    counter: 'Szarżę wpuść w filar: ogłuszenie to najlepsze okno na obrażenia.',
  },
  kiln: {
    role: 'Boss Cinderworks (maszyna do przeciążenia)',
    behavior: 'Od 0.97.02: przód i boki opancerzone (obrażenia ×{armor}), zawory na plecach (łuk {valves.arcDeg}° z tyłu) biorą ×{valves.mult} i nabijają Ciśnienie (pasek pod HP; {valves.perDamage} na punkt obrażeń, najwyżej {valves.maxPerSec}/s; bez trafień po {valves.leakDelay} s spada o {valves.leakRate}/s). Pełne Ciśnienie = Przeciążenie. F1 stoi i obraca się za graczem ({turnRate} rad/s w fazach 1/2/3), F2 chodzi ({walk.speed} px/s) i wzywa Palaczy, F3 (Stopienie): pancerz pęka, nie ma Ciśnienia, lawa wchodzi od ścian. Progi faz przy {phaseThresholds%} HP; faza 3 ×{phase3Speed} szybciej.',
    attacks: [
      { id: 'overheat', name: 'Przeciążenie', phases: [1, 2], text: 'Pełne Ciśnienie przerywa każdy atak: zawory wybuchają po {overheat.windup} s (krąg r={overheat.radius} px, {overheat.damage} obr. i odrzut), potem {overheat.time} s bezruchu z otwartym rdzeniem (obrażenia ×{overheat.damageMult} z każdej strony).' },
      { id: 'breath', name: 'Dech pieca', phases: [1, 2, 3], text: 'Zamach {breath.windup} s (klin pokazuje cały zakres i kierunek), potem stożek ognia (±{breath.halfDeg}°, zasięg {breath.range} px) omiata {breath.sweepDeg}° przez {breath.active} s, przechodząc przez miejsce gracza. Filary go zatrzymują. Jedno trafienie: {breath.damage} obr. Nie obraca się w trakcie: to okno na zajście od tyłu.' },
      { id: 'exhaust', name: 'Wydech', phases: [1, 2], text: 'Gdy gracz stoi za nim (do {exhaust.range} px) łącznie {exhaust.camp} s: zamach {exhaust.windup} s, stożek {exhaust.arcDeg}° do tyłu, {exhaust.damage} obr. i odrzut. Odnowienie {exhaust.cooldown} s.' },
      { id: 'beams', name: 'Promienie ognia', phases: [1, 3], text: '{beams.count} promienie (F1/F2/F3) obracają się ({beams.spin} rad/s) przez {beams.active} s; filary je zatrzymują. {beams.damage} obr.' },
      { id: 'rain', name: 'Deszcz żaru', phases: [1, 2, 3], text: '{rain.count} garnków wokół gracza (rozrzut {rain.spread} px), każdy r={rain.radius} px, {rain.damage} obr.' },
      { id: 'slam', name: 'Kowadło', phases: [2, 3], text: 'Zamach {slam.windup} s, uderzenie przed sobą (r={slam.radius} px, {slam.damage} obr.), potem {slam.fissures} szczeliny ognia do przodu (dł. {slam.length} px, szer. {slam.width} px) wybuchają po {slam.delay} s: {slam.fissureDamage} obr.' },
      { id: 'flood', name: 'Zalanie lawą', phases: [2], text: 'Klin sali (łuk {flood.arcDeg}°) w stronę gracza zamienia się w lawę na {flood.active} s, zamach {flood.windup} s, {flood.damage} obr. Promieni nie ma, dopóki leży lawa.' },
      { id: 'vent', name: 'Wybuch z wentyli', phases: [1, 2, 3], text: 'Gdy gracz jest bliżej niż {vent.trigger} px: zamach {vent.windup} s, krąg r={vent.radius} px, {vent.damage} obr. i odrzut.' },
      { id: 'stokers', name: 'Palacze', phases: [2], text: 'Pierwsza para zaraz na początku fazy 2, potem co {stokers.cooldown} s: {stokers.count} Palaczy wychodzi przy bocznych ścianach i biegnie do jego zaworów. Który dobiegnie, po {stokers.feed} s upuszcza {stokers.drain} Ciśnienia. Na podłodze kreskowana linia od Palacza do zaworów. Kroki w F2 zostawiają szlakę (r={slag.r} px, {slag.life} s, {slag.dmg} obr.).' },
      { id: 'meltdown', name: 'Stopienie', phases: [3], text: 'Co {meltdown.stepEvery} s lawa wchodzi od ścian o {meltdown.stepFrac%} połowy szerokości i wysokości sali, więc wolne pole zachowuje proporcje (czerwona przerywana linia na {meltdown.warn} s przed). Zatrzymuje się na {meltdown.maxFrac%}. {meltdown.damage} obr. za stanie w lawie (dash przechodzi bezpiecznie).' },
    ],
    counter: 'Obchodź go i bij w zawory na plecach (niebieski łuk na podłodze, koło i manometr na barku). Nie kampuj z tyłu: wydech. Przed dechem schowaj się za filar albo za jego plecy. W F2 najpierw Palacze. W F3 trzymaj się środka.',
  },
  stoker: {
    role: 'Sługa Kilna (faza 2)',
    behavior: 'Pojawia się tylko w fazie 2 Kilna, przy bocznych ścianach. Ignoruje gracza: biegnie ({speed} px/s) do zaworów na plecach Kilna i upuszcza mu Ciśnienie (ile i jak szybko: wpis Kilna, „Palacze”). Trafienie zatrzymuje go na {staggerTime} s.',
    attacks: [
      { name: 'Rozbłysk śmierci', text: 'Po śmierci: po {blastDelay} s wybuch r={blastRadius} px, {blastDamage} obr. Zostaje płonąca ziemia r={poolRadius} px na {poolLife} s ({poolDamage} obr.).' },
    ],
    counter: 'Cel priorytetowy: zabij, zanim dobiegnie (kreskowana linia na podłodze). Nie stój przy ciele.',
  },
  thorn: {
    role: 'Boss Rootbound Vault (cele i priorytety)',
    behavior: 'Od 0.97.04: walka o cele. F1 Zakorzeniona: trzy Korzenie-kotwice trzymają ją w miejscu, ciało w korze bierze ×{bark}. Przetnij wszystkie trzy = Wyrwana. F2 Matka: chodzi na korzeniach ({walk.speed} px/s, trzyma {walk.keep} px), smaga biczem i rzuca Strąki, które wykluwają Sporecapy. F3 Kwiat Serca: staje, ładuje wybuch pyłku i rozkłada 4 Płatki; zbij je albo przeskocz falę dashem. Progi faz przy {phaseThresholds%} HP; faza 3 ×{phase3Speed} szybciej. Na HUD pod paskiem HP: kotwice (F1), pyłek i płatki (F3).',
    attacks: [
      { id: 'uproot', name: 'Wyrwana', phases: [1], text: 'Ostatni przecięty korzeń przewraca ją: {anchors.uproot} s upadku, potem {anchors.uprootedTime} s bezruchu z obrażeniami ×{anchors.uprootedMult}. Potem korzenie odrastają w innym układzie (kiełkują {anchors.sprout} s, wtedy są nietykalne), a ona wraca do kory po {anchors.reroot} s.' },
      { id: 'roots', name: 'Korzenie', phases: [1, 2, 3], text: '{roots.count} linie w wachlarzu (F1/F2/F3; dł. {roots.length} px, szer. {roots.width} px), zamach {roots.windup} s, {roots.damage} obr. Druga fala: {roots.secondWave}. Kruszą Strąki leżące na linii.' },
      { id: 'ring', name: 'Pierścień cierni', phases: [1, 2, 3], text: 'Gdy gracz jest bliżej niż {ring.trigger} px od krawędzi: zamach {ring.windup} s, krąg r={ring.radius} px, {ring.damage} obr. i odrzut.' },
      { id: 'seeds', name: 'Nasiona', phases: [1], text: '{seeds.count} nasion (F1) wokół gracza, każde r={seeds.radius} px, {seeds.damage} obr. Zostawiają chmurę zarodników r={seeds.cloud.r} px na {seeds.cloud.life} s.' },
      { id: 'lash', name: 'Bicz cierniowy', phases: [2, 3], text: 'Gdy gracz jest bliżej niż {lash.trigger} px: klin {lash.arcDeg}° na {lash.reach} px wypełnia się przez {lash.windup} s (kierunek zamyka się {lash.lockTime} s przed ciosem), {lash.damage} obr. i odrzut. Nie w trakcie ładowania Kwiatu.' },
      { id: 'pods', name: 'Strąki potomstwa', phases: [2], text: 'Pierwsze po {pods.first} s fazy, potem co {pods.every} s: {pods.count} strąki lecą na boki gracza ({pods.minDist}-{pods.maxDist} px od niej), lądowanie r={pods.lobRadius} px, {pods.lobDamage} obr. Strąk wbija się w ziemię i po czasie wzrostu wykluwa Sporecapa (wpis Brood Pod). Najwyżej {pods.cap} strąków i Sporecapów naraz.' },
      { id: 'bloom', name: 'Kwiat Serca', phases: [3], text: 'Pierwszy po {bloom.first} s fazy, potem co {bloom.gap} s po poprzednim. Staje i ładuje {bloom.charge} s (pasek POLLEN), ciało ×{bloom.bodyMult}, wokół rozkłada {bloom.petals} Płatki. Wszystkie zbite = Serce Odsłonięte: {bloom.baredTime} s bezruchu, ×{bloom.baredMult}. Inaczej fala pyłku od niej do ścian ({bloom.waveSpeed} px/s, pas {bloom.waveThick} px, {bloom.waveDamage} obr.); kolumny nie zasłaniają, ratuje tylko dash w falę.' },
    ],
    counter: 'F1: tnij korzenie po kolei i schodź z linii, którymi odpowiada przecinany korzeń; ciało bij dopiero, gdy leży. F2: zbijaj strąki, zanim tarcza wzrostu się zamknie, albo ustaw ją tak, żeby jej korzenie przeszły przez strąki; trzymaj się poza zasięgiem bicza. F3: najpierw płatki (zaczynaj od tych po swojej stronie); jeśli nie zdążysz, dash prosto w nadchodzącą falę (dash od fali nie działa).',
  },
  thornroot: {
    role: 'Część Thornmother (F1)',
    behavior: 'Trzy korzenie trzymają Thornmother w F1. Nie ruszają się i nie atakują same; od każdego biegnie do niej świecąca żyła po podłodze. Wszystkie przecięte = Thornmother Wyrwana. Nie dają Emberów ani leczenia za zabójstwo.',
    attacks: [
      { name: 'Odpowiedź korzenia', text: 'Korzeń, który tniesz (podpalenie się nie liczy), po {reply.delay} s celuje w gracza wachlarzem {reply.count} linii (rozrzut {reply.spread} rad, do ściany, max {reply.length} px); zamach {reply.windup} s, {reply.damage} obr. Potem {reply.cooldown} s przerwy. Przecięcie korzenia w trakcie zamachu przerywa odpowiedź.' },
    ],
    counter: 'Bij, zejdź z linii, wróć. Dystans nie chroni: linie sięgają do ściany.',
  },
  broodpod: {
    role: 'Część Thornmother (F2)',
    behavior: 'Strąk wbity w podłogę. Tarcza wzrostu na podłodze zamyka się przez {grow} s (pod koniec czerwienieje), potem wykluwa się Sporecap. Nie blokuje ruchu. Korzenie Thornmother kruszą go tak samo jak gracz. Bez Emberów i leczenia.',
    attacks: [],
    counter: 'Zbijaj od tych z najbardziej zamkniętą tarczą.',
  },
  thornpetal: {
    role: 'Część Thornmother (F3)',
    behavior: 'Cztery płatki leżą przy niej, kiedy ładuje Kwiat Serca (dwa po bokach, dwa z przodu, żeby z boku nie chował ich jej korpus). Zbicie wszystkich przerywa wybuch. Nie blokują ruchu. Bez Emberów i leczenia.',
    attacks: [],
    counter: 'Obszarowe ataki (wypad miecza, runa kosturu) trafiają po 1-2 naraz.',
  },
};

// Short glosses for raw CONFIG keys in the "all parameters" tables.
const WIKI_KEYS = {
  hp: 'punkty życia (przed mnożnikiem biomu)', radius: 'promień hitboxa [px]', speed: 'prędkość [px/s]', accel: 'przyspieszenie (wygładzanie)',
  cost: 'koszt w budżecie fali', embers: 'Embery za zabicie (<1 = szansa)', kbResist: 'odporność na odrzut (0–1)',
  windup: 'zamach / telegraf [s]', recovery: 'odpoczynek po ataku [s]', cooldown: 'przerwa między atakami [s]', attackCooldown: 'przerwa między atakami [s]',
  damage: 'obrażenia (przed mnożnikiem biomu)', staggerTime: 'ogłuszenie po ciężkim trafieniu [s]', attackRange: 'zasięg rozpoczęcia ataku [px]',
  keepMin: 'min. dystans od gracza [px]', keepMax: 'maks. dystans od gracza [px]', introTime: 'wejście bossa [s]', phaseThresholds: 'progi faz (ułamek HP)',
  phaseTransition: 'przejście między fazami [s]', phase3Speed: 'przyspieszenie w fazie 3', idleTime: 'przerwa między atakami bossa [s]', turnRate: 'obrót [rad/s]',
  count: 'liczba (F1 / F2 / F3 lub stała)', active: 'czas działania [s]',
};
