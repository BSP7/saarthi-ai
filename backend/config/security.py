from pydantic_settings import BaseSettings
import os

class SecurityConfig(BaseSettings):
    SECRET_KEY: str = os.getenv("SECRET_KEY", "super-secret-key-replace-in-production")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7
    
    # Password policy
    MIN_PASSWORD_LENGTH: int = 8
    
    # Rate Limiting
    LOGIN_ATTEMPT_LIMIT: int = 5
    LOGIN_COOLDOWN_MINUTES: int = 15

    class Config:
        extra = "ignore"

security_settings = SecurityConfig()

