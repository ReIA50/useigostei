from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    database_url: str = "postgresql://postgres:password@localhost:54322/postgres"
    supabase_url: str = "https://your-project.supabase.co"
    supabase_service_key: str = "your-service-key"
    default_tracking_id: str = "useigostei-20"
    amazon_base_url: str = "https://www.amazon.com.br/dp"
    cors_origins: str = "http://localhost:3000"
    dev: bool = True
    debug: bool = True

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8", "extra": "ignore"}


@lru_cache
def get_settings() -> Settings:
    return Settings()
