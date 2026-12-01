# Tekniska arkitekturbeslut — låst 2026-11-29

Det här är beslut om *hur* vi bygger (bibliotek, mönster), som komplement till `wireframe-spec.md`
(layout/states) och `style-tokens.md` (visuellt). Dessa är de du ska kunna motivera djupast i
kodgenomgången, eftersom de direkt svarar mot caset: *"handling long running operations in the
background"* och *"do you load everything at once or do you paginate?"*.

## Paginering: infinite scroll (inte "Ladda fler"-knapp)

**Beslut:** infinite scroll, triggat av en **IntersectionObserver** på en liten "sentinel"-
komponent längst ner i listan — inte genom att lyssna på `scroll`-eventet och räkna `scrollTop`
manuellt (den äldre, mindre performanta metoden).

**Varför ändrat från tidigare rekommendation (Ladda fler-knapp):** din poäng — infinite scroll
känns modernare och är det faktiska standardmönstret i produkter som gör exakt det här idag
(Unsplash själva använder det). Button-varianten var ett försiktigare förstahandsval för att
hålla koll på rate limit-risken, men det löser vi istället direkt i mekaniken (se nedan) utan
att offra UX.

**Hur vi mildrar rate limit-risken ändå (eftersom requests nu sker automatiskt, inte vid klick):**
- Begär max tillåtna `per_page` (30 för Unsplash) per anrop → färre totala requests för samma
  mängd bilder
- Cacha redan hämtade sidor (se data-lager nedan) → scrollar man upp och ner igen görs inga nya
  anrop
- Om vi träffar rate limit: visa **Fel-state** (från `style-tokens.md`, skild från "tomt
  resultat" via ikon/vikt/kant) och **pausa** vidare automatisk hämtning tills användaren själv
  försöker igen — en appkrasch eller ett tyst fel hade varit sämre än en synlig, ärlig paus.

## Rendering: virtualiserad masonry-grid

**Beslut:** `masonic` — ett React-bibliotek byggt specifikt för virtualiserade masonry-grids av
bilder (samma problemtyp som oss: olika bildhöjder, stora listor). Alternativ om det känns för
"magiskt" att motivera: `@tanstack/react-virtual`, mer lågnivå, kräver att vi själva bygger
rad-grupperingen för masonry-layouten.

**Vad virtualisering faktiskt gör, för att kunna förklara det enkelt i rummet:** bara de bildkort
som är synliga i viewporten (+ en liten marginal) finns som riktiga DOM-noder. Scrollar man förbi
ett kort tas dess DOM-nod bort och återanvänds för nästa kort som scrollas in — istället för att
DOM:en växer till tusentals noder efter en lång scroll-session. Samma grundidé som FlashList på
mobil, fast webbens motsvarighet.

**Varför det är värt komplexiteten:** det är bokstavligen caset's egen fråga — "load everything
at once or paginate?" — och svaret "vi paginerar OCH vi virtualiserar renderingen" är ett starkare,
mer genomtänkt svar än endera delen för sig. Om tiden blir knapp: en enkel CSS multi-column-grid
utan virtualisering är en fullt rimlig nedskalning att nämna proaktivt ("detta hade jag förenklat
om datamängden var mindre eller tiden kortare") — hellre det än en virtualiserad grid som är
buggig under en live-demo.

## Data-lager: TanStack Query (`useInfiniteQuery`)

**Beslut:** TanStack Query för all server-state (bilderna), med dess inbyggda
`useInfiniteQuery`-hook för just detta mönster (sida-för-sida, triggat av scroll).

**Varför, kopplat till `case-brief.md`:** vi har redan motiverat att vi INTE vill ha
Redux/Zustand eftersom inget state är delat på ett sätt som motiverar det — TanStack Query
hanterar cache, refetch, loading/error-states och paginering åt oss deklarativt, vilket är
precis den typen av "best practice för long-running operations" caset efterfrågar, utan att vi
behöver bygga det själva (och utan att det är en global state manager i Redux-bemärkelse — det är
specifikt en server-state-cache).

## Sammanfattning av hela kedjan (bra att kunna rita på en whiteboard)

```
Scroll → sentinel-element synligt (IntersectionObserver)
       → useInfiniteQuery hämtar nästa sida (om inte redan cachad)
       → masonic lägger till nya items i den virtualiserade listan
       → endast synliga kort finns som DOM-noder
```

## CI: GitHub Actions (`.github/workflows/ci.yml`) — tillagt 2026-12-01

**Beslut:** en CI-pipeline som vid varje push till `main` och varje pull request kör exakt det
en granskare annars hade behövt köra för hand: `npm ci` → lint → typkontroll + produktionsbygge
(`npm run build`) → tester (`npm run test:run`). Ingen CD (automatisk deploy) — se nedan.

**Varför, enkelt förklarat:** "det funkar på min dator" är inget bevis. CI kör kontrollerna på
en ren maskin utan min lokala `.env`, mina globala paket eller filer jag glömt committa. Grönt
= vem som helst kan klona repot och få samma resultat. Rött = felet syns direkt vid commiten
som orsakade det, inte veckor senare.

**Är det best practice?** Ja — det är standard i i princip alla professionella team, och det
billigaste sättet att göra "best practices" (som caset efterfrågar) synligt och verifierbart
istället för något jag bara påstår.

**Medvetna detaljval (bra att kunna förklara):**
- `npm ci`, inte `npm install` — installerar exakt låsfilens versioner, reproducerbart bygge.
- `permissions: contents: read` — minsta möjliga behörighet (least privilege); workflowen kan
  inte skriva till repot även om ett steg skulle bli komprometterat.
- `concurrency` + `cancel-in-progress` — en ny push avbryter föregående körning; bara senaste
  commitens resultat är intressant, och det sparar körtid.
- Ett jobb med steg i följd, inte flera parallella jobb — appen är liten (hela körningen tar
  under en minut), så uppdelning hade gett komplexitet utan märkbar tidsvinst.
- Ingen Unsplash-nyckel i CI — testerna mockar nätverket, de ska aldrig träffa riktiga API:et
  (50 req/h, och tester som beror på en extern tjänst blir instabila).

**Varför ingen CD (automatisk publicering):** en publik deploy skulle lägga API-nyckeln i en
publik bundle, och krocka med argumentet i `case-brief.md` att appen aldrig publiceras
(Unsplashs API-villkor). I produktion: deploy bakom en BFF/proxy som håller nyckeln server-side.

## Teststrategi — låst 2026-12-01

**Princip (Testing Trophy, Kent C. Dodds — best practice för frontend):** tyngdpunkten på
**integrationstester** — en hel sida med riktiga komponenter och hooks, bara nätverket fejkat.
De ger mest trygghet per test, eftersom de bevisar att delarna fungerar *tillsammans*, på samma
sätt som en användare använder appen. Enhetstester bara för ren logik med många kantfall
(API-klienten, debounce).

**Tumregel för vad som får ett test:** *skulle jag märka felet direkt genom att klicka runt i
appen?* Ja → lågt värde, inget test. Nej → testa. Därför testas t.ex. rate limit, offline,
sista sidan, att "cats" ger *ett* anrop (syns bara i Network-fliken) och fokusringen (syns
bara med tangentbord) — men inte att en bild öppnas vid klick.

**Testa beteende, inte implementation:** tester hittar element som en användare gör (roll,
synlig text, `aria-pressed`), och anropar bara publika funktioner. Koden kan skrivas om fritt
utan att testerna behöver ändras, så länge beteendet är detsamma.

**Vad som fejkas, och varför:**
- **Nätverket** (`fetch`) — testerna får aldrig anropa riktiga Unsplash: 50 req/h, och ett test
  som beror på en extern tjänst kan fallera av skäl som inte har med vår kod att göra. Gjort med
  en liten fejk-`fetch` istället för biblioteket MSW (vanligt i större projekt) — appen har tre
  endpoints, så ett extra beroende hade gett mer att förklara utan motsvarande vinst.
- **Masonry-griden** (i sidtesterna) — masonic mäter riktig layout (`ResizeObserver`), som
  testmiljön (jsdom) saknar. Sidtesterna handlar om dataflödet, inte layouten, så griden byts
  mot en enkel lista. Griden själv hör hemma i ett E2E-test i en riktig webbläsare (Playwright)
  — ej gjort, medvetet scope-cut.

**Verifiering att testerna faktiskt fungerar:** efter varje omgång lades buggar in med flit
(t.ex. debounce borttagen, felruta som aldrig visas) — varje bugg fick minst ett test att bli
rött. Ett test man aldrig sett bli rött vet man inte om det testar något (manuell "mutation
testing").
