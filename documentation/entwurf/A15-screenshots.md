# A15 Screenshots der Anwendung

<!-- Schritt 8 des Dokumentationsplans. Verweis aus Kapitel 3.3.4 und aus 3.4.2–3.4.6 (Schritte 10 und 11),
     A2 Abschnitt 6, später A20 (Benutzerhinweise, Schritt 13).
     Die Screenshots zeigen die FERTIGE Anwendung, nicht den Entwurf. Ausgewählt sind Ansichten, die es im Entwurf
     (A14) nicht gibt oder die eine Regel aus Kapitel 3.3 sichtbar machen; eine bloße Wiederholung der Entwürfe
     kostet nur Seiten. Umfang: 6 Screenshots, je zwei auf einer Seite → 3 Seiten.

     Aufnahme (17.12.2026, von Claude): eigene, frische Compose-Instanz (`docker compose -p fleetview-screens`) mit
     DJANGO_SEED_DEMO=true, Beispieldaten also relativ zum Aufnahmetag. Edge headless, gesteuert über das
     DevTools-Protokoll, Fenster 1440 × 900 px (Belegungsplan 1920 × 1080 px, damit der ganze Monat sichtbar ist;
     Werkstatt-Panel 1440 × 1000 px), doppelte Pixeldichte wie die Entwürfe. Konten: j.hoffmann (Mitarbeiter),
     m.becker (Fuhrparkleitung). Anmeldung auf die Karte zugeschnitten. Nichts gespeichert: Buchung und Fahrzeug
     wurden nicht abgeschickt, der Werkstattbesuch nicht abgeschlossen.
     Ablage: documentation/screenshots/A15-<nr>-<name>.png.
     Pixelgrößen: 1 = 1080 × 1060, 2 = 3840 × 2160, 3–5 = 2880 × 1800, 6 = 2880 × 2000.
     Auffällig beim Aufnehmen (betrifft nicht die Doku): Im Werkstatt-Panel zeigen die Kostenfelder „149,5“ statt
     „149,50“ (Zahlenfeld ohne feste Nachkommastellen); die Summe darunter ist korrekt formatiert. -->

Die Screenshots zeigen die fertige Anwendung im Stand der Abnahme mit den Beispieldaten (siehe Kapitel 3.3.4). Ausgewählt sind Ansichten, die über die Entwürfe in Anhang A14 hinausgehen oder eine Regel aus Kapitel 3.3 sichtbar machen, etwa die eingeschränkte Sicht eines Mitarbeiters im Belegungsplan und die Meldungen bei unzulässigen Eingaben. Namen und Fahrzeugdaten sind Beispieldaten.

| Nr. | Datei | Rolle | Ansicht und Zustand | Beschriftung | Seite |
|---|---|---|---|---|---|
| 1 | `A15-1-anmeldung.png` | – | Anmeldeseite `/login`, Formular leer | Anmeldeseite | 1 |
| 2 | `A15-2-belegung-mitarbeiter.png` | Mitarbeiter | Belegungsplan `/belegung`, Dezember 2026; eigene Buchung mit Zweck (OS-ST 102), fremde nur als „belegt“, Werkstattaufenthalt OS-ST 104 | Belegungsplan aus Sicht eines Mitarbeiters | 1 |
| 3 | `A15-3-buchung-ueberschneidung.png` | Mitarbeiter | Buchungsformular im Belegungsplan mit einem Zeitraum, der eine vorhandene Buchung überschneidet; OS-ST 101 vom 22. bis 24.12.; Hinweis „Schon gebucht …“ mit Vorschlag eines gleich langen freien Zeitfensters (Vorprüfung im Frontend, das Backend prüft beim Speichern erneut) | Buchungsformular mit Hinweis auf eine Überschneidung | 2 |
| 4 | `A15-4-fahrzeugliste-filter.png` | Fuhrparkleitung | Fahrzeugliste `/fahrzeuge` mit Statusfilter „Verfügbar“ (10 von 14 Fahrzeugen), Spalte „Nächster Termin“ mit Fälligkeit nach Datum und km | Fahrzeugliste mit Statusfilter | 2 |
| 5 | `A15-5-fahrzeugformular-fehler.png` | Fuhrparkleitung | Fahrzeugformular `/fahrzeuge/neu` mit schon vergebenem Kennzeichen (OS-ST 104) und FIN mit unzulässigem Buchstaben O; Meldungen an beiden Feldern | Fahrzeugformular mit Prüfung von FIN und Kennzeichen | 3 |
| 6 | `A15-6-werkstatt-abschliessen.png` | Fuhrparkleitung | Fahrzeugdetail mit offenem Werkstatt-Panel, OS-ST 104: drei Positionen, Summe 596,80 €, HU angehakt mit angezeigtem Folgetermin | Werkstattbesuch abschließen mit Vorschau des Folgetermins | 3 |

<!-- Die Tabelle ist die Bildliste und wird NICHT nach Word übertragen. In Word stehen unter der Überschrift nur
     der Absatz oben und die Bilder mit ihrer Beschriftung. Werden in Schritt 10/11 weitere Screenshots im Text
     gebraucht, hier ergänzen statt neue Anhänge anzulegen; dabei das Seitenbudget im Blick behalten. -->

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 8 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt8-word.docx`). Breiten wie in der Anleitung, Seitenwechsel über „Seitenumbruch oberhalb“ bei Bild 3 und 5. A15 steht auf Seite xxiv–xxvi (Abbildung 17–22). Komprimieren war nicht nötig (PDF 2,1 MB).

- [x] **Screenshots aufnehmen:** erledigt, die sechs Bilder liegen in `documentation/screenshots/`.
- [x] **Text:** Unter die Überschrift „A15 Screenshots der Anwendung“ nur den ersten Absatz einfügen, Formatvorlage „Standard“, **8 pt** wie in A14.
- [x] **Bilder einfügen** wie in A14 (**Einfügen › Bilder › Dieses Gerät**, Seitenverhältnis gesperrt, zentriert, dünner grauer Rahmen ¼ pt), je zwei Bilder pro Seite, danach **Layout › Umbrüche › Seite**:
  - Seite 1: Bild 1 (Anmeldung) mit **Breite 6 cm** (Höhe rund 5,9 cm), Bild 2 (Belegungsplan) mit **Breite 16 cm** (Höhe 9 cm). Der Belegungsplan ist breiter aufgenommen, damit der ganze Monat zu sehen ist; schmaler würde die Schrift zu klein.
  - Seite 2: Bild 3 und 4 mit **Breite 12,5 cm** (Höhe je rund 7,8 cm).
  - Seite 3: Bild 5 (7,8 cm hoch) und Bild 6 (8,7 cm hoch) mit **Breite 12,5 cm**.
- [x] **Beschriftungen:** Unter jedem Bild **Verweise › Beschriftung einfügen**, „Abbildung“, „Unter dem ausgewählten Element“, Text aus Spalte „Beschriftung“.
- [x] (nicht nötig, PDF 2,1 MB) **Komprimieren** wie in A14 (**Bilder komprimieren**, 220 ppi, für alle Bilder).
- [ ] **Querverweise:** Kapitel 3.4.2–3.4.6 (Schritte 10 und 11) verweisen auf einzelne Abbildungen dieses Anhangs. Die Nummern stehen erst nach dem Einfügen fest; in der Endkontrolle (Schritt 15) prüfen.
