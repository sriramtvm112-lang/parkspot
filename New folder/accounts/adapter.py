from allauth.socialaccount.adapter import DefaultSocialAccountAdapter
from django.shortcuts import resolve_url


class CustomSocialAccountAdapter(DefaultSocialAccountAdapter):
    def get_login_redirect_url(self, request):
        """Return the URL to redirect to after successful social login"""
        # Redirect to dashboard after login
        return '/dashboard/'
    
    def get_connect_redirect_url(self, request, socialaccount):
        """Return the URL to redirect to after connecting a social account"""
        return '/dashboard/'
