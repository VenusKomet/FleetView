# Fuhrparkverwaltung – Projektregeln für Claude Code

Webanwendung zur zentralen Fahrzeugverwaltung für die Logistik der SensorTec Automation GmbH (Schulprojekt LF12a, Gruppe 4). 14 Fahrzeuge, interne Nutzung. Alle Texte in der Oberfläche sind Deutsch.

## Wo was steht

- `docs/architektur.md` – Angular-Architektur: Ordner, Routing, Stores, Komponenten je Screen, Auth, Styling-Tokens, Umsetzungsreihenfolge. **Vor jeder Frontend-Aufgabe lesen.**
- `docs/datenmodell.md` – Zielmodell (Entitäten, Beziehungen, Regeln). **Vor jeder Backend- oder API-Aufgabe lesen.**
- `docs/design/screens/` – Screenshots der Screens: die visuelle Vorlage.
- `docs/design/source/*.dc.html` – Quelltext des Entwurfs mit exakten Texten, Farben und Beispieldaten. Nur als Referenz lesen.

| Screen | Entwurf (source) | Feature |
| --- | --- | --- |
| Navbar / Konto-Menü | `Navbar.dc.html` | `core/layout` |
| Seitenleiste | `Sidebar.dc.html` | `core/layout` |
| Übersicht | `Main.dc.html` | `features/dashboard` |
| Fahrzeugliste | `Fahrzeuge.dc.html` | `features/vehicles` |
| Fahrzeugdetail + Werkstatt-Panel | `Fahrzeugdetail.dc.html` | `features/vehicles` |
| Belegungsplan | `Nutzung.dc.html` | `features/usage` |
| Meine Buchungen | `MeineBuchungen.dc.html` | `features/usage` |
| Wartung & Termine | `Wartung.dc.html` | `features/maintenance` |
| Einstellungen | `Einstellungen.dc.html` | `features/settings` |

## Tech-Stack

- **Frontend (`frontend/`):** Angular 22, Standalone-Komponenten, Signals, Zoneless, NgRx Signal Store (`@ngrx/signals`), Tailwind CSS v4 + SCSS, ngx-translate (nur `de.json`)
- **Backend (`backend/`):** Python, Django, Django REST Framework, `drf-spectacular` (OpenAPI), `djangorestframework-simplejwt`
- **Datenbank:** PostgreSQL
- **Betrieb:** docker compose mit `db`, `backend`, `frontend` (nginx liefert Angular aus und leitet `/api` ans Backend)

## Regeln für das Frontend

- Der Entwurf ist eine **Vorlage, kein Code**: Screens als Angular-Komponenten mit Tailwind nachbauen. Keine Inline-Styles, kein Markup aus den `.dc.html`-Dateien kopieren.
- Ordner `core` / `shared` / `features`. Ein Feature importiert nie aus einem anderen Feature.
- Pro Feature: `pages/` (Route + Store), `ui/` (nur `input()`/`output()`, keine Services, kein HTTP), `data/` (Store, Mapper).
- Ein Signal Store pro Feature. Nur Stores sprechen mit der API, über die generierten Services in `core/api/`. Dateien in `core/api/` nie von Hand ändern.
- Neuer Control Flow (`@if`, `@for`), `input()`/`output()`, `inject()`, `ChangeDetectionStrategy.OnPush`.
- **Kein sichtbarer Text direkt im Template:** jeder Text als Schlüssel in `public/i18n/de.json`, Muster `feature.bereich.text`, Gemeinsames unter `common.*`. Datum, Zahlen und Euro über Angular-Pipes mit Locale `de-DE`.
- **Keine Farbwerte in Komponenten:** nur die Tokens aus `docs/architektur.md` (Abschnitt Styling) über Tailwind-Klassen. SCSS nur für Sonderfälle wie das Grid des Belegungsplans.
- Barrierefreiheit wie im Entwurf: echte `<button>`/`<a>`, `<label>` an jedem Feld, `aria-label` an Icon-Buttons, Klickflächen mindestens 44 px.
- Formulare als typisierte Reactive Forms. Das Frontend validiert für schnelle Rückmeldung, das Backend prüft immer noch einmal.

## Regeln für das Backend

- Bezeichner Englisch, Modelle wie in `docs/datenmodell.md`. `Employee` ist das User-Modell (`AUTH_USER_MODEL`).
- Rechte über Rollen (`employee`, `fleet_manager`, `admin`) in DRF-Permissions, nie nur im Frontend.
- Ein `employee` sieht von fremden Buchungen nur Fahrzeug und Zeitraum, nicht Name oder Zweck. Bei eigenen Buchungen setzt das Backend den Fahrer aus dem Token.
- Doppelbuchungen verhindert ein `ExclusionConstraint` in PostgreSQL.
- Nach jeder API-Änderung: Schema über `/api/schema/` neu erzeugen und die Frontend-Typen neu generieren.

## Arbeitsweise

- Nach der Umsetzungsreihenfolge in `docs/architektur.md` arbeiten, ein Schritt pro Aufgabe.
- Bei größeren Aufgaben zuerst einen Plan vorlegen und auf Freigabe warten.
- Pro Feature: erst Backend (Modell, Migration, API), dann Typen generieren, dann Frontend.
- Keine automatisierten Tests zugesagt. Logik trotzdem im Store halten, damit sie testbar bleibt.
- Keine neuen Bibliotheken ohne Rückfrage.
- Kleine, nachvollziehbare Änderungen. Am Ende jeder Aufgabe kurz zusammenfassen, was geändert wurde und wie man es im Browser prüft.
- Nichts einbauen, was nicht im Projektantrag steht (z. B. Excel-Import, externe Systeme). Erweiterungen wie weitere Sprachen oder Ziehen im Belegungsplan nur auf Nachfrage.
