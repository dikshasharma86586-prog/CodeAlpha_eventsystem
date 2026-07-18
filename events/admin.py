from django.contrib import admin

from .models import Event


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ('title', 'category', 'venue', 'event_date', 'available_seats', 'registration_deadline')
    search_fields = ('title', 'venue', 'organizer')
    list_filter = ('category', 'event_date')
    ordering = ('-event_date',)
