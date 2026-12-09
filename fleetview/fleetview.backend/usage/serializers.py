from django.db import IntegrityError, transaction
from rest_framework import serializers

from accounts.models import Employee, Role
from accounts.serializers import EmployeeRefSerializer
from vehicles.models import Vehicle

from .models import Booking, BookingStatus
from .rules import check_bookable, check_pickup, check_return

OVERLAP_MESSAGE = "Das Fahrzeug ist in diesem Zeitraum schon gebucht."


class BookingVehicleSerializer(serializers.ModelSerializer):
    manufacturer = serializers.CharField(source="model.manufacturer.name", read_only=True)
    model = serializers.CharField(source="model.name", read_only=True)
    vehicle_type = serializers.CharField(source="vehicle_type.name", read_only=True)

    class Meta:
        model = Vehicle
        fields = ["id", "license_plate", "manufacturer", "model", "vehicle_type", "mileage"]
        read_only_fields = fields


class BookingSerializer(serializers.ModelSerializer):
    """Buchung. Bei fremden Buchungen sieht ein Mitarbeiter nur Fahrzeug und Zeitraum (Datensparsamkeit)."""

    vehicle = BookingVehicleSerializer(read_only=True)
    vehicle_id = serializers.PrimaryKeyRelatedField(source="vehicle", queryset=Vehicle.objects.all(), write_only=True)
    driver = EmployeeRefSerializer(read_only=True, allow_null=True, help_text="Leer bei fremden Buchungen eines Mitarbeiters.")
    driver_id = serializers.PrimaryKeyRelatedField(
        source="driver", queryset=Employee.objects.filter(is_active=True), write_only=True, required=False,
        help_text="Nur Fuhrparkleitung. Mitarbeiter buchen immer für sich selbst.",
    )
    status = serializers.ChoiceField(choices=BookingStatus.choices, read_only=True)
    is_mine = serializers.SerializerMethodField()

    class Meta:
        model = Booking
        fields = [
            "id", "vehicle", "vehicle_id", "driver", "driver_id", "is_mine",
            "start_at", "end_at", "purpose", "mileage_start", "mileage_end", "status", "created_at",
        ]
        read_only_fields = ["mileage_start", "mileage_end", "created_at"]

    def _viewer(self) -> tuple[int, bool]:
        """(ID, ist Fuhrparkleitung) – einmal pro Antwort, nicht pro Zeile."""
        root = self.root
        if not hasattr(root, "_viewer_cache"):
            user = self.context["request"].user
            root._viewer_cache = (user.id, user.has_role(Role.Name.FLEET_MANAGER))
        return root._viewer_cache

    def get_is_mine(self, obj: Booking) -> bool:
        return obj.driver_id == self._viewer()[0]

    def to_representation(self, obj: Booking):
        data = super().to_representation(obj)
        user_id, is_fleet_manager = self._viewer()
        if not is_fleet_manager and obj.driver_id != user_id:
            data.update(driver=None, purpose="", mileage_start=None, mileage_end=None)
        return data

    def validate(self, attrs):
        request = self.context["request"]
        _, is_fleet_manager = self._viewer()
        instance: Booking | None = self.instance

        if instance is not None and instance.status != BookingStatus.RESERVED:
            raise serializers.ValidationError("Nur reservierte Buchungen lassen sich ändern.")
        if not is_fleet_manager:
            attrs["driver"] = request.user  # mitgeschicktes driver_id wird ignoriert
        elif instance is None:
            attrs.setdefault("driver", request.user)

        def current(field):
            return attrs.get(field, getattr(instance, field, None))

        check_bookable(
            current("vehicle"), current("driver"), current("start_at"), current("end_at"),
            exclude_id=instance.pk if instance else None,
        )
        return attrs

    def _save(self, action):
        # Zwei gleichzeitige Buchungen: die Datenbank lehnt die zweite ab
        try:
            with transaction.atomic():
                return action()
        except IntegrityError:
            raise serializers.ValidationError(OVERLAP_MESSAGE)

    def create(self, validated_data):
        validated_data["created_by"] = self.context["request"].user
        return self._save(lambda: super(BookingSerializer, self).create(validated_data))

    def update(self, instance, validated_data):
        return self._save(lambda: super(BookingSerializer, self).update(instance, validated_data))


class PickupSerializer(serializers.Serializer):
    mileage_start = serializers.IntegerField(min_value=0)

    def validate(self, attrs):
        check_pickup(self.context["booking"], attrs["mileage_start"])
        return attrs


class ReturnSerializer(serializers.Serializer):
    mileage_end = serializers.IntegerField(min_value=0)

    def validate(self, attrs):
        check_return(self.context["booking"], attrs["mileage_end"])
        return attrs
