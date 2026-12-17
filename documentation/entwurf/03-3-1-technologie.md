# 3.3.1 Technologieauswahl

<!-- Schritt 6 des Dokumentationsplans. Ziel: ~0,8 Seiten (rund 410 Wörter), keine Tabelle und keine Abbildung im Text.
     Quellen: Text zu 3.3.1 in Projektdokumentation_v1.1.docx (überarbeitet), LS12.3.0 S. 3 (Technologien der
     IT-Abteilung), fleetview/docs/architektur.md (Leitentscheidungen), usage/models.py (ExclusionConstraint),
     Projektantrag Phase 2.1 (2 Std. „Vergleich und Auswahl geeigneter Technologien“), A3 Arbeitspaket 2.1.
     Nutzwertanalyse des Frontends mit allen Punktwerten in A7 (entwurf/A7-nutzwertanalyse.md).

     Gegenüber v1.1 geändert: „MVT mit Templates“ und „DRF als spätere Erweiterung“ entfallen, weil das Backend eine
     REST-Schnittstelle für eine Angular-SPA ist. Die Wahl des Frontends ist neu. Teambezüge („Bekanntheit im Team“)
     entfallen. Für PostgreSQL zählen jetzt die Zeiträume statt PostGIS. VS Code und DBeaver stehen schon in 2.3.

     GEKLÄRT (17.12.2026): LS12.3.0 nennt React als Frontend-Technologie der IT-Abteilung. Angular wurde gewählt,
     weil der Entwickler Erfahrung mit Angular, aber keine mit React hat. Entschieden in Absprache mit der
     IT-Abteilung, die dabei auch festgelegt hat, künftig auf Angular zu setzen.
     Backend und Datenbank sind in der IT-Abteilung bereits im Einsatz und werden ohne Nutzwertanalyse begründet;
     A7 vergleicht nur das Frontend. -->

Im Projektantrag ist für den Vergleich und die Auswahl der Technologien ein eigenes Arbeitspaket von zwei Stunden vorgesehen. Für interne Webanwendungen setzt die IT-Abteilung bereits feste Technologien ein: im Backend Python mit Django, als Datenbanken PostgreSQL und MySQL/MariaDB, im Frontend React sowie Linux-Server mit Docker für den Betrieb. Wo das Projekt diese Technologien übernimmt, war kein Vergleich mit anderen Technologien nötig, weil die IT-Abteilung die Anwendung nach Projektende betreut und dafür vorhandenes Know-how nutzen kann. Verglichen wurde deshalb nur dort, wo vom bisherigen Standard abgewichen wurde, nämlich im Frontend. Die Bereitstellung mit Docker beschreibt Kapitel 3.3.2.

**Backend.** Das Backend wird mit *Python* und dem Framework *Django* entwickelt. Django bringt Benutzerverwaltung, Rechte, Datenbankmigrationen und Schutz gegen gängige Angriffe wie Cross-Site-Scripting und SQL-Injection bereits mit. Das spart Entwicklungszeit und ist wichtig, weil die Anwendung personenbezogene Nutzungsdaten speichert. Das *Django REST Framework* stellt die Funktionen als REST-Schnittstelle für das Frontend bereit und beschreibt sie maschinenlesbar im Format *OpenAPI*.

**Datenbank.** Von den beiden in der IT-Abteilung eingesetzten Datenbanken wurde *PostgreSQL* gewählt. Den Ausschlag gibt, dass PostgreSQL Zeiträume als eigenen Datentyp unterstützt. Damit lehnt die Datenbank selbst überlappende Buchungen eines Fahrzeugs ab, auch wenn zwei Anfragen gleichzeitig eintreffen (siehe Kapitel 3.4.5). Mit MySQL müsste diese Prüfung vollständig in der Anwendung programmiert und gegen gleichzeitige Zugriffe abgesichert werden.

**Frontend.** Mit einer *Nutzwertanalyse* (siehe Anhang A7) wurden die beiden Frameworks Angular und React für eine *Single-Page-Application* sowie von Django serverseitig erzeugte Seiten verglichen. Am höchsten gewichtet sind die Eignung für die Anforderungen (30 %) und die Vorkenntnisse des Entwicklers (20 %), weil jede Einarbeitung von der festen Entwicklungszeit abgeht; das Know-how der IT-Abteilung folgt mit 15 %. Die Django-Templates schieden mit 3,20 Punkten aus, weil sich der interaktive Belegungsplan und Filter ohne Neuladen der Seite damit nur aufwendig umsetzen lassen. *Angular* erreichte 4,50 Punkte und lag damit vor React (3,70), obwohl die IT-Abteilung bisher React einsetzt. Ausschlaggebend war, dass der Entwickler bereits mit Angular gearbeitet hat, mit React aber nicht; die Einarbeitung hätte einen spürbaren Teil der Entwicklungszeit gekostet. Zudem bringt Angular Routing, Formularvalidierung und HTTP-Anbindung selbst mit, die bei React aus zusätzlichen Bibliotheken zusammengestellt werden müssten, und schreibt *TypeScript* sowie eine einheitliche Projektstruktur vor. Die Entscheidung fiel in Absprache mit der IT-Abteilung. Sie setzt TypeScript bereits ein und hat dabei festgelegt, künftig auf Angular zu setzen, sodass die Anwendung zur weiteren Ausrichtung der Abteilung passt.

Die eingesetzten Versionen sind Python 3.13 mit Django 5.2, PostgreSQL 17 und Angular 22. Die Entwicklungswerkzeuge sind in der Sachmittelplanung aufgeführt (siehe Kapitel 2.3).

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte unten mit [x] hat Claude auf ausdrückliche Freigabe für Schritt 6 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt6-word.docx`). Abweichend von dieser Anleitung ist A7 wie A5 gesetzt: Fließtext 8 pt, Tabellenvorlage „Einfache Tabelle 3“ mit 8 pt und abwechselnd grauen Zeilen statt grauer Angular-Spalten. A7 beginnt wie A6 auf einer neuen Seite (Absatzformat „Seitenumbruch oberhalb“), weil die Überschrift sonst allein unten auf Seite xiii stand. In Tabelle 20 steht die zweite Kopfzeile („Punkte“, „gewichtet“) in normaler Schreibung statt in Großbuchstaben, und die Zellenabstände sind schmaler (3,6 pt), damit „gewichtet“ und „Gewichtung“ nicht umbrochen werden. Die Silbentrennung in 3.3.1 ist in Ordnung („Frame-work“, „Ent-wickler“), eine Umstellung auf Englisch war nicht nötig. Die Beschriftungen sind Tabelle 19 und 20. 3.3.1 steht auf Seite 9–10, A7 auf Seite xiv; das Dokument hat 33 Seiten.

- [x] **Alten Text aus v1.1 nicht übernehmen:** Die Unterüberschriften 3.3.1.1 bis 3.3.1.6 aus `Projektdokumentation_v1.1.docx` gibt es in der neuen Fassung nicht. In `Projektdokumentation.docx` steht unter 3.3.1 noch nichts; dort nur den neuen Text einfügen.
- [x] **Text einfügen:** Die fünf Absätze von 3.3.1 unter die Überschrift „3.3.1 Technologieauswahl“ kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. Die fett gesetzten Absatzanfänge („Backend.“ usw.) fett lassen, aber **nicht** als Überschrift formatieren. *Kursive* Fachbegriffe kursiv setzen (Strg + I).
- [x] **Silbentrennung:** (geprüft, nicht nötig) „Cross-Site-Scripting“, „Single-Page-Application“ und „TypeScript“ wie in 3.1 bei Bedarf auf **Überprüfen › Sprache › Sprache für die Korrekturhilfen festlegen › Englisch** stellen, falls Word falsch trennt.
- [x] **Abkürzungsverzeichnis:** Keine neuen Abkürzungen. *SPA* und *REST* stehen schon drin.
- [x] **Überschrift A7 umbenennen:** „A7 Nutzwertanalyse der Technologien“ in **„A7 Nutzwertanalyse Frontend“** ändern, weil nur noch das Frontend verglichen wird. Die Formatvorlage der Überschrift bleibt.
- [x] **Anhang A7:** Inhalt von `A7-nutzwertanalyse.md` unter die Überschrift einfügen (Hochformat). Die beiden Tabellen wie in A5 anlegen: kursive Zeile „Tabelle A7.1: …“ löschen und über **Verweise › Beschriftung einfügen**, Bezeichnung „Tabelle“, Position **„Über dem ausgewählten Element“**, nur den Text nach dem Doppelpunkt eintragen („Bewertungskriterien und Gewichtung“, „Nutzwertanalyse Frontend“).
- [x] **Tabelle „Nutzwertanalyse Frontend“ formatieren:** (mit den Abweichungen aus dem Stand oben) 8 Spalten. In der Kopfzeile jeweils die Zelle mit dem Namen der Alternative und die leere Zelle rechts daneben verbinden (**Tabellenlayout › Zellen verbinden**), sodass „Angular“ usw. über „Punkte“ und „gewichtet“ steht. Zahlenspalten rechtsbündig, beide Kopfzeilen und die Zeile „Nutzwert“ fett, die beiden Angular-Spalten hellgrau schattieren (**Tabellenentwurf › Schattierung**). Schrift 10 pt wie bei den übrigen Anhangtabellen, **Tabellenlayout › AutoAnpassen › Automatisch an Fenster anpassen**.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 2.3, 3.3.2 und 3.4.5 sowie auf Anhang A7. 3.3.2 und 3.4.5 entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
