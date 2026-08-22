from pydantic_settings import BaseSettings
import os
from typing import List

class BaseConfig(BaseSettings):
    PROJECT_NAME: str = "Saarthi AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    
    # DB Configuration
    DATABASE_URL: str = os.getenv("DATABASE_URL", "postgresql://user:password@localhost/saarthi_db")
    
    # CORS
    BACKEND_CORS_ORIGINS: List[str] = ["*"]
    
    class Config:
        env_file = ".env"
        case_sensitive = True
        extra = "ignore"


settings = BaseConfig()
