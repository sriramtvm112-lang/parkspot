from django.urls import path
from .views import (
    index, login_view, register_view, parking_search, parking_map, parking_detail,
    owner_dashboard, user_dashboard, add_parking, booking_history,
    AboutView, ContactView, dashboard_view
)

urlpatterns = [
    path('', index, name='home'),
    path('login/', login_view, name='login'),
    path('register/', register_view, name='register'),
    path('search/', parking_search, name='parking-search'),
    path('parking-map/', parking_map, name='parking-map'),
    path('parking/<int:pk>/', parking_detail, name='parking-detail'),
    path('dashboard/', dashboard_view, name='dashboard'),
    path('owner/dashboard/', owner_dashboard, name='owner-dashboard'),
    path('user/dashboard/', user_dashboard, name='user-dashboard'),
    path('owner/add-parking/', add_parking, name='add-parking'),
    path('bookings/history/', booking_history, name='booking-history'),
    path('about/', AboutView.as_view(), name='about'),
    path('contact/', ContactView.as_view(), name='contact'),
]
