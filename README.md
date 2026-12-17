# Bridge-avond

Een lesomgeving om bridge te leren: lesspellen met vragen, spelen tegen computertegenstanders, analyse na elk spel, bieden met de computer en een wedstrijdmodus.

De site is één bestand: `index.html`. Je kunt het rechtstreeks in een browser openen.

## Aanpassen

De bronbestanden staan in `src/`:

- `main.js`: spellogica, bots, bieden, tekenen
- `quiz.js`: de biedoefening
- `ws.js`, `ws2.js`: de workshops (uitleg, oefenvragen en spellen)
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
