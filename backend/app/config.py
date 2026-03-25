"""
Application Configuration
Environment-based settings with validation — SINGLE SOURCE OF TRUTH
"""
import os
import secrets
from functools import lru_cache

from pydantic import field_validator
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings with environment variable support"""

    # Application
    APP_NAME: str = "Portfolio API"
    DEBUG: bool = False

    # Database
    DATABASE_URL: str = "sqlite:///./portfolio.db"

    # Security — generate a random key if none provided
    SECRET_KEY: str = secrets.token_urlsafe(64)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours

    # Admin credentials (MUST override via env vars in production)
    ADMIN_USERNAME: str = "admin"
    ADMIN_PASSWORD: str = secrets.token_urlsafe(16)

    # Twilio WhatsApp (for booking notifications)
    TWILIO_ACCOUNT_SID: str = ""
    TWILIO_AUTH_TOKEN: str = ""
    TWILIO_WHATSAPP_FROM: str = ""
    ADMIN_WHATSAPP_TO: str = ""

    # Rate limiting
    RATE_LIMIT_PER_MINUTE: int = 60

    # CORS
    CORS_ORIGINS: str = ""  # Comma-separated list

    @field_validator("SECRET_KEY")
    @classmethod
    def secret_key_must_be_strong(cls, v: str) -> str:
        if v in (
            "change-me-in-production",
            "your-super-secret-key-change-in-production",
        ):
            raise ValueError(
                "SECRET_KEY must be changed from the default. "
                "Set the SECRET_KEY environment variable."
            )
        return v

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
    }


@lru_cache()
def get_settings() -> Settings:
    """Cached settings instance"""
    return Settings()


settings = get_settings()
