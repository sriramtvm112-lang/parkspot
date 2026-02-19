from django.urls import path
from .views import (
    ChatSessionListView, ChatSessionCreateView, ChatMessageListView,
    SendMessageView, ClearChatHistoryView
)

urlpatterns = [
    path('sessions/', ChatSessionListView.as_view(), name='chat-sessions'),
    path('sessions/create/', ChatSessionCreateView.as_view(), name='create-session'),
    path('sessions/<str:session_id>/messages/', ChatMessageListView.as_view(), name='chat-messages'),
    path('send/', SendMessageView.as_view(), name='send-message'),
    path('sessions/<str:session_id>/clear/', ClearChatHistoryView.as_view(), name='clear-chat'),
]
