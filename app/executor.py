"""
app/executor.py
Maps LLM plan actions → DigitalOcean REST API calls via pydo.
"""
import logging
from functools import lru_cache

from pydo import Client

from app.config import get_settings

log = logging.getLogger(__name__)


@lru_cache
def _do_client() -> Client:
    return Client(token=get_settings().do_api_token)


def execute(action: str, target_id: str) -> dict:
    """Execute a remediation action. Returns the DO API response dict."""
    if action == "noop":
        log.info("Action noop — no API call")
        return {"status": "noop"}

    if not target_id:
        raise ValueError(f"targetId required for action '{action}'")

    droplet_id = int(target_id)

    action_map = {
        "restart-droplet": {"type": "power_cycle"},
        "reboot-droplet":  {"type": "reboot"},
        "resize-droplet":  {"type": "resize", "size": "s-1vcpu-2gb"},
    }

    if action not in action_map:
        raise ValueError(f"Unknown action: {action}")

    body = action_map[action]
    log.info("Droplet %d → %s", droplet_id, body)
    resp = _do_client().droplet_actions.post(droplet_id=droplet_id, body=body)
    result = resp.get("action", resp)

    # DO returns {"id": "not_found", ...} on 404 — surface it clearly
    if isinstance(result, dict) and result.get("id") == "not_found":
        raise ValueError(
            f"Droplet {droplet_id} not found in your DO account. "
            "Ensure the droplet_id label in your alert rules matches a real Droplet ID."
        )

    log.info("DO response: %s", result)
    return result
