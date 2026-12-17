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

<!-- Teil 2 (Schritt 11): Listing 5–9. Abgleich mit dem Code am 17.12.2026 (Branch feature/Initial-Program):
     - Listing 5: fleetview.backend/usage/rules.py, Z. 26–57; Signatur nach black umbrochen, Docstring und die
       Prüfungen Ende/Zukunft/außer Dienst (Z. 27–34) als „…“, Kommentar zur Werkstatt (Z. 40, steht im Absatz
       davor) und Leerzeilen entfernt. Die Fehlermeldung der Überschneidung ist als verketteter f-String
       umbrochen. 25 Zeilen.
     - Listing 6: fleetview.backend/usage/models.py, Z. 10–15 und 42–55 (Docstring von Booking, Feldliste,
       CheckConstraint, verbose_name gekürzt). Das Abfangen der IntegrityError in BookingSerializer._save()
       (usage/serializers.py, Z. 85–91) steht nur im Absatz davor, sonst wären es mehr als 25 Zeilen. 20 Zeilen.
     - Listing 7: fleetview.backend/usage/services.py, Z. 22–37, nur der Docstring umbrochen. 17 Zeilen.
       Die Bedingung start_at < now < end_at ist die Ursache von Fehler F1 (A17, T42); im Absatz davor wird
       die Regel nur beschrieben, die Bewertung folgt in 3.5.
     - Listing 8: fleetview.app/src/app/core/vehicles/vehicle-filter.ts, Z. 30–60; Kommentar zu compact() ohne das
       Beispiel (steht im Text von 3.4.6), Kommentar zu filterWithoutStatus auf zwei Zeilen, return in
       matchesSearch nach Prettier umbrochen, Kommentar zu matchesSearch, Zeile „holder“ und Parameterliste von
       filterWithoutStatus als „…“ bzw. entfernt. 25 Zeilen.
     - Listing 9: fleetview.backend/accounts/permissions.py, Z. 8–19, und vehicles/views.py, Z. 35–39 (gekürzt).
       17 Zeilen.
     Reihenfolge: Listing 9 gehört inhaltlich zu 3.3.5, steht aber am Ende, damit die Nummern 1–4 aus Teil 1
     gleich bleiben. -->

## Buchungsregeln (zu Kapitel 3.4.5)

`check_bookable()` wird beim Anlegen und beim Ändern einer Buchung aufgerufen. Vor den gezeigten Zeilen prüft die Funktion, dass das Ende nach dem Start und in der Zukunft liegt und das Fahrzeug am letzten Tag der Buchung nicht außer Dienst ist. `may_book()` erlaubt ein Fahrzeug, wenn sein Pool unternehmensweit oder für die Abteilung des Fahrers freigegeben ist. Ein offener Werkstattbesuch hat noch kein Enddatum und zählt deshalb bis heute. Bei einer Überschneidung nennt die Meldung den belegten Zeitraum, damit der Nutzer gezielt ausweichen kann.

*Listing 5: Prüfkette vor dem Speichern einer Buchung, `usage/rules.py`*

```python
def check_bookable(
    vehicle: Vehicle, driver, start_at: datetime, end_at: datetime, exclude_id: int | None = None
) -> None:
    …  # Ende nach dem Start und in der Zukunft, Fahrzeug nicht außer Dienst
    if vehicle.blocked_reason:
        raise ValidationError(f"Das Fahrzeug ist gesperrt: {vehicle.blocked_reason}")
    if not may_book(driver, vehicle):
        raise ValidationError("Die Abteilung des Fahrers darf dieses Fahrzeug nicht buchen.")
    first_day, last_day = timezone.localdate(start_at), timezone.localdate(end_at)
    for visit in WorkshopVisit.objects.filter(vehicle=vehicle, start_date__lte=last_day):
        visit_end = visit.end_date or timezone.localdate()
        if visit_end >= first_day:
            raise ValidationError("In diesem Zeitraum ist das Fahrzeug in der Werkstatt.")
    clash = (
        Booking.objects.filter(vehicle=vehicle, start_at__lt=end_at, end_at__gt=start_at)
        .exclude(status=BookingStatus.CANCELLED)
        .exclude(pk=exclude_id)
        .order_by("start_at")
        .first()
    )
    if clash:
        raise ValidationError(
            f"Das Fahrzeug ist von {_local(clash.start_at)} bis {_local(clash.end_at)} "
            "schon gebucht."
        )
```

## Ausschluss überschneidender Buchungen (zu Kapitel 3.4.5)

Der *ExclusionConstraint* sorgt in PostgreSQL dafür, dass zwei nicht stornierte Buchungen desselben Fahrzeugs (`EQUAL`) keine sich überschneidenden Zeiträume (`OVERLAPS`) haben. `TsTzRange` bildet aus Start und Ende einen Zeitraum, der das Ende nicht einschließt; eine Rückgabe um 10:00 Uhr und eine neue Buchung ab 10:00 Uhr schließen sich also nicht aus. Verstößt ein Datensatz dagegen, meldet die Datenbank einen Integritätsfehler. Der Serializer speichert jede Buchung in einer eigenen Transaktion, fängt diesen Fehler ab und antwortet mit „Das Fahrzeug ist in diesem Zeitraum schon gebucht.“, wie bei einer Überschneidung, die schon Listing 5 erkennt.

*Listing 6: Ausschluss überschneidender Buchungen in PostgreSQL, `usage/models.py`*

```python
class TsTzRange(Func):
    """Zeitraum [start, ende) für den Überschneidungs-Check in PostgreSQL."""

    function = "TSTZRANGE"
    output_field = DateTimeRangeField()
class Booking(models.Model):
    …
    class Meta:
        constraints = [
            …  # CheckConstraint: Ende nach dem Start
            ExclusionConstraint(
                name="no_overlapping_bookings",
                expressions=[
                    ("vehicle", RangeOperators.EQUAL),
                    (TsTzRange("start_at", "end_at"), RangeOperators.OVERLAPS),
                ],
                condition=~Q(status=BookingStatus.CANCELLED),
                violation_error_message="Das Fahrzeug ist in diesem Zeitraum schon gebucht.",
            ),
        ]
```

## Rückgabe eines Fahrzeugs (zu Kapitel 3.4.5)

`return_booking()` wird erst aufgerufen, wenn die Schnittstelle geprüft hat, dass die Buchung läuft und der Kilometerstand nicht kleiner ist als bei der Abholung. `select_for_update()` sperrt den Datensatz des Fahrzeugs bis zum Ende der Transaktion; eine zweite Anfrage für dasselbe Fahrzeug wartet so lange und liest danach den neuen Kilometerstand. Wird zwischen Start und Ende zurückgegeben, endet die Buchung zur Rückgabezeit, und der restliche Zeitraum ist wieder frei. `pick_up()` für das Abholen ist gleich aufgebaut.

*Listing 7: Rückgabe eines Fahrzeugs, `usage/services.py`*

```python
@transaction.atomic
def return_booking(booking: Booking, mileage: int) -> Booking:
    """Zurückgeben: Buchung abgeschlossen; wer früher zurückgibt,
    gibt den Rest des Zeitraums frei."""
    vehicle = Vehicle.objects.select_for_update().get(pk=booking.vehicle_id)
    now = timezone.now().replace(second=0, microsecond=0)
    booking.status = BookingStatus.COMPLETED
    booking.mileage_end = mileage
    fields = ["status", "mileage_end"]
    if booking.start_at < now < booking.end_at:
        booking.end_at = now
        fields.append("end_at")
    booking.save(update_fields=fields)
    if mileage > vehicle.mileage:
        vehicle.mileage = mileage
        vehicle.save(update_fields=["mileage"])
    return booking
```

## Suche und Filter der Fahrzeugliste (zu Kapitel 3.4.6)

Die Funktionen arbeiten auf der vollständig geladenen Fahrzeugliste. `matchesSearch()` durchsucht Kennzeichen, FIN, Hersteller und Modell sowie den Namen des aktuellen Fahrers, den die Schnittstelle nur der Fuhrparkleitung liefert. `filterWithoutStatus()` wendet Typ, Fälligkeit und Suche an; die Fahrzeugliste filtert das Ergebnis danach noch nach dem Status, die Zähler an den Statusfiltern zählen dagegen auf dem Ergebnis ohne Statusfilter. `dueVehicleIds` enthält die Fahrzeuge mit überfälligem oder in 30 Tagen fälligem Termin (siehe Listing 2).

*Listing 8: Suche und Filter der Fahrzeugliste, `core/vehicles/vehicle-filter.ts`*

```typescript
/** Für den Vergleich: Kleinbuchstaben, ohne Leerzeichen und Bindestriche */
function compact(text: string): string {
  return text.toLocaleLowerCase('de').replace(/[\s-]+/g, '');
}
export function matchesSearch(vehicle: Vehicle, q: string): boolean {
  const needle = compact(q);
  if (needle === '') return true;
  …  // holder: Name des Fahrers („Aktuell bei“), sonst ''
  return [
    vehicle.license_plate,
    vehicle.vin,
    `${vehicle.manufacturer.name} ${vehicle.model.name}`,
    holder,
  ].some((field) => compact(field).includes(needle));
}
/** Wendet alle Filter außer dem Status an. Die Status-Chips zählen auf dieser Menge,
 *  damit „In Nutzung · 2“ zur Suche passt. */
export function filterWithoutStatus(…): Vehicle[] {
  return vehicles.filter(
    (v) =>
      (filter.typeId === null || v.vehicle_type.id === filter.typeId) &&
      (!filter.dueOnly || dueVehicleIds.has(v.id)) &&
      matchesSearch(v, filter.q),
  );
}
```

## Rechteprüfung (zu Kapitel 3.3.5)

`IsFleetManagerOrReadOnly` ist die Berechtigungsklasse für Fahrzeuge, Stammdaten, Termine und Werkstattbesuche. Lesende Anfragen (`GET`, `HEAD`, `OPTIONS`) sind jedem angemeldeten Konto erlaubt, alle anderen nur mit der Rolle Fuhrparkleitung; sonst antwortet die Schnittstelle mit 403 und dem angegebenen Text. Die Klasse wird an der Schnittstelle eingetragen, nicht im Frontend, und gilt deshalb auch für Anfragen, die ohne die Oberfläche gesendet werden. Für Buchungen gibt es eine eigene Klasse, die zusätzlich den eingetragenen Fahrer zulässt.

*Listing 9: Schreibrecht nur für die Fuhrparkleitung, `accounts/permissions.py`*

```python
class IsFleetManagerOrReadOnly(BasePermission):
    """Lesen: jeder Angemeldete. Anlegen, Ändern, Löschen: nur die Fuhrparkleitung."""

    message = "Dafür fehlt dir die Berechtigung."

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if request.method in SAFE_METHODS:
            return True
        return user.has_role(Role.Name.FLEET_MANAGER)

# Verwendung, z. B. in vehicles/views.py
class VehicleViewSet(viewsets.ModelViewSet):
    …
    permission_classes = [IsFleetManagerOrReadOnly]
```

---

## Für dich in Word zu tun

<!-- Dieser Abschnitt wird NICHT nach Word übertragen. -->

> **Stand 17.12.2026:** Die Punkte mit [x] hat Claude auf ausdrückliche Bitte für Schritt 10 (nur Teil 1, Listing 1–4) direkt in `Projektdokumentation.docx` eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt10-word.docx`). Abweichend von der Anleitung: Code-Zeilen haben „Nicht vom nächsten trennen“ direkt am Absatz (alle außer der letzten Zeile eines Listings), nicht in der Formatvorlage, sonst würden alle Listings zu einem Block verkettet. Die Begleitabsätze haben zusätzlich „Diesen Absatz zusammenhalten“. Dateipfade in den Beschriftungen und Bezeichner in den Absätzen stehen in normaler Schrift wie `/api` in 3.3.2. Zwischenüberschriften sind 9 pt fett. „Anhang A10“ ist Text, kein Feld (Prüfung in Schritt 15). Die Überschrift A17 hat „Seitenumbruch oberhalb“ bekommen, weil sie sonst direkt unter Listing 4 stand. A16 steht auf Seite xxix–xxxi: Listing 1 auf xxix, Listing 2 und 3 auf xxx, Listing 4 auf xxxi. Das Dokument hat 58 Seiten, das PDF ist 2,3 MB groß.

- [x] **Formatvorlage für Quellcode anlegen** (einmalig): **Start › Formatvorlagen › Neue Formatvorlage**, Name **„Quellcode“**, basierend auf „Standard“, **Consolas 8 pt** (Festbreitenschrift, schmaler als Courier New), Zeilenabstand **einfach**, Abstand vor und nach **0 pt**, **linksbündig** (kein Blocksatz), **Silbentrennung aus** (Absatz › Zeilen- und Seitenumbruch › „Keine Silbentrennung“ und „Nicht vom nächsten trennen“), Rahmen ¼ pt hellgrau und Schattierung hellgrau (z. B. Weiß, Hintergrund 1, dunkler 5 %). Bei Consolas 8 pt passen rund 100 Zeichen auf 16 cm; die längste Zeile der Listings hat 99 Zeichen. Mit Courier New müsste die Schrift auf 7 pt sinken.
- [x] **Text einfügen:** Unter die Überschrift „A16 Auszüge aus dem Quellcode“ den ersten Absatz, danach je Abschnitt die Zwischenüberschrift als **fetten Absatz** (nicht als Überschrift 3, damit das Inhaltsverzeichnis knapp bleibt), den erklärenden Absatz und das Listing. Absätze in **8 pt** wie in A5/A7, Code mit der Formatvorlage „Quellcode“. Einrückungen beim Einfügen prüfen (mit **Einfügen › Nur den Text übernehmen**, damit Leerzeichen erhalten bleiben).
- [x] **Beschriftungen:** Über jedem Listing **Verweise › Beschriftung einfügen**. Gibt es die Bezeichnung „Listing“ noch nicht, mit **Neue Bezeichnung…** anlegen (das Listingverzeichnis erwartet genau „Listing“). Position **„Über dem ausgewählten Element“**, Text nach dem Doppelpunkt aus der kursiven Zeile übernehmen, z. B. „Berechneter Fahrzeugstatus, vehicles/models.py“ (Dateipfad in Courier New). Die kursiven Zeilen aus dem Markdown nicht mitkopieren.
- [x] (Tabelle 4 und Listings als Feld; „Anhang A10“ in Schritt 15 prüfen) **Querverweise:** Im erklärenden Absatz zu Listing 1 „Tabelle 4“, im Absatz zu Listing 4 „Anhang A10“; in Kapitel 3.4.2–3.4.4 die Listing-Verweise als Querverweis (siehe `entwurf/03-4-2-bis-4-fahrzeuge-termine-werkstatt.md`).
- [x] **Seiten:** A16 beginnt auf einer neuen Seite. Teil 1 umfasst etwa 2 Seiten; ein Listing nicht über einen Seitenumbruch teilen (Beschriftung und Code mit „Nicht vom nächsten trennen“ zusammenhalten).
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**. Das Listingverzeichnis zeigt danach Listing 1–4.

### Teil 2 (Schritt 11)

> Erst ausführen, wenn Teil 1 eingetragen ist (erledigt, siehe Stand oben). Gestaltung genau wie bei Teil 1.

> **Stand 17.12.2026:** Teil 2 hat Claude auf ausdrückliche Bitte für Schritt 11 direkt eingetragen (Sicherung vorher: `Projektdokumentation_vor-schritt11-word.docx`), gestaltet wie Teil 1. A16 steht jetzt auf Seite xxix–xxxiii: Listing 5 auf xxxi, Listing 6 und 7 auf xxxii, Listing 8 und 9 auf xxxiii; kein Listing ist über einen Seitenumbruch geteilt. A17 beginnt auf Seite xxxiv. Das Listingverzeichnis zeigt Listing 1–9.

- [x] **Text einfügen:** Nach Listing 4 die fünf Abschnitte von „Buchungsregeln (zu Kapitel 3.4.5)“ bis „Rechteprüfung (zu Kapitel 3.3.5)“ wie in Teil 1: Zwischenüberschrift als fetter Absatz (9 pt), erklärender Absatz in 8 pt mit „Diesen Absatz zusammenhalten“, Code mit „Quellcode“ und „Nicht vom nächsten trennen“ an allen Code-Zeilen außer der letzten. *ExclusionConstraint* kursiv; Bezeichner wie `check_bookable()` in normaler Schrift wie in Teil 1.
- [x] **Beschriftungen** über jedem Listing wie in Teil 1, Texte: „Prüfkette vor dem Speichern einer Buchung, usage/rules.py“, „Ausschluss überschneidender Buchungen in PostgreSQL, usage/models.py“, „Rückgabe eines Fahrzeugs, usage/services.py“, „Suche und Filter der Fahrzeugliste, core/vehicles/vehicle-filter.ts“, „Schreibrecht nur für die Fuhrparkleitung, accounts/permissions.py“. Sie werden automatisch Listing 5 bis 9.
- [x] **Querverweise in A16:** Im Absatz zu Listing 6 „Listing 5“, im Absatz zu Listing 8 „Listing 2“ als Querverweis (Verweistyp „Listing“, „Nur Kategorie und Nummer“, mit `\* CHARFORMAT`, damit das Feld 8 pt bleibt).
- [x] **Seiten:** Teil 2 umfasst etwa 2,5 Seiten, A16 insgesamt also rund 5 Seiten (bisher xxix–xxxi). Kein Listing über einen Seitenumbruch teilen. Die Überschrift A17 behält „Seitenumbruch oberhalb“.
- [x] **Verzeichnisse aktualisieren:** **Strg + A**, dann **F9**. Das Listingverzeichnis zeigt danach Listing 1–9.
