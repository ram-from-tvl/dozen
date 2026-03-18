"""
app/telemetry.py
OpenLIT SDK init — sends OTLP traces to the OpenLIT collector.

When running locally (outside Docker), set OPENLIT_ENDPOINT=disabled
or leave it pointing at localhost to skip telemetry without log spam.
"""
import logging
import socket

from app.config import get_settings

log = logging.getLogger(__name__)


def _endpoint_reachable(endpoint: str) -> bool:
    """Quick TCP probe to see if the OTLP collector is actually up."""
    if endpoint in ("", "disabled"):
        return False
    try:
        # strip http:// and split host:port
        host_port = endpoint.replace("http://", "").replace("https://", "")
        host, _, port_str = host_port.partition(":")
        port = int(port_str) if port_str else 4318
        with socket.create_connection((host, port), timeout=1):
            return True
    except Exception:
        return False


def init() -> None:
    endpoint = get_settings().openlit_endpoint

    if endpoint == "disabled":
        log.info("OpenLIT telemetry disabled via config")
        return

    if not _endpoint_reachable(endpoint):
        log.info("OpenLIT endpoint %s not reachable — telemetry skipped (normal outside Docker)", endpoint)
        return

    try:
        import openlit
        openlit.init(otlp_endpoint=endpoint, application_name="dozen")
        log.info("OpenLIT telemetry → %s", endpoint)
    except ImportError:
        log.warning("openlit not installed — telemetry disabled")
    except Exception as exc:
        log.warning("OpenLIT init failed (%s) — continuing", exc)
