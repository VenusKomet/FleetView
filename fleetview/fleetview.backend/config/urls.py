from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView

from accounts.views import EmployeeListView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/employees/", EmployeeListView.as_view(), name="employee-list"),
    path("api/", include("vehicles.urls")),
    path("api/", include("maintenance.urls")),
    path("api/", include("usage.urls")),
    # OpenAPI: Schema für die Typgenerierung, Swagger UI als lesbare Dokumentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
