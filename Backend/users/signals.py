from django.db.models.signals import m2m_changed, post_save
from django.dispatch import receiver

from .models import User


@receiver(post_save, sender=User)
def sync_group_on_save(sender, instance, **kwargs):
    """Пересчитываем группу при каждом сохранении пользователя."""
    instance._sync_group_by_services()


@receiver(m2m_changed, sender=User.services.through)
def sync_group_on_services_change(sender, instance, action, reverse, **kwargs):
    """Пересчитываем группу после изменения набора сервисов."""
    if not reverse and action in ('post_add', 'post_remove', 'post_clear'):
        instance._sync_group_by_services()