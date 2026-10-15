# Decyzja 001: Faza E – hub, ekonomia, waluta w runie, krzywa Paktu 0 (noc 2026-10-15)

Brief: `docs/decisions/briefs/001-hub-ekonomia.md`. Rada: 5 person (`docs/council/`), odpowiedzi streszczone niżej.

## Kontekst (policzone z logów / kodu)

- Wygrana daje 1490–1742 Emberów (13 runów Maćka), hub kosztuje 3845: wykupiony po ok. 2.4 wygranej (policzone), potem Embery bez zlewu.
- Maciej wygrywa bez ulepszeń mocy (11 z 13 runów) i dochodzi do bossów z 85–100% HP. Kolega (pierwszy roguelike) wygrywa za 2.–3. podejściem.
- Pakt nagradza tylko rekordem i mnożnikiem Emberów.

## Co powiedziała rada (skrót)

| Persona | Najważniejsze | Czerwone flagi |
|---|---|---|
| Niedzielny gracz (Ola) | najwyżej 2 waluty; waluta runu przepada; sklep tylko w Threshold, bez nowych drzwi, 3 pozycje, wybór w 20 s; +% zostawić jako „podłogę”; w hubie zawsze widoczny „następny cel” | trzecia waluta; utrudnianie Paktu 0 pod Maćka (nowicjusz ma wygrać w 8–10 podejściach); sklep co 2 minuty |
| Fan roguelite'ów (Kuba) | wyciąć Might, Vigor do 3; ulepszenia zmieniające zasady; Keen Eye → banicja boonów z puli; Odłamki z elit i rzadkich drzwi, sklep w Threshold z 3 losowymi pozycjami, boss zabiera 30% niewydanych; siatka broń × Pakt 0/8/16/24, wariant za Pakt 8 | utrudniać Pakt 0 tylko po to, by +5% coś znaczyło; sklep z oczywistym zakupem (leczenie) = podatek |
| Weteran soulslike (Marta) | najpierw krzywa Paktu 0, potem ulepszenia; trudność z wyniszczenia (obrażenia +25% w biomach 2–4, leczenie 25%, max HP +15), nie z HP bossów; limit mocy z huba: +15% obrażeń, +20 HP; kowal, nie apteka | nagrody za Pakt = moc → wyższy Pakt łatwiejszy; drugie wskrzeszenie i tanie leczenie kasują krzywą; nie podnosić HP bossów |
| Projektant ekonomii (Tomasz) | hub za ok. 11 000 (ok. 11 runów); mnożnik Paktu na Embery 0.10 → 0.03; boss ×1.35 tylko na Embery z biomu (kapliczka znowu decyzją); Pieczęcie za pierwsze wygrane 4/8/…/28; Odłamki ok. 600 na run, 4–5 zakupów, ceny 40–160; krzywa: obrażenia +25%, HP +15%, leczenie 25%, max HP waga 0.10 | „nie bankować” to dziś strategia dominująca; Odłamki bez mnożnika Paktu; rerolle się kumulują; najwyżej 1 wskrzeszenie |
| Producent (Agnieszka) | 3 buildy: E1 hub + jeden reset save'a, E2 kowal tylko w Threshold (bez nowych drzwi, istniejący kod: reroll / rzadkość / augment), E3 krzywa Paktu 0 osobno (cofalna); nagrody za siatkę dopiero z F; każdy system z flagą w CONFIG | zero nowej grafiki co klatkę; waluta = ikona + 1 linia tipu; najwyżej ok. 9–12 kafelków; replay Paktu 0 zmienia się tylko świadomie |

## Konflikty nazwane wprost

1. **Ulepszenia +%:** Kuba: wyciąć Might; Ola: zostawić jako podłogę; Marta / Tomasz: przyciąć do 3 poziomów. → **Przycięte do 3 (Might, Vigor) i 2 (Swiftness, Quick Dash).** Ola dostaje widoczny postęp po przegranej, Marta limit mocy (+15% obrażeń, +30 HP).
2. **Waluty:** Tomasz chce trzeciej (Pieczęcie), Ola grozi zamknięciem karty przy trzeciej. → **Dwie: Embery (meta) i Odłamki (tylko w runie).** Nagrody za Pakt to odblokowania (bez waluty), czyli siatka celów.
3. **Krzywa Paktu 0:** Marta / Tomasz chcą mocno (+25%), Ola się boi, Kuba uważa to za leczenie objawu. → **Umiarkowanie i osobnym buildem (E3):** obrażenia wrogów ×1.15 / 1.2 / 1.2 w biomach 2–4 (krypta bez zmian, tam giną nowicjusze), leczenie z drzwi 40 → 30%, max HP z drzwi +25 → +20. HP wrogów i bossów bez zmian. Cofalne jedną liczbą w CONFIG.
4. **Sklep:** Kuba / Tomasz: z drzwi albo z wrogów; Ola / Agnieszka / Marta: tylko Threshold. → **Kuźnia tylko w Threshold** (3 wizyty na run), żadnych nowych drzwi.
5. **Mnożnik Emberów Paktu (0.10 → 0.03, Tomasz)** i **boss ×1.35 tylko na Embery z biomu**: to zmienia wcześniejsze decyzje Maćka. → **Bez zmian tej nocy, DO DECYZJI MAĆKA** (droższy hub częściowo to łagodzi).
6. **Drugie wskrzeszenie (Ola) vs nigdy (Marta, Tomasz).** → **Nie.** Second Chance zostaje jedynym.

## Decyzja

### E1 (0.97.29): hub zmieniający run + reset save'a

- `saveVersion` 4 → 5 (reset postępu, ustawienia, log i Pakt zostają). Jedyny reset tej nocy.
- Hub 12 kafelków (siatka 3 × 4). Ceny zgadnięte, celem ok. 5–8 runów do wykupienia przy Pakcie 0 (z Paktem szybciej):
  | Ulepszenie | Poziomy | Ceny | Efekt | Warunek |
  |---|---|---|---|---|
  | Vigor | 3 | 40 / 120 / 240 | +10 max HP | – |
  | Might | 3 | 50 / 150 / 300 | +5% obrażeń | – |
  | Swiftness | 2 | 60 / 180 | +4% ruchu | – |
  | Quick Dash | 2 | 60 / 180 | −10% odnowienia dasha | – |
  | Second Chance | 1 | 500 | wskrzeszenie 50% HP | – |
  | Fortune | 2 | 100 / 300 | +1 reroll na run | – |
  | Arsenal / Sorcery | 1 | 150 | łuk / kostur | – |
  | **Augury** (nowe) | 2 | 250 / 600 | szansa na kartę augmentu 25 → 30 → 35% | wygrana na Pakcie ≥ 2 |
  | **Exile** (nowe) | 2 | 300 / 800 | 1 / 2 banicje na run: przycisk na wyborze boona wyrzuca boona z karty z puli tego runu (karta losuje się od nowa) | wygrana na Pakcie ≥ 4 |
  | (E2) **Shard Purse** | 3 | 150 / 400 / 800 | start z +25 Odłamków na poziom | – |
  | (E2) **Wider Stock** | 1 | 1200 | Kuźnia pokazuje 4 pozycje zamiast 3 | wygrana na Pakcie ≥ 8 |
- Keen Eye usunięte (wagi rzadkości nie odczuwa się w runie, KNOWN_ISSUES #65), zastąpione przez Exile (kontrola puli). Suma: E1 4530, z E2 ok. 7 080 Emberów (policzone z tabeli), przy 1550 / wygraną i ok. 500 / przegraną → 5–8 runów dobrego gracza.
- Kafelek z warunkiem Paktu pokazuje „Win at Pact N” zamiast przycisku: odblokowania za poziomy Paktu bez nowej waluty. Warunek = najwyższy wygrany poziom Paktu dowolną bronią (`Pact.data.best`).

### E2 (0.97.30): Odłamki i Kuźnia w Threshold

- **Odłamki (Shards):** tylko w runie, przepadają po śmierci / wygranej, bez mnożnika Paktu. Źródła (deterministyczne, bez losowania z `G.rng`): za wyczyszczoną komnatę walki 8 + 2 × numer biomu (1–4), elita +10, boss +40. Na biom ok. 100–150 (policzone: 6 × 10–16 + 40).
- **Kuźnia (Forge):** kowadło w Threshold (3 wizyty na run). Wejście na nie otwiera ekran jak wybór boona: 3 losowe pozycje (4 z Wider Stock), każda do kupienia raz, oferta stała w danym Threshold. Losowanie z osobnego RNG (seed runu + biom), więc nie przesuwa `G.rng` walki.
  | Pozycja | Cena | Działa przez istniejący kod |
  |---|---|---|
  | Boon (wybór 1 z 3) | 120 | `openBoonPick` |
  | Temper: ulepszenie posiadanego Common → Rare (losowy) | 90 | reguła `upgradeMax` |
  | Augment do posiadanego boona (wybór z karty) | 140 | `rollAugment(…, true)` |
  | Mend: leczenie 30% | 70 | `healPlayer` (Drought tnie) |
  | Whetstone: +15 max HP | 80 | `bonusMaxHp` |
  | Reroll +1 | 40 | `G.rerolls` |
- Budżet ok. 1–2 zakupy na Threshold; niewydane przechodzą dalej (oszczędzanie na augment przed Kingiem = decyzja). Bez podatku bossa (Kuba proponował −30%): prostsze dla nowego gracza; do rozważenia w Pakcie.
- Log: `RunLog.ev('shard:+N')`, zakupy `forge:<item>`, niewydane na koniec.

### E3 (0.97.31): krzywa Paktu 0

- `CONFIG.run.curve`: obrażenia wrogów ×1.0 / 1.15 / 1.2 / 1.2 w biomach 1–4 (na wierzch `enemyDmgMult`), leczenie z drzwi 40 → 30%, max HP z drzwi +25 → +20. Wszystko zgadnięte, kierunek z danych (85–100% HP przy bossach).
- Cel mierzalny w logu (`hpMin`, HP na wejściu do bossa): Maciej bez ulepszeń dochodzi do bossów z ok. 55–75% HP. Bot (`--balance`) tylko jako sprawdzenie, że nic nie wybuchło.
- `PACT0_BASE` przesuwa się na 0.97.31 (świadoma zmiana zwykłej gry). E1 i E2 też zmieniają zwykłą grę (Exile / Augury / Kuźnia), więc replay przesuwa się przy każdym z nich; opisane w CHANGELOG.

### Siatka celów i nagrody za pierwsze wygrane (broń × Pakt)

Przeniesione do F (decyzja 002): bez wariantów broni nagrody byłyby puste (Agnieszka). Odblokowania kafelków huba za Pakt 2 / 4 / 8 są pierwszym krokiem.

## Zdania odrębne

- Kuba: limit 3 aktywnych ulepszeń przed runem (loadout) zamiast posiadania wszystkich. Odrzucone na tę noc (UI + test), dobry kandydat po playteście.
- Tomasz: mnożnik Paktu na Embery ×0.03 i boss ×1.35 tylko z biomu. DO DECYZJI MAĆKA.
- Ola: drugie wskrzeszenie i „+1 drzwi w pierwszej komnacie” jako ulepszenia. Odrzucone (Marta: kasuje karę).
- Marta: najpierw krzywa, potem ulepszenia. Kolejność buildów E1 → E3 zostaje (reset save'a raz, na początku), ale E3 to ta sama noc.

## Co sprawdzi playtest

- Czy Augury / Exile / Kuźnia zmieniają decyzje (log: banicje, zakupy, niewydane Odłamki).
- HP na wejściu do bossów po E3 (cel 55–75%) i czy kolega nadal wygrywa w kilku podejściach.
- Ile runów do wykupienia huba (cel 5–8 wygranych).

## Jak cofnąć

- E1: `git revert` commitu 0.97.29 (save wróci do wersji 4 tylko w starszym buildzie; nowy save w wersji 5 starszy build wyzeruje – dlatego reset jest jeden).
- E2: `CONFIG.forge.on = false` (Kuźnia i Odłamki znikają) albo revert.
- E3: `CONFIG.run.curve` na 1 / 40% / 25 albo revert.

## Aneks (po E2): E3 wstrzymane, DO DECYZJI MAĆKA

Przed kodem E3 sprawdziłem krzywę naiwnym replayem logów (17 runów z logiem 2: Maciej 0.97.07–0.97.23, kolega, kolega 2; te same trafienia × mnożnik biomu,
leczenie bez zmian, bez adaptacji gracza; policzone, model pesymistyczny):

| Wariant (biomy 1–4) | Bow / Staff (7 runów): HP na wejściu do bossów | Blade (9 runów): ile replayów kończy się śmiercią |
|---|---|---|
| dziś | zwykle 75–100% | 3 (prawdziwe śmierci) |
| obrażenia ×1 / 1.1 / 1.15 / 1.2 | prawie bez zmian (Kingowi 60–93%) | 8 z 9 |
| obrażenia ×1 / 1.15 / 1.25 / 1.3 | 47–96% | 8 z 9 |
| leczenie ×0.85 (drzwi / fontanna) | 52–98% | 8 z 9 |

Wniosek: każda globalna zmiana trudności Paktu 0 uderza prawie wyłącznie w miecz (broń startowa nowych graczy, kończy bossów z kilkoma HP),
a łuku i kostura prawie nie rusza (Maciej dochodzi nimi do bossów z 85–100% HP, bo czyści komnaty bez obrażeń i leczy się w drodze).
Zgodnie z czerwoną flagą Oli i obawą Kuby (utrudniać Pakt 0 = karać nowicjusza) **E3 nie wchodzi tej nocy**. Gra bazowa zostaje.
Częściowo zadanie E3 i tak spełnia E1: Might / Vigor przycięte (max +15% / +30 HP zamiast +25% / +50), więc hub daje mniej pionowej siły.

**DO DECYZJI MAĆKA:** (a) globalna krzywa (wyżej, kosztem miecza); (b) balans broni w 0.98 (łuk / kostur czyszczą komnaty za łatwo) – moja rekomendacja,
razem z (c) Pakt jako jedyna dźwignia trudności dla doświadczonych. Marta (soulslike) zgłasza zdanie odrębne: chce (a) od razu.
