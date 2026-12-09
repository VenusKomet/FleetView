from django.db import transaction
from django.utils import timezone

from vehicles.models import Vehicle

from .models import Booking, BookingStatus


@transaction.atomic
def pick_up(booking: Booking, mileage: int) -> Booking:
    """Abholen: Buchung läuft, das Fahrzeug übernimmt den (ggf. korrigierten) km-Stand."""
    vehicle = Vehicle.objects.select_for_update().get(pk=booking.vehicle_id)
    booking.status = BookingStatus.ACTIVE
    booking.mileage_start = mileage
    booking.save(update_fields=["status", "mileage_start"])
    if mileage > vehicle.mileage:
        vehicle.mileage = mileage
        vehicle.save(update_fields=["mileage"])
    return booking


@transaction.atomic
def return_booking(booking: Booking, mileage: int) -> Booking:
    """Zurückgeben: Buchung abgeschlossen; wer früher zurückgibt, gibt den Rest des Zeitraums frei."""
    vehicle = Vehicle.objects.select_for_update().get(pk=booking.vehicle_id)
    now = timezone.now().replace(second=0, microsecond=0)
    booking.status = BookingStatus.COMPLETED
    booking.mileage_end = mileage
    fields = ["status", "mileage_end"]
    if booking.start_at < now < booking.end_at:
        booking.end_at = now
        fields.append("end_at")
    booking.save(update_fields=fields)
    if mileage > vehicle.mileage:
        vehicle.mileage = mileage
        vehicle.save(update_fields=["mileage"])
    return booking
