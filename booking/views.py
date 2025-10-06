# booking/views.py
from django.shortcuts import render, get_object_or_404
from django.conf import settings
from django.views.decorators.csrf import csrf_exempt
from rest_framework import viewsets, status, generics, permissions, serializers
from rest_framework.views import APIView
from rest_framework.response import Response
from .models import Hotel, Room, Booking
from .serializers import HotelSerializer, RoomSerializer, BookingSerializer
import stripe
from django.views.generic import TemplateView # Import TemplateView

# Инициализируем ключ API Stripe
stripe.api_key = settings.STRIPE_SECRET_KEY

# ViewSet для чтения отелей (список и детально)
class HotelViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Hotel.objects.all().prefetch_related('rooms')
    serializer_class = HotelSerializer

class RoomViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Room.objects.all().select_related('hotel')
    serializer_class = RoomSerializer

# Представление для создания бронирования и Stripe Checkout
class CreateBookingView(APIView):
    def post(self, request):
        # Ensure user is authenticated to create a booking
        if not request.user.is_authenticated:
            return Response({"detail": "Authentication required."}, status=status.HTTP_401_UNAUTHORIZED)
        
        # Modify serializer to accept only room_id, check_in, check_out
        # We get user info from request.user
        # Make a simplified serializer for creation or pass context?
        # For now, let's assume data contains room_id, check_in, check_out
        raw_data = request.data
        room_id = raw_data.get('room_id')
        check_in_str = raw_data.get('check_in')
        check_out_str = raw_data.get('check_out')
        
        # Basic validation (more robust needed)
        if not all([room_id, check_in_str, check_out_str]):
             return Response({"error": "Missing required fields (room_id, check_in, check_out)."}, status=status.HTTP_400_BAD_REQUEST)
             
        try:
            room = Room.objects.get(pk=room_id)
            check_in = serializers.DateField().to_internal_value(check_in_str)
            check_out = serializers.DateField().to_internal_value(check_out_str)
        except Room.DoesNotExist:
            return Response({"error": "Invalid room ID."}, status=status.HTTP_400_BAD_REQUEST)
        except Exception as e: # Catch date parsing errors
            return Response({"error": f"Invalid data format: {e}"}, status=status.HTTP_400_BAD_REQUEST)

        guest_name = request.user.get_full_name() or request.user.username
        guest_email = request.user.email

        # ... rest of the logic (calculating price, creating booking, Stripe)
        # Make sure to save the booking with `user=request.user`
        nights = (check_out - check_in).days
        if nights < 1:
            return Response({"error": "Check-out date must be after check-in date."}, status=status.HTTP_400_BAD_REQUEST)
        total_price = room.price_per_night * nights
        
        booking = Booking.objects.create(
            room=room,
            user=request.user, # Associate with logged-in user
            check_in=check_in,
            check_out=check_out,
            status="PENDING",
            total_price=total_price,
            # Store user details at time of booking? Or rely on user link?
            # guest_name=guest_name, # Decide if needed
            # guest_email=guest_email  # Decide if needed
        )
        # ... Stripe logic ...
        # Ensure stripe logic uses request.user.email
        try:
            checkout_session = stripe.checkout.Session.create(
                payment_method_types=['card'],
                line_items=[{
                    'price_data': {
                        'currency': 'usd',
                        'product_data': {
                            'name': f'Booking Room {room.name} ({room.hotel.name})',
                        },
                        'unit_amount': int(total_price * 100),  # сумма в центах
                    },
                    'quantity': 1,
                }],
                mode='payment',
                customer_email=request.user.email, # Use authenticated user's email
                success_url=request.build_absolute_uri(f'/success?session_id={{CHECKOUT_SESSION_ID}}&booking_id={booking.id}'), # Pass booking ID too
                cancel_url=request.build_absolute_uri('/?cancelled=1')
            )
        except Exception as e:
            booking.delete() 
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
        
        booking.stripe_session_id = checkout_session.id
        booking.save()
        return Response({"sessionId": checkout_session.id}, status=status.HTTP_201_CREATED)

# View to list bookings for the currently authenticated user
class MyBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Filter bookings by the logged-in user
        user = self.request.user
        return Booking.objects.filter(user=user).select_related('user', 'room', 'room__hotel').order_by('-created_at')

# View to list all bookings (for staff/admin users)
class AllBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [permissions.IsAdminUser] # Only staff/admins
    queryset = Booking.objects.all().select_related('user', 'room', 'room__hotel').order_by('-created_at')

# Serve the main Vue app index.html
class FrontendAppView(TemplateView):
    template_name = 'index.html' # Relative to template DIRS

    # Optional: To pass context like CSRF token if needed by Vue for non-api POSTs
    # def get_context_data(self, **kwargs):
    #     context = super().get_context_data(**kwargs)
    #     # context['csrf_token'] = get_token(self.request)
    #     return context

# Страница успеха после оплаты Stripe
def success(request):
    session_id = request.GET.get('session_id')
    booking_id = request.GET.get('booking_id') # Get booking_id if passed
    
    booking = None
    if booking_id:
         booking = get_object_or_404(Booking, id=booking_id)
    elif session_id: # Fallback to session_id if booking_id not present
        booking = get_object_or_404(Booking, stripe_session_id=session_id)
        
    if not booking:
         return render(request, "success.html", {"success": False, "error": "Booking not found."}) 

    # Retrieve session_id from booking if needed
    session_id = booking.stripe_session_id 
    
    # ... rest of existing Stripe verification logic ...
    try:
        session = stripe.checkout.Session.retrieve(session_id)
    except Exception:
        session = None
    payment_success = session and session.payment_status == "paid"
    if payment_success and booking.status != "CONFIRMED": # Avoid re-confirming
        booking.status = "CONFIRMED"
        booking.save()
        try:
            from .tasks import send_confirmation_email
            send_confirmation_email.delay(booking.id)
        except Exception as e:
            print("Celery task not sent:", e)
    
    return render(request, "success.html", {"success": payment_success, "booking": booking})
