"""
Excel Data Import Utility for ParkSpotShare
"""
import pandas as pd
from django.contrib.auth import get_user_model
from parking.models import ParkingSpot

User = get_user_model()

def import_parking_data_from_excel(file_path, admin_user=None):
    """
    Import parking data from Excel file
    Expected columns: Parking Name, Address, City, State, Pincode, 
                      Latitude, Longitude, Type, Free/Paid, Price/Hour, 
                      Capacity, CCTV, Security, EV Charging, 24/7, Description
    """
    try:
        df = pd.read_excel(file_path)
        
        # Normalize column names
        column_mapping = {
            'Parking Name': 'name',
            'Name': 'name',
            'Address': 'address',
            'City': 'city',
            'State': 'state',
            'Pincode': 'pincode',
            'Latitude': 'latitude',
            'Longitude': 'longitude',
            'Type': 'parking_type',
            'Parking Type': 'parking_type',
            'Free/Paid': 'is_paid',
            'Price/Hour': 'price_per_hour',
            'Hourly Rate': 'price_per_hour',
            'Capacity': 'capacity',
            'CCTV': 'has_cctv',
            'Security': 'has_security',
            'EV Charging': 'has_electric_charging',
            'Electric Charging': 'has_electric_charging',
            '24/7': 'is_24_7',
            'Description': 'description',
        }
        
        # Rename columns if they exist
        for old_col, new_col in column_mapping.items():
            if old_col in df.columns:
                df.rename(columns={old_col: new_col}, inplace=True)
        
        created_count = 0
        updated_count = 0
        errors = []
        
        if not admin_user:
            # Create a default admin/owner if not provided
            admin_user, _ = User.objects.get_or_create(
                email='admin@parkspotshare.com',
                defaults={
                    'username': 'admin_import',
                    'role': 'admin',
                    'is_staff': True
                }
            )
        
        for index, row in df.iterrows():
            try:
                # Check if parking spot already exists
                existing = ParkingSpot.objects.filter(
                    name=row.get('name', ''),
                    latitude=row.get('latitude'),
                    longitude=row.get('longitude')
                ).first()
                
                parking_data = {
                    'owner': admin_user,
                    'name': row.get('name', ''),
                    'address': row.get('address', ''),
                    'city': row.get('city', ''),
                    'state': row.get('state', 'Tamil Nadu'),
                    'pincode': str(row.get('pincode', '')),
                    'latitude': float(row.get('latitude', 0)) if pd.notna(row.get('latitude')) else 0,
                    'longitude': float(row.get('longitude', 0)) if pd.notna(row.get('longitude')) else 0,
                    'parking_type': row.get('parking_type', 'outdoor').lower(),
                    'is_paid': str(row.get('is_paid', 'Free')).lower() == 'paid',
                    'price_per_hour': float(row.get('price_per_hour', 0)) if pd.notna(row.get('price_per_hour')) else 0,
                    'capacity': int(row.get('capacity', 1)) if pd.notna(row.get('capacity')) else 1,
                    'has_cctv': str(row.get('has_cctv', 'No')).lower() in ['yes', 'true', '1'],
                    'has_security': str(row.get('has_security', 'No')).lower() in ['yes', 'true', '1'],
                    'has_electric_charging': str(row.get('has_electric_charging', 'No')).lower() in ['yes', 'true', '1'],
                    'is_24_7': str(row.get('is_24_7', 'No')).lower() in ['yes', 'true', '1'],
                    'description': row.get('description', ''),
                    'status': 'approved',  # Auto-approve imported data
                }
                
                if existing:
                    # Update existing
                    for key, value in parking_data.items():
                        if key != 'owner':  # Don't change owner
                            setattr(existing, key, value)
                    existing.save()
                    updated_count += 1
                else:
                    # Create new
                    ParkingSpot.objects.create(**parking_data)
                    created_count += 1
                    
            except Exception as e:
                errors.append(f"Row {index + 1}: {str(e)}")
        
        return {
            'success': True,
            'created': created_count,
            'updated': updated_count,
            'total': len(df),
            'errors': errors
        }
        
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }

def export_parking_data_to_excel(output_path):
    """
    Export parking data to Excel file
    """
    try:
        parkings = ParkingSpot.objects.filter(status='approved')
        
        data = []
        for parking in parkings:
            data.append({
                'Parking Name': parking.name,
                'Address': parking.address,
                'City': parking.city,
                'State': parking.state,
                'Pincode': parking.pincode,
                'Latitude': parking.latitude,
                'Longitude': parking.longitude,
                'Type': parking.parking_type,
                'Free/Paid': 'Paid' if parking.is_paid else 'Free',
                'Price/Hour': parking.price_per_hour,
                'Capacity': parking.capacity,
                'CCTV': 'Yes' if parking.has_cctv else 'No',
                'Security': 'Yes' if parking.has_security else 'No',
                'EV Charging': 'Yes' if parking.has_electric_charging else 'No',
                '24/7': 'Yes' if parking.is_24_7 else 'No',
                'Description': parking.description,
            })
        
        df = pd.DataFrame(data)
        df.to_excel(output_path, index=False, engine='openpyxl')
        
        return {
            'success': True,
            'count': len(data),
            'file_path': output_path
        }
        
    except Exception as e:
        return {
            'success': False,
            'error': str(e)
        }
