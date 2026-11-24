from datetime import timedelta

from django.contrib import admin
from django.urls import reverse
from django.utils import timezone
from django.utils.html import format_html
from django.utils.safestring import mark_safe

from users.models import User
from .models import Service, UserGroup, GuestVisit


# ===== INLINE: пользователи, состоящие в группе =====
class UserInline(admin.TabularInline):
    model = User
    fk_name = 'group'
    fields = ('email', 'display_name', 'company', 'is_active', 'is_staff')
    readonly_fields = ('email', 'display_name', 'company', 'is_active', 'is_staff')
    extra = 0
    can_delete = False
    show_change_link = True
    verbose_name = 'Пользователь'
    verbose_name_plural = 'Пользователи группы'

    def has_add_permission(self, request, obj=None):
        return False


@admin.register(UserGroup)
class UserGroupAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'services_count', 'users_count', 'is_for_guests', 'is_active')
    list_filter = ('is_active', 'is_for_guests')
    search_fields = ('name', 'code', 'description')
    filter_horizontal = ('services',)
    inlines = [UserInline]

    fieldsets = (
        (None, {
            'fields': ('code', 'name', 'description', 'is_active', 'is_for_guests'),
        }),
        ('Сервисы', {
            'fields': ('services',),
            'description': 'Сервисы, доступные пользователям этой группы',
        }),
        ('Статистика гостей', {
            'fields': ('guest_stats', 'recent_guests'),
            'description': 'Показывается только для группы, помеченной как «Для неавторизованных».',
            'classes': ('collapse',),
        }),
    )
    readonly_fields = ('guest_stats', 'recent_guests')

    def services_count(self, obj):
        return obj.services.count()
    services_count.short_description = 'Сервисов'

    def users_count(self, obj):
        # Для гостевой группы показываем количество отслеженных гостей,
        # а не пользователей (гости в auth_user не лежат).
        if obj.is_for_guests:
            return GuestVisit.objects.count()
        return obj.users.count()
    users_count.short_description = 'Пользователей / гостей'

    def guest_stats(self, obj):
        if not obj or not obj.is_for_guests:
            return '—'

        now = timezone.now()
        since_15min = now - timedelta(minutes=15)
        since_24h = now - timedelta(hours=24)

        total = GuestVisit.objects.count()
        online = GuestVisit.objects.filter(last_seen__gte=since_15min).count()
        last_24h = GuestVisit.objects.filter(last_seen__gte=since_24h).count()

        return format_html(
            '<ul style="margin:0; padding-left:18px; line-height:1.7;">'
            '<li><b>Всего гостей:</b> {}</li>'
            '<li><b>Онлайн (последние 15 мин):</b> {}</li>'
            '<li><b>За последние 24 часа:</b> {}</li>'
            '</ul>',
            total,
            online,
            last_24h,
        )
    guest_stats.short_description = 'Сводка'

    def recent_guests(self, obj):
        if not obj or not obj.is_for_guests:
            return '—'

        visits = GuestVisit.objects.all().order_by('-last_seen')[:20]

        if not visits:
            return mark_safe('<i style="color:#888;">Визитов пока нет</i>')

        rows = []
        for v in visits:
            ua = (v.user_agent or '')[:60]
            if len(v.user_agent or '') > 60:
                ua += '…'
            rows.append(
                '<tr>'
                f'<td style="padding:6px 10px; border-bottom:1px solid #eee;">{v.ip_address or "—"}</td>'
                f'<td style="padding:6px 10px; border-bottom:1px solid #eee;">{ua or "—"}</td>'
                f'<td style="padding:6px 10px; border-bottom:1px solid #eee; white-space:nowrap;">'
                f'{v.first_seen:%d.%m.%Y %H:%M}</td>'
                f'<td style="padding:6px 10px; border-bottom:1px solid #eee; white-space:nowrap;">'
                f'{v.last_seen:%d.%m.%Y %H:%M}</td>'
                f'<td style="padding:6px 10px; border-bottom:1px solid #eee; text-align:right;">'
                f'{v.page_views}</td>'
                '</tr>'
            )

        table = (
            '<table style="width:100%; border-collapse:collapse; font-size:12px;">'
            '<thead>'
            '<tr style="background:#f6f8fb; text-align:left;">'
            '<th style="padding:6px 10px; border-bottom:1px solid #dde4ee;">IP</th>'
            '<th style="padding:6px 10px; border-bottom:1px solid #dde4ee;">Браузер</th>'
            '<th style="padding:6px 10px; border-bottom:1px solid #dde4ee;">Первый визит</th>'
            '<th style="padding:6px 10px; border-bottom:1px solid #dde4ee;">Последний визит</th>'
            '<th style="padding:6px 10px; border-bottom:1px solid #dde4ee; text-align:right;">Просмотров</th>'
            '</tr>'
            '</thead>'
            '<tbody>' + ''.join(rows) + '</tbody>'
            '</table>'
        )
        return mark_safe(table)
    recent_guests.short_description = 'Последние 20 визитов'

    def save_model(self, request, obj, form, change):
        if obj.is_for_guests:
            UserGroup.objects.exclude(pk=obj.pk).update(is_for_guests=False)
        super().save_model(request, obj, form, change)


@admin.register(GuestVisit)
class GuestVisitAdmin(admin.ModelAdmin):
    list_display = ('session_key_short', 'ip_address', 'user_agent_short', 'first_seen', 'last_seen', 'page_views')
    list_filter = ('last_seen',)
    search_fields = ('session_key', 'ip_address', 'user_agent')
    readonly_fields = ('session_key', 'ip_address', 'user_agent', 'first_seen', 'last_seen', 'page_views')
    ordering = ('-last_seen',)

    def session_key_short(self, obj):
        return obj.session_key[:12] + '…'
    session_key_short.short_description = 'Сессия'

    def user_agent_short(self, obj):
        ua = obj.user_agent or ''
        return (ua[:80] + '…') if len(ua) > 80 else (ua or '—')
    user_agent_short.short_description = 'Браузер'

    def has_add_permission(self, request):
        return False


@admin.register(Service)
class ServiceAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'groups_list', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name', 'code', 'description')
    readonly_fields = ('groups_links',)

    fieldsets = (
        (None, {
            'fields': ('code', 'name', 'description', 'is_active'),
        }),
        ('Группы с доступом', {
            'fields': ('groups_links',),
            'description': 'Клик по названию группы — переход к её карточке',
        }),
    )

    def groups_list(self, obj):
        return ', '.join(g.name for g in obj.groups.all()) or '—'
    groups_list.short_description = 'Группы'

    def groups_links(self, obj):
        groups = obj.groups.all()
        if not groups:
            return '—'
        links = [
            f'<a href="{reverse("admin:flags_usergroup_change", args=[g.id])}">{g.name}</a>'
            for g in groups
        ]
        return mark_safe(', '.join(links))
    groups_links.short_description = 'Группы'