import json
import os
from functools import lru_cache
from typing import List, Union
from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_DEFAULT_SECRET = "super-secret-key-replace-in-production"
_DEFAULT_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]


class Settings(BaseSettings):
    PROJECT_NAME: str = "Saarthi AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    PORT: int = 8000
    ENVIRONMENT: str = os.getenv("ENVIRONMENT", "development")
    DEBUG: bool = os.getenv("ENVIRONMENT", "development") != "production"

    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/saarthi_db")

    SECRET_KEY: str = os.getenv("SECRET_KEY", _DEFAULT_SECRET)
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    BACKEND_CORS_ORIGINS: Union[str, List[str]] = _DEFAULT_ORIGINS

    @field_validator("BACKEND_CORS_ORIGINS", mode="before")
    @classmethod
    def parse_cors_origins(cls, v):
        if isinstance(v, list):
            return v
        if isinstance(v, str):
            s = v.strip()
            if not s:
                return _DEFAULT_ORIGINS
            if s.startswith("["):
                return json.loads(s)
            return [origin.strip().rstrip("/") for origin in s.split(",") if origin.strip()]
        return _DEFAULT_ORIGINS

    model_config = SettingsConfigDict(env_file=".env", case_sensitive=True, extra="ignore")


@lru_cache
def get_settings() -> Settings:
    settings = Settings()
    if settings.ENVIRONMENT == "production" and settings.SECRET_KEY == _DEFAULT_SECRET:
        raise RuntimeError("SECRET_KEY must be set to a strong secret in production.")
    return settings
