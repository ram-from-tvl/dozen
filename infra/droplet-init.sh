#!/bin/bash
# droplet-init.sh
# Cloud-init user-data script for the DOzen Droplet.
# Paste this into the "User Data" field when creating the Droplet,
# or run manually after SSH-ing in.
set -euo pipefail

# ── Install Docker ────────────────────────────────────────────
apt-get update -qq
apt-get install -y -qq ca-certificates curl gnupg

install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg \
  | gpg --dearmor -o /etc/apt/keyrings/docker.gpg
chmod a+r /etc/apt/keyrings/docker.gpg

echo \
  "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] \
  https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" \
  > /etc/apt/sources.list.d/docker.list

apt-get update -qq
apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-compose-plugin

systemctl enable --now docker

# ── Install doctl ─────────────────────────────────────────────
DOCTL_VERSION=$(curl -s https://api.github.com/repos/digitalocean/doctl/releases/latest \
  | grep '"tag_name"' | cut -d'"' -f4 | tr -d 'v')
wget -q "https://github.com/digitalocean/doctl/releases/download/v${DOCTL_VERSION}/doctl-${DOCTL_VERSION}-linux-amd64.tar.gz" \
  -O /tmp/doctl.tar.gz
tar -xzf /tmp/doctl.tar.gz -C /usr/local/bin
rm /tmp/doctl.tar.gz

# ── Clone / place project ─────────────────────────────────────
mkdir -p /opt/dozen
# Copy your .env and docker-compose.yml here, then:
# cd /opt/dozen && docker compose up -d

echo "✅ Droplet bootstrap complete. Upload your .env and run: docker compose up -d"
