"""Beispielfahrer und Buchungen rund um heute.

Aufruf: python manage.py seed_usage (nach seed_demo, seed_vehicles und seed_maintenance)
Die zusätzlichen Fahrer haben kein Passwort und können sich nicht anmelden; sie füllen nur den Belegungsplan.
Buchungen werden nur angelegt, solange es noch keine gibt. Der Status ergibt sich aus der Uhrzeit:
vorbei = abgeschlossen, läuft gerade = aktiv, später = reserviert.
"""

from datetime import datetime, time, timedelta

from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone

from accounts.models import Department, Employee, Role
from usage.models import Booking, BookingStatus
from vehicles.models import Vehicle

DRIVERS = [
    ("t.neumann", "Tobias", "Neumann", "P-1101"),
    ("a.yilmaz", "Aylin", "Yilmaz", "P-1102"),
    ("k.schulte", "Katrin", "Schulte", "P-1103"),
    ("f.brandt", "Felix", "Brandt", "P-1104"),
    ("s.keller", "Sven", "Keller", "P-1105"),
    ("l.wagner", "Lena", "Wagner", "P-1106"),
]

# (Kennzeichen, Fahrer, Starttag, Startzeit, Endtag, Endzeit, Zweck, gefahrene km) – Tage relativ zu heute
BOOKINGS = [
    ("OS-ST 101", "l.wagner", -7, "07:00", -6, "16:00", "Lieferung Bramsche", 120),
    ("OS-ST 101", "t.neumann", 0, "07:30", 0, "17:00", "Teiletransport Lingen", 0),
    ("OS-ST 101", "a.yilmaz", 6, "07:00", 8, "17:00", "Lieferung Hamburg", 0),
    ("OS-ST 102", "k.schulte", -5, "08:00", -4, "17:00", "Messeaufbau Bremen", 210),
    ("OS-ST 102", "j.hoffmann", 1, "09:00", 1, "12:00", "Abholung Ersatzteile", 0),
    ("OS-ST 102", "t.neumann", 3, "08:00", 3, "15:00", "Teiletransport Melle", 0),
    ("OS-ST 102", "f.brandt", 12, "07:00", 14, "17:00", "Inventur Lager Nord", 0),
    ("OS-ST 103", "s.keller", 1, "13:00", 2, "17:00", "Kundendienst Quakenbrück", 0),
    ("OS-ST 103", "a.yilmaz", 9, "08:00", 10, "16:00", "Lieferung Münster", 0),
    ("OS-ST 105", "a.yilmaz", 0, "06:00", 2, "18:00", "Messe Hannover", 0),
    ("OS-ST 106", "j.hoffmann", -2, "10:00", -2, "12:00", "Bankgang und Post", 60),
    ("OS-ST 106", "j.hoffmann", -36, "09:00", -36, "11:00", "Behördengang", 40),
    ("OS-ST 106", "t.neumann", 0, "08:00", 0, "10:00", "Post und Bank", 0),
    ("OS-ST 106", "s.keller", 0, "13:30", 0, "16:00", "Kundentermin Wallenhorst", 0),
    ("OS-ST 106", "f.brandt", 6, "08:00", 7, "17:00", "Schulung Oldenburg", 0),
    ("OS-ST 107", "s.keller", -3, "08:00", -3, "12:00", "Behördengang", 35),
    ("OS-ST 107", "l.wagner", 0, "09:00", 0, "13:00", "Kundenbesuch Georgsmarienhütte", 0),
    ("OS-ST 107", "j.hoffmann", 19, "07:00", 21, "18:00", "Kundenbesuch Bremen", 0),
    ("OS-ST 108", "s.keller", 11, "08:00", 12, "17:00", "Kundendienst Emsland", 0),
    ("OS-ST 110", "f.brandt", -8, "07:00", 2, "17:00", "Außendienst Region Nord", 0),
    ("OS-ST 111", "s.keller", -6, "08:00", -5, "16:00", "Kundendienst Vechta", 180),
    ("OS-ST 112", "l.wagner", -4, "09:00", -4, "15:00", "Kundenbesuch Bielefeld", 220),
    ("OS-ST 112", "k.schulte", 0, "08:00", 0, "17:00", "Kundenbesuch Rheine", 0),
    ("OS-ST 112", "k.schulte", 6, "07:00", 10, "18:00", "Messe Köln", 0),
    ("OS-ST 113", "j.hoffmann", -20, "08:00", -20, "16:00", "Kundentermin Osnabrück", 140),
    ("OS-ST 113", "f.brandt", 3, "08:00", 4, "17:00", "Außendienst Emsland", 0),
]

EMAIL_DOMAIN = "sensortec.example"


class Command(BaseCommand):
    help = "Legt Beispielfahrer und Buchungen rund um heute an."

    @transaction.atomic
    def handle(self, *args, **options):
        drivers = self._seed_drivers()
        if Booking.objects.exists():
            self.stdout.write("Buchungen vorhanden – übersprungen.")
            return
        self._seed_bookings(drivers)

    def _seed_drivers(self) -> dict[str, Employee]:
        department, _ = Department.objects.get_or_create(name="Logistik")
        employee_role = Role.objects.get(name=Role.Name.EMPLOYEE)
        for key, first_name, last_name, number in DRIVERS:
            email = f"{key}@{EMAIL_DOMAIN}"
            if Employee.objects.filter(email=email).exists():
                continue
            driver = Employee(
                email=email, first_name=first_name, last_name=last_name,
                employee_number=number, department=department,
            )
            driver.set_unusable_password()
            driver.save()
            driver.roles.add(employee_role)
            self.stdout.write(self.style.SUCCESS(f"Fahrer angelegt: {first_name} {last_name}"))
        return {e.email.split("@")[0]: e for e in Employee.objects.filter(email__endswith=f"@{EMAIL_DOMAIN}")}

    def _seed_bookings(self, drivers: dict[str, Employee]) -> None:
        vehicles = {v.license_plate: v for v in Vehicle.objects.all()}
        fleet_manager = Employee.objects.filter(roles__name=Role.Name.FLEET_MANAGER).first()
        today, now = timezone.localdate(), timezone.now()

        def at(days: int, clock: str) -> datetime:
            hours, minutes = map(int, clock.split(":"))
            return timezone.make_aware(datetime.combine(today + timedelta(days=days), time(hours, minutes)))

        rows = [(vehicles[p], drivers[d], at(sd, st), at(ed, et), purpose, km) for p, d, sd, st, ed, et, purpose, km in BOOKINGS]
        # km-Stände rückwärts ab dem heutigen Stand, damit alles zum Fahrzeug passt
        for vehicle in {row[0] for row in rows}:
            running = vehicle.mileage
            for _, driver, start, end, purpose, km in sorted((r for r in rows if r[0] == vehicle), key=lambda r: r[2], reverse=True):
                booking = Booking(
                    vehicle=vehicle, driver=driver, created_by=fleet_manager or driver,
                    start_at=start, end_at=end, purpose=purpose,
                )
                if end <= now:
                    booking.status = BookingStatus.COMPLETED
                    booking.mileage_end = running
                    booking.mileage_start = running - km
                    running = booking.mileage_start - 15
                elif start <= now:
                    booking.status = BookingStatus.ACTIVE
                    booking.mileage_start = vehicle.mileage
                booking.save()
        self.stdout.write(self.style.SUCCESS(f"{len(rows)} Buchungen angelegt."))
