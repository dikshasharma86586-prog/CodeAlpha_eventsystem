from django.contrib import admin

from .models import Registration


@admin.register(Registration)
class RegistrationAdmin(admin.ModelAdmin):
    list_display = ('user', 'event', 'registration_date', 'status')
    search_fields = ('user__username', 'event__title')
    list_filter = ('status', 'registration_date')
    ordering = ('-registration_date',)
