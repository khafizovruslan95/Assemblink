from django.db import migrations


SORT_ORDER = {
    'superadmin': 1,
    'admin':      2,
    'special':    3,
    'user':       4,
    'guest':      5,
}


def forward(apps, schema_editor):
    UserGroup = apps.get_model('flags', 'UserGroup')
    for code, order in SORT_ORDER.items():
        UserGroup.objects.filter(code=code).update(sort_order=order)


def backward(apps, schema_editor):
    UserGroup = apps.get_model('flags', 'UserGroup')
    UserGroup.objects.update(sort_order=100)


class Migration(migrations.Migration):
    dependencies = [
        ('flags', '0007_alter_usergroup_options_usergroup_sort_order_and_more'),
    ]

    operations = [
        migrations.RunPython(forward, backward),
    ]