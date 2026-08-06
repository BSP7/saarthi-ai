import os
from .base import settings
from .development import dev_settings
from .production import prod_settings
from .security import security_settings

def get_settings():
    env = os.getenv("ENVIRONMENT", "development")
    if env == "production":
        return prod_settings
    return dev_settings
