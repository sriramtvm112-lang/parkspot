from django.urls import path, include
from .views import (
    ExcelImportView,
    ExcelExportView,
    SampleExcelDownloadView,
    ParkingLocationsAPIView,
)

urlpatterns = [
    path('auth/', include('accounts.urls')),
    path('parking/', include('parking.urls')),
    path('bookings/', include('bookings.urls')),
    path('chatbot/', include('chatbot.urls')),
    path('parking-locations/', ParkingLocationsAPIView.as_view(), name='parking-locations'),
    path('admin/excel-import/', ExcelImportView.as_view(), name='excel-import'),
    path('admin/excel-export/', ExcelExportView.as_view(), name='excel-export'),
    path('admin/sample-excel/', SampleExcelDownloadView.as_view(), name='sample-excel'),
]
