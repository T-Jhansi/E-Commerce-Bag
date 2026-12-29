"""Vercel's Python runtime looks for an ASGI app named `app` under /api.
This just re-exports the real FastAPI app from app/main.py."""
from app.main import app  # noqa: F401
