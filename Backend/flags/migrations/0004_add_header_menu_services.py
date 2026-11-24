from django.db import migrations


NEW_SERVICES = [
    ('workshop',   'Header_menu - Моя мастерская',  'Пункт меню «Моя мастерская»'),
    ('workgroups', 'Header_menu - Рабочие группы',   'Пункт меню «Рабочие группы»'),
    ('profile',    'Header_menu - Профиль',          'Пункт меню «Профиль»'),
    ('finance',    'Header_menu - Финансы',          'Пункт меню «Финансы»'),
    ('settings',   'Header_menu - Настройки',        'Пункт меню «Настройки»'),
    ('friends',    'Header_menu - Друзья',           'Пункт меню «Друзья»'),
]


def forward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    UserGroup = apps.get_model('flags', 'UserGroup')

    created = []
    for code, name, description in NEW_SERVICES:
        s, _ = Service.objects.get_or_create(
            code=code,
            defaults={
                'name': name,
                'description': description,
                'is_active': True,
            },
        )
        # Если сервис уже был, всё равно актуализируем name/description
        # (например, если ты переименуешь что-то в будущем)
        if s.name != name or s.description != description:
            s.name = name
            s.description = description
            s.save(update_fields=['name', 'description'])
        created.append(s)

    # Привязываем новые сервисы ко всем существующим группам
    for group in UserGroup.objects.all():
        group.services.add(*created)


def backward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    Service.objects.filter(
        code__in=[code for code, _, _ in NEW_SERVICES]
    ).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0003_rename_services'),
    ]

    operations = [
        migrations.RunPython(forward, backward),
    ]