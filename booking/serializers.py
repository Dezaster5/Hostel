# booking/serializers.py
from rest_framework import serializers
from .models import Hotel, Room, Booking
from django.contrib.auth.models import User # Assuming standard User model

class RoomSerializer(serializers.ModelSerializer):
    hotel_name = serializers.ReadOnlyField(source='hotel.name')
    class Meta:
        model = Room
        fields = ['id', 'hotel', 'hotel_name', 'name', 'capacity', 'price_per_night']

class HotelSerializer(serializers.ModelSerializer):
    # Включаем связанные комнаты (read-only) для детального просмотра отеля
    rooms = RoomSerializer(many=True, read_only=True)
    class Meta:
        model = Hotel
        fields = ['id', 'name', 'address', 'rooms']

# Serializer for displaying User information within Booking
class BookingUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name')

# Updated Booking Serializer
class BookingSerializer(serializers.ModelSerializer):
    user = BookingUserSerializer(read_only=True) # Display nested user info
    room = RoomSerializer(read_only=True) # Display nested room info
    # Add room_id for writing if needed, or handle room selection in view
    room_id = serializers.PrimaryKeyRelatedField(
        queryset=Room.objects.all(), source='room', write_only=True, required=False
    )

    class Meta:
        model = Booking
        # Removed guest_name, guest_email, added user, room_id (for write)
        fields = ['id', 'user', 'room', 'room_id', 'check_in', 'check_out', 'status', 'total_price', 'stripe_session_id', 'created_at']
        read_only_fields = ['id', 'user', 'status', 'total_price', 'stripe_session_id', 'created_at']

    # Automatically associate booking with the logged-in user during creation
    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
