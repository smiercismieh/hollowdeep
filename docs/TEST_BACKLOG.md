# Backlog testów

Rzeczy do sprawdzenia przez Maćka w playteście. Każdy build dopisuje swoje punkty na górze sekcji „Otwarte” (z wersją). Po playteście: odhaczony punkt przenosimy do „Sprawdzone” z jednym zdaniem wniosku, a szczegóły runu trafiają do `PLAYTESTS.md`.

## Otwarte

### 0.97.47 – ekran po runie
- [ ] Wygrana na Pakcie z rekordem (i odblokowaniem wariantu, jeśli się trafi): czy nic na siebie nie wchodzi, czy czasy bossów czytelne w osobnej linii?
- [ ] Śmierć: czy układ wygląda dobrze także z mniejszą liczbą linii?
- [ ] Copy result na dolnym pasku (i klawisz C): czy w ogóle go potrzebujesz (do Weekly ze znajomymi), czy wyrzucamy?

### 0.97.46 – zapis runu (Continue po zamknięciu karty)
- [ ] W środku walki zamknij kartę: przeglądarka pyta „Opuścić stronę?”. Potwierdź, otwórz grę: panel „A run in progress” z biomem, komnatą, HP, Emberami. Continue (albo Enter): ten sam pokój od wejścia, ten sam układ i drzwi, HP z wejścia.
- [ ] To samo w sali bossa i w Threshold (po banku w kapliczce Embery nie wracają drugi raz).
- [ ] Wstecz w przeglądarce w runie: pytanie jak przy zamykaniu. F5 / Ctrl+R: bez pytania, gra wraca od razu do panelu.
- [ ] Abandon na panelu: pierwsze kliknięcie pyta „Really? Keep N”, drugie banuje tyle Emberów; run w logu jako `abandon`.
- [ ] Po wznowieniu run kończy się normalnie (śmierć / wygrana), na karcie wyniku „resumed ×1”, w eksporcie logu `resumes: 1`.
- [ ] Czy przez ~1 s po wejściu do pokoju nie ma przycięcia (zapis to kilkadziesiąt kB do localStorage, w headless < 1 ms; logi pokażą to w `perf`).

### 0.97.39 – tura 2: Riposte bez parowania wybuchów
- [ ] Riposte: czy reguła „parujesz ciosy bronią i pociski, nie wybuchy wokół ciała ani znaki na ziemi” jest czytelna w walce (Warden, Kiln, King)?

### 0.97.38 – tura 2: bot w Kuźni (narzędzie)
- [ ] Nic do grania: zmiana dotyczy tylko bota w pomiarach. Jeśli Twoje logi pokażą, że Kuźnia albo Volley / Glyphs są dużo silniejsze lub słabsze niż u bota, porównamy z tabelą w aneksie decyzji 004.

### 0.97.37 – tura 2: podpowiedź Kuźni, następny cel w hubie
- [ ] Pierwszy Threshold po aktualizacji: panel „The Forge” (raz). Czy tłumaczy wystarczająco?
- [ ] Hub: linia „Next goal” pod Descend – czy pomaga, czy przeszkadza?

### 0.97.44 – Esc z pełnego ekranu pauzuje
- [ ] MacBook: w runie Esc w pełnym ekranie – gra wychodzi z pełnego ekranu i staje na pauzie. F w runie wychodzi bez pauzy.

### 0.97.43 – pełny ekran
- [ ] Safari (jeśli możesz): F i przełącznik w Ustawieniach.

### 0.97.42 – mnożnik Emberów Paktu 0.05
- [ ] Hub i ekran Paktu: „Embers ×1.4” przy Pakcie 8, „×1.05” przy Pakcie 1. Czy z niższym mnożnikiem nadal chce się podnosić Pakt (czy rekord / cele wystarczą jako powód)?

### 0.97.41 – rekord broni z wariantem
- [ ] Hub (ramka Paktu) i ekran Paktu: „Staff best: Pact 8 · 17:38 · Glyphs”, gdy wygrana wariantem jest wyższa niż bazą. Podsumowanie: „New record for the Staff · Glyphs!”.

### 0.97.40 – Embery, Horde, poprawki Kuźni, opis Deadline
- [ ] Embery: ile dostajesz za run (wygrana / śmierć późno) i czy drzwi z Emberami (40 + 8 na komnatę, np. 120 w 10. komnacie) zaczęły wygrywać z boonem albo max HP. Ile runów do wykupienia huba?
- [ ] Horde: czy na Horde II–III Embery z komnat są mniej więcej takie same jak bez niej (a nie większe).
- [ ] Kuźnia: karta Augment pokazuje, co robi (opis + cytat), Temper liczby po i „Now:”; czy towar „No longer fits” jeszcze się pojawia (nie powinien).
- [ ] W biomie 4 licznik Odłamków stoi (napis w Kuźni to mówi). Czy to jasne?
- [ ] Deadline: opis na ekranie Paktu i „3:20 left in biome” na HUD – czy teraz jasne, że to limit na cały biom?

### Po logu Michała (0.97.39, 2026-10-15)
- [ ] Michał: dlaczego porzucił Weekly po 20 s?
- [ ] Michał: Chrome przełączony na RTX 3070 (Ustawienia Windows → System → Ekran → Grafika → Chrome → Wysoka wydajność, pełny restart Chrome, `chrome://gpu` pokazuje NVIDIA), na zasilaczu. Potem Full bench na pełnym ekranie 2560×1440, jak poprzedni. Opcjonalnie na integrze: bench z Frame cap 72, czy równiejsze klatki.
- [ ] Michał (albo Ty): Pakt 8 mieczem albo z Deadline 2+, żeby zobaczyć, gdzie Pakt zaczyna boleć.
- [ ] Ty: ile runów do wykupienia huba bez bramek (u Michała 5, z czego 3 dalej niż Warden).

### 0.97.36 – tura 2: Weekly Descent
- [ ] Hub > Weekly: panel czytelny (broń, Pakt, zasady, pierwsze / najlepsze podejście)? Zagraj 2 podejścia: czy pierwsze komnaty, drzwi i oferty boonów są takie same?
- [ ] Kolega na tym samym buildzie: czy ma ten sam tydzień (kod), te same sale i oferty? Porównajcie karty wyników (Copy result).
- [ ] Czy Pakt tygodnia (6–10 pkt) jest dobrym poziomem do porównań, czy za trudny dla kolegi?

### 0.97.35 – tura 2: Lab z wariantami, bench Volley
- [ ] Lab > Start od etapu > Variant: Riposte / Volley / Glyphs bez odblokowywania (szybki test wariantów na Kingu i w dworze).
- [ ] Lab > Full bench: nowa scena „Vault, Volley” (6 wbitych strzał i przywołania w tłumie) – wydajność na Twoim GPU.
- [ ] Lords III na Kingu: czy echo korzeni nie nakłada się już na gardę / ripostę; czy kolumny nie zasłaniają linii.

### 0.97.34 – tura 2: siatka celów
- [ ] Hub > ramka Paktu > „Goals ›”: czy tabela daje Ci powód do następnego runu (np. „Bow · Volley na Pakcie 4”)? Czy progi 0 / 4 / 8 / … / 30 mają sens przy Twoich poziomach?
- [ ] Czy „Next goal” powinien być też w hubie (jedna linia w ramce Paktu)? Rada była podzielona.

### 0.97.33 – tura 2: karta wyniku
- [ ] Po runie „Copy result” (albo C) i wklej znajomym: czy tekst się mieści i czy czegoś brakuje (Twoje boony, augmenty, obrażenia na bossach)? Czy schowek działa z pliku z dysku (jeśli nie, pojawia się pole z zaznaczonym tekstem)?
- [ ] Czy znajomi faktycznie porównują karty? To warunek budowy seeda tygodnia (projekt w decyzji 004).

### 0.97.32 – noc: Wrathful Lords III (D.2)
- [ ] Pakt: Wrathful Lords III (6 pkt). Czy echo jest czytelne: pierścień w kolorze dawcy pod bossem, napis „Echo of …” pod paskiem HP, telegraf jak u dawcy (+0.15 s)?
- [ ] Czy echo kiedykolwiek nakłada się na telegraf gospodarza (np. King: garda w trakcie korzeni)? Zgłoś każdą sytuację bez wyjścia.
- [ ] Czy III jest trudniejsza od II, czy łatwiejsza (boss w trakcie echa tylko chodzi = okno na obrażenia)? Log: `echo:*`, czasy walk.
- [ ] King F2: linie korzeni za kolumnami dworu – czy widać telegraf?
- [ ] Lab: bench `lords3w` / `lords3k` przed i po (wydajność, #62).

### 0.97.31 – noc: warianty broni (F)
- [ ] Odblokowanie: wygraj bronią na Pakcie ≥ 2 → podsumowanie mówi „Riposte unlocked”, na karcie broni przełącznik Base / wariant.
- [ ] Riposte: czy okno 0.22 s jest uczciwe (dwór, King: seria, riposta Oathknighta; strzały Bonecallera)? Czy jasne, co da się parować (ciosy, pociski), a czego nie (kręgi, strefy, linie na ziemi)? Czy kara za pudło (0.4 s) jest za ostra / za lekka? Log: `parry` / `parryMiss`.
- [ ] Volley: czy wbite strzały odróżniają się od pocisków wrogów? Czy przywołanie przez tłum nie jest za mocne (12 × 6 strzał)? Czy brak ładowanego strzału boli na bossach?
- [ ] Glyphs: czy pułapki zmieniają sposób grania kosturem (ustawianie pola przed falą, na trasie bossa)? Czy na Kilnie (stoi) to nie jest kampa?
- [ ] Boony Special: przy Riposte odpalają się przy udanym parowaniu i na ciosie kontry; przy Volley na przywołaniu; przy Glyphs przy postawieniu i na wybuchu. Czy to czytelne?

### 0.97.30 – noc: Odłamki i Kuźnia (E2)
- [ ] Kuźnia w każdym Threshold: czy wiadomo bez czytania, że to sklep (kowadło, napis, licznik Odłamków w HUD obok Emberów)? Czy otwieranie przez stanięcie na kowadle jest wygodne, a nie przypadkowe?
- [ ] Czy któryś towar jest zawsze najlepszy (np. Boon, Mend przy niskim HP)? Wtedy do zmiany cena albo waga.

### 0.97.29 – noc: hub zmieniający run (E1), reset save'a
- [ ] Reset save'a (wersja 5): komunikat na tytule czytelny, 3 linie mieszczą się w ramce; rekordy Paktu (ramka w hubie) zostały.
- [ ] Hub 3 × 4: czy kafelki są czytelne (mniejsze niż dotąd), czy „Win at Pact N to unlock” jasno mówi, co zrobić?
- [ ] Exile (po wygranej na Pakcie 4): przycisk Banish / klawisz B na wyborze boona, klik w kartę nowego boona. Czy banicja zmienia Twoje buildy (np. wyrzucenie pasywki, której nigdy nie bierzesz)?
- [ ] Augury: czy częstsze augmenty (30–35%) czuć w runie?

### 0.97.28 – tryby zabarwienia (Tint A/B)
- [ ] Lab > **Tint A/B** (ok. 7 min, Frame cap Off, ręce z dala), potem eksport. Tabela: Kiln i dwór w 4 trybach; najważniejsze kolumny JS95, p99 i FPS.
- [ ] Wygląd: Lab > Boss Kiln (albo Start of Court), w wierszu Tint wybierz „60 Hz”, potem „Half res”, potem „60 Hz + half”; zamroź Kilna frost novą (Staff / Glacial Step albo dowolny mróz). Czy któryś tryb wygląda gorzej niż „exact”? 60 Hz: kolor może minimalnie nie nadążać za ruchem; half res: miększa krawędź.
- [ ] Bench u kolegi 2, gdy będzie okazja (pełny i Tint A/B).

### 0.97.26 – Lab (otwórz `hollowdeep.html?lab=1`)
- [ ] Start od etapu: boss King z buildem „Generated” i z buildem „From a logged run”. Czy build wygląda wiarygodnie (podobny do tego, co miewasz w tym miejscu)? Restart z pauzy / Enter po śmierci powtarza etap.
- [ ] Izolacja: po kilku runach w Labie Embery w hubie, statystyki, rekordy Paktu i „Export log” (playtestowy) bez zmian.
- [ ] Pigułka LAB na górze ekranu i linia benchu na dole: czytelne, nie zasłaniają niczego ważnego?
- [ ] Bench u kolegi 2 (słabsza karta, przycięcia na Kingu #62): pełny i Tint A/B, gdy będzie okazja.

### 0.97.24 – wymiany z odpoczynkiem, Rare → Epic 15%, log klatek, limit klatek
- [ ] Wymiany: czy karta wymiany jest wtedy, kiedy jej potrzebujesz (zły boon w gnieździe), i znika, kiedy jesteś zadowolony z gniazda (2 odrzucenia = 4 oferty spokoju)? Czy dalej czekasz z pierwszym wyborem do gniazda?
- [ ] Epic: ulepszenie Rare → Epic pojawia się rzadko (15% ofert, gdy nie ma Common → Rare). Czy Epic znowu cieszy, a run ma poczucie rośnięcia? Symulacja: ok. 3.7 Epic na run (0.97.23: 2.2, 0.97.21: 6.2).
- [ ] King: jedna walka bez limitu klatek i eksport logu; log pokaże każdą klatkę > 20 ms z atakiem bossa i udziałem ticka.
- [ ] Limit klatek 120 na Twoim 240 Hz: czy spadki na Kingu i Kilnie przestają być widoczne? Czy 120 równo wygląda gorzej niż 240 z przycięciami?

### 0.97.23 – Pakt (build D)
- [ ] Pakt 0 = 0.97.22: grasz dalej jak dotąd (Pakt 0), żeby mierzyć rzadkość; w logu `pact` ma `lv: 0`. Jeśli cokolwiek przy Pakcie 0 wygląda inaczej niż w 0.97.22, zgłoś.
- [ ] Hub: ramka Paktu zamiast Runs / Victories / Best (po pierwszej wygranej), ekran Paktu: klik w romb ustawia rangę, klik w obecny cofa; najechanie pokazuje wszystkie rangi. Czy jasne, co robi każda ranga?
- [ ] Rekordy: czy po wygranych sprzed 0.97.23 w hubie stoją rekordy Paktu 0 dla broni (z logu runów)? Po wygranej na Pakcie > 0 linia „New record” w podsumowaniu.
- [ ] Na start Pakt 3–6, np. Relentless I + Horde I + Anointed I + Deadline I. Które modyfikatory zmieniają grę (decyzje, ruch), a które są tylko „więcej liczb”?
- [ ] Anointed: czy afiksy czytelne w tłumie (pierścień u stóp, ikona nad paskiem HP)? Mortar: czy widać błysk przed strzałem i czy strzał jest uczciwy? Volatile: czy okrąg po śmierci jest czytelny?
- [ ] Deadline: limity z Twoich czasów w 0.97.20 (I 4:00 nie dotyka żadnego z 12 biomów, II 3:20 jednego, III 2:45 ok. połowy). Czy pochodnia w rogu jest widoczna i czy kara 2 HP/s jest odczuwalna, ale nie absurdalna?
- [ ] Horde: bot przy Horde III dostaje 2× więcej obrażeń na komnatę. Czy za 1 punkt to nie za tanio (#67)?
- [ ] Wrathful Lords: progi faz 75% / 45%, II: bossowie szybciej wracają po ataku. Miecz już dziś kończy bossów z kilkoma HP: czy Lords II mieczem to ściana?
- [ ] Mnożnik Emberów: kapliczka i koniec runu pokazują premię. W D Embery i tak mało znaczą (prawdziwa ekonomia w E).
- [ ] Po runach eksport logu (logsum pokaże linię `pact`).

### 0.97.22 – rzadkość (opcja E) i rzadsze karty wymiany
- [ ] Końcówka runu: zamiast „X: Rare → Epic” więcej augmentów (symulacja: ok. 6 na run zamiast 3). Czy to ciekawsze decyzje, czy „bierz augment, bo nic innego nie ma”?
- [ ] Augmenty: przy ok. 6 na run czy któreś połączenie jest wyraźnie za mocne (#19)? Zapisz nazwy.

### 0.97.21 – przycięcia na Kingu (#62)
- [ ] Kolega 2 (ten sam komputer, Chrome): jedna walka z Kingiem do końca, potem eksport logu. Log pokaże, przy którym ataku i fazie są długie klatki i czy przy pierwszym użyciu ataku.
- [ ] Ty: jeśli u ciebie (RTX 4080) też coś czujesz w biomie 4, eksport; u ciebie w 0.97.20 przycięć praktycznie nie było.

### 0.97.20 – panel podpowiedzi po poprawkach
- [ ] Panel przy pierwszych drzwiach: opisuje tylko nagrody z tych drzwi, każdą w osobnej linii; jeśli skończysz komnatę u góry sali, otwiera się na dole i nie jest od razu wyszarzony.
- [ ] Tabliczki bliżej drzwi: czytelne, nie zlewają się z drzwiami? Komunikat (np. nazwa wziętego boona) przy środkowych drzwiach schodzi pod tabliczkę.

### 0.97.19 – podpowiedzi dla nowych graczy
- [ ] Ty (zobaczysz je raz): czy nie przeszkadzają; panel nad drzwiami blednie, gdy pod nim przechodzisz. Czy napisy pod drzwiami (teraz zawsze) nie zaśmiecają góry sali, zwłaszcza przy 3 drzwiach.
- [ ] Pierwsza wymiana boona: panel z potwierdzeniem, czytelny? Czy „?” na kartach jest zauważalne i czy po najechaniu tekst jest jasny.
- [ ] Najważniejsze, ale nie przez ciebie: nowa osoba na czystej przeglądarce (kolega z 0.97.20 się nie liczy: grał już wcześniej). Czy po podpowiedziach rozumie drzwi, kapliczkę, wymianę i augmenty.

### 0.97.17 – pomiar klatek w logu
- [ ] Kolega (Radeon R9 200, Firefox, 3440×1440): czy czuł przycięcia przy Kilnie i Thornmother (log: 106 klatek > 50 ms)? Maciej zapyta przy następnej grze.
- [ ] Do porównania z liczbami: czy gdzieś *czułeś* przycięcie (która komnata / boss / moment)? Grałeś w pełnym ekranie czy w oknie? Jaki masz monitor (Hz)?

### 0.97.16 – build C: pasywki, wymiana z augmentami, cienka pula
- [ ] Czy linia „Keeps 2 augments: …” na karcie wymiany jest czytelna (w logu 1 wymiana z augmentem).
- [ ] Odczucie: czy pasywki po cięciu nadal dają poczucie budowania mocy? (log: 9 z 11 boonów na Epic, więc liczbowo prawie nie osłabły)
- [ ] Czy zauważyłeś, że odrzucony boon znika na kilka ofert, i czy kiedyś zabrakło ci go w złym momencie.

### 0.97.15 – nazwa jakości na karcie
- [ ] Nazwa jakości pod tytułem (np. „Rare · Rime · Passive”, kolor jak ramka): czytelna? Common prawie nie odróżnia się od szarego podpisu (taki sam kolor jak biała ramka): przeszkadza?

### 0.97.14 – opisy boonów
- [ ] Czy opisy są jasne bez słowa „hit” (np. Hoarfrost „Special slows foes by 40% for 4 s”, Surge, Thermal Shock, Frozen Heart)? Któryś nadal myli?
- [ ] Featherlight w sekundach (+0.1 s untouchable) zamiast procentów: zrozumiałe?

### 0.97.13 – karty po uporządkowaniu
- [ ] Jakość tylko na ramce (gruba, z poświatą i cieniem): czytelna na pierwszy rzut oka? Ikona w kolorze rodziny: pomaga czy myli?
- [ ] Pogrubione liczby i słowa kluczowe w opisach: łatwiej się czyta?
- [ ] Najwyżej jedna karta REPLACES w ofercie: czy oferty są teraz ciekawsze.

### 0.97.12 – ikony na kartach
- [ ] Mysz z podświetlonym przyciskiem (atak / specjal) i spacja (dash) w lewym górnym rogu: czytelne? Podwójna strzałka (ulepszenie) i ogniwo (para do combo) w prawym: zauważalne?
- [ ] Nowa ikona combo (ogniwa łańcucha) zamiast dwóch kółek.
- [ ] Box HUD przy Bloodrush już nie skacze.

### 0.97.11 – karta wymiany
- [ ] Czy karta REPLACES (stos z kartą starego boona za nią) od razu różni się od augmentu i ulepszenia; czy nadal da się ją wybrać „z rozpędu”.

### 0.97.08 – gniazda boonów
- [ ] Karta REPLACES: czy od razu widać, co wylatuje i z jaką rzadkością; czy wymiana jest prawdziwym wyborem, a nie oczywistością.
- [ ] Czy po 2–3 biomach masz poczucie „mojego buildu” (3 gniazda + pasywki), czy raczej garść przypadkowych pasywek.
- [ ] Nowe boony: Hoarfrost (specjal spowalnia), Updraft (specjal oddaje dasha + szybkość), Reaping (dobicie specjalem leczy), Soul Drain (dash wysysa). Który jest martwy, który za mocny?
- [ ] Trudność: bot gra o 25–35% dłużej; czy dla ciebie gra zrobiła się wyraźnie trudniejsza (bossowie 3–4, King), czy nadal za łatwo.
- [ ] Ogień: czy nadal w każdym runie, czy teraz trzeba za niego oddać gniazda.

### 0.97.05 – górny korzeń odsunięty
- [ ] Górny korzeń w obu układach (lewo-góra, prawo-góra) widoczny obok głowy Thornmother, niezależnie od tego, w którą stronę się pochyla.

### 0.97.04 – Thornmother przebudowana
- [ ] Odpowiedź ciętego korzenia (wachlarz linii do ściany): fair dla miecza i dla łuku/kosturu? (w 2 runach 0.97.04 nie trafiła ani razu)
- [ ] Wyrwana (6 s ×2): czy to dobre okno; czy kończysz F1 w pierwszym oknie (spodziewam się, że tak), czy widzisz drugi układ korzeni.
- [ ] F2: Strąki – czy tarcza wzrostu jest czytelna, czy wybór „strąki czy boss” jest prawdziwy, czy ktoś wpadł na to, żeby jej korzeniami kruszyć strąki. Bicz: czy klin wystarcza jako ostrzeżenie.
- [ ] F3: czy 4 płatki w 8 s to dobry test DPS (bot zbija je zwykle); fala pyłku: czy dash w falę jest czytelny i fair (okno ok. 0.10–0.15 s), czy pojedyncza fala to za mała kara.
- [ ] Wygląd z boku: chód na korzeniach, bicz (ramię w górze przy głowie), przewrócona Thornmother, złote serce przy ładowaniu, korzeń-kotwica, strąk, płatki.

### 0.97.03 – Kiln po playteście
- [ ] Plecy: czy teraz widać, gdzie bić (niebieski wycinek na podłodze, niebieskie liczby trafień, pasek PRESSURE + VALVES: ITS BACK) i czy obchodzenie jest celowe.
- [ ] Palacze (naprawieni): czy ich widać, czy są priorytetem, czy F2 nie jest za długa.
- [ ] Lawa w F3 proporcjonalnie do sali.

### 0.97.02 – nadal otwarte
- [ ] Wydech (kara za stanie za plecami po 1.4 s): czytelny? nie za częsty? (łukiem trafił raz za 24)
- [ ] Dech pieca: czy klin z kierunkiem omiatania wystarcza.
- [ ] F3: czy dystansowe bronie nie są za mocno karane (po zmianie proporcji lawy).
- [ ] Wygląd: koło z manometrem na barku, Palacz.

### 0.97.01 – nadal otwarte
- [ ] Czytelność w F2–F3: czy nie jest za dużo czerwieni naraz (bez uwag w 0.97.01, do potwierdzenia przy kolejnych runach).
- [ ] Wygląd Kinga z boku (szkielet rycerza): brak uwag, nie oceniany wprost.

### 0.96 – Staff (kostur maga), ilustracje broni w hubie
- [ ] Ładunek (Charge, 12 trafień do pełna) i runa: czy opóźnienie 0.75 s daje trafiać ruchome cele, czy wrogowie za łatwo wychodzą; czy pełna runa (68, promień 102, przerywa zamachy) jest warta czekania, czy lepiej rzucać od razu.
- [ ] Czytelność: fioletowa runa nie myli się z czerwonymi / pomarańczowymi okręgami wrogów; podgląd miejsca runy przy kursorze (przerywany okrąg): pomaga czy przeszkadza.
- [ ] Bulwark: runa przechodzi przez tarczę z każdej strony, pełna przełamuje osłonę. Za łatwo?
- [ ] Boony z kosturem: Searing Edge / Static Strike / Frostbite działają na każdy pocisk (3 na serię), Cinder Burst / Surge / Overcharge na runę. Shockwave nie jest oferowany (kostur nie ma ciężkiego ataku).
- [ ] Wygląd kostura z boku (w spoczynku, przy strzelaniu, przy rzucaniu runy).
- [ ] Nowe ilustracje Blade / Bow / Staff na kartach w hubie.

### 0.95 – augmenty wszystkich rodzin, osobne tiki podpalenia
Testowane równolegle z pracą nad kosturem maga (decyzja Maćka); wnioski z eksportów logu.
- [ ] Osobne liczby stosów podpalenia (kolor źródła, rozsunięte na boki): czy czytelne w tłumie, czy za dużo cyferek.
- [ ] Które augmenty bierzesz, a których nigdy (41; log: `boon/augment:A`). Podejrzani o „za mocne”: Glacier Skin, Chill Aura, Phase Step, Sunder (na Kilnie), Spark Gap + Static Strike.
- [ ] Efekty bez osobnej grafiki: czy wiadomo, kiedy działają Windrunner (zielone iskry przy gotowości), Lightfoot, Rhythm, Tailwind, Adrenaline, Mend.
- [ ] Czy 25% na augment to dobra częstotliwość.

### 0.94 – nadal otwarte
- [ ] Augmenty: czy to prawdziwy wybór zamiast nowego boona (wstępnie tak, rozstrzygną logi).
- [ ] Które augmenty Ember bierzesz, a których nigdy (rozstrzygną logi).

### 0.90 – nadal otwarte
- [ ] Nowe modele z boku (Thrall, Bulwark, Sporecap, Vinelasher): Maciej odłożył ocenę (poprawki np. przy biomie 4).

### 0.87 – nadal otwarte
- [ ] 2 profile czy więcej kierunków.

### 0.83 – widok z boku (prototyp)
- [ ] Czytelność w walce: czy widać, w którą stronę celujesz i kiedy Husk/Stalker atakuje (głowy wystają ponad hitbox, hitboxy bez zmian).
- [ ] Czy coś się dziwnie odwraca (lewo/prawo) przy celowaniu pionowo w górę/dół.

### 0.82 – ekonomia, ulepszanie boonów, warianty wrogów
- [ ] Save resetuje się (wersja 3). Tempo zakupów: ulepszenia razem 3710, boss ×1.35 na niesionych.
- [ ] Ulepszenia boonów (karta UPGRADE, 30% na wybór): czy są ciekawym wyborem, czy wypierają nowe boony.
- [ ] Nowa podpowiedź boonów łączonych („Pairs with your … · … can appear in later offers”): czy jest jasna.
- [ ] Boony łączone rzadsze (25%): czy nadal się pojawiają (cel: ok. 2–3 na run).
- [ ] Wzmocnione: Searing Edge (9/s), Kindled Spirit (+25%), Last Stand (<35% HP, +40%), Vitality (+40): czy zaczynasz je brać.
- [ ] Warianty wrogów z krypty w Cinderworks/Rootbound: czy kolory i detale wystarczą, czy potrzeba innych zachowań.

### 0.81 – The Thornmother + poprawki
- [ ] Vinelasher po nerfie (zasięg 270, przyciąganie ok. 135 px).
- [ ] Czy biom 3 nadal „wszystko skacze naraz” (budżet niższy, max 2 Stalkery atakują naraz, max 2 strzelających w komnatach 1–2), zwłaszcza na wolniejszym buildzie.
- [ ] Przeszkody w Rootbound: czy teraz dobrze widoczne.

### 0.80 – Rootbound Vault (biom 3, bez bossa)
- [ ] Trudność biomu 3 (HP ×1.6, obrażenia ×1.35) na buildzie bez szybkości/dasha.

### 0.72 – ekonomia
- [ ] Czy kapliczka w Threshold i jej zasady są czytelne bez tłumaczenia?
- [ ] Komunikat o resecie save'a przy pierwszym uruchomieniu.

### 0.70–0.71 – boony łączone, UI
- [ ] Czy któryś jest za mocny (podejrzani: Funeral Pyre, Thermal Shock z łukiem).
- [ ] Czy podpowiedź „Unlocks combo” i złota wstęga są czytelne.
- [ ] Pochodnie we wnękach (krypta): czy teraz wyglądają na część muru.

### 0.66 – Kiln
- [ ] Czy nadal trudno przejść go bez obrażeń, i od czego obrywasz (log).
- [ ] Czy pancerz ×0.5 (szare liczby) nie jest „gąbczasty”, czy okno rdzenia (3 s, ×2) jest czytelne.

### Ogólne
- [ ] Opinia „boony za mocne w kryptach” (na świeżym save krypta nie wyglądała na łatwą; potrzeba więcej logów).
- [ ] Warden: skok (34 obrażeń) to największe trafienie w krypcie; czy fair.

## Sprawdzone

- Bench Michała na pełnym ekranie 2560×1440, zintegrowany Radeon: JS p95 32.5–44 ms w każdej scenie, przy 1920×911 9–15.5 ms. Przyczyna #61 u niego: integra przy 1440p (Chrome nie używa RTX 3070).
- `chrome://gpu` u Michała: Canvas „Hardware accelerated” (także Rasterization, Compositing, WebGL). Hipoteza „canvas rysowany programowo” odpada (#61).
- Bench z komputera Michała (0.97.39, okno 1920×911, 145 Hz): 130–143 FPS, JS p95 w salach bossów 9–11 ms, a w jego runach przy 2560×1271 było 32–41 ms. Bench był puszczony w tle, więc to nie są jego warunki gry. Podejrzana rozdzielczość, czeka na powtórkę w oknie do gry (#61).
- 0.97.43 pełny ekran na MacBooku (Chrome): F i przełącznik działają; Esc tylko wychodził z pełnego ekranu bez pauzy (Maciej chciał pauzy: 0.97.44).
- Pakt 8 (log Michała, Staff · Glyphs): wygrany w 1. podejściu, 17:38, 274 obrażeń; modyfikatory komnat nie bolą, bramka Paktu 8 nie stawia oporu (#104).
- 0.97.30 ceny Kuźni (log Michała, 3 pełne runy): wydaje do ostatniego Odłamka (390 na run: 4 zakupy, ok. 1.3 na Threshold), najczęściej augment i boon, reroll jako reszta, nigdy Mend / Whetstone. Zostaje zawsze 112 = przychód biomu 4 (#106). Oszczędzania na Kinga nie było.
- 0.97.29 tempo huba (log Michała): wszystko bez bramek + Augury po 5 runach (3 dalej niż Warden). Za szybko względem celu 5–8 runów na cały hub, jeśli bramki Paktu nic nie bronią (#104, #107).
- 0.97.27 wygląd zabarwienia: Maciej „jest elegancko” (dokładne zabarwienie jak w 0.97.24).
- 0.97.27 bench pełny (RTX 4080, 1440p, 238 Hz) vs 0.97.26: dokładne zabarwienie kosztuje na dużych ciałach: Kiln JS p95 1.5 → 11 ms, średnio 210 → 185 FPS, najgorsza sekunda 166 → 128; dwór JS p95 6 → 10, najgorsza sekunda 169 → 138; Frost crowd (9 zamrożonych małych) JS p95 2; King, Warden, Vault bez zmian. Nadal 0 klatek > 25 ms. Plik `playtests/2026-10-14-maciej-lab2.json`.
- 0.97.26 bench pełny (RTX 4080, 2560×1440, 238 Hz, bez limitu, wersja z zabarwieniem z obrysu): wszystkie 6 scen 210–237 FPS, p95 4.5–8.5 ms, p99 8.5–13 ms, max 16.7–20.9 ms, 0 klatek > 25 ms, JS p95 ≤ 6 ms. Na tej karcie w benchu nie ma przycięć; skoki JS 33–41 ms z Kinga w 0.97.23 (gra człowieka) się nie powtórzyły.
- 0.97.25 zabarwienie z obrysu: Maciej: „wygląda bardzo źle, widoczne piksele na krawędziach modeli”. Cofnięte w 0.97.27.
- 0.97.22 karta REPLACES 50% (playtest 2026-10-14 na 0.97.23, Pakt 0, każda broń): Maciej: wymian za mało, kiedy gniazdo ma nie ten boon; wstrzymywał wybór boona do gniazda, czekając na właściwy (log: miecz Dash pusty do 11. komnaty, kostur Special do 16.). Karty wstrzymane 35 razy, pokazane 25, wzięte 3. Wcześniejszy wniosek „wymiany są martwe” dotyczył gniazd z boonem, wokół którego budował.
- 0.97.22 ulepszenia tylko do Rare: Maciej „nie jest fanem”; woli mniejszą szansę na Rare → Epic niż jej brak. Na koniec Epic 1 / 2 / 3, Rare 9 / 8 / 7.
- 0.97.22 trudność: „znacznie trudniej, ale da się przejść bez ulepszeń, zgodnie z oczekiwaniami”. Log: miecz wyraźnie trudniej (21:35, 642 obrażeń, Vault do 50 HP), łuk i kostur szybciej i z podobnymi lub mniejszymi obrażeniami niż w 0.97.20 (n = 1 na broń).
- 0.97.22 eksport: linia „REPLACES held back” działa (14 / 12 / 9 na run).
- 0.97.16 wymiana z augmentami (logi 0.97.20, 3 runy Maćka + kolega): 3 z 46 kart REPLACES wzięte (6.5%, wcześniej 4%), raz z augmentem; kolega 0 z 12. Przeniesienie augmentów nie zmieniło zachowania: patrz PLAYTESTS.
- 0.97.16 koniec runu (te same logi): uzupełnienia wzięte 17 z 38 (45%), więc to wybór, a nie „bierz, bo jest”. Ale głównie ulepszenia: 7 na run, 9 z 11 boonów na Epic (miecz, łuk).
- 0.97.16 max HP / Bloodletting: max HP na Kingu 125–173 (wcześniej 175–289); leczenie w runie 179–415 HP (kolega 974 w 49 min).
- 0.97.16 cooldown: działa (Last Stand / Vitality siedziały po 2–3 razy), ale nadal są najczęściej pokazywane.
- 0.97.18 reset: pierwszy run Maćka na 0.97.20 bez ulepszeń, łuk dopiero po zakupie Arsenal: save wyzerowany, log zachował stare runy.
- 0.97.17 pomiar klatek: działa w Chrome i Firefoksie (otwarte: czy kolega czuł przycięcia, Maciej zapyta). Maciej (RTX 4080) ok. 233 FPS bez przycięć; kolega (Radeon R9 200, Firefox, 3440×1440) 106 klatek > 50 ms, głównie Kiln i Thornmother (KNOWN_ISSUES #61).
- 0.97.04 fala pyłku (łuk 0.97.10, 3 z 4 fal trafiły, 105): Maciej: łukiem trudno wytimować dash, na początku wyglądała na nieuniknioną; zostaje bez zmian.
- 0.97.10 Skip (logi łuk / kostur 0.97.10, miecz 0.97.13): użyty 3 razy, tylko w ofertach z 2–3 wymianami; po limicie 1 wymiany (0.97.13) ani razu. Nie kusi, działa jako wyjście awaryjne.
- 0.97.13 limit wymian (log miecza): najwyżej 1 karta REPLACES na ofertę, śr. 0.59. Mechanicznie działa; martwe karty przeszły jednak na powtarzające się pasywki (Vitality 10 / 22 ofert): patrz PLAYTESTS.
- 0.97.09 Codex (filtry, jedno zdanie z liczbami rzadkości): Maciej „eleganckie”.
- 0.97.07 (run kosturem, wygrana): wszystko wyglądało i działało jak wcześniej, bez problemów. 0.97.06 log 2: eksport z nowymi polami działa (sprawdzone na tym runie, `tools/logsum.py`).
- 0.83 / 0.87 widok z boku czy z góry, przełącznik na stałe: rozstrzygnięte. Z boku domyślnie od 0.97, widok z góry usunięty w 0.97.07 (Maciej, 0.97.04 i 2026-10-10).
- 0.97.04 (2 wygrane, miecz i łuk): w F1 od razu wiadomo, że chodzi o korzenie; górny środkowy korzeń zasłaniała jej głowa (odsunięty w 0.97.05). Design faz „bardzo fajny”. Czas 41 / 39 s, poniżej celu 51–62 s; obrażenia 0 / 66 (tylko wachlarz korzeni). Krzywa trudności w czasie się nie zgadza (Kiln 30–31 s najkrótszy): balans 0.98.
- 0.81 Thornmother (zakopanie, BLOOM OPEN): nieaktualne – boss przebudowany w 0.97.04 (Maciej po 0.97.01: „wieżyczka”, 0–56 obrażeń, 51–62 s). Linie korzeni zostały (bez skarg na czytelność).
- 0.97.02 (3 runy do Kilna, każda broń): redesign „wyszedł na dobre”, fazy bardziej zróżnicowane. Plecy nieczytelne (bonus tylko przypadkiem), Palaczy nie było widać (błąd: licznik w bezczynności), lawa ma zalewać proporcjonalnie: wszystko poprawione w 0.97.03. Czas 41–58 s, czyli jak stary Kiln (średnio 50 s); obrażenia 0 / 53 / 0. HP zatrzymywane na progu fazy odrzucone przed playtestem (Maciej).
- 0.97.01 (3 runy, świeży save): King „mega fun to play”, design „10/10”. Miecz zginął na nim (55% HP bossa), łuk 1:25 i kostur 0:57 wygrały; riposta to główne źródło obrażeń, czyli garda działa. Długość walki poniżej celu 2 min: do balansu 0.98, ostrożnie. Bossowie biomów 2–3 do przerobienia później (Maciej).
- 0.97.00 (3 wygrane, każda broń, świeży save): biom „totalnie odrębny”, klimat do potwierdzenia, na razie bez zastrzeżeń; za łatwo i za mało wrogów (przy obecnym skalowaniu skraca run, balans 0.98.x); garda / lancer / adept nie do ocenienia, bo giną za szybko; promienie słońca pomijalne, ale „git” jako kolejna mechanika do unikania; Champion pewnie za łatwy (10.9–26 s); kolumny z boku OK.
- 0.96 (1 run, wygrana): kostur „mega fun to play”. Siła: „totalnie OP” (bossowie ok. 2× szybciej niż w poprzednich wygranych, ale z Might 5); balansu nie ruszamy do biomu 4 (Maciej: wszystkie 3 bronie z boonami są OP). Pozostałe punkty 0.96 nadal otwarte.
- 0.94: stosy podpalenia czuć („jest git”). Wybuch Flare Step nie myli się z atakiem wroga (sprawdzone tylko na 1. bossie w god mode). 30% na augment to za dużo: od 0.95 25%. Liczby stosów mają tikać osobno, nie jedną sumą (0.95).
- 0.93: Hexer (miękki, falujący kaptur + szata z płyt) „elegancko”. Widok z boku Bonecallera, Hexera i Swarmera zaakceptowany.
- 0.92: Hexer „znacznie lepszy”, ale kaptur sztywny, a szata z gwiaździstych warstw zrobiła szeroki stożek; szata ma być z wcześniejszej wersji (0.93).
- 0.91: Bonecaller (łuk do celu, prosta linia) „elegancki”; drzwi OK; kaptur Hexera wyglądał jeszcze gorzej, ma wrócić charakter z góry (0.92).
- 0.90: miecz bez problemu; boony przy prawej krawędzi OK; podpalenie/zamrożenie „znacznie lepiej”; drzwi bossa mają być na środku (0.91); kaptur Hexera wyglądał jak kask (0.91); linia celowania Bonecallera była krzywa (0.91: łuk obraca się do celu); drzwi węższe OK, ale były niższe i próg jak parapet (0.91).
- 0.89: cięcia OK, ale miecz czasem wychodził zza postaci / dziwny chwyt (poprawione w 0.90). Bełt OK. Linia celowania z boku: dwie linie były mylące (jedna od 0.90). Nowy spawn OK. Skala gracza i reszta zmian OK; boony mają być przy prawej krawędzi (0.90).
- 0.88: okręgi czytelne; Bonecaller „znacznie lepiej”; Hexer do wyprostowania (nowy model w 0.90); drzwi wystawały poza mur jak okno (węższe w 0.90); HP kątem oka OK, na dash nie patrzy (krótki cooldown); klik poza ramką boonów może atakować (zostaje).
- 0.87: Swarmer „elegancki” (zostaje). Bonecaller: twarz wyglądała na doklejoną, miał być wyprostowany jak łucznik. Hexer: charakter OK, ale ma stać pod ok. 45° i pochylać się tylko w locie (oba poprawione w 0.88).
- 0.86 (pełny biom 1 z boku): całość „bardzo się podoba”. Bonecaller i Hexer stracili groźny charakter, Swarmer za wysoki i z innymi nogami niż z góry (poprawione w 0.87). Paski HP / statusy / warianty bez uwag.
- 0.85: kierunek widoku z boku wstępnie OK; boss z boku „wygląda znacznie lepiej”. Następny krok (Maciej): cały biom 1 z boku, żeby ocenić całość w grze (0.86).
- 0.84 (Codex): otwiera się, niczego nie brakuje; podgląd na żywo i zapis PNG działają. Opisów Maciej nie weryfikował (na razie przyjęte). Najbardziej „kwadratowe”: Brute, Elite Brute, Flarecaster i wszyscy bossowie (z góry to w praktyce okręgi z doczepionymi elementami); animacje w walce zbyt proste (np. zamach Wardena: poza stoi przez większość zamachu, cios w 1–2 klatkach).

- 0.81 (log): ekonomia 2460 za tania – wygrana daje 730–760 Emberów (ok. 3 wygrane do maksa). Zmienione w 0.82.
- 0.81 (log): „bankować czy ryzykować” to prawdziwa decyzja – mieczem bankował oba razy, łukiem ani razu.
- 0.81 (log): Kiln łukiem 0:46, mieczem 1:14; Thornmother 0:57 / 1:24. Łuk szybszy, bez zmian na razie.

- 0.81 (log, wygrana na świeżym save): pełny run 18/18 w 13:57 (biomy 4:12 / 4:25 / 5:20).
- 0.81: czasy bossów Warden 1:21, Kiln 1:14, Thornmother 1:24 – wszystkie w celu ok. 1:20. Kiln zadał 19 (vent) + 13 (flare Thralla).
- 0.81: boony łączone zaproponowane 4×, wzięte 4× (Funeral Pyre już w krypcie). Pojawiają się, ale nie są wyborem – zawsze brane.

- 0.80: biom 3 wygląda inaczej i ma własny klimat. Sporecap i Stalker OK. Vinelasher: przyciąganie za mocne (znerfione w 0.81). Wrażenie „wszystko naraz” na buildzie pod szybkość/dash (złagodzone w 0.81). Przeszkody słabo widoczne (rozjaśnione w 0.81).

- 0.69: ekran tytułowy wypełnia pokój, utility na dolnym murze (Maciej: „zauważalnie lepiej”).
