from django.contrib import admin

from .models import Appointment, ServiceType


@admin.register(ServiceType)
class ServiceTypeAdmin(admin.ModelAdmin):
    list_display = ["name", "interval_months", "interval_km"]


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ["vehicle", "service_type", "due_date", "due_mileage", "status"]
    list_filter = ["status", "service_type"]
