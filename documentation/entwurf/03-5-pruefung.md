# 3.5 Manuelle Prüfung und Fehlerbehebung

<!-- Schritt 12 des Dokumentationsplans. Ziel: ~0,75 Seite (rund 400 Wörter), keine Tabelle und keine
     Abbildung im Text; Testfälle, Fehlerliste und Ergebnis stehen in Anhang A17.
     Quellen: entwurf/A17-testprotokoll.md (Prüfung vom 02.12.2026, überarbeitet in diesem Schritt),
     fleetview.backend/usage/{rules,services}.py, fleetview.app/.../booking-editor.ts, Antrag Phase 4,
     A3 (Arbeitspakete 4.1–4.4), Tabelle 1 und A4 (02.12./03.12.2026).

     Fakten, auf die sich der Text stützt:
     - 41 geplante Testfälle (T01–T41), alle bestanden; T42 und T43 kamen während der Prüfung hinzu und sind
       nicht bestanden (F1, F2); dazu Hinweis H1 (T06). Summe 43 / 41 / 2 (Tabelle A17.6).
     - F1: return_booking() kürzt end_at nur bei start_at < jetzt < end_at.
       F2: formErrors in booking-editor.ts wird nur beim Absenden geleert.
       H1: km-Zahl in einer Validierungsmeldung ohne Tausenderpunkt.
     - Entscheidung des Autors (17.12.2026): F1, F2, H1 werden NICHT behoben, sondern als offen dokumentiert.
       Deshalb keine Nachprüfung behaupten. Begründung im Text = Auswirkung laut A17.5 (keine falschen Daten,
       keine Doppelbuchung). Bitte prüfen, ob diese Begründung so stimmt; die Zustimmung des Auftraggebers
       gehört, falls es sie gab, in 4.1 / A18 (Schritt 14), nicht hierher.
     - Keine automatisierten Tests im Repository (kein tests.py mit Inhalt, keine *.spec.ts) → nicht behaupten.
     - Nicht jede Regel aus rules.py hat einen eigenen Testfall → im Text „die Ablehnungsgründe“ nicht als
       vollständig darstellen.

     Bewusst NICHT hier: einzelne Testfälle und Meldungstexte → A17; Rechteprüfung als Konzept → 3.3.5;
     Soll-Ist der Stunden für 4.1–4.4 → 4.2 (Schritt 14); offene Punkte in der Abnahme → 4.1 / A18. -->

Automatisierte Tests waren laut Projektantrag nicht beauftragt (siehe Kapitel 3.1). Die Anwendung wurde deshalb manuell anhand von *Testfällen* geprüft, die vorher aus den Anforderungen des Lastenhefts und aus den Prüfregeln des Backends abgeleitet wurden. Die Testfälle sind nach den drei Prüfschritten des Zeitplans gegliedert: Fahrzeugverwaltung und Fahrzeugzuordnung, Werkstattplanung und Werkstatthistorie sowie Übersicht, Suche, Filter und fehlerhafte Eingaben. Jeder Testfall nennt Vorbedingung, Eingabe und erwartetes Ergebnis, sodass die Prüfung nachvollziehbar und wiederholbar ist (siehe Anhang A17).

Geprüft wurde in der Containerumgebung mit den Beispieldaten, die unmittelbar vorher in einer leeren Datenbank angelegt wurden. Termine und Buchungen liegen darin relativ zum Prüftag, damit Fälligkeiten und laufende Fahrten bei jeder Wiederholung gleich ausfallen. Für jede Rolle wurde mit einem eigenen Konto angemeldet und ihre typischen Abläufe durchgespielt, etwa Buchen, Abholen und Zurückgeben als Mitarbeiter oder das Abschließen eines Werkstattbesuchs mit Folgetermin als Fuhrparkleitung. Zu jedem Formular gehörten gezielte Fehleingaben wie ein vergebenes Kennzeichen, ein sinkender Kilometerstand oder ein Ende vor dem Start. Was die Oberfläche gar nicht erst anbietet, etwa die Buchung eines gesperrten Fahrzeugs, und die Rechte der Rollen wurden zusätzlich direkt an der REST-Schnittstelle geprüft, weil das Backend auch ohne Frontend richtig entscheiden muss.

Alle 41 geplanten Testfälle wurden bestanden. Zwei Auffälligkeiten während der Prüfung führten zu zwei weiteren Testfällen, die nicht bestanden wurden. Holt ein Mitarbeiter ein Fahrzeug vor der gebuchten Uhrzeit ab und gibt es auch davor zurück, bleibt der gesamte gebuchte Zeitraum belegt, weil das Backend das Ende nur bei einer Rückgabe innerhalb des Zeitraums kürzt (Fehler F1). Außerdem bleibt eine Fehlermeldung des Servers im Buchungsformular stehen, nachdem Fahrzeug oder Zeitraum geändert wurden (Fehler F2). Hinzu kommt ein Hinweis zur Darstellung: In einer Meldung fehlt beim Kilometerstand der Tausenderpunkt (H1).

Für alle drei Befunde sind Ursache und Lösungsweg festgehalten. In Absprache mit der Logistik werden sie erst nach Projektende behoben, denn keiner führt zu falschen Daten oder lässt eine Doppelbuchung zu. Bei F1 steht ein Fahrzeug im ungünstigsten Fall bis zum ursprünglich gebuchten Ende nicht zur Verfügung, bei F2 entscheidet weiterhin das Backend, ob eine Buchung gespeichert wird. Die Befunde sind als offene Punkte dokumentiert (siehe Kapitel 3.7 und 4.3). Nach ihrer Behebung werden die betroffenen Testfälle erneut geprüft, bei F1 einschließlich der Abläufe Abholen und Zurückgeben. Jede der sechs Anforderungen aus dem Antrag ist durch Testfälle abgedeckt und erfüllt.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 12 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt12-word.docx`). Abweichend bzw. ergänzend zur Anleitung: A17 steht in einem eigenen Querformat-Abschnitt; Kopf- und Fußzeile sind aus dem Querformat-Abschnitt von A9 übernommen, die Seitenzählung läuft weiter. Der Abschnittsumbruch vor A17 ersetzt das bisherige „Seitenumbruch oberhalb“ der Überschrift; A18 bis A20 stehen nach einem zweiten Abschnittsumbruch wieder im Hochformat (Seite xlii). Tabellenzellen in A17 haben einfachen Zeilenabstand (nicht 1,5 wie in A5) und Zellenabstände von 3,6 pt wie in A7; Zeilen werden nicht über Seiten getrennt. Spaltenbreiten der Testfall-Tabellen 1,1 / 2,6 / 3,3 / 3,7 / 4,3 / 5,4 / 2,1 / 2,2 cm, damit „BESTANDEN“ in Großbuchstaben in eine Zeile passt. In „OS-ST“ stehen ein geschützter Bindestrich und ein geschütztes Leerzeichen vor der Nummer. Die Zwischenüberschriften in A17 sind 10 pt fett wie in A5. Der Querverweis auf die Fehlertabelle ist ein Feld mit `\* CHARFORMAT` und zeigt „Tabelle 29“. 3.5 steht auf Seite 19–20, A17 auf Seite xxxiv–xli mit Tabelle 25–31. Das Dokument hat 70 Seiten, das PDF ist 2,5 MB groß. **Der Anhang ist damit 42 Seiten lang (Grenze 30);** das gehört zur Kürzung in Schritt 15.

- [x] **Text einfügen:** Die vier Absätze unter die vorhandene Überschrift „Manuelle Prüfung und Fehlerbehebung“ (3.5) kopieren, Formatvorlage **„Standard“**, Absatzformat wie 3.4.x. *Testfällen* kursiv (Strg + I).
- [x] (18.12.2026: mit der Logistik abgesprochen, Satz oben angepasst) **Begründung prüfen:** In Word steht noch die alte Fassung des Satzes; die Änderung steht in `entwurf/03-7-und-04-ergebnisse.md` unter „Übertragen“.
- [x] **Abkürzungsverzeichnis:** Keine neuen Abkürzungen (REST steht schon drin).
- [x] **Anhang A17:** Inhalt von `entwurf/A17-testprotokoll.md` unter die Überschrift „A17 Testfälle und Testprotokoll“ einfügen (ohne den Kommentarblock oben). Gestaltung wie A5/A7: Fließtext 8 pt, Tabellen „Einfache Tabelle 3“ mit 8 pt, Kopfzeile wiederholen. Die Testfall-Tabellen A17.2–A17.4 und die Fehlertabelle A17.5 haben acht Spalten; dafür A17 ins **Querformat** setzen (Abschnittsumbruch „Nächste Seite“ vor der Überschrift A17 und nach dem Ende von A17, dann **Layout › Ausrichtung › Querformat** nur für diesen Abschnitt, Kopf- und Fußzeile sowie Seitenzählung wie im Querformat-Abschnitt von A3/A4). Spaltenbreiten Testfälle etwa 1,2 / 2,8 / 3,5 / 4 / 4,5 / 5,5 / 1,5 / 2 cm; Spalte „Bestanden“ zentriert.
- [x] **Beschriftungen A17:** Bei allen sieben Tabellen die kursive Zeile „Tabelle A17.n: …“ löschen und über **Verweise › Beschriftung einfügen**, „Tabelle“, **„Über dem ausgewählten Element“**, nur den Text nach dem Doppelpunkt eintragen. Im letzten Absatz der Zusammenfassung „Tabelle A17.5“ durch einen **Querverweis** auf die Fehlertabelle ersetzen (Verweistyp „Tabelle“, „Nur Kategorie und Nummer“, Feld mit `\* CHARFORMAT`, damit es 8 pt bleibt).
- [x] (A17 war in Word noch leer) **Hinweis zur ersten Fassung:** Falls A17 schon in der alten Fassung (Prüfdatum 16.12.2026) in Word steht, komplett ersetzen. Geändert sind Prüfdatum, Softwarestand, alle Datumsangaben in T09–T14, T22, T28–T30, T42, die Fehlertabelle (drei neue Spalten statt „Maßnahme“) und der Schlussabsatz.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 3.1, 3.7 und 4.3 sowie auf Anhang A17. 3.7 und 4.3 entstehen in Schritt 14 und müssen F1, F2 und H1 als offene Punkte aufgreifen; in der Endkontrolle (Schritt 15) prüfen.
- [x] (3.5 endet auf Seite 20, siehe Stand oben) **Umfang prüfen:** 3.5 ist etwa ¾ Seite. Nach dem Einfügen die Seitenzahl am Ende von 3.5 notieren; gekürzt wird in Schritt 15.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
