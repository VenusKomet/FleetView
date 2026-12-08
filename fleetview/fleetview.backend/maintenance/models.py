from decimal import Decimal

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


class Workshop(models.Model):
    name = models.CharField("Name", max_length=100, unique=True)
    street = models.CharField("Straße", max_length=100, blank=True)
    house_number = models.CharField("Hausnummer", max_length=10, blank=True)
    postal_code = models.CharField("PLZ", max_length=10, blank=True)
    city = models.CharField("Ort", max_length=100)
    phone = models.CharField("Telefon", max_length=30, blank=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Werkstatt"
        verbose_name_plural = "Werkstätten"

    def __str__(self) -> str:
        return f"{self.name}, {self.city}"


class WorkshopVisit(models.Model):
    """Werkstattbesuch. Ohne Enddatum läuft er noch – das Fahrzeug steht dann auf „In Werkstatt“."""

    vehicle = models.ForeignKey(
        Vehicle, on_delete=models.PROTECT, related_name="workshop_visits", verbose_name="Fahrzeug"
    )
    workshop = models.ForeignKey(Workshop, on_delete=models.PROTECT, related_name="visits", verbose_name="Werkstatt")
    start_date = models.DateField("von")
    end_date = models.DateField("bis", null=True, blank=True)
    mileage = models.PositiveIntegerField("km-Stand")
    notes = models.TextField("Notizen", blank=True)

    class Meta:
        ordering = [models.F("end_date").desc(nulls_first=True), "-start_date"]
        constraints = [
            models.UniqueConstraint(
                fields=["vehicle"], condition=models.Q(end_date__isnull=True), name="one_open_visit_per_vehicle"
            ),
            models.CheckConstraint(
                condition=models.Q(end_date__isnull=True) | models.Q(end_date__gte=models.F("start_date")),
                name="visit_end_after_start",
            ),
        ]
        verbose_name = "Werkstattbesuch"
        verbose_name_plural = "Werkstattbesuche"

    def __str__(self) -> str:
        return f"{self.vehicle} · {self.workshop.name} ({self.start_date:%d.%m.%Y})"

    @property
    def is_open(self) -> bool:
        return self.end_date is None


class VisitItem(models.Model):
    """Position eines Werkstattbesuchs."""

    visit = models.ForeignKey(WorkshopVisit, on_delete=models.CASCADE, related_name="items", verbose_name="Besuch")
    service_type = models.ForeignKey(
        "ServiceType", on_delete=models.PROTECT, related_name="visit_items", verbose_name="Leistungsart"
    )
    description = models.CharField("Beschreibung", max_length=200, blank=True)
    cost = models.DecimalField("Kosten", max_digits=8, decimal_places=2, validators=[MinValueValidator(Decimal("0"))])

    class Meta:
        ordering = ["id"]
        verbose_name = "Position"
        verbose_name_plural = "Positionen"

    def __str__(self) -> str:
        return f"{self.service_type}: {self.cost} €"


class AppointmentStatus(models.TextChoices):
    OPEN = "open", "offen"
    SCHEDULED = "scheduled", "geplant"
    DONE = "done", "erledigt"


class Appointment(models.Model):
    """Fälliger Termin: nach Datum, nach km-Stand oder beidem – was zuerst eintritt.

    Erledigt wird ein Termin über einen Werkstattbesuch (`completed_by`).
    """

    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="appointments", verbose_name="Fahrzeug")
    service_type = models.ForeignKey(
        ServiceType, on_delete=models.PROTECT, related_name="appointments", verbose_name="Leistungsart"
    )
    due_date = models.DateField("fällig am", null=True, blank=True)
    due_mileage = models.PositiveIntegerField("fällig bei km", null=True, blank=True)
    status = models.CharField("Status", max_length=10, choices=AppointmentStatus.choices, default=AppointmentStatus.OPEN)
    completed_by = models.ForeignKey(
        WorkshopVisit,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name="completed_appointments",
        verbose_name="erledigt durch",
    )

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
