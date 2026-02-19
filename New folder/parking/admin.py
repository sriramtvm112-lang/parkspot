from django.contrib import admin
from .models import ParkingSpot, ParkingImage, Review, ParkingAvailability

@admin.register(ParkingSpot)
class ParkingSpotAdmin(admin.ModelAdmin):
    list_display = ['name', 'city', 'owner', 'parking_type', 'is_paid', 'price_per_hour', 'status', 'is_active']
    list_filter = ['status', 'parking_type', 'is_paid', 'city', 'has_electric_charging']
    search_fields = ['name', 'address', 'city', 'owner__email']
    actions = ['approve_parking', 'reject_parking']
    
    def approve_parking(self, request, queryset):
        queryset.update(status='approved')
    approve_parking.short_description = "Approve selected parking spots"
    
    def reject_parking(self, request, queryset):
        queryset.update(status='rejected')
    reject_parking.short_description = "Reject selected parking spots"

@admin.register(ParkingImage)
class ParkingImageAdmin(admin.ModelAdmin):
    list_display = ['parking', 'caption', 'uploaded_at']

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ['parking', 'user', 'rating', 'created_at']
    list_filter = ['rating', 'created_at']

@admin.register(ParkingAvailability)
class ParkingAvailabilityAdmin(admin.ModelAdmin):
    list_display = ['parking', 'date', 'start_time', 'end_time', 'is_available']
    list_filter = ['is_available', 'date']
