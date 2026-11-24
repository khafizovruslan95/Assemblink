from django.urls import path

from .views import MyServicesView


urlpatterns = [
    path('services/me/', MyServicesView.as_view(), name='my-services'),
]