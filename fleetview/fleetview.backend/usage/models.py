from django.conf import settings
from django.contrib.postgres.constraints import ExclusionConstraint
from django.contrib.postgres.fields import DateTimeRangeField, RangeOperators
from django.db import models
from django.db.models import Func, Q

from vehicles.models import Vehicle


class TsTzRange(Func):
    """Zeitraum [start, ende) für den Überschneidungs-Check in PostgreSQL."""

    function = "TSTZRANGE"
    output_field = DateTimeRangeField()


class BookingStatus(models.TextChoices):
    RESERVED = "reserved", "Reserviert"
    ACTIVE = "active", "Läuft"
    COMPLETED = "completed", "Abgeschlossen"
    CANCELLED = "cancelled", "Storniert"


class Booking(models.Model):
    """Buchung eines Fahrzeugs. Doppelbuchungen verhindert PostgreSQL selbst (ExclusionConstraint)."""

    vehicle = models.ForeignKey(Vehicle, on_delete=models.PROTECT, related_name="bookings", verbose_name="Fahrzeug")
    driver = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="bookings", verbose_name="Fahrer"
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="created_bookings", verbose_name="gebucht von"
    )
    start_at = models.DateTimeField("Start")
    end_at = models.DateTimeField("Ende")
    purpose = models.CharField("Zweck", max_length=200)
    mileage_start = models.PositiveIntegerField("km bei Abholung", null=True, blank=True)
    mileage_end = models.PositiveIntegerField("km bei Rückgabe", null=True, blank=True)
    status = models.CharField("Status", max_length=16, choices=BookingStatus.choices, default=BookingStatus.RESERVED)
    created_at = models.DateTimeField("angelegt am", auto_now_add=True)

    class Meta:
        ordering = ["start_at"]
        constraints = [
            models.CheckConstraint(condition=Q(end_at__gt=models.F("start_at")), name="booking_end_after_start"),
            ExclusionConstraint(
                name="no_overlapping_bookings",
                expressions=[
                    ("vehicle", RangeOperators.EQUAL),
                    (TsTzRange("start_at", "end_at"), RangeOperators.OVERLAPS),
                ],
                condition=~Q(status=BookingStatus.CANCELLED),
                violation_error_message="Das Fahrzeug ist in diesem Zeitraum schon gebucht.",
            ),
        ]
        verbose_name = "Buchung"
        verbose_name_plural = "Buchungen"

    def __str__(self) -> str:
        return f"{self.vehicle} · {self.start_at:%d.%m.%Y %H:%M}"
