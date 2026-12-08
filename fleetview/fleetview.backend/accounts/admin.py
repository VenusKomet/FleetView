from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import Department, Employee, Role


@admin.register(Employee)
class EmployeeAdmin(UserAdmin):
    ordering = ["last_name", "first_name"]
    list_display = ["email", "first_name", "last_name", "employee_number", "department", "is_active"]
    list_filter = ["is_active", "department", "roles"]
    search_fields = ["email", "first_name", "last_name", "employee_number"]
    filter_horizontal = ["roles"]
    fieldsets = [
        (None, {"fields": ["email", "password"]}),
        ("Person", {"fields": ["first_name", "last_name", "employee_number", "department"]}),
        ("Rechte", {"fields": ["roles", "is_active", "is_staff", "is_superuser"]}),
        ("Daten", {"fields": ["last_login", "date_joined"]}),
    ]
    add_fieldsets = [
        (
            None,
            {
                "classes": ["wide"],
                "fields": ["email", "first_name", "last_name", "employee_number", "department",
                           "password1", "password2"],
            },
        ),
    ]


admin.site.register(Role)
admin.site.register(Department)
