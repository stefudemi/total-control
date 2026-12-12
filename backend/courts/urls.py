from rest_framework.routers import DefaultRouter

from .views import CourtTypeViewSet, CourtViewSet, RateViewSet

router = DefaultRouter()
router.register('courts', CourtViewSet, basename='court')
router.register('court-types', CourtTypeViewSet, basename='court-type')
router.register('rates', RateViewSet, basename='rate')

urlpatterns = router.urls
