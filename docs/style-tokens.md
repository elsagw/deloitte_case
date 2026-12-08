# Style tokens — låst 2026-11-29

Grundat i designplanen vi gick igenom (se resonemang i chatthistorik/presentation): innehållet
(fotografierna) bär all färg, UI:t ska inte konkurrera. **Helt gråskala, ingen accentfärg alls** —
det mest återhållsamma, och mest "editorial", av de tre alternativen vi vägde.

## Färg

| Roll | Hex | Används till |
|---|---|---|
| Text/ikoner (primär) | `#121212` | Brödtext, rubriker, ikoner |
| Bakgrund | `#FAFAF9` | Sidbakgrund |
| Sekundär text | `#6B6B6B` | Metadata, fotografnamn, placeholder-text i sökrutan |
| Linjer/kanter | `#E2E2E0` | Dividers, standardkant på knappar |
| Hover-skugga på bildkort | `rgba(0,0,0,0.45)` gradient | Se interaktionsdetaljer i `wireframe-spec.md` |

**Ingen accentfärg.** Varken knappar, länkar, fokusringar eller fel-state får en egen färg.

## Hur vi då signalerar fel vs. tomt resultat (utan färg)

Det här är den fråga en intervjuare rimligen ställer om de ser att allt är svart/vitt/grått —
ha svaret klart:

- **Tomt resultat** ("inga träffar"): **ingen ram, ingen ikon** — en rubrikrad (`--font-size-xl`,
  fet) med sökordet, och en lugn hjälprad under i sekundär textfärg. Står löst på sidan, inte
  i en box. En tidigare version hade en rundad ram + en cirkel-info-ikon, som kändes generisk
  ("SaaS empty state") — bytt efter att ha jämfört några riktningar (se beslutet 2026-11-29).
- **Fel** (API/nätverk/rate limit): en **bordered box** med en **▲ varningstriangel-ikon**,
  tjockare kantlinje (2px), **fetare textvikt** (900, tyngre än till och med en rubrik), och en
  retry-knapp. Skillnaden mot "tomt resultat" är nu inte bara ikonform/vikt utan **närvaro av
  en ram och en knapp överhuvudtaget** — tomt resultat är ren text, fel är en avgränsad,
  handlingsbar box. Fortfarande ingen färg i vare sig state — en medveten, synlig semantisk
  kodning som fungerar även för färgblinda användare (en extra, äkta a11y-poäng att nämna om
  det kommer upp).
- **Fokusring** (tangentbordsnavigering, a11y-krav oavsett accentfärg eller ej): `2px solid
  #121212` med `2px offset` — hög kontrast, bara i den primära textfärgen. Ska bara visas vid
  **tangentbordsfokus**, inte ett musklick. För textinputs (t.ex. sökrutan) räcker inte ren
  CSS (`:focus-visible`) — webbläsaren visar den oavsett fokusmetod för textfält, bekräftat
  live. Löst med en liten JS-koll i `SearchBar.tsx`: `mousedown` före `focus` = klick, annars
  tangentbord. **Kantfall lagat 2026-12-01:** lämnade man fönstret och kom tillbaka gav
  webbläsaren sökrutan fokus igen av sig själv — utan klick innan, så ringen visades som vid
  Tab. Nu känns det igen (`document.hasFocus()` är falskt när hela fönstret tappar fokus) och
  ringen lämnas som den var innan man lämnade. Samma princip som W3C:s `:focus-visible`-
  polyfill. Regressionstest i `SearchBar.test.tsx`.

## Typografi

- **Ett enda typsnitt: Lato** (Google Fonts, gratis, självhostad via `@fontsource/lato`).
  Hierarki byggs genom vikt, inte genom ett andra typsnitt.
- Skala (oförändrad från `wireframe-spec.md`): 14 / 16 / 20 / 28 / 40px, plus ett extra
  litet steg på 12px (`--font-size-xs`) enbart för hover-captionen på bildkorten
- Lato finns bara i vikterna **100/300/400/700/900** (ingen 500/600) — vikt-paren är satta
  efter det, inte efter en idealisk skala som inte finns: brödtext/metadata/knappar/aktiva
  val `400`, rubriker `700`, felmeddelande `900` (medvetet tyngre än en rubrik — se "Hur vi
  då signalerar fel" ovan)

## Hörn-regel (uppdaterad 2026-11-29)

Ändrad princip, fortfarande en medveten regel snarare än ett estetiskt godtycke: **innehåll är
alltid rakt, UI-chrome är alltid runt.**

- **Fotografierna/bildkorten: alltid raka hörn.** De är innehållet — ett fotografi är en rak
  rektangel i verkligheten (ett pappersfoto, ett negativ), vi låtsas inte att det är ett "kort".
- **All interaktiv UI — sökrutan, knappar, modalens yta: alltid rundade hörn.**
  - Sökruta och knappar: pill-form (radius = halva höjden) — ett enhetligt "detta går att
    klicka/skriva i"-språk
  - Modalens yta: en mjukare, måttligare radie (16px) — en stor rektangulär yta kan inte vara
    pill-formad, men ska ändå tillhöra samma "runt = chrome"-familj som knapparna

**Varför det fortfarande är en avsiktlig regel och inte "SaaS-card-kit med samma radie på allt":**
skillnaden *mellan* innehåll (rakt) och chrome (runt) är själva poängen — vi sätter inte en och
samma radie på bokstavligen alla element oavsett roll, vi delar upp dem i två tydliga kategorier.

## Vad vi medvetet valde bort (bra att ha redo om det ifrågasätts)

- Ingen accentfärg → inget "varumärkeslook", men kräver att vikt/ikonform/kantjocklek gör jobbet
  som färg annars hade gjort. Vi har explicit specat hur det löses ovan — det är inte en lucka.
- Inget andra typsnitt → mindre "editorial-flashig" än en serif-rubrik hade gett, men mer
  konsekvent och enklare att underhålla i kod (ett enda `font-family` i hela appen).

## Namn och ikon

- **Namn: "Photo Search"** — beskriver vad appen gör. Inte "Unsplash" i namnet: Unsplashs
  API-riktlinjer vill inte att appar heter som eller likt Unsplash, och appen är vår egen.
- **Ikon (`public/favicon.svg`):** en miniatyr av appens egen masonry-grid — fyra rutor i två
  kolumner med olika höjd. Följer samma regler som resten: gråskala utan accentfärg, raka
  hörn som bilderna. Blir ljus i mörkt läge (`prefers-color-scheme` inuti SVG:n) så den syns
  i en mörk flikrad. Ersätter Vites lila standardlogga, som inte hade med appen att göra.
