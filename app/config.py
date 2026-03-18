"""
app/config.py
Single source of truth for all environment-based settings.
Loaded once at startup via pydantic-settings.
"""
from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # ── DigitalOcean ──────────────────────────────────────────
    do_api_token: str
    do_registry_name: str = "smartops"

    # ── DO Gradient Serverless Inference ──────────────────────
    # OpenAI-compatible: https://inference.do-ai.run/v1/
    model_access_key: str
    llm_model: str = "llama3-8b-instruct"

    # ── Slack ─────────────────────────────────────────────────
    slack_webhook_url: str = ""

    # ── Webhook security ──────────────────────────────────────
    webhook_secret: str = ""

    # ── Cost guard ────────────────────────────────────────────
    cost_threshold_usd: float = 50.0

    # ── Grafana ───────────────────────────────────────────────
    grafana_password: str = "admin"

    # ── OpenLIT ───────────────────────────────────────────────
    openlit_endpoint: str = "http://openlit:4318"

    # ── Server ports ──────────────────────────────────────────
    api_port: int = 5001
    metrics_port: int = 8000

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )


@lru_cache
def get_settings() -> Settings:
    return Settings()
