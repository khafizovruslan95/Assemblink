from django.db import models

class BaseTechnology(models.Model):
    name = models.CharField(max_length=200, unique=True, verbose_name='Название')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая технология'
        verbose_name_plural = 'Базовые технологии'

    def __str__(self):
        return self.name