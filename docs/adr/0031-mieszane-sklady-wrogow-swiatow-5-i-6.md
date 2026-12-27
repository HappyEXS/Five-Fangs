# ADR 0031: mieszane składy wrogów w światach 5 i 6

- Status: zaakceptowany (zakres od autora gry 2026-12-27; składy wrogów i liczby do jego oceny)
- Data: 2026-12-27

## Kontekst

Autor zamknął balans bohaterów własnymi liczbami (commit „content: balans postaci”, 2026-12-27). Po nim osiem poziomów przestało być „zgodnych” (ADR 0025): w4_l2, w4_l4, w5_l3, w5_l4 i w6_l1 za trudne, w4_l6 i w5_l5 za łatwe, a skład kontrujący przegrywał z Dominixem (ADR 0029). Autor:

> teraz przeanalizuj trudność poziomów, dostosuj w świecie 5 i 6 sensowne kompozycje wrogów, w 6 świecie możesz używać wszystkich bohaterów z gry

Po pierwszej wersji tej decyzji autor zmienił jeszcze kilka liczb (atak Spikera i Ignitixa, odrzut Toxic Ivy, tempo Thermobota) i dodał:

> dostosuj znowu poziomy w świece 5 i 6. Nie używaj mieczników i łóczników. Spraw aby poziomy były trudne do przejścia nawet z runami

Reguła „zgodny” mierzy trudność tylko dla składu odniesienia i tylko na granicy wygranej. Poziom może więc być zgodny, a mimo to łatwy dla większości innych składów albo łatwy z runami. Tak było w świecie 5: Komnatę gwiazd wygrywało bez run 91% losowych składów, a skład odniesienia z runami kończył zwykłe poziomy z 20–50% życia.

## Decyzja

### Składy wrogów

- **Bez ludzi.** W światach 5 i 6 nie stoją Miecznicy ani Łucznicy, tylko szczepy ze szkiców i Akronix.
- **Świat 5 (Tower of time)**: szczep Immortals w różnych ustawieniach (Enigmatix z tarczą, Xartix z podwójnym ciosem, Ultimus z kradzieżą życia, Cardinal i Polaris z tyłu), na trzech poziomach z Akronixami. Boss: Axin 3 z Kaisarixem, Enigmatixem, Ultimusem i Polarisem.
- **Świat 6 (Cytadela)**: Akronix ściąga posiłki ze wszystkich szczepów. Każdy poziom ma co najmniej jednego Akronixa i własny pomysł:
  - Czaty zwiadowców: zwiadowcy i strzelcy z daleka (Defenix, Whirl-bot, Katanix, Ignitix, Polaris);
  - Koszary: tarcze z leczeniem (Defenix, Titan-bot, Xartix, Ice Ivy, Ignitix);
  - Pracownia trucizn: trucizna z podpaleniem (Oak warrior, Ax-bot, Thermobot, Toxic Ivy, Poisonix);
  - Stajnie bestii: ciężki front z odrzutem (Hornix, Oak warrior, Ax-bot, Tuskovator, Ignitix);
  - Sala wojenna: trzej Axiny z Thermobotem i Ice Ivy. Wcześniej stali tu z Hornixem i Poisonixem (ADR 0029).
- **Świat 4**: składy zostają. Nowe poziomy siły dostały w4_l2, w4_l4 i w4_l6 po pierwszej zmianie liczb, a w4_l3 i w4_l5 po drugiej (osłabione Spiker i Ignitix stoją właśnie tam).

Test reguł poziomów zamiast „Cytadela to sami Akronix” sprawdza, że każdy jej poziom ma co najmniej jednego Akronixa. Pozostałe reguły zostają bez zmian: kolejność pocztu, Axiny jako bossowie światów 3–5, wszyscy trzej przed Władcą.

### Jak dobrano poziomy siły

- **Najtrudniejsze zgodne ustawienie, mierzone z runami.** Skrypt szukał poziomów siły o rozrzucie najwyżej 3, przy których poziom jest zgodny, a skład odniesienia **z runami** wygrywa z najmniejszym zapasem życia. Dotyczy to także zwykłych poziomów, które wymagają tylko wygranej bez run. Dolna granica zapasu to 3% życia (bez run i z runami), a wygrana trwa najwyżej 65 s. Pierwsza wersja trzymała 4% i 8% zapasu, żeby drobne zmiany liczb bohaterów nie przewracały poziomów; autor wolał trudność.
- **Próbka innych składów jako druga miara.** 300 losowych piątek z form drugiego stopnia, rozwiniętych jak skład odniesienia przed poziomem (stałe ziarno), walczyło bez run i z runami planu odniesienia. Na każdy poziom skrypt stroił 4–7 składów wrogów i wybierał ten, z którym wygrywa najmniej takich piątek:

| Świat | Wygrywa bez run | Wygrywa z runami | Pierwsza wersja, z runami |
|---|---|---|---|
| 5 | 1–8% | 13–26% | 31–48% |
| 6 (bez finału) | 0–3% | 7–15% | 11–25% |

- **Każdy kierunek drzewka run ma wygrywać co najmniej trzy poziomy wymagające run** (test reguł poziomów). Przy tak małym zapasie droga „najpierw szybkość” wygrywała tylko dwa, więc skrypt stroił jeszcze raz Czaty zwiadowców i Pracownię trucizn z warunkiem, że ta droga wygrywa. Pracownia trucizn z Ax-botem zamiast Kaisarixa spełnia go bez utraty trudności.
- **Sala wojenna jest najłatwiejsza w Cytadeli.** Siła Axinów jest stała i duża, a poziom siły nie schodzi poniżej 0. Dlatego mocniejsza świta szybko daje „za trudny”: skład odniesienia przegrywa nawet z runami.

### Dominix

Po zmianach bohaterów boss z 11 000 życia był dużo trudniejszy od czwartego poziomu Cytadeli. Wśród 14 168 składów z pięciu różnych form, w pełni ulepszonych, z runami wygrywało go 0,7%, a czwarty poziom 8,1%. Życie Dominixa spadło do 7500, co dało 7,8%. Atak 300, który ustawił autor, zostaje. Skład kontrujący z ADR 0029 wygrywa bez run (po drugiej zmianie liczb w 40 s z 41% życia). Skład odniesienia przegrywa z runami, a sam skład kontrujący przegrywa czwarty poziom z runami.

## Konsekwencje

- Skład odniesienia przechodzi światy 5 i 6 z runami na styk (3–7% życia). Drobna zmiana liczb postaci, które stoją na tych poziomach, może przewrócić poziom na „za trudny”. Wtedy trzeba go dostroić skryptem.
- Kierunki drzewka run inaczej wypadają w mieszanej Cytadeli. Droga „najpierw odrzut” wygrywała pięć z sześciu jej poziomów, gdy stali tam sami Akronix; teraz wygrywa dwa. Na 10 poziomach wymagających run (bez finału) plan odniesienia wygrywa wszystkie, a pozostałe drogi:

| Droga | Wygrane |
|---|---|
| najpierw życie | 8 |
| najpierw atak | 8 |
| najpierw odrzut | 5 |
| najpierw szybkość | 3 |
| wszystkie kierunki po równo | 2 |

  „Najpierw szybkość” jest dokładnie na progu testu, który wymaga co najmniej trzech wygranych.
- Poziomy siły w Cytadeli wahają się od 0 do +15, bo bohaterowie szczepów są mocni już na niskich poziomach. Poziomy siły nie rosną więc z poziomu na poziom.
