from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers
from rest_framework.validators import UniqueValidator

from .models import Department, Employee, Role


class AccessTokenSerializer(serializers.Serializer):
    """Antwort von Login und Refresh: nur der Access-Token. Der Refresh-Token steckt im HttpOnly-Cookie."""

    access = serializers.CharField()


class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, style={"input_type": "password"})


class MeSerializer(serializers.ModelSerializer):
    department = serializers.CharField(source="department.name", allow_null=True, read_only=True)
    roles = serializers.ListField(child=serializers.ChoiceField(choices=Role.Name.choices), source="role_names", read_only=True)

    class Meta:
        model = Employee
        fields = ["id", "email", "first_name", "last_name", "employee_number", "department", "roles"]
        read_only_fields = fields


class EmployeeRefSerializer(serializers.ModelSerializer):
    """Mitarbeiter als Auswahl, z. B. Fahrer beim Buchen: nur ID und Name."""

    name = serializers.CharField(source="get_full_name", read_only=True)

    class Meta:
        model = Employee
        fields = ["id", "name"]
        read_only_fields = fields


class PasswordChangeSerializer(serializers.Serializer):
    old_password = serializers.CharField(write_only=True, style={"input_type": "password"})
    new_password = serializers.CharField(write_only=True, style={"input_type": "password"})

    def validate_old_password(self, value):
        if not self.context["request"].user.check_password(value):
            raise serializers.ValidationError("Das aktuelle Passwort stimmt nicht.")
        return value

    def validate(self, attrs):
        if attrs["old_password"] == attrs["new_password"]:
            raise serializers.ValidationError({"new_password": "Das neue Passwort muss sich vom alten unterscheiden."})
        try:
            validate_password(attrs["new_password"], self.context["request"].user)
        except Exception as exc:  # django.core.exceptions.ValidationError
            raise serializers.ValidationError({"new_password": list(getattr(exc, "messages", [str(exc)]))}) from exc
        return attrs


# --- Admin: Mitarbeiter, Abteilungen ----------------------------------------------------------


class DepartmentRefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Department
        fields = ["id", "name"]


class DepartmentSerializer(serializers.ModelSerializer):
    employee_count = serializers.IntegerField(read_only=True, default=0)
    name = serializers.CharField(
        max_length=100,
        validators=[UniqueValidator(Department.objects.all(), "Diese Abteilung gibt es schon.", lookup="iexact")],
    )

    class Meta:
        model = Department
        fields = ["id", "name", "employee_count"]


class EmployeeAccountSerializer(serializers.ModelSerializer):
    """Mitarbeiterkonto für den Admin. Passwort nur schreiben: beim Anlegen Pflicht, beim Ändern optional."""

    department = DepartmentRefSerializer(read_only=True, allow_null=True)
    department_id = serializers.PrimaryKeyRelatedField(
        source="department", queryset=Department.objects.all(), write_only=True, allow_null=True, required=False
    )
    roles = serializers.ListField(child=serializers.ChoiceField(choices=Role.Name.choices), source="role_names")
    password = serializers.CharField(write_only=True, required=False, allow_blank=True, style={"input_type": "password"})
    email = serializers.EmailField(
        validators=[UniqueValidator(Employee.objects.all(), "Diese E-Mail-Adresse ist schon vergeben.", lookup="iexact")]
    )
    employee_number = serializers.CharField(
        max_length=20,
        validators=[UniqueValidator(Employee.objects.all(), "Diese Personalnummer ist schon vergeben.")],
    )
    has_login = serializers.SerializerMethodField()

    class Meta:
        model = Employee
        fields = [
            "id", "employee_number", "first_name", "last_name", "email",
            "department", "department_id", "roles", "is_active", "password", "has_login", "last_login",
        ]
        read_only_fields = ["last_login"]
        extra_kwargs = {"first_name": {"required": True, "allow_blank": False}, "last_name": {"required": True, "allow_blank": False}}

    def get_has_login(self, obj: Employee) -> bool:
        """Konten ohne Passwort (z. B. Beispielfahrer) können sich nicht anmelden."""
        return obj.has_usable_password()

    def validate_roles(self, value):
        if not value:
            raise serializers.ValidationError("Mindestens eine Rolle auswählen.")
        return sorted(set(value))

    def validate(self, attrs):
        request = self.context["request"]
        password = attrs.get("password") or ""
        if self.instance is None and not password:
            raise serializers.ValidationError({"password": "Beim Anlegen ist ein Startpasswort nötig."})
        if password:
            probe = self.instance or Employee(
                email=attrs.get("email", ""), first_name=attrs.get("first_name", ""), last_name=attrs.get("last_name", "")
            )
            try:
                validate_password(password, probe)
            except Exception as exc:
                raise serializers.ValidationError({"password": list(getattr(exc, "messages", [str(exc)]))}) from exc
        # Sich selbst aussperren geht nicht
        if self.instance is not None and self.instance.pk == request.user.pk:
            if attrs.get("is_active") is False:
                raise serializers.ValidationError({"is_active": "Du kannst dich nicht selbst deaktivieren."})
            if "role_names" in attrs and Role.Name.ADMIN not in attrs["role_names"]:
                raise serializers.ValidationError({"roles": "Du kannst dir die Rolle admin nicht selbst nehmen."})
        return attrs

    @transaction.atomic
    def create(self, validated_data):
        roles = validated_data.pop("role_names")
        password = validated_data.pop("password")
        employee = Employee.objects.create_user(password=password, **validated_data)
        employee.roles.set(Role.objects.filter(name__in=roles))
        return employee

    @transaction.atomic
    def update(self, instance, validated_data):
        roles = validated_data.pop("role_names", None)
        password = validated_data.pop("password", "")
        for field, value in validated_data.items():
            setattr(instance, field, value)
        if password:
            instance.set_password(password)
        instance.save()
        if roles is not None:
            instance.roles.set(Role.objects.filter(name__in=roles))
        return instance
