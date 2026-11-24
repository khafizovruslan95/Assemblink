from django.db import models


class Service(models.Model):
    """Сервис (раздел интерфейса), который можно показывать группе."""

    code = models.SlugField(
        max_length=50,
        unique=True,
        verbose_name='Код',
        help_text='Стабильный идентификатор: news, community, trading, partner, contacts',
    )
    name = models.CharField(
        max_length=200,
        unique=True,
        verbose_name='Название',
    )
    description = models.TextField(
        blank=True,
        verbose_name='Описание',
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='Активен',
    )

    class Meta:
        verbose_name = 'Сервис'
        verbose_name_plural = 'Сервисы'
        ordering = ['name']

    def __str__(self):
        return f'{self.name} ({self.code})'


class UserGroup(models.Model):
    """Группа пользователей (роль). Определяет, какие сервисы видит пользователь."""

    code = models.SlugField(
        max_length=50,
        unique=True,
        verbose_name='Код',
        help_text='Стабильный идентификатор: superadmin, admin, special, user, guest',
    )
    name = models.CharField(
        max_length=150,
        unique=True,
        verbose_name='Название',
    )
    description = models.TextField(
        blank=True,
        verbose_name='Описание',
    )
    services = models.ManyToManyField(
        Service,
        blank=True,
        related_name='groups',
        verbose_name='Доступные сервисы',
    )
    is_active = models.BooleanField(
        default=True,
        verbose_name='Активна',
    )
    is_for_guests = models.BooleanField(
        default=False,
        verbose_name='Для неавторизованных',
        help_text='Если отмечено — сервисы этой группы применяются к неавторизованным пользователям (гостям). Должна быть выбрана только одна группа.',
    )
    sort_order = models.PositiveSmallIntegerField(
        default=100,
        verbose_name='Порядок',
        help_text='Чем меньше число, тем выше группа в списке. СуперАдмин=1, Гости=5.',
    )

    class Meta:
        verbose_name = 'Группа пользователей'
        verbose_name_plural = 'Группы пользователей'
        ordering = ['sort_order', 'name']

    def __str__(self):
        return f'{self.name} ({self.code})'


class GuestVisit(models.Model):
    """Учёт визитов неавторизованных пользователей (гостей)."""

    session_key = models.CharField(
        max_length=64,
        unique=True,
        verbose_name='Ключ сессии',
        db_index=True,
    )
    ip_address = models.GenericIPAddressField(
        null=True,
        blank=True,
        verbose_name='IP-адрес',
    )
    user_agent = models.TextField(
        blank=True,
        verbose_name='User-Agent',
    )
    first_seen = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Первый визит',
    )
    last_seen = models.DateTimeField(
        auto_now=True,
        verbose_name='Последний визит',
    )
    page_views = models.PositiveIntegerField(
        default=1,
        verbose_name='Просмотров',
    )

    class Meta:
        verbose_name = 'Визит гостя'
        verbose_name_plural = 'Визиты гостей'
        ordering = ['-last_seen']
        indexes = [
            models.Index(fields=['-last_seen']),
        ]

    def __str__(self):
        return f'{self.ip_address or "?"} — {self.last_seen:%d.%m.%Y %H:%M}'