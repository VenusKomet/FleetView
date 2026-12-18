# Schritt 15 – Kürzungsvorschläge

Grundlage: `Projektdokumentation.docx`, Stand 18.12.2026, von Word neu umbrochen (nur gelesen, nicht verändert).

## Ausgangslage

| Teil | Seiten heute | Grenze | Zu kürzen |
|---|---|---|---|
| Hauptteil (1 Ausgangssituation bis 4.3 Fazit) | S. 8–31 = **24** | 15 | **rund 9 Seiten** |
| Anhang (A1–A20) | S. 33–78 = **46** | 30 | **rund 16 Seiten** |

Der Hauptteil hat rund **7.400 Wörter Fließtext** und dazu 6 Tabellen und 2 Abbildungen (zusammen rund 2,5 Seiten). Das sind etwa 345 Wörter je Seite. Bei 15 Seiten mit rund 2,2 Seiten Tabellen und Abbildungen bleiben **höchstens rund 4.400 Wörter**. Gut 40 % des Fließtexts müssen also weg. Mit Umformulieren allein ist das nicht zu schaffen: Es müssen ganze Absätze fallen, vor allem Wiederholungen.

---

## Umsetzung (18.12.2026, in Word durchgeführt)

Auf ausdrückliche Bitte direkt in `Projektdokumentation.docx` umgesetzt. Sicherung vorher: `Projektdokumentation_vor-schritt15-word.docx`.

| Teil | Vorher | Nachher | Grenze |
|---|---|---|---|
| Hauptteil (1 bis 4.3) | S. 8–31 = 24 Seiten, ~7.400 W. | **S. 8–22 = 15 Seiten**, 4.265 W. | 15 ✔ |
| Anhang (A1–A20) | S. 33–78 = 46 Seiten | **S. 24–53 = 30 Seiten** | 30 ✔ |
| Gesamt | 78 Seiten | 53 Seiten | |

Querverweise: 0 Fehler („Fehler! Verweisquelle …“). Inhalts-, Abbildungs-, Tabellen- und Listingverzeichnis neu erstellt. PDF-Export ~2 MB.

**Hauptteil:** Alle Absätze knapper formuliert. Wiederholungen W1–W13 gestrichen. Listen zu Nicht-Zielen, Teilaufgaben und Anforderungen in Fließtext zusammengefasst. Tabelle 4 (Prüfreihenfolge) als Satz in 3.4.2. Verweise auf die gestrichenen Listings 2, 3, 7, 8 entfernt. Die Tippfehler aus Abschnitt 3 unten sind beim Umformulieren weggefallen.

**Anhang:**
- **A2:** Tabellen Rollen, Produktumgebung und Gespeicherte Daten gestrichen; die Produktumgebung steht jetzt als kurzer Absatz mit den Versionen.
- **A3:** Tabelle der Arbeitspakete gestrichen.
- **A5:** Qualitativer Vergleich und kumulierte Kosten gestrichen, das Ergebnis steht in einem Satz. In der Zeitaufwand-Tabelle fehlt die Spalte „Grund“.
- **A8:** Die leere Überschrift vor A9 ist jetzt „Standard“; der Abschnittsumbruch bleibt erhalten.
- **A14:** 7 → 2 Entwürfe (Übersicht, Wartung & Termine).
- **A15:** Anmeldeseite (Abb. 19) gestrichen, die übrigen Screenshots verkleinert. A20 verweist nicht mehr auf Abb. 19.
- **A16:** 9 → 5 Listings.
- **A17:**
  - Gestrichen: Testumgebung (Tabelle 27), Ergebnis je Bereich (Tabelle 32) und Abdeckung (Tabelle 33).
  - Spalten Vorbedingung, tatsächliches Ergebnis und Maßnahme entfernt.
  - Zwischenüberschriften 4.1–4.3 entfernt; sie wiederholten die Tabellenbeschriftungen.
  - Die Zusammenfassung steht jetzt in der Legende.
  - Die Fehlertabelle bleibt (Kapitel 3.5 verweist darauf).
- **A20:** Gestrafft, beginnt direkt nach A19.
- **Formatierung:** Die Tabellen in A1–A8 haben jetzt einfachen statt 1,5-fachen Zeilenabstand, wie alle anderen Tabellen.

**Achtung:** Die Entwürfe `entwurf/*.md` der früheren Schritte geben jetzt nicht mehr den Stand in Word wieder. Maßgeblich ist die Word-Datei.

---

## 1. Hauptteil (Vorschläge, umgesetzt)

### 1.1 Wiederholungen (größter Hebel, rund 900–1.000 Wörter)

Diese Inhalte stehen mehrfach im Text. Jeweils **eine** Stelle behalten, an den anderen nur verweisen oder streichen.

| # | Inhalt | Steht heute in | Behalten in | Ersparnis |
|---|---|---|---|---|
| W1 | „Backend prüft alle Regeln, Frontend prüft nur zur schnellen Rückmeldung“ | 3.1 (letzter Absatz), 3.3.2 (1. Absatz), 3.3.5, 3.4.4, 3.4.5 | 3.3.2 (ein Satz); in 3.3.5 nur für Rechte | ~120 W. |
| W2 | Datentypen des Frontends aus OpenAPI erzeugt | 3.1, 3.3.1 (Backend), 3.3.2 (letzter Absatz) | 3.3.2 | ~60 W. |
| W3 | „Automatisierte Tests nicht beauftragt“ | 1.3, 3.1, 3.5 (1. Satz), 4.2, 4.3 | 1.3 (Nicht-Ziel) und 4.2 (Einschränkung) | ~50 W. |
| W4 | Fehler F1, F2, H1 und die Begründung, warum sie später behoben werden | 3.5 (2 Absätze), 3.7 (letzter Absatz), 4.1, 4.3 | 3.5 ausführlich; 3.7, 4.1, 4.3 je ein Halbsatz „F1, F2, H1 (siehe 3.5)“ | ~150 W. |
| W5 | Prüfkette einer Buchung (Zeitraum, Sperre, Pool, Werkstatt, Überschneidung) | 3.3.6 (1. Absatz), 3.4.5 (1. Absatz) | 3.4.5; in 3.3.6 nur die Zustände zum Diagramm | ~90 W. |
| W6 | Werkstattbesuch abschließen, Folgetermin, Transaktion | 3.2.1, 3.3.6 (2. Absatz), 3.4.4 | 3.3.6 (Ablauf) **oder** 3.4.4 (Umsetzung), nicht beides | ~120 W. |
| W7 | Selbstbuchung als spätere Änderung | 1.4, 3.1, 3.2.1, 3.2.2, 3.7, 4.3 | 3.7; sonst höchstens „(siehe 3.7)“ | ~100 W. |
| W8 | Fahrzeugstatus berechnet statt gespeichert, „außer Dienst“ statt Löschen | 3.3.3 und 3.4.2 | Entscheidung in 3.3.3, Prüfreihenfolge in 3.4.2 | ~60 W. |
| W9 | Volume, Container ersetzen, Daten bleiben erhalten | 3.3.2 und 3.6 | 3.6 | ~40 W. |
| W10 | Stunden von Logistik und IT-Kollege | 2.1 (Aufschlüsselung in Klammern) und Tabelle 2 | Tabelle 2 | ~40 W. |
| W11 | Werkzeuge (VS Code, DBeaver …) und Versionen | 2.3 und Ende 3.3.1 | 2.3 (kurz), Versionen nur im Pflichtenheft (A2) | ~40 W. |
| W12 | Die sechs Anforderungsbereiche einzeln erklärt | 1.4 (Liste), Tabelle 6, A1 | 1.4 als ein Satz mit den sechs Namen und IDs | ~120 W. |
| W13 | Fünf Hauptaufgaben mit Teilaufgaben | 1.3 (Liste), Tabelle 1, A3 | Spalte „Teilaufgaben“ in Tabelle 1 ergänzen, Liste in 1.3 streichen | ~80 W. |

### 1.2 Kürzungsziel je Kapitel

Wörter Fließtext heute → Ziel. Die Spalte „Was weg kann“ ergänzt die Wiederholungen oben.

| Kapitel | Heute | Ziel | Was weg kann |
|---|---|---|---|
| 1.1 Projektumfeld | 164 | 100 | Aufgaben der IT-Abteilung auf einen Halbsatz; Satz zur eigenen Rolle reparieren („Auszubildener“, Satzfragment) |
| 1.2 Ist-Zustand | 218 | 140 | Die drei Probleme je ein Satz; Schlussabsatz auf zwei Sätze |
| 1.3 Ziele, Nicht-Ziele, Teilaufgaben | 288 | 150 | W13; Nicht-Ziele als ein Absatz statt Liste |
| 1.4 Kundenanforderungen | 196 | 80 | W12; Satz zur Selbstbuchung (W7) |
| 1.5 Prozessschnittstellen | 149 | 80 | IT-Abteilung steht schon in 1.1 und 2.1; je Gruppe ein Satz |
| 2.1 Personalplanung | 100 | 50 | W10 |
| 2.2 Terminplanung | 202 | 130 | Absatz Zeitpuffer auf einen Satz; Reihenfolge-Absatz behalten (Begründung) |
| 2.3 Sachmittelplanung | 133 | 60 | Lizenzregel Docker Desktop auf einen Halbsatz; Werkzeugliste kürzen |
| 2.4 Kostenplanung | 145 | 80 | Herleitung der Stundensätze auf einen Satz |
| 3.1 Vorgehensmodell | 344 | 200 | W1, W2, W3 (ganzer letzter Absatz); Scrum/Kanban auf einen Satz |
| 3.2.1 Anwendungsfälle | 257 | 140 | include/extend-Erklärung gehört zum Diagramm in A6; W6, W7 |
| 3.2.2 Wirtschaftlichkeit | 391 | 230 | Make-or-Buy-Absatz halbieren (Details stehen in A5, Tabelle 21); nicht bewertete Vorteile auf einen Satz |
| 3.3.1 Technologieauswahl | 413 | 220 | Backend-Absatz (Django-Funktionen) kürzen; Frontend-Absatz: nur Kriterien, Punktwerte, ausschlaggebender Grund; Versionen streichen (W11) |
| 3.3.2 Architektur | 287 | 160 | W1, W2, W9; gunicorn-Satz und Store-Satz streichen |
| 3.3.3 Datenmodell | 400 | 230 | Vier Entscheidungen je 2 Sätze; letzter Absatz (DB-Bedingungen) steht in A8, Tabelle 26 → ein Verweis |
| 3.3.4 Benutzeroberfläche | 252 | 150 | Statusfarben und Barrierefreiheit auf je einen Satz; Details in A14 |
| 3.3.5 Rollen und Rechte | 165 | 120 | W1 |
| 3.3.6 Abläufe | 241 | 130 | W5, W6 |
| 3.4.1 Grundgerüst | 316 | 180 | Umgebungsdatei, Migrationen, Beispieldaten auf zwei Sätze; JWT-Begründung behalten, aber straffen; Frontend-Absatz auf einen Satz |
| 3.4.2 Fahrzeugverwaltung | 292 | 160 | W8; Normalisierung und Formatprüfung auf einen Satz; **Tabelle 4 in den Anhang** zu Listing 1 (~⅓ Seite) |
| 3.4.3 Termine | 219 | 130 | Aufzählung, wer aus dem Store liest, auf einen Halbsatz |
| 3.4.4 Werkstatthistorie | 268 | 150 | W6; Seitenpanel-Absatz kürzen; Monatsende behalten (gute Besonderheit) |
| 3.4.5 Fahrzeugnutzung | 294 | 210 | Frontend-Absatz kürzen; Constraint und Sperre behalten (Kernentscheidung) |
| 3.4.6 Übersicht | 208 | 130 | Suche-Beispiel und Pause bei der Adresse streichen |
| 3.5 Manuelle Prüfung | 382 | 200 | W3; Prüfumgebung auf zwei Sätze; F1/F2 knapper |
| 3.6 Bereitstellung | 306 | 140 | HTTPS/localhost-Absatz auf einen Satz; W9 |
| 3.7 Abweichungen | 256 | 160 | W4 (letzter Absatz); vier Erweiterungen je ein Satz |
| 4.1 Abnahme | 90 | 50 | W4 |
| 4.2 Soll-Ist | 198 | 140 | Begründung der Stundenverschiebung auf zwei Sätze |
| 4.3 Fazit | 227 | 150 | Lessons Learned je ein Satz; W4 |
| **Summe** | **~7.400** | **~4.400** | |

**Reihenfolge-Tipp:** Erst die Wiederholungen W1–W13 streichen, dann neu umbrechen lassen und erst danach die einzelnen Kapitel straffen. 3.3 und 3.4 zusammen sind heute ~9,5 Seiten und damit der größte Block; dort liegt die Hälfte der Einsparung.

---

## 2. Anhang (46 → höchstens 30 Seiten)

| Anhang | Seiten heute | Ziel | Vorschlag |
|---|---|---|---|
| **A17** Testfälle | 8 (quer) | 3 | Spalten auf **Nr., Testfall/Eingabe, erwartetes Ergebnis, bestanden** reduzieren; „tatsächliches Ergebnis“ nur bei Abweichung (F1, F2) in der Fehlertabelle; „Vorbedingung“ einmal je Gruppe statt je Zeile. Tabelle 27 (Testumgebung) als ein Satz; Tabelle 33 (Abdeckung der Anforderungen) streichen, steht schon in Tabelle 6 und in A18, Tabelle 35. Danach ggf. wieder Hochformat. |
| **A14** Oberflächenentwürfe | 4 | 2 | 7 → 3 Entwürfe. Streichen, was als Screenshot in A15 schon da ist (Fahrzeugliste, Belegungsplan, Fahrzeugdetail mit Werkstatt-Panel, Einstellungen). Behalten: Übersicht Fuhrparkleitung, Meine Buchungen, Wartung & Termine. Zwei Bilder je Seite. |
| **A15** Screenshots | 3 | 2 | Zwei Bilder je Seite; ggf. Anmeldeseite (Abb. 19) streichen. Achtung: A20 verweist auf Abbildung 19–24, Verweise dann anpassen. |
| **A16** Quellcode | 5 | 3 | 9 → 5 Listings: behalten 1 (Status), 4 (Besuch abschließen), 5 (Prüfkette), 6 (Constraint), 9 (Rechte). Streichen 2, 3, 7, 8 und die Verweise in 3.4.3, 3.4.4, 3.4.5, 3.4.6 entfernen. Alternative: alle 9 behalten, aber je höchstens 12 Zeilen. |
| **A2** Pflichtenheft | 4 | 2 | Streichen: Tabelle 11 (Rollen, = Tabelle 3), Tabelle 12 (Produktumgebung, = 2.3/3.3.1), Tabelle 14 (Gespeicherte Daten, = A8). Behalten: Änderungsstand, Produktfunktionen mit Zuordnung zum Lastenheft, Qualitätsanforderungen. |
| **A5** Wirtschaftlichkeit | 3 | 2 | Tabelle 21 (qualitativer Vergleich) steht inhaltlich in 3.2.2 → streichen; Tabelle 20 und 22 (Mietlösung, kumulierte Kosten) zu einer Tabelle zusammenfassen. |
| **A3** Projektstrukturplan | 2 (quer) | 1 | Tabelle 16 (Arbeitspakete mit Aufwand und Ergebnis) streichen; Aufwand steht im PSP und im Gantt-Diagramm. |
| **A8** Datenmodell | 2 | 1 | Tabelle 25 (Datentypen) streichen, die Typen stehen im Diagramm; Tabelle 26 behalten. |
| **A10 + A11** Aktivität / Zustand Termin | 2 | 1 | Beide Diagramme auf eine Seite (A11 ist klein). |
| **A19 + A20** Einrichtung / Benutzer | 4 | 3 | A20 (~700 W.) auf eine Seite: je Ablauf nummerierte Kurzschritte statt Fließtext. |
| übrige (A1, A4, A6, A7, A9, A12, A13, A18) | 9 | 9 | unverändert |
| **Summe** | **46** | **~29** | 1 Seite Puffer; reicht das nicht, A16 auf 4 Listings oder A17 auf 2,5 Seiten |

---

## 3. Beim Lesen aufgefallen (nebenbei für die Endkontrolle)

- **Leere Überschrift 2 am Ende von S. 48** (nach A8): Sie erscheint als leere Zeile im Inhaltsverzeichnis. Absatz auf „Standard“ setzen, den Abschnittsumbruch zum Querformat für A9 dabei nicht löschen.
- 1.1: „Auszubildener zum Fachinformatiker …“ ist ein Satzfragment mit Tippfehler; am Absatzende fehlt der Punkt nach „(siehe Kapitel 3.1)“.
- 1.2: „Die Gemeinsame Ursache“ → „gemeinsame“.
- 1.4: „Werksattaufenthalte“ → „Werkstattaufenthalte“; „erfasst angezeigt und gepflegt“ → „erfasst, angezeigt und gepflegt“; „zugeordnet damit“ → „zugeordnet, damit“; „etwa das Mitarbeiter“ → „etwa dass Mitarbeiter“.

## Für dich in Word zu tun

1. [x] Wiederholungen W1–W13 im Hauptteil streichen bzw. durch Verweise ersetzen.
2. [x] Tabelle 4 aus 3.4.2 entfernt (Reihenfolge als Satz in 3.4.2, A16 verweist auf 3.4.2).
3. [x] Kapitel gestrafft: 1 Ausgangssituation beginnt S. 8, 4.3 endet S. 22.
4. [x] Anhänge gekürzt (S. 24–53), Querverweise angepasst.
5. [x] Leere Überschrift entfernt, Tippfehler beim Umformulieren weggefallen.
6. [x] Verzeichnisse aktualisiert.
7. [ ] **Neu:** Gekürzten Text einmal selbst lesen (Formulierungen, Fachbegriffe), dann Endkontrolle (Schritt 15) fortsetzen.
