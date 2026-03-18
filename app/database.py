import sqlite3
import json
from contextlib import contextmanager

DB_PATH = "dozen.db"

def init_db():
    with sqlite3.connect(DB_PATH) as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS triage_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                alert_name TEXT,
                severity TEXT,
                diagnosis TEXT,
                action TEXT,
                target_id TEXT,
                spend_usd REAL,
                status TEXT,
                reason TEXT
            )
        """)
        conn.commit()

@contextmanager
def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
    finally:
        conn.close()

def insert_history(result: dict):
    plan = result.get("plan", {})
    spend_usd = result.get("spend_usd", 0.0)
    status = result.get("status", "unknown")
    reason = result.get("reason", "")
    
    # We don't have exactly the alertname inside the plan right now,
    # but the pipeline usually receives it. We'll store what we can.
    diagnosis = plan.get("diagnosis", "")
    action = plan.get("action", "")
    target_id = plan.get("targetId", "")
    severity = plan.get("severity", "")
    
    # Optional alert_name if we pass it in the result
    alert_name = result.get("_meta_alertname", "Unknown Alert")

    with get_db() as conn:
        cursor = conn.execute("""
            INSERT INTO triage_history 
            (alert_name, severity, diagnosis, action, target_id, spend_usd, status, reason)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """, (alert_name, severity, diagnosis, action, target_id, spend_usd, status, reason))
        conn.commit()
        return cursor.lastrowid

def get_recent_history(limit=50):
    with get_db() as conn:
        rows = conn.execute("""
            SELECT id, timestamp, alert_name, severity, diagnosis, action, target_id, spend_usd, status, reason
            FROM triage_history
            ORDER BY timestamp DESC
            LIMIT ?
        """, (limit,)).fetchall()
        
        return [dict(row) for row in rows]
