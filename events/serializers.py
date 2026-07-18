from rest_framework import serializers

from .models import Event


class EventSerializer(serializers.ModelSerializer):
    available_seats = serializers.IntegerField(required=False, allow_null=True)

    class Meta:
        model = Event
        fields = '__all__'

    def validate(self, attrs):
        total_seats = attrs.get('total_seats')
        available_seats = attrs.get('available_seats')
        if total_seats is not None and available_seats is not None and available_seats > total_seats:
            raise serializers.ValidationError({'available_seats': 'Available seats cannot exceed total seats.'})
        if available_seats is None:
            attrs['available_seats'] = total_seats
        return attrs
