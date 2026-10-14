# Decyzja 002: Faza F – warianty broni (noc 2026-10-15)

Brief: `docs/decisions/briefs/002-warianty-broni.md`. Rada: 5 person.

## Co powiedziała rada (skrót)

| Persona | Blade | Bow | Staff | Odblokowanie / nagroda | Czerwone flagi |
|---|---|---|---|---|---|
| Ola (niedzielna) | Twin Fangs (Riposte to dla niej ściana) | Volley („kupię pierwsze”) | Orbit | pierwsza wygrana bronią na Pakcie 0; trofeum przy broni | ukryte liczniki; strzały na podłodze nie mogą wyglądać jak pociski wrogów |
| Kuba (roguelite) | Riposte (boony Special przy udanym parowaniu) | Volley (bez ładowania, 14 obr. co 0.3 s, 8 strzał, powrót 12) | Glyphs (3 pułapki, boon Special przy wybuchu) | pierwsza wygrana bronią, dowolny Pakt; nagroda: nowy augment w puli | Twin Fangs / Mark = liczby; wariant lepszy od bazy pod każdym względem |
| Marta (soulslike) | Riposte (okno 0.18 s, pudło 0.4 s bez uniku, ×2.5, AoE nieparowalne) | Volley (8 strzał, 6 s, telegraf powrotu 0.15 s) | Glyphs (3, uzbrojenie 0.6 s) | Pakt ≥ 2; nagroda nigdy moc | Orbit / Mark = auto-damage; bot nie stroi okna parowania; odbity pocisk nie odpala boonów ataku |
| Tomasz (systemy) | Riposte (krytyk wspólnym mnożnikiem, bez osobnego ×3) | Volley z limitem 6, powrót 12, osobny `kind` | Glyphs z wygasaniem 8 s | Pakt ≥ 4; zero mocy | Mark ×2 na bossie = dominacja; Twin Fangs = 1.67× procków; każde źródło trafień z `RunLog.ev` |
| Agnieszka (producent) | Twin Fangs (S); Riposte M, później | Hunter's Mark (S); Volley M/L, ryzyko wydajności | Glyphs (S) | Pakt ≥ 2; przełącznik na karcie broni, bez nowego ekranu; bez `saveVersion` | wariant bazowy nietknięty (replay Paktu 0) |

## Konflikty

1. **Blade:** Riposte (Kuba, Marta, Tomasz) vs Twin Fangs (Ola, Agnieszka). Twin Fangs odrzucone przez trzech jako „liczby + procki”. → **Riposte.** Zdanie odrębne Oli: okno parowania to dla niedzielnego gracza ściana; odpowiedź: baza zostaje, wariant jest dla tych, którzy chcą czytać ataki.
2. **Bow:** Volley (4 z 5) vs Hunter's Mark (Agnieszka, koszt). Mark odrzucony przez Martę i Tomasza (×2 na bossie = dominacja). → **Volley z limitem 6 strzał** (wydajność, Tomasz).
3. **Staff:** Glyphs (4 z 5) vs Orbit (Ola). → **Glyphs** z wygasaniem.
4. **Odblokowanie:** Pakt 0 (Ola, Kuba) / 2 (Marta, Agnieszka) / 4 (Tomasz). → **mediana: wygrana daną bronią na Pakcie ≥ 2.**
5. **Nagroda za pierwszą wygraną wariantem:** wszyscy: bez mocy. Augment do puli (Kuba) to mała moc. → **Znak (✦) i własny rekord wariantu na karcie broni** (rekordy wariantów w kluczu Paktu, przeżywają resety save'a). Augment Kuby DO DECYZJI MAĆKA.

## Decyzja (build 0.97.31)

Liczby zgadnięte (oznaczone), wszystkie w `CONFIG.variants`. Wariant bazowy nietknięty (replay Paktu 0 musi przejść).

- **Blade · Riposte:** RMB zamiast wypadu: zasłona przez 0.22 s (zgadnięte, między Martą 0.18 i Kubą 0.25). Paruje ciosy z bliska (źródło ≤ ok. 110 px) i pociski;
  nie paruje znaków na ziemi (kręgi, strefy, kałuże, pierścienie, linie korzeni, szczeliny, lawa). Udane: zero obrażeń, 0.25 s nietykalności, odpalają się boony / augmenty Special,
  następny cios w ciągu 1.5 s jest **krytykiem typu Special** (wspólny mnożnik krytyka, Tomasz), odnowienie 0.3 s. Pudło: 0.4 s bez ataku i uniku, odnowienie 1.2 s. Pocisk sparowany znika (bez odbicia: DO DECYZJI MAĆKA).
- **Bow · Volley:** bez ładowania: strzał co 0.3 s za 14 (ok. 47 DPS, baza 45). Strzała po trafieniu / końcu lotu zostaje wbita w podłogę (max 6, 6 s, inny wygląd niż pociski wrogów: biała z cyjanowym pierzyskiem, stoi pionowo).
  RMB (odnowienie 4 s): wszystkie wbite wracają do gracza przez wrogów po 12 obr. (typ Special, raz na wroga na strzałę), z telegrafem linii 0.15 s. Bez wbitych RMB nic nie robi.
- **Staff · Glyphs:** RMB stawia glif (zużywa ładunek jak runa), uzbraja się 0.6 s, wybucha, gdy wróg wejdzie w ¾ promienia; najwyżej 3 (czwarty zastępuje najstarszy), gasną po 10 s, odnowienie 2.5 s.
- **Hub:** na karcie broni przełącznik „Base / wariant”; zablokowany pokazuje warunek. Wybór w save (`variants`, bez nowego `saveVersion`). Znak ✦ po pierwszej wygranej wariantem.
- Log: `parry`, `parryMiss`, `riposte`, `recall`, `glyph`, `glyphFade`; run ma `variant`. Codex: tabela wariantów. Lab: bez nowej sceny (≤ 6 strzał, ≤ 3 glify; Volley do sprawdzenia benchem).

## Co sprawdzi playtest

- Riposte: czy okno 0.22 s jest uczciwe na Kingu / dworze (bot paruje idealnie, więc nie stroję botem).
- Volley: czy wbite strzały czytają się inaczej niż pociski wrogów; czy powrót przez tłum nie dominuje.
- Glyphs: czy pułapki nie robią z Kilna (stoi) kampy.

## Jak cofnąć

`CONFIG.variants.on = false` (przełącznik znika, gra = baza) albo `git revert`.
