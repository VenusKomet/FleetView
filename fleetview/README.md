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

Beispielkonten für `employee` und `fleet_manager` stehen in `.env.example` (`DJANGO_SEED_DEMO=true`).

## Entwicklung Frontend

```powershell
docker compose up -d db backend
cd fleetview.app
npm install
npm start                 # http://localhost:4200, /api wird an localhost:8000 weitergeleitet
npm run api:generate      # nach jeder API-Änderung: Typen aus /api/schema/ neu erzeugen
```

Nach Änderungen am Backend: `docker compose up -d --build backend`.
