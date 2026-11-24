from rest_framework import viewsets
from rest_framework.permissions import AllowAny
from .models import (
    BaseImplementation, BaseInstitution,
    BasePosition, BaseCompany, BaseSpecialty
)
from .serializers import (
    BaseImplementationSerializer, BaseInstitutionSerializer,
    BasePositionSerializer, BaseCompanySerializer, BaseSpecialtySerializer
)


class BaseImplementationViewSet(viewsets.ReadOnlyModelViewSet):
    """Доступен всем (для автокомплита). Только чтение."""
    queryset = BaseImplementation.objects.filter(is_active=True)
    serializer_class = BaseImplementationSerializer
    permission_classes = [AllowAny]
    search_fields = ['name']
    ordering_fields = ['name']


class BaseInstitutionViewSet(viewsets.ReadOnlyModelViewSet):
    """Доступен всем (для автокомплита). Только чтение."""
    queryset = BaseInstitution.objects.filter(is_active=True).order_by('name')
    serializer_class = BaseInstitutionSerializer
    permission_classes = [AllowAny]
    search_fields = ['name']
    ordering_fields = ['name']


class BasePositionViewSet(viewsets.ReadOnlyModelViewSet):
    """Доступен всем (для автокомплита). Только чтение."""
    queryset = BasePosition.objects.filter(is_active=True).order_by('name')
    serializer_class = BasePositionSerializer
    permission_classes = [AllowAny]
    search_fields = ['name']
    ordering_fields = ['name']


class BaseCompanyViewSet(viewsets.ReadOnlyModelViewSet):
    """Доступен всем (для автокомплита). Только чтение."""
    queryset = BaseCompany.objects.filter(is_active=True).order_by('name')
    serializer_class = BaseCompanySerializer
    permission_classes = [AllowAny]
    search_fields = ['name']
    ordering_fields = ['name']


class BaseSpecialtyViewSet(viewsets.ReadOnlyModelViewSet):
    """Доступен всем (для автокомплита). Только чтение."""
    queryset = BaseSpecialty.objects.filter(is_active=True).order_by('name')
    serializer_class = BaseSpecialtySerializer
    permission_classes = [AllowAny]
    search_fields = ['name']
    ordering_fields = ['name']