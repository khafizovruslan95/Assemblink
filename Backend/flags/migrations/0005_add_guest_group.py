from django.db import migrations, models


GUEST_GROUP = {
    'code': 'guest',
    'name': 'Не зарег. пользователи',
    'description': 'Применяется к неавторизованным пользователям (гостям).',
}


def forward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    UserGroup = apps.get_model('flags', 'UserGroup')

    # Гарантируем, что только одна группа помечена как гостевая
    UserGroup.objects.update(is_for_guests=False)

    guest, _ = UserGroup.objects.get_or_create(
        code=GUEST_GROUP['code'],
        defaults={
            'name': GUEST_GROUP['name'],
            'description': GUEST_GROUP['description'],
            'is_active': True,
            'is_for_guests': True,
        },
    )
    # Если группа уже была — актуализируем поля
    guest.name = GUEST_GROUP['name']
    guest.description = GUEST_GROUP['description']
    guest.is_active = True
    guest.is_for_guests = True
    guest.save()

    # По умолчанию гостям доступны все активные сервисы
    guest.services.set(Service.objects.filter(is_active=True))


def backward(apps, schema_editor):
    UserGroup = apps.get_model('flags', 'UserGroup')
    UserGroup.objects.filter(code=GUEST_GROUP['code']).delete()


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0004_add_header_menu_services'),
    ]

    operations = [
        migrations.AddField(
            model_name='usergroup',
            name='is_for_guests',
            field=models.BooleanField(
                default=False,
                verbose_name='Для неавторизованных',
                help_text='Если отмечено — сервисы этой группы применяются к неавторизованным пользователям (гостям). Должна быть выбрана только одна группа.',
            ),
        ),
        migrations.RunPython(forward, backward),
    ]