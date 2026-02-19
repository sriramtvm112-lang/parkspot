from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    USER_ROLES = [
        ('user', 'Regular User'),
        ('owner', 'Parking Owner'),
        ('admin', 'Administrator'),
    ]
    
    email = models.EmailField(unique=True)
    role = models.CharField(max_length=10, choices=USER_ROLES, default='user')
    phone = models.CharField(max_length=15, blank=True)
    profile_image = models.ImageField(upload_to='profiles/', blank=True, null=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Social auth fields
    google_id = models.CharField(max_length=100, blank=True)
    github_id = models.CharField(max_length=100, blank=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    def __str__(self):
        return self.email
    
    @property
    def is_owner(self):
        return self.role == 'owner'
    
    @property
    def is_admin_user(self):
        return self.role == 'admin'

class UserProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    address = models.TextField(blank=True)
    city = models.CharField(max_length=100, blank=True)
    state = models.CharField(max_length=100, blank=True)
    country = models.CharField(max_length=100, blank=True, default='India')
    pincode = models.CharField(max_length=10, blank=True)
    preferred_language = models.CharField(max_length=10, default='en')
    dark_mode = models.BooleanField(default=True)
    
    def __str__(self):
        return f"{self.user.email} Profile"
