# Stretch goals — efter att grunden och caset är klart

Det här är **inte** en del av leveransen till Deloitte. Idéer att bygga ut med *om* du blir klar
med allt i `case-brief.md` ("Måste") och fortfarande har tid/lust kvar, eller efter intervjun om
du vill fortsätta på projektet för egen del.

Lägg till fler rader här själv när du kommer på något under byggandet — format: vad, varför,
ungefärlig komplexitet.

## 1. Sticky header + relaterade bilder i modalen

**Vad:** när en bild är öppen i modalen (se `wireframe-spec.md`) — en header som ligger kvar
synlig överst (kreatörens namn + download-knapp) oavsett scroll, och att man kan scrolla ner
under själva bilden för att se andra, liknande/relaterade bilder.

**Varför det inte är med i grundversionen:** kräver ett extra API-anrop (Unsplash har ett
"related photos"-fält/endpoint att hämta separat) och mer scroll-hantering inuti en redan
routad modal — komplexitet som inte krävs av caset, och som är lätt att visa att du *skulle*
kunna bygga utan att behöva bevisa det i en 8–16h-leverans.

**Ungefärlig komplexitet:** medel — mest pilligt är nog scroll-containern inuti modalen
(måste skilja på "scrolla i modalen" och "scrolla bakomliggande sida") snarare än själva API-
anropet.

---

## (lägg till fler idéer nedanför i samma format)

- lägga upp på netlify?
- vilka säkerhetsåtegäder behöver jag lägga till/kontrollera?