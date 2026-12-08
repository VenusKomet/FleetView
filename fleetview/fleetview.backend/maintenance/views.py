from django.db.models import ProtectedError
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import status, viewsets
from rest_framework.response import Response

from accounts.permissions import IsFleetManagerOrReadOnly

from .models import Appointment, AppointmentStatus, ServiceType
from .serializers import AppointmentSerializer, ServiceTypeSerializer


class ServiceTypeViewSet(viewsets.ModelViewSet):
    serializer_class = ServiceTypeSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    queryset = ServiceType.objects.all()

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "Die Leistungsart wird noch von Terminen verwendet."}, status=status.HTTP_409_CONFLICT
            )


@extend_schema_view(
    list=extend_schema(
        parameters=[
            OpenApiParameter("status", str, many=True, enum=AppointmentStatus.values, description="Nur diese Status"),
            OpenApiParameter("vehicle", int, description="Nur Termine dieses Fahrzeugs"),
        ]
    )
)
class AppointmentViewSet(viewsets.ModelViewSet):
    """Termine. Löschen geht nur, solange der Termin nicht erledigt ist."""

    serializer_class = AppointmentSerializer
    permission_classes = [IsFleetManagerOrReadOnly]

    def get_queryset(self):
        queryset = Appointment.objects.select_related("vehicle__model__manufacturer", "service_type")
        statuses = self.request.query_params.getlist("status")
        if statuses:
            queryset = queryset.filter(status__in=statuses)
        vehicle = self.request.query_params.get("vehicle")
        if vehicle and vehicle.isdigit():
            queryset = queryset.filter(vehicle_id=int(vehicle))
        return queryset

    def destroy(self, request, *args, **kwargs):
        if self.get_object().status == AppointmentStatus.DONE:
            return Response(
                {"detail": "Erledigte Termine bleiben in der Historie."}, status=status.HTTP_409_CONFLICT
            )
        return super().destroy(request, *args, **kwargs)
