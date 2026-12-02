# English Lab v2
Statická stránka na učenie angličtiny. Bez databázy, prihlasovania a výslovnosti.

## Aktualizácia
Nahraď `index.html`, `style.css`, `app.js`, `words.js` v koreňovom priečinku existujúceho GitHub repozitára. Pôvodný kľúč localStorage zostáva rovnaký.

## Moje slovíčka
Pridávaj, upravuj a odstraňuj vlastné slová. Príklad vety je nepovinný. Hromadný import používa `English|Slovensky|Príklad|Kategória` (posledné dve položky sú nepovinné). JSON export sa dá importovať späť. Duplicity sa preskočia; pôvodné slová ani pokrok sa pri importe neprepisujú.

## Kategórie
Wordless, Clueless, Škola, Cestovanie, Bežná angličtina, Informatika, Nezaradené. Pôvodné slová začínajú ako Nezaradené; kategóriu môžeš nastaviť v slovníku. Kategórie môžeš vybrať v slovníku, kartičkách, teste a písaní.

## Ukladanie
Zmeny a pokrok sa automaticky ukladajú v localStorage na rovnakej adrese a v rovnakom prehliadači. Neprenášajú sa na GitHub ani iné zariadenia. Export slovníka zálohuje slová a ich kategórie, nie štatistiky učenia. Pri importe sa existujúce slová preskočia vrátane ich kategórií.
