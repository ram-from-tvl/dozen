"""
app/main.py
DOzen — FastAPI backend.

Routes:
  GET  /healthz          liveness probe
  GET  /ready            readiness probe (checks LLM reachability)
  POST /alert            Alertmanager webhook receiver
  GET  /status           last pipeline result
  GET  /metrics/summary  human-readable metric snapshot

Prometheus /metrics served on a separate port (METRICS_PORT) via
prometheus_client's built-in HTTP server (see app/metrics.py).
"""
import json
import logging
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, Header, HTTPException, Request, status, WebSocket, WebSocketDisconnect
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.metrics import start_metrics_server
from app.pipeline import run_pipeline
from app.telemetry import init as init_telemetry
from app.database import init_db, insert_history, get_recent_history

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s — %(message)s",
)
log = logging.getLogger(__name__)

# ── Shared state (last pipeline result for /status) ──────────
_last_result: dict[str, Any] = {}

class ConnectionManager:
    def __init__(self):
        self.active_connections: list[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)

    async def broadcast(self, message: str):
        for connection in self.active_connections:
            try:
                await connection.send_text(message)
            except Exception as e:
                log.error(f"Failed to send WS message: {e}")

manager = ConnectionManager()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown hooks."""
    log.info("DOzen starting up")
    init_db()  # Initialize SQLite
    init_telemetry()
    start_metrics_server()
    yield
    log.info("DOzen shutting down")


app = FastAPI(
    title="DOzen",
    description="AI-driven incident triage for DigitalOcean infrastructure",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Auth helper ───────────────────────────────────────────────

def _verify_secret(x_webhook_secret: str | None) -> None:
    secret = get_settings().webhook_secret
    if not secret or secret == "change-me-to-a-random-string":
        return  # dev mode — no secret configured
    if x_webhook_secret != secret:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED,
                            detail="Invalid webhook secret")


# ── Routes ────────────────────────────────────────────────────

@app.get("/healthz", tags=["ops"])
async def healthz():
    return {"status": "ok"}


@app.get("/ready", tags=["ops"])
async def ready():
    """Quick readiness check — verifies settings load correctly."""
    s = get_settings()
    return {
        "status": "ready",
        "llm_model": s.llm_model,
        "cost_threshold_usd": s.cost_threshold_usd,
        "slack_configured": bool(s.slack_webhook_url and "YOUR/WEBHOOK" not in s.slack_webhook_url),
    }


@app.post("/alert", tags=["triage"])
async def receive_alert(
    request: Request,
    x_webhook_secret: str | None = Header(default=None),
):
    """
    Alertmanager webhook receiver.
    Expects the standard Alertmanager v4 JSON payload.
    """
    global _last_result

    _verify_secret(x_webhook_secret)

    try:
        payload = await request.json()
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid JSON payload")

    if not payload:
        raise HTTPException(status_code=400, detail="Empty payload")

    log.info("Alert received: %s", json.dumps(payload)[:300])

    result = run_pipeline(payload)
    _last_result = result
    
    # Insert to DB
    try:
        insert_history(result)
    except Exception as e:
        log.error(f"Failed to save history: {e}")
        
    # Broadcast to WS
    await manager.broadcast(json.dumps(result))
    
    return JSONResponse(content=result)


@app.get("/status", tags=["triage"])
async def get_status():
    """Returns the result of the most recent pipeline run."""
    if not _last_result:
        return {"status": "no_alerts_processed_yet"}
    return _last_result

@app.get("/history", tags=["triage"])
async def read_history():
    """Returns the last 50 triage events."""
    return get_recent_history()

@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


@app.get("/metrics/summary", tags=["ops"])
async def metrics_summary():
    """Human-readable snapshot of key sentinel metrics."""
    from prometheus_client import generate_latest, CONTENT_TYPE_LATEST
    from fastapi.responses import Response
    return Response(content=generate_latest(), media_type=CONTENT_TYPE_LATEST)
