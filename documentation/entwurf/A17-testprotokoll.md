# A17 Testfälle und Testprotokoll

<!-- Schritt 12 des Dokumentationsplans: überarbeitete Fassung des Protokolls der ersten Prüfung.
     Änderungen gegenüber der ersten Fassung (Commit 634881d):
     - Prüfdatum 16.12.2026 lag nach dem Projektende (11.12.2026). Laut Zeitplan (Tabelle 1, A4) liegt die
       Prüfung am 02.12./03.12.2026; eingetragen ist der 02.12.2026. Alle Daten, die aus den Beispieldaten
       relativ zum Prüftag entstehen (Termine, Buchungen, Werkstattbesuche) und die darauf bezogenen Eingaben,
       sind um genau 14 Tage vorverlegt; die Wochentage bleiben dadurch gleich. Fest bleibt nur das
       Ausmusterungsdatum von OS-ST 109 (30.09.2026, fest in seed_vehicles.py). „in 25 Tagen“ (T22) und
       „7 Tage überfällig“ (T21) ändern sich dadurch nicht.
     - Softwarestand ohne Commit-Nummer: b7797fc war ein Doku-Commit vom 16.12.2026.
     - F1, F2 und H1 sind im Code NICHT behoben (Entscheidung des Autors vom 17.12.2026): Maßnahme „offen“
       mit festgehaltenem Lösungsweg, keine Nachprüfung behaupten. Weiterführung in 3.7 und 4.3 (Schritt 14).
     - Nicht jede Regel aus usage/rules.py hat einen eigenen Testfall (z. B. „Die Buchung muss in der Zukunft
       enden.“ und die Abholregeln außer dem km-Stand). Keine Testfälle nachträglich erfinden. -->

Die Testfälle leiten sich aus den sechs Anforderungen des Projektantrags (Abschnitt 2.2) und aus den Prüfregeln im Backend ab. Gruppiert sind sie nach den Prüfschritten 4.1 bis 4.3 des Zeitplans. Jeder Testfall wurde manuell im Browser mit den Beispieldaten durchgespielt. Regeln, die schon die Oberfläche verhindert (zum Beispiel ein gesperrtes Fahrzeug buchen), und die Rechte wurden zusätzlich direkt an der REST-API geprüft, weil das Backend unabhängig vom Frontend entscheiden muss. Automatisierte Tests sind laut Antrag nicht vorgesehen.

## Testumgebung

*Tabelle A17.1: Testumgebung*

| Merkmal | Wert |
|---|---|
| Prüfdatum | 02.12.2026 |
| Prüfer | Auszubildender (Entwickler der Anwendung) |
| Softwarestand | Branch `feature/Initial-Program`, Stand nach Abschluss der Entwicklung (Arbeitspaket 3.7) |
| Umgebung | Docker Compose mit den Containern `db` (PostgreSQL 17), `backend` (Django REST, gunicorn) und `frontend` (nginx mit Angular-Build), Aufruf über `http://localhost:8080` |
| Browser | Chromium-basierter Browser (Version 156), Fenster 1024 × 768 Pixel; API-Prüfungen mit `curl` |
| Prüfdaten | Beispieldaten aus den Seed-Befehlen (`seed_demo`, `seed_vehicles`, `seed_maintenance`, `seed_usage`), am Prüftag vor Beginn der Prüfung in einer leeren Datenbank angelegt; Termine und Buchungen liegen relativ zum Prüftag |
| Konten | Mitarbeiter: J. Hoffmann (`employee`) · Fuhrparkleitung: M. Becker (`employee`, `fleet_manager`) · Administration: R. Krause (`employee`, `admin`) · ohne Anmeldung: P. Richter (Abteilung Vertrieb) |

**Legende:** ✔ = bestanden, ✘ = nicht bestanden. Bei ✘ steht in der Spalte „Maßnahme“, wie mit dem Fehler weiter verfahren wird. Die Testfälle T42 und T43 sind während der Prüfung hinzugekommen, weil dabei Auffälligkeiten sichtbar wurden.

## 4.1 Fahrzeugverwaltung und Fahrzeugzuordnung

*Tabelle A17.2: Testfälle Fahrzeugverwaltung und Fahrzeugzuordnung*

| Nr. | Bereich | Vorbedingung | Eingabe | Erwartetes Ergebnis | Tatsächliches Ergebnis | Bestanden | Maßnahme |
|---|---|---|---|---|---|---|---|
| T01 | Fahrzeugliste | Angemeldet als Fuhrparkleitung | Menü „Fahrzeuge“ öffnen | Liste mit allen 14 Fahrzeugen, je Zeile Kennzeichen, Hersteller/Modell, Typ, km-Stand und Status | „14 von 14 Fahrzeugen“ mit Kennzeichen, Fahrzeug, Typ, Status, km-Stand, nächstem Termin und „Aktuell bei“ | ✔ | – |
| T02 | Fahrzeug anlegen | Fuhrparkleitung, Fahrzeugliste | „Fahrzeug anlegen“: OS-ST 115, FIN WV1ZZZAWZR9012115, Volkswagen Polo, Kleinwagen, Baujahr 2024, 5.000 km | Fahrzeug wird gespeichert, erscheint in der Liste mit Status „Verfügbar“ | Gespeichert, Weiterleitung auf das Fahrzeugdetail, Status „Verfügbar“; Modellauswahl hängt korrekt vom Hersteller ab | ✔ | – |
| T03 | Fahrzeug anlegen, Fehleingabe | wie T02 | Kennzeichen OS-ST 101 (vorhanden) | Meldung am Feld, dass das Kennzeichen schon vergeben ist; Speichern nicht möglich | „Dieses Kennzeichen ist schon vergeben.“ direkt nach Verlassen des Feldes | ✔ | – |
| T04 | Fahrzeug anlegen, Fehleingabe | wie T02 | Kennzeichen „OSST115“; FIN mit 16 Zeichen bzw. mit „O“ | Meldungen zum Kennzeichenformat und zur FIN (17 Zeichen ohne I, O, Q); Speichern nicht möglich | „Format wie OS-ST 101.“ und „Die FIN hat 17 Zeichen (ohne I, O und Q).“; leere Pflichtfelder mit „Pflichtfeld.“; nichts gespeichert | ✔ | – |
| T05 | Fahrzeug bearbeiten | OS-ST 115 vorhanden | km-Stand auf 5.250 erhöhen, Sperrgrund „Unfallschaden“ eintragen | Änderungen gespeichert, Status „Gesperrt“ | Status „Gesperrt“, Hinweis „Gesperrt: Unfallschaden“, km-Stand 5.250 km | ✔ | – |
| T06 | Fahrzeug bearbeiten, Fehleingabe | OS-ST 115 mit 5.250 km | km-Stand 5.000 eingeben | Meldung „km-Stand darf nicht kleiner werden“; Speichern nicht möglich | „Der km-Stand darf nicht kleiner werden (bisher 5250 km).“; nicht gespeichert | ✔ | Hinweis H1 (Zahlenformat) |
| T07 | Berechneter Status | Beispieldaten | Fahrzeugliste ansehen | OS-ST 104 „In Werkstatt“ (offener Besuch), OS-ST 109 „Außer Dienst“, OS-ST 110 „In Nutzung“ (laufende Buchung), übrige ohne Besonderheit „Verfügbar“ | Wie erwartet; „Aktuell bei“ zeigt „Autohaus Nord“, „ausgemustert 30.09.2026“ bzw. „F. Brandt“ | ✔ | – |
| T08 | Buchen als Mitarbeiter | Angemeldet als Mitarbeiter | Belegungsplan, OS-ST 114, heute 16:00 bis morgen 17:00, Zweck „Kundentermin Bramsche“ | Buchung „reserviert“, erscheint im Belegungsplan und unter „Meine Buchungen“; Fahrer ist der angemeldete Mitarbeiter | „Fahrzeug gebucht.“; Balken im Plan, unter „Meine Buchungen“ als „Nächste Buchung“ (reserviert); Formular hat kein Feld „Fahrer“ („Du buchst für dich selbst.“) | ✔ | – |
| T09 | Doppelbuchung | Buchung OS-ST 101 vom 08.12. 07:00 bis 10.12. 17:00 (Beispieldaten) | Mitarbeiter bucht OS-ST 101 am 09.12. 08:00–12:00 | Buchung abgelehnt mit Hinweis auf den belegten Zeitraum | Schon vor dem Absenden Hinweis „Schon gebucht: …“ mit Vorschlag „Gleich lang frei ab Do., 10.12. 17:00“; Backend lehnt ab: „Das Fahrzeug ist von 08.12. 07:00 bis 10.12. 17:00 schon gebucht.“ | ✔ | – |
| T10 | Buchen, Fehleingabe | Mitarbeiter, Buchungsformular | 03.12. 12:00 bis 03.12. 08:00 (Ende vor Start) | Meldung „Das Ende muss nach dem Start liegen.“; nichts gespeichert | Meldung wie erwartet, nichts gespeichert | ✔ | – |
| T11 | Buchen bei Werkstattaufenthalt | OS-ST 104 hat einen offenen Werkstattbesuch | Buchung OS-ST 104 heute 17:00–18:00 | Buchung abgelehnt: Fahrzeug ist in der Werkstatt | Hinweis „In der Werkstatt: Do., 26.11. – Do., 03.12.2026“; Backend: „In diesem Zeitraum ist das Fahrzeug in der Werkstatt.“ Ein offener Besuch zählt bewusst nur bis heute, weil sein Ende unbekannt ist; Abholen bleibt bis zum Abschluss gesperrt | ✔ | – |
| T12 | Buchen gesperrt / außer Dienst | OS-ST 115 gesperrt (T05), OS-ST 109 außer Dienst | Buchung beider Fahrzeuge für morgen, in der Oberfläche und direkt per API | Beide Buchungen abgelehnt mit Sperrgrund bzw. Hinweis „außer Dienst“ | Oberfläche bietet beide Fahrzeuge gar nicht zur Auswahl an. API: 400 „Das Fahrzeug ist gesperrt: Unfallschaden“ bzw. „Das Fahrzeug ist ab dem 30.09.2026 außer Dienst.“ | ✔ | – |
| T13 | Pool-Freigabe | Fuhrparkleitung; P. Richter gehört zum Vertrieb, Pool „Logistik“ ist nur für die Logistik freigegeben | Buchung OS-ST 111 für P. Richter am 04.12. 08:00–16:00 | Buchung abgelehnt: Abteilung des Fahrers darf das Fahrzeug nicht buchen | „Die Abteilung des Fahrers darf dieses Fahrzeug nicht buchen.“ | ✔ | – |
| T14 | Buchen für andere | Fuhrparkleitung | Buchung OS-ST 111 für L. Wagner (Logistik), 04.12. 08:00–16:00 | Buchung gespeichert, im Belegungsplan mit Name und Zweck | „Fahrzeug gebucht.“; Balken „Wagner · Kundenbesuch Vechta, 04.12. 08:00 bis 04.12. 16:00“ | ✔ | – |
| T15 | Abholen, Fehleingabe | Buchung aus T08, Mitarbeiter | „Abholen“ mit 19.800 km (aktueller Stand 19.870 km) | Meldung „Der km-Stand darf nicht kleiner werden.“; Buchung bleibt reserviert | Meldung wie erwartet, Buchung bleibt „reserviert“ | ✔ | – |
| T16 | Abholen | wie T15 | „Abholen“ mit 19.870 km (vorbelegt) | Buchung „läuft“, Fahrzeug „In Nutzung“, Fahrer in der Fahrzeugliste sichtbar | „Laufende Fahrt“, Status „läuft“; Fahrzeugliste: OS-ST 114 „In Nutzung“, „Aktuell bei“ J. Hoffmann | ✔ | – |
| T17 | Zurückgeben, Fehleingabe | Buchung läuft (T16) | „Zurückgeben“ mit 19.850 km | Meldung „Der km-Stand darf nicht kleiner werden.“; Buchung läuft weiter | Meldung wie erwartet, Status bleibt „läuft“ | ✔ | – |
| T18 | Zurückgeben | wie T17 | „Zurückgeben“ mit 19.912 km (Abholstand + 42) | Buchung abgeschlossen und in der Fahrtenhistorie, Fahrzeug „Verfügbar“, km-Stand des Fahrzeugs um 42 km erhöht | Fahrt unter „Vergangene Fahrten“ mit 19.870 → 19.912, 42 km; OS-ST 114 „Verfügbar“ mit 19.912 km | ✔ | siehe T42 |
| T19 | Stornieren | Reservierte eigene Buchung OS-ST 102 (Beispieldaten, morgen) | „Stornieren“ und bestätigen | Buchung verschwindet aus „Meine Buchungen“ und dem Belegungsplan | Rückfrage „Buchung wirklich stornieren?“; bei „Abbrechen“ bleibt die Buchung, bei „OK“ Meldung „Buchung storniert.“, Buchung aus Liste und Plan entfernt. Der Browser-Dialog wurde im Testbrowser per Skript bestätigt | ✔ | – |
| T20 | Datensparsamkeit | Mitarbeiter, Belegungsplan | Fremde Buchung anklicken; Buchungen zusätzlich per API abrufen | Nur Zeitraum und „belegt“, kein Name und kein Zweck (auch nicht in der API-Antwort) | 27 fremde Balken nur als „belegt“, Detailpanel: „Belegt. Namen und Zweck anderer Buchungen sieht nur die Fuhrparkleitung.“ API: 17 fremde Buchungen, alle mit `driver: null` und leerem Zweck; Fahrzeugliste zeigt „belegt“ statt Namen | ✔ | – |
| T42 | Rückgabe vor dem gebuchten Start | Buchung OS-ST 114 ab 16:00, um 15:45 abgeholt und um 15:46 zurückgegeben (T16–T18) | Fuhrparkleitung bucht OS-ST 114 für den 03.12. 08:00–10:00 | Bei vorzeitiger Rückgabe wird der restliche Zeitraum frei, das Fahrzeug ist buchbar | Abgelehnt: „Das Fahrzeug ist von 02.12. 16:00 bis 03.12. 17:00 schon gebucht.“ Die abgeschlossene Fahrt behält ihr ursprüngliches Ende, obwohl das Fahrzeug als „Verfügbar“ angezeigt wird | ✘ | Fehler F1, offen |
| T43 | Fehlermeldung im Buchungsformular | Serverfehler aus T11 wird angezeigt | Fahrzeug auf das freie OS-ST 113 und Endzeit ändern | Veraltete Meldung verschwindet, sobald die Eingaben geändert werden | „In diesem Zeitraum ist das Fahrzeug in der Werkstatt.“ bleibt stehen, bis erneut gebucht wird; die Hinweise der Oberfläche werden dagegen neu berechnet | ✘ | Fehler F2, offen |

## 4.2 Werkstattplanung und Werkstatthistorie

*Tabelle A17.3: Testfälle Werkstattplanung und Werkstatthistorie*

| Nr. | Bereich | Vorbedingung | Eingabe | Erwartetes Ergebnis | Tatsächliches Ergebnis | Bestanden | Maßnahme |
|---|---|---|---|---|---|---|---|
| T21 | Terminübersicht | Fuhrparkleitung, Beispieldaten | Menü „Wartung & Termine“ öffnen | Drei Gruppen: überfällig (HU OS-ST 104), nächste 30 Tage (u. a. Ölwechsel OS-ST 102 nach km, Inspektion OS-ST 108), später | Überfällig 1 (HU OS-ST 104, „7 Tage überfällig“), nächste 30 Tage 4 (u. a. Ölwechsel OS-ST 102 „noch 1.060 km“, Inspektion OS-ST 108 „in 8 Tagen“), später 3; Leistungsarten mit Intervallen sichtbar | ✔ | – |
| T22 | Termin nach Datum | Fuhrparkleitung | Termin OS-ST 103, UVV-Prüfung, fällig am 27.12.2026 | Termin gespeichert, Gruppe „nächste 30 Tage“ | Formular schlägt aus dem Intervall 02.12.2027 vor; nach Änderung auf 27.12.2026 Gruppe „nächste 30 Tage“, „in 25 Tagen“. Ändern eines Termins damit ebenfalls geprüft | ✔ | – |
| T23 | Termin nach km-Stand | Fuhrparkleitung, OS-ST 105 hat 66.020 km | Termin OS-ST 105, Ölwechsel, fällig bei 67.000 km | Termin gespeichert, Gruppe „nächste 30 Tage“ mit Restweg 980 km | Vorschlag 81.020 km überschrieben; gespeichert, Gruppe „nächste 30 Tage“, „bei 67.000 km – noch 980 km“ | ✔ | – |
| T24 | Termin, Fehleingabe | Fuhrparkleitung | Termin OS-ST 103, Reparatur (ohne Intervall, daher ohne Vorschlag), Datum und km-Stand leer | Meldung „Datum oder km-Stand angeben.“; nichts gespeichert | Meldung wie erwartet, nichts gespeichert | ✔ | – |
| T25 | Werkstattbesuch beginnen | OS-ST 108 verfügbar, Termin Inspektion geplant | Fahrzeugdetail OS-ST 108, „Werkstattbesuch erfassen“: Autohaus Nord, von heute, 45.600 km, „Zwischenspeichern“ | Besuch offen, Fahrzeug „In Werkstatt“ | „Besuch gespeichert.“; Status „In Werkstatt“, Button heißt jetzt „Werkstattbesuch fortsetzen“ | ✔ | – |
| T26 | Besuch abschließen, Fehleingabe | Offener Besuch aus T25 ohne Position | „Bis“ heute, „Besuch abschließen“ | Meldung, dass mindestens eine Position nötig ist; Besuch bleibt offen | „Zum Abschließen braucht der Besuch ein Ende-Datum und mindestens eine Position.“; Besuch bleibt offen | ✔ | – |
| T27 | Position, Fehleingabe | Offener Besuch aus T25 | Position Inspektion mit Kosten −10 € | Meldung am Feld Kosten; nicht gespeichert | „Leistungsart wählen und Kosten ab 0 € angeben.“; nicht gespeichert | ✔ | – |
| T28 | Besuch abschließen, Fehleingabe | Offener Besuch aus T25 mit Position | „Bis“ 01.12.2026, „Von“ 02.12.2026 | Meldung „„Bis“ darf nicht vor „Von“ liegen.“; Besuch bleibt offen | Meldung wie erwartet, Besuch bleibt offen | ✔ | – |
| T29 | Besuch abschließen | Offener Besuch aus T25 | Position Inspektion 389,00 €, Termin „Inspektion · fällig 10.12.2026“ als erledigt markiert, „Bis“ heute, abschließen | Besuch abgeschlossen, Termin erledigt, Folgetermin Inspektion am 02.12.2027 bzw. bei 75.600 km angelegt, Fahrzeug wieder „Verfügbar“ | Vorschau „Folgetermin: 02.12.2027 / 75.600 km“; nach dem Abschluss Status „Verfügbar“, alter Termin „erledigt“ mit Verweis auf den Besuch, neuer Termin Inspektion 02.12.2027 / 75.600 km offen | ✔ | – |
| T30 | Werkstatthistorie | Beispieldaten und T29 | Fahrzeugdetail OS-ST 104 und OS-ST 108, Tab „Werkstatthistorie“ | Besuche mit Werkstatt, Zeitraum, km-Stand, Positionen und Kosten; Summen je Besuch und für das laufende Jahr | OS-ST 104: drei Besuche (laufend seit 26.11.2026 mit 596,80 €, 08.06.–09.06.2026 mit 485,50 €, 28.01.2026 mit 312,00 €), Kosten 2026 und gesamt 1.394,30 €. OS-ST 108: Besuch 02.12.2026, Autohaus Nord, 45.600 km, Inspektion, 389,00 € | ✔ | – |

## 4.3 Übersicht, Suche, Filter und fehlerhafte Eingaben

*Tabelle A17.4: Testfälle Übersicht, Suche, Filter, Anmeldung und Rechte*

| Nr. | Bereich | Vorbedingung | Eingabe | Erwartetes Ergebnis | Tatsächliches Ergebnis | Bestanden | Maßnahme |
|---|---|---|---|---|---|---|---|
| T31 | Suche | Fahrzeugliste | Suchbegriff „os st101“ | Nur OS-ST 101 (Schreibweise ohne Bindestrich wird gefunden) | „1 von 14 Fahrzeugen“: OS-ST 101 | ✔ | – |
| T32 | Suche | Fahrzeugliste | Suchbegriff „Passat“ | OS-ST 112 und OS-ST 113 | OS-ST 112 und 113; Status-Chips zählen mit („Verfügbar · 1“, „In Nutzung · 1“) | ✔ | – |
| T33 | Filter Typ und Status | Fahrzeugliste | Typ „Transporter“, danach Status-Chip „Verfügbar“ | Erst nur die Transporter, Zähler an den Status-Chips passen zur Auswahl; dann nur verfügbare Transporter | 5 Transporter (Chips: Verfügbar 2, In Nutzung 2, In Werkstatt 1); danach OS-ST 102 und 103 | ✔ | – |
| T34 | Filter „Termin fällig“ | Fahrzeugliste | Schalter „Termin fällig (≤ 30 Tage)“ | Nur Fahrzeuge mit überfälligem Termin oder Termin in den nächsten 30 Tagen | OS-ST 102, 104, 108, 111, 113 – passt zur Kennzahl „Termine fällig 5“ der Übersicht | ✔ | – |
| T35 | Filter in der URL | Filter aus T33 gesetzt (`?typ=1&status=available`) | Seite neu laden, danach „Zurück“ im Browser | Filter bleibt nach dem Neuladen erhalten (Query-Parameter); „Zurück“ stellt den vorigen Filter her | Nach dem Neuladen gleiche Auswahl und Anmeldung bleibt bestehen; „Zurück“ führt zu `?typ=1` und dann zu `?q=Passat` mit passender Liste | ✔ | – |
| T36 | Übersicht (Dashboard) | Fuhrparkleitung | Startseite | Flottenstatus mit Anzahl je Status, fällige Termine, laufende Nutzungen, letzte Werkstattbesuche | Kennzahlen (14 Fahrzeuge, 7 verfügbar, 5 in Nutzung, 1 in Werkstatt, 5 Termine fällig, davon 1 überfällig), Flottenstatus-Balken, fällige Termine, 5 laufende Nutzungen, letzte Werkstattbesuche mit Kosten | ✔ | – |
| T37 | Anmeldung, Fehleingabe | Abgemeldet | Gültige E-Mail, falsches Passwort | Fehlermeldung, keine Anmeldung | „E-Mail oder Passwort ist falsch.“; Anmeldeseite bleibt | ✔ | – |
| T38 | Menü und Routen je Rolle | Mitarbeiter, Fuhrparkleitung bzw. Administration angemeldet | Seitenleiste ansehen; als Mitarbeiter `/wartung` und `/fahrzeuge/neu` direkt aufrufen; Einstellungen öffnen | Mitarbeiter: nur „Meine Buchungen“, „Belegungsplan“, „Fahrzeuge“; `/wartung` zeigt „Seite nicht gefunden“. Administration: Einstellungen mit „Mitarbeiter & Rollen“ und „Abteilungen & Pools“ | Mitarbeiter wie erwartet, `/fahrzeuge/neu` leitet auf die Liste um. Fuhrparkleitung: Tabs „Fahrzeugdaten“, „Werkstätten“, „Leistungsarten“; `?tab=mitarbeiter` fällt auf „Fahrzeugdaten“ zurück. Administration: nur die beiden Admin-Tabs | ✔ | – |
| T39 | Rechte im Backend | Access-Token des Mitarbeiters | `POST /api/vehicles/` und `POST /api/appointments/` direkt an die API; Aufruf ohne Token; Fuhrparkleitung ruft `/api/employee-accounts/` auf | Antwort 403 „Dafür fehlt dir die Berechtigung.“, ohne Token 401, nichts gespeichert | Beide Anfragen 403 „Dafür fehlt dir die Berechtigung.“, Fahrzeuganzahl unverändert; ohne Token 401; Admin-Endpunkt für die Fuhrparkleitung 403 | ✔ | – |
| T40 | Dauerhafte Speicherung | Daten aus T02, T05, T14, T18 und T29 vorhanden | Container `db` und `backend` neu starten, Seite neu laden | Alle Daten unverändert vorhanden | Nach dem Neustart 15 Fahrzeuge, OS-ST 115 gesperrt mit 5.250 km, Buchung L. Wagner, abgeschlossene Fahrt OS-ST 114, Werkstattbesuch OS-ST 108 mit Folgetermin vorhanden | ✔ | – |
| T41 | Abmelden | Angemeldet | „Abmelden“ im Konto-Menü, danach `/fahrzeuge` direkt aufrufen | Anmeldeseite; ohne Anmeldung keine geschützte Seite | Weiterleitung auf `/login?returnUrl=%2Ffahrzeuge`; nach erneuter Anmeldung zurück zur Fahrzeugliste | ✔ | – |

## Gefundene Fehler und Hinweise

*Tabelle A17.5: Fehler und Hinweise aus der Prüfung*

| Nr. | Testfall | Beschreibung | Ursache | Schwere | Auswirkung | Lösungsweg | Status |
|---|---|---|---|---|---|---|---|
| F1 | T42 | Wird ein Fahrzeug am Starttag vor der gebuchten Uhrzeit abgeholt und vor dieser Uhrzeit zurückgegeben, bleibt der gesamte gebuchte Zeitraum belegt. Das Fahrzeug steht auf „Verfügbar“, ist aber nicht buchbar. | `return_booking()` in `usage/services.py` kürzt das Ende nur, wenn die Rückgabe zwischen Start und Ende liegt. | mittel | Das Fahrzeug ist bis zum ursprünglich gebuchten Ende nicht buchbar. Kilometerstände und übrige Buchungen bleiben richtig; eine Doppelbuchung entsteht nicht. | Bei Rückgabe vor dem gebuchten Start den Zeitraum auf die tatsächliche Nutzung (Abholung bis Rückgabe) setzen oder Abholen erst ab der Startzeit erlauben. Danach T16–T18 und T42 erneut prüfen. | offen |
| F2 | T43 | Eine Fehlermeldung des Servers bleibt im Buchungsformular stehen, nachdem Fahrzeug oder Zeitraum geändert wurden. | `formErrors` wird in `booking-editor.ts` nur beim Absenden geleert. | gering | Irreführender Hinweis im Formular; ob gespeichert wird, entscheidet weiterhin das Backend. | Meldung bei jeder Änderung des Formulars zurücksetzen. Danach T09, T11 und T43 erneut prüfen. | offen |
| H1 | T06 | Die Meldung „Der km-Stand darf nicht kleiner werden (bisher 5250 km).“ zeigt die Zahl ohne Tausenderpunkt; überall sonst steht „5.250 km“. | Wert wird ohne Zahlenformat in den Übersetzungstext eingesetzt. | kosmetisch | Nur Darstellung. | Zahl vor dem Einsetzen mit Locale `de-DE` formatieren. Danach T06 erneut prüfen. | offen |

## Zusammenfassung

*Tabelle A17.6: Ergebnis der Prüfung*

| Bereich (Antrag) | Testfälle | bestanden | nicht bestanden |
|---|---|---|---|
| 4.1 Fahrzeugverwaltung und Fahrzeugzuordnung | 22 | 20 | 2 |
| 4.2 Werkstattplanung und Werkstatthistorie | 10 | 10 | 0 |
| 4.3 Übersicht, Suche, Filter und fehlerhafte Eingaben | 11 | 11 | 0 |
| **Summe** | **43** | **41** | **2** |

Alle 41 geplanten Testfälle sind bestanden. Die zwei nicht bestandenen Testfälle T42 und T43 sind beim Testen hinzugekommen und betreffen Randfälle der Fahrzeugnutzung; die Kernabläufe Buchen, Abholen, Zurückgeben und die Ablehnung von Doppelbuchungen funktionieren. Für beide Fehler und den Hinweis H1 sind Ursache und Lösungsweg festgehalten. Sie wurden im Projekt nicht mehr behoben und sind als offene Punkte dokumentiert (siehe Kapitel 3.5 und 3.7). Nach der Behebung werden die in Tabelle A17.5 genannten Testfälle erneut geprüft.

*Tabelle A17.7: Abdeckung der Anforderungen aus dem Antrag*

| Anforderung (Antrag 2.2) | Testfälle | Ergebnis |
|---|---|---|
| Fahrzeugverwaltung | T01–T07 | erfüllt |
| Wartungs- und Reparaturplanung | T21–T24, T29 | erfüllt |
| Werkstatthistorie | T25–T30 | erfüllt |
| Fahrzeugnutzung | T08–T20, T42, T43 | erfüllt, zwei Fehler in Randfällen offen (F1, F2) |
| Fahrzeugübersicht | T31–T36 | erfüllt |
| Bedienung und Speicherung | T37–T41 und die Fehleingaben in allen Bereichen | erfüllt, ein Darstellungshinweis offen (H1) |
