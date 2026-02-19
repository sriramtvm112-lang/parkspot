import base64
import random
from io import BytesIO
from urllib.parse import urlencode

from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.shortcuts import get_object_or_404, render
from django.views.decorators.http import require_POST
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from .models import Booking, BookingNotification
from .serializers import BookingSerializer, BookingCreateSerializer, BookingNotificationSerializer

class BookingListView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

class BookingDetailView(generics.RetrieveAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Booking.objects.filter(user=self.request.user)

class BookingCreateView(generics.CreateAPIView):
    queryset = Booking.objects.all()
    serializer_class = BookingCreateSerializer
    permission_classes = [IsAuthenticated]

class BookingCancelView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk, user=request.user)
            if booking.status in ['completed', 'cancelled']:
                return Response({'error': 'Cannot cancel this booking'}, status=status.HTTP_400_BAD_REQUEST)
            
            booking.status = 'cancelled'
            booking.save()
            
            # Create notification
            BookingNotification.objects.create(
                user=request.user,
                booking=booking,
                title='Booking Cancelled',
                message=f'Your booking #{booking.booking_code} has been cancelled.'
            )
            
            return Response({'message': 'Booking cancelled successfully'})
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)

class BookingNotificationListView(generics.ListAPIView):
    serializer_class = BookingNotificationSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return BookingNotification.objects.filter(user=self.request.user)

class MarkNotificationReadView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            notification = BookingNotification.objects.get(pk=pk, user=request.user)
            notification.is_read = True
            notification.save()
            return Response({'message': 'Notification marked as read'})
        except BookingNotification.DoesNotExist:
            return Response({'error': 'Notification not found'}, status=status.HTTP_404_NOT_FOUND)

class OwnerBookingsView(generics.ListAPIView):
    serializer_class = BookingSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return Booking.objects.filter(parking__owner=self.request.user)

class CheckInView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk, user=request.user)
            if booking.status == 'confirmed':
                booking.status = 'active'
                booking.checked_in = True
                booking.checked_in_at = datetime.now()
                booking.save()
                return Response({'message': 'Checked in successfully'})
            return Response({'error': 'Cannot check in'}, status=status.HTTP_400_BAD_REQUEST)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)

class CheckOutView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, pk):
        try:
            booking = Booking.objects.get(pk=pk, parking__owner=request.user)
            if booking.status == 'active':
                booking.status = 'completed'
                booking.checked_out = True
                booking.checked_out_at = datetime.now()
                booking.save()
                return Response({'message': 'Checked out successfully'})
            return Response({'error': 'Cannot check out'}, status=status.HTTP_400_BAD_REQUEST)
        except Booking.DoesNotExist:
            return Response({'error': 'Booking not found'}, status=status.HTTP_404_NOT_FOUND)

from datetime import datetime

UPI_IDS = [
    'sriramkanji112-1@okaxis',
    'sriramkanji112@okaxis',
]


def _build_upi_link(upi_id, amount):
    params = urlencode({
        'pa': upi_id,
        'pn': 'ParkingApp',
        'am': f"{float(amount):.2f}",
        'cu': 'INR',
    })
    return f"upi://pay?{params}"


def _build_qr_data_uri(data):
    try:
        import qrcode
    except ImportError:
        return None

    qr = qrcode.QRCode(version=1, box_size=10, border=2)
    qr.add_data(data)
    qr.make(fit=True)
    img = qr.make_image(fill_color="black", back_color="white")

    buffer = BytesIO()
    img.save(buffer, format='PNG')
    encoded = base64.b64encode(buffer.getvalue()).decode('utf-8')
    return f"data:image/png;base64,{encoded}"


@login_required
def upi_payment_page(request, pk):
    booking = get_object_or_404(Booking, pk=pk, user=request.user)

    upi_id = random.choice(UPI_IDS)
    amount = booking.total_amount
    upi_link = _build_upi_link(upi_id, amount)
    qr_code_data_uri = _build_qr_data_uri(upi_link)

    context = {
        'booking': booking,
        'selected_upi_id': upi_id,
        'amount': amount,
        'upi_link': upi_link,
        'upi_qr': qr_code_data_uri,
        'qr_supported': qr_code_data_uri is not None,
    }
    return render(request, 'frontend/upi_payment.html', context)


@login_required
@require_POST
def confirm_upi_payment(request, pk):
    booking = get_object_or_404(Booking, pk=pk, user=request.user)

    if booking.payment_status in ['paid', 'payment_verification_pending']:
        return JsonResponse({
            'success': True,
            'message': 'Payment already submitted for verification.',
            'status': booking.status,
            'payment_status': booking.payment_status,
        })

    booking.status = 'confirmed'
    booking.payment_status = 'payment_verification_pending'
    booking.save(update_fields=['status', 'payment_status', 'updated_at'])

    BookingNotification.objects.create(
        user=request.user,
        booking=booking,
        title='Payment Submitted',
        message=f'UPI payment submitted for booking #{booking.booking_code}. Verification pending.',
    )

    return JsonResponse({
        'success': True,
        'message': 'Payment submitted. Awaiting verification.',
        'status': booking.status,
        'payment_status': booking.payment_status,
    })
