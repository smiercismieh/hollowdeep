# Pętla rozgrywki: plan (decyzje Maćka, 2026-10-10)

Osobny wątek od balansu bossów. Problem (Maciej): każdy, nawet mniej doświadczony gracz, przechodzi grę wszystkimi 3 broniami; brak powodu do grania dalej.
Diagnoza z logów (`PLAYTESTS.md`): ulepszenia z huba nie decydują (wygrane na 0 ulepszeń); przyczyny to (1) śnieżna kula boonów: 17–22 na run,
rzadkość rosnąca z głębokością, wszystko się sumuje, więc „build” = „bierz wszystko”; (2) brak celu po wygranej: hub wykupiony po ok. 2.5 wygranej,
Embery potem bezwartościowe, kapliczka martwa.

## Decyzje

1. **Gniazda boonów** (głęboka przebudowa zamiast samego cięcia liczb): Maciej, tak.
2. **Pakt zamiast New Game+**: modułowe modyfikatory trudności z rangami, rekord osobno na broń. Maciej, tak.
3. **Klasy: odłożone.** Pomysł Maćka: klasa niezależna od broni, nie każda klasa z każdą bronią; własny moveset, skille, bazowe statystyki
   (atak, HP, prędkość). Odłożone, bo mnoży balans i grafikę przy 3 niezbalansowanych broniach; zamiast tego później **warianty broni** (aspekty).
4. **Numeracja:** czat od balansu Thornmother zajmuje kolejny numer; ten wątek bierze następny wolny w chwili buildu.
5. **Widok z góry usuwamy całkowicie** (gra i Codex) przy okazji tych zmian: przełącznik, rysunki z góry, zastępcze kształty, gałęzie `profileOn()`.
   Powód (Maciej): zmiany mechaniki i tak ruszą statystyki wszystkich wrogów; tańsze przyszłe animacje i warianty wrogów.

## Kolejność buildów (Maciej: A i B zaakceptowane i zrobione: 0.97.07, 0.97.08)

| # | Build | Zakres | Ruszy save? |
|---|---|---|---|
| A | Tylko widok z boku (**zrobione, 0.97.07**) | usunięcie widoku z góry z gry, Codeksu, testów i bota; zero zmian rozgrywki | nie |
| B | Gniazda (**zrobione, 0.97.08**, wariant a) | wymuszone gniazda Attack / Special / Dash, 4 nowe boony + augmenty, reguła wymiany, UI karty i HUD, bot, Codex | nie |
| C | Pasywki i oferty (**zrobione, 0.97.16**) | pasywki ok. −25%, wymiana przenosi augmenty, cooldown odrzuconych + uzupełnianie cienkiej puli | nie |
| C2 | Rzadkość i wymiany (**zrobione, 0.97.22**) | ulepszenia tylko Common → Rare (Epic tylko z losowania), karta REPLACES z szansą 50% | nie |
| D | Pakt (**zrobione, 0.97.23**) | 8 modyfikatorów z rangami, rekord na broń, mnożnik Emberów | nie: własny klucz `hollowdeep.pact.v1` |
| D.2 | Wrathful Lords III | dodatkowy atak każdego z 4 bossów | – |
| E | Hub i ekonomia | ulepszenia zmieniające run zamiast +5%, odblokowania za poziomy Paktu | tak, nowy `saveVersion` (reset) |
| F | Warianty broni | 1 na broń na start | – |

A osobno od B (Maciej, zgoda): jeśli coś się zepsuje, wiadomo, czy to grafika, czy mechanika. A nie wymaga długiego playtestu (zrzuty ekranu + jeden run).

## Gniazda: stan obecny w kodzie

Boony mają już pole `slot`, ale nic go nie wymusza (tylko etykieta na karcie, sortowanie, filtr w Codeksie):
- **Attack (5):** Searing Edge (Ember), Frostbite (Rime), Static Strike (Volt), Gale Force (Zephyr), Heavy Hand (Wraith): komplet.
- **Dash (5):** Blazing Wake, Glacial Step, Dash Strike, Second Wind, Featherlight: Zephyr ma 2, Wraith 0.
- **Special (2):** Cinder Burst, Overcharge: brak Rime, Zephyr, Wraith.
- **Passive (8):** Kindled Spirit, Brittle, Ice Ward, Live Wire, Fleet Foot, Vitality, Bloodletting, Last Stand.

## Gniazda: projekt (do akceptacji)

Zestawienie dla Maćka (2026-10-10): Attack 5, Dash 5, Special 2, Passive 8 (+7 combo, 41 augmentów). Uwaga: pasywki to największa grupa
i 3 z nich to mnożniki obrażeń (Kindled Spirit, Brittle, Live Wire), więc same gniazda nie zatrzymają śnieżnej kuli. Warianty:
(a) 1 na gniazdo, pasywki bez limitu (rekomendacja; limit dopiero, jeśli logi po buildzie C nadal pokażą śnieżną kulę);
(b) to samo + limit pasywek (np. 4).

- **Attack, Special, Dash: po jednym boonie.** Passive bez limitu.
- Każda rodzina dostaje po jednym boonie na każde gniazdo (5 × 3). Brakuje 4, Second Wind (+1 ładunek dasha, czysta statystyka) przechodzi do Passive:
  - **Rime / Special – Hoarfrost:** trafienia specjala spowalniają mocno i długo (np. 50% na 3 s × rzadkość).
  - **Zephyr / Special – Updraft:** użycie specjala oddaje ładunek dasha i daje krótki zryw prędkości.
  - **Wraith / Special – Reaping:** specjal +obrażenia; zabójstwa specjalem leczą.
  - **Wraith / Dash – Soul Drain:** przejście dashem przez wroga wysysa (małe obrażenia + 1 HP na wroga, limit na dash). Dash Strike = obrażenia, Soul Drain = przetrwanie.
  - Każdy nowy boon musi działać z wypadem miecza, wachlarzem łuku i runą kostura. Po 2 augmenty na nowy boon (8 nowych), żeby wybór nowego boona nie zmniejszał szansy na augment.
- **Wymiana:** karta boona do zajętego gniazda pokazuje „Replaces: X”. Nowy dostaje wyższą z dwóch rzadkości (wymiana nie karze),
  augmenty starego przepadają. Boon łączony raz wzięty zostaje, nawet gdy składnik zniknie.
- **Skutek:** ogień ze wszystkich źródeł naraz wymaga oddania wszystkich trzech gniazd Emberowi; to decyzja, a nie domyślny wybór. Heavy Hand / Gale Force konkurują z żywiołem na ataku.
- Do zrobienia przy B: karta (gniazdo, „Replaces”), HUD (boony grupowane po gniazdach), bot (preferuje puste gniazda), Codex, testy.

## Build C po playteście gniazd (Maciej, 2026-10-11)

Dane: `PLAYTESTS.md`, wnioski z 0.97.10–0.97.13 (3 wygrane, każda broń raz) i 0.97.08 (śmierć mieczem).

**Decyzje Maćka:**
- **Bez limitu pasywek.** Zamiast tego niższe mnożniki i wartości pasywek (Vitality, Ice Ward, Last Stand, Fleet Foot, Live Wire, Brittle, Kindled Spirit, Bloodletting, Second Wind). Powód: limit wymagałby wyboru, co wyrzucić, czyli kolejnej karty wymiany.
- **Bez zmniejszania liczby pokoi z boonem i bez podziału drzwi** na „nowy boon” / „ulepszenie”: obecnie niepotrzebne, oferty i tak mają limit wymian.
- Build C w osobnym czacie (ten wątek jest już długi).

**Problemy z logów do rozstrzygnięcia w buildzie C** (samo osłabienie pasywek ich nie usuwa):
1. **Martwe karty wymiany:** 69 pokazanych, 3 wzięte (4%). Pierwszy boon w gnieździe zostaje do końca runu. Prawdopodobnie dlatego, że pasywka (nawet słabsza) zawsze dokłada siły, a wymiana to zamiana bez zysku, która traci augmenty. Kandydaci: wymiana przenosi augmenty na nowy boon albo daje darmowe ulepszenie; rzadziej pokazywać wymianę, gdy gniazdo ma augmenty.
2. **Wyczerpywanie puli:** po zapełnieniu gniazd i zebraniu większości pasywek oferty powtarzają te same odrzucane karty (miecz 0.97.13: Vitality 10 z 22 ofert, 0 wzięta). Limit wymian (0.97.13) zamienia nadmiarowe wymiany na pasywki, więc wzmacnia to zjawisko. Kandydaci: boon odrzucony 2 razy traci wagę na kilka pokoi; przy cienkiej puli większa szansa na ulepszenie / augment.
3. **Max HP:** kostur 289, łuk 238 na Kingu (start 100); osłabienie Vitality to obejmie.

**Thornmother, fala pyłku (Maciej, 2026-10-11):** łukiem trudno wytimować dash i na początku wyglądała na nieuniknioną, ale zostaje bez zmian.

## Pakt: szkic (build D)

Modyfikatory z rangami 1–3, każdy zmienia zachowanie, a nie tylko HP: mniej drzwi z boonem / niższa rzadkość; mniej leczenia; elity z afiksem;
gęstość wrogów; krótsza regeneracja wrogów po ataku (nigdy krótszy zamach: czytelność); bez rerolli; obrażenia wrogów +X%; na koniec bossowie
(szybsze fazy / dodatkowy atak; najdroższe). Poziom 0 = gra bazowa, dostępna dla nowych graczy, ale nie trywialna. Rekord na broń (później na wariant).

## Ekonomia: szkic (build E)

Jedna waluta (Embery). Kupują szerokość, nie siłę: ulepszenia zmieniające run (start z wybranym boonem, wskrzeszenie, szansa na augment),
warianty broni (część odblokowana wygraną na danym poziomie Paktu), rozszerzenia puli. Mnożnik Emberów rośnie z Paktem: kapliczka znów ma sens.
Procentowe +5% wyciąć albo zostawić jako mały koszyk startowy.

## Na później

- Czwarta broń: tylko z nowym „czasownikiem”; kandydat: broń z parowaniem (puklerz + krótkie ostrze), pasuje do gardy dworu.
- Klasy (pomysł Maćka, pkt 3 decyzji).

## Build B: wynik (0.97.08)

- Maciej (2026-10-10): wariant (a), czyli 1 boon na gniazdo i pasywki bez limitu; „lećmy z propozycją i zobaczymy”. Podpalenie jest prawie w każdym runie, ale buildy robią się różne z czasem; za mało logów na decyzje o konkretnych boonach.
- Zrobione zgodnie z projektem (4 boony, 8 augmentów, wymiana, combo zostaje). Liczby w `CONFIG.boons` (hoarfrost, updraft, reaping, soulDrain, aug).
- Bot, te same seedy (21–24), tryb boga, przed → po: miecz 798 → 1075 s, łuk 985 → 1234 s, kostur 767 → 958 s; boonów na run 18–21 → 12–16; bossowie 3–4 ok. 1.5–2× dłużej. Bot bierze pierwszą kartę bez wymiany, więc jego buildy są przypadkowe; człowiek złoży mocniejszy.
- Wniosek dla C: gniazda same zabrały dużo mocy. Build C (mniej boonów) dopiero po playteście 0.97.08, inaczej dwie zmiany naraz i nie wiadomo, która co zrobiła.

## Build C: wynik (0.97.16)

- Maciej (2026-10-11, osobny czat): z trzech propozycji cięć pasywek wybrał **lżejszą** (ok. −25%, nie −40%); **wymiana przenosi augmenty** (nowy boon dostaje tyle własnych, losowych augmentów, ile miał stary; karta je wymienia); **cooldown + uzupełnianie** (odrzucony 2 razy = 4 oferty przerwy; brakujące karty to ulepszenia / augmenty). Numer: zostajemy na 0.97.x.
- Liczby pasywek (Common): Kindled 19%, Brittle 15%, Live Wire 7.5%, Ice Ward 7.5%, Fleet Foot 9%, Second Wind recharge 7.5% na krok, Vitality 30 HP, Last Stand 30%, Bloodletting 1 / 2 / 3 HP.
- Moja uwaga, której Maciej nie musiał rozstrzygać: 4% wziętych wymian samo w sobie nie jest błędem (wymiana ma być rzadka); błędem była martwa karta w ofercie.
- Symulacja ofert (150 runów × 24 oferty, gracz jak w logach, druga połowa runu): martwe karty 2.13 → 1.08 na ofertę, oferty z ≥ 2 martwymi 80% → 31%, powtórki 0.49 → 0.18. Koszt: ok. 4 augmenty więcej na run (2.5 → 6.4), 1.7 boona mniej. Ryzyko: koniec runu = „bierz augment” (KNOWN_ISSUES #55).
- Dalej: playtest 0.97.16, potem D (Pakt).

## Build C: playtest (0.97.20, 2026-10-11)

- Maciej każdą bronią (3 wygrane, świeży save) + kolega (grał już wcześniej: śmierć na Wardenie, potem wygrana, ok. 32 min gry + 17 min AFK). Szczegóły: `PLAYTESTS.md`.
- Martwe pasywki: lepiej (cooldown działa, uzupełnienia brane w 45%). Wymiany: bez zmian (3 z 46), przeniesienie augmentów nie pomogło.
- **Cięcie pasywek zjedzone przez rzadkość:** uzupełnienia dały głównie ulepszenia (7 na run), 9 z 11 boonów kończy na Epic. Runy krótsze i lżejsze niż 0.97.10–0.97.13 (n = 1 na broń).
- Kolega (mniej doświadczony, pierwszy roguelike) przechodzi grę za drugim podejściem na świeżym save. To pasuje do poziomu 0 Paktu (dostępny, nie trywialny); problem „nic nie jest stawką” dotyczy Maćka i rozwiązuje go D.
- Do decyzji Maćka przed D: jak ograniczyć rzadkość (uzupełnienia bez ulepszeń / niższe mnożniki rzadkości / wolniejszy wzrost z głębokością) i co z kartami REPLACES (rzadziej pokazywać czy zostawić).

## Przed D: rzadkość i karty wymiany (decyzja Maćka 2026-10-14, build 0.97.22)

- Przeliczenie logów 0.97.20: cięcie pasywek w większości zostało (−21% przy celu −25%); prawdziwy problem to 9 z 11 boonów na Epic (rzadkość nic nie znaczy) i karta REPLACES martwa w co drugiej ofercie.
- Symulacja ofert (`tools/offersim.js`: prawdziwy kod ofert z gry + model wyborów dopasowany do ofert Maćka z 0.97.20), średnio na run, na koniec runu Common / Rare / Epic:
  - teraz: 7.0 ulepszeń, 3.8 augmentu, 1.1 / 3.3 / 6.7, suma rzadkości 21.2;
  - A (uzupełnienia tylko augmentami): 4.2 / 6.2, 1.9 / 4.6 / 4.8, −7%;
  - B (mnożniki 1.0 / 1.4 / 1.8): liczby kart bez zmian, −16% mocy z rzadkości, dalej prawie wszystko Epic;
  - C (wzrost rzadkości z głębokością o połowę): Epic 6.7 → 5.7, −6%;
  - E (ulepszenie tylko do Rare): 3.6 / 6.3, 0.1 / 8.9 / 2.4, −7%;
  - karta REPLACES z szansą 50% bez A / E: więcej uzupełnień, więc więcej ulepszeń i Epic (6.7 → 6.9).
- **Decyzja: E + REPLACES 50%** (moja rekomendacja). B i C zostają na 0.98 i jako rangi Paktu. Wynik 0.97.22 w symulacji: Epic 6.1 → 2.3, Rare 3.6 → 8.7, ulepszenia 6.1 → 3.5, augmenty 3.3 → 6.0, wymiany 0.95 → 0.53 na run.
- Ryzyko: więcej augmentów = więcej nietestowanych połączeń (KNOWN_ISSUES #19, #63). Wymiana zyskuje jeden powód (Epic w gnieździe tylko przez wymianę albo pierwszy drop), ale nadal jest ruchem w bok (#64).
- Dalej: playtest 0.97.22, potem D (Pakt).

## Pakt: projekt i decyzje (build D, 0.97.23, Maciej 2026-10-14)

Dane przed projektem (logi 0.97.10–0.97.20, `tools/offersim.js`):
- Zapas HP zależy od broni: miecz kończy bossów z kilkoma HP (0.97.20: King 8, Warden 18; 0.97.13: Warden 9, King 16), łuk i kostur w 0.97.20 nie schodzą poniżej 73. W komnatach najniższe HP 50–100. Naiwny replay logów (te same trafienia × m, leczenie × h, bez adaptacji gracza): miecz 0.97.20 ginie przy +10% obrażeń i przy leczeniu ×0.5; łuk przeżywa +35% (22 HP), kostur +35% (45 HP). Każdy modyfikator obrażeń / leczenia uderza głównie w miecz, więc rekord na broń jest konieczny.
- Rzadkość po 0.97.22 to słaba dźwignia: brak wzrostu z głębokością = Epic 2.3 → 1.0, ale suma rzadkości tylko −11% (więcej Common = więcej ulepszeń do Rare). Mniej ofert działa mocniej (augmenty, combo). Dlatego Scarce Gifts łączy jedno i drugie.

Decyzje Maćka: wszystkie 8 modyfikatorów; Wrathful Lords III w D.2; odblokowanie pierwszą wygraną, wszystkie rangi od razu; rekordy i rangi w osobnym kluczu, przeżywają reset w E (rekomendacja: z wersją buildu przy rekordzie); koszt 1 pkt / ranga, Anointed i Lords 2; Embery +10% za punkt; Deadline −2 HP/s; jeden build.

| Modyfikator | Koszt | I | II | III | Źródło liczb |
|---|---|---|---|---|---|
| Hard Hits | 1 | +10% obrażeń | +20% | +35% | kierunek z replayu logów, liczby zgadywane |
| Relentless | 1 | odpoczynek wrogów ×0.8 | ×0.65 | ×0.5 | zgadywane (zamachy bez zmian) |
| Horde | 1 | fale +20% | +35% | +50%, kolejna fala przy 4 wrogach | zgadywane |
| Anointed | 2 | elity 1 afiks | + 1 wróg ostatniej fali | elity 2, 2 wrogów, Champion 1 | zgadywane |
| Drought | 1 | leczenie ×0.75 | ×0.5 | ×0.25 | kierunek z replayu logów |
| Scarce Gifts | 1 | bez rerolli, płaska rzadkość | + drzwi z boonem 0.25 | + bez boona w Threshold | offersim: suma rzadkości −11 / −18 / −25%, augmenty 6.0 → 5.0 / 3.4 / 2.4 |
| Deadline | 1 | 4:00 na biom | 3:20 | 2:45 | Twoje biomy w 0.97.20: 127–222 s |
| Wrathful Lords | 2 | fazy przy 75% / 45% | + odpoczynek bossów ×0.75 | (D.2) | zgadywane |

Wynik (0.97.23): Pakt 0 odtwarza 0.97.22 co do bitu (5 seedów, do 1100 s gry, także śmierć i wygrana). Bot śmiertelny, 3 bronie × 4 seedy: Pakt 0 wygrywa 6/12 albo 3/12 (szum tej samej tabeli), Hard Hits III 0/12, Horde III ok. 2× obrażeń na komnatę, Lords II obrażenia od bossów +46%, Pakt 10 3/12, Pakt 18 i 28 0/12. Relentless i Scarce Gifts bot prawie nie odczuwa (idealne uniki, bierze pierwszą kartę).


## Co ma trzymać w pętli (rozmowa 2026-10-14, po buildzie D)

- Maciej: sam Pakt to pokrętło trudności + rekord; pytanie, jak pętla ma angażować. Moja odpowiedź: D jest połową pętli; brakuje nagrody za poziomy Paktu (E), różnorodności runów (F) i „następnego kroku” widocznego w hubie.
- Maciej nie grał długo w rogueliki; najdłużej w Brotato. Trzymało go: **porównywanie się ze znajomymi** i **nieoczywiste buildy**.
- Wniosek do decyzji po danych z D (nie zdecydowane): (1) porównywanie = rekordy na broń / wariant × poziom Paktu, które łatwo pokazać znajomym (karta wyniku z buildem do wklejenia, ewentualnie wspólny seed tygodnia z ustalonym Paktem); (2) nieoczywiste buildy = warianty broni zmieniające zasady (jak postacie w Brotato) i boony / augmenty warunkowe zamiast „+%”; dziś logi pokazują zbieżne buildy (ogień, „bierz wszystko”). Możliwa zmiana kolejności: F (warianty) przed E albo E w lżejszej wersji (nagrody za siatkę broń × Pakt).
- Najpierw dane z playtestu D: czy modyfikatory zmieniają sposób grania, czy tylko dokładają liczby.

## Po playteście 0.97.23 (Pakt 0, 2026-10-14): wymiany i Epic

- Karta REPLACES 50% (0.97.22) zabierała wymianę, gdy gniazdo miało nie ten boon; Maciej czekał z wyborem do gniazda (miecz: Dash pusty do 11. komnaty, kostur: Special do 16.). Wniosek „wymiany są martwe” dotyczył gniazd, w których miał boon pod build.
- Decyzje Maćka (0.97.24): wymiana znowu w każdej ofercie + odpoczynek gniazda (2 odrzucone wymiany do gniazda = 4 oferty bez wymian do niego); Rare → Epic 15% na ofertę, gdy ulepszenie Common → Rare nie wypadnie (nigdy z uzupełnienia). Odrzucone: wymiana zależna od augmentów w gnieździe (w symulacji prawie to samo co powrót do 100%, bo gniazda rzadko mają augmenty). Na później: przekucie w Threshold (oferta tylko na gniazda).
- Symulacja 0.97.23 → 0.97.24: Epic na koniec 2.2 → 3.7, Rare 8.7 → 7.0, augmenty 6.2 → 4.8, wymiany 0.54 → 0.88.

## Kierunek: gra z prawem do wydania (Maciej, 2026-10-14)

- Gra dalej dla Maćka i znajomych, ale pomysły oceniamy tak, jakby miała trafić do szerszej publiczności. Decyzje uzasadnione wcześniej tylko „gramy w 4 osoby” (np. reset save’a bez migracji, brak opcji dostępności, sterowanie tylko klawiatura + mysz) wymagają ponownej oceny przed jakimkolwiek wydaniem, ale nie blokują pracy teraz.
- Najmocniejsze dane do tej pory: kolega (pierwszy roguelike) przechodzi grę za drugim podejściem; Maciej wygrywa każdą bronią bez ulepszeń. Dla gatunku to bardzo krótka droga do pierwszej wygranej, więc meta-progresja (E) i różnorodność runów (F, rodzaje komnat) mają mało „pasa startowego”.


## Noc 2026-10-15 (autonomicznie, rada 5 person): E, F, D.2

Gałąź `night/2026-10-15` (zmergowana do `main` 2026-10-15), raport `docs/night/REPORT.md`, decyzje `docs/decisions/001–005`.
- **E (0.97.29–0.97.30):** hub 12 miejsc (Might / Vigor 3, Swiftness / Quick Dash 2, bez Keen Eye; nowe Augury, Exile, Shard Purse, Wider Stock; bramki za wygraną na Pakcie 2 / 4 / 8), razem ok. 7 080 Emberów; saveVersion 5. Odłamki (tylko run) i Kuźnia w Threshold (Boon / Temper / Augment / Mend / Whetstone / Reroll, 3 na wizytę). **E3 (krzywa Paktu 0) wstrzymane:** replay logów pokazał, że każda globalna zmiana zabija miecz, a łuku / kostura nie rusza (DO DECYZJI: balans broni w 0.98).
- **F (0.97.31):** warianty Riposte (miecz: parowanie, kontra = krytyk Special), Volley (łuk: wbite strzały, przywołanie), Glyphs (kostur: 3 pułapki); odblokowanie wygraną bronią na Pakcie ≥ 2; rekord wariantu (`bestV`) i znak ✦.
- **D.2 (0.97.32):** Wrathful Lords III = echo: Warden ← deszcz Kilna, Kiln ← marsz Wardena (F2), Thornmother ← kule Wardena, King ← korzenie (F2); echo zastępuje atak gospodarza, co 14 s.
- Nie zrobione: faza D (karta wyniku, seed tygodnia, siatka celów, przekucie gniazda) – zrobione w turze 2 nocy (decyzja 004, 0.97.33–0.97.36); przekucie gniazda odrzucone.
- **Tura 2 (rano 2026-10-15, decyzja 004): faza D zrobiona.** 0.97.33 karta wyniku (Copy result), 0.97.34 siatka celów (ekran Paktu → Goals, progi 0/4/8/12/16/20/25/30), 0.97.36 **Weekly Descent** (wspólny run tygodnia: tydzień ISO w UTC, broń i Pakt z ręcznie dobranej listy, bez ulepszeń / wariantów / Emberów, własne strumienie RNG sal i ofert, rekord pierwszego i najlepszego podejścia). Przekucie gniazda odrzucone (rada 4 z 5). 0.97.35 / 0.97.37: Lab z wariantami, bench Volley, poprawki echa Kinga, podpowiedź o Kuźni, „Next goal” pod Descend, `logsum.py` linia `night:`.
