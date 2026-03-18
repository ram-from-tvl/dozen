FROM python:3.12-slim

WORKDIR /app

# Install doctl
RUN apt-get update -qq && apt-get install -y -qq curl wget ca-certificates && \
    DOCTL_VER=$(curl -s https://api.github.com/repos/digitalocean/doctl/releases/latest \
      | grep '"tag_name"' | cut -d'"' -f4 | tr -d 'v') && \
    wget -q "https://github.com/digitalocean/doctl/releases/download/v${DOCTL_VER}/doctl-${DOCTL_VER}-linux-amd64.tar.gz" \
      -O /tmp/doctl.tar.gz && \
    tar -xzf /tmp/doctl.tar.gz -C /usr/local/bin && \
    rm /tmp/doctl.tar.gz && \
    apt-get clean && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app/ ./app/

ENV PYTHONUNBUFFERED=1

# FastAPI on 5001, Prometheus metrics on 8000
EXPOSE 5001 8000

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "5001"]
