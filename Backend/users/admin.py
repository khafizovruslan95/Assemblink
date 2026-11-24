from django import forms
from django.contrib import admin
from django.utils.safestring import mark_safe
from .models import (
    User, Skill, SkillImage, UserAvatar,
    Technology, TechnologyImage,
    Education, EducationImage,
    Experience, ExperienceImage
)


# ===== INLINE ДЛЯ ИЗОБРАЖЕНИЙ НАВЫКОВ =====
class SkillImageInline(admin.TabularInline):
    model = SkillImage
    fields = ('image', 'preview_link', 'filename')
    readonly_fields = ('preview_link', 'filename')
    extra = 1

    def preview_link(self, obj):
        if obj.image:
            return mark_safe(
                f'<a href="{obj.image.url}" target="_blank">'
                f'<img src="{obj.image.url}" style="max-height:80px; max-width:80px; object-fit:contain; border:1px solid #ddd; border-radius:4px;" />'
                f'</a>'
            )
        return "—"
    preview_link.short_description = 'Превью (клик для увеличения)'

    def filename(self, obj):
        return obj.image.name if obj.image else "—"
    filename.short_description = 'Имя файла'


# ===== INLINE ДЛЯ АВАТАРОВ =====
class UserAvatarInline(admin.TabularInline):
    model = UserAvatar
    fields = ('image', 'preview_link', 'filename', 'is_primary')
    readonly_fields = ('preview_link', 'filename')
    extra = 1

    def preview_link(self, obj):
        if obj.image:
            return mark_safe(
                f'<a href="{obj.image.url}" target="_blank">'
                f'<img src="{obj.image.url}" style="max-height:80px; max-width:80px; object-fit:contain; border:1px solid #ddd; border-radius:4px;" />'
                f'</a>'
            )
        return "—"
    preview_link.short_description = 'Превью (клик для увеличения)'

    def filename(self, obj):
        return obj.image.name if obj.image else "—"
    filename.short_description = 'Имя файла'


# ===== INLINE ДЛЯ ИЗОБРАЖЕНИЙ ТЕХНОЛОГИЙ =====
class TechnologyImageInline(admin.TabularInline):
    model = TechnologyImage
    fields = ('image', 'preview_link', 'filename')
    readonly_fields = ('preview_link', 'filename')
    extra = 1

    def preview_link(self, obj):
        if obj.image:
            return mark_safe(
                f'<a href="{obj.image.url}" target="_blank">'
                f'<img src="{obj.image.url}" style="max-height:80px; max-width:80px; object-fit:contain; border:1px solid #ddd; border-radius:4px;" />'
                f'</a>'
            )
        return "—"
    preview_link.short_description = 'Превью (клик для увеличения)'

    def filename(self, obj):
        return obj.image.name if obj.image else "—"
    filename.short_description = 'Имя файла'


# ===== INLINE ДЛЯ ИЗОБРАЖЕНИЙ ОБРАЗОВАНИЯ =====
class EducationImageInline(admin.TabularInline):
    model = EducationImage
    fields = ('image', 'preview_link', 'filename')
    readonly_fields = ('preview_link', 'filename')
    extra = 1

    def preview_link(self, obj):
        if obj.image:
            return mark_safe(
                f'<a href="{obj.image.url}" target="_blank">'
                f'<img src="{obj.image.url}" style="max-height:80px; max-width:80px; object-fit:contain; border:1px solid #ddd; border-radius:4px;" />'
                f'</a>'
            )
        return "—"
    preview_link.short_description = 'Превью (клик для увеличения)'

    def filename(self, obj):
        return obj.image.name if obj.image else "—"
    filename.short_description = 'Имя файла'


# ===== INLINE ДЛЯ ИЗОБРАЖЕНИЙ ОПЫТА =====
class ExperienceImageInline(admin.TabularInline):
    model = ExperienceImage
    fields = ('image', 'preview_link', 'filename')
    readonly_fields = ('preview_link', 'filename')
    extra = 1

    def preview_link(self, obj):
        if obj.image:
            return mark_safe(
                f'<a href="{obj.image.url}" target="_blank">'
                f'<img src="{obj.image.url}" style="max-height:80px; max-width:80px; object-fit:contain; border:1px solid #ddd; border-radius:4px;" />'
                f'</a>'
            )
        return "—"
    preview_link.short_description = 'Превью (клик для увеличения)'

    def filename(self, obj):
        return obj.image.name if obj.image else "—"
    filename.short_description = 'Имя файла'


# ===== INLINE ДЛЯ ОБРАЗОВАНИЯ (в карточке пользователя) =====
class EducationInline(admin.TabularInline):
    model = Education
    fields = ('specialty', 'institution', 'start_date', 'end_date', 'description', 'image_count')
    readonly_fields = ('image_count',)
    extra = 0
    can_delete = True
    verbose_name = 'Образование'
    verbose_name_plural = 'Образование пользователя'

    def image_count(self, obj):
        return obj.education_images.count()
    image_count.short_description = 'Изображений'


# ===== INLINE ДЛЯ ОПЫТА (в карточке пользователя) =====
class ExperienceInline(admin.TabularInline):
    model = Experience
    fields = ('company', 'position', 'start_date', 'end_date', 'is_current', 'image_count')
    readonly_fields = ('image_count',)
    extra = 0
    can_delete = True
    verbose_name = 'Опыт работы'
    verbose_name_plural = 'Опыт работы пользователя'

    def image_count(self, obj):
        return obj.experience_images.count()
    image_count.short_description = 'Изображений'


# ===== АДМИНКА ДЛЯ НАВЫКОВ =====
@admin.register(Skill)
class SkillAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'level', 'user', 'image_count')
    list_filter = ('user',)
    search_fields = ('name', 'description')
    raw_id_fields = ('user',)
    inlines = [SkillImageInline]
    exclude = ('images',)

    fieldsets = (
        (None, {
            'fields': ('user', 'name', 'level', 'description')
        }),
    )

    def image_count(self, obj):
        return obj.skill_images.count()
    image_count.short_description = 'Кол-во изображений'


# ===== ФОРМА ПОЛЬЗОВАТЕЛЯ =====
class UserAdminForm(forms.ModelForm):
    """
    Если у пользователя нет личных сервисов — справа в виджете
    «Выбранные» показываем сервисы его группы (то, что он реально видит).
    Это совпадает с логикой User.get_effective_services().
    """

    class Meta:
        model = User
        fields = '__all__'

    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        if self.instance and self.instance.pk:
            has_personal = self.instance.services.exists()
            if not has_personal and self.instance.group_id:
                self.fields['services'].initial = list(
                    self.instance.group.services.all()
                )


# ===== АДМИНКА ДЛЯ ПОЛЬЗОВАТЕЛЯ =====
@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    form = UserAdminForm
    list_display = ('email', 'display_name', 'company', 'group', 'avatar_preview', 'followers', 'rating')
    list_filter = ('group', 'is_active', 'is_staff')
    search_fields = ('email', 'display_name', 'company')
    inlines = [UserAvatarInline, EducationInline, ExperienceInline]
    filter_horizontal = ('services',)

    fields = (
        'email', 'username',
        'display_name', 'company', 'avatar', 'followers', 'rating',
        'group', 'services',
        'is_active', 'is_staff', 'is_superuser',
        'last_login', 'date_joined',
    )
    readonly_fields = ('group', 'last_login', 'date_joined')

    def avatar_preview(self, obj):
        if obj.avatar:
            return mark_safe(f'<img src="{obj.avatar.url}" style="max-height:40px; max-width:40px; object-fit:cover; border-radius:50%;" />')
        return "—"
    avatar_preview.short_description = 'Текущий аватар'

    def save_related(self, request, form, formsets, change):
        """
        После сохранения M2M: если личные сервисы совпадают с групповыми,
        очищаем их — оставляем наследование (пусто = по группе).
        """
        super().save_related(request, form, formsets, change)
        user = form.instance
        if not user.pk or not user.group_id:
            return
        if not user.services.exists():
            return
        group_ids = set(user.group.services.values_list('id', flat=True))
        user_ids = set(user.services.values_list('id', flat=True))
        if group_ids == user_ids:
            user.services.clear()