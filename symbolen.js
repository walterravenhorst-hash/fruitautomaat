/*
 * ============================================================
 *  SYMBOLEN VAN DE FRUITAUTOMAAT
 * ============================================================
 *  Wil je de fruitplaatjes vervangen door foto's van vrienden?
 *
 *  1. Zet de foto's in de map "afbeeldingen/" (bijv. afbeeldingen/piet.jpg).
 *     Vierkante foto's werken het mooist; ze worden rond bijgesneden.
 *  2. Pas hieronder per symbool "naam" en "afbeelding" aan.
 *
 *  Uitleg van de velden:
 *    naam        - naam die in de wintabel staat
 *    afbeelding  - pad naar het plaatje (jpg, png, svg, webp...)
 *    gewicht     - hoe vaak het symbool op de rol staat (hoger = vaker)
 *    drie        - uitbetaling bij 3 op een rij, keer je inzet
 *    twee        - (optioneel) uitbetaling bij 2 op een rij vanaf links
 *    een         - (optioneel) uitbetaling als dit symbool op de eerste rol staat
 *    foto        - zet op true voor foto's: dan wordt het plaatje rond
 *                  bijgesneden met een gouden randje
 *
 *  Je mag symbolen toevoegen of weghalen; de wintabel past zich aan.
 * ============================================================
 */
window.SYMBOLEN = [
  { naam: "Kers",        afbeelding: "afbeeldingen/kers.svg",        gewicht: 7, drie: 10, twee: 3, een: 1 },
  { naam: "Citroen",     afbeelding: "afbeeldingen/citroen.svg",     gewicht: 7, drie: 15 },
  { naam: "Sinaasappel", afbeelding: "afbeeldingen/sinaasappel.svg", gewicht: 6, drie: 20 },
  { naam: "Pruim",       afbeelding: "afbeeldingen/pruim.svg",       gewicht: 6, drie: 25 },
  { naam: "Druiven",     afbeelding: "afbeeldingen/druif.svg",       gewicht: 5, drie: 40 },
  { naam: "Meloen",      afbeelding: "afbeeldingen/meloen.svg",      gewicht: 4, drie: 60 },
  { naam: "Bel",         afbeelding: "afbeeldingen/bel.svg",         gewicht: 3, drie: 100 },
  { naam: "Zeven",       afbeelding: "afbeeldingen/zeven.svg",       gewicht: 2, drie: 200 },
];

/* Algemene instellingen */
window.INSTELLINGEN = {
  startCredits: 100,   // waarmee je begint (en na "Bijvullen")
  inzetten: [1, 2, 5, 10], // keuzes voor de inzet
  aantalRollen: 3,
  holdKans: 0.45,      // kans dat de HOLD-knoppen na een verliesbeurt oplichten (0 t/m 1)
};
