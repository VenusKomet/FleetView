# A18 Abnahmeprotokoll

<!-- Schritt 14 des Dokumentationsplans. Verweis aus Kapitel 4.1. Ziel: 1 Seite im Anhang (Hochformat, 8 pt).
     Quellen: A1 (Abschnitt 6, Abnahmekriterium), A2 (Abschnitt 8), A17 (Fehlertabelle und Abdeckung), Kapitel 3.6.

     Vom Autor bestätigt (18.12.2026): Abnahme hat stattgefunden, Ergebnis „mit offenen Punkten“; F1, F2 und H1 sind
     mit der Logistik abgesprochen und werden nach Projektende behoben.
     Abnahme am 07.12.2026 mit der Leitung der Logistik. Festgehalten ist nur das Gesamtergebnis: Eine Bestätigung je
     Anforderung sowie Termin und Zuständigkeit für die offenen Punkte sind nicht bekannt und stehen deshalb nicht im
     Protokoll. Unterschriften fehlen noch. -->

Das Protokoll hält das Ergebnis der Abnahme durch die Logistikabteilung fest (siehe Kapitel 4.1).

*Tabelle A18.1: Angaben zur Abnahme*

| Merkmal | Angabe |
|---|---|
| Projekt | Entwicklung einer Webanwendung zur zentralen Fahrzeugverwaltung und Planung von Wartungen und Reparaturen |
| Auftraggeber | Logistikabteilung der SensorTec Automation GmbH |
| Auftragnehmer | IT-Abteilung der SensorTec Automation GmbH |
| Datum | 07.12.2026 |
| Teilnehmer | Leitung der Logistik · Auszubildender der IT-Abteilung (Entwickler) |
| Umgebung | Projektumgebung der IT-Abteilung mit Beispieldaten |
| Grundlage | Lastenheft 1.0 (Anhang A1), Pflichtenheft 1.1 (Anhang A2), Testprotokoll (Anhang A17) |
| Abnahmekriterium | Alle Muss-Anforderungen des Lastenhefts sind in einer Vorführung nachgewiesen |

*Tabelle A18.2: Anforderungen und Ergebnis der Prüfung*

| Anforderung | Lastenheft (Muss) | Testfälle (A17) | Ergebnis der Prüfung |
|---|---|---|---|
| Fahrzeugverwaltung | /LF11/ bis /LF14/ | T01–T07, T12 | erfüllt |
| Wartungs- und Reparaturplanung | /LF21/ bis /LF23/ | T21–T24, T29 | erfüllt |
| Werkstatthistorie | /LF31/ bis /LF33/ | T25–T30 | erfüllt |
| Fahrzeugnutzung | /LF41/ bis /LF45/ | T08–T20, T42, T43 | erfüllt, F1 und F2 offen |
| Fahrzeugübersicht | /LF51/, /LF52/ | T31–T35 | erfüllt |
| Bedienung und Speicherung | /LN10/ bis /LN50/ | T37–T41 und Fehleingaben | erfüllt, H1 offen |

*Tabelle A18.3: Offene Punkte*

| Nr. | Beschreibung | Auswirkung | Vereinbarung | Nachprüfung |
|---|---|---|---|---|
| F1 | Wird ein Fahrzeug vor der gebuchten Startzeit abgeholt und zurückgegeben, bleibt der gesamte gebuchte Zeitraum belegt. | Fahrzeug bis zum gebuchten Ende nicht buchbar | Behebung nach Projektende | T16–T18, T42 |
| F2 | Eine Fehlermeldung des Servers bleibt im Buchungsformular stehen, nachdem Eingaben geändert wurden. | irreführender Hinweis, Daten bleiben richtig | Behebung nach Projektende | T09, T11, T43 |
| H1 | In einer Meldung zum Kilometerstand fehlt der Tausenderpunkt. | nur Darstellung | Behebung nach Projektende | T06 |

**Ergebnis der Abnahme**

☐ ohne offene Punkte abgenommen

☒ mit offenen Punkten laut vorstehender Tabelle abgenommen

☐ nicht abgenommen

Zur Übergabe gehören der Quellcode im Git-Repository, die Einrichtungshinweise (Anhang A19) und die Benutzerhinweise (Anhang A20).

| Auftraggeber (Logistik) | Auftragnehmer (IT-Abteilung) |
|---|---|
| Datum, Unterschrift: | Datum, Unterschrift: |

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

- [x] **Lücken füllen:** Datum und Teilnehmer sind eingetragen. Die Zeile „Zuständig / Termin“ ist entfallen, weil dazu nichts festgehalten ist.
- [x] **Tabelle A18.2:** Die Spalte mit den Kästchen ist entfallen; die Tabelle zeigt das Prüfergebnis aus A17, das Gesamtergebnis der Abnahme steht darunter.
- [ ] **Unterschriften:** Feld für eine echte Unterschrift frei lassen und das unterschriebene Protokoll einscannen, oder die Unterschriftenzeile ganz weglassen.
- [x] **Einfügen:** Unter die vorhandene Überschrift „A18 Abnahmeprotokoll“ (Hochformat, nach dem Abschnittsumbruch hinter A17). Gestaltung wie A19: Fließtext **8 pt**, Tabellen „Einfache Tabelle 3“ mit 8 pt, „Ergebnis der Abnahme“ 10 pt fett im Stil „Standard“, nicht als Überschrift. Die Unterschriftentabelle ohne Beschriftung, Zeilenhöhe etwa 1,5 cm.
- [x] **Beschriftungen:** Bei den drei Tabellen die kursive Zeile „Tabelle A18.n: …“ löschen und über **Verweise › Beschriftung einfügen**, „Tabelle“, **„Über dem ausgewählten Element“**, nur den Text nach dem Doppelpunkt eintragen.
