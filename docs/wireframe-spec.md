# Design-spec (text, inte Figma)

Vi bygger inte en Figma-fil — layout, states och interaktionsdetaljer specas här i text istället,
baserat på konkret inspiration (se `inspiration.md`), och byggs sen direkt i kod. Motivering:
bedömningen väger på koden, inte på en mellanliggande mockup; att iterera visuellt direkt i
webbläsaren ger dessutom en mer verklig bild (riktiga typsnitt, riktig rendering) än en Figma-
approximation hade gjort.

## Skärmar/states (byggs som komponenter/vyer, en per rad)

1. **Startläge** — **inget hero-block.** Sökruta direkt högst upp, grid av bilder direkt under
   (trending via Unsplash `/photos`-endpoint) så sidan aldrig känns tom. Inget mellansteg,
   ingen rubrik att klicka sig förbi.
2. **Laddar** — skeleton-boxar i grid-mönstret, samma form/storlek som Unsplashs egna (se
   interaktionsdetaljer nedan).
3. **Resultat** — fylld masonry-grid (Pinterest-stil, bildernas egna proportioner avgör
   höjd — se grid-system) efter sökning, temarad synlig under sökrutan.
4. **Tomt resultat** — "inga träffar på '{sökord}' — prova ett annat sökord", litet och lugnt.
5. **Fel** — tydligt skilt från (4): ikon/färgkodning som signalerar fel snarare än "inget
   hittades", + en retry-knapp.
6. **Bild öppen (modal/lightbox)** — se detaljerad spec under "Modal" nedan.
7. **Paginering: infinite scroll + virtualiserad grid** — låst beslut, se `tech-decisions.md`.

## Interaktionsdetaljer vi tar med rakt av från Unsplash (dina iakttagelser)

- **Sökruta:** högst upp, helt rundad (pill-form), förstoringsglas-ikon, placeholder
  **"Search for images"**.
- **Temarad under sökrutan:** klickbara förslag, aktivt valt tema markeras med ett **svart
  streck under texten** — ingen bakgrundsfärg, bara understrykning. **Byggd** (`ThemeRow`).
  Orden är **vår egen lista** (Trending, Nature, Architecture, Street, Minimal, Portraits,
  Textures) — medvetet inte en kopia av Unsplashs egna kategorier (wallpapers/nature/film/...),
  bara samma idé: rekommendationer för den som är osäker på vad den letar efter.
  - **"Trending"** är vår egen namngivning av startvyn/landningssidan (det Unsplash kallar
    "Features") — klick på den nollställer till samma popularitetssorterade grid som visas
    vid första besöket.
  - Klick på ett tema sätter den **faktiska sökfrågan** (vad som hämtas från API:et), men
    **skriver inte ut ordet i sökrutan** — rutan töms/visar sin placeholder, och understrykningen
    i temaraden är den enda visuella markören för vilket tema som är aktivt. Skriver man i
    sökrutan istället avaktiveras det valda temat (och vice versa).
  - Återanvänder hela den befintliga sökvägen (samma `usePhotoSearch`, samma cache-nyckel) —
    ingen separat "topic"-logik eller eget API-anrop.
  - **Scrollbar på smala skärmar, med tonade kanter:** scrollbaren är dold, så kanten tonas
    ut på den sida där det finns fler ord (båda sidor när man är mitt i raden, ingen alls när
    allt får plats). Utan det slutade raden tvärt mitt i ett ord och såg trasig ut istället
    för scrollbar. Toningen gör orden genomskinliga (`mask-image`), inte grå — ingen ny färg
    i paletten. På mobil går raden dessutom ut till skärmkanten, så orden försvinner utanför
    skärmen istället för vid en osynlig marginal — samma mönster som t.ex. YouTubes förslagsrad.
- **Bildkort i griden: raka hörn, inte rundade.** Gäller all interaktiv UI (sökruta, knappar,
  modal) är rundad — se uppdaterad hörn-regel i `style-tokens.md`: innehåll rakt, chrome runt.
- **Hover på ett bildkort:**
  - Kanterna mörknar/skuggas något (overlay-gradient, inte hel mörkläggning)
  - En **download-knapp** tonas in
  - En kort **textbeskrivning följer muspekaren** inom kortet
  - Muspekaren byter till ett **"+"** — signalerar "klicka för att öppna/förstora"
- **Skeleton vid laddning:** grå platshållarboxar i exakt grid-formen, inte en central spinner.

## Modal (bilddetalj) — detaljerad spec

- En **vit yta i FAST storlek** (samma mått oavsett bildens egna proportioner, precis som
  unsplash.com) i mitten av skärmen med bilden; bilden anpassas inom ytan (brevlådeformat om
  proportionerna inte matchar) istället för att ytan ändrar storlek per bild. Allt utanför
  den vita ytan är en mörkare overlay/bakgrund.
- **Pilar (föregående/nästa) och kryss (stäng) ligger utanför den vita ytan**, i overlay-
  bakgrunden — inte ovanpå bilden.
- Klick **utanför** den vita ytan (var som helst i overlay-bakgrunden) stänger modalen —
  man behöver inte träffa krysset exakt.
- Muspekaren över bakgrunden (utanför den vita ytan) byter till ett **"−"**, som en spegling
  av "+"-pekaren i griden: "+" = zooma in/öppna, "−" = zooma ut/stäng.
- URL ändras ändå (`/photos/<id>`) — modalen är fullt routbar (se `inspiration.md`).

### Modal på mobil (<700px)

Samma URL och samma komponent, men visas som en **helskärmssida** istället för en svävande
ruta — på en telefon finns ingen plats för en mörk ram runt bilden, och pilarna/krysset som
ligger i den ramen hamnade ovanpå den vita ytan (vitt på vitt, syntes knappt).

- Vit bakgrund över hela skärmen, inga rundade hörn.
- Överst en rad: **← tillbaka** till vänster, fotografens namn, och till höger en rund
  download-knapp med **samma ikon som bildkorten i griden** (istället för texten
  "Download") — en och samma nedladdningssymbol överallt på telefonen.
- **Ingen föregående/nästa** — man går tillbaka till griden och väljer en ny bild.
- Bilden ligger direkt under raden (inte vertikalt centrerad med vita glipor).
- Höjden är `100dvh` (den *synliga* höjden), inte `100vh` — annars hamnar bildens nederkant
  bakom webbläsarens adressfält på iPhone.

**Varför inte en riktig separat sida** (som det kan se ut som på unsplash.com i telefonen):
med en riktig sida plockas griden bort när man öppnar en bild, och byggs upp från toppen när
man går tillbaka — man tappar sin plats i infinite scroll-listan. Med det routade
modal-mönstret ligger griden kvar under, så tillbaka landar exakt där man var. För användaren
ser det ut som en ny sida; tekniskt är det samma route, och bara CSS (en media query)
bestämmer hur den visas. Samma mönster som t.ex. Instagram och Pinterest på webben.

**Brytpunkt på bredd, inte på touch:** problemet är utrymme, inte inmatning — en surfplatta
med touch har plats för den vanliga modalen.

### Download-knappen i modalen

Ljus, inte svart: ljus bakgrund, tunn grå kant, grå text ("Download") på dator; mörknar
vid hover. På mobil blir den ikonen ovan. En tyst sekundär handling bredvid bilden — bilden ska vara det starkaste på
skärmen. Bara befintliga grå tokens; den grå texten har kontrast ~5,1:1 mot bakgrunden, över
WCAG AA-kravet på 4,5:1.

**Inte med i grundversionen:** sticky header + relaterade bilder vid scroll i modalen — flyttat
till `stretch-goals.md` tillsammans med andra idéer för efter att grunden är klar.

## Grid-system

- Desktop (≥1200px): 4 kolumner
- Tablet (≥700px): 2 kolumner
- Mobil (<700px): 1 kolumn
- Gutter: 16px, yttermarginal: 24px (mobil) / 48px (desktop)

## Typografi

- Eftersom vi inte har något hero-block finns ingen anledning till en andra typsnittsfamilj
  (ingen display-serif) — **en enda neutral sans** rakt igenom, i linje med Unsplash/Cosmos/Are.na.
  Valt typsnitt: **Lato**, se `style-tokens.md`.
- Skala: 14 / 16 / 20 / 28 / 40px räcker — fler nivåer än så är sällan motiverat i en sån här app.

## Spacing-skala

4 / 8 / 16 / 24 / 32 / 48 / 64px — håll dig till dessa värden överallt, det är lättare att
försvara "vi har en spacing-skala" än enstaka magiska pixelvärden om de frågar om CSS-struktur.

## Låsta beslut, detaljerade på annat håll

- **Paginering:** infinite scroll + virtualiserad masonry-grid (`masonic`) + TanStack Query
  `useInfiniteQuery`. Fullt resonemang, inklusive rate limit-hantering, i `tech-decisions.md`.
- **Bilddetalj:** modal med egen URL, exakt beteende specat ovan under "Modal". Grundat i dina
  egna iakttagelser av unsplash.com, se `inspiration.md`.

