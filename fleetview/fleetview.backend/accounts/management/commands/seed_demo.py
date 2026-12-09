"""Legt Beispielkonten für die Rollen `employee`, `fleet_manager` und `admin` an.

Dazu die Abteilung „Vertrieb“ mit einem Mitarbeiter ohne Login: Vertrieb darf den Pool „Logistik“
nicht buchen. Der Admin kann ihm ein Passwort geben, dann sieht man die Buchungsregel.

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
    {
        "email": "r.krause@sensortec.example",
        "first_name": "Ralf",
        "last_name": "Krause",
        "employee_number": "P-1003",
        "roles": [Role.Name.EMPLOYEE, Role.Name.ADMIN],
        "department": None,  # IT, keine Fachabteilung
    },
]

# ohne Passwort: kann sich erst anmelden, wenn der Admin eins vergibt
SALES_EMPLOYEE = {
    "email": "p.richter@sensortec.example",
    "first_name": "Paula",
    "last_name": "Richter",
    "employee_number": "P-2001",
}


class Command(BaseCommand):
    help = "Legt Beispielkonten für employee, fleet_manager und admin an."

    @transaction.atomic
    def handle(self, *args, **options):
        password = os.environ.get("DEMO_PASSWORD")
        if not password:
            raise CommandError("DEMO_PASSWORD ist nicht gesetzt.")

        department, _ = Department.objects.get_or_create(name="Logistik")
        sales, _ = Department.objects.get_or_create(name="Vertrieb")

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
                department=data.get("department", department),
            )
            employee.roles.set(Role.objects.filter(name__in=data["roles"]))
            self.stdout.write(self.style.SUCCESS(f"angelegt: {data['email']}"))

        if not Employee.objects.filter(email=SALES_EMPLOYEE["email"]).exists():
            employee = Employee.objects.create_user(password=None, department=sales, **SALES_EMPLOYEE)
            employee.roles.set(Role.objects.filter(name=Role.Name.EMPLOYEE))
            self.stdout.write(self.style.SUCCESS(f"angelegt (ohne Login): {SALES_EMPLOYEE['email']}"))
