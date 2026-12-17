# 3.3.4 Benutzeroberfläche / 3.3.5 Rollen- und Rechtekonzept / 3.3.6 Abläufe

<!-- Schritt 8 des Dokumentationsplans. Ziel: zusammen ~1,3 Seiten Text (rund 700 Wörter) plus Rollentabelle (~¼ S.)
     und Zustandsdiagramm Buchung (~⅕ S.) im Text.
     Quellen: fleetview/docs/design/*.png und „Fuhrparkverwaltung – UI-Entwurf.html“, fleetview/docs/architektur.md
     (Routing, Komponenten je Screen, Shell, Styling-Tokens, Rollen), fleetview.app/src/app/core/layout/nav-items.ts,
     shared/ui/status-badge, shared/ui/asset-timeline, shared/ui/side-panel,
     fleetview.backend/accounts/permissions.py, usage/views.py (IsOwnBookingOrFleetManager, cancel),
     usage/serializers.py (to_representation, validate), usage/rules.py, usage/services.py,
     maintenance/serializers.py (AppointmentSerializer, CompleteVisitSerializer), maintenance/services.py.
     Diagramme: diagrams/zustand-buchung.puml (Text), diagrams/A10-aktivitaet-werkstatt.puml (Anhang A10),
     diagrams/A11-zustand-termin.puml (Anhang A11).

     Im Code geprüft (Stand der Abnahme):
     - Rollen sind additiv. Seed: Mitarbeiter = employee; Fuhrparkleitung = employee + fleet_manager;
       Admin = employee + admin. admin hat also NICHT automatisch die Rechte der Fuhrparkleitung
       (IsFleetManager prüft nur fleet_manager), sieht im Belegungsplan bei fremden Buchungen ebenfalls nur „belegt“.
     - Menü: Fuhrparkleitung Übersicht, Fahrzeuge, Belegungsplan, Wartung & Termine, Meine Buchungen;
       sonst Meine Buchungen, Belegungsplan, Fahrzeuge. „Einstellungen“ nur fleet_manager und admin.
     - Stornierte Buchungen werden nicht gelöscht, sondern bekommen den Status „cancelled“.
     - Eine reservierte, nie abgeholte Buchung bleibt „reserviert“ (kein automatischer Übergang). Nicht im Text;
       ggf. in Schritt 14 (3.7 / Ausblick) aufgreifen.
     - Termin „geplant“ setzt die Fuhrparkleitung im Terminformular; „erledigt“ lehnt die API dort ab
       („Erledigt wird ein Termin über einen Werkstattbesuch.“). Erledigte Termine: nicht änderbar, nicht löschbar.

     Bewusst NICHT hier, sondern später:
     - Filter in der URL, Client-Filter → 3.4.6; ExclusionConstraint und select_for_update → 3.4.5;
       add_months/Monatsende im Detail und Listing → 3.4.4; Listing IsFleetManagerOrReadOnly → A16 (Schritt 11). -->

## 3.3.4 Benutzeroberfläche

Vor der Umsetzung wurden alle Seiten als klickbarer Entwurf mit realistischen Beispieldaten gestaltet. Er legte Aufbau, Texte und Farben fest und diente in der Implementierung als Vorlage (siehe Anhang A14); Screenshots der fertigen Anwendung zeigt Anhang A15.

Jede Seite hat denselben Rahmen aus Kopfleiste mit Kontomenü und einklappbarer Seitenleiste, deren Einträge von der Rolle abhängen. Mitarbeiter sehen nur „Meine Buchungen“, „Belegungsplan“ und „Fahrzeuge“ und landen nach der Anmeldung direkt bei ihren Buchungen, weil sie die Anwendung vor allem zum Buchen nutzen. Die Fuhrparkleitung beginnt auf einer *Übersicht* mit Kennzahlen, fälligen Terminen und laufenden Fahrten und hat zusätzlich die Seiten „Wartung & Termine“ und „Einstellungen“.

Zentrales Element ist der *Belegungsplan*: ein Monat mit einer Zeile je Fahrzeug, Buchungen und Werkstattaufenthalte als Balken, fällige Termine als Markierung. So sieht man vor dem Buchen, wann ein Fahrzeug frei ist, und Konflikte mit der Werkstatt fallen sofort auf. Ein Klick auf einen freien Tag öffnet das Buchungsformular mit Fahrzeug und Datum. Werkstattbesuche haben keine eigene Seite, sondern werden in einem Seitenpanel des Fahrzeugdetails erfasst, damit Historie und offene Termine des Fahrzeugs daneben sichtbar bleiben.

Die Statusfarben sind überall gleich (Grün verfügbar, Blau in Nutzung oder geplant, Orange Werkstatt oder bald fällig, Grau außer Dienst, Rot überfällig) und an einer einzigen Stelle im Code festgelegt. Ein Status erscheint nie nur als Farbe, sondern immer auch als Text. Das gehört zu den Maßnahmen für die *Barrierefreiheit*, ebenso ein Kontrast von mindestens 4,5 : 1, Bedienung per Tastatur, Beschriftungen für Screenreader an Symbolschaltflächen und Klickflächen von mindestens 44 Pixeln.

## 3.3.5 Rollen- und Rechtekonzept

Die Rechte hängen an drei Rollen (siehe Tabelle 3). Jedes Konto hat die Rolle Mitarbeiter, die anderen kommen bei Bedarf hinzu. Die Administration ist bewusst von der Fuhrparkleitung getrennt: Die IT-Abteilung pflegt Konten und Zugänge, entscheidet aber nicht über Fahrzeuge und Termine.

| Rolle | Vergeben an | Rechte |
|---|---|---|
| Mitarbeiter (`employee`) | jedes Konto | Fahrzeugliste und Belegungsplan ansehen, Fahrzeuge für sich selbst buchen, eigene reservierte Buchungen ändern und stornieren, abholen und zurückgeben |
| Fuhrparkleitung (`fleet_manager`) | zuständige Mitarbeiter der Logistik | zusätzlich für andere buchen und alle Buchungsdetails sehen, Fahrzeuge, Termine, Werkstattbesuche und Stammdaten pflegen, Übersicht |
| Administration (`admin`) | IT-Abteilung | zusätzlich Mitarbeiterkonten, Rollen, Abteilungen und Fahrzeug-Pools pflegen |

*Tabelle 3: Rollen und ihre Rechte*

Geprüft werden die Rechte ausschließlich im Backend: Jede Schnittstelle prüft die Rollen des angemeldeten Kontos und lehnt unerlaubte Anfragen ab (siehe Anhang A16). Das Frontend blendet Menüpunkte und Schaltflächen nur aus; ein Schutz ist das nicht, weil sich Anfragen auch ohne die Oberfläche senden lassen. Eine Buchung ändern, stornieren, abholen oder zurückgeben darf nur der eingetragene Fahrer oder die Fuhrparkleitung, und bucht ein Mitarbeiter, setzt das Backend ihn selbst als Fahrer ein.

Nach dem Grundsatz der *Datenminimierung* der DSGVO sieht ein Mitarbeiter bei fremden Buchungen nur „belegt“, aber weder Fahrer noch Zweck noch Kilometerstände. Die Schnittstelle liefert diese Felder gar nicht erst aus; für die Planung genügt die Information, dass das Fahrzeug nicht frei ist.

## 3.3.6 Abläufe

Eine Buchung durchläuft vier Zustände (siehe Abbildung 2). Sie entsteht als *reserviert*, wenn das Fahrzeug weder außer Dienst noch gesperrt ist, sein Pool für die Abteilung des Fahrers freigegeben ist und sich der Zeitraum weder mit einer anderen Buchung noch mit einem Werkstattaufenthalt überschneidet. Bis zur Abholung kann sie mit derselben Prüfung geändert oder storniert werden; stornierte Buchungen bleiben gespeichert, blockieren den Zeitraum aber nicht mehr. Abholen ist ab dem Starttag möglich, wenn das Fahrzeug nicht in der Werkstatt steht und der eingegebene Kilometerstand nicht unter dem bisherigen liegt. Bei der Rückgabe wird der Kilometerstand erneut erfasst; wer früher zurückgibt, gibt den Rest des Zeitraums frei. Die Oberfläche bietet nur die Aktionen an, die im jeweiligen Zustand erlaubt sind, und einen unzulässigen Übergang lehnt das Backend ab.

![Zustandsdiagramm Buchung](../diagrams/png/zustand-buchung.png)

*Abbildung 2: Zustandsdiagramm einer Buchung*

Solange ein Werkstattbesuch kein Enddatum hat, gilt das Fahrzeug als „in Werkstatt“. Beim Abschließen trägt die Fuhrparkleitung das Enddatum ein und hakt die erledigten Termine an (siehe Anhang A10). Für jeden davon legt die Anwendung aus dem Intervall der Leistungsart einen Folgetermin an (Enddatum plus Monate, Kilometerstand plus Kilometerintervall) und zeigt ihn schon vor dem Speichern an. Alles läuft in einer *Transaktion*, damit nie ein Termin erledigt ist, ohne dass sein Folgetermin existiert. Ein Termin ist zunächst *offen*, wird *geplant*, sobald ein Werkstatttermin vereinbart ist, und *erledigt* nur über einen abgeschlossenen Werkstattbesuch (siehe Anhang A11). Erledigte Termine lassen sich weder ändern noch löschen, damit die Historie nachvollziehbar bleibt.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 8 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt8-word.docx`). Abweichend von der Anleitung: Tabelle 3 hat feste Spaltenbreiten 4,5 / 3,5 / 8 cm, 10 pt wie Tabelle 2; sie bricht zwischen den Zeilen auf Seite 14 um, die Kopfzeile wird dort wiederholt. Die Rollennamen in Klammern stehen in normaler Schrift wie `/api` in 3.3.2. Die Querverweise auf Tabelle 3 und Abbildung 2 sind Felder. A10: Absatz 8 pt, Bild 19 cm hoch, alles auf Seite xviii. A11 beginnt auf einer neuen Seite (Absatzformat „Seitenumbruch oberhalb“ statt eines manuellen Umbruchs), Absatz 8 pt, Seite xix. 3.3.4–3.3.6 stehen auf Seite 13–15; das Dokument hat 49 Seiten, das PDF ist 2,1 MB groß. Offen bleibt nur die Prüfung der Querverweise in Schritt 15.

- [x] **Text einfügen:** 3.3.4, 3.3.5 und 3.3.6 unter die vorhandenen Überschriften „Benutzeroberfläche“, „Rollen- und Rechtekonzept“ und „Abläufe“ kopieren, Formatvorlage **„Standard“**. *Kursive* Begriffe kursiv setzen (Strg + I). Die Rollennamen in Klammern (`employee` usw.) wie Code in den übrigen Kapiteln setzen (bisher normale Schrift).
- [x] **Tabelle 3 (Rollen):** Tabelle im Stil von Tabelle 1 und 2 (Kapitel 2) anlegen, Kopfzeile fett, Spaltenbreiten etwa 28 / 22 / 50 %. Die kursive Zeile „Tabelle 3: …“ nicht mitkopieren, sondern Tabelle markieren › **Verweise › Beschriftung einfügen**, Bezeichnung „Tabelle“, Position **„Über dem ausgewählten Element“**, Text „Rollen und ihre Rechte“. Prüfen, dass sie die Nummer 3 bekommt (Tabelle 1 und 2 stehen in Kapitel 2). Den Verweis „siehe Tabelle 3“ im ersten Satz von 3.3.5 als Querverweis anlegen: **Verweise › Querverweis**, Verweistyp „Tabelle“, „Nur Kategorie und Nummer“.
- [x] **Abbildung 2 (Zustandsdiagramm Buchung):** Nach dem ersten Absatz von 3.3.6 **Einfügen › Bilder › Dieses Gerät** › `diagrams/png/zustand-buchung.png`, Breite **15,5 cm** (Seitenverhältnis gesperrt; das entspricht der Originalgröße, die Schrift bleibt bei 11 pt), zentriert. Beschriftung **unter** dem Bild: „Abbildung“, Text „Zustandsdiagramm einer Buchung“. Sie wird automatisch zu Abbildung 2; die Anhang-Abbildungen rücken um eins weiter. Den Verweis „siehe Abbildung 2“ als Querverweis (Verweistyp „Abbildung“, „Nur Kategorie und Nummer“).
- [x] **Abkürzungsverzeichnis:** DSGVO ist schon eingetragen (Schritt 5). Neue Abkürzungen gibt es nicht.
- [x] **Anhang A10:** Unter die Überschrift „A10 Aktivitätsdiagramm Werkstattbesuch abschließen“ den Absatz aus „Text für Anhang A10“, darunter `diagrams/png/A10-aktivitaet-werkstatt.png` mit **Höhe 19 cm** (Breite ergibt sich mit rund 10 cm), Hochformat, zentriert. Beschriftung darunter: „Aktivitätsdiagramm Werkstattbesuch abschließen“. Absatz wie in A5/A7 in 8 pt, falls Überschrift, Absatz, Bild und Beschriftung sonst nicht auf eine Seite passen.
- [x] **Anhang A11:** Neue Seite (**Layout › Umbrüche › Seite**), Absatz aus „Text für Anhang A11“, darunter `diagrams/png/A11-zustand-termin.png` mit **Breite 10,5 cm** (Originalgröße), Beschriftung „Zustandsdiagramm eines Termins“.
- [x] **Anhang A14 und A15:** siehe Anleitungen in `entwurf/A14-oberflaechenentwuerfe.md` und `entwurf/A15-screenshots.md`.
- [ ] **Querverweise:** Der Text verweist auf Tabelle 3, Abbildung 2 und die Anhänge A10, A11, A14, A15 und A16. A15 (Screenshots) und A16 (Listings) entstehen erst in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.

---

## Text für Anhang A10 (unter die Überschrift „A10 Aktivitätsdiagramm Werkstattbesuch abschließen“)

Das Diagramm zeigt, wie die Fuhrparkleitung einen Werkstattbesuch abschließt (siehe Kapitel 3.3.6). Das Backend prüft zuerst alle Eingaben und ändert erst danach Daten. Die Änderungen im unteren Teil laufen in einer Transaktion: Schlägt ein Schritt fehl, bleibt der Besuch offen, und kein Termin wird erledigt. Hat eine Leistungsart ein Monats- und ein Kilometerintervall, erhält der Folgetermin beides; fällig ist er, sobald das Erste eintritt. Fällt das Enddatum auf einen Monatsende-Tag, wird der Folgetermin auf den letzten Tag des Zielmonats gekürzt (z. B. 31.01. plus ein Monat ergibt 28.02.).

## Text für Anhang A11 (unter die Überschrift „A11 Zustandsdiagramm Termin“)

Das Diagramm zeigt die Zustände eines Termins für Wartung, Reparatur oder Prüfung (siehe Kapitel 3.3.6). Ein Termin entsteht entweder durch die Planung der Fuhrparkleitung oder automatisch als Folgetermin beim Abschließen eines Werkstattbesuchs; er braucht ein Fälligkeitsdatum, einen Kilometerstand oder beides. Zwischen „offen“ und „geplant“ wechselt die Fuhrparkleitung im Terminformular. Den Zustand „erledigt“ setzt nur das Abschließen eines Werkstattbesuchs; die Schnittstelle lehnt ihn im Terminformular ab. Ein Folgetermin wird nur angelegt, wenn die Leistungsart ein Intervall hat.
