# Wireframe-spec (lo-fi) — till Figma

Mål: ~1h i Figma. Lo-fi betyder gråskala, boxar och etiketter — inte färdig visuell design.
Syftet är att låsa **layout, hierarki och alla tillstånd** innan vi skriver en rad kod.

## Skärmar/states att rita (en frame per rad)

1. **Startläge, tom sökning** — sökfält i fokus, under det: en "trending"-grid (Unsplash har ett
   `/photos` endpoint för populära bilder) så sidan aldrig känns tom vid första besöket.
2. **Laddar** — skeleton-boxar i grid-mönstret (inte en spinner i mitten — skeletons matchar
   editorial-känslan bättre och ger lägre upplevd väntetid).
3. **Resultat** — fylld masonry-grid efter sökning, filterrad synlig under sökfältet.
4. **Tomt resultat** — "inga träffar på '{sökord}' — prova ett annat sökord", litet och lugnt.
5. **Fel** — tydligt skilt från (4): ikon/färgkodning som signalerar fel snarare än "inget
   hittades", + en retry-knapp.
6. **Bild öppen (modal/lightbox)** — griden skymd bakom en overlay, bilden centrerad, fotograf-
   attribution, stäng (X), föregående/nästa-pilar, länk till bilden på unsplash.com (API-kravet
   från Unsplash på attribution).
7. **Paginering/infinite scroll — visuellt bevis** — rita en "Ladda fler"-knapp ELLER en
   skeleton-rad längst ner som triggar vid scroll, beroende på vilket vi väljer (se nedan).

## Grid-system

- Desktop (≥1200px): 4 kolumner
- Tablet (≥700px): 2 kolumner
- Mobil (<700px): 1 kolumn
- Gutter: 16px, yttermarginal: 24px (mobil) / 48px (desktop)

## Typografi (förslag, din känsla avgör i Figma)

- UI-text: en neutral sans (t.ex. Inter eller system-ui) — all navigation, knappar, metadata
- Ev. en display-serif enbart för en eventuell hero-rubrik på startläget, om du vill markera
  "editorial" tydligare än ren sans ger. Helt valfritt — Unsplash/Cosmos/Are.na kör alla ren sans,
  så "ingen serif" är det säkra, motiverbara valet om du hellre vill hålla en enda typsnittsfamilj.
- Skala: 14 / 16 / 20 / 28 / 40px räcker — fler nivåer än så är sällan motiverat i en sån här app.

## Spacing-skala

4 / 8 / 16 / 24 / 32 / 48 / 64px — håll dig till dessa värden överallt, det är lättare att
försvara "vi har en spacing-skala" än enstaka magiska pixelvärden om de frågar om CSS-struktur.

## Öppna beslut att low-fi:a innan kod (rita båda, välj en)

- **Paginering vs. infinite scroll vs. "Ladda fler"-knapp.** Unsplash-API:et stödjer `page` och
  `per_page`. Rekommendation: **"Ladda fler"-knapp** — ger samma fördel som infinite scroll
  (progressiv laddning, inga 500 bilder i DOM:en samtidigt) men är lättare att förklara och testa
  än scroll-baserad triggning, och kolliderar inte med vår rate limit-oro (varje klick är en
  medveten, synlig förfrågan — användaren ser varför nästa batch kan dröja om vi är nära gränsen).
- **Modal vs. egen route/sida för bilddetalj.** Rekommendation: modal med egen URL (se
  `inspiration.md`) — behåller grid-scrollpositionen, känns snabbare, är ändå fullt routbar.
