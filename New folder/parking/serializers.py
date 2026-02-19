from rest_framework import serializers
from .models import ParkingSpot, ParkingImage, Review, ParkingAvailability

class ParkingImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingImage
        fields = ['id', 'image', 'caption', 'uploaded_at']

class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.username', read_only=True)
    user_image = serializers.ImageField(source='user.profile_image', read_only=True)
    
    class Meta:
        model = Review
        fields = ['id', 'user', 'user_name', 'user_image', 'rating', 'comment', 'created_at']
        read_only_fields = ['user']

class ParkingAvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingAvailability
        fields = ['id', 'date', 'start_time', 'end_time', 'is_available', 'slots_available']

class ParkingSpotSerializer(serializers.ModelSerializer):
    images = ParkingImageSerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    google_maps_link = serializers.CharField(read_only=True)
    average_rating = serializers.DecimalField(source='rating', max_digits=3, decimal_places=2, read_only=True)
    
    class Meta:
        model = ParkingSpot
        fields = ['id', 'name', 'description', 'address', 'city', 'state', 'pincode',
                  'latitude', 'longitude', 'google_maps_link', 'parking_type', 'is_paid',
                  'price_per_hour', 'price_per_day', 'capacity', 'has_cctv', 'has_security',
                  'has_electric_charging', 'is_24_7', 'has_handicap_access', 'status',
                  'is_active', 'main_image', 'images', 'rating', 'total_reviews', 'total_bookings',
                  'owner', 'owner_name', 'reviews', 'average_rating', 'created_at', 'updated_at']
        read_only_fields = ['owner', 'rating', 'total_reviews', 'total_bookings', 'status']

class ParkingSpotListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views"""
    owner_name = serializers.CharField(source='owner.username', read_only=True)
    distance = serializers.SerializerMethodField()
    
    class Meta:
        model = ParkingSpot
        fields = ['id', 'name', 'address', 'city', 'latitude', 'longitude', 
                  'parking_type', 'is_paid', 'price_per_hour', 'capacity', 'main_image', 
                  'rating', 'owner_name', 'distance', 'is_active']
    
    def get_distance(self, obj):
        return None  # Will be calculated dynamically

class ParkingSpotCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ParkingSpot
        fields = ['name', 'description', 'address', 'city', 'state', 'pincode',
                  'latitude', 'longitude', 'parking_type', 'is_paid',
                  'price_per_hour', 'price_per_day', 'capacity', 'has_cctv', 
                  'has_security', 'has_electric_charging', 'is_24_7', 
                  'has_handicap_access', 'main_image']
