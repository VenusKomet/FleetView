# Fuhrparkverwaltung

Angular 22 (`fleetview.app/`) + Django REST (`fleetview.backend/`) + PostgreSQL, gestartet per docker compose.

## Starten

```powershell
Copy-Item .env.example .env   # einmalig; Passwörter und DJANGO_SECRET_KEY anpassen
docker compose up -d --build
```

| Adresse | Inhalt |
| --- | --- |
| http://localhost:8080 | App (nginx) |
| http://localhost:8080/api/docs/ | API-Dokumentation (Swagger UI) |
| http://localhost:8080/admin/ | Django-Admin (Konto per `docker compose exec backend python manage.py createsuperuser`) |

### Beispielkonten

Mit `DJANGO_SEED_DEMO=true` legt das Backend beim Start diese Konten an. Alle mit Login nutzen dasselbe Passwort aus `DEMO_PASSWORD` in der `.env`.

| Konto | Name | Rollen | Sieht |
| --- | --- | --- | --- |
| `j.hoffmann@sensortec.example` | Jonas Hoffmann | employee | Belegungsplan, Meine Buchungen |
| `m.becker@sensortec.example` | Maria Becker | employee, fleet_manager | alles außer den Admin-Einstellungen |
| `r.krause@sensortec.example` | Ralf Krause | employee, admin | Buchungen und Einstellungen „Mitarbeiter & Rollen“, „Abteilungen & Pools“ |
| `p.richter@sensortec.example` | Paula Richter (Vertrieb) | employee | kein Login, bis ein Admin ein Passwort vergibt |

## Entwicklung Frontend

```powershell
docker compose up -d db backend
cd fleetview.app
npm install
npm start                 # http://localhost:4200, /api wird an localhost:5000 weitergeleitet
npm run api:generate      # nach jeder API-Änderung: Typen aus /api/schema/ neu erzeugen
```

Nach Änderungen am Backend: `docker compose up -d --build backend`.
