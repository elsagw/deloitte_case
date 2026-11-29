# Inspiration — levande granskning 2026-11-29

Tre referenser, valda för att de representerar olika lösningar på *samma* problem vi har
(sök + grid + visa en bild i detalj), inom en editorial/minimal stilriktning. För varje referens:
vad jag konkret tar med mig, inte bara "det var snyggt".

## 1. Unsplash.com (självaste källan)

**Varför den är relevant:** det är bokstavligen samma produktproblem, byggt av samma team som äger
API:et vi hämtar från. Om vi avviker härifrån ska det vara ett medvetet val, inte en slump.

**Konkret vi tar med oss:**
- Sökresultat renderas som en tät, flerkolumns masonry-grid (varierande bildhöjder) — inte en
  strikt kvadratisk grid. Det gör att riktiga foton (olika aspect ratio) aldrig beskärs konstigt.
- Klick på en bild öppnar en **modal/lightbox ovanpå griden**, inte en helt ny sida:
  - URL:en ändras ändå (`/photos/<id>`) → delbar länk, fungerar med bakåtknappen
  - Griden bakom förblir skrollad på samma ställe när man stänger — man tappar inte sin plats
  - Vänster/höger-pilar för att bläddra till nästa/föregående träff utan att stänga
  - Fotografens namn + attribution alltid synlig i övre vänstra hörnet av modalen
- Filtren (orientering, sortering) ligger som platta textknappar/chips direkt under sökfältet,
  inte gömda i en sidomeny.

**Vad vi medvetet INTE kopierar:** Unsplash har enorm komplexitet (inloggning, +-prenumeration,
AI-sökikon, editor). Vi tar grid- och modal-mönstret, inte feature-ytan.

### Specifika detaljer du (Elsa) pekade ut och ville ha med, 2026-11-29

Efter en runda där du själv klickade runt på unsplash.com igen:

- **Ingen hero-sida.** Sökruta + grid direkt, inget mellansteg att klicka sig förbi.
- **Sökruta:** högst upp, helt rundad, förstoringsglas-ikon, placeholder "Search for images".
- **Temarad under sökrutan** (t.ex. Nature, Travel): aktivt tema markeras med ett svart streck
  under texten, ingen bakgrundsfärg på chipsen.
- **Bildkorten i griden har raka hörn** — medveten kontrast mot den rundade sökrutan.
- **Hover på ett bildkort:** kanterna skuggas/mörknar lätt, en download-knapp tonas in, en kort
  textbeskrivning följer muspekaren, och muspekaren blir ett "+" (signalerar "klickbar/förstorbar").
- **Modal:** vit yta i mitten med bilden; pilar och kryss ligger *utanför* den vita ytan, i den
  mörkare bakgrunden — inte ovanpå bilden själv. Klick var som helst utanför den vita ytan stänger
  modalen (inte bara på krysset). Muspekaren blir "−" över bakgrunden — spegelbild av "+" i griden.
- **Sticky header inuti modalen** (kreatör + download-knapp syns alltid vid scroll) + att scrolla
  ner visar liknande bilder — vi noterar den, men flaggar den som stretch/"vad jag hade gjort med
  mer tid" snarare än MVP (kräver ett extra API-anrop för relaterade bilder).
- **Skeleton vid laddning**, samma form som den riktiga griden — bekräftar vårt tidigare val,
  inte en ny insikt, men bra att du oberoende landade i samma sak.
- **Masonry/Pinterest-känsla:** bilderna är olika stora efter sin egen proportion, inte en
  enhetlig kvadratgrid — bekräftar samma sak från Cosmos-referensen nedan.

## 2. Are.na (are.na)

**Varför den är relevant:** extremt återhållsam, textdriven, nästan avig mot dekoration —
representerar "editorial/minimal" i sin mest strikta form.

**Konkret vi tar med oss:**
- **Tomt-tillstånd ("no results")**: en enkel ruta med ett info-ikon + "No results", inget mer.
  Ingen illustration, ingen uppmaning att "prova igen" i stor text — återhållsamheten är själva
  poängen. Vi återanvänder principen (liten, tydlig, ingen panik-UI) men lägger till en konkret
  hjälptext ("försök med ett annat sökord") eftersom vår app har en aktiv sökning att felsöka,
  till skillnad från en statisk sida.
- Filter presenteras som **ren text i kolumner** (Where / Types / Fields / Order), inte boxade
  pills. Vi länkar in det som en alternativ visuell riktning för vår egen filter-rad om vi vill
  gå mer återhållsamt än Unsplashs chips.

## 3. Cosmos.so (cosmos.so/explore)

**Varför den är relevant:** modernt exempel på en bildsöktjänst med tydlig redaktionell känsla
— typografidrivet, inga onödiga ramar runt korten.

**Konkret vi tar med oss:**
- Sökfältet har en **roterande placeholder-text** ("Try 'unique pendant lights'") istället för en
  generisk "Search..." — sänker tröskeln att börja söka. Enkel detalj, stor känsla av omtanke.
- Kategori-/filterval renderas som **platt text i en rad, understruken vid aktivt val** — inga
  knappramar. Matchar vår editorial-riktning bättre än Unsplashs fyllda pills.
- Masonry-griden blandar bildstorlekar medvetet (vissa kort är dubbelt så breda) för visuell
  rytm — vi härmar inte det 1:1 (vår data kommer från Unsplash med kända aspect ratios, inte
  kuraterad av en redaktör), men tar med oss att **jämn kolumnbredd + varierande höjd** känns
  mer levande än en strikt kvadratisk grid.

## Sammanfattning — vad det betyder för vår wireframe

| Element | Vårt val | Inspirationskälla |
|---|---|---|
| Grid | Masonry, varierande höjd, fast kolumnbredd | Unsplash + Cosmos |
| Bildklick | Routad modal/lightbox, delbar URL, föregående/nästa | Unsplash |
| Filter (om vi hinner) | Platt text, understruken vid val — inte boxade pills | Are.na + Cosmos |
| Tomt-tillstånd | Litet, lugnt, ingen illustration, en konkret hjälptext | Are.na |
| Sökfält | Inbjudande placeholder, inte bara "Sök..." | Cosmos |
