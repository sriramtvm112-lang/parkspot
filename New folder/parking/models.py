from django.db import models
from django.conf import settings

class ParkingSpot(models.Model):
    PARKING_TYPES = [
        ('indoor', 'Indoor Parking'),
        ('outdoor', 'Outdoor Parking'),
        ('covered', 'Covered Parking'),
        ('underground', 'Underground Parking'),
        ('rooftop', 'Rooftop Parking'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending Approval'),
        ('approved', 'Approved'),
        ('rejected', 'Rejected'),
        ('inactive', 'Inactive'),
    ]
    
    owner = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='parking_spots')
    name = models.CharField(max_length=200)
    description = models.TextField()
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100, default='Tamil Nadu')
    country = models.CharField(max_length=100, default='India')
    pincode = models.CharField(max_length=10)
    
    # Location
    latitude = models.DecimalField(max_digits=10, decimal_places=8)
    longitude = models.DecimalField(max_digits=11, decimal_places=8)
    
    # Details
    parking_type = models.CharField(max_length=20, choices=PARKING_TYPES, default='outdoor')
    is_paid = models.BooleanField(default=True)
    price_per_hour = models.DecimalField(max_digits=10, decimal_places=2, default=0.00)
    price_per_day = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    capacity = models.PositiveIntegerField(default=1)
    
    # Features
    has_cctv = models.BooleanField(default=False)
    has_security = models.BooleanField(default=False)
    has_electric_charging = models.BooleanField(default=False)
    is_24_7 = models.BooleanField(default=False)
    has_handicap_access = models.BooleanField(default=False)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    is_active = models.BooleanField(default=True)
    
    # Images
    main_image = models.ImageField(upload_to='parking/')
    
    # Metadata
    rating = models.DecimalField(max_digits=3, decimal_places=2, default=0.00)
    total_reviews = models.PositiveIntegerField(default=0)
    total_bookings = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.city}"
    
    @property
    def google_maps_link(self):
        return f"https://www.google.com/maps?q={self.latitude},{self.longitude}"

class ParkingImage(models.Model):
    parking = models.ForeignKey(ParkingSpot, on_delete=models.CASCADE, related_name='images')
    image = models.ImageField(upload_to='parking/gallery/')
    caption = models.CharField(max_length=200, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Image for {self.parking.name}"

class ParkingAvailability(models.Model):
    parking = models.ForeignKey(ParkingSpot, on_delete=models.CASCADE, related_name='availabilities')
    date = models.DateField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    is_available = models.BooleanField(default=True)
    slots_available = models.PositiveIntegerField(default=1)
    
    class Meta:
        unique_together = ['parking', 'date', 'start_time', 'end_time']
        ordering = ['date', 'start_time']
    
    def __str__(self):
        return f"{self.parking.name} - {self.date} ({self.start_time} to {self.end_time})"

class Review(models.Model):
    parking = models.ForeignKey(ParkingSpot, on_delete=models.CASCADE, related_name='reviews')
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE)
    rating = models.PositiveSmallIntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ['parking', 'user']
        ordering = ['-created_at']
    
    def __str__(self):
        return f"Review by {self.user.email} for {self.parking.name}"
