from django.db import models
from django.contrib.auth.models import AbstractUser
import os


class User(AbstractUser):
    display_name = models.CharField(max_length=150, blank=True, verbose_name='Отображаемое имя')
    email = models.EmailField(unique=True)
    company = models.CharField(max_length=200, blank=True, null=True)
    followers = models.IntegerField(default=0)
    rating = models.FloatField(default=0.0)
    avatar = models.ImageField(upload_to='avatar/', blank=True, null=True, verbose_name='Текущий аватар')

    group = models.ForeignKey(
        'flags.UserGroup',
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='users',
        verbose_name='Группа пользователей',
        help_text='Вычисляется автоматически по набору сервисов',
    )

    services = models.ManyToManyField(
        'flags.Service',
        blank=True,
        related_name='users_with_access',
        verbose_name='Доступные сервисы (личные)',
        help_text='Если пусто — используются сервисы группы. Если отличается от группы «Пользователь» — группа автоматически становится «Особый пользователь».',
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    groups = models.ManyToManyField(
        'auth.Group',
        related_name='custom_user_groups',
        blank=True,
        verbose_name='groups',
        help_text='The groups this user belongs to.',
    )
    user_permissions = models.ManyToManyField(
        'auth.Permission',
        related_name='custom_user_permissions',
        blank=True,
        verbose_name='user permissions',
        help_text='Specific permissions for this user.',
    )

    def __str__(self):
        return self.email

    def delete(self, *args, **kwargs):
        if self.avatar and os.path.exists(self.avatar.path):
            try:
                os.remove(self.avatar.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)

    def get_effective_services(self):
        """
        Сервисы, которые реально видит пользователь.
        1) личные, если заданы,
        2) иначе из группы,
        3) иначе — все активные (fallback).
        """
        from flags.models import Service

        if self.services.exists():
            return self.services.filter(is_active=True)
        if self.group_id:
            return self.group.services.filter(is_active=True)
        return Service.objects.filter(is_active=True)

    def _sync_group_by_services(self):
        """Пересчитывает group по правилам (superadmin/admin/user/special)."""
        if not self.pk:
            return

        from flags.models import UserGroup

        if self.is_superuser:
            target_code = 'superadmin'
        elif self.is_staff:
            target_code = 'admin'
        else:
            user_service_ids = set(self.services.values_list('id', flat=True))

            if not user_service_ids:
                target_code = 'user'
            else:
                try:
                    default_group = UserGroup.objects.get(code='user')
                    default_ids = set(
                        default_group.services.values_list('id', flat=True)
                    )
                    target_code = (
                        'user' if user_service_ids == default_ids else 'special'
                    )
                except UserGroup.DoesNotExist:
                    target_code = 'user'

        target_group = UserGroup.objects.filter(
            code=target_code, is_active=True
        ).first()

        if target_group and self.group_id != target_group.id:
            User.objects.filter(pk=self.pk).update(group=target_group)
            self.group = target_group


# ===== остальные модели без изменений =====
class Skill(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='skills')
    name = models.CharField(max_length=200, verbose_name='Название навыка')
    level = models.IntegerField(default=50, verbose_name='Уровень (%)')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    images = models.JSONField(default=list, blank=True, verbose_name='Изображения (URL)')

    def __str__(self):
        return f"{self.name} ({self.user.email})"

    def delete(self, *args, **kwargs):
        for img in self.skill_images.all():
            img.delete()
        super().delete(*args, **kwargs)


class SkillImage(models.Model):
    skill = models.ForeignKey(Skill, on_delete=models.CASCADE, related_name='skill_images')
    image = models.ImageField(upload_to='skills/', verbose_name='Изображение')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Изображение для {self.skill.name}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class UserAvatar(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='avatars')
    image = models.ImageField(upload_to='avatar/', verbose_name='Аватар')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    is_primary = models.BooleanField(default=False, verbose_name='Основной')

    def __str__(self):
        return f"Аватар для {self.user.email}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class Technology(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='technologies')
    base_technology = models.ForeignKey(
        'basic_settings.BaseTechnology',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_technologies',
        verbose_name='Базовая технология'
    )
    name = models.CharField(max_length=200, verbose_name='Название')
    level = models.IntegerField(default=50, verbose_name='Уровень (%)')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    implementations = models.JSONField(default=list, blank=True, verbose_name='Реализации')
    images = models.JSONField(default=list, blank=True, verbose_name='Изображения (URL)')

    def __str__(self):
        return f"{self.name} ({self.user.email})"

    def delete(self, *args, **kwargs):
        for img in self.technology_images.all():
            img.delete()
        super().delete(*args, **kwargs)


class TechnologyImage(models.Model):
    technology = models.ForeignKey(Technology, on_delete=models.CASCADE, related_name='technology_images')
    image = models.ImageField(upload_to='technology/', verbose_name='Изображение')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Изображение для {self.technology.name}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


BASE_INSTITUTION_THRESHOLD = 10
BASE_SPECIALTY_THRESHOLD = 10
BASE_POSITION_THRESHOLD = 10
BASE_COMPANY_THRESHOLD = 10


class Education(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='educations')
    base_institution = models.ForeignKey(
        'basic_settings.BaseInstitution',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_educations',
        verbose_name='Базовое место обучения'
    )
    base_specialty = models.ForeignKey(
        'basic_settings.BaseSpecialty',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_educations',
        verbose_name='Базовая специальность'
    )
    specialty = models.CharField(max_length=255, verbose_name='Специальность')
    start_date = models.DateField(blank=True, null=True, verbose_name='Дата начала')
    end_date = models.DateField(blank=True, null=True, verbose_name='Дата окончания')
    institution = models.CharField(max_length=500, verbose_name='Место обучения')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    images = models.JSONField(default=list, blank=True, verbose_name='Изображения (URL)')

    def __str__(self):
        return f"{self.specialty} — {self.institution} ({self.user.email})"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self._check_and_add_base_institution()
        self._check_and_add_base_specialty()

    def _check_and_add_base_institution(self):
        from basic_settings.models import BaseInstitution
        name = (self.institution or '').strip()
        if not name:
            return
        if BaseInstitution.objects.filter(name__iexact=name).exists():
            return
        count = Education.objects.filter(
            institution__iexact=name
        ).values('user').distinct().count()
        if count >= BASE_INSTITUTION_THRESHOLD:
            BaseInstitution.objects.create(name=name, is_active=True)

    def _check_and_add_base_specialty(self):
        from basic_settings.models import BaseSpecialty
        name = (self.specialty or '').strip()
        if not name:
            return
        if BaseSpecialty.objects.filter(name__iexact=name).exists():
            return
        count = Education.objects.filter(
            specialty__iexact=name
        ).values('user').distinct().count()
        if count >= BASE_SPECIALTY_THRESHOLD:
            BaseSpecialty.objects.create(name=name, is_active=True)

    def delete(self, *args, **kwargs):
        for img in self.education_images.all():
            img.delete()
        super().delete(*args, **kwargs)


class EducationImage(models.Model):
    education = models.ForeignKey(Education, on_delete=models.CASCADE, related_name='education_images')
    image = models.ImageField(upload_to='education/', verbose_name='Изображение')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Изображение для {self.education.specialty}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)


class Experience(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='experiences')
    base_position = models.ForeignKey(
        'basic_settings.BasePosition',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_experiences',
        verbose_name='Базовая должность'
    )
    base_company = models.ForeignKey(
        'basic_settings.BaseCompany',
        on_delete=models.SET_NULL,
        null=True, blank=True,
        related_name='user_experiences',
        verbose_name='Базовая компания'
    )
    company = models.CharField(max_length=500, verbose_name='Компания')
    position = models.CharField(max_length=500, verbose_name='Должность')
    start_date = models.DateField(blank=True, null=True, verbose_name='Дата начала')
    end_date = models.DateField(blank=True, null=True, verbose_name='Дата окончания')
    is_current = models.BooleanField(default=False, verbose_name='Текущая работа')
    description = models.TextField(blank=True, null=True, verbose_name='Описание')
    images = models.JSONField(default=list, blank=True, verbose_name='Изображения (URL)')

    def __str__(self):
        return f"{self.position} — {self.company} ({self.user.email})"

    def save(self, *args, **kwargs):
        super().save(*args, **kwargs)
        self._check_and_add_base_position()
        self._check_and_add_base_company()

    def _check_and_add_base_position(self):
        from basic_settings.models import BasePosition
        name = (self.position or '').strip()
        if not name:
            return
        if BasePosition.objects.filter(name__iexact=name).exists():
            return
        count = Experience.objects.filter(
            position__iexact=name
        ).values('user').distinct().count()
        if count >= BASE_POSITION_THRESHOLD:
            BasePosition.objects.create(name=name, is_active=True)

    def _check_and_add_base_company(self):
        from basic_settings.models import BaseCompany
        name = (self.company or '').strip()
        if not name:
            return
        if BaseCompany.objects.filter(name__iexact=name).exists():
            return
        count = Experience.objects.filter(
            company__iexact=name
        ).values('user').distinct().count()
        if count >= BASE_COMPANY_THRESHOLD:
            BaseCompany.objects.create(name=name, is_active=True)

    def delete(self, *args, **kwargs):
        for img in self.experience_images.all():
            img.delete()
        super().delete(*args, **kwargs)


class ExperienceImage(models.Model):
    experience = models.ForeignKey(Experience, on_delete=models.CASCADE, related_name='experience_images')
    image = models.ImageField(upload_to='experience/', verbose_name='Изображение')
    uploaded_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Изображение для {self.experience.position}"

    def delete(self, *args, **kwargs):
        if self.image and os.path.exists(self.image.path):
            try:
                os.remove(self.image.path)
            except Exception:
                pass
        super().delete(*args, **kwargs)