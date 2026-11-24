from django.db import migrations


NEW_SERVICES = [
    ('home_products',  'Home - Товары',     'Категория «Товары» на главной странице'),
    ('home_3dmodels',  'Home - 3D модели',  'Категория «3D модели» на главной странице'),
    ('home_people',    'Home - Люди',       'Категория «Люди» на главной странице'),
    ('home_companies', 'Home - Компании',   'Категория «Компании» на главной странице'),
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
        if s.name != name or s.description != description:
            s.name = name
            s.description = description
            s.save(update_fields=['name', 'description'])
        created.append(s)

    # Привязываем новые сервисы ко всем группам (включая гостевую)
    for group in UserGroup.objects.all():
        group.services.add(*created)


def backward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    Service.objects.filter(
        code__in=[code for code, _, _ in NEW_SERVICES]
    ).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0008_seed_sort_order'),  # ← подставь реальное имя последней миграции
    ]

    operations = [
        migrations.RunPython(forward, backward),
    ]