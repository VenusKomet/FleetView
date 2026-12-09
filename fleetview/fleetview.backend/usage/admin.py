from django.contrib import admin

from .models import Booking


@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ["vehicle", "driver", "start_at", "end_at", "status", "purpose"]
    list_filter = ["status", "vehicle"]
    search_fields = ["purpose", "driver__last_name", "vehicle__license_plate"]
    raw_id_fields = ["driver", "created_by"]
    date_hierarchy = "start_at"
