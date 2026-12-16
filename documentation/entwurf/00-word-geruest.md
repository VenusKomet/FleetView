# Schritt 1 – Word-Gerüst an die Zielgliederung anpassen

Anleitung für `documentation/Projektdokumentation.docx`. Die Datei wurde nur gelesen (Stand vom 10.12.2026) und nicht verändert. Die Menüpfade beziehen sich auf Word (Microsoft 365, deutsch).

---

## Befund beim Lesen

| Punkt | Stand in der Datei | Passt zum Plan? |
|---|---|---|
| Deckblatt | Titel, „Abschlussprüfung Winter 2026“, Abgabetermin, Ausbildungsbetrieb | **Nein, der Name des Autors fehlt** (Pflicht laut „INF-PPP Vorgaben“ und „Hinweis – Formatierung“) |
| Inhaltsverzeichnis | automatisch, Ebenen 1–3, Hyperlinks | ja |
| Abbildungs- und Tabellenverzeichnis | beide Felder vorhanden | **Teilweise: Es fehlen die Überschriften „Abbildungsverzeichnis“ und „Tabellenverzeichnis“**, beide Felder stehen ohne Titel untereinander |
| Formatvorlage „Standard“ | Arial 11, Zeilenabstand 1,5, Blocksatz | ja |
| Überschrift 1–3 | nummeriert (1., 1.1., 1.1.1.), Schrift Arial (aus „Standard“ geerbt), blau, 20/16/14 pt | ja, Arial ist schon gesetzt |
| Kopfzeile | Titel und Logo, Linie darunter | ja |
| Fußzeile | Seitenzahl rechts | ja |
| Seitenränder | oben 2,5 cm, unten 2,0 cm, links 2,5 cm, rechts 2,5 cm | ja |
| Abschnitte | Abschnitt 1 = Deckblatt bis Verzeichnisse (römische Seitenzahlen, „Erste Seite anders“), Abschnitt 2 = Text ab Kapitel 1 (arabisch ab 1) | **Teilweise: Die Seite mit dem Inhaltsverzeichnis bekommt eine Seitenzahl.** Der „Hinweis – Formatierung“ verlangt dort keine. Zwischen Deckblatt und Inhaltsverzeichnis steht außerdem kein Umbruch. |
| Leere Überschrift 1 vor „Ausgangssituation“ | vorhanden | **Achtung: In genau diesem leeren Absatz steckt der Abschnittswechsel** zwischen Verzeichnissen und Text. Wird er gelöscht, verschwinden die römischen Seitenzahlen. Lösung siehe Punkt 1. |
| Silbentrennung | **aus** | **Nein.** Vorgabe: Blocksatz *mit* Silbentrennung |
| Beschriftungen | Formatvorlage „Beschriftung“ gibt es noch nicht (sie entsteht mit der ersten Beschriftung), Kategorie „Listing“ fehlt | wie im Plan erwartet |

Die Punkte, die nicht zum Plan passen, sind unten als Punkte 6–8 ergänzt.

---

## Vorbereitung

- [x] Datei schließen, eine Sicherungskopie anlegen (z. B. `Projektdokumentation_vor-Schritt1.docx`), dann `Projektdokumentation.docx` öffnen. Hinweis: `Projektdokumentation_v1.1.docx` ist gerade in Word geöffnet. Bitte die Datei ohne Versionsnummer bearbeiten.
- [x] **Start › Absatz › ¶ (Alle anzeigen)** einschalten, damit Umbrüche und Abschnittswechsel sichtbar sind.
- [x] **Ansicht › Navigationsbereich** einschalten. Dort lassen sich die Überschriften schnell anspringen.

---

## 1. Leere Überschrift 1 entschärfen (nicht löschen!)

Am Ende der Seite mit dem Abbildungs- und Tabellenverzeichnis, direkt über „1. Ausgangssituation“, steht eine leere Zeile mit der Formatvorlage „Überschrift 1“. Bei eingeschaltetem ¶ zeigt sie die Markierung `Abschnittsumbruch (Nächste Seite)`.

- [x] Cursor in diese leere Zeile setzen.
- [x] **Start › Formatvorlagen › „Standard“** anklicken. Die Zeile ist danach keine Überschrift mehr, der Abschnittswechsel bleibt erhalten.
- [x] **Nicht** mit Entf oder Rücktaste löschen. Sonst übernimmt der Verzeichnisteil die arabische Seitenzählung des Textteils.

## 2. Überschriften in 3.4 Implementierung

Vorher: 3.4.1 Projekt- und Containeraufbau · 3.4.2 Datenbank, Models, Authentifizierung · 3.4.3 Frontend-Grundgerüst · 3.4.4 Umsetzung Fachfunktionen

- [x] Text von „Projekt- und Containeraufbau“ ersetzen durch: **Grundgerüst (Container, Datenbank, Anmeldung, Frontend)**
- [x] Die Zeilen „Datenbank, Models, Authentifizierung“ und „Frontend-Grundgerüst“ komplett markieren (Dreifachklick) und löschen.
- [x] Text von „Umsetzung Fachfunktionen“ ersetzen durch: **Fahrzeugverwaltung**
- [x] Cursor ans Ende von „Fahrzeugverwaltung“, Enter drücken. Die neue Zeile erhält automatisch „Standard“. Sie über **Start › Formatvorlagen › „Überschrift 3“** zur Überschrift machen und den Text eintragen. So entstehen nacheinander:
  - [x] **Planung von Wartungen, Reparaturen und Prüfterminen**
  - [x] **Werkstatthistorie**
  - [x] **Fahrzeugnutzung**
  - [x] **Fahrzeugübersicht mit Suche und Filtern**

Ergebnis: 3.4.1 Grundgerüst … · 3.4.2 Fahrzeugverwaltung · 3.4.3 Planung von Wartungen, Reparaturen und Prüfterminen · 3.4.4 Werkstatthistorie · 3.4.5 Fahrzeugnutzung · 3.4.6 Fahrzeugübersicht mit Suche und Filtern. Die Nummern setzt Word selbst.

## 3. Überschriften umbenennen

Nur den Text ändern, die Formatvorlage bleibt.

- [x] 3.5 „Test und Fehlerbehebung“ → **Manuelle Prüfung und Fehlerbehebung**
- [x] 3.6 „Bereitstellung und Übergabe“ → **Bereitstellung, Übergabe und Benutzerhinweise**
- [x] 3.7 „Abweichung, Anpassungen und Entscheidungen“ → **Abweichungen, Anpassungen und Entscheidungen** (Tippfehler: Plural)
- [x] 4.2 „Soll-Ist-Vergleich, Qualitätskontrolle“ → **Soll-Ist-Vergleich (zeitlich und inhaltlich), Qualitätskontrolle**

## 4. Seitenränder nicht ändern

- [x] Nur kontrollieren: **Layout › Seitenränder › Benutzerdefinierte Seitenränder** zeigt oben 2,5 cm, unten 2,0 cm, links 2,5 cm, rechts 2,5 cm. Das entspricht der IHK-Vorgabe. Nichts ändern.

## 5. Neu anlegen: Listing, Verzeichnisse, Quellenverzeichnis, Anhang

### 5a. Überschriften für Abbildungs- und Tabellenverzeichnis (fehlen bisher)

- [x] Cursor an den Anfang der Zeile „Es konnten keine Einträge für ein Abbildungsverzeichnis gefunden werden.“ (die erste der beiden), Enter, in die neue leere Zeile darüber **Abbildungsverzeichnis** schreiben und die Formatvorlage **„Inhaltsverzeichnisüberschrift“** zuweisen (dieselbe wie bei „Inhaltsverzeichnis“, sie erscheint nicht im Inhaltsverzeichnis).
- [x] Genauso vor die zweite Zeile die Überschrift **Tabellenverzeichnis** setzen.
- [x] Dass in beiden Feldern „… Abbildungsverzeichnis …“ steht, ist nur der Platzhalter. Er ändert sich beim Aktualisieren.

### 5b. Listingverzeichnis

**Worum es geht:** Ein *Listing* ist ein kurzer Ausschnitt aus dem Quellcode, der in der Doku abgedruckt wird, z. B. die Funktion `check_bookable()`. Wie jede Abbildung („Abbildung 3: …“) und jede Tabelle („Tabelle 2: …“) bekommt auch jeder Codeausschnitt eine nummerierte Unterschrift, z. B. „Listing 1: Prüfung der Buchbarkeit, `usage/rules.py`“. Das **Listingverzeichnis** listet alle diese Codeausschnitte mit Seitenzahl auf. Es funktioniert genau wie das Abbildungsverzeichnis, nur für Code.

**Warum es in Word umständlich ist:** Word kennt von sich aus nur die Beschriftungsarten „Abbildung“, „Tabelle“ und „Formel“. Die Art „Listing“ muss man einmal selbst anlegen. Außerdem heißt der Menüpunkt für *jedes* solche Verzeichnis „Abbildungsverzeichnis einfügen“, auch wenn ein Listingverzeichnis gemeint ist.

**Schritt 1: Beschriftungsart „Listing“ anlegen** (einmalig)

- [x] **Verweise › Beschriftung einfügen** anklicken. Ein kleines Fenster „Beschriftung“ öffnet sich.
- [x] Auf **Neue Bezeichnung…** klicken, `Listing` eintippen, **OK**. Im Feld „Bezeichnung“ steht jetzt „Listing“.
- [x] Auf **Nummerierung…** klicken und prüfen, dass **„Kapitelnummer einbeziehen“ kein Häkchen** hat (sonst hieße es „Listing 3-1“ statt „Listing 1“). **OK**.
- [x] Im Feld „Bezeichnung“ nacheinander „Abbildung“ und „Tabelle“ auswählen und dort genauso unter **Nummerierung…** prüfen, dass das Häkchen fehlt.
- [x] Fenster mit **Schließen** verlassen, **nicht** mit OK, sonst fügt Word schon eine Beschriftung ein. Word kennt „Listing“ jetzt trotzdem.

**Schritt 2: Überschrift setzen**

- [x] Unter dem Tabellenverzeichnis eine neue Zeile anlegen, **Listingverzeichnis** schreiben und die Formatvorlage **„Inhaltsverzeichnisüberschrift“** zuweisen (dieselbe wie bei „Inhaltsverzeichnis“).

**Schritt 3: Verzeichnis einfügen**

- [x] Cursor in die leere Zeile unter dieser Überschrift setzen (bei Bedarf mit Enter eine Zeile anlegen und ihr „Standard“ zuweisen).
- [x] **Verweise › Abbildungsverzeichnis einfügen** anklicken. Trotz des Namens ist das der richtige Menüpunkt.
- [x] Im Fenster unten bei **Beschriftungskategorie** „Abbildung“ auf **„Listing“** umstellen. Das ist die einzige nötige Änderung.
- [x] Kontrollieren: „Seitenzahlen anzeigen“ und „Seitenzahlen rechtsbündig“ haben ein Häkchen, Format „Von Vorlage“. **OK**.
- [x] Word schreibt „Es konnten keine Einträge für ein Abbildungsverzeichnis gefunden werden.“ **Das ist richtig**, denn es gibt noch keinen Codeausschnitt. Der Platzhaltertext sagt immer „Abbildungsverzeichnis“, egal welche Kategorie.

**Falls „Listing“ in Schritt 3 nicht zur Auswahl steht:** An beliebiger Stelle eine leere Zeile anlegen, **Verweise › Beschriftung einfügen**, Bezeichnung „Listing“, **OK**. Dann Schritt 3 wiederholen und die Test-Beschriftung „Listing 1“ danach wieder löschen.

**Wie es später weitergeht (ab Schritt 10):** Unter jeden Codeausschnitt kommt über **Verweise › Beschriftung einfügen** mit der Bezeichnung „Listing“ eine Unterschrift. Word nummeriert automatisch. Nach **Strg+A, F9** füllt sich das Listingverzeichnis von selbst.

### 5c. Abkürzungsverzeichnis

- [x] Unter dem Listingverzeichnis eine Überschrift **Abkürzungsverzeichnis** (Formatvorlage „Inhaltsverzeichnisüberschrift“) anlegen.
- [x] Darunter eine Tabelle mit 2 Spalten (Abkürzung | Bedeutung) einfügen, ohne Rahmenlinien (**Tabellenentwurf › Rahmen › Kein Rahmen**), linke Spalte ca. 3 cm. Die Einträge kommen erst in den späteren Schritten dazu, die Tabelle bleibt also vorerst leer.
- [ ] Für später: Die Tabelle alphabetisch sortieren, sobald Einträge darin stehen. Dazu den Cursor in die Tabelle setzen. Rechts neben „Tabellenentwurf“ erscheint dann ein zweiter Reiter **„Layout“**, der nur bei Tabellen sichtbar ist. Er ist nicht derselbe wie der normale Reiter „Layout“ weiter links. Dort ganz rechts in der Gruppe „Daten“ auf **Sortieren** klicken, „Sortieren nach: Spalte 1“, „Aufsteigend“, **OK**. Hat die Tabelle eine Kopfzeile (Abkürzung | Bedeutung), unten „Überschrift: Ja“ wählen, damit sie oben bleibt.
- [x] Alle vier Verzeichnisse stehen untereinander **vor** dem Abschnittswechsel aus Punkt 1, damit sie römisch nummeriert werden. Ein Seitenumbruch (Strg+Enter) kommt nur dazwischen, wenn ein Verzeichnis nicht mehr auf die Seite passt.

### 5d. Quellenverzeichnis (nach Kapitel 4)

- [x] Cursor ans Ende von „4.3 Fazit und Ausblick“, Enter, **Strg+Enter** (neue Seite).
- [x] Zeile **Quellenverzeichnis** schreiben, Formatvorlage **„Überschrift 1“**.
- [x] Die automatische Nummer „5.“ entfernen: Cursor direkt hinter die Nummer setzen (vor das „Q“) und **einmal die Rücktaste** drücken, oder **Start › Absatz › Nummerierung › Ohne**. Die Überschrift bleibt „Überschrift 1“ und erscheint damit im Inhaltsverzeichnis.

### 5e. Anhang mit A1–A20

Jeder Anhang enthält genau ein Dokument und hat eine eigene Überschrift. Deshalb sind es 20 statt 13 Anhänge.

- [x] Nach dem Quellenverzeichnis: Enter, **Strg+Enter**, Zeile **Anhang**, Formatvorlage „Überschrift 1“, Nummer wie in 5d entfernen.
- [x] Darunter zwanzig Zeilen mit Formatvorlage **„Überschrift 2“**, jeweils die automatische Nummer entfernen (wie in 5d) und den Text von Hand mit „A“-Nummer schreiben.

**Falls du schon die alten Überschriften A1–A7 angelegt hast:** Die einfachste Lösung ist, den Text der vorhandenen Zeilen zu überschreiben und die fehlenden Zeilen zu ergänzen. Für eine neue Zeile den Cursor ans Ende einer Anhang-Überschrift setzen, Enter drücken, Formatvorlage „Überschrift 2“ zuweisen und die Nummer entfernen. Alternativ den Text einer vorhandenen Überschrift-Zeile kopieren, dann sind Formatvorlage und fehlende Nummer schon richtig. Am Ende muss die Liste so aussehen:

  - [x] A1 Lastenheft (Auszug)
  - [x] A2 Pflichtenheft (Auszug)
  - [x] A3 Projektstrukturplan
  - [x] A4 Gantt-Diagramm
  - [x] A5 Wirtschaftlichkeitsrechnung
  - [x] A6 Use-Case-Diagramm
  - [x] A7 Nutzwertanalyse der Technologien
  - [x] A8 ER-Diagramm
  - [x] A9 Klassendiagramm
  - [x] A10 Aktivitätsdiagramm Werkstattbesuch abschließen
  - [x] A11 Zustandsdiagramm Termin
  - [x] A12 Sequenzdiagramm Anmeldung
  - [x] A13 Sequenzdiagramm Buchung anlegen
  - [x] A14 Oberflächenentwürfe
  - [x] A15 Screenshots der Anwendung
  - [x] A16 Auszüge aus dem Quellcode
  - [x] A17 Testfälle und Testprotokoll
  - [x] A18 Abnahmeprotokoll
  - [x] A19 Einrichtungshinweise
  - [x] A20 Benutzerhinweise
- [x] Zwischen „A“-Nummer und Titel einen Tabulator oder zwei Leerzeichen setzen, aber überall gleich.
- [x] Prüfen: Das Inhaltsverzeichnis nimmt Ebenen 1–3 auf, „Anhang“ und A1–A20 erscheinen also automatisch. Damit ist die Vorgabe „Inhaltsverzeichnis einschließlich Anlagen“ erfüllt.

## 6. Abschnitte und Seitenzahlen für Deckblatt und Inhaltsverzeichnis (zusätzlich gefunden)

Ziel: Deckblatt und Inhaltsverzeichnis ohne Seitenzahl, Abbildungs-, Tabellen-, Listing- und Abkürzungsverzeichnis mit römischen Seitenzahlen, der Text ab Kapitel 1 mit arabischen Seitenzahlen ab 1. Die Reihenfolge der Schritte ist wichtig.

- [x] **Umbruch nach dem Deckblatt:** Cursor hinter „49090 Osnabrück“ › **Layout › Umbrüche › Abschnittsumbrüche › Nächste Seite**. Das Inhaltsverzeichnis beginnt jetzt sicher auf einer eigenen Seite.
- [x] **Umbruch nach dem Inhaltsverzeichnis:** Unter dem Inhaltsverzeichnis steht eine Zeile `Seitenumbruch`. Diese Markierung markieren und löschen, an derselben Stelle **Layout › Umbrüche › Abschnittsumbrüche › Nächste Seite** einfügen.
  Danach gibt es vier Abschnitte: 1 Deckblatt · 2 Inhaltsverzeichnis · 3 übrige Verzeichnisse · 4 Text und Anhang.
- [x] **Abschnitt 3 (Seite „Abbildungsverzeichnis“):** in die Fußzeile doppelklicken › Registerkarte **Kopf- und Fußzeile**:
  - [x] Häkchen **„Erste Seite anders“ entfernen** (wurde beim Einfügen des Umbruchs mitkopiert).
  - [x] **„Mit vorheriger verknüpfen“ ausschalten** (Fußzeile).
- [x] **Abschnitt 2 (Seite „Inhaltsverzeichnis“):** in die Fußzeile doppelklicken:
  - [x] Häkchen **„Erste Seite anders“ entfernen**, damit die Kopfzeile mit Titel und Logo auch hier steht.
  - [x] Die **Seitenzahl in der Fußzeile löschen**. Erst jetzt, nachdem Abschnitt 3 entkoppelt ist, sonst verschwindet sie überall.
- [x] **Seitenzahlen formatieren** (**Kopf- und Fußzeile › Seitenzahl › Seitenzahlen formatieren…**):
  - [x] Abschnitt 2: Format „I, II, III …“, **Fortsetzen vom vorherigen Abschnitt**
  - [x] Abschnitt 3: Format „I, II, III …“, **Fortsetzen vom vorherigen Abschnitt** (die erste Verzeichnisseite trägt dann „III“)
  - [x] Abschnitt 4: Format „1, 2, 3 …“, **Beginnen bei 1** (ist schon so, nur kontrollieren)
  - [x] In allen drei Dialogen ist **„Kapitelnummer einbeziehen“ aus**.
- [x] Kontrolle: Deckblatt ohne Kopf- und Fußzeile, Inhaltsverzeichnis mit Kopfzeile, aber ohne Seitenzahl, erste Verzeichnisseite „III“, Kapitel 1 beginnt mit „1“.

## 7. Deckblatt: Autor ergänzen (zusätzlich gefunden)

- [x] Erledigt: Auf dem Deckblatt steht „Prüfungsbewerber: Gruppe 4“. Der Platzhalter „Gruppe 4“ statt eines echten Namens ist bewusst so gewählt, auch in der Fußzeile.
- [ ] Optional: **Projektzeitraum: 09.11.2026 – 11.12.2026**.
- [ ] Kontrollieren, dass das Deckblatt danach noch auf eine Seite passt. Sonst leere Zeilen weiter unten entfernen.

## 8. Silbentrennung einschalten (zusätzlich gefunden)

- [x] **Layout › Silbentrennung › Automatisch**. Gilt für das ganze Dokument.
- [x] Optional: **Layout › Silbentrennung › Silbentrennungsoptionen** › „Wörter in Großbuchstaben trennen“ ausschalten. Begriffe wie *PostgreSQL* oder *REST* werden dann nicht getrennt.

## 9. Überschriften-Formatvorlagen: Schriftart prüfen

- [x] Rechtsklick auf **„Überschrift 1“** im Formatvorlagen-Katalog › **Ändern…**. Schriftart muss **Arial** zeigen (ist der Fall, sie erbt sie von „Standard“). Genauso für Überschrift 2 und 3 sowie „Inhaltsverzeichnisüberschrift“ prüfen. **Es ist keine Änderung nötig.**
- [x] Optional, nur wenn gewünscht: Die blaue Schriftfarbe der Überschriften ist erlaubt. Wer es schlichter möchte, stellt im selben Dialog die Farbe auf „Automatisch“.
- [ ] Hinweis für später: Die Formatvorlage **„Beschriftung“** legt Word mit der ersten Beschriftung an (Schritt 3). Dann prüfen, ob sie Arial verwendet (Standard: Arial 9 pt, kursiv). Das genügt.

## 10. Verzeichnisse aktualisieren

- [x] **Strg+A**, dann **F9**. Bei der Rückfrage zum Inhaltsverzeichnis **„Gesamtes Verzeichnis aktualisieren“** wählen. Die Rückfrage kommt für jedes Verzeichnis einmal.
- [x] Danach **Strg+Pos1**, damit die Markierung verschwindet.
- [x] Datei speichern.

---

## Endkontrolle für diesen Schritt

- [ ] Das Inhaltsverzeichnis zeigt genau die Zielgliederung aus Teil B des Dokumentationsplans: Kapitel 1–4 mit 3.4.1–3.4.6, danach ohne Nummer „Quellenverzeichnis“, „Anhang“, A1–A20.
- [ ] Im Inhaltsverzeichnis steht keine leere Zeile und kein „1.“ ohne Text.
- [ ] Unter dem Inhaltsverzeichnis folgen Abbildungs-, Tabellen-, Listing- und Abkürzungsverzeichnis, jedes mit Überschrift.
- [ ] Die Seitenzahlen erscheinen wie in Punkt 6 beschrieben und nirgends als „1-1“ oder „I-1“.
- [ ] Die Silbentrennung ist aktiv. Testweise einen langen Absatz einfügen und wieder löschen.

---

## Prüfung vom 16.12.2026 (Datei gelesen, nicht verändert)

**In Ordnung:** Gliederung und Inhaltsverzeichnis (Kapitel 1–4, 3.4.1–3.4.6, Quellenverzeichnis und Anhang ohne Nummer, A1–A20 einheitlich mit zwei Leerzeichen), keine leere Überschrift mehr, Abschnittswechsel vor Kapitel 1 erhalten, vier Verzeichnisse mit Überschrift, Listingverzeichnis mit Kategorie „Listing“, Abkürzungstabelle ohne Rahmen (linke Spalte 3 cm), Silbentrennung automatisch (Großbuchstaben aus), Deckblatt ohne Kopf- und Fußzeile, Fußzeile der Inhaltsverzeichnisseite ohne Seitenzahl, Kapitel 1 beginnt bei Seite 1, nirgends „1-1“.

**Noch zu tun:**

- [x] **Umbruch nach dem Deckblatt fehlt.** In der Datei steht zwischen „49090 Osnabrück“ und „Inhaltsverzeichnis“ weder ein Seiten- noch ein Abschnittsumbruch. Deckblatt und Inhaltsverzeichnis liegen damit im selben Abschnitt, und das Inhaltsverzeichnis beginnt nur dann auf einer neuen Seite, wenn das Deckblatt zufällig voll ist. Lösung: Cursor hinter „49090 Osnabrück“, **Strg+Enter**. Ein einfacher Seitenumbruch genügt, weil der Abschnitt schon „Erste Seite anders“ hat: Das Deckblatt bleibt ohne Kopf- und Fußzeile, die Inhaltsverzeichnisseite bekommt die Kopfzeile und eine Fußzeile ohne Seitenzahl.
- [x] **Verzeichnisse beginnen bei „I“ statt „III“.** Auf der Seite „Abbildungsverzeichnis“ in die Fußzeile doppelklicken › **Seitenzahl › Seitenzahlen formatieren…** › **Fortsetzen vom vorherigen Abschnitt** statt „Beginnen bei I“.
- [x] **Anhang hat eigene Seitenzählung (i, ii, …).** Vor „Anhang“ steht ein Abschnittsumbruch mit Format „i, ii, iii“ und Neubeginn bei i. Das stand nicht in der Anleitung. Wenn das nicht gewollt ist: auf einer Anhangseite in die Fußzeile doppelklicken › **Seitenzahlen formatieren…** › Format „1, 2, 3 …“, **Fortsetzen vom vorherigen Abschnitt**. Wenn es gewollt ist (der Anhang zählt sichtbar nicht zu den 15 Seiten), so lassen.
- [x] Optional: Das Listingverzeichnis ist ohne Hyperlinks eingefügt (Feld `TOC \c "Listing"`, bei den anderen beiden steht zusätzlich `\h \z`). Cursor in das Listingverzeichnis › **Verweise › Abbildungsverzeichnis einfügen** › Häkchen bei **„Hyperlinks anstelle von Seitenzahlen verwenden“** › Kategorie „Listing“ › **OK** › Rückfrage „ersetzen“ mit **Ja**.
- [x] Danach **Strg+A, F9**, speichern.

**Nachprüfung (Stand der Datei 16.12.2026, 19:11 Uhr):** Die Datei hat fünf Abschnitte: 1 Deckblatt (ohne Kopf- und Fußzeile) · 2 Inhaltsverzeichnis (Kopfzeile, Fußzeile ohne Seitenzahl) · 3 übrige Verzeichnisse (römisch ab IV, bewusst gesetzt) · 4 Text (arabisch ab 1) · 5 Anhang (eigene Zählung i, ii …, bewusst gewählt, damit sich der Anhang vom Inhalt abhebt). Schritt 1 ist damit abgeschlossen.

Nachtrag (19:15 Uhr): Abschnitt 3 steht jetzt auf „Fortsetzen vom vorherigen Abschnitt“. Abschnitt 2 (Inhaltsverzeichnis) beginnt aber noch neu bei I, deshalb zählt Word das Deckblatt nicht mit:

- [x] Vom Autor geprüft, die Zählung passt so und bleibt unverändert. Ursprünglicher Vorschlag: Auf der Seite „Inhaltsverzeichnis“ in die Fußzeile doppelklicken › **Kopf- und Fußzeile › Seitenzahl › Seitenzahlen formatieren…** › **Fortsetzen vom vorherigen Abschnitt** › **OK**. Die Fußzeile bleibt dabei ohne Seitenzahl, es ändert sich nur die Zählung. Danach **Strg+A, F9**, speichern.
