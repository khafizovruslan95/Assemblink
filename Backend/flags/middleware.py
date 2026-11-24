from django.utils import timezone

from .models import GuestVisit


class GuestTrackingMiddleware:
    """
    Отмечает визиты неавторизованных пользователей.
    Пропускает статику, медиа, админку и служебные пути.
    """

    SKIP_PREFIXES = (
        '/admin/',
        '/static/',
        '/media/',
        '/favicon.ico',
    )

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        self.track(request)
        return self.get_response(request)

    def track(self, request):
        # Не трекаем статику, админку, служебное
        if request.path.startswith(self.SKIP_PREFIXES):
            return

        # Трекаем только гостей
        user = getattr(request, 'user', None)
        if user and user.is_authenticated:
            return

        # Принудительно создаём сессию, если её ещё нет.
        # setdefault при отсутствии ключа помечает сессию как изменённую,
        # и она сохранится к концу запроса.
        request.session.setdefault('_guest_seen', True)
        session_key = request.session.session_key
        if not session_key:
            return

        ip = self._get_client_ip(request)
        ua = request.META.get('HTTP_USER_AGENT', '')[:500]

        visit, created = GuestVisit.objects.get_or_create(
            session_key=session_key,
            defaults={
                'ip_address': ip,
                'user_agent': ua,
                'page_views': 1,
            },
        )

        if not created:
            # Обновляем "точечно", чтобы не гонять full save()
            GuestVisit.objects.filter(pk=visit.pk).update(
                last_seen=timezone.now(),
                page_views=visit.page_views + 1,
                ip_address=ip or visit.ip_address,
            )

    @staticmethod
    def _get_client_ip(request):
        xff = request.META.get('HTTP_X_FORWARDED_FOR')
        if xff:
            return xff.split(',')[0].strip()
        return request.META.get('REMOTE_ADDR')