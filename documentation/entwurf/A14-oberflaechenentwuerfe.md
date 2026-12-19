# A14 Oberflächenentwürfe

<!-- Schritt 8 des Dokumentationsplans. Verweis aus Kapitel 3.3.4 (und A2, Abschnitt 6; A3, Arbeitspaket 2.3).
     Quelle der Bilder: fleetview/docs/design/*.png (Export aus „Fuhrparkverwaltung – UI-Entwurf.html“,
     2880 px breit = Bildschirm 1440 px bei doppelter Pixeldichte).
     Umfang: 7 Seitenentwürfe, je zwei auf einer Seite → 4 Seiten. Die drei Komponentenbilder (Navbar, Seitenleiste,
     Kontomenü) sind nicht aufgenommen; Kopfleiste und Seitenleiste sind auf jedem Seitenentwurf zu sehen.
     Seitenbudget Anhang (höchstens 30 Seiten) ist knapp: Wird es eng, „Einstellungen“ weglassen (dann 3 Seiten). -->

Die Entwürfe entstanden in der Entwurfsphase (Arbeitspaket 2.3) als klickbarer HTML-Entwurf mit Beispieldaten und legten Aufbau, Texte und Farben der Seiten fest (siehe Kapitel 3.3.4). Nach der Änderung der Anforderungen (Pflichtenheft 1.1) wurden sie um die neuen Funktionen wie Belegungsplan und Selbstbuchung ergänzt. Abweichungen der fertigen Anwendung sind in Anhang A15 und Kapitel 3.7 beschrieben. Die Beispieldaten (Namen, Kennzeichen, Kosten) sind erfunden.

| Nr. | Datei in `fleetview/docs/design/` | Beschriftung | Seite |
|---|---|---|---|
| 1 | `Übersicht (Dashboard).png` | Entwurf Übersicht der Fuhrparkleitung mit Kennzahlen, fälligen Terminen und laufenden Fahrten | 1 |
| 2 | `Fahrzeuge – Liste mit Filter.png` | Entwurf Fahrzeugliste mit Suche und Filtern | 1 |
| 3 | `Fahrzeugdetail OS-ST 104 + Werkstatt-Panel.png` | Entwurf Fahrzeugdetail mit geöffnetem Werkstatt-Panel | 2 |
| 4 | `Belegungsplan (interaktiv).png` | Entwurf Belegungsplan mit Detailpanel und Tagesansicht | 2 |
| 5 | `Meine Buchungen (Mitarbeiter-Sicht).png` | Entwurf Meine Buchungen aus Sicht eines Mitarbeiters | 3 |
| 6 | `Wartung & Termine.png` | Entwurf Wartung & Termine mit Gruppen nach Fälligkeit | 3 |
| 7 | `Einstellungen (Stammdaten).png` | Entwurf Einstellungen mit den Stammdaten | 4 |

<!-- Die Tabelle oben ist nur die Bildliste für dich und wird NICHT nach Word übertragen.
     In Word steht unter der Überschrift nur der Absatz oben, danach die Bilder mit ihrer Beschriftung. -->

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 8 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt8-word.docx`). Abweichend von der Anleitung: Bild 1 und 2 sind **10,5 cm** breit, weil sie schon bei 12 cm nicht zusammen mit Überschrift und Absatz auf die erste Seite passten; Bild 3–7 sind 12,5 cm breit. Die Bilder 3, 5 und 7 haben „Seitenumbruch oberhalb“ statt eines manuellen Umbruchs. A14 steht auf Seite xx–xxiii (Abbildung 10–16). Komprimieren war nicht nötig: das PDF des ganzen Dokuments ist 2,1 MB groß.

- [x] **Text:** Unter die Überschrift „A14 Oberflächenentwürfe“ nur den ersten Absatz (ab „Die Entwürfe entstanden …“) einfügen, Formatvorlage „Standard“, wie in A5/A7 in **8 pt**, damit auf der ersten Seite zwei Bilder Platz haben. Die Bildliste nicht übertragen.
- [x] **Bilder einfügen:** Für jedes Bild **Einfügen › Bilder › Dieses Gerät** › Datei aus `fleetview/docs/design/`. Breite **12,5 cm**, Seitenverhältnis gesperrt, zentriert, Textumbruch „Mit Text in Zeile“. Die Höhen liegen dann zwischen 8,3 cm (Fahrzeugdetail) und 11,5 cm (Belegungsplan), sodass je zwei Bilder auf eine Seite passen (Seite 1: Bild 1 + 2 mit zusammen rund 20,6 cm ist am knappsten; passt es nicht, beide auf **12 cm** Breite setzen).
- [x] **Rahmen:** Die Entwürfe haben einen hellen Hintergrund. Damit sie sich vom Papier abheben, jedem Bild einen dünnen Rahmen geben: Bild markieren › **Bildformat › Bildrahmen**, Farbe Grau (z. B. „Weiß, Hintergrund 1, dunkler 25 %“), **Stärke ¼ pt**.
- [x] **Beschriftungen:** Unter jedem Bild **Verweise › Beschriftung einfügen**, „Abbildung“, „Unter dem ausgewählten Element“, Text aus Spalte „Beschriftung“. Damit erscheinen die Entwürfe einzeln im Abbildungsverzeichnis.
- [x] **Seitenumbrüche:** Nach Bild 2, 4 und 6 jeweils **Layout › Umbrüche › Seite**. Prüfen, dass keine Beschriftung von ihrem Bild getrennt auf die nächste Seite rutscht (sonst Bildabsatz › **Absatz › Zeilen- und Seitenumbruch › „Nicht vom nächsten Absatz trennen“**).
- [x] **Bildgröße der Datei:** (nicht nötig, PDF 2,1 MB) Die PNGs sind zusammen rund 4,1 MB groß. Damit das PDF unter 5 MB bleibt, nach dem Einfügen **Bildformat › Bilder komprimieren**, Haken bei „Nur für dieses Bild“ **entfernen**, Auflösung **„Druck (220 ppi)“**. Die endgültige Prüfung der PDF-Größe folgt in Schritt 15.
