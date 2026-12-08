from django.core.validators import MinValueValidator
from django.db import models

from vehicles.models import Vehicle


class ServiceType(models.Model):
    """Leistungsart wie HU oder Ölwechsel. Die Intervalle sind die Grundlage für den nächsten Termin."""

    name = models.CharField("Name", max_length=100, unique=True)
    interval_months = models.PositiveSmallIntegerField(
        "Intervall in Monaten", null=True, blank=True, validators=[MinValueValidator(1)]
    )
    interval_km = models.PositiveIntegerField(
        "Intervall in km", null=True, blank=True, validators=[MinValueValidator(1)]
    )

    class Meta:
        ordering = ["name"]
        verbose_name = "Leistungsart"
        verbose_name_plural = "Leistungsarten"

    def __str__(self) -> str:
        return self.name


class AppointmentStatus(models.TextChoices):
    OPEN = "open", "offen"
    SCHEDULED = "scheduled", "geplant"
    DONE = "done", "erledigt"


class Appointment(models.Model):
    """Fälliger Termin: nach Datum, nach km-Stand oder beidem – was zuerst eintritt.

    Erledigt wird ein Termin über einen Werkstattbesuch (kommt mit der Werkstatthistorie).
    """

    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="appointments", verbose_name="Fahrzeug")
    service_type = models.ForeignKey(
        ServiceType, on_delete=models.PROTECT, related_name="appointments", verbose_name="Leistungsart"
    )
    due_date = models.DateField("fällig am", null=True, blank=True)
    due_mileage = models.PositiveIntegerField("fällig bei km", null=True, blank=True)
    status = models.CharField("Status", max_length=10, choices=AppointmentStatus.choices, default=AppointmentStatus.OPEN)

    class Meta:
        ordering = [models.F("due_date").asc(nulls_last=True), "due_mileage"]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(due_date__isnull=False) | models.Q(due_mileage__isnull=False),
                name="appointment_due_date_or_mileage",
            ),
        ]
        verbose_name = "Termin"
        verbose_name_plural = "Termine"

    def __str__(self) -> str:
        return f"{self.vehicle} · {self.service_type}"
