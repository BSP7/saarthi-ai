from .base import BaseConfig

class DevelopmentConfig(BaseConfig):
    DEBUG: bool = True
    ENVIRONMENT: str = "development"

dev_settings = DevelopmentConfig()
