from rest_framework import serializers

from .models import Employee, Role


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
