# hotel_system/urls.py
from django.contrib import admin
from django.urls import path, include, re_path
from booking.views import FrontendAppView, success as booking_success_view
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/accounts/', include('accounts.urls')),
    path('api/', include('booking.urls')),
    path('success', booking_success_view, name='payment-success'),
    re_path(r'^.*$', FrontendAppView.as_view(), name='frontend'),
]