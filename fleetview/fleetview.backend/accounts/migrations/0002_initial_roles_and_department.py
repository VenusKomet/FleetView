"""Stammdaten, die jede Installation braucht: die drei Rollen und die Abteilung „Logistik“."""

from django.db import migrations

ROLES = ["employee", "fleet_manager", "admin"]


def create_roles_and_department(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Department = apps.get_model("accounts", "Department")
    for name in ROLES:
        Role.objects.get_or_create(name=name)
    Department.objects.get_or_create(name="Logistik")


def remove_roles_and_department(apps, schema_editor):
    Role = apps.get_model("accounts", "Role")
    Role.objects.filter(name__in=ROLES).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.RunPython(create_roles_and_department, remove_roles_and_department),
    ]
