# A1 Lastenheft (Auszug)

<!-- Verweis im Text: Kapitel 1.4. Ziel: ~2 Seiten im Anhang.
     Das Lastenheft beschreibt WAS der Auftraggeber will (Sicht der Logistik), nicht WIE es umgesetzt wird.
     Grundlage: Projektantrag 1.2, 2.1–2.3 und die Auftragsbeschreibung „Digitale Fuhrparkverwaltung“ in LS12.3.0.
     Datum der Abstimmung (10.11.2026) ist angenommen: letzter Tag von Phase 1 laut Gantt-Diagramm (A4). Bei Bedarf anpassen. -->

Das Lastenheft fasst die Anforderungen der Logistikabteilung an die neue Fuhrparkverwaltung zusammen. Es wurde nach dem Gespräch zur Aufnahme des Ist-Zustands mit der Logistik abgestimmt und bildet die Grundlage für das Pflichtenheft (Anhang A2) und die Abnahme.

*Tabelle A1.1: Angaben zum Lastenheft*

| Merkmal | Angabe |
|---|---|
| Projekt | Entwicklung einer Webanwendung zur zentralen Fahrzeugverwaltung und Planung von Wartungen und Reparaturen |
| Auftraggeber | Logistikabteilung der SensorTec Automation GmbH |
| Auftragnehmer | IT-Abteilung der SensorTec Automation GmbH |
| Version / Stand | 1.0 vom 10.11.2026 |

## 1 Ausgangssituation und Zielsetzung

Die Logistik verwaltet 14 Firmenfahrzeuge (Transporter, Kleinwagen, Außendienstfahrzeuge). Fahrzeugdaten liegen in mehreren Excel-Dateien, Wartungen, Reparaturen und Termine teilweise auf Papier. Um anstehende Wartungen, Inspektionen oder Hauptuntersuchungen zu erkennen, müssen verschiedene Listen geprüft werden. Bei Poolfahrzeugen ist oft nicht nachvollziehbar, wer ein Fahrzeug gerade nutzt.

Ziel ist eine zentrale Anwendung, in der alle Informationen zu Fahrzeugen, Terminen, Werkstattaufenthalten und Nutzungszeiträumen an einer Stelle gepflegt werden und jederzeit aktuell abrufbar sind.

## 2 Nutzer

- **Logistik (Fuhrparkverwaltung):** pflegt Fahrzeuge, Termine, Werkstattaufenthalte und die Zuordnung der Fahrzeuge zu Mitarbeitern.
- **Mitarbeiter, die Poolfahrzeuge nutzen:** sind von der Zuordnung betroffen; ihre Nutzungszeiträume werden erfasst.

## 3 Funktionale Anforderungen

Muss-Anforderungen sind Bedingung für die Abnahme. Kann-Anforderungen werden umgesetzt, wenn der Zeitrahmen es zulässt.

*Tabelle A1.2: Funktionale Anforderungen*

| Nr. | Anforderung | Priorität |
|---|---|---|
| **/LF10/** | **Fahrzeugverwaltung** | |
| /LF11/ | Fahrzeuge können mit Kennzeichen, Fahrzeugtyp, Hersteller, Modell, Baujahr und Kilometerstand erfasst, angezeigt und geändert werden. | Muss |
| /LF12/ | Für jedes Fahrzeug ist der aktuelle Status erkennbar, z. B. verfügbar, in Nutzung, in der Werkstatt oder außer Dienst. | Muss |
| /LF13/ | Ein Fahrzeug kann vorübergehend gesperrt werden, z. B. nach einem Unfall, mit Angabe des Grundes. | Muss |
| /LF14/ | Ausgemusterte Fahrzeuge können außer Dienst gestellt werden, ohne dass ihre Historie verloren geht. | Muss |
| **/LF20/** | **Wartungs- und Reparaturplanung** | |
| /LF21/ | Wartungen, Inspektionen, Hauptuntersuchungen und geplante Reparaturen können einem Fahrzeug als Termin zugeordnet werden. Fällig ist ein Termin zu einem Datum, bei einem Kilometerstand oder bei beidem. | Muss |
| /LF22/ | Eine Übersicht zeigt alle offenen Termine des Fuhrparks und hebt überfällige und bald fällige Termine hervor. | Muss |
| /LF23/ | Beim einzelnen Fahrzeug sind dessen anstehende Termine sichtbar. | Muss |
| **/LF30/** | **Werkstatthistorie** | |
| /LF31/ | Werkstattaufenthalte können mit Werkstatt, Datum, Kilometerstand, durchgeführten Arbeiten und Kosten dokumentiert werden. | Muss |
| /LF32/ | Die Werkstatthistorie eines Fahrzeugs ist mit den angefallenen Kosten einsehbar. | Muss |
| /LF33/ | Termine, die bei einem Werkstattaufenthalt erledigt wurden, gelten danach nicht mehr als offen. | Muss |
| /LF34/ | Wiederkehrende Termine (z. B. HU, Inspektion) werden nach Erledigung für den nächsten Zeitpunkt vorgeschlagen. | Kann |
| **/LF40/** | **Fahrzeugnutzung** | |
| /LF41/ | Ein Fahrzeug kann einem Mitarbeiter für einen Zeitraum zugeordnet werden, mit Angabe des Zwecks. | Muss |
| /LF42/ | Ein Fahrzeug kann nicht für zwei sich überschneidende Zeiträume zugeordnet werden. | Muss |
| /LF43/ | Gesperrte, außer Dienst gestellte oder in der Werkstatt befindliche Fahrzeuge können nicht zugeordnet werden. | Muss |
| /LF44/ | Übernahme und Rückgabe eines Fahrzeugs werden mit Kilometerstand festgehalten. | Muss |
| /LF45/ | Es ist jederzeit erkennbar, wer ein Fahrzeug gerade nutzt und wann es wieder frei ist. | Muss |
| /LF46/ | Die Belegung aller Fahrzeuge ist in einer Kalenderansicht sichtbar. | Kann |
| **/LF50/** | **Fahrzeugübersicht** | |
| /LF51/ | Fahrzeuge können über Kennzeichen, Hersteller oder Modell gesucht werden. | Muss |
| /LF52/ | Fahrzeuge können nach Status (z. B. verfügbar), Fahrzeugtyp und anstehenden Terminen gefiltert werden. | Muss |
| /LF53/ | Eine Startseite fasst den Zustand des Fuhrparks mit Kennzahlen zusammen. | Kann |

## 4 Nichtfunktionale Anforderungen

*Tabelle A1.3: Nichtfunktionale Anforderungen*

| Nr. | Anforderung | Priorität |
|---|---|---|
| /LN10/ | Die Anwendung läuft in einem aktuellen Browser, ohne Installation am Arbeitsplatz. | Muss |
| /LN20/ | Die Bedienung ist ohne Schulung verständlich, die Oberfläche ist deutschsprachig. Fehleingaben werden mit einer verständlichen Meldung abgewiesen. | Muss |
| /LN30/ | Alle Daten werden zentral und dauerhaft gespeichert. Mehrere Personen können gleichzeitig mit demselben Datenstand arbeiten. | Muss |
| /LN40/ | Nur angemeldete, berechtigte Personen haben Zugriff. Personenbezogene Nutzungsdaten sind nur für diejenigen sichtbar, die sie für ihre Aufgabe benötigen. | Muss |
| /LN50/ | Die Anwendung passt zu den Technologien und Möglichkeiten der IT-Abteilung, damit diese sie nach Projektende betreiben und weiterentwickeln kann. | Muss |

## 5 Rahmenbedingungen

- Keine Anbindung an externe Systeme, keine automatische Übernahme der bestehenden Excel-Dateien. Die Erfassung erfolgt über die Anwendung.
- Für Entwicklung und Prüfung werden Beispieldaten verwendet. Die Bereitstellung erfolgt in einer Projektumgebung der IT-Abteilung.
- Zeitrahmen: 80 Stunden im Zeitraum vom 09.11.2026 bis 11.12.2026.

## 6 Lieferumfang und Abnahme

Geliefert werden die manuell geprüfte Anwendung mit Datenbank, kurze Hinweise zur Einrichtung und Bedienung sowie die Projektdokumentation. Die Abnahme erfolgt durch die Logistik in einer Vorführung mit Beispieldaten. Sie gilt als erteilt, wenn alle Muss-Anforderungen nachgewiesen sind.
