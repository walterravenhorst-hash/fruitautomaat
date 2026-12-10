# Fruitautomaat 🍒

Een fruitautomaat voor in de browser, met draaiende rollen, credits, inzet, HOLD-knoppen en een wintabel.

## Spelen

Open `index.html` in je browser (dubbelklikken werkt), of start een kleine webserver:

```
python3 -m http.server
```

en ga naar http://localhost:8000.

- **SPIN** (of spatiebalk): draai de rollen.
- **HOLD** (of toetsen 1, 2, 3): na een verliesbeurt gaan de HOLD-knoppen soms knipperen. Kies dan welke rollen je wilt vasthouden; die draaien bij de volgende spin niet mee.
- **− / +**: inzet aanpassen. Alle winsten in de wintabel worden met je inzet vermenigvuldigd.
- **Bijvullen**: verschijnt als je credits op zijn.

Je credits worden in de browser bewaard.

## Foto's van vrienden gebruiken

Alle symbolen staan in één bestand: [`symbolen.js`](symbolen.js).

1. Zet de foto's in de map `afbeeldingen/`, bijvoorbeeld `afbeeldingen/piet.jpg`. Vierkante foto's werken het mooist.
2. Pas in `symbolen.js` de `naam` en `afbeelding` aan, en zet `foto: true` erbij zodat de foto rond wordt bijgesneden met een gouden randje:

```js
{ naam: "Piet", afbeelding: "afbeeldingen/piet.jpg", foto: true, gewicht: 2, drie: 200 },
```

- `gewicht`: hoe vaak het symbool voorkomt (hoger = vaker).
- `drie`: uitbetaling bij drie op een rij (× inzet).
- `twee` / `een` (optioneel): uitbetaling bij twee op een rij vanaf links, of één op de eerste rol.

Je kunt symbolen toevoegen of weghalen; de wintabel past zich vanzelf aan.
