"""Legt die 14 Beispielfahrzeuge aus dem UI-Entwurf samt Herstellern, Modellen und Typen an.

Aufruf: python manage.py seed_vehicles
Wiederholbar: Vorhandene Fahrzeuge (gleiches Kennzeichen) werden nicht verändert.
"""

from datetime import date

from django.core.management.base import BaseCommand
from django.db import transaction

from vehicles.models import Manufacturer, Vehicle, VehicleModel, VehiclePool, VehicleType

# Kennzeichen, Hersteller, Modell, Typ, Baujahr, km-Stand, außer Dienst seit
DEMO_VEHICLES = [
    ("OS-ST 101", "Mercedes-Benz", "Sprinter", "Transporter", 2021, 84_210, None),
    ("OS-ST 102", "Mercedes-Benz", "Sprinter", "Transporter", 2022, 58_940, None),
    ("OS-ST 103", "Volkswagen", "Crafter", "Transporter", 2023, 41_300, None),
    ("OS-ST 104", "Volkswagen", "Crafter", "Transporter", 2020, 97_880, None),
    ("OS-ST 105", "Ford", "Transit Custom", "Transporter", 2022, 66_020, None),
    ("OS-ST 106", "Volkswagen", "Polo", "Kleinwagen", 2023, 23_450, None),
    ("OS-ST 107", "Volkswagen", "Polo", "Kleinwagen", 2022, 31_780, None),
    ("OS-ST 108", "Opel", "Corsa", "Kleinwagen", 2021, 45_600, None),
    ("OS-ST 109", "Opel", "Corsa", "Kleinwagen", 2016, 142_300, date(2026, 9, 30)),
    ("OS-ST 110", "Škoda", "Octavia Combi", "Außendienst", 2020, 112_540, None),
    ("OS-ST 111", "Škoda", "Octavia Combi", "Außendienst", 2022, 76_310, None),
    ("OS-ST 112", "Volkswagen", "Passat Variant", "Außendienst", 2021, 88_900, None),
    ("OS-ST 113", "Volkswagen", "Passat Variant", "Außendienst", 2023, 54_120, None),
    ("OS-ST 114", "Škoda", "Octavia Combi", "Außendienst", 2024, 19_870, None),
]

# Herstellerkennung (WMI) und Modellcode für plausible Beispiel-FINs
WMI = {"Mercedes-Benz": "WDB", "Volkswagen": "WV1", "Ford": "WF0", "Opel": "W0L", "Škoda": "TMB"}
MODEL_CODE = {
    "Sprinter": "SP", "Crafter": "SY", "Transit Custom": "TC", "Polo": "AW",
    "Corsa": "CR", "Octavia Combi": "NX", "Passat Variant": "CB",
}
YEAR_CODE = {2016: "G", 2020: "L", 2021: "M", 2022: "N", 2023: "P", 2024: "R"}


def demo_vin(manufacturer: str, model: str, year: int, plate: str) -> str:
    number = plate.split()[-1]
    return f"{WMI[manufacturer]}ZZZ{MODEL_CODE[model]}Z{YEAR_CODE[year]}9012{number}"


class Command(BaseCommand):
    help = "Legt die 14 Beispielfahrzeuge aus dem Entwurf an."

    @transaction.atomic
    def handle(self, *args, **options):
        pool = VehiclePool.objects.get(name="Logistik")
        created = 0
        for plate, manufacturer_name, model_name, type_name, year, mileage, decommissioned_at in DEMO_VEHICLES:
            if Vehicle.objects.filter(license_plate=plate).exists():
                continue
            manufacturer, _ = Manufacturer.objects.get_or_create(name=manufacturer_name)
            model, _ = VehicleModel.objects.get_or_create(manufacturer=manufacturer, name=model_name)
            vehicle_type, _ = VehicleType.objects.get_or_create(name=type_name)
            vehicle = Vehicle(
                license_plate=plate,
                vin=demo_vin(manufacturer_name, model_name, year, plate),
                model=model,
                vehicle_type=vehicle_type,
                pool=pool,
                year_of_manufacture=year,
                mileage=mileage,
                decommissioned_at=decommissioned_at,
            )
            vehicle.full_clean()  # prüft Kennzeichen- und FIN-Format
            vehicle.save()
            created += 1
        self.stdout.write(self.style.SUCCESS(f"Fahrzeuge angelegt: {created}, vorhanden: {len(DEMO_VEHICLES) - created}"))
