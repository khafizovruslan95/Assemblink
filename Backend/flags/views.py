from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Service, UserGroup
from .serializers import ServiceSerializer


class MyServicesView(APIView):
    """
    Возвращает сервисы, доступные текущему пользователю.

    - Авторизованный → User.get_effective_services() (личные → группа → все)
    - Гость → сервисы группы с is_for_guests=True; если такой нет — все активные
    """

    permission_classes = [AllowAny]

    def get(self, request):
        user = request.user

        if user.is_authenticated:
            services = user.get_effective_services()
        else:
            guest_group = UserGroup.objects.filter(
                is_for_guests=True, is_active=True
            ).first()
            if guest_group:
                services = guest_group.services.filter(is_active=True)
            else:
                services = Service.objects.filter(is_active=True)

        data = ServiceSerializer(services.order_by('name'), many=True).data
        return Response(data)