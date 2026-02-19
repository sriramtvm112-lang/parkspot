from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import UserProfile

User = get_user_model()

class UserSerializer(serializers.ModelSerializer):
    profile_image = serializers.ImageField(max_length=None, use_url=True, allow_null=True, required=False)
    
    class Meta:
        model = User
        fields = ['id', 'email', 'username', 'first_name', 'last_name', 'role', 
                  'phone', 'profile_image', 'is_verified', 'created_at']
        read_only_fields = ['id', 'created_at', 'is_verified']

class UserProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)
    first_name = serializers.CharField(source='user.first_name', required=False, allow_blank=True)
    last_name = serializers.CharField(source='user.last_name', required=False, allow_blank=True)
    phone = serializers.CharField(source='user.phone', required=False, allow_blank=True)
    profile_image = serializers.ImageField(source='user.profile_image', required=False, allow_null=True)
    
    class Meta:
        model = UserProfile
        fields = [
            'id', 'user', 'address', 'city', 'state', 'country', 'pincode',
            'preferred_language', 'dark_mode', 'first_name', 'last_name', 'phone', 'profile_image'
        ]

    def update(self, instance, validated_data):
        user_data = validated_data.pop('user', {})

        if user_data:
            user = instance.user
            for field, value in user_data.items():
                setattr(user, field, value)
            user.save()

        return super().update(instance, validated_data)

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, required=False)
    
    class Meta:
        model = User
        fields = ['email', 'username', 'password', 'password_confirm', 'role', 'first_name', 'last_name']
    
    def validate(self, data):
        # Generate username from email if not provided
        if not data.get('username'):
            data['username'] = data['email'].split('@')[0]
        
        # Make first_name and last_name optional
        if not data.get('first_name'):
            data['first_name'] = ''
        if not data.get('last_name'):
            data['last_name'] = ''
        
        # Only validate passwords if password_confirm is provided
        if data.get('password_confirm') and data['password'] != data['password_confirm']:
            raise serializers.ValidationError("Passwords don't match")
        return data
    
    def create(self, validated_data):
        validated_data.pop('password_confirm', None)
        
        # Generate username from email if not provided
        if not validated_data.get('username'):
            validated_data['username'] = validated_data['email'].split('@')[0]
        
        # Make first_name and last_name optional
        if not validated_data.get('first_name'):
            validated_data['first_name'] = ''
        if not validated_data.get('last_name'):
            validated_data['last_name'] = ''
        
        user = User.objects.create_user(**validated_data)
        UserProfile.objects.create(user=user)
        return user

class LoginSerializer(serializers.Serializer):
    email = serializers.EmailField()
    password = serializers.CharField()
