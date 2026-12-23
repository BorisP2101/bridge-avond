# Bridge-avond

Een lesomgeving om bridge te leren: lesspellen met vragen, spelen tegen computertegenstanders, analyse na elk spel, bieden met de computer en een wedstrijdmodus.

De site is één bestand: `index.html`. Je kunt het rechtstreeks in een browser openen.

## Aanpassen

De bronbestanden staan in `src/`:

- `main.js`: spellogica, bots, bieden, tekenen
- `quiz.js`: de biedoefening
- `ws.js`, `ws2.js`: de workshops (uitleg, oefenvragen en spellen)
- `puz.js`, `puzdata.js`: de dagpuzzel (de speelproblemen zijn gegenereerd en nagerekend met DDS)
- `samen.js`: samen bieden met je partner via links
- `dag.js`: het dagtoernooi met twaalf spellen per dag, claimen, week- en maandstand, terugkijken en Mijn leerpunten; bovenin staat de Supabase-instelling
- `live.js`: live samen bieden en spelen via de Supabase-tabel `tafels`
- `extra2.js`: weergave (thema's), bieden en slagen terugkijken, uitleg bij computerkaarten, statistieken, conventies oefenen, installeren
- `bid2.js`: het uitgebreide biedsysteem (Stayman, transfers, Jacoby 2SA, splinter, Blackwood 1430, Michaels, Unusual 2SA)
- `sys.html`: het overzicht van biedsystemen; kopieer wijzigingen ook naar `body.html`
- `worker.js`: de rekenmodule (DDS als WebAssembly, geladen via jsDelivr)
- `head.html`, `extra.css`, `body.html`: opmaak en pagina

Bouw daarna opnieuw:

```
node src/build.mjs
```

Dat schrijft een nieuwe `index.html`.

## Rekenmodule

De analyse en de sterke bots gebruiken [DDS](https://github.com/dds-bridge/dds) van Bo Haglund en Soren Hein, via het npm-pakket `bridge-dds`.

## Gedeelde uitslagen (dagtoernooi)

De uitslagen van het dagtoernooi gaan naar een Supabase-database. Maak een project aan op supabase.com, voer `supabase.sql` uit in de SQL Editor, en vul in `src/dag.js` bij `SUPA` de projectlink en de publieke anon-sleutel in. Bouw daarna opnieuw. Zonder die instelling werkt alles, maar zie je alleen je eigen uitslagen en die van de computer.

## Als app op je telefoon

`manifest.webmanifest`, `sw.js` en de icoontjes in de hoofdmap maken van de site een installeerbare app die ook offline werkt. Pas bij grote wijzigingen in `sw.js` de cachenaam aan.
