from django.db.models import Count, Prefetch, ProtectedError
from drf_spectacular.utils import OpenApiParameter, extend_schema, extend_schema_view
from rest_framework import status, viewsets
from rest_framework.response import Response

from accounts.permissions import IsAdminOrReadOnly, IsFleetManagerOrReadOnly

from .models import Manufacturer, Vehicle, VehicleModel, VehiclePool, VehicleType
from .serializers import (
    ManufacturerSerializer,
    VehicleModelSerializer,
    VehiclePoolSerializer,
    VehicleSerializer,
    VehicleTypeSerializer,
)


class ProtectedDeleteMixin:
    """Löschen nur, wenn nichts mehr darauf verweist; sonst 409 mit verständlicher Meldung."""

    protected_message = "Wird noch von Fahrzeugen verwendet und kann nicht gelöscht werden."

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response({"detail": self.protected_message}, status=status.HTTP_409_CONFLICT)


@extend_schema_view(
    list=extend_schema(
        parameters=[OpenApiParameter("license_plate", str, description="Exakte Suche nach Kennzeichen")]
    )
)
class VehicleViewSet(viewsets.ModelViewSet):
    """Fahrzeuge. Gelöscht wird nicht – ausgemusterte Fahrzeuge bekommen „außer Dienst seit“."""

    serializer_class = VehicleSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    http_method_names = ["get", "post", "put", "patch", "head", "options"]

    def get_queryset(self):
        queryset = Vehicle.objects.with_status().select_related("model__manufacturer", "vehicle_type", "pool")
        license_plate = self.request.query_params.get("license_plate")
        if license_plate:
            queryset = queryset.filter(license_plate__iexact=" ".join(license_plate.split()))
        return queryset


class ManufacturerViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    serializer_class = ManufacturerSerializer
    permission_classes = [IsFleetManagerOrReadOnly]
    protected_message = "Der Hersteller hat noch Modelle und kann nicht gelöscht werden."

    def get_queryset(self):
        models_with_count = VehicleModel.objects.annotate(vehicle_count=Count("vehicles")).order_by("name")
        return Manufacturer.objects.prefetch_related(Prefetch("models", queryset=models_with_count))


class VehicleModelViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    serializer_class = VehicleModelSerializer
    permission_classes = [IsFleetManagerOrReadOnly]

    def get_queryset(self):
        return VehicleModel.objects.annotate(vehicle_count=Count("vehicles"))


class VehicleTypeViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    serializer_class = VehicleTypeSerializer
    permission_classes = [IsFleetManagerOrReadOnly]

    def get_queryset(self):
        return VehicleType.objects.annotate(vehicle_count=Count("vehicles"))


class VehiclePoolViewSet(ProtectedDeleteMixin, viewsets.ModelViewSet):
    """Pools: lesen alle, pflegen nur admin (Tab „Abteilungen & Pools“). Löschen nur ohne Fahrzeuge."""

    serializer_class = VehiclePoolSerializer
    permission_classes = [IsAdminOrReadOnly]
    protected_message = "Im Pool sind noch Fahrzeuge und er kann nicht gelöscht werden."

    def get_queryset(self):
        return VehiclePool.objects.annotate(vehicle_count=Count("vehicles", distinct=True)).prefetch_related("departments")
