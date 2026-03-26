from .base import *
from dotenv import load_dotenv
load_dotenv()
DEBUG = True

ALLOWED_HOSTS = ['localhost', '127.0.0.1']

# CORS — разрешаем React-фронтенд
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5174",
]
CORS_ALLOW_CREDENTIALS = True
