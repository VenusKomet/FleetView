"""Legt die Leistungsarten und die Beispieltermine aus dem UI-Entwurf an.

Aufruf: python manage.py seed_maintenance (nach seed_vehicles)
Die Termindaten liegen relativ zum heutigen Tag, damit alle drei Gruppen
(überfällig, nächste 30 Tage, später) in der Vorführung gefüllt sind.
Termine werden nur angelegt, solange es noch keine gibt.
"""

from datetime import date, timedelta

from django.core.management.base import BaseCommand
from django.db import transaction

from maintenance.models import Appointment, AppointmentStatus, ServiceType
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


class Command(BaseCommand):
    help = "Legt Leistungsarten und Beispieltermine an."

    @transaction.atomic
    def handle(self, *args, **options):
        types = {}
        for name, months, km in SERVICE_TYPES:
            types[name], _ = ServiceType.objects.get_or_create(
                name=name, defaults={"interval_months": months, "interval_km": km}
            )

        if Appointment.objects.exists():
            self.stdout.write("Termine vorhanden, nichts angelegt.")
            return

        vehicles = {v.license_plate: v for v in Vehicle.objects.all()}
        today = date.today()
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
