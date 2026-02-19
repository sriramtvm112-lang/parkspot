from rest_framework import generics, status, filters
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework.pagination import PageNumberPagination
from django_filters.rest_framework import DjangoFilterBackend
from django.db.models import Q, Avg
from .models import ParkingSpot, ParkingImage, Review, ParkingAvailability
from .serializers import (ParkingSpotSerializer, ParkingSpotListSerializer, 
                          ParkingSpotCreateSerializer, ReviewSerializer,
                          ParkingImageSerializer, ParkingAvailabilitySerializer)

class StandardResultsSetPagination(PageNumberPagination):
    page_size = 12
    page_size_query_param = 'page_size'
    max_page_size = 50

class ParkingSpotListView(generics.ListAPIView):
    queryset = ParkingSpot.objects.filter(status='approved', is_active=True)
    serializer_class = ParkingSpotListSerializer
    permission_classes = [AllowAny]
    pagination_class = StandardResultsSetPagination
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['city', 'parking_type', 'is_paid', 'has_electric_charging']
    search_fields = ['name', 'address', 'city', 'description']
    ordering_fields = ['price_per_hour', 'rating', 'created_at', 'distance']
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by features
        has_cctv = self.request.query_params.get('has_cctv')
        has_security = self.request.query_params.get('has_security')
        is_24_7 = self.request.query_params.get('is_24_7')
        
        if has_cctv:
            queryset = queryset.filter(has_cctv=True)
        if has_security:
            queryset = queryset.filter(has_security=True)
        if is_24_7:
            queryset = queryset.filter(is_24_7=True)
        
        # Price range filter
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        
        if min_price:
            queryset = queryset.filter(price_per_hour__gte=min_price)
        if max_price:
            queryset = queryset.filter(price_per_hour__lte=max_price)
        
        return queryset

class ParkingSpotDetailView(generics.RetrieveAPIView):
    queryset = ParkingSpot.objects.filter(is_active=True)
    serializer_class = ParkingSpotSerializer
    permission_classes = [AllowAny]
    lookup_field = 'pk'

class ParkingSpotCreateView(generics.CreateAPIView):
    queryset = ParkingSpot.objects.all()
    serializer_class = ParkingSpotCreateSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        serializer.save(owner=self.request.user, status='approved', is_active=True)

class ParkingSpotUpdateView(generics.UpdateAPIView):
    queryset = ParkingSpot.objects.all()
    serializer_class = ParkingSpotCreateSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ParkingSpot.objects.filter(owner=self.request.user)

class ParkingSpotDeleteView(generics.DestroyAPIView):
    queryset = ParkingSpot.objects.all()
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ParkingSpot.objects.filter(owner=self.request.user)

class OwnerParkingSpotsView(generics.ListAPIView):
    serializer_class = ParkingSpotSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ParkingSpot.objects.filter(owner=self.request.user)

class ReviewCreateView(generics.CreateAPIView):
    queryset = Review.objects.all()
    serializer_class = ReviewSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        parking_id = self.kwargs.get('parking_id')
        parking = ParkingSpot.objects.get(id=parking_id)
        review = serializer.save(user=self.request.user, parking=parking)
        
        # Update parking rating
        avg_rating = Review.objects.filter(parking=parking).aggregate(Avg('rating'))['rating__avg']
        parking.rating = avg_rating or 0
        parking.total_reviews = Review.objects.filter(parking=parking).count()
        parking.save()

class ParkingImageUploadView(generics.CreateAPIView):
    queryset = ParkingImage.objects.all()
    serializer_class = ParkingImageSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        parking_id = self.kwargs.get('parking_id')
        parking = ParkingSpot.objects.get(id=parking_id, owner=self.request.user)
        serializer.save(parking=parking)

class NearbyParkingView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        lat = float(request.query_params.get('lat', 0))
        lng = float(request.query_params.get('lng', 0))
        radius = float(request.query_params.get('radius', 5))  # km
        
        # Simple bounding box query (not perfect but efficient)
        lat_range = radius / 111  # 1 degree = ~111 km
        lng_range = radius / (111 * abs(lat or 1))
        
        parkings = ParkingSpot.objects.filter(
            status='approved',
            is_active=True,
            latitude__gte=lat - lat_range,
            latitude__lte=lat + lat_range,
            longitude__gte=lng - lng_range,
            longitude__lte=lng + lng_range
        )[:20]
        
        serializer = ParkingSpotListSerializer(parkings, many=True)
        return Response(serializer.data)

class ParkingAvailabilityView(generics.ListCreateAPIView):
    serializer_class = ParkingAvailabilitySerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        parking_id = self.kwargs.get('parking_id')
        return ParkingAvailability.objects.filter(parking_id=parking_id)
    
    def perform_create(self, serializer):
        parking_id = self.kwargs.get('parking_id')
        parking = ParkingSpot.objects.get(id=parking_id, owner=self.request.user)
        serializer.save(parking=parking)

class ParkingSearchView(APIView):
    permission_classes = [AllowAny]
    
    def get(self, request):
        query = request.query_params.get('q', '')
        city = request.query_params.get('city', '')
        
        parkings = ParkingSpot.objects.filter(
            status='approved',
            is_active=True
        )
        
        if query:
            parkings = parkings.filter(
                Q(name__icontains=query) |
                Q(address__icontains=query) |
                Q(description__icontains=query)
            )
        
        if city:
            parkings = parkings.filter(city__iexact=city)
        
        serializer = ParkingSpotListSerializer(parkings[:20], many=True)
        return Response(serializer.data)
