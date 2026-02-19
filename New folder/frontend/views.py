from django.shortcuts import render, redirect
from django.views.generic import TemplateView
from django.urls import reverse

def index(request):
    return render(request, 'frontend/index.html')

def login_view(request):
    return render(request, 'frontend/login.html')

def register_view(request):
    return render(request, 'frontend/register.html')

def parking_search(request):
    return render(request, 'frontend/parking_search.html')

def parking_map(request):
    return render(request, 'frontend/parking_map.html')

def parking_detail(request, pk=None):
    return render(request, 'frontend/parking_detail.html')

def owner_dashboard(request):
    if not request.user.is_authenticated:
        return redirect(f"{reverse('login')}?next={request.path}")
    return render(request, 'frontend/owner_dashboard.html')

def user_dashboard(request):
    return render(request, 'frontend/user_dashboard.html')

def add_parking(request):
    if not request.user.is_authenticated:
        return redirect(f"{reverse('login')}?next={request.path}")
    return render(request, 'frontend/add_parking.html')

def booking_history(request):
    return render(request, 'frontend/booking_history.html')

def dashboard_view(request):
    # Redirect to login if not authenticated
    if not request.user.is_authenticated:
        return redirect('login')
    
    # Redirect to appropriate dashboard based on user role
    if request.user.role == 'owner':
        return render(request, 'frontend/owner_dashboard.html')
    else:
        return render(request, 'frontend/user_dashboard.html')

class AboutView(TemplateView):
    template_name = 'frontend/about.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['team_members'] = [
            {
                'name': 'Sriram R',
                'role': 'CEO & Founder',
                'description': 'Visionary leader driving innovation in smart parking solutions. Focused on building scalable and user-friendly platforms.',
                'image': '',
                'avatar_seed': 'sriram-r',
            },
            {
                'name': 'Kavinraj G',
                'role': 'Full Stack Developer',
                'description': 'Responsible for developing and integrating both frontend and backend systems ensuring smooth performance.',
                'image': '',
                'avatar_seed': 'kavinraj-g',
            },
            {
                'name': 'Manikandan A',
                'role': 'Backend Developer',
                'description': 'Handles server-side logic, database management, and API integrations for reliable system performance.',
                'image': '',
                'avatar_seed': 'manikandan-a',
            },
            {
                'name': 'Mathan Kumar K',
                'role': 'Frontend Developer',
                'description': 'Designs intuitive and responsive user interfaces with modern UI/UX practices.',
                'image': '',
                'avatar_seed': 'mathan-kumar-k',
            },
            {
                'name': 'Dhilip S',
                'role': 'UI/UX Designer',
                'description': 'Creates visually appealing and user-friendly designs to enhance user experience.',
                'image': '',
                'avatar_seed': 'dhilip-s',
            },
        ]
        return context

class ContactView(TemplateView):
    template_name = 'frontend/contact.html'

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        context['contact_details'] = {
            'email': 'support@parkspotshare.com',
            'phone': '+91 90000 12345',
            'location': 'Chennai, Tamil Nadu, India',
            'linkedin': 'https://www.linkedin.com',
            'instagram': 'https://www.instagram.com',
            'twitter': 'https://x.com',
        }
        return context
