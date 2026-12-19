# 3.3.2 Architektur und Bereitstellung / 3.3.3 Datenmodell

<!-- Schritt 7 des Dokumentationsplans. Ziel: zusammen ~1,3 Seiten (rund 650 Wörter) plus Verteilungsdiagramm
     im Text (~⅕ Seite). Keine Tabelle im Text.
     Quellen: fleetview/docs/architektur.md (Leitentscheidungen, Datenfluss, Stores), fleetview/docs/datenmodell.md
     (Änderungen 1–3, Erweiterbarkeit), fleetview/docker-compose.yml, fleetview.app/nginx.conf, beide Dockerfiles,
     fleetview.backend/entrypoint.sh, fleetview.backend/*/models.py, ng-openapi-gen.json.
     Diagramme: diagrams/verteilung.puml (Text), diagrams/A8-relationen.dot (Anhang A8, Graphviz; Ausgabe als SVG und PNG), diagrams/A9-klassen.puml (Anhang A9).

     Bewusst NICHT hier, sondern später:
     - Reihenfolge der Statusregeln (außer Dienst > Werkstatt > Nutzung > gesperrt > verfügbar) → 3.4.2
     - ExclusionConstraint im Detail → 3.4.5; JWT/Refresh-Cookie im Detail → 3.4.1; Rollentabelle → 3.3.5

     HINWEIS FÜR SCHRITT 13 (Bereitstellung), im Code gefunden, betrifft diesen Text nicht:
     - docker-compose.yml gibt Port 5000 des Backends auch nach außen frei (für ng serve und die Typgenerierung).
       Auf dem Server ist das nicht nötig; dort reicht Port 8080 von nginx.
     - nginx lauscht nur auf HTTP. Das Refresh-Cookie ist standardmäßig „Secure“ (REFRESH_COOKIE_SECURE=True).
       Browser speichern Secure-Cookies über HTTP nur bei localhost. Auf dem Server ohne HTTPS bliebe die Anmeldung
       daher nach dem Neuladen der Seite nicht erhalten. Klären: HTTPS vor nginx (z. B. Zertifikat der IT) oder
       REFRESH_COOKIE_SECURE=false in der .env für die Projektumgebung.
       GEKLÄRT (18.12.2026): Auf dem Server ist HTTPS vorhanden, nur lokal nicht. Abbildung 1 zeigt deshalb „HTTPS“
       statt „HTTP :8080“ (Quelle, PNG und Word angepasst). -->

## 3.3.2 Architektur und Bereitstellung

Die Anwendung ist in drei Schichten aufgebaut. Die Oberfläche läuft als *Single-Page-Application* im Browser und lädt nach dem ersten Aufruf nur noch Daten, keine ganzen Seiten. Die Fachlogik stellt Django als REST-Schnittstelle bereit, die Daten liegen in PostgreSQL. Alle Regeln, etwa ob ein Fahrzeug im gewünschten Zeitraum frei ist oder ob jemand eine Aktion ausführen darf, prüft das Backend. Das Frontend prüft Eingaben nur vorab, damit der Nutzer sofort eine Rückmeldung erhält; umgehen lassen sich die Regeln dadurch nicht.

Jede Schicht läuft in einem eigenen *Container*, die *Docker Compose* gemeinsam startet (siehe Abbildung 1). Die IT-Abteilung betreibt ihre Server bereits mit Docker, und die Anwendung läuft auf dem Entwicklungsrechner und auf dem Server in derselben Umgebung. Die Daten liegen in einem *Volume* und bleiben erhalten, wenn die Container durch eine neue Version ersetzt werden. Django läuft nicht mit seinem Entwicklungsserver, sondern mit dem für den Betrieb gedachten Anwendungsserver *gunicorn*.

![Verteilungsdiagramm](../diagrams/png/verteilung.png)

*Abbildung 1: Verteilungsdiagramm der Anwendung*

Der Browser spricht ausschließlich mit dem Webserver *nginx*. Er liefert die übersetzte Angular-Anwendung als statische Dateien aus und leitet Anfragen an die Schnittstelle unter `/api` an das Backend weiter. Weil Oberfläche und Schnittstelle dadurch unter derselben Adresse erreichbar sind, entfallen Freigaben für fremde Adressen (*CORS*), und das Anmeldecookie kann streng auf diese Adresse beschränkt werden (siehe Kapitel 3.4.1).

Das Frontend ist nach fachlichen Bereichen gegliedert (Übersicht, Fahrzeuge, Nutzung, Wartung, Einstellungen). Die Daten eines Bereichs hält jeweils ein *Store*, und nur die Stores sprechen mit der Schnittstelle; ein zentraler Zustandsspeicher wäre für 14 Fahrzeuge überdimensioniert. Die Schnittstelle beschreibt sich selbst im Format *OpenAPI*, und daraus werden die Datentypen des Frontends automatisch erzeugt. Ändert sich ein Feld im Backend, zeigt der Compiler die betroffenen Stellen an, statt dass der Fehler erst im Browser auffällt.

## 3.3.3 Datenmodell

Das Datenmodell umfasst 14 Entitäten in vier Bereichen: Fahrzeuge mit ihren Stammdaten (Hersteller, Modell, Fahrzeugtyp, Pool), Mitarbeiter mit Abteilung und Rollen, die Nutzung in Form von Buchungen sowie die Wartung mit Leistungsarten, Terminen, Werkstätten, Werkstattbesuchen und deren Positionen. Anhang A8 zeigt das *relationale Datenmodell* mit allen Tabellen, Schlüsseln und Datentypen; die beiden m:n-Beziehungen sind darin als Zwischentabellen aufgelöst. Anhang A9 zeigt die Fachklassen mit ihren Methoden. Vier Entwurfsentscheidungen prägen das Modell.

**Buchung als eigene Entität.** Die Nutzung eines Fahrzeugs ist keine einfache Beziehung zwischen Fahrzeug und Mitarbeiter, sondern eine eigene Entität mit Zeitraum, Zweck, Kilometerständen und Status. Nur so kann ein Mitarbeiter dasselbe Fahrzeug mehrmals nutzen, und eine Reservierung lässt sich speichern, bevor ein Kilometer gefahren ist. Eine Buchung verweist zweimal auf einen Mitarbeiter: auf den Fahrer und auf die Person, die gebucht hat, weil die Fuhrparkleitung auch für andere bucht.

**Fahrzeugstatus wird berechnet.** Ein Fahrzeug ist „in Werkstatt“, solange ein Werkstattbesuch ohne Enddatum offen ist, „in Nutzung“, solange eine Buchung läuft, und „außer Dienst“ ab dem eingetragenen Datum. Gespeichert wird nur ein Sperrgrund, etwa nach einem Unfall, weil sich dieser Zustand aus keinen anderen Daten ergibt. Ein gespeichertes Statusfeld müsste bei jedem Abholen, Zurückgeben und Werkstattbesuch mitgeändert werden; würde das einmal vergessen, widersprächen sich Status und Daten. Die Berechnung beschreibt Kapitel 3.4.2.

**Rollen als eigene Tabelle.** Die Rechte hängen an Rollen, die in einer eigenen Tabelle stehen und den Mitarbeitern über eine m:n-Beziehung zugeordnet sind, statt an einem Administrator-Kennzeichen. So kann eine Person mehrere Rollen haben, das Backend prüft einheitlich nach Rollennamen (siehe Kapitel 3.3.5), und eine weitere Rolle ist nur ein neuer Datensatz. Der Mitarbeiter ist zugleich das Benutzermodell von Django. Das wurde vor der ersten Migration festgelegt, weil Django einen späteren Wechsel des Benutzermodells kaum zulässt.

**Pools für die spätere Erweiterung.** Damit die Ausweitung auf andere Abteilungen nicht verbaut ist (siehe Kapitel 1.3), gehört jedes Fahrzeug zu einem *Fahrzeug-Pool*. Buchen dürfen ihn die freigegebenen Abteilungen oder, wenn er unternehmensweit ist, alle Mitarbeiter. Im Projekt gibt es nur die Abteilung und den Pool „Logistik“; weitere Abteilungen erfordern neue Daten, aber keinen neuen Code.

Wo es möglich ist, sichert die Datenbank die Regeln selbst ab: Kennzeichen und FIN sind eindeutig, je Fahrzeug darf nur ein Werkstattbesuch offen sein, und überlappende Buchungen verhindert eine Ausschlussbedingung (siehe Kapitel 3.4.5). Datensätze, auf die noch verwiesen wird, lassen sich nicht löschen; ein ausgemustertes Fahrzeug wird außer Dienst gestellt, damit seine Historie erhalten bleibt.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt7-word.docx`). Abweichend von der Anleitung: A8-Diagramm als SVG mit **14,5 cm** Breite statt 15 cm, damit Überschrift, Absatz und Diagramm auf eine Seite passen (Absatz bleibt 11 pt). Tabellen A8.1/A8.2 im Stil von A7 (8 pt, erste Spalte nicht fett, Spaltenbreite 24/76 %), Schlussabsatz 8 pt wie in A5/A7. `/api` und Spaltennamen in normaler Schrift. Alle sieben Abkürzungen eingetragen. A9: Querformat-Abschnitt mit denselben Rändern wie A3/A4, Kopf- und Fußzeile von dort übernommen (nicht verknüpft, weil die Kopfzeile im Querformat breiter ist). Damit Text und Diagramm auf eine Seite passen, ist der A9-Absatz 8 pt und das Bild **11,4 cm hoch** (16 cm breit) statt 13,5 cm. A9 steht dadurch auf einer Seite, A10 beginnt danach wieder im Hochformat. Querverweis auf Abbildung 1 als Feld. Verzeichnisse aktualisiert. Offen bleibt nur die Prüfung der Kapitel-Querverweise in Schritt 15.

- [x] **Text einfügen:** 3.3.2 und 3.3.3 unter die vorhandenen Überschriften „Architektur und Bereitstellung“ und „Datenmodell“ kopieren und mit **Start › Formatvorlagen › „Standard“** formatieren. Die fett gesetzten Absatzanfänge in 3.3.3 („Buchung als eigene Entität.“ usw.) fett lassen, aber **nicht** als Überschrift formatieren. *Kursive* Fachbegriffe kursiv setzen (Strg + I). `/api` so setzen wie Pfade und Code in den übrigen Kapiteln (normale Schrift oder Courier New 10 pt).
- [x] **Abbildung 1 (Verteilungsdiagramm):** Zwischen dem zweiten und dritten Absatz von 3.3.2 eine leere Zeile einfügen, dort **Einfügen › Bilder › Dieses Gerät** › `diagrams/png/verteilung.png`, Breite **16 cm** (**Bildformat › Größe**, Seitenverhältnis gesperrt), Absatz zentriert. Darunter **Verweise › Beschriftung einfügen**, Bezeichnung „Abbildung“, Position **„Unter dem ausgewählten Element“**, Text „Verteilungsdiagramm der Anwendung“. Die kursive Zeile „Abbildung 1: …“ aus dem Markdown nicht mitkopieren. Weil das Bild vor den Abbildungen im Anhang steht, wird es nach dem Aktualisieren automatisch zu Abbildung 1; A3, A4 und A6 rücken auf 2 bis 4.
- [x] **Verweis „siehe Abbildung 1“:** Am besten als Querverweis anlegen, damit die Nummer stimmt: „Abbildung 1“ im Text markieren, **Verweise › Querverweis**, Verweistyp „Abbildung“, Verweis auf „Nur Kategorie und Nummer“, die Abbildung „Verteilungsdiagramm der Anwendung“ wählen, **Einfügen**.
- [x] **Abkürzungsverzeichnis ergänzen** (alphabetisch einsortieren): **CORS** – Cross-Origin Resource Sharing · **FK** – Fremdschlüssel (Foreign Key) · **HTTP** – Hypertext Transfer Protocol · **PK** – Primärschlüssel (Primary Key) · **SQL** – Structured Query Language · **TCP** – Transmission Control Protocol · **UK** – eindeutiger Schlüssel (Unique Key). HTTP, SQL und TCP stehen nur im Verteilungsdiagramm, PK, FK und UK nur in A8; wenn du das Verzeichnis knapp halten willst, reicht CORS, weil A8 die Kürzel selbst erklärt.
- [x] **Überschrift A8 umbenennen:** „A8 ER-Diagramm“ in **„A8 Relationales Datenmodell“** ändern (Formatvorlage bleibt).
- [x] **Anhang A8, Seite 1 (Diagramm):** A8 auf einer neuen Seite beginnen lassen (Cursor vor die Überschrift, **Layout › Umbrüche › Seite**). Den ersten Absatz aus „Text für Anhang A8“ unten einfügen. An der Stelle des Platzhalters „[Abbildung: …]“ **Einfügen › Bilder › Dieses Gerät** › `diagrams/svg/A8-relationen.svg` wählen. Word fügt SVG als Vektorgrafik ein, die Schrift bleibt dadurch auch im PDF scharf. Falls dein Word kein SVG annimmt, nimm `diagrams/png/A8-relationen.png`. Breite **15 cm** (Höhe dann rund 17,5 cm, Seitenverhältnis gesperrt), Hochformat, zentriert. Beschriftung darunter: **Verweise › Beschriftung einfügen**, „Abbildung“, „Unter dem ausgewählten Element“, Text „Relationales Datenmodell“. Passt das Bild nicht mehr auf die Seite, den Absatz darüber in 10 pt setzen.
- [x] **Anhang A8, Seite 2 (Tabellen):** Nach der Bildbeschriftung **Layout › Umbrüche › Seite**, dann die beiden Tabellen und den Schlussabsatz einfügen. Tabellen wie die übrigen Anhangtabellen anlegen: kursive Zeile „Tabelle A8.1: …“ bzw. „Tabelle A8.2: …“ löschen, **Verweise › Beschriftung einfügen**, „Tabelle“, „Über dem ausgewählten Element“, nur den Text nach dem Doppelpunkt eintragen („Datentypen der Spalten (PostgreSQL)“, „Wertebereiche und Integritätsbedingungen“). Schrift wie in A1/A2, Kopfzeile fett. Spaltennamen (im Markdown in `…`) in Courier New setzen oder normal lassen, wie in den übrigen Kapiteln.
- [x] **A2 und A3 in Word nachziehen:** In A2 (Pflichtenheft, Abschnitt 5 unter Tabelle „Gespeicherte Daten“) den Satz „Das vollständige Datenmodell zeigen das ER-Diagramm (Anhang A8) und das Klassendiagramm (Anhang A9).“ ersetzen durch „Alle Tabellen mit ihren Schlüsseln zeigt das relationale Datenmodell (Anhang A8), die Fachklassen das Klassendiagramm (Anhang A9).“ In A3 (Tabelle der Arbeitspakete, Zeile 2.2) in der letzten Spalte „ER- und Klassendiagramm (A8, A9)“ ersetzen durch „Relationales Datenmodell und Klassendiagramm (A8, A9)“.
- [x] **Anhang A9 im Querformat:** Das Klassendiagramm ist breiter als hoch. Vor der Überschrift „A9 Klassendiagramm“ **Layout › Umbrüche › Abschnittsumbrüche › Nächste Seite** einfügen, Cursor in A9 › **Layout › Ausrichtung › Querformat**. Vor der Überschrift „A10 …“ wieder **Nächste Seite** einfügen und dort **Hochformat** einstellen. Prüfen, dass Kopf- und Fußzeile im neuen Abschnitt mit dem vorigen verknüpft sind (**Kopf- und Fußzeile › Mit vorheriger verknüpfen** aktiv). Unter die Überschrift den Absatz aus „Text für Anhang A9“, darunter `diagrams/png/A9-klassen.png` mit **Höhe 13,5 cm** (Seitenverhältnis gesperrt; die Breite ergibt sich mit rund 19 cm), Beschriftung „Klassendiagramm der Fachklassen“.
- [ ] **Querverweise:** Der Text verweist auf Kapitel 1.3, 3.3.5, 3.4.1, 3.4.2 und 3.4.5 sowie auf die Anhänge A8 und A9. 3.3.5 und 3.4.x entstehen in späteren Schritten; in der Endkontrolle (Schritt 15) prüfen.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.

---

## Text für Anhang A8 (unter die Überschrift „A8 Relationales Datenmodell“)

Das Diagramm zeigt alle 16 Tabellen der Anwendung im Stand der Abnahme mit ihren Spalten und Schlüsseln (siehe Kapitel 3.3.3). Jeder Pfeil führt von einem Fremdschlüssel (FK) zum Primärschlüssel (PK) der Tabelle, auf die er verweist; UK kennzeichnet eindeutige Spalten, kursive Spalten dürfen leer sein. Die Farbe der Tabellenköpfe gibt den fachlichen Bereich an: Fahrzeuge und Stammdaten (blau), Mitarbeiter und Rechte (grün), Nutzung (violett), Wartung und Werkstatt (braun). Die beiden m:n-Beziehungen zwischen Pools und Abteilungen sowie zwischen Mitarbeitern und Rollen sind als Zwischentabellen mit zusammengesetztem Primärschlüssel aufgelöst. Die Bezeichner sind wie im Quellcode englisch.

*[Abbildung: Relationales Datenmodell, `diagrams/svg/A8-relationen.svg` bzw. `diagrams/png/A8-relationen.png`]*

*Tabelle A8.1: Datentypen der Spalten (PostgreSQL)*

| Datentyp | Spalten |
|---|---|
| bigint | alle Primär- und Fremdschlüssel |
| varchar(n) | Texte mit Höchstlänge, z. B. `license_plate` (12), `vin` (17), `email` (254), `password` (128, nur als Hash), `name` der Stammdaten (100), `purpose` (200) |
| text | `notes` |
| integer | `mileage`, `mileage_start`, `mileage_end`, `due_mileage`, `interval_km` |
| smallint | `year_of_manufacture`, `interval_months` |
| numeric(8,2) | `cost` |
| boolean | `is_company_wide`, `is_active` |
| date | `decommissioned_at`, `start_date`, `end_date`, `due_date` |
| timestamptz | `start_at`, `end_at`, `created_at` (Zeitpunkt mit Zeitzone) |

*Tabelle A8.2: Wertebereiche und Integritätsbedingungen*

| Tabelle | Bedingung |
|---|---|
| Role | `name` ist `employee`, `fleet_manager` oder `admin` |
| Vehicle | `vin` hat 17 Zeichen ohne I, O und Q; `license_plate` im Format „OS-ST 104“; `year_of_manufacture` ab 1980 |
| VehicleModel | `name` je Hersteller eindeutig |
| Booking | `status` ist `reserved`, `active`, `completed` oder `cancelled`; `end_at` liegt nach `start_at`; keine zwei nicht stornierten Buchungen desselben Fahrzeugs mit überlappendem Zeitraum |
| WorkshopVisit | `end_date` nicht vor `start_date`; je Fahrzeug höchstens ein Besuch ohne `end_date` |
| VisitItem | `cost` nicht negativ |
| Appointment | `status` ist `open`, `scheduled` oder `done`; `due_date` oder `due_mileage` muss gesetzt sein |
| ServiceType | Intervalle, wenn angegeben, mindestens 1 |
| alle Fremdschlüssel | ein Datensatz, auf den verwiesen wird, kann nicht gelöscht werden; Ausnahmen: Positionen werden mit ihrem Werkstattbesuch gelöscht, Einträge der Zwischentabellen mit dem Datensatz, zu dem sie gehören |

Eindeutigkeit, Pflichtspalten, die Bedingungen an Zeiträume und Termine sowie die Fremdschlüssel sichert die Datenbank selbst ab. Formate und Wertebereiche wie FIN, Kennzeichen, Baujahr und Status prüft Django, bevor ein Datensatz gespeichert wird. Das Benutzermodell von Django bringt bei Employee weitere technische Spalten mit (z. B. letzte Anmeldung), die nicht dargestellt sind.

## Text für Anhang A9 (unter die Überschrift „A9 Klassendiagramm“)

Das Diagramm zeigt die Fachklassen des Backends mit ihren Attributen und Methoden (siehe Kapitel 3.3.3). Das „+“ kennzeichnet öffentliche, das „-“ private Elemente. Mit „/“ markierte Attribute werden berechnet und nicht gespeichert, darunter der Fahrzeugstatus. Die Regeln für Buchungen und das Abschließen von Werkstattbesuchen liegen in eigenen Modulen mit Funktionen und sind deshalb als «Modul» dargestellt. Stammdatenklassen ohne eigene Logik, etwa Hersteller und Werkstatt, sind nur im Datenmodell (Anhang A8) enthalten.
