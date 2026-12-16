# ADR 0029: boss finałowy spoza szczepów i napisy końcowe

- Status: zaakceptowany (pomysł i decyzje od autora gry; wygląd, nazwa, liczby i treść napisów to propozycja wykonawcy, do jego oceny)
- Data: 2026-12-12

## Kontekst

W finale gry („Tron Axinów”) stali trzej Axiny ze świtą, bo autor gry miał zaprojektować bossa później. Autor:

> Chciałbym jeszcze aby sam koniec gry był bardziej specjalny, dodaj bosa finałowego do ostatniego poziomu, którego nie będzie na liście heroes, powinien być zdecydowanie wiekszy od pozostałych i mocny. Dodaj również specjalne napisy po pokonaniu ostatniego poziomu

Jego decyzje na pytania wykonawcy:

- **Władca Akronix**: przywódca szczepu w czarnej zbroi z koroną z kolców, czerwoną przepaską na oczach i dwuręcznym mieczem.
- **Ciężki wojownik z istniejących cech**: bez nowej mechaniki w symulacji.
- **Boss stoi na ostatnim poziomie sam.**
- **Napisy**: epilog, wynik gracza, twórca gry; przewijane jak w filmie, z przyciskiem „Pomiń”.

## Decyzja

### Boss

- Jednostka `dominix` („Dominix”) w `units/enemies.json`: walczy wręcz, ma 11 000 życia, zadaje 300 obrażeń co ok. 2,9 s (autor podniósł atak z 200 sam, 2026-12-15) (`cleave`), chodzi wolno (40), ma zasięg 45, odrzut 300, tarczę 20%, cios obszarowy o promieniu 300 (fala z miecza dosięga prawie całego szyku gracza) i szał poniżej połowy życia (+50% ataku). Skala 2,2: największy Axin ma 1,5, zwykłe postacie ok. 1,4.
- **Boss spoza szczepów**: nie jest formą żadnej linii ani członkiem szczepu wrogów (`isSoloBoss` w `game/finale.ts`). Dlatego nie ma go w zakładce Bohaterowie, a arena go nie losuje. Nowe pole w danych nie było potrzebne.
- Grafika powstaje skryptem jak reszta Akronix (`scripts/lib/skins/akronix/dominix.ts`), w zwykłej gęstości atlasu. W podwójnej rozdzielczości ekranu boss jest odrobinę mniej ostry od reszty postaci; osobna gęstość dla jednej skórki wymagałaby zmiany formatu atlasu, na razie niepotrzebnej.
- **Ostatni poziom** (`w6_l6`): Dominix sam, na poziomie siły 0, w środkowym miejscu pozycji wroga (slot 2). Stamtąd na mapie nie zasłania go tabliczka poziomu, a w walce ma więcej drogi do składu gracza.
- **Trzej Axiny przechodzą na przedostatni poziom** („Sala wojenna”: wszyscy trzej z Hornixem i Poisonixem), przestrojony jak każdy boss.
- **Wyjątki od reguł poziomów (ADR 0025)**: ostatni poziom ma jednego wroga zamiast 3–5 i nie stoi „od frontu”. Test `level-rules.test.ts` sprawdza je jawnie.

### Trudność finału (przestrojenie z 2026-12-15)

Pierwsza wersja (8000 życia, rozprysk 70) była strojona jak każdy boss: skład odniesienia przegrywał bez run i wygrywał z runami. Okazała się dużo łatwiejsza od Cytadeli. Autor:

> Jedynie poziom z bossem Dominixem chciałbym żeby był duzo trudniejszy niż teraz, tak aby był porównywalnie trudny z poziomem 4, ale żeby inny typ składu lepiej się w nim spisywał

Miarą była próbka 3036 składów: piątki z 24 form drugiego stopnia, w pełni ulepszone, w szyku od najkrótszego zasięgu. Każdy skład walczył bez run i z runami planu odniesienia sprzed poziomu.

| Poziom | Wygrywa bez run | Wygrywa z runami | Komu idzie najlepiej |
|---|---|---|---|
| w6_l4 (czwarty poziom Cytadeli) | 1% | 14% | strzelcy z przebiciem i trucizną (spiker, toxic_ivy, polaris); pięciu strzelców wygrywa w 27% |
| w6_l6, pierwsza wersja Dominixa | 55% | 90% | prawie każdemu |
| w6_l6, Dominix po przestrojeniu | 2% | 14% | wytrzymały front (enigmatix z tarczą, whirl_bot z unikiem), leczenie całej drużyny (ice_ivy) i mocni strzelcy z tyłu (ignitix); pięciu strzelców nie wygrywa wcale, spiker, toxic_ivy i polaris prawie nigdy |

Różnicę robi promień ciosu obszarowego. Fala Dominixa rani prawie cały szyk naraz. Przebicie i trucizna są przeciw jednemu wrogowi mało warte, a krusi strzelcy giną od kilku fal. Wygrywa skład, który przyjmuje ciosy z przodu i leczy wszystkich. Bez rozprysku boss jest trywialny (wygrywa prawie każdy skład), a z rozpryskiem na całe pole bez odrzutu znów wygrywają strzelcy.

- **Nowa reguła dla finału**: boss premiujący inny typ składu niż skład odniesienia nie może dać mu wygranej z runami, bo skład odniesienia należy do najlepszych na w6_l4. Dlatego poziom finałowy jest „zgodny”, gdy skład odniesienia przegrywa bez run i z runami, a bez run wygrywa **skład kontrujący** z pola `finale` w `balance/reference-squads.json`: enigmatix, whirl_bot, archer_b2, ice_ivy, ignitix, wszyscy C4 (wygrana w 53 s, z 61% życia). `pnpm balance` ocenia finał według tej reguły i podaje wynik składu kontrującego pod tabelą. Tabela „Inne drogi przez drzewko run” pomija finał.
- Test reguł poziomów sprawdza też zależność w drugą stronę: skład kontrujący przegrywa w6_l4 nawet z runami, które gracz ma przed tym poziomem, a skład odniesienia ją wygrywa. To przypina życzenie autora, że oba poziomy kontrują inne składy.
- Rozprysk o promieniu 300 to wartość z danych. Dalej działa „tylko dla ataku wręcz” i „pełne obrażenia w promieniu od celu”, więc symulacja i hashe golden są bez zmian.

### Napisy końcowe

- Nowa scena `credits`. Pojawia się po OK na ekranie wyniku pierwszej wygranej na ostatnim poziomie; ten wynik ma dodatkowy wiersz „Władca Akronix upadł. Wszystkie światy są wolne.”. Po przejściu gry ustawienia mają przycisk „Napisy końcowe”.
- Tło Cytadeli, na scenie skład gracza bez wrogów. Napisy przewijają się w górę nad postaciami przez ok. 40 s (animacja CSS, poza pętlą renderera):
  - nazwa „Koniec najazdu”;
  - trzy zdania epilogu;
  - wynik: rozegrane walki (ADR 0028) i suma najlepszych czasów wszystkich poziomów;
  - twórca gry: „HappyEXS” (podpis do potwierdzenia przez autora);
  - „Dziękujemy za grę!” i przycisk „Wróć na mapę”.
- „Pomiń” od razu pokazuje ostatnią planszę. Kto wyłączył animacje w systemie, dostaje napisy bez przewijania.

## Konsekwencje

- Atlas urósł o jedną skórkę (ok. 14 KB); symulacja i hashe golden bez zmian.
- Następny boss spoza szczepów (np. gdyby autor chciał ich więcej) działa tak samo: wystarczy jednostka, której nie ma w liniach ani szczepach.
- Arena i Bohaterowie rozpoznają takiego bossa po braku przynależności. Postać z poziomu, którą ktoś zapomni wpisać do szczepu, też zostanie uznana za bossa; test reguł poziomów pilnuje, żeby poza finałem takich nie było.

## Odrzucone warianty

- **Boss w szczepie Akronix ze stopniem „finał”**: pokazywałby go w Bohaterach, czego autor nie chciał.
- **Nowa zdolność bossa**: autor wybrał istniejące cechy.
- **Obstawa z Axinów**: autor wybrał bossa samego.
- **Jedna plansza zamiast przewijania**: autor wybrał napisy jak w filmie.
- **Trudniejszy finał przez samo życie i atak** (bez zmiany rozprysku): na trudności w6_l4 wygrywałby ten sam typ składu co tam, a autor chciał innego.
- **Cios w ostatniego w szyku** (cecha `targetLast`): działa tylko dla pocisków, a Dominix walczy wręcz; nowa mechanika była poza zakresem.
