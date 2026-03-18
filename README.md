# DOzen

**DOzen** is a state-of-the-action AI-driven Site Reliability Engineering (SRE) agent designed exclusively for the DigitalOcean platform. It automates incident triage by ingesting infrastructure alerts, diagnosing them via Large Language Models (LLMs), and autonomously executing remediation actions directly against the DigitalOcean Cloud API.

DOzen functions as an intelligent, automated Command Center that minimizes downtime, mitigates system alerts in real-time, and guarantees infrastructure harmony.

## Key Features

- **Automated Incident Triage:** Seamlessly integrates with Prometheus/Alertmanager to intercept infrastructure anomalies the moment they occur.
- **Agentic AI Diagnostics:** Leverages LLMs to evaluate error traces, system load, and alert severity, generating highly accurate diagnostic summaries and actionable remediation plans.
- **Autonomous Remediation:** Capable of directly invoking DigitalOcean API endpoints (e.g., executing droplet reboots or resizing nodes) to resolve critical issues without human intervention.
- **Cost-Aware Guardrails:** Implements strict validation and cost ceilings to prevent runaway autonomous usage and guarantee API actions are both safe and economically viable.
- **Real-Time Command Center UI:** Features a premium, glassmorphism-themed React dashboard displaying dynamic infrastructure maps, live spending charts, executing terminal tasks, and instantaneous telemetry.

## Architecture & Technology Stack

- **Cloud Platform:** DigitalOcean (Compute, Droplets)
- **Backend Service:** Python, FastAPI, SQLite
- **Artificial Intelligence:** Generative AI logic layer
- **Frontend Dashboard:** React, TypeScript, Tailwind CSS, Framer Motion, Recharts
- **Telemetry & Monitoring:** Prometheus, WebSocket realtime streaming, OpenLIT OTLP integration

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm
- A DigitalOcean Personal Access Token
- An active API key for the assigned Generative AI model

### Installation

1. **Clone the Repository:**
   ```bash
   git clone https://github.com/ram-from-tvl/dozen.git
   cd dozen
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the root directory:
   ```env
   # API Configuration
   API_PORT=5001
   WEBHOOK_SECRET=your-secure-secret

   # External Integrations
   DO_API_TOKEN=your-digitalocean-api-token
   MODEL_ACCESS_KEY=your-llm-api-key

   # Cost Guardrails
   MAX_AUTO_SPEND_USD=20.0
   ```

3. **Initialize the Backend:**
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   pip install -r requirements.txt
   python -m uvicorn app.main:app --port 5001 --reload
   ```

4. **Initialize the Frontend Dashboard:**
   ```bash
   cd ui
   npm install
   npm run dev
   ```

## Demonstration

To evaluate DOzen's autonomous triage capabilities, a dedicated chaos engineering script is included. 

1. Ensure both the FastAPI backend and React frontend are actively running.
2. In a separate terminal, execute:
   ```bash
   python3 demo_chaos_test.py
   ```
3. Observe the `LiveMap` and `API Telemetry` interfaces dynamically respond, diagnose anomalies, and execute remediation routines.

## License

This project is open-source and available under the terms of the MIT License.
