from rest_framework import serializers

from .models import Service


class ServiceSerializer(serializers.ModelSerializer):
    """Минимальный набор полей для фронта: код + название."""

    class Meta:
        model = Service
        fields = ('code', 'name')