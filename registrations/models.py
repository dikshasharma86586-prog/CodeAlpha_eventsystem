from django.contrib.auth.models import User
from django.db import models

from events.models import Event


class Registration(models.Model):
    STATUS_CHOICES = [
        ('Registered', 'Registered'),
        ('Cancelled', 'Cancelled'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='registrations')
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='registrations')
    registration_date = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Registered')

    class Meta:
        unique_together = ('user', 'event')

    def __str__(self):
        return f'{self.user.username} -> {self.event.title}'
