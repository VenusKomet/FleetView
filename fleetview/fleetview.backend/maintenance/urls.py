from rest_framework.routers import DefaultRouter

from .views import AppointmentViewSet, ServiceTypeViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register("service-types", ServiceTypeViewSet, basename="service-type")
router.register("appointments", AppointmentViewSet, basename="appointment")

urlpatterns = router.urls
