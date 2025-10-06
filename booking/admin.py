from django.contrib import admin
from .models import Hotel, Room, Booking

# Register your models here to make them visible in the admin interface.

@admin.register(Hotel)
class HotelAdmin(admin.ModelAdmin):
    list_display = ('name', 'address')
    search_fields = ('name',)

@admin.register(Room)
class RoomAdmin(admin.ModelAdmin):
    list_display = ('name', 'hotel', 'capacity', 'price_per_night')
    list_filter = ('hotel', 'capacity')
    search_fields = ('name', 'hotel__name')

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'room', 'check_in', 'check_out', 'status', 'total_price', 'created_at')
    list_filter = ('status', 'room__hotel', 'check_in')
    search_fields = ('user__username', 'user__email', 'room__name', 'id')
    # Make user field read-only if it's set automatically
    readonly_fields = ('created_at', 'stripe_session_id', 'total_price') 
    # Optionally make 'user' read-only after creation if needed
    # def get_readonly_fields(self, request, obj=None):
    #     if obj: # editing an existing object
    #         return self.readonly_fields + ('user', 'room',)
    #     return self.readonly_fields

# If accounts app needs admin customization, create accounts/admin.py
# from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
# from django.contrib.auth.models import User
# 
# class UserAdmin(BaseUserAdmin):
#     # Add customizations here if needed
#     list_display = ('username', 'email', 'first_name', 'last_name', 'is_staff', 'is_active')
#     # Customize list_filter, search_fields, etc.
# 
# admin.site.unregister(User) # Unregister default
# admin.site.register(User, UserAdmin) # Register custom
