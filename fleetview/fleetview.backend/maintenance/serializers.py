from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from vehicles.models import Vehicle, VehicleStatus
from vehicles.serializers import NamedRefSerializer

from .models import Appointment, AppointmentStatus, ServiceType, VisitItem, Workshop, WorkshopVisit

# --- Stammdaten -------------------------------------------------------------------


class ServiceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceType
        fields = ["id", "name", "interval_months", "interval_km"]
        extra_kwargs = {
            "name": {"validators": [UniqueValidator(ServiceType.objects.all(), "Diese Leistungsart gibt es schon.")]},
        }


class WorkshopSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workshop
        fields = ["id", "name", "street", "house_number", "postal_code", "city", "phone"]
        extra_kwargs = {
            "name": {"validators": [UniqueValidator(Workshop.objects.all(), "Diese Werkstatt gibt es schon.")]},
        }


# --- Termine ----------------------------------------------------------------------


class AppointmentVehicleSerializer(serializers.ModelSerializer):
    """Fahrzeug im Termin: genug für die Anzeige, den km-Abstand und „in Werkstatt“."""

    manufacturer = serializers.CharField(source="model.manufacturer.name")
    model = serializers.CharField(source="model.name")
    status = serializers.ChoiceField(choices=VehicleStatus.choices, read_only=True)

    class Meta:
        model = Vehicle
        fields = ["id", "license_plate", "manufacturer", "model", "mileage", "status"]


class AppointmentSerializer(serializers.ModelSerializer):
    vehicle = AppointmentVehicleSerializer(read_only=True)
    service_type = ServiceTypeSerializer(read_only=True)
    vehicle_id = serializers.PrimaryKeyRelatedField(source="vehicle", queryset=Vehicle.objects.all(), write_only=True)
    service_type_id = serializers.PrimaryKeyRelatedField(
        source="service_type", queryset=ServiceType.objects.all(), write_only=True
    )
    status = serializers.ChoiceField(choices=AppointmentStatus.choices, default=AppointmentStatus.OPEN)
    completed_by = serializers.PrimaryKeyRelatedField(read_only=True, help_text="Werkstattbesuch, der den Termin erledigt hat")

    class Meta:
        model = Appointment
        fields = [
            "id", "vehicle", "vehicle_id", "service_type", "service_type_id",
            "due_date", "due_mileage", "status", "completed_by",
        ]

    def validate_status(self, value: str) -> str:
        if value == AppointmentStatus.DONE:
            raise serializers.ValidationError("Erledigt wird ein Termin über einen Werkstattbesuch.")
        return value

    def validate(self, attrs):
        due_date = attrs.get("due_date", getattr(self.instance, "due_date", None))
        due_mileage = attrs.get("due_mileage", getattr(self.instance, "due_mileage", None))
        if due_date is None and due_mileage is None:
            raise serializers.ValidationError({"non_field_errors": ["Datum oder km-Stand angeben."]})
        if self.instance is not None and self.instance.status == AppointmentStatus.DONE:
            raise serializers.ValidationError({"non_field_errors": ["Erledigte Termine können nicht geändert werden."]})
        return attrs


# --- Werkstattbesuche --------------------------------------------------------------


class VisitItemSerializer(serializers.ModelSerializer):
    service_type = NamedRefSerializer(read_only=True)
    service_type_id = serializers.PrimaryKeyRelatedField(
        source="service_type", queryset=ServiceType.objects.all(), write_only=True
    )
    cost = serializers.DecimalField(max_digits=8, decimal_places=2, min_value=0, coerce_to_string=False)

    class Meta:
        model = VisitItem
        fields = ["id", "service_type", "service_type_id", "description", "cost"]


class VisitWorkshopSerializer(serializers.ModelSerializer):
    class Meta:
        model = Workshop
        fields = ["id", "name", "city"]


class CompletedAppointmentSerializer(serializers.ModelSerializer):
    service_type = NamedRefSerializer(read_only=True)

    class Meta:
        model = Appointment
        fields = ["id", "service_type", "due_date", "due_mileage"]


class WorkshopVisitSerializer(serializers.ModelSerializer):
    """Besuch anlegen und zwischenspeichern. Das Enddatum setzt erst `complete`."""

    workshop = VisitWorkshopSerializer(read_only=True)
    workshop_id = serializers.PrimaryKeyRelatedField(source="workshop", queryset=Workshop.objects.all(), write_only=True)
    vehicle = serializers.PrimaryKeyRelatedField(read_only=True)
    vehicle_id = serializers.PrimaryKeyRelatedField(source="vehicle", queryset=Vehicle.objects.all(), write_only=True)
    items = VisitItemSerializer(many=True, required=False)
    total_cost = serializers.SerializerMethodField()
    completed_appointments = CompletedAppointmentSerializer(many=True, read_only=True)

    class Meta:
        model = WorkshopVisit
        fields = [
            "id", "vehicle", "vehicle_id", "workshop", "workshop_id", "start_date", "end_date",
            "mileage", "notes", "items", "total_cost", "completed_appointments",
        ]
        read_only_fields = ["end_date"]

    def get_total_cost(self, obj) -> float:
        return float(sum((item.cost for item in obj.items.all()), start=0))

    def validate(self, attrs):
        if self.instance is not None:
            if not self.instance.is_open:
                raise serializers.ValidationError(
                    {"non_field_errors": ["Abgeschlossene Besuche können nicht geändert werden."]}
                )
            if "vehicle" in attrs and attrs["vehicle"] != self.instance.vehicle:
                raise serializers.ValidationError({"vehicle_id": ["Das Fahrzeug kann nicht gewechselt werden."]})
        else:
            vehicle = attrs["vehicle"]
            if vehicle.workshop_visits.filter(end_date__isnull=True).exists():
                raise serializers.ValidationError(
                    {"vehicle_id": ["Für dieses Fahrzeug läuft schon ein Werkstattbesuch."]}
                )
        return attrs

    def _save_items(self, visit: WorkshopVisit, items: list[dict] | None) -> None:
        if items is None:
            return
        visit.items.all().delete()
        VisitItem.objects.bulk_create(VisitItem(visit=visit, **item) for item in items)

    def _raise_vehicle_mileage(self, visit: WorkshopVisit) -> None:
        """Ein höherer km-Stand beim Besuch gilt auch fürs Fahrzeug (der km-Stand steigt nur)."""
        vehicle = visit.vehicle
        if visit.mileage > vehicle.mileage:
            vehicle.mileage = visit.mileage
            vehicle.save(update_fields=["mileage"])

    def create(self, validated_data):
        items = validated_data.pop("items", [])
        visit = WorkshopVisit.objects.create(**validated_data)
        self._save_items(visit, items)
        self._raise_vehicle_mileage(visit)
        return visit

    def update(self, instance, validated_data):
        items = validated_data.pop("items", None)
        visit = super().update(instance, validated_data)
        self._save_items(visit, items)
        self._raise_vehicle_mileage(visit)
        return visit


class CompleteVisitSerializer(serializers.Serializer):
    """Besuch abschließen: Enddatum setzen, Termine erledigen, Folgetermine anlegen."""

    end_date = serializers.DateField()
    appointment_ids = serializers.ListField(
        child=serializers.IntegerField(), required=False, default=list,
        help_text="Termine, die mit diesem Besuch erledigt wurden",
    )

    def validate(self, attrs):
        visit: WorkshopVisit = self.context["visit"]
        errors = {}
        if not visit.is_open:
            raise serializers.ValidationError({"non_field_errors": ["Der Besuch ist schon abgeschlossen."]})
        if attrs["end_date"] < visit.start_date:
            errors["end_date"] = ["„Bis“ darf nicht vor „Von“ liegen."]
        if not visit.items.exists():
            errors["items"] = ["Mindestens eine Position angeben."]
        ids = set(attrs["appointment_ids"])
        appointments = list(
            Appointment.objects.filter(
                id__in=ids, vehicle=visit.vehicle, status__in=[AppointmentStatus.OPEN, AppointmentStatus.SCHEDULED]
            ).select_related("service_type")
        )
        if len(appointments) != len(ids):
            errors["appointment_ids"] = ["Nur offene Termine dieses Fahrzeugs können erledigt werden."]
        if errors:
            raise serializers.ValidationError(errors)
        attrs["appointments"] = appointments
        return attrs
