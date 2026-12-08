"""Stammdaten, die jede Installation braucht: der Pool „Logistik“, den die Abteilung Logistik buchen darf."""

from django.db import migrations


def create_pool(apps, schema_editor):
    VehiclePool = apps.get_model("vehicles", "VehiclePool")
    Department = apps.get_model("accounts", "Department")
    pool, _ = VehiclePool.objects.get_or_create(name="Logistik", defaults={"is_company_wide": False})
    logistics = Department.objects.filter(name="Logistik").first()
    if logistics:
        pool.departments.add(logistics)


def remove_pool(apps, schema_editor):
    apps.get_model("vehicles", "VehiclePool").objects.filter(name="Logistik", vehicles__isnull=True).delete()


class Migration(migrations.Migration):
    dependencies = [
        ("vehicles", "0001_initial"),
        ("accounts", "0002_initial_roles_and_department"),
    ]

    operations = [
        migrations.RunPython(create_pool, remove_pool),
    ]
