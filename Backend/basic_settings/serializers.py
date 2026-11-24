from rest_framework import serializers
from .models import (
    BaseTechnology, BaseImplementation, BaseInstitution,
    BasePosition, BaseCompany, BaseSpecialty
)


class BaseTechnologySerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseTechnology
        fields = ('id', 'name', 'description', 'is_active')


class BaseImplementationSerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseImplementation
        fields = ('id', 'name', 'description', 'is_active')


class BaseInstitutionSerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseInstitution
        fields = ('id', 'name', 'description', 'is_active')


class BasePositionSerializer(serializers.ModelSerializer):
    class Meta:
        model = BasePosition
        fields = ('id', 'name', 'description', 'is_active')


class BaseCompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseCompany
        fields = ('id', 'name', 'description', 'is_active')


class BaseSpecialtySerializer(serializers.ModelSerializer):
    class Meta:
        model = BaseSpecialty
        fields = ('id', 'name', 'description', 'is_active')