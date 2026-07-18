from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from events.models import Event
from .models import Registration
from .serializers import RegistrationSerializer


class RegisterEventView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, *args, **kwargs):
        event_id = request.data.get('event_id')
        if not event_id:
            return Response({'error': 'event_id is required.'}, status=status.HTTP_400_BAD_REQUEST)

        event = get_object_or_404(Event, id=event_id)
        if event.available_seats <= 0:
            return Response({'error': 'This event is fully booked.'}, status=status.HTTP_400_BAD_REQUEST)
        if event.registration_deadline < timezone.now():
            return Response({'error': 'Registration deadline has passed.'}, status=status.HTTP_400_BAD_REQUEST)
        registration = Registration.objects.filter(user=request.user, event=event).first()
        if registration:
            return Response({'error': 'You are already registered for this event.'}, status=status.HTTP_400_BAD_REQUEST)

        registration = Registration.objects.create(user=request.user, event=event)
        event.available_seats -= 1
        event.save(update_fields=['available_seats'])
        return Response({'message': 'Registration Successful'}, status=status.HTTP_201_CREATED)


class MyRegistrationsView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        registrations = Registration.objects.filter(user=request.user, status='Registered').order_by('-registration_date')
        serializer = RegistrationSerializer(registrations, many=True)
        return Response(serializer.data)


class CancelRegistrationView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def delete(self, request, registration_id, *args, **kwargs):
        registration = get_object_or_404(Registration, id=registration_id, user=request.user)
        if registration.status == 'Cancelled':
            return Response({'error': 'Registration is already cancelled.'}, status=status.HTTP_400_BAD_REQUEST)
        registration.status = 'Cancelled'
        registration.save(update_fields=['status'])
        registration.event.available_seats += 1
        registration.event.save(update_fields=['available_seats'])
        return Response({'message': 'Registration cancelled successfully'}, status=status.HTTP_200_OK)


class EventRegistrationsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request, event_id, *args, **kwargs):
        event = get_object_or_404(Event, id=event_id)
        registrations = Registration.objects.filter(event=event).order_by('-registration_date')
        serializer = RegistrationSerializer(registrations, many=True)
        return Response(serializer.data)
