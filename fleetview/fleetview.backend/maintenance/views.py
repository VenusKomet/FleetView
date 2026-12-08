from django.db.models import Count, Prefetch, ProtectedError, Q
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view, inline_serializer
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from accounts.permissions import IsFleetManagerOrReadOnly
from vehicles.models import Vehicle

from .models import Appointment, AppointmentStatus, ServiceType, Workshop, WorkshopVisit
from .serializers import (
    AppointmentSerializer,
    CompleteVisitSerializer,
    ServiceTypeSerializer,
    WorkshopSerializer,
    WorkshopVisitSerializer,
)
from .services import complete_visit


class ProtectedDeleteMixin:
    protected_message = "Wird noch verwendet und kann nicht gelöscht werden."

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({"detail": self.protected_message}, status=status.HTTP_409_CONFLICT)


class ServiceTypeViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    serializer_class = ServiceTypeSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    queryset = ServiceType.objects.all()
    protected_message = "Die Leistungsart wird noch von Terminen oder Besuchen verwendet."


class WorkshopViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    serializer_class = WorkshopSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    queryset = Workshop.objects.all()
    protected_message = "Die Werkstatt hat schon Besuche und kann nicht gelöscht werden."


def vehicles_with_status():
    """Fahrzeuge mit allem, was der abgeleitete Status braucht (ohne Abfrage pro Zeile)."""
    return Vehicle.objects.select_related("model__manufacturer").annotate(
        open_visit_count=Count("workshop_visits", filter=Q(workshop_visits__end_date__isnull=True))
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
        queryset = Appointment.objects.select_related("service_type").prefetch_related(
            Prefetch("vehicle", queryset=vehicles_with_status())
        )
        statuses = self.request.query_params.getlist("status")
        if statuses:
            queryset = queryset.filter(status__in=statuses)
        vehicle = self.request.query_params.get("vehicle")
        if vehicle and vehicle.isdigit():
            queryset = queryset.filter(vehicle_id=int(vehicle))
        return queryset

    def destroy(self, request, *args, **kwargs):
        if self.get_object().status == AppointmentStatus.DONE:
            return Response({"detail": "Erledigte Termine bleiben in der Historie."}, status=status.HTTP_409_CONFLICT)
        return super().destroy(request, *args, **kwargs)


@extend_schema_view(
    list=extend_schema(
        parameters=[
            OpenApiParameter("vehicle", int, description="Nur Besuche dieses Fahrzeugs"),
            OpenApiParameter("open", bool, description="true: nur laufende Besuche"),
        ]
    )
)
class WorkshopVisitViewSet(viewsets.ModelViewSet):
    """Werkstattbesuche. Gelöscht wird nicht – die Historie bleibt; abgeschlossene Besuche sind nur lesbar."""

    serializer_class = WorkshopVisitSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    http_method_names = ["get", "post", "put", "patch", "head", "options"]

    def get_queryset(self):
        queryset = WorkshopVisit.objects.select_related("workshop").prefetch_related(
            "items__service_type", "completed_appointments__service_type"
        )
        vehicle = self.request.query_params.get("vehicle")
        if vehicle and vehicle.isdigit():
            queryset = queryset.filter(vehicle_id=int(vehicle))
        if self.request.query_params.get("open") == "true":
            queryset = queryset.filter(end_date__isnull=True)
        return queryset

    @extend_schema(
        request=CompleteVisitSerializer,
        responses=inline_serializer(
            "CompleteVisitResult",
            {"visit": WorkshopVisitSerializer(), "follow_ups": AppointmentSerializer(many=True)},
        ),
    )
    @action(detail=True, methods=["post"])
    def complete(self, request, pk=None):
        """Besuch abschließen: Enddatum setzen, angehakte Termine erledigen, Folgetermine anlegen."""
        visit = self.get_object()
        serializer = CompleteVisitSerializer(data=request.data, context={"visit": visit})
        serializer.is_valid(raise_exception=True)
        follow_ups = complete_visit(visit, serializer.validated_data["end_date"], serializer.validated_data["appointments"])

        visit = self.get_queryset().get(pk=visit.pk)
        follow_ups = Appointment.objects.filter(pk__in=[a.pk for a in follow_ups]).select_related("service_type").prefetch_related(Prefetch("vehicle", queryset=vehicles_with_status()))
        return Response({
            "visit": WorkshopVisitSerializer(visit, context=self.get_serializer_context()).data,
            "follow_ups": AppointmentSerializer(follow_ups, many=True).data,
        })
