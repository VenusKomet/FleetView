from django.contrib import admin

from .models import Manufacturer, Vehicle, VehicleModel, VehiclePool, VehicleType


@admin.register(Vehicle)
class VehicleAdmin(admin.ModelAdmin):
    list_display = ["license_plate", "model", "vehicle_type", "mileage", "decommissioned_at"]
    list_filter = ["vehicle_type", "pool"]
    search_fields = ["license_plate", "vin"]


@admin.register(VehiclePool)
class VehiclePoolAdmin(admin.ModelAdmin):
    list_display = ["name", "is_company_wide"]
    filter_horizontal = ["departments"]


admin.site.register(Manufacturer)
admin.site.register(VehicleModel)
admin.site.register(VehicleType)
