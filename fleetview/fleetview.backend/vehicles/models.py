from datetime import date

from django.core.validators import MinValueValidator, RegexValidator
from django.db import models
from django.db.models import Count, Max, Q

from accounts.models import Department

# FIN: 17 Zeichen, Buchstaben ohne I, O, Q (Verwechslung mit 1 und 0) und Ziffern
VIN_VALIDATOR = RegexValidator(
    r"^[A-HJ-NPR-Z0-9]{17}$",
    "Die FIN hat 17 Zeichen ohne I, O und Q.",
)

# Deutsches Kennzeichen, z. B. „OS-ST 104“, „B-AB 1E“ (E = Elektro, H = Oldtimer)
LICENSE_PLATE_VALIDATOR = RegexValidator(
    r"^[A-ZÄÖÜ]{1,3}-[A-Z]{1,2} [1-9][0-9]{0,3}[EH]?$",
    "Kennzeichen bitte im Format „OS-ST 104“ angeben.",
)


class Manufacturer(models.Model):
    name = models.CharField("Name", max_length=100, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Hersteller"
        verbose_name_plural = "Hersteller"

    def __str__(self) -> str:
        return self.name


class VehicleModel(models.Model):
    """Fahrzeugmodell eines Herstellers (im Datenmodell „Model“; der Name ist in Django vergeben)."""

    manufacturer = models.ForeignKey(
        Manufacturer, on_delete=models.PROTECT, related_name="models", verbose_name="Hersteller"
    )
    name = models.CharField("Name", max_length=100)

    class Meta:
        ordering = ["manufacturer__name", "name"]
        constraints = [
            models.UniqueConstraint(fields=["manufacturer", "name"], name="unique_model_per_manufacturer"),
        ]
        verbose_name = "Modell"
        verbose_name_plural = "Modelle"

    def __str__(self) -> str:
        return f"{self.manufacturer.name} {self.name}"


class VehicleType(models.Model):
    name = models.CharField("Name", max_length=100, unique=True)

    class Meta:
        ordering = ["name"]
        verbose_name = "Fahrzeugtyp"
        verbose_name_plural = "Fahrzeugtypen"

    def __str__(self) -> str:
        return self.name


class VehiclePool(models.Model):
    """Gruppe von Fahrzeugen. Buchen dürfen die freigegebenen Abteilungen – oder alle, wenn `is_company_wide`."""

    name = models.CharField("Name", max_length=100, unique=True)
    is_company_wide = models.BooleanField("unternehmensweit", default=False)
    departments = models.ManyToManyField(
        Department, related_name="vehicle_pools", blank=True, verbose_name="darf buchen"
    )

    class Meta:
        ordering = ["name"]
        verbose_name = "Fahrzeug-Pool"
        verbose_name_plural = "Fahrzeug-Pools"

    def __str__(self) -> str:
        return self.name


class VehicleStatus(models.TextChoices):
    AVAILABLE = "available", "Verfügbar"
    IN_USE = "in_use", "In Nutzung"
    IN_SHOP = "in_shop", "In Werkstatt"
    BLOCKED = "blocked", "Gesperrt"
    DECOMMISSIONED = "decommissioned", "Außer Dienst"


class CurrentHolderKind(models.TextChoices):
    DRIVER = "driver", "Fahrer"
    WORKSHOP = "workshop", "Werkstatt"


class VehicleQuerySet(models.QuerySet):
    def with_status(self):
        """Alles, was der abgeleitete Status braucht, als Annotation (keine Abfrage pro Fahrzeug)."""
        return self.annotate(
            open_visit_count=Count(
                "workshop_visits", filter=Q(workshop_visits__end_date__isnull=True), distinct=True
            ),
            active_booking_count=Count("bookings", filter=Q(bookings__status="active"), distinct=True),
            # Wer das Fahrzeug gerade hat. Es gibt höchstens eine laufende Buchung und einen offenen
            # Besuch je Fahrzeug (Constraints), daher reicht Max über die gefilterten Zeilen.
            active_driver_id=Max("bookings__driver_id", filter=Q(bookings__status="active")),
            active_driver_first_name=Max("bookings__driver__first_name", filter=Q(bookings__status="active")),
            active_driver_last_name=Max("bookings__driver__last_name", filter=Q(bookings__status="active")),
            open_visit_workshop=Max(
                "workshop_visits__workshop__name", filter=Q(workshop_visits__end_date__isnull=True)
            ),
        )


class Vehicle(models.Model):
    license_plate = models.CharField(
        "Kennzeichen", max_length=12, unique=True, validators=[LICENSE_PLATE_VALIDATOR]
    )
    vin = models.CharField("FIN", max_length=17, unique=True, validators=[VIN_VALIDATOR])
    model = models.ForeignKey(VehicleModel, on_delete=models.PROTECT, related_name="vehicles", verbose_name="Modell")
    vehicle_type = models.ForeignKey(
        VehicleType, on_delete=models.PROTECT, related_name="vehicles", verbose_name="Fahrzeugtyp"
    )
    pool = models.ForeignKey(VehiclePool, on_delete=models.PROTECT, related_name="vehicles", verbose_name="Pool")
    year_of_manufacture = models.PositiveSmallIntegerField("Baujahr", validators=[MinValueValidator(1980)])
    mileage = models.PositiveIntegerField("km-Stand")
    decommissioned_at = models.DateField("außer Dienst seit", null=True, blank=True)
    blocked_reason = models.CharField("Sperrgrund", max_length=200, null=True, blank=True)

    objects = VehicleQuerySet.as_manager()

    class Meta:
        ordering = ["license_plate"]
        verbose_name = "Fahrzeug"
        verbose_name_plural = "Fahrzeuge"

    def __str__(self) -> str:
        return self.license_plate

    @property
    def has_open_visit(self) -> bool:
        count = getattr(self, "open_visit_count", None)
        if count is not None:
            return count > 0
        return self.workshop_visits.filter(end_date__isnull=True).exists()

    @property
    def has_active_booking(self) -> bool:
        count = getattr(self, "active_booking_count", None)
        if count is not None:
            return count > 0
        return self.bookings.filter(status="active").exists()

    @property
    def status(self) -> str:
        """Abgeleiteter Status – gespeichert wird nur der Sperrgrund.

        In Werkstatt: offener Werkstattbesuch (App maintenance), In Nutzung: laufende Buchung (App usage).
        Listen liefern beides über `Vehicle.objects.with_status()`, sonst wird nachgefragt.
        """
        if self.decommissioned_at and self.decommissioned_at <= date.today():
            return VehicleStatus.DECOMMISSIONED
        if self.has_open_visit:
            return VehicleStatus.IN_SHOP
        if self.has_active_booking:
            return VehicleStatus.IN_USE
        if self.blocked_reason:
            return VehicleStatus.BLOCKED
        return VehicleStatus.AVAILABLE
