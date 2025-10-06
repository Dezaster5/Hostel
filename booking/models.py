# booking/models.py
from django.db import models
from django.conf import settings

class Hotel(models.Model):
    name = models.CharField("Название отеля", max_length=100)
    address = models.CharField("Адрес", max_length=250, blank=True)

    def __str__(self):
        return self.name

class Room(models.Model):
    hotel = models.ForeignKey(Hotel, related_name='rooms', on_delete=models.CASCADE)
    name = models.CharField("Название номера", max_length=50)
    capacity = models.IntegerField("Вместимость", default=2)
    price_per_night = models.DecimalField("Цена за ночь", max_digits=8, decimal_places=2)

    def __str__(self):
        return f"{self.name} ({self.hotel.name})"

class Booking(models.Model):
    STATUS_CHOICES = [
        ("PENDING", "Pending"),
        ("CONFIRMED", "Confirmed"),
        ("CANCELLED", "Cancelled"),
    ]
    room = models.ForeignKey(Room, on_delete=models.PROTECT)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, null=True, blank=True, related_name='bookings')
    check_in = models.DateField("Дата заезда")
    check_out = models.DateField("Дата выезда")
    status = models.CharField("Статус", max_length=10, choices=STATUS_CHOICES, default="PENDING")
    total_price = models.DecimalField("Сумма оплаты", max_digits=10, decimal_places=2, null=True, blank=True)
    stripe_session_id = models.CharField("ID сессии Stripe", max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        guest_identifier = self.user.username if self.user else f"{self.guest_name} (Legacy)"
        return f"Booking #{self.id} - {self.room} ({guest_identifier})"
