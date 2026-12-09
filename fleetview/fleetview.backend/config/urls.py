from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.routers import DefaultRouter

from accounts.views import DepartmentViewSet, EmployeeAccountViewSet, EmployeeListView

accounts_router = DefaultRouter(trailing_slash=True)
accounts_router.include_root_view = False
accounts_router.register("employee-accounts", EmployeeAccountViewSet, basename="employee-account")
accounts_router.register("departments", DepartmentViewSet, basename="department")

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/employees/", EmployeeListView.as_view(), name="employee-list"),
    path("api/", include(accounts_router.urls)),
    path("api/", include("vehicles.urls")),
    path("api/", include("maintenance.urls")),
    path("api/", include("usage.urls")),
    # OpenAPI: Schema für die Typgenerierung, Swagger UI als lesbare Dokumentation
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path("api/docs/", SpectacularSwaggerView.as_view(url_name="schema"), name="docs"),
]
