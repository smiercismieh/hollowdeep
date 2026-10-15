# Playtesty Maćka (skrót)

Nowe wyniki dopisuj na górze.
Surowe eksporty logów (od 0.97.20): folder `playtests/` w folderze projektu. Czytać przez `python tools/logsum.py playtests/<plik>.json`.

| Wersja | Broń / meta | Wynik | Czas | Bossowie | Uwagi |
|---|---|---|---|---|---|
| 0.97.39 (Michał, Lab: bench pełny, pełny ekran) | bot god mode, 10 scen | 10 scen | ok. 8 min | wszystkie sceny benchu | Ten sam laptop i Chrome, karta nadal zintegrowany Radeon (RTX 3070 nieużywany), **2560×1440** pełny ekran, ekran 144 Hz. Każda scena: JS p95 32.5–44 ms, 70–81 FPS, 200–850 klatek > 25 ms na scenę. Przy 1920×911 te same sceny: JS p95 9–15.5 ms, 130–143 FPS. Plik `playtests/2026-10-15-michal-lab2.json`. |
| 0.97.39 (Michał, Lab: bench pełny + King z buildu runu) | bot god mode, 10 scen; King: Staff (baza, nie Glyphs) z 15 boonami runu Pakt 8, Pakt 8, 100% HP | 10 scen; King wygrany | bench ok. 8 min; King 1:35 | wszystkie sceny benchu | Ten sam Radeon (Ryzen, 0x1638), Chrome 155, ale okno **1920×911** (wcześniej 2560×1271), ekran 145 Hz. Bench: 130–143 FPS, JS p95 9–15.5 ms (sale bossów 9–11), 0–7 klatek > 25 ms na scenę, 0 > 50 ms. Długie klatki to 20.7 / 27.7 ms = 3–4 odświeżenia przy JS 1.5–2 ms (kompozytor, nie kod gry). King w Labie (człowiek): JS p95 8 ms, w jego prawdziwych runach z tym samym bossem 32–38.5 ms. Pierwsze wejście bossa w sesji: 48 ms (King), wcześniej przy 2560×1271 125–139 ms (Warden). King: 251 obrażeń z 296, najniżej 45 HP. Plik `playtests/2026-10-15-michal-lab.json`. |
| 0.97.41 (Lab, bench pełny, MacBook) | bot god mode, 10 scen | 10 scen | ok. 8 min | wszystkie sceny benchu | Apple M1 Pro, Chrome 154, 3024×1566 (dpr 2), 120 Hz, bez limitu: 115–120 FPS, p95 9.4–10 ms, JS p95 6–9 ms. Przycięcia 150–270 ms tylko na początku: Warden 10, Kiln 5, Thornmother 2, King 2 (głównie wejście bossa w pierwszych 0.5 s), od sceny lords3w zero klatek > 25 ms. To rozgrzewka (pierwsze użycie rysowania), nie stały koszt. Plik `playtests/2026-10-15-maciej-lab-macbook.json`. |
| 0.97.39 (Michał) | **Staff · Glyphs**, **Pakt 8** (Hard Hits 2, Relentless 2, Horde 3, Drought 1); hub prawie cały | **wygrana 24/24** (1. podejście), rekord | 17:38 | Warden 1:23, Kiln 0:44, Thornmother 0:46, King 0:58 | Obrażenia 274 (komnaty 117, Warden i Thornmother 0, King 105). Szybciej niż Pakt 2 (18:57) i Pakt 0 (21:47). Glify: 193 postawione, 173 wybuchy. Embery 1944 ×1.8 (+1555 z Paktu, ok. 3 500 do banku). Kuźnia: 2× augment, reroll, whetstone. Rekord zapisał się tylko w `bestV` (Glyphs), więc hub pokazywał „Pakt 2” (naprawione w 0.97.41). Plik `playtests/2026-10-15-michal-2.json`. |
| 0.97.39 (Michał) | **Staff**, **Pakt 2 (Horde 2)**; Vigor 3, Might 3, Swiftness 1, Quick Dash 2, Fortune 2, Second Chance, Shard Purse 2, Arsenal, Sorcery | **wygrana 24/24**, rekord | 18:57 | Warden 0:51, Kiln 1:00, Thornmother 0:54, King 1:11 | Obrażenia 261 (komnaty 55, biomy 1–2: 0). 499 zabójstw (Pakt 0 kosturem: 422). Embery 2267 (+453 z Paktu). Kuźnia: 2× augment, boon, reroll; zostało 112 Odłamków (cały przychód biomu 4). Glyphs odblokowane. |
| 0.97.39 (Michał) | **Staff**, Pakt 0; Vigor 3, Might 3, Swiftness 1, Quick Dash 1, Fortune 1, Sorcery | **wygrana 24/24** | 21:47 | Warden 1:06, Kiln 1:12, Thornmother 1:46, King 3:15 | Obrażenia 397 (komnaty 66). Embery 1652. Kuźnia: boon, temper, augment, reroll (390 Odłamków co do jednego). 11 augmentów, Epic 1. |
| 0.97.39 (Michał) | **Blade**, Might 1 | śmierć, **King** (bossowi zostało 52%) | 25:06 | Warden 1:14, Kiln 1:33, Thornmother 2:05, King 1:46 (śmierć) | King: seria 206 z 235. Obrażenia 885. Embery 1348 (1239 zabezpieczone w kapliczkach): śmierć na Kingu dała 82% tego, co wygrana kosturem. Kuźnia: temper, augment, reroll, boon. |
| 0.97.39 (Michał) | **Blade**, 2 runy (świeży save, potem Might 1) | 2× śmierć, **Warden** (19%, 12%) | 4:45, 6:24 | Warden 0:55, 2:01 | Dobił sweep (56 / 90). Odłamki 80, nic nie kupione (Kuźnia dopiero w Threshold). |
| 0.97.39 (Michał) | **Weekly 2026-W42**: Bow, Pakt 9 (Hard Hits 2, Relentless 2, Anointed 2, Deadline 1) | porzucony po 20 s (1. komnata) | 0:20 | – | Powód nieznany (do zapytania). |
| 0.97.27 (Lab, bench pełny) | bot god mode, jak 0.97.26 + scena Frost crowd | 7 scen | ok. 5.5 min | jak 0.97.26 | Dokładne zabarwienie z powrotem: Kiln JS p95 1.5 → 11 ms, 210 → 185 FPS, najgorsza sekunda 166 → 128; dwór JS p95 6 → 10, 228 → 208 FPS; Frost crowd (do 9 zamrożonych) 228 FPS, JS p95 2; reszta bez zmian; 0 klatek > 25 ms. Koszt rośnie z wielkością ciała, nie z liczbą wrogów. Wygląd: „elegancko”. Plik `playtests/2026-10-14-maciej-lab2.json`. |
| 0.97.26 (Lab, bench pełny) | bot god mode, Staff mróz / ogień, Blade ogień | 6 scen | ok. 5 min | Warden, Kiln, Thornmother, King, dwór Horde III + Anointed II, Vault Horde III | RTX 4080, 2560×1440, 238 Hz, bez limitu: 210–237 FPS, p95 4.5–8.5 ms, max ≤ 20.9 ms, 0 klatek > 25 ms, JS p95 ≤ 6 ms. Zabarwienie z obrysu (0.97.25), które Maciej odrzucił wizualnie; porównanie z dokładnym zabarwieniem w 0.97.27. Plik `playtests/2026-10-14-maciej-lab.json`. |
| 0.97.23 (Pakt 0) | **Staff**; Arsenal, Sorcery | **wygrana 24/24** | 14:59 | Warden 1:14, Kiln 1:16, Thornmother 1:06, King 1:54 | Obrażenia 144 (King 31). 13 boonów, Epic 3, augmenty 8. Special pusty do 16. komnaty. Wymiany 1 z 10 (Static Strike → Searing Edge Epic z augmentem), 9 wstrzymanych. King: 3 klatki 25–37 ms, JS do 40.7 ms, najgorsza sekunda 123 FPS. |
| 0.97.23 (Pakt 0) | **Bow**; Arsenal, Sorcery | **wygrana 24/24** | 15:23 | Warden 1:27, Kiln 0:52, Thornmother 1:07, King 1:31 | Obrażenia 84 (King 0). 14 boonów, augmenty 9. Wymiany 2 z 11, 12 wstrzymanych. Leczenie 84. King: najgorsza sekunda 145 FPS, JS do 33 ms. |
| 0.97.23 (Pakt 0) | **Blade**; Arsenal, Sorcery (bez ulepszeń mocy) | **wygrana 24/24** | 21:35 | Warden 1:18, Kiln 1:28, Thornmother 1:42, King 3:31 | Obrażenia 642 (Vault 202 + Thornmother 96, najniższe HP 50). Dash pusty do 11. komnaty (czekał na właściwy). Wymiany 0 z 4, 14 wstrzymanych. Leczenie 739, max HP 254. King: JS do 32.6 ms, najgorsza sekunda 130 FPS. |
| 0.97.20 (kolega 2) | **Staff**; Might 5, Vigor 2, Arsenal, Sorcery i inne (kupione za 1. wygraną) | **wygrana 24/24** (3. run) | 15:40 | Warden 0:47, Kiln 1:05, Thornmother 1:33, King 2:05 | Obrażenia 225, King 62. 11 boonów. Wymiany 2 z 12. Chrome, RTX 4070, 144 Hz, okno 3440×1311: King 8 klatek > 50 ms (max 201 ms), najgorsza sekunda 71 FPS. |
| 0.97.20 (kolega 2) | **Blade**; Might 2, Vigor 2, Swiftness 1 | **wygrana 24/24** (2. run) | 16:19 | Warden 0:50, Kiln 1:00, Thornmother 0:54, King 3:04 | Obrażenia 909, King 270 (riposta 124, seria 117). Max HP 235, leczenie 825. Wymiany 1 z 11, uzupełnienia 4 z 7. King: 8 klatek > 50 ms (max 139 ms), najgorsza sekunda 63 FPS; skarżył się na freezy na Kingu. |
| 0.97.20 (kolega 2) | **Blade**, świeży save | śmierć, **Kiln** (bossowi zostało 43%) | 8:16 | Warden 1:12, Kiln 0:56 (śmierć) | Pierwszy run. Kiln: wydech 48 (dobił), Palacz 17. 8 boonów, wymiany 2 z 6. |
| 0.97.20 (kolega) | **Blade**, świeży save | **wygrana 24/24** (drugi run na tym save) | 49:10 (w tym ok. 17 min AFK w Threshold po Wardenie) | Warden 1:15, Kiln 1:34, Thornmother 1:42, **King 6:28** | Grał już wcześniej (0.97.03), więc podpowiedzi niczego mu nie tłumaczyły. Obrażenia 859: Thornmother 146 (fala pyłku 2×31), Champion 80 (108 s), King 163 (riposta, seria, wypad, obrót). Ślad ognia 33% zadanych obrażeń, 324 dashe na Kingu. 13 boonów, 0 wymian z 12 pokazanych, uzupełnienia 4 z 13. Leczenie 974. Stary GPU (Radeon R9 200, Firefox, 3440×1440): 106 klatek > 50 ms, głównie Kiln i Thornmother. |
| 0.97.20 (kolega) | **Blade**, świeży save | śmierć, **Warden** (bossowi zostało 6%) | 5:12 | Warden 1:19 (śmierć) | Pierwszy run na świeżym save. Warden: skok 34 + cios 30. 5 boonów, 1 wymiana (Soul Drain → Blazing Wake). |
| 0.97.20 | **Staff**; Arsenal, Sorcery (świeży save od 0.97.18) | **wygrana 24/24** | 17:02 | Warden 0:57, Kiln 0:50, Thornmother 1:22, King 2:13 | Obrażenia 106 (najmniej od gniazd), King 0. 13 boonów (6 Rare, 2 Epic). Ulepszeń wziętych 7 (3 z uzupełnienia), augmentów 4. Wymiany 1 z 15. Max HP na Kingu 173. |
| 0.97.20 | **Bow**; Arsenal | **wygrana 24/24** | 18:02 | Warden 1:13, Kiln 0:50, Thornmother 1:50, King 2:16 | Obrażenia 203, King 58. 14 boonów, **9 z 11 (bez combo) na Epic**, 7 Epic z ulepszeń. Wymiany 0 z 17. Uzupełnienia 6 z 11 wziętych. Max HP na Kingu 150. |
| 0.97.20 | **Blade**, 0 ulepszeń (świeży save) | **wygrana 24/24** | 15:54 | Warden 0:48, Kiln 1:13, Thornmother 0:56, King 2:21 | Obrażenia 504 (Warden 94, King 117). 14 boonów, **9 z 11 na Epic**. Wymiany 2 z 14 (raz z przeniesionym augmentem: Reaping → Cinder Burst). Uzupełnienia 5 z 15. Max HP 125 (bez Vitality). Leczenie 415. |
| 0.97.13 | **Blade**; Arsenal, Sorcery | **wygrana 24/24** | 20:56 | Warden 1:32, Kiln 1:33, Thornmother 1:19, King 3:06 | Obrażenia 649 w całym runie (najwięcej od gniazd), najniższe HP 33 (krypta; Warden 40). Kiln 98 (wydech 2×19, zalanie 27). King 159 (riposta 4×29). 12 boonów: gniazda Gale Force / Cinder Burst / Blazing Wake, 7 pasywek, 2 combo. Podpalenie 16% zadanych obrażeń. Najwyżej 1 karta REPLACES (śr. 0.59), 1 z 13 wzięta, 0 Skipów. Vitality w 10 z 22 ofert, 0 razy wzięta; Last Stand 5 / 0. |
| 0.97.10 | **Staff**; Arsenal, Sorcery | **wygrana 24/24** | 18:24 | Warden 1:01, Kiln 1:16, Thornmother 1:34, King 2:32 | Obrażenia 178, biom 4 i Champion 0, King 29 (1 riposta). Max HP 289 na Kingu. 13 boonów (8 pasywek). Karty REPLACES śr. 1.48 na ofertę (przed limitem), 1 z 31 wzięta, 2 Skipy (oferty z 2–3 wymianami). Thornmother: pierwsze trafienie odpowiedzią korzenia (15). |
| 0.97.10 | **Bow**; Arsenal | **wygrana 24/24** | 23:05 | Warden 1:30, Kiln 1:25, **Thornmother 2:27**, King 2:22 | Obrażenia 371, z tego Thornmother 215 (korzenie 5×22, **fala pyłku 3×35**: 3 z 4 fal trafiły). King 0 obrażeń w 145 s. Max HP 238. 15 boonów (9 pasywek, 3 combo); Hoarfrost Common z 2 augmentami do końca. Atak łukiem 87% obrażeń, specjal 9%. Karty REPLACES 1.04 na ofertę, 1 z 25 wzięta, 1 Skip. |
| 0.97.08 | **Blade**; Arsenal, Sorcery | śmierć, **King** (bossowi zostało 26%) | 19:45 | Warden 0:59, Kiln 1:22, Thornmother 1:17, King 3:44 (śmierć) | Pierwszy run z gniazdami. Obrażenia: krypta 136 (najniższe HP 16), Cinderworks 64, Rootbound 193, dwór 49, King 269 (seria 128, riposta 102, rozdarcie 39). 15 boonów (9 pasywek, 4 combo). Wymian: 4 wzięte (raz Soul Drain → Blazing Wake → Soul Drain). Ofert z kartami REPLACES: śr. 1.56 na 3 karty. |
| 0.97.07 | **Staff**; Arsenal, Sorcery | **wygrana 24/24** | 12:29 | Warden 0:51, Kiln 0:42, Thornmother 0:41, King 1:24 | Pierwszy run na logu 2. Obrażenia w całym runie 149 (biomy 12 / 25 / 16 / 15, King 58: seria 29 + riposta 29), najniższe HP 75. 18 boonów: wszystkie 5 z gniazda Attack, oba Special, 4 z 5 Dash. Combo: 1 z 3 wzięte (pierwszy raz, kiedy combo nie są brane zawsze). „Wszystko OK, bez problemów”. |
| 0.97.04 | **Bow**; Arsenal, Sorcery | **wygrana 24/24** | 12:49 | Warden 0:46, Kiln 0:31, **Thornmother 0:39**, King 0:56 | Thornmother: 66 obrażeń, wszystkie z jej wachlarza korzeni (3×22); odpowiedź korzenia, bicz, strąki i fala nie trafiły. King 29 (filary). Biom 4: 0 obrażeń w 6 komnatach. Całość 152 obrażenia. 17 boonów (1 łączony, 4 augmenty). 1677 Emberów, bez kapliczki. |
| 0.97.04 | **Blade**; Arsenal, Sorcery | **wygrana 24/24** | 13:41 | Warden 0:34, Kiln 0:30, **Thornmother 0:41**, King 1:58 | Thornmother: 0 obrażeń. King 88 (riposta 2×32, seria 24), najdłuższa walka runu. Champion 58 (2 trafienia). 19 boonów (4 łączone). 1658 Emberów, bez kapliczki. |
| 0.97.02 | **Staff**; Arsenal, Sorcery | porzucony po Kilnie | 6:00 | Warden 0:43, **Kiln 0:44** | Kiln 0 obrażeń, 11 boonów. |
| 0.97.02 | **Bow**; Arsenal | porzucony po Kilnie | 7:15 | Warden 0:53, **Kiln 0:59** | Kiln 53 obrażenia (wydech 24, kowadło 29), 10 boonów. |
| 0.97.02 | **Blade**, 0 ulepszeń | porzucony po Kilnie | 7:06 | Warden 0:59, **Kiln 0:41** | Kiln 0 obrażeń, 13 boonów. |
| 0.97.01 | **Staff**; Arsenal, Sorcery | **wygrana 24/24** | 13:54 | Warden 1:03, Kiln 1:16, Thornmother 0:51, **King 0:57** | King: 32 obrażeń (1 riposta). Biom 4 bez obrażeń poza promieniem słońca (23, „Sunshaft”). 20 boonów (4 łączone, 2 augmenty na Overcharge). 1504 Embery, bez kapliczki. |
| 0.97.01 | **Bow**; Arsenal | **wygrana 24/24** | 15:01 | Warden 1:13, Kiln 0:50, Thornmother 0:59, **King 1:25** | King: 61 obrażeń (filary 24, rozdarcie 37). Biom 4 (6 komnat) bez obrażeń. 18 boonów (3 łączone). 1681 Emberów, bez kapliczki. |
| 0.97.01 | **Blade**, 0 ulepszeń | śmierć, **King** (bossowi zostało 55% HP) | 12:53 | Warden 0:51, Kiln 0:40, Thornmother 0:52, King 1:04 (śmierć) | King: 152 obrażenia w 5 trafieniach (riposta 2×32, seria 2×32, filary 24); wejście na Kinga z 150/164 HP. Do biomu 4 wszedł z 54/100 HP (Thornmother −56). 22 boony (3 łączone). 1012 Emberów, 506 zostało. Maciej o Kingu: „mega fun to play”, design „10/10”; bossowie biomów 2–3 do przerobienia (na później). |
| 0.97.00 | **Staff**; Arsenal, Sorcery (bez ulepszeń mocy) | **wygrana 24/24** | 10:45 | Warden 0:51, Kiln 0:55, Thornmother 0:36 | Biom 4: 94 s, 26 zabójstw, obrażenia 51 (Oathknight 29, Elite Gilded Brute 22), Champion 10.9 s. 19 boonów (4 łączone). 1049 Emberów, bez kapliczki. |
| 0.97.00 | **Bow**; Arsenal | **wygrana 24/24** | 12:15 | Warden 0:53, Kiln 0:48, Thornmother 1:02 | Biom 4: 139 s, 29 zabójstw, obrażenia 61 (Oathknight 17, Champion 22, Dusk Lancer 22), Champion 26.1 s. 21 boonów (4 łączone). 1149 Emberów, bez kapliczki. |
| 0.97.00 | **Blade**, 0 ulepszeń | **wygrana 24/24** | 12:34 | Warden 0:51, Kiln 0:35, Thornmother 0:40 | Biom 4: 147 s, 33 zabójstwa, obrażenia 142 (Oathknight 106 w 5 trafieniach, Eclipse Hexer 20, Lancer 16), Champion 19.5 s bez obrażeń. 21 boonów (2 łączone). 1105 Emberów. Maciej: „chyba znacznie za łatwo”, w biomie 4 za mało wrogów (przy obecnym skalowaniu skraca run), promienie pomijalne, Champion potencjalnie za łatwy, buildy się snowballują. |
| 0.96 | **Staff**; Might 5, Arsenal, Sorcery | **wygrana 18/18** | 10:33 | Warden 0:36, Kiln 0:41, Thornmother 0:35 | Pierwszy run kosturem. Maciej: „na pierwszy rzut oka totalnie OP”, ale „mega fun to play”. Z logu: 322 zabójstwa, obrażenia 79 przez cały run (najwięcej Mossbound Husk 28, Kiln: beams 14 + flood 12), śr. czyszczenie komnaty 19 s (wcześniejsze wygrane 23–28 s), bossowie ok. 2× szybciej niż w wygranych z 0.81/0.89. 18 boonów, 2 łączone (Arc Furnace, Superconductor), 1 augment (Wide Arc). Zastrzeżenia: pierwszy run z Might 5 (+25% obrażeń) i pierwszy wygrany po stosach podpalenia i augmentach (0.94–0.95), więc nie cała różnica to kostur; jeden run. Decyzja Maćka: bez zmian balansu, wszystkie 3 bronie z boonami są OP i nie spinają się w pętlę rozgrywki; balans po biomie 4. |
| 0.94 | Blade, god mode do 1. bossa (bez logu) | – | – | Warden | Stosy podpalenia „jest git”; karta augmentu wstępnie OK (rozstrzygną logi); Flare Step nie myli się z atakiem wroga. Szansa 30% za wysoka (25% od 0.95). Stosy mają tikać osobno (0.95). Uwagi na później: redesign kart boonów, wycentrowane ikony w drzwiach, podział pokoi z boonem na „nowy boon” / „ulepszenie”, nowe animacje efektów. |
| 0.89 | Bow, Arsenal | **wygrana 18/18** | 12:02 | Warden 1:23, Kiln 1:02, Thornmother 1:00 | 15 boonów (1 łączony). Obrażenia: krypta 52, Cinderworks 112, Rootbound 50. Podpalenie z 3 źródeł (Searing Edge, Blazing Wake, Arc Furnace) + Kindled Spirit. |
| 0.89 | Bow, Arsenal | **wygrana 18/18** | 13:17 | Warden 1:14, Kiln 1:49, Thornmother 1:29 | 18 boonów, w tym 6 łączonych. Obrażenia: krypta 80 (Warden 74), Cinderworks 93, Rootbound 68. 4 źródła podpalenia. |
| 0.89 | Blade, 0 ulepszeń | **wygrana 18/18** | 13:01 | Warden 1:15, Kiln 0:50, Thornmother 1:28 | 16 boonów (8 Rare, 2 Epic, 2 łączone). Obrażenia: krypta 134, Cinderworks 99, Rootbound 127 (najbardziej wyrównany run). |
| 0.81 (kolega) | Bow; Keen Eye 1, Fortune 1, Might 1, Arsenal | **wygrana 18/18** (4. run w życiu) | 10:01 | Warden 0:53, Kiln 0:31, Thornmother 0:31 | 17 boonów: 6 Epic, 5 łączonych. Obrażenia po Wardenie: Cinderworks 34, Rootbound 22. Kiln i Thornmother ponad 2× szybciej niż cel 1:20. |
| 0.81 (kolega) | Blade; 0 → 3 ulepszenia | 3× śmierć, Warden (bossowi zostało 62% / 37% / 18%) | 3:46–3:58 | – | Za każdym razem dobił sweep (30). Postęp z runu na run widoczny w HP bossa – nauka bossa, nie ulepszenia (Might 1 = +5%). |
| 0.86 | widok z boku włączony | pełny przebieg biomu 1 (bez logu) | – | Warden | Ogólnie „bardzo podoba mi się ta zmiana”. Do poprawy: Bonecaller i Hexer z boku stracili groźny charakter z widoku z góry; Swarmer („pająko-mucha”) z boku za wysoki, inne odnóża. Poprawione w 0.87. Jeśli OK: biomy 2–3 z boku. |
| 0.81 | Bow, Arsenal (bez innych ulepszeń) | **wygrana 18/18** | 11:26 | Warden 1:02, Kiln 0:46, Thornmother 0:57 | 320 zabójstw, 732 Embery, wszystkie niesione (bez bankowania). Obrażenia: krypta 0, Cinderworks 36 (Flarecaster 2×18), Rootbound 14, Thornmother 32 (nasiona 2×16). Max HP 175 (3× drzwi max HP). 17 boonów, w tym 5 łączonych (5/5 wziętych). |
| 0.81 | Bow, Arsenal | śmierć, Warden (bossowi zostało 2% HP) | 4:45 | Warden 1:08 (śmierć) | Krypta bez obrażeń poza 12 od Swarmerów. Warden: skok 2×34, burst 2×12 = 92. |
| 0.81 | Blade, świeży save (0 ulepszeń) | **wygrana 18/18** (pierwszy pełny run 3 biomów) | 13:57 | Warden 1:21, Kiln 1:14, Thornmother 1:24 | 353 zabójstwa, 764 Embery (516 zabankowane w 2 kapliczkach, 248 niesione), 16 boonów w tym 4 łączone, 0 wskrzeszeń, 0 rerolli. Obrażenia: krypta 87 + Warden 6, Cinderworks 52 + Kiln 32, Rootbound 115 + Thornmother 0. HP nie spadło poniżej 63. |
| 0.80 | build pod szybkość/dash, częściowo god mode | – (brak w logu) | – | – | Biom 3: klimat OK, Sporecap/Stalker OK, Vinelasher przyciąga za mocno, „wszystko skacze naraz”, przeszkody słabo widoczne. Eksport logu nie zawierał runów 0.80 (nieukończone runy nie były zapisywane; naprawione w 0.81). |
| 0.70 | Blade, świeży save (0 ulepszeń) | śmierć, Warden (bossowi zostało 1% HP) | 5:59 | Warden 1:35 (śmierć) | Z logu: Warden −114 HP (leap 2×34, slams 22, stomp 24 – dobił). Komnata 3 (elita) −50. Boony: Dash Strike R, Gale Force E, Live Wire R, Overcharge C. Żaden boon łączony nie był dostępny. |
| 0.70 | Blade, świeży save (0 ulepszeń) | śmierć, krypta 4 | 2:06 | – | Z logu: komnata 3 (elita) −64 HP (Elite Brute 2×20, Bonecaller 2×12), wejście do 4 z 20 HP, drzwi Heal (leczenie dopiero po komnacie), zgon od Huska. Boony: Blazing Wake, Gale Force. |
| 0.66 | Blade, świeży save | śmierć, Warden (16% HP bossa) | 4:40 | Warden – | 6/12, 142 zabójstwa, 101 Emberów. „Trochę umarłem, ale jest git”. |
| 0.64 | Blade, świeży save | wygrana 12/12 | 9:56 | Warden 1:31, Kiln 0:50 | Bulwark OK. Kiln OK, ale trudno uniknąć trafienia. |
| 0.64 | Bow, ok. 300 Emberów w ulepszeniach | wygrana 12/12 | 9:34 | Warden 1:18, Kiln 0:47 | "Wydaje się OK". |
| 0.63 | Blade, świeży save | śmierć, Cinderworks 1 | 6:19 | – | Pociski Flarecastera mało czytelne; Thrall i Bulwark "meh" (przerysowane w 0.64); Kiln słabo widoczny (poprawione). Ogólnie "w miarę OK balans". |
| 0.61 | debug do Cinderworks | – | – | – | Fontanna nie wyglądała na fontannę; przeszkody słabo widoczne (oba poprawione). |
| 0.5 | Bow z ulepszeniami | wygrana (stary run 8 komnat) | 4:30 | Warden 0:48 | Po kilku ulepszeniach biom 1 był za łatwy, stąd biom 2. |
| 0.5 | Blade | wygrana (8 komnat) | 8–9 min | Warden ok. 1:00–1:37 | Najchętniej wybierane boony: obrażenia, obrażenia z dasha, podpalenie, HP za zabójstwo. |

## Wnioski z benchu Michała (0.97.39, Lab, 2026-10-15)

- **Potwierdzone (drugi bench, pełny ekran 2560×1440):** ta sama wersja, ten sam GPU, te same sceny. JS p95 wzrósł z 9–15.5 ms do 32.5–44 ms, i to w każdej scenie, także w King z jednym wrogiem. Liczba pikseli wzrosła 2.1×, a koszt ok. 3.5×: to próg, nie liniowy wzrost. GPU nie nadąża, a Chrome wstrzymuje JS w cięższych klatkach. To ten sam obraz co w jego prawdziwych runach (32–41 ms). Przyczyną #61 u Michała jest **zintegrowany Radeon przy 1440p**, nie kod gry. Pewność wysoka.
- **Laptop ma RTX 3070, a Chrome rysuje na integrze** (we wszystkich logach GPU = AMD Radeon). Windows domyślnie daje przeglądarkom kartę oszczędną. Następny krok: Chrome na „Wysoka wydajność” (Ustawienia Windows → Ekran → Grafika), zasilacz podłączony, ten sam bench na pełnym ekranie.

- **Problem #61 na jego komputerze w tym eksporcie prawie znika.** Ta sama wersja (0.97.39), ten sam GPU i Chrome. W salach bossów JS p95 spadł z 32–41 ms (prawdziwe runy) do 8–11 ms (bench i King w Labie). Liczby są teraz zbliżone do MacBooka (6–9 ms) i RTX 4080 (≤ 6 ms).
- **Michał (przez Maćka): bench puścił „w tle”, nie w oknie, w którym gra.** Bench nie pokazuje więc jego zwykłych warunków gry i nie mówi, czy coś się poprawiło. Mówi tylko, że ten sam GPU przy 1920×911 daje radę. Przerwa 22 min między sceną 1 a 2 (10:07 → 10:29) pasuje do tego: bench najpewniej stał, gdy okno było zakryte. Michał powtórzy bench.
- **Zmieniło się okno: 2560×1271 → 1920×911 (o 46% mniej pikseli).** W starych runach p50 klatki wynosił 14 ms, czyli przy ekranie 144 Hz gra dostawała co drugie odświeżenie już w zwykłych komnatach. Zintegrowany GPU nie nadążał przy 1440p. Teraz p50 to 7 ms (pełne 145 Hz).
- **Hipoteza (średnia pewność):** stary koszt to GPU, który nie nadąża z wypełnianiem pikseli przy 1440p. Gdy GPU jest przeciążony, Chrome wstrzymuje JS w cięższych klatkach. Stąd skok progowy: zwykłe komnaty 3–5 ms, sale bossów i dwór 32–41 ms. Hipoteza „canvas rysowany programowo” odpada: `chrome://gpu` u Michała pokazuje Canvas „Hardware accelerated”.
- **Czego to nie dowodzi:** różnią się też warunki. Bench to bot w krótkich scenach, a stare runy to 15–25 min gry człowieka. Najczystsze porównanie to King (człowiek, ten sam boss, build z runu Pakt 8): 8 ms zamiast 32–38.5 ms. To jedna walka.
- **Rozstrzygający test:** Full bench na tej samej wersji w oknie, w którym Michał gra (2560×1271, na pierwszym planie, bez przełączania). Jeśli JS p95 w salach bossów wróci do 30+, przyczyną jest rozdzielczość, a lekarstwem opcja niższej rozdzielczości renderu (#61, do decyzji Maćka).
- **#110 (przycięcie przy wejściu bossa) przy 1080p jest małe:** pierwszy boss sesji (King) dał 48 ms, a przy 2560×1271 125–139 ms (Warden). W starych logach przycięcie było tylko przy pierwszym bossie sesji, potem już nie. Rozgrzewka może więc częściowo zależeć od rozdzielczości (bufory wielkości ekranu). To słaba hipoteza: n = 1 na rozdzielczość i inny boss.
- Najcięższe sceny u niego to Court i Volley: JS p95 14.5–15.5 ms, ok. 5% klatek gubi odświeżenie przy 145 Hz. Volley ma 3 s po starcie fali krótki skok JS 15–25 ms (10 zabarwionych wrogów, 437 efektów). To ten sam koszt dokładnego zabarwienia, co w 0.97.27.
- King w Labie (Pakt 8, baza kostura zamiast Glyphs): 251 obrażeń i 95 s, a w prawdziwym runie z Glyphs 105 obrażeń i 58 s. To n = 1 i inny wariant broni, więc nie wyciągam z tego wniosków o balansie. Lab nie przenosi wariantu z runu-źródła (#111).

## Wnioski z benchu MacBooka (0.97.41, M1 Pro)

- Stały koszt jest niski: JS p95 6–9 ms przy 3024×1566 (więcej pikseli niż u Michała, 2560×1271). Duży koszt JS u Michała (p95 32–37 ms w salach bossów, zintegrowany Radeon) nie wynika więc z samej gry. Hipoteza do sprawdzenia: Chrome rysuje u niego canvas programowo (`chrome://gpu`, wiersz „Canvas”; ustawienie „Użyj akceleracji sprzętowej”).
- Przycięcia 150–270 ms przy pierwszym wejściu każdego bossa i przy pierwszym użyciu niektórych efektów (Warden: szarża, wybuch; Kiln: faza 2) są na obu maszynach (Michał: 125–139 ms na wejściu Wardena). W benchu znikają po kilku scenach, w prawdziwym runie każdy boss jest „świeży”, więc taka przycinka trafia raz na bossa. Możliwa poprawka: rozgrzać rysowanie bossa poza ekranem w Threshold (#110).


- **Przewidywanie Michała się sprawdziło (n = 1):** Pakt 8 zestawem Hard Hits 2 / Relentless 2 / Horde 3 / Drought 1 wygrany w pierwszym podejściu, szybciej i z podobnymi obrażeniami jak Pakt 0 i 2. Modyfikatory komnat nic mu nie zrobiły (komnaty 117 obrażeń przy max HP 180–311), bossowie zadali 157. Bramka Wider Stock (Pakt 8) nie stawia oporu dobremu graczowi z kosturem (#104 potwierdzony dla kostura; dla miecza dalej brak danych).
- **Mnożnik Paktu ×1.8 to dziś największe źródło Emberów:** z jednego runu ok. 3 500 do banku (1944 × 1.8). Po 0.97.40 (×0.6 z wrogów) mniej, ale mnożnik dalej rośnie liniowo z poziomem. Pakiet Tomasza (0.03 na punkt) wraca jako realna opcja.
- **Glyphs:** 193 glify w runie (ok. 11 na minutę), Warden i Thornmother bez obrażeń. Za mało danych, żeby powiedzieć, czy to wariant za mocny, czy kostur.
- Hub i ekran Paktu nie pokazywały wygranej na Pakcie 8, bo zapisała się jako rekord wariantu (błąd wyświetlania, 0.97.41). Porównanie rekordów już wcześniej szło najpierw po poziomie, potem po czasie.

## Wnioski z logu 0.97.39 (Michał: 6 runów na gałęzi nocnej, 2026-10-15)

Michał = kolega z 0.81 (jego eksport zawiera te same runy 0.81 i 0.97.10–11). Nowy komputer: Chrome 155, zintegrowane Radeon (Ryzen), 2560×1271, 72 Hz. Plik `playtests/2026-10-15-michal.json`. n = 3 pełne runy, 1 na Pakcie > 0: wnioski o Pakcie są hipotezami.

- **Embery: za szybko (zgadzam się z Michałem).** Wszystko, co nie ma bramki Paktu (3930) + Augury (850) kupił po 5 runach, z czego tylko 3 doszły dalej niż Warden (zabezpieczone ok. 5 400). Cel decyzji 001 (5–8 runów) liczył bramki Paktu jako realną przeszkodę.
  Śmierć na Kingu dała 1348 (kapliczki), czyli 82% wygranej (1652): przegrana późno prawie nic nie kosztuje.
  Drzwi z Emberami dają 20 + 4 × numer komnaty (ok. 40–100), czyli kilka % przychodu; resztę dają zabójstwa i mnożnik bossa. Dlatego wybór drzwi z Emberami dziś nic nie znaczy (Michał wziął 1–3 na run i i tak wykupił hub).
- **Horde dokłada Emberów (błąd projektu, potwierdzony w kodzie).** Horde zwiększa budżet fali, a każdy wróg upuszcza Embery: run z Horde 2 miał 499 zabójstw vs 422, plus ×1.2 z Paktu. Komnaty: 0 obrażeń w biomach 1–2 w obu runach kosturem. Dla gracza, którego nie trafia się w komnatach, Horde ma ujemny koszt.
- **Modyfikatory tylko komnat prawie nic nie kosztują kosturem.** Horde i Relentless nie dotykają bossów (Relentless działa na wrogów, nie na bossów; bossów przyspiesza tylko Wrathful Lords). Z planowanego przez Michała zestawu na Pakt 8 (Hard Hits 2, Relentless 2, Horde 3, Drought 1) w walki z bossami trafia tylko Hard Hits 2 (+20%) i Drought 1 (−25% leczenia). W runie na Pakcie 2 bossowie zadali mu 206 obrażeń przy 203 max HP i 283 leczenia: +20% / −25% to wciąż zapas. Jego przewidywanie „Pakt 8 z buta” jest więc wiarygodne **dla kostura**, ale niesprawdzone (n = 1, Pakt 2, sama Horde).
- **Deadline: Michał rozumiał go dobrze, wyjaśnienie było błędne.** W kodzie limit to suma czasu we wszystkich komnatach biomu (4:00 / 3:20 / 2:45), potem −2 HP/s do bossa. Michał kosturem spędza w komnatach biomu ok. 140–255 s (Rootbound najdłużej), mieczem 170–315 s: Deadline 1 gryzie w Rootbound, Deadline 2 prawie wszędzie, mieczem mocno. Opis źle się czyta (pomylili się obaj): do poprawy.
- **Kuźnia: używana do ostatniego Odłamka.** Przychód 502 na pełny run, identyczny w każdym (bez losowania, zgodnie z założeniem). Zakupy: augment ×4, boon ×3, reroll ×3, temper ×2, nigdy Mend / Whetstone (rada: „kowal, nie apteka” – działa). Za każdym razem zostało dokładnie 112 = przychód biomu 4, którego nie ma gdzie wydać (po ostatnim Threshold nie ma Kuźni). Dwa błędy z rozmowy (#101 brak opisu augmentu / tempera, #102 „No longer fits”).
- **Warianty:** odblokowanie per broń (wygrana tą bronią na Pakcie ≥ 2) działa zgodnie z decyzją 002; Michał odblokował Glyphs i jeszcze nimi nie grał. Riposte / Volley / echa / banicja: brak danych.
- **Weekly:** jedno podejście porzucone po 20 s. Powód nieznany.
- **Wydajność (nowa maszyna, #61):** od 5. komnaty runu JS w pojedynczych klatkach 40–60 ms, w salach bossów biomów 2–4 JS p95 32–37 ms, ok. 3 500 klatek > 25 ms na pełny run (biom 1: ok. 200). Udział ticku w JS mały, więc czas idzie na rysowanie. Maciej na RTX 4080 ma w tych samych salach JS p95 1.5–5 ms. Michał nic nie zgłosił; trzeba zapytać, czy czuł przycięcia, i poprosić o bench z Labu.

## Wnioski z logów 0.97.23 (Pakt 0 = reguły 0.97.22; Maciej każdą bronią, 2026-10-14)

- Maciej: znacznie trudniej, ale bez ulepszeń da się przejść, zgodnie z oczekiwaniami. Log: trudniej mieczem (21:35 zamiast 15:54, 642 obrażeń zamiast 504, King 211 s); łuk (15:23, 84 obrażeń) i kostur (14:59, 144) szybciej niż w 0.97.20. n = 1 na broń.
- **Karty REPLACES (50%) zmieniły zachowanie:** gdy gniazdo ma nie ten boon, wymiany brakuje. Maciej wstrzymywał wybór boona do gniazda, czekając na właściwy (miecz: Dash pusty do 11. komnaty; kostur: Special do 16.), i wie, że to sztucznie wydłuża run. Wcześniejszy wniosek „wymiany są martwe” wynikał z gniazd z boonem, wokół którego budował. Wstrzymane 35, pokazane 25, wzięte 3 (12%, wcześniej 6.5%).
- **Ulepszenia tylko do Rare:** Maciej woli mniejszą szansę na Rare → Epic niż jej brak. Na koniec Epic 1 / 2 / 3 (0.97.20: 9 / 9 / 2), augmenty 5 / 9 / 8 (wcześniej 3–4), zgodnie z symulacją.
- **Klatki (RTX 4080, 2560×1440, ok. 240 Hz):** spadki widoczne gołym okiem na Kingu, choć średnio 234–238 FPS. Na Kingu w każdym runie 1–3 klatki 25–37 ms przy czasie JS do 33–41 ms (klatka z długim JS, nie GPU); najgorsza sekunda 123–145 FPS. Kiln cały czas ciężej: średnio 195–203 FPS, co dwudziesta klatka 8.5 ms. Klatek > 50 ms 0, więc log nie zapisał, przy którym ataku (próg `perf.sl` = 50 ms). Maciej: najbardziej widać zmianę klatkażu, a nie jego wartość. Maciej (2026-10-14): spadki mogą wiązać się z frost novą i być też poza bossem. Headless: 12 spowolnionych wrogów = render 12.3 ms zamiast 2.4 (kopia każdego zabarwionego ciała w każdej klatce); w 0.97.25 zabarwienie z obrysu, 2.6 ms.

## Wnioski z logu 0.97.20 (kolega 2: 3 runy, freezy na Kingu)

- **Freezy na Kingu potwierdzone w liczbach.** Przycięcia po 0.1–0.2 s w pojedynku, gdzie liczy się reakcja na gardę i serię (Maciej: odczuwalne i uciążliwe). W obu walkach z Kingiem po 8 klatek > 50 ms (najdłuższa 139 i 201 ms) i 34 klatki > 25 ms; najgorsza sekunda 63 / 71 FPS przy monitorze 144 Hz. W pozostałych komnatach typowo 0–3 klatki > 50 ms i najgorsza sekunda 108–144 FPS (monitor 144 Hz, typowa klatka 7 ms). Przerw > 1 s (pole `gap`) nie było.
- **Na minutę gry (klatki > 50 ms):** biomy 1–3 0.5, inni bossowie 0.6, komnaty dworu 1.9 (komnaty 1–3: 0, rośnie od 4.), King 2.9. Problem dotyczy biomu 4 i narasta w nim, King jest najgorszy.
- **Przyczyny log nie rozstrzyga.** Czas JS w walce z Kingiem: średnio 1.2–1.6 ms, p95 1.5–8 ms, ale rzadkie długie klatki to 0.5% klatek, więc p95 ich nie widzi, a maksimum JS nie jest zapisywane. Kingowi towarzyszy największa liczba cząsteczek w runie (ok. 500) i pocisków (16–17); w komnatach dworu 4–6 też jest więcej przycięć (max 83–90 ms) niż w biomach 1–3.
- **GC raczej nie jest winny (test w headless Chromium, 60 s walki botem z Kingiem, tylko faza 1):** najdłuższa pauza GC w głównym wątku 5.9 ms, sterta ok. 10 MB. Klatek 140–200 ms to nie tłumaczy. Fazy 2–3 (fale, filary, sierpy, zaćmienie) w tym teście nie wystąpiły.
- Hipotezy do sprawdzenia: pierwsze użycie efektu (kompilacja shaderów w ANGLE / D3D11 przy nowym trybie mieszania lub gradiencie), konkretny atak lub przejście fazy Kinga. Potrzebny log z czasem i stanem bossa przy każdej długiej klatce (0.97.21). W headless (fazy 1–3 wymuszone, 150 s): jedna klatka z 73 ms JS przy Rozdarciu w fazie 3, poza tym JS ≤ 14 ms; n = 1, programowa grafika.
- Gra: kolega 2 wygrywa w 2. runie (mieczem, 16:19), w 3. kosturem z Might 5. Pierwszy run zginął na Kilnie (wydech). Wymiany 5 z 29 (17%), więcej niż u Maćka.

## Wnioski z logów 0.97.20 (build C: Maciej każdą bronią + kolega)

**Korekta (2026-10-14, przeliczenie tych samych logów).** Dwa wnioski poniżej były przesadzone:
- Uzupełnienia nie dały „przede wszystkim ulepszeń”: wzięte 9 jako ulepszenia i 8 jako augmenty. Z 21 ulepszeń w 3 runach 12 pochodziło z normalnej szansy 30%, 9 z uzupełnień.
- Cięcie pasywek nie zostało „zjedzone”. Suma mnożników rzadkości pasywek × wartość po cięciu (×0.75): 0.97.10–0.97.13 średnio 14.3, 0.97.20 średnio 11.3 (−21% przy celu −25%). Boony w gniazdach (nie cięte) +12% (więcej Epic). Problemem było to, że 9 z 11 boonów kończy na Epic, więc rzadkość nic nie znaczy.
- Decyzja Maćka: opcja E (ulepszenia tylko Common → Rare) + karty REPLACES z szansą 50%, build 0.97.22. Liczby z symulacji: `LOOP_PLAN.md`.

- **Cięcie pasywek zjadła rzadkość.** Uzupełnianie cienkiej puli dało przede wszystkim ulepszenia, nie augmenty: 7 ulepszeń wziętych w każdym runie Maćka (0.97.04–0.97.13: 2–5). Miecz i łuk skończyły z 9 z 11 boonów na Epic (wcześniej najwyżej 5). Epic po cięciu (2.2 × 0.75 ≈ 1.65) to tyle, co dawny Rare (1.6), więc pasywki realnie nie osłabły. Symulacja z 0.97.16 zakładała gracza, który woli augmenty, i przewidziała +4 augmenty; w rzeczywistości augmentów na koniec runu było 3–4, jak wcześniej. Błąd założenia symulacji.
- **Gra nie zrobiła się trudniejsza, raczej łatwiejsza.** Względem 0.97.10–0.97.13 (ta sama broń, ten sam gracz): miecz 21 → 16 min i 649 → 504 obrażeń, łuk 23 → 18 min i 371 → 203, kostur 18 → 17 min i 178 → 106. King: miecz 186 → 141 s, łuk 142 → 136, kostur 152 → 133. Zastrzeżenie: n = 1 na broń, Maciej coraz lepiej zna bossów, świeży save bez ulepszeń mocy był też wcześniej.
- **Max HP spadło** (Vitality i rzadziej brana): 125 / 150 / 173 na Kingu (wcześniej 175–289). Leczenie w runie 179–415 HP.
- **Wymiany dalej prawie martwe:** 3 z 46 wziętych (6.5%, wcześniej 4%), raz z przeniesionym augmentem. Kolega: 0 z 12. Przeniesienie augmentów nie zmieniło zachowania. Karta REPLACES to nadal najczęstsza martwa karta (śr. 0.6 na ofertę).
- **Uzupełnienia działają jako wybór:** 17 z 38 wziętych (45%), czyli nie „bierz, bo jest”. Cooldown działa (Last Stand i Vitality siedziały 2–3 razy), ale to nadal najczęściej pokazywane boony.
- **Kolega (pierwszy roguelike w życiu, grał już na 0.97.03) przeszedł całą grę mieczem na świeżym save za drugim podejściem.** Ok. 32 min gry (17 min AFK w Threshold), 859 obrażeń, King 6:28 i 163 obrażeń. Pierwszy run zginął na Wardenie (6% HP bossa). Pasuje do założenia Paktu: poziom 0 dostępny, ale nie trywialny. Podpowiedzi z 0.97.19 na nim nic nie sprawdziły (znał już grę).
- **Wydajność:** u Maćka (RTX 4080, 2560×1440) ok. 233 FPS, praktycznie 0 przycięć. U kolegi (Radeon R9 200 z ok. 2013 r., Firefox, 3440×1440, skala 1.25) średnio 115 FPS, ale 2302 klatki > 25 ms i 106 > 50 ms. Najgorzej przy Kilnie (mediana klatki 14 ms, czas JS 8.1 ms, u Maćka 1.2 ms) i Thornmother. Duży obraz na starej karcie, w Firefoksie; wnioski tylko z jednej maszyny.

## Wnioski z logów 0.97.10–0.97.13 (gniazda: łuk, kostur, miecz; 3 wygrane)

- Gniazda wydłużyły runy, ale zagrożenie wzrosło głównie dla miecza. Runy 18–23 min (przed gniazdami 12–14); bossowie 1.5–3× dłużej (King 142–186 s, wcześniej 56–121). Obrażenia w całym runie: łuk 371 (z czego 215 Thornmother), kostur 178, miecz 649. Łuk przeszedł Kinga bez trafienia, kostur z jedną ripostą. Dłuższa walka bez nowych zagrożeń to „wolniej”, a nie „trudniej”: Pakt (D) musi dodawać zagrożenia, nie HP.
- Karty REPLACES są prawie martwe: pokazane 69 razy, wzięte 3 razy (4%). Gniazdo zajmuje pierwszy boon, który do niego wpadnie, i zostaje do końca (łuk: Hoarfrost Common z 2 augmentami przez cały run). Prawdopodobna przyczyna: pasywka zawsze dokłada siły, wymiana to zamiana bez zysku i jeszcze traci augmenty. Gniazda nie dały na razie decyzji w środku runu, tylko wczesne „zamrożenie” gniazd plus zbieranie pasywek (łuk 9 z 15, kostur 8 z 13, miecz 7 z 12).
- Pula się wyczerpuje: po zapełnieniu gniazd i zebraniu większości pasywek oferty powtarzają te same odrzucane karty (miecz 0.97.13: Vitality w 10 z 22 ofert, 0 razy wzięta; Last Stand 5 / 0). Limit 1 karty REPLACES (0.97.13) przesunął martwe karty z wymian na resztki pasywek.
- Max HP rośnie mocno, jeśli bierze się Vitality / drzwi max HP: kostur 289, łuk 238 na Kingu (start 100). Miecz bez Vitality: 175.
- Skip: użyty 3 razy, wyłącznie w ofertach z 2–3 wymianami (0.97.10, przed limitem). Po limicie 0 razy.
- Ogień już nie dominuje: podpalenie 16% (miecz), 9% (kostur), 3% (łuk).
- Thornmother łukiem: 3 z 4 fal pyłku trafiły (105), pierwsze realne obrażenia od F3; kosturem pierwsze trafienie odpowiedzią korzenia.
- Zastrzeżenie: n = 3 (+ 0.97.08), jeden gracz, każda broń raz.

## Wnioski z logu 0.97.08 (miecz, pierwszy run z gniazdami, n = 1)

- Gra wyraźnie trudniejsza: run 19:45 zamiast 12–14 min; bossowie 59 / 82 / 77 s (wcześniej mieczem 34–51 / 30–42 / 39–41 s); King 224 s i śmierć przy 26% jego HP (wcześniej mieczem 64–121 s). Pierwsza śmierć od 0.97.01. Kierunek zgodny z celem (było „za łatwo”), skala do potwierdzenia na kolejnych runach i innych broniach.
- Krypta znowu boli: 136 obrażeń i 16 HP minimum (wcześniej krypta była prawie darmowa).
- Ogień spadł: podpalenie ok. 14% zadanych obrażeń (w 0.97.07 kosturem 15%, ale wtedy z czterech boonów ognia naraz). Atak 47%, specjal 24%, dash (Soul Drain) 6%.
- Pasywki przejęły build: 9 z 15 boonów to pasywki, do tego 4 combo. Gniazda: Heavy Hand (atak), Overcharge (specjal), Soul Drain (dash).
- Wymiany dominują w ofertach od połowy runu: śr. 1.56 karty REPLACES na 3, w 14 z 25 ofert co najmniej 2, w 4 ofertach wszystkie 3 (przed poprawką 0.97.10). Wybór się zawęża. Jedna para wymian w tę i z powrotem (Soul Drain → Blazing Wake → Soul Drain), być może kliknięcie z rozpędu (powód zmian 0.97.11).
- Zastrzeżenie: n = 1, miecz, ten sam gracz.

## Wnioski z logu 0.97.07 (kostur, 1 wygrana, log 2)

- Nic nowego się nie zepsuło: wszystkie źródła obrażeń mają nazwę (żadnego `?`), log 2 zapisuje pola, run wygląda jak w 0.97.06.
- Zadane obrażenia w całym runie: atak (pociski) 53%, specjal (runa) 29%, podpalenie 15% (Searing Edge 12.5%, ślad 1.3%, Cinder 1.1%), łańcuch 2%. Ogień jest ważny, ale nie dominuje: kostur bije głównie pociskami i runą.
- King: 8 razy wszedł w gardę i 8 razy ripostował, ani razu nie został rozbity (0 obrażeń w okno `exposed`). Kostur w tym runie nie łamał gardy, tylko ją omijał (pociski z boku). Kiln: 2 Przeciążenia, 2936 obrażeń w odsłonięty rdzeń (46%).
- Build pokazuje, po co są gniazda (0.97.08): w jednym runie 5 boonów na atak, 2 na specjal i 4 na dash naraz.
- Combo: odrzucone 2 z 3 ofert (Arc Furnace, Superconductor). Pierwszy raz w logach combo nie jest brane automatycznie (wcześniej 26/26).
- Zastrzeżenie: n = 1, jeden gracz, kostur.

## Wnioski z logów 0.97.04 (nowa Thornmother, 2 pełne wygrane: miecz i łuk)

- Maciej: w F1 od razu wiadomo, że chodzi o korzenie. Górny środkowy korzeń był częściowo zasłaniany przez jej głowę w widoku z boku: odsunięty w bok w 0.97.05. Reszta zmian „bardzo fajna” pod względem designu; balans to osobny, szerszy temat (0.98).
- Czas Thornmother: 41 s (miecz) i 39 s (łuk), czyli poniżej starej Thornmother u Maćka (51–62 s) i poniżej celu z STATUS. Bot w 0.97.04: miecz 62–84 s, łuk 79–131 s, więc przelicznik bot → Maciej ok. 0.5–0.65 (miecz) i 0.3–0.5 (łuk), podobnie jak przy Kilnie.
- Obrażenia od Thornmother: 0 (miecz) i 66 (łuk, tylko jej wachlarz korzeni z ciała, 3×22). Odpowiedź korzenia, bicz, strąki ani fala pyłku nie trafiły ani razu. Log nie zapisuje, ile razy była Wyrwana, ile strąków się wykluło ani czy fala w ogóle wybuchła, więc nie wiadomo, które mechaniki Maciej faktycznie zobaczył.
- Kiln: 30 i 31 s, najkrótsza walka bossa w obu runach (0.97.02: 41–58 s). W czasie walki krzywa Warden < Kiln < Thornmother < King się nie zgadza: Warden 34 / 46 s jest dłuższy od Kilna. Do balansu 0.98.
- King znów jedyny boss, który realnie bije (88 / 29) i trwa najdłużej (1:58 / 0:56).
- Reszta jak w 0.97.x: biom 4 prawie bez obrażeń (łuk 0 w 6 komnatach, czyszczenie komnaty 9–17 s), wygrana ok. 1660 Emberów bez kapliczki.
- Zastrzeżenie: n = 2, mocne buildy (17–19 boonów), jeden gracz. Na tej podstawie nie da się ocenić, czy F2–F3 są za łatwe, czy po prostu dobrze opanowane.

## Wnioski z logów 0.97.02 (nowy Kiln, 3 runy do Kilna, każda broń)

- Maciej: zmiany designu „wyszły na dobre”, fazy bardziej zróżnicowane niż dotąd. Plecy (zawory) nieczytelne: większe obrażenia zadawał przypadkiem, nie celowo. Palaczy nie widział. Lawa w F3 ma zalewać proporcjonalnie (sala jest prostokątem).
- Czas: 41 / 58 / 44 s (średnio 48 s), czyli tyle co stary Kiln u Maćka (0.97.00–0.97.01: 35–76 s, średnio 50 s). Obrażenia 0 / 53 / 0 (stary: 0–57, średnio 24). Trudniejszy niż dotąd tylko łukiem.
- Palacze: w pokoju bossa 1 zabójstwo (sam Kiln). Przyczyna to błąd: licznik biegł tylko w bezczynności, pierwsza para przychodziła 12–19 s po starcie F2 (sonda botem), a F2 Maćka trwała ok. 15 s. Naprawione w 0.97.03.
- Przelicznik bot → Maciej dla nowego Kilna: miecz ok. 0.6 (41 s vs bot 46–86 s), kostur ok. 0.65 (44 vs 53–72), łuk ok. 0.4–0.5 (58 vs 76–173): bot łukiem gorzej zachodzi chodzącego Kilna. Dla starego Kilna przelicznik wynosił ok. 0.65.
- Zastrzeżenie: n = 3, każda broń po razie, ten sam gracz.

## Wnioski z logów 0.97.01 (King, 3 runy na świeżym save, każda broń)

- King to pierwszy przeciwnik w grze, który realnie bije: 32 / 61 / 152 obrażenia, jedna śmierć (miecz, 55% HP bossa). Czasy 57 s (kostur) i 85 s (łuk), czyli poniżej celu ok. 2 min, ale Maciej ocenia walkę na 10/10, więc długość ruszamy ostrożnie (balans 0.98).
- Garda działa: riposta to główne źródło obrażeń w 2 z 3 walk (miecz 2×32, kostur 1×32). Ciosy po 32–37 przy 100–190 HP gracza: 3–5 trafień kończy run.
- Reszta gry bez zmian względem 0.97.00: Warden 51–73 s, Kiln 40–76 s, Thornmother 51–62 s, biom 4 prawie bez obrażeń (łuk 0 w 6 komnatach, kostur tylko promień słońca). Kontrast z Kingiem jest duży: bossowie 2–3 są za prości i za mało „pojedynkowi” (decyzja Maćka: przerobić ich później).
- Ekonomia: wygrana 1504–1681 Emberów (King ×1.35 na niesionych + jego 80), śmierć na Kingu zostawia 506. Ulepszenia 3845 = ok. 2.5 wygranej do maksa. Kapliczki nadal nikt nie używa.
- Zastrzeżenie: n = 3, jeden gracz, każda broń po razie.

## Wnioski z logów 0.97.00 (3 wygrane, każda broń, bez ulepszeń mocy)

- Wszystkie 3 runy wygrane na świeżym save (tylko odblokowania broni). Bossowie 35–62 s, czyli 1.5–2× szybciej niż cel 1:20; Warden przestał być ścianą (50–53 s).
- Biom 4 jest najkrótszy w runie: 94–147 s wobec 159–211 s w biomach 1–3, 26–33 zabójstwa wobec 87–148. Wrogowie giną szybciej niż pokazują swoje mechaniki (garda, pas lancera), więc „mniej, groźniejszych” nie działa przy obecnej sile buildów. Więcej wrogów samo tego nie naprawi (wrócimy do hord); trzeba ruszyć krzywą siły boonów albo HP / liczbę razem (balans 0.98.x).
- Komnata pojedynku z Championem: 10.9 s (kostur), 19.5 s (miecz), 26.1 s (łuk), razem z podniesieniem nagrody. Za krótko na pojedynek.
- Obrażenia w biomie 4: 51 / 61 / 142. Najwięcej robi Oathknight (riposta i cięcia), czyli garda działa, gdy wróg żyje dość długo.
- Ekonomia: 1049–1149 Emberów na wygraną bez kapliczki (3 biomy w 0.81: 730–760). Ulepszenia razem 3845 = ok. 3.5 wygranej do maksa. Kapliczki ani razu nie użył (ryzyko się opłaca, bo wygrywa).
- Snowball potwierdzony: 19–21 boonów na run, 2–4 łączone.
- Zastrzeżenie: jeden gracz, doświadczony, po wielu runach; n = 3.

## Wnioski z logów 0.89 + kolega 0.81 (rozmowa o balansie, 0.93)

- Wszystkie śmierci w logach (6/6 z obu eksportów) są w krypcie, 5 z 6 na Wardenie. Każdy run, który przeszedł Wardena, wygrał (6/6). Biomy 2–3 nie są dziś testem, tylko nagrodą za przejście bossa 1.
- Ulepszenia z huba nie decydują o wygranej: 5 z 6 wygranych bez żadnego ulepszenia obrażeń/HP (tylko Arsenal lub nic), szósta z Might 1 (+5%). Kolega przeszedł Wardena przy 4. podejściu, przy +5% obrażeń; to nauka bossa.
- ~16–18 boonów na run, a od połowy runu większość ofert to Rare/Epic (waga rośnie z każdą komnatą: w komnacie 15 ok. 55% Rare, 17% Epic). Śnieżna kula ma dwa źródła: liczba boonów i rzadkość rosnąca z głębokością.
- Boony łączone: 26/26 wziętych (wszystkie logi). Nie są wyborem.
- Defensywa martwa: Last Stand 1/42, Vitality 3/29, Second Wind 3/30, Ice Ward 3/27, Featherlight 4/26. Gra po kryptach nie wymaga obrony.
- Ogień w każdej wygranej (3–4 źródła podpalenia). Podpalenie się nie sumuje: wróg ma jedno podpalenie, liczy się najsilniejsze dps, każde nowe trafienie odświeża czas do 3 s. Drugie i kolejne źródło dodaje zasięg (kto płonie), nie obrażenia.
- Zastrzeżenia: 2 graczy, wersje 0.70–0.89 z różnymi liczbami, pick rate zależy od tego, co leżało obok. Kierunek mocny, konkretne procenty nie.

## Wnioski z logu 0.81 (pełny run, świeży save, n = 1)

- Elite Brute to główny test HP w całej grze: −25/−40 w krypcie, −42/−16 w Rootbound (58 z 115 obrażeń biomu 3). Sporecap 2×9, Vinelasher 3×13, Stalker 0 trafień.
- Bossowie prawie nie zadają obrażeń: Warden 0 (6 od Swarmera), Kiln 19 (vent) + 13 (death flare Thralla), Thornmother 0. Czasy 74–85 s, czyli w celu ok. 1:20.
- Trudność spada z biomem: od Cinderworks HP ani razu poniżej 76/125. Biom 2 i 3 z boonami są wyraźnie łatwiejsze niż krypta na pustych rękach.
- Boony łączone: zaproponowane 4×, wzięte 4× (Funeral Pyre już w krypcie). Biorąc je zawsze, gracz nie podejmuje decyzji.
- Nigdy niewzięte (wszystkie logi 0.70–0.81): Last Stand 0/8, Searing Edge 0/7, Featherlight 0/6, Second Wind 0/5, Vitality 0/5, Kindled Spirit 0/3, Glacial Step 0/2. Głównie defensywa/utility i słabe podpalenie (5/s).
- Ekonomia: 764 Embery z jednej wygranej przy koszcie wszystkich ulepszeń 2460, czyli ok. 3 wygrane do maksa. Bankował w obu kapliczkach (173 + 343), więc bonus ×1.2 za bossa go nie skusił.
- Uwaga: n = 1 i gracz doświadczony; kumple z 0.66 ginęli na pierwszym bossie. Nie skalować trudności tylko pod ten run.

## Wnioski z logów 0.81 łukiem (n = 2)

- Warden to ściana: w 3 z 3 śmierci na nim (0.70 miecz, 0.81 łuk) dobił skok (34) albo stomp; łukiem bez obrażeń aż do niego.
- Łuk jest łatwiejszy niż miecz w biomach 2–3: wygrana z 82 obrażeniami w całym runie, bossowie szybciej (Kiln 46 s – poniżej celu 1:20).
- Boony łączone: 5/5 wziętych w wygranej łukiem. Łącznie 9/9 w dwóch wygranych.
- Bankowanie: w wygranej łukiem nic nie zabankował (732 niesione), w wygranej mieczem zabankował oba razy. Decyzja „bankować czy ryzykować” istnieje.
- Last Stand (Maciej): brał go tylko, gdy w chwili wyboru miał mało HP, więc 0/8 nie znaczy, że jest bezużyteczny.

## Inni gracze (relacja Maćka, 0.66)

- Dwóch kumpli, 1–2 run: krypty czyścili bez problemu, ginęli na pierwszym bossie, dopóki nie poznali jego ataków; potem sobie radzili.
- Jeden nie wiedział, czym się dashuje (dodane w 0.67: SPACE w HUD i obrazkowe sterowanie).

## Wnioski z logów (0.70, n = 2, świeży save – mała próba)

- Komnata 3 krypty (pierwsza elita) to test HP: −64 i −50, reszta komnat 0–20.
- Na świeżym save krypta nie jest trywialna; opinia „boony za mocne w kryptach” pochodziła raczej z runów z ulepszeniami. Potrzeba więcej danych.
- Last Stand oferowany 4×, nie wzięty ani razu; Featherlight 3×, też nie. Wybierane: obrażenia / szybkość ataku / kryt / dash.
- Warden: leap (34) to największe pojedyncze trafienie i główne źródło obrażeń w jedynej walce.
- Boony łączone: przy 2–4 boonach w krypcie wymagania prawie nigdy nie są spełnione; realnie pojawią się w Cinderworks. Od 0.71 karta mówi „Unlocks combo”.

## Opinie Maćka do zweryfikowania logami

- Liczby w boonach wydają się za mocne w kontekście krypt; w Cinderworks lepiej zbalansowane.
- Wybory boonów zależą od tego, co jest w ofercie; wcześniejsza obserwacja „zawsze te same 4 boony” jest niepewna.

## Stałe obserwacje o graczu

- Gra agresywnie, wręcz. Uniki przychodzą mu gorzej niż zabijanie. Łukiem naturalnie trzyma dystans, więc nie uogólniać zachowań między broniami.
- Chce czytelnych zagrożeń z dystansu i braku trzymania za rękę.
