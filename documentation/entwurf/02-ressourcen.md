# 2 Ressourcen und Ablaufplanung

<!-- Schritt 3 des Dokumentationsplans. Ziel: ~1,5 Seiten (rund 600 Wörter einschließlich zweier Tabellen).
     Quellen: Projektantrag Abschnitt 4 (Zeitplan), „1.4 – Umfang und Zeitplanung festlegen.md“ (ohne Teamaussagen),
     LS12.3.0 (IT-Abteilung, eingesetzte Technik), docker-compose.yml und Dockerfiles (Werkzeuge, Versionen).
     Tabelle 1 und Tabelle 2 sind die ersten beiden Tabellen im Text (Kapitel 1 hat keine).

     ANNAHMEN, BITTE PRÜFEN:
     - Verteilung der 16 Wochenstunden auf vier Projekttage zu je vier Stunden (Montag bis Donnerstag).
       Daraus ergeben sich die Zeiträume in Tabelle 1 und im Gantt-Diagramm (A4).
     - Beteiligung der Logistik (6 Std.) und des IT-Kollegen (4 Std.).
     - Stundensätze 10 €/35 €/15 € und die Ausbildungsvergütung von 1.300 € brutto.
     - Docker Desktop: vorhandene Lizenz der IT-Abteilung (SensorTec liegt vermutlich über der Umsatzgrenze
       der kostenlosen Nutzung, siehe 2.3).
     - Projektumgebung: Linux-Server der IT-Abteilung mit Docker. Falls die Bereitstellung nur auf dem
       Entwicklungsrechner lief, den letzten Satz der Hardware-Aufzählung anpassen (und in Schritt 13 ebenso). -->

## 2.1 Personalplanung

Das Projekt wird vom Verfasser als Auszubildendem in der IT-Abteilung allein durchgeführt. Er übernimmt Planung, Entwurf, Umsetzung, Prüfung, Bereitstellung und Dokumentation und wendet dafür die vollen 80 Projektstunden auf. Zusätzlich beteiligt sind die *Logistikabteilung* als Auftraggeber mit rund 6 Stunden (Aufnahme von Ist-Zustand und Anforderungen 2 Std., Abstimmung des Entwurfs 1 Std., Abstimmung von Änderungen während der Implementierung 1 Std., Abnahme 2 Std.) und ein *Kollege der IT-Abteilung* mit rund 4 Stunden für die Begutachtung der *Pull Requests* (siehe Kapitel 3.1). Diese zehn Stunden zählen nicht zu den 80 Projektstunden, binden aber Arbeitszeit und gehen deshalb in die Kostenplanung ein.

## 2.2 Terminplanung und Ablaufplan

Das Projekt läuft vom 09.11.2026 bis zum 11.12.2026. Die 16 Projektstunden pro Woche verteilen sich auf vier Projekttage zu je vier Stunden; die übrige Arbeitszeit bleibt für laufende Aufgaben der IT-Abteilung. Gemäß dem *Wasserfallmodell* (siehe Kapitel 3.1) folgen fünf Phasen aufeinander. Tabelle 1 zeigt die im Projektantrag geplanten Stunden und die abgeleiteten Zeiträume; die tatsächlichen Stunden stellt Kapitel 4.2 gegenüber.

*Tabelle 1: Projektphasen mit geplantem Zeitaufwand*

| Nr. | Phase | Zeitraum | Soll (Std.) |
|---|---|---|---:|
| 1 | Analyse und Projektplanung | 09.11.–10.11. | 8 |
| 2 | Anforderungsspezifikation und Entwurf | 11.11.–16.11. | 12 |
| 3 | Entwicklung der Anwendung | 17.11.–01.12. | 36 |
| 4 | Manuelle Prüfung, Abnahme und Einführung | 02.12.–07.12. | 12 |
| 5 | Dokumentation und Projektabschluss | 08.12.–10.12. | 12 |
| | **Gesamt** | | **80** |

Der *Projektstrukturplan* gliedert die Phasen in 24 Arbeitspakete mit ihren Ergebnissen (siehe Anhang A3). Ihre zeitliche Abfolge mit den *Meilensteinen* „Lastenheft abgestimmt“ (10.11.), „Pflichtenheft freigegeben“ (16.11.) und „Abnahme“ (07.12.) zeigt das *Gantt-Diagramm* in Anhang A4.

Die Arbeitspakete der Entwicklung sind nach fachlichen Abhängigkeiten geordnet: Zuerst entsteht die Fahrzeugverwaltung, weil sich alle weiteren Daten auf ein Fahrzeug beziehen. Es folgen Terminplanung und Werkstatthistorie, da ein abgeschlossener Werkstattbesuch die zugehörigen Termine erledigt. Die Fahrzeugnutzung baut darauf auf, weil ein Fahrzeug in der Werkstatt nicht gebucht werden darf, und die Übersicht wertet zuletzt die Daten aller Bereiche aus.

Ein eigener Zeitpuffer ist im festen Rahmen von 80 Stunden nicht vorgesehen. Verzögerungen fangen die Arbeitspakete „Zusammenführung“ (4 Std.) und „Fehlerbehebung“ (3 Std.) auf; reicht das nicht, werden die im Lastenheft als *Kann-Anforderung* eingestuften Funktionen zurückgestellt, ohne das Projektziel zu gefährden.

## 2.3 Sachmittelplanung

Genutzt wird ausschließlich vorhandene Ausstattung der IT-Abteilung: ein Büroarbeitsplatz mit Notebook (Windows 11) und zweitem Bildschirm sowie für die Bereitstellung eine Projektumgebung auf einem Linux-Server mit Docker. Entwickelt wird mit *Visual Studio Code*, ausgeführt werden alle Bestandteile lokal mit *Docker Desktop* und Docker Compose. *DBeaver* dient zur Kontrolle der Datenbankinhalte, ein Browser mit Entwicklerwerkzeugen zur manuellen Prüfung. Die Versionsverwaltung erfolgt mit *Git* in einem Repository auf *GitHub*, über das auch die Pull Requests laufen. Diagramme entstehen mit PlantUML, die Dokumentation mit Microsoft Word.

Bis auf Windows, Word und Docker Desktop ist die eingesetzte Software, einschließlich der in Kapitel 3.3.1 ausgewählten Frameworks, *Open Source* und kostenlos. Docker Desktop ist für Unternehmen ab 250 Mitarbeitern oder 10 Mio. US-Dollar Jahresumsatz lizenzpflichtig; die IT-Abteilung verfügt bereits über Lizenzen. Auf dem Server genügt die freie Docker Engine.

## 2.4 Kostenplanung

Die Kosten ergeben sich aus den Personalstunden aller Beteiligten und einer Pauschale für den Arbeitsplatz. Da die tatsächlichen Gehälter nicht vorliegen, beruhen die Stundensätze auf Annahmen: Für den Auszubildenden ergeben 1.300 € monatliche Bruttovergütung zuzüglich rund 21 % Arbeitgeberanteil zur Sozialversicherung, umgelegt auf 160 Monatsstunden, gerundet 10 €/Std. Für Mitarbeiter der Logistik und der IT gilt ein interner Verrechnungssatz von 35 €/Std. einschließlich Lohnnebenkosten. Die *Arbeitsplatzpauschale* von 15 €/Std. deckt Raum, Strom, anteilige Abschreibung der Hardware und die vorhandenen Lizenzen ab.

*Tabelle 2: Geplante Projektkosten*

| Kostenart | Menge | Satz | Kosten |
|---|---:|---:|---:|
| Personal: Auszubildender | 80 Std. | 10 €/Std. | 800 € |
| Personal: Logistik (Gespräche, Abnahme) | 6 Std. | 35 €/Std. | 210 € |
| Personal: IT-Kollege (Pull Requests) | 4 Std. | 35 €/Std. | 140 € |
| Arbeitsplatz und Hardware (Pauschale) | 90 Std. | 15 €/Std. | 1.350 € |
| Software (Open Source oder vorhandene Lizenz) | – | – | 0 € |
| **Summe** | | | **2.500 €** |

Die Entwicklung kostet damit voraussichtlich 2.500 €. Diesen Betrag stellt die Wirtschaftlichkeitsanalyse in Kapitel 3.2.2 den Betriebskosten und der erwarteten Zeitersparnis der Logistik gegenüber.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

- [ ] **Annahmen prüfen** (siehe Kommentar oben in dieser Datei): vier Projekttage zu je vier Stunden (Mo–Do), Stunden von Logistik und IT-Kollege, die drei Stundensätze, Docker-Desktop-Lizenz, Linux-Server als Projektumgebung. Wenn du etwas änderst, müssen Tabelle 1, Tabelle 2 und das Gantt-Diagramm (A4) dazu passen.
- [ ] **Text einfügen:** 2.1 bis 2.4 unter die vorhandenen Überschriften kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. Aufzählungen mit **Start › Absatz › Aufzählungszeichen**. Fett gesetzte Einleitungen der Aufzählungspunkte fett lassen, *kursive* Fachbegriffe kursiv setzen (Strg + I).
- [ ] **Tabelle 1 und 2 einfügen:** Die Markdown-Tabellen als Word-Tabellen anlegen (**Einfügen › Tabelle**, 4 Spalten). Zahlenspalten rechtsbündig (**Start › Absatz › Rechtsbündig**), Kopfzeile und Summenzeile fett. Die kursive Zeile „Tabelle 1: …“ bzw. „Tabelle 2: …“ **nicht** abtippen, sondern die Tabelle markieren und über **Verweise › Beschriftung einfügen**, Bezeichnung „Tabelle“, Position **„Über dem ausgewählten Element“** nur den Text nach dem Doppelpunkt eintragen: „Projektphasen mit geplantem Zeitaufwand“ bzw. „Geplante Projektkosten“. Die Beschriftungen von A1 und A2 rücken dadurch automatisch auf Tabelle 3 ff.
- [ ] **Tabelle 1 schmal halten:** **Tabellenlayout › AutoAnpassen › Automatisch an Inhalt anpassen**, dann **Automatisch an Fenster anpassen**. Ziel: jede Phase in einer Zeile.
- [ ] **Datum im Lastenheft (A1) ändern:** In der Tabelle unter „A1 Lastenheft (Auszug)“ die Zeile „Version / Stand“ von **1.0 vom 11.11.2026** auf **1.0 vom 10.11.2026** setzen. Grund: Nach dem Zeitplan endet die Analysephase am 10.11.
- [ ] **Datum im Pflichtenheft (A2) ändern:** In der Tabelle „Änderungsstand des Pflichtenhefts“ bei Version 1.0 **18.11.2026** durch **16.11.2026** ersetzen. Grund: Nach dem Zeitplan endet die Entwurfsphase am 16.11. Version 1.1 vom 26.11.2026 bleibt; sie fällt in das Arbeitspaket „Fahrzeugzuordnung“, zu dem die Änderungen gehören.
- [ ] **Anhang A3:** Inhalt von `A3-projektstrukturplan.md` unter die Überschrift „A3 Projektstrukturplan“ einfügen. Das Bild `diagrams/png/A3-projektstrukturplan.png` über **Einfügen › Bilder › Dieses Gerät** einsetzen, Breite auf Satzspiegel (16 cm) begrenzen (**Bildformat › Größe**, Seitenverhältnis gesperrt). Darunter **Verweise › Beschriftung einfügen**, Bezeichnung „Abbildung“, Position **„Unter dem ausgewählten Element“**, Text „Projektstrukturplan“. Die Tabelle darunter mit Bezeichnung „Tabelle“ **über** der Tabelle beschriften, Text „Arbeitspakete mit geplantem Aufwand und Ergebnis“. Damit die 30 Zeilen auf eine Seite passen: Tabelle markieren, **Start › Absatz › Zeilenabstand 1,0**, Abstand vor/nach 0 pt, Schrift 10 pt; die fünf Phasenzeilen fett und hellgrau schattieren (**Tabellenentwurf › Schattierung**).
- [ ] **PNG-Dateien:** `diagrams/png/A3-projektstrukturplan.png` und `diagrams/png/A4-gantt.png` müssen aus den `.puml`-Dateien erst noch erzeugt werden (auf diesem Rechner gibt es noch keinen PlantUML-Renderer). Vor dem Einfügen das Gantt-Diagramm kurz gegen Tabelle 1 prüfen.
- [ ] **Anhang A4:** Das Bild `diagrams/png/A4-gantt.png` unter die Überschrift „A4 Gantt-Diagramm“ einfügen. Weil es breit ist, die Seite ins Querformat setzen: Cursor vor die Überschrift A4, **Layout › Umbrüche › Abschnittsumbruch Nächste Seite**, ebenso vor die Überschrift A5, dann im neuen Abschnitt **Layout › Ausrichtung › Querformat**. Vorher in der Kopf- und Fußzeile des neuen Abschnitts prüfen, dass „Mit vorheriger verknüpfen“ **aktiv** bleibt, damit Titel und Seitenzählung weiterlaufen. Bildbeschriftung wie bei A3: „Abbildung“, unter dem Bild, Text „Gantt-Diagramm des Projektablaufs“. Den einleitenden Absatz aus `A4-gantt.md` über das Bild setzen.
- [ ] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 1.3, 3.1, 3.2.2, 3.3.1 und 4.2 sowie auf die Anhänge A3 und A4. 3.1, 3.2.2, 3.3.1 und 4.2 entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [ ] **Hinweis für Schritt 12:** In `A17-testprotokoll.md` steht als Prüfdatum der **16.12.2026**, also nach Projektende. Laut Zeitplan liegt die manuelle Prüfung am 02.12. und 03.12.2026; das Datum dort beim Überarbeiten in Schritt 12 anpassen.
