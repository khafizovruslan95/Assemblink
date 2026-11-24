from django.db import models

class BaseTechnology(models.Model):
    """Справочник базовых технологий (общий для всех)"""
    name = models.CharField(max_length=200, unique=True, verbose_name='Название')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая технология'
        verbose_name_plural = 'Базовые технологии'

    def __str__(self):
        return self.name


class BaseImplementation(models.Model):
    """Справочник базовых реализаций технологий"""
    name = models.CharField(max_length=200, unique=True, verbose_name='Название')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая реализация'
        verbose_name_plural = 'Базовые реализации'

    def __str__(self):
        return self.name


class BaseInstitution(models.Model):
    """Справочник базовых мест обучения.
    Пополняется автоматически, когда N пользователей ввели одинаковое название.
    """
    name = models.CharField(max_length=500, unique=True, verbose_name='Наименование места обучения')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активно')

    class Meta:
        verbose_name = 'Базовое место обучения'
        verbose_name_plural = 'Базовые места обучения'

    def __str__(self):
        return self.name


class BasePosition(models.Model):
    """Справочник базовых должностей"""
    name = models.CharField(max_length=300, unique=True, verbose_name='Наименование должности')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая должность'
        verbose_name_plural = 'Базовые должности'

    def __str__(self):
        return self.name


class BaseCompany(models.Model):
    """Справочник базовых компаний"""
    name = models.CharField(max_length=500, unique=True, verbose_name='Наименование компании')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая компания'
        verbose_name_plural = 'Базовые компании'

    def __str__(self):
        return self.name


class BaseSpecialty(models.Model):
    """Справочник базовых специальностей"""
    name = models.CharField(max_length=500, unique=True, verbose_name='Наименование специальности')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    is_active = models.BooleanField(default=True, verbose_name='Активна')

    class Meta:
        verbose_name = 'Базовая специальность'
        verbose_name_plural = 'Базовые специальности'

    def __str__(self):
        return self.name