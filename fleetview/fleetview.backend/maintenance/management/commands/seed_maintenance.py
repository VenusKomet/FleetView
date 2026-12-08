"""Legt Leistungsarten, Werkstätten, Werkstattbesuche und Termine aus dem UI-Entwurf an.

Aufruf: python manage.py seed_maintenance (nach seed_vehicles)
Die Termindaten liegen relativ zum heutigen Tag, damit alle drei Gruppen
(überfällig, nächste 30 Tage, später) in der Vorführung gefüllt sind.
Termine und Besuche werden nur angelegt, solange es noch keine gibt.
"""

from datetime import date, timedelta
from decimal import Decimal

from django.core.management.base import BaseCommand
from django.db import transaction

from maintenance.models import Appointment, AppointmentStatus, ServiceType, VisitItem, Workshop, WorkshopVisit
from vehicles.models import Vehicle

# Name, Intervall Monate, Intervall km
SERVICE_TYPES = [
    ("Hauptuntersuchung (HU)", 24, None),
    ("Inspektion", 12, 30_000),
    ("Ölwechsel", None, 15_000),
    ("UVV-Prüfung", 12, None),
    ("Reifenwechsel", 6, None),
    ("Reparatur", None, None),
]

# Kennzeichen, Leistungsart, fällig in Tagen (oder None), fällig bei km (oder None), Status
APPOINTMENTS = [
    ("OS-ST 104", "Hauptuntersuchung (HU)", -7, None, AppointmentStatus.OPEN),
    ("OS-ST 102", "Ölwechsel", None, 60_000, AppointmentStatus.OPEN),
    ("OS-ST 108", "Inspektion", 8, None, AppointmentStatus.SCHEDULED),
    ("OS-ST 111", "UVV-Prüfung", 13, None, AppointmentStatus.OPEN),
    ("OS-ST 113", "Inspektion", 28, None, AppointmentStatus.OPEN),
    ("OS-ST 104", "Inspektion", 39, None, AppointmentStatus.SCHEDULED),
    ("OS-ST 106", "Inspektion", 45, None, AppointmentStatus.OPEN),
    ("OS-ST 110", "Inspektion", 54, None, AppointmentStatus.OPEN),
]


# Name, Straße, Hausnummer, PLZ, Ort, Telefon (Beispieldaten)
WORKSHOPS = [
    ("Autohaus Nord", "Pagenstecherstraße", "120", "49090", "Osnabrück", "0541 000100"),
    ("Reifen Krüger", "Hansastraße", "45", "49134", "Wallenhorst", "05407 000200"),
    ("Schnellservice Hasetal", "Bramscher Straße", "8", "49088", "Osnabrück", "0541 000300"),
]

# Kennzeichen, Werkstatt, von (vor Tagen), Dauer in Tagen (None = läuft noch), km, Notizen,
# Positionen: (Leistungsart, Beschreibung, Kosten)
VISITS = [
    ("OS-ST 104", "Autohaus Nord", 6, None, 97_880, "HU ohne Mängel bestanden. Bremsscheiben vorn erneuert.", [
        ("Hauptuntersuchung (HU)", "HU inkl. Abgasuntersuchung", "149.50"),
        ("Reparatur", "Bremsscheiben und -beläge vorn", "428.90"),
        ("Reparatur", "Kleinteile, Entsorgung", "18.40"),
    ]),
    ("OS-ST 104", "Autohaus Nord", 177, 1, 89_420, "", [
        ("Inspektion", "Inspektion nach Herstellervorgabe", "389.00"),
        ("Ölwechsel", "Motoröl und Filter", "96.50"),
    ]),
    ("OS-ST 104", "Reifen Krüger", 308, 0, 81_100, "", [
        ("Reparatur", "Reifen hinten erneuert (2 Stück)", "312.00"),
    ]),
    ("OS-ST 101", "Autohaus Nord", 140, 1, 79_950, "", [
        ("Inspektion", "Inspektion nach Herstellervorgabe", "412.00"),
    ]),
    ("OS-ST 110", "Schnellservice Hasetal", 55, 0, 110_200, "Klimaanlage befüllt.", [
        ("Reparatur", "Klimaservice", "129.00"),
    ]),
    ("OS-ST 106", "Reifen Krüger", 40, 0, 22_900, "", [
        ("Reifenwechsel", "Winterreifen montiert, Sommerreifen eingelagert", "89.00"),
    ]),
]


class Command(BaseCommand):
    help = "Legt Leistungsarten und Beispieltermine an."

    @transaction.atomic
    def handle(self, *args, **options):
        types = {}
        for name, months, km in SERVICE_TYPES:
            types[name], _ = ServiceType.objects.get_or_create(
                name=name, defaults={"interval_months": months, "interval_km": km}
            )

        workshops = {}
        for name, street, number, postal_code, city, phone in WORKSHOPS:
            workshops[name], _ = Workshop.objects.get_or_create(
                name=name,
                defaults={"street": street, "house_number": number, "postal_code": postal_code, "city": city, "phone": phone},
            )

        vehicles = {v.license_plate: v for v in Vehicle.objects.all()}
        today = date.today()
        self._seed_visits(vehicles, workshops, types, today)

        if Appointment.objects.exists():
            self.stdout.write("Termine vorhanden, nichts angelegt.")
            return

        created = 0
        for plate, type_name, in_days, due_mileage, status in APPOINTMENTS:
            vehicle = vehicles.get(plate)
            if vehicle is None:
                continue
            Appointment.objects.create(
                vehicle=vehicle,
                service_type=types[type_name],
                due_date=today + timedelta(days=in_days) if in_days is not None else None,
                due_mileage=due_mileage,
                status=status,
            )
            created += 1
        self.stdout.write(self.style.SUCCESS(f"{created} Termine angelegt."))

    def _seed_visits(self, vehicles, workshops, types, today: date) -> None:
        if WorkshopVisit.objects.exists():
            self.stdout.write("Werkstattbesuche vorhanden, nichts angelegt.")
            return
        created = 0
        for plate, workshop, days_ago, duration, mileage, notes, items in VISITS:
            vehicle = vehicles.get(plate)
            if vehicle is None:
                continue
            start = today - timedelta(days=days_ago)
            visit = WorkshopVisit.objects.create(
                vehicle=vehicle,
                workshop=workshops[workshop],
                start_date=start,
                end_date=start + timedelta(days=duration) if duration is not None else None,
                mileage=mileage,
                notes=notes,
            )
            VisitItem.objects.bulk_create(
                VisitItem(visit=visit, service_type=types[type_name], description=description, cost=Decimal(cost))
                for type_name, description, cost in items
            )
            created += 1
        self.stdout.write(self.style.SUCCESS(f"{created} Werkstattbesuche angelegt."))
