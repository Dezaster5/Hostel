# booking/tasks.py
from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from .models import Booking

@shared_task
def send_confirmation_email(booking_id):
    """Отправка email-подтверждения бронирования."""
    try:
        booking = Booking.objects.get(id=booking_id)
    except Booking.DoesNotExist:
        return "Booking not found"
    subject = "Booking Confirmation"
    message = (
        f"Dear {booking.guest_name},\n\n"
        f"Your booking for room '{booking.room.name}' at {booking.room.hotel.name} from {booking.check_in} to {booking.check_out} "
        f"has been confirmed!\n\n"
        f"Total amount paid: {booking.total_price} USD.\n"
        f"Thank you for choosing our hotel.\n\n"
        "Best regards,\nHotel Complex Team"
    )
    recipient_list = [booking.guest_email]
    # Отправляем письмо (будет выведено в консоль, если настроен EMAIL_BACKEND = console)
    send_mail(subject, message, settings.DEFAULT_FROM_EMAIL, recipient_list, fail_silently=True)
    return "Email sent"
