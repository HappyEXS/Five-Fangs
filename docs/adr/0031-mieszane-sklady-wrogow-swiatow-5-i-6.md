# ADR 0031: mieszane składy wrogów w światach 5 i 6

- Status: zaakceptowany (zakres od autora gry 2026-12-27; składy wrogów i liczby do jego oceny)
- Data: 2026-12-27

## Kontekst

Autor zamknął balans bohaterów własnymi liczbami (commit „content: balans postaci”, 2026-12-27). Po nim osiem poziomów przestało być „zgodnych” (ADR 0025): w4_l2, w4_l4, w5_l3, w5_l4 i w6_l1 za trudne, w4_l6 i w5_l5 za łatwe, a skład kontrujący przegrywał z Dominixem (ADR 0029). Autor:

> teraz przeanalizuj trudność poziomów, dostosuj w świecie 5 i 6 sensowne kompozycje wrogów, w 6 świecie możesz używać wszystkich bohaterów z gry

Wcześniej autor prosił, żeby poziomy dwóch ostatnich światów były naprawdę trudne. Reguła „zgodny” mierzy trudność tylko dla składu odniesienia, a ten jest dobrany pod Cytadelę. Poziom może więc być zgodny, a mimo to łatwy dla większości innych składów. Tak było w świecie 5: Komnatę gwiazd wygrywało bez run 91% losowych składów.

## Decyzja

### Składy wrogów

- **Świat 5 (Tower of time)**: szczep Immortals w różnych ustawieniach (Enigmatix z tarczą z przodu, Xartix z podwójnym ciosem, Ultimus z kradzieżą życia, Cardinal i Polaris z tyłu), na trzech poziomach z Akronixami. Boss: Axin 3 z Xartixem, Enigmatixem, Cardinalem i Ultimusem.
- **Świat 6 (Cytadela)**: Akronix ściąga posiłki ze wszystkich szczepów. Każdy poziom ma co najmniej jednego Akronixa i własny pomysł:
  - Czaty zwiadowców: zwiadowcy i strzelcy z daleka (Defenix, Whirl-bot, Katanix, Łowca, Ignitix);
  - Koszary: tarcze z leczeniem (Pawężnik, Titan-bot, Defenix, Ice Ivy, Polaris);
  - Pracownia trucizn: trucizna z podpaleniem (Oak warrior, Kaisarix, Thermobot, Toxic Ivy, Poisonix);
  - Stajnie bestii: odrzut bestii i robotów (Hornix, Tuskovator, Ax-bot, Ironbeak, Spiker);
  - Sala wojenna: trzej Axiny z Ultimusem i Mother-tree. Wcześniej stali tu z Hornixem i Poisonixem (ADR 0029).
- **Świat 4**: składy zostają, zmieniają się tylko poziomy siły na w4_l2, w4_l4 i w4_l6.

Test reguł poziomów zamiast „Cytadela to sami Akronix” sprawdza, że każdy jej poziom ma co najmniej jednego Akronixa. Pozostałe reguły zostają bez zmian: kolejność pocztu, Axiny jako bossowie światów 3–5, wszyscy trzej przed Władcą.

### Jak dobrano poziomy siły

- **Najtrudniejsze zgodne ustawienie z zapasem.** Skrypt szukał poziomów siły o rozrzucie najwyżej 3, przy których poziom jest zgodny, a skład odniesienia wygrywa z najmniejszym zapasem życia. Zapas ma jednak dolną granicę: 4% na zwykłym poziomie, 8% na poziomie wymagającym run, a wygrana trwa najwyżej 65 s. Wygrana na 1% życia psuła się przy każdej drobnej zmianie liczb bohaterów.
- **Próbka innych składów jako druga miara.** 300 losowych piątek z form drugiego stopnia, rozwiniętych jak skład odniesienia przed poziomem (stałe ziarno), walczyło bez run i z runami planu odniesienia. Spośród zgodnych wariantów wybrany był ten, z którym wygrywa mniej takich piątek:

| Świat | Wygrywa bez run | Wygrywa z runami |
|---|---|---|
| 5 | 6–18% | 31–48% |
| 6 (bez finału) | 1–6% | 11–25% |

- **Sala wojenna jest najłatwiejsza w Cytadeli.** Siła Axinów jest stała i duża, a poziom siły nie schodzi poniżej 0, więc mocniejsza świta szybko daje „za trudny”. Z każdą świtą, która nie dawała „za trudny”, wygrywało z runami co najmniej 25% losowych składów (Ultimus z Mother-tree).

### Dominix

Po zmianach bohaterów boss z 11 000 życia był dużo trudniejszy od czwartego poziomu Cytadeli. Wśród 14 168 składów z pięciu różnych form, w pełni ulepszonych, z runami wygrywało go 0,7%, a czwarty poziom 8,1%. Życie Dominixa spadło do 7500, co daje 7,8%. Atak 300, który ustawił autor, zostaje. Skład kontrujący z ADR 0029 wygrywa bez run w 41 s z 17% życia. Skład odniesienia przegrywa z runami (Dominixowi zostaje 57% życia), a sam skład kontrujący przegrywa czwarty poziom z runami.

## Konsekwencje

- Kierunki drzewka run inaczej wypadają w mieszanej Cytadeli. Droga „najpierw odrzut” wygrywała pięć z sześciu jej poziomów, gdy stali tam sami Akronix; teraz wygrywa jeden. Na 10 poziomach wymagających run (bez finału) plan odniesienia wygrywa wszystkie, a pozostałe drogi:

| Droga | Wygrane |
|---|---|
| najpierw życie | 8 |
| najpierw atak | 7 |
| najpierw odrzut | 4 |
| najpierw szybkość | 3 |
| wszystkie kierunki po równo | 2 |

  „Najpierw szybkość” jest dokładnie na progu testu, który wymaga co najmniej trzech wygranych.
- Poziomy siły w Cytadeli wahają się od 0 do +17, bo bohaterowie szczepów są mocni już na niskich poziomach. Poziomy siły nie rosną więc z poziomu na poziom.
- Zmiana liczb bohaterów może znów przesunąć poziomy, na których stoją jako wrogowie. Dotyczy to teraz całej Cytadeli, nie tylko świata 5.
