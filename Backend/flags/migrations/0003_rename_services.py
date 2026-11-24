from django.db import migrations


RENAMES = {
    'news':      'Header - Новости',
    'community': 'Header - Сообщество',
    'trading':   'Header - Торговая площадка',
    'partner':   'Header - Стать партнером',
    'contacts':  'Header - Контакты',
}

OLD_NAMES = {
    'news':      'Новости',
    'community': 'Сообщество',
    'trading':   'Торговая площадка',
    'partner':   'Стать партнером',
    'contacts':  'Контакты',
}


def forward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    for code, new_name in RENAMES.items():
        Service.objects.filter(code=code).update(name=new_name)


def backward(apps, schema_editor):
    Service = apps.get_model('flags', 'Service')
    for code, old_name in OLD_NAMES.items():
        Service.objects.filter(code=code).update(name=old_name)


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0002_seed_groups_services'),
    ]

    operations = [
        migrations.RunPython(forward, backward),
    ]