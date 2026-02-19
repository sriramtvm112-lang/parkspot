from django.urls import path
from .views import RegisterView, LoginView, LogoutView, UserProfileView, CurrentUserView, SocialAuthCallbackView

urlpatterns = [
    path('register/', RegisterView.as_view(), name='register'),
    path('login/', LoginView.as_view(), name='login'),
    path('logout/', LogoutView.as_view(), name='logout'),
    path('profile/', UserProfileView.as_view(), name='profile'),
    path('me/', CurrentUserView.as_view(), name='current-user'),
    path('social/callback/', SocialAuthCallbackView.as_view(), name='social-callback'),
]
