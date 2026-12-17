# 3.6 Bereitstellung, Übergabe und Benutzerhinweise

<!-- Schritt 13 des Dokumentationsplans. Ziel: ~0,5 Seite (rund 300 Wörter), keine Tabelle und keine Abbildung
     im Text; Einrichtung steht in A19, Bedienung in A20.
     Quellen: fleetview/README.md, docker-compose.yml, .env.example, fleetview.backend/entrypoint.sh, Dockerfiles,
     nginx.conf, accounts/models.py (EmployeeManager), accounts/migrations/0002, vehicles/migrations/0002,
     config/settings.py; A3 (Arbeitspakete 4.5, 4.6, 5.2), A4 (07.12. und 10.12.2026), Kapitel 1.3 und 2.3.

     Im Code geprüft:
     - entrypoint.sh: migrate, collectstatic, Seed-Befehle nur bei DJANGO_SEED_DEMO=true, dann gunicorn.
     - Migrationen legen die drei Rollen, die Abteilung „Logistik“ und den Pool „Logistik“ an (auch ohne Seed).
     - createsuperuser vergibt nur die Rolle employee; Rolle admin muss im Django-Admin ergänzt werden (→ A19).
     - Datenbank im benannten Volume db-data: bleibt bei Neubau der Container erhalten, nur „down -v“ löscht sie.
     - Refresh-Cookie standardmäßig Secure (REFRESH_COOKIE_SECURE=true), nginx lauscht nur auf HTTP.
       Browser speichern Secure-Cookies über HTTP nur bei localhost (Hinweis aus Schritt 7).

     ANNAHMEN, BITTE PRÜFEN:
     - Projektumgebung = Linux-Server der IT-Abteilung mit Docker (wie in 2.3). Lief die Bereitstellung nur auf dem
       Entwicklungsrechner, den ersten Absatz anpassen und den HTTPS-Satz streichen (localhost ist ohne HTTPS sicher).
     - Auf dem Server gab es kein Zertifikat; deshalb REFRESH_COOKIE_SECURE=false in der .env der Projektumgebung,
       HTTPS als Aufgabe der IT für den Produktivbetrieb. Falls doch HTTPS vor nginx lief, Satz entsprechend ändern.
     - Bereitstellung am 07.12.2026 vor der Abnahme (A4). Übergabe der Hinweise A19/A20 nach Arbeitspaket 5.2
       (10.12.2026). Was genau übergeben wurde (Repository-Zugang, Zugangsdaten), bitte bestätigen.

     Bewusst NICHT hier: Ablauf und Ergebnis der Abnahme → 4.1 / A18 (Schritt 14); Containeraufbau und nginx → 3.3.2;
     Umgebungsdatei, Migrationen, Beispieldaten → 3.4.1 (hier nur Bezug darauf). -->

Bereitgestellt wurde die Anwendung am Tag der Abnahme in der Projektumgebung der IT-Abteilung, einem Linux-Server mit Docker (siehe Kapitel 2.3). Weil Entwicklung, Prüfung und Bereitstellung dieselbe Compose-Konfiguration nutzen, genügte es, den geprüften Stand aus dem Repository zu holen, eine eigene Umgebungsdatei mit neuen Passwörtern und neuem Schlüssel anzulegen und die Container zu bauen und zu starten. Die Datenbank liegt in einem eigenen, von Docker verwalteten Speicherbereich (*Volume*) und bleibt erhalten, wenn die Container neu gebaut werden; spätere Versionen werden deshalb auf demselben Weg eingespielt, und die Migrationen passen das Schema beim Start an. Für die Abnahme waren die Beispieldaten eingeschaltet, damit die Vorführung dieselben Fälle zeigt wie die Prüfung (siehe Kapitel 3.5).

Eine Entscheidung betraf die Anmeldung: Das Cookie mit dem Refresh-Token wird nur über verschlüsselte Verbindungen gesendet (siehe Kapitel 3.4.1). Für die Projektumgebung lag kein Zertifikat vor, und ohne *HTTPS* wäre man nach jedem Neuladen der Seite abgemeldet gewesen. Da die Umgebung nur im internen Netz erreichbar ist und ausschließlich Beispieldaten enthält, wurde diese Einschränkung dort per Umgebungsvariable abgeschaltet. Für den Produktivbetrieb ist HTTPS mit einem Zertifikat der IT-Abteilung Voraussetzung; danach wird die Einschränkung wieder eingeschaltet.

Übergeben wurden der Quellcode im Git-Repository, die *Einrichtungshinweise* für die IT-Abteilung und die *Benutzerhinweise* für die Logistik. Die Einrichtungshinweise beschreiben Voraussetzungen, Umgebungsvariablen, Start, das Anlegen des ersten Admin-Kontos sowie Aktualisierung und Datensicherung (siehe Anhang A19). Die Benutzerhinweise sind nach Rollen gegliedert, weil jede Rolle nur ihre eigenen Abläufe braucht: Mitarbeiter buchen, holen ab und geben zurück, die Fuhrparkleitung pflegt Fahrzeuge, plant Termine und schließt Werkstattbesuche ab (siehe Anhang A20). Statt eigener Bilder verweisen sie auf die Screenshots in Anhang A15. Den Produktivbetrieb richtet die IT-Abteilung nach Projektende ein (siehe Kapitel 1.3): ohne Beispieldaten, mit HTTPS und mit den echten Fahrzeugen, die die Fuhrparkleitung selbst erfasst.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

- [ ] **Annahmen prüfen** (Kommentarblock oben): Projektumgebung Linux-Server, kein Zertifikat → `REFRESH_COOKIE_SECURE=false`, Umfang der Übergabe. Bei Abweichung die betroffenen Sätze anpassen, ebenso den letzten Satz in 2.3.
- [ ] **Text einfügen:** Die drei Absätze unter die vorhandene Überschrift „Bereitstellung, Übergabe und Benutzerhinweise“ (3.6) kopieren, Formatvorlage **„Standard“**. *Kursive* Begriffe kursiv setzen (Strg + I): *Volume*, *HTTPS*, *Einrichtungshinweise*, *Benutzerhinweise*.
- [ ] **Abkürzungsverzeichnis ergänzen** (alphabetisch einsortieren, falls noch nicht vorhanden): **HTTPS** – Hypertext Transfer Protocol Secure, direkt unter HTTP. *Volume* braucht keinen Eintrag, es wird im Satz selbst erklärt.
- [ ] **Anhänge A19 und A20:** Inhalt aus `entwurf/A19-einrichtungshinweise.md` und `entwurf/A20-benutzerhinweise.md` unter die vorhandenen Überschriften „A19 Einrichtungshinweise“ und „A20 Benutzerhinweise“ einfügen (ohne Kommentarblöcke und ohne den Abschnitt „Für dich in Word zu tun“). Gestaltung wie A5/A17: Fließtext **8 pt**, Zwischenüberschriften **10 pt fett**, Tabellen „Einfache Tabelle 3“ mit 8 pt und Beschriftung **über** der Tabelle (**Verweise › Beschriftung einfügen**, „Tabelle“, nur den Text nach dem Doppelpunkt). Befehle in der Formatvorlage **„Quellcode“**. Beide Anhänge im **Hochformat** (sie stehen nach dem Abschnittsumbruch hinter A17) und mit „Seitenumbruch oberhalb“ der Überschrift.
- [ ] **Querverweise in A20:** Die Angaben „Abbildung 19“ bis „Abbildung 24“ (Nummern nach dem Stand vom 17.12.2026) durch **Querverweise** auf die Screenshots in A15 ersetzen (Verweistyp „Abbildung“, „Nur Kategorie und Nummer“, Feld mit `\* CHARFORMAT`, damit es 8 pt bleibt). Zuordnung: 19 Anmeldeseite, 20 Belegungsplan aus Sicht eines Mitarbeiters, 21 Buchungsformular mit Hinweis auf eine Überschneidung, 22 Fahrzeugliste mit Statusfilter, 23 Fahrzeugformular mit Prüfung von FIN und Kennzeichen, 24 Werkstattbesuch abschließen mit Vorschau des Folgetermins.
- [ ] **Querverweise im Text:** 3.6 verweist auf Kapitel 1.3, 2.3, 3.4.1 und 3.5 sowie Anhang A15, A19 und A20; in der Endkontrolle (Schritt 15) prüfen.
- [ ] **Umfang notieren:** Seite am Ende von 3.6 und Seitenzahl des Anhangs nach dem Einfügen notieren. A19 und A20 zusammen sind rund 3 Seiten; gekürzt wird in Schritt 15.
- [ ] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**, bei Rückfrage „Gesamtes Verzeichnis aktualisieren“.
