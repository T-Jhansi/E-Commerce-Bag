"""Stateless signed admin tokens (HMAC). Demo-grade: one admin account from env."""
import base64
import hashlib
import hmac
import time

from fastapi import Header, HTTPException

from .config import ADMIN_PASSWORD, ADMIN_USER, SECRET_KEY, TOKEN_TTL_SECONDS


def _sign(payload: str) -> str:
    return hmac.new(SECRET_KEY.encode(), payload.encode(), hashlib.sha256).hexdigest()


def make_token(user: str) -> str:
    payload = f"{user}:{int(time.time()) + TOKEN_TTL_SECONDS}"
    raw = f"{payload}:{_sign(payload)}"
    return base64.urlsafe_b64encode(raw.encode()).decode()


def check_login(user: str, password: str) -> bool:
    return hmac.compare_digest(user, ADMIN_USER) and hmac.compare_digest(password, ADMIN_PASSWORD)


def require_admin(authorization: str | None = Header(default=None)) -> str:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(401, "Admin login required")
    try:
        raw = base64.urlsafe_b64decode(authorization[7:]).decode()
        user, exp, sig = raw.rsplit(":", 2)
        ok = hmac.compare_digest(sig, _sign(f"{user}:{exp}")) and int(exp) > time.time()
    except Exception:
        ok = False
    if not ok:
        raise HTTPException(401, "Invalid or expired token")
    return user
