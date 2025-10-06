# booking/urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import HotelViewSet, RoomViewSet, CreateBookingView, MyBookingsView, AllBookingsView

router = DefaultRouter()
router.register(r'hotels', HotelViewSet, basename='hotels')
router.register(r'rooms', RoomViewSet, basename='rooms')

urlpatterns = [
    # REST API routes
    path('', include(router.urls)),
    path('bookings/create/', CreateBookingView.as_view(), name='create-booking'),
    path('bookings/my/', MyBookingsView.as_view(), name='my-bookings'),
    path('bookings/all/', AllBookingsView.as_view(), name='all-bookings'),
]
