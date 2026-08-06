from .base import BaseConfig

class ProductionConfig(BaseConfig):
    DEBUG: bool = False
    ENVIRONMENT: str = "production"
    
    # In production, we don't want wildcard CORS
    BACKEND_CORS_ORIGINS: list[str] = ["https://saarthi-ai.com"]

prod_settings = ProductionConfig()
