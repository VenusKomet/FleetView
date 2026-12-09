"""Regeln fürs Buchen, Abholen und Zurückgeben. Das Frontend prüft vorab, entschieden wird hier."""

from datetime import datetime

from django.utils import timezone
from rest_framework.exceptions import ValidationError

from maintenance.models import WorkshopVisit
from vehicles.models import Vehicle

from .models import Booking, BookingStatus


def _local(value: datetime) -> str:
    return timezone.localtime(value).strftime("%d.%m. %H:%M")


def may_book(driver, vehicle: Vehicle) -> bool:
    """Pool unternehmensweit oder für die Abteilung des Fahrers freigegeben."""
    pool = vehicle.pool
    if pool.is_company_wide:
        return True
    return driver.department_id is not None and pool.departments.filter(pk=driver.department_id).exists()


def check_bookable(vehicle: Vehicle, driver, start_at: datetime, end_at: datetime, exclude_id: int | None = None) -> None:
    """Wirft eine ValidationError mit verständlicher Meldung, wenn der Zeitraum nicht buchbar ist."""
    if end_at <= start_at:
        raise ValidationError({"end_at": "Das Ende muss nach dem Start liegen."})
    if end_at <= timezone.now():
        raise ValidationError({"end_at": "Die Buchung muss in der Zukunft enden."})

    if vehicle.decommissioned_at and vehicle.decommissioned_at <= timezone.localdate(end_at):
        raise ValidationError(f"Das Fahrzeug ist ab dem {vehicle.decommissioned_at:%d.%m.%Y} außer Dienst.")
    if vehicle.blocked_reason:
        raise ValidationError(f"Das Fahrzeug ist gesperrt: {vehicle.blocked_reason}")
    if not may_book(driver, vehicle):
        raise ValidationError("Die Abteilung des Fahrers darf dieses Fahrzeug nicht buchen.")

    # Werkstatt: ein offener Besuch hat noch kein Ende und zählt bis heute
    first_day, last_day = timezone.localdate(start_at), timezone.localdate(end_at)
    for visit in WorkshopVisit.objects.filter(vehicle=vehicle, start_date__lte=last_day):
        visit_end = visit.end_date or timezone.localdate()
        if visit_end >= first_day:
            raise ValidationError("In diesem Zeitraum ist das Fahrzeug in der Werkstatt.")

    clash = (
        Booking.objects.filter(vehicle=vehicle, start_at__lt=end_at, end_at__gt=start_at)
        .exclude(status=BookingStatus.CANCELLED)
        .exclude(pk=exclude_id)
        .order_by("start_at")
        .first()
    )
    if clash:
        raise ValidationError(
            f"Das Fahrzeug ist von {_local(clash.start_at)} bis {_local(clash.end_at)} schon gebucht."
        )


def check_pickup(booking: Booking, mileage: int) -> None:
    if booking.status != BookingStatus.RESERVED:
        raise ValidationError("Nur reservierte Buchungen lassen sich abholen.")
    today = timezone.localdate()
    if timezone.localdate(booking.start_at) > today:
        raise ValidationError(f"Abholen geht ab dem {timezone.localdate(booking.start_at):%d.%m.%Y}.")
    if booking.end_at <= timezone.now():
        raise ValidationError("Der Buchungszeitraum ist schon vorbei.")
    vehicle = booking.vehicle
    if vehicle.has_open_visit:
        raise ValidationError("Das Fahrzeug ist gerade in der Werkstatt.")
    if vehicle.blocked_reason:
        raise ValidationError(f"Das Fahrzeug ist gesperrt: {vehicle.blocked_reason}")
    if Booking.objects.filter(vehicle=vehicle, status=BookingStatus.ACTIVE).exclude(pk=booking.pk).exists():
        raise ValidationError("Das Fahrzeug wurde von der vorigen Fahrt noch nicht zurückgegeben.")
    if mileage < vehicle.mileage:
        raise ValidationError({"mileage_start": "Der km-Stand darf nicht kleiner werden."})


def check_return(booking: Booking, mileage: int) -> None:
    if booking.status != BookingStatus.ACTIVE:
        raise ValidationError("Nur laufende Buchungen lassen sich zurückgeben.")
    if mileage < (booking.mileage_start or 0):
        raise ValidationError({"mileage_end": "Der km-Stand darf nicht kleiner werden."})
