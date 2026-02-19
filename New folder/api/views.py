from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated, IsAdminUser, AllowAny
from django.core.files.storage import default_storage
from django.utils import timezone
from parking.models import ParkingSpot, ParkingAvailability
from .excel_import import import_parking_data_from_excel, export_parking_data_to_excel

class ExcelImportView(APIView):
    permission_classes = [IsAdminUser]
    
    def post(self, request):
        if 'file' not in request.FILES:
            return Response({'error': 'No file provided'}, status=status.HTTP_400_BAD_REQUEST)
        
        file = request.FILES['file']
        
        # Save file temporarily
        file_path = default_storage.save(f'temp/{file.name}', file)
        full_path = default_storage.path(file_path)
        
        # Import data
        result = import_parking_data_from_excel(full_path, request.user)
        
        # Clean up
        default_storage.delete(file_path)
        
        if result['success']:
            return Response({
                'message': 'Import completed successfully',
                'created': result['created'],
                'updated': result['updated'],
                'total': result['total'],
                'errors': result['errors']
            })
        else:
            return Response({'error': result['error']}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ExcelExportView(APIView):
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        output_path = 'parking_data_export.xlsx'
        result = export_parking_data_to_excel(output_path)
        
        if result['success']:
            # Return file for download
            with open(output_path, 'rb') as f:
                from django.http import FileResponse
                response = FileResponse(f, as_attachment=True, filename='parkspotshare_data.xlsx')
                return response
        else:
            return Response({'error': result['error']}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class SampleExcelDownloadView(APIView):
    permission_classes = [IsAdminUser]
    
    def get(self, request):
        """Download a sample Excel template for data import"""
        import pandas as pd
        
        sample_data = {
            'Parking Name': ['Sample Parking', 'City Center Parking'],
            'Address': ['123 Main Street', '456 Market Road'],
            'City': ['Chennai', 'Coimbatore'],
            'State': ['Tamil Nadu', 'Tamil Nadu'],
            'Pincode': ['600001', '641001'],
            'Latitude': [13.0827, 11.0168],
            'Longitude': [80.2707, 76.9558],
            'Type': ['indoor', 'outdoor'],
            'Free/Paid': ['Paid', 'Paid'],
            'Price/Hour': [50.00, 30.00],
            'Capacity': [20, 15],
            'CCTV': ['Yes', 'Yes'],
            'Security': ['Yes', 'No'],
            'EV Charging': ['Yes', 'No'],
            '24/7': ['Yes', 'No'],
            'Description': ['Premium parking with security', 'Affordable city parking'],
        }
        
        df = pd.DataFrame(sample_data)
        
        from io import BytesIO
        output = BytesIO()
        df.to_excel(output, index=False, engine='openpyxl')
        output.seek(0)
        
        from django.http import FileResponse
        response = FileResponse(output, as_attachment=True, filename='sample_parking_template.xlsx')
        return response


class ParkingLocationsAPIView(APIView):
    """
    Lightweight endpoint for map rendering and live slot updates.
    """
    permission_classes = [AllowAny]

    def get(self, request):
        spots = list(
            ParkingSpot.objects.filter(status='approved', is_active=True)
            .only('id', 'name', 'city', 'latitude', 'longitude', 'price_per_hour', 'capacity')
            .order_by('city', 'name')
        )

        if not spots:
            return Response([])

        today = timezone.localdate()
        spot_ids = [spot.id for spot in spots]
        today_availability = (
            ParkingAvailability.objects.filter(parking_id__in=spot_ids, date=today)
            .only('parking_id', 'is_available', 'slots_available', 'start_time')
            .order_by('parking_id', 'start_time')
        )

        availability_map = {}
        for row in today_availability:
            availability_map.setdefault(row.parking_id, row)

        payload = []
        for spot in spots:
            availability = availability_map.get(spot.id)
            if availability:
                available_slots = int(availability.slots_available if availability.is_available else 0)
            else:
                available_slots = int(spot.capacity or 0)

            available_slots = max(0, min(available_slots, int(spot.capacity or 0)))

            payload.append(
                {
                    "id": spot.id,
                    "name": spot.name,
                    "city": spot.city,
                    "lat": float(spot.latitude),
                    "lng": float(spot.longitude),
                    "price": float(spot.price_per_hour or 0),
                    "available_slots": available_slots,
                }
            )

        return Response(payload)
