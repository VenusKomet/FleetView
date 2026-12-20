# Korrekturen nach der PDF-Prüfung – Anleitung für Word

Grundlage: `Projektdokumentation.docx` vom 20.12.2026, 00:57 Uhr, und die Prüfung der PDF gegen `evaluation_criteria/`.

**Erprobt:** Alle Teile wurden in dieser Reihenfolge an einer Kopie durchgespielt. Nach jedem Teil bleibt es bei 52 Seiten (15 Seiten Text, 30 Seiten Anhang), ohne defekte Verweise. 

**Stand 20.12.2026, 01:38 Uhr:** Teil 1 bis 6 sind in `Projektdokumentation.docx` eingetragen und geprüft, Verzeichnisse und Felder sind aktualisiert. Ausnahme ist der Unterschriftenblock in A18. Er entfällt, wie am 20.12.2026 entschieden (siehe `A18-abnahmeprotokoll.md`). Sicherung: `Projektdokumentation_vor-schritt19-word.docx`. Offen sind die Bestätigung der Ansprechpartner (unter „Vorab prüfen“) und der neue PDF-Export.

**So geht es:**

- Vorher eine Sicherungskopie der Word-Datei anlegen.
- Reihenfolge einhalten, auch innerhalb von Teil 3. Dort schafft die erste Zeile den Platz für die neue Quelle.
- Text aus „Bisher“ mit Strg+F suchen und nur diese Stelle überschreiben. So bleiben Verweise und kursive Wörter daneben erhalten.
- Wenn die Zeit knapp wird: Teil 1 ist am wichtigsten und funktioniert auch allein. Teil 1 und 3 ohne Teil 2 ergeben ebenfalls 52 Seiten.

## Vorab prüfen

- [ ] **Ansprechpartner (1.5):** Der neue Absatz nennt die Leitung der Logistik als fachlichen und den Ausbilder als technischen Ansprechpartner. Das ist aus 1.1, 4.1 und A18 abgeleitet. Stimmt es?

## Teil 1: Muss vor der Abgabe geändert werden

### 1.1 HTTPS

HTTPS geht im Produktivbetrieb direkt auf den Container `frontend`, einen Reverse Proxy gibt es nicht. Abbildung 1, 3.3.2 und 3.6 stimmen also und bleiben. Nur A19 widerspricht:

| Kapitel | Bisher | Neu |
|---|---|---|
| A19, Abschnitt 1 | nimmt auf Port 8080 nur HTTP an. Die Verschlüsselung übernimmt ein vorgeschalteter Webserver, der an diesen Port weiterleitet. | nimmt HTTPS direkt an. Zertifikat und Port 443 müssen dafür auf dem Server eingerichtet sein. Lokal genügt HTTP auf Port 8080. |

Damit ist auch die offene HTTPS-Frage aus `18-korrekturen-vor-abgabe.md` geklärt. Der dort vorgeschlagene Satz für 3.6 wird nicht übernommen.

### 1.2 Geplantes Projektende

| Kapitel | Bisher | Neu |
|---|---|---|
| 4.2 | statt am 11.12.2026. | statt am 10.12.2026. |

Tabelle 1 und das Gantt-Diagramm enden am 10.12. Der Zeitraum „09.11. bis 11.12.2026“ in 2.2 und A1 bleibt, weil er der Zeitrahmen des Projekts ist.

### 1.3 Ansprechpartner, Einstieg und Ausstieg

**1.5, neuer Absatz** nach dem letzten Aufzählungspunkt („Werkstätten und Prüforganisationen“), als normaler Text ohne Aufzählungszeichen:

> Fachlicher Ansprechpartner ist die Leitung der Logistik, technischer der Ausbilder der IT-Abteilung. Den Einstieg bilden der genehmigte Projektantrag und das Gespräch mit der Logistik über Ist-Zustand und Anforderungen, den Ausstieg die Abnahme und die Übergabe (siehe Kapitel 3.6 und 4.1).

Der Absatz darf höchstens vier Zeilen lang sein. Bei fünf Zeilen rutscht die Zeile „Gesamt“ von Tabelle 1 auf die nächste Seite.

## Teil 2: Absätze aus nur einem Satz

### 2.1 Absätze verbinden

Den Cursor ans Ende des ersten Absatzes setzen, **Entf** drücken und ein Leerzeichen einfügen.

| Kapitel | Dieser Absatz | wird verbunden mit |
|---|---|---|
| 1.1 | „Durchgeführt wird das Projekt als …“ | „Projektverantwortlicher ist der Verfasser …“ |
| 2.3 | „Genutzt wird nur vorhandene Ausstattung …“ | „Bis auf Windows, Word und Docker Desktop …“ |
| 3.1 | „In der Implementierung wurden die …“ | „Versioniert wurde mit Git …“ |
| 3.2.1 | „Aus dem Lastenheft wurden Akteure …“ | „Der Mitarbeiter sucht Fahrzeuge …“ |
| 3.2.1 | „Die Fuhrparkleitung erbt diese …“ | „Die Administration der IT-Abteilung …“ |
| 3.3.2 | „Die Anwendung besteht aus drei Schichten …“ | „Jede Schicht läuft in einem eigenen …“ |

### 2.2 Sätze teilen

| Kapitel | Bisher | Neu |
|---|---|---|
| 1.3 | festgelegt: keine Anbindung an externe Systeme, keine Übernahme der Excel-Dateien (stattdessen Beispieldaten), keine Ausweitung | festgelegt. Ausgeschlossen sind eine Anbindung an externe Systeme, eine Übernahme der Excel-Dateien (stattdessen Beispieldaten) und eine Ausweitung |
| 1.3 | , Bereitstellung nur in einer | . Bereitgestellt wird nur in einer |
| 1.3 | und manuelle Prüfung statt automatisierter Tests. | , geprüft wird manuell statt automatisiert. |
| 2.2 | Abhängigkeiten: zuerst die Fahrzeugverwaltung, auf die sich alle Daten beziehen, dann Termine | Abhängigkeiten. Zuerst entsteht die Fahrzeugverwaltung, auf die sich alle Daten beziehen, dann folgen Termine |
| 2.2 | Termine erledigt, danach die Nutzung | Termine erledigt. Danach kommt die Nutzung |
| 3.1 | Weil automatisierte Tests nicht beauftragt waren, sichert eine geplante | Automatisierte Tests waren nicht beauftragt. Die Qualität sichert deshalb eine geplante |
| 3.1 | festgelegten Testfällen die Qualität (siehe | festgelegten Testfällen (siehe |
| 3.4.1 | Seitenleiste, das Routing und zwei zentrale Bausteine, die | Seitenleiste und das Routing. Hinzu kamen zwei zentrale Bausteine, die |
| 4.2 | verschoben sich die Termine: Die Entwicklung | verschoben sich die Termine. Die Entwicklung |

Bei „, geprüft wird manuell“ das Leerzeichen vor dem Komma löschen.

### 2.3 Tabelle 3 zusammenhalten

Durch die Änderungen rutscht 3.3.5 auf S. 8, und die Beschriftung von Tabelle 3 würde dort allein stehen bleiben. Beschriftung „Tabelle 3: Rollen und ihre Rechte“ markieren, **Absatz › Zeilen- und Seitenumbruch › „Nicht vom nächsten Absatz trennen“**.

## Teil 3: Fachliches und Quellen

| Kapitel | Bisher | Neu |
|---|---|---|
| 4.2 | Regeln und Rechte wurden zusätzlich direkt an der Schnittstelle geprüft. | *(löschen, steht schon in 3.5)* |
| 1.1 | Digitalisierung interner Abläufe. | Digitalisierung interner Abläufe (vgl. Team Informationstechnik 2026). |
| 3.3.1 | als REST-Schnittstelle bereit und beschreibt sie im Format OpenAPI (vgl. Django REST framework 2026). | als REST-Schnittstelle bereit (vgl. Django REST framework 2026), drf-spectacular beschreibt sie im Format OpenAPI. |
| 3.3.5 | der DSGVO sieht ein Mitarbeiter | (vgl. DSGVO 2016, Art. 5) sieht ein Mitarbeiter |
| 3.3.5 | liefert die Schnittstelle gar nicht erst aus | liefert die Schnittstelle nicht aus |
| 3.3.6 | gibt den Rest des Zeitraums frei. | gibt den Rest des Zeitraums frei (Ausnahme: Rückgabe vor dem gebuchten Start, siehe Kapitel 3.5). |
| 3.4.3 | Dass mindestens eines gesetzt ist, sichert | Dass Datum oder km-Stand gesetzt ist, sichert |

**Quellenverzeichnis, neuer Eintrag** zwischen „Docker“ und „PostgreSQL“:

> DSGVO: Verordnung (EU) 2016/679. Amtsblatt der EU L 119, 04.05.2016, S. 1–88

Damit enthält das Verzeichnis eine Quelle, die keine Internetseite ist, und das Unterrichtsmaterial wird im Text zitiert. Der Eintrag muss in eine Zeile passen. Mit zwei Zeilen läuft das Quellenverzeichnis auf S. 16.

## Teil 4: Abkürzungen und Glossar

**Abkürzungsverzeichnis, drei neue Zeilen:**

| Abkürzung | Bedeutung | Stelle |
|---|---|---|
| BBS | Berufsbildende Schulen | nach API |
| HTML | Hypertext Markup Language | nach FK |
| URL | Uniform Resource Locator | nach UK |

**Glossar**, neu auf S. VI unter der Tabelle mit den Abkürzungen:

1. Überschrift „Abkürzungsverzeichnis“ kopieren, unter der Tabelle einfügen und mit „Glossar“ überschreiben. So stimmt das Format.
2. Tabelle mit zwei Spalten (4 cm und 12 cm) ohne Rahmen einfügen.
3. Zeilenabstand einfach, Abstand nach 4 pt, linksbündig. Dann passt alles auf S. VI.

| Begriff | Erklärung |
|---|---|
| Access-Token | Kurzlebiger Zugangsnachweis, den das Frontend bei jeder Anfrage an das Backend mitschickt. |
| Container | Abgeschlossene Laufzeitumgebung, die ein Programm mit allem enthält, was es zum Ausführen braucht. |
| Docker Compose | Werkzeug, das mehrere zusammengehörende Container gemeinsam startet und verwaltet. |
| ExclusionConstraint | Regel in PostgreSQL, die Datensätze ablehnt, deren Werte sich mit vorhandenen überschneiden. |
| Feature-Branch | Eigener Entwicklungszweig in Git, in dem eine Funktion getrennt vom Hauptstand entsteht. |
| HttpOnly-Cookie | Cookie, das der Browser mitsendet, das JavaScript aber nicht auslesen kann. |
| Migration | Versioniertes Skript, das das Datenbankschema auf einen neuen Stand bringt. |
| N+1-Problem | Zu einer Abfrage für eine Liste kommt für jeden Eintrag eine weitere hinzu, was die Anwendung verlangsamt. |
| Pull Request | Antrag, einen Entwicklungszweig nach einer Begutachtung in den Hauptstand zu übernehmen. |
| Refresh-Token | Länger gültiger Nachweis, mit dem das Frontend einen neuen Access-Token anfordert. |
| Shell | Äußerer Rahmen der Oberfläche mit Kopf- und Seitenleiste, in dem die einzelnen Seiten erscheinen. |
| Store | Zentrale Stelle im Frontend, die die Daten eines Fachbereichs hält und allen Seiten bereitstellt. |
| Transaktion | Folge von Datenbankänderungen, die entweder vollständig oder gar nicht ausgeführt wird. |
| User Story | Kurze Beschreibung einer Funktion aus Sicht des Nutzers. |
| Volume | Speicherbereich von Docker, dessen Daten erhalten bleiben, wenn ein Container ersetzt wird. |

## Teil 5: Anhang

**A18, Unterschriften (entfällt, nicht eingetragen):** Ans Ende des letzten Satzes („Zur Übergabe gehören …“) gehen, **Enter** drücken und zwei Zeilen anlegen. Die zweite Spalte beginnt jeweils mit einem Tabstopp bei 8,5 cm.

> ______________________________________ → ______________________________________
>
> Datum, Leitung der Logistik (Auftraggeber) → Datum, Auszubildender der IT-Abteilung (Auftragnehmer)

„→“ steht für die Tabulatortaste. Erste Zeile: Abstand vor 36 pt, nach 0 pt. Zweite Zeile: Abstand vor 0 pt. Unterschreiben müssen die genannten Personen selbst. Liegt bis zur Abgabe keine Unterschrift vor, den Block lieber weglassen.

**A19, Abschnitt 3:** In „die Rollen Mitarbeiter, Fuhrparkleitung und Admin, die Abteilung“ nur das Wort „Admin“ durch „Administration“ ersetzen. So heißt die Rolle auch in Abschnitt 4 und im Django-Admin.

**A20:** Zwischen Menüpunkt und Schaltfläche das Leerzeichen durch „ › “ ersetzen, wie bei „Einstellungen › Mitarbeiter & Rollen“.

| Abschnitt | Bisher | Neu |
|---|---|---|
| Fahrzeug abholen, Punkt 1 | Meine Buchungen Abholen | Meine Buchungen › Abholen |
| Fahrzeug anlegen, Punkt 1 | Unter Fahrzeuge Fahrzeug anlegen | Unter Fahrzeuge › Fahrzeug anlegen |
| Termin planen, Punkt 1 | Wartung & Termine Termin planen | Wartung & Termine › Termin planen |

## Teil 6: Schreibweise und Layout

| Stelle | Bisher | Neu |
|---|---|---|
| 4.2 | Zeitlicher Vergleich. | Zeitlicher Vergleich: |
| A2, Tabelle 9 | Fahrzeugpools | Fahrzeug-Pools |
| A2, Tabelle 11, Kopfzeile | Maßnahme | Massnahme |

Die Kopfzeile von Tabelle 11 wird in Großbuchstaben angezeigt. Aus „Maßnahme“ macht Word dabei „MAßNAHME“, aus „Massnahme“ das richtige „MASSNAHME“. Die Beschriftung der Tabelle bleibt bei „Maßnahmen“.

- [ ] **Nach Tabelle 3 (3.3.5):** Absatz „Geprüft werden die Rechte …“, Abstand vor 12 pt.
- [ ] **Tabelle 23 (A17):** Beschriftung, Abstand vor 10 pt.
- [ ] **Tabelle 18 und 19 (A8):** Kopfzeile markieren und fett setzen.

## Bewusst nicht ändern

- **Tabelle 21 (A17):** Schon 6 pt mehr Abstand schieben den Anhang auf 31 Seiten.
- **„Admin“ in A20:** So heißt die Rolle in der Oberfläche der Anwendung.
- **Schriftgröße 8 pt im Anhang:** Mit 11 pt passt der Anhang nicht auf 30 Seiten.
- **SPA:** Steht schon im Abkürzungsverzeichnis. Der Hinweis im Prüfbericht war falsch.

## Zum Schluss

- [ ] **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
- [ ] Nach „Fehler!“ suchen. Es darf keinen Treffer geben.
- [ ] Seitenzahl prüfen: Der Text endet auf S. 15, der Anhang auf S. xxx, zusammen 52 Seiten.
- [ ] Auf S. 3 prüfen, dass Tabelle 1 mit der Zeile „Gesamt“ auf der Seite steht, und auf S. 9, dass Tabelle 3 ihre Beschriftung über sich hat.
- [ ] PDF neu erzeugen und die Größe prüfen (höchstens 5 MB, in der Probe 2,1 MB).
