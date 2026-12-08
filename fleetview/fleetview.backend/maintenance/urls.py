from rest_framework.routers import DefaultRouter

from .views import AppointmentViewSet, ServiceTypeViewSet, WorkshopViewSet, WorkshopVisitViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register("service-types", ServiceTypeViewSet, basename="service-type")
router.register("appointments", AppointmentViewSet, basename="appointment")
router.register("workshops", WorkshopViewSet, basename="workshop")
router.register("workshop-visits", WorkshopVisitViewSet, basename="workshop-visit")

urlpatterns = router.urls
