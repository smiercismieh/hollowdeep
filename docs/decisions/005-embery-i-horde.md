# Decyzja 005: Embery z wrogów i drzwi, Horde bez Emberów (0.97.40, 2026-10-15)

Źródło: log i feedback Michała z 0.97.39 (6 runów, `playtests/2026-10-15-michal.json`, wnioski w `PLAYTESTS.md`). Decyzje Maćka z 2026-10-15 (pytania po analizie).

## Dane (policzone z logu i kodu)

- Hub bez bramek Paktu (3930) + Augury (850) wykupiony po 5 runach; tylko 3 doszły dalej niż Warden.
- Śmierć na Kingu: 1348 Emberów (1239 z kapliczek) wobec 1652 za wygraną kosturem (82%).
- Drzwi z Emberami: 20 + 4 × numer komnaty (40–100), czyli kilka % przychodu; resztę dają zabójstwa i mnożnik bossa ×1.35.
- Horde 2: 499 zabójstw vs 422 bez Horde, każdy wróg upuszcza Embery; komnaty biomów 1–2 bez obrażeń w obu runach.

## Decyzje Maćka

1. **Mniej z zabójstw, więcej z drzwi:** wrogowie (nie bossowie) ×0.6 (`CONFIG.run.killEmberMult`), drzwi 40 + 8 na komnatę. Wybór drzwi z Emberami ma znowu znaczyć. Liczby zgadnięte.
2. **Horde bez Emberów za dodatkowych wrogów:** upuszczanie × 1 / (1 + budżet fali). Nagrodą za Pakt zostaje mnożnik bankowanych Emberów.
3. **Ceny punktów Paktu i bramki 4 / 8: bez zmian**, czekamy na log Michała z wygranej na Pakcie 4 i 8 (#104).
4. Build 0.97.40 z poprawkami #101, #102, #105, #106.

## Odrzucone w tej rundzie

- Tylko droższy hub (×1.5): prostsze, ale drzwi z Emberami dalej nic nie znaczą.
- Pakiet Tomasza (mnożnik Paktu 0.03, boss ×1.35 tylko na Embery z biomu): nie rusza Paktu 0, a tam był problem Michała. Zostaje DO DECYZJI na później.

## Technicznie

Skalowanie po dotychczasowych losowaniach (`emberDropValue`, ułamek w `G.emberFrac`), więc `G.rng` się nie zmienia, a replay Paktu 0 względem 0.97.24 dalej się zgadza (jego ślad nie zawiera Emberów). Weekly `ruleset` 2.

## Co sprawdzi playtest

- Embery na run (wygrana / późna śmierć) i liczba runów do wykupienia huba; czy drzwi z Emberami są brane częściej.
- Bot (god mode, własny wybór drzwi, 4 seedy): średnio ok. −9% (od −28% do +7%), więc spadek zależy od drzwi; prawdziwy gracz, który drzwi z Emberami nie bierze, dostanie ok. 30% mniej.

## Jak cofnąć

`killEmberMult` 1, `embersBonusBase` 20, `embersBonusPerChamber` 4; Horde: usunąć dzielnik w `emberDropValue`.

## Aneks (0.97.42): mnożnik Emberów Paktu

Po wygranej Michała na Pakcie 8 (×1.8, ok. 3 500 Emberów z jednego runu) Maciej wybrał wariant pośredni między 0.10 a propozycją Tomasza (0.03): **0.05 na punkt** (Pakt 8 ×1.4, Pakt 30 ×2.5). Boss ×1.35 tylko na Embery z biomu (druga część pakietu Tomasza) bez zmian.
