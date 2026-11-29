# Case brief — Deloitte arbetsprov

## Uppdraget (ordagrant från caset)

> The assignment is to write a front end application in React or any other framework of your choice
> (and justification on why not react), which targets the Unsplash API to browse and search for images.
>
> It could have the following features:
> - Start destination with search bar and grid of images loaded from the API
> - What should happen when a user interacts with one of the search results?
> - What happens when no images could be retrieved or a search does not result in any data?
> - Do you load everything at once or do you paginate?
> - Finally, the code should be well structured, and the app should be built with the current
>   recommended best practices in terms of handling navigation, constructing the UI and handling
>   long running operations in the background.
>
> Time invested: 8–16 hours.

## Hur det bedöms (från mailväxlingen med Deloitte)

- Presentationen är ett samtal: vad jag gjort *och inte gjort*, och varför.
- Jag visar att appen fungerar, **sen går vi igenom koden tillsammans**.
- Intervjun med Hwa Rang utvärderar arbetet och fit för teamet — inte bara output.

**Konsekvens:** varje teknisk lösning måste kunna försvaras muntligt. En avancerad lösning jag
inte obehindrat kan förklara är sämre än en enkel jag äger fullt ut.

## Krav nedbrutna

### Måste (explicit i caset)
- [ ] Sökfält + grid av bilder från Unsplash API som startvy
- [ ] Definierad interaktion vid klick på en bild
- [ ] Hantering av "inga resultat" (tom sökning) och "API-fel/kunde inte hämta"
- [ ] Medvetet, motiverat val: paginering vs. ladda allt på en gång
- [ ] Best practices för navigation, UI-uppbyggnad, async/long-running operations
- [ ] Om inte React: skriftlig motivering

### Höjer intrycket, inte explicit krav
- [ ] Laddnings-/skeleton-states
- [ ] Responsiv grid
- [ ] Tillgänglighet (Unsplash ger alt-text gratis via API — billig vinst)
- [ ] Medveten hantering av API-nyckeln (se curveball-tabell)

## Beslut tagna (med dig, 2026-11-29)

| Beslut | Val | Varför |
|---|---|---|
| Ramverk | React + Vite + TypeScript | Inget motiveringskrav enligt caset; troligen närmast Deloittes egna projekt; du kan försvara det säkrast högt i rummet |
| Stilriktning | Editorial / minimal | Låter bilderna bära produkten, dämpad UI-chrome — matchar Unsplashs egen ton utan att kopiera den rakt av |
| Designprocess | Snabb lo-fi wireframe + liten styletile (~1h) i Figma, sen rakt till kod | Bedömningen väger tyngst på kod + motivering, inte på Figma-fidelity. Figma ska ge *struktur*, inte vara leveransen |

## Curveball-förberedelse — frågor att ha svar på i rummet

| Möjlig fråga | Vårt svar |
|---|---|
| "Vad händer vid 10 000 träffar — laddar ni allt?" | Nej — paginering/infinite scroll. Unsplash API:t paginerar redan server-side (`page`/`per_page`), så att ladda allt vore att slänga bort en funktion de redan gett oss. |
| "Unsplash demo-nycklar har rate limit (50 req/h) — vad gör appen då?" | Ett eget felläge, skilt från "inga sökresultat": tydligt meddelande + retry, inte en krasch eller en tom skärm som ser ut som en bugg. |
| "Er API-nyckel syns i Network-tabben i webbläsaren — är det ett problem?" | Ja, och vi låtsas inte att det inte är det. I produktion: proxa anrop via en backend/BFF så nyckeln aldrig når klienten. I detta case är appen uttryckligen "a front end application" som "targets the Unsplash API" direkt — vi har flaggat avvägningen snarare än gömt den. |
| "Varför ingen Redux/Zustand/global state?" | Inget state i appen är delat mellan obesläktade delar av trädet på ett sätt som motiverar det. Server-state (bilderna) hanteras av en dedikerad data-fetching-lösning (cache, refetch, loading/error inbyggt); UI-state (t.ex. vilken bild som är öppen) är lokalt eller i URL:en. Att lägga till Redux hade varit komplexitet utan motsvarande vinst. |
| "Varför blev modal/lightbox valet för bildinteraktion och inte en egen sida?" | Se `inspiration.md` — motiveras med routing-mönstret (delbar URL + bakåtknapp fungerar ändå). |
| "Vad hade du gjort med mer tid?" | Ha ett äkta, kort svar klart (t.ex. riktiga tester, sparade sökningar, bättre tangentbordsnavigering i lightboxen) — visar att avgränsningen var medveten, inte för att tiden tog slut på dig. |
| "Er app är ju väldigt lik Unsplash själva — är det inte emot deras egna API-villkor?" | Unsplashs API-villkor förbjuder att "replicate the core user experience of Unsplash" för **produktionsappar**. Det här är en avgränsad, icke-publik case-övning på en demo-nyckel (50 req/h) som aldrig skickas in för produktionsgranskning eller publiceras — exakt den typen av användning demo-tier är till för. Att vi medvetet studerat och återanvänt deras UX-mönster var dessutom poängen med övningen (se `inspiration.md`), inte ett sätt att smyga förbi en regel. |
| "Varför hanterar inte er sökning felstavningar/nästan-träffar som riktiga unsplash.com gör?" | Verifierat genom att testa samma sökord mot båda: `montian` (felstavning av "mountain") ger **3 träffar + stavningsförslag på unsplash.com**, men **0 träffar från `api.unsplash.com/search/photos`** — det publika API:et vi faktiskt pratar med. Webbplatsen kör alltså en egen, intern sökmotor (troligen stavningskorrigering + luddig/semantisk matchning) som inte är exponerad via det publika utvecklar-API:et. Det här är en dokumenterad, verifierad begränsning i vad API:et ger oss — inte ett implementationsval eller en bugg i vår kod. Ren gibberish (t.ex. `xqzplaksjdfqwoieu9284`) ger förresten 0 träffar på **båda** — vår egen `EmptyState` triggas alltså korrekt för riktigt nonsens, det är bara nära-missar (felstavningar) där vi är "sämre" än webbplatsen, av skäl utanför vår kontroll. |
