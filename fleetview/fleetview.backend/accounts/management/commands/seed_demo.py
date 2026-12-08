"""Legt Beispielkonten für die Rollen `employee` und `fleet_manager` an.

Aufruf: python manage.py seed_demo
Das Passwort kommt aus der Umgebungsvariable DEMO_PASSWORD (siehe .env.example).
Der Befehl ist wiederholbar: Vorhandene Konten werden nicht verändert.
"""

import os

from django.core.management.base import BaseCommand, CommandError
from django.db import transaction

from accounts.models import Department, Employee, Role

DEMO_EMPLOYEES = [
    {
        "email": "j.hoffmann@sensortec.example",
        "first_name": "Jonas",
        "last_name": "Hoffmann",
        "employee_number": "P-1001",
        "roles": [Role.Name.EMPLOYEE],
    },
    {
        "email": "m.becker@sensortec.example",
        "first_name": "Maria",
        "last_name": "Becker",
        "employee_number": "P-1002",
        "roles": [Role.Name.EMPLOYEE, Role.Name.FLEET_MANAGER],
    },
]


class Command(BaseCommand):
    help = "Legt Beispielkonten für employee und fleet_manager an."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("DEMO_PASSWORD")
        if not password:
            raise CommandError("DEMO_PASSWORD ist nicht gesetzt.")

        department, _ = Department.objects.get_or_create(name="Logistik")

        for data in DEMO_EMPLOYEES:
            if Employee.objects.filter(email=data["email"]).exists():
                self.stdout.write(f"vorhanden: {data['email']}")
                continue
            employee = Employee.objects.create_user(
                email=data["email"],
                password=password,
                first_name=data["first_name"],
                last_name=data["last_name"],
                employee_number=data["employee_number"],
                department=department,
            )
            employee.roles.set(Role.objects.filter(name__in=data["roles"]))
            self.stdout.write(self.style.SUCCESS(f"angelegt: {data['email']}"))
