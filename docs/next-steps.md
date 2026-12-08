# Next steps — in scope, not done yet

Konkreta uppgifter kvar innan basen är komplett (skiljer sig från `stretch-goals.md`, som är
valfria idéer för *efter* att allt här är klart). Skrivet 2026-11-29 efter en avstämning mot
`case-brief.md`s "Måste"-lista.

## 1. Riktiga tester (prioritet 1)

Just nu finns bara **ett** smoke-test (`src/app/App.test.tsx`). Caset efterfrågar explicit
"best practices", och tester är det mest konkreta en code reviewer kan peta på direkt.

- [x] **CI-pipeline** (2026-12-01) — lint, typkontroll, bygge och tester körs automatiskt vid
      varje push/PR. Motivering i `tech-decisions.md` ("CI").
- [x] **Bugg hittad och lagad med ett regressionstest** (2026-12-01) — saknad API-nyckel
      rapporterades som ett *nätverksfel* ("check your connection"), eftersom nyckelkontrollen
      låg inuti `try`-blocket runt `fetch` och fångades av dess `catch`. Nu ett tydligt
      setup-fel, och inget anrop görs alls utan nyckel. Testet skrevs *först* och var rött
      (bevis på buggen), sen lagades koden tills det blev grönt. Det avslöjade även att nyckeln
      lästes en gång vid modulladdning, vilket gjorde koden otestbar — läses nu vid anrop.
- [x] `unsplashClient` (2026-12-01) — 17 tester: felmappning (403 → `rate_limit`, 500 →
      `unknown`, nätverksfel → `network`), sidlogik (`nextPage`, sista sidan, 0 träffar),
      `Link`-headern för trending, rätt query-parametrar (`per_page=30`, `order_by=popular`),
      nyckeln i header och inte i URL:en, och att `registerDownload` sväljer fel. Testas via
      de publika funktionerna, inte interna hjälpfunktioner. Verifierat att testerna faktiskt
      larmar: fyra medvetet inlagda buggar gav alla röd körning.
- [x] `useDebouncedValue` (2026-12-01) — första värdet direkt (ingen fördröjning vid
      sidladdning), väntar ut 400 ms, hoppar över mellanvärden vid snabbt skrivande ("cats" ger
      EN sökning, inte fyra), och ingen kvarglömd timer efter unmount. Fake timers → snabbt och
      deterministiskt, inga "flaky" tidsberoende tester i CI.
- [x] `useHasInteracted` (2026-12-01) — false innan klick, true efter klick, och att bara
      musrörelse *inte* räknas. Båda hooksen verifierade med fyra medvetet inlagda buggar —
      alla gav röd körning.
- [x] **Rensning** (2026-12-01) — 7 tester borttagna som testade sådant man märker direkt
      genom att klicka runt, eller som överlappade andra (se "Teststrategi" i
      `tech-decisions.md`).
- [x] `SearchBar` (2026-12-01) — bara fokusringen (Tab → ring, musklick → ingen ring, och
      att ett tidigare klick inte döljer ringen för alltid). Skriv/rensa täcks av
      integrationstesterna nedan.
- [x] **Integrationstester för `PhotoSearchPage`** (2026-12-01) — 7 tester, hela sidan med
      riktiga hooks/komponenter, bara nätverket och masonry-griden fejkade: trending vid
      start, "cats" → exakt ett anrop, 0 träffar → lugnt "No results" (inte fel), 403 →
      felruta + fungerande retry, tema söker utan att skrivas i rutan, skriva efter tema
      avaktiverar temat, rensa → tillbaka till trending.
- [x] **Integrationstester för `PhotoModal`** (2026-12-01) — 8 tester, hela routingen
      (`AppRoutes`) med riktiga `PhotoCard`s: öppnas ovanpå griden utan extra API-anrop, fokus
      flyttas in i modalen, piltangenter fram/bak, stäng efter bläddring → direkt tillbaka
      till griden (inte till föregående bild), download registreras hos Unsplash, direktlänk
      hämtar bilden, stäng från direktlänk → startsidan, okänd bild → felruta med retry.
      Medvetet *inte* testat: klick utanför stänger (syns direkt när man klickar runt).

## 2. Mobil/touch — löst (2026-12-08)

- [x] **Download-knappen på bildkorten** visas alltid på touch-skärmar (`@media (hover: none)`)
      — där finns ingen riktig hover, så knappen gick inte att nå. Media queryn frågar efter
      *inmatningen* (finns det en muspekare?), inte skärmstorleken: en surfplatta behöver det
      också, ett smalt datorfönster gör det inte.
- [x] **Modalen på telefon** visas som en helskärmssida med ← tillbaka, utan pilar. Detaljer
      och motivering i `wireframe-spec.md` ("Modal på mobil").

## 3. Tangentbordsnavigering + fokus i modalen

Escape och piltangenter fungerar. Ingen fullständig fokus-trap (medveten avgränsning sen
tidigare). Inte verifierat: går det att tabba genom hela griden (bildkort → download-knapp)
på ett vettigt sätt idag?

- [ ] Testa tab-ordningen genom griden
- [ ] Besluta om en enkel fokus-trap i modalen är värt tiden, eller om det är ett medvetet
      scope-cut (bra svar på "vad hade du gjort med mer tid")

## 4. Download-knappen sparar nu filen (lagat 2026-12-01)

**Problemet:** knappen öppnade bara bilden i en ny flik (`window.open`) — under en demo ser det
ut som en bugg. **Orsaken:** webbläsare ignorerar `<a download>` för filer från en annan domän
(bilderna ligger på `images.unsplash.com`) — en säkerhetsregel, så en sajt inte kan få dig att
spara en annan sajts fil under ett namn den själv valt. Bildservern måste själv säga "spara
detta" (`Content-Disposition: attachment`).

**Lösningen:** Unsplashs bild-CDN (imgix) gör just det när URL:en har `dl=<filnamn>` —
verifierat mot en riktig Unsplash-bild med `curl -I`. Samma sätt som unsplash.com själva gör.
En gemensam `downloadPhoto()` i `unsplashClient.ts` (registrerar nedladdningen hos Unsplash
enligt deras riktlinjer + sparar filen), som både bildkortet och modalen anropar — tog samtidigt
bort duplicerad kod. Filnamn enligt Unsplashs egen konvention: `<fotograf>-<id>-unsplash.jpg`.

**Valt bort:** hämta bilden med `fetch` och bygga en fil i JavaScript (blob) — fungerar också,
men mer kod och kräver ett eget laddningsläge, för samma resultat.

**Mobil (punkt 2 ovan):** download i griden kräver hover, men knappen i modalen fungerar på
touch — ett möjligt beslut är "på mobil laddar man ner via modalen".
