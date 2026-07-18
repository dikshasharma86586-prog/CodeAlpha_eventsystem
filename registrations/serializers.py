from rest_framework import serializers

from .models import Registration


class RegistrationSerializer(serializers.ModelSerializer):
    event_title = serializers.CharField(source='event.title', read_only=True)
    event_date = serializers.DateField(source='event.event_date', read_only=True)

    class Meta:
        model = Registration
        fields = ('id', 'event', 'event_title', 'event_date', 'registration_date', 'status')
