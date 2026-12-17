import os

from dotenv import load_dotenv

load_dotenv()

ADMIN_USER = os.getenv("ADMIN_USER", "admin")
ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "bagco123")  # demo default; override in .env
SECRET_KEY = os.getenv("SECRET_KEY", "dev-only-secret-change-me")
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./data.db")
CORS_ORIGINS = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001").split(",")]
TOKEN_TTL_SECONDS = 60 * 60 * 12
FLAT_SHIPPING = 99
FREE_SHIPPING_THRESHOLD = 2500
