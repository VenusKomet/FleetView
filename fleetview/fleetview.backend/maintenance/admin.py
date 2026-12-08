from django.contrib import admin

from .models import Appointment, ServiceType, VisitItem, Workshop, WorkshopVisit


@admin.register(ServiceType)
class ServiceTypeAdmin(admin.ModelAdmin):
    list_display = ["name", "interval_months", "interval_km"]


@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ["vehicle", "service_type", "due_date", "due_mileage", "status"]
    list_filter = ["status", "service_type"]


@admin.register(Workshop)
class WorkshopAdmin(admin.ModelAdmin):
    list_display = ["name", "city", "phone"]


class VisitItemInline(admin.TabularInline):
    model = VisitItem
    extra = 0


@admin.register(WorkshopVisit)
class WorkshopVisitAdmin(admin.ModelAdmin):
    list_display = ["vehicle", "workshop", "start_date", "end_date", "mileage"]
    list_filter = ["workshop"]
    inlines = [VisitItemInline]
