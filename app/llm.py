"""
app/llm.py
DigitalOcean Gradient serverless inference — OpenAI-compatible client.
Endpoint : https://inference.do-ai.run/v1/
Auth     : MODEL_ACCESS_KEY  (sk-do-... from Gradient AI Platform → API Keys)
"""
import json
import logging
import re
from functools import lru_cache

from openai import OpenAI

from app.config import get_settings

log = logging.getLogger(__name__)

SYSTEM_PROMPT = """You are DOzen, an expert SRE AI.
Given a Prometheus/Alertmanager alert payload, diagnose the root cause and
return ONLY a valid JSON object — no markdown, no explanation — with this schema:

{
  "diagnosis": "<one-sentence root cause>",
  "action": "<one of: restart-droplet | reboot-droplet | resize-droplet | noop>",
  "targetId": "<DigitalOcean Droplet ID as string, or empty string>",
  "severity": "<critical | warning | info>"
}

Strict action rules — follow these exactly:
- severity=warning  → action MUST be "noop" (observe only, do not act)
- severity=info     → action MUST be "noop"
- severity=critical AND alertname contains CPU or Memory → action = "restart-droplet"
- severity=critical AND alertname contains Disk         → action = "noop" (disk needs manual fix)
- severity=critical AND alertname contains Scale or Load → action = "resize-droplet"
- "targetId" must be the numeric Droplet ID from the alert label "droplet_id". Empty string if not present.
- Never suggest destructive actions like delete or rebuild.
"""


@lru_cache
def _client() -> OpenAI:
    s = get_settings()
    return OpenAI(
        base_url="https://inference.do-ai.run/v1/",
        api_key=s.model_access_key,
    )


def diagnose(alert_payload: dict) -> dict:
    """Send alert payload to DO Gradient LLM, return parsed JSON plan."""
    s = get_settings()
    user_msg = json.dumps(alert_payload, indent=2)
    log.info("Sending alert to LLM model=%s", s.llm_model)

    response = _client().chat.completions.create(
        model=s.llm_model,
        temperature=0,
        max_completion_tokens=256,
        messages=[
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_msg},
        ],
    )

    raw = response.choices[0].message.content.strip()
    log.info("LLM raw response: %s", raw)

    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError(f"LLM returned non-JSON: {raw}")
