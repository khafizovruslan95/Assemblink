from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.views.decorators.csrf import ensure_csrf_cookie
from django.http import JsonResponse


@ensure_csrf_cookie
def get_csrf(request):
    return JsonResponse({'detail': 'CSRF cookie set'})


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/csrf/', get_csrf, name='csrf'),
    path('api/', include('users.urls')),
    path('api/', include('basic_settings.urls')),
    path('api/flags/', include('flags.urls')),
    
    # Подключаем наше новое приложение
    path('api/', include('Product.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)