#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$REPO_DIR"

export GIT_TERMINAL_PROMPT=0

log() { printf '[%s] %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

log "Pulling updates in $REPO_DIR"
git pull --ff-only

log "Building images"
docker compose -f deploy/docker-compose.yml build

log "Starting stack"
docker compose -f deploy/docker-compose.yml up -d --remove-orphans --wait --wait-timeout 180

log "Removing old images"
docker image prune -f

log "Done"
docker compose -f deploy/docker-compose.yml ps
