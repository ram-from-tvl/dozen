"""
app/cost_guard.py
Checks DO billing balance before any scaling action.
GET /v2/customers/my/balance via pydo.
"""
import logging
from functools import lru_cache

from pydo import Client

from app.config import get_settings

log = logging.getLogger(__name__)

SCALING_ACTIONS = {"resize-droplet"}


@lru_cache
def _do_client() -> Client:
    return Client(token=get_settings().do_api_token)


def check(action: str) -> tuple[bool, float]:
    """
    Returns (allowed, month_to_date_spend).
    Non-scaling actions are always allowed with spend=0.
    """
    if action not in SCALING_ACTIONS:
        return True, 0.0

    threshold = get_settings().cost_threshold_usd
    try:
        balance = _do_client().balance.get()
        spend = float(balance.get("month_to_date_usage", 0))
        log.info("Month-to-date spend $%.2f / threshold $%.2f", spend, threshold)
        return spend < threshold, spend
    except Exception as exc:
        log.error("Balance check failed: %s — blocking for safety", exc)
        return False, -1.0
