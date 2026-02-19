from django.conf import settings

# Prefer the current Gemini SDK, but keep compatibility with older installs.
try:
    from google import genai as google_genai
    USE_NEW_SDK = True
except ImportError:
    import warnings

    warnings.filterwarnings(
        "ignore",
        category=FutureWarning,
        module="google.generativeai",
    )
    import google.generativeai as google_genai

    USE_NEW_SDK = False


class GeminiChatbot:
    def __init__(self):
        self.client = None
        self.model = None
        self.model_name = "gemini-1.5-flash"

        api_key = getattr(settings, "GEMINI_API_KEY", None)
        if not api_key:
            return

        try:
            if USE_NEW_SDK:
                self.client = google_genai.Client(api_key=api_key)
            else:
                google_genai.configure(api_key=api_key)
                self.model = google_genai.GenerativeModel(self.model_name)

            print("Gemini AI initialized successfully")
        except Exception as e:
            print(f"Gemini initialization error: {e}")
            self.client = None
            self.model = None

    def get_response(self, user_input, context=None):
        if not self.client and not self.model:
            print("Gemini model not available, using fallback")
            return self._fallback_response(user_input)

        system_prompt = """You are ParkBot, an AI assistant for ParkSpotShare - a smart parking marketplace platform.

Your role:
- Help users find parking spots near their location
- Explain how to book parking spaces
- Guide users on listing their own parking spaces
- Answer questions about pricing, payments, and cancellations
- Provide platform support and general parking advice

Key Platform Features:
- Search parking by location with real-time availability
- Filter by price, parking type (covered, open, underground), and amenities (EV charging, security, etc.)
- Instant online booking with secure payments
- List your unused parking space and earn money
- Manage bookings through user/owner dashboards

Tone: Friendly, helpful, concise (max 2-3 sentences). If unsure, suggest contacting support."""

        try:
            prompt = f"{system_prompt}\n\nUser question: {user_input}\n\nRespond helpfully:"

            if USE_NEW_SDK and self.client:
                response = self.client.models.generate_content(
                    model=self.model_name,
                    contents=prompt,
                )
                text = getattr(response, "text", None)
            else:
                chat = self.model.start_chat(history=[])
                response = chat.send_message(prompt)
                text = getattr(response, "text", None)

            if text:
                return text.strip()
            return self._fallback_response(user_input)

        except Exception as e:
            print(f"Gemini API error: {e}")
            return self._fallback_response(user_input)

    def _fallback_response(self, user_input):
        """Fallback responses when Gemini API fails or not available"""
        user_input_lower = user_input.lower()

        greetings = ["hi", "hello", "hey", "howdy"]
        if any(g in user_input_lower for g in greetings):
            return "Hello! I'm ParkBot, your parking assistant. How can I help you find or book a parking spot today?"

        if any(word in user_input_lower for word in ["parking", "find", "search", "where"]):
            return "You can find parking by using the search bar on our homepage. Enter your location, select dates/times, and filter by price or amenities to find the perfect spot!"

        if any(word in user_input_lower for word in ["book", "reserve", "rent"]):
            return "To book a parking spot: 1) Search your location, 2) Choose a spot from the map/list, 3) Select your dates and times, 4) Click 'Book Now' and complete payment. It's that easy!"

        if any(word in user_input_lower for word in ["owner", "list", "rent out", "earn"]):
            return "To list your parking space: Sign up as an owner, go to 'Owner Dashboard', click 'Add Parking', fill in details (address, price, photos), and wait for admin approval. Start earning today!"

        if any(word in user_input_lower for word in ["price", "cost", "payment", "how much"]):
            return "Parking prices vary by location and amenities. We accept credit/debit cards, UPI, and net banking. You can see exact prices when you search for parking in your desired area."

        if any(word in user_input_lower for word in ["cancel", "refund", "change"]):
            return "You can manage or cancel bookings from your dashboard. Refund policies depend on cancellation timing - full refund if cancelled 24 hours before booking. Check our Terms for details."

        if any(word in user_input_lower for word in ["ev", "electric", "charging"]):
            return "Many of our parking spots offer EV charging! Use the 'EV Charging' filter when searching to find spots with charging stations."

        if any(word in user_input_lower for word in ["security", "safe", "camera"]):
            return "Safety first! Filter by 'Security' to find spots with CCTV, security guards, or gated access. Each listing shows available security features."

        return "I'm here to help with parking! Ask me about finding spots, booking, listing your space, or anything about ParkSpotShare. What would you like to know?"


# Global chatbot instance
chatbot = GeminiChatbot()
