from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    BaseImplementationViewSet, BaseInstitutionViewSet,
    BasePositionViewSet, BaseCompanyViewSet, BaseSpecialtyViewSet
)

router = DefaultRouter()
router.register(r'base-implementations', BaseImplementationViewSet, basename='base-implementation')
router.register(r'base-institutions', BaseInstitutionViewSet, basename='base-institution')
router.register(r'base-positions', BasePositionViewSet, basename='base-position')
router.register(r'base-companies', BaseCompanyViewSet, basename='base-company')
router.register(r'base-specialties', BaseSpecialtyViewSet, basename='base-specialty')

urlpatterns = [
    path('', include(router.urls)),
]