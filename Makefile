.PHONY: up down build push logs test-alert health dev

include .env
export

REGISTRY=registry.digitalocean.com
IMAGE=$(REGISTRY)/$(DO_REGISTRY_NAME)/dozen
PORT?=5001

up:
	docker compose up -d

down:
	docker compose down

build:
	docker build -t $(IMAGE):latest .

push: build
	doctl registries login --expiry-seconds 600
	docker push $(IMAGE):latest

logs:
	docker compose logs -f dozen

# Run locally without Docker (for development)
dev:
	uvicorn app.main:app --host 0.0.0.0 --port $(PORT) --reload

# Fire a mock HighCPU alert at the local webhook
test-alert:
	curl -s -X POST http://localhost:$(PORT)/alert \
	  -H "Content-Type: application/json" \
	  -H "X-Webhook-Secret: $(WEBHOOK_SECRET)" \
	  -d '{"version":"4","status":"firing","alerts":[{"status":"firing","labels":{"alertname":"HighCPU","severity":"warning","instance":"10.0.0.1:9100","droplet_id":"123456789"},"annotations":{"summary":"CPU > 80%"},"startsAt":"2026-03-18T00:00:00Z"}]}' \
	  | python3 -m json.tool

health:
	curl -s http://localhost:$(PORT)/healthz | python3 -m json.tool

ready:
	curl -s http://localhost:$(PORT)/ready | python3 -m json.tool

status:
	curl -s http://localhost:$(PORT)/status | python3 -m json.tool

docs:
	@echo "API docs: http://localhost:$(PORT)/docs"
	@echo "Redoc:    http://localhost:$(PORT)/redoc"
