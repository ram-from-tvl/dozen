import requests
import time
import json
import random
import os
from dotenv import load_dotenv

load_dotenv()

PORT = os.getenv("API_PORT", "5001")
BASE_URL = f"http://localhost:{PORT}/alert"
SECRET = os.getenv("WEBHOOK_SECRET", "sentinel-secret-42")

HEADERS = {
    "Content-Type": "application/json",
    "X-Webhook-Secret": SECRET
}

# The target Droplet ID designated for telemetry and triage evaluation.
# In a live production demo, this ID is dynamically injected from environment configuration.
TARGET_DROPLET_ID = os.getenv("DEMO_DROPLET_ID", "123456789")

ALERTS = [
    {
        "labels": {"alertname": "MemoryLeak-Database", "severity": "warning", "droplet_id": "123456780"}, # nyc3-db-01
        "annotations": {"summary": "Memory consumption increasing on DB layer"}
    },
    {
        "labels": {"alertname": "API-Latency-Spike", "severity": "warning", "droplet_id": "123456782"}, # nyc3-api-01
        "annotations": {"summary": "p99 Latency > 2000ms"}
    },
    {
        "labels": {"alertname": "DiskFillingUp", "severity": "critical", "droplet_id": "123456785"}, # sfo3-redis
        "annotations": {"summary": "Redis cache volume at 98% capacity"}
    },
    {
        "labels": {"alertname": "Minor-CPU-Load", "severity": "warning", "droplet_id": "123456786"}, # fra1-web-02
        "annotations": {"summary": "Container CPU load mildly elevated"}
    },
    {
        "labels": {"alertname": "HighCPU-Target", "severity": "critical", "droplet_id": TARGET_DROPLET_ID},
        "annotations": {"summary": "CRITICAL: Core Web Server unresponsive. CPU 100%. Requires hard reboot."}
    }
]

def fire_alert(alert_data):
    payload = {
        "version": "4",
        "status": "firing",
        "alerts": [
            {
                "status": "firing",
                "labels": alert_data["labels"],
                "annotations": alert_data["annotations"],
                "startsAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())
            }
        ]
    }
    
    print(f"Firing {alert_data['labels']['alertname']} ({alert_data['labels']['severity']})...")
    try:
        response = requests.post(BASE_URL, headers=HEADERS, json=payload)
        print(f"Response ({response.status_code}): {response.text}\n")
    except requests.exceptions.ConnectionError:
        print("Failed to connect to DOzen backend. Is it running?")

if __name__ == "__main__":
    print("Initializing DOzen Infrastructure Chaos Evaluation...")
    print("Verifying backend telemetry connection and UI subscription status.")
    print("-----------------------------------------------------------------------")
    
    # Randomize alert sequence for simulation variance
    random.shuffle(ALERTS)
    
    for alert in ALERTS:
        fire_alert(alert)
        # Random interval dispersion to mimic organic traffic anomalies
        wait_time = random.randint(5, 10)
        time.sleep(wait_time)
        
    print("-----------------------------------------------------------------------")
    print("Chaos Evaluation routine complete. Review telemetry on the dashboard.")
