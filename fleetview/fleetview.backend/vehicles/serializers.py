from datetime import date

from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import (
    LICENSE_PLATE_VALIDATOR,
    VIN_VALIDATOR,
    Manufacturer,
    Vehicle,
    VehicleModel,
    VehiclePool,
    VehicleStatus,
    VehicleType,
)

# --- Stammdaten ---------------------------------------------------------------


class VehicleCountMixin(serializers.Serializer):
    """Anzahl der Fahrzeuge; kommt aus der Annotation im ViewSet, nach dem Anlegen aus einer Abfrage."""

    vehicle_count = serializers.SerializerMethodField()

    def get_vehicle_count(self, obj) -> int:
        count = getattr(obj, "vehicle_count", None)
        return count if count is not None else obj.vehicles.count()


class VehicleTypeSerializer(VehicleCountMixin, serializers.ModelSerializer):
    class Meta:
        model = VehicleType
        fields = ["id", "name", "vehicle_count"]
        extra_kwargs = {
            "name": {"validators": [UniqueValidator(VehicleType.objects.all(), "Diesen Typ gibt es schon.")]},
        }


class VehicleModelSerializer(VehicleCountMixin, serializers.ModelSerializer):
    class Meta:
        model = VehicleModel
        fields = ["id", "manufacturer", "name", "vehicle_count"]
        validators = [
            serializers.UniqueTogetherValidator(
                VehicleModel.objects.all(), ["manufacturer", "name"], "Dieses Modell gibt es beim Hersteller schon."
            )
        ]


class ManufacturerModelSerializer(VehicleCountMixin, serializers.ModelSerializer):
    """Modell innerhalb eines Herstellers (ohne Rückverweis)."""

    class Meta:
        model = VehicleModel
        fields = ["id", "name", "vehicle_count"]


class ManufacturerSerializer(serializers.ModelSerializer):
    models = ManufacturerModelSerializer(many=True, read_only=True)

    class Meta:
        model = Manufacturer
        fields = ["id", "name", "models"]
        extra_kwargs = {
            "name": {"validators": [UniqueValidator(Manufacturer.objects.all(), "Diesen Hersteller gibt es schon.")]},
        }


class VehiclePoolSerializer(serializers.ModelSerializer):
    class Meta:
        model = VehiclePool
        fields = ["id", "name", "is_company_wide"]


# --- Fahrzeug -------------------------------------------------------------------


class NamedRefSerializer(serializers.Serializer):
    """Verweis mit Anzeigenamen, z. B. { id: 3, name: "Volkswagen" }."""

    id = serializers.IntegerField()
    name = serializers.CharField()


class VehicleSerializer(serializers.ModelSerializer):
    # Lesen: Verweise mit Namen; Schreiben: nur die IDs
    manufacturer = NamedRefSerializer(source="model.manufacturer", read_only=True)
    model = NamedRefSerializer(read_only=True)
    vehicle_type = NamedRefSerializer(read_only=True)
    pool = NamedRefSerializer(read_only=True)
    model_id = serializers.PrimaryKeyRelatedField(
        source="model", queryset=VehicleModel.objects.all(), write_only=True
    )
    vehicle_type_id = serializers.PrimaryKeyRelatedField(
        source="vehicle_type", queryset=VehicleType.objects.all(), write_only=True
    )
    pool_id = serializers.PrimaryKeyRelatedField(
        source="pool", queryset=VehiclePool.objects.all(), write_only=True, required=False,
        help_text="Leer lassen, solange es nur einen Pool gibt.",
    )
    status = serializers.ChoiceField(choices=VehicleStatus.choices, read_only=True)

    class Meta:
        model = Vehicle
        fields = [
            "id", "license_plate", "vin",
            "manufacturer", "model", "model_id",
            "vehicle_type", "vehicle_type_id",
            "pool", "pool_id",
            "year_of_manufacture", "mileage", "decommissioned_at", "blocked_reason", "status",
        ]
        extra_kwargs = {
            "license_plate": {
                "validators": [
                    LICENSE_PLATE_VALIDATOR,
                    UniqueValidator(Vehicle.objects.all(), "Dieses Kennzeichen gibt es schon."),
                ]
            },
            "vin": {"validators": [VIN_VALIDATOR, UniqueValidator(Vehicle.objects.all(), "Diese FIN gibt es schon.")]},
        }

    def to_internal_value(self, data):
        # Schreibweise vereinheitlichen, bevor die Formatprüfung läuft
        data = data.copy()
        for field in ("license_plate", "vin"):
            if isinstance(data.get(field), str):
                data[field] = " ".join(data[field].upper().split())
        if data.get("blocked_reason") == "":
            data["blocked_reason"] = None
        return super().to_internal_value(data)

    def validate_year_of_manufacture(self, value: int) -> int:
        if value > date.today().year + 1:
            raise serializers.ValidationError("Das Baujahr liegt zu weit in der Zukunft.")
        return value

    def validate_mileage(self, value: int) -> int:
        if self.instance is not None and value < self.instance.mileage:
            raise serializers.ValidationError("Der km-Stand darf nicht kleiner werden.")
        return value

    def validate(self, attrs):
        if self.instance is None and "pool" not in attrs:
            pools = list(VehiclePool.objects.all()[:2])
            if len(pools) != 1:
                raise serializers.ValidationError({"pool_id": "Bitte einen Pool wählen."})
            attrs["pool"] = pools[0]
        return attrs
