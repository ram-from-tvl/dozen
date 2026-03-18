"""
app/notifier.py
Slack notifications for every triage outcome.
"""
import logging

import requests

from app.config import get_settings

log = logging.getLogger(__name__)


def notify(plan: dict, result: dict, spend: float, aborted: bool = False) -> None:
    url = get_settings().slack_webhook_url
    if not url or "YOUR/WEBHOOK" in url:
        log.warning("SLACK_WEBHOOK_URL not configured — skipping")
        return

    emoji = "🚫" if aborted else ("✅" if result.get("status") != "errored" else "❌")
    color = "danger" if aborted else "good"
    outcome = "ABORTED — cost threshold exceeded" if aborted else str(result)

    text = (
        f"{emoji} *DOzen*\n"
        f"*Diagnosis:* {plan.get('diagnosis', 'N/A')}\n"
        f"*Action:* `{plan.get('action')}` on `{plan.get('targetId', 'N/A')}`\n"
        f"*Severity:* {plan.get('severity', 'unknown')}\n"
        f"*Month-to-date spend:* ${spend:.2f}\n"
        f"*Outcome:* {outcome}"
    )

    try:
        r = requests.post(
            url,
            json={"attachments": [{"color": color, "text": text, "mrkdwn_in": ["text"]}]},
            timeout=5,
        )
        r.raise_for_status()
    except Exception as exc:
        log.error("Slack notification failed: %s", exc)
