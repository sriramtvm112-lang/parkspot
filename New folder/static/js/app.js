/**
 * ParkSpotShare - Main Application JavaScript
 * Handles theme, navigation, chatbot, and API interactions
 */

// ============================================
// Theme Management
// ============================================
const ThemeManager = {
    init() {
        this.themeToggle = document.getElementById('themeToggle');
        this.html = document.documentElement;
        
        // Check for saved theme preference or default to 'dark'
        const canStoreTheme = typeof CookieManager === 'undefined' || CookieManager.canUse('functional');
        const savedTheme = canStoreTheme ? (localStorage.getItem('theme') || 'dark') : 'dark';
        this.setTheme(savedTheme);
        
        this.themeToggle?.addEventListener('click', () => this.toggle());
    },
    
    setTheme(theme) {
        this.html.setAttribute('data-theme', theme);
        if (typeof CookieManager === 'undefined' || CookieManager.canUse('functional')) {
            localStorage.setItem('theme', theme);
        }
        
        // Update icon
        const icon = this.themeToggle?.querySelector('i');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    },
    
    toggle() {
        const currentTheme = this.html.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        this.setTheme(newTheme);
    }
};

// ============================================
// Language Management
// ============================================
const LanguageManager = {
    currentLanguage: 'en',
    originalTextNodes: new WeakMap(),
    originalAttributeValues: new WeakMap(),
    observer: null,
    fallbackPhrases: {
        ta: {
            'Smart Parking Platform': 'ஸ்மார்ட் பார்கிங் தளம்',
            'Find & Book': 'தேடி முன்பதிவு செய்யுங்கள்',
            'Perfect Parking': 'சிறந்த பார்கிங்',
            'In Seconds': 'சில விநாடிகளில்',
            'The smart way to park. Discover thousands of parking spaces near you.': 'பார்க் செய்யும் புத்திசாலி வழி. உங்கள் அருகிலுள்ள ஆயிரக்கணக்கான பார்கிங் இடங்களை கண்டுபிடியுங்கள்.',
            'Book instantly with secure payment.': 'உடனே முன்பதிவு செய்து பாதுகாப்பாக கட்டணம் செலுத்துங்கள்.',
            'Smart Assistant': 'ஸ்மார்ட் உதவியாளர்',
            'Get help from our chatbot to find parking, make bookings, and answer your questions 24/7.': 'பார்கிங் தேட, முன்பதிவு செய்ய மற்றும் உங்கள் கேள்விகளுக்கு 24/7 எங்கள் சாட்பாட் உதவும்.',
            'Where do you need parking?': 'எங்கு பார்கிங் தேவை?',
            'Why Choose Us': 'ஏன் எங்களை தேர்வு செய்ய வேண்டும்',
            'Parking Made': 'பார்கிங் இப்போது',
            'Simple': 'எளிது',
            'Experience the future of parking with our innovative platform': 'எங்களின் புதுமையான தளத்துடன் பார்கிங்கின் எதிர்காலத்தை அனுபவியுங்கள்.',
            'Smart Search': 'நுண்ணறிவு தேடல்',
            'Popular Now': 'இப்போது பிரபலமானவை',
            'Featured': 'சிறப்பு',
            'Top-rated parking spaces in your area': 'உங்கள் பகுதியில் மிக உயர்ந்த மதிப்பீடு பெற்ற பார்கிங் இடங்கள்',
            'View All Parking': 'அனைத்து பார்கிங்கையும் பார்க்க',
            'Simple Steps': 'எளிய படிகள்',
            'How It': 'எப்படி',
            'Works': 'செயல்படுகிறது',
            'Get parking in 4 easy steps': '4 எளிய படிகளில் பார்கிங் பெறுங்கள்',
            'For Owners': 'உரிமையாளர்களுக்கு',
            'Turn Your Empty Space Into': 'உங்கள் காலி இடத்தை',
            'Income': 'வருமானமாக மாற்றுங்கள்',
            'Become an Owner': 'உரிமையாளராகுங்கள்',
            'Learn More': 'மேலும் அறிய',
            'Locations': 'இடங்கள்',
            'Popular': 'பிரபலமான',
            'Ready to Find Your Perfect Parking Spot?': 'உங்கள் சிறந்த பார்கிங் இடத்தை கண்டுபிடிக்க தயாரா?',
            'No Hidden Fees': 'மறைமுக கட்டணம் இல்லை',
            'Secure Payment': 'பாதுகாப்பான கட்டணம்',
            'Get Started Free': 'இலவசமாக தொடங்குங்கள்',
            'Cities Covered': 'உள்ளடக்கப்பட்ட நகரங்கள்',
            'Search by location, name...': 'இடம், பெயர் மூலம் தேடவும்...',
            'Parking Details': 'பார்கிங் விவரங்கள்',
            'About this Parking': 'இந்த பார்கிங் பற்றி',
            'Highlights': 'முக்கிய அம்சங்கள்',
            'Name': 'பெயர்',
            'Select Date': 'தேதியை தேர்வு செய்',
            'Start Time': 'தொடக்க நேரம்',
            'End Time': 'முடிவு நேரம்',
            'Confirm Booking': 'முன்பதிவை உறுதிப்படுத்து',
            'Secure parking space with CCTV surveillance': 'CCTV கண்காணிப்புடன் பாதுகாப்பான பார்கிங் இடம்',
            '24/7 access available': '24/7 அணுகல் கிடைக்கும்',
            'Located near main road': 'முக்கிய சாலைக்கு அருகில் அமைந்துள்ளது',
            'Covered parking with lighting': 'ஒளியுடன் கூடிய மூடப்பட்ட பார்கிங்',
            'Price: Low to High': 'விலை: குறைவிலிருந்து அதிகம்',
            'Price: High to Low': 'விலை: அதிகத்திலிருந்து குறைவு',
            'Close booking panel': 'முன்பதிவு பலகையை மூடு',
            'Close details panel': 'விவர பலகையை மூடு',
            'No parking spots found': 'பார்கிங் இடங்கள் எதுவும் கிடைக்கவில்லை',
            'Free': 'இலவசம்',
            'Home': 'முகப்பு',
            'Find Parking': 'பார்கிங் தேடு',
            'List Your Space': 'உங்கள் இடத்தை பட்டியலிடுக',
            'About': 'எங்களை பற்றி',
            'Contact': 'தொடர்பு',
            'Search': 'தேடு',
            'Filters': 'வடிகட்டிகள்',
            'Reset': 'மீட்டமை',
            'City': 'நகரம்',
            'All Cities': 'அனைத்து நகரங்கள்',
            'Parking Type': 'பார்கிங் வகை',
            'Indoor': 'உள்புறம்',
            'Outdoor': 'வெளிப்புறம்',
            'Covered': 'மூடப்பட்ட',
            'Underground': 'நிலத்தடி',
            'Price Range': 'விலை வரம்பு',
            'Features': 'அம்சங்கள்',
            'CCTV': 'சிசிடிவி',
            'Security': 'பாதுகாப்பு',
            'EV Charging': 'மின்சார சார்ஜிங்',
            '24/7 Access': '24/7 அணுகல்',
            'Details': 'விவரங்கள்',
            'Book Now': 'இப்போது முன்பதிவு செய்',
            'Confirm Booking': 'முன்பதிவை உறுதிப்படுத்து',
            'Parking Details': 'பார்கிங் விவரங்கள்',
            'Overview': 'சுருக்கம்',
            'Location': 'இருப்பிடம்',
            'Price': 'விலை',
            'Available Slots': 'கிடைக்கும் இடங்கள்',
            'Description': 'விளக்கம்',
            'Booking Form': 'முன்பதிவு படிவம்',
            'Select Date': 'தேதியை தேர்வு செய்',
            'Start Time': 'தொடக்க நேரம்',
            'End Time': 'முடிவு நேரம்',
            'Payment Method': 'கட்டண முறை',
            'UPI': 'யூபிஐ',
            'Card': 'அட்டை',
            'Net Banking': 'நெட் பேங்கிங்',
            'Total Price': 'மொத்த விலை',
            'My Booking History': 'என் முன்பதிவு வரலாறு',
            'All Bookings': 'அனைத்து முன்பதிவுகள்',
            'Active': 'செயலில்',
            'Completed': 'முடிந்தது',
            'Cancelled': 'ரத்து செய்யப்பட்டது',
            'Actions': 'செயல்கள்',
            'My Bookings': 'என் முன்பதிவுகள்',
            'Favorites': 'பிடித்தவை',
            'Profile': 'சுயவிவரம்',
            'Settings': 'அமைப்புகள்',
            'Total Bookings': 'மொத்த முன்பதிவுகள்',
            'Active Bookings': 'செயலில் உள்ள முன்பதிவுகள்',
            'Total Spent': 'மொத்த செலவு',
            'Favorite Spots': 'பிடித்த இடங்கள்',
            'Current Bookings': 'தற்போதைய முன்பதிவுகள்',
            'Recent Activity': 'சமீபத்திய செயல்பாடு',
            'View All': 'அனைத்தையும் பார்க்க',
            'Find Parking': 'பார்கிங் தேடு',
            'Explore Parking': 'பார்கிங் ஆராய்',
            'My Profile': 'என் சுயவிவரம்',
            'Save Changes': 'மாற்றங்களை சேமி',
            'Notification Settings': 'அறிவிப்பு அமைப்புகள்',
            'Email Notifications': 'மின்னஞ்சல் அறிவிப்புகள்',
            'SMS Notifications': 'எஸ்எம்எஸ் அறிவிப்புகள்',
            'Marketing Emails': 'விற்பனை மின்னஞ்சல்கள்',
            'Dashboard': 'டாஷ்போர்டு',
            'Sign In': 'உள்நுழை',
            'Get Started': 'தொடங்கவும்',
            'Logout': 'வெளியேறு',
            'Create Account': 'கணக்கை உருவாக்கு',
            'Continue with Google': 'Google மூலம் தொடர்க',
            'Already have an account?': 'ஏற்கனவே கணக்கு உள்ளதா?',
            'Password strength': 'கடவுச்சொல் வலிமை',
            'Name': 'பெயர்',
            'Email': 'மின்னஞ்சல்',
            'Message': 'செய்தி',
            'Send Message': 'செய்தி அனுப்பு',
            'Contact Details': 'தொடர்பு விவரங்கள்',
            'Follow Us': 'எங்களை பின்தொடருங்கள்',
            'Our Location': 'எங்கள் இருப்பிடம்',
            'Complete UPI Payment': 'UPI கட்டணத்தை முடிக்கவும்',
            'Scan QR Code': 'QR குறியீட்டை ஸ்கேன் செய்யவும்',
            'Payment Details': 'கட்டண விவரங்கள்',
            'Selected UPI ID': 'தேர்ந்தெடுக்கப்பட்ட UPI ID',
            'UPI Link': 'UPI இணைப்பு',
            'Open UPI App': 'UPI செயலியை திறக்கவும்',
            'Amount': 'தொகை',
            'Copy UPI ID': 'UPI ID நகலெடு',
            'I Have Paid': 'நான் கட்டணம் செலுத்திவிட்டேன்',
            'Type your message...': 'உங்கள் செய்தியை தட்டச்சு செய்யவும்...',
            'Enter your email': 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
            'Enter your name': 'உங்கள் பெயரை உள்ளிடவும்',
            'Write your message': 'உங்கள் செய்தியை எழுதவும்',
            'Loading...': 'ஏற்றப்படுகிறது...',
            'No bookings found': 'முன்பதிவுகள் இல்லை',
            'No active bookings': 'செயலில் உள்ள முன்பதிவுகள் இல்லை',
            'No recent activity': 'சமீபத்திய செயல்பாடு இல்லை',
            'No reviews yet': 'இன்னும் மதிப்புரைகள் இல்லை',
            'Error loading results': 'முடிவுகளை ஏற்ற பிழை',
            'Newest': 'புதியவை',
            'Highest Rated': 'அதிக மதிப்பெண்',
            '/hr': '/மணி',
        }
    },
    translations: {
        en: {
            'nav.home': 'Home',
            'nav.find_parking': 'Find Parking',
            'nav.list_space': 'List Your Space',
            'nav.about': 'About',
            'nav.contact': 'Contact',
            'auth.sign_in': 'Sign In',
            'auth.get_started': 'Get Started',
            'menu.profile': 'Profile',
            'menu.dashboard': 'Dashboard',
            'menu.bookings': 'My Bookings',
            'menu.listings': 'My Listings',
            'menu.logout': 'Logout',
            'lang.english': 'English',
            'lang.tamil': 'Tamil',
            'chatbot.online': 'Online',
            'chatbot.welcome_1': "Hi! I'm ParkBot, your parking assistant.",
            'chatbot.welcome_2': 'I can help you find parking, make bookings, or answer questions about our platform!',
            'chatbot.just_now': 'Just now',
            'chatbot.suggestion_find': 'Find parking near me',
            'chatbot.suggestion_book': 'How to book?',
            'chatbot.suggestion_list': 'List my space',
            'chatbot.input_placeholder': 'Type your message...',
            'footer.brand_desc': 'The smart way to find and book parking spaces. Join thousands of users who trust ParkSpotShare.',
            'footer.quick_links': 'Quick Links',
            'footer.about_us': 'About Us',
            'footer.support': 'Support',
            'footer.contact_us': 'Contact Us',
            'footer.help_center': 'Help Center',
            'footer.privacy': 'Privacy Policy',
            'footer.terms': 'Terms of Service',
            'footer.stay_updated': 'Stay Updated',
            'footer.newsletter_desc': 'Subscribe to our newsletter for updates and exclusive offers.',
            'footer.email_placeholder': 'Enter your email',
            'footer.copyright': '© 2024 ParkSpotShare. All rights reserved.',
            'footer.made_with': 'Made with',
            'footer.in_india': 'in India',
            'about.badge': 'Smart Parking Platform',
            'about.hero_title_prefix': 'About Our',
            'about.hero_title_highlight': 'Parking Platform',
            'about.hero_subtitle': 'We build intelligent parking experiences that combine real-time discovery, instant booking, and secure digital payments for cities across Tamil Nadu.',
            'about.what_we_do_title': 'What We Do',
            'about.what_we_do_desc': 'ParkSpotShare helps drivers discover trusted parking spaces faster and helps owners monetize available space through a reliable digital platform.',
            'about.point_1': 'Smart parking system with city-level discovery',
            'about.point_2': 'Easy booking flow with real-time availability',
            'about.point_3': 'Secure payments and transparent pricing',
            'about.point_4': 'Smooth owner and user dashboard experience',
            'about.vision_title': 'Our Vision',
            'about.vision_desc': 'Our goal is to reduce parking stress in urban areas by creating a dependable booking ecosystem that is fast, safe, and simple for every user.',
            'about.vision_point_1': 'Reduce traffic caused by parking search',
            'about.vision_point_2': 'Improve utilization of private parking assets',
            'about.vision_point_3': 'Deliver consistent premium UX on web and mobile',
            'about.vision_point_4': 'Build a scalable parking network for growth',
            'about.team_badge': 'Our Team',
            'about.team_title_prefix': 'People Behind',
            'about.team_subtitle': 'Core team driving product, design, and engineering excellence',
            'contact.badge': 'Contact ParkSpotShare',
            'contact.hero_title_prefix': 'Get in',
            'contact.hero_title_highlight': 'Touch',
            'contact.hero_subtitle': "We'd love to hear from you. Share your message and our team will connect with you shortly.",
            'contact.send_badge': 'Send Message',
            'contact.title': 'Tell Us What You Need',
            'contact.subtitle': 'Questions, support requests, or partnership ideas are all welcome.',
            'contact.name': 'Name',
            'contact.email': 'Email',
            'contact.message': 'Message',
            'contact.name_placeholder': 'Enter your name',
            'contact.email_placeholder': 'Enter your email',
            'contact.message_placeholder': 'Write your message',
            'contact.send_button': 'Send Message',
            'contact.details': 'Contact Details',
            'contact.follow': 'Follow Us',
            'contact.location_title': 'Our Location',
            'cookie.manage': 'Manage Cookies',
            'cookie.title': 'We Use Cookies',
            'cookie.description': 'We use essential cookies to keep the site secure and optional cookies to improve your experience.',
            'cookie.reject_all': 'Reject All',
            'cookie.customize': 'Customize',
            'cookie.accept_all': 'Accept All',
            'cookie.modal_title': 'Cookie Preferences',
            'cookie.modal_subtitle': 'Choose which cookies you want to allow. Essential cookies are always enabled.',
            'cookie.essential_title': 'Essential Cookies',
            'cookie.essential_desc': 'Required for login, security, and core functionality.',
            'cookie.functional_title': 'Functional Cookies',
            'cookie.functional_desc': 'Remember language and interface preferences.',
            'cookie.analytics_title': 'Analytics Cookies',
            'cookie.analytics_desc': 'Help us understand usage to improve performance.',
            'cookie.marketing_title': 'Marketing Cookies',
            'cookie.marketing_desc': 'Used to deliver relevant campaigns and promotions.',
            'cookie.save_preferences': 'Save Preferences',
        },
        ta: {
            'nav.home': 'முகப்பு',
            'nav.find_parking': 'பார்கிங் தேடு',
            'nav.list_space': 'உங்கள் இடத்தை பட்டியலிடுக',
            'nav.about': 'எங்களை பற்றி',
            'nav.contact': 'தொடர்பு',
            'auth.sign_in': 'உள்நுழை',
            'auth.get_started': 'தொடங்கவும்',
            'menu.profile': 'சுயவிவரம்',
            'menu.dashboard': 'டாஷ்போர்டு',
            'menu.bookings': 'என் முன்பதிவுகள்',
            'menu.listings': 'என் பட்டியல்கள்',
            'menu.logout': 'வெளியேறு',
            'lang.english': 'ஆங்கிலம்',
            'lang.tamil': 'தமிழ்',
            'chatbot.online': 'ஆன்லைன்',
            'chatbot.welcome_1': 'வணக்கம்! நான் உங்கள் பார்கிங் உதவியாளர் ParkBot.',
            'chatbot.welcome_2': 'பார்கிங் தேட, முன்பதிவு செய்ய, அல்லது தளத்தை பற்றிய கேள்விகளுக்கு நான் உதவுவேன்.',
            'chatbot.just_now': 'இப்போது',
            'chatbot.suggestion_find': 'என் அருகே பார்கிங் தேடு',
            'chatbot.suggestion_book': 'எப்படி முன்பதிவு செய்வது?',
            'chatbot.suggestion_list': 'என் இடத்தை பட்டியலிடு',
            'chatbot.input_placeholder': 'உங்கள் செய்தியை தட்டச்சு செய்யவும்...',
            'footer.brand_desc': 'பார்கிங் இடங்களை எளிதாக தேடி முன்பதிவு செய்யும் சிறந்த வழி. ParkSpotShare-ஐ நம்பும் ஆயிரக்கணக்கான பயனர்களுடன் சேருங்கள்.',
            'footer.quick_links': 'விரைவு இணைப்புகள்',
            'footer.about_us': 'எங்களை பற்றி',
            'footer.support': 'ஆதரவு',
            'footer.contact_us': 'எங்களை தொடர்பு கொள்ள',
            'footer.help_center': 'உதவி மையம்',
            'footer.privacy': 'தனியுரிமைக் கொள்கை',
            'footer.terms': 'சேவை விதிமுறைகள்',
            'footer.stay_updated': 'புதிய தகவல்களை பெறுங்கள்',
            'footer.newsletter_desc': 'புதிய அப்டேட்கள் மற்றும் சலுகைகளுக்கு எங்கள் செய்திமடலில் பதிவு செய்யவும்.',
            'footer.email_placeholder': 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
            'footer.copyright': '© 2024 ParkSpotShare. அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.',
            'footer.made_with': 'அன்புடன் உருவாக்கப்பட்டது',
            'footer.in_india': 'இந்தியாவில்',
            'about.badge': 'ஸ்மார்ட் பார்கிங் தளம்',
            'about.hero_title_prefix': 'எங்கள்',
            'about.hero_title_highlight': 'பார்கிங் தளம் பற்றி',
            'about.hero_subtitle': 'தமிழ்நாடு முழுவதும் நுண்ணறிவு கண்டறிதல், உடனடி முன்பதிவு மற்றும் பாதுகாப்பான டிஜிட்டல் கட்டணத்தை இணைக்கும் பார்கிங் அனுபவத்தை நாங்கள் உருவாக்குகிறோம்.',
            'about.what_we_do_title': 'நாங்கள் செய்வது',
            'about.what_we_do_desc': 'ParkSpotShare மூலம் ஓட்டுநர்கள் நம்பகமான பார்கிங் இடங்களை விரைவாக கண்டுபிடிக்க முடியும்; உரிமையாளர்கள் தங்கள் காலி இடத்தை நம்பகமான தளத்தில் வருமானமாக்கலாம்.',
            'about.point_1': 'நகர அளவிலான ஸ்மார்ட் பார்கிங் தேடல்',
            'about.point_2': 'நேரடி கிடைப்புடன் எளிய முன்பதிவு நடைமுறை',
            'about.point_3': 'பாதுகாப்பான கட்டணம் மற்றும் வெளிப்படையான விலை',
            'about.point_4': 'பயனர் மற்றும் உரிமையாளர் டாஷ்போர்டு அனுபவம்',
            'about.vision_title': 'எங்கள் நோக்கம்',
            'about.vision_desc': 'நகரங்களில் பார்கிங் சிரமத்தை குறைத்து, வேகமான, பாதுகாப்பான மற்றும் எளிய முன்பதிவு சூழலை உருவாக்குவது எங்கள் நோக்கம்.',
            'about.vision_point_1': 'பார்கிங் தேடலால் ஏற்படும் போக்குவரத்தை குறைத்தல்',
            'about.vision_point_2': 'தனியார் பார்கிங் சொத்துகளின் பயன்பாட்டை உயர்த்தல்',
            'about.vision_point_3': 'வலை மற்றும் மொபைலில் ஒரே தரமான UX வழங்கல்',
            'about.vision_point_4': 'வளர்ச்சிக்கான விரிவாக்கக்கூடிய பார்கிங் வலையமைப்பு',
            'about.team_badge': 'எங்கள் அணி',
            'about.team_title_prefix': 'ParkSpotShare-ஐ உருவாக்கும்',
            'about.team_subtitle': 'தயாரிப்பு, வடிவமைப்பு, பொறியியல் துறைகளை முன்னேற்றும் முக்கிய அணி',
            'contact.badge': 'ParkSpotShare தொடர்புக்கு',
            'contact.hero_title_prefix': 'தொடர்பில்',
            'contact.hero_title_highlight': 'இருங்கள்',
            'contact.hero_subtitle': 'உங்களிடமிருந்து கேட்க எங்களுக்கு மகிழ்ச்சி. உங்கள் செய்தியை பகிருங்கள்; எங்கள் அணி விரைவில் தொடர்புகொள்ளும்.',
            'contact.send_badge': 'செய்தி அனுப்பு',
            'contact.title': 'உங்கள் தேவையை தெரிவிக்கவும்',
            'contact.subtitle': 'கேள்விகள், ஆதரவு கோரிக்கைகள், அல்லது கூட்டாண்மை யோசனைகள் அனைத்தும் வரவேற்கப்படுகின்றன.',
            'contact.name': 'பெயர்',
            'contact.email': 'மின்னஞ்சல்',
            'contact.message': 'செய்தி',
            'contact.name_placeholder': 'உங்கள் பெயரை உள்ளிடவும்',
            'contact.email_placeholder': 'உங்கள் மின்னஞ்சலை உள்ளிடவும்',
            'contact.message_placeholder': 'உங்கள் செய்தியை எழுதவும்',
            'contact.send_button': 'செய்தி அனுப்பு',
            'contact.details': 'தொடர்பு விவரங்கள்',
            'contact.follow': 'எங்களை பின்தொடருங்கள்',
            'contact.location_title': 'எங்கள் இருப்பிடம்',
            'cookie.manage': 'குக்கி அமைப்புகள்',
            'cookie.title': 'நாங்கள் குக்கிகளை பயன்படுத்துகிறோம்',
            'cookie.description': 'தள பாதுகாப்புக்கு அவசியமான குக்கிகளையும், அனுபவத்தை மேம்படுத்த விருப்ப குக்கிகளையும் பயன்படுத்துகிறோம்.',
            'cookie.reject_all': 'அனைத்தையும் நிராகரி',
            'cookie.customize': 'தனிப்பயன்',
            'cookie.accept_all': 'அனைத்தையும் ஏற்று',
            'cookie.modal_title': 'குக்கி விருப்பங்கள்',
            'cookie.modal_subtitle': 'எந்த குக்கிகளை அனுமதிக்க வேண்டும் என்பதை தேர்வு செய்யவும். அவசிய குக்கிகள் எப்போதும் இயங்கும்.',
            'cookie.essential_title': 'அவசிய குக்கிகள்',
            'cookie.essential_desc': 'உள்நுழைவு, பாதுகாப்பு மற்றும் முக்கிய செயல்பாடுகளுக்கு தேவையானவை.',
            'cookie.functional_title': 'செயல்பாட்டு குக்கிகள்',
            'cookie.functional_desc': 'மொழி மற்றும் இடைமுக விருப்பங்களை நினைவில் வைக்கும்.',
            'cookie.analytics_title': 'பகுப்பாய்வு குக்கிகள்',
            'cookie.analytics_desc': 'பயன்பாட்டை புரிந்து செயல்திறனை மேம்படுத்த உதவும்.',
            'cookie.marketing_title': 'மார்க்கெட்டிங் குக்கிகள்',
            'cookie.marketing_desc': 'பொருத்தமான பிரசாரம் மற்றும் சலுகைகளுக்கு பயன்படுத்தப்படும்.',
            'cookie.save_preferences': 'விருப்பங்களை சேமி',
        },
    },

    init() {
        this.switcher = document.getElementById('languageSwitcher');
        this.captureOriginalContent(document.body);
        this.initObserver();
        const canStoreLanguage = typeof CookieManager === 'undefined' || CookieManager.canUse('functional');
        const savedLanguage = canStoreLanguage ? (localStorage.getItem('language') || 'en') : 'en';
        this.setLanguage(savedLanguage);
        this.switcher?.addEventListener('change', (e) => this.setLanguage(e.target.value));
    },

    setLanguage(language) {
        const lang = this.translations[language] ? language : 'en';
        this.currentLanguage = lang;
        document.documentElement.setAttribute('lang', lang);
        if (typeof CookieManager === 'undefined' || CookieManager.canUse('functional')) {
            localStorage.setItem('language', lang);
        }
        if (this.switcher) this.switcher.value = lang;

        document.querySelectorAll('[data-i18n]').forEach((node) => {
            const key = node.getAttribute('data-i18n');
            const translated = this.translations[lang][key];
            if (!translated) return;

            const icon = node.querySelector('i');
            if (icon) {
                node.innerHTML = `${icon.outerHTML} ${translated}`;
            } else {
                node.textContent = translated;
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((node) => {
            const key = node.getAttribute('data-i18n-placeholder');
            const translated = this.translations[lang][key];
            if (!translated) return;
            node.setAttribute('placeholder', translated);
        });

        this.translateUnkeyedContent(lang);
    },

    initObserver() {
        if (this.observer) return;
        this.observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType !== Node.ELEMENT_NODE) return;
                    this.captureOriginalContent(node);
                    if (this.currentLanguage !== 'en') {
                        this.translateUnkeyedContent(this.currentLanguage, node);
                    }
                });
            });
        });
        this.observer.observe(document.body, { childList: true, subtree: true });
    },

    captureOriginalContent(root) {
        if (!root) return;
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                if (!node.parentElement) return NodeFilter.FILTER_REJECT;
                const tag = node.parentElement.tagName;
                if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'TEXTAREA'].includes(tag)) return NodeFilter.FILTER_REJECT;
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        let textNode;
        while ((textNode = walker.nextNode())) {
            if (!this.originalTextNodes.has(textNode)) {
                this.originalTextNodes.set(textNode, textNode.nodeValue);
            }
        }

        root.querySelectorAll?.('input, textarea, button').forEach((el) => {
            if (!this.originalAttributeValues.has(el)) {
                this.originalAttributeValues.set(el, {
                    placeholder: el.getAttribute('placeholder'),
                    title: el.getAttribute('title'),
                    ariaLabel: el.getAttribute('aria-label'),
                    value: el.tagName === 'INPUT' ? el.getAttribute('value') : null,
                });
            }
        });
    },

    translateUnkeyedContent(lang, root = document.body) {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode: (node) => {
                if (!node.parentElement) return NodeFilter.FILTER_REJECT;
                if (node.parentElement.closest('[data-i18n]')) return NodeFilter.FILTER_REJECT;
                const tag = node.parentElement.tagName;
                if (['SCRIPT', 'STYLE', 'NOSCRIPT', 'IFRAME', 'TEXTAREA'].includes(tag)) return NodeFilter.FILTER_REJECT;
                if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
                return NodeFilter.FILTER_ACCEPT;
            }
        });

        let textNode;
        while ((textNode = walker.nextNode())) {
            const original = this.originalTextNodes.get(textNode) || textNode.nodeValue;
            if (!this.originalTextNodes.has(textNode)) this.originalTextNodes.set(textNode, original);
            textNode.nodeValue = lang === 'en' ? original : this.translateText(original, lang);
        }

        root.querySelectorAll?.('input, textarea, button').forEach((el) => {
            const originalAttrs = this.originalAttributeValues.get(el);
            if (!originalAttrs) return;
            if (el.hasAttribute('data-i18n-placeholder')) return;

            if (originalAttrs.placeholder) {
                el.setAttribute(
                    'placeholder',
                    lang === 'en' ? originalAttrs.placeholder : this.translateText(originalAttrs.placeholder, lang)
                );
            }
            if (originalAttrs.title) {
                el.setAttribute(
                    'title',
                    lang === 'en' ? originalAttrs.title : this.translateText(originalAttrs.title, lang)
                );
            }
            if (originalAttrs.ariaLabel) {
                el.setAttribute(
                    'aria-label',
                    lang === 'en' ? originalAttrs.ariaLabel : this.translateText(originalAttrs.ariaLabel, lang)
                );
            }
            if (el.tagName === 'INPUT' && originalAttrs.value && ['button', 'submit'].includes((el.type || '').toLowerCase())) {
                el.setAttribute('value', lang === 'en' ? originalAttrs.value : this.translateText(originalAttrs.value, lang));
            }
        });
    },

    translateText(text, lang) {
        const raw = text || '';
        if (lang === 'en') return raw;
        const phraseMap = this.fallbackPhrases[lang] || {};
        const trimmed = raw.trim();
        const normalized = trimmed.replace(/\s+/g, ' ');
        const exact = phraseMap[trimmed] || phraseMap[normalized];
        if (exact) {
            const leading = raw.match(/^\s*/)?.[0] || '';
            const trailing = raw.match(/\s*$/)?.[0] || '';
            return `${leading}${exact}${trailing}`;
        }
        if (lang === 'ta') {
            if (/^\d+\s+results found$/i.test(normalized)) {
                return raw.replace(/(\d+)\s+results found/i, '$1 முடிவுகள் கிடைத்தன');
            }
            if (/^Rs\s*\d+(\.\d+)?$/i.test(normalized)) {
                return raw.replace(/^Rs\s*/i, 'ரூ ');
            }
            if (/^Rs\s*\d+(\.\d+)?\/hr$/i.test(normalized)) {
                return raw.replace(/^Rs\s*/i, 'ரூ ').replace('/hr', '/மணி');
            }
        }
        return raw;
    }
};

// ============================================
// Navigation Management
// ============================================
const Navigation = {
    init() {
        this.navbar = document.getElementById('navbar');
        this.mobileMenuBtn = document.getElementById('mobileMenuBtn');
        this.mobileNav = document.getElementById('mobileNav');
        
        // Scroll effect for navbar
        window.addEventListener('scroll', () => this.handleScroll());
        
        // Mobile menu toggle
        this.mobileMenuBtn?.addEventListener('click', () => this.toggleMobileMenu());
        
        // Close mobile menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!this.mobileMenuBtn?.contains(e.target) && !this.mobileNav?.contains(e.target)) {
                this.mobileNav?.classList.remove('active');
            }
        });
    },
    
    handleScroll() {
        if (window.scrollY > 50) {
            this.navbar?.classList.add('scrolled');
        } else {
            this.navbar?.classList.remove('scrolled');
        }
    },
    
    toggleMobileMenu() {
        this.mobileNav?.classList.toggle('active');
    }
};

// ============================================
// Chatbot Management
// ============================================
const Chatbot = {
    init() {
        console.log('Initializing chatbot...');
        this.container = document.getElementById('chatbotContainer');
        this.toggle = document.getElementById('chatbotToggle');
        this.window = document.getElementById('chatbotWindow');
        this.closeBtn = document.getElementById('chatbotClose');
        this.messages = document.getElementById('chatbotMessages');
        this.input = document.getElementById('chatInput');
        this.sendBtn = document.getElementById('chatSendBtn');
        this.suggestions = document.querySelectorAll('.suggestion-chip');
        
        console.log('Chatbot elements found:', {
            container: !!this.container,
            toggle: !!this.toggle,
            window: !!this.window,
            closeBtn: !!this.closeBtn,
            messages: !!this.messages,
            input: !!this.input,
            sendBtn: !!this.sendBtn,
            suggestions: this.suggestions.length
        });
        
        this.sessionId = null;
        this.isOpen = false;
        
        this.bindEvents();
        console.log('Chatbot initialized successfully!');
    },
    
    bindEvents() {
        this.toggle?.addEventListener('click', () => this.openChat());
        this.closeBtn?.addEventListener('click', () => this.closeChat());
        this.sendBtn?.addEventListener('click', () => this.sendMessage());
        this.input?.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.sendMessage();
        });
        
        // Suggestion chips
        this.suggestions.forEach(chip => {
            chip.addEventListener('click', () => {
                this.input.value = chip.textContent;
                this.sendMessage();
            });
        });
    },
    
    openChat() {
        console.log('Opening chatbot window...');
        this.window?.classList.add('active');
        this.isOpen = true;
        this.input?.focus();
        console.log('Chatbot window opened, isOpen:', this.isOpen);
    },
    
    closeChat() {
        this.window?.classList.remove('active');
        this.isOpen = false;
    },
    
    getCSRFToken() {
        const cookie = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
        return cookie ? cookie.split('=')[1] : '';
    },
    
    async sendMessage() {
        const message = this.input?.value.trim();
        if (!message) return;
        
        // Add user message to UI
        this.addMessage(message, 'user');
        this.input.value = '';
        
        // Show typing indicator
        this.showTypingIndicator();
        
        console.log('Sending chatbot message:', message);
        console.log('CSRF Token:', this.getCSRFToken());
        
        try {
            const response = await fetch('/chatbot/send/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': this.getCSRFToken(),
                },
                body: JSON.stringify({
                    message: message,
                    session_id: this.sessionId
                })
            });
            
            console.log('Chatbot response status:', response.status);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('Chatbot error response:', errorText);
                throw new Error(`HTTP ${response.status}: ${errorText}`);
            }
            
            const data = await response.json();
            console.log('Chatbot response data:', data);
            
            // Remove typing indicator
            this.hideTypingIndicator();
            
            // Add bot response
            if (data.bot_message) {
                const content = data.bot_message.content || data.bot_message;
                this.addMessage(content, 'bot');
                this.sessionId = data.session_id || this.sessionId;
            } else if (data.error) {
                this.addMessage('Error: ' + data.error, 'bot');
            } else {
                this.addMessage('I received your message. How can I help you with parking today?', 'bot');
            }
        } catch (error) {
            this.hideTypingIndicator();
            console.error('Chatbot error:', error);
            this.addMessage('Connection error: ' + error.message + '. Please try again.', 'bot');
        }
    },
    
    addMessage(text, type) {
        const messageDiv = document.createElement('div');
        messageDiv.className = `message ${type}`;
        messageDiv.innerHTML = `
            <div class="message-content">
                <p>${this.escapeHtml(text)}</p>
            </div>
            <span class="message-time">${this.getCurrentTime()}</span>
        `;
        this.messages?.appendChild(messageDiv);
        this.scrollToBottom();
    },
    
    showTypingIndicator() {
        const typingDiv = document.createElement('div');
        typingDiv.className = 'message bot typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;
        typingDiv.id = 'typingIndicator';
        this.messages?.appendChild(typingDiv);
        this.scrollToBottom();
    },
    
    hideTypingIndicator() {
        const indicator = document.getElementById('typingIndicator');
        indicator?.remove();
    },
    
    scrollToBottom() {
        if (this.messages) {
            this.messages.scrollTop = this.messages.scrollHeight;
        }
    },
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },
    
    getCurrentTime() {
        return new Date().toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
    }
};

// ============================================
// Authentication Manager
// ============================================
const Auth = {
    init() {
        this.token = localStorage.getItem('access_token');
        let localUser = null;
        try {
            localUser = JSON.parse(localStorage.getItem('user') || 'null');
        } catch (e) {
            localStorage.removeItem('user');
        }
        const serverUser = window.AUTHENTICATED_USER || null;
        this.user = localUser || serverUser;
        
        this.updateUI();
        this.bindEvents();
        
        // Check if we're on the login/register page and already logged in via session
        const currentPath = window.location.pathname;
        if ((currentPath === '/login/' || currentPath === '/register/') && 
            (this.isLoggedIn() || document.body.classList.contains('authenticated'))) {
            window.location.href = '/dashboard/';
        }
    },
    
    bindEvents() {
        // Logout button
        document.getElementById('logoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
        document.getElementById('mobileLogoutBtn')?.addEventListener('click', (e) => {
            e.preventDefault();
            this.logout();
        });
    },
    
    getToken() {
        return localStorage.getItem('access_token');
    },
    
    isLoggedIn() {
        const token = this.getToken();
        const hasToken = !!token && token !== 'null' && token !== 'undefined';
        return hasToken || !!this.user;
    },
    
    setAuth(data) {
        localStorage.setItem('access_token', data.access);
        localStorage.setItem('refresh_token', data.refresh);
        localStorage.setItem('user', JSON.stringify(data.user));
        this.token = data.access;
        this.user = data.user;
        window.AUTHENTICATED_USER = data.user;
        this.updateUI();
    },
    
    async logout() {
        // Call server logout
        try {
            const response = await fetch('/auth/logout/', {
                method: 'POST',
                headers: {
                    'X-CSRFToken': this.getCSRFToken(),
                }
            });
        } catch (e) {
            console.log('Server logout failed, clearing local auth');
        }
        
        localStorage.removeItem('access_token');
        localStorage.removeItem('refresh_token');
        localStorage.removeItem('user');
        this.token = null;
        this.user = null;
        window.AUTHENTICATED_USER = null;
        this.updateUI();
        window.location.href = '/';
    },
    
    updateUI() {
        const authButtons = document.getElementById('authButtons');
        const userMenu = document.getElementById('userMenu');
        const userName = document.getElementById('userName');
        const userAvatar = document.getElementById('userAvatar');
        
        if (this.isLoggedIn() && this.user) {
            authButtons?.classList.add('hidden');
            userMenu?.classList.remove('hidden');
            if (userName) userName.textContent = this.user.first_name || this.user.username || 'User';
            if (userAvatar) {
                const displayName = this.user.first_name || this.user.username || 'User';
                const avatarUrl = this.normalizeAvatarUrl(this.user.profile_image);
                const fallbackAvatar = this.buildAvatar(displayName);

                userAvatar.onerror = () => {
                    userAvatar.onerror = null;
                    userAvatar.src = fallbackAvatar;
                };
                userAvatar.src = avatarUrl || fallbackAvatar;
            }
        } else {
            authButtons?.classList.remove('hidden');
            userMenu?.classList.add('hidden');
        }
    },

    normalizeAvatarUrl(url) {
        if (!url || typeof url !== 'string') return '';
        if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) return url;
        if (url.startsWith('/')) return url;
        return `/${url}`;
    },

    buildAvatar(name = 'User') {
        const trimmed = (name || 'User').trim();
        const initials = (trimmed[0] || 'U').toUpperCase();
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128"><defs><linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs><rect width="128" height="128" rx="64" fill="url(#g)"/><text x="64" y="76" text-anchor="middle" font-family="Arial, sans-serif" font-size="56" fill="#ffffff">${initials}</text></svg>`;
        return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    },
    
    getCSRFToken() {
        const cookie = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
        return cookie ? cookie.split('=')[1] : '';
    }
};

// ============================================
// Cookie Manager
// ============================================
const CookieManager = {
    STORAGE_KEY: 'pss_cookie_consent_v1',
    currentConsent: null,

    init() {
        this.manageBtn = document.getElementById('manageCookiesBtn');
        this.banner = document.getElementById('cookieBanner');
        this.modal = document.getElementById('cookieModal');
        this.modalBackdrop = document.getElementById('cookieModalBackdrop');
        this.acceptBtn = document.getElementById('cookieAcceptBtn');
        this.rejectBtn = document.getElementById('cookieRejectBtn');
        this.customizeBtn = document.getElementById('cookieCustomizeBtn');
        this.modalCloseBtn = document.getElementById('cookieModalClose');
        this.modalAcceptBtn = document.getElementById('cookieAcceptAllModalBtn');
        this.savePrefsBtn = document.getElementById('cookieSavePrefsBtn');
        this.functionalToggle = document.getElementById('cookieFunctionalToggle');
        this.analyticsToggle = document.getElementById('cookieAnalyticsToggle');
        this.marketingToggle = document.getElementById('cookieMarketingToggle');

        this.bindEvents();

        const consent = this.getStoredConsent();
        if (consent) {
            this.applyConsent(consent);
            this.hideBanner();
            this.showManageButton();
        } else {
            this.showBanner();
            this.hideManageButton();
        }
    },

    bindEvents() {
        this.manageBtn?.addEventListener('click', () => this.openModal());
        this.acceptBtn?.addEventListener('click', () => this.acceptAll());
        this.rejectBtn?.addEventListener('click', () => this.rejectAll());
        this.customizeBtn?.addEventListener('click', () => this.openModal());
        this.modalCloseBtn?.addEventListener('click', () => this.closeModal());
        this.modalBackdrop?.addEventListener('click', () => this.closeModal());
        this.modalAcceptBtn?.addEventListener('click', () => this.acceptAll());
        this.savePrefsBtn?.addEventListener('click', () => this.saveCustomPreferences());
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && this.modal && !this.modal.classList.contains('hidden')) {
                this.closeModal();
            }
        });
    },

    getStoredConsent() {
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object') return null;
            return {
                essential: true,
                functional: !!parsed.functional,
                analytics: !!parsed.analytics,
                marketing: !!parsed.marketing,
                status: parsed.status || 'custom',
                updated_at: parsed.updated_at || new Date().toISOString(),
            };
        } catch (error) {
            return null;
        }
    },

    persistConsent(consent) {
        const payload = {
            essential: true,
            functional: !!consent.functional,
            analytics: !!consent.analytics,
            marketing: !!consent.marketing,
            status: consent.status || 'custom',
            updated_at: new Date().toISOString(),
        };

        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(payload));
        this.applyConsent(payload);
        this.hideBanner();
        this.closeModal();
        this.showManageButton();
    },

    applyConsent(consent) {
        this.currentConsent = {
            essential: true,
            functional: !!consent.functional,
            analytics: !!consent.analytics,
            marketing: !!consent.marketing,
            status: consent.status || 'custom',
            updated_at: consent.updated_at || new Date().toISOString(),
        };

        document.documentElement.dataset.cookieConsent = this.currentConsent.status;
        document.documentElement.dataset.cookieAnalytics = this.currentConsent.analytics ? 'enabled' : 'disabled';
        document.documentElement.dataset.cookieMarketing = this.currentConsent.marketing ? 'enabled' : 'disabled';

        if (!this.currentConsent.functional) {
            localStorage.removeItem('theme');
            localStorage.removeItem('language');
        }

        window.dispatchEvent(new CustomEvent('cookie-consent-changed', { detail: this.currentConsent }));
    },

    acceptAll() {
        this.persistConsent({
            functional: true,
            analytics: true,
            marketing: true,
            status: 'accepted_all',
        });
    },

    rejectAll() {
        this.persistConsent({
            functional: false,
            analytics: false,
            marketing: false,
            status: 'rejected_all',
        });
    },

    saveCustomPreferences() {
        this.persistConsent({
            functional: !!this.functionalToggle?.checked,
            analytics: !!this.analyticsToggle?.checked,
            marketing: !!this.marketingToggle?.checked,
            status: 'custom',
        });
    },

    openModal() {
        const consent = this.getStoredConsent() || {
            functional: true,
            analytics: false,
            marketing: false,
        };
        if (this.functionalToggle) this.functionalToggle.checked = !!consent.functional;
        if (this.analyticsToggle) this.analyticsToggle.checked = !!consent.analytics;
        if (this.marketingToggle) this.marketingToggle.checked = !!consent.marketing;
        this.modal?.classList.remove('hidden');
    },

    closeModal() {
        this.modal?.classList.add('hidden');
    },

    showBanner() {
        this.banner?.classList.remove('hidden');
    },

    hideBanner() {
        this.banner?.classList.add('hidden');
    },

    showManageButton() {
        this.manageBtn?.classList.remove('hidden');
    },

    hideManageButton() {
        this.manageBtn?.classList.add('hidden');
    },

    canUse(category) {
        if (category === 'essential') return true;
        if (!this.currentConsent) return false;
        return !!this.currentConsent[category];
    }
};

// ============================================
// Toast Notifications
// ============================================
const Toast = {
    container: document.getElementById('toastContainer'),
    
    show(message, type = 'info', duration = 5000) {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'check-circle' :
                     type === 'error' ? 'exclamation-circle' :
                     type === 'warning' ? 'exclamation-triangle' : 'info-circle';
        
        toast.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
        `;
        
        this.container?.appendChild(toast);
        
        setTimeout(() => {
            toast.classList.add('toast-out');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    },
    
    success(message) { this.show(message, 'success'); },
    error(message) { this.show(message, 'error'); },
    warning(message) { this.show(message, 'warning'); },
    info(message) { this.show(message, 'info'); }
};

// ============================================
// Loading Overlay
// ============================================
const Loading = {
    overlay: document.getElementById('loadingOverlay'),
    
    show() {
        this.overlay?.classList.add('active');
    },
    
    hide() {
        this.overlay?.classList.remove('active');
    }
};

// ============================================
// GSAP Animations
// ============================================
const Animations = {
    init() {
        gsap.registerPlugin(ScrollTrigger);
        this.animateOnScroll();
        this.animateCounters();
    },
    
    animateOnScroll() {
        // Fade up animations
        gsap.utils.toArray('[data-animate="fade-up"]').forEach(element => {
            const delay = element.dataset.delay || 0;
            
            gsap.fromTo(element, 
                { opacity: 0, y: 30 },
                {
                    opacity: 1,
                    y: 0,
                    duration: 0.6,
                    delay: parseFloat(delay),
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 85%',
                        toggleActions: 'play none none none'
                    }
                }
            );
        });
        
        // Scale up animations
        gsap.utils.toArray('[data-animate="scale-up"]').forEach(element => {
            const delay = element.dataset.delay || 0;
            
            gsap.fromTo(element,
                { opacity: 0, scale: 0.9 },
                {
                    opacity: 1,
                    scale: 1,
                    duration: 0.6,
                    delay: parseFloat(delay),
                    scrollTrigger: {
                        trigger: element,
                        start: 'top 85%'
                    }
                }
            );
        });
    },
    
    animateCounters() {
        const counters = document.querySelectorAll('[data-count]');
        
        counters.forEach(counter => {
            const target = parseInt(counter.dataset.count);
            
            ScrollTrigger.create({
                trigger: counter,
                start: 'top 85%',
                onEnter: () => {
                    gsap.to(counter, {
                        innerHTML: target,
                        duration: 2,
                        snap: { innerHTML: 1 },
                        ease: 'power2.out'
                    });
                },
                once: true
            });
        });
    }
};

// ============================================
// API Helper
// ============================================
const API = {
    baseUrl: '/api',

    getCSRFToken() {
        const cookie = document.cookie.split('; ').find(row => row.startsWith('csrftoken='));
        return cookie ? cookie.split('=')[1] : '';
    },
    
    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const token = Auth.getToken();
        const method = (options.method || 'GET').toUpperCase();
        
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...(token && { 'Authorization': `Bearer ${token}` }),
                ...(['POST', 'PUT', 'PATCH', 'DELETE'].includes(method) && { 'X-CSRFToken': this.getCSRFToken() }),
                ...options.headers
            },
            ...options
        };
        
        if (config.body && typeof config.body === 'object') {
            config.body = JSON.stringify(config.body);
        }
        
        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                if (response.status === 401) {
                    Auth.logout();
                    throw new Error('Session expired. Please login again.');
                }
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },
    
    post(endpoint, body) {
        return this.request(endpoint, { method: 'POST', body });
    },
    
    put(endpoint, body) {
        return this.request(endpoint, { method: 'PUT', body });
    },
    
    delete(endpoint) {
        return this.request(endpoint, { method: 'DELETE' });
    }
};

// ============================================
// Initialize Application
// ============================================
document.addEventListener('DOMContentLoaded', () => {
    CookieManager.init();
    ThemeManager.init();
    LanguageManager.init();
    Navigation.init();
    Auth.init();
    Chatbot.init();
    
    // Initialize animations if GSAP is loaded
    if (typeof gsap !== 'undefined') {
        Animations.init();
    }
    
    // Add loading state for all links and forms
    document.querySelectorAll('a[href]:not([href^="#"]):not([href^="/"]):not([href^="http"])').forEach(link => {
        link.addEventListener('click', () => Loading.show());
    });
    
    // Hide loading when page loads
    window.addEventListener('load', () => {
        Loading.hide();
    });
});

// ============================================
// Utility Functions
// ============================================
const Utils = {
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },
    
    formatCurrency(amount, currency = 'INR') {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: currency
        }).format(amount);
    },
    
    formatDate(date) {
        return new Date(date).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    },
    
    formatTime(time) {
        return new Date(time).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};

// Export for use in other scripts
window.ParkSpotShare = { Auth, API, Toast, Loading, Utils, CookieManager };

