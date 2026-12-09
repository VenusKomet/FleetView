from datetime import date, datetime, time, timedelta

from django.utils import timezone
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import SAFE_METHODS, BasePermission
from rest_framework.response import Response

from accounts.models import Role

from .models import Booking, BookingStatus
from .serializers import BookingSerializer, PickupSerializer, ReturnSerializer
from .services import pick_up, return_booking


class IsOwnBookingOrFleetManager(BasePermission):
    """Lesen: alle Angemeldeten. Ändern, Abholen, Zurückgeben, Stornieren: der Fahrer oder die Fuhrparkleitung."""

    message = "Dafür fehlt dir die Berechtigung."

    def has_permission(self, request, view) -> bool:
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj: Booking) -> bool:
        if request.method in SAFE_METHODS:
            return True
        return obj.driver_id == request.user.id or request.user.has_role(Role.Name.FLEET_MANAGER)


def _day_start(value: str, name: str) -> datetime:
    try:
        day = date.fromisoformat(value)
    except ValueError:
        raise ValidationError({name: "Datum im Format JJJJ-MM-TT angeben."})
    return timezone.make_aware(datetime.combine(day, time.min))


@extend_schema_view(
    list=extend_schema(
        parameters=[
            OpenApiParameter("from", date, description="Buchungen, die an diesem Tag oder später enden"),
            OpenApiParameter("to", date, description="Buchungen, die an diesem Tag oder früher beginnen"),
            OpenApiParameter("mine", bool, description="Nur eigene Buchungen (als Fahrer)"),
            OpenApiParameter("vehicle", int, description="Nur Buchungen dieses Fahrzeugs"),
            OpenApiParameter(
                "status", str, enum=[s for s, _ in BookingStatus.choices if s != BookingStatus.CANCELLED],
                description="Nur Buchungen mit diesem Status, z. B. active für alle laufenden Fahrten",
            ),
        ]
    )
)
class BookingViewSet(viewsets.ModelViewSet):
    """Buchungen. Gelöscht wird nicht – stornierte Buchungen bekommen den Status „cancelled“ und fallen aus den Listen."""

    serializer_class = BookingSerializer
    permission_classes = [IsOwnBookingOrFleetManager]
    http_method_names = ["get", "post", "put", "patch", "head", "options"]

    def get_queryset(self):
        queryset = (
            Booking.objects.exclude(status=BookingStatus.CANCELLED)
            .select_related("vehicle__model__manufacturer", "vehicle__vehicle_type", "driver")
        )
        params = self.request.query_params
        if params.get("from"):
            queryset = queryset.filter(end_at__gt=_day_start(params["from"], "from"))
        if params.get("to"):
            queryset = queryset.filter(start_at__lt=_day_start(params["to"], "to") + timedelta(days=1))
        if params.get("mine") == "true":
            queryset = queryset.filter(driver=self.request.user)
        if params.get("vehicle"):
            queryset = queryset.filter(vehicle_id=params["vehicle"])
        if params.get("status"):
            queryset = queryset.filter(status=params["status"])
        return queryset

    def _respond(self, booking: Booking) -> Response:
        return Response(self.get_serializer(booking).data)

    @extend_schema(request=PickupSerializer, responses=BookingSerializer)
    @action(detail=True, methods=["post"])
    def pickup(self, request, pk=None):
        """Abholen: km-Stand bei Abholung; die Buchung läuft danach."""
        booking = self.get_object()
        serializer = PickupSerializer(data=request.data, context={"booking": booking})
        serializer.is_valid(raise_exception=True)
        return self._respond(pick_up(booking, serializer.validated_data["mileage_start"]))

    @extend_schema(request=ReturnSerializer, responses=BookingSerializer)
    @action(detail=True, methods=["post"], url_path="return")
    def return_vehicle(self, request, pk=None):
        """Zurückgeben: km-Stand bei Rückgabe; die Buchung ist danach abgeschlossen."""
        booking = self.get_object()
        serializer = ReturnSerializer(data=request.data, context={"booking": booking})
        serializer.is_valid(raise_exception=True)
        return self._respond(return_booking(booking, serializer.validated_data["mileage_end"]))

    @extend_schema(request=None, responses=BookingSerializer)
    @action(detail=True, methods=["post"])
    def cancel(self, request, pk=None):
        """Stornieren – nur solange die Buchung reserviert ist."""
        booking = self.get_object()
        if booking.status != BookingStatus.RESERVED:
            raise ValidationError("Nur reservierte Buchungen lassen sich stornieren.")
        booking.status = BookingStatus.CANCELLED
        booking.save(update_fields=["status"])
        return self._respond(booking)
