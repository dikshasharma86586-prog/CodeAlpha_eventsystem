from django.urls import path

from .views import CancelRegistrationView, EventRegistrationsView, MyRegistrationsView, RegisterEventView

urlpatterns = [
    path('register-event/', RegisterEventView.as_view(), name='register-event'),
    path('my-registrations/', MyRegistrationsView.as_view(), name='my-registrations'),
    path('cancel-registration/<int:registration_id>/', CancelRegistrationView.as_view(), name='cancel-registration'),
    path('event-registrations/<int:event_id>/', EventRegistrationsView.as_view(), name='event-registrations'),
]
