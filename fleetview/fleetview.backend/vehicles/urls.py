from rest_framework.routers import DefaultRouter

from .views import ManufacturerViewSet, VehicleModelViewSet, VehiclePoolViewSet, VehicleTypeViewSet, VehicleViewSet

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register("vehicles", VehicleViewSet, basename="vehicle")
router.register("manufacturers", ManufacturerViewSet, basename="manufacturer")
router.register("vehicle-models", VehicleModelViewSet, basename="vehicle-model")
router.register("vehicle-types", VehicleTypeViewSet, basename="vehicle-type")
router.register("vehicle-pools", VehiclePoolViewSet, basename="vehicle-pool")

urlpatterns = router.urls
