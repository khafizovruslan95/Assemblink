from django.contrib import admin
from django.utils.safestring import mark_safe
from .models import (
    BaseTechnology, BaseImplementation, BaseInstitution,
    BasePosition, BaseCompany, BaseSpecialty
)
from users.models import Technology, Education, Experience


# ===== INLINE для технологий =====
class TechnologyInline(admin.TabularInline):
    model = Technology
    fields = ('user', 'name', 'level')
    readonly_fields = ('user', 'name', 'level')
    extra = 0
    can_delete = False
    verbose_name = 'Пользовательская технология'
    verbose_name_plural = 'Пользовательские технологии (с этой базовой)'


# ===== INLINE для образований (по месту обучения) =====
class EducationInline(admin.TabularInline):
    model = Education
    fields = ('user', 'specialty', 'institution', 'start_date', 'end_date')
    readonly_fields = ('user', 'specialty', 'institution', 'start_date', 'end_date')
    extra = 0
    can_delete = False
    verbose_name = 'Образование пользователя'
    verbose_name_plural = 'Образования пользователей'


# ===== INLINE для опыта (по компании) =====
class ExperienceByCompanyInline(admin.TabularInline):
    model = Experience
    fields = ('user', 'position', 'start_date', 'end_date', 'is_current')
    readonly_fields = ('user', 'position', 'start_date', 'end_date', 'is_current')
    extra = 0
    can_delete = False
    verbose_name = 'Опыт работы пользователя'
    verbose_name_plural = 'Опыт работы пользователей (с этой компанией)'


# ===== INLINE для опыта (по должности) =====
class ExperienceByPositionInline(admin.TabularInline):
    model = Experience
    fields = ('user', 'company', 'start_date', 'end_date', 'is_current')
    readonly_fields = ('user', 'company', 'start_date', 'end_date', 'is_current')
    extra = 0
    can_delete = False
    verbose_name = 'Опыт работы пользователя'
    verbose_name_plural = 'Опыт работы пользователей (с этой должностью)'


# ===== INLINE для образований (по специальности) =====
class EducationBySpecialtyInline(admin.TabularInline):
    model = Education
    fields = ('user', 'institution', 'start_date', 'end_date')
    readonly_fields = ('user', 'institution', 'start_date', 'end_date')
    extra = 0
    can_delete = False
    verbose_name = 'Образование пользователя'
    verbose_name_plural = 'Образования пользователей (с этой специальностью)'


# ===== БАЗОВЫЕ ТЕХНОЛОГИИ =====
@admin.register(BaseTechnology)
class BaseTechnologyAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    inlines = [TechnologyInline]

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return obj.user_technologies.count()
    users_count.short_description = 'Количество пользователей'


# ===== БАЗОВЫЕ РЕАЛИЗАЦИИ =====
@admin.register(BaseImplementation)
class BaseImplementationAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return Technology.objects.filter(
            implementations__contains=[obj.name]
        ).values('user').distinct().count()
    users_count.short_description = 'Количество пользователей'


# ===== БАЗОВЫЕ МЕСТА ОБУЧЕНИЯ =====
@admin.register(BaseInstitution)
class BaseInstitutionAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    inlines = [EducationInline]

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return Education.objects.filter(
            institution__iexact=obj.name
        ).values('user').distinct().count()
    users_count.short_description = 'Количество пользователей'


# ===== БАЗОВЫЕ ДОЛЖНОСТИ =====
@admin.register(BasePosition)
class BasePositionAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    inlines = [ExperienceByPositionInline]

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return Experience.objects.filter(
            position__iexact=obj.name
        ).values('user').distinct().count()
    users_count.short_description = 'Количество пользователей'


# ===== БАЗОВЫЕ КОМПАНИИ =====
@admin.register(BaseCompany)
class BaseCompanyAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    inlines = [ExperienceByCompanyInline]

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return Experience.objects.filter(
            company__iexact=obj.name
        ).values('user').distinct().count()
    users_count.short_description = 'Количество пользователей'


# ===== БАЗОВЫЕ СПЕЦИАЛЬНОСТИ =====
@admin.register(BaseSpecialty)
class BaseSpecialtyAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active', 'users_count')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    inlines = [EducationBySpecialtyInline]

    fieldsets = (
        (None, {'fields': ('name', 'description', 'is_active')}),
    )

    def users_count(self, obj):
        return Education.objects.filter(
            specialty__iexact=obj.name
        ).values('user').distinct().count()
    users_count.short_description = 'Количество пользователей'