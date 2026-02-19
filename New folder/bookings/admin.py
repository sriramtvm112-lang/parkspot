from django.contrib import admin
from .models import Booking, BookingNotification

@admin.register(Booking)
class BookingAdmin(admin.ModelAdmin):
    list_display = ['booking_code', 'user', 'parking', 'status', 'payment_status', 'total_amount', 'created_at']
    list_filter = ['status', 'payment_status', 'vehicle_type', 'created_at']
    search_fields = ['booking_code', 'user__email', 'parking__name', 'vehicle_number']
    date_hierarchy = 'created_at'

@admin.register(BookingNotification)
class BookingNotificationAdmin(admin.ModelAdmin):
    list_display = ['user', 'title', 'is_read', 'created_at']
    list_filter = ['is_read', 'created_at']
