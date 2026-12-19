# A2 Pflichtenheft (Auszug)

<!-- Verweis im Text: Kapitel 1.4. Ziel: ~3 Seiten im Anhang.
     Das Pflichtenheft beschreibt WIE die IT-Abteilung die Anforderungen aus A1 umsetzt.
     Version 1.0 = Stand nach der Entwurfsphase, Version 1.1 = Änderungen während der Implementierung.
     Welche Punkte zu 1.1 gehören, folgt aus Plan Schritt 14 (Abweichungen: Rollen- und Rechtekonzept,
     Selbstbuchung durch Mitarbeiter, Pools/Abteilungen, Belegungsplan). BITTE PRÜFEN, ob das zum tatsächlichen
     Verlauf passt. Beide Datumsangaben sind angenommen (1.0 = Ende Phase 2 am 16.11. laut Gantt-Diagramm A4,
     1.1 = während Phase 3). Diese Punkte müssen mit Kapitel 3.7 übereinstimmen. -->

Das Pflichtenheft legt fest, wie die IT-Abteilung die Anforderungen des Lastenhefts (Anhang A1) umsetzt. Version 1.0 entstand am Ende der Entwurfsphase. Entscheidungen aus der Implementierung wurden mit der Logistik abgestimmt und in Version 1.1 nachgetragen. Sie sind in den Tabellen in der Spalte „Stand“ mit **1.1** gekennzeichnet und in Kapitel 3.7 begründet.

*Tabelle A2.1: Änderungsstand des Pflichtenhefts*

| Version | Stand | Änderung |
|---|---|---|
| 1.0 | 16.11.2026 | Erste Fassung nach der Entwurfsphase |
| 1.1 | 26.11.2026 | Mitarbeiter buchen Fahrzeuge selbst; drei Rollen statt Zugang nur für die Logistik; Abteilungen und Fahrzeug-Pools; Belegungsplan als Kalenderansicht |

## 1 Zielbestimmung

**Musskriterien:** alle Muss-Anforderungen des Lastenhefts (/LF11/ bis /LF52/, /LN10/ bis /LN50/), umgesetzt durch die Produktfunktionen in Abschnitt 4.

**Kannkriterien:** Folgetermine aus dem Intervall der Leistungsart (/LF34/), Belegungsplan (/LF46/), Startseite mit Kennzahlen (/LF53/), Tagesansicht im Belegungsplan, Vorbereitung weiterer Oberflächensprachen. Nicht umgesetzt wird das Verschieben von Buchungen per Ziehen im Belegungsplan.

**Abgrenzungskriterien:** keine Anbindung externer Systeme, keine Anmeldung über einen Verzeichnisdienst, kein Import der Excel-Dateien, kein Produktivbetrieb im Projektzeitraum, keine automatisierten Tests.

## 2 Produkteinsatz

Die Anwendung wird im internen Netz über den Browser genutzt. Die Rechte hängen von der Rolle des angemeldeten Kontos ab; ein Konto kann mehrere Rollen haben.

*Tabelle A2.2: Rollen*

| Rolle | Nutzergruppe | Aufgaben in der Anwendung | Stand |
|---|---|---|---|
| Fuhrparkleitung (`fleet_manager`) | zuständige Mitarbeiter der Logistik | Fahrzeuge, Termine, Werkstattbesuche und Stammdaten pflegen; Fahrzeuge für beliebige Mitarbeiter buchen; Startseite mit Kennzahlen | 1.0 |
| Administration (`admin`) | IT-Abteilung | Mitarbeiterkonten, Rollen, Abteilungen und Fahrzeug-Pools pflegen | 1.0 |
| Mitarbeiter (`employee`) | alle Mitarbeiter mit Zugang | Fahrzeuge für sich selbst buchen, eigene Buchungen ändern oder stornieren, Fahrzeug abholen und zurückgeben, Fahrzeugliste und Belegung ansehen | **1.1** |

## 3 Produktumgebung

*Tabelle A2.3: Produktumgebung*

| Bereich | Festlegung |
|---|---|
| Client | aktueller Browser (Chrome, Edge oder Firefox), Bildschirmbreite ab 1024 Pixel |
| Frontend | *Single-Page-Application* mit Angular, ausgeliefert durch den Webserver nginx |
| Backend | REST-Schnittstelle mit Django REST Framework (Python) |
| Datenbank | PostgreSQL |
| Betrieb | drei Container (Webserver mit Frontend, Backend, Datenbank), gemeinsam gestartet mit Docker Compose in der Projektumgebung der IT-Abteilung |
| Anmeldung | E-Mail-Adresse und Passwort; Sitzung über *JSON Web Tokens* (JWT) |

Die Begründung der Technologieauswahl steht in Kapitel 3.3.1, die Architektur in Kapitel 3.3.2.

## 4 Produktfunktionen

*Tabelle A2.4: Produktfunktionen und ihre Zuordnung zum Lastenheft*

| Nr. | Funktion | Umsetzung | Lastenheft | Stand |
|---|---|---|---|---|
| /F10/ | Fahrzeug anlegen und bearbeiten | Formular mit Kennzeichen, FIN, Hersteller, Modell (abhängig vom Hersteller), Fahrzeugtyp, Pool, Baujahr und km-Stand. Kennzeichen und FIN sind eindeutig und werden auf ihr Format geprüft; der km-Stand darf nicht sinken. | /LF11/ | 1.0 |
| /F11/ | Fahrzeugstatus anzeigen | Der Status wird nicht gespeichert, sondern bei jeder Abfrage berechnet. Reihenfolge: außer Dienst > in Werkstatt > in Nutzung > gesperrt > verfügbar. | /LF12/ | 1.0 |
| /F12/ | Fahrzeug sperren und außer Dienst stellen | Sperrgrund als Freitext, Datum „Außer Dienst ab“. Fahrzeuge werden nicht gelöscht, damit die Historie erhalten bleibt. | /LF13/, /LF14/ | 1.0 |
| /F20/ | Termin planen | Termin mit Fahrzeug, Leistungsart (z. B. HU, Inspektion, Reparatur) und Fälligkeit nach Datum, km-Stand oder beidem; mindestens eine Angabe ist Pflicht. Es zählt, was zuerst eintritt. | /LF21/ | 1.0 |
| /F21/ | Terminübersicht | Seite „Wartung & Termine“ mit drei Gruppen: überfällig, fällig in den nächsten 30 Tagen bzw. 2.000 km, später. | /LF22/ | 1.0 |
| /F22/ | Termine am Fahrzeug | Registerkarte „Termine“ im Fahrzeugdetail, nächster Termin in der Fahrzeugliste. | /LF23/ | 1.0 |
| /F30/ | Werkstattbesuch erfassen | Besuch mit Werkstatt, Beginn, km-Stand und Notiz; Positionen mit Leistungsart, Beschreibung und Kosten. Solange kein Enddatum gesetzt ist, steht das Fahrzeug auf „In Werkstatt“. | /LF31/ | 1.0 |
| /F31/ | Werkstatthistorie | Registerkarte „Werkstatthistorie“ im Fahrzeugdetail mit allen Besuchen, Positionen und der Kostensumme. | /LF32/ | 1.0 |
| /F32/ | Werkstattbesuch abschließen | Beim Abschließen werden die gewählten Termine als erledigt markiert und mit dem Besuch verknüpft. | /LF33/ | 1.0 |
| /F33/ | Folgetermin anlegen | Hat die Leistungsart ein Intervall in Monaten oder km, wird der nächste Termin automatisch angelegt. | /LF34/ | 1.0 |
| /F40/ | Fahrzeug buchen | Buchung mit Fahrzeug, Fahrer, Zeitraum und Zweck. Mitarbeiter buchen nur für sich selbst, die Fuhrparkleitung für jeden. | /LF41/ | **1.1** |
| /F41/ | Buchung prüfen | Das Backend lehnt eine Buchung mit verständlicher Meldung ab, wenn der Zeitraum ungültig ist, das Fahrzeug gesperrt, außer Dienst oder in der Werkstatt ist, die Abteilung des Fahrers den Pool nicht buchen darf oder sich die Buchung mit einer anderen überschneidet. Überschneidungen verhindert zusätzlich die Datenbank. | /LF42/, /LF43/ | 1.0, Pool-Prüfung **1.1** |
| /F42/ | Abholen und zurückgeben | Abholen setzt die Buchung auf „läuft“ und erfasst den km-Stand, Zurückgeben setzt sie auf „abgeschlossen“ und aktualisiert den km-Stand des Fahrzeugs. | /LF44/ | 1.0 |
| /F43/ | Aktuelle Nutzung | Spalte „Aktuell bei“ in der Fahrzeugliste (Fahrer oder Werkstatt); Seite „Meine Buchungen“ für Mitarbeiter. | /LF45/ | 1.0, „Meine Buchungen“ **1.1** |
| /F44/ | Belegungsplan | Monatsansicht aller Fahrzeuge mit Buchungen, Werkstattaufenthalten und fälligen Terminen; Klick auf einen freien Tag öffnet das Buchungsformular. Mitarbeiter sehen bei fremden Buchungen nur „belegt“. | /LF46/, /LN40/ | **1.1** |
| /F50/ | Suche | Ein Suchfeld durchsucht Kennzeichen, FIN, Hersteller, Modell und den aktuellen Fahrer; Leerzeichen und Bindestriche werden ignoriert. | /LF51/ | 1.0 |
| /F51/ | Filter | Filter nach Status, Fahrzeugtyp und „Termin fällig“. Die Filter stehen in der Adresszeile, sodass gefilterte Ansichten als Link geteilt werden können. | /LF52/ | 1.0 |
| /F52/ | Startseite | Kennzahlen und Flottenstatus, fällige Termine, laufende Nutzungen und letzte Werkstattbesuche. | /LF53/ | 1.0 |
| /F60/ | Stammdaten pflegen | Seite „Einstellungen“ mit Registerkarten für Hersteller und Modelle, Fahrzeugtypen, Werkstätten und Leistungsarten; für die Administration zusätzlich Mitarbeiter und Rollen sowie Abteilungen und Pools. | /LF11/, /LF21/, /LF31/ | 1.0, Abteilungen und Pools **1.1** |

## 5 Produktdaten

*Tabelle A2.5: Gespeicherte Daten*

| Nr. | Daten | Wesentliche Angaben | Stand |
|---|---|---|---|
| /D10/ | Fahrzeug | Kennzeichen, FIN, Modell, Fahrzeugtyp, Pool, Baujahr, km-Stand, Sperrgrund, außer Dienst seit | 1.0, Pool **1.1** |
| /D20/ | Stammdaten | Hersteller, Modell, Fahrzeugtyp, Werkstatt (mit Anschrift und Telefon), Leistungsart (mit Intervall in Monaten und km) | 1.0 |
| /D30/ | Termin | Fahrzeug, Leistungsart, fällig am, fällig bei km, Status (offen, geplant, erledigt), erledigt durch Werkstattbesuch | 1.0 |
| /D40/ | Werkstattbesuch | Fahrzeug, Werkstatt, von, bis, km-Stand, Notiz; Positionen mit Leistungsart, Beschreibung und Kosten | 1.0 |
| /D50/ | Buchung | Fahrzeug, Fahrer, gebucht von, Start, Ende, Zweck, km bei Abholung und Rückgabe, Status (reserviert, läuft, abgeschlossen, storniert) | 1.0, „gebucht von“ **1.1** |
| /D60/ | Mitarbeiter und Rechte | Personalnummer, Name, E-Mail-Adresse, Passwort (nur als Hash), Abteilung, Rollen; Fahrzeug-Pools mit freigegebenen Abteilungen | 1.0, Abteilung und Pools **1.1** |

Alle Tabellen mit ihren Schlüsseln zeigt das relationale Datenmodell (Anhang A8), die Fachklassen das Klassendiagramm (Anhang A9).

## 6 Qualitätsanforderungen

*Tabelle A2.6: Qualitätsanforderungen und Maßnahmen*

| Merkmal | Bedeutung | Maßnahme |
|---|---|---|
| Korrektheit | sehr hoch | Jede fachliche Regel wird im Backend geprüft, unabhängig vom Frontend. Doppelbuchungen verhindert zusätzlich die Datenbank. |
| Benutzbarkeit | hoch | einheitliche Oberfläche nach den Entwürfen in Anhang A14; Prüfung von Eingaben direkt am Formularfeld mit verständlicher Meldung; Statusfarben mit zusätzlicher Beschriftung |
| Sicherheit und Datenschutz | hoch | Anmeldung mit JWT, Rechte über Rollen im Backend, Passwörter nur als Hash; Mitarbeiter sehen bei fremden Buchungen weder Namen noch Zweck (/LN40/) |
| Zuverlässigkeit | mittel | Abholen, Zurückgeben und Abschließen eines Werkstattbesuchs laufen jeweils in einer Datenbanktransaktion |
| Wartbarkeit | mittel | verbreitete Open-Source-Technologien; Typen des Frontends werden aus der Schnittstellenbeschreibung des Backends erzeugt; Code-Review per Pull Request (/LN50/) |

## 7 Benutzeroberfläche

Geplant sind folgende Seiten: Anmeldung, Startseite (Fuhrparkleitung), Meine Buchungen (Mitarbeiter), Belegungsplan, Fahrzeugliste mit Suche und Filtern, Fahrzeugdetail mit Werkstatt-Panel, Fahrzeugformular, Wartung & Termine sowie Einstellungen. Navigation über eine einklappbare Seitenleiste, deren Einträge von der Rolle abhängen. Die Entwürfe stehen in Anhang A14, Screenshots der fertigen Anwendung in Anhang A15.

## 8 Abnahme- und Testkriterien

Die Funktionen werden mit Beispieldaten manuell im Browser geprüft, getrennt nach den Prüfschritten des Zeitplans: Fahrzeugverwaltung und Fahrzeugzuordnung, Werkstattplanung und Werkstatthistorie sowie Übersicht, Suche, Filter und fehlerhafte Eingaben. Regeln und Rechte werden zusätzlich direkt an der REST-Schnittstelle geprüft. Jeder Testfall nennt Vorbedingung, Eingabe und erwartetes Ergebnis (siehe Anhang A17). Die Abnahme ist erreicht, wenn alle Musskriterien in der Vorführung bei der Logistik nachgewiesen sind (siehe Anhang A18).
