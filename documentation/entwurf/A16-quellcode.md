# A16 Auszüge aus dem Quellcode

<!-- Schritt 10 (Teil 1: Listing 1–4 zu 3.4.2–3.4.4). Teil 2 (3.4.5, 3.4.6 und IsFleetManagerOrReadOnly zu 3.3.5)
     folgt in Schritt 11 und wird unten angehängt.
     Regeln: nur selbst geschriebene Fachlogik, 10–25 Zeilen, Unwichtiges mit „…“ gekürzt, Kommentare wie im Code.
     Abgleich mit dem Code am 17.12.2026 (Branch feature/Initial-Program):
     - Listing 1: fleetview.backend/vehicles/models.py, Z. 97–113 und 155–170 (Docstring von with_status,
       Annotationen für Fahrer und Werkstatt, Hilfsproperties has_open_visit/has_active_booking gekürzt). 25 Zeilen.
     - Listing 2: fleetview.app/src/app/core/maintenance/appointment-due.ts, Z. 22–30 und 60–72; Konstanten
       SOON_KM/SOON_DAYS (Z. 3–6) nur im Absatz davor. 25 Zeilen.
     - Listing 3: fleetview.backend/maintenance/services.py, Z. 11–29. 25 Zeilen.
     - Listing 4: fleetview.backend/maintenance/services.py, Z. 32–47. 19 Zeilen.
     Lange Zeilen sind im Stil von black (Python) bzw. Prettier (TypeScript) auf höchstens 99 Zeichen umbrochen,
     damit sie in Consolas 8 pt auf 16 cm passen; der Code selbst ist unverändert.
     Die Nummern 1–4 gelten, solange vor A16 kein Listing steht. Kommt in Schritt 11 das ExclusionConstraint-Listing
     in den Text von 3.4.5, wird es Listing 1 und diese rücken auf 2–5 (in Word über Felder automatisch). -->

Der Anhang enthält Auszüge aus der selbst geschriebenen Fachlogik, auf die die Kapitel 3.4.2 bis 3.4.6 verweisen. Generierter Code, Konfiguration und reine Formulare sind nicht enthalten. Ausgelassene Zeilen sind mit „…“ markiert, die Kommentare stammen aus dem Quellcode; lange Zeilen sind für den Druck umbrochen. Pfade des Backends beziehen sich auf den Ordner `fleetview.backend/`, Pfade des Frontends auf `fleetview.app/src/app/`.

## Fahrzeugstatus (zu Kapitel 3.4.2)

Der Status eines Fahrzeugs wird bei jeder Abfrage aus den Daten abgeleitet. `with_status()` ergänzt die Abfrage der Fahrzeugliste um die Zahl offener Werkstattbesuche und laufender Buchungen, sodass die Property `status` für keine Zeile eine weitere Abfrage braucht. Fehlen die Annotationen, etwa direkt nach dem Anlegen, fragen die Hilfsproperties `has_open_visit` und `has_active_booking` selbst nach. Die Reihenfolge der Bedingungen entspricht Tabelle 4.

*Listing 1: Berechneter Fahrzeugstatus, `vehicles/models.py`*

```python
class VehicleQuerySet(models.QuerySet):
    def with_status(self):
        return self.annotate(
            open_visit_count=Count(
                "workshop_visits", filter=Q(workshop_visits__end_date__isnull=True), distinct=True
            ),
            active_booking_count=Count(
                "bookings", filter=Q(bookings__status="active"), distinct=True
            ),
            …  # Fahrer bzw. Werkstatt für die Spalte „Aktuell bei“
        )
class Vehicle(models.Model):
    …
    @property
    def status(self) -> str:
        """Abgeleiteter Status – gespeichert wird nur der Sperrgrund."""
        if self.decommissioned_at and self.decommissioned_at <= date.today():
            return VehicleStatus.DECOMMISSIONED
        if self.has_open_visit:
            return VehicleStatus.IN_SHOP
        if self.has_active_booking:
            return VehicleStatus.IN_USE
        if self.blocked_reason:
            return VehicleStatus.BLOCKED
        return VehicleStatus.AVAILABLE
```

## Fälligkeit von Terminen (zu Kapitel 3.4.3)

`dueOf()` ordnet einen Termin am Tag `today` einer der drei Gruppen der Seite „Wartung & Termine“ zu; die Grenzen `SOON_DAYS` und `SOON_KM` sind 30 Tage und 2.000 km. Datum und km-Stand werden getrennt eingeordnet; hat ein Termin beides, gilt die dringendere Gruppe. Nach Datum ist ein Termin am Fälligkeitstag selbst noch nicht überfällig, nach km-Stand dagegen schon, sobald der Kilometerstand erreicht ist.

*Listing 2: Einteilung der Termine nach Fälligkeit, `core/maintenance/appointment-due.ts`*

```typescript
const GROUP_RANK: Record<DueGroup, number> = { overdue: 0, soon: 1, later: 2 };

function groupByDays(days: number): DueGroup {
  return days < 0 ? 'overdue' : days <= SOON_DAYS ? 'soon' : 'later';
}

function groupByKm(km: number): DueGroup {
  return km <= 0 ? 'overdue' : km < SOON_KM ? 'soon' : 'later';
}
…
/** Fälligkeit eines Termins am Tag `today`. */
export function dueOf(appointment: Appointment, today: Date): AppointmentDue {
  const daysLeft = appointment.due_date
    ? daysBetween(today, parseIsoDate(appointment.due_date)) : null;
  const kmLeft = appointment.due_mileage != null
    ? appointment.due_mileage - appointment.vehicle.mileage : null;
  const byDate = daysLeft !== null ? groupByDays(daysLeft) : null;
  const byKm = kmLeft !== null ? groupByKm(kmLeft) : null;
  // Was dringender ist, entscheidet; bei Gleichstand das Datum
  const by =
    byKm !== null && (byDate === null || GROUP_RANK[byKm] < GROUP_RANK[byDate]) ? 'km' : 'date';
  const group = (by === 'km' ? byKm : byDate) ?? 'later';

  return { appointment, group, by, daysLeft, kmLeft };
}
```

## Folgetermine und Abschluss eines Werkstattbesuchs (zu Kapitel 3.4.4)

`add_months()` addiert Monate und kürzt am Monatsende auf den letzten Tag des Zielmonats. `follow_up_for()` erzeugt daraus und aus dem km-Stand des Besuchs den Folgetermin; hat die Leistungsart kein Intervall, etwa eine Reparatur, entsteht keiner. Das Frontend bildet dieselbe Regel für die Vorschau im Werkstatt-Panel nach.

*Listing 3: Folgetermin aus dem Intervall der Leistungsart, `maintenance/services.py`*

```python
def add_months(day: date, months: int) -> date:
    """Datum + Monate; am Monatsende auf den letzten Tag gekürzt
    (31.01. + 1 Monat = 28./29.02.)."""
    month_index = day.month - 1 + months
    year, month = day.year + month_index // 12, month_index % 12 + 1
    return date(year, month, min(day.day, calendar.monthrange(year, month)[1]))


def follow_up_for(
    appointment: Appointment, visit_end: date, visit_mileage: int
) -> Appointment | None:
    """Folgetermin aus dem Intervall der Leistungsart; ohne Intervall keiner."""
    service_type = appointment.service_type
    if service_type.interval_months is None and service_type.interval_km is None:
        return None
    return Appointment(
        vehicle=appointment.vehicle,
        service_type=service_type,
        due_date=(
            add_months(visit_end, service_type.interval_months)
            if service_type.interval_months else None
        ),
        due_mileage=visit_mileage + service_type.interval_km if service_type.interval_km else None,
        status=AppointmentStatus.OPEN,
    )
```

`complete_visit()` wird erst aufgerufen, wenn die Schnittstelle Enddatum, Positionen und die gewählten Termine geprüft hat. Der Dekorator `@transaction.atomic` fasst alle Änderungen zu einer Transaktion zusammen: Schlägt eine fehl, bleibt der Besuch offen und kein Termin wird erledigt (siehe Anhang A10).

*Listing 4: Werkstattbesuch abschließen, `maintenance/services.py`*

```python
@transaction.atomic
def complete_visit(
    visit: WorkshopVisit, end_date: date, appointments: list[Appointment]
) -> list[Appointment]:
    """Setzt das Enddatum, erledigt die Termine und legt ihre Folgetermine an.
    Gibt die Folgetermine zurück."""
    visit.end_date = end_date
    visit.save(update_fields=["end_date"])

    follow_ups = []
    for appointment in appointments:
        appointment.status = AppointmentStatus.DONE
        appointment.completed_by = visit
        appointment.save(update_fields=["status", "completed_by"])
        follow_up = follow_up_for(appointment, end_date, visit.mileage)
        if follow_up is not None:
            follow_up.save()
            follow_ups.append(follow_up)
    return follow_ups
```

<!-- Teil 2 (Schritt 11): Listings zu 3.4.5 (usage/rules.py, usage/services.py), 3.4.6 (core/vehicles/vehicle-filter.ts)
     und zu 3.3.5 (accounts/permissions.py) hier anhängen. -->

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> Erst ausführen, wenn der andere Bearbeitungsstand der Word-Datei abgeschlossen ist.

- [ ] **Formatvorlage für Quellcode anlegen** (einmalig): **Start › Formatvorlagen › Neue Formatvorlage**, Name **„Quellcode“**, basierend auf „Standard“, **Consolas 8 pt** (Festbreitenschrift, schmaler als Courier New), Zeilenabstand **einfach**, Abstand vor und nach **0 pt**, **linksbündig** (kein Blocksatz), **Silbentrennung aus** (Absatz › Zeilen- und Seitenumbruch › „Keine Silbentrennung“ und „Nicht vom nächsten trennen“), Rahmen ¼ pt hellgrau und Schattierung hellgrau (z. B. Weiß, Hintergrund 1, dunkler 5 %). Bei Consolas 8 pt passen rund 100 Zeichen auf 16 cm; die längste Zeile der Listings hat 99 Zeichen. Mit Courier New müsste die Schrift auf 7 pt sinken.
- [ ] **Text einfügen:** Unter die Überschrift „A16 Auszüge aus dem Quellcode“ den ersten Absatz, danach je Abschnitt die Zwischenüberschrift als **fetten Absatz** (nicht als Überschrift 3, damit das Inhaltsverzeichnis knapp bleibt), den erklärenden Absatz und das Listing. Absätze in **8 pt** wie in A5/A7, Code mit der Formatvorlage „Quellcode“. Einrückungen beim Einfügen prüfen (mit **Einfügen › Nur den Text übernehmen**, damit Leerzeichen erhalten bleiben).
- [ ] **Beschriftungen:** Über jedem Listing **Verweise › Beschriftung einfügen**. Gibt es die Bezeichnung „Listing“ noch nicht, mit **Neue Bezeichnung…** anlegen (das Listingverzeichnis erwartet genau „Listing“). Position **„Über dem ausgewählten Element“**, Text nach dem Doppelpunkt aus der kursiven Zeile übernehmen, z. B. „Berechneter Fahrzeugstatus, vehicles/models.py“ (Dateipfad in Courier New). Die kursiven Zeilen aus dem Markdown nicht mitkopieren.
- [ ] **Querverweise:** Im erklärenden Absatz zu Listing 1 „Tabelle 4“, im Absatz zu Listing 4 „Anhang A10“; in Kapitel 3.4.2–3.4.4 die Listing-Verweise als Querverweis (siehe `entwurf/03-4-2-bis-4-fahrzeuge-termine-werkstatt.md`).
- [ ] **Seiten:** A16 beginnt auf einer neuen Seite. Teil 1 umfasst etwa 2 Seiten; ein Listing nicht über einen Seitenumbruch teilen (Beschriftung und Code mit „Nicht vom nächsten trennen“ zusammenhalten).
- [ ] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**. Das Listingverzeichnis zeigt danach Listing 1–4.
