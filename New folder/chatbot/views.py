import uuid
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import IsAuthenticated
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from .models import ChatMessage, ChatSession
from .serializers import ChatMessageSerializer, ChatSessionSerializer
from .services import chatbot

class ChatSessionListView(generics.ListAPIView):
    serializer_class = ChatSessionSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        return ChatSession.objects.filter(user=self.request.user, is_active=True)

class ChatSessionCreateView(generics.CreateAPIView):
    queryset = ChatSession.objects.all()
    serializer_class = ChatSessionSerializer
    permission_classes = [IsAuthenticated]
    
    def perform_create(self, serializer):
        session_id = str(uuid.uuid4())[:12]
        serializer.save(user=self.request.user, session_id=session_id, title='New Chat')

class ChatMessageListView(generics.ListAPIView):
    serializer_class = ChatMessageSerializer
    permission_classes = [IsAuthenticated]
    
    def get_queryset(self):
        session_id = self.kwargs.get('session_id')
        return ChatMessage.objects.filter(
            user=self.request.user,
            session_id=session_id
        )

@method_decorator(csrf_exempt, name='dispatch')
class SendMessageView(APIView):
    permission_classes = []  # Allow anyone to use chatbot
    
    def post(self, request):
        try:
            session_id = request.data.get('session_id')
            message = request.data.get('message')
            
            if not message:
                return Response({'error': 'Message is required'}, status=status.HTTP_400_BAD_REQUEST)
            
            # Create or get session
            user = request.user if request.user.is_authenticated else None
            
            if session_id:
                try:
                    session = ChatSession.objects.get(session_id=session_id, user=user)
                except ChatSession.DoesNotExist:
                    session = ChatSession.objects.create(
                        user=user,
                        session_id=str(uuid.uuid4())[:12],
                        title=message[:50]
                    )
                    session_id = session.session_id
            else:
                session = ChatSession.objects.create(
                    user=user,
                    session_id=str(uuid.uuid4())[:12],
                    title=message[:50]
                )
                session_id = session.session_id
            
            # Save user message
            user_message = ChatMessage.objects.create(
                user=user,
                session_id=session_id,
                message_type='user',
                content=message
            )
            
            # Get bot response
            bot_response = chatbot.get_response(message)
            
            # Save bot message
            bot_message = ChatMessage.objects.create(
                user=user,
                session_id=session_id,
                message_type='bot',
                content=bot_response
            )
            
            # Update session
            session.updated_at = user_message.created_at
            session.save()
            
            return Response({
                'session_id': session_id,
                'user_message': ChatMessageSerializer(user_message).data,
                'bot_message': ChatMessageSerializer(bot_message).data
            })
        except Exception as e:
            import traceback
            print(f"Chatbot Error: {str(e)}")
            print(traceback.format_exc())
            return Response({'error': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

class ClearChatHistoryView(APIView):
    permission_classes = [IsAuthenticated]
    
    def post(self, request, session_id):
        try:
            session = ChatSession.objects.get(session_id=session_id, user=request.user)
            ChatMessage.objects.filter(session_id=session_id, user=request.user).delete()
            session.delete()
            return Response({'message': 'Chat history cleared'})
        except ChatSession.DoesNotExist:
            return Response({'error': 'Session not found'}, status=status.HTTP_404_NOT_FOUND)
