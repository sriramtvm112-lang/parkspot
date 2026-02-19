from rest_framework import serializers
from decimal import Decimal, ROUND_HALF_UP
from .models import Booking, BookingNotification
from parking.serializers import ParkingSpotListSerializer

class BookingSerializer(serializers.ModelSerializer):
    parking_details = ParkingSpotListSerializer(source='parking', read_only=True)
    user_name = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Booking
        fields = ['id', 'user', 'user_name', 'parking', 'parking_details', 'start_time', 'end_time',
                  'vehicle_number', 'vehicle_type', 'total_hours', 'hourly_rate', 'total_amount',
                  'status', 'payment_status', 'booking_code', 'notes', 'checked_in', 'checked_in_at',
                  'checked_out', 'checked_out_at', 'created_at', 'updated_at']
        read_only_fields = ['user', 'total_amount', 'booking_code', 'status', 'payment_status']

class BookingCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Booking
        fields = [
            'id', 'parking', 'start_time', 'end_time', 'vehicle_number',
            'vehicle_type', 'notes', 'status', 'payment_status', 'total_amount'
        ]
        read_only_fields = ['id', 'status', 'payment_status', 'total_amount']
    
    def create(self, validated_data):
        parking = validated_data['parking']
        start_time = validated_data['start_time']
        end_time = validated_data['end_time']

        if end_time <= start_time:
            raise serializers.ValidationError("End time must be after start time.")

        # Calculate total hours as Decimal
        duration = end_time - start_time
        total_hours = (Decimal(duration.total_seconds()) / Decimal('3600')).quantize(
            Decimal('0.01'),
            rounding=ROUND_HALF_UP
        )

        # Calculate total amount using Decimal math
        hourly_rate = parking.price_per_hour or Decimal('0.00')
        total_amount = (total_hours * hourly_rate).quantize(
            Decimal('0.01'),
            rounding=ROUND_HALF_UP
        )
        
        booking = Booking.objects.create(
            user=self.context['request'].user,
            parking=parking,
            start_time=start_time,
            end_time=end_time,
            vehicle_number=validated_data.get('vehicle_number', ''),
            vehicle_type=validated_data.get('vehicle_type', 'car'),
            notes=validated_data.get('notes', ''),
            total_hours=total_hours,
            hourly_rate=hourly_rate,
            total_amount=total_amount
        )
        return booking

class BookingNotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = BookingNotification
        fields = ['id', 'title', 'message', 'is_read', 'created_at', 'booking']
