# ADR 0030: podpalenie, obrażenia w czasie, które blokują leczenie

- Status: zaakceptowany (mechanikę i parametry wybrał autor gry 2026-12-27; liczby Thermobota do jego oceny)
- Data: 2026-12-27

## Kontekst

Autor gry chce, żeby Robots kontrowali Plants. Siła Plants to leczenie: Ice Ivy leczy całą drużynę co sekundę, a Mother-tree stoi z tyłu i przyzywa krzaki. Skan samych liczb (2026-12-26) znalazł układy, w których Robots wygrywają z Plants, ale tylko na styk: bez ulepszeń w 82–83 s przy limicie 90 s, za cenę ataku Thermobota 50 i Mother-tree z 3000 życia zamiast 5000. Okno było wąskie: odrobinę mocniejsi Robots zaczynali wygrywać ze wszystkimi.

Żadna cecha z zamkniętego zestawu (ADR 0009) nie odpowiada na leczenie. Autor wybrał nową: **podpalenie Thermobota**, które zadaje obrażenia w czasie i blokuje leczenie. Zdecydował też, że blokada jest całkowita, trwa 2 s po trafieniu, a bazowy atak Thermobota spada, żeby nie stał się najmocniejszą formą w drużynie.

## Decyzja

### Mechanika

Podpalenie (`burn`) to trzeci rodzaj obrażeń w czasie, obok krwawienia i trucizny (ADR 0021), z tymi samymi parametrami w treści (`damage`, `interval` domyślnie 1 s, `duration`) i tymi samymi zasadami: nałożenie każdym trafieniem (także pociskiem przebijającym i ciosem obszarowym), odnowienie liczby tyknięć kolejnym trafieniem, jeden efekt rodzaju na jednostkę (silniejszy wygrywa), tarcza zmniejsza obrażenia efektu, unik znosi go razem z trafieniem, śmierć go zdejmuje. Jednostka ma najwyżej jedną z cech `bleed`, `poison`, `burn`; walidator treści to sprawdza.

Do tego: **dopóki efekt ma tyknięcia, trafiony nie dostaje żadnego leczenia**: ani okresowego własnego, ani od drużyny, ani z kradzieży życia. Dotyczy to także przyzwanych.

- **Gdzie.** W fazie rozstrzygnięcia, przed nałożeniem kolejki, osobne przejście (`blockBurningHeals`) zeruje leczenie z kolejki każdej podpalonej jednostki. Leczenie jest wtedy już zebrane w całości, więc podpalenie z trafienia w tym samym ticku blokuje także kradzież życia, którą jednostka o niższym id dopisała wcześniej w tej samej fazie. Kolejność id nie decyduje, jak w reszcie rozstrzygnięcia.
- **Koniec blokady.** Ostatnie tyknięcie zdejmuje efekt w fazie cech, przed rozstrzygnięciem, więc leczenie z ticka ostatniego tyknięcia już działa. Przy podpaleniu na 2 s co 1 s blokada trwa od trafienia przez 60 ticków.
- **Statystyka leczenia** (`healingDone`) liczy leczenie dane, także to, które przepadło przez podpalenie, tak jak dotąd liczyła nadmiar ponad pełne życie. Wynik walki nie pokazuje jej graczowi.
- Obrażenia podpalenia, tak jak pozostałych efektów, nie rosną z ulepszeniami ani z poziomem wroga.

### Walka bez podpalenia nie płaci

Tablice efektów mają miejsce na trzy rodzaje (`DOT_BURN = 2` jest ostatni) tylko w walce, w której ktoś podpala; walka z samym krwawieniem albo trucizną ma tablice na dwa rodzaje, jak przed tą zmianą (`state.dotKinds`). Dzięki temu hashe wszystkich dotychczasowych walk golden się nie zmieniły. Flaga walki `hasBurn` (liczona przy tworzeniu, także z cech przyzwanych) włącza przejście blokady; bez niej rozstrzygnięcie sprawdza jedną flagę na tick.

### Thermobot

Atak 30 (wcześniej u autora 50), pocisk przebijający, podpalenie 8 co sekundę przez 2 s. Życie 800 i odstęp ataku 1,2 s to liczby autora. Wybór z siatki ataku 20–45 i obrażeń podpalenia 0–40 na liczbach autora z 2026-12-27:

| Thermobot | Robots z Plants: bez ulepszeń / z czterema | Wartość w drużynie (na swoim miejscu / w środku) |
|---|---|---|
| atak 45, bez podpalenia | przegrana 29 s / limit czasu | +13% / +24% |
| atak 30, podpalenie 8 przez 2 s (wybrany) | wygrana 80 s / wygrana 62 s | +23% / +31% |
| atak 35, podpalenie 5 | wygrana 70 s / wygrana 58 s | +25% / +31% |
| atak 35, podpalenie 8 | wygrana 60 s / wygrana 56 s | +25% / +31% |

Wybrany wariant zostawia Thermobota za Ignitixem (+26% / +35%), zgodnie z życzeniem autora. Mocniejsze podpalenie (od 20 przy ataku 30, od 10 przy ataku 40) daje Robots wygraną także z Beasts, a wtedy Beasts nie wygrywają z nikim.

## Konsekwencje

- Robots kontrują Plants pewniej niż przy samych liczbach, bez osłabiania Mother-tree ani Ice Ivy.
- Podpalenie kontruje też kradzież życia Ultimusa: Robots wygrywają teraz z Immortals. Na liczbach autora z 2026-12-27 Immortals przy czterech ulepszeniach przegrywają przez to ze wszystkimi szczepami (z Beasts przegrywają niezależnie od Thermobota). Reguła równowagi szczepów (ADR 0024) przechodzi z każdą drobną poprawą Immortals, np. z wcześniejszą wartością autora: Xartix atak 80, Ultimus 800 życia albo Enigmatix 850 życia. Decyzja należy do autora.
- 17 dotychczasowych walk golden zachowuje hashe; doszła walka `burning`, w której blokada zmienia wynik (z krwawieniem zamiast podpalenia ta sama walka kończy się przegraną).
- Pomiar A/B w jednym procesie (21 rund po 400 walk, obie kolejności wczytania): zwykła walka 5 na 5 1,00–1,03 czasu sprzed zmiany na minimach, walka z krwawieniem i trucizną 1,00–1,05; pomiar kontrolny tej samej wersji po obu stronach daje do 1,03, więc różnica mieści się w szumie. Pierwsza wersja sprawdzała blokadę wewnątrz `applyPending` i spowalniała zwykłą walkę o 5–10%: dłuższa funkcja przestała być wstawiana w pętlę rozstrzygnięcia.
- Znaczek płomienia (`fx/burn`) stoi obok kropel krwawienia i trucizny za paskiem życia; atlas urósł o jeden sprite.

## Odrzucone warianty

- **Sama blokada, bez obrażeń.** Proponowana jako bezpieczniejsza dla siły Thermobota w drużynie; autor wybrał obrażenia z niższym atakiem bazowym.
- **Blokada częściowa (procent).** Łatwiejsza do strojenia, ale trudniejsza do odczytania w walce.
- **Osobny stan blokady obok efektów** (licznik ticków na jednostkę). Duplikowałby nałożenie, odnowienie, zdejmowanie przy śmierci i rysowanie znaczka, które efekty już mają.
- **Sprawdzanie blokady przy dopisywaniu leczenia do kolejki.** Kradzież życia jednostki o niższym id trafiłaby do kolejki przed podpaleniem z tego samego ticka, więc wynik zależałby od kolejności id.
- **Same liczby:** Thermobot atak 50, Mother-tree 3000 życia, Toxic Ivy co 1,2 s i Titan-bot 1200 życia. Robots wygrywali z Plants bez ulepszeń dopiero w 83 s, a Mother-tree spadał w drużynie do −31%.
