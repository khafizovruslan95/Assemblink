from django.db import migrations


SERVICES = [
    ('news',      'Новости',           'Раздел «Новости»'),
    ('community', 'Сообщество',        'Раздел «Сообщество»'),
    ('trading',   'Торговая площадка', 'Раздел «Торговая площадка»'),
    ('partner',   'Стать партнером',   'Раздел «Стать партнером»'),
    ('contacts',  'Контакты',          'Раздел «Контакты»'),
]

GROUPS = [
    ('superadmin', 'СуперАдмин',          'Полный доступ, суперпользователь'),
    ('admin',      'Админ',               'Сотрудник с доступом в админ-панель'),
    ('user',       'Пользователь',        'Обычный пользователь'),
    ('special',    'Особый пользователь', 'Нестандартные настройки интерфейса'),
]


def seed(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    UserGroup = apps.get_model('flags', 'UserGroup')

    services = []
    for code, name, description in SERVICES:
        s, _ = Service.objects.get_or_create(
            code=code,
            defaults={'name': name, 'description': description, 'is_active': True},
        )
        services.append(s)

    for code, name, description in GROUPS:
        g, _ = UserGroup.objects.get_or_create(
            code=code,
            defaults={'name': name, 'description': description, 'is_active': True},
        )
        g.services.set(services)


def unseed(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    UserGroup = apps.get_model('flags', 'UserGroup')

    UserGroup.objects.filter(
        code__in=['superadmin', 'admin', 'user', 'special']
    ).delete()
    Service.objects.filter(
        code__in=['news', 'community', 'trading', 'partner', 'contacts']
    ).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed, unseed),
    ]