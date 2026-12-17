# 3.4.2 Fahrzeugverwaltung / 3.4.3 Planung von Wartungen, Reparaturen und Prüfterminen / 3.4.4 Werkstatthistorie

<!-- Schritt 10 des Dokumentationsplans. Ziel: je Unterkapitel ~½ Seite nach dem Muster Anforderung → Backend →
     Frontend → Entscheidung → Verweis; dazu Tabelle 4 (Prüfreihenfolge Status, ~⅙ S.) im Text.
     Quellen: fleetview.backend/vehicles/{models,serializers,views}.py, maintenance/{models,serializers,views,services}.py,
     fleetview.app/src/app/core/vehicles/vehicles.store.ts, core/maintenance/{appointment-due,maintenance.store,
     workshop-visit-rules,workshop-visits.store}.ts, shared/forms/validators.ts,
     features/vehicles/{data,pages}/…, features/maintenance/data/appointment-form.ts, fleetview/docs/architektur.md.
     Listings: entwurf/A16-quellcode.md (Teil 1, Listing 1–4).

     Im Code geprüft (Stand der Abnahme):
     - VehicleViewSet ohne DELETE (http_method_names); Ausmustern nur über decommissioned_at.
     - Kennzeichen/FIN: to_internal_value normalisiert (Großbuchstaben, einfache Leerzeichen) VOR dem RegexValidator;
       Frontend normalizeCode() macht dasselbe. Gleiche Regex in models.py und shared/forms/validators.ts.
     - Kennzeichen-Prüfung beim Tippen: AsyncValidator, 300 ms verzögert, bei Netzwerkfehler kein Fehler am Feld.
     - Status: decommissioned_at <= heute → außer Dienst (Datum in der Zukunft wirkt am Stichtag von selbst).
       Werkstattbesuch kann angelegt werden, während eine Buchung läuft (keine Sperre im WorkshopVisitSerializer) →
       deshalb „In Werkstatt“ vor „In Nutzung“. Sperrgrund kann bei laufender Buchung gesetzt werden.
     - with_status(): Count/Max mit Filter als Annotation, eine Abfrage für die ganze Liste.
     - Fälligkeit: SOON_DAYS = 30, SOON_KM = 2.000. Tag 0 = „bald“ (nicht überfällig), km-Rest 0 = überfällig.
       Berechnung nur im MaintenanceStore; Nutzer: Wartungsseite, Fahrzeugliste („Nächster Termin“), Filter „Termin
       fällig“ (attentionVehicleIds), Zähler Seitenleiste (attentionCount), Dashboard.
     - Terminformular: suggestDue() = heute + interval_months bzw. km-Stand + interval_km (T22, T23).
     - Werkstattbesuch: Positionen werden mit dem Besuch gespeichert (verschachtelt), total_cost berechnet;
       höherer Besuchs-km-Stand wird ins Fahrzeug übernommen; kein DELETE; abgeschlossene Besuche nicht änderbar.
       Abschließen = POST /api/workshop-visits/{id}/complete/ (CompleteVisitSerializer prüft, complete_visit() schreibt).
     - Panel: „Zwischenspeichern“ ohne Enddatum und ohne Positionspflicht; Position mit Leistungsart eines offenen
       Termins hakt den Termin an, außer der Nutzer hat ihn abgewählt. followUpPreview() bildet follow_up_for() nach.
       Nach dem Abschließen lädt der Store Fahrzeuge und Termine neu.
     - Monatsende: JS new Date(2027, 0, 31) + 1 Monat → 03.03.2027; Python date.replace(month=2) am 31. → ValueError,
       timedelta kennt keine Monate. Beide Seiten kürzen auf den letzten Tag (add_months / addMonths).

     Bewusst NICHT hier: Begründung „Status wird berechnet statt gespeichert“ → schon 3.3.3; Ablauf Abschließen,
     Transaktion, Termin-Zustände → schon 3.3.6 (A10, A11); Suche und Filter der Fahrzeugliste → 3.4.6;
     Buchungsprüfung (gesperrt, Werkstatt) → 3.4.5.
     Screenshots: Verweis nur auf „Anhang A15“ ohne Abbildungsnummer, weil A12 und A13 noch Abbildungen davor
     bekommen und sich die Nummern verschieben. -->

## 3.4.2 Fahrzeugverwaltung

Die Logistik soll Fahrzeuge erfassen, ändern, sperren und außer Dienst stellen können und jederzeit ihren Status sehen (/LF11/ bis /LF14/, siehe Anhang A1). Die Schnittstelle bietet dafür Anlegen, Lesen und Ändern an, aber kein Löschen: Ein ausgemustertes Fahrzeug erhält ein Datum „außer Dienst seit“, damit seine Buchungen und Werkstattbesuche erhalten bleiben. Kennzeichen und FIN wandelt das Backend vor der Prüfung in Großbuchstaben mit einfachen Leerzeichen um, damit „os-st 104“ und „OS-ST 104“ nicht als zwei Fahrzeuge gelten. Danach prüft es das Format (FIN mit 17 Zeichen ohne I, O und Q, Kennzeichen nach dem Muster „OS-ST 104“), die Eindeutigkeit und dass der km-Stand nicht sinkt.

Das Formular im Frontend prüft dieselben Formate mit denselben regulären Ausdrücken schon beim Tippen und fragt nach einer kurzen Pause bei der Schnittstelle nach, ob das Kennzeichen vergeben ist. Die Meldung steht so direkt am Feld, bevor gespeichert wird (siehe Anhang A15). Die Modellauswahl hängt vom gewählten Hersteller ab.

Wichtigster Teil ist der berechnete Status (siehe Kapitel 3.3.3). Das Backend prüft die Bedingungen aus Tabelle 4 der Reihe nach; die erste, die zutrifft, bestimmt den Status.

| Reihenfolge | Bedingung | Status |
|---|---|---|
| 1 | Datum „außer Dienst seit“ ist erreicht | Außer Dienst |
| 2 | ein Werkstattbesuch ohne Enddatum ist offen | In Werkstatt |
| 3 | eine Buchung läuft | In Nutzung |
| 4 | ein Sperrgrund ist eingetragen | Gesperrt |
| 5 | keine der Bedingungen | Verfügbar |

*Tabelle 4: Prüfreihenfolge des Fahrzeugstatus*

Die Reihenfolge folgt der Frage, wo das Fahrzeug tatsächlich ist. Bleibt es während einer Fahrt liegen, kann der Werkstattbesuch schon vor der Rückgabe erfasst werden; dann gilt „In Werkstatt“. Wird ein Unfall während der Fahrt gemeldet, ist das Fahrzeug bis zur Rückgabe noch beim Fahrer, der Sperrgrund verhindert aber schon neue Buchungen. Ein künftiges Ausmusterungsdatum wirkt am Stichtag von selbst, ohne zeitgesteuerten Auftrag. Damit die Fahrzeugliste nicht für jedes Fahrzeug weitere Abfragen auslöst (*N+1-Problem*), zählt eine einzige Abfrage offene Besuche und laufende Buchungen aller Fahrzeuge mit (siehe Anhang A16, Listing 1). Geprüft wurde dies mit den Testfällen T01 bis T07 (siehe Anhang A17).

## 3.4.3 Planung von Wartungen, Reparaturen und Prüfterminen

Termine sollen nach Datum, km-Stand oder beidem fällig werden, und eine Übersicht soll überfällige und bald fällige Termine hervorheben (/LF21/ bis /LF23/). Ein Termin speichert Fahrzeug, Leistungsart, Fälligkeit und Status. Dass Datum oder km-Stand gesetzt ist, sichert eine Prüfbedingung in der Datenbank; die Schnittstelle meldet es vorher mit „Datum oder km-Stand angeben.“. Wählt man im Terminformular eine Leistungsart, schlägt es die Fälligkeit aus ihrem Intervall vor (heute plus Monate, aktueller km-Stand plus Kilometer); der Vorschlag lässt sich überschreiben.

Die Seite „Wartung & Termine“ teilt die Termine in drei Gruppen: überfällig, in den nächsten 30 Tagen bzw. 2.000 km fällig und später. Diese Einteilung wird bewusst nicht gespeichert und nicht vom Backend geliefert, weil sie vom heutigen Datum und vom aktuellen km-Stand abhängt, die sich laufend ändern. Sie ist reine Anzeige und schützt keine Daten, deshalb darf sie im Frontend liegen. Berechnet wird sie an einer einzigen Stelle, im Store der Termine. Daraus lesen die Terminseite, die Spalte „Nächster Termin“ der Fahrzeugliste, der Filter „Termin fällig“, die Zahl an der Seitenleiste und die Übersicht, sodass alle Seiten dieselben Zahlen zeigen (Testfall T34). Hat ein Termin Datum und km-Stand, wird er nach beiden eingeordnet, und die dringendere Gruppe gilt, denn fällig ist er, sobald das Erste eintritt (siehe Anhang A16, Listing 2). Geprüft wurde dies mit den Testfällen T21 bis T24.

## 3.4.4 Werkstatthistorie

Werkstattaufenthalte sollen mit Arbeiten und Kosten dokumentiert werden, erledigte Termine nicht mehr als offen gelten, und wiederkehrende Termine sollen neu vorgeschlagen werden (/LF31/ bis /LF34/). Ein Werkstattbesuch wird mit seinen Positionen in einer Anfrage gespeichert, die Kostensumme berechnet das Backend. Liegt der km-Stand des Besuchs über dem des Fahrzeugs, übernimmt ihn das Fahrzeug. Besuche lassen sich nicht löschen, abgeschlossene nicht mehr ändern. Das Abschließen ist ein eigener Endpunkt, der erst alle Eingaben prüft und dann in einer Funktion Enddatum, erledigte Termine und Folgetermine in einer Transaktion schreibt (siehe Kapitel 3.3.6 und Anhang A16, Listing 4).

Erfasst wird im Seitenpanel des Fahrzeugdetails. Weil die Rechnung der Werkstatt meist erst bei der Abholung vorliegt, lässt sich ein Besuch bei der Abgabe ohne Positionen *zwischenspeichern*. Ab dann steht das Fahrzeug auf „In Werkstatt“ und kann nicht gebucht werden; Positionen und Kosten folgen beim Abschließen. Passt die Leistungsart einer Position zu einem offenen Termin, hakt das Panel diesen Termin als erledigt an und zeigt seinen Folgetermin schon vor dem Speichern (siehe Anhang A15). Dazu ist die Regel des Backends im Frontend nachgebildet; maßgeblich bleibt das Ergebnis des Backends, und danach werden Fahrzeuge und Termine neu geladen. Die Registerkarte „Werkstatthistorie“ zeigt alle Besuche mit Positionen sowie die Kosten des laufenden Jahres und insgesamt.

Eine Besonderheit ist das Monatsende. Python kennt keine Zeitspanne in Monaten und lehnt den 31. in einem kürzeren Monat ab, JavaScript rechnet den 31.01. plus einen Monat zum 03.03. weiter. Beide Seiten kürzen deshalb auf den letzten Tag des Zielmonats, aus dem 31.01. wird der 28.02. (siehe Anhang A16, Listing 3). Geprüft wurde dies mit den Testfällen T25 bis T30.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 10 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt10-word.docx`). Absatzformat wie 3.4.1. Tabelle 4 wie Tabelle 3 („Einfache Tabelle 3“, 10 pt, Kopfzeile wiederholt, Zeilen nicht über Seiten getrennt), Beschriftung mit „Nicht vom nächsten trennen“, der Absatz nach der Tabelle mit 8 pt Abstand davor. „Tabelle 4“ und „Listing 1“ bis „Listing 4“ sind Querverweis-Felder mit `\* CHARFORMAT`. In „OS-ST 104“ und „os-st 104“ steht ein geschützter Bindestrich, damit das Kennzeichen nicht getrennt wird. 3.4.2 beginnt auf Seite 16, 3.4.4 endet auf Seite 18. **Damit ist die Grenze von 15 Seiten Text schon jetzt um rund 3 Seiten überschritten**, und 3.4.5 bis 4.3 fehlen noch (geplant rund 5 Seiten). Kürzen bitte gesondert entscheiden; Tabelle 4 zu streichen allein reicht bei Weitem nicht.

- [x] **Text einfügen:** Die Absätze unter die vorhandenen Überschriften „Fahrzeugverwaltung“ (3.4.2), „Planung von Wartungen, Reparaturen und Prüfterminen“ (3.4.3) und „Werkstatthistorie“ (3.4.4) kopieren, Formatvorlage **„Standard“**. *Kursive* Begriffe kursiv setzen (Strg + I). Die Anforderungsnummern (/LF11/ usw.) so setzen wie in Kapitel 1.4.
- [x] **Tabelle 4 (Prüfreihenfolge):** Im Stil von Tabelle 3 anlegen, 10 pt, Kopfzeile fett, Spaltenbreiten etwa **3 / 9 / 4 cm**, erste Spalte zentriert. Die kursive Zeile „Tabelle 4: …“ nicht mitkopieren, sondern Tabelle markieren › **Verweise › Beschriftung einfügen**, „Tabelle“, **„Über dem ausgewählten Element“**, Text „Prüfreihenfolge des Fahrzeugstatus“. Prüfen, dass sie die Nummer 4 bekommt (die Anhangtabellen rücken um eins weiter). Den Verweis „Tabelle 4“ im Satz davor als **Querverweis** anlegen (Verweistyp „Tabelle“, „Nur Kategorie und Nummer“).
- [x] (FIN war schon eingetragen) **Abkürzungsverzeichnis:** Keine neuen Abkürzungen. FIN steht schon drin; falls nicht: **FIN** – Fahrzeug-Identifizierungsnummer.
- [x] **Listings und Anhang A16:** siehe Anleitung in `entwurf/A16-quellcode.md`. Die Verweise „Listing 1“ bis „Listing 4“ im Text erst nach dem Anlegen der Beschriftungen in A16 als **Querverweise** setzen (Verweistyp „Listing“, „Nur Kategorie und Nummer“). So stimmen die Nummern auch dann, wenn in Schritt 11 ein Listing in den Text von 3.4.5 kommt und die Anhang-Listings um eins weiterrücken.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 3.3.3 und 3.3.6, Tabelle 4 und die Anhänge A1, A15, A16 und A17. In der Endkontrolle (Schritt 15) prüfen.
- [x] (3.4.4 endet auf Seite 18, siehe Stand oben) **Umfang prüfen:** Nach dem Einfügen die Seitenzahl von Kapitel 3.4.4 notieren. Laut Inhaltsverzeichnis stand 3.4 schon vor Schritt 9 auf Seite 15 (Grenze: 15 Seiten Text). Wenn es eng wird, ist Tabelle 4 der erste Kandidat zum Streichen; der Absatz danach erklärt die Reihenfolge auch ohne sie.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
