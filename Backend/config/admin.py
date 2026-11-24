from django.contrib import admin
from .models import BaseTechnology

@admin.register(BaseTechnology)
class BaseTechnologyAdmin(admin.ModelAdmin):
    list_display = ('id', 'name', 'is_active')
    list_filter = ('is_active',)
    search_fields = ('name', 'description')
    fieldsets = (
        (None, {
            'fields': ('name', 'description', 'is_active')
        }),
    )