# 3.4.5 Fahrzeugnutzung / 3.4.6 Fahrzeugübersicht mit Suche und Filtern

<!-- Schritt 11 des Dokumentationsplans. Ziel: Muster wie Schritt 10 (Anforderung → Backend → Frontend →
     Entscheidung → Verweis), wegen des Seitenbudgets knapp: 3.4.5 ~½ S. (rund 330 Wörter), 3.4.6 ~⅓ S.
     (rund 230 Wörter). KEIN Listing im Text: Laut Inhaltsverzeichnis stehen die Überschriften 3.4.2 bis 4.3 schon
     vor Schritt 10 auf Seite 16, die Grenze von 15 Seiten Text ist also bereits überschritten. Das optionale
     ExclusionConstraint-Listing aus Teil A des Plans steht deshalb im Anhang (Listing 6), die Nummern von
     Listing 1–4 aus Schritt 10 bleiben unverändert.
     Quellen: fleetview.backend/usage/{models,rules,serializers,services,views}.py, accounts/permissions.py,
     vehicles/views.py, fleetview.app/src/app/core/usage/{usage.store,usage-rules}.ts,
     features/usage/pages/{booking-editor,usage-plan.page}.ts, shared/forms/server-errors.ts,
     core/vehicles/{vehicle-filter,vehicles.store}.ts, features/vehicles/pages/vehicle-list.page.ts,
     features/dashboard/pages/dashboard.page.ts.
     Diagramm: diagrams/A13-sequenz-buchung.puml (Anhang A13). Listings: entwurf/A16-quellcode.md (Teil 2, Listing 5–9).

     Im Code geprüft (Stand der Abnahme):
     - check_bookable(): Ende > Start, Ende in der Zukunft, außer Dienst (bezogen auf den letzten Tag der Buchung),
       gesperrt, Pool-Freigabe (may_book), Werkstatt (offener Besuch zählt bis heute), Überschneidung (ohne
       stornierte, ohne die geänderte Buchung selbst). Aufgerufen aus BookingSerializer.validate() für Anlegen UND
       Ändern. Mitarbeiter: driver wird aus dem Token gesetzt (schon 3.3.5).
     - ExclusionConstraint „no_overlapping_bookings“: vehicle =, TSTZRANGE(start_at, end_at) &&, Bedingung
       status <> cancelled. Range ist [start, ende) → Rückgabe um 10:00 und neue Buchung ab 10:00 überschneiden sich
       nicht. Der Serializer fängt IntegrityError in _save() und gibt 400 „Das Fahrzeug ist in diesem Zeitraum schon
       gebucht.“ zurück.
     - pick_up()/return_booking(): @transaction.atomic + Vehicle.objects.select_for_update(); geschützt ist das
       Lesen-Vergleichen-Schreiben des km-Stands. Die Prüfungen check_pickup/check_return laufen VORHER im
       Serializer, also außerhalb der Sperre → im Text nur „km-Stand nicht gegenseitig überschreiben“, nicht
       „Prüfung unter Sperre“.
     - Frühe Rückgabe: end_at wird auf jetzt gekürzt, aber nur wenn start_at < jetzt < end_at (Fehler F1 / T42,
       Rückgabe vor dem gebuchten Start) → Thema von 3.5, hier nicht erwähnt.
     - Belegungsplan lädt nur den sichtbaren Monat (bookingsList from/to); Monat, Auswahl und Formular stehen in der
       URL (?monat=, ?buchen=). Vorprüfung conflictFor() gegen Monat, eigene und Fahrzeug-Buchungen plus
       Werkstattbesuche; nextFreePeriod() schlägt den frühesten gleich langen freien Zeitraum vor.
     - Fehleranzeige: Feldfehler (end_at, start_at) über applyServerErrors am Feld, übrige (Überschneidung, gesperrt,
       Werkstatt) als Hinweis über dem Formular. Veraltete Meldung bleibt stehen → F2 / T43, Thema von 3.5.
     - Filter: alles im Frontend (VehiclesStore lädt alle Fahrzeuge); „Termin fällig“ = attentionVehicleIds aus dem
       MaintenanceStore. compact(): Kleinbuchstaben, ohne Leerzeichen und Bindestriche. Suche über Kennzeichen, FIN,
       Hersteller + Modell, „Aktuell bei“ (Name nur für die Fuhrparkleitung, für Mitarbeiter liefert die API keinen).
       Status-Chips zählen auf filterWithoutStatus().
     - URL-Parameter q, typ, status, faellig; Typ/Status/Fällig erzeugen einen Verlaufseintrag, die Suche ersetzt
       nach 300 ms den aktuellen Eintrag (replaceUrl), damit nicht jeder Tastendruck im Verlauf landet.
     - Dashboard: kein eigener Store, liest VehiclesStore, MaintenanceStore, WorkshopVisitsStore, UsageStore.

     Bewusst NICHT hier: Zustände der Buchung, Abholen ab dem Starttag, Datensparsamkeit → schon 3.3.5/3.3.6;
     Fälligkeitsberechnung → 3.4.3; Pools als Erweiterung gegenüber dem Antrag → 3.7 (Schritt 14);
     F1/F2 und T42/T43 → 3.5 (Schritt 12). -->

## 3.4.5 Fahrzeugnutzung

Fahrzeuge sollen Mitarbeitern für einen Zeitraum zugeordnet werden, ohne Überschneidungen und nur, wenn sie weder gesperrt noch außer Dienst noch in der Werkstatt sind; Abholung und Rückgabe werden mit dem Kilometerstand festgehalten (/LF41/ bis /LF46/). Eine Buchung speichert Fahrzeug, Fahrer, Zeitraum, Zweck und Status. Vor dem Anlegen und vor jeder Änderung durchläuft sie im Backend eine feste Prüfkette: Das Ende liegt nach dem Start und in der Zukunft, das Fahrzeug ist weder außer Dienst noch gesperrt, sein Pool ist für die Abteilung des Fahrers freigegeben, und der Zeitraum überschneidet weder einen Werkstattaufenthalt noch eine andere Buchung. Die Regeln stehen in einer eigenen Funktion, damit Anlegen und Ändern dieselben verwenden, und jede Ablehnung nennt ihren Grund, bei einer Überschneidung auch den belegten Zeitraum (siehe Anhang A16, Listing 5).

Diese Prüfung allein hilft nicht, wenn zwei Anfragen im selben Augenblick dasselbe Fahrzeug buchen: Beide finden noch keine Überschneidung und würden gespeichert. Deshalb verhindert zusätzlich ein *ExclusionConstraint* in PostgreSQL, dass sich die Zeiträume nicht stornierter Buchungen eines Fahrzeugs überschneiden. Die Datenbank lehnt die zweite Buchung ab, und die Schnittstelle meldet sie wie jede andere Überschneidung (siehe Anhang A13 und A16, Listing 6). Abholen und Zurückgeben laufen jeweils in einer Transaktion, die den Datensatz des Fahrzeugs sperrt. So können zwei gleichzeitige Vorgänge den Kilometerstand nicht gegenseitig überschreiben (Listing 7).

Im Frontend wird über den Belegungsplan gebucht, der nur die Buchungen des sichtbaren Monats lädt. Schon beim Ausfüllen vergleicht das Formular den Zeitraum mit den geladenen Buchungen und Werkstattaufenthalten und schlägt bei einer Überschneidung das nächste gleich lange freie Zeitfenster vor (siehe Anhang A15). Diese Vorprüfung dient nur der schnellen Rückmeldung; maßgeblich ist die Antwort des Backends, deren Meldung am betroffenen Feld oder über dem Formular erscheint. Geprüft wurde dies mit den Testfällen T08 bis T20 (siehe Anhang A17).

## 3.4.6 Fahrzeugübersicht mit Suche und Filtern

Fahrzeuge sollen über Kennzeichen, Hersteller oder Modell gesucht und nach Status, Typ und anstehenden Terminen gefiltert werden können; eine Startseite soll den Zustand des Fuhrparks zusammenfassen (/LF51/ bis /LF53/). Gefiltert wird im Frontend statt im Backend. Bei 14 Fahrzeugen ist die vollständige Liste ohnehin geladen, und der Filter „Termin fällig“ beruht auf der Fälligkeit, die nur das Frontend berechnet (siehe Kapitel 3.4.3). Jede Eingabe wirkt so ohne Anfrage an den Server. Die Suche ignoriert Groß- und Kleinschreibung, Leerzeichen und Bindestriche, sodass „os st101“ das Kennzeichen „OS-ST 101“ findet. Die Zähler an den Statusfiltern beziehen sich auf die bereits durch Suche, Typ und Fälligkeit eingeschränkte Liste, damit sie zur Anzeige passen (siehe Anhang A16, Listing 8).

Die Filter stehen als Parameter in der Adresse der Seite, etwa `?typ=1&status=available`. Dadurch bleiben sie beim Neuladen erhalten, lassen sich als Link weitergeben, und die Schaltfläche „Zurück“ des Browsers stellt den vorigen Filter wieder her. Die Suche übernimmt die Adresse erst nach einer kurzen Pause, damit nicht jeder Tastendruck einen Eintrag im Verlauf erzeugt. Die Übersicht der Fuhrparkleitung hat keine eigene Schnittstelle, sondern liest aus den vorhandenen Stores für Fahrzeuge, Termine, Werkstattbesuche und Buchungen; ihre Kennzahlen stimmen deshalb mit den übrigen Seiten überein. Geprüft wurde dies mit den Testfällen T31 bis T36.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> Schritt 10 ist in der Word-Datei eingetragen (Listing 1–4 stehen in A16), die Listing-Nummern 5–9 passen also. Gestaltung wie in Schritt 10: Bezeichner und Code-Angaben im Text in normaler Schrift wie `/api` in 3.3.2.

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 11 direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt11-word.docx`). Abweichend bzw. ergänzend zur Anleitung: Im Kennzeichen „OS-ST 101“ in 3.4.6 steht wie in 3.4.2 ein geschützter Bindestrich. Alle Listing-Verweise (auch „Listing 9“ in 3.3.5) und „Abbildung 1“ in A13 sind Querverweis-Felder mit `\* CHARFORMAT`. 3.4.5 beginnt auf Seite 18, 3.4.6 endet auf Seite 19. A13 steht auf Seite xxi, das Bild ist 13,8 × 18 cm groß, die Beschriftung ist Abbildung 11 (Entwürfe und Screenshots jetzt Abbildung 12–24). Das Dokument hat 61 Seiten, das PDF ist 2,5 MB groß. Offen bleibt nur die Prüfung der Querverweise in Schritt 15.

- [x] **Text einfügen:** Die Absätze unter die vorhandenen Überschriften „Fahrzeugnutzung“ (3.4.5) und „Fahrzeugübersicht mit Suche und Filtern“ (3.4.6) kopieren, Formatvorlage **„Standard“**. *Kursive* Begriffe kursiv setzen (Strg + I). `?typ=1&status=available` in normaler Schrift wie die übrigen Code-Angaben. Die Anforderungsnummern (/LF41/ usw.) so setzen wie in Kapitel 1.4.
- [x] **Kein Listing im Text:** Das in Teil A des Plans als optional genannte Listing `ExclusionConstraint` steht wegen des Seitenumfangs im Anhang (Listing 6). Keine Beschriftung in 3.4.5 anlegen.
- [x] **Abkürzungsverzeichnis:** Keine neuen Abkürzungen.
- [x] **Kapitel 3.3.5 ergänzen:** Im Satz „… und lehnt unerlaubte Anfragen ab (siehe Anhang A16).“ den Verweis zu **„(siehe Anhang A16, Listing 9)“** erweitern, „Listing 9“ als Querverweis.
- [x] **Listings, Anhang A13 und A16:** siehe Anleitungen in `entwurf/A16-quellcode.md` (Teil 2) und unten unter „Text für Anhang A13“. Die Verweise „Listing 5“ bis „Listing 8“ im Text erst nach dem Anlegen der Beschriftungen in A16 als **Querverweise** setzen (Verweistyp „Listing“, „Nur Kategorie und Nummer“). „Listing 7“ steht ohne „Anhang A16“ davor, weil der Satz davor schon auf A16 verweist.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 3.4.3 und die Anhänge A13, A15, A16 und A17. In der Endkontrolle (Schritt 15) prüfen.
- [x] (3.4.5 beginnt auf Seite 18, 3.4.6 endet auf Seite 19) **Umfang prüfen:** 3.4.5 und 3.4.6 zusammen sind etwa ¾ Seite. Nach Schritt 10 beginnt 3.4.5 laut Inhaltsverzeichnis auf Seite 18; mit diesem Schritt endet 3.4.6 etwa auf Seite 18–19, und 3.5 bis 4.3 kommen noch dazu (rund 3,25 Seiten). Die Grenze von 15 Seiten Text ist damit um etwa 7 Seiten überschritten. Nach dem Einfügen die Seitenzahl am Ende von 3.4.6 notieren; das Kürzen gehört in die Endkontrolle (Schritt 15), damit alle Kapitel gemeinsam betrachtet werden.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.

---

## Text für Anhang A13 (unter die Überschrift „A13 Sequenzdiagramm Buchung anlegen“)

Das Diagramm zeigt, wie ein Mitarbeiter im Belegungsplan eine Buchung anlegt (siehe Kapitel 3.4.5). Die Vorprüfung im Frontend vergleicht den Zeitraum nur mit den bereits geladenen Buchungen und Werkstattaufenthalten und gibt sofort einen Hinweis; gespeichert wird trotzdem nur, was das Backend erlaubt. Dort setzt die Schnittstelle bei einem Mitarbeiter den Fahrer aus der Anmeldung und lässt dann die Prüfkette laufen. Schreibt eine zweite Anfrage im selben Augenblick eine überschneidende Buchung, lehnt die Datenbank den zweiten Datensatz über den ExclusionConstraint ab, und der Nutzer erhält wie bei jeder anderen Überschneidung eine Meldung über dem Formular. Der Webserver nginx und der generierte API-Service des Frontends sind nicht dargestellt, weil sie die Anfrage nur weiterleiten (siehe Abbildung 1).

### Anleitung für A13

- [x] Unter die Überschrift „A13 Sequenzdiagramm Buchung anlegen“ den Absatz oben in **8 pt** wie in A12.
- [x] Darunter **Einfügen › Bilder › Dieses Gerät** › `diagrams/png/A13-sequenz-buchung.png`, **Höhe 18 cm** (Seitenverhältnis gesperrt, Breite ergibt sich mit rund 13,8 cm), zentriert, wie A12.
- [x] Beschriftung **unter** dem Bild: **Verweise › Beschriftung einfügen**, „Abbildung“, Text „Sequenzdiagramm Buchung anlegen“. Sie wird Abbildung 11; die Entwürfe und Screenshots (bisher Abbildung 11–23) rücken um eins weiter.
- [x] „Abbildung 1“ im Absatz als **Querverweis** mit `\* CHARFORMAT` wie in A12, damit das Feld 8 pt bleibt.
- [x] A13 beginnt auf einer neuen Seite (Absatzformat der Überschrift „Seitenumbruch oberhalb“ wie bei den übrigen Anhängen).
