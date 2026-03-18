"""
app/metrics.py
Prometheus sentinel_* metrics + background metrics server thread.
"""
import logging
import os
import threading

from prometheus_client import Counter, Gauge, start_http_server

log = logging.getLogger(__name__)

sentinel_alerts_total = Counter(
    "sentinel_alerts_total",
    "Total alerts received",
    ["alertname", "severity"],
)
sentinel_actions_executed_total = Counter(
    "sentinel_actions_executed_total",
    "Total remediation actions executed",
    ["action"],
)
sentinel_actions_aborted_total = Counter(
    "sentinel_actions_aborted_total",
    "Total actions aborted (cost guard or noop)",
    ["reason"],
)
sentinel_cost_impact_usd = Gauge(
    "sentinel_cost_impact_usd",
    "Month-to-date DO spend at last check (USD)",
)


def start_metrics_server() -> None:
    port = int(os.environ.get("METRICS_PORT", 8000))
    threading.Thread(target=start_http_server, args=(port,), daemon=True).start()
    log.info("Prometheus metrics server on :%d", port)
