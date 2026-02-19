# 🚗 ParkSpotShare

**The Smart Parking Marketplace Platform** - An Airbnb-style platform for parking spaces with AI assistance, social login, and premium modern UI.

[![Python](https://img.shields.io/badge/Python-3.9+-blue.svg)](https://python.org)
[![Django](https://img.shields.io/badge/Django-4.2+-green.svg)](https://djangoproject.com)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## ✨ Features

### Core Features
- 🔍 **Smart Parking Search** - Find parking by location with filters for price, amenities, and type
- 📅 **Instant Booking** - Real-time availability with time slot booking system
- 🤖 **AI Chatbot** - Gemini-powered assistant for finding parking and answering questions
- 🗺️ **Interactive Maps** - Google Maps integration with location markers
- 📊 **Owner Dashboard** - Manage listings, view bookings, track earnings
- 🔐 **Secure Authentication** - JWT-based auth with Google & GitHub social login

### Premium UI/UX
- 🌓 **Dark/Light Mode** - Seamless theme switching with persistence
- 🎨 **Glassmorphism + Neumorphism** - Modern design aesthetics
- ✨ **GSAP Animations** - Smooth scroll-triggered animations and transitions
- 📱 **Mobile-First** - Fully responsive design for all devices
- 🎯 **Loading States** - Skeleton screens and smooth loading indicators

### Advanced Features
- 📈 **Excel Data Import** - Bulk import parking data with pandas
- 💳 **Payment Integration** - Ready for Razorpay/Stripe integration
- ⭐ **Ratings & Reviews** - User feedback system for parking spots
- 🔔 **Notifications** - Real-time booking notifications
- 🛡️ **Admin Panel** - Manage approvals, users, and monitor activity

## 🏗️ Architecture

```
Frontend (HTML/CSS/JS with GSAP)
    ↓
Django REST API (JWT Authentication)
    ↓
PostgreSQL Database
    ↓
Gemini API (Chatbot)
    ↓
Google Maps API
```

## 🚀 Quick Start

### Prerequisites
- Python 3.9+
- PostgreSQL 12+
- Node.js (for static file processing)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/parkspotshare.git
cd parkspotshare
```

2. **Create virtual environment**
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. **Install dependencies**
```bash
pip install -r requirements.txt
```

4. **Set up environment variables**
```bash
cp .env.example .env
# Edit .env with your configuration
```

5. **Set up database**
```bash
# Create PostgreSQL database
createdb parkspotshare

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
```

6. **Generate sample data (optional)**
```bash
python scripts/generate_sample_data.py
python manage.py shell -c "from api.excel_import import import_parking_data_from_excel; import_parking_data_from_excel('tamilnadu_parking_dataset.xlsx')"
```

7. **Run development server**
```bash
python manage.py runserver
```

Visit `http://localhost:8000` to see the application.

## 📁 Project Structure

```
parkspotshare/
├── accounts/          # User authentication & profiles
├── api/              # Main API configuration & Excel import
├── bookings/         # Booking management system
├── chatbot/          # Gemini AI chatbot integration
├── frontend/         # Frontend views & templates
├── parking/          # Parking spot management
├── parkspotshare/    # Django project settings
├── scripts/          # Utility scripts
├── static/           # CSS, JS, images
├── templates/        # HTML templates
├── requirements.txt  # Python dependencies
└── manage.py         # Django management
```

## 🔧 Configuration

### Environment Variables

Create a `.env` file with the following:

```env
# Django
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DB_NAME=parkspotshare
DB_USER=postgres
DB_PASSWORD=your-password
DB_HOST=localhost
DB_PORT=5432

# APIs
GEMINI_API_KEY=your-gemini-api-key
GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# Social Auth (Optional)
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GITHUB_CLIENT_ID=your-github-client-id
GITHUB_CLIENT_SECRET=your-github-client-secret

# Payment (Optional)
RAZORPAY_KEY_ID=your-razorpay-key
RAZORPAY_KEY_SECRET=your-razorpay-secret
```

### Social Authentication Setup

1. **Google OAuth**
   - Go to [Google Cloud Console](https://console.cloud.google.com/)
   - Create OAuth 2.0 credentials
   - Add authorized redirect URIs: `http://localhost:8000/accounts/google/login/callback/`

2. **GitHub OAuth**
   - Go to [GitHub Developer Settings](https://github.com/settings/developers)
   - Create a new OAuth application
   - Set callback URL: `http://localhost:8000/accounts/github/login/callback/`

## 📊 Excel Data Import

The platform supports bulk importing parking data via Excel files.

### Excel Template Format

| Column | Description | Example |
|--------|-------------|---------|
| Parking Name | Name of parking spot | T Nagar Mall Parking |
| Address | Full address | 123 Main St, T Nagar |
| City | City name | Chennai |
| State | State name | Tamil Nadu |
| Pincode | Postal code | 600017 |
| Latitude | GPS latitude | 13.0827 |
| Longitude | GPS longitude | 80.2707 |
| Type | Parking type | indoor/outdoor/covered |
| Free/Paid | Pricing type | Paid/Free |
| Price/Hour | Hourly rate | 50 |
| Capacity | Number of spots | 100 |
| CCTV | Has CCTV? | Yes/No |
| Security | Has security? | Yes/No |
| EV Charging | Has EV charging? | Yes/No |
| 24/7 | Open 24/7? | Yes/No |
| Description | Detailed description | Multi-level indoor parking |

### Import via Admin API

```bash
curl -X POST http://localhost:8000/api/admin/excel-import/ \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@parking_data.xlsx"
```

## 🤖 AI Chatbot

The integrated AI chatbot uses Google's Gemini API to help users:
- Find parking based on location and preferences
- Get booking assistance
- Answer platform-related questions
- Get parking recommendations

To enable the chatbot, add your `GEMINI_API_KEY` to the `.env` file.

## 🗺️ Google Maps Integration

The platform uses Google Maps API for:
- Displaying parking locations on maps
- Location-based search
- Getting GPS coordinates when adding parking
- Navigation links for users

Add your `GOOGLE_MAPS_API_KEY` to enable map features.

## 🎨 Customization

### Themes
The platform supports both dark and light modes. Toggle via the theme button in the navbar.

### Colors
Edit CSS variables in `static/css/styles.css`:

```css
:root {
    --accent-primary: #6366f1;    /* Primary brand color */
    --accent-secondary: #8b5cf6;   /* Secondary color */
    --accent-tertiary: #ec4899;    /* Accent color */
}
```

## 🚀 Deployment

### Using Render/Railway (Backend)

1. Push code to GitHub
2. Connect repository to Render/Railway
3. Add environment variables in dashboard
4. Deploy automatically on push

### Using Netlify/Vercel (Frontend Static)

1. Run `python manage.py collectstatic`
2. Deploy static files to CDN
3. Configure API endpoints

### Docker Deployment

```bash
# Build image
docker build -t parkspotshare .

# Run container
docker run -p 8000:8000 --env-file .env parkspotshare
```

## 📝 API Documentation

### Authentication Endpoints
- `POST /api/accounts/register/` - User registration
- `POST /api/accounts/login/` - User login
- `GET /api/accounts/me/` - Current user info
- `GET /api/accounts/profile/` - User profile

### Parking
- `GET /api/parking/` - List parking spots
- `POST /api/parking/` - Create parking spot
- `GET /api/parking/{id}/` - Get parking details

### Chatbot
- `POST /api/chatbot/chat/` - Send message to chatbot

## 🚀 Deployment

### Production Settings
1. Set `DEBUG=False` in settings
2. Configure production database
3. Set up static files serving
4. Configure domain and SSL
5. Set up environment variables

### Environment Variables for Production
```bash
DEBUG=False
SECRET_KEY=your-secret-key
DATABASE_URL=your-database-url
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
GEMINI_API_KEY=your-gemini-api-key
```

## 🐛 Troubleshooting

### Common Issues

1. **Social Login Not Working**
   - Ensure OAuth credentials are correctly set
   - Check redirect URLs in OAuth provider settings
   - Verify environment variables are loaded

2. **Static Files Not Loading**
   - Run `python manage.py collectstatic`
   - Check `STATIC_URL` and `STATIC_ROOT` settings

3. **Database Connection Issues**
   - Verify database credentials in `.env`
   - Ensure database server is running
   - Check firewall settings

## 📞 Support

For issues and support:
- Check the troubleshooting section
- Review Django logs for errors
- Ensure all dependencies are properly installed

## 📄 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License
This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Django](https://djangoproject.com/) - Web framework
- [Django REST Framework](https://www.django-rest-framework.org/) - API toolkit
- [GSAP](https://greensock.com/gsap/) - Animation library
- [Google Generative AI](https://ai.google.dev/) - Gemini API
- [Google Maps Platform](https://mapsplatform.google.com/) - Maps API

---

Made with ❤️ in India | © 2024 ParkSpotShare
