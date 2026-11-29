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

- **Tomt resultat** ("inga träffar"): info-ikon (cirkel med "i"), tunn kantlinje `#E2E2E0`,
  samma vikt som all annan text. Lugnt, inget alarm.
- **Fel** (API/nätverk/rate limit): en **▲ varningstriangel-ikon**, tjockare kantlinje (2px
  istället för 1px) runt hela fel-boxen, och **fetare textvikt** (900 istället för 400, tyngre
  än till och med en rubrik) på felmeddelandet. Skillnaden mot "tomt resultat" kommuniceras
  alltså via **ikonform + vikt + kanttjocklek**, inte färg — en medveten, synlig semantisk
  kodning som fortfarande fungerar för färgblinda användare (en extra, äkta a11y-poäng att
  nämna om det kommer upp).
- **Fokusring** (tangentbordsnavigering, a11y-krav oavsett accentfärg eller ej): `2px solid
  #121212` med `2px offset` — hög kontrast, bara i den primära textfärgen. Ska bara visas vid
  **tangentbordsfokus**, inte ett musklick. För textinputs (t.ex. sökrutan) räcker inte ren
  CSS (`:focus-visible`) — webbläsaren visar den oavsett fokusmetod för textfält, bekräftat
  live. Löst med en liten JS-koll i `SearchBar.tsx`: `mousedown` före `focus` = klick, annars
  tangentbord.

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
