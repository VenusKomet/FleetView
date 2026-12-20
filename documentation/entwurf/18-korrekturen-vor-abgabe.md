# Korrekturen vor der Abgabe – Anleitung für Word

Grundlage: `Projektdokumentation.docx` vom 20.12.2026, 00:16 Uhr, und die Prüfung der PDF gegen `evaluation_criteria/`.

**Stand 20.12.2026: eingetragen.** Teil 1 bis 4 stehen in `Projektdokumentation.docx`. Der Stand davor liegt in `Projektdokumentation_vor-abgabekorrekturen-word.docx`. Offen sind die HTTPS-Frage und die neue PDF.

**Geprüft:** 15 Seiten Text, 30 Seiten Anhang, zusammen 52 Seiten, keine defekten Querverweise, Verzeichnisse aktualisiert. Der Text ist damit voll. Wer einen Satz verlängert, muss anderswo kürzen.

## Geklärte Angaben

Alle Angaben sind vom Autor am 20.12.2026 bestätigt und unten eingesetzt.

- [x] **Abnahme:** 17.12.2026, nicht 07.12.2026.
- [x] **Grund für den Verzug:** Das Wochenpensum wurde etwas reduziert. Dadurch verschob sich der Plan nach hinten, auch die Dokumentation, die am 11.12. fertig sein sollte.
- [x] **Prüfdatum:** 16.12.2026, wie in der ersten Fassung des Testprotokolls (Commit `634881d`).
- [x] **Begutachtung durch den Ausbilder:** Sie hat stattgefunden, aber nicht über Pull Requests je User Story. So steht es in 3.1.
- [x] **Daten in A1 und A2:** 10.11.2026 (Lastenheft 1.0), 16.11.2026 (Pflichtenheft 1.0) und 26.11.2026 (Version 1.1) stimmen und bleiben.
- [x] **Schreibweise des Namens:** „Artur Staub“ ist richtig, das Deckblatt bleibt. „Arthur“ im genehmigten Antrag ist ein Tippfehler.

## Teil 1: Muss vor der Abgabe geändert werden

Text aus „Bisher“ mit Strg+F suchen und nur diese Stelle ersetzen. Felder wie „Anhang A18“ oder „Tabelle 4“ dabei nicht überschreiben.

### 1.1 Termine

| Kapitel | Bisher | Neu |
|---|---|---|
| 2.2 | Das Projekt läuft vom 09.11. bis 11.12.2026 | Geplant ist das Projekt vom 09.11. bis 11.12.2026 |
| 2.2 | Die tatsächlichen Stunden werden in | Die tatsächlichen Stunden und Termine werden in |
| 4.1 | Die Abnahme fand am 07.12.2026 | Die Abnahme fand am 17.12.2026 |
| 4.2 | Der Rahmen von 80 Stunden wurde eingehalten, die Verteilung | Der Rahmen von 80 Stunden und damit auch die Kosten wurden eingehalten, die Verteilung |
| 4.2 | aufwendiger waren als erwartet. | aufwendiger waren. |
| A18, Tabelle 24 | 07.12.2026 | 17.12.2026 |

**4.2, neuer Absatz** nach „Analyse und Entwurf dauerten je eine Stunde länger …“:

> Weil das Wochenpensum reduziert wurde, verschoben sich die Termine: Die Entwicklung endete am 09.12. statt am 01.12., geprüft wurde am 16.12. statt am 02.12., abgenommen am 17.12. statt am 07.12. und die Dokumentation abgeschlossen am 20.12. statt am 11.12.2026.

Der Absatz darf nicht länger werden, sonst rutscht Tabelle 5 auf die nächste Seite. Die „16 Stunden Arbeitszeit pro Woche“ in 2.2 bleiben, weil dort der Plan steht.

Die Planungsdaten in Tabelle 1, im Absatz zu den Meilensteinen und in A4 bleiben. Dort steht der Plan.

A15 bleibt ebenfalls: Die Screenshots zeigen den 17.12.2026, also den Tag der Abnahme.

**A17:** Die Testdaten gehören zum Prüftag und ändern sich deshalb mit. Alle neuen Werte stammen aus der ersten Fassung des Protokolls.

| Stelle | Bisher | Neu |
|---|---|---|
| Einleitung | Geprüft wurde am 02.12.2026 | Geprüft wurde am 16.12.2026 |
| T09 | 09.12. 08:00–12:00 | 23.12. 08:00–12:00 |
| T10 | 03.12. 12:00 bis 03.12. 08:00 | 17.12. 12:00 bis 17.12. 08:00 |
| T13 | 04.12. 08:00–16:00 | 18.12. 08:00–16:00 |
| T14 | 04.12. 08:00–16:00 | 18.12. 08:00–16:00 |
| T22 | 27.12.2026 | 10.01.2027 |
| T28 | „Bis“ 01.12.2026, „Von“ 02.12.2026 | „Bis“ 15.12.2026, „Von“ 16.12.2026 |
| T29, Eingabe | fällig 10.12.2026 | fällig 24.12.2026 |
| T29, Ergebnis | 02.12.2027 | 16.12.2027 |
| T42 | 03.12. 08:00–10:00 | 17.12. 08:00–10:00 |

### 1.2 Git-Ablauf

Auf GitHub gibt es nur einen Pull Request (Nr. 19, Dokumentation). Die Anwendung liegt vollständig auf `feature/Initial-Program` und ist nicht in `main`.

**3.1, Absatz „Versioniert wurde mit Git …“ komplett ersetzen:**

> Versioniert wurde mit Git. Geplant war je User Story ein eigener Feature-Branch mit Pull Request. Tatsächlich entstand die Anwendung in einem gemeinsamen Feature-Branch, in dem jeder Funktionsbereich einen eigenen Commit hat. Der Ausbilder der IT-Abteilung begutachtete den Stand, damit die Umsetzung zu den Arbeitsweisen der Abteilung passt, die die Anwendung später betreut (/LN50/).

| Kapitel | Bisher | Neu |
|---|---|---|
| 1.1 | hat das Projekt betreut und die Pull Requests begutachtet | hat das Projekt betreut und die Umsetzung begutachtet |
| 1.5 | begutachtet die Pull Requests und übernimmt | begutachtet die Umsetzung und übernimmt |
| 2.1 | die Betreuung des Projektes samt Begutachtung der Pull Requests durch den Ausbilder | die Betreuung des Projektes samt Begutachtung durch den Ausbilder |
| 2.4, Tabelle 2 | (Projektbetreuung, Pull Requests) | (Projektbetreuung, Begutachtung) |

„Code-Review per Pull Request“ in A2 (Tabelle 11) bleibt. Das Pflichtenheft beschreibt den Plan, die Abweichung steht in 3.1.

### 1.3 Offene Fehler

| Kapitel | Bisher | Neu |
|---|---|---|
| 3.5, Überschrift | Manuelle Prüfung und **Fehlerbehebung** | Manuelle Prüfung und **offene Fehler** |
| 3.5, letzter Absatz | Danach werden die betroffenen Testfälle wiederholt. | Danach werden die Testfälle wiederholt. |
| 4.2 | weil F1, F2 und H1 erst später auffielen. Die Kosten bleiben damit unverändert. | bei denen F1, F2 und H1 auffielen. |

**Achtung bei der Überschrift:** Nur das Wort „Fehlerbehebung“ markieren und überschreiben. Wird die ganze Überschrift ersetzt, geht ihre Textmarke verloren, und in 3.1, 3.7 und 4.1 steht „Fehler! Verweisquelle konnte nicht gefunden werden.“

## Teil 2: Umfang und Quellen

| Kapitel | Bisher | Neu |
|---|---|---|
| 3.7 | Ziel und Umfang des Antrags blieben unverändert. Während der Implementierung wurden aber vier Erweiterungen | Das Ziel des Antrags blieb unverändert, der Umfang wurde erweitert. Während der Implementierung wurden vier Erweiterungen |
| 3.3.1 | bei personenbezogenen Daten wichtig ist. | bei personenbezogenen Daten wichtig ist (vgl. Django 2026). |
| 3.3.1 | beschreibt sie im Format OpenAPI. | beschreibt sie im Format OpenAPI (vgl. Django REST framework 2026). |
| 3.3.1 | weil es Zeiträume als Datentyp unterstützt. | weil es Zeiträume als Datentyp unterstützt (vgl. PostgreSQL 2026). |
| 3.3.1 | Damit lehnt die Datenbank selbst überlappende | Damit lehnt es selbst überlappende |
| 3.3.1 | Mit MySQL hingegen müsste die Anwendung das selbst absichern. | Mit MySQL müsste das die Anwendung absichern. |
| 3.3.1 | und HTTP-Anbindung selbst mitbringt. | und HTTP-Anbindung selbst mitbringt (vgl. Angular 2026). |
| 3.3.2 | auf dem Entwicklungsrechner ebenso wie auf dem Server der IT-Abteilung. | auf dem Entwicklungsrechner wie auf dem Server (vgl. Docker 2026). |
| 4.3 | gehören schon in die Prüfung der einzelnen User Story. | gehören schon in die Prüfung jeder User Story. |
| 4.3 | die ein Fahrzeug bisher bis zu ihrem Ende blockieren. | die ein Fahrzeug bisher blockieren. |

Die beiden Kürzungen in 4.3 schaffen den Platz für den neuen Absatz in 4.2 und die Quellen.

**Quellenverzeichnis komplett ersetzen.** Neu sind Django und PostgreSQL. NgRx und ngx-translate entfallen, weil der Text sie nicht nennt. Alle Adressen waren am 20.12.2026 erreichbar. Die Seiten vor der Abgabe einmal öffnen, damit das Abrufdatum stimmt.

> Angular: Dokumentation. 2026. – Online unter: https://angular.dev/ [20.12.2026]
>
> Django: Dokumentation. 2026. – Online unter: https://docs.djangoproject.com/ [20.12.2026]
>
> Django REST framework: Dokumentation. 2026. – Online unter: https://www.django-rest-framework.org/ [20.12.2026]
>
> Docker: Docker Docs. 2026. – Online unter: https://docs.docker.com/ [20.12.2026]
>
> PostgreSQL: Range Types. 2026. – Online unter: https://www.postgresql.org/docs/17/rangetypes.html [20.12.2026]
>
> Team Informationstechnik: Projektrahmenbedingungen. Lernfeld 12a, Lernsituation 12.3.0. Unterrichtsmaterial der BBS, 2026

## Teil 3: Benutzerhinweise (A20)

Schaltflächen und Menüpunkte **fett** wie im übrigen A20.

**Fahrzeug abholen und zurückgeben** – den einen Punkt durch drei ersetzen:

1. Ab dem ersten gebuchten Tag unter **Meine Buchungen** **Abholen** wählen.
2. Den km-Stand mit dem Tacho vergleichen, bei Bedarf korrigieren und **Abholen bestätigen** wählen.
3. Nach der Fahrt **Zurückgeben** wählen, den km-Stand vom Tacho eintragen und **Rückgabe bestätigen** wählen.

**Termin planen** – den einen Punkt durch drei ersetzen:

1. Unter **Wartung & Termine** **Termin planen** wählen.
2. Fahrzeug und Leistungsart angeben. Die Fälligkeit nach Datum und km-Stand wird aus dem Intervall vorgeschlagen.
3. **Speichern** wählen. Der Termin erscheint in der Gruppe seiner Fälligkeit.

**Neuer Abschnitt am Ende: „5 Bei Problemen“** (Überschrift wie „4 Admin: …“, darunter Aufzählungspunkte):

- **Früher losfahren:** Vor dem Abholen mit **Ändern** den Beginn der Buchung vorziehen. Sonst bleibt das Fahrzeug nach einer Rückgabe vor dem gebuchten Beginn bis zum gebuchten Ende belegt.
- **Meldung im Buchungsformular bleibt stehen:** Nach dem Ändern der Eingaben erneut **Buchen** wählen. Erst dann wird neu geprüft.
- **Passwort vergessen:** Der Admin trägt unter **Einstellungen › Mitarbeiter & Rollen** ein neues Passwort ein.
- **Ansprechpartner:** Bei Fragen zu Fahrzeugen und Terminen hilft die Fuhrparkleitung, bei Anmeldung und Störungen die IT-Abteilung.

## Teil 4: Layout

- [x] **„1 Zielbestimmung“ steht allein am Ende von S. ii:** Überschrift markieren, **Absatz › Zeilen- und Seitenumbruch › „Nicht vom nächsten Absatz trennen“**. Damit A2 trotzdem auf S. iv endet, den Text unter „8 Abnahme- und Testkriterien“ ersetzen:

  > Geprüft wird manuell im Browser mit Beispieldaten nach den drei Prüfschritten des Zeitplans, Regeln und Rechte zusätzlich an der REST-Schnittstelle. Die Abnahme ist erreicht, wenn alle Musskriterien in der Vorführung bei der Logistik nachgewiesen sind.

- [x] **Kapitel 3 auf neuer Seite beginnen:** Damit die Überschrift nach den Änderungen sicher auf S. 5 bleibt: Überschrift „3 Durchführung und Auftragsbearbeitung“ markieren, **Absatz › Zeilen- und Seitenumbruch › „Seitenumbruch oberhalb“**.
- [x] **Tabelle 15 (A5) bricht über zwei Seiten um:** Überschrift „4 Alternative: Fuhrparksoftware im Mietmodell (SaaS)“, Tabellenbeschriftung und die ganze Tabelle markieren, **Absatz › Zeilen- und Seitenumbruch › „Nicht vom nächsten Absatz trennen“**. Der Abschnitt steht dann vollständig auf S. viii.
- [x] **Abbildung 3, 4 und 5:** Beschriftung zentrieren (Strg + E) wie bei den übrigen Abbildungen.
- [x] **Einleitungen von A3, A4, A6 und A8:** Schriftgröße 8 pt wie in den übrigen Anhängen.
- [x] **Deckblatt:** Titel markieren, **Absatz › Zeilen- und Seitenumbruch › „Keine Silbentrennung“**, damit „zentralen“ nicht getrennt wird.
- [x] **A4 auf eigener Seite:** Mit der kleineren Einleitung in A3 rutschte die Überschrift von A4 auf S. v. Sie hat deshalb „Seitenumbruch oberhalb“ und steht wieder auf S. vi.

## Offen: HTTPS in Abbildung 1 und A19

Abbildung 1 zeigt HTTPS direkt bis zum Container. A19 nennt einen vorgeschalteten Webserver, der die Verschlüsselung übernimmt. Erst bei der IT-Abteilung klären, was stimmt. Stimmt A19, genügt in 3.6 diese Änderung (passt noch auf S. 13):

| Kapitel | Bisher | Neu |
|---|---|---|
| 3.6 | war auf dem Server bereits eingerichtet. | stellt dort ein vorgeschalteter Webserver bereit. |

## Zum Schluss

- [x] Nach „07.12.“ und „02.12.“ suchen. Treffer darf es nur noch bei den Planungsdaten (2.2) und als „statt am …“ in 4.2 geben.
- [x] **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
- [x] Nach „Fehler!“ suchen. Es darf keinen Treffer geben.
- [x] Seitenzahl prüfen: Der Text endet auf S. 15, der Anhang auf S. xxx, zusammen 52 Seiten.
- [ ] PDF neu erzeugen und die Größe prüfen (höchstens 5 MB).
