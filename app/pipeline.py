"""
app/pipeline.py
Core triage pipeline: Parse → Diagnose → Cost-check → Execute → Notify
gradient_adk trace decorators used when available, no-op wrappers otherwise.
"""
import logging

from app import llm, cost_guard, executor, notifier
from app.metrics import (
    sentinel_alerts_total,
    sentinel_actions_executed_total,
    sentinel_actions_aborted_total,
    sentinel_cost_impact_usd,
)

log = logging.getLogger(__name__)

# ── Optional gradient_adk tracing ────────────────────────────
try:
    from gradient_adk import trace_llm, trace_tool
    _trace_llm = trace_llm
    _trace_tool = trace_tool
    log.info("gradient_adk tracing enabled")
except ImportError:
    # No-op decorators so the rest of the code is identical
    def _trace_llm(name):  # type: ignore[misc]
        def decorator(fn):
            return fn
        return decorator

    def _trace_tool(name):  # type: ignore[misc]
        def decorator(fn):
            return fn
        return decorator


@_trace_llm("diagnose_alert")
def _diagnose(payload: dict) -> dict:
    return llm.diagnose(payload)


@_trace_tool("execute_action")
def _execute(action: str, target_id: str) -> dict:
    return executor.execute(action, target_id)


def _extract_meta(payload: dict) -> tuple[str, str]:
    alerts = payload.get("alerts", [{}])
    labels = (alerts[0] if alerts else {}).get("labels", {})
    return labels.get("alertname", "unknown"), labels.get("severity", "unknown")


def run_pipeline(payload: dict) -> dict:
    """Full triage pipeline. Returns a result dict."""
    alertname, severity = _extract_meta(payload)
    log.info("Pipeline start alert=%s severity=%s", alertname, severity)

    sentinel_alerts_total.labels(alertname=alertname, severity=severity).inc()

    # 1. LLM diagnosis
    plan = _diagnose(payload)
    action = plan.get("action", "noop")
    target_id = plan.get("targetId", "")
    log.info("Plan action=%s targetId=%s", action, target_id)

    # 2. Cost guard
    allowed, spend = cost_guard.check(action)
    sentinel_cost_impact_usd.set(max(spend, 0))

    if not allowed:
        log.warning("Action '%s' aborted — spend $%.2f exceeds threshold", action, spend)
        sentinel_actions_aborted_total.labels(reason="cost_threshold").inc()
        notifier.notify(plan, {"status": "aborted"}, spend, aborted=True)
        return {"status": "aborted", "reason": "cost_threshold_exceeded",
                "spend_usd": spend, "plan": plan, "_meta_alertname": alertname}

    # 3. Execute
    if action == "noop":
        sentinel_actions_aborted_total.labels(reason="noop").inc()
        notifier.notify(plan, {"status": "noop"}, spend)
        return {"status": "noop", "plan": plan, "_meta_alertname": alertname}

    try:
        result = _execute(action, target_id)
    except ValueError as exc:
        log.error("Execution failed: %s", exc)
        sentinel_actions_aborted_total.labels(reason="execution_error").inc()
        notifier.notify(plan, {"status": "error", "error": str(exc)}, spend)
        return {"status": "error", "reason": str(exc), "plan": plan, "_meta_alertname": alertname}

    sentinel_actions_executed_total.labels(action=action).inc()
    notifier.notify(plan, result, spend)

    log.info("Pipeline complete result=%s", result)
    return {"status": "executed", "plan": plan, "result": result, "spend_usd": spend, "_meta_alertname": alertname}
