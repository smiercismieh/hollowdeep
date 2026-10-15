# Znane problemy

Jedna lista otwartych błędów i niedoróbek, żeby można było je potem naprawić hurtem (Maciej, 0.90).
Każdy build dopisuje tu nowe znane problemy (oprócz patchnotesów), a naprawione przenosi do „Naprawione” z wersją.
Priorytet: **W** – wpływa na czytelność albo rozgrywkę, **Ś** – widać w grze, ale nie przeszkadza, **N** – kosmetyka albo tylko w narzędziach.

## Otwarte

| # | Obszar | Problem | Od | Prio |
|---|---|---|---|---|
| 1 | Widok z boku | (biomy 1–3; w biomie 4 naprawione kolumnami w 0.97.0) Przeszkody (bloki, filary) są zawsze rysowane pod postaciami. Postać stojąca tuż za blokiem (wyżej na mapie) rysuje się na nim, zamiast się za nim chować. | 0.86 | Ś |
| 2 | Widok z boku | Łuk gracza jest rysowany po staremu, od środka postaci (miecz jest już trzymany w dłoni od 0.89). | 0.89 | Ś |
| 3 | Widok z boku | Pociski Kilna (deszcz) i promienie Kilna startują z ciała bossa, nie z komina (nasiona Thornmother od 0.97.4 wylatują z paszczy). | 0.85 | Ś |
| 4 | Widok z boku | Podpalenie i zamrożenie: obrys sylwetki odświeża się co 0.1 s, więc przy szybkim ruchu (wypad, szarża) płomienie i kryształy mogą o ułamek sekundy nie nadążać za ciałem. | 0.90 | N |
| 5 | Widok z boku | Okręgi ostrzegawcze są pełnymi kołami (bez spłaszczenia perspektywy); głębię dają tylko kurtyna światła, iskry i słupy. Gdy okręgi nachodzą na siebie, kurtyny się sumują i robi się jaśniej (pełnego marszu Wardena nie sprawdzałem). | 0.88 | N |
| 6 | Widok z boku | Bełt Bonecallera leci na stałej wysokości tułowia, bez łuku balistycznego. | 0.89 | N |
| 7 | Widok z boku | Swarmer: bliższe nogi są narysowane na pancerzu, więc w tłumie pancerz jest trochę mniej widoczny niż z góry. | 0.87 | N |
| 8 | Widok z boku | Flarecaster jest mały (promień 15) i w tłumie czyta się słabiej niż z góry (niesprawdzone po zmianach z 0.88–0.90). | 0.85 | N |
| 9 | Widok z boku | Spawn: ciemne smugi unoszące się ze szczeliny są słabe (jeśli mają być mocniejsze, to jedna liczba). | 0.89 | N |
| 10 | Sala bossa | Zamknięte drzwi w trakcie walki są na środku pod paskiem HP bossa (decyzja Maćka 0.90: mogą być zasłonięte). | 0.90 | N |
| 11 | HUD | Napis „GOD” (tylko tryb testowy) nachodzi na pochodnię w prawym górnym rogu. | 0.89 | N |
| 12 | Codex | Stalker w podglądzie na żywo jest przez większość czasu prawie niewidoczny (to jego kamuflaż); na zoomie powyżej 2× błysk trafienia jest lekko rozmyty. | 0.84 | N |
| 13 | Wydajność | Grafika z boku jest rysowana na żywo w każdej klatce (plus odczyt sylwetki dla podpalonych i zamrożonych wrogów co 0.1 s). Na prawdziwym GPU i przy dużych falach nie mierzyłem. Od 0.97.17 log mierzy czasy klatek w każdej komnacie (`room.perf`); czeka na dane z PC Maćka. | 0.85 | Ś |
| 14 | Widok z boku | Linia celowania Bonecallera / Vinelashera ma lekkie załamanie w miejscu gracza (do niego schodzi od broni na wysokość tułowia, dalej biegnie poziomo); zwykle zasłonięte przez postać, przesuwa się, gdy gracz się rusza w trakcie celowania. | 0.91 | N |
| 15 | Balans | Liczby ognia nie są przycięte po stosach (decyzja: liczby po biomie 4). Z wyliczeń: Searing Edge + Blazing Wake = 12/s zamiast 9/s (+33%); 4 źródła na Common ok. 18.5/s zamiast 9/s. Buildy ogniowe są mocniejsze niż w 0.93. | 0.94 | W |
| 18 | Narzędzia | Bot bierze pierwszą kartę (od 0.97.8: pierwszą, która nie wymienia boona w gnieździe), więc jego buildy są przypadkowe: augmenty i gniazda pojawiają się losowo; pomiar botem nie wycenia wyborów. | 0.94 | N |
| 19 | Augmenty | 41 augmentów sprawdzonych tylko testami regresji (każdy efekt działa w izolacji), bez prawdziwej gry; połączenia (np. Spark Gap + Forked Bolt + Surge, Sunder na pancerzu Kilna, Glacier Skin + Defiance) mogą być za mocne. | 0.95 | W |
| 20 | Czytelność | Windrunner, Lightfoot, Rhythm, Tailwind, Adrenaline i Mend nie mają własnej grafiki (poza zielonymi iskrami Windrunnera); nie widać, kiedy są aktywne. Do nowych animacji po testach całości. | 0.95 | Ś |
| 21 | Augmenty | Boony łączone (Combo) nie mają augmentów. | 0.95 | N |
| 22 | Balans | Liczby Staffa ustawione z wyliczeń i bota (bot rzuca runę w obecne miejsce celu, nie przewiduje ruchu), bez gry człowieka. | 0.96 | W |
| 23 | Widok z boku | Pociski Staffa lecą z punktu na ziemi (jak strzały łuku), nie z kryształu kostura. | 0.96 | N |
| 24 | Staff | Ładunek nie znika między komnatami: kolejną komnatę można zacząć od pełnej runy. Zostawiłem świadomie (do decyzji). | 0.96 | N |
| 25 | Staff | Heavy Hand daje kosturowi tylko +% obrażeń: Shockwave nie jest oferowany, bo kostur nie ma ciężkiego ataku (pełna runa to specjal). | 0.96 | N |
| 28 | Balans | Biom 4 i Champion ustawieni „na oko”. Bot (≈ idealne uniki) z 14 boonami traci 0–23 HP na komnatę; kosturem pojedynek trwa 16–21 s (mieczem ok. 35 s). Czwarty biom daje więcej Emberów na wygraną przy tych samych kosztach ulepszeń. | 0.97.0 | W |
| 29 | Widok z boku | Kolumna robi się przezroczysta, gdy za nią stoi gracz, wróg, okrąg zagrożenia, spawn lub nagroda; długi pas (włócznik, sierp) biegnący za kolumną z daleka może być częściowo zasłonięty. Inne biomy nadal mają problem #1. | 0.97.0 | Ś |
| 30 | Widok z boku | Słup światła promienia jest dodawany (lighter) na postacie: w jasnym polu kolory postaci bledną. Na prawdziwym GPU niesprawdzone. | 0.97.0 | N |
| 31 | Widok z boku | Crescent Adept jest prosty (dzwon szaty, maska); sierp w dłoni w ruchu wisi nisko przy boku. | 0.97.0 | N |
| 32 | Sala | Pasek pojedynku z Championem (pasek bossa) zasłania środkowe drzwi, jak #10. | 0.97.0 | N |
| 34 | Balans | The Eclipsed King ustawiony „na oko” (HP 10800 po mnożniku biomu). Bot z 18 boonami: 93–174 s, raz zginął (miecz, 16% HP bossa). Obrażenia pojedynczych ciosów wysokie (26–43 po mnożniku). | 0.97.1 | W |
| 36 | Widok z boku | King rysowany tym samym szkieletem co rycerze (większy, płaszcz, słońce za głową): sylwetka może być za mało „królewska”, tułów jak beczka. | 0.97.1 | Ś |
| 37 | Czytelność | W F2–F3 naraz bywa dużo telegrafów (pasy fal, filary, łuk serii); niesprawdzone przez człowieka, czy to nie za dużo czerwieni. Kropki liczby cięć mogą chować się pod kręgiem finału. | 0.97.1 | Ś |
| 38 | Bot | Bot dodge przy Rozdarciu ucieka „między ramiona” X; przy ścianie może nie mieć miejsca (wtedy dash). | 0.97.1 | N |
| 39 | Balans | Kiln 0.97.2 ustawiony z bota pod obecny stan gry (HP 6110 po mnożniku biomu, mniej niż Thornmother; Ciśnienie 0.2/obr., max 16/s). Bot (≈ idealne uniki) traci 0–56 HP, walczy 46–173 s. Maciej w 0.97.2: 41–58 s, 0–53 obrażeń (jak stary Kiln). Palacze od 0.97.3 wydłużają F2: do sprawdzenia. F3 (wyścig z lawą) do przestrojenia po balansie całej gry (Maciej). | 0.97.2 | W |
| 40 | Widok z boku | Kiln zawsze patrzy w kamerę: gdy jest zwrócony do gracza, zawory są za ciałem (widać tylko manometr nad barkiem), a korpus częściowo zasłania niebieski wycinek pleców na podłodze (od 0.97.3 wypełniony, nie tylko łuk). Kierunek czyta się głównie z łuku na podłodze i strony, po której jest koło. | 0.97.2 | Ś |
| 42 | Widok z boku | Palacz to ciało Thralla z kołem zaworu na plecach (bez własnych póz poza mapowaniem bieg / odkręcanie / zatrzymanie). | 0.97.2 | N |
| 43 | Bot | Bot nie używa dasha, żeby zajść Kilna od tyłu (obchodzi go tylko ruchem); w tabeli `--balance` czasy Kilna dla łuku są długie (130–176 s). | 0.97.2 | N |
| 44 | Balans | Thornmother 0.97.4 ustawiona z bota (HP bez zmian, 6400): bot śr. 82 s (47–131). Maciej w 0.97.4: 41 / 39 s (cel 51–62), 0 / 66 obrażeń (tylko wachlarz korzeni). Kiln 30–31 s jest teraz najkrótszym bossem, więc krzywa Warden < Kiln < Thornmother < King nie zgadza się w czasie. Do balansu 0.98 (Maciej: szerszy temat). | 0.97.4 | W |
| 46 | Widok z boku | Thornmother zawsze patrzy w kamerę: kierunek bicza czyta się z klina na podłodze i strony, po której ramię idzie w górę, a nie z obrotu ciała. | 0.97.4 | N |
| 47 | Sala bossa | Fala pyłku (i inne pierścienie) rysuje się też na górnym murze z paskiem HP bossa (przez ułamek sekundy, gdy przechodzi). | 0.97.4 | N |
| 50 | Run log | Log 2 nie liczy uników dashem (część ataków sprawdza dasha przed trafieniem, więc licznik byłby niepełny); `<ring>:missed` znaczy „fala nie trafiła”, nie zawsze „przeskoczona” (mogła się skończyć przed graczem). Fazy 2–3 w `fight.phases` zawierają 1.8 s przejścia. | 0.97.6 | N |
| 48 | Bot | Bot bije boss tylko w oknach (Wyrwana / Serce Odsłonięte) i części poza nimi; nie przetestowano, czy celowo ustawia jej korzenie na strąki (nie robi tego). | 0.97.4 | N |
| 51 | Czytelność | Hollow Mark (Soul Drain) nie ma znaku na wrogu: nie widać, kto jest oznaczony (+20% przez 3 s). Updraft i Tailspin mają tylko zielony pierścień przy starcie (jak #20). | 0.97.8 | Ś |
| 52 | Balans | Liczby 4 nowych boonów i 8 augmentów ustawione z wyliczeń, bez gry człowieka; Reaping / Grim Harvest zależą od tego, jak często specjal dobija (kostur: runa, łuk: wachlarz). | 0.97.8 | W |
| 53 | Balans | Gniazda tną moc runu: bot (te same seedy, tryb boga) gra o 25–35% dłużej, bossowie 3–4 ok. 1.5–2× dłużej. Bot wybiera bez sensu (pierwsza karta bez wymiany), więc gracz złoży silniejszy build; realny spadek sprawdzi playtest. | 0.97.8 | W |
| 56 | Balans | Bloodletting po cięciu nadal leczy dużo w długim runie (ok. 300 zabójstw × 1–3 HP). Do sprawdzenia w logu (pole leczenia); ewentualnie limit na komnatę. | 0.97.16 | Ś |
| 58 | Run log | Log w localStorage (limit przeglądarki ok. 5 MB); gdy miejsce się skończy, zapis jest po cichu pomijany. 0.97.17 dodaje ok. 5 KB na run (60 runów ≈ 0.3 MB); rozmiaru pełnego logu 60 runów nie mierzyłem. | 0.97.17 | N |
| 59 | Run log | Pomiar klatek: `cpu` to tylko czas JavaScriptu (rasteryzacja Canvas na GPU jest niewidoczna, widać ją tylko w czasie klatki); FPS jest ograniczony odświeżaniem monitora; Firefox i niektóre przeglądarki podają ogólną nazwę GPU albo pustą. | 0.97.17 | N |
| 60 | Podpowiedzi | Panel podpowiedzi (drzwi, kapliczka) zostaje do wyjścia z komnaty; od 0.97.20 otwiera się z dala od gracza i blednie do 22%, gdy gracz pod nim przechodzi. Czy podpowiedzi tłumaczą to, co trzeba, oceni dopiero nowy gracz. | 0.97.19 | N |
| 61 | Wydajność | Stary GPU (Radeon R9 200, Firefox, 3440×1440, skala 1.25): 106 klatek > 50 ms w 50 min, najwięcej przy Kilnie (mediana 14 ms, JS 8.1 ms) i Thornmother. Brak opcji niższej rozdzielczości renderu. Druga maszyna (Michał, 0.97.39: Chrome, zintegrowane Radeon, 2560×1271, 72 Hz): od 5. komnaty JS 40–60 ms w pojedynczych klatkach, sale bossów biomów 2–4 JS p95 32–37 ms, ok. 3 500 klatek > 25 ms na pełny run; tick mały, czyli rysowanie. Brak benchu z tej maszyny. MacBook M1 Pro (bench 0.97.41) przy większej rozdzielczości: JS p95 6–9 ms, więc hipoteza: canvas rysowany programowo u Michała (`chrome://gpu`). | 0.97.20 | Ś |
| 57 | Oferty | Reroll nie liczy się jako odrzucenie (cooldown liczą tylko wybór i Skip). Karta uzupełnienia (fill) wygląda jak zwykłe ulepszenie / augment, bez oznaczenia. | 0.97.16 | N |
| 63 | Balans | Od 0.97.22 więcej augmentów na run (symulacja `tools/offersim.js`: ok. 6 zamiast 3.3; ulepszeń 3.5 zamiast 6.1). Augmenty nie były cięte w buildzie C (np. Fortify, High Voltage, Stoke), a ich połączeń nikt nie sprawdził w grze (#19), więc moc runu mogła nie spaść, choć suma rzadkości spadła o 7%. | 0.97.22 | W |
| 66 | Narzędzia | `tools/offersim.js`: model wyboru kart dopasowany do 76 ofert Maćka z 0.97.20 (in-sample), bez synergii buildu, rerolli i Skipów; „suma rzadkości” nie liczy augmentów. Kierunki wiarygodne, dokładne liczby nie. | 0.97.22 | N |
| 62 | Wydajność | Przycięcia 0.1–0.2 s w biomie 4, najgorsze w walce z Kingiem (kolega 2: Chrome, RTX 4070, 144 Hz): na minutę klatek > 50 ms King 2.9, komnaty dworu 1.9 (od 4. komnaty), reszta gry 0.5–0.6; na Kingu najgorsza sekunda 63–71 FPS. Odczuwalne i uciążliwe w pojedynku (Maciej). Przyczyna nieznana: JS średnio niski, GC w teście < 6 ms; od 0.97.21 log zapisuje każdą długą klatkę ze stanem bossa i nowymi wrogami. Maciej / kolega 2: „prawie na pewno wypad”; headless (45 wymuszonych wypadów, fazy 1–3): JS przy wypadzie ≤ 12 ms, bez skoku; w logu kolegi 2 liczba przycięć nie rośnie z liczbą wypadów (miecz 3 wypady / 8 przycięć, kostur 14 / 8). Przycięcie najbardziej widać w szybkim ruchu (wypad ok. 1570 px/s: 0.15 s = skok o ok. 230 px), więc wypad może być miejscem, gdzie je widać, a nie przyczyną. Rozstrzygnie log 0.97.21 z prawdziwej karty. | 0.97.20 | W |
| 67 | Pakt | Liczby rang w większości zgadywane. Bot (śmiertelny, 3 bronie × 4 seedy, szum ogromny: ten sam Pakt 0 dał 6/12 i 3/12 wygranych): Horde III podwaja obrażenia na komnatę (7.7 → 15.8), więc za 1 pkt może być za tanie; Hard Hits III = 0/12 wygranych; Relentless prawie niewidoczny dla bota (bot unika idealnie, a Relentless zabiera okna na kontrę, nie dodaje trafień). Wycena kosztów do sprawdzenia w grze. | 0.97.23 | W |
| 68 | Pakt | Deadline liczy czas w komnatach walki i w fontannie (także chodzenie do drzwi i podnoszenie nagród), nie liczy Threshold, sali bossa, pauzy ani wyboru boona. Łączy się z Horde i Scarce Gifts (więcej wrogów / słabszy build = wolniej). Limity z czasów Twoich biomów w 0.97.20 (127–222 s). | 0.97.23 | Ś |
| 69 | Pakt | Afiksy: prosta grafika (pierścień u stóp, ikona nad paskiem HP, bańka osłony). Mortar korzysta ze wspólnego limitu strzałów (`reserveShotSlot`), więc może opóźniać strzały innych strzelców. Bańka Warded przy dużych modelach zasłania część sylwetki. Czytelność w tłumie niesprawdzona przez człowieka. | 0.97.23 | Ś |
| 70 | Pakt | Drought tnie też małe leczenia (Bloodletting 1 HP → 0.25 HP), więc HP bywa ułamkowe (HUD pokazuje w górę). Wskrzeszenie i wypełnienie nowego max HP (drzwi max HP, Vitality, Fortify) nie są cięte. | 0.97.23 | N |
| 71 | Run log | Przy Pakcie > 0 pole `embers` runu zawiera premię Paktu za Embery zabankowane w kapliczce (koniec runu jej nie zawiera); pełna premia jest w `pact.embers`. | 0.97.23 | N |
| 73 | Pakt | Rekordy liczą tylko runy bez trybu boga i bota. Wygrane sprzed 0.97.23 trafiły do rekordów Paktu 0 tylko z logu runów tej przeglądarki (ostatnie 60 runów). | 0.97.23 | N |
| 74 | Wydajność | Horde (do +50% wrogów) i afiksy (dodatkowe pierścienie, bańki, cząstki Swift) dokładają pracy GPU; na prawdziwych kartach niemierzone (powiązane z #61, #62). | 0.97.23 | Ś |
| 75 | Pakt | Save (Embery, ulepszenia) jest wspólny dla 0.97.22 i 0.97.23: Embery pomnożone przez Pakt trafiają do tego samego banku, a ulepszenia kupione za nie (np. Keen Eye, #65) działają też w runach 0.97.22, które mierzą rzadkość. | 0.97.23 | N |
| 76 | Ustawienia | Limit klatek działa jako całkowity dzielnik odświeżania ekranu (równe tempo): na 240 Hz 120 i 60 działają dokładnie; na 144 Hz „120” nic nie zmienia, a „60” daje 72; na 165 Hz „60” daje 55. Wiersz w ustawieniach pokazuje, co dostaje dany ekran. Granie w starszym buildzie kasuje ustawienie (stary loader go nie zna). | 0.97.24 | N |
| 77 | Oferty | Pauza wymian liczy odrzucenia kart wymiany per gniazdo tylko przy wyborze i Skip (reroll się nie liczy, jak #57). Symulacja nie mierzy, czy wymiana przychodzi wtedy, gdy jest potrzebna (model nie zna preferencji gracza). | 0.97.24 | N |
| 78 | Run log | Próg 20 ms dla pojedynczych klatek: na ekranie 60 Hz każda zgubiona klatka (33 ms) trafia do logu, do 20 na komnatę. | 0.97.24 | N |
| 80 | Lab | Build odtworzony z logu: wymiana zapisuje tylko liczbę przeniesionych augmentów, więc nowy boon dostaje swoje pierwsze augmenty zamiast tych, które wylosowała gra (na 15 wygranych runach Maćka różnica w 2 buildach, po 1 augmencie). Fontanny, leczenie i HP z tamtego runu nie są odtwarzane (HP na wejściu wybierasz). | 0.97.26 | N |
| 81 | Lab | Build wygenerowany: oferty po każdej komnacie z szansą 0.85 + Threshold, wybór modelem dopasowanym do Twoich wyborów z 0.97.20 (bez synergii, rerolli i Skip); nie symuluje drzwi, fontann ani leczenia. To „typowy” build, nie Twój najlepszy. | 0.97.26 | N |
| 82 | Lab | Bench: sceny są stałe w obrębie jednej wersji; zmiana rozgrywki (balans, oferty, bot) zmienia przebieg walki, więc porównania między wersjami są przybliżone. Bot gra w god mode i nie ginie, więc nie widać kosztu np. ekranu śmierci. Ustawienie limitu klatek obowiązuje też w benchu (tabela pokazuje, jakie było). | 0.97.26 | N |
| 83 | Wydajność | Dokładne zabarwienie zamrożenia / podpalenia (offscreen co klatkę) kosztuje na dużych ciałach: bench Maćka 0.97.27 (RTX 4080, 1440p, 238 Hz) Kiln JS p95 1.5 → 11 ms, najgorsza sekunda 166 → 128 FPS; dwór JS p95 6 → 10; tłum 9 małych zamrożonych bez znaczenia; 0 klatek > 25 ms. 0.97.28: tryby (`CONFIG.perf.tintMode`) i bench Tint A/B w Labie; domyślnie dalej dokładne, decyzja po benchu. Słabszy komputer niezmierzony (#61, #62). | 0.97.27 | Ś |
| 84 | Hub | Ceny nowych ulepszeń (Augury 250/600, Exile 300/800) i progi Paktu (2 / 4) zgadnięte; czas do wykupienia huba niezmierzony. | 0.97.29 | Ś |
| 85 | Exile | Banicja działa tylko na kartę nowego boona (nie na ulepszenie, augment, combo). Nie liczy się jako odrzucenie (cooldown) ani nie zwraca rerolla. Bot nie używa banicji. | 0.97.29 | N |
| 86 | Kuźnia | Ceny, wagi i przychód Odłamków zgadnięte (decyzja 001). Niewydane Odłamki przepadają bez rekompensaty; podatku bossa (−30%, propozycja rady) nie ma. | 0.97.30 | Ś |
| 87 | Kuźnia | Ekran Kuźni ukrywa toasty, więc zakup potwierdza tylko napis SOLD i zmiana licznika. Kowadło to prosty rysunek (bez animacji). | 0.97.30 | N |
| 88 | Bot | Bot nie korzysta z Kuźni, więc tabela `--balance` nie liczy jej mocy. | 0.97.30 | N |
| 89 | Warianty | Liczby zgadnięte (okno parowania 0.22 s, Volley 14 / 0.3 s, 6 strzał, powrót 12, glify 3 × 10 s). Bot ich nie używa (gra bazą); okna parowania nie stroimy botem (paruje idealnie). | 0.97.31 | W |
| 90 | Riposte | Sparowany pocisk znika (bez odbicia; DO DECYZJI). Animacja zasłony to tylko złoty łuk przed postacią. (Od 0.97.39 wybuchy wokół ciała – tupnięcie i skok Wardena, wydechy / odpowietrzenie Kilna, pierścień cierni, obrót Kinga, uderzenie Brute'a – są nieparowalne jak znaki na ziemi.) | 0.97.31 | Ś |
| 91 | Volley | Wbite strzały i powroty rysowane w warstwie podłogi (pod postaciami). Strzała, która trafiła wroga, wbija się w miejscu trafienia. Bench w Labie nie ma sceny z Volley. | 0.97.31 | N |
| 92 | Pakt | Starszy build zapisujący klucz Paktu nie zna `bestV` (rekordy wariantów) i je usunie. | 0.97.31 | N |
| 93 | Pakt | Wrathful Lords III: pary, częstość (14 s) i liczby zgadnięte; bot nie umie ocenić, czy echo jest uczciwe. Kiln (marsz) i Thornmother (kule) sprawdzone tylko w teście, nie na zrzucie. | 0.97.32 | W |
| 94 | Pakt | Echo Kinga (korzenie) może trwać, gdy King wejdzie w gardę / ripostę (reakcja na Twoje ciosy): wtedy dwa zagrożenia naraz. Linie korzeni rysowane pod kolumnami dworu (bez `columnAlpha`). | 0.97.32 | Ś |
| 95 | Pakt | Wygrana z Lords III nie ma osobnej nagrody poza rekordem (rangi zapisane w rekordzie). Trofeum / znak DO DECYZJI. | 0.97.32 | N |
| 96 | Karta wyniku | Kod na końcu karty to suma kontrolna linii: łapie literówki, nie oszustwa (wszystko offline). Seed na karcie nie pozwala powtórzyć runu (jeden strumień RNG: pierwsza inna decyzja rozjeżdża resztę). | 0.97.33 | N |
| 97 | Cele | Siatka nie daje nagród (świadomie: bez mocy); progi zgadnięte (Tomasz). Rekordy sprzed 0.97.31 nie mają wariantów, więc ich wiersze startują puste. | 0.97.34 | N |
| 98 | Weekly | Te same sale / oferty dla wszystkich tylko na tym samym buildzie i rulesecie. Skład fali zależy od żywych wrogów (limity strzelców), ataki bossów i krytyki są losowe dla każdego. Oszustwa (edycja pliku, localStorage) nie da się zablokować offline. | 0.97.36 | Ś |
| 99 | Weekly | Broń tygodnia może być zablokowana w hubie (np. łuk bez Arsenal): w trybie tygodnia i tak jest dostępna. Wyniki tygodnia nie trafiają do statystyk huba (Runs / Victories). | 0.97.36 | N |
| 100 | Bot | Bot nie paruje (Riposte bez RMB), stawia glify tam, gdzie celuje (nie na trasie wroga), a w Kuźni kupuje według stałej kolejności: jego wyniki z wariantami i Kuźnią są tylko orientacyjne. | 0.97.38 | N |
| 104 | Pakt | (log Michała) Modyfikatory tylko komnat (Horde, Relentless) kosztują tyle samo punktów co Hard Hits, a nie dotykają bossów; dla łuku / kostura (komnaty bez obrażeń) prawie nic nie kosztują. Potwierdzone: Michał wygrał Pakt 8 (HH2, Rel2, Horde3, Drought1) kosturem z Glyphs w 1. podejściu, szybciej niż Pakt 0. Bramki 4 / 8 nie bronią. Mnożnik ×1.8 dał ok. 3 500 Emberów z jednego runu: od 0.97.42 0.05 na punkt (×1.4 na Pakcie 8). Ceny punktów i bramki dalej DO DECYZJI. | 0.97.29 | Ś |
| 109 | Pakt | Siatka celów (Goals) dalej pokazuje bazę i wariant osobno (świadomie); rekord broni w hubie to lepszy z nich. | 0.97.41 | N |
| 110 | Wydajność | Pierwsze wejście bossa (i pierwsze użycie części efektów) daje jedną przycinkę 125–270 ms: MacBook M1 Pro (bench 0.97.41: Warden 267 ms, Kiln 258, Thornmother 225, King 192) i Michał (Warden 125–139 ms). Później znika (rozgrzewka). Pomysł: narysować bossa i jego efekty raz poza ekranem w Threshold. | 0.97.41 | Ś |
| 111 | Ustawienia | Esc wychodzi z pełnego ekranu (reguła przeglądarki), więc w pełnym ekranie pierwsze Esc może zamknąć pełny ekran zamiast (albo razem z) pauzą; wrócić F. Safari: niesprawdzone. | 0.97.43 | N |
| 107 | Ekonomia | (log Michała) Hub bez bramek (3930) + Augury wykupiony po 5 runach (3 doszły dalej niż Warden); śmierć na Kingu daje 82% Emberów wygranej (kapliczki). 0.97.40 zmienia przychód (×0.6 z wrogów, drzwi 40 + 8), ale liczby zgadnięte; bot: średnio ok. −9%, zależnie od liczby drzwi z Emberami. Po wykupieniu huba Embery dalej nie mają zlewu. | 0.97.29 | Ś |
| 108 | Kuźnia | Augment „Mend” (Vitality) ma tę samą nazwę co towar Mend w Kuźni. | 0.97.30 | N |

## Naprawione

- 0.97.41: hub i ekran Paktu pokazywały tylko rekord bazowej broni; wygrana wariantem (Michał: Pakt 8 z Glyphs) się nie wyświetlała. Teraz lepszy z obu (poziom, potem czas), z nazwą wariantu.
- 0.97.40: #101 karty augmentu i tempera w Kuźni bez opisu działania; #102 „No longer fits” (oferta losowana przy wejściu do Threshold); #103 Horde dokładała Emberów; #105 opis Deadline czytany jako limit na komnatę; #106 Odłamki z biomu 4 zawsze przepadały.
- 0.97.39: część #90: Riposte parował wybuchy wokół ciała bossów i Brute’a (tupnięcie, skok, wydech, pierścień, obrót, uderzenie); teraz są nieparowalne.
- 0.97.35: Lords III (0.97.32): King wchodził w gardę / ripostę w trakcie echa korzeni; linie korzeni chowały się za kolumnami dworu.
- 0.97.32: #72 Wrathful Lords: ranga III (dodatkowy atak każdego bossa) zrobiona jako echo ataku innego bossa.
- 0.97.29: #65 Keen Eye (wagi rzadkości) usunięte z huba; zastąpione przez Exile.
- 0.97.27: #79 wycofane: zabarwienie z obrysu (0.97.25) miało widoczne piksele na krawędziach modeli (Maciej); wraca dokładne zabarwienie z 0.97.24, koszt wydajności jako #83.
- 0.97.24: #64 karta REPLACES z szansą 50% zabierała wymianę, gdy gniazdo miało nie ten boon (Maciej czekał z wyborem do gniazda): wymiana znowu w każdej ofercie, a gniazdo, którego wymiany odrzucisz 2 razy, odpoczywa 4 oferty.
- 0.97.22: #55 (rzadkość po buildzie C): korekta diagnozy po przeliczeniu logów 0.97.20: uzupełnienia brane po równo jako ulepszenia i augmenty (9 / 8), 12 z 21 ulepszeń z normalnej szansy 30%; cięcie pasywek w większości zostało (efektywnie −21% przy celu −25%), problemem było 9 z 11 boonów na Epic. Opcja E (decyzja Maćka): ulepszenia tylko Common → Rare, Epic tylko z losowania; symulacja: Epic na koniec 6.1 → 2.3. Skutki uboczne: #63–#65.
- 0.97.20: podpowiedź o drzwiach opisywała nagrody, których w drzwiach nie było (stały tekst), a panel otwarty nad graczem był od razu wyszarzony (zgłoszenie Maćka, zrzut ekranu).
- 0.97.16: karty REPLACES jako martwe karty i powtarzające się odrzucane pasywki (z logów 0.97.10–0.97.13): wymiana przenosi augmenty, odrzucone boony robią przerwę, cienką pulę uzupełniają ulepszenia / augmenty (#55–#57 to skutki uboczne).
- 0.97.13: od połowy runu większość kart to wymiany (#54): najwyżej 1 karta REPLACES na ofertę (decyzja Maćka).
- 0.97.12: na karcie REPLACES nakładały się napisy „Replaces …” i „Pairs with …”; lewy box HUD zmieniał szerokość w walce przy stosach Bloodrush (zgłoszenia Maćka).
- 0.97.11: karta REPLACES myliła się z AUGMENT (ta sama pigułka na górze): teraz stos z kartą starego boona (prośba Maćka).
- 0.97.10: oferta z trzema kartami REPLACES nie dawała wyjścia (zgłoszenie Maćka z playtestu 0.97.8): Skip + co najmniej jedna karta bez wymiany.
- 0.97.9: Codex: filtry boonów niczego nie ukrywały (CSS kafelka nadpisywał `hidden`); nazwy augmentów i jednostki łamały się w kafelkach (zgłoszenie Maćka).
- 0.97.7: widok z góry usunięty z gry i Codeksu (#26 kostur z góry, #27 zastępcze kółka biomu 4 i płaskie kolumny, #35 King z góry, #45 zastępcze kształty Thornmother).
- 0.97.6: log nie zapisywał zdarzeń mechanik bossów (#49): log 2 (stany bossa, fazy, obrażenia w okna, części, Palacze, fale, zadane obrażenia, leczenie).
- 0.97.5: górny środkowy korzeń Thornmother był częściowo zasłaniany przez jej głowę w widoku z boku (oba układy z korzeniem u góry mają go teraz z boku).
- 0.97.4: Thornmother była „wieżyczką” (redesign: korzenie-kotwice, Matka ze strąkami, Kwiat Serca); jej nasiona startowały z ciała, nie z kwiatu (część #3).
- 0.97.3: Palacze nie pojawiali się w krótkiej fazie 2 (licznik biegł tylko w bezczynności Kilna); plecy Kilna nieczytelne (wypełniony wycinek, niebieskie trafienia, większy pasek); lawa w F3 zalewała górę i dół 2× szybciej niż boki.
- 0.97.2: Kiln był „wieżyczką” z oknem na zegarze (redesign: Ciśnienie, Przeciążenie, 3 różne fazy).
- 0.97.1: biom 4 nie miał bossa (#33): The Eclipsed King.
- 0.95: augmenty miała tylko rodzina Ember (teraz wszystkie rodziny); liczby stosów podpalenia nie były widoczne (teraz każdy stos tika osobno, kolor źródła).
- 0.88: liczby obrażeń pojawiały się w połowie wysokich sylwetek.
- 0.89: pociski i linia celowania Bonecallera wychodziły ze środka koła pod postacią (teraz z łuku); garnek Flarecastera z chochli.
- 0.90: biomy 2–3 miały część wrogów z góry (style się mieszały); pnącze Vinelashera wychodziło ze środka (teraz z paszczy).
- 0.91: linia celowania Bonecallera była krzywa (łuk obraca się do celu, linia jest prosta).
