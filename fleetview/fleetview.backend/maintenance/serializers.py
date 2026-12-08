from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from vehicles.models import Vehicle

from .models import Appointment, AppointmentStatus, ServiceType


class ServiceTypeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ServiceType
        fields = ["id", "name", "interval_months", "interval_km"]
        extra_kwargs = {
            "name": {"validators": [UniqueValidator(ServiceType.objects.all(), "Diese Leistungsart gibt es schon.")]},
        }


class AppointmentVehicleSerializer(serializers.ModelSerializer):
    """Fahrzeug im Termin: genug für die Anzeige und den km-Abstand."""

    manufacturer = serializers.CharField(source="model.manufacturer.name")
    model = serializers.CharField(source="model.name")

    class Meta:
        model = Vehicle
        fields = ["id", "license_plate", "manufacturer", "model", "mileage"]


class AppointmentSerializer(serializers.ModelSerializer):
    vehicle = AppointmentVehicleSerializer(read_only=True)
    service_type = ServiceTypeSerializer(read_only=True)
    vehicle_id = serializers.PrimaryKeyRelatedField(source="vehicle", queryset=Vehicle.objects.all(), write_only=True)
    service_type_id = serializers.PrimaryKeyRelatedField(
        source="service_type", queryset=ServiceType.objects.all(), write_only=True
    )
    status = serializers.ChoiceField(choices=AppointmentStatus.choices, default=AppointmentStatus.OPEN)

    class Meta:
        model = Appointment
        fields = ["id", "vehicle", "vehicle_id", "service_type", "service_type_id", "due_date", "due_mileage", "status"]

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
