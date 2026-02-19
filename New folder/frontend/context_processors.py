from django.contrib.auth import get_user_model
import json

User = get_user_model()

def user_context(request):
    """
    Add user data to template context
    """
    if request.user.is_authenticated:
        user_data = {
            'id': request.user.id,
            'email': request.user.email,
            'username': request.user.username,
            'first_name': request.user.first_name,
            'last_name': request.user.last_name,
            'role': request.user.role,
            'phone': request.user.phone,
            'profile_image': request.user.profile_image.url if request.user.profile_image else None,
            'is_owner': request.user.is_owner,
            'is_admin': request.user.is_admin_user if hasattr(request.user, 'is_admin_user') else False,
        }
        return {
            'authenticated_user': json.dumps(user_data),
            'user_obj': request.user
        }
    return {'authenticated_user': 'null', 'user_obj': None}
