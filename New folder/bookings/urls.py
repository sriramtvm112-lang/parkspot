from django.urls import path
from .views import (
    BookingListView, BookingDetailView, BookingCreateView, BookingCancelView,
    BookingNotificationListView, MarkNotificationReadView, OwnerBookingsView,
    CheckInView, CheckOutView, upi_payment_page, confirm_upi_payment
)

urlpatterns = [
    path('', BookingListView.as_view(), name='booking-list'),
    path('create/', BookingCreateView.as_view(), name='booking-create'),
    path('<int:pk>/upi-payment/', upi_payment_page, name='upi-payment'),
    path('<int:pk>/upi-payment/confirm/', confirm_upi_payment, name='confirm-upi-payment'),
    path('<int:pk>/', BookingDetailView.as_view(), name='booking-detail'),
    path('<int:pk>/cancel/', BookingCancelView.as_view(), name='booking-cancel'),
    path('<int:pk>/checkin/', CheckInView.as_view(), name='booking-checkin'),
    path('<int:pk>/checkout/', CheckOutView.as_view(), name='booking-checkout'),
    path('notifications/', BookingNotificationListView.as_view(), name='notifications'),
    path('notifications/<int:pk>/read/', MarkNotificationReadView.as_view(), name='mark-read'),
    path('owner/', OwnerBookingsView.as_view(), name='owner-bookings'),
]
