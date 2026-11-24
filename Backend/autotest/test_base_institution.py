"""
Тест автопополнения справочника BaseInstitution.
Запуск из папки Backend (там, где manage.py):

    python autotest/test_base_institution.py "МГТУ им. Баумана"
    python autotest/test_base_institution.py "МГТУ им. Баумана" --cleanup
"""

import os
import sys
import django
from pathlib import Path

# Настраиваем Django
BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

# Импорты после django.setup()
from django.contrib.auth import get_user_model
from users.models import Education
from users.serializers import EducationSerializer
from basic_settings.models import BaseInstitution

User = get_user_model()


def main():
    # Парсим аргументы
    args = sys.argv[1:]
    if not args:
        print('Ошибка: укажите название места обучения.')
        print('Пример: python autotest/test_base_institution.py "МГТУ им. Баумана"')
        return

    name = args[0].strip()
    cleanup = '--cleanup' in args

    print()
    print('=' * 60)
    print('ТЕСТ: автопополнение BaseInstitution')
    print('=' * 60)
    print(f'Название: "{name}"')
    print(f'Очистка после: {"да" if cleanup else "нет"}')
    print()

    # До теста
    existed_before = BaseInstitution.objects.filter(name__iexact=name).exists()
    print(f'BaseInstitution до теста: {existed_before}')
    print()

    # Удаляем старые записи с таким названием (чтобы тест был честным)
    deleted_edu = Education.objects.filter(institution__iexact=name).delete()
    print(f'Удалено старых записей образования: {deleted_edu[0]}')
    print()

    # Берём всех активных пользователей
    users = list(User.objects.filter(is_active=True))
    print(f'Найдено пользователей: {len(users)}')
    print()

    if not users:
        print('Нет пользователей в базе.')
        return

    # Создаём записи через сериализатор
    for i, user in enumerate(users, start=1):
        serializer = EducationSerializer(data={
            'specialty': f'Тестовая специальность {i}',
            'start_date': '2020-09-01',
            'end_date': '2024-06-30',
            'institution': name,
            'description': f'Описание {i}',
            'images': [],
            'base_institution': None,
        })

        if serializer.is_valid():
            serializer.save(user=user)
            count = Education.objects.filter(
                institution__iexact=name
            ).values('user').distinct().count()
            base_exists = BaseInstitution.objects.filter(name__iexact=name).exists()
            marker = '✓ ЕСТЬ' if base_exists else '—'
            print(f'  [{i:2d}] {user.email} → уникальных: {count}, BaseInstitution: {marker}')
        else:
            print(f'  [{i:2d}] {user.email} — ошибка: {serializer.errors}')

    print()

    # Итог
    existed_after = BaseInstitution.objects.filter(name__iexact=name).exists()
    total_users = Education.objects.filter(
        institution__iexact=name
    ).values('user').distinct().count()

    print('ИТОГ:')
    print(f'  Уникальных пользователей: {total_users}')
    print(f'  BaseInstitution: {"✓ ЕСТЬ" if existed_after else "— НЕТ"}')
    print()

    if existed_after:
        print(f'✓ УСПЕХ: "{name}" добавлено в справочник')
    else:
        print(f'✗ Порог не достигнут. Нужно больше пользователей или понизьте порог в users/serializers.py')

    print('=' * 60)
    print()

    # Очистка
    if cleanup:
        print('Очистка...')
        Education.objects.filter(institution__iexact=name).delete()
        BaseInstitution.objects.filter(name__iexact=name).delete()
        print('  Готово.')
        print()


if __name__ == '__main__':
    main()