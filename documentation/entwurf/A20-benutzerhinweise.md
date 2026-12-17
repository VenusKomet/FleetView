# A20 Benutzerhinweise

<!-- Schritt 13 des Dokumentationsplans. Verweis aus Kapitel 3.6. Zielgruppe: Mitarbeiter, Fuhrparkleitung und
     Admin der Logistik. Umfang ~1,5 Seiten (8 pt). Format in Word wie A19: Fließtext 8 pt, Zwischenüberschriften
     10 pt fett, nummerierte Schritte als Liste.

     Entscheidung: KEINE neuen Screenshots. Der Plan sieht Benutzerhinweise „mit Screenshots“ vor; die passenden
     Ansichten (Anmeldung, Belegungsplan, Buchungsformular, Fahrzeugliste, Fahrzeugformular, Werkstatt-Panel)
     stehen schon in A15. Neue Bilder würden den Anhang, der mit 42 Seiten schon über der Grenze von 30 liegt,
     um 2–3 Seiten verlängern. Darum Querverweise auf A15 (Abbildung 19–24, Stand 17.12.2026).

     Quellen: fleetview.app/public/i18n/de.json (alle Beschriftungen von Schaltflächen und Feldern wörtlich
     übernommen), app.routes.ts und *.routes.ts (wer welche Seite sieht), usage/rules.py (Abholen ab dem
     Buchungstag, km-Stand), usage/views.py (Abholen und Zurückgeben nur eigene Buchungen in „Meine Buchungen“),
     settings.py (Refresh-Token 8 Std.), Kapitel 3.3.4/3.3.5 (Navigation, Rollen).

     Bewusst NICHT hier: Regeln und ihre Begründung → 3.3.5, 3.4.x; Einrichtung und erstes Admin-Konto → A19. -->

Diese Hinweise beschreiben die wichtigsten Abläufe für jede Rolle (siehe Kapitel 3.6). Welche Menüpunkte jemand sieht, hängt von seinen Rollen ab; wer mehrere Rollen hat, findet alle zugehörigen Abläufe. Die genannten Abbildungen stehen in Anhang A15.

### 1 Für alle: Anmelden und Konto

- **Anmelden** mit der dienstlichen E-Mail-Adresse und dem Passwort (siehe Abbildung 19). Die Anmeldung bleibt einen Arbeitstag lang bestehen, auch wenn die Seite neu geladen wird.
- **Konto-Menü** oben rechts: **Passwort ändern** (beim ersten Mal das Startpasswort ersetzen) und **Abmelden**.
- Bei einer Fehleingabe erscheint die Meldung direkt am betroffenen Feld; die Eingaben bleiben erhalten.

### 2 Mitarbeiter: Fahrzeug buchen, abholen und zurückgeben

Mitarbeiter sehen die Seiten **Meine Buchungen**, **Belegungsplan** und **Fahrzeuge** und buchen nur für sich selbst. Im Belegungsplan erscheinen fremde Buchungen nur als „belegt“ (siehe Abbildung 20).

**Fahrzeug buchen**
1. Im **Belegungsplan** auf einen freien Tag in der Zeile des gewünschten Fahrzeugs klicken oder oben **Fahrzeug buchen** wählen.
2. Fahrzeug, **Von (Tag)**, **Uhrzeit von**, **Bis (Tag)**, **Uhrzeit bis** und den **Zweck** eintragen.
3. Ist das Fahrzeug im Zeitraum schon gebucht oder in der Werkstatt, zeigt das Formular einen Hinweis und schlägt ein gleich langes freies Zeitfenster vor; **Freies Zeitfenster übernehmen** setzt es ein (siehe Abbildung 21).
4. **Buchen** wählen. Die Buchung steht danach unter **Meine Buchungen** und ist „reserviert“.

Eine reservierte Buchung lässt sich im Belegungsplan oder unter **Meine Buchungen** mit **Ändern** anpassen oder mit **Stornieren** zurücknehmen.

**Fahrzeug abholen**
1. Unter **Meine Buchungen** bei der nächsten Buchung **Abholen** wählen. Das ist ab dem ersten gebuchten Tag möglich.
2. Den vorgeschlagenen **km-Stand jetzt** mit dem Tacho vergleichen und bei Bedarf korrigieren.
3. **Abholen bestätigen** wählen. Die Buchung wird zur „laufenden Fahrt“.

**Fahrzeug zurückgeben**
1. Unter **Meine Buchungen** bei der laufenden Fahrt **Zurückgeben** wählen.
2. Den **km-Stand bei Rückgabe** vom Tacho eintragen. Er darf nicht kleiner sein als bei der Abholung.
3. **Rückgabe bestätigen** wählen. Die Fahrt erscheint unter „Vergangene Fahrten“ mit den gefahrenen Kilometern.

### 3 Fuhrparkleitung: Fahrzeuge, Termine und Werkstattbesuche

Die Fuhrparkleitung sieht zusätzlich die **Übersicht** als Startseite, **Wartung & Termine** und die **Einstellungen**. Sie kann im Buchungsformular unter **Fahrer** auch für andere Mitarbeiter buchen und sieht im Belegungsplan Namen und Zweck aller Buchungen.

**Fahrzeuge finden**
Unter **Fahrzeuge** grenzen die Suche (Kennzeichen, FIN, Modell oder Mitarbeiter), der Fahrzeugtyp, der Status und „Termin fällig“ die Liste ein (siehe Abbildung 22). Die Filter stehen in der Adresse der Seite; die gefilterte Liste lässt sich daher als Lesezeichen speichern oder weitergeben.

**Fahrzeug anlegen**
1. Unter **Fahrzeuge** auf **Fahrzeug anlegen** klicken.
2. **Kennzeichen** (Format wie OS-ST 101), **FIN** (17 Zeichen aus dem Fahrzeugschein, ohne I, O und Q), **Hersteller**, **Modell**, **Fahrzeugtyp**, **Baujahr**, **km-Stand** und **Pool** eintragen (siehe Abbildung 23).
3. Unter „Zustand“ bei Bedarf einen **Sperrgrund** eintragen, der das Fahrzeug für Buchungen sperrt, oder ein Datum **Außer Dienst ab**.
4. **Speichern** wählen. Fehlen Hersteller, Modell oder Typ in der Auswahl, werden sie zuerst unter **Einstellungen › Fahrzeugdaten** angelegt.

**Termin planen**
1. Unter **Wartung & Termine** auf **Termin planen** klicken (oder im Fahrzeugdetail im Reiter **Termine**).
2. **Fahrzeug** und **Leistungsart** wählen. **Fällig am** und **Fällig bei km-Stand** werden aus dem Intervall der Leistungsart vorgeschlagen; mindestens eines von beiden muss gefüllt sein.
3. **Speichern** wählen. Der Termin erscheint je nach Fälligkeit unter „Überfällig“, „Fällig in den nächsten 30 Tagen“ oder „Später“.

**Werkstattbesuch erfassen und abschließen**
1. Im Fahrzeugdetail **Werkstattbesuch erfassen** wählen oder unter **Wartung & Termine** beim Termin **Besuch erfassen**.
2. **Werkstatt**, **Von** und **km-Stand** eintragen. **Bis** bleibt leer, solange das Fahrzeug in der Werkstatt ist; mit **Zwischenspeichern** steht es so lange auf „In Werkstatt“ und ist nicht buchbar.
3. Nach dem Werkstattbesuch **Bis** eintragen und mit **+ Position** je Leistung die **Leistungsart**, eine Beschreibung und die **Kosten** erfassen.
4. Unter **Erledigt damit** die offenen Termine anhaken, die in der Werkstatt erledigt wurden. Darunter wird der Folgetermin aus dem Intervall angezeigt (siehe Abbildung 24).
5. **Besuch abschließen** wählen. Die angehakten Termine sind danach erledigt, die Folgetermine angelegt, und der Besuch steht in der **Werkstatthistorie** des Fahrzeugs.

### 4 Admin: Konten, Abteilungen und Pools

1. Unter **Einstellungen › Mitarbeiter & Rollen** mit **+ Mitarbeiter** ein Konto anlegen: Name, Personalnummer, E-Mail, Abteilung, mindestens eine Rolle und ein **Startpasswort**.
2. Scheidet jemand aus, das Konto bearbeiten und **Konto aktiv** abwählen. Die Person kann sich dann nicht mehr anmelden, ihre Buchungen bleiben erhalten.
3. Unter **Einstellungen › Abteilungen & Pools** festlegen, welche Abteilungen die Fahrzeuge eines Pools buchen dürfen, oder einen Pool als **Unternehmensweit** kennzeichnen.
