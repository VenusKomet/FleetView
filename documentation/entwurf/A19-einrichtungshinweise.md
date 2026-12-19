# A19 Einrichtungshinweise

<!-- Schritt 13 des Dokumentationsplans. Verweis aus Kapitel 3.6. Zielgruppe: IT-Abteilung. Umfang ~1,5 Seiten
     (8 pt). Format in Word wie A5/A17: Fließtext 8 pt, Zwischenüberschriften 10 pt fett, Tabellen „Einfache
     Tabelle 3“ 8 pt mit Beschriftung über der Tabelle, Befehle in der Formatvorlage „Quellcode“.
     Die kursiven Zeilen „Tabelle A19.n: …“ werden in Word durch echte Beschriftungen ersetzt.

     Quellen: fleetview/README.md, docker-compose.yml, .env.example, fleetview.backend/entrypoint.sh,
     config/settings.py, accounts/models.py (EmployeeManager, REQUIRED_FIELDS), accounts/admin.py,
     accounts/migrations/0002, vehicles/migrations/0002, accounts/management/commands/seed_demo.py.

     PRÜFUNG DER ANLEITUNG (17.12.2026, von Claude): Abschnitte 2 bis 6 in einer eigenen Compose-Instanz
     (`docker compose -p fleetview-a19`, Stand HEAD, DJANGO_SEED_DEMO=false) durchgespielt; Ergebnis siehe
     Abschnitt „Testlauf“ am Ende dieser Datei. Nicht geprüft: Betrieb auf einem Linux-Server und HTTPS.

     Bewusst NICHT hier: Warum Secure-Cookie / HTTPS → 3.6 und 3.4.1; Entwicklung mit ng serve (README) → nicht
     Teil der Übergabe; Bedienung → A20. -->

Diese Hinweise richten sich an die IT-Abteilung und beschreiben, wie die Anwendung auf einem Server mit Docker eingerichtet, aktualisiert und gesichert wird (siehe Kapitel 3.6). Alle Befehle werden im Ordner `fleetview` des Repositorys ausgeführt, in dem die Datei `docker-compose.yml` liegt.

### 1 Voraussetzungen

- Server oder Rechner mit Docker Engine und dem Compose-Plugin (Befehl `docker compose`) sowie Git.
- Zugriff auf das Git-Repository und beim ersten Bauen Internetzugang, um Basis-Images und Pakete zu laden.
- Freie Ports 8080 (Anwendung) und 5000 (Backend direkt, nur für die Entwicklung nötig; im Produktivbetrieb per Firewall sperren oder die Portfreigabe des Dienstes `backend` in `docker-compose.yml` entfernen).
- HTTPS auf dem Server: Der Container `frontend` nimmt auf Port 8080 nur HTTP an. Die Verschlüsselung übernimmt ein vorgeschalteter Webserver, der an diesen Port weiterleitet.

### 2 Umgebungsdatei anlegen

Die Vorlage `.env.example` wird nach `.env` kopiert und angepasst. `.env` enthält Passwörter und gehört nicht ins Repository.

```
cp .env.example .env
```

*Tabelle A19.1: Umgebungsvariablen in der Datei .env*

| Variable | Bedeutung | Wert im Produktivbetrieb |
|---|---|---|
| `POSTGRES_DB`, `POSTGRES_USER` | Name der Datenbank und des Datenbankbenutzers | Vorgabe `fleetview` beibehalten |
| `POSTGRES_PASSWORD` | Passwort des Datenbankbenutzers | eigenes, langes Passwort |
| `DJANGO_SECRET_KEY` | Schlüssel, mit dem Django unter anderem die Tokens signiert | langer Zufallswert, z. B. aus `openssl rand -base64 48` |
| `DJANGO_DEBUG` | Fehlerseiten mit technischen Details | `false` |
| `DJANGO_ALLOWED_HOSTS` | Servernamen, unter denen das Backend antwortet | Servername ergänzen, `backend` muss enthalten bleiben |
| `DJANGO_CSRF_TRUSTED_ORIGINS` | Adresse der Anwendung, nötig für die Anmeldung am Django-Admin | HTTPS-Adresse, unter der die Anwendung im Browser aufgerufen wird |
| `REFRESH_COOKIE_SECURE` | Anmelde-Cookie nur über HTTPS senden | `true`; lokal unter `localhost` auch ohne HTTPS möglich |
| `DJANGO_SEED_DEMO` | Beispieldaten beim Start anlegen | `false`; `true` nur für Vorführungen |
| `DEMO_PASSWORD` | gemeinsames Passwort der Beispielkonten | nur nötig, wenn `DJANGO_SEED_DEMO=true`; fehlt es dann, startet das Backend nicht |

### 3 Anwendung bauen und starten

```
docker compose up -d --build
```

Der Befehl baut die Images und startet die drei Container `db` (PostgreSQL), `backend` (Django) und `frontend` (nginx mit der Angular-Anwendung). Beim Start bringt das Backend das Datenbankschema auf den aktuellen Stand und legt dabei die Rollen *Mitarbeiter*, *Fuhrparkleitung* und *Admin*, die Abteilung „Logistik“ und den Pool „Logistik“ an. Mit `docker compose ps` lässt sich prüfen, ob alle Container laufen, mit `docker compose logs backend` lassen sich Fehler beim Start finden.

*Tabelle A19.2: Adressen nach dem Start*

| Adresse | Inhalt |
|---|---|
| `https://<server>/` | Anwendung (lokal: `http://localhost:8080/`) |
| `https://<server>/admin/` | Django-Admin für die Einrichtung |
| `https://<server>/api/docs/` | Dokumentation der REST-Schnittstelle |

### 4 Erstes Admin-Konto anlegen

Ohne Beispieldaten gibt es noch kein Konto. Das erste wird auf der Kommandozeile angelegt; abgefragt werden E-Mail-Adresse, Personalnummer, Vor- und Nachname und ein Passwort (mindestens 8 Zeichen, nicht nur Ziffern).

```
docker compose exec backend python manage.py createsuperuser
```

Das neue Konto darf den Django-Admin benutzen, hat in der Anwendung aber nur die Rolle *Mitarbeiter*. Deshalb unter `/admin/` mit diesem Konto anmelden, **Mitarbeiter** öffnen, das Konto auswählen, unter **Rechte** die Rolle **Administration** (bei Bedarf auch **Fuhrparkleitung**) zu den ausgewählten Rollen übernehmen und speichern. Alle weiteren Konten legt der Admin danach in der Anwendung unter **Einstellungen › Mitarbeiter & Rollen** mit einem Startpasswort an, das die Person im Konto-Menü selbst ändert (siehe Anhang A20).

### 5 Erste Stammdaten

Bevor das erste Fahrzeug erfasst wird, pflegt die Fuhrparkleitung unter **Einstellungen** die Hersteller mit ihren Modellen, die Fahrzeugtypen, die Leistungsarten mit ihren Intervallen und die Werkstätten. Weitere Abteilungen und Pools legt der Admin unter **Einstellungen › Abteilungen & Pools** an. Ein Import aus den bisherigen Excel-Dateien ist nicht vorgesehen (siehe Kapitel 1.3).

### 6 Aktualisieren, Sichern und Stoppen

Eine neue Version wird mit denselben Befehlen eingespielt; die Daten bleiben erhalten, weil die Datenbank in einem eigenen Volume liegt, und das Schema wird beim Start angepasst.

```
git pull
docker compose up -d --build
```

Die Datenbank wird bei laufenden Containern mit `pg_dump` in eine Datei gesichert. Benutzer und Datenbank entsprechen den Werten aus der `.env`.

```
docker compose exec -T db pg_dump -U fleetview -d fleetview > fleetview-sicherung.sql
```

Zurückgespielt wird eine Sicherung nur in eine leere Datenbank, und zwar bevor das Backend startet, weil es sonst das Schema selbst anlegt: zuerst nur den Datenbank-Container starten, dann die Sicherung einspielen, danach alle Container starten.

```
docker compose up -d db
docker compose exec -T db psql -U fleetview -d fleetview < fleetview-sicherung.sql
docker compose up -d
```

`docker compose down` stoppt und entfernt die Container, die Daten bleiben erhalten. **Vorsicht:** `docker compose down -v` löscht zusätzlich das Volume und damit alle Daten; das ist nur vor dem Zurückspielen einer Sicherung gewollt.

---

## Testlauf der Anleitung

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

Am 17.12.2026 von Claude in einer eigenen Compose-Instanz (`-p fleetview-a19`, Kopie des Stands HEAD im Scratchpad, eigene `.env` mit `DJANGO_SEED_DEMO=false`, `REFRESH_COOKIE_SECURE=false`) durchgespielt, danach mit Volumes und Images wieder entfernt. Die Projekt-`.env` blieb unberührt.

| Abschnitt | Geprüft | Ergebnis |
|---|---|---|
| 3 Starten | `docker compose up -d --build` | alle drei Container laufen, Migrationen ohne Fehler |
| 3 Starten | Stammdaten nach Migration ohne Seed | Rollen admin, employee, fleet_manager; Abteilung Logistik; Pool Logistik für Logistik freigegeben; 0 Konten |
| 4 Erstes Konto | `createsuperuser` (mit `--noinput`, sonst wie in der Anleitung) | Konto angelegt, Rollen danach nur `employee`, `is_staff` = true → Hinweis in der Anleitung nötig und richtig |
| 4 Erstes Konto | Anmeldung am Django-Admin über `http://localhost:8080/admin/` | gelingt (CSRF-Origin passt); Startseite zeigt „Abteilungen“, „Mitarbeiter“, „Rollen“; Änderungsseite hat die Abschnitte „Person“, „Rechte“, „Daten“; Rollen heißen dort „Mitarbeiter“, „Fuhrparkleitung“, „Administration“ |
| 4 Erstes Konto | nach Vergabe der Rolle admin: Admin-Endpunkt der Mitarbeiterkonten | 200 |
| 6 Sichern | `pg_dump` per `docker compose exec -T` aus Git Bash | Sicherung 70 KB, 27 Tabellen |
| 6 Zurückspielen | `down -v`, `up -d db`, `psql < Sicherung`, `up -d` | ohne Fehler; Konto wieder vorhanden; Backend meldet „No migrations to apply“ |

Nicht geprüft: Speichern der Rolle über das Formular im Django-Admin (im Test per Shell gesetzt; das Formular ist Standard von Django), Betrieb auf einem Linux-Server, HTTPS vor nginx.

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. Die Anleitung für A19 und A20 steht gesammelt in
     entwurf/03-6-bereitstellung.md unter „Für dich in Word zu tun“. -->

- [x] Siehe `entwurf/03-6-bereitstellung.md`, Punkte „Anhänge A19 und A20“ und „Verzeichnisse aktualisieren“.
