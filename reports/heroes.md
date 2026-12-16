# Balans bohaterów

Wygenerowany przez `pnpm balance:heroes` (ADR 0024). Walki bez ulepszeń i run, każda para z obu stron pola.

## Pojedynki form tego samego stopnia

„W drużynie” to różnica pozostałego życia, gdy forma staje w trójce ludzi swojego stopnia przeciw takiej samej trójce (0 = forma ludzi z tej trójki).

### Formy bazowe

| Forma | Szczep | Wygrane | Remisy | Przegrane | W drużynie |
|---|---|---|---|---|---|
| Orb | Immortals | 5 | 0 | 0 | +60 |
| Bush | Plants | 3 | 0 | 2 | +38 |
| Monstrosity | Beasts | 3 | 0 | 2 | +31 |
| Bot | Robots | 3 | 0 | 2 | +27 |
| Miecznik | Miecznicy | 1 | 0 | 4 | 0 |
| Łucznik | Łucznicy | 0 | 0 | 5 | -18 |

Średni bilans (wygrane minus przegrane): Immortals 5.0, Plants 1.0, Beasts 1.0, Robots 1.0, Miecznicy -3.0, Łucznicy -5.0.

### Pierwsza ewolucja

| Forma | Szczep | Wygrane | Remisy | Przegrane | W drużynie |
|---|---|---|---|---|---|
| Cardinal | Immortals | 11 | 0 | 0 | +22 |
| Reaper | Beasts | 10 | 0 | 1 | 0 |
| Guardian of hell | Immortals | 8 | 1 | 2 | 0 |
| Egzo-bot | Robots | 8 | 0 | 3 | -1 |
| Ivy | Plants | 7 | 0 | 4 | +22 |
| Holo-bot | Robots | 5 | 1 | 5 | +11 |
| Batfang | Beasts | 5 | 0 | 6 | +15 |
| Trunk | Plants | 5 | 0 | 6 | +10 |
| Zbrojny | Miecznicy | 3 | 0 | 8 | 0 |
| Tarczownik | Miecznicy | 2 | 0 | 9 | -7 |
| Strzelec | Łucznicy | 1 | 0 | 10 | +19 |
| Akolita | Łucznicy | 0 | 0 | 11 | -12 |

Średni bilans (wygrane minus przegrane): Immortals 8.5, Beasts 4.0, Robots 2.5, Plants 1.0, Miecznicy -6.0, Łucznicy -10.0.

### Druga ewolucja

| Forma | Szczep | Wygrane | Remisy | Przegrane | W drużynie |
|---|---|---|---|---|---|
| Ultimus | Immortals | 22 | 1 | 0 | +48 |
| Titan-bot | Robots | 21 | 0 | 2 | +24 |
| Enigmatix | Immortals | 20 | 0 | 3 | +19 |
| Oak warrior | Plants | 19 | 0 | 4 | +45 |
| Mother-tree | Plants | 16 | 6 | 1 | -4 |
| Ignitix | Beasts | 18 | 0 | 5 | +57 |
| Xartix | Immortals | 18 | 0 | 5 | +20 |
| Ironbeak | Beasts | 16 | 0 | 7 | +39 |
| Whirl-bot | Robots | 14 | 0 | 9 | -5 |
| Tuskovator | Beasts | 13 | 0 | 10 | +21 |
| Ax-bot | Robots | 13 | 0 | 10 | -10 |
| Spiker | Beasts | 10 | 3 | 10 | +55 |
| Thermobot | Robots | 11 | 1 | 11 | +51 |
| Berserker | Miecznicy | 10 | 0 | 13 | -19 |
| Rycerz | Miecznicy | 9 | 0 | 14 | 0 |
| Ice Ivy | Plants | 5 | 5 | 13 | +46 |
| Pawężnik | Miecznicy | 7 | 1 | 15 | +12 |
| Strażnik | Miecznicy | 7 | 1 | 15 | -27 |
| Polaris | Immortals | 5 | 2 | 16 | +43 |
| Inkwizytor | Łucznicy | 4 | 1 | 18 | -19 |
| Toxic Ivy | Plants | 3 | 2 | 18 | +22 |
| Strzelec wyborowy | Łucznicy | 2 | 1 | 20 | +22 |
| Łowca | Łucznicy | 1 | 0 | 22 | +2 |
| Kapłan | Łucznicy | 0 | 0 | 23 | -19 |

Średni bilans (wygrane minus przegrane): Immortals 10.3, Robots 6.8, Plants 1.8, Beasts 6.3, Miecznicy -6.0, Łucznicy -19.0.

## Drużyny szczepów 5 na 5, ulepszenia: 0

Wiersz gra po stronie gracza; „limit” to koniec czasu, czyli przegrana gracza.

| Gracz \ Przeciwnik | Miecznicy | Łucznicy | Ludzie (mieszana) | Beasts | Immortals | Plants | Robots |
|---|---|---|---|---|---|---|---|
| Miecznicy | · | wygrana 17 s | przegrana 23 s | przegrana 14 s | przegrana 11 s | przegrana 15 s | przegrana 14 s |
| Łucznicy | przegrana 17 s | · | przegrana 9 s | przegrana 12 s | przegrana 8 s | przegrana 12 s | przegrana 10 s |
| Ludzie (mieszana) | wygrana 23 s | wygrana 9 s | · | przegrana 13 s | przegrana 12 s | przegrana 18 s | przegrana 13 s |
| Beasts | wygrana 14 s | wygrana 12 s | wygrana 13 s | · | przegrana 20 s | przegrana 26 s | wygrana 33 s |
| Immortals | wygrana 11 s | wygrana 8 s | wygrana 12 s | wygrana 20 s | · | limit 90 s | przegrana 27 s |
| Plants | wygrana 15 s | wygrana 12 s | wygrana 18 s | wygrana 26 s | limit 90 s | · | wygrana 50 s |
| Robots | wygrana 14 s | wygrana 10 s | wygrana 13 s | przegrana 33 s | wygrana 27 s | przegrana 50 s | · |

## Drużyny szczepów 5 na 5, ulepszenia: 4

Wiersz gra po stronie gracza; „limit” to koniec czasu, czyli przegrana gracza.

| Gracz \ Przeciwnik | Miecznicy | Łucznicy | Ludzie (mieszana) | Beasts | Immortals | Plants | Robots |
|---|---|---|---|---|---|---|---|
| Miecznicy | · | wygrana 17 s | przegrana 23 s | przegrana 14 s | przegrana 12 s | przegrana 17 s | przegrana 14 s |
| Łucznicy | przegrana 17 s | · | przegrana 9 s | przegrana 12 s | przegrana 8 s | przegrana 12 s | przegrana 10 s |
| Ludzie (mieszana) | wygrana 23 s | wygrana 9 s | · | przegrana 13 s | przegrana 12 s | przegrana 20 s | przegrana 13 s |
| Beasts | wygrana 14 s | wygrana 12 s | wygrana 13 s | · | przegrana 19 s | przegrana 46 s | wygrana 35 s |
| Immortals | wygrana 12 s | wygrana 8 s | wygrana 12 s | wygrana 19 s | · | limit 90 s | przegrana 27 s |
| Plants | wygrana 17 s | wygrana 12 s | wygrana 20 s | wygrana 46 s | limit 90 s | · | przegrana 75 s |
| Robots | wygrana 14 s | wygrana 10 s | wygrana 13 s | przegrana 35 s | wygrana 27 s | wygrana 75 s | · |

## Drużyny pokazowe

- Miecznicy: Strażnik, Pawężnik, Rycerz, Berserker, Zbrojny
- Łucznicy: Inkwizytor, Strzelec wyborowy, Strzelec, Łowca, Kapłan
- Ludzie (mieszana): Strażnik, Rycerz, Berserker, Strzelec wyborowy, Kapłan
- Beasts: Tuskovator, Ironbeak, Reaper, Spiker, Ignitix
- Immortals: Enigmatix, Xartix, Guardian of hell, Ultimus, Polaris
- Plants: Oak warrior, Trunk, Toxic Ivy, Ice Ivy, Mother-tree
- Robots: Titan-bot, Ax-bot, Whirl-bot, Thermobot, Egzo-bot
