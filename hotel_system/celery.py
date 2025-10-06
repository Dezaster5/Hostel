import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'hotel_system.settings')
app = Celery('hotel_system')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()  # Автоматически обнаруживать tasks.py в приложениях

# Опционально: настройка времени (если нужно, напр. timezone)
# app.conf.timezone = 'UTC'