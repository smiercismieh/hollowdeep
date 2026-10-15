# Decyzja 004: Faza D – karta wyniku, siatka celów, seed tygodnia (tura 2, 2026-10-15 rano)

Brief: `docs/decisions/briefs/004-faza-d.md`. Rada: 5 person.

## Co powiedziała rada (skrót)

| Persona | Ranking | Szczegóły | Czerwone flagi |
|---|---|---|---|
| Ola | seed tygodnia + karta wyniku (razem) | w hubie jedna tablica tygodnia; karta 4–5 linii tekstu do Messengera; siatka schowana pod przyciskiem, w hubie tylko „następny cel” | siatka jak arkusz Excela; przekucie gniazda nieczytelne; rekord tylko „najlepszy” faworyzuje ludzi z wolną sobotą (chce „pierwsze podejście”) |
| Kuba | seed tygodnia + karta → siatka → (przekucie odrzucone) | seed = hash(rok, tydzień, wersja); **osobne strumienie RNG** (sale, oferty, walka); Pakt tygodnia z kuratorowanej listy; bez ulepszeń huba; rekord pierwszego i najlepszego podejścia; siatka jako zakładka ekranu Paktu, progi 0/5/…/30 | wspólny strumień RNG = fałszywa obietnica „tego samego runu”; przekucie = dominujący zakup |
| Marta | seed tygodnia z kartą | ten sam seed = te same sale, oferty, Kuźnia, wybory bossów (osobne strumienie); karta z obrażeniami na bossa i „bez trafienia”, z wersją | ulepszenia huba w trybie tygodnia; losowy Pakt z rangami = nieuniknione kombinacje (tylko ręcznie sprawdzona lista); restarty |
| Tomasz | (seed tygodnia) | `fnv1a(rok, tydzień, RULESET)`; strumienie `hash(seed, nazwa, głębokość)`; Pakt 6–10 pkt z odrzucaniem; bez Emberów i ulepszeń; numer próby; siatka 0/4/8/12/16/20/25/30 | bez serwera oszustwa nie zablokujesz – sumy kontrolne łapią tylko pomyłki |
| Agnieszka | karta (S) → siatka (M) → seed tygodnia później (L) | karta jako tekst, przycisk „Copy result”, wersja na karcie; siatka jako osobny ekran z ramki Paktu | seed tygodnia wymaga stałego zestawu startowego i nowego trybu startu; nic nowego na podłodze huba |

## Konflikty i rozstrzygnięcia

1. **Seed tygodnia teraz (Ola, Kuba, Marta, Tomasz) vs później (Agnieszka).** Wszyscy czworo zgadzają się, że bez **osobnych strumieni RNG** (sale / oferty / Kuźnia / walka) „ten sam seed” rozjeżdża się od pierwszej innej decyzji, a to dotyka całego kodu ofert i fal oraz replayu Paktu 0. To nie jest 1.5 h. → **Seed tygodnia zaprojektowany (niżej), bez kodu tej nocy; DO DECYZJI MAĆKA.**
2. **Karta wyniku:** wszyscy za, jako tekst (PNG wycięty). → **Build 0.97.33.**
3. **Siatka celów:** Kuba / Agnieszka / Tomasz za (zakładka / osobny ekran), Ola: schowana, w hubie najwyżej „następny cel”, Marta obojętna. → **Build 0.97.34, jeśli zostanie czas:** osobny ekran z ramki Paktu, nic na podłodze huba.
4. **Przekucie gniazda:** Ola, Marta, Kuba, Agnieszka przeciw (nieczytelne / dominujący zakup / brak efektu dla porównań). → **Odłożone.**

## Decyzja

- **0.97.33 – karta wyniku:** na ekranie po runie przycisk „Copy result” (albo C). Tekst 5–7 linii: wersja, broń · wariant, Pakt z rangami; wynik (VICTORY / gdzie padłeś), czas, komnaty, zabici, seed; bossowie z czasem i obrażeniami („untouched” bez trafienia, Marta); suma obrażeń i max HP; gniazda Attack / Special / Dash z rzadkością i augmentami; reszta boonów; `code XXXXXX` (suma kontrolna linii: łapie literówki, nie oszustwa – uczciwie opisane). Gdy przeglądarka nie da schowka (plik z dysku), pole tekstowe z zaznaczoną kartą.
- **Seed tygodnia (projekt, do decyzji):** `weekSeed = fnv1a("hollowdeep|" + rokISO + "|W" + tydzień + "|" + RULESET)` (RULESET podbijany ręcznie przy zmianach balansu); osobne strumienie `G.rngMap` (sale, drzwi, fale), `G.rngOffer` (oferty, Kuźnia), `G.rng` (walka) – tylko w trybie tygodnia, żeby Pakt 0 został bit w bit; Pakt tygodnia z ręcznie sprawdzonej listy 6–10 pkt; broń bazowa (bez wariantów); bez ulepszeń huba i bez Emberów; rekord pierwszego i najlepszego podejścia w osobnym kluczu; jedna ramka w hubie.

## Co sprawdzi playtest

- Czy znajomi faktycznie wymieniają się kartami (to warunek, żeby budować seed tygodnia, Agnieszka).
- Czy karta mieści się w wiadomości i czy brakuje w niej czegoś, czym chcesz się pochwalić.

## Jak cofnąć

Karta to tylko odczyt (`17g_result.js` + przycisk na podsumowaniu): `git revert`.

## Aneks (tura 2, 0.97.36): seed tygodnia jednak zrobiony

Starczyło czasu, więc seed tygodnia wszedł jako **osobny, odwracalny tryb** (nie rusza żadnej wcześniejszej decyzji Maćka ani gry bazowej):
- tydzień ISO w UTC, `seed = fnv1a("hollowdeep|<rok>-W<tydz>|<ruleset>")` (`CONFIG.week.ruleset` podbijany przy zmianach balansu);
- broń z seeda (baza, także gdy w hubie zablokowana), Pakt z 7 ręcznie dobranych zestawów 6–10 pkt (bez Lords III, Horde III bez Lords), bez ulepszeń huba, bez Emberów, bez rekordów Paktu;
- osobne strumienie: sala i drzwi (`G.ws.map`), fale (`G.ws.waves`) przesiewane przy wejściu do każdej sali, oferty boonów per numer oferty; walka na `G.rng`. Test: dodatkowe losowania walki nie zmieniają ofert ani kolejnej sali;
- rekord w osobnym kluczu `hollowdeep.week.v1`: pierwsze podejście (Ola, Marta) i najlepsze, liczba prób; karta wyniku ma linię `WEEKLY <tydzień> · code · try N`;
- w hubie przycisk „Weekly” obok Descend (po pierwszej wygranej), panel z bronią, Paktem, zasadami i wynikami.
Ograniczenia: skład fali zależy od żywych wrogów (limity strzelców), więc fale mogą się minimalnie różnić; wybory ataków bossów i krytyki są losowe dla każdego; oszustwa nie da się zablokować (offline).
Jak cofnąć: przycisk „Weekly” zniknie, gdy usuniesz go z `17b_ui_hub.js`; tryb nie zapisuje nic poza własnym kluczem.

## Aneks 2 (0.97.38): bot w Kuźni i z wariantami – pierwszy pomiar (bot, nie człowiek)

Bot śmiertelny (reakcja 0.25 s, idealne uniki), Pakt 0, seedy 201–203, bez ulepszeń mocy; `Bot.shop` kupuje w Kuźni (augment > temper > boon > whetstone > mend < 70% HP > reroll).
Wynik = wygrane / 3 (szum tej tabeli jest duży: w STATUS ±20–30% na czasach, n = 3):

| Broń | Baza | Baza + Kuźnia | Wariant |
|---|---|---|---|
| Blade | 2/3 | 3/3 | (Riposte: bot nie umie parować – nie mierzone) |
| Bow | 0/3 (wszystkie na Thornmother) | 1/3 | Volley 2/3 |
| Staff | 2/3 | 1/3 | Glyphs 1/3 |

Wniosek (zgadnięty, mała próba): Kuźnia nie zmienia wyniku bota w sposób widoczny przy n = 3; Volley nie jest słabszy od bazowego łuku (u bota raczej mocniejszy); Glyphs bot gra gorzej niż bazową runą (stawia pułapki tam, gdzie celuje, nie na trasie wroga). Do potwierdzenia logami Maćka.
