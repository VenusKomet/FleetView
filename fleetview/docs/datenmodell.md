# Datenmodell – Fuhrparkverwaltung

Stand: 08.12.2026. Ergänzt das bestehende ER-Diagramm (Chen-Notation) um die Änderungen für Selbstbuchung und Erweiterbarkeit. Bezeichner sind Englisch, Rechte laufen über Rollen (`Role`), nicht über ein Admin-Flag.

Umgesetzt wird nur, was der Projektantrag verlangt: die Fahrzeugverwaltung für die Logistik. Das Modell ist aber so angelegt, dass ein späterer Ausbau auf das ganze Unternehmen fast nur neue Daten braucht, keinen neuen Code.

## Zielmodell

```mermaid
erDiagram
    Manufacturer ||--o{ Model : produces
    Model ||--o{ Vehicle : "belongs to"
    VehicleType ||--o{ Vehicle : classifies
    VehiclePool ||--o{ Vehicle : contains
    Department }o--o{ VehiclePool : "may book"
    Department ||--o{ Employee : "works in"
    Employee }o--o{ Role : "has role"
    Vehicle ||--o{ Booking : "is booked in"
    Employee ||--o{ Booking : drives
    Employee ||--o{ Booking : creates
    Vehicle ||--o{ WorkshopVisit : visits
    Workshop ||--o{ WorkshopVisit : performs
    WorkshopVisit ||--o{ VisitItem : contains
    ServiceType ||--o{ VisitItem : "is of type"
    Vehicle ||--o{ Appointment : schedules
    ServiceType ||--o{ Appointment : concerns
    WorkshopVisit |o--o{ Appointment : completes

    Vehicle {
        string license_plate UK
        string vin UK
        int year_of_manufacture
        int mileage
        date decommissioned_at "nullable"
        string blocked_reason "nullable, ersetzt VehicleStatus"
    }
    Employee {
        string employee_number UK
        string first_name
        string last_name
        string email UK "Login"
        string password "Hash, von Django verwaltet"
        bool is_active
    }
    Booking {
        datetime start_at
        datetime end_at
        string purpose
        int mileage_start "nullable"
        int mileage_end "nullable"
        string status "reserved | active | completed | cancelled"
        datetime created_at
    }
    VehiclePool {
        string name
        bool is_company_wide
    }
    Department {
        string name
    }
    Workshop {
        string name
        string street
        string house_number
        string postal_code
        string city
        string phone
    }
    WorkshopVisit {
        date start_date
        date end_date "nullable = laufender Besuch"
        int mileage
        string notes
    }
    VisitItem {
        string description
        decimal cost
    }
    ServiceType {
        string name
        int interval_months "nullable"
        int interval_km "nullable"
    }
    Appointment {
        date due_date "nullable"
        int due_mileage "nullable"
        string status
    }
```

Jede Entität hat zusätzlich einen Primärschlüssel `id`.

## Änderung 1: Aus *uses* wird die Entität Booking

Die bisherige m:n-Beziehung *uses* zwischen Vehicle und Employee kann nur eine Nutzung pro Paar speichern, weil in der Chen-Notation die beteiligten Entitäten den Beziehungseintrag identifizieren. Fährt jemand dasselbe Fahrzeug ein zweites Mal, ist kein Platz dafür. Deshalb wird daraus eine eigene Entität:

- **Booking**(id, start_at, end_at, purpose, mileage_start, mileage_end, status, created_at)
- Vehicle 1:n *is booked in* → Booking
- Employee 1:n *drives* → Booking: wer fährt
- Employee 1:n *creates* → Booking: wer gebucht hat (zum Beispiel die Fuhrparkleitung für jemand anderen)

| Attribut | Änderung gegenüber bisher |
| --- | --- |
| `mileage_start`, `mileage_end` | dürfen leer sein (`NULL`), denn bei einer Reservierung ist noch nichts gefahren |
| `status` | neu: `reserved`, `active`, `completed`, `cancelled` |
| `created_at` | neu, für die Nachvollziehbarkeit |

## Änderung 2: Employee ist das Django-User-Modell

Employee wird über `AUTH_USER_MODEL` selbst zum Benutzermodell (abgeleitet von `AbstractUser`) und bekommt `email` (Anmeldung) und `password` (nur als Hash). Das muss gleich zu Projektbeginn festgelegt werden, weil ein späterer Wechsel des User-Modells in Django aufwendig ist.

## Änderung 3: VehicleStatus wird abgeleitet

| Zustand | Woher er kommt |
| --- | --- |
| Außer Dienst | `decommissioned_at` in Vehicle |
| In Nutzung | Booking mit `status = active` |
| In Werkstatt | offener WorkshopVisit (ohne `end_date`) |
| Gesperrt, z. B. nach einem Unfall | `blocked_reason` an Vehicle – der einzige Zustand, der gespeichert wird |

Die API liefert den berechneten Status als eigenes Feld aus, damit das Frontend nichts selbst ableiten muss.

## Regel in der Datenbank: keine überschneidenden Buchungen

PostgreSQL setzt die Regel selbst durch, sodass auch fehlerhafter Code keine Doppelbuchung speichern kann:

- `ExclusionConstraint` (aus `django.contrib.postgres`) auf `vehicle_id` und den Zeitraum `tstzrange(start_at, end_at)`
- Buchungen mit `status = 'cancelled'` sind ausgenommen
- Das Frontend prüft zusätzlich vorab, damit der Nutzer sofort eine verständliche Meldung bekommt

## Erweiterbarkeit: Abteilungen und Fahrzeug-Pools

| Erweiterung | Jetzt im Projekt | Beim Ausbau aufs ganze Unternehmen |
| --- | --- | --- |
| **Department**(name), Employee n:1 Department | eine Abteilung „Logistik“, alle Mitarbeiter dort | weitere Abteilungen anlegen |
| **VehiclePool**(name, is_company_wide), Vehicle n:1 VehiclePool | ein Pool „Logistik“ mit allen 14 Fahrzeugen | weitere Pools anlegen, etwa „Unternehmen“ mit `is_company_wide = true`, Fahrzeuge umhängen |
| Department m:n VehiclePool (*may book*) | nur Logistik darf den Pool „Logistik“ buchen | Pools für weitere Abteilungen freigeben |
| Rolle `employee` als Standard | jeder neue Employee bekommt sie | unverändert |
| Fremde Buchungen nur als „belegt“ sichtbar | so entworfen | wichtig, wenn viele Leute Einblick haben (Datenschutz) |
| Anmeldung über Django | Passwort in Django | später Firmen-Login (LDAP/SSO) über ein Django-Auth-Backend; das Frontend mit JWT bleibt gleich |

**Buchungsregel im Backend:** Ein Employee darf ein Fahrzeug buchen, wenn dessen Pool `is_company_wide` ist oder seiner Abteilung über *may book* freigegeben wurde. Wer die Kosten eines Fahrzeugs trägt, ist davon getrennt und wäre bei Bedarf ein eigenes Attribut wie `cost_center` an Vehicle.

Im Frontend wird „Logistik“ nirgends fest in den Code geschrieben. Der Belegungsplan bekommt einen Filter „Pool“, der ausgeblendet bleibt, solange es nur einen Pool gibt.
