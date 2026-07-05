import os
from functools import lru_cache
from pathlib import Path
from typing import Optional

try:
    from dotenv import load_dotenv
except ImportError:  # pragma: no cover - optional dependency in lightweight environments
    def load_dotenv(*args, **kwargs) -> bool:
        return False

from pydantic import BaseModel, Field

# Locate the .env file in the backend root directory (parent of app/)
# config.py is at app/core/config.py, so the backend root is three directories up
env_path = Path(__file__).resolve().parent.parent.parent / '.env'
load_dotenv(dotenv_path=env_path)


class Settings(BaseModel):
    app_name: str = Field(default='SBI FinPilot AI Backend')
    app_version: str = Field(default='1.0.0')
    debug: bool = Field(default=True)

    firebase_project_id: Optional[str] = Field(default=os.getenv('FIREBASE_PROJECT_ID'))
    firebase_client_email: Optional[str] = Field(default=os.getenv('FIREBASE_CLIENT_EMAIL'))
    firebase_private_key: Optional[str] = Field(default=os.getenv('FIREBASE_PRIVATE_KEY'))
    firebase_api_key: Optional[str] = Field(default=os.getenv('FIREBASE_API_KEY'))
    firebase_auth_domain: Optional[str] = Field(default=os.getenv('FIREBASE_AUTH_DOMAIN'))
    firebase_database_url: Optional[str] = Field(default=os.getenv('FIREBASE_DATABASE_URL'))

    gemini_api_key: Optional[str] = Field(default=os.getenv('GEMINI_API_KEY'))
    backend_api_url: Optional[str] = Field(default=os.getenv('BACKEND_API_URL', 'http://localhost:8000'))


@lru_cache()
def get_settings() -> Settings:
    return Settings()
