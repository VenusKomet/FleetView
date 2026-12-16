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

- [ ] Datei schließen, eine Sicherungskopie anlegen (z. B. `Projektdokumentation_vor-Schritt1.docx`), dann `Projektdokumentation.docx` öffnen. Hinweis: `Projektdokumentation_v1.1.docx` ist gerade in Word geöffnet. Bitte die Datei ohne Versionsnummer bearbeiten.
- [ ] **Start › Absatz › ¶ (Alle anzeigen)** einschalten, damit Umbrüche und Abschnittswechsel sichtbar sind.
- [ ] **Ansicht › Navigationsbereich** einschalten. Dort lassen sich die Überschriften schnell anspringen.

---

## 1. Leere Überschrift 1 entschärfen (nicht löschen!)

Am Ende der Seite mit dem Abbildungs- und Tabellenverzeichnis, direkt über „1. Ausgangssituation“, steht eine leere Zeile mit der Formatvorlage „Überschrift 1“. Bei eingeschaltetem ¶ zeigt sie die Markierung `Abschnittsumbruch (Nächste Seite)`.

- [ ] Cursor in diese leere Zeile setzen.
- [ ] **Start › Formatvorlagen › „Standard“** anklicken. Die Zeile ist danach keine Überschrift mehr, der Abschnittswechsel bleibt erhalten.
- [ ] **Nicht** mit Entf oder Rücktaste löschen. Sonst übernimmt der Verzeichnisteil die arabische Seitenzählung des Textteils.

## 2. Überschriften in 3.4 Implementierung

Vorher: 3.4.1 Projekt- und Containeraufbau · 3.4.2 Datenbank, Models, Authentifizierung · 3.4.3 Frontend-Grundgerüst · 3.4.4 Umsetzung Fachfunktionen

- [ ] Text von „Projekt- und Containeraufbau“ ersetzen durch: **Grundgerüst (Container, Datenbank, Anmeldung, Frontend)**
- [ ] Die Zeilen „Datenbank, Models, Authentifizierung“ und „Frontend-Grundgerüst“ komplett markieren (Dreifachklick) und löschen.
- [ ] Text von „Umsetzung Fachfunktionen“ ersetzen durch: **Fahrzeugverwaltung**
- [ ] Cursor ans Ende von „Fahrzeugverwaltung“, Enter drücken. Die neue Zeile erhält automatisch „Standard“. Sie über **Start › Formatvorlagen › „Überschrift 3“** zur Überschrift machen und den Text eintragen. So entstehen nacheinander:
  - [ ] **Planung von Wartungen, Reparaturen und Prüfterminen**
  - [ ] **Werkstatthistorie**
  - [ ] **Fahrzeugnutzung**
  - [ ] **Fahrzeugübersicht mit Suche und Filtern**

Ergebnis: 3.4.1 Grundgerüst … · 3.4.2 Fahrzeugverwaltung · 3.4.3 Planung von Wartungen, Reparaturen und Prüfterminen · 3.4.4 Werkstatthistorie · 3.4.5 Fahrzeugnutzung · 3.4.6 Fahrzeugübersicht mit Suche und Filtern. Die Nummern setzt Word selbst.

## 3. Überschriften umbenennen

Nur den Text ändern, die Formatvorlage bleibt.

- [ ] 3.5 „Test und Fehlerbehebung“ → **Manuelle Prüfung und Fehlerbehebung**
- [ ] 3.6 „Bereitstellung und Übergabe“ → **Bereitstellung, Übergabe und Benutzerhinweise**
- [ ] 3.7 „Abweichung, Anpassungen und Entscheidungen“ → **Abweichungen, Anpassungen und Entscheidungen** (Tippfehler: Plural)
- [ ] 4.2 „Soll-Ist-Vergleich, Qualitätskontrolle“ → **Soll-Ist-Vergleich (zeitlich und inhaltlich), Qualitätskontrolle**

## 4. Seitenränder nicht ändern

- [ ] Nur kontrollieren: **Layout › Seitenränder › Benutzerdefinierte Seitenränder** zeigt oben 2,5 cm, unten 2,0 cm, links 2,5 cm, rechts 2,5 cm. Das entspricht der IHK-Vorgabe. Nichts ändern.

## 5. Neu anlegen: Listing, Verzeichnisse, Quellenverzeichnis, Anhang

### 5a. Überschriften für Abbildungs- und Tabellenverzeichnis (fehlen bisher)

- [ ] Cursor an den Anfang der Zeile „Es konnten keine Einträge für ein Abbildungsverzeichnis gefunden werden.“ (die erste der beiden), Enter, in die neue leere Zeile darüber **Abbildungsverzeichnis** schreiben und die Formatvorlage **„Inhaltsverzeichnisüberschrift“** zuweisen (dieselbe wie bei „Inhaltsverzeichnis“, sie erscheint nicht im Inhaltsverzeichnis).
- [ ] Genauso vor die zweite Zeile die Überschrift **Tabellenverzeichnis** setzen.
- [ ] Dass in beiden Feldern „… Abbildungsverzeichnis …“ steht, ist nur der Platzhalter. Er ändert sich beim Aktualisieren.

### 5b. Beschriftungskategorie „Listing“ und Listingverzeichnis

- [ ] **Verweise › Beschriftung einfügen › Neue Bezeichnung…** › `Listing` eingeben › OK. Unter **Nummerierung…** prüfen, dass **„Kapitelnummer einbeziehen“ aus** ist (durchgehende Nummerierung über Text und Anhang). Dialog mit **Schließen** verlassen, es wird noch keine Beschriftung eingefügt.
- [ ] Bei „Abbildung“ und „Tabelle“ im selben Dialog ebenfalls prüfen, dass „Kapitelnummer einbeziehen“ aus ist.
- [ ] Unter dem Tabellenverzeichnis eine neue Zeile, Überschrift **Listingverzeichnis** (Formatvorlage „Inhaltsverzeichnisüberschrift“).
- [ ] Darunter: **Verweise › Abbildungsverzeichnis einfügen** › Beschriftungskategorie **„Listing“** › Format „Von Vorlage“ › Häkchen bei „Seitenzahlen anzeigen“ und „Seitenzahlen rechtsbündig“ › OK. Word meldet, dass keine Einträge gefunden wurden. Das ist richtig, sie kommen ab Schritt 10.
- [ ] Falls „Listing“ in der Auswahlliste fehlt: an beliebiger Stelle eine Test-Beschriftung „Listing 1“ einfügen, das Verzeichnis anlegen und die Test-Beschriftung wieder löschen.

### 5c. Abkürzungsverzeichnis

- [ ] Unter dem Listingverzeichnis eine Überschrift **Abkürzungsverzeichnis** (Formatvorlage „Inhaltsverzeichnisüberschrift“) anlegen.
- [ ] Darunter eine Tabelle mit 2 Spalten (Abkürzung | Bedeutung) einfügen, ohne Rahmenlinien (**Tabellenentwurf › Rahmen › Kein Rahmen**), linke Spalte ca. 3 cm. Die Einträge kommen aus den späteren Schritten (alphabetisch sortieren: **Layout › Sortieren**).
- [ ] Alle vier Verzeichnisse stehen untereinander **vor** dem Abschnittswechsel aus Punkt 1, damit sie römisch nummeriert werden. Ein Seitenumbruch (Strg+Enter) kommt nur dazwischen, wenn ein Verzeichnis nicht mehr auf die Seite passt.

### 5d. Quellenverzeichnis (nach Kapitel 4)

- [ ] Cursor ans Ende von „4.3 Fazit und Ausblick“, Enter, **Strg+Enter** (neue Seite).
- [ ] Zeile **Quellenverzeichnis** schreiben, Formatvorlage **„Überschrift 1“**.
- [ ] Die automatische Nummer „5.“ entfernen: Cursor direkt hinter die Nummer setzen (vor das „Q“) und **einmal die Rücktaste** drücken, oder **Start › Absatz › Nummerierung › Ohne**. Die Überschrift bleibt „Überschrift 1“ und erscheint damit im Inhaltsverzeichnis.

### 5e. Anhang mit A1–A13

- [ ] Nach dem Quellenverzeichnis: Enter, **Strg+Enter**, Zeile **Anhang**, Formatvorlage „Überschrift 1“, Nummer wie in 5d entfernen.
- [ ] Darunter dreizehn Zeilen mit Formatvorlage **„Überschrift 2“**, jeweils die automatische Nummer entfernen (wie in 5d) und den Text von Hand mit „A“-Nummer schreiben:
  - [ ] A1 Lastenheft (Auszug) und Pflichtenheft (Auszug)
  - [ ] A2 Projektstrukturplan und Gantt-Diagramm
  - [ ] A3 Wirtschaftlichkeitsrechnung
  - [ ] A4 Use-Case-Diagramm
  - [ ] A5 Nutzwertanalyse der Technologien
  - [ ] A6 ER-Diagramm und Klassendiagramm
  - [ ] A7 Aktivitätsdiagramm Werkstattbesuch abschließen und Zustandsdiagramm Termin
  - [ ] A8 Sequenzdiagramme Anmeldung und Buchung anlegen
  - [ ] A9 Oberflächenentwürfe und Screenshots
  - [ ] A10 Auszüge aus dem Quellcode
  - [ ] A11 Testfälle und Testprotokoll
  - [ ] A12 Abnahmeprotokoll
  - [ ] A13 Einrichtungs- und Benutzerhinweise
- [ ] Zwischen „A“-Nummer und Titel einen Tabulator oder zwei Leerzeichen setzen, aber überall gleich.
- [ ] Prüfen: Das Inhaltsverzeichnis nimmt Ebenen 1–3 auf, „Anhang“ und A1–A13 erscheinen also automatisch. Damit ist die Vorgabe „Inhaltsverzeichnis einschließlich Anlagen“ erfüllt.

## 6. Abschnitte und Seitenzahlen für Deckblatt und Inhaltsverzeichnis (zusätzlich gefunden)

Ziel: Deckblatt und Inhaltsverzeichnis ohne Seitenzahl, Abbildungs-, Tabellen-, Listing- und Abkürzungsverzeichnis mit römischen Seitenzahlen, der Text ab Kapitel 1 mit arabischen Seitenzahlen ab 1. Die Reihenfolge der Schritte ist wichtig.

- [ ] **Umbruch nach dem Deckblatt:** Cursor hinter „49090 Osnabrück“ › **Layout › Umbrüche › Abschnittsumbrüche › Nächste Seite**. Das Inhaltsverzeichnis beginnt jetzt sicher auf einer eigenen Seite.
- [ ] **Umbruch nach dem Inhaltsverzeichnis:** Unter dem Inhaltsverzeichnis steht eine Zeile `Seitenumbruch`. Diese Markierung markieren und löschen, an derselben Stelle **Layout › Umbrüche › Abschnittsumbrüche › Nächste Seite** einfügen.
  Danach gibt es vier Abschnitte: 1 Deckblatt · 2 Inhaltsverzeichnis · 3 übrige Verzeichnisse · 4 Text und Anhang.
- [ ] **Abschnitt 3 (Seite „Abbildungsverzeichnis“):** in die Fußzeile doppelklicken › Registerkarte **Kopf- und Fußzeile**:
  - [ ] Häkchen **„Erste Seite anders“ entfernen** (wurde beim Einfügen des Umbruchs mitkopiert).
  - [ ] **„Mit vorheriger verknüpfen“ ausschalten** (Fußzeile).
- [ ] **Abschnitt 2 (Seite „Inhaltsverzeichnis“):** in die Fußzeile doppelklicken:
  - [ ] Häkchen **„Erste Seite anders“ entfernen**, damit die Kopfzeile mit Titel und Logo auch hier steht.
  - [ ] Die **Seitenzahl in der Fußzeile löschen**. Erst jetzt, nachdem Abschnitt 3 entkoppelt ist, sonst verschwindet sie überall.
- [ ] **Seitenzahlen formatieren** (**Kopf- und Fußzeile › Seitenzahl › Seitenzahlen formatieren…**):
  - [ ] Abschnitt 2: Format „I, II, III …“, **Fortsetzen vom vorherigen Abschnitt**
  - [ ] Abschnitt 3: Format „I, II, III …“, **Fortsetzen vom vorherigen Abschnitt** (die erste Verzeichnisseite trägt dann „III“)
  - [ ] Abschnitt 4: Format „1, 2, 3 …“, **Beginnen bei 1** (ist schon so, nur kontrollieren)
  - [ ] In allen drei Dialogen ist **„Kapitelnummer einbeziehen“ aus**.
- [ ] Kontrolle: Deckblatt ohne Kopf- und Fußzeile, Inhaltsverzeichnis mit Kopfzeile, aber ohne Seitenzahl, erste Verzeichnisseite „III“, Kapitel 1 beginnt mit „1“.

## 7. Deckblatt: Autor ergänzen (zusätzlich gefunden)

- [ ] Zwischen Titel und „Abgabetermin“ in eine der leeren Zeilen eintragen: **Prüfling:** Vorname Nachname (bei Bedarf in der nächsten Zeile Ausbildungsberuf oder Prüflingsnummer). Gleiche Formatierung wie „Abgabetermin …“.
- [ ] Optional: **Projektzeitraum: 09.11.2026 – 11.12.2026**.
- [ ] Kontrollieren, dass das Deckblatt danach noch auf eine Seite passt. Sonst leere Zeilen weiter unten entfernen.

## 8. Silbentrennung einschalten (zusätzlich gefunden)

- [ ] **Layout › Silbentrennung › Automatisch**. Gilt für das ganze Dokument.
- [ ] Optional: **Layout › Silbentrennung › Silbentrennungsoptionen** › „Wörter in Großbuchstaben trennen“ ausschalten. Begriffe wie *PostgreSQL* oder *REST* werden dann nicht getrennt.

## 9. Überschriften-Formatvorlagen: Schriftart prüfen

- [ ] Rechtsklick auf **„Überschrift 1“** im Formatvorlagen-Katalog › **Ändern…**. Schriftart muss **Arial** zeigen (ist der Fall, sie erbt sie von „Standard“). Genauso für Überschrift 2 und 3 sowie „Inhaltsverzeichnisüberschrift“ prüfen. **Es ist keine Änderung nötig.**
- [ ] Optional, nur wenn gewünscht: Die blaue Schriftfarbe der Überschriften ist erlaubt. Wer es schlichter möchte, stellt im selben Dialog die Farbe auf „Automatisch“.
- [ ] Hinweis für später: Die Formatvorlage **„Beschriftung“** legt Word mit der ersten Beschriftung an (Schritt 3). Dann prüfen, ob sie Arial verwendet (Standard: Arial 9 pt, kursiv). Das genügt.

## 10. Verzeichnisse aktualisieren

- [ ] **Strg+A**, dann **F9**. Bei der Rückfrage zum Inhaltsverzeichnis **„Gesamtes Verzeichnis aktualisieren“** wählen. Die Rückfrage kommt für jedes Verzeichnis einmal.
- [ ] Danach **Strg+Pos1**, damit die Markierung verschwindet.
- [ ] Datei speichern.

---

## Endkontrolle für diesen Schritt

- [ ] Das Inhaltsverzeichnis zeigt genau die Zielgliederung aus Teil B des Dokumentationsplans: Kapitel 1–4 mit 3.4.1–3.4.6, danach ohne Nummer „Quellenverzeichnis“, „Anhang“, A1–A13.
- [ ] Im Inhaltsverzeichnis steht keine leere Zeile und kein „1.“ ohne Text.
- [ ] Unter dem Inhaltsverzeichnis folgen Abbildungs-, Tabellen-, Listing- und Abkürzungsverzeichnis, jedes mit Überschrift.
- [ ] Die Seitenzahlen erscheinen wie in Punkt 6 beschrieben und nirgends als „1-1“ oder „I-1“.
- [ ] Die Silbentrennung ist aktiv. Testweise einen langen Absatz einfügen und wieder löschen.
