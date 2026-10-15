# Brief 001: Faza E – hub i ekonomia (Hollowdeep)

## Gra w skrócie
Przeglądarkowy roguelite akcji (inspirowany mechanicznie Hades), widok z boku, jeden plik HTML, vanilla JS + Canvas. Run: 4 biomy × 6 komnat walki + boss
(Warden → Kiln Colossus → Thornmother → Eclipsed King), między biomami „Threshold” (fontanna, darmowy boon, kapliczka bankująca Embery). Pełny run 13–22 min.
Po komnacie gracz wybiera z 2–3 drzwi; ikona drzwi = nagroda: boon (waga 0.5), +25 max HP (0.15), leczenie 40% (0.15), Embery (0.2, 20 + 4 × komnata) albo fontanna (15%, 1 na biom).
Bronie: Blade (startowa), Bow (Arsenal, 135), Staff (Sorcery, 135). Boony: 24 w 5 rodzinach, gniazda Attack / Special / Dash (1 boon każde), pasywki bez limitu,
7 combo, 49 augmentów (zmieniają działanie boona), rzadkość Common / Rare / Epic, reroll (1 na run + Fortune).

## Ekonomia dziś (policzone z kodu i logów)
- Jedna waluta: Embery. Wypadają z wrogów i drzwi. Niesione są zagrożone: kapliczka w Threshold bankuje, każdy boss mnoży niesione ×1.35, śmierć zostawia 50%.
- Wygrana daje 1490–1742 Emberów (13 runów Maćka, 0.97.04–0.97.23), śmierć na Kingu ok. 1000.
- Hub: 9 ulepszeń, razem 3845: Vigor 5× (+10 max HP, 25–300), Might 5× (+5% obrażeń, 30–405), Swiftness 3× (+4% ruchu), Quick Dash 3× (−10% odnowienia),
  Second Chance (wskrzeszenie 50% HP, 375), Fortune 2× (+1 reroll), Keen Eye 3× (wagi Rare / Epic), Arsenal (Bow), Sorcery (Staff). Hub wykupiony po ok. 2.5 wygranej; potem Embery bez zlewu.
- Pakt (0.97.23, odblokowany 1. wygraną): 8 modyfikatorów z rangami (Hard Hits, Relentless, Horde, Anointed (afiksy elit), Drought, Scarce Gifts, Deadline, Wrathful Lords), poziom = suma
  punktów (max 28), Embery ×(1 + 0.1 × poziom), rekord na broń (najwyższy wygrany poziom). Nic poza rekordem i Emberami nie nagradza poziomu.

## Fakty z playtestów
- Maciej (doświadczony) wygrywa każdą bronią **bez ulepszeń mocy** (13 runów: 11 wygranych). Do bossów dochodzi zwykle z 85–100% HP. Pakt 0 wygrany 3/3 w 0.97.23 (15–22 min).
- Kolega (pierwszy roguelike) wygrywa za 2. podejściem na świeżym save; druga osoba za 3. runem.
- Wnioski Maćka (LOOP_PLAN): trzymało go w Brotato porównywanie się ze znajomymi i nieoczywiste buildy. Pętla: brakuje nagrody za poziomy Paktu, różnorodności runów, „następnego kroku” w hubie.
- Pierwsza wygrana przychodzi szybko; Embery tracą sens po kilku wygranych.

## Zadanie fazy E (z planu Maćka)
1. Ulepszenia w hubie zmieniające run zamiast samego +5% (np. start z wybranym boonem, większa szansa na augment, dodatkowe wskrzeszenie).
2. Odblokowania za poziomy Paktu.
3. Nagrody za pierwszą wygraną daną bronią na danym poziomie Paktu (spięte potem z wariantami broni z fazy F: po 1 wariancie na broń, zmieniają zasady, nie liczby).
4. **Nowa waluta wydawana w trakcie runu** (sklep / kowal / ołtarz między komnatami): rada decyduje o formie, cenach i miejscu w mapie drzwi.
5. Krzywa trudności Paktu 0 dopasowana tak, by ulepszenia miały co nieść (dziś gra za łatwa nawet bez nich).
6. Reset save'a (`saveVersion`) – dozwolony; rekordy Paktu (osobny klucz) zostają.

## Ograniczenia (nie do złamania)
Bez łatwych trybów i prowadzenia za rękę; ataki czytelne i uczciwe; tylko widok z boku; oryginalne IP (żadnych nazw / designów z Hades itp.: inspiracja mechaniką tak);
Pakt 0 = „zwykła gra” (bez modyfikatorów; może się zmienić świadomie, ale to jedna gra bazowa); jeden plik HTML, vanilla JS; wydajność (przycięcia na słabszych GPU są znanym problemem).
Implementacja tej nocy: kilka małych buildów (każdy grywalny), autor pracuje sam. Koszt UI: hub to dziś siatka 9 kafelków ulepszeń + karty broni + ramka Paktu; drzwi mają ikony nagród.

## Pytania do rady
A. Jaka ma być struktura meta-progresji (ile walut, co kupują, ile runów do „wykupienia”, co zostaje celem po wykupieniu)?
B. Jakie konkretne ulepszenia zmieniające run (lista 5–8) i co zrobić z obecnymi +5%?
C. Waluta w runie: forma (sklep / kowal / ołtarz), co sprzedaje, ceny, skąd się bierze, czy przepada po runie, gdzie w mapie drzwi (osobne drzwi? Threshold?).
D. Odblokowania za Pakt i nagrody za pierwsze wygrane (broń × poziom): co konkretnie, progi.
E. Krzywa trudności Paktu 0: o ile i czym utrudnić (HP / obrażenia wrogów, mniej leczenia, mniej boonów?), żeby ulepszenia miały znaczenie, a nowy gracz nadal wygrał po kilku podejściach.
F. Czerwone flagi.
