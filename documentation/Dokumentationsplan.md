# Plan für die Projektdokumentation FleetView

Dieser Plan wird in einzelnen Chats Schritt für Schritt abgearbeitet. In jedem neuen Chat genügt:

```
Lies documentation/Dokumentationsplan.md und mach Schritt <N>.
```

Jeder Schritt liefert einen **Textentwurf als Markdown** in `documentation/entwurf/` (zum Übertragen nach Word) und, wo vorgesehen, **Diagramme** in `documentation/diagrams/` (Quelle `.puml`, Bild als PNG in `documentation/diagrams/png/`).

**Diagramme rendern:** Auf dem Rechner gibt es kein Java; PlantUML läuft über das Docker-Image `plantuml/plantuml` (Docker Desktop vorher starten). Aus Git Bash im Ordner `documentation/diagrams`:

```
MSYS_NO_PATHCONV=1 docker run --rm -v "C:/Users/nilsk/Desktop/Projects/FleetView/documentation/diagrams:/data" -w /data plantuml/plantuml -tpng -Sdpi=200 -charset UTF-8 -o png <datei>.puml
```

**Ausnahme A8 (relationales Datenmodell):** Quelle ist reines Graphviz (`A8-relationen.dot`). Der Container kann damit kein PNG erzeugen (PNG-Plugin fehlt), deshalb zuerst SVG und daraus mit dem lokalen Edge ein PNG; die Befehle stehen oben in der `.dot`-Datei. In Word wird das SVG eingefügt (Vektorgrafik), das PNG ist nur Ausweichlösung.

Das Ergebnis immer ansehen und auf Lesbarkeit bei der Breite in Word (16 cm Hochformat, 24 cm Querformat) prüfen. Stilvorlage für neue Diagramme: Arial 11, Farben wie in `A3-projektstrukturplan.puml`.

**Maßgebliche Word-Datei ist `documentation/Projektdokumentation.docx`** (ohne Versionsnummer). Sie enthält bereits Deckblatt, automatisches Inhaltsverzeichnis, Abbildungs- und Tabellenverzeichnis sowie alle Überschriften der alten Gliederung mit Formatvorlagen (Überschrift 1–3), aber noch keinen Fließtext.

> **Regel für alle Schritte: In keine Word-Datei wird geschrieben.** Die Word-Dateien dürfen nur gelesen werden, z. B. um den aktuellen Stand zu prüfen. Alle Texte, Tabellen und Listings entstehen als Markdown-Dateien in `documentation/entwurf/`, und der Autor überträgt sie selbst in Word. Sind Änderungen an Formatierung, Überschriften, Verzeichnissen oder anderem in Word nötig, werden sie dem Autor als konkrete Anleitung genannt (was, wo, welcher Wert) und nicht selbst ausgeführt.

`Projektdokumentation_v1.1.docx` ist eine Kopie, in der zusätzlich ein erster Text zu 3.3.1 steht. Dieser Text wird in Schritt 6 übernommen und überarbeitet.

**Ablageort:** Jede Markdown-Datei, die ein Schritt erzeugt, liegt im Unterordner `documentation/entwurf/`, auch Anleitungen und Prüflisten. Die Pfade `entwurf/…` und `diagrams/…` in den Schritten beziehen sich immer auf den Ordner `documentation/`.

Nach jedem Schritt in der Statusliste unten das Kästchen abhaken.

---

## Teil A – Rahmen, der für jeden Schritt gilt

### Projekt

- **Titel (Antrag):** Entwicklung einer Webanwendung zur zentralen Fahrzeugverwaltung und Planung von Wartungen und Reparaturen
- **Auftraggeber:** Logistikabteilung der SensorTec Automation GmbH, Osnabrück (180 Mitarbeiter, 14 Firmenfahrzeuge). Interner Auftrag, durchgeführt in der IT-Abteilung.
- **Zeitraum:** 09.11.2026 bis 11.12.2026, 16 Std. pro Woche, 80 Std. insgesamt
- **Vorgehen:** Wasserfallmodell mit festen Phasen; in der Implementierung Abarbeitung nach User Stories; Git mit Gitflow und Pull Requests
- **Technik:** Angular 22 (Standalone, Signals, NgRx Signal Store, Tailwind), Django REST Framework, PostgreSQL, nginx, Docker Compose, JWT-Anmeldung, Rollen `employee`, `fleet_manager`, `admin`

### Quellen im Repository

| Was | Wo |
|---|---|
| Genehmigter Projektantrag | `documentation/Projektantrag_Gruppe_4_Digitale_Fuhrparkverwaltung - genehmigt.pdf` |
| Bewertungsvorgaben | `documentation/evaluation_criteria/` (v. a. „INF-PPP Vorgaben Projektdokumentation“, „Hinweise zum betrieblichen Projekt“, „Hinweis – Formatierung …“, „Hinweise für Gestaltung / Umfang …“) |
| Rahmenbedingungen Lernsituation | `documentation/initial_situation/LS12.3.0_Projektrahmenbedingungen.pdf` |
| Bisheriger Textentwurf Kap. Planung | `documentation/1.4 – Umfang und Zeitplanung festlegen.md` |
| Architektur, Rollen, Umsetzungsreihenfolge | `fleetview/docs/architektur.md` |
| Datenmodell (ER, Mermaid) | `fleetview/docs/datenmodell.md` |
| UI-Entwürfe | `fleetview/docs/design/*.png` |
| Backend-Fachlogik | `fleetview/fleetview.backend/{vehicles,usage,maintenance,accounts}/` |
| Frontend-Fachlogik | `fleetview/fleetview.app/src/app/core/` und `features/` |

### Zeitplan laut Antrag (Grundlage für den Soll-Ist-Vergleich)

| Phase | Std. | Teilschritte |
|---|---|---|
| 1 Analyse und Projektplanung | 8 | Ist-Zustand 2 · Anforderungen 2 · Wirtschaftlichkeit 3 · Umfang und Zeitplan 1 |
| 2 Anforderungsspezifikation und Entwurf | 12 | Technologien 2 · Datenmodell 4 · Ansichten und Masken 4 · Abläufe 2 |
| 3 Entwicklung | 36 | Projekt und DB 4 · Fahrzeugverwaltung 6 · Wartungs-/Reparatur-/Prüftermine 6 · Werkstatthistorie 4 · Fahrzeugzuordnung 6 · Übersicht, Suche, Filter 6 · Zusammenführung 4 |
| 4 Manuelle Prüfung, Abnahme, Einführung | 12 | Prüfung Fahrzeuge und Zuordnung 2 · Werkstatt 2 · Übersicht und Fehleingaben 1 · Fehler beheben 3 · Bereitstellung 2 · Abnahme und Übergabe 2 |
| 5 Dokumentation und Abschluss | 12 | Dokumentation 8 · Einrichtungs- und Benutzerhinweise 2 · Soll-Ist-Vergleich 2 |

### Schreibregeln

- **Nur Markdown schreiben, Word nur lesen.** Nötige Änderungen in Word (Formatierung, Überschriften, Verzeichnisse, Beschriftungen) werden am Ende jedes Schritts unter „Für dich in Word zu tun“ aufgelistet.
- **Als Einzelperson schreiben:** keine Projektmitglieder, kein Team, keine Aufgabenverteilung. Personal = ein Auszubildender als Entwickler, der Auftraggeber (Logistik) und ggf. ein Kollege der IT für Code-Reviews und Pull Requests.
- **Im Text steht das Warum:** Entscheidungen begründen, Alternativen nennen. Keine Code- oder Dateiaufzählungen.
- **Höchstens 15 Seiten Text** (ohne Deckblatt, Verzeichnisse, Anhang). Anhang höchstens 30 Seiten.
- **Fachsprache, keine Umgangssprache.** Unbekannte Begriffe ins Abkürzungsverzeichnis oder Glossar. Wichtige Begriffe *kursiv*.
- **Jeder Anhang wird im Text erwähnt**, mit einer kurzen Zusammenfassung davor: „… (siehe Anhang A16, Listing 2).“
- **Abbildungen, Tabellen und Listings** sind über Text und Anhang durchgehend nummeriert und haben eine Beschriftung.
- **Format (für Word):** Arial 11, Seitenränder oben/links/rechts 2,5 cm und unten 2,0 cm, Zeilenabstand 1,5, Blocksatz mit Silbentrennung, Kopf- und Fußzeile mit Titel und Seitenzahl, Formatvorlagen für Überschriften. Abgabe als PDF, höchstens 5 MB.
- **Bezug zum Antrag:** Jede Anforderung und jede Teilaufgabe aus dem Antrag muss im Text wiederzufinden sein.

### Was im Text bleibt, was in den Anhang kommt

Im Text bleiben nur kleine, für das Verständnis nötige Elemente (zusammen etwa 1,5 bis 2 Seiten):

| Kapitel | Element im Text | Platz |
|---|---|---|
| 2.2 | Tabelle der 5 Projektphasen (Soll-Stunden; Ist-Stunden kommen in 4.2) | ~¼ S. |
| 2.4 | Kostentabelle (Personal, Hardware, Software, Summe) | ~¼ S. |
| 3.3.2 | Verteilungsdiagramm, flach und quer | ~⅕ S. |
| 3.3.5 | Rollentabelle (3 Rollen mit ihren Rechten) | ~¼ S. |
| 3.3.6 | Zustandsdiagramm Buchung | ~¼ S. |
| 4.2 | Soll-Ist-Tabelle (zeitlich und inhaltlich) | ~⅓ S. |
| 3.4.5 | optional: Listing `ExclusionConstraint` (8 Zeilen) | ~⅙ S. |

Alles andere steht im Anhang (siehe Gliederung unten).

---

## Teil B – Zielgliederung

```
Deckblatt
Inhaltsverzeichnis (einschließlich Anhang)
Abbildungs-, Tabellen-, Listing- und Abkürzungsverzeichnis

1   Ausgangssituation                                              ~2,5 S.
1.1 Projektumfeld
1.2 Ist-Zustand und Projektbegründung
1.3 Projektziele, Nicht-Ziele und Teilaufgaben
1.4 Kundenanforderungen
1.5 Prozessschnittstellen
2   Ressourcen und Ablaufplanung                                   ~1,5 S.
2.1 Personalplanung
2.2 Terminplanung und Ablaufplan
2.3 Sachmittelplanung
2.4 Kostenplanung
3   Durchführung und Auftragsbearbeitung
3.1 Vorgehensmodell und Qualitätssicherung                         ~0,5 S.
3.2 Analyse                                                        ~1,5 S.
3.2.1 Anwendungsfälle
3.2.2 Wirtschaftlichkeitsanalyse
3.3 Entwurf                                                        ~3 S.
3.3.1 Technologieauswahl
3.3.2 Architektur und Bereitstellung
3.3.3 Datenmodell
3.3.4 Benutzeroberfläche
3.3.5 Rollen- und Rechtekonzept
3.3.6 Abläufe
3.4 Implementierung                                                ~3 S.
3.4.1 Grundgerüst (Container, Datenbank, Anmeldung, Frontend)
3.4.2 Fahrzeugverwaltung
3.4.3 Planung von Wartungen, Reparaturen und Prüfterminen
3.4.4 Werkstatthistorie
3.4.5 Fahrzeugnutzung
3.4.6 Fahrzeugübersicht mit Suche und Filtern
3.5 Manuelle Prüfung und Fehlerbehebung                            ~0,75 S.
3.6 Bereitstellung, Übergabe und Benutzerhinweise                  ~0,5 S.
3.7 Abweichungen, Anpassungen und Entscheidungen                   ~0,5 S.
4   Projektergebnisse                                              ~1,5 S.
4.1 Abnahme durch den Auftraggeber
4.2 Soll-Ist-Vergleich (zeitlich und inhaltlich), Qualitätskontrolle
4.3 Fazit und Ausblick

Quellenverzeichnis
Anhang
A1  Lastenheft (Auszug)                                 ← 1.4
A2  Pflichtenheft (Auszug)                              ← 1.4
A3  Projektstrukturplan                                 ← 2.2
A4  Gantt-Diagramm                                      ← 2.2
A5  Wirtschaftlichkeitsrechnung (Detail)                ← 3.2.2
A6  Use-Case-Diagramm                                   ← 3.2.1
A7  Nutzwertanalyse Frontend                            ← 3.3.1
A8  Relationales Datenmodell                              ← 3.3.3
A9  Klassendiagramm                                     ← 3.3.3
A10 Aktivitätsdiagramm Werkstattbesuch abschließen      ← 3.3.6
A11 Zustandsdiagramm Termin                             ← 3.3.6
A12 Sequenzdiagramm Anmeldung                           ← 3.4.1
A13 Sequenzdiagramm Buchung anlegen                     ← 3.4.5
A14 Oberflächenentwürfe                                 ← 3.3.4
A15 Screenshots der Anwendung                           ← 3.4.x
A16 Auszüge aus dem Quellcode                           ← 3.4.2–3.4.6, 3.3.5
A17 Testfälle und Testprotokoll                         ← 3.5
A18 Abnahmeprotokoll                                    ← 4.1
A19 Einrichtungshinweise                                ← 3.6
A20 Benutzerhinweise                                    ← 3.6
```

Jeder Anhang enthält genau ein Dokument und hat eine eigene Überschrift.

Sollte am Ende eine halbe Seite frei sein, kann das Use-Case-Diagramm (A6) in 3.2.1 in den Text wandern.

---

## Teil C – Schritte

### Statusliste

- [x] Schritt 1 – Word-Gerüst an die neue Gliederung anpassen
- [x] Schritt 2 – Kapitel 1 Ausgangssituation + A1, A2
- [x] Schritt 3 – Kapitel 2 Ressourcen und Ablaufplanung + A3, A4
- [x] Schritt 4 – 3.1 Vorgehensmodell und Qualitätssicherung
- [x] Schritt 5 – 3.2 Analyse + A5, A6
- [x] Schritt 6 – 3.3.1 Technologieauswahl + A7
- [x] Schritt 7 – 3.3.2–3.3.3 Architektur und Datenmodell + A8, A9
- [x] Schritt 8 – 3.3.4–3.3.6 Oberfläche, Rollen, Abläufe + A10, A11, A14, A15
- [x] Schritt 9 – 3.4.1 Grundgerüst + Sequenzdiagramm Anmeldung (A12)
- [x] Schritt 10 – 3.4.2–3.4.4 Fahrzeuge, Termine, Werkstatt + A16 (Teil 1)
- [x] Schritt 11 – 3.4.5–3.4.6 Nutzung, Übersicht + A13, A16 (Teil 2)
- [x] Schritt 12 – 3.5 Manuelle Prüfung + A17
- [x] Schritt 13 – 3.6 Bereitstellung und Übergabe + A19, A20
- [ ] Schritt 14 – 3.7 und Kapitel 4 + A18
- [ ] Schritt 15 – Endkontrolle

---

### Schritt 1 – Word-Gerüst an die neue Gliederung anpassen

**Ziel:** Der Autor erhält eine Anleitung, mit der er das vorhandene Gerüst in `Projektdokumentation.docx` selbst an die Zielgliederung aus Teil B anpasst. Die Datei wird dafür nur gelesen, um den aktuellen Stand zu prüfen, und nicht verändert.

**Schon vorhanden und richtig:** Deckblatt, Inhaltsverzeichnis (automatisch, Ebenen 1–3), Abbildungs- und Tabellenverzeichnis (automatisch), Formatvorlage „Standard“ mit Arial 11, 1,5 Zeilen und Blocksatz, Kopfzeile mit Titel, Fußzeile mit Seitenzahl, Überschriften 1–3 mit Nummerierung.

**Was der Autor in Word ändern soll** (die Anleitung erklärt jeden Punkt mit Menüpfad und Werten):
1. **Überschriften in 3.4:** „Projekt- und Containeraufbau“, „Datenbank, Models, Authentifizierung“ und „Frontend-Grundgerüst“ ersetzen durch eine Überschrift „Grundgerüst (Container, Datenbank, Anmeldung, Frontend)“. „Umsetzung Fachfunktionen“ ersetzen durch fünf Überschriften 3.4.2–3.4.6 laut Teil B.
2. **Überschriften umbenennen:** 3.5 → „Manuelle Prüfung und Fehlerbehebung“, 3.6 → „Bereitstellung, Übergabe und Benutzerhinweise“, 3.7 → „Abweichungen, Anpassungen und Entscheidungen“ (Tippfehler „Abweichung“), 4.2 → „Soll-Ist-Vergleich (zeitlich und inhaltlich), Qualitätskontrolle“.
3. **Leere Überschrift 1** vor „Ausgangssituation“ entfernen.
4. **Seitenränder nicht ändern:** oben 2,5 cm, unten 2,0 cm, links und rechts 2,5 cm entsprechen genau der Vorgabe im „Hinweis – Formatierung …“.
5. **Neu anlegen:** Beschriftungskategorie „Listing“ mit Listingverzeichnis, Abkürzungsverzeichnis, Quellenverzeichnis (nach Kapitel 4) und Anhang mit den Überschriften A1–A20 aus Teil B. Der Anhang muss im Inhaltsverzeichnis erscheinen.
6. Prüfen, ob die Überschriften-Formatvorlagen ebenfalls Arial verwenden; sonst angleichen.
7. Inhaltsverzeichnis und Verzeichnisse aktualisieren.

Vorher die Datei lesen und prüfen, ob der Stand noch so ist wie hier beschrieben. Abweichungen in der Anleitung nennen.

**Ergebnis:** `entwurf/00-word-geruest.md` mit der Anleitung als abhakbare Liste.

---

### Schritt 2 – Kapitel 1 Ausgangssituation + A1, A2

**Ziel:** Kapitel 1.1–1.5 als Text (~2,5 S.), Lastenheft (A1) und Pflichtenheft (A2) jeweils als Auszug.

**Quellen:** Projektantrag (1.1, 1.2, 2.1–2.3), `LS12.3.0_Projektrahmenbedingungen.pdf`, `architektur.md`.

**Inhalt:**
- 1.1 Unternehmen, Abteilung, Auftraggeber, eigene Rolle
- 1.2 Excel-Dateien und Papier, Probleme bei Poolfahrzeugen, fehlende gemeinsame Datenbasis → warum das Projekt nötig ist
- 1.3 Ziele aus Antrag 2.1, **Nicht-Ziele** aus Antrag 2.3 (keine externen Systeme, kein Excel-Import, Beispieldaten), Teilaufgaben aus Antrag 3.3
- 1.4 Die sechs Anforderungen aus Antrag 2.2, Verweis auf A1 und A2
- 1.5 Prozessschnittstellen = Personen und Abteilungen (Logistik als Auftraggeber, IT-Abteilung, Mitarbeiter als Nutzer, Werkstätten), **keine** technischen Schnittstellen

**Ergebnis:** `entwurf/01-ausgangssituation.md`, `entwurf/A1-lastenheft.md`, `entwurf/A2-pflichtenheft.md`

---

### Schritt 3 – Kapitel 2 Ressourcen und Ablaufplanung + A3, A4

**Ziel:** Kapitel 2.1–2.4 (~1,5 S.) mit Phasentabelle und Kostentabelle im Text; Projektstrukturplan (A3) und detaillierter Zeitplan als Gantt-Diagramm (A4) im Anhang.

**Quellen:** Zeitplan aus Teil A, `1.4 – Umfang und Zeitplanung festlegen.md` (Teamaussagen darin entfernen!).

**Inhalt:**
- 2.1 Personal nach den Schreibregeln (Einzelperson), mit Stunden
- 2.2 Zeitraum, Wochenpensum, Tabelle der 5 Phasen, Verweis auf A3 und A4
- 2.3 Hardware und Software, auch Vorhandenes (Notebook, IDE, Docker, Git-Hosting)
- 2.4 Kostentabelle: Personalkosten mit den internen Stundensätzen des Controllings (echte Gehälter gibt die Personalabteilung aus Datenschutzgründen nicht heraus): Auszubildender 30 €/Std., Logistik 45 €/Std., IT 55 €/Std. Keine Arbeitsplatzpauschale, da Arbeitsplatz und Hardware intern abgeschrieben werden; Hardware und Software je 0 €. Summe 2.890 €.

**Ergebnis:** `entwurf/02-ressourcen.md`, `entwurf/A3-projektstrukturplan.md`, Gantt-Diagramm `diagrams/A4-gantt.puml` (+ PNG)

---

### Schritt 4 – 3.1 Vorgehensmodell und Qualitätssicherung

**Ziel:** ~0,5 S. zum Vorgehen.

**Quellen:** `1.4 – Umfang und Zeitplanung festlegen.md` (Abschnitt Entwicklungsprozess, ohne Teambezug umschreiben).

**Inhalt:** Wasserfall begründen (feste Anforderungen, 80 Std.), User Stories in der Implementierung, Gitflow mit Pull Requests und Review durch einen Kollegen, manuelle Prüfung laut Antrag, Prüfung im Backend unabhängig vom Frontend.

**Ergebnis:** `entwurf/03-1-vorgehen.md`

---

### Schritt 5 – 3.2 Analyse + A5, A6

**Ziel:** 3.2.1 Anwendungsfälle und 3.2.2 Wirtschaftlichkeitsanalyse (~1,5 S.).

**Quellen:** Antrag 2.2 und 3.1, Rollen in `architektur.md`.

**Inhalt:**
- 3.2.1 Akteure und wichtigste Anwendungsfälle in Textform, Verweis auf das Use-Case-Diagramm in A6
- 3.2.2 Make-or-Buy (fertige Fuhrpark-Software gegen Eigenentwicklung), Entwicklungskosten aus 2.4 (2.890 €), Betriebskosten, Zeitersparnis der Logistik pro Monat (bewertet mit dem Controlling-Stundensatz der Logistik, 45 €/Std.), Amortisationszeit. Alle Annahmen offen nennen. Detailrechnung in A5.

**Diagramm:** Use-Case-Diagramm. Akteure Mitarbeiter, Fuhrparkleitung (erbt von Mitarbeiter), Admin. Fälle: Fahrzeug buchen, abholen, zurückgeben, Fahrzeuge suchen und filtern, Fahrzeug pflegen, Termin planen, Werkstattbesuch erfassen und abschließen, Stammdaten pflegen, Konten und Pools pflegen.

**Ergebnis:** `entwurf/03-2-analyse.md`, `entwurf/A5-wirtschaftlichkeit.md`, `diagrams/A6-use-case.puml` (+ PNG)

---

### Schritt 6 – 3.3.1 Technologieauswahl + A7

**Ziel:** Auswahl begründen; im Text nur Kriterien und Ergebnis, Nutzwertanalyse im Anhang.

**Quellen:** `architektur.md` (Leitentscheidungen), vorhandener Text zu 3.3.1 in `Projektdokumentation_v1.1.docx`.

**Vorhandenen Text überarbeiten.** Er begründet Python, Django, PostgreSQL, MVT, VS Code und DBeaver. Folgende Punkte stimmen nicht mit dem Projekt überein:
- Es wird „MVT mit Templates“ beschrieben und DRF nur als spätere Erweiterung. Tatsächlich ist das Backend eine REST-API mit Django REST Framework und das Frontend eine Angular-SPA.
- Die Wahl des Frontends (Angular) fehlt ganz.
- Es gibt Teambezüge („Bekanntheit im Team“, „alle beteiligten Entwickler“), die nach den Schreibregeln entfernt werden müssen.
- Für PostgreSQL ist das stärkere Argument die Unterstützung von Zeiträumen (`ExclusionConstraint` gegen Doppelbuchungen), nicht PostGIS.
- Die Aufzählungen sollen kürzer werden und als Fließtext mit Verweis auf die Nutzwertanalyse in A7 stehen. Entwicklungsumgebung und Werkzeuge gehören eher in 2.3 Sachmittelplanung.

**Inhalt:** Vergleich Frontend (z. B. Angular / React / serverseitige Templates), Backend (Django / ASP.NET / Spring), Datenbank (PostgreSQL / MySQL / SQLite). Kriterien z. B. Know-how in der IT-Abteilung, Wartbarkeit, Lizenzkosten, Eignung für Zeiträume (PostgreSQL-Range-Typen für Doppelbuchungen).

**Ergebnis:** `entwurf/03-3-1-technologie.md`, `entwurf/A7-nutzwertanalyse.md`

---

### Schritt 7 – 3.3.2–3.3.3 Architektur und Datenmodell + A8, A9

**Ziel:** Architektur und Datenmodell beschreiben.

**Quellen:** `architektur.md`, `datenmodell.md`, `docker-compose.yml`, `*/models.py`.

**Inhalt:**
- 3.3.2 Schichten (Angular-SPA, nginx, Django REST, PostgreSQL), Container mit Docker Compose, gleiche Origin über nginx, OpenAPI-generierte Typen. **Verteilungsdiagramm im Text.**
- 3.3.3 Kernentitäten und Beziehungen, Entscheidung „Fahrzeugstatus wird berechnet statt gespeichert“, Rollen als eigene Tabelle statt Admin-Flag. Verweis auf A8 und A9.

**Diagramme:** Verteilungsdiagramm (Text), relationales Datenmodell mit Graphviz (A8), Klassendiagramm der Fachklassen mit `Vehicle.status`, `Booking`, `Appointment`, `WorkshopVisit`, `VisitItem`, `ServiceType`, `Employee`, `Role` (A9).

**Ergebnis:** `entwurf/03-3-2-architektur-datenmodell.md`, `diagrams/verteilung.puml`, `diagrams/A8-relationen.dot` (+ SVG), `diagrams/A9-klassen.puml` (+ PNG)

---

### Schritt 8 – 3.3.4–3.3.6 Oberfläche, Rollen, Abläufe + A10, A11, A14, A15

**Ziel:** Entwurf von Oberfläche, Rechten und Abläufen.

**Quellen:** `fleetview/docs/design/*.png`, `architektur.md` (Rollen, Komponenten), `usage/rules.py`, `maintenance/services.py`.

**Inhalt:**
- 3.3.4 Seiten und Navigation, Gestaltungsentscheidungen (Belegungsplan, Statusfarben, Barrierefreiheit). Verweis auf A14 (Entwürfe) und A15 (Screenshots).
- 3.3.5 **Rollentabelle im Text**; Prüfung im Backend, Frontend blendet nur aus; Datensparsamkeit (Mitarbeiter sehen bei fremden Buchungen nur „belegt“).
- 3.3.6 **Zustandsdiagramm Buchung im Text** (reserviert → läuft → abgeschlossen; reserviert → storniert, mit Bedingungen). Ablauf Werkstattbesuch abschließen mit Folgetermin, Verweis auf A10 und A11.

**Diagramme:** Zustandsdiagramm Buchung (Text), Aktivitätsdiagramm „Werkstattbesuch abschließen“ (A10), Zustandsdiagramm Termin offen → geplant → erledigt (A11).

**Ergebnis:** `entwurf/03-3-4-oberflaeche-rollen-ablaeufe.md`, `diagrams/zustand-buchung.puml`, `diagrams/A10-aktivitaet-werkstatt.puml`, `diagrams/A11-zustand-termin.puml` (+ PNG), `entwurf/A14-oberflaechenentwuerfe.md` (Liste der Entwürfe aus `fleetview/docs/design/` mit Beschriftung), `entwurf/A15-screenshots.md` (Liste der Screenshots der fertigen Anwendung mit Beschriftung)

---

### Schritt 9 – 3.4.1 Grundgerüst + A12 (Anmeldung)

**Ziel:** Einrichtung von Projekt, Containern, Datenbank, Anmeldung und Frontend-Grundgerüst kurz beschreiben (~0,5 S.).

**Quellen:** `docker-compose.yml`, `config/settings.py`, `accounts/`, `core/auth/`, `app.config.ts`, `architektur.md` (Anmeldung per JWT).

**Inhalt:** Container und Umgebungsvariablen, Migrationen und Beispieldaten, JWT mit Access-Token im Speicher und Refresh-Token als HttpOnly-Cookie (Sicherheitsentscheidung), Shell mit rollenabhängiger Navigation.

**Diagramm:** Sequenzdiagramm Anmeldung und Token-Erneuerung (A12).

**Ergebnis:** `entwurf/03-4-1-grundgeruest.md`, `diagrams/A12-sequenz-anmeldung.puml` (+ PNG)

---

### Schritt 10 – 3.4.2–3.4.4 Fahrzeuge, Termine, Werkstatt + A16 (Teil 1)

**Ziel:** Je Unterkapitel etwa eine halbe Seite nach dem Muster unten.

**Muster für jedes Unterkapitel in 3.4:**
1. Anforderung (ein Satz, Bezug auf Antrag/Lastenheft)
2. Umsetzung im Backend (Modell, Endpunkt, Regel)
3. Umsetzung im Frontend (Seite, Store, Bedienung)
4. Besonderheit oder Entscheidung (das bringt die Punkte)
5. Verweis auf Listing, Screenshot oder Testfall im Anhang

**Inhalt und Codeauszüge für A16:**
- 3.4.2 Fahrzeugverwaltung: Stammdaten, Validierung von Kennzeichen und FIN, **berechneter Status** mit kleiner Entscheidungstabelle (außer Dienst > in Werkstatt > in Nutzung > gesperrt > verfügbar). Listing: `Vehicle.status` und `with_status()` aus `vehicles/models.py`.
- 3.4.3 Termine: fällig nach Datum, km-Stand oder beidem (was zuerst eintritt), Gruppen überfällig / 30 Tage / später. Listing: `groupByDays()` / `groupByKm()` aus `core/maintenance/appointment-due.ts`.
- 3.4.4 Werkstatthistorie: Besuch mit Positionen und Kosten, Abschließen erledigt Termine und legt Folgetermine aus dem Intervall an, Monatsende-Sonderfall. Listing: `complete_visit()`, `follow_up_for()`, `add_months()` aus `maintenance/services.py`.

**Regeln für Listings:** nur selbst geschriebene Fachlogik, 10–25 Zeilen, Unwichtiges mit `…` kürzen, Beschriftung „Listing N: Beschreibung, `pfad/datei.py`“. Nicht verwenden: `core/api/` (generiert), Migrationen, `settings.py`, Seed-Befehle, HTML/CSS, reine CRUD-Serializer.

**Ergebnis:** `entwurf/03-4-2-bis-4-fahrzeuge-termine-werkstatt.md`, `entwurf/A16-quellcode.md` (Teil 1)

---

### Schritt 11 – 3.4.5–3.4.6 Nutzung, Übersicht + A13, A16 (Teil 2)

**Ziel:** Wie Schritt 10.

**Inhalt und Codeauszüge für A16:**
- 3.4.5 Fahrzeugnutzung: Buchen, Abholen, Zurückgeben; Prüfkette in `check_bookable()` (Zeitraum, Sperrung, Pool-Freigabe, Werkstatt, Überschneidung); zusätzlich `ExclusionConstraint` in PostgreSQL gegen gleichzeitige Doppelbuchungen; Transaktionen mit `select_for_update` beim Abholen und Zurückgeben; Belegungsplan. Listings: `usage/rules.py`, `usage/models.py` (Constraint, optional im Text), `usage/services.py`.
- 3.4.6 Übersicht mit Suche und Filtern: Filter auf dem Client (14 Fahrzeuge), Filter in der URL (teilbar, „Zurück“ funktioniert), Dashboard aus vorhandenen Stores. Listing: `core/vehicles/vehicle-filter.ts`.
- Rechte: `IsFleetManagerOrReadOnly` aus `accounts/permissions.py` als Listing zu 3.3.5.

**Diagramm:** Sequenzdiagramm „Buchung anlegen“ (Page → UsageStore → API-Service → nginx → BookingViewSet → `check_bookable` → PostgreSQL → 201 oder 400 → Fehlermeldung am Formularfeld), A13.

**Ergebnis:** `entwurf/03-4-5-bis-6-nutzung-uebersicht.md`, `entwurf/A16-quellcode.md` (Teil 2), `diagrams/A13-sequenz-buchung.puml` (+ PNG)

---

### Schritt 12 – 3.5 Manuelle Prüfung + A17

**Ziel:** Prüfvorgehen beschreiben (~0,75 S.), Testfälle und Testprotokoll im Anhang.

**Quellen:** `usage/rules.py` (jede Regel = ein Testfall), Validierungsregeln in `architektur.md`, Antrag Phase 4.

**Inhalt:** Vorgehen (Beispieldaten, beide Rollen, typische Abläufe und Fehleingaben), Anzahl der Testfälle, gefundene Fehler und deren Behebung, erneute Prüfung. Keine automatisierten Tests behaupten, wenn es keine gibt.

**A17:** Tabelle mit Nr., Bereich, Vorbedingung, Eingabe, erwartetes Ergebnis, tatsächliches Ergebnis, bestanden, Maßnahme. Gruppiert nach Antrag 4.1–4.3.

**Ergebnis:** `entwurf/03-5-pruefung.md`, `entwurf/A17-testprotokoll.md`

---

### Schritt 13 – 3.6 Bereitstellung und Übergabe + A19, A20

**Ziel:** Bereitstellung in der Projektumgebung und Übergabe beschreiben (~0,5 S.), Kundendokumentation erstellen.

**Quellen:** `fleetview/README.md`, `docker-compose.yml`, `.env.example`, `entrypoint.sh`.

**A19:** Einrichtungshinweise (Voraussetzungen, `.env`, `docker compose up`, erster Admin).

**A20:** Benutzerhinweise je Rolle (Buchen, Abholen, Zurückgeben; Fahrzeug anlegen; Termin planen; Werkstattbesuch abschließen) mit Screenshots.

**Ergebnis:** `entwurf/03-6-bereitstellung.md`, `entwurf/A19-einrichtungshinweise.md`, `entwurf/A20-benutzerhinweise.md`

---

### Schritt 14 – 3.7 und Kapitel 4 + A18

**Ziel:** Abweichungen, Abnahme, Soll-Ist-Vergleich und Fazit (~2 S.).

**Benötigt vom Autor:** tatsächlich gebrauchte Stunden je Phase, Ablauf und Ergebnis der Abnahme, offene Punkte.

**Inhalt:**
- 3.7 Abweichungen gegenüber Antrag und Entwurf (z. B. Rollen- und Rechtekonzept, Selbstbuchung durch Mitarbeiter, Pools/Abteilungen, Belegungsplan), jeweils mit Begründung
- 4.1 Ablauf der Abnahme, Ergebnis, Verweis auf A18
- 4.2 **Soll-Ist-Tabelle zeitlich** (Phasen aus Teil A gegen Ist) und **inhaltlich** (sechs Anforderungen aus Antrag 2.2: erfüllt ja/nein/teilweise), Qualitätskontrolle
- 4.3 Fazit, Lessons Learned, Ausblick (z. B. Ausbau auf andere Abteilungen, automatisierte Tests, Excel-Import)
- **Offene Punkte aus Schritt 12:** F1, F2 und H1 aus A17 wurden nicht behoben (Entscheidung vom 17.12.2026). 3.5 verweist dafür auf 3.7 und 4.3: in 3.7 bzw. 4.2 als inhaltliche Abweichung bei Arbeitspaket 4.4 („Fehler beheben, erneut prüfen“) nennen, in 4.1/A18 als offene Punkte der Abnahme, in 4.3 im Ausblick. Keine Nachprüfung behaupten.

**Ergebnis:** `entwurf/03-7-und-04-ergebnisse.md`, `entwurf/A18-abnahmeprotokoll.md`

---

### Schritt 15 – Endkontrolle

**Ziel:** Abgabefertige Dokumentation.

**Kürzung (Entscheidung vom 17.12.2026):** Erst werden alle Kapitel vollständig geschrieben, gekürzt wird gesammelt hier am Ende. Stand nach Schritt 10: 3.4.4 endet auf Textseite 18, Kapitel 1 bis 3.3 haben zusammen rund 4.500 Wörter. Mit 3.4.5 bis 4.3 (rund 5 Seiten) ergeben sich etwa 23 Seiten. Es müssen also rund 8 Seiten wegfallen, verteilt über alle Kapitel; Kandidaten sind Wiederholungen zwischen Kapiteln, Details, die schon im Anhang stehen, und Tabellen, die auch in den Anhang passen (z. B. Tabelle 4). Nach Schritt 12 ist auch der **Anhang mit 42 Seiten zu lang** (Grenze 30, A17 allein 8 Querformatseiten), obwohl A18 bis A20 noch fehlen; Kandidaten dort sind gekürzte Testfalltabellen in A17 (nur Nr., Bereich, Eingabe, Ergebnis, bestanden), kleinere Diagramme und weniger Screenshots.

**Checkliste:**
- [ ] Text höchstens 15 Seiten, Anhang höchstens 30 Seiten
- [ ] Alle Anforderungen und Teilaufgaben aus dem Antrag im Text wiederzufinden
- [ ] Jeder Anhang im Text mindestens einmal verwiesen, kein Verweis ins Leere
- [ ] Abbildungen, Tabellen, Listings durchgehend nummeriert und beschriftet
- [ ] Alle Verzeichnisse aktualisiert (Inhalt einschließlich Anhang, Abbildungen, Tabellen, Listings, Abkürzungen, Quellen)
- [ ] Nirgends Teambezug („wir“, „Projektmitglied“, Aufgabenverteilung)
- [ ] Kosten, Wirtschaftlichkeit und Soll-Ist-Vergleich zeitlich und inhaltlich vorhanden
- [ ] Format: Arial 11, Ränder 2,5 / 2,0 / 2,5 / 2,5 cm (oben/unten/links/rechts), 1,5 Zeilen, Blocksatz, Kopf- und Fußzeile
- [ ] Rechtschreibung geprüft, von einer weiteren Person gegengelesen
- [ ] PDF exportiert, höchstens 5 MB

**Ergebnis:** `entwurf/15-endkontrolle.md` mit der Liste der gefundenen Probleme und ihrer Fundstelle.
