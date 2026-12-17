# 1 Ausgangssituation

<!-- Schritt 2 des Dokumentationsplans. Ziel: ~2,5 Seiten (rund 1.000 Wörter).
     Quellen: Projektantrag (1.1, 1.2, 2.1–2.3, 3.3), LS12.3.0_Projektrahmenbedingungen.pdf, fleetview/docs/architektur.md.
     Kein Element im Text mit eigener Beschriftung; die erste Tabelle im Text folgt in Kapitel 2.2. -->

## 1.1 Projektumfeld

Die *SensorTec Automation GmbH* mit Sitz in Osnabrück entwickelt und produziert seit 2008 Sensoren, Mess- und Überwachungssysteme sowie Automatisierungskomponenten für die Industrie. Sie beschäftigt 180 Mitarbeiter in elf Abteilungen. Ein erklärtes Unternehmensziel ist die Digitalisierung interner Abläufe: Wiederkehrende manuelle Tätigkeiten sollen durch Software unterstützt und Informationen zentral verfügbar gemacht werden.

Auftraggeber des Projekts ist die *Logistikabteilung*. Sie verwaltet unter anderem den Fuhrpark mit 14 Fahrzeugen, darunter Transporter, Kleinwagen und Außendienstfahrzeuge, die für Kundentermine, Lieferungen und Dienstreisen genutzt werden.

Durchgeführt wird das Projekt als *interner Auftrag* in der IT-Abteilung. Ihre sechs Mitarbeiter betreuen Infrastruktur, Arbeitsplätze und Benutzerverwaltung und entwickeln kleinere interne Anwendungen. Dabei setzt die Abteilung bevorzugt auf Webanwendungen, weil diese zentral betrieben und von jedem Arbeitsplatz aus ohne Installation genutzt werden können.

Projektverantwortlicher ist der Verfasser dieser Dokumentation, Auszubildender zum Fachinformatiker für Anwendungsentwicklung in der IT-Abteilung. Er hat das Projekt eigenverantwortlich geplant, entworfen, umgesetzt, geprüft und dokumentiert. Ein Kollege der IT-Abteilung hat die Änderungen im Rahmen von *Pull Requests* begutachtet (siehe Kapitel 3.1).

## 1.2 Ist-Zustand und Projektbegründung

Die Fahrzeugdaten werden bisher in mehreren Excel-Dateien geführt. Wartungen, Reparaturen und Termine sind zusätzlich teilweise nur auf Papier dokumentiert. Eine gemeinsame Datenbasis für Fahrzeugdaten, Werkstattvorgänge, Termine und Nutzungszeiträume gibt es nicht. Daraus ergeben sich im Alltag der Logistik drei Probleme:

- **Fälligkeiten werden aufwendig ermittelt.** Um festzustellen, bei welchem Fahrzeug eine Wartung, eine Inspektion oder die gesetzlich vorgeschriebene *Hauptuntersuchung* (HU) ansteht, muss die Logistik regelmäßig mehrere Listen und Unterlagen abgleichen. Das kostet Zeit, und eine übersehene Fälligkeit kann zu Bußgeldern führen oder die Betriebssicherheit eines Fahrzeugs gefährden.
- **Die Nutzung der Poolfahrzeuge ist unklar.** Bei *Poolfahrzeugen*, die nicht fest einer Person zugeordnet sind, ist nicht immer eindeutig, welcher Mitarbeiter ein Fahrzeug gerade nutzt und wann es wieder frei ist. Auskünfte sind nur über Rückfragen möglich.
- **Die Werkstatthistorie ist verstreut.** Welche Arbeiten an einem Fahrzeug durchgeführt wurden und welche Kosten dabei entstanden sind, lässt sich nur durch Zusammensuchen der Unterlagen beantworten. Ein aktueller Gesamtüberblick über den Fuhrpark fehlt.

Die gemeinsame Ursache ist, dass dieselben Informationen an mehreren Stellen geführt werden; jede Auskunft ist nur so verlässlich wie die am wenigsten gepflegte Unterlage. Eine zentrale Webanwendung beseitigt diese Ursache: Jede Information wird einmal erfasst und steht allen Berechtigten im Browser zur Verfügung, Fälligkeiten und Verfügbarkeit ermittelt die Anwendung selbst. Ob sich eine Eigenentwicklung gegenüber fertiger Fuhrpark-Software lohnt, untersucht Kapitel 3.2.2.

## 1.3 Projektziele, Nicht-Ziele und Teilaufgaben

**Projektziel** ist eine funktionsfähige Webanwendung, mit der die Logistik den Fuhrpark zentral verwalten kann. Fahrzeugdaten, aktuelle Nutzung und anstehende Termine sollen übersichtlich zugänglich sein. Wartungen und Reparaturen sollen im Voraus eingeplant und nach ihrer Durchführung dokumentiert werden, sodass bevorstehende Werkstattaufenthalte und die bisherige Historie eines Fahrzeugs nachvollziehbar sind. So lässt sich auch die Fahrzeugnutzung mit Werkstatt- und Prüfterminen abstimmen. Übergeben werden die manuell geprüfte Anwendung mit Datenbank, kurze Hinweise zur Einrichtung und Bedienung sowie diese Dokumentation.

Um den Umfang im Rahmen von 80 Stunden zu halten, wurden mit dem Auftraggeber folgende **Nicht-Ziele** festgelegt:

- *Keine Anbindung externer Systeme* wie Buchhaltung, Personalverwaltung oder Werkstattportale; auch die Anmeldung läuft nicht über einen vorhandenen Verzeichnisdienst.
- *Keine automatische Übernahme* der Excel-Dateien. Daten werden über die Anwendung erfasst, für Entwicklung und Prüfung dienen Beispieldaten.
- Nur der Fuhrpark der Logistik. Eine Ausweitung auf andere Abteilungen soll der Entwurf aber nicht verbauen (siehe Kapitel 3.3.3).
- Bereitstellung in einer *Projektumgebung*; den Produktivbetrieb richtet die IT-Abteilung nach Projektende ein.
- Manuelle Prüfung im Browser; automatisierte Tests sind nicht beauftragt.

Aus dem Projektziel ergeben sich fünf Hauptaufgaben mit folgenden **Teilaufgaben**:

1. **Analyse und Projektplanung:** Ist-Zustand aufnehmen, Anforderungen und Projektumfang klären, Aufwand und Nutzen einschätzen, Zeitplan erstellen.
2. **Anforderungsspezifikation und Entwurf:** Technologien auswählen, Datenmodell und Benutzeroberfläche entwerfen, wesentliche Abläufe festlegen.
3. **Entwicklung der Anwendung:** Projekt und Datenbank einrichten, Fahrzeugverwaltung entwickeln, Wartungs- und Reparaturplanung mit Werkstatthistorie umsetzen, Fahrzeugnutzung sowie Übersicht mit Suche und Filtern ergänzen.
4. **Manuelle Prüfung, Abnahme und Einführung:** typische Abläufe und Eingaben prüfen, Fehler beheben und erneut prüfen, Anwendung bereitstellen, Ergebnis zur Abnahme vorstellen und übergeben.
5. **Dokumentation und Projektabschluss:** Vorgehen und Ergebnisse dokumentieren, Einrichtungs- und Benutzerhinweise erstellen, Planung und Ergebnis vergleichen.

Die zeitliche Planung dieser Aufgaben beschreibt Kapitel 2.2; die vollständige Gliederung zeigt der Projektstrukturplan (siehe Anhang A3).

## 1.4 Kundenanforderungen

Die Anforderungen wurden in einem Gespräch mit der Logistik aufgenommen und im Projektantrag festgehalten. Im *Lastenheft* sind sie aus Sicht des Auftraggebers ausformuliert und nach Muss- und Kann-Anforderungen unterschieden (siehe Anhang A1). Es umfasst sechs Anforderungsbereiche:

- **Fahrzeugverwaltung (/LF10/):** Stammdaten wie Kennzeichen, Typ, Hersteller, Modell, Baujahr und Kilometerstand sowie der aktuelle Status werden erfasst, angezeigt und gepflegt.
- **Wartungs- und Reparaturplanung (/LF20/):** Geplante Wartungen, Reparaturen und Prüftermine wie Inspektion und HU werden einem Fahrzeug zugeordnet und übersichtlich dargestellt.
- **Werkstatthistorie (/LF30/):** Werkstattaufenthalte werden mit Datum, Kilometerstand, Art der Arbeit und Kosten dokumentiert und bleiben einsehbar.
- **Fahrzeugnutzung (/LF40/):** Fahrzeuge werden Mitarbeitern für Zeiträume zugeordnet; die aktuelle Nutzung ist nachvollziehbar.
- **Fahrzeugübersicht (/LF50/):** Suche und Filter, etwa nach Verfügbarkeit oder anstehenden Wartungen, erleichtern das Auffinden von Fahrzeugen.
- **Bedienung und Speicherung (/LN10/ bis /LN50/):** Die Anwendung ist im Browser verständlich bedienbar und speichert alle Daten zentral und dauerhaft.

Datenfelder, Eingabemasken und Lösungswege wurden in der Entwurfsphase festgelegt und im *Pflichtenheft* beschrieben (siehe Anhang A2). Dort ist jeder Anforderung mindestens eine Produktfunktion zugeordnet, sodass sich bei der Abnahme prüfen lässt, ob alle Anforderungen erfüllt sind. Spätere Entscheidungen, etwa dass Mitarbeiter Fahrzeuge selbst buchen, sind darin als Änderung gekennzeichnet und in Kapitel 3.7 begründet.

## 1.5 Prozessschnittstellen

Das Projekt berührt mehrere Personengruppen und Abteilungen. Technische Schnittstellen zu anderen Systemen gibt es nicht (siehe Kapitel 1.3).

- **Logistikabteilung (Auftraggeber):** Die Leitung der Logistik und die für den Fuhrpark zuständigen Mitarbeiter beschreiben den bisherigen Ablauf, legen die Anforderungen fest, stimmen den Entwurf ab und nehmen das Ergebnis ab (siehe Kapitel 4.1). Später pflegen sie als Hauptnutzer Fahrzeuge, Termine und Werkstattbesuche.
- **IT-Abteilung:** Sie stellt Arbeitsplatz, Werkzeuge und Projektumgebung bereit; ein Kollege begutachtet die Änderungen per Pull Request. Nach Projektende übernimmt sie Betrieb, Wartung und die Pflege der Benutzerkonten.
- **Mitarbeiter als Fahrzeugnutzer:** Wer Poolfahrzeuge für Dienstfahrten nutzt, ist von der Zuordnung direkt betroffen; Nutzungszeiträume und Kilometerstände werden festgehalten. Weil dabei personenbezogene Daten entstehen, sieht jeder nur die Angaben, die er für seine Aufgabe braucht (siehe Kapitel 3.3.5).
- **Werkstätten und Prüforganisationen:** Sie führen Wartungen, Reparaturen und die HU durch. Ihre Ergebnisse erhält die Logistik wie bisher als Rechnung oder Prüfbericht und erfasst sie in der Anwendung.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

- [x] **Text einfügen:** 1.1 bis 1.5 unter die vorhandenen Überschriften in `Projektdokumentation.docx` kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. Die Aufzählungen mit **Start › Absatz › Aufzählungszeichen**, die fünf Teilaufgaben in 1.3 mit **Start › Absatz › Nummerierung**.
- [x] **Hervorhebungen:** Die im Markdown *kursiv* gesetzten Fachbegriffe in Word ebenfalls kursiv setzen (Strg + I). Fett gesetzte Einleitungen der Aufzählungspunkte fett lassen.
- [x] **Abkürzungsverzeichnis** ergänzen (alphabetisch): **FIN** – Fahrzeug-Identifizierungsnummer · **HU** – Hauptuntersuchung · **IT** – Informationstechnik · **JWT** – JSON Web Token · **REST** – Representational State Transfer · **SPA** – Single-Page-Application. FIN, JWT, REST und SPA kommen in Anhang A2 vor; sie werden später auch im Text gebraucht.
- [x] **Anhang A1 und A2:** Inhalt von `A1-lastenheft.md` und `A2-pflichtenheft.md` unter die Überschriften „A1 Lastenheft (Auszug)“ und „A2 Pflichtenheft (Auszug)“ einfügen. Die Unterüberschriften (z. B. „1 Ausgangssituation und Zielsetzung“) **nicht** als Überschrift 2/3 formatieren, sondern fett im Stil „Standard“. Sonst erscheinen sie im Inhaltsverzeichnis und bekommen die Kapitelnummerierung.
- [ ] **Tabellenbeschriftungen:** Bei jeder Tabelle in A1 und A2 die kursive Zeile „Tabelle A1.1: …“ löschen und stattdessen über **Verweise › Beschriftungen › Beschriftung einfügen**, Bezeichnung „Tabelle“, Position „Über dem ausgewählten Element“, nur den Text nach dem Doppelpunkt eintragen. Word nummeriert dann fortlaufend über Text und Anhang; die Arbeitsnummern „A1.1“ usw. fallen weg.
- [ ] **Breite Tabellen in A2** (Tabellen A2.4 und A2.5): **Tabellenlayout › AutoAnpassen › Automatisch an Fenster anpassen** und die Schrift in diesen Tabellen auf 9 pt setzen. Für die Kopfzeile **Tabellenlayout › Daten › Überschriften wiederholen** einschalten, weil die Tabelle über mehr als eine Seite geht.
- [ ] **Datumsangaben prüfen:** Lastenheft 1.0 vom 11.11.2026, Pflichtenheft 1.0 vom 18.11.2026 und 1.1 vom 26.11.2026 sind angenommen. Bei Bedarf an den tatsächlichen Verlauf anpassen.
- [ ] **Pflichtenheft Version 1.1 prüfen:** Die mit **1.1** markierten Punkte (Selbstbuchung, Rolle `employee`, Abteilungen und Pools, Belegungsplan, „Meine Buchungen“) müssen genau die Abweichungen sein, die in Kapitel 3.7 beschrieben werden (Schritt 14).
- [ ] **Querverweise:** Der Text verweist auf Kapitel 2.2, 3.1, 3.2.2, 3.3.1–3.3.5, 3.7 und 4.1 sowie auf die Anhänge A1, A2, A3, A8, A9, A14, A15, A17 und A18. Diese entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen, dass jeder Verweis ein Ziel hat.
