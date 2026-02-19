"""
WSGI config for parkspotshare project.
"""

import os

from django.core.wsgi import get_wsgi_application

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'parkspotshare.settings')

application = get_wsgi_application()
