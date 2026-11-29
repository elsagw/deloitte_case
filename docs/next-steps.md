# Next steps — in scope, not done yet

Konkreta uppgifter kvar innan basen är komplett (skiljer sig från `stretch-goals.md`, som är
valfria idéer för *efter* att allt här är klart). Skrivet 2026-11-29 efter en avstämning mot
`case-brief.md`s "Måste"-lista.

## 1. Riktiga tester (prioritet 1)

Just nu finns bara **ett** smoke-test (`src/app/App.test.tsx`). Caset efterfrågar explicit
"best practices", och tester är det mest konkreta en code reviewer kan peta på direkt.

- [ ] `unsplashClient`: att 403 → `rate_limit`, nätverksfel → `network`, annat → `unknown`
      (ren logik, mockad `fetch`)
- [ ] `useDebouncedValue`: att den faktiskt väntar ut tiden (Vitests fake timers)
- [ ] `SearchBar`: att skriv → `onChange`, och att rensa-krysset dyker upp/rensar korrekt

## 2. Mobil/touch — olöst just nu

Hela hover-interaktionen (download-knapp, bildtext) bygger på musrörelse. På en touch-skärm
finns ingen riktig `:hover` — download-knappen går i praktiken inte att nå. Inte testat eller
beslutat än. Två alternativ:
- [ ] Lös det (t.ex. visa download-knappen alltid på touch-enheter), **eller**
- [ ] Flagga det medvetet som en känd begränsning i presentationen — men just nu är det
      varken löst eller dokumenterat, så ett beslut behövs oavsett.

## 3. Tangentbordsnavigering + fokus i modalen

Escape och piltangenter fungerar. Ingen fullständig fokus-trap (medveten avgränsning sen
tidigare). Inte verifierat: går det att tabba genom hela griden (bildkort → download-knapp)
på ett vettigt sätt idag?

- [ ] Testa tab-ordningen genom griden
- [ ] Besluta om en enkel fokus-trap i modalen är värt tiden, eller om det är ett medvetet
      scope-cut (bra svar på "vad hade du gjort med mer tid")
