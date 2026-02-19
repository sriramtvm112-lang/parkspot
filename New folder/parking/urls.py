from django.urls import path
from .views import (
    ParkingSpotListView, ParkingSpotDetailView, ParkingSpotCreateView,
    ParkingSpotUpdateView, ParkingSpotDeleteView, OwnerParkingSpotsView,
    ReviewCreateView, ParkingImageUploadView, NearbyParkingView,
    ParkingAvailabilityView, ParkingSearchView
)

urlpatterns = [
    path('spots/', ParkingSpotListView.as_view(), name='parking-list'),
    path('spots/search/', ParkingSearchView.as_view(), name='parking-search'),
    path('spots/nearby/', NearbyParkingView.as_view(), name='parking-nearby'),
    path('spots/<int:pk>/', ParkingSpotDetailView.as_view(), name='parking-detail'),
    path('spots/create/', ParkingSpotCreateView.as_view(), name='parking-create'),
    path('spots/<int:pk>/update/', ParkingSpotUpdateView.as_view(), name='parking-update'),
    path('spots/<int:pk>/delete/', ParkingSpotDeleteView.as_view(), name='parking-delete'),
    path('my-spots/', OwnerParkingSpotsView.as_view(), name='owner-parking'),
    path('spots/<int:parking_id>/reviews/', ReviewCreateView.as_view(), name='create-review'),
    path('spots/<int:parking_id>/images/', ParkingImageUploadView.as_view(), name='upload-image'),
    path('spots/<int:parking_id>/availability/', ParkingAvailabilityView.as_view(), name='parking-availability'),
]
