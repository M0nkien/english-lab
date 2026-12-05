# English Lab V3

Statická aplikácia pre GitHub Pages (HTML, CSS, JavaScript). Bez účtu, databázy a výslovnosti.

## Aktualizácia z V2.1
1. Rozbaľ ZIP a nahraj všetkých 6 súborov do koreňa pôvodného repozitára.
2. Commit changes. V Settings → Pages ponechaj main / (root).
3. Otvor rovnakú adresu webu v rovnakom prehliadači; Ctrl+F5 obnoví kód.
4. Pred aktualizáciou odporúčame export vlastných slov. Po aktualizácii vytvor úplnú zálohu v Moje slovíčka.

## Obsah
- Pôvodných 442 slov a všetky funkcie V2.1, rovnaký kľúč localStorage `english-lab-v1`.
- SRS: 1 min, 10 min, adaptívne 1–30 alebo 3–30 dní; 20 slov na sériu, EN/SK.
- Deväť režimov hier: preklad, písanie, dvojice, doplňovanie, anagramy, časová výzva, Wordless, Clueless (významové indície), zmiešaný test.
- Detail slova s editovateľnými metadátami; pripravené ukážkové vety pri vybraných slovách. Doplňovanie funguje len pri slovách s vetou obsahujúcou presný tvar slova.
- Denný cieľ, XP (10 za správnu, 2 za nesprávnu odpoveď), level po 100 XP, séria dní, odmeny, grafy a posledné výsledky.
- Vlastné kategórie, história nových slov, jednotlivý/hromadný import, export slovníka a úplná záloha pokroku. Obnova zálohy nahrádza aktuálne lokálne údaje.
- Po pridaní slova zostáva otvorená podstránka a vybraná kategória.

Clueless je lokálna významová hra, nie pôvodný algoritmus sémantického poradia. Automatický preklad, automatická tvorba viet a OCR screenshotov nie sú napojené na služby; vety možno doplniť ručne. Nové štatistiky sa počítajú od V3; starý súhrnný pokrok zostáva. Úložisko je lokálne, medzi zariadeniami sa neprenáša bez exportu/importu. Nie sú potrebné API kľúče.
